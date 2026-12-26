//! Joining a group by an invite: a link, shown as a QR code too, that lets
//! whoever holds it in without being anyone's friend.
//!
//! - An invite is its creator's word: it works while they may invite to the
//!   group (its managers, and every member where the group says so). That is
//!   checked on every use ([`usable`]), and what takes the right away ends
//!   the invite for good ([`end_unentitled_tx`]), so it does not come back
//!   with the role. In an anonymous group an invite is the group's: its
//!   managers alone make them, nobody is told who did, and it lasts when they
//!   go (that it ended would tell).
//! - Who may come in is decided once, in [`Chat::may_join`]: nobody in
//!   a block with one of the group's managers or with the invite's creator,
//!   and nobody a member's own `group_joins_from` keeps out (the reach
//!   policy, `Action::JoinGroup`).
//!   Blocks with ordinary members do not count, as when a friend adds
//!   someone: a group is not touched by blocks. An anonymous group keeps
//!   nobody out: the refusal would tell that a certain person is in it.
//! - The preview and joining refuse alike: a full group (`TOO_MANY_MEMBERS`,
//!   or `TOO_MANY_JOIN_REQUESTS` where joiners wait for a manager) and a
//!   removal (`REMOVED_FROM_GROUP`) are said as such. `INVITE_INVALID` is the
//!   answer to an unknown, ended or used-up code, and to whoever
//!   [`Chat::may_join`] keeps out: a block is told to nobody.
//! - The membership is read before the conversation is locked (the policy
//!   asks other tables through the pool, which a held transaction must not
//!   wait for) and compared again under the lock: when someone joined in
//!   between, the decision is made again for them.
//! - What the page of a link shows is open to anyone, so a group's picture
//!   passes the gate of open content (`tokuly_media::gate`) when an invite is
//!   made, and a new picture does while one works ([`icon_audience`]).
//! - A group may make joiners wait for a manager (`join_approval`); a member
//!   a manager removed comes back by no invite until a manager allows it.
use std::{collections::HashSet, time::Duration};

use sqlx::{Postgres, Transaction};
use tokuly_core::{events, ids::random_base62, outbound, prelude::*};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::{
    chat as pb,
    common::{PageInfo, UserSummary},
};
use tokuly_social::{graph, reach};

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    conversations::{ensure_group, icon_holder, not_allowed},
    disappearing::StaysOn,
    events::{MEMBER_JOINED, MemberJoined},
    model::{ConversationRow, MEMBER, MemberRow, SystemPayload, kind, role},
    notices,
    send::{Draft, Posted},
    shown,
};

/// Usable invites one group may have at a time.
const MAX_ACTIVE_INVITES: i64 = 20;
/// Characters of an invite code (base 62: about 95 bits).
const INVITE_CODE_LENGTH: usize = 16;
/// The longest an invite lasts when it expires at all.
const MAX_INVITE_SECONDS: i32 = 30 * 86_400;
/// The most uses an invite can be limited to.
const MAX_INVITE_USES: i32 = 1000;
/// People who may wait for approval in one group at a time.
const MAX_WAITING_REQUESTS: i64 = 100;
/// Days a declined requester waits before their asking reaches the managers again.
const REQUEST_COOLDOWN_DAYS: i32 = 7;
/// Times a join decides again because someone else joined under it.
const JOIN_ATTEMPTS: usize = 12;
/// Ended invites a manager still sees, for who came by them.
const MAX_ENDED_INVITES: i64 = 20;
/// The longest a join waits for the others that join the same group, and the
/// longest one of them has its turn.
const TURN_WAIT: Duration = Duration::from_secs(10);
const TURN: Duration = Duration::from_secs(5);
/// Tries per account, and per address (a whole class sits behind one).
const PREVIEWS_PER_MINUTE: (u32, u32) = (30, 240);
const JOINS_PER_HOUR: (u32, u32) = (30, 400);
/// Times a day one person's asking reaches the managers of one group.
const ASKS_PER_DAY: u32 = 3;

const INVITE: &str =
    "i.id, i.conversation_id, i.code, i.created_by, i.max_uses, i.use_count, i.expires_at, i.created_at";

/// SQL: an invite (aliased `i`) leads to an anonymous group.
fn anonymous() -> String {
    format!(
        "EXISTS (SELECT 1 FROM chat_conversations ac WHERE ac.id = i.conversation_id AND ac.kind = {})",
        kind::ANONYMOUS
    )
}

/// SQL: the creator of an invite (aliased `i`) may invite to its group, or the
/// invite is the group's own.
fn entitled() -> String {
    format!(
        "(EXISTS (SELECT 1 FROM chat_members cm JOIN chat_conversations cc ON cc.id = cm.conversation_id
                  WHERE cm.conversation_id = i.conversation_id AND cm.user_id = i.created_by
                    AND (cm.role >= {} OR cc.members_can_invite))
          OR {})",
        role::ADMIN,
        anonymous()
    )
}

/// SQL: an invite (aliased `i`) can be used now: not revoked, expired or used
/// up, and its creator may still invite and is not suspended.
fn usable() -> String {
    format!(
        "(i.revoked_at IS NULL AND (i.expires_at IS NULL OR i.expires_at > now())
          AND (i.max_uses = 0 OR i.use_count < i.max_uses) AND {}
          AND (EXISTS (SELECT 1 FROM users cu WHERE cu.id = i.created_by
                       AND cu.deleted_at IS NULL AND cu.banned_at IS NULL) OR {}))",
        entitled(),
        anonymous()
    )
}

