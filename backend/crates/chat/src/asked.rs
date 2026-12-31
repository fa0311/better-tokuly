//! Being asked into a group by name, where the group asks first (`Conversation.asks_first`; a たまり場 is made so).
//!
//! An invitation waits in `chat_group_invitations` until the person answers. It is theirs to see and to answer, and the
//! members see who is asked. Every way into the group takes it along ([`forget_tx`]); declining, taking it back and a
//! block between the two end it with an event ([`end_tx`]), because whoever was asked may still report the voice room.
use std::{collections::HashMap, time::Duration};

use sqlx::{Postgres, Transaction};
use tokuly_core::{events, outbound, prelude::*};
use tokuly_identity::users;
use tokuly_proto::chat as pb;
use tokuly_social::graph;

use crate::{
    Chat,
    access::{self, Access, Audience, conversation_not_found},
    conversations::{delete_conversation, ensure_group, not_allowed},
    events::{GROUP_ENDED, GroupEnded, INVITATION_ENDED, InvitationEnded, MEMBER_LEFT, MemberLeft},
    members::too_many_members,
    model::{ConversationRow, SystemPayload, kind, role},
    notices,
    state::request_seen,
};

/// Times a day one person's asking is told to the same other person. More of it counts; it arrives quietly.
const TOLD_PER_DAY: u32 = 3;
/// Members an invitation shows.
const SHOWN_MEMBERS: i64 = 100;

fn no_invitation() -> AppError {
    AppError::precondition("NO_INVITATION", "there is no invitation to answer")
}

/// Who was asked just now.
#[derive(Debug, Default)]
pub(crate) struct Asked {
    /// Everyone who has an invitation they did not have.
    pub all: Vec<Uuid>,
    /// Of them, those who are told.
    told: Vec<Uuid>,
}

/// An open invitation, with whose it is.
#[derive(Debug, sqlx::FromRow)]
struct Invitation {
    conversation_id: Uuid,
    invited_by: Option<Uuid>,
    created_at: Time,
}

/// Drops the invitations of people, who came in or do not; returns whose there were. What they were told of them is read.
pub(crate) async fn forget_tx(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_ids: &[Uuid],
) -> AppResult<Vec<Uuid>> {
    let asked: Vec<Uuid> = sqlx::query_scalar(
        "DELETE FROM chat_group_invitations WHERE conversation_id = $1 AND user_id = ANY($2) RETURNING user_id",
    )
    .bind(conversation_id)
    .bind(user_ids)
    .fetch_all(&mut **tx)
    .await?;
    for user_id in &asked {
        request_seen(tx, conversation_id, *user_id).await?;
    }
    Ok(asked)
}

/// Ends the invitation of somebody who does not come in; false when there is none.
async fn end_tx(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    if forget_tx(tx, conversation_id, &[user_id]).await?.is_empty() {
        return Ok(false);
    }
    events::emit(
        &mut **tx,
        INVITATION_ENDED,
        Key::of("conversation", conversation_id),
        None,
        &InvitationEnded { conversation_id, user_id },
    )
    .await?;
    Ok(true)
}

/// Everyone with an open invitation to a group.
async fn invited(conn: &mut sqlx::PgConnection, conversation_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT user_id FROM chat_group_invitations WHERE conversation_id = $1")
        .bind(conversation_id)
        .fetch_all(conn)
        .await?)
}

/// A group goes for good, inside the transaction that locked it, once `chat.member.left` told of everybody in it;
/// `owner_id` had it. Returns who was asked into it, to be told.
pub(crate) async fn end_group_tx(
    tx: &mut Transaction<'_, Postgres>,
    conv: &ConversationRow,
    owner_id: Uuid,
) -> AppResult<Vec<Uuid>> {
    let asked = invited(&mut *tx, conv.id).await?;
    for user_id in &asked {
        request_seen(tx, conv.id, *user_id).await?;
    }
    if conv.kind == kind::GROUP {
        events::emit(
            &mut **tx,
            GROUP_ENDED,
            Key::of("conversation", conv.id),
            Some(owner_id),
            &GroupEnded {
                conversation_id: conv.id,
                name: conv.name.clone(),
                emoji: conv.emoji.clone(),
                owner_id,
                asked: asked.clone(),
            },
        )
        .await?;
    }
    delete_conversation(tx, conv.id).await?;
    Ok(asked)
}

