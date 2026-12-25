//! Who may post in an anonymous group, how often, and as whom.
//!
//! The managers may let nobody else post, have everybody wait between two
//! messages (slow mode), silence a member for a time, and post as the group
//! itself. None of the first three holds for a manager.
//!
//! - What a member is held to is kept with their persona, so that leaving and
//!   coming back changes nothing.
//! - [`Chat::ensure_may_post`] answers early and for everything that is not a
//!   new message (edits, pins, typing). A new message is judged by
//!   [`settle`], under the conversation's lock.
//! - A message posted as the group has no sender for anybody but the one who
//!   sent it and the moderators ([`crate::render`]).
use std::collections::HashMap;

use sqlx::{PgExecutor, Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::chat as pb;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    conversations::not_allowed,
    members::member_not_found,
    model::{ConversationRow, muted_now, role},
    shown,
};

/// What a persona is held to.
#[derive(Debug, Clone, Default, sqlx::FromRow)]
pub(crate) struct Standing {
    silenced: bool,
    silenced_until: Option<Time>,
    last_post_at: Option<Time>,
}

impl Standing {
    /// Whether they may not post right now (a timed silence runs out by itself).
    pub fn silenced_now(&self) -> bool {
        muted_now(self.silenced, self.silenced_until)
    }

    /// When the silence in force ends by itself.
    pub fn silenced_until(&self) -> Option<Time> {
        self.silenced_until.filter(|_| self.silenced_now())
    }

    /// When they may send again under slow mode; `None` = now.
    pub fn next_post_at(&self, conv: &ConversationRow) -> Option<Time> {
        let next = self.last_post_at? + chrono::Duration::seconds(conv.slow_mode_seconds.into());
        (next > now()).then_some(next)
    }

    fn ensure_heard(&self) -> AppResult<()> {
        ensure!(!self.silenced_now(), denied, "SILENCED", "a manager of this group stopped you from posting");
        Ok(())
    }

    fn ensure_waited(&self, conv: &ConversationRow) -> AppResult<()> {
        ensure!(
            self.next_post_at(conv).is_none(),
            precondition,
            "SLOW_MODE",
            "one message every {} seconds in this group",
            conv.slow_mode_seconds
        );
        Ok(())
    }
}

/// What these members of a conversation are held to; managers to nothing.
pub(crate) async fn standings<'e, E: PgExecutor<'e>>(
    executor: E,
    conversation_ids: &[Uuid],
    members: &[Uuid],
) -> AppResult<HashMap<(Uuid, Uuid), Standing>> {
    #[derive(sqlx::FromRow)]
    struct Row {
        conversation_id: Uuid,
        user_id: Uuid,
        #[sqlx(flatten)]
        standing: Standing,
    }
    let rows: Vec<Row> = sqlx::query_as(
        "SELECT p.conversation_id, p.user_id, p.silenced, p.silenced_until, p.last_post_at
         FROM chat_personas p
         JOIN chat_members m ON m.conversation_id = p.conversation_id AND m.user_id = p.user_id
         WHERE p.conversation_id = ANY($1) AND p.user_id = ANY($2) AND m.role = $3",
    )
    .bind(conversation_ids)
    .bind(members)
    .bind(role::MEMBER)
    .fetch_all(executor)
    .await?;
    Ok(rows.into_iter().map(|row| ((row.conversation_id, row.user_id), row.standing)).collect())
}

fn only_managers_post() -> AppError {
    AppError::denied("ONLY_MANAGERS_POST", "only the owner and admins post in this group")
}

