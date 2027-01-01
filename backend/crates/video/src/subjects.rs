//! What the video domain plugs into the generic domains: subject resolvers
//! (so channels, videos and playlists can be commented on, reacted to and
//! reported, and a link to a watch party says what it is) and the personal data export.
//!
//! Counters: comments on a video are counted in `videos.comment_count`;
//! likes of a playlist in `playlists.like_count`. Likes of a *video* are not
//! taken from here: they have their own RPC (`VideoService.RateVideo`),
//! which is the only source of `videos.like_count`.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use tokuly_core::{
    adults_only::Marks,
    export::DataExporter,
    ids::{Ref, Refs},
    outbound::Localized,
    prelude::*,
    subject::{Cards, MapEntry, Numbers, Seen, SubjectInfo, SubjectResolver, SubjectState},
    takedown,
};
use tokuly_proto::common::SubjectType;

use crate::{
    access::Viewer,
    channels::{self, ChannelRow},
    party::{self, Known},
    playlists,
    videos::{self, VideoRow},
};

/// Where a video is marked as for adults only.
pub const MARKS: Marks = Marks { table: "videos", owner: "owner_id", from_cases: true, follow: None };

/// Registers the resolvers and the exporter. Called once from `Video::new`.
pub fn register(core: &Core) {
    core.subjects.register(SubjectType::SUBJECT_TYPE_CHANNEL, Arc::new(ChannelSubjects { core: core.clone() }));
    core.subjects.register(SubjectType::SUBJECT_TYPE_VIDEO, Arc::new(VideoSubjects { core: core.clone() }));
    core.subjects.register(SubjectType::SUBJECT_TYPE_PLAYLIST, Arc::new(PlaylistSubjects { core: core.clone() }));
    core.subjects.register(SubjectType::SUBJECT_TYPE_WATCH_PARTY, Arc::new(PartySubjects { core: core.clone() }));
    core.exporters.register(Arc::new(VideoExporter { core: core.clone() }));
}

struct ChannelSubjects {
    core: Core,
}

#[async_trait]
impl SubjectResolver for ChannelSubjects {
    /// `id` is the channel's UUID or handle.
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(channel) = channels::find(&self.core, id).await? else { return Ok(None) };
        let viewer = Viewer::load(&self.core, viewer).await?;
        if !viewer.may_see_owner(channel.owner_id, channel.suspended) {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id: channel.id,
            owner_id: channel.owner_id,
            title: channel.name.clone(),
            path: channel.path(),
            image_url: channel.icon_url(),
            interactions_enabled: true,
            own_replies: false,
        }))
    }

    /// A locked owner's channel is there for everyone, as its page is: what
    /// is on it is not (`channels::shut_for`).
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let mut channels = channels::find_many(&self.core, ids).await?;
        channels.retain(|channel| viewer.may_see_owner(channel.owner_id, channel.suspended));
        Ok(channels.into_iter().map(|channel| (channel.id, channel.owner_id)).collect())
    }

    /// How many subscribers a channel has, as its page says.
    async fn numbers_now(&self, ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let channels = channels::find_many(&self.core, ids).await?;
        let numbers = |channel: &ChannelRow| {
            Numbers::from_iter([("subscriber_count".to_owned(), channel.subscriber_count.into())])
        };
        Ok(channels.iter().map(|channel| (channel.id, numbers(channel))).collect())
    }

    /// A channel stays reportable when it hides itself from the reporter by
    /// a block: what it showed them before is what they report.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        if viewer.is_none() {
            return Ok(None);
        }
        let Some(channel) = channels::find(&self.core, id).await? else { return Ok(None) };
        Ok(Some(SubjectInfo {
            id: channel.id,
            owner_id: channel.owner_id,
            title: channel.name.clone(),
            path: channel.path(),
            image_url: channel.icon_url(),
            interactions_enabled: true,
            own_replies: false,
        }))
    }
}

/// Watch parties, for the links to them. A party resolves as its invite page
/// shows it (`PreviewParty`): for whoever holds its code, unless its host is
/// hidden from them, with the video only where the viewer may watch it. After
/// its end it still says so, for as long as it is kept.
struct PartySubjects {
    core: Core,
}

