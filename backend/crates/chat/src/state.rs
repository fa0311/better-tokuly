//! Each member's private state of a conversation: preferences (pin, mute,
//! archive), hiding, message requests, and the read state: the read cursor,
//! what is unread, and the member's own unread mark.
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    events::{self, Key},
    prelude::*,
};
use tokuly_identity::users;
use tokuly_proto::chat as pb;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found, message_not_found},
    conversations::{LISTED, MAX_PINNED_CONVERSATIONS},
    events::{REQUEST_SEEN, RequestSeen},
    messages,
    model::{ConversationRow, MEMBER, MemberRow, Reads, muted_now, request, unread_now},
    view_once,
};

/// Tells that `user_id` read or answered the message request of a conversation,
/// or that their invitation to a group is over, in the transaction that changed
/// their row. The key is the person's, as that
/// of what they are told: a request told of before this is read after it, and
/// one of a later message stays unread.
pub(crate) async fn request_seen(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_id: Uuid,
) -> AppResult<()> {
    let seen = RequestSeen { conversation_id, user_id };
    events::emit(&mut **tx, REQUEST_SEEN, Key::of("user", user_id), None, &seen).await
}

/// What `UpdatePreferences` may change; `None` leaves a setting alone.
#[derive(Debug, Default)]
pub(crate) struct PreferenceChange {
    pub pinned: Option<bool>,
    pub muted: Option<bool>,
    /// With `muted = Some(true)`: when the mute ends by itself.
    pub muted_until: Option<Time>,
    pub archived: Option<bool>,
}

/// The columns of [`ReadStateRow`], from `chat_members m` joined with
/// `chat_conversations c` in one statement: what `unread_count` counts is
/// what `last_seq` covers.
const READ_STATE: &str = concat!(
    "m.conversation_id, m.state_version, c.last_seq, m.read_seq, m.read_at, ",
    unread_now!(),
    ", m.marked_unread, m.request_state, m.archived_at IS NOT NULL AS archived, m.muted, \
     m.muted_until, m.hidden_at IS NOT NULL AS hidden"
);

/// How far a member has read a conversation, what is unread in it for them,
/// and what decides in which total that counts.
#[derive(Debug, Clone, sqlx::FromRow)]
struct ReadStateRow {
    conversation_id: Uuid,
    state_version: i64,
    last_seq: i64,
    read_seq: i64,
    read_at: Option<Time>,
    unread_count: i32,
    unread_mention_count: i32,
    marked_unread: bool,
    request_state: i16,
    archived: bool,
    muted: bool,
    muted_until: Option<Time>,
    hidden: bool,
}

impl ReadStateRow {
    fn to_proto(&self) -> pb::ReadState {
        let muted = muted_now(self.muted, self.muted_until);
        pb::ReadState {
            conversation_id: self.conversation_id.to_string(),
            version: self.state_version,
            last_seq: self.last_seq,
            read_seq: self.read_seq,
            unread_count: self.unread_count,
            unread_mention_count: self.unread_mention_count,
            marked_unread: self.marked_unread,
            request_state: i32::from(self.request_state).into(),
            archived: self.archived,
            muted,
            muted_until: opt_ts(self.muted_until.filter(|_| muted)),
            hidden: self.hidden,
            ..Default::default()
        }
    }

    /// What the conversation adds to a total: its unread messages, or one
    /// for the member's own mark when there are none.
    fn counts(&self) -> i32 {
        self.unread_count.max(i32::from(self.marked_unread))
    }
}

/// The totals of a user's unread conversations. `unreadTotals` in
/// `@tokuly/core/chat` adds them up the same way.
fn totals(rows: &[ReadStateRow]) -> pb::UnreadCounts {
    let mut totals = pb::UnreadCounts::default();
    for row in rows {
        if row.request_state == request::PENDING {
            totals.pending_requests += 1;
        } else if row.archived {
            totals.archived_unread = totals.archived_unread.saturating_add(row.counts());
        } else {
            totals.unread_conversations += 1;
            if !muted_now(row.muted, row.muted_until) {
                totals.badge = totals.badge.saturating_add(row.counts());
            }
        }
    }
    totals
}

