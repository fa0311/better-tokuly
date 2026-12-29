//! What the spaces domain plugs into the rest of the backend: the guard of
//! the realtime topic `space:<id>`, the subject resolver that makes rooms
//! reportable, the "in a room" card on profiles, and the
//! personal data export.
use std::sync::Arc;

use async_trait::async_trait;
use tokuly_core::{
    export::DataExporter,
    pages::PagePath,
    prelude::*,
    realtime::TopicGuard,
    subject::{Seen, SubjectInfo, SubjectResolver, SubjectState},
};
use tokuly_identity::{ProfileExtension, settings};
use tokuly_invites::{RoomKind, links};
use tokuly_proto::{
    common::{LocalizedText, SubjectType},
    identity::{Profile, ProfileCard},
};
use tokuly_social::graph;

use crate::{
    Spaces, group_rooms,
    model::{GroupRoomRow, group_room_path, role, space_path, state},
    rules,
};

/// Kind of the profile card shown while someone is in a room
/// the viewer could enter.
pub const CARD_IN_ROOM: &str = "spaces.in_room";
/// Where the card sits among the cards of a profile: near the top, it is
/// about right now.
const CARD_ORDER: i32 = 20;

/// Registers the guard, the resolver, the exporter and the profile card.
/// Called once from `Spaces::new`.
pub(crate) fn register(spaces: &Spaces) {
    let core = &spaces.core;
    core.topic_guards.register("space", Arc::new(SpaceGuard(spaces.clone())));
    core.subjects.register(SubjectType::SUBJECT_TYPE_SPACE, Arc::new(SpaceSubjects(spaces.clone())));
    core.takedowns.register(group_rooms::KEPT);
    core.dated.register(Arc::new(spaces.clone()));
    core.together.register(Arc::new(spaces.clone()));
    core.together.register(Arc::new(crate::together::GroupRooms(spaces.clone())));
    core.exporters.register(Arc::new(SpacesExporter { core: core.clone() }));
    spaces.identity.add_profile_extension(Arc::new(InRoomCard(spaces.clone())));
    spaces.identity.add_profile_extension(Arc::new(InGroupRoomCard(spaces.clone())));
}

/// Who may follow `space:<id>`: whoever may see the room. Public rooms are
/// open to everyone, signed in or not; the others to the host, the people
/// inside, the invited and — for friends rooms — the host's friends.
struct SpaceGuard(Spaces);

#[async_trait]
impl TopicGuard for SpaceGuard {
    async fn may_subscribe(&self, subscriber: Option<Uuid>, topic: &str) -> AppResult<bool> {
        let mut segments = topic.split(':');
        let (Some("space"), Some(space_id), None) = (segments.next(), segments.next(), segments.next()) else {
            return Ok(false);
        };
        let Ok(space_id) = Uuid::parse_str(space_id) else { return Ok(false) };
        let Some(space) = self.0.find_space(space_id).await? else { return Ok(false) };
        Ok(self.0.access(subscriber, &space).await?.may_see())
    }
}

/// Rooms, those of groups included, as subjects, for reports and for linking
/// notifications. Comments and reactions are not for audio rooms.
///
/// A room resolves for whoever may see it — and for everyone who was ever
/// inside it or invited to it, whatever happened since: someone who was
/// removed, banned or blocked, whose invitation was taken back, or whose
/// host deleted the room afterwards can still report what they were part
/// of. The voice room of a group resolves for whoever is in the group or
/// asked into it, and for a while for who was, also when the group is gone.
struct SpaceSubjects(Spaces);

