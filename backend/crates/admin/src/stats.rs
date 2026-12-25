//! Server stats for the operations dashboard: accounts, content volume, the
//! moderation queue, event/job backlogs and dependency health.
use std::{
    future::Future,
    time::{Duration, Instant},
};

use chrono::{DateTime, Days, Utc};
use tokuly_core::{
    backlog::{self, ConsumerBacklog, JOB_QUEUE},
    bus::{ConnectionState, STREAM_ANALYTICS, STREAM_EVENTS, STREAM_LOCATIONS},
    calendar::{day_of, start_of_day},
    prelude::*,
};
use tokuly_proto::admin::{
    BlockedPartition, ConsumerStats, ContentCount, DependencyStatus, GetServerStatsResponse, ModerationStats,
    QueueStats, SignupDay, StreamStats, UserStats,
};

use crate::Admin;

/// How long a dependency probe or the JetStream listing may take before it
/// is reported as failed; the dashboard must stay responsive during outages.
const PROBE_TIMEOUT: Duration = Duration::from_secs(3);

/// What the dashboard lists, in this order.
const STREAMS: &[&str] = &[STREAM_EVENTS, JOB_QUEUE, STREAM_ANALYTICS, STREAM_LOCATIONS];

/// Runs one health probe with a timeout and reports how it went.
async fn probe<F>(name: &str, check: F) -> DependencyStatus
where
    F: Future<Output = Result<(), String>>,
{
    let started = Instant::now();
    let (reachable, detail) = match tokio::time::timeout(PROBE_TIMEOUT, check).await {
        Ok(Ok(())) => (true, String::new()),
        Ok(Err(error)) => (false, error),
        Err(_) => (false, format!("no answer within {} s", PROBE_TIMEOUT.as_secs())),
    };
    DependencyStatus {
        name: name.to_owned(),
        reachable,
        latency_ms: started.elapsed().as_millis() as i64,
        detail,
        ..Default::default()
    }
}

impl Admin {
    /// A snapshot of the deployment for `SystemService.GetServerStats`.
    pub(crate) async fn server_stats(&self) -> AppResult<GetServerStatsResponse> {
        let (users, content, moderation, (outbox_pending, outbox_oldest_age_seconds), storage, newer_release) = tokio::try_join!(
            self.user_stats(),
            self.content_counts(),
            self.moderation_stats(),
            self.outbox_backlog(),
            self.storage_usage(),
            self.newer_release()
        )?;
        let (streams, dependencies, (alert_source, alerts)) =
            tokio::join!(self.stream_stats(), self.dependency_statuses(), self.alerts());
        Ok(GetServerStatsResponse {
            users: users.into(),
            content,
            moderation: moderation.into(),
            queues: QueueStats { outbox_pending, outbox_oldest_age_seconds, streams, ..Default::default() }.into(),
            dependencies,
            storage,
            alerts,
            alert_source: alert_source.into(),
            generated_at: ts(Utc::now()),
            mail_caught: self.core.cfg.mail_is_caught_on_a_public_address(),
            running_version: self.cfg.running_version.trim().to_owned(),
            newer_release: newer_release.into(),
            ..Default::default()
        })
    }

