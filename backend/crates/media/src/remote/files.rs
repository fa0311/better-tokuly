//! The pictures and videos of other servers as assets, so that there is one way
//! to be looked at, withheld, brought before a moderator and removed: that of
//! uploads (`crate::screening`).
//!
//! ```text
//! take ──▶ media_remote_files + asset (nobody's, PROCESSING)
//!              │ job: fetched through the egress guard
//!              ▼
//!          renditions ──▶ waits for screening ──▶ READY ──▶ served by the routes of `super`
//! ```
//!
//! - **A picture** is stored re-encoded at the size it is shown at, and what
//!   was looked at is what is served.
//! - **A video** is not stored: it is read once, for its poster and the frames
//!   screening looks at, and goes on being streamed from its server
//!   (`super`), as long as it has the length it had then. Its file is kept
//!   only while a case about it is open, for the moderators.
//! - Everybody who follows its author may see it, so its audience is open: what
//!   an upload's score means for a public note, it means here.
//! - An address is asked for once, whoever looks. What came of it is forgotten
//!   after a time ([`expire`]) and asked for again when somebody looks; not what
//!   there is, or was, a case about, so that a decision stands.
//! - It goes with what showed it ([`let_go`]): a post that was deleted, an
//!   account that is gone.
//!
//! Other servers decide how much they send, so what it may take up here has an
//! end that does not depend on them: [`WAITING_FOR_SCREENING`], [`FILES_KEPT`]
//! and [`VIDEO_BYTES_KEPT`]. Nothing is refused over them; it takes longer, or is
//! asked for again.
use std::{path::Path, time::Duration};

use futures::StreamExt as _;
use sha2::{Digest as _, Sha256};
use sqlx::{PgConnection, Postgres, Transaction};
use tokio::io::AsyncWriteExt as _;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind as Job, Retries, ServeOptions, Turns},
    prelude::*,
    storage::Bucket,
};
use tokuly_proto::media::{AssetKind, AssetPurpose, AssetStatus};
use url::Url;

use super::{Kind, MAX_BYTES, Refused};
use crate::{
    Media,
    assets::{ASSET_COLUMNS, AssetRow},
    holders,
    janitor::each,
    lifecycle::{self, ProcessJob, Processed},
    link_preview::image_proxy::{NoPicture, Origin, origin_of},
    process::{ProcessError, ProcessResult, Progress, blocking, image},
    store,
};

/// What holds these assets while their address is known here, followed by the
/// asset's ID: many are let go of at once.
const HOLDER: &str = "media:remote:";

fn holder(asset_id: Uuid) -> String {
    format!("{HOLDER}{asset_id}")
}

/// How long a picture is kept, and how long it is remembered that a video was
/// looked at (nothing of the video is kept), or that there was nothing.
const PICTURE_SECONDS: i64 = 24 * 3600;
const VIDEO_SECONDS: i64 = 30 * 24 * 3600;
pub(super) const FAILURE_SECONDS: i64 = 30 * 60;

/// Fetches towards one site per minute, whoever asked.
const HOST_PICTURES_PER_MINUTE: u32 = 120;
const HOST_VIDEOS_PER_MINUTE: u32 = 10;
/// A fetch that cannot be done now is tried again after this long.
const LATER_SECONDS: i64 = 60;

/// No more is fetched while this many files of other servers wait for their
/// screening: the rest waits where it costs nothing, as an address.
const WAITING_FOR_SCREENING: i64 = 200;
/// Files kept here at most. They are copies, so beyond it the oldest go early.
const FILES_KEPT: i64 = 50_000;
/// Bytes of videos kept for the moderators at most. Beyond it they have the
/// pictures of a video that screening looked at, and its address.
const VIDEO_BYTES_KEPT: i64 = 10 * 1024 * 1024 * 1024;

/// Fetches and re-encodes a picture. A kind of its own, so that what others
/// post elsewhere does not hold up the uploads here.
struct RemotePicture;

impl Job for RemotePicture {
    type Payload = ProcessJob;
    const KIND: JobKind = JobKind::media("media.remote_picture");
    const RETRIES: Retries = lifecycle::PROCESSING_RETRIES;

    fn key(job: &ProcessJob) -> Option<String> {
        Some(job.asset_id.to_string())
    }
}

/// Reads a video for its frames; apart from the pictures, which take no time.
struct RemoteVideo;

