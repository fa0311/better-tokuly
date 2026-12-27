//! Every state change of an asset, in one place.
//!
//! ```text
//! UPLOADING ──complete──▶ PROCESSING ──finish──▶ READY      (screening in between, `crate::screening`)
//!     │                       │ │                  ▲
//!     │                       │ └──finish──▶ PLAYABLE ──complete_rest / give_up_rest
//!     │ abort / expire        └──fail──▶ FAILED
//!     ▼
//!  (deleted)            any state ──delete──▶ (deleted) ──purge──▶ objects gone
//! ```
//!
//! A short video ([`recipe::plays_early`]) is made in two steps, each a turn of
//! its own on the transcoder: the first makes what it can be shown with (one
//! rung, the poster, the frames screening looks at), the second everything
//! else. Between them it is PLAYABLE: used and shown like a READY asset. The
//! second step only adds. It clears nothing, and when it cannot be done the
//! asset stays as it is and becomes READY with what it has.
//!
//! A READY video may be **remade** ([`crate::remake`]): its renditions, or the
//! AV1 ones it lacks, are made in the background while it goes on playing. It
//! stays READY all the time; `remake_since` says that it waits for its turn.
//!
//! Deleting is where usage tracking bites: an asset with holders (see
//! `assets`) is not deleted on behalf of its owner, nor collected by the
//! janitor.
//!
//! Each transition is a single guarded `UPDATE`, so concurrent callers (a
//! retried RPC, a redelivered job, the janitor) cannot apply it twice: the
//! one whose update matches a row proceeds, the others see `None`.
//! Transitions that other domains care about emit their event in the same
//! transaction and push the new state to connected clients afterwards.
//!
//! What an asset needs next is queued in the transaction of the transition
//! that asks for it: its processing, its screening, its second step.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries},
    prelude::*,
    storage::Bucket,
};
use tokuly_proto::{
    common::Image,
    media::{AssetKind, AssetStatus, VideoInfo},
};

use crate::{
    assets::{ASSET_COLUMNS, AssetRow},
    events::{Became, push_update, tell},
    process::ladder::VERSION,
    recipe, remote, screening, store,
};

/// Images, animations, voice messages (ffmpeg) and file checks.
pub struct ProcessAsset;

impl Kind for ProcessAsset {
    type Payload = ProcessJob;
    const KIND: JobKind = JobKind::media("media.process");
    const RETRIES: Retries = PROCESSING_RETRIES;

    fn key(job: &ProcessJob) -> Option<String> {
        Some(job.key())
    }
}

/// A turn on the transcoder ([`claim_next_transcode`]); a kind of its own, so
/// that videos have their own concurrency limit.
pub struct TranscodeTurn;

impl Kind for TranscodeTurn {
    type Payload = ProcessJob;
    const KIND: JobKind = JobKind::media("media.transcode");
    const RETRIES: Retries = PROCESSING_RETRIES;

    fn key(job: &ProcessJob) -> Option<String> {
        Some(job.key())
    }
}

/// Processing attempts before an asset is given up as FAILED.
pub const MAX_ATTEMPTS: i32 = 3;