fn party_on_map(Known { party, video, .. }: &Known) -> MapEntry {
    MapEntry {
        kind: "party.started",
        summary: match video {
            Some(video) => Localized::new(
                format!("「{}」を一緒に見よう！", video.title),
                format!("Let's watch \"{}\" together!", video.title),
            ),
            None => Localized::new("動画を一緒に見よう！", "Let's watch a video together!"),
        },
        path: party.path(),
        image_url: video.as_ref().and_then(|video| video.thumbnail_url()),
        with: Vec::new(),
        at: None,
        data: serde_json::Value::Null,
    }
}

#[async_trait]
impl SubjectResolver for PartySubjects {
    /// `id` is the join code, or the party's UUID.
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let core = &self.core;
        let party = match Uuid::parse_str(id) {
            Ok(id) => party::find(core, id).await?,
            Err(_) => party::find_by_code(core, id).await?,
        };
        let Some(party) = party else { return Ok(None) };
        let viewer = Viewer::load(core, viewer).await?;
        let host = party::host(core, &party).await?;
        if viewer.hides(host) {
            return Ok(None);
        }
        let video = match videos::find_by_id(core, party.video_id).await? {
            Some(video) if viewer.can_watch_now(core, &video.facts()).await? => Some(video),
            _ => None,
        };
        Ok(Some(SubjectInfo {
            id: party.id,
            owner_id: host,
            title: video.as_ref().map(|video| video.title.clone()).unwrap_or_default(),
            path: party.path(),
            image_url: video.and_then(|video| video.thumbnail_url()),
            interactions_enabled: false,
            // People talk in the party.
            own_replies: true,
        }))
    }

    /// Its link is what lets people in: without it a party is there for who is in
    /// it, started it or was invited ([`party::known_to`]), and for no guest.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let Some(viewer) = viewer else { return Ok(Seen::new()) };
        let known = party::known_to(&self.core, viewer, Some(ids)).await?;
        Ok(known.into_iter().map(|known| (known.party.id, known.host())).collect())
    }

    /// While it runs. What it plays is named to whoever may watch it.
    async fn map_entries(&self, ids: &[Uuid], viewer: Uuid) -> AppResult<HashMap<Uuid, MapEntry>> {
        let known = party::known_to(&self.core, viewer, Some(ids)).await?;
        Ok(known.into_iter().map(|known| (known.party.id, party_on_map(&known))).collect())
    }

    /// What the list of who is together takes, where the same parties are.
    fn map_scope(&self) -> Option<&'static str> {
        Some("video:read")
    }

    /// A party is not reported: the host settles what happens inside, and
    /// moderation gets the video or the account.
    async fn resolve_for_report(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    async fn state(&self, id: Uuid, _viewer: Option<Uuid>) -> AppResult<SubjectState> {
        Ok(match party::find(&self.core, id).await? {
            Some(party) if party.is_open() => SubjectState::OnAir,
            Some(_) => SubjectState::Ended,
            None => SubjectState::Removed,
        })
    }
}

struct VideoSubjects {
    core: Core,
}

impl VideoSubjects {
    fn info(video: &VideoRow) -> SubjectInfo {
        SubjectInfo {
            id: video.id,
            owner_id: video.owner_id,
            title: video.title.clone(),
            path: video.path(),
            image_url: video.thumbnail_url(),
            // Drafts have no audience to hear from.
            interactions_enabled: video.comments_enabled && video.is_published(),
            own_replies: false,
        }
    }
}

#[async_trait]
impl SubjectResolver for VideoSubjects {
    fn marks(&self) -> Option<Marks> {
        Some(MARKS)
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(video) = videos::find_ref(&self.core, id).await? else { return Ok(None) };
        let viewer = Viewer::load(&self.core, viewer).await?;
        if !viewer.can_watch_now(&self.core, &video.facts()).await? {
            return Ok(None);
        }
        Ok(Some(Self::info(&video)))
    }

