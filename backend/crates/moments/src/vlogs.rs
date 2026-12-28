//! 2-second vlogs: posting, deleting, who sees which one, the owner's days.
//!
//! - **Own vlogs**: always, every day.
//! - **Someone else's**: for [`VISIBLE_HOURS`] after it was posted, to its
//!   audience: the owner's friends (all, close friends, or those in one of the
//!   owner's circles), or the members of a group chat the owner shared it with,
//!   friends or not, from when each joined. Never across a block either way,
//!   never of a suspended or deleted account. Yes/no checks on one vlog read
//!   the social graph live; the lists use the viewer's cached lists and filter
//!   in SQL ([`Reader`]). A group's vlogs stay with it when their owner leaves.
//! - **Where** it was taken belongs to it (`tokuly_core::wheres`): whoever may
//!   see the vlog may see that, on it and on the map.
//! - **For adults only** (`tokuly_core::adults_only`): someone else's marked
//!   vlog is not shown under 18; its own address says why.
//! - **The end** of the hours is announced once they are over ([`Expire`]), for
//!   what shows a vlog without asking again: an open map.
//!
//! Every vlog shown to someone other than its owner is recorded
//! (`moment_vlog_deliveries`): they can still report it after it is gone.
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use chrono::{Months, NaiveDate, Timelike};
use serde::{Deserialize, Serialize};
use sqlx::{Arguments as _, postgres::PgArguments};
use tokuly_core::{
    adults_only, adults_only_shown, calendar, events,
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
    subject::Seen,
    wheres::ReadNumber,
};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::{
    common::{Image, SubjectType},
    media::{AssetKind, AssetPurpose},
    moments::{
        PostVlogRequest, Vlog, VlogAudience, VlogDay, VlogGroup, VlogGroupLeft, VlogRef, moments_event::Event as Push,
    },
};
use tokuly_social::graph::{self, AudienceViewer, ContentAudience};

use crate::{
    Moments,
    events::{
        VLOG_DELETED, VLOG_EXPIRED, VLOG_POSTED, VLOGS_HIDDEN, VlogDeleted, VlogExpired, VlogPosted, VlogsHidden,
    },
    rules,
};

/// How long a vlog is shown to anyone but its owner.
pub const VISIBLE_HOURS: i32 = 24;
/// The most vlogs of one day the owner's log returns.
pub const DAY_LIMIT: i64 = 500;
/// Vlogs one account may post in an hour.
const POSTS_PER_HOUR: u32 = 60;
/// The zone of an account whose stored one is not a zone this build knows.
const DEFAULT_ZONE: chrono_tz::Tz = chrono_tz::Asia::Tokyo;

const VIDEO: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_VLOG];

/// `moment_vlogs.audience` (`tokuly.moments.v1.VlogAudience`).
pub mod audience {
    pub const FRIENDS: i16 = 1;
    pub const CLOSE_FRIENDS: i16 = 2;
    pub const CIRCLE: i16 = 3;
    pub const GROUP: i16 = 4;
}

pub fn vlog_holder(vlog_id: Uuid) -> String {
    format!("moments:vlog:{vlog_id}")
}

/// Where a vlog opens in the apps.
pub fn vlog_path(vlog_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::VLOG.path(vlog_id)
}

/// Says that a vlog's hours are over ([`VLOG_EXPIRED`]); due when they are.
/// Who sees a vlog never depends on it.
pub struct Expire;

impl Kind for Expire {
    type Payload = ExpireJob;
    const KIND: JobKind = JobKind::worker("moments.vlog.expire");

    fn key(job: &ExpireJob) -> Option<String> {
        Some(job.vlog_id.to_string())
    }
}

/// Payload of [`Expire`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExpireJob {
    pub vlog_id: Uuid,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct VlogRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub asset_id: Uuid,
    pub poster: Option<serde_json::Value>,
    pub caption: String,
    pub audience: i16,
    pub circle_id: Option<Uuid>,
    pub conversation_id: Option<Uuid>,
    pub adults_only: bool,
    pub date: NaiveDate,
    pub hour: i16,
    pub posted_at: Time,
    pub deleted_at: Option<Time>,
}

