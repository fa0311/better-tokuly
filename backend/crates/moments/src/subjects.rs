//! What the moments domain plugs into the rest of the backend: subject
//! resolvers, so that moments and reactions can be reported, and the
//! personal data export.
//!
//! Neither takes comments or engagement reactions (`interactions_enabled`
//! is false): a moment has reactions of its own. For a report, a moment
//! resolves also after it was deleted or its day is over — for its owner
//! and for everyone it was shown to unlocked — and a reaction also after it
//! was replaced or taken back, for the moment's owner, the reactor and
//! everyone the moment was shown to. Until the purge.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use tokuly_core::{
    adults_only::Marks,
    export::DataExporter,
    outbound::Localized,
    prelude::*,
    subject::{MapEntry, Seen, SubjectInfo, SubjectResolver},
};
use tokuly_proto::common::SubjectType;

use crate::{
    Moments,
    model::{MomentRow, moment_path},
    vlogs::{VlogRow, vlog_path},
};

/// Registers the resolvers and the exporter. Called once from `Moments::new`.
pub(crate) fn register(moments: &Moments) {
    let core = &moments.core;
    core.subjects.register(SubjectType::SUBJECT_TYPE_MOMENT, Arc::new(MomentSubjects(moments.clone())));
    core.subjects.register(SubjectType::SUBJECT_TYPE_MOMENT_REACTION, Arc::new(ReactionSubjects(moments.clone())));
    core.subjects.register(SubjectType::SUBJECT_TYPE_VLOG, Arc::new(VlogSubjects(moments.clone())));
    core.exporters.register(Arc::new(MomentsExporter { core: core.clone() }));
}

/// A moment as a subject. `locked`: the viewer may not read the caption
/// yet (see `viewing`), so the title does not carry it either: it ends up
/// in bookmark previews and report titles.
fn moment_info(moment: &MomentRow, locked: bool) -> SubjectInfo {
    SubjectInfo {
        id: moment.id,
        owner_id: moment.user_id,
        title: if locked || moment.caption.is_empty() {
            format!("いまの瞬間 {}", moment.date)
        } else {
            moment.caption.clone()
        },
        path: moment_path(moment.id),
        image_url: None,
        interactions_enabled: false,
        own_replies: false,
    }
}

/// An open moment on a map.
fn moment_on_map(moment: &MomentRow) -> MapEntry {
    MapEntry {
        kind: "moment.posted",
        summary: if moment.caption.is_empty() {
            Localized::new("いまの瞬間を投稿した", "Posted a moment")
        } else {
            Localized::same(&moment.caption)
        },
        path: moment_path(moment.id),
        image_url: Some(moment.back().url).filter(|url| !url.is_empty()),
        with: Vec::new(),
        at: None,
        data: serde_json::Value::Null,
    }
}

/// What a token needs to find moments and vlogs on a map: what every other
/// read of friends' ones takes (`tokuly_core::api_access`).
const MAP_SCOPE: &str = "moments:read";

impl Moments {
    /// Whether the moment was shown to `viewer` unlocked, or is theirs.
    async fn was_shown(&self, moment: &MomentRow, viewer: Uuid) -> AppResult<bool> {
        if moment.user_id == viewer {
            return Ok(true);
        }
        Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM moment_deliveries WHERE moment_id = $1 AND user_id = $2)")
            .bind(moment.id)
            .bind(viewer)
            .fetch_one(&self.core.db)
            .await?)
    }
}

/// Where a moment and a vlog are marked as for adults only.
const MOMENT_MARKS: Marks = Marks { table: "moments", owner: "user_id", from_cases: true, follow: None };
const VLOG_MARKS: Marks = Marks { table: "moment_vlogs", owner: "user_id", from_cases: true, follow: None };

struct MomentSubjects(Moments);

#[async_trait]
impl SubjectResolver for MomentSubjects {
    fn marks(&self) -> Option<Marks> {
        Some(MOMENT_MARKS)
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        let Some(moment) = self.0.visible_moment(viewer, id).await? else { return Ok(None) };
        let locked = moment.user_id != viewer && !self.0.unlocked(viewer).await?;
        Ok(Some(moment_info(&moment, locked)))
    }