    async fn cards(&self, ids: &[String], viewer: Option<Uuid>) -> AppResult<Cards> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let mut rows = videos::find_refs(&self.core, &Refs::parse(ids)).await?;
        rows.retain(|row| viewer.can_watch(&row.facts()));
        viewer.drop_locked(&self.core, &mut rows, VideoRow::lock_facts).await?;
        let card = |row: &VideoRow| (Self::info(row), SubjectState::Timeless);
        Ok(rows.iter().flat_map(|row| Refs::naming(ids, row.id, &row.short_id).map(|id| (id, card(row)))).collect())
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let mut rows = videos::facts_of(&self.core, ids).await?;
        rows.retain(|(_, facts)| viewer.sees_listed(facts));
        viewer.drop_locked(&self.core, &mut rows, |(_, facts)| facts.lock_facts()).await?;
        Ok(rows.into_iter().map(|(id, facts)| (id, facts.owner_id)).collect())
    }

    /// A video the reporter watched stays reportable after its uploader made
    /// it private, unpublished it or blocked them: hiding what they already
    /// saw must not take away the report. Whoever never watched it learns
    /// nothing more than through [`Self::resolve`].
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        if let Some(info) = self.resolve(id, viewer).await? {
            return Ok(Some(info));
        }
        let (Some(user_id), Some(video)) = (viewer, videos::find_ref(&self.core, id).await?) else { return Ok(None) };
        let watched: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM watch_history WHERE user_id = $1 AND video_id = $2)")
                .bind(user_id)
                .bind(video.id)
                .fetch_one(&self.core.db)
                .await?;
        Ok(watched.then(|| SubjectInfo {
            id: video.id,
            owner_id: video.owner_id,
            title: video.title.clone(),
            path: video.path(),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        if counter == "comment_count" {
            let count = || {
                sqlx::query("UPDATE videos SET comment_count = GREATEST(comment_count + $2, 0) WHERE id = $1")
                    .bind(id)
                    .bind(delta)
                    .execute(&self.core.db)
            };
            // On its way back from a takedown.
            let subject = (SubjectType::SUBJECT_TYPE_VIDEO, id);
            if count().await?.rows_affected() == 0
                && !takedown::move_kept_count(&self.core.db, "videos", subject, counter, delta).await?
            {
                count().await?;
            }
        }
        Ok(())
    }
}

struct PlaylistSubjects {
    core: Core,
}

#[async_trait]
impl SubjectResolver for PlaylistSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Ok(reference) = Ref::parse(id) else { return Ok(None) };
        let Some(playlist) = playlists::find(&self.core, &reference).await? else { return Ok(None) };
        let viewer = Viewer::load(&self.core, viewer).await?;
        // Watch later and liked videos are private tools, not content.
        if playlist.is_builtin() || !playlist.visible_now(&self.core, &viewer).await? {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id: playlist.id,
            owner_id: playlist.owner_id,
            title: playlist.title.clone(),
            path: playlist.path(),
            image_url: None,
            interactions_enabled: playlist.visibility != crate::access::PRIVATE,
            own_replies: false,
        }))
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let mut rows = playlists::find_many(&self.core, ids).await?;
        rows.retain(|row| row.is_listed() && row.visible_to(&viewer));
        viewer.drop_locked(&self.core, &mut rows, |row| (row.owner_id, row.is_open(), row.owner_locked)).await?;
        Ok(rows.iter().map(|row| (row.id, row.owner_id)).collect())
    }

    async fn pictures_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, String>> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let pictures = playlists::pictures(&self.core, &viewer, ids).await?;
        Ok(pictures.into_iter().map(|(id, image)| (id, image.url)).collect())
    }

    async fn numbers_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let counts = playlists::counts(&self.core, &viewer, ids).await?;
        let there: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM playlists WHERE id = ANY($1)")
            .bind(ids)
            .fetch_all(&self.core.db)
            .await?;
        let number = |id: &Uuid| counts.get(id).copied().unwrap_or_default();
        Ok(there
            .into_iter()
            .map(|id| (id, Numbers::from_iter([("item_count".to_owned(), number(&id).into())])))
            .collect())
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        if counter == "like_count" {
            sqlx::query("UPDATE playlists SET like_count = GREATEST(like_count + $2, 0) WHERE id = $1")
                .bind(id)
                .bind(delta)
                .execute(&self.core.db)
                .await?;
        }
        Ok(())
    }
}