/// The asset counts its attempts and says when it is given up on; a job that
/// ends its process each time must last until it does.
pub(crate) const PROCESSING_RETRIES: Retries =
    Retries { tries: MAX_ATTEMPTS as i16 + 2, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

/// Lifetime of presigned upload URLs. Parts can be re-signed at any time.
pub const UPLOAD_URL_SECONDS: u64 = 3600;

/// A running job refreshes its asset's `heartbeat_at` this often.
pub const HEARTBEAT_SECONDS: u64 = 20;
/// A heartbeat older than this means the process is gone and another may
/// take over. A process that died is missed after two minutes
/// (`tokuly_core::jobs`), so its claims are free by then; one that was told to
/// stop gives its claims back with its jobs. A job that comes sooner waits for
/// the claim ([`come_back_for`], [`queue_turns_for_claims`]).
pub const CLAIM_SECONDS: i64 = 90;
/// A PROCESSING asset nobody has worked on for this long lost its job and
/// is queued again by the janitor (or by a repeated `CompleteUpload`).
pub const STALLED_AFTER_SECONDS: i64 = 180;

/// An upload a worker can do something for: one without results, or a
/// PLAYABLE one without its second step, unless it is held (then the step
/// comes after the release) or withdrawn (then there is none).
const UPLOAD_AWAITS: &str = "deleted_at IS NULL AND ((status = 2 AND processed_at IS NULL) OR (status = 5 AND held_at IS NULL)) AND withdrawn_at IS NULL";

/// A READY video to be remade; not one with an end, which is gone soon.
pub(crate) const REMAKE_AWAITS: &str = "deleted_at IS NULL AND status = 3 AND remake_since IS NOT NULL AND held_at IS NULL AND withdrawn_at IS NULL AND NOT timed";

/// What a worker can do something for.
const AWAITS_WORK: &str = "deleted_at IS NULL AND withdrawn_at IS NULL AND ((status = 2 AND processed_at IS NULL) OR (status = 5 AND held_at IS NULL) OR (status = 3 AND remake_since IS NOT NULL AND held_at IS NULL AND NOT timed))";

/// How long a second step lets the first steps of others go before it. Then it
/// is their equal, so a busy server still finishes what it began.
const REST_YIELDS_SECONDS: i64 = 300;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProcessJob {
    pub asset_id: Uuid,
    /// Set for a turn on the transcoder beside the one the asset itself asks
    /// for: what asks for it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub turn: Option<String>,
}

impl ProcessJob {
    pub fn of(asset_id: Uuid) -> Self {
        Self { asset_id, turn: None }
    }

    fn key(&self) -> String {
        match &self.turn {
            None => self.asset_id.to_string(),
            Some(turn) => format!("{}:{turn}", self.asset_id),
        }
    }
}

/// What processing produced; written to the row when it ends.
#[derive(Debug, Default)]
pub struct Processed {
    /// Set when processing refined the kind (an image that turned out animated).
    pub kind: Option<AssetKind>,
    /// Set when processing refined the content type (a ZIP that is a dotLottie).
    pub content_type: Option<String>,
    /// Main rendition; empty for private files.
    pub url: String,
    pub image: Option<Image>,
    pub video: Option<VideoInfo>,
    pub waveform: Option<Vec<u8>>,
    /// This is the first step of two: the asset becomes PLAYABLE, not READY.
    pub rest_pending: bool,
    /// The video is complete but for its AV1 renditions, which follow.
    pub av1_pending: bool,
}

fn to_json<T: Serialize>(value: &Option<T>) -> AppResult<Option<serde_json::Value>> {
    value
        .as_ref()
        .map(|v| serde_json::to_value(v).map_err(|e| AppError::internal(anyhow::anyhow!("asset result encode: {e}"))))
        .transpose()
}

fn returning(update: &str) -> sqlx::AssertSqlSafe<String> {
    sqlx::AssertSqlSafe(format!("{update} RETURNING {ASSET_COLUMNS}"))
}

/// Queues the next step of an asset, not before `due`, in the transaction that
/// makes it necessary.
pub(crate) async fn enqueue_in(tx: &mut Transaction<'_, Postgres>, row: &AssetRow, due: Option<Time>) -> AppResult<()> {
    let (job, options) = (ProcessJob::of(row.id), EnqueueOptions { run_at: due });
    if row.owner_id.is_none() {
        return remote::enqueue_in(tx, row, options).await;
    }
    if row.has_kind(AssetKind::ASSET_KIND_VIDEO) {
        jobs::enqueue(tx, TranscodeTurn, &job, options).await
    } else {
        jobs::enqueue(tx, ProcessAsset, &job, options).await
    }
}

/// Queues a turn for a video that is to be remade.
pub(crate) async fn enqueue_remake_in(tx: &mut Transaction<'_, Postgres>, asset_id: Uuid) -> AppResult<()> {
    let job = ProcessJob { asset_id, turn: Some("remake".to_owned()) };
    jobs::enqueue(tx, TranscodeTurn, &job, EnqueueOptions::default()).await
}

/// Queues an asset again that nobody works on ([`stalled`]). It is due since it
/// was uploaded: one that only waits behind many others keeps its place.
pub(crate) async fn enqueue_again(core: &Core, row: &AssetRow) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    enqueue_in(&mut tx, row, Some(row.created_at)).await?;
    tx.commit().await?;
    Ok(())
}

/// Queues the second step of a PLAYABLE asset that is not held any more.
pub(crate) async fn enqueue_rest(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE id = $1 AND status = $2 AND {AWAITS_WORK}"
    )))
    .bind(asset_id)
    .bind(AssetStatus::ASSET_STATUS_PLAYABLE as i32)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(row) = row {
        enqueue_in(&mut tx, &row, None).await?;
        tx.commit().await?;
    }
    Ok(())
}

/// Gives the second step of a PLAYABLE asset back, to be done again, unless
/// another run has claimed it since (`mine`: as this one did). One that ended because the asset was
/// narrowed costs no try.
pub(crate) async fn restart_rest(core: &Core, mine: &AssetRow) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(returning(&format!(
        "UPDATE media_assets SET heartbeat_at = NULL,
                attempts = CASE WHEN place <> $4 THEN GREATEST(attempts - 1, 0) ELSE attempts END
         WHERE id = $1 AND status = $2 AND attempts = $3 AND {AWAITS_WORK}"
    )))
    .bind(mine.id)
    .bind(AssetStatus::ASSET_STATUS_PLAYABLE as i32)
    .bind(mine.attempts)
    .bind(&mine.place)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(row) = row {
        enqueue_in(&mut tx, &row, None).await?;
        tx.commit().await?;
    }
    Ok(())
}

/// For a job that finds its asset claimed: by another run, or by one whose
/// process has stopped. It comes back when the claim has lapsed, and finds
/// nothing to do if it was the former.
pub(crate) async fn come_back_for(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE id = $1 AND {AWAITS_WORK}"
    )))
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(row) = row {
        let lapses: Time = sqlx::query_scalar(
            "SELECT COALESCE(heartbeat_at + make_interval(secs => $2), now()) FROM media_assets WHERE id = $1",
        )
        .bind(asset_id)
        .bind(CLAIM_SECONDS as f64)
        .fetch_one(&mut *tx)
        .await?;
        enqueue_in(&mut tx, &row, Some(lapses)).await?;
        tx.commit().await?;
    }
    Ok(())
}

/// The same for a turn on the transcoder that nobody could use: one for each
/// video that is being transcoded, for when its claim lapses. If the process
/// that has it was stopped, nobody else would ask for a turn.
pub(crate) async fn queue_turns_for_claims(core: &Core) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let claimed: Vec<(Uuid, Time)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT id, heartbeat_at + make_interval(secs => $2) FROM media_assets
         WHERE kind = $1 AND {AWAITS_WORK} AND heartbeat_at >= now() - make_interval(secs => $2) ORDER BY id"
    )))
    .bind(AssetKind::ASSET_KIND_VIDEO as i32)
    .bind(CLAIM_SECONDS as f64)
    .fetch_all(&mut *tx)
    .await?;
    for (asset_id, lapses) in claimed {
        let job = ProcessJob { asset_id, turn: Some("claim".to_owned()) };
        jobs::enqueue(&mut tx, TranscodeTurn, &job, EnqueueOptions { run_at: Some(lapses) }).await?;
    }
    tx.commit().await?;
    Ok(())
}

