//! What the shorts domain plugs into the generic domains: the subject
//! resolver (so shorts can be commented on, liked, bookmarked and reported
//! through the engagement domain) and the personal data export.
//!
//! Counters: `like_count` and `comment_count` on a short are copies of the
//! engagement domain's counts, moved by its `counter_changed` callback,
//! which also feeds the creator analytics. The callback says how much a
//! count moved but not who moved it, so it is *not* what the ranking
//! reads: likes and comments reach the ranking through the engagement
//! domain's events, once per account (`workers`). Saves and shares are
//! this domain's own ([`crate::library`]); engagement's bookmark and share
//! counters for shorts are ignored.
use std::{collections::HashSet, sync::Arc};

use async_trait::async_trait;
use tokuly_core::{
    adults_only::Marks,
    export::DataExporter,
    ids::Refs,
    prelude::*,
    subject::{Cards, SubjectInfo, SubjectResolver, SubjectState},
    takedown,
};
use tokuly_proto::common::SubjectType;

use crate::{
    Clips,
    access::{self, Viewer},
    counts,
    hashtags::FoundHashtags,
    shorts::{self, ShortRow, short_columns},
    signals,
};

/// Where a short is marked as for adults only.
pub const MARKS: Marks =
    Marks { table: "shorts", owner: "owner_id", from_cases: true, follow: Some(counts::follow_mark) };

/// Registers the resolver and the exporter. Called once from `Shorts::new`.
pub(crate) fn register(core: &Core, clips: Clips) {
    let subjects = ShortSubjects { core: core.clone(), clips: clips.clone() };
    core.subjects.register(SubjectType::SUBJECT_TYPE_SHORT, Arc::new(subjects));
    core.hashtags.register(Arc::new(FoundHashtags(core.clone())));
    core.exporters.register(Arc::new(ShortsExporter { core: core.clone(), clips }));
}

struct ShortSubjects {
    core: Core,
    clips: Clips,
}

impl ShortSubjects {
    fn info(short: &ShortRow, watchable: bool) -> SubjectInfo {
        SubjectInfo {
            id: short.id,
            owner_id: short.owner_id,
            title: short.title(),
            path: short.path(),
            image_url: short.cover_url(),
            // Drafts have no audience to hear from. The engagement contract
            // has one switch for comments and reactions alike, so a short
            // with comments off takes no likes either.
            interactions_enabled: watchable && short.comments_enabled && short.is_published(),
            own_replies: false,
        }
    }
}

#[async_trait]
impl SubjectResolver for ShortSubjects {
    fn marks(&self) -> Option<Marks> {
        Some(MARKS)
    }

    /// `id` is the short's UUID or short ID.
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(short) = shorts::find_ref(&self.core, id).await? else { return Ok(None) };
        let viewer = Viewer::load(&self.core, viewer).await?;
        let clips = self.clips.read().clone();
        // Being told of a mention makes a short reportable (below), not
        // visible: one made private or deleted since has no card.
        let watchable = shorts::can_watch_now(&self.core, clips.as_deref(), &viewer, &short).await?;
        Ok(watchable.then(|| Self::info(&short, true)))
    }

    async fn cards(&self, ids: &[String], viewer: Option<Uuid>) -> AppResult<Cards> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let clips = self.clips.read().clone();
        let rows = shorts::find_refs(&self.core, &Refs::parse(ids)).await?;
        let rows = shorts::watchable_of(&self.core, clips.as_deref(), &viewer, rows).await?;
        let card = |row: &ShortRow| (Self::info(row, true), SubjectState::Timeless);
        Ok(rows.iter().flat_map(|row| Refs::naming(ids, row.id, &row.short_id).map(|id| (id, card(row)))).collect())
    }

    /// A short stays reportable for whoever was told of a mention in it, and,
    /// while only a mark as for adults keeps it from them, for whoever had it
    /// in front of them before. For anyone else there is no such short: a
    /// report must not tell them that there is.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(short) = shorts::find_ref(&self.core, id).await? else { return Ok(None) };
        let was_told = viewer.is_some_and(|user_id| short.mentions_told.contains(&user_id));
        let viewer = Viewer::load(&self.core, viewer).await?;
        let clips = self.clips.read().clone();
        let reportable = was_told
            || shorts::can_watch_now(&self.core, clips.as_deref(), &viewer, &short).await?
            || (shorts::can_watch_now(&self.core, clips.as_deref(), &viewer.of_age(), &short).await?
                && signals::was_shown(&self.core, &viewer, short.id).await?);
        Ok(reportable.then(|| Self::info(&short, false)))
    }

    async fn open_among(&self, ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        let clips = self.clips.read().clone();
        shorts::open_among(&self.core, clips.as_deref(), ids).await
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
        let viewer = Viewer::load(&self.core, viewer).await?;
        let clips = self.clips.read().clone();
        shorts::listed_among(&self.core, clips.as_deref(), &viewer, ids).await
    }

    fn follows_a_source(&self) -> bool {
        true
    }

    async fn withheld_by_source(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
        let clips = self.clips.read().clone();
        shorts::withheld_among(&self.core, clips.as_deref(), viewer, ids).await
    }

    async fn made_from(&self, source_type: SubjectType, source_id: Uuid) -> AppResult<Vec<Uuid>> {
        let clips = self.clips.read().clone();
        let Some(clips) = clips else { return Ok(Vec::new()) };
        shorts::of_clips(&self.core, &clips.cut_from(source_type, source_id).await?).await
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        let (sql, event) = match counter {
            "like_count" => (
                concat!(
                    "UPDATE shorts s SET like_count = GREATEST(s.like_count + $2, 0) WHERE s.id = $1 RETURNING ",
                    short_columns!()
                ),
                "short.like",
            ),
            "comment_count" => (
                concat!(
                    "UPDATE shorts s SET comment_count = GREATEST(s.comment_count + $2, 0) WHERE s.id = $1 RETURNING ",
                    short_columns!()
                ),
                "short.comment",
            ),
            _ => return Ok(()),
        };
        if delta == 0 {
            return Ok(());
        }
        let count = || sqlx::query_as(sql).bind(id).bind(delta).fetch_optional(&self.core.db);
        let mut short: Option<ShortRow> = count().await?;
        // On its way back from a takedown.
        if short.is_none() {
            let subject = (SubjectType::SUBJECT_TYPE_SHORT, id);
            if !takedown::move_kept_count(&self.core.db, "shorts", subject, counter, delta).await? {
                short = count().await?;
            }
        }
        if let Some(short) = short {
            signals::track(&self.core, event, &short, None, delta as f64, serde_json::json!({})).await;
        }
        Ok(())
    }
}

