//! What the worker reports of the event platform's backlog, against the dev
//! infrastructure.
use std::time::Duration;

use tokio_util::sync::CancellationToken;
use tokuly_core::{
    AppError, backlog,
    bus::{STREAM_EVENTS, StartAt},
    dead_letters,
    events::{self, ConsumeOptions, Event, Key},
};
use tokuly_testkit::TestApp;
use uuid::Uuid;

#[tokio::test]
async fn the_backlog_counts_the_outbox_the_consumers_and_the_dead() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let (db, bus) = (&app.core.db, &app.core.bus);
    let before = backlog::measure(db, bus).await.unwrap();

    // No relay runs in tests: what is emitted waits in the outbox.
    events::emit(db, "backlogtest.thing.created", Key::none(), None, &serde_json::json!({})).await.unwrap();
    tokio::time::sleep(Duration::from_millis(1_100)).await;
    // A consumer with one partition done, and one held by an event that
    // fails, with another behind it.
    let stop = CancellationToken::new();
    let consumer = {
        let (bus, stop) = (bus.clone(), stop.clone());
        tokio::spawn(async move {
            let options = ConsumeOptions { start: StartAt::All, ..Default::default() };
            events::consume(bus, "backlog-test", &["backlogtest.>"], options, stop, async |event: Event| {
                match event.data["n"].as_i64() {
                    Some(0) => Ok(()),
                    _ => Err(AppError::unavailable("DB_DOWN", "the database is restarting")),
                }
            })
            .await;
        })
    };
    let publish = async |partition: u128, n: i64| {
        let event = Event {
            id: Uuid::now_v7(),
            topic: "backlogtest.thing.created".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: serde_json::json!({ "n": n }),
        };
        events::publish(bus, Key::of("thing", Uuid::from_u128(partition)), &event).await.unwrap();
        event
    };
    publish(3, 0).await;
    let failing = publish(5, 1).await;
    publish(5, 2).await;
    let measured = async || {
        let backlog = backlog::measure(db, bus).await.unwrap();
        let row = backlog.consumers.iter().find(|c| c.consumer == "backlog-test").cloned();
        (backlog, row)
    };
    let started = std::time::Instant::now();
    let row = loop {
        if let (_, Some(row)) = measured().await
            && !row.blocked.is_empty()
        {
            break row;
        }
        assert!(started.elapsed() < Duration::from_secs(20), "the partition is not seen as blocked");
        tokio::time::sleep(Duration::from_millis(100)).await;
    };
    assert_eq!((row.stream, row.pending, row.unacknowledged), (STREAM_EVENTS, 1, 1), "one row for the partitions");
    let blocked = &row.blocked[0];
    assert_eq!(
        (row.blocked.len(), blocked.partition, blocked.event_id, blocked.topic.as_str()),
        (1, 5, failing.id, "backlogtest.thing.created")
    );
    assert_eq!(row.oldest, Some(blocked.since), "the oldest event is the one that fails");
    stop.cancel();
    consumer.await.unwrap();
    dead_letters::bury(bus, "backlog-test", "evt.5.backlogtest.thing.created", b"{}", "it broke", 3).await.unwrap();

    let now = backlog::measure(db, bus).await.unwrap();
    assert!(now.oldest_outbox_age.is_some_and(|age| age >= Duration::from_secs(1)), "{:?}", now.oldest_outbox_age);
    assert_eq!(now.dead_letters, before.dead_letters + 1);
}
