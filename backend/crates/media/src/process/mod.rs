//! Turning a stored upload into something servable.
//!
//! One job per asset ([`lifecycle::ProcessJob`]) runs the recipe of the
//! asset's kind:
//!
//! | kind | module | result |
//! |---|---|---|
//! | image / animation | [`image`], [`animation`] | WebP variants, ThumbHash, dominant colour |
//! | video | [`video`] | HLS ladder, poster, storyboard, preview, MP4 |
//! | audio | [`audio`] | AAC + Opus, waveform |
//! | file | [`file`] | checksum check; dotLottie stamps are published |
//!
//! A recipe fails in one of three ways ([`ProcessError`]), and the
//! difference decides what happens next: a rejected upload becomes FAILED at
//! once, infrastructure trouble is retried, and a cancelled job (the asset
//! was deleted meanwhile) just cleans up after itself.
//!
//! A short video takes two jobs (`lifecycle`: PLAYABLE); the second,
//! [`Media::work_on_rest`], can fail only in the sense that it is not done.
use std::{
    path::PathBuf,
    sync::Mutex,
    time::{Duration, Instant},
};

use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::media::{AssetKind, AssetStatus};

use crate::{
    Media,
    assets::AssetRow,
    lifecycle::{self, MAX_ATTEMPTS, ProcessJob, Processed},
    recipe, store,
    upload::checksum_deferred,
};

pub mod animation;
pub mod audio;
pub mod encode;
pub mod ffmpeg;
pub mod file;
pub mod hls;
pub mod image;
pub mod image_job;
mod join;
pub mod ladder;
pub(crate) mod look;
pub mod storyboard;
pub mod video;

pub use join::internal_media_url;

/// Why a processing recipe stopped.
#[derive(Debug)]
pub enum ProcessError {
    /// The upload itself is the problem (corrupt, wrong content, too big to
    /// decode). Retrying cannot help; `reason` is shown to the client.
    Rejected { reason: &'static str, detail: String },
    /// Something around us failed (storage, database, a missing binary).
    Transient(AppError),
    /// The asset was deleted, or another worker finished it.
    Cancelled,
}

impl ProcessError {
    pub fn rejected(reason: &'static str, detail: impl Into<String>) -> Self {
        Self::Rejected { reason, detail: detail.into() }
    }

    pub fn transient(error: impl std::fmt::Display) -> Self {
        Self::Transient(AppError::internal(anyhow::anyhow!("{error}")))
    }
}

impl ProcessError {
    /// For callers outside the processing recipes, which only know
    /// [`AppError`]: every kind is an internal error to them.
    pub fn into_app_error(self) -> AppError {
        match self {
            Self::Transient(error) => error,
            Self::Rejected { reason, detail } => AppError::internal(anyhow::anyhow!("{reason}: {detail}")),
            Self::Cancelled => AppError::internal(anyhow::anyhow!("the work was cancelled")),
        }
    }
}

impl From<AppError> for ProcessError {
    fn from(error: AppError) -> Self {
        Self::Transient(error)
    }
}

impl From<std::io::Error> for ProcessError {
    fn from(error: std::io::Error) -> Self {
        Self::transient(format!("media scratch i/o: {error}"))
    }
}

pub type ProcessResult<T> = Result<T, ProcessError>;

/// Runs CPU-heavy work off the async threads. A panic in the work (a decoder
/// bug on a hostile file) is reported as a rejected upload, not a crash.
pub(crate) async fn blocking<T, F>(work: F) -> ProcessResult<T>
where
    T: Send + 'static,
    F: FnOnce() -> ProcessResult<T> + Send + 'static,
{
    match tokio::task::spawn_blocking(work).await {
        Ok(result) => result,
        Err(e) if e.is_panic() => Err(ProcessError::rejected("CORRUPT_MEDIA", "the decoder panicked")),
        Err(e) => Err(ProcessError::transient(format!("blocking task: {e}"))),
    }
}

/// Reports processing progress of one asset, throttled so that a chatty
/// source (ffmpeg emits progress twice a second) does not flood the database
/// and the realtime bus.
pub struct Progress {
    core: Core,
    /// As this job claimed it.
    asset: AssetRow,
    /// Last reported percent and when it was reported.
    last: Mutex<(i32, Instant)>,
    /// Of a job that makes room for uploads: the limits that say which could
    /// start (`lifecycle::upload_waits`).
    yields: Option<(i64, i64)>,
}

/// What the name of a job's scratch directory starts with; the asset's ID follows.
const SCRATCH_PREFIX: &str = "tokuly-media-";

/// Well past a missed heartbeat: a job that is running keeps its files.
const SCRATCH_ABANDONED_AFTER_SECONDS: i64 = 600;

const PROGRESS_MIN_INTERVAL: Duration = Duration::from_secs(1);

impl Progress {
    /// From here on a remake only stores what it made, which it finishes.
    const KEEPS_ON_FROM: i32 = 80;

