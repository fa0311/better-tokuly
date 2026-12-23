//! The order events of one key arrive in, against a real NATS server
//! (`TOKULY_NATS_URL`, as exported by `tools/dev/infra.sh env`).
use std::{
    collections::HashMap,
    sync::{
        Arc, Mutex,
        atomic::{AtomicUsize, Ordering},
    },
    time::{Duration, Instant},
};

use tokio::task::JoinHandle;
use tokio_util::sync::CancellationToken;
use tokuly_core::{
    AppError, AppResult,
    bus::{Bus, STREAM_ANALYTICS, STREAM_DEAD, STREAM_EVENTS, STREAM_JOBS, STREAM_LOCATIONS, StartAt},
    dead_letters,
    events::{self, ConsumeOptions, Event, Key},
};
use uuid::Uuid;

const TOPIC: &str = "ordertest.thing.changed";

/// A deployment of its own, and as many connections to it as instances.
struct Deployment {
    prefix: String,
    bus: Bus,
    stop: CancellationToken,
}

async fn connect(prefix: &str) -> Bus {
    let url = std::env::var("TOKULY_NATS_URL").unwrap_or_else(|_| "nats://localhost:4222".to_owned());
    Bus::connect(&url, prefix).await.expect("NATS is reachable")
}

impl Deployment {
    async fn start() -> Self {
        let prefix = format!("ordertest_{}", Uuid::now_v7().simple());
        let bus = connect(&prefix).await;
        bus.ensure_streams().await.expect("streams are created");
        Self { prefix, bus, stop: CancellationToken::new() }
    }

    /// One more process that consumes `ordertest.>` as `worker`.
    async fn instance<F, Fut>(&self, options: ConsumeOptions, handler: F) -> JoinHandle<()>
    where
        F: Fn(Event) -> Fut + Send + Sync + Clone + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let (bus, stop) = (connect(&self.prefix).await, self.stop.clone());
        tokio::spawn(async move { events::consume(bus, "worker", &["ordertest.>"], options, stop, handler).await })
    }

    async fn publish(&self, key: Key, n: i64) -> Event {
        let event = event(n);
        events::publish(&self.bus, key, &event).await.unwrap();
        event
    }

    async fn end(self) {
        self.stop.cancel();
        for name in [STREAM_EVENTS, STREAM_JOBS, STREAM_ANALYTICS, STREAM_LOCATIONS, STREAM_DEAD] {
            self.bus.js.delete_stream(self.bus.stream_name(name)).await.expect("stream is deleted");
        }
    }
}

fn event(n: i64) -> Event {
    Event {
        id: Uuid::now_v7(),
        topic: TOPIC.into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "n": n }),
    }
}

fn number(event: &Event) -> i64 {
    event.data["n"].as_i64().unwrap()
}

/// A key in partition `k`.
fn in_partition(k: u8) -> Key {
    Key::of("thing", Uuid::from_u128(0x0197_a3b2 << 96 | u128::from(k)))
}

async fn until(what: &str, seconds: u64, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(seconds), "timed out waiting until {what}");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

#[derive(Clone, Default)]
struct Seen(Arc<Mutex<Vec<i64>>>);

impl Seen {
    fn add(&self, n: i64) {
        self.0.lock().unwrap().push(n);
    }

    fn all(&self) -> Vec<i64> {
        self.0.lock().unwrap().clone()
    }