pub const VLOG_COLUMNS: &str = "v.id, v.user_id, v.asset_id, v.poster, v.caption, v.audience, v.circle_id,
     v.conversation_id, v.adults_only, v.date, v.hour, v.posted_at, v.deleted_at";

impl VlogRow {
    pub fn poster(&self) -> Option<Image> {
        assets::image_from_json(self.poster.as_ref())
    }

    /// The audience among the owner's friends as the social graph names it.
    fn content_audience(&self) -> ContentAudience<'static> {
        match (self.audience, self.circle_id) {
            (audience::CLOSE_FRIENDS, _) => ContentAudience::CloseFriends,
            (audience::CIRCLE, Some(circle_id)) => ContentAudience::Circle(circle_id),
            (audience::FRIENDS, _) => ContentAudience::Friends,
            _ => ContentAudience::Private,
        }
    }

    /// Whether anyone but the owner may still be shown it.
    fn fresh(&self) -> bool {
        expires_at(self.posted_at) > now()
    }
}

/// When a vlog posted at `posted_at` becomes its owner's alone.
fn expires_at(posted_at: Time) -> Time {
    posted_at + chrono::Duration::hours(i64::from(VISIBLE_HOURS))
}

/// SQL on `v`: posted in the last [`VISIBLE_HOURS`].
fn recent() -> String {
    format!("v.posted_at > now() - make_interval(hours => {VISIBLE_HOURS})")
}

/// A viewer as the queries of several vlogs need them: $1 to $7 of each
/// ([`Reader::args`]), what follows is the query's own.
struct Reader {
    id: Uuid,
    audience: AudienceViewer,
    /// The groups they are in, and since when.
    groups: Vec<Uuid>,
    joined: Vec<Time>,
}

impl Reader {
    async fn load(core: &Core, id: Uuid) -> AppResult<Self> {
        let (audience, groups) =
            tokio::try_join!(AudienceViewer::load(core, Some(id)), tokuly_chat::groups_of(core, id))?;
        let (groups, joined) = groups.into_iter().map(|group| (group.conversation_id, group.joined_at)).unzip();
        Ok(Self { id, audience, groups, joined })
    }

    fn args(&self) -> AppResult<PgArguments> {
        let mut args = PgArguments::default();
        args.add(self.id).map_err(sqlx::Error::Encode)?;
        for ids in [
            self.audience.friend_ids(),
            self.audience.hidden_ids(),
            self.audience.close_friend_of(),
            self.audience.circle_ids(),
            self.groups.clone(),
        ] {
            args.add(ids).map_err(sqlx::Error::Encode)?;
        }
        args.add(self.joined.clone()).map_err(sqlx::Error::Encode)?;
        Ok(args)
    }

    /// SQL on a vlog `v` of the account `u`: somebody else's that the viewer
    /// may see, as [`Moments::visible_vlog`] says it for one.
    fn sees() -> String {
        format!(
            "({recent} AND v.user_id <> ALL($3) AND u.deleted_at IS NULL AND u.banned_at IS NULL AND {shown}
              AND ((v.user_id = ANY($2)
                    AND (v.audience = {friends}
                         OR (v.audience = {close} AND v.user_id = ANY($4))
                         OR (v.audience = {circle} AND v.circle_id = ANY($5))))
                   OR (v.audience = {group} AND EXISTS (
                       SELECT 1 FROM unnest($6::uuid[], $7::timestamptz[]) g (id, joined_at)
                       WHERE g.id = v.conversation_id AND v.posted_at >= g.joined_at))))",
            recent = recent(),
            shown = adults_only_shown!("v", "user_id"),
            friends = audience::FRIENDS,
            close = audience::CLOSE_FRIENDS,
            circle = audience::CIRCLE,
            group = audience::GROUP,
        )
    }
}

/// The keyset of others' vlogs: newest first.
#[derive(serde::Serialize, serde::Deserialize)]
pub(crate) struct VlogCursor {
    pub posted_at: Time,
    pub id: Uuid,
}

