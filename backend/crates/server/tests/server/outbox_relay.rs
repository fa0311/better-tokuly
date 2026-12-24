//! The outbox relay of the worker process, against the dev infrastructure.
use std::{
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};

use futures::StreamExt as _;
use tokuly_core::{
    bus::{Bus, STREAM_EVENTS, StartAt},
    events::{self, ConsumeOptions, Event, Key},
};
use tokuly_testkit::TestApp;
use uuid::Uuid;

/// The tests of this binary share a database, and with it the outbox and the
/// relay's lock: one that runs a relay holds this, so that no other test's
/// relay does its work or stands in its way.
static RELAY: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

#[tokio::test]
async fn the_relay_moves_batches_in_order_and_drops_only_what_the_bus_cannot_take() {
    let _alone = RELAY.lock().await;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    let consumer = core
        .bus
        .durable_consumer(
            STREAM_EVENTS,
            "relay-test",
            vec!["evt.*.relaytest.>".to_owned()],
            Duration::from_secs(30),
            1,
            StartAt::All,
        )
        .await
        .unwrap();

    // More than two batches, with one event too large for the bus in the middle.
    let thing = Key::of("thing", Uuid::now_v7());
    let max_payload = core.bus.client.server_info().max_payload;
    for n in 0..450 {
        if n == 250 {
            let huge = "x".repeat(max_payload);
            events::emit(&core.db, "relaytest.thing.huge", thing, None, &serde_json::json!({ "huge": huge }))
                .await
                .unwrap();
        }
        events::emit(&core.db, "relaytest.thing.created", thing, None, &serde_json::json!({ "n": n })).await.unwrap();
    }
    tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));

    let mut received = Vec::new();
    let started = std::time::Instant::now();
    while received.len() < 450 {
        assert!(started.elapsed() < Duration::from_secs(20), "only {} events arrived", received.len());
        let mut batch =
            consumer.fetch().max_messages(500).expires(Duration::from_millis(500)).messages().await.unwrap();
        while let Some(message) = batch.next().await {
            let message = message.unwrap();
            message.ack().await.unwrap();
            let event: Event = serde_json::from_slice(&message.payload).unwrap();
            received.push(event);
        }
    }
    let numbers: Vec<i64> = received.iter().map(|e| e.data["n"].as_i64().expect("only the small events")).collect();
    assert_eq!(numbers, (0..450).collect::<Vec<_>>(), "every event, once, in the order emitted");
    let mut ids: Vec<Uuid> = received.iter().map(|e| e.id).collect();
    ids.dedup();
    assert_eq!(ids.len(), 450);
    // The relay commits a batch once the bus has it, so the last may still be on its way out.
    loop {
        let left: i64 = sqlx::query_scalar("SELECT count(*) FROM outbox WHERE topic LIKE 'relaytest.%'")
            .fetch_one(&core.db)
            .await
            .unwrap();
        if left == 0 {
            break;
        }
        assert!(started.elapsed() < Duration::from_secs(20), "{left} events stay in the outbox");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    core.shutdown.cancel();
}

