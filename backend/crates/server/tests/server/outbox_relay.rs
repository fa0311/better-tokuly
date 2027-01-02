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

/// `outbox_order` takes the locks of the partitions a transaction has events in
/// while it commits. Another deferred trigger or constraint may run after
/// it and wait, holding them, for a row whose holder waits for one of them.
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
    deferred.sort();
    assert_eq!(deferred, ["0004_core_outbox_commit_order.sql"], "it can deadlock with every writer of events");
}

/// A key in this partition.
fn key_in(partition: u8) -> Key {
    let id = Uuid::from_u128(Uuid::now_v7().as_u128() & !0xf | u128::from(partition));
    let key = Key::of("thing", id);
    assert_eq!(key.partition(), Some(partition));
    key
}

/// Writes an event for each of `keys`, in this order, in a transaction of its own.
async fn write_events(tx: &mut sqlx::PgConnection, topic: &str, keys: &[Key], n: u64) {
    for key in keys {
        events::emit(&mut *tx, topic, *key, None, &serde_json::json!({ "n": n })).await.unwrap();
    }
}

/// The transaction goes as far into its commit as the outbox does: it has its
/// numbers and holds the locks of its partitions, as while its commit is
/// written to the disk.
async fn stop_in_the_commit(tx: &mut sqlx::PgConnection) {
    sqlx::query("SET CONSTRAINTS ALL IMMEDIATE").execute(tx).await.unwrap();
}

/// Whether this backend waits for an advisory lock, asked until it does.
async fn waits_for_a_lock(db: &sqlx::PgPool, backend: i32) {
    let started = Instant::now();
    while !sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT FROM pg_locks WHERE pid = $1 AND locktype = 'advisory' AND NOT granted)",
    )
    .bind(backend)
    .fetch_one(db)
    .await
    .unwrap()
    {
        assert!(started.elapsed() < Duration::from_secs(10), "it does not wait");
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
}

/// Commits are written to the disk together when none waits for another: one
/// that is in the middle of it holds up its own partition and nothing else.
#[tokio::test(flavor = "multi_thread")]
async fn a_commit_holds_up_only_the_commits_of_its_partitions() {
    const TOPIC: &str = "flushtest.thing.changed";
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let db = &app.core.db;
    let mut told = sqlx::postgres::PgListener::connect_with(db).await.unwrap();
    told.listen("tokuly_outbox").await.unwrap();

    let mut slow = db.begin().await.unwrap();
    write_events(&mut slow, TOPIC, &[key_in(3)], 0).await;
    stop_in_the_commit(&mut slow).await;
    for (n, keys) in [(1, vec![key_in(4)]), (2, vec![key_in(15), key_in(0), key_in(2)]), (3, vec![Key::none()])] {
        let mut tx = db.begin().await.unwrap();
        write_events(&mut tx, TOPIC, &keys, n).await;
        tokio::time::timeout(Duration::from_secs(5), tx.commit())
            .await
            .unwrap_or_else(|_| panic!("the commit {n} of another partition waits"))
            .unwrap();
    }
    let mut same = db.begin().await.unwrap();
    write_events(&mut same, TOPIC, &[key_in(3)], 4).await;
    let backend: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut *same).await.unwrap();
    let same = tokio::spawn(same.commit());
    waits_for_a_lock(db, backend).await;
    slow.commit().await.unwrap();
    same.await.unwrap().unwrap();
    // Transactions that notify are committed one at a time by PostgreSQL, whatever their locks.
    let told = tokio::time::timeout(Duration::from_millis(300), told.recv()).await;
    assert!(told.is_err(), "a commit with an event notifies: {told:?}");
}