    async fn user_stats(&self) -> AppResult<UserStats> {
        let zone = self.cfg.stats_time_zone.parse().unwrap_or(chrono_tz::UTC);
        let today = day_of(now(), zone);
        let first_day = today - Days::new(13);
        let (total, new_today, new_7d, suspended, deletion_scheduled, verified): (i64, i64, i64, i64, i64, i64) =
            sqlx::query_as(
                "SELECT count(*),
                    count(*) FILTER (WHERE created_at >= $1),
                    count(*) FILTER (WHERE created_at >= now() - interval '7 days'),
                    count(*) FILTER (WHERE banned_at IS NOT NULL),
                    count(*) FILTER (WHERE deletion_scheduled_at IS NOT NULL),
                    count(*) FILTER (WHERE verified)
             FROM users WHERE deleted_at IS NULL",
            )
            .bind(start_of_day(today, zone))
            .fetch_one(&self.core.db)
            .await?;
        let activity = tokuly_identity::activity::activity(&self.core, start_of_day(today, zone)).await?;
        // Deleted accounts count too: a wave of sign-ups that staff removed
        // was still a wave.
        let days: Vec<(String, i64, i64)> = sqlx::query_as(
            "WITH days AS (
                SELECT generate_series($2::date, $3::date, interval '1 day')::date AS day
             ), counts AS (
                SELECT (created_at AT TIME ZONE $1)::date AS day,
                       count(*) AS signed_up,
                       count(*) FILTER (WHERE email_verified_at IS NOT NULL) AS confirmed
                FROM users
                WHERE created_at >= $4
                GROUP BY 1
             )
             SELECT to_char(day, 'YYYY-MM-DD'), coalesce(signed_up, 0), coalesce(confirmed, 0)
             FROM days LEFT JOIN counts USING (day) ORDER BY day",
        )
        .bind(zone.name())
        .bind(first_day)
        .bind(today)
        .bind(start_of_day(first_day, zone))
        .fetch_all(&self.core.db)
        .await?;
        let signups_by_day = days
            .into_iter()
            .map(|(day, signed_up, confirmed)| SignupDay { day, signed_up, confirmed, ..Default::default() })
            .collect();
        Ok(UserStats {
            signups_by_day,
            total,
            new_today,
            new_7d,
            active_sessions: activity.live_sessions,
            active_today: activity.today,
            active_7d: activity.last_7_days,
            active_30d: activity.last_30_days,
            suspended,
            deletion_scheduled,
            verified,
            ..Default::default()
        })
    }

    /// How much there is of what each domain has.
    async fn content_counts(&self) -> AppResult<Vec<ContentCount>> {
        let counts = self.core.content_tables.count(&self.core.db).await?;
        let proto = |c: tokuly_core::content_tables::ContentCount| ContentCount {
            name: c.name.to_owned(),
            count: c.count,
            approximate: c.approximate,
            ..Default::default()
        };
        Ok(counts.into_iter().map(proto).collect())
    }

    async fn moderation_stats(&self) -> AppResult<ModerationStats> {
        let (open_cases, unassigned_cases, resolved_7d, oldest_open): (i64, i64, i64, Option<DateTime<Utc>>) =
            sqlx::query_as(
                "SELECT count(*) FILTER (WHERE status = 'open'),
                    count(*) FILTER (WHERE status = 'open' AND assignee_id IS NULL),
                    count(*) FILTER (WHERE status = 'resolved' AND resolved_at >= now() - interval '7 days'),
                    min(created_at) FILTER (WHERE status = 'open')
             FROM moderation_cases",
            )
            .fetch_one(&self.core.db)
            .await?;
        let reports_24h: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM moderation_reports WHERE created_at >= now() - interval '24 hours'",
        )
        .fetch_one(&self.core.db)
        .await?;
        let open_appeals: i64 = sqlx::query_scalar("SELECT count(*) FROM moderation_appeals WHERE answered_at IS NULL")
            .fetch_one(&self.core.db)
            .await?;
        Ok(ModerationStats {
            open_appeals,
            open_cases,
            unassigned_cases,
            reports_24h,
            resolved_7d,
            oldest_open_case_at: opt_ts(oldest_open),
            ..Default::default()
        })
    }

    /// Events waiting in the outbox and the age of the oldest, in seconds.
    async fn outbox_backlog(&self) -> AppResult<(i64, i64)> {
        Ok(sqlx::query_as(
            "SELECT count(*), COALESCE(extract(epoch FROM now() - min(occurred_at)), 0)::bigint FROM outbox",
        )
        .fetch_one(&self.core.db)
        .await?)
    }

    /// JetStream streams and the job queue with their consumers' lag. Streams
    /// that cannot be read (NATS down) are left out; the `nats` dependency entry
    /// says why.
    async fn stream_stats(&self) -> Vec<StreamStats> {
        let listing = async {
            let mut streams = Vec::with_capacity(STREAMS.len());
            for name in STREAMS {
                let stats = match *name {
                    JOB_QUEUE => self.job_queue().await,
                    name => self.one_stream(name).await,
                };
                match stats {
                    Ok(stats) => streams.push(stats),
                    Err(error) => {
                        tracing::debug!(stream = name, %error, "stream stats unavailable")
                    }
                }
            }
            streams
        };
        tokio::time::timeout(PROBE_TIMEOUT, listing).await.unwrap_or_default()
    }

    async fn one_stream(&self, name: &'static str) -> Result<StreamStats, String> {
        let stream = self.core.bus.js.get_stream(self.core.bus.stream_name(name)).await.map_err(|e| e.to_string())?;
        let state = &stream.cached_info().state;
        let consumers = backlog::consumers(&self.core.bus, name).await.map_err(|e| e.to_string())?;
        Ok(StreamStats {
            name: name.to_owned(),
            messages: state.messages as i64,
            bytes: state.bytes as i64,
            consumers: consumers.into_iter().map(consumer_to_proto).collect(),
            ..Default::default()
        })
    }

    async fn job_queue(&self) -> Result<StreamStats, String> {
        let db = &self.core.db;
        let (kinds, jobs, bytes) =
            tokio::try_join!(backlog::job_kinds(db), backlog::queued_jobs(db), backlog::job_queue_bytes(db))
                .map_err(|e| e.to_string())?;
        Ok(StreamStats {
            name: JOB_QUEUE.to_owned(),
            messages: jobs as i64,
            bytes,
            consumers: kinds.into_iter().map(consumer_to_proto).collect(),
            ..Default::default()
        })
    }

    /// Probes every backing service concurrently.
    async fn dependency_statuses(&self) -> Vec<DependencyStatus> {
        let core = &self.core;
        let postgres = probe("postgres", async {
            sqlx::query_scalar::<_, i32>("SELECT 1").fetch_one(&core.db).await.map(drop).map_err(|e| e.to_string())
        });
        let valkey = probe("valkey", async { core.cache.ping().await.map_err(|e| e.to_string()) });
        let nats = probe("nats", async {
            match core.bus.client.connection_state() {
                ConnectionState::Connected => core.bus.client.flush().await.map_err(|e| e.to_string()),
                state => Err(format!("connection is {state}")),
            }
        });
        let clickhouse = probe("clickhouse", async {
            core.analytics.ch.query("SELECT 1").execute().await.map_err(|e| e.to_string())
        });
        let meilisearch = probe("meilisearch", async {
            match core.search.health().await {
                Ok(health) if health.status == "available" => Ok(()),
                Ok(health) => Err(format!("status is {}", health.status)),
                Err(e) => Err(e.to_string()),
            }
        });
        let (postgres, valkey, nats, clickhouse, meilisearch) =
            tokio::join!(postgres, valkey, nats, clickhouse, meilisearch);
        vec![postgres, valkey, nats, clickhouse, meilisearch]
    }
}