/// UPLOADING → PROCESSING once the bytes are stored and identified, and its
/// processing queued. `here`: the caller does it right away, and the job is for
/// when it does not get to the end of it.
///
/// `stored_key` is set when the bytes were moved out of reach of the upload
/// URL ([`store::stored_key`]); the asset then reads from there, and what a
/// late PUT may still write under the upload key is removed once the URL
/// has expired ([`due_for_upload_cleanup`]).
pub(crate) async fn mark_uploaded(
    core: &Core,
    asset_id: Uuid,
    kind: AssetKind,
    content_type: &str,
    stored_key: Option<&str>,
    here: bool,
) -> AppResult<Option<AssetRow>> {
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(returning(
        "UPDATE media_assets SET status = $2, kind = $3, content_type = $4, multipart_id = NULL, progress = 0, heartbeat_at = NULL,
                original_key = COALESCE($6, original_key),
                repurge_after = CASE WHEN $6 IS NOT NULL THEN GREATEST(now(), created_at + make_interval(secs => $7)) END
         WHERE id = $1 AND status = $5 AND deleted_at IS NULL",
    ))
    .bind(asset_id)
    .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
    .bind(kind as i32)
    .bind(content_type)
    .bind(AssetStatus::ASSET_STATUS_UPLOADING as i32)
    .bind(stored_key)
    .bind(UPLOAD_URL_SECONDS as f64 + 60.0)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(row) = row else { return Ok(None) };
    let due = here.then(|| now() + chrono::Duration::seconds(CLAIM_SECONDS));
    enqueue_in(&mut tx, &row, due).await?;
    tx.commit().await?;
    Ok(Some(row))
}

/// Claims an asset for processing and counts the attempt. `None` when there
/// is nothing to do: the asset is finished, failed or deleted, or another
/// worker is on it right now (a duplicate job).
///
/// The step (`status`) and the attempt of the row this returns name the claim.
/// A run that stood still for so long that its claim lapsed may wake up beside
/// the one that took over. Everything a run writes asks for its own attempt, so
/// that the former stops and leaves the asset, and what lies in the bucket, to
/// the latter.
pub(crate) async fn begin_attempt(core: &Core, asset_id: Uuid) -> AppResult<Option<AssetRow>> {
    let row: Option<AssetRow> = sqlx::query_as(returning(&format!(
        "UPDATE media_assets SET attempts = attempts + 1, heartbeat_at = now()
         WHERE id = $1 AND {AWAITS_WORK}
           AND (heartbeat_at IS NULL OR heartbeat_at < now() - make_interval(secs => $2))"
    )))
    .bind(asset_id)
    .bind(CLAIM_SECONDS as f64)
    .fetch_optional(&core.db)
    .await?;
    Ok(row)
}

/// Claims the video that is fairest to transcode next and counts the
/// attempt; `None` when no waiting video may start now.
///
/// A `media.transcode` job is a turn on the transcoder, not a ticket for
/// one asset: whichever worker takes a job transcodes the video whose
/// owner has waited longest for their share. Videos are taken round-robin
/// across owners (each owner's oldest waiting video first, an owner with
/// videos already running further back; among equals, whoever has waited
/// longest: since their video arrived, or since their last turn if that
/// came later, so an owner just served goes after one who was waiting, and
/// accounts arriving later never jump one that waited since before), and an
/// owner with
/// `per_account` transcodes running gets no more until one ends. So one
/// account's backlog never holds up another account's first video.
///
/// The second step of a video ([`self`]) comes after the first step of
/// everything its owner uploaded, and counts as having arrived
/// [`REST_YIELDS_SECONDS`] later than it did: what nobody can watch yet goes
/// first.
///
/// Videos that may run for hours ([`recipe::is_long_form`]) take at most
/// `long_at_once` of the transcoders, all processes together: while that many
/// run, the waiting ones are passed over and the next clip goes. A film in
/// 2160p takes hours; a story behind it does not.
///
/// A video to be remade ([`crate::remake`]) comes after every upload, and
/// remakes take at most `long_at_once` of the transcoders. They count towards
/// nobody's share.
///
/// Claims are serialized on one advisory lock, so two workers cannot both
/// start an owner's third video; every read happens on the lock's
/// transaction.
pub(crate) async fn claim_next_transcode(
    core: &Core,
    per_account: i64,
    long_at_once: i64,
) -> AppResult<Option<AssetRow>> {
    let mut tx = core.db.begin().await?;
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('media:transcode-claim', 0))").execute(&mut *tx).await?;
    let next = next_in_line(&mut *tx, AWAITS_WORK, per_account, long_at_once, Duration::ZERO).await?;
    let Some(asset_id) = next else {
        tx.commit().await?;
        return Ok(None);
    };
    let row: Option<AssetRow> = sqlx::query_as(returning(&format!(
        "UPDATE media_assets SET attempts = attempts + 1, heartbeat_at = now()
         WHERE id = $1 AND {AWAITS_WORK}
           AND (heartbeat_at IS NULL OR heartbeat_at < now() - make_interval(secs => $2))"
    )))
    .bind(asset_id)
    .bind(CLAIM_SECONDS as f64)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(row) = row.as_ref().filter(|row| !row.is_ready()) {
        sqlx::query(
            "INSERT INTO media_transcode_turns (owner_id, last_turn_at) VALUES ($1, clock_timestamp())
             ON CONFLICT (owner_id) DO UPDATE SET last_turn_at = EXCLUDED.last_turn_at",
        )
        .bind(row.owner_id)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;
    Ok(row)
}