impl Job for RemoteVideo {
    type Payload = ProcessJob;
    const KIND: JobKind = JobKind::media("media.remote_video");
    const RETRIES: Retries = lifecycle::PROCESSING_RETRIES;

    fn key(job: &ProcessJob) -> Option<String> {
        Some(job.asset_id.to_string())
    }
}

const AT_ONCE: usize = 4;
const VIDEOS_AT_ONCE: usize = 1;
const VIDEO_TIME_LIMIT: Duration = Duration::from_secs(2 * 3600);

/// What is known here of a file elsewhere.
pub(super) enum Known {
    /// Nobody asked for it lately.
    Nothing,
    /// It is being fetched or looked at.
    Waiting,
    /// It may be shown; of a video, how long the one is that was looked at.
    Shown(Box<AssetRow>, Option<i64>),
    /// Withheld until a moderator decided.
    Withheld,
    /// There is nothing to show, or it was removed.
    Gone,
    /// Its server could not be asked for this asset's file. It is asked again once
    /// it is not left alone any more, when somebody looks.
    Unreachable(Uuid),
}

fn key_of(kind: Kind, url: &str) -> String {
    format!("{}/{}", kind.segment(), hex::encode(Sha256::digest(url)))
}

/// Has the pictures and videos at these addresses fetched and looked at, unless
/// they were: in the transaction that stores what shows them, so that they are
/// mostly there when somebody looks. Sound has nothing to look at and is
/// passed over.
pub async fn take(tx: &mut Transaction<'_, Postgres>, files: &[(Kind, String)]) -> AppResult<()> {
    // In one order, so that two posts with the same pictures do not wait for each other in a circle.
    let mut files: Vec<_> = files
        .iter()
        .filter(|(kind, _)| *kind != Kind::Audio)
        .map(|(kind, url)| (key_of(*kind, url), *kind, url))
        .collect();
    files.sort_unstable_by(|a, b| a.0.cmp(&b.0));
    files.dedup_by(|a, b| a.0 == b.0);
    for (key, kind, url) in files {
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('media:remote:' || $1, 0))")
            .bind(&key)
            .execute(&mut **tx)
            .await?;
        let known: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM media_remote_files WHERE key = $1)")
            .bind(&key)
            .fetch_one(&mut **tx)
            .await?;
        if known {
            continue;
        }
        let asset_id = new_id();
        // Its kind is told by its bytes, once they are here.
        sqlx::query(
            "INSERT INTO media_assets (id, owner_id, purpose, kind, status, original_key, holder_count)
             VALUES ($1, NULL, $2, $3, $4, $5, 1)",
        )
        .bind(asset_id)
        .bind(AssetPurpose::ASSET_PURPOSE_REMOTE as i32)
        .bind(AssetKind::ASSET_KIND_UNSPECIFIED as i32)
        .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
        .bind(store::original_key(asset_id, ""))
        .execute(&mut **tx)
        .await?;
        sqlx::query("INSERT INTO media_asset_holders (asset_id, holder, open) VALUES ($1, $2, true)")
            .bind(asset_id)
            .bind(holder(asset_id))
            .execute(&mut **tx)
            .await?;
        sqlx::query("INSERT INTO media_remote_files (key, asset_id, kind, url) VALUES ($1, $2, $3, $4)")
            .bind(&key)
            .bind(asset_id)
            .bind(kind.segment())
            .bind(url)
            .execute(&mut **tx)
            .await?;
        enqueue(tx, asset_id, kind, EnqueueOptions::default()).await?;
    }
    Ok(())
}

async fn enqueue(
    tx: &mut Transaction<'_, Postgres>,
    asset_id: Uuid,
    kind: Kind,
    options: EnqueueOptions,
) -> AppResult<()> {
    let job = ProcessJob::of(asset_id);
    match kind {
        Kind::Video => jobs::enqueue(tx, RemoteVideo, &job, options).await,
        _ => jobs::enqueue(tx, RemotePicture, &job, options).await,
    }
}

/// Queues such an asset again.
pub(crate) async fn enqueue_in(
    tx: &mut Transaction<'_, Postgres>,
    row: &AssetRow,
    options: EnqueueOptions,
) -> AppResult<()> {
    match source_of(&mut **tx, row.id).await? {
        Some((kind, _)) => enqueue(tx, row.id, kind, options).await,
        None => Ok(()),
    }
}