fn consumer_to_proto(consumer: ConsumerBacklog) -> ConsumerStats {
    ConsumerStats {
        pending: consumer.pending as i64,
        ack_pending: consumer.unacknowledged as i64,
        redelivered: consumer.redelivered as i64,
        oldest_at: opt_ts(consumer.oldest),
        blocked: consumer
            .blocked
            .into_iter()
            .map(|blocked| BlockedPartition {
                partition: i32::from(blocked.partition),
                event_id: blocked.event_id.to_string(),
                topic: blocked.topic,
                since: ts(blocked.since),
                ..Default::default()
            })
            .collect(),
        name: consumer.consumer,
        ..Default::default()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn probe_reports_success_failure_and_latency() {
        let up = probe("up", async { Ok(()) }).await;
        assert!(up.reachable && up.detail.is_empty() && up.latency_ms >= 0);
        let down = probe("down", async { Err("connection refused".to_owned()) }).await;
        assert!(!down.reachable);
        assert_eq!((down.name.as_str(), down.detail.as_str()), ("down", "connection refused"));
    }

    #[tokio::test(start_paused = true)]
    async fn probe_gives_up_after_the_timeout() {
        let stuck = probe("stuck", std::future::pending()).await;
        assert!(!stuck.reachable);
        assert!(stuck.detail.contains("no answer"), "{}", stuck.detail);
    }
}