/// The first `count` or more events of `topic` on the stream, in the order they
/// were stored. The tests of this binary share the stream.
async fn stored(bus: &Bus, topic: &str, count: usize) -> Vec<Event> {
    let mut stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.unwrap();
    let started = Instant::now();
    let mut found: Vec<Event> = Vec::new();
    let mut next = 1;
    loop {
        let state = stream.info().await.unwrap().state.clone();
        for sequence in next.max(state.first_sequence)..=state.last_sequence {
            let message = stream.get_raw_message(sequence).await.unwrap();
            // Other tests put things on the stream that are no events.
            if let Ok(event) = serde_json::from_slice::<Event>(&message.payload)
                && event.topic == topic
            {
                found.push(event);
            }
        }
        next = next.max(state.last_sequence + 1);
        if found.len() >= count {
            return found;
        }
        assert!(started.elapsed() < Duration::from_secs(30), "only {} events arrived", found.len());
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

/// The backends that hold the relay's lock in this test's database.
async fn relays_at_work(db: &sqlx::PgPool) -> Vec<i32> {
    sqlx::query_scalar(
        "SELECT pid FROM pg_locks WHERE locktype = 'advisory' AND granted AND objsubid = 1
             AND database = (SELECT oid FROM pg_database WHERE datname = current_database())
             AND (classid::bigint << 32 | objid::bigint) = hashtextextended('core:outbox-relay', 0)",
    )
    .fetch_all(db)
    .await
    .unwrap()
}

#[tokio::test(flavor = "multi_thread")]
async fn one_relay_works_while_the_others_stand_by_and_one_takes_over_when_it_goes() {
    let _alone = RELAY.lock().await;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    let relay = || {
        let stop = core.shutdown.child_token();
        (stop.clone(), tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), stop)))
    };
    let relays = [relay(), relay()];
    let keys: Vec<Uuid> = (0..5).map(|_| Uuid::now_v7()).collect();
    const EVENTS: i64 = 1_500;
    const TOPIC: &str = "takeovertest.thing.changed";
    for n in 0..EVENTS {
        let key = Key::of("thing", keys[(n % 5) as usize]);
        events::emit(&core.db, TOPIC, key, None, &serde_json::json!({ "n": n })).await.unwrap();
        if n == 100 {
            // The relay of the test before may still be letting go.
            let started = Instant::now();
            while relays_at_work(&core.db).await.len() != 1 {
                assert!(started.elapsed() < Duration::from_secs(10), "no relay is at work");
                tokio::time::sleep(Duration::from_millis(20)).await;
            }
        }
        if n == 600 {
            // The connection of the one at work is cut in the middle of it.
            let at_work = relays_at_work(&core.db).await;
            for pid in at_work {
                sqlx::query("SELECT pg_terminate_backend($1)").bind(pid).execute(&core.db).await.unwrap();
            }
        }
        if n == 1_200 {
            // Leaves of its own accord, whichever it is: the other goes on.
            relays[0].0.cancel();
        }
    }
    let found = stored(&core.bus, TOPIC, EVENTS as usize).await;
    assert_eq!(found.len(), EVENTS as usize, "each once");
    for key in 0..5 {
        let of_key: Vec<i64> =
            found.iter().map(|event| event.data["n"].as_i64().unwrap()).filter(|n| n % 5 == key).collect();
        assert!(of_key.is_sorted(), "the events of a key are stored in the order they were emitted: {of_key:?}");
    }
    assert_eq!(relays_at_work(&core.db).await.len(), 1, "the other holds the lock");
    core.shutdown.cancel();
    for (_, relay) in relays {
        relay.await.unwrap();
    }
}

#[tokio::test]
async fn rows_waiting_during_the_upgrade_keep_their_order_and_old_writers_fit_in() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut tx = app.core.db.begin().await.unwrap();
    // The table as the release before has it, with rows whose order on disk is not that of their IDs.
    sqlx::raw_sql(
        "CREATE SCHEMA before; SET LOCAL search_path = before, public;
         CREATE TABLE outbox (id uuid PRIMARY KEY DEFAULT uuidv7(), topic text NOT NULL, actor_id uuid,
                              data jsonb NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now());",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    for n in [3_u128, 1, 2] {
        sqlx::query("INSERT INTO outbox (id, topic, data) VALUES ($1, 'relaytest.thing.changed', '{}')")
            .bind(Uuid::from_u128(n))
            .execute(&mut *tx)
            .await
            .unwrap();
    }
    sqlx::raw_sql(include_str!("../../../../migrations/0002_core_outbox_order.sql")).execute(&mut *tx).await.unwrap();
    sqlx::query("INSERT INTO outbox (id, topic, data) VALUES ($1, 'relaytest.thing.changed', '{}')")
        .bind(Uuid::from_u128(0))
        .execute(&mut *tx)
        .await
        .unwrap();
    let rows: Vec<(i64, Uuid, Option<Uuid>)> =
        sqlx::query_as("SELECT seq, id, key FROM outbox ORDER BY seq").fetch_all(&mut *tx).await.unwrap();
    let expected = [(1, 1), (2, 2), (3, 3), (4, 0)].map(|(seq, id)| (seq, Uuid::from_u128(id), None));
    assert_eq!(rows, expected);
}