/// Which file elsewhere an asset stands for.
async fn source_of(db: impl sqlx::PgExecutor<'_>, asset_id: Uuid) -> AppResult<Option<(Kind, String)>> {
    let found: Option<(String, String)> =
        sqlx::query_as("SELECT kind, url FROM media_remote_files WHERE asset_id = $1")
            .bind(asset_id)
            .fetch_optional(db)
            .await?;
    Ok(found.and_then(|(kind, url)| Some((Kind::parse(&kind)?, url))))
}

/// The address of an asset that is a file of another server.
pub(crate) async fn url_of(core: &Core, row: &AssetRow) -> AppResult<Option<String>> {
    if row.owner_id.is_some() {
        return Ok(None);
    }
    Ok(source_of(&core.db, row.id).await?.map(|(_, url)| url))
}

pub(super) async fn known(core: &Core, kind: Kind, url: &str) -> AppResult<Known> {
    let file: Option<(Uuid, Option<i64>)> =
        sqlx::query_as("SELECT asset_id, total_bytes FROM media_remote_files WHERE key = $1")
            .bind(key_of(kind, url))
            .fetch_optional(&core.db)
            .await?;
    let Some((asset_id, total_bytes)) = file else { return Ok(Known::Nothing) };
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE id = $1 AND deleted_at IS NULL"
    )))
    .bind(asset_id)
    .fetch_optional(&core.db)
    .await?;
    Ok(match row {
        None => Known::Gone,
        Some(row) if row.held => Known::Withheld,
        Some(row) if row.has_status(AssetStatus::ASSET_STATUS_FAILED) && row.error == UNREACHABLE => {
            Known::Unreachable(row.id)
        }
        Some(row) if row.is_withheld() || row.has_status(AssetStatus::ASSET_STATUS_FAILED) => Known::Gone,
        Some(row) if row.is_ready() => Known::Shown(Box::new(row), total_bytes),
        Some(_) => Known::Waiting,
    })
}

/// What showed these files is over: the post was deleted, the account is gone.
/// In the transaction that deletes it. Their assets are withdrawn, like those of
/// deleted content here, and deleted by the janitor; something else that shows
/// the same address asks for it anew.
///
/// One that a moderator removed, or has yet to decide about, keeps its address,
/// so that a removal stands ([`given_back`] ends the wait).
pub async fn let_go(conn: &mut PgConnection, files: &[(Kind, String)]) -> AppResult<()> {
    let keys: Vec<String> = files.iter().map(|(kind, url)| key_of(*kind, url)).collect();
    if keys.is_empty() {
        return Ok(());
    }
    // Locked in one order, so that two that let go of the same files do not wait for each other in a circle.
    let over: Vec<(Uuid, bool)> = sqlx::query_as(
        "SELECT f.asset_id,
                a.deleted_at IS NOT NULL OR a.taken_down_by IS NOT NULL
                OR EXISTS (SELECT 1 FROM media_screenings s
                           WHERE s.asset_id = a.id AND s.case_opened_at IS NOT NULL AND s.decided_at IS NULL)
         FROM media_remote_files f JOIN media_assets a ON a.id = f.asset_id
         WHERE f.key = ANY($1) ORDER BY f.key FOR UPDATE OF f",
    )
    .bind(&keys)
    .fetch_all(&mut *conn)
    .await?;
    let forgotten: Vec<Uuid> = over.iter().filter(|(_, decided_on)| !decided_on).map(|(id, _)| *id).collect();
    sqlx::query("DELETE FROM media_remote_files WHERE asset_id = ANY($1)").bind(&forgotten).execute(&mut *conn).await?;
    let holders: Vec<String> = over.iter().map(|(asset_id, _)| holder(*asset_id)).collect();
    holders::detach_holders(conn, &holders).await?;
    Ok(())
}

/// A moderator let the asset be. If what showed it is over by then
/// ([`let_go`]), nothing is left to remember about its address.
pub(crate) async fn given_back(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM media_remote_files f USING media_assets a
         WHERE a.id = f.asset_id AND a.id = $1 AND a.withdrawn_at IS NOT NULL AND a.taken_down_by IS NULL",
    )
    .bind(asset_id)
    .execute(conn)
    .await?;
    Ok(())
}

/// Lets go of the asset of an address: the next look asks for it anew. A case
/// about it keeps it as evidence.
pub(super) async fn forget(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    sqlx::query("DELETE FROM media_remote_files WHERE asset_id = $1").bind(asset_id).execute(&mut *tx).await?;
    holders::detach(&mut tx, asset_id, &holder(asset_id)).await?;
    tx.commit().await?;
    lifecycle::delete_if_over(core, asset_id).await?;
    Ok(())
}