/// Ends the invites of everyone who may no longer invite to the group:
/// whatever changes a role, a membership or `members_can_invite` calls it in
/// its transaction.
pub(crate) async fn end_unentitled_tx(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid) -> AppResult<()> {
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "UPDATE chat_invites i SET revoked_at = now()
         WHERE i.conversation_id = $1 AND i.revoked_at IS NULL AND NOT {}",
        entitled()
    )))
    .bind(conversation_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Who sees the picture of a group: its members, or anyone while a link to it
/// works.
pub(crate) async fn icon_audience(conn: &mut sqlx::PgConnection, conversation_id: Uuid) -> AppResult<assets::Audience> {
    let (linked, anonymous): (bool, bool) = sqlx::query_as(
        "SELECT EXISTS (SELECT 1 FROM chat_invites WHERE conversation_id = $1 AND revoked_at IS NULL
                        AND (expires_at IS NULL OR expires_at > now())),
                EXISTS (SELECT 1 FROM chat_conversations WHERE id = $1 AND kind = $2)",
    )
    .bind(conversation_id)
    .bind(kind::ANONYMOUS)
    .fetch_one(conn)
    .await?;
    let audience = if linked { assets::Audience::OPEN } else { assets::Audience::CHOSEN };
    Ok(audience.unnamed_if(anonymous))
}

/// The same once there is a link.
fn icon_with_link(conv: &ConversationRow) -> assets::Audience {
    assets::Audience::OPEN.unnamed_if(conv.is_anonymous())
}

/// Takes back the requests to join `conversation_id` of `user_ids` (they were
/// added by a member) and the uses they held.
pub(crate) async fn withdraw_requests_tx(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_ids: &[Uuid],
) -> AppResult<()> {
    sqlx::query(
        "WITH gone AS (
             DELETE FROM chat_join_requests WHERE conversation_id = $1 AND user_id = ANY($2)
             RETURNING invite_id, declined_at)
         UPDATE chat_invites i SET use_count = i.use_count - held.uses
         FROM (SELECT invite_id, count(*)::int AS uses FROM gone WHERE declined_at IS NULL GROUP BY invite_id) held
         WHERE i.id = held.invite_id",
    )
    .bind(conversation_id)
    .bind(user_ids)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// The page an invite opens.
pub(crate) fn path_of(code: &str) -> String {
    tokuly_core::pages::GROUP_INVITE.path(code)
}

#[derive(Debug, Clone, sqlx::FromRow)]
struct InviteRow {
    id: Uuid,
    conversation_id: Uuid,
    code: String,
    created_by: Uuid,
    max_uses: i32,
    use_count: i32,
    expires_at: Option<Time>,
    created_at: Time,
    active: bool,
}

/// The columns of an [`InviteRow`].
fn invite_columns() -> String {
    format!("{INVITE}, {} AS active", usable())
}

/// The answer to an unknown, ended or used-up code, and to whoever the rules
/// of [`Chat::may_join`] keep out.
fn invite_invalid() -> AppError {
    AppError::not_found("INVITE_INVALID", "this invite does not exist or can no longer be used")
}

fn removed_from_group() -> AppError {
    AppError::denied("REMOVED_FROM_GROUP", "a manager removed you from this group; ask them to add you again")
}

fn request_not_found() -> AppError {
    AppError::not_found("JOIN_REQUEST_NOT_FOUND", "this person is not waiting to join")
}

/// Where someone stands after [`Chat::join_by_invite`].
pub(crate) enum Joined {
    Member(Box<Access>),
    Requested,
}

/// What a committed join leaves to push.
struct Admitted {
    member: MemberRow,
    posted: Vec<Posted>,
}

impl Chat {
    /// `creator`: `None` in an anonymous group, where nobody is told.
    fn invite_proto(&self, invite: &InviteRow, creator: Option<UserSummary>) -> pb::GroupInvite {
        pb::GroupInvite {
            id: invite.id.to_string(),
            conversation_id: invite.conversation_id.to_string(),
            code: invite.code.clone(),
            url: self.core.web_url(&path_of(&invite.code)),
            expires_at: opt_ts(invite.expires_at),
            max_uses: invite.max_uses,
            // Only in an anonymous group is no maker told: there a link given to
            // one person would tell by its count which persona is theirs.
            use_count: if creator.is_some() { invite.use_count } else { 0 },
            creator: creator.into(),
            created_at: ts(invite.created_at),
            active: invite.active,
            ..Default::default()
        }
    }

    /// Who made an invite, as the managers see it.
    async fn maker_shown(&self, conv: &ConversationRow, maker: Uuid) -> AppResult<Option<UserSummary>> {
        if conv.is_anonymous() {
            return Ok(None);
        }
        Ok(Some(tokuly_identity::summary(&self.core, maker).await?))
    }

    /// The caller's access to a group they manage.
    async fn managed_group(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        if !access.me.manages() {
            return Err(not_allowed());
        }
        Ok(access)
    }

    /// The caller's access to a group they may invite to.
    async fn invitable_group(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        if !access.me.manages() && !access.conv.members_can_invite {
            return Err(not_allowed());
        }
        Ok(access)
    }

    // ───────────────────────────── managing invites ─────────────────────────────

