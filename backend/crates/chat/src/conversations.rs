//! Conversations: opening direct conversations, creating and editing
//! groups, and rendering conversations for the list and the chat screen.
use std::collections::{HashMap, HashSet};

use sqlx::{Postgres, Transaction};
use tokuly_core::{events, outbound, prelude::*};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::{chat as pb, common::SubjectType, media::AssetPurpose};
use tokuly_social::{graph, reach::Facts, reachable::ReachAnswers};

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    assist::consent::question_open,
    content,
    events::{CONVERSATION_CREATED, ConversationCreated},
    invites,
    model::{
        CONV, ConversationRow, MEMBER, MSG, MemberRow, MessageRow, SystemPayload, kind, msg, request, role, unread_now,
    },
    moderated, notices,
    posting::{self, Standing},
    reach::{self, Talk},
    render::View,
    secret,
    send::{Draft, Posted},
    shown,
};

/// Conversations a user may pin to the top of their list.
pub(crate) const MAX_PINNED_CONVERSATIONS: i64 = 20;
/// Members shown in a group's avatar collage.
const PREVIEW_MEMBERS: i64 = 4;

/// The asset holder of a group's icon.
pub(crate) fn icon_holder(conversation_id: Uuid) -> String {
    format!("chat:icon:{conversation_id}")
}

pub(crate) fn not_a_group() -> AppError {
    AppError::precondition("NOT_A_GROUP", "this is not a group conversation")
}

pub(crate) fn not_allowed() -> AppError {
    AppError::denied("NOT_ALLOWED", "you are not allowed to do this")
}

/// Orders two distinct users the way `chat_conversations.user_lo/user_hi`
/// store them. (`Uuid` and PostgreSQL's `uuid` both compare byte-wise.)
pub(crate) fn pair_of(a: Uuid, b: Uuid) -> (Uuid, Uuid) {
    if a < b { (a, b) } else { (b, a) }
}

/// The two people of a direct conversation, whether or not both are still
/// members; `None` for groups and for conversations that do not exist.
///
/// For domains that hear about a message with its conversation and need to
/// know who it went to (the server bridges it to them; they do not depend
/// on this crate).
pub async fn direct_members(core: &Core, conversation_id: Uuid) -> AppResult<Option<(Uuid, Uuid)>> {
    let pair: Option<(Option<Uuid>, Option<Uuid>)> =
        sqlx::query_as("SELECT user_lo, user_hi FROM chat_conversations WHERE id = $1 AND kind = $2")
            .bind(conversation_id)
            .bind(kind::DIRECT)
            .fetch_optional(&core.db)
            .await?;
    Ok(pair.and_then(|(lo, hi)| lo.zip(hi)))
}

/// A condition on `m` and `c`: the conversation is in one of the member's
/// lists. Direct conversations nobody wrote in yet are not listed; a secret
/// talk is, from the invitation on.
pub(crate) const LISTED: &str = "m.hidden_at IS NULL AND (c.kind IN (2, 3, 4, 5) OR c.last_seq > 0)";

/// Position of a conversation in a user's list: pinned first, then by
/// latest activity.
#[derive(serde::Serialize, serde::Deserialize)]
struct ListCursor(i32, Time, Uuid);

/// Position of a member in the member list: owner, admins, then by join time.
/// The client can read it, so it names a member by the ID they are shown with,
/// and in an anonymous group no time: the order there means nothing.
#[derive(serde::Serialize, serde::Deserialize)]
struct MemberCursor(i16, Option<Time>, Uuid);

/// What an update of a group changes about joining it and about its members.
#[derive(Debug, Clone, Copy, Default)]
pub(crate) struct Settings {
    /// Joiners wait for a manager's approval.
    pub approval: Option<bool>,
    /// Every member may make invites.
    pub members_can_invite: Option<bool>,
    /// Anonymous groups: only the managers post.
    pub only_managers_post: Option<bool>,
    /// Anonymous groups: the members are counted, not listed.
    pub members_hidden: Option<bool>,
    /// Anonymous groups: seconds a member waits between two messages.
    pub slow_mode_seconds: Option<i32>,
    /// This and the two below are the owner's to change, and no setting of an anonymous group.
    pub asks_first: Option<bool>,
    pub links_for_friends: Option<bool>,
    pub owner_can_close: Option<bool>,
}

impl Settings {
    fn owners(&self) -> bool {
        self.asks_first.is_some() || self.links_for_friends.is_some() || self.owner_can_close.is_some()
    }
}

/// What a group is made with beyond its name and its members.
#[derive(Debug, Clone, Copy, Default)]
pub(crate) struct Start<'a> {
    pub emoji: &'a str,
    pub members_can_invite: bool,
    pub asks_first: bool,
    pub links_for_friends: bool,
    pub owner_can_close: bool,
}

impl Start<'_> {
    /// None of it goes with an anonymous group.
    fn is_plain(&self) -> bool {
        self.emoji.trim().is_empty()
            && !(self.members_can_invite || self.asks_first || self.links_for_friends || self.owner_can_close)
    }
}

/// What kind of group is made.
#[derive(Debug, Clone, Copy)]
pub(crate) enum NewGroup<'a> {
    Named {
        name: &'a str,
        icon_asset_id: &'a str,
        anonymous: bool,
        start: Start<'a>,
    },
    /// A secret talk of a group: nothing about it is told to the server but who is in it.
    Secret,
}

impl Chat {
    // ───────────────────────────── direct conversations ─────────────────────────────

