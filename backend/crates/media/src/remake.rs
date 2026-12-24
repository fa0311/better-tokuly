//! Making the renditions of a video again while it goes on being watched.
//!
//! Two things ask for it, and both wait behind every upload
//! (`lifecycle::claim_next_transcode`):
//!
//! - **a large video that was just uploaded** plays from its H.264 ladder at
//!   once; its AV1 ladder (`TOKULY_MEDIA_AV1`) follows here;
//! - **the operator** (`tokuly reprocess start`), after a change of the ladder
//!   (`process::ladder::VERSION`): every video of an older one is encoded again
//!   from its original.
//!
//! What waits is on the rows (`media_assets.remake_since`), so it survives a
//! restart, can be counted and can be taken back; the jobs are only turns on
//! the transcoder. A remake that is running gives its transcoder back when an
//! upload has waited for one for ten seconds, and starts over later.
//!
//! # No address stops answering
//!
//! New renditions are stored in a directory of their own. Then the master
//! playlist, the MP4 and the preview are replaced under the addresses they
//! have, each by one write, and the row names the new renditions. The old ones
//! stay for [`KEPT_AFTER`], for whoever has the old playlist open, and are
//! deleted by a job. The original, the poster, the storyboard, the screening,
//! the holders, the owner's quota and the budget of minutes are not touched.
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
    storage::Bucket,
};
use tokuly_proto::media::{AssetKind, VideoInfo};

use crate::{
    Media,
    assets::{ASSET_COLUMNS, AssetRow},
    lifecycle::{self, CLAIM_SECONDS, MAX_ATTEMPTS, Processed, REMAKE_AWAITS},
    process::{Heartbeat, ProcessError, Progress, again, hls, ladder::VERSION},
    screening::placement,
    store,
};

/// How long replaced renditions stay: longer than a film that was paused
/// overnight.
const KEPT_AFTER: Duration = Duration::from_secs(24 * 3600);

/// Rows one statement of [`start`] marks.
const BATCH: i64 = 1000;

/// Deletes renditions that were replaced.
pub struct OldRenditions;

impl Kind for OldRenditions {
    type Payload = Replaced;
    const KIND: JobKind = JobKind::worker("media.old_renditions");
}

/// Directories below `hls/` of a video that nothing names any more.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Replaced {
    pub asset_id: Uuid,
    pub dirs: Vec<String>,
}

/// Which videos [`start`] takes, beside that their ladder is an old one.
#[derive(Debug, Clone, Default)]
pub struct Selection {
    /// Uploaded before this time.
    pub before: Option<Time>,
    /// Whose best rendition has a short side above this.
    pub above: Option<u32>,
}

/// How far the remaking is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, sqlx::FromRow)]
pub struct Status {
    /// Videos of an older ladder that were asked for and are not done.
    pub waiting: i64,
    /// Videos of an older ladder nobody asked for, or that could not be done.
    pub older: i64,
    /// Videos whose AV1 ladder is still to come.
    pub av1: i64,
    /// Remakes that are running.
    pub running: i64,
}

/// Asks for the selected videos to be made again. Returns how many were added.
pub async fn start(core: &Core, selection: &Selection) -> AppResult<u64> {
    let mut added = 0;
    loop {
        let mut tx = core.db.begin().await?;
        let marked: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE media_assets SET remake_since = now(), attempts = 0, heartbeat_at = NULL
             WHERE id IN (
                 SELECT id FROM media_assets
                 WHERE status = 3 AND kind = $1 AND ladder_version < $2 AND remake_since IS NULL AND owner_id IS NOT NULL
                   AND deleted_at IS NULL AND held_at IS NULL AND withdrawn_at IS NULL AND NOT timed
                   AND ($3::timestamptz IS NULL OR created_at < $3)
                   AND ($4::int IS NULL OR LEAST((video ->> 'width')::int, (video ->> 'height')::int) > $4)
                 ORDER BY id DESC LIMIT $5 FOR UPDATE SKIP LOCKED)
             RETURNING id",
        )
        .bind(AssetKind::ASSET_KIND_VIDEO as i32)
        .bind(VERSION)
        .bind(selection.before)
        .bind(selection.above.map(|side| side as i32))
        .bind(BATCH)
        .fetch_all(&mut *tx)
        .await?;
        if let (0, Some(first)) = (added, marked.first()) {
            lifecycle::enqueue_remake_in(&mut tx, *first).await?;
        }
        tx.commit().await?;
        added += marked.len() as u64;
        if (marked.len() as i64) < BATCH {
            return Ok(added);
        }
    }
}

/// Takes back what [`start`] asked for and is not done; one that is running
/// stops. Returns how many. AV1 ladders of new uploads go on.
pub async fn stop(core: &Core) -> AppResult<u64> {
    let done = sqlx::query(
        "UPDATE media_assets SET remake_since = NULL
         WHERE remake_since IS NOT NULL AND ladder_version < $1 AND deleted_at IS NULL",
    )
    .bind(VERSION)
    .execute(&core.db)
    .await?;
    Ok(done.rows_affected())
}