    pub fn new(core: &Core, asset: &AssetRow) -> Self {
        Self { core: core.clone(), asset: asset.clone(), last: Mutex::new((-1, Instant::now())), yields: None }
    }

    /// The progress of a remake, which is also cancelled when an upload waits
    /// for a transcoder and none is free.
    pub(crate) fn of_remake(core: &Core, asset: &AssetRow, per_account: i64, long_at_once: i64) -> Self {
        Self { yields: Some((per_account, long_at_once)), ..Self::new(core, asset) }
    }

    /// Records `percent`. Fails with [`ProcessError::Cancelled`] when the
    /// asset is no longer being processed, which is how a running recipe
    /// learns that its asset was deleted.
    pub async fn set(&self, percent: i32) -> ProcessResult<()> {
        let percent = percent.clamp(0, 99);
        {
            let mut last = self.last.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
            let (last_percent, last_at) = *last;
            if last_percent >= 0 && last_at.elapsed() < PROGRESS_MIN_INTERVAL {
                return Ok(());
            }
            // A video that is shown already can be withheld at any moment, and what is
            // written after that lies in the public bucket until the job stops: a second
            // step and a remake ask every time, also when they got no further.
            if percent <= last_percent && !self.asset.is_playable() {
                return Ok(());
            }
            *last = (percent.max(last_percent), Instant::now());
        }
        if let Some((per_account, long_at_once)) = self.yields
            && percent < Self::KEEPS_ON_FROM
            && lifecycle::upload_waits(&self.core, per_account, long_at_once).await?
        {
            return Err(ProcessError::Cancelled);
        }
        self.report(percent).await
    }

    /// Fails like [`Self::set`] when the job has nothing to do any more, asked
    /// right now: before what must not happen to an asset someone else finished.
    pub async fn still_wanted(&self) -> ProcessResult<()> {
        self.report(0).await
    }

    /// What came of a step. One that failed because its asset was deleted under
    /// it (what it reads is gone then) has nothing to try again.
    pub(crate) async fn ended<T>(&self, result: ProcessResult<T>) -> ProcessResult<T> {
        if matches!(result, Err(ProcessError::Transient(_)))
            && let Err(ProcessError::Cancelled) = self.report(0).await
        {
            return Err(ProcessError::Cancelled);
        }
        result
    }

    async fn report(&self, percent: i32) -> ProcessResult<()> {
        if lifecycle::report_progress(&self.core, &self.asset, percent).await? {
            Ok(())
        } else {
            Err(ProcessError::Cancelled)
        }
    }

