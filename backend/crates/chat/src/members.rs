//! Group membership: adding friends, removing members, roles, leaving.
//!
//! Every change locks the conversation first, so the member count, the
//! "exactly one owner" rule and the system messages that tell the story
//! stay consistent under concurrent changes.

use sqlx::{Postgres, Transaction};
use tokuly_core::{auth::AuthContext, events, outbound, prelude::*};
use tokuly_proto::chat as pb;
use tokuly_social::graph;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    asked,
    calls::CallChange,
    conversations::{ensure_group, not_allowed},
    events::{MEMBER_LEFT, MemberLeft},
    invites,
    model::{ConversationRow, MEMBER, MemberRow, PovRow, SystemPayload, role},
    notices, secret,
    send::{Draft, Posted},
    shown,
};

pub(crate) fn member_not_found() -> AppError {
    AppError::not_found("MEMBER_NOT_FOUND", "this user is not a member of the group")
}

pub(crate) fn too_many_members(max: i32) -> AppError {
    AppError::precondition("TOO_MANY_MEMBERS", format!("a group can have at most {max} members"))
}

/// What happened when a member's row was removed; drives the pushes that
/// follow the commit.
pub(crate) struct Departure {
    pub conversation_id: Uuid,
    pub user_id: Uuid,
    /// The group had nobody left and was deleted.
    pub deleted: bool,
    /// Who had been asked into it then.
    not_asked: Vec<Uuid>,
    /// It is a secret talk: the devices left take theirs out of the group.
    secret: bool,
    /// The member who inherited the group, when the owner went.
    pub new_owner: Option<Uuid>,
    posted: Vec<Posted>,
    call: Option<CallChange>,
    /// The open POV request they had made there, now cancelled.
    pov: Option<PovRow>,
}

