//! The screening job, done by `tokuly models`: it reads what the recipe made
//! of an upload (never the upload itself, except a picture sent as a file and
//! what was handed in with a report),
//! takes the pictures in it, and has them compared and scored.
//!
//! While the server cannot screen (no model, no storage), an asset stays
//! waiting: a public one is not shown unscreened. The janitor queues it again
//! every few minutes, and the age of the oldest waiting one is exported
//! (`tokuly.media.screening.waiting_age`), which the `ScreeningStalled` alert
//! watches. An asset whose pictures cannot be read, or whose reading keeps
//! ending the process ([`MOST_READS`]), is given up on instead
//! ([`super::give_up`]): it would wait for ever and hold up the others.
use std::{io::Cursor, sync::LazyLock, time::Duration};

use bytes::Bytes;
use image::{AnimationDecoder as _, DynamicImage, RgbImage, codecs::webp::WebPDecoder};
use opentelemetry::metrics::Gauge;
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, ServeOptions, Turns},
    prelude::*,
    storage::Bucket,
};
use tokuly_proto::media::{AssetKind, AssetPurpose, AssetStatus};

use super::{Finding, Scores, hashes, placement, record};
use crate::{
    Media,
    assets::{AssetRow, STORED_COLUMNS},
    janitor::each,
    process::{ProcessError, image::decode_within, storyboard},
    recipe::{self, ContentClass},
    store,
};

/// Uploads listed at a time by the sweep.
const SWEEP_BATCH: i64 = 200;

/// Screens an upload somebody waits for.
pub struct ScreenAsset;

impl Kind for ScreenAsset {
    type Payload = ScreenJob;
    const KIND: JobKind = JobKind::models("media.screen");
    const RETRIES: Retries = RETRIES;

    fn key(job: &ScreenJob) -> Option<String> {
        Some(job.asset_id.to_string())
    }
}

/// Screens a file of another server (`crate::remote`), beside [`ScreenAsset`]
/// and one at a time: how many there are is not up to the people here, so an
/// upload waits behind one of them at most.
pub struct ScreenRemote;

impl Kind for ScreenRemote {
    type Payload = ScreenJob;
    const KIND: JobKind = JobKind::models("media.screen_remote");
    const RETRIES: Retries = RETRIES;

    fn key(job: &ScreenJob) -> Option<String> {
        Some(job.asset_id.to_string())
    }
}

/// Screens what was stored before screening was on (`tokuly screening
/// backfill`), a batch per job and one job at a time, beside [`ScreenAsset`].
pub struct ScreenBackfill;

impl Kind for ScreenBackfill {
    type Payload = Backfill;
    const KIND: JobKind = JobKind::models("media.screen_backfill");
    const RETRIES: Retries = RETRIES;

    fn key(job: &Backfill) -> Option<String> {
        Some(job.run.to_string())
    }
}

/// More tries than readings ([`MOST_READS`]): an asset that ends the process
/// each time is given up on before its job is.
const RETRIES: Retries = Retries { tries: 5, first: Duration::from_secs(10), longest: Duration::from_secs(600) };
/// Longest one asset may take: 120 frames on a slow CPU, beside others.
const SCREEN_LIMIT: Duration = Duration::from_secs(3600);
/// The same for a batch of a backfill.
const BACKFILL_LIMIT: Duration = Duration::from_secs(24 * 3600);

