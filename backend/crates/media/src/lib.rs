//! Uploads, assets, image processing and the video transcoding pipeline.
//!
//! How the pieces fit:
//!
//! ```text
//! client ──CreateUpload──▶ upload ──presigned URLs──▶ object store (private bucket)
//! client ──CompleteUpload─▶ upload: size, checksum, real content type
//!                              │
//!                              ▼
//!                      lifecycle (state machine, events, realtime pushes)
//!                              │ job
//!                              ▼
//!                      process::{image, animation, video, audio, file}
//!                              │ renditions
//!                              ▼
//!                      object store (media bucket, public, revalidated)
//! ```
//!
//! What other domains use:
//! - [`assets`] to resolve asset IDs received from clients ([`assets::require_playable`], [`assets::require_ready`]…);
//! - [`link_preview`] for link metadata in messages and notes (its pictures
//!   are served by [`Media::http_routes`]);
//! - [`remote`] for the pictures, videos and recordings of other servers' posts
//!   and accounts, served by [`Media::http_routes`];
//! - [`create_asset_from_file`] for media the server produces itself;
//! - [`events`] for the payload of `media.asset.*` events.
use std::{
    ops::Deref,
    sync::{Arc, OnceLock},
    time::Duration,
};

use async_trait::async_trait;
use connectrpc::ErrorCode;
use tokuly_core::{
    events::{self as core_events, ConsumeOptions},
    export::DataExporter,
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
    model_calls::ModelHandle,
    prelude::*,
};
use tokuly_proto::{common::SubjectType, media::VideoInfo};

pub mod assets;
pub mod config;
mod copies;
pub mod cutout;
mod dot_lottie;
pub mod events;
mod gate;
mod holders;
mod ingest;
mod janitor;
mod lifecycle;
pub mod link_preview;
mod outside;
mod paced;
mod process;
mod recipe;
pub mod remake;
pub mod remote;
pub mod screening;
mod service;
pub mod shown;
mod store;
pub mod takedown;
pub mod testing;
pub mod text_links;
mod timed;
mod unseal;
mod upload;
mod weights;
mod withdrawing;

pub use config::{MediaConfig, VideoEncoder};
pub use ingest::create_asset_from_file;
pub use janitor::Sweep;
pub use lifecycle::{ProcessAsset, ProcessJob, TranscodeTurn};
pub use link_preview::{Later, Looked, Looks};
pub use process::{
    ProcessError, ProcessResult,
    encode::{EncodeSettings, Hardware, LiveRung, VideoEncoders},
    ffmpeg::{self, Ffmpeg},
    internal_media_url,
};
pub use store::download_url;
pub use withdrawing::{KeptPage, WithdrawKept};

use link_preview::Previews;
use screening::Classifier;
use tokuly_core::egress::Policy;

/// How often each worker says how long the oldest upload has waited for its screening.
const SCREENING_AGE_INTERVAL: Duration = Duration::from_secs(60);

/// How often a process of the media role tidies its scratch space.
const SCRATCH_INTERVAL: Duration = Duration::from_secs(300);

/// Everything that has to happen eventually ([`Media::sweep`]), every five minutes.
struct Janitor;

impl Kind for Janitor {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("media.janitor");
}

/// Looks after the uploads that wait for their screening ([`Media::sweep_screening`]), every minute.
struct Screening;

impl Kind for Screening {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("media.screening");
}

pub struct MediaInner {
    pub core: Core,
    pub cfg: MediaConfig,
    pub(crate) originals: store::OriginalStore,
    /// ffmpeg and ffprobe, and what encodes video (`process::encode`); shared
    /// with the domains that cut and join video themselves ([`Media::ffmpeg`]).
    pub(crate) ffmpeg: Arc<Ffmpeg>,
    pub(crate) previews: Previews,
    pub(crate) streams: remote::Streams,
    /// Requests for files of other servers that are still looked at.
    pub(crate) remote_waiting: link_preview::image_proxy::Waiting,
    /// Uploads with an end that are being read through this process (`timed`).
    pub(crate) paced: paced::Paced,
    /// Animations are decoded into memory frame by frame; processing one at
    /// a time keeps a burst of large GIFs from exhausting the process.
    pub(crate) animation_slot: tokio::sync::Semaphore,
    /// One upload read for its screening at a time (`screening::job`).
    pub(crate) screening_slot: tokio::sync::Semaphore,
    /// "背景を消す": the segmentation model, which the models role runs; `None` when it is off.
    pub(crate) cutout: Option<ModelHandle<cutout::Cutout>>,
    /// The operator's list of known hashes, in the process that compares with it.
    pub(crate) known_hashes: screening::hashes::KnownHashes,
    /// What scores pictures: the server's model, made on first use, or a test's own.
    classifier: OnceLock<Arc<dyn Classifier>>,
}