/// The file at the address of a video is not the one that was looked at.
pub(super) async fn changed(core: &Core, asset_id: Uuid) -> AppResult<()> {
    forget(core, asset_id).await
}

/// Forgets what was taken long enough ago, and removes the rows of what is
/// gone: unlike uploads, nothing refers to them. Returns how many were
/// forgotten. What there is or was a case about stays: removed, its address
/// shows nothing for good; given back, nobody decides twice. Beyond
/// [`FILES_KEPT`] the oldest go before their time.
pub(crate) async fn expire(core: &Core, batch: i64) -> AppResult<u64> {
    let mut turns = Turns::new("files of other servers");
    let went = each(
        "forgetting a file of another server",
        |after| too_old(core, after, batch),
        |asset_id| *asset_id,
        |asset_id| forget(core, asset_id),
    );
    let forgotten = turns.took("files taken long ago", went.await).unwrap_or(0);
    turns.took("rows of what is gone", remove_gone(core, batch).await);
    turns.end().map(|()| forgotten)
}

/// The files taken long enough ago, by ID.
async fn too_old(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT f.asset_id FROM media_remote_files f JOIN media_assets a ON a.id = f.asset_id
         WHERE (f.taken_at < now() - make_interval(secs => CASE WHEN a.status = $4 THEN $1 WHEN f.kind = 'video' THEN $3 ELSE $2 END)
                OR f.taken_at <= (SELECT taken_at FROM media_remote_files ORDER BY taken_at DESC OFFSET $7 LIMIT 1))
           AND a.status IN ($4, $5) AND a.deleted_at IS NULL AND a.taken_down_by IS NULL
           AND NOT EXISTS (SELECT 1 FROM media_screenings s WHERE s.asset_id = a.id AND s.case_opened_at IS NOT NULL)
           AND f.asset_id > $8 ORDER BY f.asset_id LIMIT $6",
    )
    .bind(FAILURE_SECONDS as f64)
    .bind(PICTURE_SECONDS as f64)
    .bind(VIDEO_SECONDS as f64)
    .bind(AssetStatus::ASSET_STATUS_FAILED as i32)
    .bind(AssetStatus::ASSET_STATUS_READY as i32)
    .bind(limit)
    .bind(FILES_KEPT)
    .bind(after)
    .fetch_all(&core.db)
    .await?)
}

/// Removes the rows of files of other servers whose objects are gone.
async fn remove_gone(core: &Core, batch: i64) -> AppResult<()> {
    loop {
        let removed = sqlx::query(
            "DELETE FROM media_assets WHERE id IN (
                 SELECT a.id FROM media_assets a
                 WHERE a.owner_id IS NULL AND a.purged_at IS NOT NULL AND a.repurge_after IS NULL AND a.holder_count = 0
                   AND NOT EXISTS (SELECT 1 FROM media_remote_files f WHERE f.asset_id = a.id)
                 LIMIT $1)",
        )
        .bind(batch)
        .execute(&core.db)
        .await?
        .rows_affected();
        if removed < batch as u64 {
            return Ok(());
        }
    }
}

/// Screening has looked at the asset, or its case was decided: the file of a
/// video is not needed any more, unless a moderator is to look at it.
pub(crate) async fn looked_at(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let over: Option<String> = sqlx::query_scalar(
        "SELECT original_key FROM media_assets a
         WHERE id = $1 AND owner_id IS NULL AND kind = $2
           AND NOT EXISTS (SELECT 1 FROM media_screenings s
                           WHERE s.asset_id = a.id AND s.case_opened_at IS NOT NULL AND s.decided_at IS NULL)",
    )
    .bind(asset_id)
    .bind(AssetKind::ASSET_KIND_VIDEO as i32)
    .fetch_optional(&core.db)
    .await?;
    if let Some(key) = over {
        if let Err(error) = core.storage.delete(Bucket::Private, &key).await {
            tracing::warn!(%asset_id, %error, "the file of a video of another server goes with its asset");
            return Ok(());
        }
        sqlx::query("UPDATE media_remote_files SET file_kept = false WHERE asset_id = $1 AND file_kept")
            .bind(asset_id)
            .execute(&core.db)
            .await?;
    }
    Ok(())
}