impl Chat {
    /// Adds friends of the caller to a group, not to an anonymous one; returns the members actually added. A group that
    /// asks first asks them instead: the number of those is returned as well.
    pub(crate) async fn add_members(
        &self,
        auth: &AuthContext,
        conversation_id: Uuid,
        user_ids: &[Uuid],
    ) -> AppResult<(Access, Vec<pb::Member>, i32)> {
        let core = &self.core;
        let user_id = auth.user_id;
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        // Whoever is brought in is known to who brought them.
        shown::ensure_not_anonymous(&access.conv)?;
        self.ensure_accepted(&access)?;
        let secret = access.conv.is_secret();
        if secret {
            self.ensure_secret_enabled()?;
            // Whoever is added reads what is said from then on: an application does not decide that, as it
            // has no device of its own there (`SecretTalkService`).
            auth.ensure_session()?;
        }
        let max_members = if secret { self.cfg.e2ee_max_group_members } else { self.cfg.max_group_members };
        let mut wanted: Vec<Uuid> = Vec::new();
        for id in user_ids {
            if *id != user_id && !wanted.contains(id) {
                wanted.push(*id);
            }
        }
        ensure!(!wanted.is_empty(), invalid, "NO_MEMBERS", "name at least one user to add");
        core.cache.rate_limit(limits::CHAT_ADD_MEMBERS, user_id, 60, std::time::Duration::from_secs(3600)).await?;
        let adder = notices::name_of(&tokuly_identity::summary(core, user_id).await?);
        // Tokuly Bot needs no friendship, but a caller it would answer.
        let bot = self.bot_id().await?;
        ensure!(
            !secret || !wanted.contains(&bot),
            precondition,
            "NOT_IN_SECRET_TALK",
            "Tokuly Bot has no device to read a secret talk with"
        );
        let mut invited = 0;
        if access.conv.asks_first {
            if !access.conv.lets_invite(&access.me) {
                return Err(not_allowed());
            }
            let people: Vec<Uuid> = wanted.iter().copied().filter(|id| *id != bot).collect();
            invited = self.ask_into_group(user_id, conversation_id, &people, &adder).await? as i32;
            wanted.retain(|id| *id == bot);
            if wanted.is_empty() {
                return Ok((access, Vec::new(), invited));
            }
        }
        let bot = if wanted.contains(&bot) && access::find_member(core, conversation_id, bot).await?.is_none() {
            Some(self.bot_for(user_id).await?)
        } else {
            None
        };
        let friends = graph::friend_ids(core, user_id).await?;
        let stays_on = self.stays_on_with(conversation_id, &wanted).await?;

        let mut tx = core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        // Asked first since the group was read: nobody comes in unasked.
        if conv.asks_first && !(conv.lets_invite(&me) && wanted.iter().all(|id| Some(*id) == bot)) {
            return Err(not_allowed());
        }
        let existing: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND user_id = ANY($2)")
                .bind(conversation_id)
                .bind(&wanted)
                .fetch_all(&mut *tx)
                .await?;
        let new: Vec<Uuid> = wanted.into_iter().filter(|id| !existing.contains(id)).collect();
        if new.is_empty() {
            return Ok((access, Vec::new(), invited));
        }
        ensure!(
            new.iter().all(|id| friends.contains(id) || Some(*id) == bot),
            precondition,
            "NOT_FRIENDS",
            "you can only add your friends to a group"
        );
        if !me.manages() {
            let removed: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM chat_removed_members WHERE conversation_id = $1 AND user_id = ANY($2))",
            )
            .bind(conversation_id)
            .bind(&new)
            .fetch_one(&mut *tx)
            .await?;
            ensure!(
                !removed,
                precondition,
                "REMOVED_BY_MANAGER",
                "only the owner or an admin can bring back someone who was removed"
            );
        }
        if conv.member_count as usize + new.len() > max_members as usize {
            return Err(too_many_members(max_members));
        }
        // New members see the conversation from here on: nothing before
        // this point is visible to them, and nothing counts as unread.
        let rows: Vec<MemberRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_members AS m (conversation_id, user_id, role, added_by, joined_seq, read_seq, history_from_seq)
             SELECT $1, member, $3, $4, $5, $5, $5 FROM unnest($2::uuid[]) AS member
             RETURNING {MEMBER}"
        )))
        .bind(conversation_id)
        .bind(&new)
        .bind(role::MEMBER)
        .bind(user_id)
        .bind(conv.last_seq)
        .fetch_all(&mut *tx)
        .await?;
        sqlx::query("UPDATE chat_conversations SET member_count = member_count + $2 WHERE id = $1")
            .bind(conversation_id)
            .bind(new.len() as i32)
            .execute(&mut *tx)
            .await?;
        conv.member_count += new.len() as i32;
        if me.manages() {
            // A manager adding them is the way back for someone who was removed.
            sqlx::query("DELETE FROM chat_removed_members WHERE conversation_id = $1 AND user_id = ANY($2)")
                .bind(conversation_id)
                .bind(&new)
                .execute(&mut *tx)
                .await?;
        }
        // It also answers a request to join that was waiting.
        invites::withdraw_requests_tx(&mut tx, conversation_id, &new).await?;
        let answered = asked::forget_tx(&mut tx, conversation_id, &new).await?;
        let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED, Some(user_id))
            .targets(new.clone());
        let mut posted = vec![self.post(&mut tx, &mut conv, Draft::system(payload)).await?];
        posted.extend(self.turn_off_for_tx(&mut tx, &mut conv, &stays_on).await?);
        for member in &new {
            outbound::notify(&mut *tx, &notices::added_to_group(*member, &adder, user_id, &conv)).await?;
        }
        tx.commit().await?;

        self.push_conversation_shared(conversation_id).await;
        if !answered.is_empty() {
            self.push_not_asked(conversation_id, answered).await;
            self.push_invited(conversation_id).await;
        }
        for member in &new {
            self.push_conversation_to(conversation_id, *member).await;
        }
        for posted in &posted {
            self.announce(posted).await;
        }
        if secret {
            self.push_secret_changed(conversation_id).await;
        }
        let added = self.members_to_proto(&access.conv, &access.me, &rows).await?;
        Ok((self.access(user_id, conversation_id).await?, added, invited))
    }

    /// Removes a member's row from a group inside `tx` (the conversation is
    /// locked): the count drops, a live call loses them, the story is told
    /// in a system message, an orphaned group gets a new owner and an empty
    /// one is deleted. `removed_by` is the member who removed them; `None`
    /// when they left by themselves (or their account was deleted).
    pub(crate) async fn remove_member_tx(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        conv: &mut ConversationRow,
        member: &MemberRow,
        removed_by: Option<Uuid>,
    ) -> AppResult<Departure> {
        let conversation_id = conv.id;
        let user_id = member.user_id;
        sqlx::query("DELETE FROM chat_members WHERE conversation_id = $1 AND user_id = $2")
            .bind(conversation_id)
            .bind(user_id)
            .execute(&mut **tx)
            .await?;
        sqlx::query("UPDATE chat_conversations SET member_count = member_count - 1 WHERE id = $1")
            .bind(conversation_id)
            .execute(&mut **tx)
            .await?;
        conv.member_count -= 1;
        if conv.is_secret() {
            secret::forget_member_tx(tx, conversation_id, user_id).await?;
        }
        let call = self.drop_from_live_call(tx, conv, user_id).await?;
        let pov = self.cancel_pov_of_member(tx, conversation_id, user_id).await?;
        events::emit(
            &mut **tx,
            MEMBER_LEFT,
            Key::of("conversation", conversation_id),
            removed_by.or(Some(user_id)),
            &MemberLeft { conversation_id, user_id, removed_by },
        )
        .await?;
        let mut departure = Departure {
            conversation_id,
            user_id,
            deleted: false,
            not_asked: Vec::new(),
            secret: conv.is_secret(),
            new_owner: None,
            posted: Vec::new(),
            call,
            pov,
        };

        if conv.member_count <= 0 {
            departure.not_asked = asked::end_group_tx(tx, conv, user_id).await?;
            departure.deleted = true;
            return Ok(departure);
        }
        let payload = match removed_by {
            Some(actor) => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_REMOVED, Some(actor))
                .targets([user_id]),
            None => SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_LEFT, Some(user_id)),
        };
        if conv.tells_of_members() {
            departure.posted.push(self.post(tx, conv, Draft::system(payload)).await?);
        }

        if member.role == role::OWNER {
            // The group goes to the longest standing admin, or else the
            // longest standing member.
            let heir: Option<Uuid> = sqlx::query_scalar(
                "UPDATE chat_members SET role = $2
                 WHERE conversation_id = $1 AND user_id = (
                     SELECT user_id FROM chat_members WHERE conversation_id = $1
                     ORDER BY (role = $3) DESC, joined_at, user_id LIMIT 1)
                 RETURNING user_id",
            )
            .bind(conversation_id)
            .bind(role::OWNER)
            .bind(role::ADMIN)
            .fetch_optional(&mut **tx)
            .await?;
            if let Some(heir) = heir {
                let payload =
                    SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED, None).targets([heir]);
                if conv.tells_of_members() {
                    departure.posted.push(self.post(tx, conv, Draft::system(payload)).await?);
                }
                departure.new_owner = Some(heir);
            }
        }
        // The invites they made go with them.
        invites::end_unentitled_tx(tx, conversation_id).await?;
        Ok(departure)
    }

    /// The pushes that follow a committed [`Chat::remove_member_tx`].
    pub(crate) async fn after_departure(&self, departure: &Departure, reason: pb::ConversationRemovalReason) {
        let conversation_id = departure.conversation_id;
        self.forget_presence(conversation_id, departure.user_id).await;
        self.push_conversation_removed(conversation_id, departure.user_id, reason).await;
        if let Some(call) = &departure.call {
            self.after_call_change(call).await;
        }
        if departure.deleted {
            self.push_not_asked(conversation_id, departure.not_asked.iter().copied()).await;
            return;
        }
        if let Some(request) = &departure.pov {
            self.after_pov_closed(request).await;
        }
        self.push_conversation_shared(conversation_id).await;
        if departure.secret {
            self.push_secret_changed(conversation_id).await;
        }
        if let Some(owner) = departure.new_owner {
            self.push_conversation_to(conversation_id, owner).await;
        }
        for posted in &departure.posted {
            self.announce(posted).await;
        }
    }

    pub(crate) async fn remove_member(&self, user_id: Uuid, conversation_id: Uuid, target: Uuid) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        let target = self.account_of(&access.conv, target).await?;
        ensure!(target != user_id, invalid, "CANNOT_REMOVE_SELF", "leave the group instead of removing yourself");

        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        let member = access::member_in_tx(&mut tx, conversation_id, target).await?;
        // The owner may remove anyone; admins may remove plain members.
        // Plain members learn nothing about who else is in the group this way.
        if !me.manages() {
            return Err(not_allowed());
        }
        let member = member.ok_or_else(member_not_found)?;
        if me.role <= member.role {
            return Err(not_allowed());
        }
        let departure = self.remove_member_tx(&mut tx, &mut conv, &member, Some(user_id)).await?;
        if !departure.deleted {
            // No invite brings them back (`invites`) until a manager allows it.
            sqlx::query(
                "INSERT INTO chat_removed_members (conversation_id, user_id) VALUES ($1, $2)
                 ON CONFLICT (conversation_id, user_id) DO UPDATE SET removed_at = now()",
            )
            .bind(conversation_id)
            .bind(target)
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        self.after_departure(&departure, pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_REMOVED).await;
        self.access(user_id, conversation_id).await
    }

    pub(crate) async fn leave_conversation(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<()> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        let departure = self.remove_member_tx(&mut tx, &mut conv, &me, None).await?;
        tx.commit().await?;
        self.after_departure(&departure, pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_LEFT).await;
        Ok(())
    }

    /// Changes a member's role (owner only). Making someone the owner hands
    /// the group over: the caller becomes an admin.
    pub(crate) async fn set_member_role(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        target: Uuid,
        new_role: pb::MemberRole,
    ) -> AppResult<pb::Member> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        let new_role = match new_role {
            pb::MemberRole::MEMBER_ROLE_MEMBER => role::MEMBER,
            pb::MemberRole::MEMBER_ROLE_ADMIN => role::ADMIN,
            pb::MemberRole::MEMBER_ROLE_OWNER => role::OWNER,
            _ => bail!(invalid, "ROLE_INVALID", "the role must be member, admin or owner"),
        };
        let target = self.account_of(&access.conv, target).await?;
        ensure!(target != user_id, invalid, "CANNOT_CHANGE_OWN_ROLE", "you cannot change your own role");
        // Every change adds a line to the conversation.
        self.core.cache.rate_limit(limits::CHAT_ROLE, user_id, 60, std::time::Duration::from_secs(3600)).await?;

        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if me.role != role::OWNER {
            return Err(not_allowed());
        }
        let member = access::member_in_tx(&mut tx, conversation_id, target).await?.ok_or_else(member_not_found)?;
        let mut posted = None;
        let changed = member.role != new_role;
        if changed {
            sqlx::query("UPDATE chat_members SET role = $3 WHERE conversation_id = $1 AND user_id = $2")
                .bind(conversation_id)
                .bind(target)
                .bind(new_role)
                .execute(&mut *tx)
                .await?;
            let event = match new_role {
                role::OWNER => {
                    sqlx::query("UPDATE chat_members SET role = $3 WHERE conversation_id = $1 AND user_id = $2")
                        .bind(conversation_id)
                        .bind(user_id)
                        .bind(role::ADMIN)
                        .execute(&mut *tx)
                        .await?;
                    pb::SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED
                }
                role::ADMIN => pb::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_ADDED,
                _ => pb::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_REMOVED,
            };
            invites::end_unentitled_tx(&mut tx, conversation_id).await?;
            let payload = SystemPayload::new(event, Some(user_id)).targets([target]);
            if conv.tells_of_members() {
                posted = Some(self.post(&mut tx, &mut conv, Draft::system(payload)).await?);
            }
        }
        let updated = access::member_in_tx(&mut tx, conversation_id, target).await?.ok_or_else(member_not_found)?;
        tx.commit().await?;
        if changed {
            // Both roles are part of each one's own view of the conversation.
            self.push_conversation_to(conversation_id, target).await;
            self.push_conversation_to(conversation_id, user_id).await;
        }
        if let Some(posted) = &posted {
            self.announce(posted).await;
        }
        let mut members = self.members_to_proto(&conv, &me, std::slice::from_ref(&updated)).await?;
        members.pop().ok_or_else(member_not_found)
    }
}