pub async fn status(core: &Core) -> AppResult<Status> {
    Ok(sqlx::query_as(
        "SELECT count(*) FILTER (WHERE remake_since IS NOT NULL AND ladder_version < $2) AS waiting,
                count(*) FILTER (WHERE remake_since IS NULL AND ladder_version < $2) AS older,
                count(*) FILTER (WHERE remake_since IS NOT NULL AND ladder_version >= $2) AS av1,
                count(*) FILTER (WHERE remake_since IS NOT NULL
                                   AND heartbeat_at >= now() - make_interval(secs => $3)) AS running
         FROM media_assets WHERE status = 3 AND kind = $1 AND deleted_at IS NULL AND withdrawn_at IS NULL
           AND NOT timed AND owner_id IS NOT NULL",
    )
    .bind(AssetKind::ASSET_KIND_VIDEO as i32)
    .bind(VERSION)
    .bind(CLAIM_SECONDS as f64)
    .fetch_one(&core.db)
    .await?)
}

/// Queues a turn when a video waits to be remade and nobody is on one: the
/// chain of turns ended with a process, or the video was held when its turn came.
pub(crate) async fn queue_waiting(core: &Core) -> AppResult<bool> {
    let mut tx = core.db.begin().await?;
    let waiting: Option<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT id FROM media_assets
         WHERE {REMAKE_AWAITS}
           AND NOT EXISTS (SELECT 1 FROM media_assets
                           WHERE {REMAKE_AWAITS} AND heartbeat_at >= now() - make_interval(secs => $1))
         ORDER BY remake_since, created_at, id LIMIT 1"
    )))
    .bind(CLAIM_SECONDS as f64)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(asset_id) = waiting else { return Ok(false) };
    lifecycle::enqueue_remake_in(&mut tx, asset_id).await?;
    tx.commit().await?;
    Ok(true)
}

impl Media {
    /// One turn on a READY video that waits to be remade. Whatever goes wrong,
    /// the video stays as it is.
    pub(crate) async fn work_on_remake(&self, asset: AssetRow) -> AppResult<()> {
        let core = &self.core;
        if asset.attempts > MAX_ATTEMPTS {
            return self.give_up_remake(&asset, "its processing ended with the process each time").await;
        }
        let _heartbeat = Heartbeat::start(core, &asset);
        let started = Instant::now();
        let live = self.live();
        let progress = Progress::of_remake(core, &asset, live.transcodes_per_account, live.long_transcodes);
        let dir = new_id().simple().to_string();
        let made = match progress.ended(self.remake_video(&asset, &dir, &progress).await).await {
            Ok(processed) => processed,
            Err(error) => {
                self.clear_unnamed(&asset, &dir).await;
                return match error {
                    ProcessError::Cancelled => self.leave_remake(&asset).await,
                    ProcessError::Rejected { reason, detail } => {
                        self.give_up_remake(&asset, &format!("{reason}: {detail}")).await
                    }
                    ProcessError::Transient(error) if asset.attempts >= MAX_ATTEMPTS => {
                        self.give_up_remake(&asset, &error.to_string()).await
                    }
                    ProcessError::Transient(error) => {
                        self.discard_output(&asset).await;
                        lifecycle::release(core, &asset).await?;
                        Err(again(error))
                    }
                };
            }
        };
        let replaced = match &made.video {
            Some(info) => self.unnamed_dirs(&asset, info).await?,
            None => Vec::new(),
        };
        if self.finish_remake(&asset, made, replaced).await? {
            tracing::info!(asset_id = %asset.id, elapsed_ms = started.elapsed().as_millis() as u64, "video remade");
            return Ok(());
        }
        self.leave_remake(&asset).await
    }

