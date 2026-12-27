//! Background work: the location stream consumer, the event consumer, the
//! history flusher, and the jobs: what expires, SOS alerts nobody resolved,
//! stuck imports, and the daily retention pass.
use std::{
    collections::HashMap,
    hash::{Hash as _, Hasher as _},
    time::Duration,
};

use async_nats::jetstream::{AckKind, Message};
use chrono::Utc;
use futures::StreamExt as _;
use tokio::sync::mpsc;
use tokuly_core::{
    bus::{STREAM_LOCATIONS, StartAt},
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick, Turns},
    prelude::*,
    presence::{LOCATION_SUBJECT_PREFIX, LocationReport},
};
use tokuly_identity::settings;
use tokuly_proto::geo::LocationSample;

use crate::{Geo, consumers, imports, owed};

/// Durable name of the location stream consumer; worker processes share it.
const LOCATION_CONSUMER: &str = "geo-pipeline";
/// How long a sample may be in processing before it is redelivered.
const LOCATION_ACK_WAIT: Duration = Duration::from_secs(60);
const LOCATION_MAX_DELIVER: i64 = 5;
/// Samples queued per lane before the consumer stops pulling.
const LANE_DEPTH: usize = 256;
const FLUSH_EVERY: Duration = Duration::from_secs(2);
/// Users per retention delete.
const RETENTION_BATCH: usize = 500;

/// The lane a user's samples go through: always the same one, so they are
/// processed in the order they arrived.
fn lane_of(user_id: Uuid, lanes: usize) -> usize {
    let mut hasher = std::collections::hash_map::DefaultHasher::new();
    user_id.hash(&mut hasher);
    (hasher.finish() % lanes.max(1) as u64) as usize
}

/// Ends the SOS alerts nobody resolved in time, every 15 seconds. A kind of its own, so that no other expiry holds it up.
struct Sos;

impl Kind for Sos {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("geo.sos");
}

/// Ends everything else whose time is up ([`Geo::sweep`]), every 15 seconds.
struct Sweep;

impl Kind for Sweep {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("geo.sweep");
}

/// Fails the imports whose job died and deletes their files, every ten minutes.
struct StuckImports;

impl Kind for StuckImports {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("geo.stuck_imports");
}

/// Location history past its retention, old rows, drops past their evidence period and the visit counts of places, every day.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("geo.housekeeping");
}

impl Geo {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let geo = self.clone();
        // Reading an export is memory and CPU work: few at a time per worker process.
        // Again after success: the import has ended, nothing is read. After
        // half of it: what is there already is not added twice.
        let options = ServeOptions { concurrency: geo.cfg.import_concurrency, time_limit: imports::TIME_LIMIT };
        self.core.jobs.serve(imports::ReadHistory, options, move |job: imports::ImportJob| {
            let geo = geo.clone();
            async move { geo.run_import(job.import_id).await }
        });

        let geo = self.clone();
        // Again after success: said once more, as it is then.
        self.core.jobs.serve(owed::Tell, ServeOptions::default(), move |owed: owed::Owed| {
            let geo = geo.clone();
            async move { geo.tell_owed(owed).await }
        });

        let geo = self.clone();
        // Again after success: those imports have ended.
        self.core.jobs.every(StuckImports, Schedule::EveryMinutes(10, 8), move || {
            let geo = geo.clone();
            async move {
                let ended = geo.expire_stuck_imports_everywhere().await?;
                if ended > 0 {
                    tracing::warn!(ended, "imports whose job died were failed");
                }
                Ok(())
            }
        });

        let geo = self.clone();
        // Again after success: what is past its retention is gone, and counting
        // again finds the same counts.
        self.core.jobs.every(Housekeeping, Schedule::DailyAt(18, 26), move || {
            let geo = geo.clone();
            async move {
                let mut turns = Turns::new("geo housekeeping");
                if let Some(users) = turns.took("retention", geo.enforce_retention().await) {
                    tracing::info!(users, "location history retention applied");
                }
                turns.took("pruning", geo.prune().await);
                turns.took("drops", geo.purge_drops().await);
                turns.took("visit counts", geo.count_visits().await);
                turns.end()
            }
        });

        let geo = self.clone();
        // Again after success: an SOS ends once, in the transaction that
        // requests the notifications of the people it alerted. Open apps are
        // told after it: a run that dies in between leaves them to the notification.
        self.core.jobs.every(Sos, Schedule::EverySeconds(15), move || {
            let geo = geo.clone();
            async move { geo.expire_sos().await.map(drop) }
        });