/// Whether the file of a video of another server is here, for the moderators.
pub(crate) async fn file_kept(core: &Core, asset_id: Uuid) -> AppResult<bool> {
    let kept: Option<bool> = sqlx::query_scalar("SELECT file_kept FROM media_remote_files WHERE asset_id = $1")
        .bind(asset_id)
        .fetch_optional(&core.db)
        .await?;
    Ok(kept.unwrap_or(false))
}

/// Whether there is room for the file of one more video ([`VIDEO_BYTES_KEPT`]).
async fn has_room(core: &Core, bytes: u64) -> AppResult<bool> {
    let kept: i64 = sqlx::query_scalar(
        "SELECT COALESCE(sum(f.total_bytes), 0)::bigint
         FROM media_remote_files f JOIN media_assets a ON a.id = f.asset_id
         WHERE f.file_kept AND a.purged_at IS NULL",
    )
    .fetch_one(&core.db)
    .await?;
    Ok(kept + bytes as i64 <= VIDEO_BYTES_KEPT)
}

/// It is not there, or not what it should be: remembered for a while.
fn nothing(detail: impl Into<String>) -> ProcessError {
    ProcessError::rejected("REMOTE_UNAVAILABLE", detail)
}

/// Its server could not be asked, which says nothing about the file ([`Known::Unreachable`]).
fn unreachable(detail: impl Into<String>) -> ProcessError {
    ProcessError::rejected(UNREACHABLE, detail)
}

const UNREACHABLE: &str = "REMOTE_UNREACHABLE";

impl Media {
    pub(crate) fn register_remote_jobs(&self) {
        let media = self.clone();
        // Again after success, or twice at once: one run has the asset (`lifecycle::begin_attempt`).
        let options = ServeOptions { concurrency: AT_ONCE, ..Default::default() };
        self.core.jobs.serve(RemotePicture, options, move |job: ProcessJob| {
            let media = media.clone();
            async move { media.run_remote_job(job).await }
        });
        let media = self.clone();
        // The same.
        let options = ServeOptions { concurrency: VIDEOS_AT_ONCE, time_limit: VIDEO_TIME_LIMIT };
        self.core.jobs.serve(RemoteVideo, options, move |job: ProcessJob| {
            let media = media.clone();
            async move { media.run_remote_job(job).await }
        });
    }

    /// Fetches a file unless now is not the time; then the job comes back,
    /// without having tried: a busy server's files are late, not given up on.
    pub(crate) async fn run_remote_job(&self, job: ProcessJob) -> AppResult<()> {
        let core = &self.core;
        let Some((kind, url)) = source_of(&core.db, job.asset_id).await? else { return Ok(()) };
        if self.may_fetch(kind, &url).await? {
            return self.run_job(job).await;
        }
        let later = chrono::Utc::now() + chrono::Duration::seconds(LATER_SECONDS);
        let mut tx = core.db.begin().await?;
        enqueue(&mut tx, job.asset_id, kind, EnqueueOptions { run_at: Some(later) }).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Whether a file may be fetched now: screening keeps up, and its server was not asked too often.
    async fn may_fetch(&self, kind: Kind, url: &str) -> AppResult<bool> {
        let core = &self.core;
        let waiting: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM media_assets
             WHERE screening_since IS NOT NULL AND deleted_at IS NULL AND owner_id IS NULL",
        )
        .fetch_one(&core.db)
        .await?;
        if waiting >= WAITING_FOR_SCREENING {
            return Ok(false);
        }
        // What is not an address is told by the attempt.
        let Ok(url) = Url::parse(url) else { return Ok(true) };
        let (limit, most) = match kind {
            Kind::Video => (limits::MEDIA_REMOTE_VIDEO_HOST, HOST_VIDEOS_PER_MINUTE),
            Kind::Icon => (limits::MEDIA_REMOTE_ICON_HOST, HOST_PICTURES_PER_MINUTE),
            // Audio is passed on as it is asked for, never fetched here.
            Kind::Image | Kind::Audio => (limits::MEDIA_REMOTE_IMAGE_HOST, HOST_PICTURES_PER_MINUTE),
        };
        let server = tokuly_core::host::server(&url);
        Ok(core.cache.rate_limit(limit, server, most, Duration::from_secs(60)).await.is_ok())
    }

