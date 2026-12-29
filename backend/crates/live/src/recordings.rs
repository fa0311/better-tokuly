//! Recordings: what the media server writes to disk, the archive made from
//! it, and keeping the disk tidy.
//!
//! MediaMTX records every published stream as fragmented MP4 into
//! `<TOKULY_LIVE_RECORDINGS_DIR>/live/<short_id>/<unix seconds>-<microseconds>.mp4`
//! (`recordPath: …/%path/%s-%f`): one folder per stream, one file per
//! segment, named after the moment the segment starts. The directory is
//! shared with the worker and media roles, which
//!
//! - **archives**: when a stream ends with `auto_archive`, the
//!   `live.archive` job joins the segments from the moment the stream went
//!   on air (stream copy, no re-encode), stores the result as a media asset
//!   (`ASSET_PURPOSE_LIVE_ARCHIVE`), creates the video on the channel
//!   (`tokuly_video::videos::check_new`), linked to the stream in the same
//!   transaction, and deletes the segments;
//! - **cuts clips** of a stream on air out of them ([`crate::clips`]);
//! - **sweeps** ([`Live::sweep_recordings`]): recordings of streams that
//!   are gone, that will not be archived or whose archive exists are
//!   deleted, unless a clip is still to be cut from them; a stream on air that will not be archived keeps only its DVR
//!   window; failed archives are kept for `recordings_max_age_hours` so
//!   they can be retried, then dropped. The same sweep erases deleted
//!   streams whose retention period is over and finishes gifts whose
//!   payment was interrupted.
//!
//! Working files live in `<recordings dir>/.work/`, on the same volume as
//! the recordings: an archive can be many gigabytes.
use std::{
    path::{Path, PathBuf},
    time::{Duration, SystemTime},
};

use tokuly_core::{
    adults_only,
    ids::Ref,
    jobs::{self, EnqueueOptions, Turns},
    prelude::*,
};
use tokuly_media::{
    assets,
    ffmpeg::{self, Args},
};
use tokuly_proto::{
    common::{SubjectType, Visibility},
    media::AssetPurpose,
    video::VideoOrigin,
};
use tokuly_video::{
    access::Viewer,
    videos::{self, NewVideo, Stage},
};

use crate::{
    Live, LiveConfig, clips,
    events::{Archive, ArchiveJob},
    streams::{self, ARCHIVE_FAILED, ARCHIVE_NONE, ARCHIVE_PENDING, ARCHIVE_PROCESSING, ARCHIVE_READY, StreamRow},
};

/// Longest an archive may take to assemble.
const ARCHIVE_TIMEOUT: Duration = Duration::from_secs(4 * 3600);
/// The last part of a recording reaches the disk about this long after the
/// encoder stopped.
const FLUSH_SECONDS: i64 = 3;
/// How often an attempt says that it is still at it ([`ArchiveClaim`]).
const ARCHIVE_HEARTBEAT: Duration = Duration::from_secs(20);
/// An attempt that has not said so for this long is over: its process died or
/// was stopped. Another may begin.
const ARCHIVE_CLAIM_SECONDS: i64 = 90;
/// An archive in PENDING or PROCESSING this long without news is queued again.
const ARCHIVE_STUCK_MINUTES: i32 = 15;
/// A clip still PROCESSING after this long has failed.
const CLIP_STUCK_MINUTES: i32 = 30;
/// Slack on top of what must be kept when trimming segments.
const TRIM_SLACK: Duration = Duration::from_secs(120);

/// One recorded segment.
#[derive(Debug, Clone, PartialEq)]
pub struct Segment {
    pub path: PathBuf,
    /// When the segment starts.
    pub start: Time,
}

/// What a sweep did.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct Sweep {
    pub removed_recordings: u32,
    pub trimmed_segments: u32,
    pub requeued_archives: u32,
    pub failed_clips: u32,
    /// Deleted streams whose retention period is over.
    pub erased_streams: u32,
    /// Gifts whose interrupted payment was finished.
    pub settled_gifts: u32,
}