/// The `shorts` section of a personal data export.
struct ShortsExporter {
    core: Core,
    clips: Clips,
}

#[async_trait]
impl DataExporter for ShortsExporter {
    fn name(&self) -> &'static str {
        "shorts"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        // Lists of other people's shorts name only what the user may still
        // open: an export is not a way to learn that a short one can no
        // longer see (private now, or its owner blocked them) still exists.
        let viewer = Viewer::load(&self.core, Some(user_id)).await?;
        let clips = self.clips.read().clone();
        let kept = |sql: &'static str| {
            let (viewer, clips) = (&viewer, &clips);
            async move {
                let mut rows: Vec<(serde_json::Value, Uuid, Uuid, i32, bool)> =
                    viewer.query_as(sql).fetch_all(db).await?;
                viewer
                    .drop_locked(&self.core, &mut rows, |(_, _, owner_id, visibility, locked)| {
                        (*owner_id, tokuly_video::access::is_open(*visibility), *locked)
                    })
                    .await?;
                let ids: Vec<Uuid> = rows.iter().map(|(_, short_id, ..)| *short_id).collect();
                let withheld = shorts::withheld_among(&self.core, clips.as_deref(), viewer.user_id, &ids).await?;
                rows.retain(|(_, short_id, ..)| !withheld.contains(short_id));
                AppResult::Ok(serde_json::Value::Array(rows.into_iter().map(|(entry, ..)| entry).collect()))
            }
        };
        Ok(serde_json::json!({
            "shorts": section(
                "SELECT jsonb_build_object('id', s.id, 'short_id', s.short_id, 'channel_id', s.channel_id,
                        'caption', s.caption, 'hashtags', s.hashtags,
                        'mentions', (SELECT COALESCE(jsonb_agg(m -> 'handle'), '[]') FROM jsonb_array_elements(s.mentions) m),
                        'visibility', s.visibility, 'adults_only', s.adults_only, 'status', s.status, 'comments_enabled', s.comments_enabled,
                        'allow_remix', s.allow_remix, 'allow_duet', s.allow_duet, 'cover', s.cover,
                        'duration_seconds', s.duration_seconds, 'width', s.width, 'height', s.height,
                        'sound', (SELECT jsonb_build_object('id', d.id, 'kind', d.kind, 'title', d.title, 'artist', d.artist)
                                  FROM short_sounds d WHERE d.id = s.sound_id),
                        'remix_of_id', s.remix_of_id, 'remix_kind', s.remix_kind,
                        'source_type', s.source_type, 'source_id', s.source_id,
                        'view_count', s.view_count, 'like_count', s.like_count, 'comment_count', s.comment_count,
                        'share_count', s.share_count, 'save_count', s.save_count, 'loop_count', s.loop_count,
                        'pinned', s.pinned_at IS NOT NULL, 'created_at', s.created_at, 'published_at', s.published_at,
                        'withdrawn_at', s.withdrawn_at)
                 FROM shorts s WHERE s.owner_id = $1 ORDER BY s.id"
            ).await?,
            "saved": kept(concat!(
                "SELECT jsonb_build_object('short_id', v.short_id, 'saved_at', v.created_at), s.id, s.owner_id, s.visibility, s.owner_locked
                 FROM short_saves v JOIN shorts s ON s.id = v.short_id
                 WHERE v.user_id = $1 AND ", access::watchable!(), " ORDER BY v.created_at"
            )).await?,
            "liked": kept(concat!(
                "SELECT jsonb_build_object('short_id', l.short_id, 'liked_at', l.created_at), s.id, s.owner_id, s.visibility, s.owner_locked
                 FROM short_likes l JOIN shorts s ON s.id = l.short_id
                 WHERE l.user_id = $1 AND l.liked AND ", access::watchable!(), " ORDER BY l.created_at"
            )).await?,
            "not_interested": section(
                "SELECT jsonb_build_object('short_id', short_id, 'channel_id', channel_id, 'hashtags', hashtags,
                        'marked_at', created_at)
                 FROM short_hidden WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "followed_channels": section(
                "SELECT jsonb_build_object('channel_id', channel_id, 'since', created_at)
                 FROM short_follows WHERE user_id = $1 ORDER BY created_at"
            ).await?,
        }))
    }
}