impl Moments {
    /// Posts a vlog of the caller.
    pub(crate) async fn post_vlog(&self, user_id: Uuid, request: PostVlogRequest) -> AppResult<VlogRow> {
        let core = &self.core;
        core.cache.rate_limit(limits::MOMENTS_VLOG_POST, user_id, POSTS_PER_HOUR, Duration::from_secs(3600)).await?;
        let caption = rules::caption(&request.caption)?;
        let asset_id = parse_id(&request.asset_id)?;
        let (stored_audience, circle_id, conversation_id) = match request.audience.as_known() {
            Some(VlogAudience::VLOG_AUDIENCE_UNSPECIFIED | VlogAudience::VLOG_AUDIENCE_FRIENDS) => {
                (audience::FRIENDS, None, None)
            }
            Some(VlogAudience::VLOG_AUDIENCE_CLOSE_FRIENDS) => (audience::CLOSE_FRIENDS, None, None),
            Some(VlogAudience::VLOG_AUDIENCE_CIRCLE) if !request.circle_id.is_empty() => {
                let circle_id = parse_id(&request.circle_id)?;
                graph::ensure_circle_of(core, user_id, circle_id).await?;
                (audience::CIRCLE, Some(circle_id), None)
            }
            Some(VlogAudience::VLOG_AUDIENCE_GROUP) if !request.conversation_id.is_empty() => {
                let group = tokuly_chat::group_membership(core, parse_id(&request.conversation_id)?, user_id).await?;
                (audience::GROUP, None, Some(group.conversation_id))
            }
            _ => bail!(
                invalid,
                "INVALID_AUDIENCE",
                "unknown audience, or a circle or group audience without its circle or group"
            ),
        };
        // Everything read through the pool is read before the transaction.
        let asset = assets::require_playable(core, asset_id, user_id, VIDEO).await?;
        ensure!(asset.has_kind(AssetKind::ASSET_KIND_VIDEO), invalid, "ASSET_NOT_VIDEO", "a video is required");
        let zone: Option<String> = sqlx::query_scalar("SELECT time_zone FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_optional(&core.db)
            .await?;
        let local = calendar::clocks_at(now(), zone.and_then(|zone| zone.parse().ok()).unwrap_or(DEFAULT_ZONE));

        let spot = core.wheres.here(user_id, now(), request.on_map).await?;

        let mut tx = core.db.begin().await?;
        let row: Option<(Uuid, Time)> = sqlx::query_as(
            "INSERT INTO moment_vlogs (user_id, asset_id, poster, caption, audience, circle_id, conversation_id, date, hour,
                                       adults_only)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             ON CONFLICT (asset_id) DO NOTHING
             RETURNING id, posted_at",
        )
        .bind(user_id)
        .bind(asset_id)
        .bind(&asset.image)
        .bind(&caption)
        .bind(stored_audience)
        .bind(circle_id)
        .bind(conversation_id)
        .bind(local.date())
        .bind(local.hour() as i16)
        .bind(request.adults_only)
        .fetch_optional(&mut *tx)
        .await?;
        let (vlog_id, posted_at) =
            row.ok_or_else(|| AppError::already_exists("ASSET_IN_USE", "this upload is a vlog already"))?;
        assets::attach(&mut *tx, asset_id, &vlog_holder(vlog_id), assets::Shown::CHOSEN).await?;
        core.wheres.record(&mut tx, user_id, Some((SubjectType::SUBJECT_TYPE_VLOG as i32, vlog_id)), spot).await?;
        let posted =
            VlogPosted { vlog_id, owner_id: user_id, date: local.date(), audience: i32::from(stored_audience) };
        events::emit(&mut *tx, VLOG_POSTED, Key::of("vlog", vlog_id), Some(user_id), &posted).await?;
        let when_it_is_over = EnqueueOptions { run_at: Some(expires_at(posted_at)) };
        jobs::enqueue(&mut tx, Expire, &ExpireJob { vlog_id }, when_it_is_over).await?;
        tx.commit().await?;

        let vlog = self.find_vlog(vlog_id).await?.or_not_found("VLOG_NOT_FOUND", "vlog not found")?;
        let mut told = self.shown_marked(vlog.adults_only, self.vlog_audience_ids(&vlog).await?).await?;
        // Their day is open on their other devices too.
        told.push(user_id);
        self.push(told, Push::VlogPosted(Box::new(vlog_ref(vlog.id, user_id)))).await;
        Ok(vlog)
    }