/// The `video` section of a personal data export.
struct VideoExporter {
    core: Core,
}

#[async_trait]
impl DataExporter for VideoExporter {
    fn name(&self) -> &'static str {
        "video"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        Ok(serde_json::json!({
            "channels": section(
                "SELECT jsonb_build_object('id', id, 'handle', handle::text, 'name', name, 'description', description,
                        'links', links, 'icon', icon, 'banner', banner, 'is_default', is_default,
                        'subscriber_count', subscriber_count, 'view_count', view_count, 'created_at', created_at)
                 FROM channels WHERE owner_id = $1 ORDER BY id"
            ).await?,
            "videos": section(
                "SELECT jsonb_build_object('id', v.id, 'short_id', v.short_id, 'channel_id', v.channel_id, 'title', v.title,
                        'description', v.description, 'tags', v.tags, 'category', v.category, 'game', v.game,
                        'chapters', v.chapters, 'visibility', v.visibility, 'status', v.status,
                        'adults_only', v.adults_only, 'comments_enabled', v.comments_enabled,
                        'duration_seconds', v.duration_seconds, 'view_count', v.view_count, 'like_count', v.like_count,
                        'dislike_count', v.dislike_count, 'comment_count', v.comment_count, 'thumbnail', v.thumbnail,
                        'created_at', v.created_at, 'published_at', v.published_at,
                        'subtitles', (SELECT COALESCE(jsonb_agg(jsonb_build_object('language', s.language, 'label', s.label,
                                             'is_default', s.is_default) ORDER BY s.language), '[]')
                                      FROM video_subtitles s WHERE s.video_id = v.id))
                 FROM videos v WHERE v.owner_id = $1 ORDER BY v.id"
            ).await?,
            "playlists": section(
                "SELECT jsonb_build_object('id', p.id, 'short_id', p.short_id, 'kind', p.kind, 'title', p.title,
                        'description', p.description, 'visibility', p.visibility, 'channel_id', p.channel_id,
                        'created_at', p.created_at,
                        'video_ids', (SELECT COALESCE(jsonb_agg(i.video_id ORDER BY i.position, i.video_id), '[]')
                                      FROM playlist_items i WHERE i.playlist_id = p.id))
                 FROM playlists p WHERE p.owner_id = $1 ORDER BY p.kind DESC, p.id"
            ).await?,
            "subscriptions": section(
                "SELECT jsonb_build_object('channel_id', s.channel_id, 'channel_handle', c.handle::text,
                        'notification_level', s.notify_level, 'subscribed_at', s.created_at)
                 FROM channel_subscriptions s JOIN channels c ON c.id = s.channel_id WHERE s.user_id = $1 ORDER BY s.created_at"
            ).await?,
            "ratings": section(
                "SELECT jsonb_build_object('video_id', video_id, 'rating', CASE rating WHEN 2 THEN 'like' ELSE 'dislike' END,
                        'rated_at', created_at)
                 FROM video_reactions WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "watch_history": section(
                "SELECT jsonb_build_object('video_id', video_id, 'position_seconds', position_seconds,
                        'watched_seconds', watched_seconds, 'completed', completed, 'last_watched_at', last_watched_at)
                 FROM watch_history WHERE user_id = $1 ORDER BY last_watched_at"
            ).await?,
            "not_interested": section(
                "SELECT jsonb_build_object('video_id', video_id, 'channel_id', channel_id, 'marked_at', created_at)
                 FROM video_feed_hidden WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "settings": section(
                "SELECT jsonb_build_object('watch_history_paused', history_paused) FROM video_user_settings WHERE user_id = $1"
            ).await?,
        }))
    }
}