/// The video [`claim_next_transcode`] takes next among those that are `among`
/// and have waited for `waited`.
async fn next_in_line(
    db: impl sqlx::PgExecutor<'_>,
    among: &str,
    per_account: i64,
    long_at_once: i64,
    waited: Duration,
) -> AppResult<Option<Uuid>> {
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "WITH processing AS (
             SELECT id, owner_id, created_at, updated_at, remake_since, status = 3 AS remake,
                    status <> 3 AND purpose = ANY($5) AS long, status = 5 AS rest,
                    heartbeat_at IS NOT NULL AND heartbeat_at >= now() - make_interval(secs => $3) AS running
             FROM media_assets
             WHERE kind = $2 AND {among}
         ), running AS (
             SELECT owner_id, count(*) AS n FROM processing WHERE running AND NOT remake GROUP BY owner_id
         ), waiting AS (
             SELECT id, owner_id, created_at, updated_at, remake_since, remake, rest,
                    row_number() OVER (PARTITION BY owner_id, remake ORDER BY rest, created_at, id) AS turn
             FROM processing
             WHERE NOT running
               AND NOT (long AND (SELECT count(*) FROM processing WHERE running AND long) >= $6)
               AND NOT (remake AND (SELECT count(*) FROM processing WHERE running AND remake) >= $6)
         )
         SELECT w.id FROM waiting w
         LEFT JOIN running r ON r.owner_id = w.owner_id
         LEFT JOIN media_transcode_turns t ON t.owner_id = w.owner_id
         WHERE (w.remake OR COALESCE(r.n, 0) < $4) AND ($7 = 0 OR w.updated_at < now() - make_interval(secs => $7))
         ORDER BY w.remake,
                  CASE WHEN w.remake THEN 0 ELSE COALESCE(r.n, 0) + w.turn END,
                  CASE WHEN w.remake THEN w.remake_since
                       ELSE GREATEST(w.created_at, t.last_turn_at) + make_interval(secs => CASE WHEN w.rest THEN $1 ELSE 0 END) END,
                  w.created_at, w.id
         LIMIT 1"
    )))
    .bind(REST_YIELDS_SECONDS as f64)
    .bind(AssetKind::ASSET_KIND_VIDEO as i32)
    .bind(CLAIM_SECONDS as f64)
    .bind(per_account.max(1))
    .bind(recipe::LONG_FORM.map(|purpose| purpose as i32).to_vec())
    .bind(long_at_once.max(1))
    .bind(waited.as_secs_f64())
    .fetch_optional(db)
    .await?)
}

/// How long an upload may wait before a remake makes room for it: a free
/// transcoder takes it within a second.
const REMAKE_YIELDS_AFTER: Duration = Duration::from_secs(10);

/// Whether an upload waits that could start if a transcoder were free.
pub(crate) async fn upload_waits(core: &Core, per_account: i64, long_at_once: i64) -> AppResult<bool> {
    Ok(next_in_line(&core.db, UPLOAD_AWAITS, per_account, long_at_once, REMAKE_YIELDS_AFTER).await?.is_some())
}

/// Whether some video is waiting for a transcoder (nobody is on it).
pub(crate) async fn transcodes_waiting(core: &Core) -> AppResult<bool> {
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT EXISTS (SELECT 1 FROM media_assets
                        WHERE kind = $1 AND {AWAITS_WORK}
                          AND (heartbeat_at IS NULL OR heartbeat_at < now() - make_interval(secs => $2)))"
    )))
    .bind(AssetKind::ASSET_KIND_VIDEO as i32)
    .bind(CLAIM_SECONDS as f64)
    .fetch_one(&core.db)
    .await?)
}

/// Queues another turn on the transcoder (see [`claim_next_transcode`]).
/// `after` names the turn that asks for it, so a job that runs twice does not
/// queue two.
pub(crate) async fn enqueue_transcode_turn(core: &Core, after: &AssetRow) -> AppResult<()> {
    let job = ProcessJob { asset_id: after.id, turn: Some(format!("after:{}:{}", after.status, after.attempts)) };
    let mut tx = core.db.begin().await?;
    jobs::enqueue(&mut tx, TranscodeTurn, &job, EnqueueOptions::default()).await?;
    tx.commit().await?;
    Ok(())
}