impl SpaceSubjects {
    /// Whether `viewer` was ever inside a room or invited to it.
    async fn was_part_of_room(&self, space_id: Uuid, viewer: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM space_participants WHERE space_id = $1 AND user_id = $2)
                 OR EXISTS (SELECT 1 FROM space_invites WHERE space_id = $1 AND user_id = $2)",
        )
        .bind(space_id)
        .bind(viewer)
        .fetch_one(&self.0.core.db)
        .await?)
    }

    /// The voice room of a group the viewer is, or lately was, in or asked into.
    async fn group_room(&self, group_id: Uuid, viewer: Uuid) -> AppResult<Option<SubjectInfo>> {
        let core = &self.0.core;
        let was: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM group_room_people WHERE group_id = $1 AND user_id = $2)")
                .bind(group_id)
                .bind(viewer)
                .fetch_one(&core.db)
                .await?;
        if !was && !self.0.is_member(group_id, viewer).await? && !tokuly_chat::is_asked(core, group_id, viewer).await? {
            return Ok(None);
        }
        let known = match tokuly_chat::group_names(core, &[group_id]).await?.remove(&group_id) {
            Some(group) => Some((group.owner_id, group.name)),
            // The group is gone, and its room on record.
            None => match self.0.group_rooms(&[group_id]).await?.remove(&group_id) {
                Some(GroupRoomRow { owner_id: Some(owner_id), name: Some(name), .. }) => Some((owner_id, name)),
                _ => None,
            },
        };
        Ok(known.map(|(owner_id, title)| SubjectInfo {
            id: group_id,
            owner_id,
            title,
            path: group_room_path(group_id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

#[async_trait]
impl SubjectResolver for SpaceSubjects {
    /// A room closes to somebody in a block with its host; the voice room of a
    /// group stays with everyone in the group.
    fn decides_on_blocks(&self) -> bool {
        true
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        // A malformed ID names nothing; that is "not found", not a client error.
        let Ok(id) = Uuid::parse_str(id) else { return Ok(None) };
        let spaces = &self.0;
        if let Some(space) = spaces.find_space_record(id).await? {
            let visible = space.deleted_at.is_none() && spaces.access(viewer, &space).await?.may_see();
            let involved = match viewer {
                Some(viewer) if !visible => self.was_part_of_room(id, viewer).await?,
                _ => false,
            };
            if !visible && !involved {
                return Ok(None);
            }
            return Ok(Some(SubjectInfo {
                id,
                owner_id: space.host_id,
                title: space.title,
                path: space_path(id),
                image_url: None,
                interactions_enabled: false,
                own_replies: false,
            }));
        }
        let Some(viewer) = viewer else { return Ok(None) };
        self.group_room(id, viewer).await
    }

    /// The row of a group's room is made with the first report about it: a takedown marks it.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let found = self.resolve(id, viewer).await?;
        if let Some(found) = &found
            && self.0.find_space_record(found.id).await?.is_none()
        {
            group_rooms::ensure_room(&self.0.core.db, found.id).await?;
        }
        Ok(found)
    }

    /// Rooms the viewer may see, and those of groups they are in or asked into.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let mut seen = self.0.seen_rooms(viewer, ids).await?;
        let others: Vec<Uuid> = ids.iter().filter(|id| !seen.contains_key(id)).copied().collect();
        if let Some(viewer) = viewer.filter(|_| !others.is_empty()) {
            let core = &self.0.core;
            let mut theirs: Vec<Uuid> =
                tokuly_chat::groups_of(core, viewer).await?.into_iter().map(|group| group.conversation_id).collect();
            theirs.extend(tokuly_chat::invited_to(core, viewer).await?);
            theirs.retain(|id| others.contains(id));
            let groups = tokuly_chat::group_names(core, &theirs).await?;
            seen.extend(groups.into_iter().map(|(id, group)| (id, group.owner_id)));
        }
        Ok(seen)
    }

    /// A room is announced, open or over for whoever may see it. A group's
    /// room has no start and no end: it is on while somebody is inside, and has no
    /// state otherwise. Its page tells its members so; a person asked in sees
    /// the invitation alone, and so does their card.
    async fn state(&self, id: Uuid, viewer: Option<Uuid>) -> AppResult<SubjectState> {
        let spaces = &self.0;
        if let Some(space) = spaces.find_space_record(id).await? {
            if space.deleted_at.is_some() || !spaces.access(viewer, &space).await?.may_see() {
                return Ok(SubjectState::Removed);
            }
            return Ok(if space.is_live() {
                SubjectState::OnAir
            } else if space.is_over() {
                SubjectState::Ended
            } else {
                SubjectState::Upcoming
            });
        }
        let Some(viewer) = viewer else { return Ok(SubjectState::Removed) };
        if spaces.is_member(id, viewer).await? {
            let open = spaces.group_rooms(&[id]).await?.get(&id).is_some_and(|room| room.inside_count > 0);
            return Ok(if open { SubjectState::OnAir } else { SubjectState::Timeless });
        }
        let asked = tokuly_chat::is_asked(&spaces.core, id, viewer).await?;
        Ok(if asked { SubjectState::Timeless } else { SubjectState::Removed })
    }
}

/// "In a room right now" on profiles, shown to friends who could enter the same room.
struct InRoomCard(Spaces);

/// The same of the voice room of a group both are in. Apart, because it says which group that is: a token needs the scope
/// that reads chats for it.
struct InGroupRoomCard(Spaces);

/// "In a room right now", for a room called `title`.
fn card(title: (&str, &str), room: &str, emoji: String, path: PagePath, data: Vec<(&str, String)>) -> ProfileCard {
    ProfileCard {
        kind: CARD_IN_ROOM.to_owned(),
        title: LocalizedText { ja: title.0.into(), en: title.1.into(), ..Default::default() }.into(),
        text: LocalizedText { ja: format!("「{room}」"), en: format!("“{room}”"), ..Default::default() }.into(),
        emoji,
        path: path.into(),
        data: data.into_iter().map(|(name, value)| (name.to_owned(), value)).collect(),
        order: CARD_ORDER,
        ..Default::default()
    }
}

#[async_trait]
impl ProfileExtension for InRoomCard {
    /// A friend who hides their online status only shows while on stage.
    async fn enrich_profile(&self, viewer: Option<Uuid>, owner: Uuid, profile: &mut Profile) -> AppResult<()> {
        let core = &self.0.core;
        let Some(viewer) = viewer else { return Ok(()) };
        if viewer == owner || !graph::are_friends(core, owner, viewer).await? {
            return Ok(());
        }
        let in_room: Option<(Uuid, i16)> = sqlx::query_as(
            "SELECT p.space_id, p.role FROM space_participants p JOIN spaces s ON s.id = p.space_id
             WHERE p.user_id = $1 AND p.left_at IS NULL AND s.state = $2
             ORDER BY p.joined_at DESC LIMIT 1",
        )
        .bind(owner)
        .bind(state::LIVE)
        .fetch_optional(&core.db)
        .await?;
        let Some((space_id, role)) = in_room else { return Ok(()) };
        let shown = rules::on_stage(role) || settings::privacy_of(core, owner).await?.share_online_status;
        let Some(space) = self.0.find_space(space_id).await?.filter(|_| shown) else { return Ok(()) };
        let banned: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM space_bans WHERE space_id = $1 AND user_id = $2)")
                .bind(space_id)
                .bind(viewer)
                .fetch_one(&core.db)
                .await?;
        if banned || !self.0.access(Some(viewer), &space).await?.may_see() {
            return Ok(());
        }
        profile.cards.push(card(
            ("ルームにいるよ！", "In a room right now"),
            &space.title,
            "🎙️".to_owned(),
            space_path(space_id),
            vec![("space_id", space_id.to_string()), ("role", rules::role_name(role.max(role::LISTENER)).to_owned())],
        ));
        Ok(())
    }
}

#[async_trait]
impl ProfileExtension for InGroupRoomCard {
    fn token_scope(&self) -> Option<&'static str> {
        Some("chat:read")
    }

    /// The members see each other inside anyway, whatever their online status says.
    async fn enrich_profile(&self, viewer: Option<Uuid>, owner: Uuid, profile: &mut Profile) -> AppResult<()> {
        let core = &self.0.core;
        let Some(viewer) = viewer else { return Ok(()) };
        if viewer == owner || !graph::are_friends(core, owner, viewer).await? {
            return Ok(());
        }
        let inside: Option<Uuid> = sqlx::query_scalar(
            "SELECT group_id FROM group_room_presence WHERE user_id = $1 ORDER BY joined_at DESC LIMIT 1",
        )
        .bind(owner)
        .fetch_optional(&core.db)
        .await?;
        let Some(group_id) = inside else { return Ok(()) };
        if !self.0.is_member(group_id, viewer).await? {
            return Ok(());
        }
        let Some(group) = tokuly_chat::group_names(core, &[group_id]).await?.remove(&group_id) else { return Ok(()) };
        profile.cards.push(card(
            ("たまり場にいるよ！", "In a hangout right now"),
            &group.name,
            if group.emoji.is_empty() { rules::DEFAULT_GROUP_EMOJI.to_owned() } else { group.emoji },
            group_room_path(group_id),
            vec![("group_id", group_id.to_string())],
        ));
        Ok(())
    }
}