/// The same partitions, written in opposite orders: the locks are taken in one
/// order, not in that of the events, or each would hold what the other needs.
#[tokio::test(flavor = "multi_thread")]
async fn transactions_that_write_to_the_same_partitions_do_not_deadlock() {
    // It reads its rows in the outbox, from which a relay takes them.
    let _alone = RELAY.lock().await;
    const TOPIC: &str = "deadlocktest.thing.changed";
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let db = &app.core.db;
    let (low, high) = (key_in(5), key_in(9));
    // Both are in their commit at once: each waits for the lower partition.
    let mut first = db.begin().await.unwrap();
    write_events(&mut first, TOPIC, &[low], 0).await;
    stop_in_the_commit(&mut first).await;
    let mut commits = Vec::new();
    for (n, keys) in [(1, [low, high]), (2, [high, low])] {
        let mut tx = db.begin().await.unwrap();
        write_events(&mut tx, TOPIC, &keys, n).await;
        let backend: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut *tx).await.unwrap();
        commits.push(tokio::spawn(tx.commit()));
        waits_for_a_lock(db, backend).await;
    }
    first.commit().await.unwrap();
    for commit in commits {
        commit.await.unwrap().expect("no deadlock");
    }
    for key in [low, high] {
        let order: Vec<i64> = sqlx::query_scalar(
            "SELECT (data->>'n')::bigint FROM outbox WHERE topic = $1 AND key = $2 AND data->>'n' <> '0' ORDER BY seq",
        )
        .bind(TOPIC)
        .bind(key.id())
        .fetch_all(db)
        .await
        .unwrap();
        assert_eq!(order.len(), 2);
        assert!(order == [1, 2], "whoever came first is first in every partition: {order:?}");
    }
}

/// The database and `Key` agree on the partition of a key: the order holds in
/// a partition of the bus because its events were numbered under one lock.
#[tokio::test]
async fn the_outbox_has_the_partitions_of_the_bus() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let ids: Vec<Uuid> = (0..200).map(|n| if n % 2 == 0 { Uuid::now_v7() } else { Uuid::new_v4() }).collect();
    let partitions: Vec<i32> = sqlx::query_scalar(
        "SELECT outbox_partition(id) FROM unnest($1::uuid[]) WITH ORDINALITY AS u(id, n) ORDER BY n",
    )
    .bind(&ids)
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    let expected: Vec<i32> = ids.iter().map(|id| i32::from(Key::of("thing", *id).partition().unwrap())).collect();
    assert_eq!(partitions, expected);
}

/// Many writers that overlap at random, each with events in several partitions
/// in a random order: none fails, and one that had committed before another
/// began to commit comes before it, in every key and over all of them.
#[tokio::test(flavor = "multi_thread")]
async fn writers_at_once_get_numbers_in_the_order_they_commit() {
    let _alone = RELAY.lock().await;
    const WRITERS: u64 = 24;
    const EACH: u64 = 25;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let db = sqlx::postgres::PgPoolOptions::new()
        .max_connections(WRITERS as u32)
        .connect_with((*app.core.db.connect_options()).clone())
        .await
        .unwrap();
    sqlx::raw_sql("CREATE TABLE race_things (id uuid PRIMARY KEY, n bigint NOT NULL DEFAULT 0)")
        .execute(&db)
        .await
        .unwrap();
    let start = Instant::now();
    // Two keys share a partition.
    let keys = [1, 1, 6, 10, 14].map(key_in);
    for key in keys {
        sqlx::query("INSERT INTO race_things (id) VALUES ($1)").bind(key.id()).execute(&db).await.unwrap();
    }
    let writers = (0..WRITERS).map(|writer| {
        let db = db.clone();
        tokio::spawn(async move {
            let mut commits = Vec::new();
            for n in 0..EACH {
                let name = writer * 1_000 + n;
                let mut tx = db.begin().await.unwrap();
                // Three of the keys, starting anywhere, in either direction.
                let mut mine: Vec<Key> = (0..3).map(|i| keys[((writer + n * 3 + i) % 5) as usize]).collect();
                if (writer + n) % 2 == 0 {
                    mine.reverse();
                }
                for key in mine {
                    write_events(&mut tx, "racetest.thing.changed", &[key], name).await;
                    tokio::time::sleep(Duration::from_micros((writer * 7 + n * 13) % 5 * 300)).await;
                }
                let asked = start.elapsed();
                tx.commit().await.expect("no deadlock");
                commits.push((name, asked, start.elapsed()));
            }
            commits
        })
    });
    let commits: Vec<_> =
        futures::future::join_all(writers).await.into_iter().flat_map(|commits| commits.unwrap()).collect();
    let rows: Vec<(i64, i64, Uuid, Uuid)> = sqlx::query_as(
        "SELECT (data->>'n')::bigint, seq, id, key FROM outbox WHERE topic = 'racetest.thing.changed' ORDER BY seq",
    )
    .fetch_all(&db)
    .await
    .unwrap();
    assert_eq!(rows.len() as u64, WRITERS * EACH * 3);
    for key in keys {
        let ids: Vec<Uuid> = rows.iter().filter(|row| Some(row.3) == key.id()).map(|row| row.2).collect();
        assert!(ids.is_sorted(), "the IDs of a key are in the same order");
    }
    let mut numbers = std::collections::HashMap::<u64, Vec<(i64, Uuid)>>::new();
    for (name, seq, id, _) in rows {
        numbers.entry(name as u64).or_default().push((seq, id));
    }
    let mut compared = 0;
    for (a, _, done) in &commits {
        for (b, asked, _) in &commits {
            if done < asked {
                let (last, first) = (&numbers[a], &numbers[b]);
                let seqs = last.iter().map(|n| n.0).max() < first.iter().map(|n| n.0).min();
                let ids = last.iter().map(|n| n.1).max() < first.iter().map(|n| n.1).min();
                assert!(seqs && ids, "{a} had committed before {b}");
                compared += 1;
            }
        }
    }
    assert!(compared > 1_000, "{compared}");
    sqlx::query("DELETE FROM outbox WHERE topic = 'racetest.thing.changed'").execute(&db).await.unwrap();
}