/// Books `seconds` of transcoding on the owner's daily budget for `asset`,
/// or returns `false` when the owner's last 24 hours plus this video would
/// exceed `budget_seconds`. `seconds` are weighed by what they cost
/// (`Media::reserve_transcode`). An asset is booked once, whatever the number of
/// attempts; what was booked stays booked when the asset fails or is
/// deleted later (the work was done or reserved). Serialized per owner, so
/// two of their videos probed at the same moment cannot both squeeze in.
pub(crate) async fn book_transcode(
    core: &Core,
    asset: &AssetRow,
    seconds: f64,
    budget_seconds: f64,
) -> AppResult<bool> {
    let mut tx = core.db.begin().await?;
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('media:transcode-budget:' || $1::text, 0))")
        .bind(asset.owner_id)
        .execute(&mut *tx)
        .await?;
    let used: f64 = sqlx::query_scalar(
        "SELECT COALESCE(sum(seconds), 0)::float8 FROM media_transcode_usage
         WHERE owner_id = $1 AND created_at > now() - interval '24 hours' AND asset_id <> $2",
    )
    .bind(asset.owner_id)
    .bind(asset.id)
    .fetch_one(&mut *tx)
    .await?;
    if used + seconds > budget_seconds {
        tx.commit().await?;
        return Ok(false);
    }
    sqlx::query(
        "INSERT INTO media_transcode_usage (asset_id, owner_id, seconds) VALUES ($1, $2, $3)
         ON CONFLICT (asset_id) DO UPDATE SET seconds = GREATEST(media_transcode_usage.seconds, EXCLUDED.seconds)",
    )
    .bind(asset.id)
    .bind(asset.owner_id)
    .bind(seconds)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(true)
}

/// Renews the claim of a running job (`mine`: the row as it was claimed).
pub(crate) async fn heartbeat(core: &Core, mine: &AssetRow) -> AppResult<()> {
    sqlx::query(
        "UPDATE media_assets SET heartbeat_at = now()
         WHERE id = $1 AND status = $2 AND attempts = $3 AND deleted_at IS NULL",
    )
    .bind(mine.id)
    .bind(mine.status)
    .bind(mine.attempts)
    .execute(&core.db)
    .await?;
    Ok(())
}

/// Whether a job showed a sign of life for this asset within `seconds`.
pub(crate) async fn worked_on_within(core: &Core, asset_id: Uuid, seconds: i64) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM media_assets WHERE id = $1 AND heartbeat_at > now() - make_interval(secs => $2))",
    )
    .bind(asset_id)
    .bind(seconds as f64)
    .fetch_one(&core.db)
    .await?)
}

/// Gives an asset back after a failed attempt so the retry can claim it. One
/// that was put away keeps the claim, which lapses: by it the janitor finds what the attempt
/// may have left in the public bucket (`screening::placement::left_behind`).
pub(crate) async fn release(core: &Core, mine: &AssetRow) -> AppResult<()> {
    sqlx::query(
        "UPDATE media_assets SET heartbeat_at = NULL
         WHERE id = $1 AND status = $2 AND attempts = $3
           AND held_at IS NULL AND withdrawn_at IS NULL AND heartbeat_at IS NOT NULL",
    )
    .bind(mine.id)
    .bind(mine.status)
    .bind(mine.attempts)
    .execute(&core.db)
    .await?;
    Ok(())
}

/// Uploads somebody should be working on and nobody is, oldest first.
pub(crate) async fn stalled(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets
         WHERE {UPLOAD_AWAITS} AND COALESCE(heartbeat_at, updated_at) < now() - make_interval(secs => $1)
         AND id > $2 ORDER BY id LIMIT $3"
    )))
    .bind(STALLED_AFTER_SECONDS as f64)
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Whether a PROCESSING asset has been without a worker for too long.
pub(crate) async fn is_stalled(core: &Core, asset_id: Uuid) -> AppResult<bool> {
    let stalled: Option<bool> = sqlx::query_scalar(
        "SELECT processed_at IS NULL AND COALESCE(heartbeat_at, updated_at) < now() - make_interval(secs => $2) FROM media_assets WHERE id = $1",
    )
    .bind(asset_id)
    .bind(STALLED_AFTER_SECONDS as f64)
    .fetch_optional(&core.db)
    .await?;
    Ok(stalled.unwrap_or(false))
}

/// Records progress (0-99) and pushes it to clients (of a second step, which
/// nobody waits for, only that it goes on). Returns `false` when the asset is
/// no longer in the step the job began in (deleted, held, or finished by someone
/// else), has left the place the job writes to (narrowed), or another run has
/// claimed it since (`mine`: as this one did): the job should stop.
pub(crate) async fn report_progress(core: &Core, mine: &AssetRow, percent: i32) -> AppResult<bool> {
    let row: Option<AssetRow> = sqlx::query_as(returning(&format!(
        "UPDATE media_assets SET progress = GREATEST(progress, $2), heartbeat_at = now()
         WHERE id = $1 AND status = $3 AND attempts = $4 AND place = $5 AND {AWAITS_WORK}"
    )))
    .bind(mine.id)
    .bind(percent.clamp(0, 99))
    .bind(mine.status)
    .bind(mine.attempts)
    .bind(&mine.place)
    .fetch_optional(&core.db)
    .await?;
    match row {
        Some(row) => {
            if row.has_status(AssetStatus::ASSET_STATUS_PROCESSING) {
                push_update(core, &row).await;
            }
            Ok(true)
        }
        None => Ok(false),
    }
}