    pub(crate) async fn create_group_invite(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        expires_in_seconds: i32,
        max_uses: i32,
    ) -> AppResult<pb::GroupInvite> {
        let access = self.invitable_group(user_id, conversation_id).await?;
        ensure!(
            (0..=MAX_INVITE_SECONDS).contains(&expires_in_seconds),
            invalid,
            "EXPIRY_INVALID",
            "an invite expires within 30 days, or never (0)"
        );
        ensure!(
            (0..=MAX_INVITE_USES).contains(&max_uses),
            invalid,
            "MAX_USES_INVALID",
            "an invite can be used up to {MAX_INVITE_USES} times, or without limit (0)"
        );
        // A link for one person that has stopped working says who came in just then.
        if max_uses > 0 {
            shown::ensure_not_anonymous(&access.conv)?;
        }
        self.limit_making(user_id).await?;
        let creator = self.maker_shown(&access.conv, user_id).await?;
        assets::admit_held_by(&self.core, &icon_holder(conversation_id), &[], icon_with_link(&access.conv)).await?;
        let mut tx = self.core.db.begin().await?;
        self.lock_to_invite(&mut tx, conversation_id, user_id).await?;
        let active: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT count(*) FROM chat_invites i WHERE i.conversation_id = $1 AND {}",
            usable()
        )))
        .bind(conversation_id)
        .fetch_one(&mut *tx)
        .await?;
        ensure!(
            active < MAX_ACTIVE_INVITES,
            precondition,
            "TOO_MANY_INVITES",
            "revoke an invite before creating another"
        );
        let invite = insert_invite(&mut tx, conversation_id, user_id, max_uses, i64::from(expires_in_seconds)).await?;
        tx.commit().await?;
        Ok(self.invite_proto(&invite, creator))
    }

    async fn limit_making(&self, user_id: Uuid) -> AppResult<()> {
        self.core.cache.rate_limit(&format!("chat-invite-create:{user_id}"), 30, Duration::from_secs(3600)).await
    }

    /// Locks the group for a new invite (so their cap holds), reads the
    /// caller's right under the lock (whoever lost it meanwhile makes none)
    /// and opens the group's picture to whoever will hold the link.
    async fn lock_to_invite(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        conversation_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<MemberRow> {
        let conv = access::lock_conversation(tx, conversation_id).await?;
        let me = access::member_in_tx(tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if !me.manages() && !conv.members_can_invite {
            return Err(not_allowed());
        }
        // The gate was asked before the transaction; this looks once more.
        let shown = assets::Shown::as_admitted(icon_with_link(&conv));
        assets::set_shown(&mut *tx, &icon_holder(conversation_id), shown).await?;
        Ok(me)
    }

    /// Ends an invite and puts another in its place in one transaction: no
    /// moment has both, and none has neither.
    pub(crate) async fn reset_group_invite(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        invite_id: Uuid,
    ) -> AppResult<pb::GroupInvite> {
        let access = self.invitable_group(user_id, conversation_id).await?;
        self.limit_making(user_id).await?;
        let creator = self.maker_shown(&access.conv, user_id).await?;
        assets::admit_held_by(&self.core, &icon_holder(conversation_id), &[], icon_with_link(&access.conv)).await?;
        let mut tx = self.core.db.begin().await?;
        let me = self.lock_to_invite(&mut tx, conversation_id, user_id).await?;
        let old: Option<(i32, i64)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE chat_invites i SET revoked_at = now()
             WHERE i.id = $1 AND i.conversation_id = $2 AND ($3 OR i.created_by = $4) AND {}
             RETURNING i.max_uses, coalesce(round(extract(epoch FROM i.expires_at - i.created_at)), 0)::bigint",
            usable()
        )))
        .bind(invite_id)
        .bind(conversation_id)
        .bind(me.manages())
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let (max_uses, seconds) = old.ok_or_else(invite_invalid)?;
        let invite = insert_invite(&mut tx, conversation_id, user_id, max_uses, seconds).await?;
        tx.commit().await?;
        Ok(self.invite_proto(&invite, creator))
    }

    /// The invites that work, then those that ended after someone used them;
    /// a member who does not manage the group sees their own working ones. In an
    /// anonymous group the ended ones are left out: that one is there says it was used.
    pub(crate) async fn list_group_invites(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<Vec<pb::GroupInvite>> {
        let access = self.invitable_group(user_id, conversation_id).await?;
        let told = !access.conv.is_anonymous();
        let rows: Vec<InviteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "WITH known AS (
                 SELECT {} FROM chat_invites i WHERE i.conversation_id = $1 AND ($2 OR i.created_by = $3)),
             ended AS (
                 SELECT * FROM known k WHERE NOT k.active AND $2
                   AND EXISTS (SELECT 1 FROM chat_invite_uses u WHERE u.invite_id = k.id)
                 ORDER BY k.id DESC LIMIT $4)
             SELECT * FROM (SELECT * FROM known WHERE active UNION ALL SELECT * FROM ended) shown
             ORDER BY active DESC, id DESC",
            invite_columns()
        )))
        .bind(conversation_id)
        .bind(access.me.manages())
        .bind(user_id)
        .bind(if told { MAX_ENDED_INVITES } else { 0 })
        .fetch_all(&self.core.db)
        .await?;
        let creators: Vec<Uuid> = rows.iter().map(|row| row.created_by).collect();
        let summaries = tokuly_identity::summaries(&self.core, &creators).await?;
        let creator = |row: &InviteRow| told.then(|| users::pick(&summaries, row.created_by));
        Ok(rows.iter().map(|row| self.invite_proto(row, creator(row))).collect())
    }

    pub(crate) async fn revoke_group_invite(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        invite_id: Uuid,
    ) -> AppResult<()> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        // Somebody else's invite is not told apart from none.
        let known: Option<Uuid> = sqlx::query_scalar(
            "UPDATE chat_invites SET revoked_at = coalesce(revoked_at, now())
             WHERE id = $1 AND conversation_id = $2 AND ($3 OR created_by = $4) RETURNING id",
        )
        .bind(invite_id)
        .bind(conversation_id)
        .bind(access.me.manages())
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?;
        known.map(|_| ()).ok_or_else(invite_invalid)
    }

    /// Who joined by an invite, latest first.
    pub(crate) async fn list_invite_uses(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        invite_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<pb::GroupInviteUse>, PageInfo)> {
        let access = self.managed_group(user_id, conversation_id).await?;
        // A link sent to one person would tell which persona is theirs.
        shown::ensure_not_anonymous(&access.conv)?;
        let known: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM chat_invites WHERE id = $1 AND conversation_id = $2)")
                .bind(invite_id)
                .bind(conversation_id)
                .fetch_one(&self.core.db)
                .await?;
        if !known {
            return Err(invite_invalid());
        }
        let after: Option<(Time, Uuid)> = page.decode()?;
        let mut rows: Vec<(Uuid, Time)> = sqlx::query_as(
            "SELECT user_id, joined_at FROM chat_invite_uses
             WHERE invite_id = $1 AND ($2::timestamptz IS NULL OR (joined_at, user_id) < ($2, $3))
             ORDER BY joined_at DESC, user_id DESC LIMIT $4",
        )
        .bind(invite_id)
        .bind(after.map(|(at, _)| at))
        .bind(after.map(|(_, id)| id))
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |(id, at)| (*at, *id));
        let ids: Vec<Uuid> = rows.iter().map(|(id, _)| *id).collect();
        let summaries = tokuly_identity::summaries(&self.core, &ids).await?;
        let uses = rows
            .into_iter()
            .map(|(id, at)| pb::GroupInviteUse {
                user: users::pick(&summaries, id).into(),
                joined_at: ts(at),
                ..Default::default()
            })
            .collect();
        Ok((uses, info))
    }

    // ───────────────────────────── removed members ─────────────────────────────

    /// People a manager removed, latest first.
    pub(crate) async fn list_removed_members(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<pb::RemovedMember>, PageInfo)> {
        self.managed_group(user_id, conversation_id).await?;
        // The client can read the cursor: it has the ID the person is shown with.
        let after: Option<(Time, Uuid)> = page.decode()?;
        let mut rows: Vec<(Uuid, Time, Uuid)> = sqlx::query_as(
            "SELECT r.user_id, r.removed_at, COALESCE(p.id, r.user_id) AS shown_id FROM chat_removed_members r
             LEFT JOIN chat_personas p ON p.conversation_id = r.conversation_id AND p.user_id = r.user_id
             WHERE r.conversation_id = $1
               AND ($2::timestamptz IS NULL OR (r.removed_at, COALESCE(p.id, r.user_id)) < ($2, $3))
             ORDER BY r.removed_at DESC, shown_id DESC LIMIT $4",
        )
        .bind(conversation_id)
        .bind(after.map(|(at, _)| at))
        .bind(after.map(|(_, id)| id))
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |(_, at, shown_id)| (*at, *shown_id));
        let shown = self.shown_in(conversation_id, &rows.iter().map(|(id, ..)| *id).collect::<Vec<_>>()).await?;
        let members = rows
            .into_iter()
            .map(|(id, at, _)| pb::RemovedMember {
                user: shown.person(conversation_id, id).into(),
                removed_at: ts(at),
                ..Default::default()
            })
            .collect();
        Ok((members, info))
    }

    /// Invites work for `target` again.
    pub(crate) async fn allow_removed_member(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        target: Uuid,
    ) -> AppResult<()> {
        let access = self.managed_group(user_id, conversation_id).await?;
        let target = self.account_of(&access.conv, target).await?;
        sqlx::query("DELETE FROM chat_removed_members WHERE conversation_id = $1 AND user_id = $2")
            .bind(conversation_id)
            .bind(target)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    // ───────────────────────────── using an invite ─────────────────────────────

    /// The invite with this code, if it can still be used; one that ended is
    /// still there for whoever asked to join by it, to see that they wait and
    /// to withdraw. (Else the last use of an invite would hide the wait, and a
    /// decline, which gives the use back, would show itself.)
    async fn find_invite(&self, viewer: Option<Uuid>, code: &str) -> AppResult<InviteRow> {
        let code = code.trim();
        let plausible = code.len() == INVITE_CODE_LENGTH && code.bytes().all(|b| b.is_ascii_alphanumeric());
        if !plausible {
            return Err(invite_invalid());
        }
        let invite: Option<InviteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {} FROM chat_invites i WHERE i.code = $1 AND ({} OR EXISTS (
                 SELECT 1 FROM chat_join_requests q WHERE q.invite_id = i.id AND q.user_id = $2 AND {}))",
            invite_columns(),
            usable(),
            asked()
        )))
        .bind(code)
        .bind(viewer)
        .fetch_optional(&self.core.db)
        .await?;
        invite.ok_or_else(invite_invalid)
    }

    /// Everyone in the group: what a join is decided against and compared
    /// with under the lock.
    async fn membership(&self, conversation_id: Uuid) -> AppResult<HashSet<Uuid>> {
        let members: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1")
            .bind(conversation_id)
            .fetch_all(&self.core.db)
            .await?;
        Ok(members.into_iter().collect())
    }

    /// Whether `user_id` may come to share the group with `members` by
    /// `invite`: no block with the people who answer for the group or for the
    /// invite, and the reach policy with every member. An anonymous group
    /// admits everyone: a refusal would say who is there.
    async fn may_join(
        &self,
        user_id: Uuid,
        conv: &ConversationRow,
        invite: &InviteRow,
        members: &[Uuid],
    ) -> AppResult<bool> {
        let core = &self.core;
        if conv.is_anonymous() {
            return Ok(true);
        }
        let mut answering: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND role >= $2")
                .bind(invite.conversation_id)
                .bind(role::ADMIN)
                .fetch_all(&core.db)
                .await?;
        answering.push(invite.created_by);
        let blocked: HashSet<Uuid> = graph::blocked_ids_either(core, user_id).await?.into_iter().collect();
        // Tokuly Bot is nobody to meet.
        let bot = self.bot_id().await?;
        let people: Vec<Uuid> = members.iter().copied().filter(|id| *id != bot).collect();
        let kept_apart = reach::kept_from_members(core, user_id, reach::Action::JoinGroup, &people).await?;
        Ok(!kept_apart && !answering.iter().any(|id| blocked.contains(id)))
    }

    /// Refuses whom a manager removed and did not allow back.
    async fn ensure_not_removed(
        &self,
        conn: &mut sqlx::PgConnection,
        conversation_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<()> {
        let removed: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM chat_removed_members WHERE conversation_id = $1 AND user_id = $2)",
        )
        .bind(conversation_id)
        .bind(user_id)
        .fetch_one(conn)
        .await?;
        if removed { Err(removed_from_group()) } else { Ok(()) }
    }

    fn ensure_seat(&self, conv: &ConversationRow) -> AppResult<()> {
        ensure!(
            conv.member_count < self.cfg.max_group_members,
            precondition,
            "TOO_MANY_MEMBERS",
            "a group can have at most {} members",
            self.cfg.max_group_members
        );
        Ok(())
    }

    /// Refuses when the group does not take one more person: into the group,
    /// or, where it approves joiners, among those who wait.
    async fn ensure_room(&self, conn: &mut sqlx::PgConnection, conv: &ConversationRow) -> AppResult<()> {
        if !conv.join_approval {
            return self.ensure_seat(conv);
        }
        let waiting: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM chat_join_requests WHERE conversation_id = $1 AND declined_at IS NULL",
        )
        .bind(conv.id)
        .fetch_one(conn)
        .await?;
        ensure!(
            waiting < MAX_WAITING_REQUESTS,
            precondition,
            "TOO_MANY_JOIN_REQUESTS",
            "too many people are waiting to join this group"
        );
        Ok(())
    }

    /// One try of `viewer` or, without an account, of an address: codes are
    /// found only by trying, so the tries are few for both.
    async fn limit_tries(
        &self,
        what: &str,
        viewer: Option<Uuid>,
        ip: &str,
        (own, address): (u32, u32),
        window: Duration,
    ) -> AppResult<()> {
        let cache = &self.core.cache;
        if let Some(viewer) = viewer {
            cache.rate_limit(&format!("chat-invite-{what}:{viewer}"), own, window).await?;
        }
        cache.rate_limit(&format!("chat-invite-{what}:address:{ip}"), address, window).await
    }

    /// The invite with this code and its group, as `viewer` may see them:
    /// refused as joining would be, so that what an invite shows and whom it
    /// admits never differ. The preview and the card of a link both ask this.
    pub(crate) async fn invite_seen_by(
        &self,
        viewer: Option<Uuid>,
        code: &str,
    ) -> AppResult<(Uuid, ConversationRow, pb::GroupInviteStanding)> {
        use pb::GroupInviteStanding::*;
        let invite = self.find_invite(viewer, code).await?;
        let conv = access::find_conversation(&self.core, invite.conversation_id).await?.ok_or_else(invite_invalid)?;
        let mut standing = GROUP_INVITE_STANDING_NONE;
        if let Some(viewer) = viewer {
            let members = self.membership(conv.id).await?;
            if members.contains(&viewer) {
                return Ok((invite.id, conv, GROUP_INVITE_STANDING_MEMBER));
            }
            if !self.may_join(viewer, &conv, &invite, &members.into_iter().collect::<Vec<_>>()).await? {
                return Err(invite_invalid());
            }
            let mut conn = self.core.db.acquire().await?;
            self.ensure_not_removed(&mut conn, conv.id, viewer).await?;
            if has_request(&mut conn, conv.id, viewer).await? {
                standing = GROUP_INVITE_STANDING_REQUESTED;
            }
        }
        if standing == GROUP_INVITE_STANDING_NONE {
            self.ensure_room(&mut *self.core.db.acquire().await?, &conv).await?;
        }
        Ok((invite.id, conv, standing))
    }

    pub(crate) async fn preview_group_invite(
        &self,
        viewer: Option<Uuid>,
        ip: &str,
        code: &str,
    ) -> AppResult<pb::PreviewGroupInviteResponse> {
        self.limit_tries("preview", viewer, ip, PREVIEWS_PER_MINUTE, Duration::from_secs(60)).await?;
        let (_, conv, standing) = self.invite_seen_by(viewer, code).await?;
        let member = standing == pb::GroupInviteStanding::GROUP_INVITE_STANDING_MEMBER;
        Ok(pb::PreviewGroupInviteResponse {
            name: conv.name.clone(),
            icon: assets::image_from_json(conv.icon.as_ref()).into(),
            member_count: conv.member_count,
            join_approval: conv.join_approval,
            anonymous: conv.is_anonymous(),
            standing: standing.into(),
            conversation_id: if member { conv.id.to_string() } else { String::new() },
            ..Default::default()
        })
    }

    /// Makes `user_id` a member inside `tx` (the conversation is locked and
    /// has room): the row, the count, the line in the conversation and the
    /// event, and that they came by `invite_id`, whose use is spent already.
    /// `added_by` is the manager who approved them; `None` when the invite
    /// let them in by itself. `stays_on` was asked before the lock.
    async fn admit_tx(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        conv: &mut ConversationRow,
        user_id: Uuid,
        invite_id: Uuid,
        added_by: Option<Uuid>,
        stays_on: &StaysOn,
    ) -> AppResult<Admitted> {
        self.ensure_seat(conv)?;
        if conv.is_anonymous() {
            shown::ensure_persona_tx(tx, conv.id, user_id).await?;
        }
        // They see the conversation from here on, like anyone who is added.
        let member: MemberRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_members AS m (conversation_id, user_id, role, added_by, read_seq, history_from_seq)
             VALUES ($1, $2, $3, $4, $5, $5) RETURNING {MEMBER}"
        )))
        .bind(conv.id)
        .bind(user_id)
        .bind(role::MEMBER)
        .bind(added_by)
        .bind(conv.last_seq)
        .fetch_one(&mut **tx)
        .await?;
        sqlx::query("UPDATE chat_conversations SET member_count = member_count + 1 WHERE id = $1")
            .bind(conv.id)
            .execute(&mut **tx)
            .await?;
        conv.member_count += 1;
        sqlx::query(
            "INSERT INTO chat_invite_uses (invite_id, user_id) VALUES ($1, $2)
             ON CONFLICT (invite_id, user_id) DO UPDATE SET joined_at = now()",
        )
        .bind(invite_id)
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
        let payload = match added_by {
            Some(manager) => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_JOIN_APPROVED, Some(manager))
                .targets([user_id]),
            None => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_JOINED, Some(user_id)),
        };
        let mut posted = Vec::new();
        if conv.tells_of_members() {
            posted.push(self.post(tx, conv, Draft::system(payload)).await?);
        }
        posted.extend(self.turn_off_for_tx(tx, conv, stays_on).await?);
        events::emit(
            &mut **tx,
            MEMBER_JOINED,
            Key::of("conversation", conv.id),
            Some(added_by.unwrap_or(user_id)),
            &MemberJoined { conversation_id: conv.id, user_id, added_by },
        )
        .await?;
        Ok(Admitted { member, posted })
    }

    /// The pushes that follow a committed [`Chat::admit_tx`].
    async fn after_admitted(&self, admitted: &Admitted) {
        let conversation_id = admitted.member.conversation_id;
        self.push_conversation_shared(conversation_id).await;
        self.push_conversation_to(conversation_id, admitted.member.user_id).await;
        for posted in &admitted.posted {
            self.announce(posted).await;
        }
    }

    /// `message` is what they say to whoever approves them, where somebody does.
    pub(crate) async fn join_by_invite(&self, user_id: Uuid, ip: &str, code: &str, message: &str) -> AppResult<Joined> {
        let message = message.trim().to_owned();
        self.limit_tries("join", Some(user_id), ip, JOINS_PER_HOUR, Duration::from_secs(3600)).await?;
        let invite = self.find_invite(Some(user_id), code).await?;
        // Those that join this group right now take turns, so that a class
        // opening one link together does not decide over and over against each
        // other. Only a courtesy: the lock and the comparison under it decide,
        // and whoever waited too long goes ahead.
        let turn = format!("chat-join-turn:{}", invite.conversation_id);
        let (chat, theirs, words) = (self.clone(), invite.clone(), message.clone());
        let joined = self
            .core
            .cache
            .locked(turn, TURN, TURN_WAIT, move |_| async move { chat.join_with(user_id, &theirs, &words).await })
            .await?;
        match joined {
            Some(joined) => Ok(joined),
            None => self.join_with(user_id, &invite, &message).await,
        }
    }

    async fn join_with(&self, user_id: Uuid, invite: &InviteRow, message: &str) -> AppResult<Joined> {
        let core = &self.core;
        let conversation_id = invite.conversation_id;
        let mut asking = false;
        // The members the policy was asked about.
        let mut decided: HashSet<Uuid> = HashSet::new();
        for _ in 0..JOIN_ATTEMPTS {
            let members = self.membership(conversation_id).await?;
            if members.contains(&user_id) {
                return Ok(Joined::Member(Box::new(self.access(user_id, conversation_id).await?)));
            }
            let new: Vec<Uuid> = members.difference(&decided).copied().collect();
            let group = access::find_conversation(core, conversation_id).await?.ok_or_else(invite_invalid)?;
            if !self.may_join(user_id, &group, invite, &new).await? {
                return Err(invite_invalid());
            }
            decided.extend(new);
            if group.join_approval
                && !asking
                && !has_request(&mut *core.db.acquire().await?, conversation_id, user_id).await?
            {
                // Asking and withdrawing in turns would ring the managers each time.
                let key = format!("chat-join-ask:{conversation_id}:{user_id}");
                core.cache.rate_limit(&key, ASKS_PER_DAY, Duration::from_secs(86_400)).await?;
                asking = true;
            }
            let stays_on = self.stays_on_with(conversation_id, &[user_id]).await?;

            let mut tx = core.db.begin().await?;
            let Some(mut conv) = access::lock_conversation_if_present(&mut tx, conversation_id).await? else {
                return Err(invite_invalid());
            };
            let current: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1")
                .bind(conversation_id)
                .fetch_all(&mut *tx)
                .await?;
            if current.iter().any(|id| !decided.contains(id)) {
                // Someone joined since the decision: decide about them too.
                drop(tx);
                continue;
            }
            self.ensure_not_removed(&mut tx, conversation_id, user_id).await?;
            if conv.join_approval && ask_again_tx(&mut tx, conversation_id, user_id).await? {
                // Asked already: nothing more is told to the managers, and no use is spent.
                tx.commit().await?;
                return Ok(Joined::Requested);
            }
            self.ensure_room(&mut tx, &conv).await?;
            // A request from before (declined long ago, or waiting while the
            // group stopped asking for approval) gives way to this join.
            withdraw_requests_tx(&mut tx, conversation_id, &[user_id]).await?;
            // The use is spent under the lock, with the invite checked once
            // more: revoked, expired or used up meanwhile, it lets nobody in.
            let spent = sqlx::query(sqlx::AssertSqlSafe(format!(
                "UPDATE chat_invites i SET use_count = use_count + 1 WHERE i.id = $1 AND {}",
                usable()
            )))
            .bind(invite.id)
            .execute(&mut *tx)
            .await?;
            if spent.rows_affected() == 0 {
                return Err(invite_invalid());
            }
            if conv.join_approval {
                if conv.is_anonymous() {
                    // The managers answer the persona.
                    shown::ensure_persona_tx(&mut tx, conversation_id, user_id).await?;
                }
                sqlx::query(
                    "INSERT INTO chat_join_requests (conversation_id, user_id, invite_id, message) VALUES ($1, $2, $3, $4)",
                )
                .bind(conversation_id)
                .bind(user_id)
                .bind(invite.id)
                .bind(if conv.is_anonymous() { message } else { "" })
                .execute(&mut *tx)
                .await?;
                let requester = shown::name_in_tx(&mut tx, &conv, user_id).await?;
                let managers: Vec<Uuid> =
                    sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND role >= $2")
                        .bind(conversation_id)
                        .bind(role::ADMIN)
                        .fetch_all(&mut *tx)
                        .await?;
                for manager in managers {
                    outbound::notify(&mut *tx, &notices::join_requested(manager, &requester, user_id, &conv)).await?;
                }
                tx.commit().await?;
                return Ok(Joined::Requested);
            }
            let admitted = self.admit_tx(&mut tx, &mut conv, user_id, invite.id, None, &stays_on).await?;
            tx.commit().await?;
            self.after_admitted(&admitted).await;
            return Ok(Joined::Member(Box::new(self.access(user_id, conversation_id).await?)));
        }
        Err(AppError::unavailable("GROUP_BUSY", "the group's members are changing; try again"))
    }

    /// Withdraws a waiting request, also by a link that no longer works for
    /// new people.
    pub(crate) async fn cancel_join_request(&self, user_id: Uuid, ip: &str, code: &str) -> AppResult<()> {
        self.limit_tries("cancel", Some(user_id), ip, JOINS_PER_HOUR, Duration::from_secs(3600)).await?;
        let conversation_id: Option<Uuid> =
            sqlx::query_scalar("SELECT conversation_id FROM chat_invites WHERE code = $1")
                .bind(code.trim())
                .fetch_optional(&self.core.db)
                .await?;
        self.end_request(conversation_id.ok_or_else(invite_invalid)?, user_id, false).await?;
        Ok(())
    }

    /// Ends a waiting request and gives its use of the invite back; false
    /// when none waits. A declined one stays on file for its cooldown, which
    /// withdrawing does not end: it only stops reading as waiting to them.
    async fn end_request(&self, conversation_id: Uuid, user_id: Uuid, declined: bool) -> AppResult<bool> {
        let change = if declined {
            "UPDATE chat_join_requests SET declined_at = now(), message = ''"
        } else {
            "DELETE FROM chat_join_requests"
        };
        let ended = sqlx::query(sqlx::AssertSqlSafe(format!(
            "WITH ended AS (
                 {change} WHERE conversation_id = $1 AND user_id = $2 AND declined_at IS NULL RETURNING invite_id)
             UPDATE chat_invites i SET use_count = i.use_count - 1 FROM ended WHERE i.id = ended.invite_id"
        )))
        .bind(conversation_id)
        .bind(user_id)
        .execute(&self.core.db)
        .await?;
        if ended.rows_affected() == 0 && !declined {
            sqlx::query(
                "UPDATE chat_join_requests SET withdrawn_at = now() WHERE conversation_id = $1 AND user_id = $2",
            )
            .bind(conversation_id)
            .bind(user_id)
            .execute(&self.core.db)
            .await?;
        }
        Ok(ended.rows_affected() > 0)
    }

    // ───────────────────────────── approval ─────────────────────────────

    pub(crate) async fn list_join_requests(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<Vec<pb::GroupJoinRequest>> {
        self.managed_group(user_id, conversation_id).await?;
        let rows: Vec<(Uuid, Time, String)> = sqlx::query_as(
            "SELECT q.user_id, q.created_at, q.message FROM chat_join_requests q
             JOIN users u ON u.id = q.user_id AND u.deleted_at IS NULL AND u.banned_at IS NULL
             WHERE q.conversation_id = $1 AND q.declined_at IS NULL ORDER BY q.created_at, q.user_id LIMIT $2",
        )
        .bind(conversation_id)
        .bind(MAX_WAITING_REQUESTS)
        .fetch_all(&self.core.db)
        .await?;
        let shown = self.shown_in(conversation_id, &rows.iter().map(|(id, ..)| *id).collect::<Vec<_>>()).await?;
        Ok(rows
            .into_iter()
            .map(|(id, created_at, message)| pb::GroupJoinRequest {
                user: shown.person(conversation_id, id).into(),
                message,
                created_at: ts(created_at),
                ..Default::default()
            })
            .collect())
    }

    /// Lets a waiting person in (`Some(member)`) or turns them away (`None`).
    pub(crate) async fn respond_to_join_request(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        target: Uuid,
        approve: bool,
    ) -> AppResult<Option<pb::Member>> {
        let core = &self.core;
        let access = self.managed_group(user_id, conversation_id).await?;
        let target = self.account_of(&access.conv, target).await?;
        // Letting someone in adds a line to the conversation and notifies them.
        core.cache.rate_limit(&format!("chat-join-respond:{user_id}"), 200, Duration::from_secs(3600)).await?;
        if !approve {
            return if self.end_request(conversation_id, target, true).await? {
                Ok(None)
            } else {
                Err(request_not_found())
            };
        }
        let approver = self.shown_name(conversation_id, user_id).await?;
        let mut decided: HashSet<Uuid> = HashSet::new();
        for _ in 0..JOIN_ATTEMPTS {
            let invite: Option<InviteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT {} FROM chat_join_requests q JOIN chat_invites i ON i.id = q.invite_id
                 WHERE q.conversation_id = $1 AND q.user_id = $2 AND q.declined_at IS NULL",
                invite_columns()
            )))
            .bind(conversation_id)
            .bind(target)
            .fetch_optional(&core.db)
            .await?;
            // The link may have ended since: whoever asked in time is still answered.
            let invite = invite.ok_or_else(request_not_found)?;
            // An account that was suspended or deleted while it waited is let in by nobody.
            if users::filter_active(core, &[target]).await?.is_empty() {
                return Err(request_not_found());
            }
            let new: Vec<Uuid> = self.membership(conversation_id).await?.difference(&decided).copied().collect();
            // The rules hold at approval as at joining. The manager is not
            // told that one refused, or which: the request is gone, as if it
            // had been withdrawn.
            if !self.may_join(target, &access.conv, &invite, &new).await? {
                self.end_request(conversation_id, target, false).await?;
                return Err(request_not_found());
            }
            decided.extend(new);
            let stays_on = self.stays_on_with(conversation_id, &[target]).await?;
            let mut tx = core.db.begin().await?;
            let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
            let me =
                access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
            if !me.manages() {
                return Err(not_allowed());
            }
            let current: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1")
                .bind(conversation_id)
                .fetch_all(&mut *tx)
                .await?;
            if current.iter().any(|id| !decided.contains(id)) {
                drop(tx);
                continue;
            }
            // The request goes with the answer; the use it held stays spent.
            let waiting: Option<Uuid> = sqlx::query_scalar(
                "DELETE FROM chat_join_requests
                 WHERE conversation_id = $1 AND user_id = $2 AND declined_at IS NULL RETURNING invite_id",
            )
            .bind(conversation_id)
            .bind(target)
            .fetch_optional(&mut *tx)
            .await?;
            let invite_id = waiting.ok_or_else(request_not_found)?;
            let admitted = self.admit_tx(&mut tx, &mut conv, target, invite_id, Some(user_id), &stays_on).await?;
            outbound::notify(&mut *tx, &notices::added_to_group(target, &approver, user_id, &conv)).await?;
            tx.commit().await?;
            self.after_admitted(&admitted).await;
            return Ok(self.members_to_proto(&conv, &me, std::slice::from_ref(&admitted.member)).await?.pop());
        }
        Err(AppError::unavailable("GROUP_BUSY", "the group's members are changing; try again"))
    }
}

