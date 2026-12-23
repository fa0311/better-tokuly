//! How many events a second go from the outbox through the relay and one
//! consumer. Measured by hand, it asserts nothing:
//!
//! ```text
//! cargo test -p tokuly-server --test server -- --ignored --nocapture events_throughput
//! ```
use std::{
    sync::{
        Arc,
        atomic::{AtomicUsize, Ordering},
    },
    time::{Duration, Instant},
};

use tokuly_core::events::{self, ConsumeOptions, Event};
use tokuly_testkit::TestApp;
use uuid::Uuid;

const EVENTS: usize = 20_000;

async fn until(what: &str, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(300), "timed out waiting until {what}");
        tokio::time::sleep(Duration::from_millis(5)).await;
    }
}

/// `count` events emitted before the relay and the consumer start; the
/// handler sleeps for `work`. All events are about `key`, or each has none and
/// they spread over the partitions.
async fn measure(app: &TestApp, name: &str, count: usize, key: Option<Uuid>, work: Duration) {
    let core = &app.core;
    let topic = format!("bench.{name}.happened");
    sqlx::query(
        "INSERT INTO outbox (topic, key, data)
         SELECT $1, $3, jsonb_build_object('n', n) FROM generate_series(1, $2) AS n",
    )
    .bind(&topic)
    .bind(count as i64)
    .bind(key)
    .execute(&core.db)
    .await
    .unwrap();
    let handled = Arc::new(AtomicUsize::new(0));
    let stop = core.shutdown.child_token();
    let durable = format!("bench-{name}");
    let consumer = {
        let (bus, stop, handled, topic, durable) =
            (core.bus.clone(), stop.clone(), handled.clone(), topic.clone(), durable.clone());
        tokio::spawn(async move {
            events::consume(bus, &durable, &[&topic], ConsumeOptions::default(), stop, move |_: Event| {
                let handled = handled.clone();
                async move {
                    if !work.is_zero() {
                        tokio::time::sleep(work).await;
                    }
                    handled.fetch_add(1, Ordering::Relaxed);
                    Ok(())
                }
            })
            .await;
        })
    };
    // The consumer is there before the first event, so only the way is measured.
    tokio::time::sleep(Duration::from_secs(3)).await;
    let started = Instant::now();
    let relay = tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), stop.clone()));
    until("the outbox is empty", async || {
        sqlx::query_scalar::<_, i64>("SELECT count(*) FROM outbox").fetch_one(&core.db).await.unwrap() == 0
    })
    .await;
    let relayed = started.elapsed();
    until("every event is handled", async || handled.load(Ordering::Relaxed) >= count).await;
    let through = started.elapsed();
    let rate = |took: Duration| count as f64 / took.as_secs_f64();
    println!(
        "{name}: {count} events, relayed {:.0}/s, through relay and consumer {:.0}/s",
        rate(relayed),
        rate(through)
    );
    stop.cancel();
    let _ = tokio::join!(consumer, relay);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
#[ignore = "a measurement, run by hand"]
async fn events_throughput() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    measure(&app, "idle", EVENTS, None, Duration::ZERO).await;
    measure(&app, "five_ms", EVENTS / 4, None, Duration::from_millis(5)).await;
    measure(&app, "one_key", EVENTS / 4, Some(Uuid::now_v7()), Duration::ZERO).await;
}