    /// The owner deletes one of their vlogs. Deleting one that is gone
    /// already succeeds.
    pub(crate) async fn delete_vlog(&self, user_id: Uuid, vlog_id: Uuid) -> AppResult<()> {
        self.core.cache.rate_limit(limits::MOMENTS_VLOG_DELETE, user_id, 120, Duration::from_secs(3600)).await?;
        let owner: Option<Uuid> = sqlx::query_scalar("SELECT user_id FROM moment_vlogs WHERE id = $1")
            .bind(vlog_id)
            .fetch_optional(&self.core.db)
            .await?;
        ensure!(owner == Some(user_id), not_found, "VLOG_NOT_FOUND", "vlog not found");
        self.withdraw_vlog(vlog_id, crate::model::reason::OWNER, Some(user_id)).await
    }

    /// Deletes a vlog for `reason`. It stays on record (for reports) until
    /// the evidence period is over, the file off its public address. Whoever
    /// could see it is told (realtime). Idempotent.
    pub(crate) async fn withdraw_vlog(&self, vlog_id: Uuid, reason: &str, actor: Option<Uuid>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let withdrawn: Option<VlogRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE moment_vlogs v SET deleted_at = now(), delete_reason = $2
             WHERE v.id = $1 AND v.deleted_at IS NULL
             RETURNING {VLOG_COLUMNS}"
        )))
        .bind(vlog_id)
        .bind(reason)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(vlog) = withdrawn else { return Ok(()) };
        assets::withdraw(&mut tx, &[vlog_holder(vlog_id)]).await?;
        self.core.wheres.forget(&mut tx, (SubjectType::SUBJECT_TYPE_VLOG as i32, vlog_id)).await?;
        let deleted = VlogDeleted { vlog_id, owner_id: vlog.user_id, reason: reason.to_owned() };
        events::emit(&mut *tx, VLOG_DELETED, Key::of("vlog", vlog_id), actor, &deleted).await?;
        tx.commit().await?;
        let mut told = if vlog.fresh() { self.vlog_audience_ids(&vlog).await? } else { Vec::new() };
        told.push(vlog.user_id);
        self.push(told, Push::VlogDeleted(Box::new(vlog_ref(vlog_id, vlog.user_id)))).await;
        Ok(())
    }

    /// Announces that a vlog's hours are over; nothing for one that is deleted
    /// (that was announced) or not due.
    pub async fn expire_vlog(&self, vlog_id: Uuid) -> AppResult<()> {
        // By the database's clock, which said that the job is due.
        let mut tx = self.core.db.begin().await?;
        let owner_id: Option<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM moment_vlogs
             WHERE id = $1 AND deleted_at IS NULL AND posted_at <= now() - make_interval(hours => $2)",
        )
        .bind(vlog_id)
        .bind(VISIBLE_HOURS)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(owner_id) = owner_id else { return Ok(()) };
        let expired = VlogExpired { vlog_id, owner_id };
        events::emit(&mut *tx, VLOG_EXPIRED, Key::of("vlog", vlog_id), None, &expired).await?;
        tx.commit().await?;
        Ok(())
    }

    /// A vlog, deleted or not.
    pub(crate) async fn find_vlog(&self, vlog_id: Uuid) -> AppResult<Option<VlogRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {VLOG_COLUMNS} FROM moment_vlogs v WHERE v.id = $1")))
            .bind(vlog_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// These vlogs, deleted or not, in no order.
    pub(crate) async fn find_vlogs(&self, ids: &[Uuid]) -> AppResult<Vec<VlogRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {VLOG_COLUMNS} FROM moment_vlogs v WHERE v.id = ANY($1)"
        )))
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Who a vlog reaches: the members of its audience (see the module), active
    /// accounts only, nobody on either side of a block.
    async fn vlog_audience_ids(&self, vlog: &VlogRow) -> AppResult<Vec<Uuid>> {
        let core = &self.core;
        if let Some(conversation_id) = vlog.conversation_id {
            let members = tokuly_chat::group_member_ids(core, conversation_id).await?;
            let blocked = graph::blocked_ids_either(core, vlog.user_id).await?;
            let mut active = users::filter_active(core, &members).await?;
            active.retain(|id| *id != vlog.user_id && !blocked.contains(id));
            return Ok(active.into_iter().collect());
        }
        let friends = graph::audience_member_ids(core, vlog.user_id, ContentAudience::Friends).await?;
        if vlog.audience == audience::FRIENDS {
            return Ok(friends);
        }
        let members: std::collections::HashSet<Uuid> =
            graph::audience_member_ids(core, vlog.user_id, vlog.content_audience()).await?.into_iter().collect();
        Ok(friends.into_iter().filter(|id| members.contains(id)).collect())
    }

    /// The vlog if `viewer` may see it now, checked live.
    pub(crate) async fn visible_vlog(&self, viewer: Uuid, vlog_id: Uuid) -> AppResult<Option<VlogRow>> {
        let Some(vlog) = self.reached_vlog(viewer, vlog_id).await? else { return Ok(None) };
        let shown = !self.kept_by_age(viewer, vlog.user_id, vlog.adults_only).await?;
        Ok(shown.then_some(vlog))
    }

    /// [`Self::visible_vlog`] or VLOG_NOT_FOUND; ADULTS_ONLY when only its
    /// mark keeps it from them.
    pub(crate) async fn require_visible_vlog(&self, viewer: Uuid, vlog_id: Uuid) -> AppResult<VlogRow> {
        let reached = self.reached_vlog(viewer, vlog_id).await?;
        let vlog = reached.or_not_found("VLOG_NOT_FOUND", "vlog not found")?;
        if self.kept_by_age(viewer, vlog.user_id, vlog.adults_only).await? {
            return Err(adults_only::refused());
        }
        Ok(vlog)
    }

    /// The vlog if it reaches `viewer`, whatever its mark says.
    async fn reached_vlog(&self, viewer: Uuid, vlog_id: Uuid) -> AppResult<Option<VlogRow>> {
        let core = &self.core;
        let Some(vlog) = self.find_vlog(vlog_id).await? else { return Ok(None) };
        if vlog.deleted_at.is_some() {
            return Ok(None);
        }
        if vlog.user_id == viewer {
            return Ok(Some(vlog));
        }
        let owner = vlog.user_id;
        if !vlog.fresh() || users::filter_active(core, &[owner]).await?.is_empty() {
            return Ok(None);
        }
        let allowed = if let Some(conversation_id) = vlog.conversation_id {
            let groups = tokuly_chat::groups_of(core, viewer).await?;
            groups.iter().any(|group| group.conversation_id == conversation_id && group.joined_at <= vlog.posted_at)
                && !graph::is_blocked_either(core, owner, viewer).await?
        } else {
            // `may_see` covers the block; a circle also counts followers, a vlog only friends.
            graph::are_friends(core, owner, viewer).await?
                && graph::may_see(core, owner, Some(viewer), vlog.content_audience()).await?
        };
        Ok(allowed.then_some(vlog))
    }

    /// Of `ids`, the vlogs `viewer` may see now ([`Self::visible_vlog`] for
    /// many).
    pub(crate) async fn visible_vlogs(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<Seen> {
        let reader = Reader::load(&self.core, viewer).await?;
        let sql = format!(
            "SELECT v.id, v.user_id FROM moment_vlogs v JOIN users u ON u.id = v.user_id
             WHERE v.id = ANY($8) AND v.deleted_at IS NULL AND (v.user_id = $1 OR {sees})",
            sees = Reader::sees(),
        );
        let seen: Vec<(Uuid, Uuid)> =
            sqlx::query_as_with(sqlx::AssertSqlSafe(sql), reader.args()?).bind(ids).fetch_all(&self.core.db).await?;
        Ok(seen.into_iter().collect())
    }

    /// Friends' vlogs of the last [`VISIBLE_HOURS`] that `viewer` may see,
    /// newest first.
    pub(crate) async fn friend_vlogs(
        &self,
        viewer: Uuid,
        after: Option<VlogCursor>,
        limit: i64,
    ) -> AppResult<Vec<VlogRow>> {
        let reader = Reader::load(&self.core, viewer).await?;
        let sql = format!(
            "SELECT {VLOG_COLUMNS} FROM moment_vlogs v JOIN users u ON u.id = v.user_id
             WHERE v.deleted_at IS NULL AND v.user_id <> $1 AND v.user_id = ANY($2) AND {sees}
               AND ($8::timestamptz IS NULL OR (v.posted_at, v.id) < ($8, $9))
             ORDER BY v.posted_at DESC, v.id DESC
             LIMIT $10",
            sees = Reader::sees(),
        );
        Ok(sqlx::query_as_with(sqlx::AssertSqlSafe(sql), reader.args()?)
            .bind(after.as_ref().map(|cursor| cursor.posted_at))
            .bind(after.as_ref().map(|cursor| cursor.id))
            .bind(limit)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// The vlogs of the last [`VISIBLE_HOURS`] shared with a group `viewer` is
    /// in, their own among them, newest first.
    pub(crate) async fn group_vlogs(
        &self,
        viewer: Uuid,
        conversation_id: Uuid,
        after: Option<VlogCursor>,
        limit: i64,
    ) -> AppResult<Vec<VlogRow>> {
        let reader = Reader::load(&self.core, viewer).await?;
        ensure!(reader.groups.contains(&conversation_id), not_found, "CONVERSATION_NOT_FOUND", "group not found");
        let sql = format!(
            "SELECT {VLOG_COLUMNS} FROM moment_vlogs v JOIN users u ON u.id = v.user_id
             WHERE v.deleted_at IS NULL AND v.conversation_id = $8 AND {recent} AND (v.user_id = $1 OR {sees})
               AND ($9::timestamptz IS NULL OR (v.posted_at, v.id) < ($9, $10))
             ORDER BY v.posted_at DESC, v.id DESC
             LIMIT $11",
            sees = Reader::sees(),
            recent = recent(),
        );
        Ok(sqlx::query_as_with(sqlx::AssertSqlSafe(sql), reader.args()?)
            .bind(conversation_id)
            .bind(after.as_ref().map(|cursor| cursor.posted_at))
            .bind(after.as_ref().map(|cursor| cursor.id))
            .bind(limit)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// `viewer`'s groups with how many vlogs they can see in each now: the one
    /// with the latest vlog first, those with none after them as chat has them.
    pub(crate) async fn vlog_groups(&self, viewer: Uuid) -> AppResult<Vec<VlogGroup>> {
        let core = &self.core;
        let reader = Reader::load(core, viewer).await?;
        let sql = format!(
            "SELECT v.conversation_id, count(*), max(v.posted_at) FROM moment_vlogs v JOIN users u ON u.id = v.user_id
             WHERE v.deleted_at IS NULL AND v.conversation_id = ANY($6) AND {recent} AND (v.user_id = $1 OR {sees})
             GROUP BY v.conversation_id",
            recent = recent(),
            sees = Reader::sees(),
        );
        let counts: Vec<(Uuid, i64, Time)> =
            sqlx::query_as_with(sqlx::AssertSqlSafe(sql), reader.args()?).fetch_all(&core.db).await?;
        let counts: HashMap<Uuid, (i64, Time)> = counts.into_iter().map(|(id, count, at)| (id, (count, at))).collect();
        let mut names = tokuly_chat::group_names(core, &reader.groups).await?;
        let mut groups = reader.groups;
        groups.sort_by_key(|id| std::cmp::Reverse(counts.get(id).map(|(_, latest_at)| *latest_at)));
        Ok(groups
            .into_iter()
            .filter_map(|id| {
                let group = names.remove(&id)?;
                let seen = counts.get(&id);
                Some(VlogGroup {
                    conversation_id: id.to_string(),
                    name: group.name,
                    icon: group.icon.into(),
                    count: seen.map_or(0, |(count, _)| *count as i32),
                    latest_at: seen.map(|(_, latest_at)| ts(*latest_at)).unwrap_or_default(),
                    ..Default::default()
                })
            })
            .collect())
    }

    /// Someone is not in a group any more: the vlogs others shared with it are
    /// gone for them, from their screens and from the maps they have open.
    pub(crate) async fn on_group_left(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let owner_ids: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT DISTINCT v.user_id FROM moment_vlogs v
             WHERE v.conversation_id = $1 AND v.user_id <> $2 AND v.deleted_at IS NULL AND {}",
            recent(),
        )))
        .bind(conversation_id)
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        if owner_ids.is_empty() {
            return Ok(());
        }
        let hidden = VlogsHidden { user_id, owner_ids };
        events::emit(&mut *tx, VLOGS_HIDDEN, Key::of("user", user_id), None, &hidden).await?;
        tx.commit().await?;
        let left = VlogGroupLeft { conversation_id: conversation_id.to_string(), ..Default::default() };
        self.push([user_id], Push::VlogGroupLeft(Box::new(left))).await;
        Ok(())
    }

    /// The caller's own vlogs of `date` (`YYYY-MM-DD`), oldest first.
    pub(crate) async fn my_vlogs(&self, user_id: Uuid, date: &str) -> AppResult<Vec<VlogRow>> {
        let date: NaiveDate =
            date.parse().map_err(|_| AppError::invalid("INVALID_DATE", "a date (YYYY-MM-DD) is required"))?;
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {VLOG_COLUMNS} FROM moment_vlogs v
             WHERE v.user_id = $1 AND v.date = $2 AND v.deleted_at IS NULL
             ORDER BY v.posted_at, v.id
             LIMIT {DAY_LIMIT}"
        )))
        .bind(user_id)
        .bind(date)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// The days of a month on which the caller posted vlogs.
    pub(crate) async fn vlog_calendar(&self, user_id: Uuid, year: i32, month: i32) -> AppResult<Vec<VlogDay>> {
        let first = u32::try_from(month)
            .ok()
            .filter(|_| (1970..=9999).contains(&year))
            .and_then(|month| NaiveDate::from_ymd_opt(year, month, 1))
            .ok_or_else(|| AppError::invalid("INVALID_MONTH", "a year and a month (1-12) are required"))?;
        let rows: Vec<(NaiveDate, i64, Option<serde_json::Value>)> = sqlx::query_as(
            "SELECT date, count(*), (array_agg(poster ORDER BY posted_at, id))[1]
             FROM moment_vlogs
             WHERE user_id = $1 AND deleted_at IS NULL AND date >= $2 AND date < $3
             GROUP BY date ORDER BY date",
        )
        .bind(user_id)
        .bind(first)
        .bind(first + Months::new(1))
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|(date, count, poster)| VlogDay {
                date: date.to_string(),
                count: count as i32,
                poster: assets::image_from_json(poster.as_ref()).into(),
                ..Default::default()
            })
            .collect())
    }

    /// The vlogs as `viewer` sees them; those of others are recorded as
    /// shown to them. `read`: begun before the rows were read.
    pub(crate) async fn render_vlogs(&self, viewer: Uuid, rows: &[VlogRow], read: ReadNumber) -> AppResult<Vec<Vlog>> {
        let core = &self.core;
        let people: Vec<Uuid> = rows.iter().map(|vlog| vlog.user_id).collect();
        let names = tokuly_identity::summaries(core, &people).await?;
        let asset_ids: Vec<Uuid> = rows.iter().map(|vlog| vlog.asset_id).collect();
        let videos = assets::videos(core, &asset_ids).await?;
        let ids: Vec<Uuid> = rows.iter().map(|vlog| vlog.id).collect();
        let wheres = core.wheres.of_subjects(viewer, SubjectType::SUBJECT_TYPE_VLOG, &ids).await?;
        self.vlogs_delivered(viewer, rows).await?;
        let watched = self.watched_vlogs(viewer, &ids).await?;
        Ok(rows
            .iter()
            .map(|row| {
                let mine = row.user_id == viewer;
                Vlog {
                    id: row.id.to_string(),
                    author: users::pick(&names, row.user_id).into(),
                    video: videos.get(&row.asset_id).cloned().into(),
                    caption: row.caption.clone(),
                    posted_at: ts(row.posted_at),
                    date: row.date.to_string(),
                    hour: i32::from(row.hour),
                    r#where: wheres.get(&row.id).map(|place| place.to_proto(read)).into(),
                    mine,
                    adults_only: row.adults_only,
                    viewed: mine || watched.contains(&row.id),
                    audience: if mine { audience_enum(row.audience).into() } else { Default::default() },
                    circle_id: row.circle_id.filter(|_| mine).map(|id| id.to_string()).unwrap_or_default(),
                    conversation_id: row.conversation_id.map(|id| id.to_string()).unwrap_or_default(),
                    ..Default::default()
                }
            })
            .collect())
    }

    /// Remembers that these vlogs were shown to `viewer`: they can report
    /// those of others from then on, also after they are gone.
    pub(crate) async fn vlogs_delivered(&self, viewer: Uuid, rows: &[VlogRow]) -> AppResult<()> {
        let shown: Vec<Uuid> = rows.iter().filter(|vlog| vlog.user_id != viewer).map(|vlog| vlog.id).collect();
        if !shown.is_empty() {
            sqlx::query(
                "INSERT INTO moment_vlog_deliveries (vlog_id, user_id)
                 SELECT unnest($1::uuid[]), $2 ON CONFLICT DO NOTHING",
            )
            .bind(&shown)
            .bind(viewer)
            .execute(&self.core.db)
            .await?;
        }
        Ok(())
    }

    /// `viewer` watched it; one's own stays as it is.
    pub(crate) async fn mark_vlog_viewed(&self, viewer: Uuid, vlog_id: Uuid) -> AppResult<()> {
        let vlog = self.require_visible_vlog(viewer, vlog_id).await?;
        if vlog.user_id != viewer {
            sqlx::query(
                "INSERT INTO moment_vlog_deliveries (vlog_id, user_id, watched_at) VALUES ($1, $2, now())
                 ON CONFLICT (vlog_id, user_id) DO UPDATE SET watched_at = now()
                 WHERE moment_vlog_deliveries.watched_at IS NULL",
            )
            .bind(vlog.id)
            .bind(viewer)
            .execute(&self.core.db)
            .await?;
        }
        Ok(())
    }

    /// Of `ids`, the vlogs `viewer` watched.
    async fn watched_vlogs(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        let watched: Vec<Uuid> = sqlx::query_scalar(
            "SELECT vlog_id FROM moment_vlog_deliveries
             WHERE user_id = $1 AND vlog_id = ANY($2) AND watched_at IS NOT NULL",
        )
        .bind(viewer)
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(watched.into_iter().collect())
    }

    /// Whether the vlog was shown to `viewer`, or is theirs (for reports).
    pub(crate) async fn vlog_was_shown(&self, vlog: &VlogRow, viewer: Uuid) -> AppResult<bool> {
        if vlog.user_id == viewer {
            return Ok(true);
        }
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM moment_vlog_deliveries WHERE vlog_id = $1 AND user_id = $2)",
        )
        .bind(vlog.id)
        .bind(viewer)
        .fetch_one(&self.core.db)
        .await?)
    }
}

fn audience_enum(stored: i16) -> VlogAudience {
    match stored {
        audience::CLOSE_FRIENDS => VlogAudience::VLOG_AUDIENCE_CLOSE_FRIENDS,
        audience::CIRCLE => VlogAudience::VLOG_AUDIENCE_CIRCLE,
        audience::GROUP => VlogAudience::VLOG_AUDIENCE_GROUP,
        _ => VlogAudience::VLOG_AUDIENCE_FRIENDS,
    }
}

fn vlog_ref(vlog_id: Uuid, owner_id: Uuid) -> VlogRef {
    VlogRef { vlog_id: vlog_id.to_string(), author_id: owner_id.to_string(), ..Default::default() }
}