/// SQL: a request to join that reads as waiting to whoever asked: one that
/// waits, or was declined within the cooldown and not withdrawn since.
fn asked() -> String {
    format!(
        "(declined_at IS NULL
          OR (withdrawn_at IS NULL AND declined_at > now() - make_interval(days => {REQUEST_COOLDOWN_DAYS})))"
    )
}

/// Asking once more changes nothing where a request waits or was declined
/// within the cooldown (also when they withdrew that one: it reads as
/// waiting again). False when there is no such request.
async fn ask_again_tx(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    let asked = sqlx::query(
        "UPDATE chat_join_requests SET withdrawn_at = NULL
         WHERE conversation_id = $1 AND user_id = $2
           AND (declined_at IS NULL OR declined_at > now() - make_interval(days => $3))",
    )
    .bind(conversation_id)
    .bind(user_id)
    .bind(REQUEST_COOLDOWN_DAYS)
    .execute(&mut **tx)
    .await?;
    Ok(asked.rows_affected() > 0)
}

/// Whether `user_id` has asked to join and not been let in, as they are told.
async fn has_request(conn: &mut sqlx::PgConnection, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT EXISTS (SELECT 1 FROM chat_join_requests WHERE conversation_id = $1 AND user_id = $2 AND {})",
        asked()
    )))
    .bind(conversation_id)
    .bind(user_id)
    .fetch_one(conn)
    .await?)
}

async fn insert_invite(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_id: Uuid,
    max_uses: i32,
    seconds: i64,
) -> AppResult<InviteRow> {
    let invite: InviteRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "INSERT INTO chat_invites AS i (conversation_id, code, created_by, max_uses, expires_at)
         VALUES ($1, $2, $3, $4, CASE WHEN $5 > 0 THEN now() + make_interval(secs => $5) END)
         RETURNING {INVITE}, true AS active"
    )))
    .bind(conversation_id)
    .bind(random_base62(INVITE_CODE_LENGTH))
    .bind(user_id)
    .bind(max_uses)
    .bind(seconds as f64)
    .fetch_one(&mut **tx)
    .await?;
    Ok(invite)
}