    /// Records a position within a stage that spans `from..to` percent.
    pub async fn within(&self, from: i32, to: i32, fraction: f64) -> ProcessResult<()> {
        let fraction = if fraction.is_finite() { fraction.clamp(0.0, 1.0) } else { 0.0 };
        self.set(from + ((to - from) as f64 * fraction) as i32).await
    }
}

/// Renews the job's claim on its asset while it runs, so duplicates stay
/// away and the janitor can tell a slow job from a dead one. When it is
/// dropped, so is the claim if the job still has it: one cut short because its
/// process is told to stop goes on in another at once, not when the claim lapses.
pub(crate) struct Heartbeat {
    core: Core,
    asset: AssetRow,
    beats: tokio::task::JoinHandle<()>,
}

impl Heartbeat {
    pub(crate) fn start(core: &Core, asset: &AssetRow) -> Self {
        let mine = (core.clone(), asset.clone());
        let beats = tokio::spawn(async move {
            let (core, asset) = mine;
            let mut tick = tokio::time::interval(Duration::from_secs(lifecycle::HEARTBEAT_SECONDS));
            tick.tick().await; // the first tick fires immediately
            loop {
                tick.tick().await;
                if let Err(e) = lifecycle::heartbeat(&core, &asset).await {
                    tracing::warn!(asset_id = %asset.id, error = %e, "asset heartbeat failed");
                }
            }
        });
        Self { core: core.clone(), asset: asset.clone(), beats }
    }
}

impl Drop for Heartbeat {
    fn drop(&mut self) {
        self.beats.abort();
        let (core, asset) = (self.core.clone(), self.asset.clone());
        self.core.jobs.give_back(async move {
            if let Err(e) = lifecycle::release(&core, &asset).await {
                tracing::warn!(asset_id = %asset.id, error = %e, "a claim could not be given back; it lapses");
            }
        });
    }
}

/// What went wrong around an asset is tried again as often as the asset allows,
/// whatever kind of error it is: the job must not end sooner.
pub(crate) fn again(error: AppError) -> AppError {
    if error.is_permanent() { AppError::internal(anyhow::anyhow!("{error}")) } else { error }
}

impl Media {
    /// Handles one `media.process` job. Returns `Err` only when the job should be
    /// retried; every final outcome (READY, FAILED, nothing to do) is `Ok`.
    pub(crate) async fn run_job(&self, job: ProcessJob) -> AppResult<()> {
        if self.process_unclaimed(job.asset_id).await? {
            return Ok(());
        }
        lifecycle::come_back_for(&self.core, job.asset_id).await
    }

    /// Does the next step of an asset. `false` when there is nothing to do: it
    /// is finished, failed, deleted, or another run has it.
    pub(crate) async fn process_unclaimed(&self, asset_id: Uuid) -> AppResult<bool> {
        let Some(asset) = lifecycle::begin_attempt(&self.core, asset_id).await? else { return Ok(false) };
        self.work_on(asset).await.map(|()| true)
    }

    /// Handles one `media.transcode` job: a turn on the transcoder, spent on
    /// whichever video is fairest to transcode next
    /// ([`lifecycle::claim_next_transcode`]), not necessarily the one whose
    /// arrival queued the job. Returns the asset it worked on.
    pub(crate) async fn run_transcode_turn(&self) -> AppResult<Option<Uuid>> {
        let core = &self.core;
        let live = self.live();
        let next = lifecycle::claim_next_transcode(core, live.transcodes_per_account, live.long_transcodes).await?;
        let Some(asset) = next else {
            // Nothing may start now. A video held back by its owner's limit, or
            // by the long ones', gets the turn queued when a transcode ends.
            lifecycle::queue_turns_for_claims(core).await?;
            return Ok(None);
        };
        let result = self.work_on(asset.clone()).await;
        // A turn that found every waiting owner at their limit was spent on
        // nothing: give the next one a turn now that a slot is free.
        if lifecycle::transcodes_waiting(core).await? {
            lifecycle::enqueue_transcode_turn(core, &asset).await?;
        }
        result.map(|()| Some(asset.id))
    }