    async fn reaches(&self, count: usize, seconds: u64) {
        until(&format!("{count} events are handled"), seconds, async || self.all().len() >= count).await;
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn events_of_a_key_arrive_in_order_one_at_a_time_across_instances() {
    let deployment = Deployment::start().await;
    let seen = Seen::default();
    let running = Arc::new(Mutex::new(HashMap::<i64, usize>::new()));
    let (at_once, most_at_once) = (Arc::new(AtomicUsize::new(0)), Arc::new(AtomicUsize::new(0)));
    let mut shares = Vec::new();
    for _ in 0..2 {
        let share = Arc::new(AtomicUsize::new(0));
        shares.push(share.clone());
        let (seen, running, at_once, most) = (seen.clone(), running.clone(), at_once.clone(), most_at_once.clone());
        deployment
            .instance(ConsumeOptions::default(), move |event| {
                let (seen, running, share) = (seen.clone(), running.clone(), share.clone());
                let (at_once, most) = (at_once.clone(), most.clone());
                async move {
                    let n = number(&event);
                    let of_key = {
                        let mut running = running.lock().unwrap();
                        let count = running.entry(n / 100).or_default();
                        *count += 1;
                        *count
                    };
                    assert_eq!(of_key, 1, "another event of the key is still being handled");
                    most.fetch_max(at_once.fetch_add(1, Ordering::SeqCst) + 1, Ordering::SeqCst);
                    // The earlier the event, the longer it takes: order is not luck.
                    tokio::time::sleep(Duration::from_millis(40 - (n % 100) as u64)).await;
                    at_once.fetch_sub(1, Ordering::SeqCst);
                    *running.lock().unwrap().get_mut(&(n / 100)).unwrap() -= 1;
                    share.fetch_add(1, Ordering::SeqCst);
                    seen.add(n);
                    Ok(())
                }
            })
            .await;
    }
    let stream = deployment.bus.js.get_stream(deployment.bus.stream_name(STREAM_EVENTS)).await.unwrap();
    until("both instances read", 20, async || {
        let last = stream.consumer_info("worker-p7").await;
        last.is_ok_and(|info| info.num_waiting >= 2)
    })
    .await;
    for n in 0..20 {
        for key in 0..8 {
            deployment.publish(in_partition(key), i64::from(key) * 100 + n).await;
        }
    }
    seen.reaches(160, 20).await;
    let all = seen.all();
    for key in 0..8 {
        let of_key: Vec<i64> = all.iter().filter(|n| **n / 100 == key).map(|n| n % 100).collect();
        assert_eq!(of_key, (0..20).collect::<Vec<_>>(), "key {key}");
    }
    assert!(shares.iter().all(|share| share.load(Ordering::SeqCst) > 0), "both instances work: {shares:?}");
    assert!(most_at_once.load(Ordering::SeqCst) > 1, "different keys are handled at the same time");
    deployment.end().await;
}

#[tokio::test(flavor = "multi_thread")]
async fn a_failing_event_holds_back_the_later_ones_of_its_key_only() {
    let deployment = Deployment::start().await;
    let (seen, tries) = (Seen::default(), Arc::new(AtomicUsize::new(0)));
    for _ in 0..2 {
        let (seen, tries) = (seen.clone(), tries.clone());
        deployment
            .instance(ConsumeOptions::default(), move |event| {
                let (seen, tries) = (seen.clone(), tries.clone());
                async move {
                    match (number(&event), tries.load(Ordering::SeqCst)) {
                        (1, 0) => {
                            tries.fetch_add(1, Ordering::SeqCst);
                            return Err(AppError::unavailable("DB_DOWN", "the database is restarting"));
                        }
                        (1, 1) => {
                            tries.fetch_add(1, Ordering::SeqCst);
                            panic!("a handler that panics has failed (expected in this test's output)");
                        }
                        (n, _) => seen.add(n),
                    }
                    Ok(())
                }
            })
            .await;
    }
    deployment.publish(in_partition(3), 1).await;
    deployment.publish(in_partition(3), 2).await;
    deployment.publish(in_partition(4), 3).await;
    seen.reaches(3, 20).await;
    assert_eq!(seen.all(), [3, 1, 2], "the other key passes, the later event of the same key waits");
    assert_eq!(tries.load(Ordering::SeqCst), 2);
    assert!(dead_letters::list(&deployment.bus, None, 10).await.unwrap().is_empty());
    deployment.end().await;
}

#[tokio::test(flavor = "multi_thread")]
async fn an_error_no_retry_cures_buries_the_event_at_once_and_the_next_arrives() {
    let deployment = Deployment::start().await;
    let (seen, calls) = (Seen::default(), Arc::new(AtomicUsize::new(0)));
    let handler = {
        let (seen, calls) = (seen.clone(), calls.clone());
        move |event: Event| {
            let (seen, calls) = (seen.clone(), calls.clone());
            async move {
                calls.fetch_add(1, Ordering::SeqCst);
                match number(&event) {
                    1 => return Err(AppError::invalid("THING_INVALID", "the thing makes no sense")),
                    2 => drop(event.data::<String>()?), // not what the payload is
                    n => seen.add(n),
                }
                Ok(())
            }
        }
    };
    deployment.instance(ConsumeOptions::default(), handler).await;
    let key = in_partition(5);
    deployment.publish(key, 1).await;
    deployment.publish(key, 2).await;
    deployment.bus.publish_durable(format!("evt.5.{TOPIC}"), "not an event", None).await.unwrap();
    deployment.publish(key, 3).await;
    // Well within the first retry's delay.
    seen.reaches(1, 5).await;
    assert_eq!(calls.load(Ordering::SeqCst), 3, "each was tried once, the undecodable one never");
    let letters = dead_letters::list(&deployment.bus, None, 10).await.unwrap();
    let why: Vec<(&str, &str, i64, &str)> = letters
        .iter()
        .map(|buried| &buried.letter)
        .map(|letter| {
            let error = letter.error.split([']', ':']).next().unwrap();
            (letter.consumer.as_str(), letter.subject.as_str(), letter.deliveries, error)
        })
        .collect();
    let subject = format!("evt.5.{TOPIC}");
    assert_eq!(
        why,
        [
            ("worker", subject.as_str(), 1, "[THING_INVALID"),
            ("worker", subject.as_str(), 1, "[INTERNAL"),
            ("worker", subject.as_str(), 1, "undecodable event"),
        ]
    );
    deployment.end().await;
}

/// Deleting what a list named a moment ago is a race, not the end.
#[tokio::test(flavor = "multi_thread")]
async fn something_not_found_is_looked_for_again_before_the_event_is_buried() {
    let deployment = Deployment::start().await;
    let (seen, calls) = (Seen::default(), Arc::new(AtomicUsize::new(0)));
    let handler = {
        let (seen, calls) = (seen.clone(), calls.clone());
        move |event: Event| {
            let (seen, calls) = (seen.clone(), calls.clone());
            async move {
                let n = number(&event);
                if n == 2 || (n == 1 && calls.fetch_add(1, Ordering::SeqCst) == 0) {
                    return Err(AppError::not_found("THING_NOT_FOUND", "the thing is gone"));
                }
                seen.add(n);
                Ok(())
            }
        }
    };
    deployment.instance(ConsumeOptions { tries: 2, ..Default::default() }, handler).await;
    for n in 1..=3 {
        deployment.publish(in_partition(6), n).await;
    }
    seen.reaches(2, 20).await;
    assert_eq!(seen.all(), [1, 3], "the first is found at the second try, the second never");
    let letters = dead_letters::list(&deployment.bus, None, 10).await.unwrap();
    let buried: Vec<i64> = letters.iter().map(|buried| buried.letter.deliveries).collect();
    assert_eq!(buried, [2]);
    deployment.end().await;
}

#[tokio::test(flavor = "multi_thread")]
async fn a_handler_past_its_time_limit_has_failed() {
    let deployment = Deployment::start().await;
    let (seen, calls) = (Seen::default(), Arc::new(AtomicUsize::new(0)));
    let handler = {
        let (seen, calls) = (seen.clone(), calls.clone());
        move |event: Event| {
            let (seen, calls) = (seen.clone(), calls.clone());
            async move {
                if calls.fetch_add(1, Ordering::SeqCst) == 0 {
                    tokio::time::sleep(Duration::from_secs(60)).await;
                }
                seen.add(number(&event));
                Ok(())
            }
        }
    };
    let options = ConsumeOptions { time_limit: Duration::from_millis(200), ..Default::default() };
    deployment.instance(options, handler).await;
    deployment.publish(in_partition(0), 1).await;
    deployment.publish(in_partition(0), 2).await;
    seen.reaches(2, 10).await;
    assert_eq!(seen.all(), [1, 2]);
    deployment.end().await;
}

/// Takes as long as the lease does (half a minute).
#[tokio::test(flavor = "multi_thread")]
async fn a_long_handler_keeps_its_event_and_a_dead_process_loses_it_without_losing_the_order() {
    let deployment = Deployment::start().await;
    let (seen, started) = (Seen::default(), Seen::default());
    let slow = |deaf: bool| {
        let (seen, started) = (seen.clone(), started.clone());
        move |event: Event| {
            let (seen, started) = (seen.clone(), started.clone());
            async move {
                let n = number(&event);
                started.add(n);
                match n {
                    1 if deaf => std::future::pending().await,
                    11 => tokio::time::sleep(Duration::from_secs(40)).await,
                    _ => {}
                }
                seen.add(n);
                Ok(())
            }
        }
    };
    let doomed = deployment.instance(ConsumeOptions::default(), slow(true)).await;
    deployment.publish(in_partition(1), 1).await;
    deployment.publish(in_partition(1), 2).await;
    until("the first process has the event", 10, async || started.all() == [1]).await;
    doomed.abort();
    let _ = doomed.await;

    for _ in 0..2 {
        deployment.instance(ConsumeOptions::default(), slow(false)).await;
    }
    // Another key, whose event takes longer than the lease.
    deployment.publish(in_partition(2), 11).await;
    deployment.publish(in_partition(2), 12).await;
    seen.reaches(4, 70).await;
    assert_eq!(seen.all(), [1, 2, 11, 12], "the lost event first, then what waited behind it");
    let twice = started.all().iter().filter(|n| **n == 11).count();
    assert_eq!(twice, 1, "a lease that is renewed does not run out");
    deployment.end().await;
}

/// What the release before published and had not handled yet.
#[tokio::test(flavor = "multi_thread")]
async fn old_events_are_drained_by_the_consumer_they_were_waiting_for() {
    let deployment = Deployment::start().await;
    let bus = &deployment.bus;
    let old = |n| {
        let event = event(n);
        async move {
            let payload = serde_json::to_vec(&event).unwrap();
            bus.publish_durable(format!("evt.{TOPIC}"), payload, Some(&event.id.to_string())).await.unwrap();
        }
    };
    old(1).await; // handled before the update: from before the old consumer's start
    tokio::time::sleep(Duration::from_millis(50)).await;
    let before = connect(&deployment.prefix).await;
    before
        .durable_consumer(
            STREAM_EVENTS,
            "worker",
            vec!["evt.ordertest.>".to_owned()],
            Duration::from_secs(30),
            12,
            StartAt::New,
        )
        .await
        .unwrap();
    for n in 2..=20 {
        old(n).await;
    }
    // The new relay published before the new consumers were there.
    deployment.publish(in_partition(6), 21).await;
    tokio::time::sleep(Duration::from_millis(50)).await;

    let seen = Seen::default();
    let failed = Arc::new(AtomicUsize::new(0));
    for _ in 0..2 {
        let (seen, failed) = (seen.clone(), failed.clone());
        deployment
            .instance(ConsumeOptions::default(), move |event| {
                let (seen, failed) = (seen.clone(), failed.clone());
                async move {
                    if number(&event) == 7 && failed.fetch_add(1, Ordering::SeqCst) == 0 {
                        return Err(AppError::unavailable("DB_DOWN", "the database is restarting"));
                    }
                    seen.add(number(&event));
                    Ok(())
                }
            })
            .await;
    }
    seen.reaches(20, 20).await;
    let stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.unwrap();
    until("the old consumer is deleted", 20, async || stream.consumer_info("worker").await.is_err()).await;
    let mut all = seen.all();
    all.sort_unstable();
    assert_eq!(all, (2..=21).collect::<Vec<_>>(), "each once, the retried one too");

    // Afterwards only the new subjects are read, and a consumer that was
    // never there before starts with what comes.
    deployment.publish(in_partition(6), 22).await;
    seen.reaches(21, 10).await;
    let (late, mine) = (connect(&deployment.prefix).await, Seen::default());
    let (stop, handled) = (deployment.stop.clone(), mine.clone());
    tokio::spawn(async move {
        events::consume(late, "newcomer", &["ordertest.>"], ConsumeOptions::default(), stop, move |event| {
            handled.add(number(&event));
            async { Ok(()) }
        })
        .await;
    });
    until("the newcomer is there", 10, async || stream.consumer_info("newcomer-p15").await.is_ok()).await;
    deployment.publish(in_partition(6), 23).await;
    mine.reaches(1, 10).await;
    assert_eq!(mine.all(), [23]);
    deployment.end().await;
}

#[tokio::test(flavor = "multi_thread")]
async fn a_redriven_event_goes_back_to_its_partition_also_from_before_there_were_any() {
    let deployment = Deployment::start().await;
    let bus = &deployment.bus;
    let (first, second) = (event(1), event(2));
    let bury = async |subject: String, event: &Event| {
        let payload = serde_json::to_vec(event).unwrap();
        dead_letters::bury(bus, "worker", &bus.subject(&subject), &payload, "it broke", 12).await.unwrap();
    };
    bury(format!("evt.9.{TOPIC}"), &first).await;
    bury(format!("evt.{TOPIC}"), &second).await;
    let seen = Seen::default();
    let handled = seen.clone();
    deployment
        .instance(ConsumeOptions::default(), move |event| {
            handled.add(number(&event));
            async { Ok(()) }
        })
        .await;
    let stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.unwrap();
    until("the consumer is there", 10, async || stream.consumer_info("worker-p15").await.is_ok()).await;
    deployment.publish(in_partition(9), 3).await;
    seen.reaches(1, 10).await;
    assert_eq!(dead_letters::redrive(bus, None, 10).await.unwrap().sent, 2);
    seen.reaches(3, 10).await;
    let mut all = seen.all();
    assert_eq!(all[0], 3, "a redriven event arrives after what came later");
    all.sort_unstable();
    assert_eq!(all, [1, 2, 3]);
    deployment.end().await;
}
