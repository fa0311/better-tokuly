//! The outbox relay: moves rows from the outbox to the bus, in order.
use std::{
    collections::HashMap,
    sync::{
        Arc,
        atomic::{AtomicI64, Ordering},
    },
    time::Duration,
};

use bytes::Bytes;
use chrono::{DateTime, Utc};
use futures::future::join_all;
use sqlx::{Connection as _, PgConnection, PgPool};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

use super::{Event, signal::Commits, subject};
use crate::{
    bus::Bus,
    error::{AppError, AppResult},
};

/// The session lock of the one relay that moves rows.
const RELAY_LOCK: &str = "core:outbox-relay";

const BATCH: usize = 200;

/// How long an event waits at the most that the relay is not told of; half of it
/// on average. As often as the workers look for jobs, one of which sends the
/// push that such an event may end in: nobody notices it, and it is one probe
/// of an index, by the one relay that holds the lock.
const LOOK_EVERY: Duration = Duration::from_millis(50);

/// How long a relay that stands by waits before it asks for the lock again.
const STAND_BY: Duration = Duration::from_secs(2);

/// How often a round that publishes checks that its connection, and with it
/// the lock, is still there.
const LOCK_CHECK: Duration = Duration::from_secs(1);

/// The longest a statement of the relay may take before its connection counts
/// as lost.
const STATEMENT_LIMIT: Duration = Duration::from_secs(15);

/// The largest message NATS takes when the server does not say (its default).
pub(super) const DEFAULT_MAX_PAYLOAD: usize = 1024 * 1024;
/// Room left for the headers that go with a message.
const HEADER_ROOM: usize = 4096;

/// When the relay that publishes to a [`Bus`] last got through a round (Unix
/// milliseconds; 0 before the first): a round that finds nothing to move
/// counts, and one that finds another relay at work; one that fails does not.
#[derive(Clone, Default)]
pub(crate) struct LastRound(Arc<AtomicI64>);

impl LastRound {
    fn is(&self, at: i64) {
        self.0.store(at, Ordering::Relaxed);
    }

    pub(crate) fn within(&self, within: Duration) -> bool {
        let at = self.0.load(Ordering::Relaxed);
        at > 0 && Utc::now().timestamp_millis() - at <= within.as_millis() as i64
    }
}

#[derive(sqlx::FromRow)]
struct OutboxRow {
    seq: i64,
    id: Uuid,
    topic: String,
    key: Option<Uuid>,
    actor_id: Option<Uuid>,
    data: serde_json::Value,
    occurred_at: DateTime<Utc>,
}

/// Moves outbox rows to JetStream until cancelled, each partition in the order
/// of its `seq`. Any number of instances may run: one holds the lock and works,
/// the others stand by and take over when its connection ends.
///
/// `seq` is given out while a transaction commits, one transaction at a time in
/// each partition (`0006_core_outbox_partitions.sql`): a row that can be seen
/// has a lower one than every row of its partition that cannot be seen yet. So
/// the rows of a partition leave in the order of the commits. None is passed
/// over either: the relay keeps no place, it takes what is there and deletes
/// what it has published, so a row with a low number that appears late, as
/// between partitions it may, is the first of the next round. Two relays at a
/// time would have to divide the partitions between them; one is far from being
/// the slowest part (`events_throughput.rs`).
///
/// It looks when it is told of a commit ([`super::signal`]), and every
/// [`LOOK_EVERY`] whether it was told or not.
///
/// Each event is published at least once. A round repeated after a failure
/// publishes the same event IDs again, which the stream drops within its
/// deduplication window (two minutes); rows that were published but cannot be
/// deleted for longer than that are published twice.
pub async fn run_outbox_relay(db: PgPool, bus: Bus, cancel: CancellationToken) {
    let mut commits = tokio::select! {
        _ = cancel.cancelled() => return,
        listening = Commits::listen(&bus) => listening.unwrap_or_else(|e| {
            tracing::warn!(error = %e, "the outbox relay is not told of commits; it only looks by itself");
            Commits::deaf()
        }),
    };
    tracing::info!("outbox relay started");
    let last_round = bus.last_round.clone();
    let mut relay = Relay { db, bus, conn: None, holds_lock: false };
    loop {
        let round = tokio::select! {
            _ = cancel.cancelled() => break,
            round = relay.round() => round,
        };
        let pause = match round {
            Ok(round) => {
                last_round.is(Utc::now().timestamp_millis());
                match round {
                    Round::Moved(count) if count >= BATCH => continue, // more waiting
                    Round::Moved(_) => {
                        tokio::select! {
                            _ = cancel.cancelled() => break,
                            _ = commits.next() => {}
                            _ = tokio::time::sleep(LOOK_EVERY) => {}
                        }
                        continue;
                    }
                    Round::StoodBy => STAND_BY,
                }
            }
            Err(e) => {
                tracing::error!(error = %e, "outbox relay round failed");
                // The lock goes with the connection: whoever can reach both
                // the database and the bus gets it.
                relay.let_go().await;
                Duration::from_secs(1)
            }
        };
        tokio::select! {
            _ = cancel.cancelled() => break,
            _ = tokio::time::sleep(pause) => {}
        }
    }
    relay.let_go().await;
    tracing::info!("outbox relay stopped");
}

