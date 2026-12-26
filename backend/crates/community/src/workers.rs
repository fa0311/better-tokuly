//! Background work: the event consumer, two jobs and four jobs by the
//! clock.
//!
//! | what | name | does |
//! |---|---|---|
//! | consumer | durable `community` | [`Community::handle_event`] for the topics in `cleanup` |
//! | job | `community.announce` | notifies the members about an announcement, in chunks |
//! | job | `community.sweep` | after a community or channel was deleted or changed visibility: the search documents of its threads, and what was deleted leaves its public addresses |
//! | by the clock | `community.hot` | recomputes the "hot" order of threads |
//! | by the clock | `community.trends` | recomputes which communities are trending |
//! | by the clock | `community.reminders` | sends event reminders that are due (every minute) |
//! | by the clock | `community.maintenance` | prunes expired bans and old declined requests, purges removed content whose retention is over (every ten minutes) |
use std::time::Duration;

use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    events::{self as core_events, ConsumeOptions},
    jobs::{self, EnqueueOptions, JobKind, Kind, Schedule, ServeOptions, Tick, Turns},
    outbound,
    prelude::*,
};
use tokuly_social::graph;

use crate::{
    Community,
    cleanup::CONSUMED_TOPICS,
    model::{CommunityRow, ThreadRow, community_columns, level, thread_columns},
    notices,
    retention::{withdraw_covers_of, withdraw_uploads_of_threads},
    threads,
};

/// Members notified per transaction while an announcement goes out.
const ANNOUNCE_CHUNK: i64 = 100;
/// Threads handled per transaction by a sweep.
const SWEEP_CHUNK: i64 = 200;
/// Threads scored per statement by the hot-score timer.
const HOT_BATCH: i64 = 500;
/// How long threads keep a hot score after their last activity.
const HOT_DAYS: i32 = 30;
/// The window the trending score looks at.
const TREND_DAYS: i32 = 7;
/// Days a declined join request is kept (and silently stands in the way of a new one).
const DECLINED_REQUEST_DAYS: i32 = 7;

/// Notify the members of a community about an announcement.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnnounceJob {
    pub thread_id: Uuid,
}

/// The job of an [`AnnounceJob`].
pub struct Announce;

impl Kind for Announce {
    type Payload = AnnounceJob;
    const KIND: JobKind = JobKind::worker("community.announce");

    fn key(job: &AnnounceJob) -> Option<String> {
        Some(job.thread_id.to_string())
    }
}

/// Sends the event reminders that are due, every minute.
struct Reminders;

impl Kind for Reminders {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("community.reminders");
}

/// Every ten minutes ([`Community::run_maintenance`]).
struct Maintenance;

impl Kind for Maintenance {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("community.maintenance");
}

/// Recomputes the "hot" order of threads, every `hot_interval_seconds`.
struct Hot;

impl Kind for Hot {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("community.hot");
}

/// Recomputes which communities are trending, every `trend_interval_seconds`.
struct Trends;

impl Kind for Trends {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("community.trends");
}

/// Bring the search documents in line with a community (or one channel of
/// it) that was deleted or changed visibility, and take what was deleted off
/// its public addresses.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SweepJob {
    pub community_id: Uuid,
    /// Only the threads of this channel.
    pub channel_id: Option<Uuid>,
}

/// The job of a [`SweepJob`]. It goes by what is on file when it runs, so one
/// that waits serves for every change until then.
pub struct Sweep;

impl Kind for Sweep {
    type Payload = SweepJob;
    const KIND: JobKind = JobKind::worker("community.sweep");

    fn key(job: &SweepJob) -> Option<String> {
        Some(match job.channel_id {
            Some(channel_id) => format!("{}:{channel_id}", job.community_id),
            None => job.community_id.to_string(),
        })
    }
}

impl Community {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let community = self.clone();
        // Run again: the thread says how far the telling got, and that is moved
        // in the transaction that tells a chunk.
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(Announce, options, move |job: AnnounceJob| {
            let community = community.clone();
            async move { community.run_announcement(job.thread_id).await }
        });