/// The `spaces` section of a personal data export: the rooms the user
/// hosted and was in, their invitations and reminders, and the voice rooms of their groups.
struct SpacesExporter {
    core: Core,
}

#[async_trait]
impl DataExporter for SpacesExporter {
    fn name(&self) -> &'static str {
        "spaces"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        Ok(serde_json::json!({
            "hosted_rooms": section(
                "SELECT jsonb_build_object('id', id, 'title', title, 'tags', tags, 'language', language,
                        'audience', audience, 'state', state, 'end_reason', end_reason, 'scheduled_at', scheduled_at,
                        'started_at', started_at, 'ended_at', ended_at, 'peak_listeners', peak_listeners,
                        'total_listeners', total_listeners, 'pin_text', pin_text, 'pin_url', pin_url, 'created_at', created_at)
                 FROM spaces WHERE host_id = $1 ORDER BY id"
            ).await?,
            "rooms_joined": section(
                "SELECT jsonb_build_object('space_id', p.space_id, 'title', s.title, 'role', p.role,
                        'first_joined_at', p.first_joined_at, 'last_joined_at', p.joined_at, 'left_at', p.left_at,
                        'seconds', p.seconds)
                 FROM space_participants p JOIN spaces s ON s.id = p.space_id
                 WHERE p.user_id = $1 ORDER BY p.first_joined_at, p.space_id"
            ).await?,
            "room_invitations": section(
                "SELECT jsonb_build_object('space_id', space_id, 'invited_by', invited_by, 'invited_at', created_at)
                 FROM space_invites WHERE user_id = $1 ORDER BY created_at, space_id"
            ).await?,
            "room_invitations_sent": section(
                "SELECT jsonb_build_object('space_id', space_id, 'user_id', user_id, 'invited_at', created_at)
                 FROM space_invites WHERE invited_by = $1 ORDER BY created_at, space_id, user_id"
            ).await?,
            "reminders": section(
                "SELECT jsonb_build_object('space_id', space_id, 'set_at', created_at)
                 FROM space_reminders WHERE user_id = $1 ORDER BY created_at, space_id"
            ).await?,
            "room_links": links::export(db, RoomKind::Space, user_id).await?,
            "group_rooms": section(
                "SELECT jsonb_build_object('group_id', group_id, 'inside_since', joined_at)
                 FROM group_room_presence WHERE user_id = $1"
            ).await?,
            "group_rooms_muted": section(
                "SELECT jsonb_build_object('group_id', group_id, 'until', muted_until)
                 FROM group_room_mutes WHERE user_id = $1 ORDER BY group_id"
            ).await?,
            // Kept for a while so that they can report the room.
            "group_rooms_left": section(
                "SELECT jsonb_build_object('group_id', group_id, 'left_at', left_at)
                 FROM group_room_people WHERE user_id = $1 ORDER BY left_at, group_id"
            ).await?,
        }))
    }
}