/// A change of a member's read state; see [`Chat::change_read_state`].
#[derive(Debug, Clone, Copy)]
struct ReadChange {
    /// Moves the read cursor here, unless it is further already.
    read_up_to: Option<i64>,
    /// Whether the member's own unread mark stands afterwards.
    marked_unread: bool,
}

impl Chat {
    /// Everything unread of one user, conversation by conversation, and the
    /// totals of it (the app badge).
    pub(crate) async fn unread_counts(&self, user_id: Uuid) -> AppResult<pb::GetUnreadCountsResponse> {
        let mut rows: Vec<ReadStateRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {READ_STATE} FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.user_id = $1 AND {LISTED}
               AND (m.request_state = $3 OR (m.request_state = $2 AND (m.unread_count > 0 OR m.marked_unread)))"
        )))
        .bind(user_id)
        .bind(request::ACCEPTED)
        .bind(request::PENDING)
        .fetch_all(&self.core.db)
        .await?;
        // Everything unread in it has disappeared.
        rows.retain(|row| row.request_state == request::PENDING || row.counts() > 0);
        Ok(pb::GetUnreadCountsResponse {
            unread: totals(&rows).into(),
            states: rows.iter().map(ReadStateRow::to_proto).collect(),
            ..Default::default()
        })
    }

    /// Applies preference changes of the caller to one conversation.
    pub(crate) async fn update_preferences(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        change: PreferenceChange,
    ) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        let me = &access.me;
        let mut pinned_at = me.pinned_at;
        let mut muted = me.muted;
        let mut muted_until = me.muted_until;
        let mut archived_at = me.archived_at;
        match change.muted {
            Some(true) => {
                if let Some(until) = change.muted_until {
                    ensure!(until > now(), invalid, "MUTE_UNTIL_INVALID", "the mute must end in the future");
                }
                muted = true;
                muted_until = change.muted_until;
            }
            Some(false) => {
                muted = false;
                muted_until = None;
            }
            None => {}
        }
        match change.archived {
            Some(true) => {
                archived_at = archived_at.or_else(|| Some(now()));
                // An archived conversation is out of the list it could be pinned in.
                pinned_at = None;
            }
            Some(false) => archived_at = None,
            None => {}
        }
        match change.pinned {
            Some(true) if pinned_at.is_none() => {
                let pinned: i64 = sqlx::query_scalar(
                    "SELECT count(*) FROM chat_members WHERE user_id = $1 AND pinned_at IS NOT NULL",
                )
                .bind(user_id)
                .fetch_one(&self.core.db)
                .await?;
                ensure!(
                    pinned < MAX_PINNED_CONVERSATIONS,
                    precondition,
                    "TOO_MANY_PINNED",
                    "at most {MAX_PINNED_CONVERSATIONS} conversations can be pinned"
                );
                pinned_at = Some(now());
                archived_at = None;
            }
            Some(false) => pinned_at = None,
            _ => {}
        }
        sqlx::query("UPDATE chat_members SET pinned_at = $3, muted = $4, muted_until = $5, archived_at = $6 WHERE conversation_id = $1 AND user_id = $2")
            .bind(conversation_id)
            .bind(user_id)
            .bind(pinned_at)
            .bind(muted)
            .bind(muted_until)
            .bind(archived_at)
            .execute(&self.core.db)
            .await?;
        // The caller's other devices follow.
        self.push_conversation_to(conversation_id, user_id).await;
        self.access(user_id, conversation_id).await
    }

    /// Takes a conversation out of the caller's list until the next message
    /// arrives; with `clear_history` everything so far is gone for them.
    pub(crate) async fn hide_conversation(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        clear_history: bool,
    ) -> AppResult<()> {
        let access = self.access(user_id, conversation_id).await?;
        // The read cursor stays where it is: hiding must not tell the
        // others that the caller read anything.
        let mut tx = self.core.db.begin().await?;
        // Like everything that changes who may still open a photo.
        access::lock_conversation(&mut tx, conversation_id).await?;
        sqlx::query(
            "UPDATE chat_members SET hidden_at = now(), unread_count = 0, unread_mention_count = 0, marked_unread = false, pinned_at = NULL,
                    history_from_seq = CASE WHEN $3 THEN GREATEST(history_from_seq, $4) ELSE history_from_seq END
             WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(user_id)
        .bind(clear_history)
        .bind(access.conv.last_seq)
        .execute(&mut *tx)
        .await?;
        if clear_history {
            view_once::give_up(&mut tx, conversation_id, user_id, access.conv.last_seq).await?;
        }
        tx.commit().await?;
        self.push_conversation_removed(
            conversation_id,
            user_id,
            pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_HIDDEN,
        )
        .await;
        Ok(())
    }

    /// Answers a message request. Returns the conversation when accepted.
    pub(crate) async fn respond_to_request(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        accept: bool,
    ) -> AppResult<Option<Access>> {
        let access = self.access(user_id, conversation_id).await?;
        let no_request = || AppError::precondition("NO_PENDING_REQUEST", "there is no message request to answer");
        if access.me.request_state != request::PENDING {
            return Err(no_request());
        }
        if accept {
            if !self.accept_request_of(conversation_id, user_id).await? {
                return Err(no_request());
            }
            // The sender's allowance is lifted: their view changes too.
            if let Some(other) = access.other_user() {
                self.push_conversation_to(conversation_id, other).await;
            }
            // A secret talk opens: the devices of both build its group.
            if access.conv.is_secret() {
                self.push_secret_changed(conversation_id).await;
            }
            return Ok(Some(self.access(user_id, conversation_id).await?));
        }
        // Declining is silent: nothing reaches the sender, now or later.
        let mut tx = self.core.db.begin().await?;
        let declined = sqlx::query(
            "UPDATE chat_members SET request_state = $3, hidden_at = now(), unread_count = 0, unread_mention_count = 0, marked_unread = false
             WHERE conversation_id = $1 AND user_id = $2 AND request_state = $4",
        )
        .bind(conversation_id)
        .bind(user_id)
        .bind(request::DECLINED)
        .bind(request::PENDING)
        .execute(&mut *tx)
        .await?;
        if declined.rows_affected() == 0 {
            return Err(no_request());
        }
        request_seen(&mut tx, conversation_id, user_id).await?;
        tx.commit().await?;
        self.forget_presence(conversation_id, user_id).await;
        self.push_conversation_removed(
            conversation_id,
            user_id,
            pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_DECLINED,
        )
        .await;
        if access.conv.is_secret()
            && let Some(other) = access.other_user()
        {
            self.push_direct_of_secret(user_id, other, user_id).await;
        }
        Ok(None)
    }

    /// Takes back the message request `user_id` sent, while the other side has not accepted it:
    /// nothing of it is left for either of the two.
    pub(crate) async fn withdraw_request(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<()> {
        let access = self.access(user_id, conversation_id).await?;
        let no_request = || AppError::precondition("NO_PENDING_REQUEST", "there is no message request to take back");
        let Some(other) = access.other_user().filter(|_| access.conv.is_direct()) else { return Err(no_request()) };

        let mut tx = self.core.db.begin().await?;
        // Orders this with the sender's next message, and the rows of the two with an answer.
        let conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let members: Vec<MemberRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MEMBER} FROM chat_members m WHERE m.conversation_id = $1 ORDER BY m.user_id FOR UPDATE"
        )))
        .bind(conversation_id)
        .fetch_all(&mut *tx)
        .await?;
        let member = |id: Uuid| members.iter().find(|member| member.user_id == id);
        let (Some(mine), Some(theirs)) = (member(user_id), member(other)) else { return Err(no_request()) };
        // One they declined is taken back alike: the sender must not learn that it was.
        let waiting = mine.is_accepted() && theirs.request_state != request::ACCEPTED;
        // Whoever cleared their own history has nothing left to see, and the request stands with the other.
        if !waiting || conv.last_seq <= mine.history_from_seq.min(theirs.history_from_seq) {
            return Err(no_request());
        }
        let sent: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM chat_live_messages WHERE conversation_id = $1 AND sender_id = $2 AND deleted_at IS NULL ORDER BY seq",
        )
        .bind(conversation_id)
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        for message_id in sent {
            messages::tombstone_in(&mut tx, message_id, Some(user_id), false).await?;
        }
        // Neither sees where the messages were, a later request included.
        sqlx::query(
            "UPDATE chat_members SET hidden_at = now(), unread_count = 0, unread_mention_count = 0, marked_unread = false, pinned_at = NULL,
                    history_from_seq = $2
             WHERE conversation_id = $1",
        )
        .bind(conversation_id)
        .bind(conv.last_seq)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;

        let reason = pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_WITHDRAWN;
        self.push_conversation_removed(conversation_id, user_id, reason).await;
        // For whoever declined it, it is gone since then.
        if theirs.request_state != request::DECLINED {
            self.push_conversation_removed(conversation_id, other, reason).await;
        }
        Ok(())
    }

    /// Turns a waiting message request of `user_id` into an ordinary
    /// conversation. Returns whether there was one; the user's devices are
    /// told when so.
    pub(crate) async fn accept_request_of(&self, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let accepted = sqlx::query("UPDATE chat_members SET request_state = $3 WHERE conversation_id = $1 AND user_id = $2 AND request_state = $4")
            .bind(conversation_id)
            .bind(user_id)
            .bind(request::ACCEPTED)
            .bind(request::PENDING)
            .execute(&mut *tx)
            .await?
            .rows_affected()
            > 0;
        if accepted {
            request_seen(&mut tx, conversation_id, user_id).await?;
        }
        tx.commit().await?;
        if accepted {
            self.push_conversation_to(conversation_id, user_id).await;
        }
        Ok(accepted)
    }

    /// Moves the caller's read cursor forward to `message_id` (or to the
    /// latest message) and takes back their own unread mark.
    pub(crate) async fn mark_read(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        message_id: Option<Uuid>,
    ) -> AppResult<pb::ReadState> {
        let access = self.access(user_id, conversation_id).await?;
        let target = match message_id {
            Some(message_id) => {
                let seq: Option<i64> =
                    sqlx::query_scalar("SELECT seq FROM chat_live_messages WHERE id = $1 AND conversation_id = $2")
                        .bind(message_id)
                        .bind(conversation_id)
                        .fetch_optional(&self.core.db)
                        .await?;
                seq.filter(|seq| access.sees(*seq)).ok_or_else(message_not_found)?
            }
            None => access.conv.last_seq,
        };
        self.change_read_state(&access, ReadChange { read_up_to: Some(target), marked_unread: false }).await
    }

    /// Puts the caller's own unread mark on a conversation, or takes it back.
    pub(crate) async fn set_marked_unread(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        marked_unread: bool,
    ) -> AppResult<pb::ReadState> {
        let access = self.access(user_id, conversation_id).await?;
        if marked_unread {
            self.ensure_accepted(&access)?;
        }
        self.change_read_state(&access, ReadChange { read_up_to: None, marked_unread }).await
    }

    /// The one place a member's read state changes at their own request.
    /// Tells their other devices when something did, and the other members
    /// when the read cursor moved.
    async fn change_read_state(&self, access: &Access, change: ReadChange) -> AppResult<pb::ReadState> {
        let (conversation_id, user_id) = (access.conv.id, access.me.user_id);
        let mut tx = self.core.db.begin().await?;
        // A message on its way moves this row too: with it locked, the
        // statements below see every message it counts, and no other.
        let before: Option<(i64, i64)> = sqlx::query_as(
            "SELECT read_seq, state_version FROM chat_members WHERE conversation_id = $1 AND user_id = $2 FOR UPDATE",
        )
        .bind(conversation_id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let (read_before, version_before) = before.ok_or_else(conversation_not_found)?;
        // Counting from the messages themselves (rather than subtracting)
        // also repairs a counter that drifted.
        sqlx::query(
            "WITH unread AS (
                 SELECT count(*) AS total,
                        count(*) FILTER (WHERE x.mention_all OR x.mentions @> jsonb_build_array(jsonb_build_object('user_id', $2::text))) AS mentions
                 FROM chat_members me JOIN chat_live_messages x ON x.conversation_id = me.conversation_id
                 WHERE me.conversation_id = $1 AND me.user_id = $2
                   AND x.seq > GREATEST(me.read_seq, me.history_from_seq, $3)
                   AND x.sender_id IS NOT NULL AND x.sender_id <> $2
                   AND x.kind <> 6 AND x.deleted_at IS NULL AND NOT x.mls_control
             )
             UPDATE chat_members m SET
                 read_seq = GREATEST(m.read_seq, $3),
                 read_at = CASE WHEN $3 > m.read_seq THEN now() ELSE m.read_at END,
                 unread_count = CASE WHEN m.hidden_at IS NULL THEN unread.total ELSE 0 END,
                 unread_mention_count = CASE WHEN m.hidden_at IS NULL THEN unread.mentions ELSE 0 END,
                 marked_unread = $4
             FROM unread
             WHERE m.conversation_id = $1 AND m.user_id = $2",
        )
        .bind(conversation_id)
        .bind(user_id)
        .bind(change.read_up_to.unwrap_or(0))
        .bind(change.marked_unread)
        .execute(&mut *tx)
        .await?;
        let row: ReadStateRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {READ_STATE} FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.conversation_id = $1 AND m.user_id = $2"
        )))
        .bind(conversation_id)
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
        if row.read_seq > read_before && row.request_state == request::PENDING {
            request_seen(&mut tx, conversation_id, user_id).await?;
        }
        tx.commit().await?;

        let state = row.to_proto();
        if row.state_version > version_before {
            self.push_to([user_id], pb::ReadStateChanged { state: state.clone().into(), ..Default::default() }).await;
        }
        // Looking at a message request must not tell its sender.
        if row.read_seq > read_before && access.me.is_accepted() {
            self.push_read_receipt(
                &access.conv,
                user_id,
                read_before,
                Reads { read_seq: row.read_seq, ..access.me.reads },
                row.read_at,
            )
            .await;
        }
        Ok(state)
    }

    /// Tells members, each their own, what is unread in a conversation for
    /// them after something other than themselves changed it.
    pub(crate) async fn push_read_states(&self, conversation_id: Uuid, user_ids: &[Uuid]) -> AppResult<()> {
        if user_ids.is_empty() {
            return Ok(());
        }
        #[derive(sqlx::FromRow)]
        struct Of {
            user_id: Uuid,
            #[sqlx(flatten)]
            state: ReadStateRow,
        }
        let rows: Vec<Of> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT m.user_id, {READ_STATE} FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.conversation_id = $1 AND m.user_id = ANY($2)"
        )))
        .bind(conversation_id)
        .bind(user_ids)
        .fetch_all(&self.core.db)
        .await?;
        for row in rows {
            let event = pb::ReadStateChanged { state: row.state.to_proto().into(), ..Default::default() };
            self.push_to([row.user_id], event).await;
        }
        Ok(())
    }

    /// Who has read a message: every accepted member other than its sender
    /// who was there and whose cursor is at or past it, most recent reader first, and how many
    /// of those who were there have not. In an anonymous group only the latter.
    pub(crate) async fn read_receipts(
        &self,
        conv: &ConversationRow,
        seq: i64,
        sender_id: Option<Uuid>,
    ) -> AppResult<(Vec<pb::ReadReceipt>, i32)> {
        let members: Vec<MemberRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MEMBER} FROM chat_members m
             WHERE m.conversation_id = $1 AND m.request_state = $2 AND m.user_id IS DISTINCT FROM $3
             ORDER BY m.read_at DESC NULLS LAST, m.user_id"
        )))
        .bind(conv.id)
        .bind(request::ACCEPTED)
        .bind(sender_id)
        .fetch_all(&self.core.db)
        .await?;
        let (readers, others): (Vec<&MemberRow>, Vec<&MemberRow>) = members
            .iter()
            .filter(|member| member.reads.were_there(seq))
            .partition(|member| member.reads.have_read(seq));
        if conv.is_anonymous() {
            return Ok((Vec::new(), others.len() as i32));
        }
        let ids: Vec<Uuid> = readers.iter().map(|member| member.user_id).collect();
        let accounts = tokuly_identity::summaries(&self.core, &ids).await?;
        let receipts = readers
            .into_iter()
            .map(|member| pb::ReadReceipt {
                user: users::pick(&accounts, member.user_id).into(),
                read_at: opt_ts(member.read_at),
                ..Default::default()
            })
            .collect();
        Ok((receipts, others.len() as i32))
    }
}