/// Transactions that change the same rows and lock them, against the relay at
/// work: each thing's changes are on the stream in the order they were made.
#[tokio::test(flavor = "multi_thread")]
async fn many_writers_and_the_relay_keep_the_order_of_each_key() {
    let _alone = RELAY.lock().await;
    const TOPIC: &str = "manywriterstest.thing.changed";
    const WRITERS: usize = 16;
    const EACH: usize = 25;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    let db = sqlx::postgres::PgPoolOptions::new()
        .max_connections(WRITERS as u32)
        .connect_with((*core.db.connect_options()).clone())
        .await
        .unwrap();
    sqlx::raw_sql("CREATE TABLE counted_things (id uuid PRIMARY KEY, n bigint NOT NULL)").execute(&db).await.unwrap();
    let mut keys: Vec<Key> = (0..20).map(|n| key_in(n % 16)).collect();
    keys.sort_by_key(Key::id);
    for key in &keys {
        sqlx::query("INSERT INTO counted_things VALUES ($1, 0)").bind(key.id()).execute(&db).await.unwrap();
    }
    tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
    let writers = (0..WRITERS).map(|writer| {
        let (db, keys) = (db.clone(), keys.clone());
        tokio::spawn(async move {
            for n in 0..EACH {
                let mut tx = db.begin().await.unwrap();
                // The rows in one order, as a domain has to lock them.
                let mut mine = [(writer + n * 7) % 20, (writer * 3 + n) % 20];
                mine.sort_unstable();
                for index in mine {
                    let count: i64 =
                        sqlx::query_scalar("UPDATE counted_things SET n = n + 1 WHERE id = $1 RETURNING n")
                            .bind(keys[index].id())
                            .fetch_one(&mut *tx)
                            .await
                            .unwrap();
                    let data = serde_json::json!({ "thing": index, "n": count });
                    events::emit(&mut *tx, TOPIC, keys[index], None, &data).await.unwrap();
                }
                tx.commit().await.unwrap();
            }
        })
    });
    for writer in futures::future::join_all(writers).await {
        writer.unwrap();
    }
    let found = stored(&core.bus, TOPIC, WRITERS * EACH * 2).await;
    assert_eq!(found.len(), WRITERS * EACH * 2, "each once");
    for thing in 0..20 {
        let counts: Vec<i64> = found
            .iter()
            .filter(|event| event.data["thing"] == thing)
            .map(|event| event.data["n"].as_i64().unwrap())
            .collect();
        assert_eq!(counts, (1..=counts.len() as i64).collect::<Vec<_>>(), "thing {thing}");
    }
    core.shutdown.cancel();
}