/// The media domain. Cheap to clone.
#[derive(Clone)]
pub struct Media(Arc<MediaInner>);

impl Deref for Media {
    type Target = MediaInner;

    fn deref(&self) -> &MediaInner {
        &self.0
    }
}

/// The largest upload clients may make for `purpose`, in bytes, by the settings in force now:
/// for a domain that tells its clients before they choose a file. 0 where clients cannot upload.
pub fn max_upload_bytes(core: &Core, purpose: tokuly_proto::media::AssetPurpose) -> i64 {
    let cfg = core.settings.current::<MediaConfig>("media").unwrap_or_default();
    recipe::max_bytes(&cfg, purpose, recipe::ContentClass::Other).unwrap_or_default()
}

impl Media {
    pub fn new(core: Core, cfg: MediaConfig) -> anyhow::Result<Self> {
        cfg.validate()?;
        let policy = Policy { allow_loopback: cfg.link_preview_allow_loopback };
        let previews = Previews::new(policy, core.cfg.public_url())?;
        let streams = remote::Streams::new(policy)?;
        let ffmpeg = Arc::new(Ffmpeg::new(
            cfg.ffmpeg_path.clone(),
            cfg.ffprobe_path.clone(),
            cfg.ffmpeg_threads,
            cfg.encode_settings(),
        ));
        core.content_tables.register(&[("media_assets", "media_assets")]);
        core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_UPLOAD);
        core.exporters.register(Arc::new(MediaExport { core: core.clone() }));
        let originals = store::OriginalStore::new(&core.cfg);
        let cutout = cutout::Cutout::new(&cfg, core.cfg.model_policy()).map(|cutout| core.models.register(cutout));
        let media = Self(Arc::new(MediaInner {
            core,
            cfg,
            originals,
            ffmpeg,
            previews,
            streams,
            remote_waiting: link_preview::image_proxy::Waiting::new(remote::WAITING, remote::WAITING_PER_CLIENT),
            paced: Default::default(),
            animation_slot: tokio::sync::Semaphore::new(1),
            screening_slot: tokio::sync::Semaphore::new(1),
            cutout,
            known_hashes: Default::default(),
            classifier: OnceLock::new(),
        }));
        media.register_jobs();
        media.register_screening_jobs();
        media.register_remote_jobs();
        Ok(media)
    }

    /// The server's ffmpeg: the one way to run it, and to encode video, for
    /// every domain (live's clips and archives, the covers of shorts).
    pub fn ffmpeg(&self) -> Arc<Ffmpeg> {
        self.ffmpeg.clone()
    }

    /// What a clip of a stored video is cut from: no larger than a clip is kept
    /// (`TOKULY_MEDIA_MAX_CLIP_RESOLUTION`), since the cut goes through the
    /// ladder again. `None` when nothing of it plays.
    pub fn cut_source(&self, info: &VideoInfo) -> Option<assets::CutSource> {
        assets::CutSource::of(info, self.live().max_clip_resolution)
    }

    /// The subject of `picture`, as the mask `CutOutSubject` returns, for
    /// `user_id`: a model run on the GPU (or seconds of CPU), so a few a
    /// minute, which is what an editor needs, whichever service asks.
    pub async fn cut_out(&self, user_id: Uuid, picture: Vec<u8>) -> AppResult<Vec<u8>> {
        self.core.cache.rate_limit(limits::MEDIA_CUTOUT, user_id, 20, Duration::from_secs(60)).await?;
        // What is no picture is said here, whether or not the model can be asked.
        cutout::check(&picture)?;
        let cutout = self.cutout.as_ref().ok_or_else(cutout::unavailable)?;
        cutout.call(picture).await.map_err(|error| match error.code {
            // The picture's fault (it cannot be read).
            ErrorCode::InvalidArgument => error,
            // Busy, slow, gone or failed (logged where it happened): the editors cut by colour.
            _ => cutout::unavailable(),
        })
    }

    /// Has `classifier` score pictures instead of the server's own model. For
    /// tests, before anything is screened.
    pub fn set_classifier(&self, classifier: Arc<dyn Classifier>) {
        let _ = self.classifier.set(classifier);
    }

    pub(crate) fn classifier(&self) -> Arc<dyn Classifier> {
        self.classifier
            .get_or_init(|| Arc::new(screening::model::OnnxClassifier::new(&self.cfg, self.core.cfg.model_policy())))
            .clone()
    }

    /// The settings in force now. The upload and transcoding limits are
    /// read through this, so a change in the staff console applies without
    /// a restart (they are the live `[media]` keys of the server's settings).
    /// Without registered settings (tests) it is the configuration given to [`Media::new`].
    pub fn live(&self) -> Arc<MediaConfig> {
        self.core.settings.current::<MediaConfig>("media").unwrap_or_else(|| Arc::new(self.cfg.clone()))
    }

    /// Registers this domain's RPC service on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::media::MediaServiceExt;
        MediaServiceExt::register(Arc::new(self.clone()), router)
    }

    /// The plain HTTP routes of this domain: the pictures of link previews
    /// (`link_preview::image_proxy`), what other servers have to show
    /// (`remote`), and uploads with an end (`timed`). Mount them inside the auth layer, which
    /// tells them the client's address.
    pub fn http_routes(&self) -> axum::Router {
        link_preview::image_proxy::routes(self.clone())
            .merge(link_preview::card_image::routes(self.clone()))
            .merge(remote::routes(self.clone()))
            .merge(timed::routes(self.clone()))
    }

    /// Finds out which encoder encodes video, by trial encodes, and logs it
    /// once. For the processes that encode, when they start; otherwise the
    /// first encode does it.
    pub fn find_video_encoder(&self) {
        let ffmpeg = self.ffmpeg.clone();
        tokio::spawn(async move {
            ffmpeg.video_encoders().await;
        });
    }

    /// Removes what killed processes left in the scratch space, now and every
    /// few minutes ([`Media::sweep_scratch`]). For the processes that have it:
    /// those of the media role.
    pub fn keep_scratch_tidy(&self) {
        let media = self.clone();
        // A loop and no job: each process has a disk of its own.
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(SCRATCH_INTERVAL);
            loop {
                tokio::select! {
                    _ = media.core.shutdown.cancelled() => break,
                    _ = tick.tick() => match media.sweep_scratch().await {
                        Ok(0) => {}
                        Ok(removed) => tracing::info!(removed, "abandoned scratch directories removed"),
                        Err(e) => tracing::error!(error = %e, "sweeping the scratch space failed"),
                    },
                }
            }
        });
    }

    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    fn register_jobs(&self) {
        let media = self.clone();
        // Again after success, or twice at once: one run has the asset (`lifecycle::begin_attempt`).
        self.core.jobs.serve(ProcessAsset, serve_options(self.cfg.image_concurrency), move |job: ProcessJob| {
            let media = media.clone();
            async move { media.run_job(job).await }
        });

        let media = self.clone();
        // Again after success, or twice at once: one run stores the file (`lifecycle::mark_uploaded`).
        self.core.jobs.serve(
            unseal::Unseal,
            serve_options(self.cfg.image_concurrency),
            move |job: unseal::UnsealJob| {
                let media = media.clone();
                async move { media.unseal(job).await }
            },
        );

        let media = self.clone();
        // The same; a turn too many finds no video to transcode.
        self.core.jobs.serve(TranscodeTurn, serve_options(self.cfg.video_concurrency), move |_: ProcessJob| {
            let media = media.clone();
            async move { media.run_transcode_turn().await.map(drop) }
        });

        let media = self.clone();
        // Again after success: what is gone is gone.
        self.core.jobs.serve(remake::OldRenditions, ServeOptions::default(), move |job: remake::Replaced| {
            let media = media.clone();
            async move { media.remove_replaced(job).await }
        });

        let media = self.clone();
        // Again after success: what is gone is gone, what was queued again has a claim to lose.
        self.core.jobs.every(Janitor, Schedule::EveryMinutes(5, 0), move || {
            let media = media.clone();
            async move {
                let sweep = media.sweep().await?;
                if sweep != Sweep::default() {
                    tracing::info!(?sweep, "media janitor");
                }
                Ok(())
            }
        });

        let media = self.clone();
        // Again after success: an upload that was queued is not due, one that was moved is in its place.
        self.core.jobs.every(Screening, Schedule::EveryMinutes(1, 0), move || {
            let media = media.clone();
            async move { media.sweep_screening().await }
        });

        let media = self.clone();
        // Again after success: the link was looked up.
        let options = ServeOptions { concurrency: 8, time_limit: Duration::from_secs(120) };
        self.core.jobs.serve(text_links::LookUp, options, move |job: text_links::LookUpJob| {
            let media = media.clone();
            async move { text_links::look(&media.core, &media.previews, job).await }
        });

        let core = self.core.clone();
        // Again after success: a text has one waiting job.
        self.core.jobs.every(text_links::Sweep, Schedule::EveryMinutes(5, 1), move || {
            let core = core.clone();
            async move { text_links::sweep(&core).await.map(drop) }
        });

        let media = self.clone();
        // Again after success: it goes on from where it was.
        self.core.jobs.every(text_links::Walk, Schedule::EveryMinutes(1, 0), move || {
            let media = media.clone();
            async move { text_links::walk(&media.core, &media.previews).await.map(drop) }
        });

        let media = self.clone();
        // Again after success: what was withdrawn is not found again. A page of long videos takes a while.
        let options = ServeOptions { concurrency: 1, time_limit: Duration::from_secs(6 * 3600) };
        self.core.jobs.serve(WithdrawKept, options, move |page: KeptPage| {
            let media = media.clone();
            async move { media.withdraw_kept(page).await }
        });
    }

    /// Handles what moves an upload: that it was held or withdrawn, and a moderator's
    /// decision about it. Public so tests can feed events directly.
    pub async fn on_hold_event(&self, event: core_events::Event) -> AppResult<()> {
        if event.topic == events::ASSET_HOLD_CHANGED {
            let asset_id = event.data::<events::AssetRef>()?.asset_id;
            // Deleted content that nothing keeps: its files are not put away, they go.
            if lifecycle::delete_if_over(&self.core, asset_id).await? {
                return Ok(());
            }
            screening::placement::place(&self.core, asset_id).await?;
            // Given back before its second step was done: that is made now.
            return lifecycle::enqueue_rest(&self.core, asset_id).await;
        }
        if matches!(event.topic.as_str(), tokuly_core::takedown::RESTORED_TOPIC | tokuly_core::takedown::EXPUNGED_TOPIC)
        {
            let ended: tokuly_core::takedown::Restored = event.data()?;
            let upload = (ended.subject_type == SubjectType::SUBJECT_TYPE_UPLOAD as i32).then_some(ended.subject_id);
            return if event.topic == tokuly_core::takedown::RESTORED_TOPIC {
                takedown::put_back(&self.core, ended.action_id, upload).await
            } else {
                takedown::expunge(&self.core, ended.action_id, upload).await
            };
        }
        let decided: events::Decided = event.data()?;
        if decided.subject_type != SubjectType::SUBJECT_TYPE_UPLOAD as i32 {
            return Ok(());
        }
        if event.topic == events::CONTENT_REMOVED {
            lifecycle::delete(&self.core, decided.subject_id, None).await.map(drop)
        } else {
            screening::release(&self.core, decided.subject_id).await
        }
    }

    /// Starts the event consumers and the measurement of what waits for its
    /// screening. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let media = self.clone();
        tokio::spawn(async move {
            let handler = media.clone();
            core_events::consume(
                media.core.bus.clone(),
                "media-holds",
                &[
                    events::ASSET_HOLD_CHANGED,
                    events::CONTENT_REMOVED,
                    events::CONTENT_RELEASED,
                    tokuly_core::takedown::RESTORED_TOPIC,
                    tokuly_core::takedown::EXPUNGED_TOPIC,
                ],
                // A long video is thousands of objects to move.
                ConsumeOptions { time_limit: Duration::from_secs(10 * 60), ..Default::default() },
                media.core.shutdown.clone(),
                move |event| {
                    let media = handler.clone();
                    async move { media.on_hold_event(event).await }
                },
            )
            .await;
        });

        let media = self.clone();
        tokio::spawn(async move {
            // A loop and no job: a gauge keeps what its process measured last, so every process has to.
            let mut tick = tokio::time::interval(SCREENING_AGE_INTERVAL);
            tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                tokio::select! {
                    _ = media.core.shutdown.cancelled() => break,
                    _ = tick.tick() => if let Err(e) = media.measure_screening().await {
                        tracing::error!(error = %e, "measuring how long screenings wait failed");
                    },
                }
            }
        });

        let media = self.clone();
        tokio::spawn(async move {
            let handler = media.clone();
            core_events::consume(
                media.core.bus.clone(),
                "media-user-deleted",
                &["identity.user.deleted"],
                // Removing a heavy user's objects takes a while.
                ConsumeOptions { time_limit: Duration::from_secs(30 * 60), ..Default::default() },
                media.core.shutdown.clone(),
                move |event| {
                    let media = handler.clone();
                    async move { media.on_user_deleted(event).await }
                },
            )
            .await;
        });
    }

    /// Processes one asset right here instead of waiting for a worker, both
    /// steps of a short video included, and returns once it is READY or FAILED
    /// (or waits for its screening). Meant for tests and tooling; a
    /// queued job for the same asset later finds nothing left to do.
    pub async fn process_now(&self, asset_id: Uuid) -> AppResult<()> {
        self.process_unclaimed(asset_id).await?;
        // Nothing to do unless that was the first step of two.
        self.process_unclaimed(asset_id).await.map(drop)
    }

    /// Takes one turn on the transcoder right here, the way a
    /// `media.transcode` job does: transcodes the waiting video that is
    /// fairest to go next (round-robin across owners, within
    /// `TOKULY_MEDIA_TRANSCODES_PER_ACCOUNT`) and returns its ID, or `None`
    /// when no video may start. Meant for tests and tooling.
    pub async fn transcode_next(&self) -> AppResult<Option<Uuid>> {
        self.run_transcode_turn().await
    }
}