    /// Fetches the file an asset stands for and makes what is shown of it, and
    /// what screening looks at.
    pub(crate) async fn process_remote(&self, asset: &AssetRow, progress: &Progress) -> ProcessResult<Processed> {
        let core = &self.core;
        let (kind, url) = source_of(&core.db, asset.id).await?.ok_or(ProcessError::Cancelled)?;
        let url = Url::parse(&url).map_err(|_| nothing("not an address"))?;
        if !matches!(origin_of(core, &url), Origin::Elsewhere) {
            return Err(nothing("an address of this server"));
        }
        if kind == Kind::Video {
            return self.process_remote_video(asset, &url, progress).await;
        }
        let bytes = self.previews.download(core, &url).await.map_err(|none| match none {
            NoPicture::Nothing => nothing("no picture"),
            NoPicture::Unreachable(_) => unreachable("its server cannot be asked"),
        })?;
        let decoded = blocking(move || image::decode(&bytes)).await?;
        let image = self.publish_image(asset.id, decoded, kind.longest_edge()).await?;
        Ok(Processed {
            kind: Some(AssetKind::ASSET_KIND_IMAGE),
            content_type: Some("image/webp".to_owned()),
            url: image.url.clone(),
            image: Some(image),
            ..Default::default()
        })
    }

    async fn process_remote_video(&self, asset: &AssetRow, url: &Url, progress: &Progress) -> ProcessResult<Processed> {
        let scratch = self.scratch_dir(asset.id)?;
        let path = scratch.path().join("source");
        let (total, content_type) = self.download_video(url, &path).await?;
        sqlx::query("UPDATE media_remote_files SET total_bytes = $2 WHERE asset_id = $1")
            .bind(asset.id)
            .bind(total as i64)
            .execute(&self.core.db)
            .await
            .map_err(AppError::from)?;
        progress.still_wanted().await?;
        let frames = match self.look_into_video(asset, &path, scratch.path(), progress).await {
            // A video that is only sound has nothing to look at.
            Err(ProcessError::Rejected { reason: "NOT_A_VIDEO", .. }) => {
                return Ok(Processed {
                    kind: Some(AssetKind::ASSET_KIND_AUDIO),
                    content_type: Some(content_type.to_owned()),
                    ..Default::default()
                });
            }
            frames => frames?,
        };
        if self.screening_on() && has_room(&self.core, total).await? {
            self.originals.put_file(&self.core, &asset.original_key, &path, content_type).await?;
            sqlx::query("UPDATE media_remote_files SET file_kept = true WHERE asset_id = $1")
                .bind(asset.id)
                .execute(&self.core.db)
                .await
                .map_err(AppError::from)?;
        }
        Ok(Processed { content_type: Some(content_type.to_owned()), ..frames })
    }

    /// The whole file, at most [`MAX_BYTES`]: its length and what it is.
    async fn download_video(&self, url: &Url, path: &Path) -> ProcessResult<(u64, &'static str)> {
        let request = self.streams.client.get(url.clone()).header(axum::http::header::ACCEPT, super::ACCEPT);
        let response = self.fetch(request, url).await.map_err(|refused| match refused {
            Refused::Unreachable(_) => unreachable("its server cannot be asked"),
            _ => nothing("not an address we go to"),
        })?;
        if !response.status().is_success() || response.content_length().is_some_and(|length| length > MAX_BYTES) {
            return Err(nothing(format!("status {}, {:?} bytes", response.status(), response.content_length())));
        }
        let mut file = tokio::fs::File::create(path).await?;
        let (mut total, mut content_type) = (0u64, None);
        let mut chunks = response.bytes_stream();
        let mut head = Vec::new();
        while let Some(chunk) = chunks.next().await {
            let chunk = match chunk {
                Ok(chunk) => chunk,
                Err(error) => {
                    self.unreachable(url, false, None, &error).await;
                    return Err(unreachable(format!("cut short: {error}")));
                }
            };
            total += chunk.len() as u64;
            if total > MAX_BYTES {
                return Err(nothing("too long"));
            }
            if content_type.is_none() {
                head.extend_from_slice(&chunk);
                content_type = Kind::Video.admits(&head);
                // Not a video: the rest is not asked for.
                if content_type.is_none() && head.len() as u64 > super::SNIFF_BYTES {
                    break;
                }
            }
            file.write_all(&chunk).await?;
        }
        file.flush().await?;
        Ok((total, content_type.ok_or_else(|| nothing("not a video"))?))
    }
}
