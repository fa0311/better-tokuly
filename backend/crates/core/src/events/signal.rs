//! Says that a transaction with events has committed, so that the relay does
//! not wait for its next look.
//!
//! PostgreSQL could say so (NOTIFY in a trigger, or `emit` itself), but
//! transactions that notify commit one at a time on the whole server, each
//! waiting for the disk while it holds the others back. So the process that
//! wrote the events says it, after the commit, on the bus.
//!
//! Nobody has to remember that: a transaction holds a connection of the pool
//! and gives it back when it has ended. For a moment after [`super::emit`],
//! each connection that comes back may be the one that wrote the event, so the
//! relay is told to look ([`Written::returned`]). A look that finds nothing
//! costs one probe of an index; to know which connection it was would cost
//! every request a statement. What this misses, the relay finds with its next
//! look of its own: events written by SQL without `emit`, or in a transaction
//! that goes on for long after it, or when the bus lost the message.
use std::{
    sync::Arc,
    time::{Duration, Instant},
};

use futures::{FutureExt as _, StreamExt as _};
use parking_lot::Mutex;
use tokio::sync::Notify;
use tokio_util::sync::CancellationToken;

use crate::{bus::Bus, error::AppResult};

/// Core NATS, heard by every relay of the deployment.
const SUBJECT: &str = "sys.outbox.written";

/// How long after an event was written its transaction is expected to end.
const COMMITS_WITHIN: Duration = Duration::from_secs(1);

/// At most this often a process tells the relay: a busy one has a connection
/// coming back all the time.
const TELL_EVERY: Duration = Duration::from_millis(5);

/// When `emit` last wrote in this process. Not of a pool: `emit` gets no more
/// than a connection.
static WROTE_AT: Mutex<Option<Instant>> = Mutex::new(None);

/// Notes that an event is being written.
pub(super) fn writing() {
    *WROTE_AT.lock() = Some(Instant::now());
}

/// Tells the relays about the commits of one pool.
#[derive(Clone, Default)]
pub(crate) struct Written(Arc<Notify>);

impl Written {
    /// For each connection given back to the pool.
    pub(crate) fn returned(&self) {
        if WROTE_AT.lock().is_some_and(|at| at.elapsed() < COMMITS_WITHIN) {
            self.0.notify_one();
        }
    }

    /// Passes it on until cancelled: apart from the pool, which must not wait
    /// for the bus.
    pub(crate) async fn announce(self, bus: Bus, cancel: CancellationToken) {
        let tell = async {
            loop {
                self.0.notified().await;
                if let Err(e) = bus.publish(SUBJECT, "").await {
                    tracing::debug!(error = %e, "the relay was not told of new events; it finds them itself");
                }
                tokio::time::sleep(TELL_EVERY).await;
            }
        };
        tokio::select! {
            _ = cancel.cancelled() => {}
            () = tell => {}
        }
    }
}

/// What a relay hears of commits.
pub(super) struct Commits(Option<async_nats::Subscriber>);

impl Commits {
    pub(super) async fn listen(bus: &Bus) -> AppResult<Self> {
        Ok(Self(Some(bus.subscribe(SUBJECT).await?)))
    }

    pub(super) fn deaf() -> Self {
        Self(None)
    }

    /// Until something has been committed since the last call.
    pub(super) async fn next(&mut self) {
        let Some(told) = &mut self.0 else { return std::future::pending().await };
        if told.next().await.is_none() {
            self.0 = None;
            return;
        }
        // The next look finds the events of all of them.
        while let Some(Some(_)) = told.next().now_or_never() {}
    }
}

#[cfg(test)]
mod tests {
    use uuid::Uuid;

    use super::*;
    use crate::{
        db,
        events::{Key, emit},
    };

    /// Whether a signal comes within `limit`.
    async fn told(commits: &mut Commits, limit: Duration) -> bool {
        tokio::time::timeout(limit, commits.next()).await.is_ok()
    }

    #[tokio::test]
    async fn the_relay_is_told_after_the_commit_and_not_before() {
        let env = |name: &str, default: &str| std::env::var(name).unwrap_or_else(|_| default.to_owned());
        let nats = env("TOKULY_NATS_URL", "nats://localhost:4222");
        let postgres = env("TOKULY_DATABASE_URL", "postgres://tokuly:tokuly@localhost:5432/tokuly");
        // A namespace of its own, so that only this pool is heard.
        let bus = Bus::connect(&nats, &format!("signal_{}", Uuid::now_v7().simple())).await.unwrap();
        let written = Written::default();
        let pool = db::connect(&postgres, 3, written.clone()).await.unwrap();
        let stop = CancellationToken::new();
        let _stop = stop.clone().drop_guard();
        tokio::spawn(written.announce(bus.clone(), stop));
        let mut commits = Commits::listen(&bus).await.unwrap();
        bus.client.flush().await.unwrap();

        // An outbox that only this transaction's connection sees.
        let mut tx = pool.begin().await.unwrap();
        sqlx::raw_sql("CREATE TEMP TABLE outbox (topic text, key uuid, actor_id uuid, data jsonb) ON COMMIT DROP")
            .execute(&mut *tx)
            .await
            .unwrap();
        emit(&mut *tx, "signaltest.thing.changed", Key::of("thing", Uuid::now_v7()), None, &()).await.unwrap();
        assert!(!told(&mut commits, Duration::from_millis(300)).await, "nothing is committed yet");
        tx.commit().await.unwrap();
        assert!(told(&mut commits, Duration::from_secs(5)).await, "the commit is told");
        // Requests that write no events tell nothing.
        tokio::time::sleep(COMMITS_WITHIN).await;
        while told(&mut commits, Duration::from_millis(50)).await {}
        sqlx::query("SELECT 1").execute(&pool).await.unwrap();
        assert!(!told(&mut commits, Duration::from_millis(300)).await);
    }
}