    pub(crate) async fn find_direct(&self, a: Uuid, b: Uuid) -> AppResult<Option<ConversationRow>> {
        let (lo, hi) = pair_of(a, b);
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {CONV} FROM chat_conversations c WHERE c.kind = {} AND c.user_lo = $1 AND c.user_hi = $2",
            kind::DIRECT
        )))
        .bind(lo)
        .bind(hi)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// Stores the direct conversation of a pair unless it exists, and
    /// returns its ID. `other_state` is where the conversation starts for
    /// `b` (accepted, or a message request).
    async fn create_direct(&self, a: Uuid, b: Uuid, other_state: i16, actor: Option<Uuid>) -> AppResult<Uuid> {
        let (lo, hi) = pair_of(a, b);
        let mut tx = self.core.db.begin().await?;
        let created: Option<Uuid> = sqlx::query_scalar(
            "INSERT INTO chat_conversations (kind, user_lo, user_hi, created_by, member_count) VALUES ($1, $2, $3, $4, 2)
             ON CONFLICT (user_lo, user_hi) WHERE kind = 1 DO NOTHING
             RETURNING id",
        )
        .bind(kind::DIRECT)
        .bind(lo)
        .bind(hi)
        .bind(actor)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(conversation_id) = created else {
            // Someone else opened it in the meantime.
            drop(tx);
            return self.find_direct(a, b).await?.map(|conv| conv.id).ok_or_else(conversation_not_found);
        };
        sqlx::query(
            "INSERT INTO chat_members (conversation_id, user_id, request_state) VALUES ($1, $2, $3), ($1, $4, $5)",
        )
        .bind(conversation_id)
        .bind(a)
        .bind(request::ACCEPTED)
        .bind(b)
        .bind(other_state)
        .execute(&mut *tx)
        .await?;
        let created = ConversationCreated {
            conversation_id,
            kind: i32::from(kind::DIRECT),
            member_ids: vec![a, b],
            asks_first: false,
        };
        events::emit(&mut *tx, CONVERSATION_CREATED, Key::of("conversation", conversation_id), actor, &created).await?;
        tx.commit().await?;
        Ok(conversation_id)
    }

    /// The direct conversation between the caller and `other`, created when
    /// the two never talked and `other`'s privacy settings let the caller in.
    pub(crate) async fn open_direct_as(&self, me: Uuid, other: Uuid) -> AppResult<Access> {
        let core = &self.core;
        ensure!(me != other, invalid, "CANNOT_MESSAGE_SELF", "you cannot message yourself");
        if let Some(existing) = self.find_direct(me, other).await? {
            return self.access(me, existing.id).await;
        }
        if other == self.bot_id().await? {
            return self.open_bot_conversation(me).await;
        }
        if graph::is_blocked_either(core, me, other).await? {
            return Err(reach::user_not_found());
        }
        let talk = Talk::first(&Facts::load(core, Some(me), &[other]).await?, other)?;
        core.cache.rate_limit(limits::CHAT_OPEN, me, 60, std::time::Duration::from_secs(3600)).await?;
        let conversation_id = self.create_direct(me, other, talk.theirs, Some(me)).await?;
        self.access(me, conversation_id).await
    }

    /// Returns the direct conversation between two users, creating it when
    /// needed, for flows the server itself starts (a gift thank-you, the demo
    /// simulator). Privacy audiences are not consulted and nobody has to
    /// accept anything: both sides get an ordinary conversation.
    pub async fn open_direct(&self, a: Uuid, b: Uuid) -> AppResult<Uuid> {
        ensure!(a != b, invalid, "CANNOT_MESSAGE_SELF", "a direct conversation needs two different users");
        let conversation_id = match self.find_direct(a, b).await? {
            Some(existing) => existing.id,
            None => {
                let known = users::filter_active(&self.core, &[a, b]).await?;
                ensure!(known.len() == 2, not_found, "USER_NOT_FOUND", "user not found");
                self.create_direct(a, b, request::ACCEPTED, None).await?
            }
        };
        // A request that was waiting is answered by the server's say-so; a
        // declined one stays declined.
        for user_id in [a, b] {
            self.accept_request_of(conversation_id, user_id).await?;
        }
        Ok(conversation_id)
    }

    // ───────────────────────────── groups ─────────────────────────────

    /// Resolves an upload as a group icon: `(image JSON, asset ID)`.
    async fn resolve_icon(&self, user_id: Uuid, asset_id: &str) -> AppResult<(serde_json::Value, Uuid)> {
        let asset_id = parse_id(asset_id)?;
        let image =
            assets::require_image_json(&self.core, asset_id, user_id, &[AssetPurpose::ASSET_PURPOSE_AVATAR]).await?;
        Ok((image, asset_id))
    }

    /// Fails with `NOT_FRIENDS` unless every one of `user_ids` is a friend of `user_id`.
    pub(crate) async fn ensure_friends(&self, user_id: Uuid, user_ids: &[Uuid]) -> AppResult<()> {
        let friends: HashSet<Uuid> = graph::friend_ids(&self.core, user_id).await?.into_iter().collect();
        ensure!(
            user_ids.iter().all(|id| friends.contains(id)),
            precondition,
            "NOT_FRIENDS",
            "you can only add your friends to a group"
        );
        Ok(())
    }

    pub(crate) async fn create_group(
        &self,
        user_id: Uuid,
        member_ids: &[Uuid],
        new: NewGroup<'_>,
    ) -> AppResult<Access> {
        let core = &self.core;
        let (name, icon_asset_id, anonymous, start, group_kind, max_members) = match new {
            NewGroup::Named { name, icon_asset_id, anonymous, start } => (
                content::validate_group_name(name)?,
                icon_asset_id,
                anonymous,
                start,
                if anonymous { kind::ANONYMOUS } else { kind::GROUP },
                self.cfg.max_group_members,
            ),
            NewGroup::Secret => {
                (String::new(), "", false, Start::default(), kind::SECRET_GROUP, self.cfg.e2ee_max_group_members)
            }
        };
        let emoji = content::validate_group_emoji(start.emoji)?;
        let mut others: Vec<Uuid> = Vec::new();
        for id in member_ids {
            if *id != user_id && !others.contains(id) {
                others.push(*id);
            }
        }
        // Whoever is brought in is known to who brought them.
        ensure!(
            !anonymous || others.is_empty(),
            precondition,
            "NOT_IN_ANONYMOUS_GROUP",
            "people join these themselves"
        );
        ensure!(
            !anonymous || start.is_plain(),
            precondition,
            "NOT_IN_ANONYMOUS_GROUP",
            "anonymous groups have no such setting"
        );
        ensure!(
            anonymous || start.asks_first || !others.is_empty(),
            invalid,
            "NO_MEMBERS",
            "a group needs at least one other member"
        );
        ensure!(
            others.len() < max_members as usize,
            invalid,
            "TOO_MANY_MEMBERS",
            "a group can have at most {max_members} members"
        );
        self.ensure_friends(user_id, &others).await?;
        let icon = if icon_asset_id.is_empty() { None } else { Some(self.resolve_icon(user_id, icon_asset_id).await?) };
        core.cache.rate_limit(limits::CHAT_GROUP_CREATE, user_id, 20, std::time::Duration::from_secs(3600)).await?;
        let creator = notices::name_of(&tokuly_identity::summary(core, user_id).await?);
        // Where people are asked, the group starts with whoever makes it.
        let (asked, others) = if start.asks_first { (others, Vec::new()) } else { (Vec::new(), others) };

        let conversation_id = new_id();
        let mut tx = core.db.begin().await?;
        let mut conv: ConversationRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_conversations AS c (id, kind, name, icon, icon_asset_id, created_by, member_count,
                                                   emoji, members_can_invite, asks_first, links_for_friends, owner_can_close)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING {CONV}"
        )))
        .bind(conversation_id)
        .bind(group_kind)
        .bind(&name)
        .bind(icon.as_ref().map(|(image, _)| image))
        .bind(icon.as_ref().map(|(_, asset_id)| *asset_id))
        .bind(user_id)
        .bind(others.len() as i32 + 1)
        .bind(&emoji)
        .bind(start.members_can_invite)
        .bind(start.asks_first)
        .bind(start.links_for_friends)
        .bind(start.owner_can_close)
        .fetch_one(&mut *tx)
        .await?;
        if let Some((_, asset_id)) = &icon {
            assets::attach(
                &mut *tx,
                *asset_id,
                &icon_holder(conversation_id),
                assets::Shown::chosen_unnamed_if(anonymous),
            )
            .await?;
            if anonymous {
                moderated::keep_uploads(&mut tx, conversation_id, &[*asset_id]).await?;
            }
        }
        sqlx::query("INSERT INTO chat_members (conversation_id, user_id, role) VALUES ($1, $2, $3)")
            .bind(conversation_id)
            .bind(user_id)
            .bind(role::OWNER)
            .execute(&mut *tx)
            .await?;
        if anonymous {
            shown::ensure_persona_tx(&mut tx, conversation_id, user_id).await?;
        }
        sqlx::query("INSERT INTO chat_members (conversation_id, user_id, role, added_by) SELECT $1, member, $3, $4 FROM unnest($2::uuid[]) AS member")
            .bind(conversation_id)
            .bind(&others)
            .bind(role::MEMBER)
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        if conv.is_secret() {
            secret::create_mls_group(&mut tx, conversation_id).await?;
        }
        let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_CREATED, Some(user_id))
            .targets(others.clone())
            .text(&name);
        let posted = self.post(&mut tx, &mut conv, Draft::system(payload)).await?;
        let mut member_ids = vec![user_id];
        member_ids.extend(&others);
        events::emit(
            &mut *tx,
            CONVERSATION_CREATED,
            Key::of("conversation", conversation_id),
            Some(user_id),
            &ConversationCreated {
                conversation_id,
                kind: i32::from(group_kind),
                member_ids,
                asks_first: start.asks_first,
            },
        )
        .await?;
        for other in &others {
            outbound::notify(&mut *tx, &notices::added_to_group(*other, &creator, user_id, &conv)).await?;
        }
        let asked = self.ask_tx(&mut tx, &conv, user_id, &creator, &asked).await?;
        tx.commit().await?;
        self.announce(&posted).await;
        self.after_asked(conversation_id, &asked).await;
        self.access(user_id, conversation_id).await
    }

    /// Renames a group and/or changes its icon. `icon_asset_id` of
    /// `Some("")` removes the icon.
    pub(crate) async fn update_group(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        name: Option<&str>,
        icon_asset_id: Option<&str>,
        emoji: Option<&str>,
        settings: Settings,
    ) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_group(&access.conv)?;
        access::ensure_not_secret(&access.conv)?;
        if !access.me.manages() {
            return Err(not_allowed());
        }
        if settings.only_managers_post.is_some()
            || settings.members_hidden.is_some()
            || settings.slow_mode_seconds.is_some()
        {
            shown::ensure_anonymous(&access.conv)?;
        }
        if settings.members_can_invite == Some(true) {
            // An invite shows its maker to the managers, and ends with them.
            shown::ensure_not_anonymous(&access.conv)?;
        }
        if emoji.is_some() || settings.owners() {
            shown::ensure_not_anonymous(&access.conv)?;
        }
        if settings.owners() && access.me.role != role::OWNER {
            return Err(not_allowed());
        }
        let emoji = emoji.map(content::validate_group_emoji).transpose()?;
        let name = name.map(content::validate_group_name).transpose()?;
        let icon = match icon_asset_id {
            None => None,
            Some("") => Some(None),
            Some(asset_id) => Some(Some(self.resolve_icon(user_id, asset_id).await?)),
        };
        // Every change adds a line to the conversation.
        self.core
            .cache
            .rate_limit(limits::CHAT_GROUP_UPDATE, user_id, 60, std::time::Duration::from_secs(3600))
            .await?;
        if let Some(Some((_, asset_id))) = &icon {
            let audience = invites::icon_audience(&mut *self.core.db.acquire().await?, conversation_id).await?;
            assets::admit(&self.core, &[*asset_id], audience).await?;
        }

        let mut tx = self.core.db.begin().await?;
        let conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let me = access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if !me.manages() || (settings.owners() && me.role != role::OWNER) {
            return Err(not_allowed());
        }
        let mut announcements: Vec<Posted> = Vec::new();
        let mut current = conv.clone();
        if let Some(name) = name.filter(|name| *name != conv.name) {
            sqlx::query("UPDATE chat_conversations SET name = $2 WHERE id = $1")
                .bind(conversation_id)
                .bind(&name)
                .execute(&mut *tx)
                .await?;
            let payload =
                SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED, Some(user_id)).text(&name);
            announcements.push(self.post(&mut tx, &mut current, Draft::system(payload)).await?);
        }
        if let Some(icon) = icon {
            let new_asset = icon.as_ref().map(|(_, asset_id)| *asset_id);
            if new_asset != conv.icon_asset_id {
                sqlx::query("UPDATE chat_conversations SET icon = $2, icon_asset_id = $3 WHERE id = $1")
                    .bind(conversation_id)
                    .bind(icon.as_ref().map(|(image, _)| image))
                    .bind(new_asset)
                    .execute(&mut *tx)
                    .await?;
                let holder = icon_holder(conversation_id);
                let shown = assets::Shown::as_admitted(invites::icon_audience(&mut tx, conversation_id).await?);
                assets::replace(&mut tx, &holder, new_asset.as_slice(), shown).await?;
                if conv.is_anonymous() {
                    moderated::keep_uploads(&mut tx, conversation_id, new_asset.as_slice()).await?;
                }
                let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_ICON_CHANGED, Some(user_id));
                announcements.push(self.post(&mut tx, &mut current, Draft::system(payload)).await?);
            }
        }
        // How people join, and what they see and do, shows itself: no line in the conversation.
        let updated = sqlx::query(
            "UPDATE chat_conversations SET join_approval = COALESCE($2, join_approval),
                    members_can_invite = COALESCE($3, members_can_invite), only_managers_post = COALESCE($4, only_managers_post),
                    members_hidden = COALESCE($5, members_hidden), slow_mode_seconds = COALESCE($6, slow_mode_seconds),
                    emoji = COALESCE($7, emoji), asks_first = COALESCE($8, asks_first),
                    links_for_friends = COALESCE($9, links_for_friends), owner_can_close = COALESCE($10, owner_can_close)
             WHERE id = $1
               AND (join_approval, members_can_invite, only_managers_post, members_hidden, slow_mode_seconds,
                    emoji, asks_first, links_for_friends, owner_can_close)
                   IS DISTINCT FROM
                   (COALESCE($2, join_approval), COALESCE($3, members_can_invite), COALESCE($4, only_managers_post),
                    COALESCE($5, members_hidden), COALESCE($6, slow_mode_seconds), COALESCE($7, emoji),
                    COALESCE($8, asks_first), COALESCE($9, links_for_friends), COALESCE($10, owner_can_close))",
        )
        .bind(conversation_id)
        .bind(settings.approval)
        .bind(settings.members_can_invite)
        .bind(settings.only_managers_post)
        .bind(settings.members_hidden)
        .bind(settings.slow_mode_seconds)
        .bind(emoji)
        .bind(settings.asks_first)
        .bind(settings.links_for_friends)
        .bind(settings.owner_can_close)
        .execute(&mut *tx)
        .await?;
        let settings_changed = updated.rows_affected() > 0;
        if settings_changed {
            invites::end_unentitled_tx(&mut tx, conversation_id).await?;
        }
        tx.commit().await?;
        if !announcements.is_empty() || settings_changed {
            self.push_conversation_shared(conversation_id).await;
            for posted in &announcements {
                self.announce(posted).await;
            }
        }
        self.access(user_id, conversation_id).await
    }

    // ───────────────────────────── rendering ─────────────────────────────

    /// One conversation as its member sees it.
    pub(crate) async fn conversation_for(&self, access: &Access) -> AppResult<pb::Conversation> {
        let mut rendered =
            self.conversations_for(access.me.user_id, vec![(access.conv.clone(), access.me.clone())]).await?;
        rendered.pop().ok_or_else(conversation_not_found)
    }

    /// A conversation without anybody's private state, for events that go
    /// to every member alike. Carries no `last_message` either: what the
    /// latest visible message is differs between members.
    pub(crate) async fn shared_conversation(&self, conv: &ConversationRow) -> AppResult<pb::Conversation> {
        let mut rendered = self.render_conversations(std::slice::from_ref(conv), None).await?;
        rendered.pop().ok_or_else(conversation_not_found)
    }

    /// Conversations as `viewer` sees them, in the order given.
    pub(crate) async fn conversations_for(
        &self,
        viewer: Uuid,
        items: Vec<(ConversationRow, MemberRow)>,
    ) -> AppResult<Vec<pb::Conversation>> {
        let (convs, members): (Vec<ConversationRow>, Vec<MemberRow>) = items.into_iter().unzip();
        let members: HashMap<Uuid, MemberRow> =
            members.into_iter().map(|member| (member.conversation_id, member)).collect();
        self.render_conversations(&convs, Some((viewer, &members))).await
    }

    async fn render_conversations(
        &self,
        convs: &[ConversationRow],
        viewer: Option<(Uuid, &HashMap<Uuid, MemberRow>)>,
    ) -> AppResult<Vec<pb::Conversation>> {
        if convs.is_empty() {
            return Ok(Vec::new());
        }
        let core = &self.core;
        let ids: Vec<Uuid> = convs.iter().map(|conv| conv.id).collect();
        let group_ids: Vec<Uuid> =
            convs.iter().filter(|conv| conv.is_group() && !conv.members_hidden).map(|conv| conv.id).collect();

        // Who to show: both sides of a direct conversation, the longest
        // standing members of a group; of an anonymous one any few, and
        // nobody where only their number is shown.
        let mut preview: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
        if !group_ids.is_empty() {
            let rows: Vec<(Uuid, Uuid)> = sqlx::query_as(
                "SELECT conversation_id, user_id FROM (
                     SELECT m.conversation_id, m.user_id, row_number() OVER (
                         PARTITION BY m.conversation_id
                         ORDER BY CASE WHEN p.id IS NULL THEN m.joined_at END, COALESCE(p.id, m.user_id)) AS position
                     FROM chat_members m
                     LEFT JOIN chat_personas p ON p.conversation_id = m.conversation_id AND p.user_id = m.user_id
                     WHERE m.conversation_id = ANY($1)
                 ) ranked
                 WHERE position <= $2 ORDER BY conversation_id, position",
            )
            .bind(&group_ids)
            .bind(PREVIEW_MEMBERS)
            .fetch_all(&core.db)
            .await?;
            for (conversation_id, user_id) in rows {
                preview.entry(conversation_id).or_default().push(user_id);
            }
        }
        for conv in convs {
            if let Some((lo, hi)) = conv.pair() {
                preview.insert(conv.id, vec![lo, hi]);
            }
        }
        let previewed = preview.iter().flat_map(|(conv, ids)| ids.iter().map(|id| (*conv, *id)));
        let viewer_there = viewer.into_iter().flat_map(|(viewer_id, _)| ids.iter().map(move |conv| (*conv, viewer_id)));
        let shown = self.shown(previewed.chain(viewer_there).collect()).await?;

        let live_calls: HashMap<Uuid, Uuid> = sqlx::query_as::<_, (Uuid, Uuid)>(
            "SELECT conversation_id, id FROM chat_calls WHERE conversation_id = ANY($1) AND state <> 3",
        )
        .bind(&ids)
        .fetch_all(&core.db)
        .await?
        .into_iter()
        .collect();

        // Where Tokuly Bot is in it.
        let with_bot: HashSet<Uuid> = match self.bot_if_there().await? {
            Some(bot) => {
                let found: Vec<Uuid> = sqlx::query_scalar(
                    "SELECT conversation_id FROM chat_members WHERE user_id = $1 AND conversation_id = ANY($2)",
                )
                .bind(bot)
                .bind(&ids)
                .fetch_all(&core.db)
                .await?;
                found.into_iter().collect()
            }
            None => HashSet::new(),
        };

        // Per-viewer parts: the latest visible message and the request state
        // of the other side of direct conversations.
        let mut last_messages: HashMap<Uuid, pb::Message> = HashMap::new();
        let mut other_states: HashMap<Uuid, i16> = HashMap::new();
        let mut secret_talks: HashMap<Uuid, Uuid> = HashMap::new();
        let mut unread: HashMap<Uuid, (i32, i32)> = HashMap::new();
        if let Some((viewer_id, members)) = viewer {
            // Read after the members' rows, so never older than the
            // `state_version` they are sent with.
            let counts: Vec<(Uuid, i32, i32)> = sqlx::query_as(concat!(
                "SELECT m.conversation_id, ",
                unread_now!(),
                " FROM chat_members m WHERE m.user_id = $1 AND m.conversation_id = ANY($2)"
            ))
            .bind(viewer_id)
            .bind(&ids)
            .fetch_all(&core.db)
            .await?;
            unread.extend(counts.into_iter().map(|(id, all, mentions)| (id, (all, mentions))));
            let (visible, floors): (Vec<Uuid>, Vec<i64>) = convs
                .iter()
                .filter_map(|conv| Some((conv, members.get(&conv.id)?)))
                .filter(|(conv, me)| conv.last_seq > me.history_from_seq)
                .map(|(conv, me)| (conv.id, me.history_from_seq))
                .unzip();
            if !visible.is_empty() {
                // Looked for, not taken from `last_message_id`: the newest
                // message may have disappeared.
                let rows: Vec<MessageRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                    "SELECT {MSG} FROM unnest($1::uuid[], $2::bigint[]) AS s (conversation_id, floor_seq)
                     CROSS JOIN LATERAL (
                         SELECT * FROM chat_live_messages l
                         WHERE l.conversation_id = s.conversation_id AND l.seq > s.floor_seq
                         ORDER BY l.seq DESC LIMIT 1
                     ) x"
                )))
                .bind(&visible)
                .bind(&floors)
                .fetch_all(&core.db)
                .await?;
                let view = View::user(viewer_id, members.values().map(|me| (me.conversation_id, me.history_from_seq)));
                for (row, message) in rows.iter().zip(self.render_messages(&rows, &view).await?) {
                    last_messages.insert(row.conversation_id, message);
                }
            }
            let direct_ids: Vec<Uuid> = convs.iter().filter(|conv| conv.is_direct()).map(|conv| conv.id).collect();
            if !direct_ids.is_empty() {
                other_states = sqlx::query_as::<_, (Uuid, i16)>(
                    "SELECT conversation_id, request_state FROM chat_members WHERE conversation_id = ANY($1) AND user_id <> $2",
                )
                .bind(&direct_ids)
                .bind(viewer_id)
                .fetch_all(&core.db)
                .await?
                .into_iter()
                .collect();
                secret_talks = sqlx::query_as::<_, (Uuid, Uuid)>(sqlx::AssertSqlSafe(format!(
                    "SELECT d.id, s.id FROM chat_conversations d
                     JOIN chat_conversations s ON s.kind = {} AND s.user_lo = d.user_lo AND s.user_hi = d.user_hi
                     JOIN chat_members m ON m.conversation_id = s.id AND m.user_id = $2 AND m.request_state <> $3
                     WHERE d.id = ANY($1)",
                    kind::SECRET
                )))
                .bind(&direct_ids)
                .bind(viewer_id)
                .bind(request::DECLINED)
                .fetch_all(&core.db)
                .await?
                .into_iter()
                .collect();
            }
        }

        // Whether the viewer may write to and call the other of each direct conversation.
        let reach = match viewer {
            Some((viewer_id, _)) => {
                let others: Vec<Uuid> =
                    convs.iter().filter(|conv| conv.is_direct()).filter_map(|conv| conv.other_of(viewer_id)).collect();
                self.reach_of(viewer_id, &others).await?
            }
            None => HashMap::new(),
        };

        // Left out of an AI's view here without ever having been asked: asked here, until they answer.
        let ask_ai_message_use = match viewer {
            Some((viewer_id, members)) if members.values().any(question_open) => {
                self.ai_question_due(viewer_id).await?
            }
            _ => false,
        };

        // What the viewer is held to in the anonymous groups.
        let anonymous: Vec<Uuid> = convs.iter().filter(|conv| conv.is_anonymous()).map(|conv| conv.id).collect();
        let standings = match viewer {
            Some((viewer_id, _)) if !anonymous.is_empty() => {
                posting::standings(&core.db, &anonymous, &[viewer_id]).await?
            }
            _ => HashMap::new(),
        };

        let mut rendered = Vec::with_capacity(convs.len());
        for conv in convs {
            let members = preview
                .get(&conv.id)
                .map(|ids| ids.iter().map(|id| shown.person(conv.id, *id)).collect())
                .unwrap_or_default();
            let viewer_state = viewer.and_then(|(_, members)| members.get(&conv.id)).map(|me| {
                let other = conv.other_of(me.user_id).filter(|_| conv.is_direct());
                // While the other side has not accepted, the viewer's
                // messages are a request with a limited allowance.
                let requesting =
                    conv.is_direct() && other_states.get(&conv.id).is_some_and(|state| *state != request::ACCEPTED);
                let muted = me.muted_now();
                let standing = standings.get(&(conv.id, me.user_id));
                let (unread_count, unread_mention_count) = unread.get(&conv.id).copied().unwrap_or_default();
                pb::ViewerState {
                    role: i32::from(me.role).into(),
                    request_state: i32::from(me.request_state).into(),
                    unread_count,
                    unread_mention_count,
                    read_seq: me.reads.read_seq,
                    pinned: me.pinned_at.is_some(),
                    muted,
                    muted_until: opt_ts(me.muted_until.filter(|_| muted)),
                    archived: me.archived_at.is_some(),
                    hidden: me.hidden_at.is_some(),
                    joined_at: ts(me.joined_at),
                    history_from_seq: me.history_from_seq,
                    request_messages_left: if requesting {
                        (self.cfg.request_message_limit - me.request_messages).max(0)
                    } else {
                        -1
                    },
                    ask_ai_message_use: ask_ai_message_use && question_open(me),
                    marked_unread: me.marked_unread,
                    version: me.state_version,
                    reach: other.map(|id| reach.get(&id).cloned().unwrap_or_default()).into(),
                    persona_id: if conv.is_anonymous() { shown.id(conv.id, me.user_id) } else { String::new() },
                    silenced: standing.is_some_and(Standing::silenced_now),
                    silenced_until: opt_ts(standing.and_then(Standing::silenced_until)),
                    next_post_at: opt_ts(standing.and_then(|standing| standing.next_post_at(conv))),
                    secret_talk_id: secret_talks.get(&conv.id).map(Uuid::to_string).unwrap_or_default(),
                    ..Default::default()
                }
            });
            rendered.push(pb::Conversation {
                id: conv.id.to_string(),
                kind: i32::from(conv.kind).into(),
                name: conv.name.clone(),
                icon: assets::image_from_json(conv.icon.as_ref()).into(),
                member_count: conv.member_count,
                members,
                last_message: last_messages.remove(&conv.id).into(),
                last_seq: conv.last_seq,
                last_activity_at: ts(conv.last_activity_at),
                created_at: ts(conv.created_at),
                read_only: conv.read_only,
                join_approval: conv.join_approval,
                members_can_invite: conv.members_can_invite,
                disappear_after_seconds: conv.disappear_after_seconds,
                only_managers_post: conv.only_managers_post,
                members_hidden: conv.members_hidden,
                slow_mode_seconds: conv.slow_mode_seconds,
                emoji: conv.emoji.clone(),
                asks_first: conv.asks_first,
                links_for_friends: conv.links_for_friends,
                owner_can_close: conv.owner_can_close,
                bot_member: with_bot.contains(&conv.id),
                active_call_id: live_calls.get(&conv.id).map(|id| id.to_string()).unwrap_or_default(),
                viewer: viewer_state.into(),
                ..Default::default()
            });
        }
        Ok(rendered)
    }

    /// Read cursors of the members who accepted a conversation; in an
    /// anonymous group the caller's own alone.
    pub(crate) async fn read_cursors(&self, access: &Access) -> AppResult<Vec<pb::ReadCursor>> {
        let conversation_id = access.conv.id;
        if access.conv.is_anonymous() {
            return Ok(vec![pb::ReadCursor {
                user_id: self
                    .shown_in(conversation_id, &[access.me.user_id])
                    .await?
                    .id(conversation_id, access.me.user_id),
                joined_seq: access.me.reads.joined_seq,
                read_seq: access.me.reads.read_seq,
                read_at: opt_ts(access.me.read_at),
                ..Default::default()
            }]);
        }
        let rows: Vec<(Uuid, i64, i64, Option<Time>)> = sqlx::query_as(
            "SELECT user_id, joined_seq, read_seq, read_at FROM chat_members WHERE conversation_id = $1 AND request_state = $2 ORDER BY joined_at, user_id LIMIT 100",
        )
        .bind(conversation_id)
        .bind(request::ACCEPTED)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|(user_id, joined_seq, read_seq, read_at)| pb::ReadCursor {
                user_id: user_id.to_string(),
                joined_seq,
                read_seq,
                read_at: opt_ts(read_at),
                ..Default::default()
            })
            .collect())
    }

    // ───────────────────────────── lists ─────────────────────────────

    pub(crate) async fn list_conversations(
        &self,
        user_id: Uuid,
        filter: pb::ConversationFilter,
        page: &Page,
    ) -> AppResult<(Vec<pb::Conversation>, tokuly_proto::common::PageInfo)> {
        let scope = match filter {
            pb::ConversationFilter::CONVERSATION_FILTER_REQUESTS => "m.request_state = 2",
            pb::ConversationFilter::CONVERSATION_FILTER_ARCHIVED => "m.request_state = 1 AND m.archived_at IS NOT NULL",
            _ => "m.request_state = 1 AND m.archived_at IS NULL",
        };
        let cursor: Option<ListCursor> = page.decode()?;
        let (pinned, activity, id) = match cursor {
            Some(ListCursor(pinned, activity, id)) => (Some(pinned), Some(activity), Some(id)),
            None => (None, None, None),
        };
        let mut rows: Vec<Access> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {CONV}, {MEMBER}
             FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.user_id = $1 AND {scope} AND {LISTED}
               AND ($2::int IS NULL OR ((m.pinned_at IS NOT NULL)::int, c.last_activity_at, c.id) < ($2, $3, $4))
             ORDER BY (m.pinned_at IS NOT NULL)::int DESC, c.last_activity_at DESC, c.id DESC
             LIMIT $5"
        )))
        .bind(user_id)
        .bind(pinned)
        .bind(activity)
        .bind(id)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| {
            ListCursor(i32::from(row.me.pinned_at.is_some()), row.conv.last_activity_at, row.conv.id)
        });
        let conversations =
            self.conversations_for(user_id, rows.into_iter().map(|row| (row.conv, row.me)).collect()).await?;
        Ok((conversations, info))
    }

    pub(crate) async fn list_members(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<pb::Member>, tokuly_proto::common::PageInfo)> {
        let access = self.access(user_id, conversation_id).await?;
        ensure!(
            !access.conv.members_hidden || access.me.manages(),
            denied,
            "MEMBERS_HIDDEN",
            "this group shows its members to the owner and admins only"
        );
        let cursor: Option<MemberCursor> = page.decode()?;
        let (after_role, after_joined, after_id) = match cursor {
            Some(MemberCursor(role, joined, id)) => (Some(role), joined, Some(id)),
            None => (None, None, None),
        };
        #[derive(sqlx::FromRow)]
        struct Listed {
            #[sqlx(flatten)]
            member: MemberRow,
            shown_id: Uuid,
        }
        // An anonymous group goes by the personas' IDs, which are random. Its
        // times are all the same here, so that no cursor tells one.
        let (shown_id, joined_at) =
            if access.conv.is_anonymous() { ("p.id", "'epoch'::timestamptz") } else { ("m.user_id", "m.joined_at") };
        let mut rows: Vec<Listed> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MEMBER}, {shown_id} AS shown_id FROM chat_members m
             LEFT JOIN chat_personas p ON p.conversation_id = m.conversation_id AND p.user_id = m.user_id
             WHERE m.conversation_id = $1
               AND ($2::smallint IS NULL
                    OR (-m.role, {joined_at}, {shown_id}) > (-$2, COALESCE($3, 'epoch'::timestamptz), $4))
             ORDER BY m.role DESC, {joined_at}, {shown_id}
             LIMIT $5"
        )))
        .bind(conversation_id)
        .bind(after_role)
        .bind(after_joined)
        .bind(after_id)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let anonymous = access.conv.is_anonymous();
        let info = page.finish(&mut rows, |row| {
            MemberCursor(row.member.role, (!anonymous).then_some(row.member.joined_at), row.shown_id)
        });
        let rows: Vec<MemberRow> = rows.into_iter().map(|row| row.member).collect();
        Ok((self.members_to_proto(&access.conv, &access.me, &rows).await?, info))
    }

    /// Members of one conversation as `viewer` sees them. When somebody joined an anonymous group,
    /// and by whom they were let in, is not told: it would say who they are to
    /// whoever sent them the link.
    pub(crate) async fn members_to_proto(
        &self,
        conv: &ConversationRow,
        viewer: &MemberRow,
        rows: &[MemberRow],
    ) -> AppResult<Vec<pb::Member>> {
        let ids: Vec<Uuid> = rows.iter().map(|row| row.user_id).collect();
        let shown = self.shown_in(conv.id, &ids).await?;
        let known = !conv.is_anonymous();
        let standings = if conv.is_anonymous() && viewer.manages() {
            posting::standings(&self.core.db, &[conv.id], &ids).await?
        } else {
            HashMap::new()
        };
        let standing_of = |row: &MemberRow| standings.get(&(conv.id, row.user_id));
        Ok(rows
            .iter()
            .map(|row| pb::Member {
                user: shown.person(conv.id, row.user_id).into(),
                role: i32::from(row.role).into(),
                joined_at: opt_ts(known.then_some(row.joined_at)),
                added_by_id: row.added_by.filter(|_| known).map(|id| id.to_string()).unwrap_or_default(),
                silenced: standing_of(row).is_some_and(Standing::silenced_now),
                silenced_until: opt_ts(standing_of(row).and_then(Standing::silenced_until)),
                ..Default::default()
            })
            .collect())
    }
}

