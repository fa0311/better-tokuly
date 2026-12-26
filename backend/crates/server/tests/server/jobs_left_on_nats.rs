//! What a release before v0.3.0-rc.11 left of its jobs on NATS: said, and left
//! alone.
use async_nats::jetstream::stream::{Config, RetentionPolicy};
use tokuly_core::{
    bus::{Bus, STREAM_ANALYTICS, STREAM_DEAD, STREAM_EVENTS, STREAM_LOCATIONS},
    dead_letters,
    jobs::warn_of_jobs_left_on_the_bus,
};
use uuid::Uuid;

/// A bus in a namespace of its own.
async fn isolated_bus() -> Bus {
    let url = std::env::var("TOKULY_NATS_URL").unwrap_or_else(|_| "nats://localhost:4222".to_owned());
    let bus = Bus::connect(&url, &format!("leftjobs_{}", Uuid::now_v7().simple())).await.expect("NATS is reachable");
    bus.ensure_streams().await.expect("streams are created");
    bus
}

/// The stream as those releases made it.
async fn stream_of_jobs(bus: &Bus) {
    let config = Config {
        name: bus.stream_name("JOBS"),
        subjects: vec![bus.subject("job.>")],
        retention: RetentionPolicy::WorkQueue,
        ..Default::default()
    };
    bus.js.create_stream(config).await.unwrap();
}

/// How many messages and consumers it has.
async fn state(bus: &Bus) -> (u64, usize) {
    let stream = bus.js.get_stream(bus.stream_name("JOBS")).await.unwrap();
    let state = &stream.cached_info().state;
    (state.messages, state.consumer_count)
}

async fn remove_streams(bus: &Bus) {
    for name in [STREAM_EVENTS, STREAM_ANALYTICS, STREAM_LOCATIONS, STREAM_DEAD, "JOBS"] {
        bus.js.delete_stream(bus.stream_name(name)).await.expect("stream is deleted");
    }
}

#[tokio::test]
async fn jobs_left_on_the_bus_are_said_once_and_left_there() {
    let bus = isolated_bus().await;
    let said = async || tokuly_testkit::warnings(warn_of_jobs_left_on_the_bus(&bus)).await.1;
    assert!(said().await.is_empty(), "a new server has no such stream");
    stream_of_jobs(&bus).await;
    assert!(said().await.is_empty(), "v0.3.0-rc.11 emptied it");
    bus.publish_durable("job.test.count", "[1]", None).await.unwrap();
    let heard = said().await;
    assert!(heard.len() == 1 && heard[0].contains("left=1"), "{heard:?}");
    assert_eq!(state(&bus).await, (1, 0), "nobody took it");
    remove_streams(&bus).await;
}

/// It has no queue to go back to: published, it would be lost on a server that
/// still has the stream those jobs were on.
#[tokio::test]
async fn a_job_among_the_letters_is_not_sent_and_stays() {
    let bus = isolated_bus().await;
    stream_of_jobs(&bus).await;
    dead_letters::bury(&bus, "job-test-count", "job.test.count", b"[1]", "no luck", 12).await.unwrap();
    let soon = tokio::time::Instant::now() + std::time::Duration::from_secs(60);
    let (redriven, heard) = tokuly_testkit::warnings(dead_letters::redrive(&bus, Some("job-"), soon)).await;
    let (redriven, went) = redriven;
    went.unwrap();
    assert_eq!((redriven.sent, redriven.failed), (0, 1));
    assert!(heard.len() == 1 && heard[0].contains("job-test-count"), "{heard:?}");
    assert_eq!(dead_letters::list(&bus, Some("job-test-count"), 10).await.unwrap().len(), 1);
    assert_eq!(state(&bus).await, (0, 0));
    remove_streams(&bus).await;
}