        let geo = self.clone();
        // Again after success: what has ended is not due. That a trip or a
        // ghost rule ended is owed to open apps ([`owed`]). Of the rest they are
        // told after it ended: a run that dies in between leaves them as they
        // were until they next ask.
        self.core.jobs.every(Sweep, Schedule::EverySeconds(15), move || {
            let geo = geo.clone();
            async move { geo.sweep().await }
        });
    }

    /// Starts the background work of the geo domain (worker processes only).
    pub fn spawn_workers(&self) {
        let geo = self.clone();
        tokio::spawn(async move { geo.run_location_consumer().await });

        let geo = self.clone();
        tokio::spawn(async move {
            let handler = geo.clone();
            events::consume(
                geo.core.bus.clone(),
                "geo",
                consumers::TOPICS,
                ConsumeOptions::default(),
                geo.core.shutdown.clone(),
                move |event| {
                    let geo = handler.clone();
                    async move { geo.handle_event(&event).await }
                },
            )
            .await;
        });

        let geo = self.clone();
        // A loop and no job: every process writes out what it holds in memory itself.
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(FLUSH_EVERY);
            tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                tokio::select! {
                    _ = geo.core.shutdown.cancelled() => break,
                    _ = tick.tick() => {}
                }
                if let Err(e) = geo.flush_history().await {
                    tracing::warn!(error = %e, "location history not written; will retry");
                }
            }
            // Whatever is still buffered when the process stops.
            if let Err(e) = geo.flush_history().await {
                tracing::error!(error = %e, "location history lost at shutdown");
            }
        });
    }

    /// Ends what has run out of time, SOS alerts apart ([`Geo::expire_sos`]):
    /// timed ghost rules, live shares, waiting place alerts, abandoned trips,
    /// gatherings whose members went silent, and drops. One that fails keeps no other
    /// from ending; the first failure is returned. Public so tests and
    /// operators can trigger it.
    pub async fn sweep(&self) -> AppResult<()> {
        let parts: [(&str, AppResult<u64>); 6] = [
            ("ghost rules", self.expire_ghost_rules().await),
            ("live shares", self.expire_live_shares().await),
            ("place alerts", self.expire_place_alerts().await),
            ("trips", self.expire_trips().await),
            ("gatherings", self.expire_gatherings().await),
            ("drops", self.expire_drops().await),
        ];
        let mut failed = Ok(());
        for (part, result) in parts {
            match result {
                Ok(0) => {}
                Ok(ended) => tracing::debug!(part, ended, "expired"),
                Err(e) => {
                    tracing::error!(part, error = %e, "expiry failed");
                    failed = failed.and(Err(e));
                }
            }
        }
        failed
    }

    /// Deletes raw history older than each user's `location_history_days`
    /// (0 keeps it forever). Returns how many users have a limit.
    pub async fn enforce_retention(&self) -> AppResult<u64> {
        let now = Utc::now();
        let mut limited = 0;
        let mut turns = Turns::new("applying the location history limit");
        let mut after = Uuid::nil();
        loop {
            // Only accounts that ever changed their privacy settings can have a limit.
            let page: Vec<(Uuid, serde_json::Value)> =
                sqlx::query_as("SELECT id, privacy FROM users WHERE id > $1 AND deleted_at IS NULL AND privacy <> '{}'::jsonb ORDER BY id LIMIT 1000")
                    .bind(after)
                    .fetch_all(&self.core.db)
                    .await?;
            let Some((last, _)) = page.last() else { break };
            after = *last;
            let mut by_days: HashMap<i32, Vec<Uuid>> = HashMap::new();
            for (user_id, privacy) in &page {
                let days = settings::privacy_from_json(privacy).location_history_days;
                if days > 0 {
                    by_days.entry(days).or_default().push(*user_id);
                }
            }
            for (days, users) in by_days {
                for batch in users.chunks(RETENTION_BATCH) {
                    let went = self.delete_points_before(batch, now - chrono::Duration::days(days as i64)).await;
                    let who = format_args!("{} accounts from {} on, {days} days", batch.len(), batch[0]);
                    if turns.took(who, went).is_some() {
                        limited += batch.len() as u64;
                    }
                }
            }
        }
        turns.end().map(|()| limited)
    }

    /// Deletes rows nobody will look at again: place alerts that ended a
    /// month ago, live shares that ended a week ago, gatherings and SOS
    /// alerts over after a year.
    pub async fn prune(&self) -> AppResult<()> {
        let mut turns = Turns::new("pruning what nobody looks at on the map any more");
        for (rows, statement) in [
            (
                "place alerts",
                "DELETE FROM geo_place_alerts WHERE status IN (3, 4, 5) AND created_at < now() - interval '30 days'",
            ),
            ("live shares", "DELETE FROM geo_live_shares WHERE ended_at < now() - interval '7 days'"),
            ("gatherings", "DELETE FROM geo_gatherings WHERE ended_at < now() - interval '365 days'"),
            ("SOS alerts", "DELETE FROM geo_sos WHERE resolved_at < now() - interval '365 days'"),
        ] {
            turns.took(rows, sqlx::query(statement).execute(&self.core.db).await.map_err(AppError::from));
        }
        turns.took("trips", self.prune_trips().await);
        turns.end()
    }

    /// A trip's recap is not kept longer than the trip.
    async fn prune_trips(&self) -> AppResult<()> {
        // No plan lists it any more: nobody needs to be told if it goes.
        sqlx::query("UPDATE geo_trips SET seen_by = '{}' WHERE plan_id IS NOT NULL AND seen_by <> '{}' AND ended_at < now() - interval '24 hours'")
            .execute(&self.core.db)
            .await?;
        loop {
            let mut tx = self.core.db.begin().await?;
            let trips: Vec<Uuid> = sqlx::query_scalar(
                "SELECT id FROM geo_trips WHERE status <> 1 AND ended_at < now() - interval '365 days' LIMIT 500",
            )
            .fetch_all(&mut *tx)
            .await?;
            self.forget_recaps(&mut tx, &trips).await?;
            sqlx::query("DELETE FROM geo_trips WHERE id = ANY($1)").bind(&trips).execute(&mut *tx).await?;
            tx.commit().await?;
            if trips.len() < 500 {
                return Ok(());
            }
        }
    }

    /// Consumes location samples forwarded by the realtime gateway until
    /// shutdown. Samples are spread over lanes by user, so one user's samples
    /// are processed in order while different users proceed in parallel.
    async fn run_location_consumer(&self) {
        let shutdown = self.core.shutdown.clone();
        let lanes: Vec<mpsc::Sender<(Message, LocationReport<LocationSample>)>> = (0..self.cfg.pipeline_lanes)
            .map(|_| {
                let (sender, mut receiver) = mpsc::channel::<(Message, LocationReport<LocationSample>)>(LANE_DEPTH);
                let geo = self.clone();
                tokio::spawn(async move {
                    while let Some((message, report)) = receiver.recv().await {
                        geo.process_stream_sample(message, report).await;
                    }
                });
                sender
            })
            .collect();
        let filter = format!("{LOCATION_SUBJECT_PREFIX}.>");
        while !shutdown.is_cancelled() {
            let consumer = match self
                .core
                .bus
                .durable_consumer(
                    STREAM_LOCATIONS,
                    LOCATION_CONSUMER,
                    vec![filter.clone()],
                    LOCATION_ACK_WAIT,
                    LOCATION_MAX_DELIVER,
                    StartAt::New,
                )
                .await
            {
                Ok(consumer) => consumer,
                Err(e) => {
                    tracing::error!(error = %e, "location consumer setup failed; retrying");
                    tokio::time::sleep(Duration::from_secs(2)).await;
                    continue;
                }
            };
            let mut messages = match consumer.messages().await {
                Ok(messages) => messages,
                Err(e) => {
                    tracing::error!(error = %e, "location stream failed; retrying");
                    tokio::time::sleep(Duration::from_secs(2)).await;
                    continue;
                }
            };
            tracing::info!(lanes = lanes.len(), "location pipeline started");
            loop {
                let next = tokio::select! {
                    _ = shutdown.cancelled() => return,
                    next = messages.next() => next,
                };
                let message = match next {
                    Some(Ok(message)) => message,
                    Some(Err(e)) => {
                        tracing::warn!(error = %e, "location stream error; reconnecting");
                        break;
                    }
                    None => break,
                };
                let report: LocationReport<LocationSample> = match serde_json::from_slice(&message.payload) {
                    Ok(report) => report,
                    Err(e) => {
                        tracing::warn!(error = %e, "undecodable location sample dropped");
                        let _ = message.ack_with(AckKind::Term).await;
                        continue;
                    }
                };
                // A full lane makes us wait here, which stops pulling: backpressure onto the stream.
                if lanes[lane_of(report.user_id, lanes.len())].send((message, report)).await.is_err() {
                    return;
                }
            }
            tokio::time::sleep(Duration::from_millis(500)).await;
        }
    }

    async fn process_stream_sample(&self, message: Message, report: LocationReport<LocationSample>) {
        let user_id = report.user_id;
        let delivered = message.info().map(|info| info.delivered).unwrap_or(1);
        match self.ingest(report).await {
            Ok(()) => {
                if let Err(e) = message.ack().await {
                    tracing::warn!(%user_id, error = %e, "location sample ack failed");
                }
            }
            Err(e) if delivered >= LOCATION_MAX_DELIVER => {
                tracing::error!(%user_id, error = %e, "location sample failed permanently; dropped");
                let _ = message.ack_with(AckKind::Term).await;
            }
            Err(e) => {
                tracing::warn!(%user_id, delivered, error = %e, "location sample failed; will retry");
                let _ = message.ack_with(AckKind::Nak(Some(Duration::from_secs(1 << delivered.clamp(0, 5))))).await;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_user_always_gets_the_same_lane() {
        let user = Uuid::now_v7();
        let lane = lane_of(user, 16);
        assert!(lane < 16);
        assert_eq!(lane_of(user, 16), lane);
        assert_eq!(lane_of(user, 1), 0);
        assert_eq!(lane_of(user, 0), 0, "a misconfigured lane count cannot divide by zero");
        // Different users spread out.
        let lanes: std::collections::HashSet<usize> = (0..200).map(|_| lane_of(Uuid::now_v7(), 16)).collect();
        assert!(lanes.len() > 8);
    }
}
