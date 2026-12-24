//! Replacing the file a video plays (`ReplaceVideoFile`).
//!
//! The video keeps everything that is not the file: its ID and link, text,
//! comments, ratings, counts, playlists, subtitles, chapters (those past the
//! new end are dropped) and audience. The new upload goes through the media
//! pipeline like a first one, under the same limits.
//!
//! ```text
//! not ready yet:  the new upload becomes `asset_id` at once (nothing plays)
//! ready:          replacement PROCESSING ──media.asset.ready──▶ switch
//!                        └──────────media.asset.failed──▶ replacement FAILED (old file keeps playing)
//! switch:         asset_id ← replacement, replaced_at ← now, old file → retired
//! retired:        kept for RETIRED_GRACE so open players can reload, then deleted
//! ```
//!
//! What stays out of reach of a replacement:
//!
//! - a takedown deletes the video with every file it holds, so nothing is left
//!   to replace;
//! - a reported video's files are held as evidence by the moderation case
//!   ([`hold_evidence`]), so a replaced file stays for moderators;
//! - age restriction is the owner's flag on the video and is not touched;
//!   the publication, its announcement and quests happen once, never again
//!   for a new file;
//! - the number of replacements per account is bounded
//!   ([`REPLACEMENTS_PER_DAY`]), on top of the media domain's daily
//!   transcoding budget.
//!
//! Live archives cannot be replaced: their chat replay and clips follow the
//! stream's timeline.
use std::{sync::Arc, time::Duration};

use async_trait::async_trait;
use tokuly_core::{outbound, prelude::*, realtime::TopicGuard};
use tokuly_media::assets::{self, AssetRow};
use tokuly_proto::{
    common::SubjectType,
    media::AssetStatus,
    video::{ProcessingState, VideoEvent as VideoPush, VideoOrigin, VideoReplaced, VideoReplacement, video_event},
};

use crate::{
    access::Viewer,
    channels, search,
    videos::{self, FAILED, PROCESSING, VideoRow, video_columns},
};

type Tx<'a> = sqlx::Transaction<'a, sqlx::Postgres>;

/// Replacements one account may start per day.
pub const REPLACEMENTS_PER_DAY: u32 = 10;

/// How long a replaced file stays after the switch: players that were on
/// it reload the video when they hear of the switch, or when it fails them.
pub const RETIRED_GRACE: Duration = Duration::from_secs(10 * 60);

/// Holder under which a replaced file is kept for [`RETIRED_GRACE`].
pub fn retired_holder(video_id: Uuid) -> String {
    format!("video:retired:{video_id}")
}

/// The realtime topic of a video's viewers: anyone who may watch it.
pub fn topic(video_id: Uuid) -> String {
    format!("video:{video_id}")
}

/// Whether the owner may give the video a new file.
pub fn is_replaceable(video: &VideoRow) -> bool {
    video.origin == VideoOrigin::VIDEO_ORIGIN_UPLOAD as i32
}

/// The pending replacement as the owner's studio sees it.
pub fn replacement_proto(video: &VideoRow) -> Option<VideoReplacement> {
    let asset_id = video.replacement_asset_id?;
    let processing = match video.replacement_processing {
        Some(FAILED) => ProcessingState::PROCESSING_STATE_FAILED,
        _ => ProcessingState::PROCESSING_STATE_PROCESSING,
    };
    Some(VideoReplacement {
        asset_id: asset_id.to_string(),
        processing: processing.into(),
        error: video.replacement_error.clone(),
        requested_at: opt_ts(video.replacement_requested_at),
        ..Default::default()
    })
}

/// Fails with `ASSET_ALREADY_USED` when a video plays the upload, is being
/// given it, or still keeps it after a replacement. Serialised per upload
/// with [`lock_asset_in`], so two requests cannot both pass.
pub(crate) async fn ensure_unused_in(tx: &mut Tx<'_>, asset_id: Uuid) -> AppResult<()> {
    lock_asset_in(tx, asset_id).await?;
    let used: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM videos WHERE asset_id = $1)
             OR EXISTS (SELECT 1 FROM videos WHERE replacement_asset_id = $1)
             OR EXISTS (SELECT 1 FROM videos WHERE retired_asset_id = $1)",
    )
    .bind(asset_id)
    .fetch_one(&mut **tx)
    .await?;
    ensure!(!used, already_exists, "ASSET_ALREADY_USED", "this upload already belongs to a video");
    Ok(())
}