    /// Processes an asset this worker has claimed.
    async fn work_on(&self, asset: AssetRow) -> AppResult<()> {
        let core = &self.core;
        if asset.has_status(AssetStatus::ASSET_STATUS_PLAYABLE) {
            return self.work_on_rest(asset).await;
        }
        if asset.is_ready() {
            return self.work_on_remake(asset).await;
        }
        if asset.attempts > MAX_ATTEMPTS {
            tracing::error!(asset_id = %asset.id, attempts = asset.attempts, "asset gave up after repeated processing failures");
            lifecycle::fail(core, asset.id, "PROCESSING_FAILED").await?;
            return Ok(());
        }
        let _heartbeat = Heartbeat::start(core, &asset);
        let started = Instant::now();
        let progress = Progress::new(core, &asset);
        let made = self.done_in_place(&asset, self.process(&asset, &progress).await).await;
        match progress.ended(made).await {
            Ok(processed) => {
                if lifecycle::finish(core, &asset, processed, self.screening_on()).await?.is_none() {
                    // Deleted while we were working: take our output with us.
                    self.discard_output(&asset).await;
                } else {
                    tracing::info!(asset_id = %asset.id, kind = asset.kind, elapsed_ms = started.elapsed().as_millis() as u64, "asset processed");
                }
                Ok(())
            }
            Err(ProcessError::Rejected { reason, detail }) => {
                tracing::info!(asset_id = %asset.id, reason, detail, "asset rejected");
                lifecycle::fail(core, asset.id, reason).await?;
                Ok(())
            }
            Err(ProcessError::Cancelled) => {
                self.discard_output(&asset).await;
                Ok(())
            }
            Err(ProcessError::Transient(error)) if asset.attempts >= MAX_ATTEMPTS => {
                tracing::error!(asset_id = %asset.id, error = %error, "asset processing failed permanently");
                self.discard_output(&asset).await;
                lifecycle::fail(core, asset.id, "PROCESSING_FAILED").await?;
                Ok(())
            }
            Err(ProcessError::Transient(error)) => {
                self.discard_output(&asset).await;
                // Free the claim so the retry can take the asset.
                lifecycle::release(core, &asset).await?;
                Err(again(error))
            }
        }
    }

    /// Makes what a PLAYABLE video still lacks. Nothing in here takes away
    /// what plays: a failure is tried again, and after the last one the asset
    /// stays as it is ([`lifecycle::give_up_rest`]).
    async fn work_on_rest(&self, asset: AssetRow) -> AppResult<()> {
        let core = &self.core;
        let give_up = async |why: String| -> AppResult<()> {
            tracing::error!(asset_id = %asset.id, attempts = asset.attempts, why, "a video keeps only its first rendition");
            self.discard_output(&asset).await;
            if lifecycle::give_up_rest(core, &asset).await?.is_none() {
                self.leave_rest(&asset).await?;
            }
            Ok(())
        };
        if asset.attempts > MAX_ATTEMPTS {
            return give_up("its processing ended with the process each time".to_owned()).await;
        }
        let _heartbeat = Heartbeat::start(core, &asset);
        let started = Instant::now();
        let progress = Progress::new(core, &asset);
        let made = self.done_in_place(&asset, self.process_video_rest(&asset, &progress).await).await;
        match progress.ended(made).await {
            Ok(processed) => {
                if lifecycle::complete_rest(core, &asset, processed).await?.is_none() {
                    self.leave_rest(&asset).await?;
                } else {
                    tracing::info!(asset_id = %asset.id, elapsed_ms = started.elapsed().as_millis() as u64, "asset complete");
                }
                Ok(())
            }
            Err(ProcessError::Cancelled) => self.leave_rest(&asset).await,
            Err(ProcessError::Rejected { reason, detail }) => give_up(format!("{reason}: {detail}")).await,
            Err(ProcessError::Transient(error)) if asset.attempts >= MAX_ATTEMPTS => give_up(error.to_string()).await,
            Err(ProcessError::Transient(error)) => {
                // Held or deleted meanwhile, nobody comes back for what this try wrote.
                self.discard_output(&asset).await;
                lifecycle::release(core, &asset).await?;
                Err(again(error))
            }
        }
    }