    /// Of someone else's locked moment nothing but the lock is to be seen.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        match viewer {
            Some(viewer) => self.0.open_moments(viewer, ids).await,
            None => Ok(Seen::new()),
        }
    }

    /// Those whose content the viewer gets now, and no word of a locked one.
    async fn map_entries(&self, ids: &[Uuid], viewer: Uuid) -> AppResult<HashMap<Uuid, MapEntry>> {
        let open = Vec::from_iter(self.0.open_moments(viewer, ids).await?.into_keys());
        let moments = self.0.find_moments(&open).await?;
        self.0.delivered(viewer, moments.iter().filter(|m| m.user_id != viewer).map(|m| m.id).collect()).await?;
        Ok(moments.into_iter().map(|moment| (moment.id, moment_on_map(&moment))).collect())
    }

    fn map_scope(&self) -> Option<&'static str> {
        Some(MAP_SCOPE)
    }

    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(moment_id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        if let Some(found) = self.resolve(id, Some(viewer)).await? {
            return Ok(Some(found));
        }
        let Some(moment) = self.0.find_moment(moment_id).await? else { return Ok(None) };
        // Shown unlocked (or their own): the caption is what they saw.
        Ok(self.0.was_shown(&moment, viewer).await?.then(|| moment_info(&moment, false)))
    }
}

struct ReactionSubjects(Moments);

impl ReactionSubjects {
    /// The reaction (live or not) with its reactor and moment.
    async fn find(&self, id: &str) -> AppResult<Option<(Uuid, Uuid, bool, MomentRow)>> {
        let Ok(reaction_id) = Uuid::parse_str(id) else { return Ok(None) };
        let found: Option<(Uuid, Uuid, bool)> =
            sqlx::query_as("SELECT user_id, moment_id, removed_at IS NULL FROM moment_reactions WHERE id = $1")
                .bind(reaction_id)
                .fetch_optional(&self.0.core.db)
                .await?;
        let Some((reactor, moment_id, live)) = found else { return Ok(None) };
        let Some(moment) = self.0.find_moment(moment_id).await? else { return Ok(None) };
        Ok(Some((reaction_id, reactor, live, moment)))
    }

    fn info(reaction_id: Uuid, reactor: Uuid, moment: &MomentRow) -> SubjectInfo {
        SubjectInfo {
            id: reaction_id,
            owner_id: reactor,
            title: "いまの瞬間へのリアクション".into(),
            path: moment_path(moment.id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }
    }
}

#[async_trait]
impl SubjectResolver for ReactionSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(viewer) = viewer else { return Ok(None) };
        let Some((reaction_id, reactor, live, moment)) = self.find(id).await? else { return Ok(None) };
        let sees = live
            && (reactor == viewer
                || (self.0.visible_moment(viewer, moment.id).await?.is_some()
                    && (moment.user_id == viewer || self.0.unlocked(viewer).await?)));
        Ok(sees.then(|| Self::info(reaction_id, reactor, &moment)))
    }

    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(viewer) = viewer else { return Ok(None) };
        let Some((reaction_id, reactor, _, moment)) = self.find(id).await? else { return Ok(None) };
        let may = reactor == viewer || self.0.was_shown(&moment, viewer).await?;
        Ok(may.then(|| Self::info(reaction_id, reactor, &moment)))
    }
}

/// A vlog as a subject: it takes comments (its replies) while it is live.
fn vlog_info(vlog: &VlogRow) -> SubjectInfo {
    SubjectInfo {
        id: vlog.id,
        owner_id: vlog.user_id,
        title: if vlog.caption.is_empty() { format!("2秒Vlog {}", vlog.date) } else { vlog.caption.clone() },
        path: vlog_path(vlog.id),
        image_url: vlog.poster().map(|poster| poster.url).filter(|url| !url.is_empty()),
        interactions_enabled: vlog.deleted_at.is_none(),
        own_replies: false,
    }
}