/// Until the transaction ends, no other video creation or replacement
/// takes the same upload.
async fn lock_asset_in(tx: &mut Tx<'_>, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('video-asset:' || $1::text, 0))")
        .bind(asset_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Deletes uploads the video let go of, on the owner's behalf: one that
/// something else holds (a moderation case, a clip) stays.
async fn delete_released(core: &Core, owner_id: Uuid, asset_ids: impl IntoIterator<Item = Uuid>) {
    for asset_id in asset_ids {
        match assets::delete(core, asset_id, Some(owner_id)).await {
            Ok(_) => {}
            Err(error) if error.reason == "ASSET_IN_USE" => {}
            Err(error) => tracing::warn!(%asset_id, %error, "could not delete a replaced video file"),
        }
    }
}

/// Gives `video` the upload `asset` (already checked to be the owner's
/// video upload, neither failed nor unfinished). See the module
/// documentation for what happens next.
pub async fn request(core: &Core, video: &VideoRow, asset: &AssetRow) -> AppResult<()> {
    ensure!(
        is_replaceable(video),
        precondition,
        "VIDEO_NOT_REPLACEABLE",
        "the archive of a live stream keeps its file"
    );
    let holder = videos::holder(video.id);
    assets::admit(core, &[asset.id], assets::Audience::with_visibility(video.visibility)).await?;
    let mut tx = core.db.begin().await?;
    ensure_unused_in(&mut tx, asset.id).await?;
    let locked = videos::find_in(&mut tx, video.id).await?.or_not_found("VIDEO_NOT_FOUND", "video not found")?;
    let mut released = Vec::new();
    if locked.is_ready() {
        // The current file keeps playing until the new one is ready.
        sqlx::query(
            "UPDATE videos SET replacement_asset_id = $2, replacement_processing = 1, replacement_error = '',
                    replacement_requested_at = now()
             WHERE id = $1",
        )
        .bind(locked.id)
        .bind(asset.id)
        .execute(&mut *tx)
        .await?;
        released.extend(locked.replacement_asset_id);
    } else {
        // Nothing plays yet (still processing, or failed): take the new
        // file at once and process it as the video's own.
        sqlx::query(
            "UPDATE videos SET asset_id = $2, processing = 1, processing_error = '', poster = NULL,
                    duration_seconds = 0, thumbnail = CASE WHEN thumbnail_asset_id IS NULL THEN NULL ELSE thumbnail END,
                    replacement_asset_id = NULL, replacement_processing = NULL, replacement_error = '',
                    replacement_requested_at = NULL
             WHERE id = $1",
        )
        .bind(locked.id)
        .bind(asset.id)
        .execute(&mut *tx)
        .await?;
        released.push(locked.asset_id);
        released.extend(locked.replacement_asset_id);
    }
    for asset_id in &released {
        assets::detach(&mut *tx, *asset_id, &holder).await?;
    }
    let shown = assets::Shown::as_admitted(assets::Audience::with_visibility(locked.visibility));
    assets::attach(&mut *tx, asset.id, &holder, shown).await?;
    tx.commit().await?;
    delete_released(core, video.owner_id, released).await;

    // The upload may be ready already (or finish between our reads).
    if let Some(row) = videos::find_by_id(core, video.id).await? {
        if row.replacement_asset_id.is_some() {
            sync(core, &row).await?;
        } else {
            videos::sync_processing(core, &row).await?;
        }
        videos::push_updated(core, &row).await;
    }
    Ok(())
}

/// Drops a pending or failed replacement: the video keeps its file.
pub async fn cancel(core: &Core, video: &VideoRow) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let locked = videos::find_in(&mut tx, video.id).await?.or_not_found("VIDEO_NOT_FOUND", "video not found")?;
    let asset_id = locked.replacement_asset_id.or_not_found("REPLACEMENT_NOT_FOUND", "no new file is on its way in")?;
    clear_in(&mut tx, &locked, asset_id).await?;
    tx.commit().await?;
    delete_released(core, video.owner_id, [asset_id]).await;
    if let Some(row) = videos::find_by_id(core, video.id).await? {
        videos::push_updated(core, &row).await;
    }
    Ok(())
}

async fn clear_in(tx: &mut Tx<'_>, video: &VideoRow, asset_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE videos SET replacement_asset_id = NULL, replacement_processing = NULL, replacement_error = '',
                replacement_requested_at = NULL
         WHERE id = $1 AND replacement_asset_id = $2",
    )
    .bind(video.id)
    .bind(asset_id)
    .execute(&mut **tx)
    .await?;
    assets::detach(&mut **tx, asset_id, &videos::holder(video.id)).await?;
    Ok(())
}