impl Chat {
    /// Stores invitations of `inviter` to people who are not in the group (it is locked, and the caller checked that they
    /// may be asked), and requests a notification for those who have not been asked too often today. Asking somebody a
    /// manager removed takes the removal back.
    pub(crate) async fn ask_tx(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        conv: &ConversationRow,
        inviter_id: Uuid,
        inviter: &str,
        user_ids: &[Uuid],
    ) -> AppResult<Asked> {
        if user_ids.is_empty() {
            return Ok(Asked::default());
        }
        let all: Vec<Uuid> = sqlx::query_scalar(
            "INSERT INTO chat_group_invitations (conversation_id, user_id, invited_by)
             SELECT $1, person, $3 FROM unnest($2::uuid[]) AS person
             ON CONFLICT (conversation_id, user_id) DO NOTHING RETURNING user_id",
        )
        .bind(conv.id)
        .bind(user_ids)
        .bind(inviter_id)
        .fetch_all(&mut **tx)
        .await?;
        if all.is_empty() {
            return Ok(Asked::default());
        }
        let open: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_group_invitations WHERE conversation_id = $1")
            .bind(conv.id)
            .fetch_one(&mut **tx)
            .await?;
        if i64::from(conv.member_count) + open > i64::from(self.cfg.max_group_members) {
            return Err(too_many_members(self.cfg.max_group_members));
        }
        sqlx::query("DELETE FROM chat_removed_members WHERE conversation_id = $1 AND user_id = ANY($2)")
            .bind(conv.id)
            .bind(&all)
            .execute(&mut **tx)
            .await?;
        let mut told = Vec::with_capacity(all.len());
        for person in &all {
            let pair = format!("{inviter_id}:{person}");
            let day = Duration::from_secs(86_400);
            match self.core.cache.rate_limit(limits::CHAT_ASK_PAIR, pair, TOLD_PER_DAY, day).await {
                Ok(()) => told.push(*person),
                Err(error) if error.reason == "RATE_LIMITED" => {}
                Err(error) => return Err(error),
            }
        }
        for person in &told {
            outbound::notify(&mut **tx, &notices::asked_into_group(*person, inviter, inviter_id, conv)).await?;
        }
        Ok(Asked { all, told })
    }

    /// The pushes that follow a committed [`Chat::ask_tx`].
    pub(crate) async fn after_asked(&self, conversation_id: Uuid, asked: &Asked) {
        if asked.all.is_empty() {
            return;
        }
        for person in &asked.told {
            self.push_invitation(conversation_id, *person).await;
        }
        self.push_invited(conversation_id).await;
    }

    /// Tells the members that who is asked changed.
    pub(crate) async fn push_invited(&self, conversation_id: Uuid) {
        let event = pb::InvitedToGroupChanged { conversation_id: conversation_id.to_string(), ..Default::default() };
        self.push_members(conversation_id, Audience::Reachable, event).await;
    }

    async fn push_invitation(&self, conversation_id: Uuid, user_id: Uuid) {
        match self.invitations_of(user_id, Some(conversation_id)).await {
            Ok(mut found) => {
                if let Some(invitation) = found.pop() {
                    self.push_to(
                        [user_id],
                        pb::GroupInvitationChanged {
                            conversation_id: conversation_id.to_string(),
                            invitation: invitation.into(),
                            ..Default::default()
                        },
                    )
                    .await;
                }
            }
            Err(error) => tracing::warn!(%conversation_id, %error, "chat invitation push failed"),
        }
    }

    /// Tells people that they are not asked any more.
    pub(crate) async fn push_not_asked(&self, conversation_id: Uuid, user_ids: impl IntoIterator<Item = Uuid>) {
        let event = pb::GroupInvitationChanged { conversation_id: conversation_id.to_string(), ..Default::default() };
        self.push_to(user_ids, event).await;
    }

    /// Asks friends of the caller into a group that asks first. Tokuly Bot, which cannot answer, is not asked
    /// ([`Chat::add_members`] adds it).
    pub(crate) async fn ask_into_group(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        wanted: &[Uuid],
        inviter: &str,
    ) -> AppResult<usize> {
        let core = &self.core;
        let friends = graph::friend_ids(core, user_id).await?;
        let mut tx = core.db.begin().await?;
        let conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if !conv.lets_invite(&me) {
            return Err(not_allowed());
        }
        let there: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND user_id = ANY($2)")
                .bind(conversation_id)
                .bind(wanted)
                .fetch_all(&mut *tx)
                .await?;
        let new: Vec<Uuid> = wanted.iter().copied().filter(|id| !there.contains(id)).collect();
        ensure!(
            new.iter().all(|id| friends.contains(id)),
            precondition,
            "NOT_FRIENDS",
            "you can only ask your friends into a group"
        );
        let asked = self.ask_tx(&mut tx, &conv, user_id, inviter, &new).await?;
        tx.commit().await?;
        self.after_asked(conversation_id, &asked).await;
        Ok(asked.all.len())
    }