/// How the jobs that run ffmpeg are done. A film takes many hours, and each run
/// of ffmpeg has a limit that goes by its length: this one is only a last resort.
fn serve_options(concurrency: usize) -> ServeOptions {
    ServeOptions { concurrency: concurrency.max(1), time_limit: Duration::from_secs(7 * 24 * 3600) }
}

/// The media section of a personal data export: what the user uploaded.
struct MediaExport {
    core: Core,
}

#[async_trait]
impl DataExporter for MediaExport {
    fn name(&self) -> &'static str {
        "media"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let rows: Vec<(Uuid, i32, i32, i32, String, i64, String, String, chrono::DateTime<chrono::Utc>)> =
            sqlx::query_as(
                "SELECT id, purpose, kind, status, content_type, size_bytes, file_name, url, created_at
             FROM media_assets WHERE owner_id = $1 AND deleted_at IS NULL AND withdrawn_at IS NULL AND taken_down_by IS NULL ORDER BY id",
            )
            .bind(user_id)
            .fetch_all(&self.core.db)
            .await?;
        let assets: Vec<serde_json::Value> = rows
            .into_iter()
            .map(|(id, purpose, kind, status, content_type, size_bytes, file_name, url, created_at)| {
                serde_json::json!({
                    "id": id,
                    "purpose": purpose,
                    "kind": kind,
                    "status": status,
                    "content_type": content_type,
                    "size_bytes": size_bytes,
                    "file_name": file_name,
                    "url": url,
                    "created_at": created_at.to_rfc3339(),
                })
            })
            .collect();
        Ok(serde_json::json!({ "assets": assets }))
    }
}