        let community = self.clone();
        // Run again: a reminder that went out is marked in its transaction.
        self.core.jobs.every(Reminders, Schedule::EveryMinutes(1, 0), move || {
            let community = community.clone();
            async move { community.send_due_reminders().await.map(drop) }
        });
        let community = self.clone();
        // Run again: what was past its time is gone.
        self.core.jobs.every(Maintenance, Schedule::EveryMinutes(10, 9), move || {
            let community = community.clone();
            async move { community.run_maintenance().await }
        });

        let community = self.clone();
        // Run again: the same scores.
        self.core.jobs.every(Hot, Schedule::about(self.cfg.hot_interval_seconds, 23), move || {
            let community = community.clone();
            async move { community.refresh_hot_scores().await.map(drop) }
        });

        let community = self.clone();
        // Run again: the same scores.
        self.core.jobs.every(Trends, Schedule::about(self.cfg.trend_interval_seconds, 53), move || {
            let community = community.clone();
            async move { community.refresh_trend_scores().await.map(drop) }
        });

        let community = self.clone();
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(Sweep, options, move |job: SweepJob| {
            let community = community.clone();
            async move { community.run_sweep(job).await }
        });
    }

    /// Starts the background work. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let community = self.clone();
        tokio::spawn(async move {
            let handler = community.clone();
            core_events::consume(
                community.core.bus.clone(),
                "community",
                &CONSUMED_TOPICS,
                // Erasing a busy member takes a while.
                ConsumeOptions::default(),
                community.core.shutdown.clone(),
                move |event| {
                    let community = handler.clone();
                    async move { community.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Queues a sweep in the transaction it follows from.
    pub(crate) async fn queue_sweep(&self, tx: &mut Transaction<'_, Postgres>, job: SweepJob) -> AppResult<()> {
        jobs::enqueue(tx, Sweep, &job, EnqueueOptions::default()).await
    }

    /// Notifies the members about an announcement: everyone whose level
    /// lets announcements through, the author aside. Works in chunks with
    /// the progress stored on the thread, so a retry or a second worker
    /// continues instead of starting over.
    pub async fn run_announcement(&self, thread_id: Uuid) -> AppResult<()> {
        loop {
            // What a chunk needs from elsewhere is read before its transaction
            // opens: a worker holding the thread's lock never asks the pool for
            // a second connection. Who wrote it never changes.
            let thread = self.thread_by_id(thread_id).await?;
            // Nobody hears from someone they have a block with — unless the
            // thread is anonymous, where the silence would name the author.
            let skip = match &thread {
                Some(thread) if !thread.anonymous => graph::blocked_ids_either(&self.core, thread.author_id).await?,
                _ => Vec::new(),
            };

            let mut tx = self.core.db.begin().await?;
            // The lock makes two workers on one announcement take turns.
            let pending: Option<Option<Uuid>> = sqlx::query_scalar(
                "SELECT announce_cursor FROM community_threads
                 WHERE id = $1 AND announced_at IS NOT NULL AND announce_done_at IS NULL FOR UPDATE",
            )
            .bind(thread_id)
            .fetch_optional(&mut *tx)
            .await?;
            let Some(cursor) = pending else { return Ok(()) };
            // As it is now that it is locked: it may have been deleted, hidden or
            // taken off the announcements since it was read above.
            let thread: Option<ThreadRow> =
                sqlx::query_as(concat!("SELECT ", thread_columns!(), " FROM community_threads t WHERE t.id = $1"))
                    .bind(thread_id)
                    .fetch_optional(&mut *tx)
                    .await?;
            let thread = thread.filter(|thread| thread.is_visible() && thread.announcement);
            // Nor is anybody told of a thread whose community was closed.
            let community: Option<CommunityRow> = match &thread {
                Some(thread) => {
                    sqlx::query_as(concat!(
                        "SELECT ",
                        community_columns!(),
                        " FROM communities c WHERE c.id = $1 AND c.deleted_at IS NULL"
                    ))
                    .bind(thread.community_id)
                    .fetch_optional(&mut *tx)
                    .await?
                }
                None => None,
            };
            let (Some(thread), Some(community)) = (thread, community) else {
                // Deleted, hidden, no longer an announcement or its community closed: nothing to tell.
                sqlx::query("UPDATE community_threads SET announce_done_at = now() WHERE id = $1")
                    .bind(thread_id)
                    .execute(&mut *tx)
                    .await?;
                tx.commit().await?;
                return Ok(());
            };
            let recipients: Vec<Uuid> = sqlx::query_scalar(
                "SELECT user_id FROM community_members
                 WHERE community_id = $1 AND notification_level IN ($2, $3) AND user_id <> $4
                   AND ($5::uuid IS NULL OR user_id > $5) AND NOT (user_id = ANY($6))
                 ORDER BY user_id LIMIT $7",
            )
            .bind(community.id)
            .bind(level::ALL)
            .bind(level::MENTIONS)
            .bind(thread.author_id)
            .bind(cursor)
            .bind(&skip)
            .bind(ANNOUNCE_CHUNK)
            .fetch_all(&mut *tx)
            .await?;
            for recipient in &recipients {
                let notice = notices::announcement(*recipient, &community, &thread);
                let notice = if thread.anonymous { notice } else { notice.actor(thread.author_id) };
                outbound::notify(&mut *tx, &notice).await?;
            }
            let done = (recipients.len() as i64) < ANNOUNCE_CHUNK;
            sqlx::query(
                "UPDATE community_threads SET announce_cursor = coalesce($2, announce_cursor),
                        announce_done_at = CASE WHEN $3 THEN now() END
                 WHERE id = $1",
            )
            .bind(thread_id)
            .bind(recipients.last().copied())
            .bind(done)
            .execute(&mut *tx)
            .await?;
            tx.commit().await?;
            if done {
                return Ok(());
            }
        }
    }

    /// Walks the threads of a community (or one channel) and puts search
    /// in line with what the threads now are: threads that are gone —
    /// deleted, or of a closed community — leave the index; the others are
    /// indexed again, which adds or removes them as the community's
    /// visibility says. The uploads of what is gone leave their public
    /// addresses, the covers of a closed community's events too; they stay on
    /// file until the retention is over (see `retention`).
    pub async fn run_sweep(&self, job: SweepJob) -> AppResult<()> {
        let db = &self.core.db;
        // Closed communities included: closing is what most sweeps are about.
        let community: Option<CommunityRow> =
            sqlx::query_as(concat!("SELECT ", community_columns!(), " FROM communities c WHERE c.id = $1"))
                .bind(job.community_id)
                .fetch_optional(db)
                .await?;
        let Some(community) = community else { return Ok(()) };
        let closed = community.deleted_at.is_some();
        if closed {
            withdraw_covers_of(&self.core, community.id).await?;
        }
        let mut after: Option<Uuid> = None;
        loop {
            let threads: Vec<ThreadRow> = sqlx::query_as(concat!(
                "SELECT ",
                thread_columns!(),
                " FROM community_threads t
                  WHERE t.community_id = $1 AND ($2::uuid IS NULL OR t.channel_id = $2) AND ($3::uuid IS NULL OR t.id > $3)
                  ORDER BY t.id LIMIT $4"
            ))
            .bind(community.id)
            .bind(job.channel_id)
            .bind(after)
            .bind(SWEEP_CHUNK)
            .fetch_all(db)
            .await?;
            let Some(last) = threads.last() else { break };
            after = Some(last.id);
            let mut tx = db.begin().await?;
            let gone: Vec<Uuid> =
                threads.iter().filter(|thread| closed || thread.deleted_at.is_some()).map(|thread| thread.id).collect();
            withdraw_uploads_of_threads(&mut tx, &gone).await?;
            for thread in &threads {
                if closed || thread.deleted_at.is_some() {
                    outbound::unindex(&mut *tx, "thread", thread.id).await?;
                } else {
                    outbound::index(&mut *tx, threads::search_doc(&community, thread)).await?;
                }
            }
            tx.commit().await?;
            if (threads.len() as i64) < SWEEP_CHUNK {
                break;
            }
        }
        Ok(())
    }

    /// Recomputes the hot score of threads active in the last weeks and
    /// lets older ones drop to zero. Returns how many threads were scored.
    pub async fn refresh_hot_scores(&self) -> AppResult<u64> {
        let db = &self.core.db;
        // In batches, each its own short statement: a reply waits for the
        // row lock of its thread for one batch at most, never for a pass
        // over every active thread.
        let mut scored = 0;
        let mut after: Option<Uuid> = None;
        loop {
            let batch: Vec<Uuid> = sqlx::query_scalar(
                "SELECT id FROM community_threads
                 WHERE deleted_at IS NULL AND last_activity_at > now() - make_interval(days => $1)
                   AND ($2::uuid IS NULL OR id > $2)
                 ORDER BY id LIMIT $3",
            )
            .bind(HOT_DAYS)
            .bind(after)
            .bind(HOT_BATCH)
            .fetch_all(db)
            .await?;
            let Some(last) = batch.last() else { break };
            after = Some(*last);
            let updated = sqlx::query(
                "UPDATE community_threads SET hot_score = community_hot_score(
                     reply_count, like_count, comment_count, created_at, last_activity_at, now())
                 WHERE id = ANY($1) AND deleted_at IS NULL",
            )
            .bind(&batch)
            .execute(db)
            .await?;
            scored += updated.rows_affected();
            if (batch.len() as i64) < HOT_BATCH {
                break;
            }
        }
        // Threads that fell out of the window: each is touched once.
        loop {
            let faded = sqlx::query(
                "UPDATE community_threads SET hot_score = 0 WHERE id IN (
                     SELECT id FROM community_threads
                     WHERE hot_score > 0 AND last_activity_at <= now() - make_interval(days => $1) LIMIT $2)",
            )
            .bind(HOT_DAYS)
            .bind(HOT_BATCH)
            .execute(db)
            .await?;
            if (faded.rows_affected() as i64) < HOT_BATCH {
                break;
            }
        }
        Ok(scored)
    }

    /// Recomputes the trend score of every community that has (or had)
    /// something going on: new members count three, new threads two, new
    /// replies one, over the last week — divided by a gentle function of
    /// the size, so a small community that doubles outranks a big one that
    /// merely stays busy. Returns how many scores changed.
    pub async fn refresh_trend_scores(&self) -> AppResult<u64> {
        let updated = sqlx::query(
            "WITH joins AS (
                 SELECT community_id, count(*) AS n FROM community_members
                 WHERE joined_at > now() - make_interval(days => $1) GROUP BY community_id
             ), threads AS (
                 SELECT community_id, count(*) AS n FROM community_threads
                 WHERE created_at > now() - make_interval(days => $1) AND deleted_at IS NULL AND state = 1
                 GROUP BY community_id
             ), replies AS (
                 SELECT community_id, count(*) AS n FROM community_replies
                 WHERE created_at > now() - make_interval(days => $1) AND deleted_at IS NULL AND state = 1
                 GROUP BY community_id
             ), scored AS (
                 SELECT c.id,
                        (3 * coalesce(j.n, 0) + 2 * coalesce(t.n, 0) + coalesce(r.n, 0))::double precision
                            / power(c.member_count + 10, 0.3) AS score
                 FROM communities c
                 LEFT JOIN joins j ON j.community_id = c.id
                 LEFT JOIN threads t ON t.community_id = c.id
                 LEFT JOIN replies r ON r.community_id = c.id
                 WHERE c.deleted_at IS NULL
                   AND (j.n IS NOT NULL OR t.n IS NOT NULL OR r.n IS NOT NULL OR c.trend_score > 0)
             )
             UPDATE communities c SET trend_score = scored.score
             FROM scored WHERE c.id = scored.id AND c.trend_score IS DISTINCT FROM scored.score",
        )
        .bind(TREND_DAYS)
        .execute(&self.core.db)
        .await?;
        Ok(updated.rows_affected())
    }

    /// Housekeeping: bans that ran out and declined requests that are old
    /// enough to be asked again are deleted; removed content whose
    /// retention is over is purged.
    pub async fn run_maintenance(&self) -> AppResult<()> {
        let mut turns = Turns::new("community maintenance");
        turns.took("removed content", self.purge_removed().await);
        turns.took("bans that ran out", self.forget_ended_bans().await);
        turns.took("declined requests", self.forget_declined_requests().await);
        turns.end()
    }

    async fn forget_ended_bans(&self) -> AppResult<()> {
        sqlx::query("DELETE FROM community_bans WHERE expires_at <= now()").execute(&self.core.db).await?;
        Ok(())
    }

    async fn forget_declined_requests(&self) -> AppResult<()> {
        sqlx::query("DELETE FROM community_join_requests WHERE declined_at < now() - make_interval(days => $1)")
            .bind(DECLINED_REQUEST_DAYS)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }
}