/// A transaction that has its numbers and is still being committed: the relay
/// goes on with higher numbers of other partitions, and takes the lower ones
/// when they appear, before those of whoever waited for the same partition.
#[tokio::test(flavor = "multi_thread")]
async fn the_relay_takes_a_lower_number_that_appears_after_a_higher_one() {
    let _alone = RELAY.lock().await;
    const TOPIC: &str = "latetest.thing.changed";
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let core = &app.core;
    let db = &core.db;
    tokio::spawn(events::run_outbox_relay(db.clone(), core.bus.clone(), core.shutdown.clone()));
    let (held, other) = (key_in(3), key_in(4));

    let mut first = db.begin().await.unwrap();
    write_events(&mut first, TOPIC, &[held], 1).await;
    stop_in_the_commit(&mut first).await;
    let mut second = db.begin().await.unwrap();
    write_events(&mut second, TOPIC, &[held], 2).await;
    let backend: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut *second).await.unwrap();
    let second = tokio::spawn(second.commit());
    waits_for_a_lock(db, backend).await;
    let mut passing = db.begin().await.unwrap();
    write_events(&mut passing, TOPIC, &[other], 3).await;
    tokio::time::timeout(Duration::from_secs(5), passing.commit()).await.expect("another partition").unwrap();

    let numbers = |found: Vec<Event>| found.iter().map(|e| e.data["n"].as_i64().unwrap()).collect::<Vec<_>>();
    assert_eq!(numbers(stored(&core.bus, TOPIC, 1).await), [3], "nothing uncommitted leaves, nothing waits for it");
    first.commit().await.unwrap();
    second.await.unwrap().unwrap();
    assert_eq!(numbers(stored(&core.bus, TOPIC, 3).await), [3, 1, 2]);
    core.shutdown.cancel();
}

