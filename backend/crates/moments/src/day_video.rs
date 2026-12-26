//! A day's vlogs as one video for their owner to keep.
//!
//! ```text
//! MakeVlogDayVideo ─▶ moment_day_videos (making) ─▶ job moments.vlog.day ─▶ vlog-days/<id>.mp4 (ready) ─▶ purged after a day
//! ```
//!
//! It is made of the clips the day has when it is asked for. Asked again, the
//! same video answers while the day has the same clips; one deleted or taken
//! down since is in no video that is still handed out ([`Moments::day_video`]).
use std::time::Duration;

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, Turns},
    prelude::*,
    storage::Bucket,
};
use tokuly_proto::moments::{VlogDayVideo, VlogDayVideoStatus};

use crate::{Moments, vlogs::VlogRow};

/// The frame every list and player of the apps shows a vlog in.
const FRAME: (u32, u32) = (720, 960);
/// How long a video is kept from when it was asked for.
const KEPT_HOURS: i32 = 24;
/// How long the address of a file works.
const URL_TTL: Duration = Duration::from_secs(3600);
/// What a day of [`crate::vlogs::DAY_LIMIT`] clips takes on a slow CPU, with room to spare.
pub(crate) const TIME_LIMIT: Duration = Duration::from_secs(30 * 60);
/// A video still being made after this never will be: every try was cut off.
const GIVEN_UP_MINUTES: i32 = 90;

const MAKING: i16 = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_MAKING as i16;
const READY: i16 = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_READY as i16;
const FAILED: i16 = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_FAILED as i16;

/// Makes a day's video.
pub struct MakeDay;

impl Kind for MakeDay {
    type Payload = DayJob;
    const KIND: JobKind = JobKind::media("moments.vlog.day");
    const RETRIES: Retries = Retries { tries: 2, first: Duration::from_secs(10), longest: Duration::from_secs(60) };

    fn key(job: &DayJob) -> Option<String> {
        Some(job.video_id.to_string())
    }
}

/// Payload of [`MakeDay`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DayJob {
    pub video_id: Uuid,
}

#[derive(Debug, sqlx::FromRow)]
struct DayVideoRow {
    id: Uuid,
    date: NaiveDate,
    vlog_ids: Vec<Uuid>,
    status: i16,
    size_bytes: i64,
}

fn object_key(video_id: Uuid) -> String {
    format!("vlog-days/{video_id}.mp4")
}

fn ids(vlogs: &[VlogRow]) -> Vec<Uuid> {
    vlogs.iter().map(|vlog| vlog.id).collect()
}

/// The latest video of a day that is still kept, one that was given up as failed.
async fn latest(db: impl sqlx::PgExecutor<'_>, user_id: Uuid, date: NaiveDate) -> sqlx::Result<Option<DayVideoRow>> {
    sqlx::query_as(
        "SELECT id, date, vlog_ids, size_bytes,
                CASE WHEN status = $3 AND created_at < now() - make_interval(mins => $4) THEN $5 ELSE status END AS status
         FROM moment_day_videos
         WHERE user_id = $1 AND date = $2 AND created_at > now() - make_interval(hours => $6)
         ORDER BY created_at DESC, id DESC LIMIT 1",
    )
    .bind(user_id)
    .bind(date)
    .bind(MAKING)
    .bind(GIVEN_UP_MINUTES)
    .bind(FAILED)
    .bind(KEPT_HOURS)
    .fetch_optional(db)
    .await
}