    /// What a step `made`, once it lies where the asset's other objects are: an
    /// upload may be put away while a job works on it, and the job goes on when
    /// it is only one with an end (`crate::timed`).
    async fn done_in_place(&self, asset: &AssetRow, made: ProcessResult<Processed>) -> ProcessResult<Processed> {
        let processed = made?;
        crate::screening::placement::take_along(&self.core, asset.id).await?;
        Ok(processed)
    }

    /// Ends a second step whose asset was deleted or held while it ran: what it
    /// wrote goes where the asset's other objects went. One that was held and
    /// given back meanwhile is done again from the start.
    async fn leave_rest(&self, asset: &AssetRow) -> AppResult<()> {
        self.discard_output(asset).await;
        lifecycle::restart_rest(&self.core, asset).await
    }

    /// Removes whatever a job wrote for an asset that was deleted while it
    /// ran: the delete's own purge may have run before our last write.
    pub(crate) async fn discard_output(&self, asset: &AssetRow) {
        match crate::assets::load(&self.core, asset.id).await {
            Ok(None) => {
                if let Err(e) = lifecycle::remove_objects(&self.core, asset).await {
                    tracing::warn!(asset_id = %asset.id, error = %e, "could not remove the output of a cancelled job");
                }
            }
            // Still there: finished or being retried by another worker, which owns the output.
            // What is put away must not lie in the public bucket again, though.
            Ok(Some(row)) if row.is_put_away() => {
                if let Err(e) = crate::screening::placement::place_again(&self.core, row.id).await {
                    tracing::warn!(asset_id = %row.id, error = %e, "the janitor moves what a late job wrote for an upload that was put away");
                }
            }
            // Narrowed meanwhile: what lies at its old place is for nobody.
            Ok(Some(_)) => {
                if let Err(e) = crate::screening::placement::leave_old_place(&self.core, asset).await {
                    tracing::warn!(asset_id = %asset.id, error = %e, "what a job wrote at the old place of an upload is deleted later");
                }
            }
            Err(e) => tracing::warn!(asset_id = %asset.id, error = %e, "could not check a cancelled job's asset"),
        }
    }

    async fn process(&self, asset: &AssetRow, progress: &Progress) -> ProcessResult<Processed> {
        if asset.owner_id.is_none() {
            return self.process_remote(asset, progress).await;
        }
        match asset.asset_kind() {
            AssetKind::ASSET_KIND_IMAGE | AssetKind::ASSET_KIND_ANIMATION => self.process_image(asset, progress).await,
            AssetKind::ASSET_KIND_VIDEO => self.process_video(asset, progress).await,
            AssetKind::ASSET_KIND_AUDIO => self.process_audio(asset, progress).await,
            AssetKind::ASSET_KIND_FILE => self.process_file(asset).await,
            AssetKind::ASSET_KIND_UNSPECIFIED => {
                Err(ProcessError::rejected("UNSUPPORTED_CONTENT", "asset has no kind"))
            }
        }
    }

    /// Refuses a recording longer than its purpose takes
    /// ([`recipe::max_duration_seconds`]).
    pub(crate) fn check_duration(&self, asset: &AssetRow, duration: f64) -> ProcessResult<()> {
        if recipe::too_long(&self.live(), asset.asset_purpose(), duration) {
            return Err(ProcessError::rejected("MEDIA_TOO_LONG", format!("{duration:.0} s")));
        }
        Ok(())
    }