/// Stores what processing produced: PROCESSING → READY (PLAYABLE after the
/// first step of two), or, with `screen`, on to its screening. An upload that
/// others may see before they chose to stays PROCESSING until then
/// ([`screening::waits`]); one sent to chosen people is shown at once. `None` when the asset was deleted, or claimed by
/// another run, in the meantime (`mine`: as this one claimed it).
pub(crate) async fn finish(
    core: &Core,
    mine: &AssetRow,
    processed: Processed,
    screen: bool,
) -> AppResult<Option<AssetRow>> {
    let asset_id = mine.id;
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(returning(
        "UPDATE media_assets SET kind = COALESCE($2, kind), content_type = COALESCE($3, content_type),
                url = $4, image = $5, video = $6, waveform = $7, progress = 99, error = '', processed_at = now(),
                rest_pending = $9, attempts = CASE WHEN $9 OR $11 THEN 0 ELSE attempts END, heartbeat_at = NULL,
                ladder_version = CASE WHEN $9 THEN 0 ELSE $12 END, remake_since = CASE WHEN $11 THEN now() END
         WHERE id = $1 AND status = $8 AND attempts = $10 AND deleted_at IS NULL AND withdrawn_at IS NULL
           AND processed_at IS NULL",
    ))
    .bind(asset_id)
    .bind(processed.kind.map(|k| k as i32))
    .bind(&processed.content_type)
    .bind(&processed.url)
    .bind(to_json(&processed.image)?)
    .bind(to_json(&processed.video)?)
    .bind(&processed.waveform)
    .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
    .bind(processed.rest_pending)
    .bind(mine.attempts)
    .bind(processed.av1_pending)
    .bind(VERSION)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(mut row) = row else { return Ok(None) };
    let screened = screen && screening::job::has_pictures(row.asset_purpose(), row.asset_kind(), &row.content_type);
    let waits = screened && screening::waits(row.asset_purpose());
    if !waits {
        row = screening::publish(&mut tx, asset_id).await?.unwrap_or(row);
    }
    if screened {
        screening::job::begin(&mut tx, asset_id).await?;
    }
    // One that waits for its screening is found by the janitor afterwards.
    if processed.av1_pending && !waits {
        enqueue_remake_in(&mut tx, asset_id).await?;
    }
    tx.commit().await?;
    row.sign_private_url(core).await?;
    push_update(core, &row).await;
    Ok(Some(row))
}

/// PLAYABLE → READY: the second step is done. `None` when the asset was
/// deleted, held, narrowed or claimed by another run in the meantime; then what is
/// stored still describes the first step.
pub(crate) async fn complete_rest(core: &Core, mine: &AssetRow, processed: Processed) -> AppResult<Option<AssetRow>> {
    end_rest(core, mine, Some(processed)).await
}

/// PLAYABLE → READY without the second step, which cannot be done: what plays
/// goes on playing, and the row keeps saying that it is not all there.
pub(crate) async fn give_up_rest(core: &Core, mine: &AssetRow) -> AppResult<Option<AssetRow>> {
    end_rest(core, mine, None).await
}

async fn end_rest(core: &Core, mine: &AssetRow, processed: Option<Processed>) -> AppResult<Option<AssetRow>> {
    let done = processed.is_some();
    let processed = processed.unwrap_or_default();
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(returning(
        "UPDATE media_assets SET status = $2, url = CASE WHEN $3 THEN $4 ELSE url END, video = COALESCE($5, video),
                rest_pending = NOT $3, heartbeat_at = NULL, ladder_version = CASE WHEN $3 THEN $8 ELSE 0 END,
                attempts = CASE WHEN $9 THEN 0 ELSE attempts END, remake_since = CASE WHEN $9 THEN now() END
         WHERE id = $1 AND status = $6 AND attempts = $7 AND place = $10 AND deleted_at IS NULL AND held_at IS NULL
           AND withdrawn_at IS NULL",
    ))
    .bind(mine.id)
    .bind(AssetStatus::ASSET_STATUS_READY as i32)
    .bind(done)
    .bind(&processed.url)
    .bind(to_json(&processed.video)?)
    .bind(AssetStatus::ASSET_STATUS_PLAYABLE as i32)
    .bind(mine.attempts)
    .bind(VERSION)
    .bind(processed.av1_pending)
    .bind(&mine.place)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(row) = row else { return Ok(None) };
    if processed.av1_pending {
        enqueue_remake_in(&mut tx, row.id).await?;
    }
    tell(&mut tx, Became::Ready, &row).await?;
    tx.commit().await?;
    push_update(core, &row).await;
    Ok(Some(row))
}

/// UPLOADING or PROCESSING → FAILED with a machine-readable reason. The
/// original is discarded: a failed upload cannot be retried in place.
pub(crate) async fn fail(core: &Core, asset_id: Uuid, reason: &str) -> AppResult<Option<AssetRow>> {
    let mut tx = core.db.begin().await?;
    let row: Option<AssetRow> = sqlx::query_as(returning(
        "UPDATE media_assets SET status = $2, error = $3
         WHERE id = $1 AND status IN ($4, $5) AND deleted_at IS NULL",
    ))
    .bind(asset_id)
    .bind(AssetStatus::ASSET_STATUS_FAILED as i32)
    .bind(reason)
    .bind(AssetStatus::ASSET_STATUS_UPLOADING as i32)
    .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(row) = row else { return Ok(None) };
    tell(&mut tx, Became::Failed, &row).await?;
    tx.commit().await?;
    push_update(core, &row).await;
    if let Err(e) = remove_objects(core, &row).await {
        // The janitor does not revisit failed assets; the owner deleting the
        // asset (or their account) retries the removal.
        tracing::warn!(asset_id = %row.id, error = %e, "could not remove the objects of a failed asset");
    }
    Ok(Some(row))
}

/// Deletes an asset: it disappears for every reader at once, and its
/// objects are removed (right away when possible; the janitor retries
/// otherwise). Returns whether an asset was deleted; `false` means there
/// was none.
///
/// With an `owner_id` this is a delete on behalf of that user: it only
/// applies to their own asset and is refused with `ASSET_IN_USE` while the
/// asset has holders. Without one, the caller is a domain acting on its own
/// authority (a takedown): the asset goes whatever holds it, and the
/// holders learn of it through `media.asset.deleted`. While the takedown can be
/// reversed the asset is only withheld from everyone (`crate::takedown`).
pub async fn delete(core: &Core, asset_id: Uuid, owner_id: Option<Uuid>) -> AppResult<bool> {
    let held = if owner_id.is_some() { Held::Refuse } else { Held::Delete };
    match remove(core, asset_id, owner_id, held).await? {
        Removal::Done => Ok(true),
        Removal::NotFound => Ok(false),
        Removal::InUse => Err(AppError::precondition("ASSET_IN_USE", "the upload is in use and cannot be deleted")),
    }
}