enum Round {
    /// This many rows left the outbox.
    Moved(usize),
    /// Another relay holds the lock.
    StoodBy,
}

struct Relay {
    db: PgPool,
    bus: Bus,
    /// The connection the lock is held on. Not one of the pool's: a session
    /// lock lives and dies with its connection.
    conn: Option<PgConnection>,
    holds_lock: bool,
}

/// `statement`, unless it takes so long that its connection must be gone.
async fn limited<T>(statement: impl Future<Output = Result<T, sqlx::Error>>) -> AppResult<T> {
    match tokio::time::timeout(STATEMENT_LIMIT, statement).await {
        Ok(done) => Ok(done?),
        Err(_) => Err(AppError::internal(anyhow::anyhow!("the relay's connection does not answer"))),
    }
}

impl Relay {
    async fn let_go(&mut self) {
        self.holds_lock = false;
        if let Some(conn) = self.conn.take() {
            let _ = tokio::time::timeout(Duration::from_secs(2), conn.close()).await;
        }
    }

    async fn round(&mut self) -> AppResult<Round> {
        if self.conn.is_none() {
            let mut conn = limited(PgConnection::connect_with(&self.db.connect_options())).await?;
            // If this machine disappears, the server notices within half a
            // minute and frees the lock: by the keepalives while the
            // connection is idle, by the timeout while an answer is on its
            // way, when no keepalives are sent.
            limited(
                sqlx::raw_sql(
                    "SET tcp_keepalives_idle = 15; SET tcp_keepalives_interval = 5; SET tcp_keepalives_count = 3;
                     SET tcp_user_timeout = 30000",
                )
                .execute(&mut conn),
            )
            .await?;
            self.conn = Some(conn);
        }
        let conn = self.conn.as_mut().expect("connected above");
        if !self.holds_lock {
            let lock = sqlx::query_scalar("SELECT pg_try_advisory_lock(hashtextextended($1, 0))").bind(RELAY_LOCK);
            self.holds_lock = limited(lock.fetch_one(&mut *conn)).await?;
            if !self.holds_lock {
                return Ok(Round::StoodBy);
            }
            tracing::info!("outbox relay holds the lock");
        }
        let rows: Vec<OutboxRow> = limited(
            sqlx::query_as("SELECT seq, id, topic, key, actor_id, data, occurred_at FROM outbox ORDER BY seq LIMIT $1")
                .bind(BATCH as i64)
                .fetch_all(&mut *conn),
        )
        .await?;
        if rows.is_empty() {
            return Ok(Round::Moved(0));
        }
        let count = rows.len();
        // Losing the connection loses the lock, and another relay may be at
        // work: asked every second, and while the answer is out nothing more
        // is published. Asking comes first, so a process that was stopped for
        // a while asks before it goes on.
        let mut publishing = std::pin::pin!(publish_rows(&self.bus, rows));
        let mut check = tokio::time::interval_at(tokio::time::Instant::now() + LOCK_CHECK, LOCK_CHECK);
        check.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
        let (moved, failed) = loop {
            tokio::select! {
                biased;
                _ = check.tick() => {
                    limited(sqlx::query("SELECT 1").execute(&mut *conn)).await?;
                }
                result = &mut publishing => break result?,
            }
        };
        if !moved.is_empty() {
            limited(sqlx::query("DELETE FROM outbox WHERE seq = ANY($1)").bind(&moved).execute(&mut *conn)).await?;
        }
        match failed {
            Some(e) => Err(e),
            None => Ok(Round::Moved(count)),
        }
    }
}