/// The folder a stream is recorded into.
pub fn dir_of(cfg: &LiveConfig, short_id: &str) -> PathBuf {
    Path::new(&cfg.recordings_dir).join("live").join(short_id)
}

/// A folder for working files.
pub fn work_dir(cfg: &LiveConfig, name: &str) -> PathBuf {
    Path::new(&cfg.recordings_dir).join(".work").join(name)
}

/// The start time in a segment's file name (`<unix seconds>-<microseconds>.mp4`).
pub fn segment_start(file_name: &str) -> Option<Time> {
    let stem = file_name.strip_suffix(".mp4")?;
    let (seconds, micros) = stem.split_once('-')?;
    let seconds: i64 = seconds.parse().ok()?;
    let micros: u32 = micros.parse().ok()?;
    (micros < 1_000_000).then(|| chrono::DateTime::from_timestamp(seconds, micros * 1000)).flatten()
}

/// The recorded segments of a stream, oldest first (none when nothing was
/// recorded or the directory cannot be read).
pub async fn segments(cfg: &LiveConfig, short_id: &str) -> Vec<Segment> {
    let mut found = Vec::new();
    let Ok(mut entries) = tokio::fs::read_dir(dir_of(cfg, short_id)).await else { return found };
    while let Ok(Some(entry)) = entries.next_entry().await {
        if let Some(start) = entry.file_name().to_str().and_then(segment_start) {
            found.push(Segment { path: entry.path(), start });
        }
    }
    found.sort_by_key(|segment| segment.start);
    found
}

/// Deletes the recording of a stream. Missing folders are fine.
pub async fn remove(cfg: &LiveConfig, short_id: &str) {
    if short_id.is_empty() || !short_id.bytes().all(|b| b.is_ascii_alphanumeric()) {
        return;
    }
    let dir = dir_of(cfg, short_id);
    match tokio::fs::remove_dir_all(&dir).await {
        Ok(()) => {}
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => tracing::warn!(dir = %dir.display(), %error, "could not delete a recording"),
    }
}

async fn remove_work_dir(dir: &Path) {
    if let Err(error) = tokio::fs::remove_dir_all(dir).await
        && error.kind() != std::io::ErrorKind::NotFound
    {
        tracing::warn!(dir = %dir.display(), %error, "could not delete working files");
    }
}

fn io_error(context: &str, error: std::io::Error) -> AppError {
    AppError::internal(anyhow::anyhow!("{context}: {error}"))
}

/// The part of each segment that belongs to `[from, to]`, as the lines of
/// an ffmpeg concat list. `durations` are the segments' lengths in seconds.
/// Returns the lines and the seconds they cover.
pub fn concat_list(segments: &[Segment], durations: &[f64], from: Time, to: Time) -> (Vec<String>, f64) {
    let mut lines = vec!["ffconcat version 1.0".to_owned()];
    let mut covered = 0.0;
    for (segment, duration) in segments.iter().zip(durations) {
        let end = segment.start + chrono::Duration::milliseconds((duration * 1000.0) as i64);
        if end <= from || segment.start >= to {
            continue;
        }
        lines.push(ffmpeg::concat_entry(&segment.path));
        let skip = (from - segment.start).num_milliseconds() as f64 / 1000.0;
        if skip > 0.0 {
            lines.push(format!("inpoint {skip:.3}"));
        }
        if end > to {
            lines.push(format!("outpoint {:.3}", (to - segment.start).num_milliseconds() as f64 / 1000.0));
        }
        covered += (end.min(to) - segment.start.max(from)).num_milliseconds() as f64 / 1000.0;
    }
    (lines, covered)
}

/// What the page of a stream says about its archive.
pub(crate) struct ArchiveShown {
    pub status: i32,
    /// Short ID of the video, once `viewer` can watch it there.
    pub video_id: String,
    pub error: String,
}