/// Judges a new message of `sender` in `conv`, whose row is locked, and
/// starts their wait under slow mode.
pub(crate) async fn settle(
    tx: &mut Transaction<'_, Postgres>,
    conv: &ConversationRow,
    sender: Uuid,
    as_group: bool,
) -> AppResult<()> {
    if !conv.is_anonymous() {
        return Ok(());
    }
    let member = access::member_in_tx(tx, conv.id, sender).await?.ok_or_else(conversation_not_found)?;
    if member.manages() {
        return Ok(());
    }
    if as_group {
        return Err(not_allowed());
    }
    if conv.only_managers_post {
        return Err(only_managers_post());
    }
    let standing = standings(&mut **tx, &[conv.id], &[sender]).await?.remove(&(conv.id, sender)).unwrap_or_default();
    standing.ensure_heard()?;
    if conv.slow_mode_seconds > 0 {
        standing.ensure_waited(conv)?;
        sqlx::query("UPDATE chat_personas SET last_post_at = now() WHERE conversation_id = $1 AND user_id = $2")
            .bind(conv.id)
            .bind(sender)
            .execute(&mut **tx)
            .await?;
    }
    Ok(())
}

impl Chat {
    /// Fails for a member who may only read and react: `ONLY_MANAGERS_POST`,
    /// `SILENCED`.
    pub(crate) async fn ensure_may_post(&self, access: &Access) -> AppResult<()> {
        self.standing_to_post(access).await.map(|_| ())
    }

    /// [`Self::ensure_may_post`] for `messages` new ones: `SLOW_MODE` too,
    /// before anything of them is stored.
    pub(crate) async fn ensure_may_send(&self, access: &Access, messages: usize) -> AppResult<()> {
        let Some(standing) = self.standing_to_post(access).await? else { return Ok(()) };
        standing.ensure_waited(&access.conv)?;
        ensure!(
            messages <= 1 || access.conv.slow_mode_seconds == 0,
            precondition,
            "SLOW_MODE",
            "one message at a time in this group"
        );
        Ok(())
    }

    /// What the caller is held to; `None` where nothing is.
    async fn standing_to_post(&self, access: &Access) -> AppResult<Option<Standing>> {
        let conv = &access.conv;
        if !conv.is_anonymous() || access.me.manages() {
            return Ok(None);
        }
        if conv.only_managers_post {
            return Err(only_managers_post());
        }
        let key = (conv.id, access.me.user_id);
        let standing = standings(&self.core.db, &[key.0], &[key.1]).await?.remove(&key).unwrap_or_default();
        standing.ensure_heard()?;
        Ok(Some(standing))
    }

    /// Stops a member of an anonymous group from posting, until `until` or
    /// until it is lifted, or lifts that. Managers do it to those below
    /// them, as with removing; the others are not told.
    pub(crate) async fn silence_member(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        target: Uuid,
        silenced: bool,
        until: Option<Time>,
    ) -> AppResult<pb::Member> {
        let access = self.access(user_id, conversation_id).await?;
        shown::ensure_anonymous(&access.conv)?;
        let until = until.filter(|_| silenced);
        ensure!(
            until.is_none_or(|until| until > now()),
            invalid,
            "MUTE_UNTIL_INVALID",
            "the silence must end in the future"
        );
        let target = self.account_of(&access.conv, target).await?;
        self.core
            .cache
            .rate_limit(&format!("chat-silence:{user_id}"), 60, std::time::Duration::from_secs(3600))
            .await?;

        let mut tx = self.core.db.begin().await?;
        let conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if !me.manages() {
            return Err(not_allowed());
        }
        let member = access::member_in_tx(&mut tx, conversation_id, target).await?.ok_or_else(member_not_found)?;
        // Managers are held to nothing: the owner takes the role away first.
        if member.manages() {
            return Err(not_allowed());
        }
        sqlx::query(
            "UPDATE chat_personas SET silenced = $3, silenced_until = $4 WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(target)
        .bind(silenced)
        .bind(until)
        .execute(&mut *tx)
        .await?;
        // Part of what the member is shown of the conversation, kept elsewhere.
        sqlx::query(
            "UPDATE chat_members SET state_version =
                    GREATEST(state_version + 1, (extract(epoch FROM clock_timestamp()) * 1000000)::bigint)
             WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(target)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        self.push_conversation_to(conversation_id, target).await;
        let mut members = self.members_to_proto(&conv, &me, std::slice::from_ref(&member)).await?;
        members.pop().ok_or_else(member_not_found)
    }
}