/// Two transactions at once: one that waits for the other's lock comes after
/// it, and one that took its number early and commits late is not skipped.
#[tokio::test(flavor = "multi_thread")]
async fn transactions_that_overlap_keep_the_order_of_their_lock_and_none_is_skipped() {
    let _alone = RELAY.lock().await;
    const TOPIC: &str = "overlaptest.thing.changed";
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
    sqlx::raw_sql("CREATE TABLE overlap_things (id uuid PRIMARY KEY, n bigint NOT NULL)")
        .execute(&core.db)
        .await
        .unwrap();
    let (thing, other) = (Uuid::now_v7(), Uuid::now_v7());
    sqlx::query("INSERT INTO overlap_things VALUES ($1, 0), ($2, 0)")
        .bind(thing)
        .bind(other)
        .execute(&core.db)
        .await
        .unwrap();
    // As a domain does it: change the row, then say so.
    async fn change(tx: &mut sqlx::PgConnection, id: Uuid, name: &str) {
        let n: i64 = sqlx::query_scalar("UPDATE overlap_things SET n = n + 1 WHERE id = $1 RETURNING n")
            .bind(id)
            .fetch_one(&mut *tx)
            .await
            .unwrap();
        let data = serde_json::json!({ "name": name, "n": n });
        events::emit(&mut *tx, TOPIC, Key::of("thing", id), None, &data).await.unwrap();
    }

    let mut early = core.db.begin().await.unwrap();
    change(&mut early, other, "early number, late commit").await;
    let mut first = core.db.begin().await.unwrap();
    change(&mut first, thing, "first").await;
    let second = tokio::spawn({
        let db = core.db.clone();
        async move {
            let mut tx = db.begin().await.unwrap();
            change(&mut tx, thing, "second").await;
            tx.commit().await.unwrap();
        }
    });
    tokio::time::sleep(Duration::from_millis(300)).await;
    assert!(!second.is_finished(), "the second waits for the row");
    first.commit().await.unwrap();
    second.await.unwrap();
    // Both are published, and the relay has long passed the number of the open one.
    let names = |events: &[Event]| -> Vec<String> {
        events.iter().map(|event| event.data["name"].as_str().unwrap().to_owned()).collect()
    };
    assert_eq!(names(&stored(&core.bus, TOPIC, 2).await), ["first", "second"]);
    early.commit().await.unwrap();
    let all = stored(&core.bus, TOPIC, 3).await;
    assert_eq!(names(&all), ["first", "second", "early number, late commit"]);
    assert_eq!([&all[0], &all[1]].map(|event| event.data["n"].as_i64().unwrap()), [1, 2]);
    core.shutdown.cancel();
}

