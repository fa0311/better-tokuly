//! How many statements a piece of work sends to PostgreSQL: a list must not
//! ask once per row.
use std::sync::{
    Arc,
    atomic::{AtomicUsize, Ordering},
};

use tracing_subscriber::{Layer, layer::Context, prelude::*};

/// Where sqlx reports each statement it ran.
const TARGET: &str = "sqlx::query";

struct Counter(Arc<AtomicUsize>);

impl<S: tracing::Subscriber> Layer<S> for Counter {
    fn on_event(&self, event: &tracing::Event<'_>, _: Context<'_, S>) {
        if event.metadata().target() == TARGET {
            self.0.fetch_add(1, Ordering::Relaxed);
        }
    }
}

/// Runs `work` and counts its statements. Only what runs on this thread is
/// seen, so the test has to be on a current-thread runtime, as
/// `#[tokio::test]` is by default.
pub async fn count_queries<T>(db: &sqlx::PgPool, work: impl Future<Output = T>) -> (T, usize) {
    let count = Arc::new(AtomicUsize::new(0));
    // While a process has one listener, a statement first run on another
    // test's thread asks that thread whether anybody listens, and its "no" is
    // kept for all of them. With a second one every listener is asked.
    let _second = tracing::Dispatch::new(tracing_subscriber::registry());
    let _guard = tracing::subscriber::set_default(tracing_subscriber::registry().with(Counter(count.clone())));
    // Such a "no" given just before is asked again. Counting starts once a
    // statement was seen.
    for _ in 0..3 {
        tracing::callsite::rebuild_interest_cache();
        sqlx::query("SELECT 1").execute(db).await.expect("testkit: a statement to count");
        if count.load(Ordering::Relaxed) > 0 {
            break;
        }
    }
    assert!(count.swap(0, Ordering::Relaxed) > 0, "testkit: statements are not seen, so they cannot be counted");
    let out = work.await;
    (out, count.load(Ordering::Relaxed))
}
