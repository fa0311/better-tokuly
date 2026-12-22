//! Joining a group by an invite: a link, shown as a QR code too, that lets
//! whoever holds it in without being anyone's friend.
//!
//! - An invite is its creator's word: it works while they manage the group
//!   and stops the moment they do not (checked on every use, so demotion,
//!   leaving, removal and account deletion all end it).
//! - Who may come in is decided once, in [`Chat::ensure_may_join`]: nobody
//!   in a block with one of the group's managers (to them the invite does
//!   not exist), and nobody the reach policy keeps from a member
//!   (`Action::JoinGroup`: an adult and a minor who are strangers do not
//!   meet through an invite). Blocks with ordinary members do not count, as
//!   when a friend adds someone: a group is not touched by blocks.
//! - The membership is read before the conversation is locked (the policy
//!   asks other tables through the pool, which a held transaction must not
//!   wait for) and compared again under the lock: when someone joined or
//!   left in between, the decision is made again.
//! - A group may make joiners wait for a manager (`join_approval`); a member
//!   a manager removed comes back by no invite.
use std::collections::HashSet;

use sqlx::{Postgres, Transaction};
use tokuly_core::{events, ids::random_base62, outbound, prelude::*};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::chat as pb;
use tokuly_social::{graph, reach};

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    conversations::{ensure_group, not_allowed},
    events::{MEMBER_JOINED, MemberJoined},
    model::{ConversationRow, MEMBER, MemberRow, SystemPayload, role},
    notices,
    send::{Draft, Posted},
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
/// Times a join decides again because the membership changed under it.
const JOIN_ATTEMPTS: usize = 4;

const INVITE: &str =
    "i.id, i.conversation_id, i.code, i.created_by, i.max_uses, i.use_count, i.expires_at, i.created_at";

/// An invite (aliased `i`) that can be used now: not revoked, expired or
/// used up, and made by someone who still manages the group.
fn usable() -> String {
    format!(
        "i.revoked_at IS NULL AND (i.expires_at IS NULL OR i.expires_at > now())
         AND (i.max_uses = 0 OR i.use_count < i.max_uses)
         AND EXISTS (SELECT 1 FROM chat_members cm
                     WHERE cm.conversation_id = i.conversation_id AND cm.user_id = i.created_by AND cm.role >= {})",
        role::ADMIN
    )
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
}

fn invite_invalid() -> AppError {
    AppError::not_found("INVITE_INVALID", "this invite does not exist or can no longer be used")
}

fn request_not_found() -> AppError {
    AppError::not_found("JOIN_REQUEST_NOT_FOUND", "this person is not waiting to join")
}

fn not_open_to_you() -> AppError {
    AppError::precondition("GROUP_NOT_OPEN_TO_YOU", "this group cannot be joined by an invite from this account")
}

/// Where someone stands after [`Chat::join_by_invite`].
pub(crate) enum Joined {
    Member(Box<Access>),
    Requested,
}

/// What a committed join leaves to push.
struct Admitted {
    member: MemberRow,
    posted: Posted,
}