    /// Books a video's minutes on its owner's daily transcoding budget
    /// (`TOKULY_MEDIA_DAILY_TRANSCODE_MINUTES`) before the transcode starts.
    /// Media the server produces itself (live archives and clips) is bounded
    /// by the domain that makes it and is not counted.
    ///
    /// `weight` is what a minute of the full ladder counts for
    /// (`ladder::weight`). Returns whether that fits the budget; `false` is a
    /// video that fits only when its ladder stops at 1080p, booked as such.
    pub(crate) async fn reserve_transcode(&self, asset: &AssetRow, duration: f64, weight: f64) -> ProcessResult<bool> {
        let Some(budget) = self.live().daily_transcode_seconds() else { return Ok(true) };
        if asset.is_server_made() || lifecycle::book_transcode(&self.core, asset, duration * weight, budget).await? {
            return Ok(true);
        }
        if weight > 1.0 && lifecycle::book_transcode(&self.core, asset, duration, budget).await? {
            return Ok(false);
        }
        Err(ProcessError::rejected("DAILY_TRANSCODE_LIMIT_EXCEEDED", format!("{duration:.0} s over the daily budget")))
    }

    /// A scratch directory for the job on `asset_id`, removed when dropped
    /// (and by [`Media::sweep_scratch`] when the process was killed).
    pub(crate) fn scratch_dir(&self, asset_id: Uuid) -> ProcessResult<tempfile::TempDir> {
        let prefix = format!("{SCRATCH_PREFIX}{asset_id}-");
        let mut builder = tempfile::Builder::new();
        builder.prefix(&prefix);
        let dir = match &self.cfg.work_dir {
            Some(root) => {
                std::fs::create_dir_all(root)?;
                builder.tempdir_in(root)?
            }
            None => builder.tempdir()?,
        };
        Ok(dir)
    }

    /// Removes the scratch directories of jobs whose process was killed (out
    /// of memory, a crash) and could not clean up: those of assets nobody
    /// has worked on for [`SCRATCH_ABANDONED_AFTER_SECONDS`]. Only in a
    /// directory of our own (`TOKULY_MEDIA_WORK_DIR`): the system's temporary
    /// directory may be shared with a server on another database.
    pub async fn sweep_scratch(&self) -> AppResult<u32> {
        let io = |e: std::io::Error| AppError::internal(anyhow::anyhow!("media scratch i/o: {e}"));
        let Some(root) = &self.cfg.work_dir else { return Ok(0) };
        let mut entries = match tokio::fs::read_dir(root).await {
            Ok(entries) => entries,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(0),
            Err(e) => return Err(io(e)),
        };
        let mut removed = 0;
        while let Some(entry) = entries.next_entry().await.map_err(io)? {
            let name = entry.file_name();
            let asset_id = name
                .to_str()
                .and_then(|name| name.strip_prefix(SCRATCH_PREFIX)?.get(..36))
                .and_then(|id| id.parse::<Uuid>().ok());
            let Some(asset_id) = asset_id else { continue };
            if lifecycle::worked_on_within(&self.core, asset_id, SCRATCH_ABANDONED_AFTER_SECONDS).await? {
                continue;
            }
            match tokio::fs::remove_dir_all(entry.path()).await {
                Ok(()) => removed += 1,
                // The job ended meanwhile and removed it itself.
                Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
                Err(e) => {
                    tracing::warn!(dir = %entry.path().display(), error = %e, "could not remove abandoned scratch files")
                }
            }
        }
        Ok(removed)
    }

    /// Downloads the original into `dir` and, when the client supplied a
    /// checksum that was too expensive to verify at upload time, verifies it.
    pub(crate) async fn fetch_original(&self, asset: &AssetRow, dir: &std::path::Path) -> ProcessResult<PathBuf> {
        let path = dir.join("source");
        let downloaded = self.core.storage.download(Bucket::Private, &asset.original_key, &path).await?;
        if downloaded as i64 != asset.size_bytes {
            return Err(ProcessError::rejected(
                "SIZE_MISMATCH",
                format!("stored {downloaded} bytes, expected {}", asset.size_bytes),
            ));
        }
        if checksum_deferred(asset) {
            let file = path.clone();
            let actual = blocking(move || Ok(store::sha256_file(&file)?)).await?;
            if actual != asset.sha256 {
                return Err(ProcessError::rejected("CHECKSUM_MISMATCH", "sha256 differs from the one announced"));
            }
        }
        Ok(path)
    }
}