/// Brings a pending replacement in step with its upload: switches to it
/// when it is ready, records why it failed, forgets it when it is gone.
/// Idempotent; called for `media.asset.*` and by the catch-up sweep.
pub async fn sync(core: &Core, video: &VideoRow) -> AppResult<()> {
    let (Some(asset_id), Some(PROCESSING)) = (video.replacement_asset_id, video.replacement_processing) else {
        return Ok(());
    };
    match assets::find(core, asset_id).await? {
        Some(asset) if asset.is_ready() => switch(core, video.id, &asset).await,
        Some(asset) if asset.has_status(AssetStatus::ASSET_STATUS_FAILED) => fail(core, video.id, &asset).await,
        Some(_) => Ok(()),
        None => forget(core, video.id, asset_id).await,
    }
}

/// The new file is ready: the video plays it from now on, in one statement.
async fn switch(core: &Core, video_id: Uuid, asset: &AssetRow) -> AppResult<()> {
    let duration = asset.video().map(|info| info.duration_seconds).unwrap_or(0.0);
    let mut tx = core.db.begin().await?;
    let Some(before) = videos::find_in(&mut tx, video_id).await? else { return Ok(()) };
    if before.replacement_asset_id != Some(asset.id) || before.replacement_processing != Some(PROCESSING) {
        return Ok(()); // cancelled, replaced again, or switched already
    }
    sqlx::query(
        "UPDATE videos SET asset_id = replacement_asset_id, poster = $2, duration_seconds = $3,
                thumbnail = CASE WHEN thumbnail_asset_id IS NULL THEN $2 ELSE thumbnail END,
                replacement_asset_id = NULL, replacement_processing = NULL, replacement_error = '',
                replacement_requested_at = NULL, replaced_at = now(), updated_at = now(),
                retired_asset_id = asset_id, retired_at = now()
         WHERE id = $1",
    )
    .bind(video_id)
    .bind(&asset.image)
    .bind(duration)
    .execute(&mut *tx)
    .await?;
    // The old file is kept a little longer under a holder of its own; the
    // one kept from an earlier switch goes now.
    let retired: Vec<Uuid> = before.retired_asset_id.into_iter().collect();
    for asset_id in &retired {
        assets::detach(&mut *tx, *asset_id, &retired_holder(video_id)).await?;
    }
    assets::detach(&mut *tx, before.asset_id, &videos::holder(video_id)).await?;
    assets::keep(&mut *tx, before.asset_id, &retired_holder(video_id)).await?;
    videos::fit_chapters_in(&mut tx, &before, duration).await?;
    // Resume positions past the new end start over; "watched" stays.
    sqlx::query("UPDATE watch_history SET position_seconds = 0 WHERE video_id = $1 AND position_seconds >= $2")
        .bind(video_id)
        .bind(duration)
        .execute(&mut *tx)
        .await?;
    let row = videos::find_in(&mut tx, video_id).await?.or_not_found("VIDEO_NOT_FOUND", "video not found")?;
    // The search document shows the new picture and length.
    if row.is_public()
        && let Some(channel) = channels::find_in(&mut tx, row.channel_id).await?
    {
        search::sync_video(&mut tx, true, &row, &channel).await?;
    }
    let named = videos::named(&row.title);
    let mut request = outbound::NotificationRequest::new(
        row.owner_id,
        "video.processing_done",
        outbound::Localized::new("動画を差し替えたよ！", "Your video was replaced"),
        outbound::Localized::new(
            format!("{}が新しいファイルに差し替わったよ！", named.ja),
            format!("{} now plays the new file", named.en),
        ),
        format!("/studio/videos/{}", row.short_id),
    )
    .subject(SubjectType::SUBJECT_TYPE_VIDEO, row.id)
    .collapse(format!("video.processing:{}", row.id))
    .data(serde_json::json!({ "video_id": row.id, "short_id": row.short_id, "replaced": true }));
    if let Some(url) = row.thumbnail_url() {
        request = request.image(url);
    }
    outbound::notify(&mut *tx, &request).await?;
    tx.commit().await?;
    delete_released(core, row.owner_id, retired).await;

    videos::push_updated(core, &row).await;
    let event = VideoPush {
        event: Some(video_event::Event::VideoReplaced(Box::new(VideoReplaced {
            video_id: row.id.to_string(),
            replaced_at: opt_ts(row.replaced_at),
            ..Default::default()
        }))),
        ..Default::default()
    };
    core.rt.notify_topic(&topic(row.id), &event).await;
    Ok(())
}