/// The smallest rendition that is enough: the classifier sees a square of 224.
const ENOUGH_EDGE: i32 = 512;
/// Frames of an animation looked at, spread over it.
const ANIMATION_FRAMES: usize = 16;
/// Frames of a video looked at, spread over it.
const VIDEO_FRAMES: usize = 120;
/// The longest side of a frame taken from a file: all of them are in memory at once.
const FRAME_EDGE: u32 = 320;
/// From this many frames on, one frame alone does not decide: a single
/// misjudged frame of a long video would hold it.
const FRAMES_FOR_SECOND: usize = 10;
/// The most memory a picture is decoded in: enough for 64 megapixels, and
/// beside the model within the smallest `MODELS_MEM_LIMIT`
/// (`compose.small.yaml`), since one asset is read at a time.
const MAX_DECODED: u64 = 256 * 1024 * 1024;
/// The largest file read as a picture, which takes all of it into memory. What comes with a report may
/// be as large as a video, whatever it claims to be.
const MAX_PICTURE_FILE: i64 = 128 * 1024 * 1024;
/// Readings of one asset that may end with the process before it is given up
/// on. Fewer than the tries of a job.
const MOST_READS: i32 = 3;
/// The longest side a picture is hashed and scored at.
const WORKING_EDGE: u32 = 1024;
/// A waiting asset is queued again this long after it last was.
const QUEUE_AGAIN_AFTER_SECONDS: i64 = 300;
/// Assets per backfill job.
const BACKFILL_BATCH: i64 = 50;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScreenJob {
    pub asset_id: Uuid,
}

/// What a backfill goes through, newest first.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Backfill {
    /// Where the previous batch ended.
    pub before: Option<Uuid>,
    /// Assets left to look at; `None` for all.
    pub remaining: Option<i64>,
    /// Also what was screened already (after loading another hash list, or
    /// with another model).
    pub again: bool,
    /// Which backfill this is: its next batch takes the place of the one
    /// before, and two that were ordered do not take each other's.
    pub run: Uuid,
}

/// Whether there is a picture in the asset to look at. A dotLottie stamp is a
/// drawing program, not a picture, and what is inside archives and videos
/// sent as files is not opened; only a video handed in with a report is, which
/// was sent as a video.
pub(crate) fn has_pictures(purpose: AssetPurpose, kind: AssetKind, content_type: &str) -> bool {
    match kind {
        AssetKind::ASSET_KIND_IMAGE | AssetKind::ASSET_KIND_ANIMATION | AssetKind::ASSET_KIND_VIDEO => true,
        AssetKind::ASSET_KIND_FILE => match recipe::classify_declared(content_type, "").class {
            ContentClass::Image => true,
            ContentClass::AvContainer => recipe::is_evidence(purpose),
            _ => false,
        },
        AssetKind::ASSET_KIND_AUDIO | AssetKind::ASSET_KIND_UNSPECIFIED => false,
    }
}

/// Has an asset wait for its screening, and queues that, in one transaction.
pub(crate) async fn begin(tx: &mut Transaction<'_, Postgres>, asset_id: Uuid) -> AppResult<()> {
    let remote: bool = sqlx::query_scalar(
        "UPDATE media_assets SET screening_since = now(), screening_queued_at = now() WHERE id = $1
         RETURNING owner_id IS NULL",
    )
    .bind(asset_id)
    .fetch_one(&mut **tx)
    .await?;
    enqueue(tx, asset_id, remote, EnqueueOptions::default()).await
}

async fn enqueue(
    tx: &mut Transaction<'_, Postgres>,
    asset_id: Uuid,
    remote: bool,
    options: EnqueueOptions,
) -> AppResult<()> {
    let job = ScreenJob { asset_id };
    if remote {
        jobs::enqueue(tx, ScreenRemote, &job, options).await
    } else {
        jobs::enqueue(tx, ScreenAsset, &job, options).await
    }
}

/// Queues an asset again that still waits. It is due since it began to wait:
/// one that is only behind many others keeps its place.
async fn enqueue_again(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let waits: Option<(Time, bool)> = sqlx::query_as(
        "UPDATE media_assets SET screening_queued_at = now() WHERE id = $1 AND screening_since IS NOT NULL
         RETURNING screening_since, owner_id IS NULL",
    )
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some((since, remote)) = waits {
        enqueue(&mut tx, asset_id, remote, EnqueueOptions { run_at: Some(since) }).await?;
        tx.commit().await?;
    }
    Ok(())
}

/// `count` indexes spread over `0..total`.
fn spread(total: usize, count: usize) -> Vec<usize> {
    let count = count.min(total);
    (0..count).map(|i| i * total / count).collect()
}