pub(crate) fn ensure_group(conv: &ConversationRow) -> AppResult<()> {
    if conv.is_group() { Ok(()) } else { Err(not_a_group()) }
}

/// Messages announced per statement when a conversation goes.
const DELETE_BATCH: i64 = 1000;

/// Deletes a conversation nobody is left in (a group everyone left, a direct
/// conversation whose two accounts were erased), releasing every upload its
/// messages and its icon held. The messages go with it (`ON DELETE
/// CASCADE`); those not deleted before get `subject.deleted` here, in
/// batches, so that saves of them elsewhere go too (a deleted message was
/// announced then).
pub(crate) async fn delete_conversation(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid) -> AppResult<()> {
    moderated::keep_members(tx, conversation_id).await?;
    let mut after = 0_i64;
    loop {
        let batch: Vec<(i64, Uuid)> = sqlx::query_as(
            "SELECT seq, id FROM chat_messages WHERE conversation_id = $1 AND seq > $2 AND deleted_at IS NULL
             ORDER BY seq LIMIT $3",
        )
        .bind(conversation_id)
        .bind(after)
        .bind(DELETE_BATCH)
        .fetch_all(&mut **tx)
        .await?;
        let message_ids: Vec<Uuid> = batch.iter().map(|(_, id)| *id).collect();
        outbound::subjects_deleted(&mut **tx, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &message_ids).await?;
        match batch.last() {
            Some(&(seq, _)) if batch.len() as i64 == DELETE_BATCH => after = seq,
            _ => break,
        }
    }
    // All messages at once: a forward holds the original upload under its own
    // message, so two conversations deleted at the same moment can hold the same
    // uploads, and one statement locks them in the same order for both.
    let shown: Vec<Uuid> =
        sqlx::query_scalar("SELECT DISTINCT message_id FROM chat_message_assets WHERE conversation_id = $1")
            .bind(conversation_id)
            .fetch_all(&mut **tx)
            .await?;
    crate::send::release_uploads(tx, &shown).await?;
    let polls: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM chat_messages WHERE conversation_id = $1 AND kind = $2")
        .bind(conversation_id)
        .bind(msg::POLL)
        .fetch_all(&mut **tx)
        .await?;
    tokuly_polls::delete(tx, &polls).await?;
    // The icon is no message's upload, so nobody else waits for it.
    assets::detach_holder(tx, &icon_holder(conversation_id)).await?;
    tokuly_invites::links::forget_rooms(&mut **tx, tokuly_invites::RoomKind::Group, &[conversation_id]).await?;
    sqlx::query("DELETE FROM chat_conversations WHERE id = $1").bind(conversation_id).execute(&mut **tx).await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pairs_are_ordered_whatever_the_argument_order() {
        let (a, b) = (Uuid::now_v7(), Uuid::now_v7());
        assert_eq!(pair_of(a, b), pair_of(b, a));
        let (lo, hi) = pair_of(a, b);
        assert!(lo < hi);
    }
}