/// The new file could not be processed: the old one keeps playing.
async fn fail(core: &Core, video_id: Uuid, asset: &AssetRow) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let updated: Option<Uuid> = sqlx::query_scalar(
        "UPDATE videos SET replacement_processing = 3, replacement_error = $3
         WHERE id = $1 AND replacement_asset_id = $2 AND replacement_processing = 1
         RETURNING id",
    )
    .bind(video_id)
    .bind(asset.id)
    .bind(if asset.error.is_empty() { "PROCESSING_FAILED" } else { asset.error.as_str() })
    .fetch_optional(&mut *tx)
    .await?;
    if updated.is_none() {
        return Ok(());
    }
    let row = videos::find_in(&mut tx, video_id).await?.or_not_found("VIDEO_NOT_FOUND", "video not found")?;
    let named = videos::named(&row.title);
    let request = outbound::NotificationRequest::new(
        row.owner_id,
        "video.processing_failed",
        outbound::Localized::new("差し替えできなかったよ…", "Your video could not be replaced"),
        outbound::Localized::new(
            format!("{}の新しいファイルを処理できなかったよ。今のファイルのまま見られるよ！", named.ja),
            format!("The new file could not be processed. {} still plays the old one.", named.en),
        ),
        format!("/studio/videos/{}", row.short_id),
    )
    .subject(SubjectType::SUBJECT_TYPE_VIDEO, row.id)
    .collapse(format!("video.processing:{}", row.id))
    .data(serde_json::json!({ "video_id": row.id, "short_id": row.short_id, "error": row.replacement_error }));
    outbound::notify(&mut *tx, &request).await?;
    tx.commit().await?;
    videos::push_updated(core, &row).await;
    Ok(())
}

/// The pending upload was deleted under us (the media janitor, a takedown
/// of the file): the video keeps its file.
pub(crate) async fn forget(core: &Core, video_id: Uuid, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let Some(video) = videos::find_in(&mut tx, video_id).await? else { return Ok(()) };
    if video.replacement_asset_id != Some(asset_id) {
        return Ok(());
    }
    clear_in(&mut tx, &video, asset_id).await?;
    tx.commit().await?;
    if let Some(row) = videos::find_by_id(core, video_id).await? {
        videos::push_updated(core, &row).await;
    }
    Ok(())
}