/// The score of an asset from those of its pictures: the highest, and with
/// [`FRAMES_FOR_SECOND`] or more the second highest.
fn overall(scores: &[Scores]) -> Scores {
    let of = |category: fn(&Scores) -> f32| {
        let mut values: Vec<f32> = scores.iter().map(category).collect();
        values.sort_by(|a, b| b.total_cmp(a));
        let index = usize::from(values.len() >= FRAMES_FOR_SECOND);
        values.get(index).copied().unwrap_or_default()
    };
    Scores { sexual: of(|s| s.sexual), violence: of(|s| s.violence) }
}

/// Upright, as people see it and as our renditions are.
fn decode(bytes: &[u8]) -> Option<RgbImage> {
    Some(within(decode_within(bytes, MAX_DECODED).ok()?))
}

fn within(picture: DynamicImage) -> RgbImage {
    if picture.width().max(picture.height()) > WORKING_EDGE {
        picture.thumbnail(WORKING_EDGE, WORKING_EDGE).to_rgb8()
    } else {
        picture.to_rgb8()
    }
}

/// Frames spread over an animated WebP of ours. They are decoded one after
/// the other and only the chosen ones are kept.
fn animation_frames(bytes: &[u8]) -> anyhow::Result<Vec<RgbImage>> {
    let total = WebPDecoder::new(Cursor::new(bytes))?.into_frames().take_while(Result::is_ok).count();
    anyhow::ensure!(total > 0, "an animation without a frame");
    let chosen = spread(total, ANIMATION_FRAMES);
    let mut frames = Vec::with_capacity(chosen.len());
    for (index, frame) in WebPDecoder::new(Cursor::new(bytes))?.into_frames().enumerate().take(total) {
        if chosen.contains(&index) {
            frames.push(DynamicImage::ImageRgba8(frame?.into_buffer()).to_rgb8());
        }
    }
    Ok(frames)
}

/// The frame at `cell` of a storyboard sheet.
fn storyboard_frame(sheet: &RgbImage, cell: u32) -> RgbImage {
    let (width, height) = (sheet.width() / storyboard::COLUMNS, sheet.height() / storyboard::ROWS);
    let (column, row) = (cell % storyboard::COLUMNS, cell / storyboard::COLUMNS);
    image::imageops::crop_imm(sheet, column * width, row * height, width, height).to_image()
}

/// The pictures of an upload cannot be read; the same will be true next time.
/// Every other error is about the server.
fn unreadable(why: impl std::fmt::Display) -> AppError {
    AppError::precondition(UNREADABLE, why.to_string())
}

const UNREADABLE: &str = "UPLOAD_UNREADABLE";

/// Reads pictures off the async threads. A decoder that fails or panics says
/// something about the file.
async fn read<T: Send + 'static>(work: impl FnOnce() -> anyhow::Result<T> + Send + 'static) -> AppResult<T> {
    match tokio::task::spawn_blocking(work).await {
        Ok(result) => result.map_err(unreadable),
        Err(error) if error.is_panic() => Err(unreadable("the decoder panicked")),
        Err(error) => Err(AppError::internal(anyhow::anyhow!("reading pictures: {error}"))),
    }
}

impl Media {
    /// Whether this server screens uploads.
    pub fn screening_on(&self) -> bool {
        self.cfg.screening_on()
    }

    pub(crate) fn register_screening_jobs(&self) {
        let media = self.clone();
        // Again after success: it does not wait any more. A second screening
        // at the same time finds the same.
        let options = ServeOptions { concurrency: 2, time_limit: SCREEN_LIMIT };
        self.core.jobs.serve(ScreenAsset, options, move |job: ScreenJob| {
            let media = media.clone();
            async move { media.screen_waiting(job.asset_id).await }
        });
        let media = self.clone();
        // The same.
        let options = ServeOptions { concurrency: 1, time_limit: SCREEN_LIMIT };
        self.core.jobs.serve(ScreenRemote, options, move |job: ScreenJob| {
            let media = media.clone();
            async move { media.screen_waiting(job.asset_id).await }
        });
        let media = self.clone();
        // Again after success: what was screened is passed over, or found the same.
        let options = ServeOptions { concurrency: 1, time_limit: BACKFILL_LIMIT };
        self.core.jobs.serve(ScreenBackfill, options, move |job: Backfill| {
            let media = media.clone();
            async move { media.backfill_batch(job).await }
        });
    }