/// Transactions about one entity that lock nothing: whatever order they wrote
/// their events in, a consumer gets them in the order they committed, and the
/// events say so themselves.
#[tokio::test(flavor = "multi_thread")]
async fn events_arrive_in_the_order_of_the_commits_not_of_the_inserts() {
    let _alone = RELAY.lock().await;
    const TOPIC: &str = "committest.thing.changed";
    const ROUNDS: i64 = 25;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    let seen = Arc::new(Mutex::new(Vec::<Event>::new()));
    let consumer = {
        let (bus, stop, seen) = (core.bus.clone(), core.shutdown.clone(), seen.clone());
        let options = ConsumeOptions { start: StartAt::All, ..Default::default() };
        tokio::spawn(events::consume(bus, "commit-order", &[TOPIC], options, stop, move |event| {
            seen.lock().unwrap().push(event);
            async { Ok(()) }
        }))
    };
    let thing = Key::of("thing", Uuid::now_v7());
    // The first rounds wait for the relay together, the rest meet it at work.
    for round in 0..ROUNDS {
        if round == 10 {
            tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
        }
        let mut transactions = Vec::new();
        for n in 0..4 {
            let mut tx = core.db.begin().await.unwrap();
            // The last to write is the first to commit.
            let data = serde_json::json!({ "n": round * 4 + 3 - n });
            if n == 2 {
                // As the release before partitions writes it, next to this one.
                sqlx::query("INSERT INTO outbox (topic, actor_id, data) VALUES ($1, NULL, $2)")
                    .bind("committest.thing.old")
                    .bind(&data)
                    .execute(&mut *tx)
                    .await
                    .unwrap();
            }
            events::emit(&mut *tx, TOPIC, thing, None, &data).await.unwrap();
            transactions.push(tx);
        }
        while let Some(tx) = transactions.pop() {
            tx.commit().await.unwrap();
        }
    }
    let started = Instant::now();
    while seen.lock().unwrap().len() < ROUNDS as usize * 4 {
        assert!(started.elapsed() < Duration::from_secs(30), "only {} arrived", seen.lock().unwrap().len());
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    let seen = seen.lock().unwrap().clone();
    let numbers: Vec<i64> = seen.iter().map(|event| event.data["n"].as_i64().unwrap()).collect();
    assert_eq!(numbers, (0..ROUNDS * 4).collect::<Vec<_>>());
    assert!(seen.is_sorted_by(|a, b| a.id < b.id && a.committed_at() < b.committed_at()));
    assert!(!seen.is_sorted_by_key(|event| event.occurred_at), "when they began is another order");
    core.shutdown.cancel();
    consumer.await.unwrap();
}

/// `outbox_order` takes the lock every writer of events needs while its
/// transaction commits. Another deferred trigger or constraint may run after
/// it and wait, holding that lock, for a row whose holder waits for the lock.
#[test]
fn nothing_else_is_deferred_to_the_commit() {
    let folder = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../migrations");
    let mut deferred = Vec::new();
    for file in std::fs::read_dir(folder).unwrap() {
        let path = file.unwrap().path();
        if path.extension().is_some_and(|extension| extension == "sql") {
            let sql = std::fs::read_to_string(&path).unwrap().to_uppercase();
            let code = sql.lines().map(|line| line.split("--").next().unwrap());
            if code.into_iter().any(|line| line.replace("NOT DEFERRABLE", "").contains("DEFERRABLE")) {
                deferred.push(path.file_name().unwrap().to_string_lossy().into_owned());
            }
        }
    }
    assert_eq!(deferred, ["0004_core_outbox_commit_order.sql"], "it can deadlock with every writer of events");
}

/// Writers that overlap at random: one that had committed before another
/// began to commit comes before it, in every key and over all of them.
#[tokio::test(flavor = "multi_thread")]
async fn writers_at_once_get_numbers_in_the_order_they_commit() {
    let _alone = RELAY.lock().await;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let db = &app.core.db;
    let start = Instant::now();
    let keys = [Uuid::now_v7(), Uuid::now_v7()];
    let writers = (0..5_u64).map(|writer| {
        let db = db.clone();
        tokio::spawn(async move {
            let mut commits = Vec::new();
            for n in 0..60_u64 {
                let name = writer * 1_000 + n;
                let mut tx = db.begin().await.unwrap();
                // Two events each, about both keys, in either order.
                for key in [keys[(n % 2) as usize], keys[(1 - n % 2) as usize]] {
                    let data = serde_json::json!({ "n": name });
                    events::emit(&mut *tx, "racetest.thing.changed", Key::of("thing", key), None, &data).await.unwrap();
                    tokio::time::sleep(Duration::from_micros((writer * 7 + n * 13) % 5 * 300)).await;
                }
                let asked = start.elapsed();
                tx.commit().await.unwrap();
                commits.push((name, asked, start.elapsed()));
            }
            commits
        })
    });
    let commits: Vec<_> =
        futures::future::join_all(writers).await.into_iter().flat_map(|commits| commits.unwrap()).collect();
    let rows: Vec<(i64, i64)> = sqlx::query_as(
        "SELECT (data->>'n')::bigint, seq FROM outbox WHERE topic = 'racetest.thing.changed' ORDER BY id",
    )
    .fetch_all(db)
    .await
    .unwrap();
    assert_eq!(rows.len(), 600);
    assert!(rows.is_sorted_by_key(|(_, seq)| *seq), "the IDs are in the same order");
    let mut numbers = std::collections::HashMap::<u64, Vec<i64>>::new();
    for (name, seq) in rows {
        numbers.entry(name as u64).or_default().push(seq);
    }
    let mut compared = 0;
    for (a, _, done) in &commits {
        for (b, asked, _) in &commits {
            if done < asked {
                assert!(numbers[a].iter().max() < numbers[b].iter().min(), "{a} had committed before {b}");
                compared += 1;
            }
        }
    }
    assert!(compared > 1_000, "{compared}");
    sqlx::query("DELETE FROM outbox WHERE topic = 'racetest.thing.changed'").execute(db).await.unwrap();
}

/// A notification for each follower of one stream: one after the other they
/// would hold up everything else in the partition.
#[tokio::test]
async fn the_notifications_about_one_subject_spread_over_the_partitions() {
    use tokuly_core::outbound::{self, Localized, NotificationRequest};
    use tokuly_proto::common::SubjectType;

    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    // Never committed, so that no relay takes them.
    let mut tx = app.core.db.begin().await.unwrap();
    let stream = Uuid::now_v7();
    for _ in 0..200 {
        let text = Localized::same("Live");
        let request = NotificationRequest::new(Uuid::now_v7(), "live.started", text.clone(), text, "/live")
            .subject(SubjectType::SUBJECT_TYPE_LIVE_STREAM, stream);
        outbound::notify(&mut *tx, &request).await.unwrap();
    }
    let keys: i64 = sqlx::query_scalar(
        "SELECT count(DISTINCT key) FROM outbox WHERE topic = 'notify.requested' AND data->'subject'->>1 = $1",
    )
    .bind(stream.to_string())
    .fetch_one(&mut *tx)
    .await
    .unwrap();
    assert_eq!(keys, 200, "one key per recipient");
}