/// Deletes files replaced more than [`RETIRED_GRACE`] ago. Returns how many.
pub async fn delete_retired(core: &Core) -> AppResult<u64> {
    let due: Vec<(Uuid, Uuid, Uuid)> = sqlx::query_as(
        "SELECT id, owner_id, retired_asset_id FROM videos
         WHERE retired_asset_id IS NOT NULL AND retired_at < now() - make_interval(secs => $1)
         ORDER BY retired_at LIMIT 200",
    )
    .bind(RETIRED_GRACE.as_secs_f64())
    .fetch_all(&core.db)
    .await?;
    let mut deleted = 0;
    for (video_id, owner_id, asset_id) in due {
        let mut tx = core.db.begin().await?;
        let cleared = sqlx::query(
            "UPDATE videos SET retired_asset_id = NULL, retired_at = NULL WHERE id = $1 AND retired_asset_id = $2",
        )
        .bind(video_id)
        .bind(asset_id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        assets::detach(&mut *tx, asset_id, &retired_holder(video_id)).await?;
        tx.commit().await?;
        if cleared > 0 {
            delete_released(core, owner_id, [asset_id]).await;
            deleted += 1;
        }
    }
    Ok(deleted)
}

/// A kept file was deleted under us: the video forgets it.
pub(crate) async fn forget_retired(core: &Core, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE videos SET retired_asset_id = NULL, retired_at = NULL WHERE retired_asset_id = $1")
        .bind(asset_id)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// Catches up replacements whose `media.asset.*` event was missed.
pub async fn reconcile(core: &Core) -> AppResult<u64> {
    let stuck: Vec<VideoRow> = sqlx::query_as(concat!(
        "SELECT ",
        video_columns!(),
        " FROM videos v WHERE v.replacement_processing = 1 AND v.replacement_requested_at < now() - interval '1 minute'
          ORDER BY v.id LIMIT 500"
    ))
    .fetch_all(&core.db)
    .await?;
    let mut moved = 0;
    for video in stuck {
        sync(core, &video).await?;
        let after = videos::find_by_id(core, video.id).await?;
        if after.is_none_or(|row| row.replacement_processing != Some(PROCESSING)) {
            moved += 1;
        }
    }
    Ok(moved)
}

/// Holds every file of a video under `holder` (a moderation case's
/// evidence): the one it plays, one on its way in and one kept after a
/// replacement, so replacing the file does not take it from moderators.
pub async fn hold_evidence(conn: &mut sqlx::PgConnection, video_id: Uuid, holder: &str) -> AppResult<()> {
    let files: Option<(Uuid, Option<Uuid>, Option<Uuid>)> =
        sqlx::query_as("SELECT asset_id, replacement_asset_id, retired_asset_id FROM videos WHERE id = $1")
            .bind(video_id)
            .fetch_optional(&mut *conn)
            .await?;
    let Some((asset_id, replacement, retired)) = files else { return Ok(()) };
    for asset_id in std::iter::once(asset_id).chain(replacement).chain(retired) {
        match assets::keep(&mut *conn, asset_id, holder).await {
            Ok(()) => {}
            Err(error) if error.reason == "ASSET_NOT_FOUND" => {}
            Err(error) => return Err(error),
        }
    }
    Ok(())
}

/// Admits subscribers to `video:<video_id>` topics: whoever may watch the
/// video right now, signed in or not. A subscription is checked once, so
/// someone who loses access keeps hearing that the file changed, which
/// tells nothing about the video itself.
pub struct ViewerGuard {
    core: Core,
}

#[async_trait]
impl TopicGuard for ViewerGuard {
    async fn may_subscribe(&self, subscriber: Option<Uuid>, topic: &str) -> AppResult<bool> {
        let mut segments = topic.split(':');
        let (Some("video"), Some(video_id), None) = (segments.next(), segments.next(), segments.next()) else {
            return Ok(false);
        };
        let Ok(video_id) = Uuid::parse_str(video_id) else { return Ok(false) };
        let Some(video) = videos::find_by_id(&self.core, video_id).await? else { return Ok(false) };
        let viewer = Viewer::load(&self.core, subscriber).await?;
        viewer.can_watch_now(&self.core, &video.facts()).await
    }
}

pub fn guard(core: &Core) -> Arc<ViewerGuard> {
    Arc::new(ViewerGuard { core: core.clone() })
}