/// A vlog on a map.
fn vlog_on_map(vlog: &VlogRow) -> MapEntry {
    MapEntry {
        kind: "vlog.posted",
        summary: if vlog.caption.is_empty() {
            Localized::new("2秒Vlogを投稿した", "Posted a 2-second vlog")
        } else {
            Localized::same(&vlog.caption)
        },
        path: vlog_path(vlog.id),
        image_url: vlog.poster().map(|poster| poster.url).filter(|url| !url.is_empty()),
        with: Vec::new(),
        at: None,
        data: serde_json::Value::Null,
    }
}

struct VlogSubjects(Moments);

#[async_trait]
impl SubjectResolver for VlogSubjects {
    fn marks(&self) -> Option<Marks> {
        Some(VLOG_MARKS)
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        Ok(self.0.visible_vlog(viewer, id).await?.as_ref().map(vlog_info))
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        match viewer {
            Some(viewer) => self.0.visible_vlogs(viewer, ids).await,
            None => Ok(Seen::new()),
        }
    }

    async fn map_entries(&self, ids: &[Uuid], viewer: Uuid) -> AppResult<HashMap<Uuid, MapEntry>> {
        let seen = Vec::from_iter(self.0.visible_vlogs(viewer, ids).await?.into_keys());
        let vlogs = self.0.find_vlogs(&seen).await?;
        self.0.vlogs_delivered(viewer, &vlogs).await?;
        Ok(vlogs.into_iter().map(|vlog| (vlog.id, vlog_on_map(&vlog))).collect())
    }

    fn map_scope(&self) -> Option<&'static str> {
        Some(MAP_SCOPE)
    }

    /// Also after it was deleted or its 24 hours are over, for its owner
    /// and everyone it was shown to; until the purge.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(vlog_id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        if let Some(found) = self.resolve(id, Some(viewer)).await? {
            return Ok(Some(found));
        }
        let Some(vlog) = self.0.find_vlog(vlog_id).await? else { return Ok(None) };
        Ok(self.0.vlog_was_shown(&vlog, viewer).await?.then(|| vlog_info(&vlog)))
    }
}

struct MomentsExporter {
    core: Core,
}

#[async_trait]
impl DataExporter for MomentsExporter {
    fn name(&self) -> &'static str {
        "moments"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        Ok(serde_json::json!({
            "moments": section(
                "SELECT jsonb_build_object('id', m.id, 'date', d.date, 'region', d.region, 'posted_at', m.posted_at,
                        'late_seconds', m.late_seconds, 'retakes', m.retakes, 'caption', m.caption,
                        'audience', m.audience, 'adults_only', m.adults_only, 'back', m.back, 'front', m.front,
                        'deleted_at', m.deleted_at)
                 FROM moments m JOIN moment_days d ON d.id = m.day_id
                 WHERE m.user_id = $1 ORDER BY m.posted_at"
            ).await?,
            "reactions": section(
                "SELECT jsonb_build_object('id', id, 'moment_id', moment_id, 'realmoji', realmoji, 'image', image,
                        'stamp_id', stamp_id, 'created_at', created_at, 'removed_at', removed_at)
                 FROM moment_reactions WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "realmojis": section(
                "SELECT jsonb_build_object('emoji', emoji, 'image', image, 'updated_at', updated_at)
                 FROM moment_realmojis WHERE user_id = $1 ORDER BY emoji"
            ).await?,
            "vlogs": section(
                "SELECT jsonb_build_object('id', id, 'date', date, 'hour', hour, 'posted_at', posted_at,
                        'caption', caption, 'audience', audience, 'circle_id', circle_id,
                        'conversation_id', conversation_id, 'adults_only', adults_only,
                        'asset_id', asset_id, 'deleted_at', deleted_at)
                 FROM moment_vlogs WHERE user_id = $1 ORDER BY posted_at"
            ).await?,
            "settings": section(
                "SELECT jsonb_build_object('audience', audience, 'prompts', prompts)
                 FROM moment_settings WHERE user_id = $1"
            ).await?,
        }))
    }
}