/// A row ready for the bus.
struct Message {
    seq: i64,
    subject: String,
    event_id: Uuid,
    /// `None` for an event the bus does not take: it is dropped.
    payload: Option<Bytes>,
}

/// Publishes the rows and returns the `seq` of those that are done, and the
/// first error if any failed. Events of one key go one after the other, each
/// once the stream has stored the one before, so none can overtake; a failure
/// holds back the rest of its key. Different keys go at the same time.
async fn publish_rows(bus: &Bus, rows: Vec<OutboxRow>) -> AppResult<(Vec<i64>, Option<AppError>)> {
    let max_payload = bus.client.server_info().max_payload;
    // An event without a key is alone under its own ID.
    let mut chains: HashMap<Uuid, Vec<Message>> = HashMap::new();
    for row in rows {
        let chain = chains.entry(row.key.unwrap_or(row.id)).or_default();
        let (seq, event_id, subject) = (row.seq, row.id, subject(row.key, row.id, &row.topic));
        let event = Event {
            id: row.id,
            topic: row.topic,
            actor_id: row.actor_id,
            occurred_at: row.occurred_at,
            data: row.data,
        };
        let payload =
            serde_json::to_vec(&event).map_err(|e| AppError::internal(anyhow::anyhow!("event encode: {e}")))?;
        let payload = if too_large(payload.len(), max_payload) {
            // Recorded and dropped: it would fail every time and stop the relay.
            tracing::error!(
                %event_id,
                topic = %event.topic,
                bytes = payload.len(),
                max_payload,
                "dropping an event too large for the bus"
            );
            None
        } else {
            Some(payload.into())
        };
        chain.push(Message { seq, subject, event_id, payload });
    }
    let published = join_all(chains.into_values().map(|chain| publish_chain(bus, chain))).await;
    let mut moved = Vec::new();
    let mut failed = None;
    for (seqs, error) in published {
        moved.extend(seqs);
        failed = failed.or(error);
    }
    Ok((moved, failed))
}

async fn publish_chain(bus: &Bus, chain: Vec<Message>) -> (Vec<i64>, Option<AppError>) {
    let mut moved = Vec::with_capacity(chain.len());
    for message in chain {
        if let Some(payload) = message.payload
            && let Err(e) = bus.publish_durable(message.subject, payload, Some(&message.event_id.to_string())).await
        {
            return (moved, Some(e));
        }
        moved.push(message.seq);
    }
    (moved, None)
}

/// Whether an encoded event is too large for the bus to take: such a row
/// can never be published, and retrying it would hold back every row after
/// it.
pub(super) fn too_large(payload_len: usize, max_payload: usize) -> bool {
    let max = if max_payload == 0 { DEFAULT_MAX_PAYLOAD } else { max_payload };
    payload_len > max.saturating_sub(HEADER_ROOM)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_relay_runs_while_its_rounds_are_recent() {
        let now = Utc::now().timestamp_millis();
        let (last_round, limit) = (LastRound::default(), Duration::from_secs(30));
        assert!(!last_round.within(limit), "it never went round");
        last_round.is(now - 5_000);
        assert!(last_round.within(limit));
        last_round.is(now - 60_000);
        assert!(!last_round.within(limit), "stuck or failing for a minute");
    }

    #[test]
    fn events_too_large_for_the_bus_are_told_apart() {
        assert!(!too_large(1_000, 0), "an unknown limit is the NATS default");
        assert!(too_large(DEFAULT_MAX_PAYLOAD, 0));
        assert!(!too_large(500_000, 1024 * 1024));
        assert!(too_large(1024 * 1024 - 10, 1024 * 1024), "headers need room too");
        assert!(too_large(9 * 1024 * 1024, 8 * 1024 * 1024));
    }
}