impl Moments {
    /// The video of the caller's day as its clips are now, made if there is none yet.
    pub(crate) async fn make_day_video(&self, user_id: Uuid, date: &str) -> AppResult<VlogDayVideo> {
        let vlogs = self.my_vlogs(user_id, date).await?;
        let Some(date) = vlogs.first().map(|vlog| vlog.date) else {
            bail!(not_found, "VLOG_DAY_EMPTY", "nothing was filmed on this day");
        };
        let wanted = ids(&vlogs);
        let mut tx = self.core.db.begin().await?;
        // Two requests at once ask for one video.
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('moments:day-video:' || $1::text, 0))")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        let there = latest(&mut *tx, user_id, date).await?.filter(|row| row.vlog_ids == wanted && row.status != FAILED);
        let row = match there {
            Some(row) => row,
            None => {
                let row: DayVideoRow = sqlx::query_as(
                    "INSERT INTO moment_day_videos (user_id, date, vlog_ids) VALUES ($1, $2, $3)
                     RETURNING id, date, vlog_ids, status, size_bytes",
                )
                .bind(user_id)
                .bind(date)
                .bind(&wanted)
                .fetch_one(&mut *tx)
                .await?;
                jobs::enqueue(&mut tx, MakeDay, &DayJob { video_id: row.id }, EnqueueOptions::default()).await?;
                row
            }
        };
        tx.commit().await?;
        self.day_video_proto(row).await
    }

    /// The video of the caller's day, if one of the clips it has now was asked for.
    pub(crate) async fn day_video(&self, user_id: Uuid, date: &str) -> AppResult<Option<VlogDayVideo>> {
        let vlogs = self.my_vlogs(user_id, date).await?;
        let Some(date) = vlogs.first().map(|vlog| vlog.date) else { return Ok(None) };
        match latest(&self.core.db, user_id, date).await?.filter(|row| row.vlog_ids == ids(&vlogs)) {
            Some(row) => Ok(Some(self.day_video_proto(row).await?)),
            None => Ok(None),
        }
    }

    async fn day_video_proto(&self, row: DayVideoRow) -> AppResult<VlogDayVideo> {
        let url = if row.status == READY {
            let name = format!("vlog-{}.mp4", row.date);
            tokuly_media::download_url(&self.core, &object_key(row.id), &name, "video/mp4", URL_TTL).await?
        } else {
            String::new()
        };
        Ok(VlogDayVideo {
            date: row.date.to_string(),
            status: i32::from(row.status).into(),
            url,
            size_bytes: row.size_bytes,
            ..Default::default()
        })
    }

    /// Does one [`MakeDay`] job. What fails is not tried again: the owner sees it, and may ask again.
    pub async fn join_day(&self, video_id: Uuid) -> AppResult<()> {
        let db = &self.core.db;
        // In the order they were filmed, without what went since: such a video is not handed out,
        // and nobody waits for the rest of it.
        let assets: Vec<Uuid> = sqlx::query_scalar(
            "SELECT v.asset_id FROM moment_day_videos d
             CROSS JOIN LATERAL unnest(d.vlog_ids) WITH ORDINALITY AS wanted (id, place)
             JOIN moment_vlogs v ON v.id = wanted.id AND v.deleted_at IS NULL
             WHERE d.id = $1 AND d.status = $2 ORDER BY wanted.place",
        )
        .bind(video_id)
        .bind(MAKING)
        .fetch_all(db)
        .await?;
        let key = object_key(video_id);
        let (status, size) = match self.media.join_videos(&assets, FRAME, &key).await {
            Ok(Some(size)) => (READY, size as i64),
            Ok(None) => (FAILED, 0),
            Err(error) => {
                tracing::warn!(%video_id, %error, "a day's vlogs could not be joined");
                (FAILED, 0)
            }
        };
        let kept =
            sqlx::query("UPDATE moment_day_videos SET status = $2, size_bytes = $3 WHERE id = $1 AND status = $4")
                .bind(video_id)
                .bind(status)
                .bind(size)
                .bind(MAKING)
                .execute(db)
                .await?
                .rows_affected();
        if kept == 0 && status == READY {
            // Its owner's account went meanwhile, or another run was first and wrote the same file.
            let there: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM moment_day_videos WHERE id = $1)")
                .bind(video_id)
                .fetch_one(db)
                .await?;
            if !there {
                self.core.storage.delete(Bucket::Private, &key).await?;
            }
        }
        Ok(())
    }

    /// Removes the videos that were kept long enough, with their files.
    pub async fn purge_day_videos(&self) -> AppResult<usize> {
        let old: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moment_day_videos WHERE created_at < now() - make_interval(hours => $1) ORDER BY created_at",
        )
        .bind(KEPT_HOURS)
        .fetch_all(&self.core.db)
        .await?;
        self.remove_day_videos(&old).await?;
        Ok(old.len())
    }

    /// Removes every day's video of an account that is erased.
    pub(crate) async fn erase_day_videos(&self, user_id: Uuid) -> AppResult<()> {
        let all: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM moment_day_videos WHERE user_id = $1")
            .bind(user_id)
            .fetch_all(&self.core.db)
            .await?;
        self.remove_day_videos(&all).await
    }

    /// The files first: a row without its file is removed by the next run, a file without its row never.
    async fn remove_day_videos(&self, video_ids: &[Uuid]) -> AppResult<()> {
        let mut turns = Turns::new("removing the video of a day");
        for video_id in video_ids {
            turns.took(video_id, self.remove_day_video(*video_id).await);
        }
        turns.end()
    }

    async fn remove_day_video(&self, video_id: Uuid) -> AppResult<()> {
        self.core.storage.delete(Bucket::Private, &object_key(video_id)).await?;
        sqlx::query("DELETE FROM moment_day_videos WHERE id = $1").bind(video_id).execute(&self.core.db).await?;
        Ok(())
    }
}