/// The archive of `stream` as `viewer` finds it. The stream knows how the
/// recording became a video; from there on the video is asked, so that an
/// archive is READY exactly while its page plays.
pub(crate) async fn archive_for(core: &Core, viewer: &Viewer, stream: &StreamRow) -> AppResult<ArchiveShown> {
    let shown = |status, error: &str| ArchiveShown { status, video_id: String::new(), error: error.to_owned() };
    let Some(video_id) = stream.archive_video_id else {
        return Ok(shown(stream.archive_status, &stream.archive_error));
    };
    let Some(video) = videos::find_by_id(core, video_id).await? else { return Ok(shown(ARCHIVE_NONE, "")) };
    Ok(match videos::stage_for(core, viewer, &video).await? {
        Stage::Plays => ArchiveShown { status: ARCHIVE_READY, video_id: video.short_id, error: String::new() },
        Stage::Preparing => shown(ARCHIVE_PROCESSING, ""),
        Stage::Failed => shown(ARCHIVE_FAILED, &video.processing_error),
        Stage::Withheld => shown(ARCHIVE_NONE, ""),
    })
}

/// The hold of one attempt on a stream: `archive_changed_at` as this attempt
/// last wrote it. Everything an attempt writes to the stream asks for that
/// value, so one that stood still until its claim lapsed, and wakes up beside
/// the one that took over, changes nothing and stops.
struct ArchiveClaim {
    stream_id: Uuid,
    since: Time,
}

/// Why an attempt did not get to its end.
enum Stopped {
    /// The stream is not this attempt's any more.
    Lost,
    Failed(AppError),
}

impl From<AppError> for Stopped {
    fn from(error: AppError) -> Self {
        Self::Failed(error)
    }
}

impl From<sqlx::Error> for Stopped {
    fn from(error: sqlx::Error) -> Self {
        Self::Failed(error.into())
    }
}

impl ArchiveClaim {
    /// `None` when there is nothing to do, or another attempt is at it.
    async fn take(core: &Core, stream_id: Uuid) -> AppResult<Option<Self>> {
        let since: Option<Time> = sqlx::query_scalar(
            "UPDATE live_streams SET archive_status = $2, archive_error = '', archive_changed_at = now()
             WHERE id = $1 AND archive_video_id IS NULL AND deleted_at IS NULL
               AND NOT (archive_status = $2 AND archive_changed_at >= now() - make_interval(secs => $3))
             RETURNING archive_changed_at",
        )
        .bind(stream_id)
        .bind(ARCHIVE_PROCESSING)
        .bind(ARCHIVE_CLAIM_SECONDS as f64)
        .fetch_optional(&core.db)
        .await?;
        Ok(since.map(|since| Self { stream_id, since }))
    }

    async fn renew(&mut self, core: &Core) -> Result<(), Stopped> {
        let renewed: Option<Time> = sqlx::query_scalar(
            "UPDATE live_streams SET archive_changed_at = now()
             WHERE id = $1 AND archive_status = $2 AND archive_changed_at = $3 RETURNING archive_changed_at",
        )
        .bind(self.stream_id)
        .bind(ARCHIVE_PROCESSING)
        .bind(self.since)
        .fetch_optional(&core.db)
        .await?;
        self.since = renewed.ok_or(Stopped::Lost)?;
        Ok(())
    }

    /// Runs `work`, the long part of an attempt, and says all the while that it
    /// is being done. Stops it when the claim is lost.
    async fn keep_during<T>(&mut self, core: &Core, work: impl Future<Output = AppResult<T>>) -> Result<T, Stopped> {
        tokio::pin!(work);
        loop {
            tokio::select! {
                done = &mut work => return Ok(done?),
                () = tokio::time::sleep(ARCHIVE_HEARTBEAT) => {}
            }
            let stream_id = self.stream_id;
            let renewal = self.renew(core);
            tokio::pin!(renewal);
            // The work goes on meanwhile. Should it end first, the renewal is waited for: it changes the row.
            let (done, renewed) = tokio::select! {
                renewed = &mut renewal => (None, renewed),
                done = &mut work => (Some(done), renewal.await),
            };
            match renewed {
                Err(Stopped::Lost) => return Err(Stopped::Lost),
                Err(Stopped::Failed(error)) => {
                    tracing::warn!(%stream_id, %error, "could not say that a stream is being archived");
                }
                Ok(()) => {}
            }
            if let Some(done) = done {
                return Ok(done?);
            }
        }
    }