/// Deletes an asset unless something holds it (the janitor's collection of
/// unused assets). Returns whether it was deleted.
pub(crate) async fn delete_if_unheld(core: &Core, asset_id: Uuid) -> AppResult<bool> {
    Ok(matches!(remove(core, asset_id, None, Held::Refuse).await?, Removal::Done))
}

/// Deletes a withdrawn asset that nothing keeps, now rather than at the
/// janitor's next sweep. Returns whether it did: not when something keeps it,
/// or when it still waits for its screening ([`withdrawn`]).
pub(crate) async fn delete_if_over(core: &Core, asset_id: Uuid) -> AppResult<bool> {
    let over: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM media_assets
                        WHERE id = $1 AND withdrawn_at IS NOT NULL AND holder_count = 0 AND deleted_at IS NULL
                          AND screening_since IS NULL)",
    )
    .bind(asset_id)
    .fetch_one(&core.db)
    .await?;
    // A withdrawn asset gets no new holder that shows it; evidence may come in between, and is respected.
    Ok(over && delete_if_unheld(core, asset_id).await?)
}

/// What to do when the asset to delete has holders.
#[derive(Clone, Copy, PartialEq, Eq)]
enum Held {
    Refuse,
    Delete,
}

enum Removal {
    Done,
    NotFound,
    InUse,
}

async fn remove(core: &Core, asset_id: Uuid, owner_id: Option<Uuid>, held: Held) -> AppResult<Removal> {
    let mut tx = core.db.begin().await?;
    if held == Held::Delete && crate::takedown::withhold_kept(&mut tx, asset_id).await? {
        tx.commit().await?;
        return Ok(Removal::Done);
    }
    // The holder check is part of the statement that deletes, on the row it
    // deletes: an attach racing with it either gets in first (and the delete
    // is refused) or waits for this row and finds the asset gone. See `holders`.
    let row: Option<AssetRow> = sqlx::query_as(returning(
        "UPDATE media_assets SET deleted_at = now()
         WHERE id = $1 AND deleted_at IS NULL AND ($2::uuid IS NULL OR owner_id = $2) AND ($3 OR holder_count = 0)",
    ))
    .bind(asset_id)
    .bind(owner_id)
    .bind(held == Held::Delete)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(row) = row else {
        let exists: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM media_assets WHERE id = $1 AND deleted_at IS NULL AND ($2::uuid IS NULL OR owner_id = $2))",
        )
        .bind(asset_id)
        .bind(owner_id)
        .fetch_one(&mut *tx)
        .await?;
        return Ok(if exists { Removal::InUse } else { Removal::NotFound });
    };
    // What is on the list of known hashes stays with its case (or the report on
    // its way to one) as evidence, withheld as it is, for as long as the case keeps it. Everything else a
    // takedown removes at once.
    let mut kept = 0;
    if row.is_attached() {
        sqlx::query(
            "DELETE FROM media_asset_holders WHERE asset_id = $1
               AND NOT ((holder LIKE 'admin:case:%' OR holder LIKE 'engagement:report:%')
                        AND EXISTS (SELECT 1 FROM media_screenings WHERE asset_id = $1 AND matched))",
        )
        .bind(row.id)
        .execute(&mut *tx)
        .await?;
        kept = sqlx::query_scalar(
            "UPDATE media_assets SET holder_count = (SELECT count(*) FROM media_asset_holders WHERE asset_id = $1)
             WHERE id = $1 RETURNING holder_count",
        )
        .bind(row.id)
        .fetch_one(&mut *tx)
        .await?;
    }
    // An upload that never completed and that nothing held was never
    // visible to other domains.
    if !row.has_status(AssetStatus::ASSET_STATUS_UPLOADING) || row.is_attached() {
        tell(&mut tx, Became::Deleted, &row).await?;
    }
    tx.commit().await?;
    if kept == 0
        && let Err(e) = purge(core, &row).await
    {
        tracing::warn!(asset_id = %row.id, error = %e, "asset purge deferred to the janitor");
    }
    Ok(Removal::Done)
}

/// Deletes every asset of a user that nothing holds (account deletion).
/// Held assets stay until their holders let go; the janitor collects them
/// then. The janitor also removes the objects of what is deleted here.
pub(crate) async fn delete_unheld_of(core: &Core, owner_id: Uuid) -> AppResult<u64> {
    // Cases about their uploads were closed with the account.
    screening::let_go_of(core, owner_id).await?;
    let done = sqlx::query(
        "UPDATE media_assets SET deleted_at = now() WHERE owner_id = $1 AND deleted_at IS NULL AND holder_count = 0",
    )
    .bind(owner_id)
    .execute(&core.db)
    .await?;
    Ok(done.rows_affected())
}