    /// Screens an asset that waits for it, right here. When the server cannot,
    /// that is logged and leaves it waiting; when the asset cannot be read, it
    /// is given up on.
    pub async fn screen_waiting(&self, asset_id: Uuid) -> AppResult<()> {
        let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {STORED_COLUMNS} FROM media_assets
             WHERE id = $1 AND deleted_at IS NULL AND screening_since IS NOT NULL"
        )))
        .bind(asset_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(row) = row else { return Ok(()) };
        match self.screen(&row).await {
            Ok(()) => Ok(()),
            Err(error) if error.reason == UNREADABLE => {
                tracing::error!(%asset_id, %error, "an upload cannot be screened and is given up on");
                super::give_up(&self.core, asset_id).await
            }
            Err(error) => {
                tracing::error!(%asset_id, %error, "an upload could not be screened and keeps waiting");
                Ok(())
            }
        }
    }

    async fn screen(&self, row: &AssetRow) -> AppResult<()> {
        let (pictures, hashes) = self.read_counted(row).await?;
        let mut finding = Finding { hashes, ..Default::default() };
        finding.matched = self.known_hashes.contain(&self.core, &finding.hashes).await?;
        if !finding.matched && !pictures.is_empty() {
            let classifier = self.classifier();
            let scores = classifier.classify(pictures).await.map_err(AppError::internal)?;
            finding.classified = Some((classifier.version().to_owned(), overall(&scores)));
        }
        record(&self.core, &self.live(), row.id, &finding).await?;
        Ok(())
    }

    /// The pictures of an asset and their hashes. One asset at a time, so that
    /// what is decoded stays within [`MAX_DECODED`] and a reading that ends the
    /// process is counted against that asset only.
    async fn read_counted(&self, row: &AssetRow) -> AppResult<(Vec<RgbImage>, Vec<hashes::PdqHash>)> {
        let _slot = self.screening_slot.acquire().await.map_err(AppError::internal)?;
        let begun: i32 = sqlx::query_scalar(
            "UPDATE media_assets SET screening_attempts = screening_attempts + 1 WHERE id = $1 RETURNING screening_attempts",
        )
        .bind(row.id)
        .fetch_one(&self.core.db)
        .await?;
        if begun > MOST_READS {
            return Err(unreadable("reading it ended the process each time"));
        }
        let result = async {
            let pictures = self.pictures(row).await?;
            read(move || {
                let hashes = pictures.iter().filter_map(hashes::hash).collect();
                Ok((pictures, hashes))
            })
            .await
        }
        .await;
        sqlx::query("UPDATE media_assets SET screening_attempts = 0 WHERE id = $1")
            .bind(row.id)
            .execute(&self.core.db)
            .await?;
        result
    }

    /// The pictures to look at. Empty when the upload is a file that only
    /// claims to be a picture.
    async fn pictures(&self, row: &AssetRow) -> AppResult<Vec<RgbImage>> {
        match row.asset_kind() {
            AssetKind::ASSET_KIND_FILE
                if recipe::classify_declared(&row.content_type, "").class == ContentClass::AvContainer =>
            {
                self.frames_of_file(row).await
            }
            AssetKind::ASSET_KIND_FILE if row.size_bytes > MAX_PICTURE_FILE => {
                tracing::info!(asset_id = %row.id, size = row.size_bytes, "a file too large for a picture is not looked at");
                Ok(Vec::new())
            }
            AssetKind::ASSET_KIND_FILE => {
                let bytes = self
                    .core
                    .storage
                    .get(Bucket::Private, &placement::place_of(row, Bucket::Private, &row.original_key).1)
                    .await?;
                match read(move || Ok(decode(&bytes))).await {
                    Ok(picture) => Ok(picture.into_iter().collect()),
                    Err(error) if error.reason == UNREADABLE => Ok(Vec::new()),
                    Err(error) => Err(error),
                }
            }
            AssetKind::ASSET_KIND_ANIMATION => {
                let bytes = self.rendition(row, &row.url).await?;
                read(move || animation_frames(&bytes)).await
            }
            AssetKind::ASSET_KIND_VIDEO => {
                let mut pictures = self.still(row).await?;
                pictures.extend(self.video_frames(row).await?);
                Ok(pictures)
            }
            _ => self.still(row).await,
        }
    }

    /// Frames spread over a video that is kept as the file it was uploaded as.
    /// None when nothing in it can be drawn: it is only sound, or broken.
    async fn frames_of_file(&self, row: &AssetRow) -> AppResult<Vec<RgbImage>> {
        let scratch = self.scratch_dir(row.id).map_err(ProcessError::into_app_error)?;
        let source = scratch.path().join("source");
        let key = placement::place_of(row, Bucket::Private, &row.original_key).1;
        self.core.storage.download(Bucket::Private, &key, &source).await?;
        match self.sample_frames(&source, scratch.path(), VIDEO_FRAMES as u32, FRAME_EDGE).await {
            Ok(files) => {
                let mut frames = Vec::with_capacity(files.len());
                for file in files {
                    let bytes = tokio::fs::read(&file).await.map_err(AppError::internal)?;
                    frames.extend(read(move || Ok(decode(&bytes))).await?);
                }
                Ok(frames)
            }
            Err(ProcessError::Rejected { reason, detail }) => {
                tracing::info!(asset_id = %row.id, reason, detail, "no picture in a video handed in with a report");
                Ok(Vec::new())
            }
            Err(error) => Err(error.into_app_error()),
        }
    }

    pub(crate) async fn rendition(&self, row: &AssetRow, url: &str) -> AppResult<Bytes> {
        let key = self.core.storage.media_key(url).ok_or_else(|| unreadable("not a rendition of ours"))?;
        let (bucket, key) = placement::place_of(row, Bucket::Media, key);
        self.core.storage.get(bucket, &key).await
    }

    /// The picture itself, or the poster of a video.
    async fn still(&self, row: &AssetRow) -> AppResult<Vec<RgbImage>> {
        let image = row.image().ok_or_else(|| unreadable("no picture was stored"))?;
        // Largest first: the last one that is enough.
        let variant = image.variants.iter().rev().find(|v| v.size >= ENOUGH_EDGE).or(image.variants.first());
        let bytes = self.rendition(row, variant.map_or(&image.url, |v| &v.url)).await?;
        let picture = read(move || Ok(decode(&bytes))).await?;
        Ok(vec![picture.ok_or_else(|| unreadable("a rendition of ours does not decode"))?])
    }

    /// Frames spread over a video, from its storyboard.
    async fn video_frames(&self, row: &AssetRow) -> AppResult<Vec<RgbImage>> {
        let duration = row.video().map_or(0.0, |video| video.duration_seconds);
        let prefix = format!("{}storyboard/sprite_", store::video_prefix(row.id, &row.place));
        let (bucket, prefix) = placement::place_of(row, Bucket::Media, &prefix);
        let mut sheets = self.core.storage.list_prefix(bucket, &prefix).await?;
        sheets.sort_unstable();
        if sheets.is_empty() {
            return Err(unreadable("the video has no storyboard"));
        }
        let per_sheet = (storyboard::COLUMNS * storyboard::ROWS) as usize;
        // The frame's size does not matter here, only how many there are.
        let total = (storyboard::Layout::new(duration, 1, 1).frames as usize).min(sheets.len() * per_sheet);
        let chosen = spread(total, VIDEO_FRAMES);
        let mut frames = Vec::with_capacity(chosen.len());
        for (number, key) in sheets.iter().enumerate() {
            let cells: Vec<u32> =
                chosen.iter().filter(|i| **i / per_sheet == number).map(|i| (i % per_sheet) as u32).collect();
            if cells.is_empty() {
                continue;
            }
            let bytes = self.core.storage.get(bucket, key).await?;
            let cut = read(move || {
                // Not `decode`: a sheet is not scaled down before it is cut.
                let sheet = image::load_from_memory(&bytes)?.to_rgb8();
                anyhow::Ok(cells.into_iter().map(|cell| storyboard_frame(&sheet, cell)).collect::<Vec<_>>())
            });
            frames.extend(cut.await?);
        }
        Ok(frames)
    }

    /// Queues a backfill; nothing does it otherwise.
    pub async fn queue_backfill(&self, limit: Option<i64>, again: bool) -> AppResult<()> {
        ensure!(self.screening_on(), precondition, "SCREENING_OFF", "screening is off (TOKULY_MEDIA_SCREENING_DEVICE)");
        self.enqueue_batch(&Backfill { before: None, remaining: limit, again, run: new_id() }).await
    }

    /// Where a backfill has got to is its waiting job.
    async fn enqueue_batch(&self, batch: &Backfill) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        jobs::enqueue(&mut tx, ScreenBackfill, batch, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }

    /// One batch of a backfill, which queues the next. While the server cannot
    /// screen it does not go on, so that nothing is passed over: the job is
    /// tried again and ends as a dead letter that starts where it stopped.
    pub async fn backfill_batch(&self, job: Backfill) -> AppResult<()> {
        let batch = job.remaining.unwrap_or(BACKFILL_BATCH).min(BACKFILL_BATCH);
        if batch <= 0 || !self.screening_on() {
            return Ok(());
        }
        let rows: Vec<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {STORED_COLUMNS} FROM media_assets
             WHERE status = ANY($1) AND deleted_at IS NULL AND held_at IS NULL AND withdrawn_at IS NULL AND screening_since IS NULL
               AND kind = ANY($2) AND ($3::uuid IS NULL OR id < $3)
               AND ($4 OR NOT EXISTS (SELECT 1 FROM media_screenings s WHERE s.asset_id = media_assets.id))
             ORDER BY id DESC LIMIT $5"
        )))
        .bind([AssetStatus::ASSET_STATUS_READY, AssetStatus::ASSET_STATUS_PLAYABLE].map(|status| status as i32))
        .bind(
            [
                AssetKind::ASSET_KIND_IMAGE,
                AssetKind::ASSET_KIND_ANIMATION,
                AssetKind::ASSET_KIND_VIDEO,
                AssetKind::ASSET_KIND_FILE,
            ]
            .map(|kind| kind as i32),
        )
        .bind(job.before)
        .bind(job.again)
        .bind(batch)
        .fetch_all(&self.core.db)
        .await?;
        let Some(last) = rows.last().map(|row| row.id) else {
            tracing::info!("the screening backfill is through");
            return Ok(());
        };
        for row in rows.iter().filter(|row| has_pictures(row.asset_purpose(), row.asset_kind(), &row.content_type)) {
            match self.screen(row).await {
                Err(error) if error.reason == UNREADABLE => {
                    tracing::warn!(asset_id = %row.id, %error, "the backfill skips an upload it cannot read");
                }
                screened => screened?,
            }
        }
        let next =
            Backfill { before: Some(last), remaining: job.remaining.map(|left| left - rows.len() as i64), ..job };
        tracing::info!(looked_at = rows.len(), remaining = ?next.remaining, "screening backfill");
        self.enqueue_batch(&next).await
    }

    /// The housekeeping of screening, the job `media.screening` of every minute: queues again
    /// what waits, finishes interrupted moves, and lets everything go when
    /// screening was switched off.
    pub async fn sweep_screening(&self) -> AppResult<()> {
        let core = &self.core;
        let mut turns = Turns::new("sweeping the screening");
        if !self.screening_on() {
            let waiting: Vec<Uuid> = sqlx::query_scalar(
                "UPDATE media_assets SET screening_since = NULL WHERE screening_since IS NOT NULL AND deleted_at IS NULL RETURNING id",
            )
            .fetch_all(&core.db)
            .await?;
            for asset_id in waiting {
                let went = async {
                    crate::remote::looked_at(core, asset_id).await?;
                    super::publish_now(core, asset_id, false).await
                };
                turns.took(asset_id, went.await);
            }
        }
        let went = each(
            "moving the objects of a held or released upload",
            |after| placement::misplaced(core, after, SWEEP_BATCH),
            |asset_id| *asset_id,
            |asset_id| placement::place(core, asset_id),
        );
        turns.took("objects out of place", went.await);
        let went = each(
            "moving what a stopped job wrote for a held upload",
            |after| placement::left_behind(core, after, SWEEP_BATCH),
            |asset_id| *asset_id,
            |asset_id| placement::place_again(core, asset_id),
        );
        turns.took("objects left behind", went.await);
        let went = each(
            "publishing a screened upload",
            |after| super::unpublished(core, after, SWEEP_BATCH),
            |asset_id| *asset_id,
            |asset_id| super::publish_now(core, asset_id, false),
        );
        turns.took("unpublished uploads", went.await);
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM media_assets
             WHERE screening_since IS NOT NULL AND deleted_at IS NULL
               AND COALESCE(screening_queued_at, screening_since - interval '1 day') < now() - make_interval(secs => $1)
             ORDER BY screening_since",
        )
        .bind(QUEUE_AGAIN_AFTER_SECONDS as f64)
        .fetch_all(&core.db)
        .await?;
        for asset_id in due {
            turns.took(asset_id, enqueue_again(core, asset_id).await);
        }
        turns.end()
    }

    /// Says how long the oldest upload has waited for its screening
    /// (`tokuly.media.screening.waiting_age`).
    pub(crate) async fn measure_screening(&self) -> AppResult<()> {
        static WAITING_AGE: LazyLock<Gauge<f64>> = LazyLock::new(|| {
            opentelemetry::global::meter("tokuly")
                .f64_gauge("tokuly.media.screening.waiting_age")
                .with_unit("s")
                .with_description("How long the oldest upload has waited for its screening")
                .build()
        });
        let age: f64 = sqlx::query_scalar(
            "SELECT COALESCE(extract(epoch FROM now() - min(screening_since)), 0)::float8 FROM media_assets
             WHERE screening_since IS NOT NULL AND deleted_at IS NULL",
        )
        .fetch_one(&self.core.db)
        .await?;
        WAITING_AGE.record(age, &[]);
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn frames_are_spread_over_the_whole() {
        assert_eq!(spread(3, 16), [0, 1, 2]);
        assert_eq!(spread(0, 16), [0; 0]);
        let chosen = spread(1080, 120);
        assert_eq!((chosen.len(), chosen[0], chosen[119]), (120, 0, 1071));
    }

    #[test]
    fn one_frame_of_many_does_not_decide() {
        let mut scores = vec![Scores::default(); 9];
        scores[4] = Scores { sexual: 0.9, violence: 0.1 };
        assert_eq!(overall(&scores).sexual, 0.9, "of a few, it does");
        scores.push(Scores { sexual: 0.3, violence: 0.2 });
        assert_eq!(overall(&scores), Scores { sexual: 0.3, violence: 0.1 });
        assert_eq!(overall(&[]), Scores::default());
    }

    #[test]
    fn pictures_are_told_from_other_files() {
        let (chat, report) = (AssetPurpose::ASSET_PURPOSE_CHAT_FILE, AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE);
        assert!(has_pictures(chat, AssetKind::ASSET_KIND_FILE, "image/png"));
        assert!(!has_pictures(chat, AssetKind::ASSET_KIND_FILE, "video/mp4"));
        assert!(has_pictures(report, AssetKind::ASSET_KIND_FILE, "video/mp4"));
        assert!(!has_pictures(report, AssetKind::ASSET_KIND_FILE, "audio/mpeg"));
        assert!(!has_pictures(chat, AssetKind::ASSET_KIND_FILE, "application/zip"));
        assert!(!has_pictures(chat, AssetKind::ASSET_KIND_FILE, recipe::LOTTIE_CONTENT_TYPE));
        assert!(!has_pictures(chat, AssetKind::ASSET_KIND_AUDIO, "audio/mp4"));
    }

    #[test]
    fn a_storyboard_is_cut_into_its_frames() {
        let sheet = RgbImage::from_fn(1600, 900, |x, y| image::Rgb([(x / 160) as u8, (y / 90) as u8, 0]));
        let frame = storyboard_frame(&sheet, 23);
        assert_eq!(frame.dimensions(), (160, 90));
        assert_eq!((frame.get_pixel(0, 0).0, frame.get_pixel(159, 89).0), ([3, 2, 0], [3, 2, 0]));
    }
}