    /// Ends the attempt without a video.
    async fn end(&self, core: &Core, status: i32, why: &str) -> AppResult<bool> {
        let ended = sqlx::query(
            "UPDATE live_streams SET archive_status = $3, archive_error = $4, archive_changed_at = now()
             WHERE id = $1 AND archive_changed_at = $2 AND archive_video_id IS NULL AND deleted_at IS NULL",
        )
        .bind(self.stream_id)
        .bind(self.since)
        .bind(status)
        .bind(why)
        .execute(&core.db)
        .await?;
        Ok(ended.rows_affected() == 1)
    }
}

impl Live {
    /// Handles one `live.archive` job: turns the recording of an ended
    /// stream into a video on its channel. Safe to run again: it picks up
    /// where an earlier attempt stopped and does nothing once the video
    /// exists.
    pub async fn archive(&self, job: ArchiveJob) -> AppResult<()> {
        let core = &self.core;
        let Some(stream) = streams::find_by_id(core, job.stream_id).await? else { return Ok(()) };
        if let Some(video_id) = stream.archive_video_id {
            // The attempt that made the video may have stopped right after it.
            return self.finish_archive(&stream, video_id).await;
        }
        let wanted = matches!(stream.archive_status, ARCHIVE_PENDING | ARCHIVE_PROCESSING | ARCHIVE_FAILED);
        if !stream.is_ended() || !wanted {
            return Ok(());
        }
        // One attempt at a time per stream, even if the job runs twice. An attempt that finished
        // since the stream was read, or a deletion, leaves nothing to do.
        let Some(mut claim) = ArchiveClaim::take(core, stream.id).await? else {
            return self.come_back_to_archive(stream.id).await;
        };
        let result = match self.run_archive(&stream, &mut claim).await {
            Ok(()) => Ok(()),
            Err(Stopped::Lost) => {
                tracing::warn!(stream_id = %stream.id, "an attempt to archive a stream stops: it is not its any more");
                return self.come_back_to_archive(stream.id).await;
            }
            Err(Stopped::Failed(error)) => {
                tracing::error!(stream_id = %stream.id, %error, "archiving a stream failed");
                let why: String = error.to_string().chars().take(500).collect();
                // Not once the video exists: the job is tried again and finishes it.
                claim.end(core, ARCHIVE_FAILED, &why).await?;
                Err(error)
            }
        };
        if let Some(updated) = streams::find_by_id(core, stream.id).await? {
            self.push_stream_updated(&updated).await;
        }
        result
    }

    /// For a job that finds another attempt at it: comes back when that one's
    /// claim has lapsed, in case its process was stopped.
    async fn come_back_to_archive(&self, stream_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let lapses: Option<Time> = sqlx::query_scalar(
            "SELECT archive_changed_at + make_interval(secs => $3) FROM live_streams
             WHERE id = $1 AND archive_status = $2 AND archive_video_id IS NULL AND deleted_at IS NULL",
        )
        .bind(stream_id)
        .bind(ARCHIVE_PROCESSING)
        .bind(ARCHIVE_CLAIM_SECONDS as f64)
        .fetch_optional(&mut *tx)
        .await?;
        if lapses.is_some() {
            jobs::enqueue(&mut tx, Archive, &ArchiveJob { stream_id }, EnqueueOptions { run_at: lapses }).await?;
            tx.commit().await?;
        }
        Ok(())
    }