/// What waits in the outbox when the numbers come to be given per partition
/// leaves first, in its order, and what the release before still writes fits in.
#[tokio::test]
async fn rows_waiting_when_the_partitions_come_keep_their_order() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut tx = app.core.db.begin().await.unwrap();
    sqlx::raw_sql(
        "CREATE SCHEMA before; SET LOCAL search_path = before, public;
         CREATE TABLE outbox (id uuid PRIMARY KEY DEFAULT uuidv7(), topic text NOT NULL, actor_id uuid,
                              data jsonb NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now());
         CREATE FUNCTION outbox_notify() RETURNS trigger LANGUAGE plpgsql AS
             $$ BEGIN PERFORM pg_notify('tokuly_outbox', ''); RETURN NULL; END $$;
         CREATE TRIGGER outbox_notify AFTER INSERT ON outbox FOR EACH STATEMENT EXECUTE FUNCTION outbox_notify();",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0002_core_outbox_order.sql")).execute(&mut *tx).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0004_core_outbox_commit_order.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    // Numbered at once, as by their commits.
    stop_in_the_commit(&mut tx).await;
    let keys = [key_in(2), key_in(2), key_in(7), Key::none()];
    let write = async |tx: &mut sqlx::PgConnection, n: usize| {
        // As the release before does.
        sqlx::query("INSERT INTO outbox (topic, key, actor_id, data) VALUES ('relaytest.thing.changed', $1, NULL, $2)")
            .bind(keys[n % 4].id())
            .bind(serde_json::json!({ "n": n }))
            .execute(tx)
            .await
            .unwrap();
    };
    for n in 0..8 {
        write(&mut tx, n).await;
    }
    let read = async |tx: &mut sqlx::PgConnection| -> Vec<(i64, Uuid, i64)> {
        sqlx::query_as("SELECT seq, id, (data->>'n')::bigint FROM outbox ORDER BY seq").fetch_all(tx).await.unwrap()
    };
    let waiting = read(&mut tx).await;
    sqlx::raw_sql(include_str!("../../../../migrations/0006_core_outbox_partitions.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    assert_eq!(read(&mut tx).await, waiting, "what waits is left as it was");
    for n in 8..12 {
        write(&mut tx, n).await;
    }
    let after = read(&mut tx).await;
    assert_eq!(after[..8], waiting);
    assert_eq!(after.iter().map(|row| row.2).collect::<Vec<_>>(), (0..12).collect::<Vec<_>>());
    let unnumbered: i64 =
        sqlx::query_scalar("SELECT count(*) FROM outbox WHERE tx IS NOT NULL").fetch_one(&mut *tx).await.unwrap();
    assert_eq!(unnumbered, 0);
}

/// How many rows of `outbox` the numbering of `events` events reads.
async fn read_by_the_numbering(tx: &mut sqlx::PgConnection, events: i32) -> i64 {
    // What this transaction has read so far, by an index or at its place.
    const READ: &str = "SELECT seq_tup_read + idx_tup_fetch FROM pg_stat_xact_user_tables
                        WHERE relid = 'outbox'::regclass";
    sqlx::query("SET CONSTRAINTS ALL DEFERRED").execute(&mut *tx).await.unwrap();
    sqlx::query(
        "INSERT INTO outbox (topic, key, data)
         SELECT 'numbertest.thing.changed', gen_random_uuid(), jsonb_build_object('n', n) FROM generate_series(1, $1) n",
    )
    .bind(events)
    .execute(&mut *tx)
    .await
    .unwrap();
    let before: i64 = sqlx::query_scalar(READ).fetch_one(&mut *tx).await.unwrap();
    stop_in_the_commit(tx).await;
    let after: i64 = sqlx::query_scalar(READ).fetch_one(&mut *tx).await.unwrap();
    let numbers: Vec<i32> = sqlx::query_scalar(
        "WITH gone AS (DELETE FROM outbox WHERE topic = 'numbertest.thing.changed' AND tx IS NULL RETURNING *)
         SELECT (data->>'n')::integer FROM gone ORDER BY seq",
    )
    .fetch_all(tx)
    .await
    .unwrap();
    assert_eq!(numbers, (1..=events).collect::<Vec<_>>(), "all numbered, in the order of the inserts");
    after - before
}

/// An outbox that was empty when it was analysed is planned for as if it had
/// one row, whatever waits in it since. A commit reads its own events all the
/// same: it holds up every other commit of its partitions while it does.
#[tokio::test]
async fn a_commit_reads_its_own_events_and_not_what_waits() {
    const WAITING: i64 = 20_000;
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    // A table of its own, with statistics of its own, that goes with the transaction.
    let mut tx = app.core.db.begin().await.unwrap();
    sqlx::raw_sql(
        "CREATE SCHEMA before; SET LOCAL search_path = before, public;
         CREATE TABLE outbox (id uuid PRIMARY KEY DEFAULT uuidv7(), topic text NOT NULL, actor_id uuid,
                              data jsonb NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now());
         CREATE FUNCTION outbox_notify() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NULL; END $$;
         CREATE TRIGGER outbox_notify AFTER INSERT ON outbox FOR EACH STATEMENT EXECUTE FUNCTION outbox_notify();",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    for migration in [
        include_str!("../../../../migrations/0002_core_outbox_order.sql"),
        include_str!("../../../../migrations/0004_core_outbox_commit_order.sql"),
        include_str!("../../../../migrations/0006_core_outbox_partitions.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&mut *tx).await.unwrap();
    }
    // Analysed while empty, with the pages of what was in it; then events come to wait.
    sqlx::raw_sql(
        "ALTER TABLE outbox DISABLE TRIGGER outbox_order;
         INSERT INTO outbox (topic, data) SELECT 'waiting.thing.changed', '{}' FROM generate_series(1, 4000);
         DELETE FROM outbox;
         ANALYZE outbox;",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let (rows, pages): (f32, i32) =
        sqlx::query_as("SELECT reltuples, relpages FROM pg_class WHERE oid = 'outbox'::regclass")
            .fetch_one(&mut *tx)
            .await
            .unwrap();
    assert!(rows == 0.0 && pages > 0, "{rows} rows in {pages} pages");
    sqlx::query(
        "INSERT INTO outbox (topic, key, data, tx)
         SELECT 'waiting.thing.changed', gen_random_uuid(), '{}', NULL FROM generate_series(1, $1)",
    )
    .bind(WAITING)
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::query("ALTER TABLE outbox ENABLE TRIGGER outbox_order").execute(&mut *tx).await.unwrap();

    // The function of 0006, which the test must be able to tell from the cure.
    let read = read_by_the_numbering(&mut tx, 10).await;
    assert!(read > WAITING, "this is no longer the state in which a commit read everything: {read} rows");

    // The function this database has now, on the same table.
    sqlx::raw_sql(
        "DROP TRIGGER outbox_order ON outbox;
         CREATE CONSTRAINT TRIGGER outbox_order AFTER INSERT ON outbox
             DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.outbox_order();",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    // Each event is read to find its partition, its place and its turn, and when it is written.
    for events in [1, 10, 500] {
        let read = read_by_the_numbering(&mut tx, events).await;
        assert!(read <= 5 * i64::from(events), "{events} events read {read} rows beside {WAITING} that wait");
    }
}

/// Many events in few statements are the events `emit` writes one by one, in
/// the same order: also those of one key, and across the statements.
#[tokio::test]
async fn many_events_at_once_are_those_of_emit_in_their_order() {
    const EVENTS: i64 = 2_500;
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let (shared, actor) = (Uuid::now_v7(), Uuid::now_v7());
    let data: Vec<serde_json::Value> = (0..EVENTS).map(|n| serde_json::json!({ "n": n, "text": "とくりー" })).collect();
    let n_of = |data: &serde_json::Value| data["n"].as_i64().unwrap();
    // Every second of one key, every fifth of none; some with who caused it.
    let key = |data: &serde_json::Value| match n_of(data) {
        n if n % 2 == 0 => Key::of("thing", shared),
        n if n % 5 == 0 => Key::none(),
        n => Key::of("thing", Uuid::from_u128(n as u128)),
    };
    let actor_id = |data: &serde_json::Value| (n_of(data) % 3 == 0).then_some(actor);
    type Row = (String, Option<Uuid>, Option<Uuid>, serde_json::Value);
    let written = async |tx: &mut sqlx::PgConnection, topic: &str| -> Vec<Row> {
        sqlx::query_as("SELECT topic, key, actor_id, data FROM outbox WHERE topic = $1 ORDER BY seq")
            .bind(topic)
            .fetch_all(tx)
            .await
            .unwrap()
    };
    const TOPIC: &str = "manytest.thing.changed";
    // Neither is committed, so that no relay takes them.
    let mut tx = app.core.db.begin().await.unwrap();
    for data in &data {
        events::emit(&mut *tx, TOPIC, key(data), actor_id(data), data).await.unwrap();
    }
    stop_in_the_commit(&mut tx).await;
    let one_by_one = written(&mut tx, TOPIC).await;
    tx.rollback().await.unwrap();

    let mut tx = app.core.db.begin().await.unwrap();
    events::emit_all(&mut tx, TOPIC, key, actor_id, &data).await.unwrap();
    assert_eq!(written(&mut tx, TOPIC).await, one_by_one, "as they were inserted, which the numbering goes by");
    stop_in_the_commit(&mut tx).await;
    assert_eq!(written(&mut tx, TOPIC).await, one_by_one, "as they are numbered");
    assert_eq!(one_by_one.iter().map(|row| n_of(&row.3)).collect::<Vec<_>>(), (0..EVENTS).collect::<Vec<_>>());
    let unnumbered: i64 =
        sqlx::query_scalar("SELECT count(*) FROM outbox WHERE tx IS NOT NULL").fetch_one(&mut *tx).await.unwrap();
    assert_eq!(unnumbered, 0);
    events::emit_all(&mut tx, TOPIC, key, actor_id, &[]).await.unwrap();
    assert_eq!(written(&mut tx, TOPIC).await.len() as i64, EVENTS, "none of nothing");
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
        let request = NotificationRequest::new(
            Uuid::now_v7(),
            "live.started",
            text.clone(),
            text,
            tokuly_core::pages::LIVE_STREAM.path(stream),
        )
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