/// Assets that can be used and that nothing has held for `ttl_seconds`: never
/// attached since they became so, or released by their last holder that long ago.
pub(crate) async fn unattached(core: &Core, ttl_seconds: f64, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets
         WHERE status IN (3, 5) AND deleted_at IS NULL AND holder_count = 0
           AND GREATEST(ready_at, detached_at) < now() - make_interval(secs => $1)
         AND id > $2 ORDER BY id LIMIT $3"
    )))
    .bind(ttl_seconds)
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Withdrawn assets nothing keeps any more. One that still waits for its
/// screening gets it first ([`unattached`] takes it in the end).
pub(crate) async fn withdrawn(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets
         WHERE withdrawn_at IS NOT NULL AND holder_count = 0 AND deleted_at IS NULL AND screening_since IS NULL
           AND id > $1 ORDER BY id LIMIT $2"
    )))
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Removes everything a deleted asset stored, what screening found in it
/// included, and records that it is gone.
///
/// A single-PUT upload URL stays valid for [`UPLOAD_URL_SECONDS`] after the
/// asset was created, whatever happens to the asset. If the purge runs
/// within that time, a late PUT could put the original back, so the asset
/// is scheduled for one more purge once the URL has expired. So is one a
/// worker is still on, which removes its own output when it notices, unless it
/// dies before.
pub(crate) async fn purge(core: &Core, row: &AssetRow) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    // Not while its objects are being moved: a copy could land behind us.
    screening::placement::lock(&mut tx, row.id).await?;
    remove_objects(core, row).await?;
    // The hash of a picture is about the picture: it goes with it.
    sqlx::query("DELETE FROM media_screenings WHERE asset_id = $1").bind(row.id).execute(&mut *tx).await?;
    sqlx::query(
        "UPDATE media_assets SET purged_at = now(), multipart_id = NULL, url = '', image = NULL, video = NULL, waveform = NULL,
                repurge_after = GREATEST(
                    CASE WHEN now() < created_at + make_interval(secs => $2) THEN created_at + make_interval(secs => $2) END,
                    CASE WHEN heartbeat_at > now() - make_interval(secs => $3) THEN now() + make_interval(secs => 2 * $3) END)
         WHERE id = $1 AND deleted_at IS NOT NULL",
    )
    .bind(row.id)
    .bind(UPLOAD_URL_SECONDS as f64 + 60.0)
    .bind(CLAIM_SECONDS as f64)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(())
}

/// Deleted assets whose objects are still there, of one owner or of everyone.
pub(crate) async fn unpurged(core: &Core, owner_id: Option<Uuid>, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets
         WHERE deleted_at IS NOT NULL AND purged_at IS NULL AND holder_count = 0 AND id > $1 AND ($2::uuid IS NULL OR owner_id = $2)
         ORDER BY id LIMIT $3"
    )))
    .bind(after)
    .bind(owner_id)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Purged assets whose second purge is due.
pub(crate) async fn due_for_repurge(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE repurge_after < now() AND deleted_at IS NOT NULL AND id > $1 ORDER BY id LIMIT $2"
    )))
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Live assets completed while their upload URL was still valid, now that
/// it has expired: whatever a late PUT stored under the upload key can go.
pub(crate) async fn due_for_upload_cleanup(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE repurge_after < now() AND deleted_at IS NULL AND id > $1 ORDER BY id LIMIT $2"
    )))
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Removes the object under a live asset's upload key (never its stored
/// original) and records that nothing is left to clean up.
pub(crate) async fn remove_upload_object(core: &Core, row: &AssetRow) -> AppResult<()> {
    let upload_key = store::original_key(row.id, &crate::recipe::extension_of(&row.file_name));
    if upload_key != row.original_key {
        core.storage.delete(Bucket::Private, &upload_key).await?;
    }
    sqlx::query("UPDATE media_assets SET repurge_after = NULL WHERE id = $1 AND deleted_at IS NULL")
        .bind(row.id)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// FAILED assets that nothing holds and nobody deleted for
/// `older_than_seconds`. They can never be used, so they are only clutter.
pub(crate) async fn old_failures(
    core: &Core,
    older_than_seconds: i64,
    after: Uuid,
    limit: i64,
) -> AppResult<Vec<AssetRow>> {
    let rows = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets
         WHERE status = $1 AND deleted_at IS NULL AND holder_count = 0 AND updated_at < now() - make_interval(secs => $2)
         AND id > $3 ORDER BY id LIMIT $4"
    )))
    .bind(AssetStatus::ASSET_STATUS_FAILED as i32)
    .bind(older_than_seconds as f64)
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows)
}

/// Deletes the original (aborting an unfinished multipart upload) and every
/// rendition of an asset. Safe to repeat.
pub(crate) async fn remove_objects(core: &Core, row: &AssetRow) -> AppResult<()> {
    if let Some(multipart_id) = &row.multipart_id {
        // Fails when the upload was already completed or aborted; either way
        // nothing is left to abort.
        if let Err(e) = core.storage.abort_multipart(Bucket::Private, &row.original_key, multipart_id).await {
            tracing::debug!(asset_id = %row.id, error = %e, "multipart abort skipped");
        }
    }
    // What the public can fetch goes first: it stops being served the
    // moment it is gone from the bucket.
    remove_renditions(core, row.id).await?;
    core.storage.delete_prefix(Bucket::Private, &store::original_prefix(row.id)).await?;
    for prefix in screening::placement::held_prefixes(row.id) {
        core.storage.delete_prefix(Bucket::Private, &prefix).await?;
    }
    Ok(())
}

/// Deletes every rendition of an asset from the media bucket.
pub(crate) async fn remove_renditions(core: &Core, asset_id: Uuid) -> AppResult<()> {
    for prefix in store::public_prefixes(asset_id) {
        core.storage.delete_prefix(Bucket::Media, &prefix).await?;
    }
    Ok(())
}
