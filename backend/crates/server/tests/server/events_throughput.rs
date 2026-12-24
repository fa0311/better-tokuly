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

use futures::future::join_all;
use tokuly_core::events::{self, ConsumeOptions, Event, Key};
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
/// handler sleeps for `work`. The events are about `keys` entities in turn.
async fn measure(app: &TestApp, name: &str, count: usize, keys: usize, work: Duration) {
    let keys: Vec<Uuid> = (0..keys).map(|_| Uuid::now_v7()).collect();
    let core = &app.core;
    let topic = format!("bench.{name}.happened");
    sqlx::query(
        "INSERT INTO outbox (topic, key, data)
         SELECT $1, ($3::uuid[])[1 + n % cardinality($3::uuid[])], jsonb_build_object('n', n)
         FROM generate_series(1, $2) AS n",
    )
    .bind(&topic)
    .bind(count as i64)
    .bind(&keys)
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

/// How fast `writers` transactions at a time, each with one event, commit.
/// `keys` is how many entities they are about.
async fn measure_writers(app: &TestApp, name: &str, writers: usize, keys: usize) {
    const EACH: usize = 500;
    let keys: Vec<Uuid> = (0..keys).map(|_| Uuid::now_v7()).collect();
    let started = Instant::now();
    join_all((0..writers).map(|writer| {
        let (db, keys) = (app.core.db.clone(), keys.clone());
        tokio::spawn(async move {
            for n in 0..EACH {
                let key = Key::of("thing", keys[(writer + n * 7) % keys.len()]);
                let mut tx = db.begin().await.unwrap();
                events::emit(&mut *tx, "bench.write.happened", key, None, &serde_json::json!({ "n": n }))
                    .await
                    .unwrap();
                tx.commit().await.unwrap();
            }
        })
    }))
    .await
    .into_iter()
    .for_each(|writer| writer.unwrap());
    println!("{name}: {:.0} transactions/s", (writers * EACH) as f64 / started.elapsed().as_secs_f64());
    sqlx::query("DELETE FROM outbox").execute(&app.core.db).await.unwrap();
}

/// How long one statement that writes `count` events takes to commit.
async fn measure_bulk(app: &TestApp, count: i32) {
    let started = Instant::now();
    sqlx::query(
        "INSERT INTO outbox (topic, key, data) SELECT 'bench.bulk.happened', uuidv7(), '{}' FROM generate_series(1, $1)",
    )
    .bind(count)
    .execute(&app.core.db)
    .await
    .unwrap();
    println!("one statement with {count} events: {:?}", started.elapsed());
    sqlx::query("DELETE FROM outbox").execute(&app.core.db).await.unwrap();
}

/// How long after its commit a single event reaches a consumer, on a relay
/// that has nothing else to do. `told`: written by `emit`, so the relay is told
/// of the commit; otherwise by SQL alone, and it finds the event itself.
async fn measure_delay(app: &TestApp, told: bool) {
    const COUNT: usize = 200;
    let core = &app.core;
    let topic = if told { "bench.delay.told" } else { "bench.delay.found" };
    let stop = core.shutdown.child_token();
    let (arrived, mut arrivals) = tokio::sync::mpsc::unbounded_channel();
    let consumer = {
        let (bus, stop) = (core.bus.clone(), stop.clone());
        tokio::spawn(async move {
            let durable = format!("bench-delay-{told}");
            events::consume(bus, &durable, &[topic], ConsumeOptions::default(), stop, move |_: Event| {
                let _ = arrived.send(Instant::now());
                async { Ok(()) }
            })
            .await;
        })
    };
    let relay = tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), stop.clone()));
    tokio::time::sleep(Duration::from_secs(3)).await;
    let mut delays = Vec::new();
    for n in 0..COUNT {
        let mut tx = core.db.begin().await.unwrap();
        if told {
            events::emit(&mut *tx, topic, Key::of("thing", Uuid::now_v7()), None, &n).await.unwrap();
        } else {
            sqlx::query("INSERT INTO outbox (topic, key, data) VALUES ($1, uuidv7(), '{}')")
                .bind(topic)
                .execute(&mut *tx)
                .await
                .unwrap();
        }
        tx.commit().await.unwrap();
        let committed = Instant::now();
        delays.push(arrivals.recv().await.unwrap().saturating_duration_since(committed));
        // At no fixed distance from the relay's looks.
        tokio::time::sleep(Duration::from_millis(20 + (n as u64 * 7) % 60)).await;
    }
    delays.sort();
    let at = |share: usize| delays[COUNT * share / 100];
    println!("{topic}: from the commit to the consumer p50 {:?}, p95 {:?}, p99 {:?}", at(50), at(95), at(99));
    stop.cancel();
    let _ = tokio::join!(consumer, relay);
}

/// By hand as well: `events_delay`.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
#[ignore = "a measurement, run by hand"]
async fn events_delay() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    for told in [true, false] {
        measure_delay(&app, told).await;
    }
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
#[ignore = "a measurement, run by hand"]
async fn events_throughput() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    for run in 1..=3 {
        println!("run {run}");
        measure(&app, &format!("keys_1_{run}"), EVENTS / 4, 1, Duration::ZERO).await;
        measure(&app, &format!("keys_100_{run}"), EVENTS, 100, Duration::ZERO).await;
        measure(&app, &format!("keys_10000_{run}"), EVENTS, 10_000, Duration::ZERO).await;
        measure(&app, &format!("keys_10000_five_ms_{run}"), EVENTS / 4, 10_000, Duration::from_millis(5)).await;
        measure_writers(&app, "1 writer", 1, 10_000).await;
        measure_writers(&app, "5 writers, 10,000 keys", 5, 10_000).await;
        measure_writers(&app, "5 writers, 1 key", 5, 1).await;
        measure_bulk(&app, 5_000).await;
    }
}