    /// The row names the new renditions, and what they replace is deleted
    /// later. `false` when the asset was deleted, held, narrowed, given an end or taken over meanwhile.
    async fn finish_remake(&self, mine: &AssetRow, made: Processed, dirs: Vec<String>) -> AppResult<bool> {
        let video = made
            .video
            .map(serde_json::to_value)
            .transpose()
            .map_err(|e| AppError::internal(anyhow::anyhow!("asset result encode: {e}")))?;
        let mut tx = self.core.db.begin().await?;
        let done = sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE media_assets SET url = $3, video = COALESCE($4, video), ladder_version = $5, remake_since = NULL,
                    heartbeat_at = NULL, progress = 100, rest_pending = false
             WHERE id = $1 AND attempts = $2 AND place = $6 AND {REMAKE_AWAITS}"
        )))
        .bind(mine.id)
        .bind(mine.attempts)
        .bind(&made.url)
        .bind(video)
        .bind(VERSION)
        .bind(&mine.place)
        .execute(&mut *tx)
        .await?;
        if done.rows_affected() == 0 {
            return Ok(false);
        }
        self.queue_removal(&mut tx, mine.id, dirs).await?;
        tx.commit().await?;
        Ok(true)
    }

    async fn queue_removal(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        asset_id: Uuid,
        dirs: Vec<String>,
    ) -> AppResult<()> {
        if dirs.is_empty() {
            return Ok(());
        }
        let options = EnqueueOptions { run_at: Some(now() + KEPT_AFTER) };
        jobs::enqueue(tx, OldRenditions, &Replaced { asset_id, dirs }, options).await
    }

    /// A remake that stopped because there is nothing to do for it now. One
    /// whose video still waits made room for an upload, or its video was narrowed: that costs no try.
    async fn leave_remake(&self, asset: &AssetRow) -> AppResult<()> {
        let yielded = sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE media_assets SET attempts = attempts - 1, heartbeat_at = NULL
             WHERE id = $1 AND attempts = $2 AND {REMAKE_AWAITS}"
        )))
        .bind(asset.id)
        .bind(asset.attempts)
        .execute(&self.core.db)
        .await?;
        self.discard_output(asset).await;
        if yielded.rows_affected() > 0 {
            tracing::info!(asset_id = %asset.id, "a remake starts over later");
        }
        Ok(())
    }

    /// The video keeps the renditions it has.
    async fn give_up_remake(&self, asset: &AssetRow, why: &str) -> AppResult<()> {
        tracing::error!(asset_id = %asset.id, attempts = asset.attempts, why, "a video keeps the renditions it has");
        let dirs = match asset.video() {
            Some(info) => self.unnamed_dirs(asset, &info).await?,
            None => Vec::new(),
        };
        let mut tx = self.core.db.begin().await?;
        let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE media_assets SET remake_since = NULL, heartbeat_at = NULL
             WHERE id = $1 AND attempts = $2 AND place = $3 AND {REMAKE_AWAITS} RETURNING {ASSET_COLUMNS}"
        )))
        .bind(asset.id)
        .bind(asset.attempts)
        .bind(&asset.place)
        .fetch_optional(&mut *tx)
        .await?;
        if row.is_none() {
            drop(tx);
            self.discard_output(asset).await;
            return Ok(());
        }
        self.queue_removal(&mut tx, asset.id, dirs).await?;
        tx.commit().await?;
        Ok(())
    }

    /// What the stored master playlist of a video names, by directory.
    async fn named_by_master(&self, asset: &AssetRow) -> AppResult<Vec<String>> {
        let key = format!("{}hls/{}", store::video_prefix(asset.id, &asset.place), store::MASTER_PLAYLIST);
        let master = self.core.storage.get(Bucket::Media, &key).await?;
        Ok(hls::directories(&String::from_utf8_lossy(&master)))
    }

    /// The directories below `hls/` that neither `info` nor the master
    /// playlist names: replaced renditions, and what a remake left that ended
    /// with its process.
    async fn unnamed_dirs(&self, asset: &AssetRow, info: &VideoInfo) -> AppResult<Vec<String>> {
        let mut named = self.named_by_master(asset).await?;
        named.extend(info.renditions.iter().filter_map(|rendition| self.dir_of(asset, rendition)));
        let prefix = format!("{}hls/", store::video_prefix(asset.id, &asset.place));
        let stored = self.core.storage.list_prefix(Bucket::Media, &prefix).await?;
        let dirs = stored.iter().filter_map(|key| Some(key.strip_prefix(&prefix)?.rsplit_once('/')?.0));
        let mut dirs: Vec<String> =
            dirs.filter(|dir| !named.iter().any(|name| name == dir)).map(str::to_owned).collect();
        dirs.sort();
        dirs.dedup();
        Ok(dirs)
    }

    /// Removes what a remake stored that did not get to its end, unless the
    /// master playlist names it already: then the next one replaces it.
    async fn clear_unnamed(&self, asset: &AssetRow, dir: &str) {
        let cleared = async {
            if self.named_by_master(asset).await?.iter().any(|name| name.starts_with(dir)) {
                return Ok(());
            }
            self.remove_dirs(asset.id, &[dir.to_owned()]).await
        };
        if let Err(error) = cleared.await {
            // Held or deleted meanwhile, or the store does not answer: the next remake's removal takes it.
            tracing::warn!(asset_id = %asset.id, %error, "the output of a stopped remake stays for now");
        }
    }

    /// Handles one `media.old_renditions` job.
    pub async fn remove_replaced(&self, job: Replaced) -> AppResult<()> {
        self.remove_dirs(job.asset_id, &job.dirs).await
    }

    async fn remove_dirs(&self, asset_id: Uuid, dirs: &[String]) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        // Not while its objects are being moved: a copy could land behind us.
        placement::lock(&mut tx, asset_id).await?;
        let place: Option<String> = sqlx::query_scalar("SELECT place FROM media_assets WHERE id = $1")
            .bind(asset_id)
            .fetch_optional(&mut *tx)
            .await?;
        let place = place.unwrap_or_default();
        for dir in dirs {
            let prefix = format!("{}hls/{dir}/", store::video_prefix(asset_id, &place));
            self.core.storage.delete_prefix(Bucket::Media, &prefix).await?;
            self.core.storage.delete_prefix(Bucket::Private, &placement::held_key(&prefix)).await?;
        }
        tx.commit().await?;
        Ok(())
    }
}