    /// Open invitations of `user_id`, latest first; of one group where it is named.
    pub(crate) async fn invitations_of(
        &self,
        user_id: Uuid,
        conversation_id: Option<Uuid>,
    ) -> AppResult<Vec<pb::GroupInvitation>> {
        let core = &self.core;
        let open: Vec<Invitation> = sqlx::query_as(
            "SELECT conversation_id, invited_by, created_at FROM chat_group_invitations
             WHERE user_id = $1 AND ($2::uuid IS NULL OR conversation_id = $2)
             ORDER BY created_at DESC, conversation_id DESC",
        )
        .bind(user_id)
        .bind(conversation_id)
        .fetch_all(&core.db)
        .await?;
        if open.is_empty() {
            return Ok(Vec::new());
        }
        let ids: Vec<Uuid> = open.iter().map(|invitation| invitation.conversation_id).collect();
        let groups = crate::groups::group_names(core, &ids).await?;
        let rows: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT conversation_id, user_id FROM (
                 SELECT m.conversation_id, m.user_id, row_number() OVER (
                     PARTITION BY m.conversation_id ORDER BY (m.role = $2) DESC, m.joined_at, m.user_id) AS position
                 FROM chat_members m WHERE m.conversation_id = ANY($1)
             ) ranked WHERE position <= $3 ORDER BY conversation_id, position",
        )
        .bind(&ids)
        .bind(role::OWNER)
        .bind(SHOWN_MEMBERS)
        .fetch_all(&core.db)
        .await?;
        let mut members: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
        for (group, member) in rows {
            members.entry(group).or_default().push(member);
        }
        let people: Vec<Uuid> =
            members.values().flatten().copied().chain(open.iter().filter_map(|open| open.invited_by)).collect();
        let summaries = tokuly_identity::summaries(core, &people).await?;
        Ok(open
            .into_iter()
            .filter_map(|open| {
                let group = groups.get(&open.conversation_id)?;
                let members = members.remove(&open.conversation_id).unwrap_or_default();
                Some(pb::GroupInvitation {
                    conversation_id: open.conversation_id.to_string(),
                    name: group.name.clone(),
                    icon: group.icon.clone().into(),
                    emoji: group.emoji.clone(),
                    member_count: group.member_count,
                    owner: users::pick(&summaries, group.owner_id).into(),
                    members: members.into_iter().map(|id| users::pick(&summaries, id)).collect(),
                    invited_by: open.invited_by.map(|id| users::pick(&summaries, id)).into(),
                    invited_at: ts(open.created_at),
                    ..Default::default()
                })
            })
            .collect())
    }

    /// Who is asked into a group, latest first, for its members.
    pub(crate) async fn list_invited(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<Vec<pb::InvitedToGroup>> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        let rows: Vec<(Uuid, Option<Uuid>, Time)> = sqlx::query_as(
            "SELECT user_id, invited_by, created_at FROM chat_group_invitations
             WHERE conversation_id = $1 ORDER BY created_at DESC, user_id",
        )
        .bind(conversation_id)
        .fetch_all(&self.core.db)
        .await?;
        let people: Vec<Uuid> = rows.iter().flat_map(|(id, by, _)| [Some(*id), *by]).flatten().collect();
        let summaries = tokuly_identity::summaries(&self.core, &people).await?;
        Ok(rows
            .into_iter()
            .map(|(id, by, at)| pb::InvitedToGroup {
                user: users::pick(&summaries, id).into(),
                invited_by: by.map(|by| users::pick(&summaries, by)).into(),
                invited_at: ts(at),
                ..Default::default()
            })
            .collect())
    }

    /// Accepts or declines the caller's invitation; the group where they accepted.
    pub(crate) async fn respond_to_invitation(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        accept: bool,
    ) -> AppResult<Option<Access>> {
        let core = &self.core;
        // Before anything is locked: only somebody who is asked queues for the group.
        if !crate::groups::is_asked(core, conversation_id, user_id).await? {
            return Err(no_invitation());
        }
        core.cache.rate_limit(limits::CHAT_GROUP_RESPOND, user_id, 60, Duration::from_secs(60)).await?;
        let stays_on = self.stays_on_with(conversation_id, &[user_id]).await?;
        let mut tx = core.db.begin().await?;
        let mut conv =
            access::lock_conversation_if_present(&mut tx, conversation_id).await?.ok_or_else(no_invitation)?;
        if !accept {
            if !end_tx(&mut tx, conversation_id, user_id).await? {
                return Err(no_invitation());
            }
            tx.commit().await?;
            self.push_not_asked(conversation_id, [user_id]).await;
            self.push_invited(conversation_id).await;
            return Ok(None);
        }
        let inviter: Option<Option<Uuid>> = sqlx::query_scalar(
            "SELECT invited_by FROM chat_group_invitations WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let inviter = inviter.ok_or_else(no_invitation)?;
        let line = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_INVITATION_ACCEPTED, Some(user_id));
        let admitted = self.enter_tx(&mut tx, &mut conv, user_id, inviter, line, &stays_on).await?;
        tx.commit().await?;
        self.after_admitted(&admitted).await;
        Ok(Some(self.access(user_id, conversation_id).await?))
    }

    /// Takes an invitation back: whoever made it, and the group's managers.
    pub(crate) async fn withdraw_invitation(&self, actor: Uuid, conversation_id: Uuid, target: Uuid) -> AppResult<()> {
        let access = self.access(actor, conversation_id).await?;
        ensure_group(&access.conv)?;
        let mut tx = self.core.db.begin().await?;
        access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, actor).await?.ok_or_else(conversation_not_found)?;
        let inviter: Option<Option<Uuid>> = sqlx::query_scalar(
            "SELECT invited_by FROM chat_group_invitations WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(target)
        .fetch_optional(&mut *tx)
        .await?;
        let inviter = inviter.ok_or_else(no_invitation)?;
        if !me.manages() && inviter != Some(actor) {
            return Err(not_allowed());
        }
        end_tx(&mut tx, conversation_id, target).await?;
        tx.commit().await?;
        self.push_not_asked(conversation_id, [target]).await;
        self.push_invited(conversation_id).await;
        Ok(())
    }

    /// `social.user.blocked`: what one of the two asked the other to ends, whoever blocked whom.
    pub(crate) async fn end_invitations_between(&self, a: Uuid, b: Uuid) -> AppResult<()> {
        let open: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT conversation_id, user_id FROM chat_group_invitations
             WHERE (user_id = $1 AND invited_by = $2) OR (user_id = $2 AND invited_by = $1)
             ORDER BY conversation_id",
        )
        .bind(a)
        .bind(b)
        .fetch_all(&self.core.db)
        .await?;
        for (conversation_id, user_id) in open {
            let mut tx = self.core.db.begin().await?;
            if access::lock_conversation_if_present(&mut tx, conversation_id).await?.is_none()
                || !end_tx(&mut tx, conversation_id, user_id).await?
            {
                continue;
            }
            tx.commit().await?;
            self.push_not_asked(conversation_id, [user_id]).await;
            self.push_invited(conversation_id).await;
        }
        Ok(())
    }

    /// `identity.user.deleted`: nobody is left to answer.
    pub(crate) async fn forget_invitations_of(&self, user_id: Uuid) -> AppResult<()> {
        let groups: Vec<Uuid> =
            sqlx::query_scalar("DELETE FROM chat_group_invitations WHERE user_id = $1 RETURNING conversation_id")
                .bind(user_id)
                .fetch_all(&self.core.db)
                .await?;
        for conversation_id in groups {
            self.push_invited(conversation_id).await;
        }
        Ok(())
    }

    /// Closes a group for everybody, where it lets its owner.
    pub(crate) async fn close_group(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<()> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        let mut tx = self.core.db.begin().await?;
        let conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if me.role != role::OWNER || !conv.owner_can_close {
            return Err(not_allowed());
        }
        let members: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1")
            .bind(conversation_id)
            .fetch_all(&mut *tx)
            .await?;
        let call = self.fail_live_call(&mut tx, conversation_id).await?;
        for member in &members {
            let left = MemberLeft { conversation_id, user_id: *member, removed_by: None };
            events::emit(&mut *tx, MEMBER_LEFT, Key::of("conversation", conversation_id), Some(user_id), &left).await?;
        }
        let asked = end_group_tx(&mut tx, &conv, user_id).await?;
        tx.commit().await?;
        if let Some(call) = &call {
            self.after_call_change(call).await;
        }
        for member in members {
            self.forget_presence(conversation_id, member).await;
            self.push_conversation_removed(
                conversation_id,
                member,
                pb::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_CLOSED,
            )
            .await;
        }
        self.push_not_asked(conversation_id, asked).await;
        Ok(())
    }
}