impl Chat {
    fn invite_proto(&self, invite: &InviteRow, creator: tokuly_proto::common::UserSummary) -> pb::GroupInvite {
        pb::GroupInvite {
            id: invite.id.to_string(),
            conversation_id: invite.conversation_id.to_string(),
            code: invite.code.clone(),
            url: self.core.web_url(&format!("/join/group/{}", invite.code)),
            creator: creator.into(),
            expires_at: opt_ts(invite.expires_at),
            max_uses: invite.max_uses,
            use_count: invite.use_count,
            created_at: ts(invite.created_at),
            ..Default::default()
        }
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

    // ───────────────────────────── managing invites ─────────────────────────────

    pub(crate) async fn create_group_invite(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        expires_in_seconds: i32,
        max_uses: i32,
    ) -> AppResult<pb::GroupInvite> {
        self.managed_group(user_id, conversation_id).await?;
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
        let core = &self.core;
        core.cache.rate_limit(&format!("chat-invite-create:{user_id}"), 30, std::time::Duration::from_secs(3600)).await?;
        let creator = tokuly_identity::summary(core, user_id).await?;
        let expires_at = (expires_in_seconds > 0).then(|| now() + chrono::Duration::seconds(i64::from(expires_in_seconds)));

        let mut tx = core.db.begin().await?;
        // The lock orders invite creation, so the cap holds, and the role is
        // read under it: a manager demoted meanwhile makes none.
        access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if !me.manages() {
            return Err(not_allowed());
        }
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
        let invite: InviteRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_invites AS i (conversation_id, code, created_by, max_uses, expires_at)
             VALUES ($1, $2, $3, $4, $5) RETURNING {INVITE}"
        )))
        .bind(conversation_id)
        .bind(random_base62(INVITE_CODE_LENGTH))
        .bind(user_id)
        .bind(max_uses)
        .bind(expires_at)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(self.invite_proto(&invite, creator))
    }

    pub(crate) async fn list_group_invites(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Vec<pb::GroupInvite>> {
        self.managed_group(user_id, conversation_id).await?;
        let rows: Vec<InviteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {INVITE} FROM chat_invites i WHERE i.conversation_id = $1 AND {} ORDER BY i.id DESC LIMIT $2",
            usable()
        )))
        .bind(conversation_id)
        .bind(MAX_ACTIVE_INVITES)
        .fetch_all(&self.core.db)
        .await?;
        let creators: Vec<Uuid> = rows.iter().map(|row| row.created_by).collect();
        let summaries = tokuly_identity::summaries(&self.core, &creators).await?;
        Ok(rows.iter().map(|row| self.invite_proto(row, users::pick(&summaries, row.created_by))).collect())
    }

    pub(crate) async fn revoke_group_invite(&self, user_id: Uuid, conversation_id: Uuid, invite_id: Uuid) -> AppResult<()> {
        self.managed_group(user_id, conversation_id).await?;
        // Revoking twice is the same as once; an invite of another group is none of this one's.
        let known: Option<Uuid> = sqlx::query_scalar(
            "UPDATE chat_invites SET revoked_at = coalesce(revoked_at, now())
             WHERE id = $1 AND conversation_id = $2 RETURNING id",
        )
        .bind(invite_id)
        .bind(conversation_id)
        .fetch_optional(&self.core.db)
        .await?;
        known.map(|_| ()).ok_or_else(invite_invalid)
    }

    // ───────────────────────────── using an invite ─────────────────────────────

    /// The invite with this code, if it can still be used.
    async fn usable_invite(&self, code: &str) -> AppResult<InviteRow> {
        let code = code.trim();
        let plausible = code.len() == INVITE_CODE_LENGTH && code.bytes().all(|b| b.is_ascii_alphanumeric());
        if !plausible {
            return Err(invite_invalid());
        }
        let invite: Option<InviteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {INVITE} FROM chat_invites i WHERE i.code = $1 AND {}",
            usable()
        )))
        .bind(code)
        .fetch_optional(&self.core.db)
        .await?;
        invite.ok_or_else(invite_invalid)
    }

    /// `INVITE_INVALID` when `user_id` and one of the group's managers are in
    /// a block, either way: the people who answer for the group do not get
    /// someone they blocked, and nobody learns of a block from the answer
    /// (the invite reads as gone).
    async fn ensure_no_manager_block(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<()> {
        let managers: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND role >= $2")
                .bind(conversation_id)
                .bind(role::ADMIN)
                .fetch_all(&self.core.db)
                .await?;
        let blocked: HashSet<Uuid> = graph::blocked_ids_either(&self.core, user_id).await?.into_iter().collect();
        if managers.iter().any(|id| blocked.contains(id)) {
            return Err(invite_invalid());
        }
        Ok(())
    }

    /// Everyone in the group, in ID order: what a join is decided against
    /// and compared with under the lock.
    async fn membership(&self, conversation_id: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 ORDER BY user_id")
            .bind(conversation_id)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Whether `user_id` may share the group with `members`, by the two
    /// rules of this module (managers' blocks, the reach policy).
    async fn ensure_may_join(&self, user_id: Uuid, conversation_id: Uuid, members: &[Uuid]) -> AppResult<()> {
        self.ensure_no_manager_block(user_id, conversation_id).await?;
        let kept_from = reach::denied_outright(&self.core, user_id, members, reach::Action::JoinGroup).await?;
        if !kept_from.is_empty() {
            return Err(not_open_to_you());
        }
        Ok(())
    }

    /// Whether `user_id` has asked to join and not been let in: waiting, or
    /// declined within the cooldown (which reads as waiting to them).
    async fn has_request(&self, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM chat_join_requests WHERE conversation_id = $1 AND user_id = $2
                            AND (declined_at IS NULL OR declined_at > now() - make_interval(days => $3)))",
        )
        .bind(conversation_id)
        .bind(user_id)
        .bind(REQUEST_COOLDOWN_DAYS)
        .fetch_one(&self.core.db)
        .await?)
    }

    pub(crate) async fn preview_group_invite(
        &self,
        viewer: Option<Uuid>,
        code: &str,
    ) -> AppResult<pb::PreviewGroupInviteResponse> {
        let invite = self.usable_invite(code).await?;
        let conv = access::find_conversation(&self.core, invite.conversation_id).await?.ok_or_else(invite_invalid)?;
        let mut standing = pb::GroupInviteStanding::GROUP_INVITE_STANDING_NONE;
        let mut conversation_id = String::new();
        if let Some(viewer) = viewer {
            if access::find_member(&self.core, conv.id, viewer).await?.is_some() {
                standing = pb::GroupInviteStanding::GROUP_INVITE_STANDING_MEMBER;
                conversation_id = conv.id.to_string();
            } else {
                self.ensure_no_manager_block(viewer, conv.id).await?;
                if self.has_request(conv.id, viewer).await? {
                    standing = pb::GroupInviteStanding::GROUP_INVITE_STANDING_REQUESTED;
                }
            }
        }
        Ok(pb::PreviewGroupInviteResponse {
            name: conv.name.clone(),
            icon: assets::image_from_json(conv.icon.as_ref()).into(),
            member_count: conv.member_count,
            join_approval: conv.join_approval,
            inviter: tokuly_identity::summary(&self.core, invite.created_by).await?.into(),
            standing: standing.into(),
            conversation_id,
            ..Default::default()
        })
    }

    /// Makes `user_id` a member inside `tx` (the conversation is locked and
    /// has room): the row, the count, the line in the conversation and the
    /// event. `added_by` is the manager who approved them; `None` when the
    /// invite let them in by itself.
    async fn admit_tx(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        conv: &mut ConversationRow,
        user_id: Uuid,
        added_by: Option<Uuid>,
    ) -> AppResult<Admitted> {
        ensure!(
            conv.member_count < self.cfg.max_group_members,
            precondition,
            "TOO_MANY_MEMBERS",
            "a group can have at most {} members",
            self.cfg.max_group_members
        );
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
        sqlx::query("DELETE FROM chat_join_requests WHERE conversation_id = $1 AND user_id = $2")
            .bind(conv.id)
            .bind(user_id)
            .execute(&mut **tx)
            .await?;
        let payload = match added_by {
            Some(manager) => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED, Some(manager))
                .targets([user_id]),
            None => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_JOINED, Some(user_id)),
        };
        let posted = self.post(tx, conv, Draft::system(payload)).await?;
        events::emit(
            &mut **tx,
            MEMBER_JOINED,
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
        self.announce(&admitted.posted).await;
    }

    pub(crate) async fn join_by_invite(&self, user_id: Uuid, code: &str) -> AppResult<Joined> {
        let core = &self.core;
        core.cache.rate_limit(&format!("chat-invite-join:{user_id}"), 30, std::time::Duration::from_secs(3600)).await?;
        let invite = self.usable_invite(code).await?;
        let conversation_id = invite.conversation_id;
        for _ in 0..JOIN_ATTEMPTS {
            let members = self.membership(conversation_id).await?;
            if members.contains(&user_id) {
                return Ok(Joined::Member(Box::new(self.access(user_id, conversation_id).await?)));
            }
            self.ensure_may_join(user_id, conversation_id, &members).await?;

            let mut tx = core.db.begin().await?;
            let Some(mut conv) = access::lock_conversation_if_present(&mut tx, conversation_id).await? else {
                return Err(invite_invalid());
            };
            let current: Vec<Uuid> =
                sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 ORDER BY user_id")
                    .bind(conversation_id)
                    .fetch_all(&mut *tx)
                    .await?;
            if current != members {
                // Someone joined or left since the decision: decide again.
                drop(tx);
                continue;
            }
            let removed: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM chat_removed_members WHERE conversation_id = $1 AND user_id = $2)",
            )
            .bind(conversation_id)
            .bind(user_id)
            .fetch_one(&mut *tx)
            .await?;
            ensure!(!removed, precondition, "REMOVED_FROM_GROUP", "you were removed from this group");

            let request: Option<(bool,)> = sqlx::query_as(
                "SELECT declined_at IS NULL OR declined_at > now() - make_interval(days => $3)
                 FROM chat_join_requests WHERE conversation_id = $1 AND user_id = $2 FOR UPDATE",
            )
            .bind(conversation_id)
            .bind(user_id)
            .bind(REQUEST_COOLDOWN_DAYS)
            .fetch_optional(&mut *tx)
            .await?;
            if conv.join_approval && request == Some((true,)) {
                // Asked already: nothing more is told to the managers, and no use is spent.
                return Ok(Joined::Requested);
            }
            if conv.join_approval {
                let waiting: i64 = sqlx::query_scalar(
                    "SELECT count(*) FROM chat_join_requests WHERE conversation_id = $1 AND declined_at IS NULL",
                )
                .bind(conversation_id)
                .fetch_one(&mut *tx)
                .await?;
                ensure!(
                    waiting < MAX_WAITING_REQUESTS,
                    precondition,
                    "JOIN_REQUESTS_FULL",
                    "too many people are waiting to join this group"
                );
            } else {
                ensure!(
                    conv.member_count < self.cfg.max_group_members,
                    precondition,
                    "TOO_MANY_MEMBERS",
                    "a group can have at most {} members",
                    self.cfg.max_group_members
                );
            }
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
                sqlx::query(
                    "INSERT INTO chat_join_requests (conversation_id, user_id) VALUES ($1, $2)
                     ON CONFLICT (conversation_id, user_id) DO UPDATE SET declined_at = NULL, created_at = now()",
                )
                .bind(conversation_id)
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
                let requester = access::summary_in_tx(&mut tx, user_id).await?;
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
            let admitted = self.admit_tx(&mut tx, &mut conv, user_id, None).await?;
            tx.commit().await?;
            self.after_admitted(&admitted).await;
            return Ok(Joined::Member(Box::new(self.access(user_id, conversation_id).await?)));
        }
        Err(AppError::unavailable("GROUP_BUSY", "the group's members are changing; try again"))
    }

    pub(crate) async fn cancel_join_request(&self, user_id: Uuid, code: &str) -> AppResult<()> {
        let invite = self.usable_invite(code).await?;
        // A declined request stays, or withdrawing it would end the cooldown.
        sqlx::query("DELETE FROM chat_join_requests WHERE conversation_id = $1 AND user_id = $2 AND declined_at IS NULL")
            .bind(invite.conversation_id)
            .bind(user_id)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    // ───────────────────────────── approval ─────────────────────────────

    pub(crate) async fn list_join_requests(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<Vec<pb::GroupJoinRequest>> {
        self.managed_group(user_id, conversation_id).await?;
        let rows: Vec<(Uuid, Time)> = sqlx::query_as(
            "SELECT user_id, created_at FROM chat_join_requests
             WHERE conversation_id = $1 AND declined_at IS NULL ORDER BY created_at, user_id LIMIT $2",
        )
        .bind(conversation_id)
        .bind(MAX_WAITING_REQUESTS)
        .fetch_all(&self.core.db)
        .await?;
        let ids: Vec<Uuid> = rows.iter().map(|(id, _)| *id).collect();
        let summaries = tokuly_identity::summaries(&self.core, &ids).await?;
        Ok(rows
            .into_iter()
            .map(|(id, created_at)| pb::GroupJoinRequest {
                user: users::pick(&summaries, id).into(),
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
        self.managed_group(user_id, conversation_id).await?;
        // Letting someone in adds a line to the conversation and notifies them.
        core.cache.rate_limit(&format!("chat-join-respond:{user_id}"), 200, std::time::Duration::from_secs(3600)).await?;
        if !approve {
            let declined = sqlx::query(
                "UPDATE chat_join_requests SET declined_at = now()
                 WHERE conversation_id = $1 AND user_id = $2 AND declined_at IS NULL",
            )
            .bind(conversation_id)
            .bind(target)
            .execute(&core.db)
            .await?;
            return if declined.rows_affected() == 0 { Err(request_not_found()) } else { Ok(None) };
        }
        let approver = tokuly_identity::summary(core, user_id).await?;
        // An account that was suspended or deleted while it waited is let in by nobody.
        if users::filter_active(core, &[target]).await?.is_empty() {
            return Err(request_not_found());
        }
        for _ in 0..JOIN_ATTEMPTS {
            let members = self.membership(conversation_id).await?;
            // The policy holds at approval as at joining: a manager's yes
            // does not put an adult and a minor who are strangers together.
            let kept_from = reach::denied_outright(core, target, &members, reach::Action::JoinGroup).await?;
            if !kept_from.is_empty() {
                return Err(not_open_to_you());
            }
            let mut tx = core.db.begin().await?;
            let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
            let me =
                access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
            if !me.manages() {
                return Err(not_allowed());
            }
            let current: Vec<Uuid> =
                sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 ORDER BY user_id")
                    .bind(conversation_id)
                    .fetch_all(&mut *tx)
                    .await?;
            if current != members {
                drop(tx);
                continue;
            }
            let waiting: Option<Uuid> = sqlx::query_scalar(
                "SELECT user_id FROM chat_join_requests
                 WHERE conversation_id = $1 AND user_id = $2 AND declined_at IS NULL FOR UPDATE",
            )
            .bind(conversation_id)
            .bind(target)
            .fetch_optional(&mut *tx)
            .await?;
            if waiting.is_none() {
                return Err(request_not_found());
            }
            let admitted = self.admit_tx(&mut tx, &mut conv, target, Some(user_id)).await?;
            outbound::notify(&mut *tx, &notices::added_to_group(target, &approver, user_id, &conv)).await?;
            tx.commit().await?;
            self.after_admitted(&admitted).await;
            return Ok(self.members_to_proto(std::slice::from_ref(&admitted.member)).await?.pop());
        }
        Err(AppError::unavailable("GROUP_BUSY", "the group's members are changing; try again"))
    }
}