    /// Assembles the recording and stores it. `None`: there is none.
    async fn store_recording(&self, stream: &StreamRow) -> AppResult<Option<Uuid>> {
        // What an attempt left that did not get to its end goes, also from under one that stood
        // still and was taken for dead: each writes, and tidies up, in a directory of its own.
        let of_stream = work_dir(&self.cfg, &stream.id.to_string());
        remove_work_dir(&of_stream).await;
        let mine = of_stream.join(new_id().to_string());
        let stored = async {
            let Some(file) = self.assemble_recording(stream, &mine).await? else {
                return Ok(None);
            };
            tokuly_media::create_asset_from_file(
                &self.core,
                stream.owner_id,
                AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE,
                &file,
                &format!("{}.mp4", stream.short_id),
            )
            .await
            .map(|asset| Some(asset.id))
        }
        .await;
        remove_work_dir(&mine).await;
        // Fails while another attempt has files there.
        let _ = tokio::fs::remove_dir(&of_stream).await;
        stored
    }

    async fn run_archive(&self, stream: &StreamRow, claim: &mut ArchiveClaim) -> Result<(), Stopped> {
        let core = &self.core;
        // The upload of an earlier attempt is reused.
        let existing = match stream.archive_asset_id {
            Some(asset_id) => assets::find(core, asset_id).await?.map(|asset| asset.id),
            None => None,
        };
        let asset_id = match existing {
            Some(asset_id) => asset_id,
            None => {
                let Some(asset_id) = claim.keep_during(core, self.store_recording(stream)).await? else {
                    // The encoder never sent anything worth keeping.
                    if claim.end(core, ARCHIVE_NONE, "nothing was recorded").await? {
                        remove(&self.cfg, &stream.short_id).await;
                    }
                    return Ok(());
                };
                let kept = sqlx::query(
                    "UPDATE live_streams SET archive_asset_id = $2 WHERE id = $1 AND archive_changed_at = $3",
                )
                .bind(stream.id)
                .bind(asset_id)
                .bind(claim.since)
                .execute(&core.db)
                .await?
                .rows_affected()
                    == 1;
                if !kept {
                    assets::delete(core, asset_id, None).await?;
                    return Err(Stopped::Lost);
                }
                asset_id
            }
        };

        // Assembling and uploading took a while. The stream is read again:
        // one that was deleted meanwhile must not come back as a video, and
        // the video gets the stream's title and visibility as they are now.
        let Some(stream) = streams::find_by_id(core, stream.id).await? else {
            assets::delete(core, asset_id, None).await?;
            return Ok(());
        };
        let stream = &stream;

        let visibility = buffa::EnumValue::<Visibility>::from(stream.visibility)
            .as_known()
            .unwrap_or(Visibility::VISIBILITY_PRIVATE);
        // The stream's thumbnail becomes the video's, if it is still there.
        let thumbnail_asset_id = match stream.thumbnail_asset_id {
            Some(id) => assets::require_image_json(core, id, stream.owner_id, &[AssetPurpose::ASSET_PURPOSE_THUMBNAIL])
                .await
                .is_ok()
                .then_some(id),
            None => None,
        };
        let video = videos::check_new(
            core,
            NewVideo {
                description: stream.description.clone(),
                tags: stream.tags.clone(),
                category: stream.category,
                game: stream.game.clone(),
                visibility,
                circle_id: stream.circle_id,
                adults_only: stream.adults_only,
                // Subscribers were told when the stream went on air.
                notify_subscribers: false,
                thumbnail_asset_id,
                origin: VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE,
                origin_id: Some(stream.id),
                publish: true,
                ..NewVideo::new(stream.channel_id, asset_id, stream.title.clone())
            },
        )
        .await?;

        // The video and the stream's link to it are written together, so neither is ever there
        // without the other. The stream's row is locked first: from here on it is deleted either
        // before (no video is made) or after (the deletion finds the link).
        let mut tx = core.db.begin().await?;
        let Some(locked) = streams::lock(&mut tx, stream.id).await? else {
            drop(tx);
            // Deleted. A video that exists all the same keeps its upload.
            let kept = streams::find_with_deleted(core, &Ref::Id(stream.id)).await?;
            if kept.is_none_or(|stream| stream.archive_video_id.is_none()) {
                assets::delete(core, asset_id, None).await?;
            }
            return Ok(());
        };
        if locked.archive_video_id.is_some() {
            return Ok(()); // Another attempt was faster.
        }
        // The video was prepared from the row read above. An edit since then (a narrower audience,
        // say) must not be lost: the job is tried again and reads it.
        if locked.updated_at != stream.updated_at || locked.adults_only != stream.adults_only {
            return Err(AppError::internal(anyhow::anyhow!("the stream was edited while its archive was made")).into());
        }
        let video_id = video.insert_in(core, &mut tx).await?;
        if locked.adults_only_by_staff {
            let (marks, kind) = (tokuly_video::subjects::MARKS, SubjectType::SUBJECT_TYPE_VIDEO);
            adults_only::mark_by_staff(&mut tx, marks, kind, video_id, true).await?;
        }
        sqlx::query(
            "UPDATE live_streams SET archive_status = $2, archive_video_id = $3, archive_error = '', archive_changed_at = now()
             WHERE id = $1",
        )
        .bind(stream.id)
        .bind(ARCHIVE_READY)
        .bind(video_id)
        .execute(&mut *tx)
        .await?;
        // Clips cut while the stream was on air now also belong to the video.
        sqlx::query(
            "UPDATE live_clips SET video_id = $2
             WHERE id IN (SELECT id FROM live_clips WHERE stream_id = $1 AND video_id IS NULL ORDER BY id FOR UPDATE)",
        )
        .bind(stream.id)
        .bind(video_id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(self.finish_archive(stream, video_id).await?)
    }

    /// What is left once the archive video exists. Safe to run again.
    async fn finish_archive(&self, stream: &StreamRow, video_id: Uuid) -> AppResult<()> {
        videos::catch_up_created(&self.core, video_id).await?;
        remove(&self.cfg, &stream.short_id).await;
        Ok(())
    }

    /// Joins the recorded segments of a stream, from the moment it went on
    /// air to its end, into one MP4 in `work`. `None` when nothing (worth
    /// keeping) was recorded.
    async fn assemble_recording(&self, stream: &StreamRow, work: &Path) -> AppResult<Option<PathBuf>> {
        let (Some(from), Some(to)) = (stream.started_at, stream.ended_at) else { return Ok(None) };
        // Give the media server a moment to finish the last segment.
        let settle = (to + chrono::Duration::seconds(FLUSH_SECONDS) - now()).num_milliseconds();
        if settle > 0 {
            tokio::time::sleep(Duration::from_millis(settle as u64)).await;
        }
        let found = segments(&self.cfg, &stream.short_id).await;
        let mut usable = Vec::new();
        let mut durations = Vec::new();
        for segment in found {
            match self.media.ffmpeg().duration_of(&segment.path.to_string_lossy()).await {
                Ok(duration) if duration > 0.0 => {
                    usable.push(segment);
                    durations.push(duration);
                }
                Ok(_) => {}
                Err(error) => {
                    tracing::warn!(segment = %segment.path.display(), %error, "skipping an unreadable recording segment")
                }
            }
        }
        let (lines, covered) = concat_list(&usable, &durations, from, to);
        if covered < 0.5 {
            return Ok(None);
        }
        tokio::fs::create_dir_all(work).await.map_err(|e| io_error("cannot create the archive work directory", e))?;
        let list = work.join("segments.txt");
        tokio::fs::write(&list, lines.join("\n") + "\n")
            .await
            .map_err(|e| io_error("cannot write the segment list", e))?;
        let out = work.join("archive.mp4");
        let args = Args::new()
            .args(["-f", "concat", "-safe", "0", "-i"])
            .arg(&list)
            .args(["-c", "copy", "-movflags", "+faststart"])
            .arg(&out);
        self.media.ffmpeg().run_plain(args, ARCHIVE_TIMEOUT).await?;
        Ok(Some(out))
    }

    /// Keeps the recordings directory tidy and the archive and clip jobs
    /// honest (see the module documentation). Runs every few minutes.
    pub async fn sweep_recordings(&self) -> AppResult<Sweep> {
        let core = &self.core;
        let cfg = &self.cfg;
        let mut sweep = Sweep::default();
        let mut turns = Turns::new("sweeping the recordings");

        if let Ok(mut entries) = tokio::fs::read_dir(Path::new(&cfg.recordings_dir).join("live")).await {
            while let Ok(Some(entry)) = entries.next_entry().await {
                let Some(short_id) = entry.file_name().to_str().map(str::to_owned) else { continue };
                if streams::short_id_of_path(&streams::media_path(&short_id)).is_none() {
                    continue;
                }
                turns.took(&short_id, self.sweep_recording(&short_id, &mut sweep).await);
            }
        }

        // Working files nobody came back for.
        if let Ok(mut entries) = tokio::fs::read_dir(Path::new(&cfg.recordings_dir).join(".work")).await {
            while let Ok(Some(entry)) = entries.next_entry().await {
                let stale = entry
                    .metadata()
                    .await
                    .ok()
                    .and_then(|meta| meta.modified().ok())
                    .and_then(|modified| SystemTime::now().duration_since(modified).ok())
                    .is_some_and(|age| age > Duration::from_secs(86_400));
                if stale {
                    remove_work_dir(&entry.path()).await;
                }
            }
        }

        // Archives whose job was given up on.
        let stuck: AppResult<Vec<(Uuid, Option<Time>)>> = sqlx::query_as(
            "SELECT id, ended_at FROM live_streams
             WHERE archive_status IN (2, 3) AND deleted_at IS NULL AND archive_changed_at < now() - make_interval(mins => $1)",
        )
        .bind(ARCHIVE_STUCK_MINUTES)
        .fetch_all(&core.db)
        .await
        .map_err(AppError::from);
        for (stream_id, ended_at) in turns.took("looking for stuck archives", stuck).unwrap_or_default() {
            let went = self.requeue_archive(stream_id, ended_at).await;
            sweep.requeued_archives += u32::from(turns.took(stream_id, went).is_some());
        }

        let failed = self.fail_stuck_clips(CLIP_STUCK_MINUTES).await;
        sweep.failed_clips = turns.took("clips that are stuck", failed).unwrap_or(0) as u32;
        let erased = streams::purge_deleted(core, cfg.deleted_retention_days).await;
        sweep.erased_streams = turns.took("deleted streams", erased).unwrap_or(0) as u32;
        let settled = self.settle_unfinished_gifts().await;
        sweep.settled_gifts = turns.took("unfinished gifts", settled).unwrap_or(0) as u32;
        turns.end().map(|()| sweep)
    }

    /// Removes what is not needed any more of one stream's recording.
    async fn sweep_recording(&self, short_id: &str, sweep: &mut Sweep) -> AppResult<()> {
        let cfg = &self.cfg;
        let max_age = chrono::Duration::hours(cfg.recordings_max_age_hours);
        let stream = streams::find(&self.core, &tokuly_core::ids::Ref::Short(short_id.to_owned())).await?;
        // The media role cuts the clips and may be away while this runs. Bounded:
        // a clip that waits too long fails below.
        if let Some(stream) = &stream
            && clips::waiting_for_recording(&self.core, stream.id).await?
        {
            return Ok(());
        }
        let drop_all = match &stream {
            None => true,
            Some(stream) if stream.is_ended() => {
                let ended = stream.ended_at.unwrap_or(stream.updated_at);
                match stream.archive_status {
                    ARCHIVE_PENDING | ARCHIVE_PROCESSING => false,
                    // Kept for a while so the archive can be retried.
                    ARCHIVE_FAILED => ended + max_age < now(),
                    _ => ended + chrono::Duration::seconds(60) < now(),
                }
            }
            Some(_) => false,
        };
        if drop_all {
            remove(cfg, short_id).await;
            sweep.removed_recordings += 1;
            return Ok(());
        }
        // Not over: a stream that will not be archived keeps only
        // what rewinding needs; nothing is kept past the maximum age.
        let Some(stream) = stream.filter(|stream| !stream.is_ended()) else { return Ok(()) };
        let keep = if stream.auto_archive {
            Duration::from_secs(cfg.recordings_max_age_hours as u64 * 3600)
        } else if stream.dvr_enabled {
            Duration::from_secs(cfg.dvr_window_seconds as u64) + TRIM_SLACK
        } else {
            TRIM_SLACK
        };
        for segment in segments(cfg, short_id).await {
            let age = tokio::fs::metadata(&segment.path)
                .await
                .ok()
                .and_then(|meta| meta.modified().ok())
                .and_then(|modified| SystemTime::now().duration_since(modified).ok());
            if age.is_some_and(|age| age > keep) && tokio::fs::remove_file(&segment.path).await.is_ok() {
                sweep.trimmed_segments += 1;
            }
        }
        Ok(())
    }

    /// Queues the archive of a stream again.
    async fn requeue_archive(&self, stream_id: Uuid, ended_at: Option<Time>) -> AppResult<()> {
        // As PENDING: it is nobody's any more. Due since the stream ended: one that is only
        // behind long archives keeps its place.
        let mut tx = self.core.db.begin().await?;
        sqlx::query("UPDATE live_streams SET archive_status = $2, archive_changed_at = now() WHERE id = $1 AND archive_status IN (2, 3)")
            .bind(stream_id)
            .bind(ARCHIVE_PENDING)
            .execute(&mut *tx)
            .await?;
        jobs::enqueue(&mut tx, Archive, &ArchiveJob { stream_id }, EnqueueOptions { run_at: ended_at }).await?;
        tx.commit().await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(seconds: i64) -> Time {
        chrono::DateTime::from_timestamp(1_800_000_000 + seconds, 0).unwrap()
    }

    #[test]
    fn segment_names_carry_their_start_time() {
        let start = segment_start("1795307619-871082.mp4").unwrap();
        assert_eq!(start.timestamp(), 1_795_307_619);
        assert_eq!(start.timestamp_subsec_micros(), 871_082);
        for name in ["1795307619.mp4", "x-1.mp4", "1795307619-871082.ts", "1795307619-9999999.mp4", "segments.txt", ""]
        {
            assert!(segment_start(name).is_none(), "{name}");
        }
    }

    #[test]
    fn recordings_live_under_the_configured_directory() {
        let cfg = LiveConfig { recordings_dir: "/rec".into(), ..Default::default() };
        assert_eq!(dir_of(&cfg, "abcDEF12345"), PathBuf::from("/rec/live/abcDEF12345"));
        assert_eq!(work_dir(&cfg, "x"), PathBuf::from("/rec/.work/x"));
    }

    #[test]
    fn the_archive_covers_the_time_on_air_only() {
        let segments = vec![
            Segment { path: "/rec/live/a/0.mp4".into(), start: at(0) },
            Segment { path: "/rec/live/a/1.mp4".into(), start: at(600) },
            Segment { path: "/rec/live/a/2.mp4".into(), start: at(1300) },
        ];
        let durations = [600.0, 600.0, 100.0];
        // The encoder connected at 0 (preview); on air from 30 to 1350.
        let (lines, covered) = concat_list(&segments, &durations, at(30), at(1350));
        assert_eq!(
            lines,
            vec![
                "ffconcat version 1.0",
                "file '/rec/live/a/0.mp4'",
                "inpoint 30.000",
                "file '/rec/live/a/1.mp4'",
                "file '/rec/live/a/2.mp4'",
                "outpoint 50.000",
            ]
        );
        // 570 s + 600 s + 50 s; the 100 s gap between the second and third segment is not media.
        assert!((covered - 1220.0).abs() < 0.001);
        // A stream that went on air after everything recorded has nothing to archive.
        let (lines, covered) = concat_list(&segments, &durations, at(2000), at(2100));
        assert_eq!((lines.len(), covered), (1, 0.0));
    }
}
