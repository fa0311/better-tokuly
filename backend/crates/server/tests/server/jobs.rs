//! Background jobs on the PostgreSQL queue, against the dev infrastructure.
//! Every test has kinds of its own: the tests of a binary share the queue.
use std::{
    sync::{
        Arc, Mutex,
        atomic::{AtomicBool, AtomicUsize, Ordering::SeqCst},
    },
    time::{Duration, Instant},
};

use serde::{Deserialize, Serialize};
use tokio_util::sync::CancellationToken;
use tokuly_core::{
    AppError, Core, backlog,
    dead_letters::Found,
    job_coverage,
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, Schedule, ServeOptions, Tick},
};
use tokuly_testkit::{Process, TestApp};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Item {
    id: Uuid,
    n: i32,
}

/// Two tries, quickly.
const SOON: Retries = Retries { tries: 2, first: Duration::from_millis(1), longest: Duration::from_millis(1) };

macro_rules! kind {
    ($name:ident, $job:literal, $payload:ty $(, $const:ident: $type:ty = $value:expr)*) => {
        struct $name;
        impl Kind for $name {
            type Payload = $payload;
            const KIND: JobKind = JobKind::worker($job);
            $(const $const: $type = $value;)*
        }
    };
}

async fn app() -> TestApp {
    TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await
}

async fn enqueue<K: Kind>(core: &Core, kind: K, payload: &K::Payload) {
    let mut tx = core.db.begin().await.unwrap();
    jobs::enqueue(&mut tx, kind, payload, EnqueueOptions::default()).await.unwrap();
    tx.commit().await.unwrap();
}

/// The rows of a kind: attempts, the most there are, whether somebody has it.
async fn rows(core: &Core, name: &str) -> Vec<(i16, i16, bool)> {
    sqlx::query_as(
        "SELECT attempts, max_attempts, locked_at IS NOT NULL FROM graphile_worker._private_jobs
         WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = $1) ORDER BY id",
    )
    .bind(name)
    .fetch_all(&core.db)
    .await
    .unwrap()
}

async fn letters(core: &Core, name: &str) -> Vec<Found> {
    core.dead_letters(Some(&format!("job-{}", name.replace('.', "-"))), 100).await.unwrap()
}

async fn until(what: &str, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(40), "timed out waiting until {what}");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

kind!(Committed, "jobtest.committed", Item);

#[tokio::test]
async fn a_job_is_there_when_its_transaction_commits_and_never_was_when_it_does_not() {
    let app = app().await;
    let core = &app.core;
    let seen = Arc::new(Mutex::new(Vec::new()));
    let sink = seen.clone();
    core.jobs.serve(Committed, ServeOptions::default(), move |item: Item| {
        sink.lock().unwrap().push(item.n);
        async { Ok(()) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Committed::KIND, &stop);

    let mut tx = core.db.begin().await.unwrap();
    jobs::enqueue(&mut tx, Committed, &Item { id: Uuid::now_v7(), n: 1 }, EnqueueOptions::default()).await.unwrap();
    tx.rollback().await.unwrap();
    enqueue(core, Committed, &Item { id: Uuid::now_v7(), n: 2 }).await;
    until("the job is done", async || !seen.lock().unwrap().is_empty()).await;
    until("a job that is done is gone", async || rows(core, "jobtest.committed").await.is_empty()).await;
    assert_eq!(*seen.lock().unwrap(), [2]);
    stop.cancel();
}

kind!(Refused, "jobtest.refused", Item);

#[tokio::test]
async fn an_error_no_retry_cures_ends_the_job_where_an_operator_sees_it_and_can_send_it_again() {
    let app = app().await;
    let core = &app.core;
    let (fixed, done) = (Arc::new(AtomicBool::new(false)), Arc::new(AtomicUsize::new(0)));
    let (is_fixed, count) = (fixed.clone(), done.clone());
    core.jobs.serve(Refused, ServeOptions::default(), move |_: Item| {
        let result = if is_fixed.load(SeqCst) {
            count.fetch_add(1, SeqCst);
            Ok(())
        } else {
            Err(AppError::invalid("BAD_ITEM", "this item cannot be done"))
        };
        async { result }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Refused::KIND, &stop);
    let user = Uuid::now_v7();
    enqueue(core, Refused, &Item { id: user, n: 1 }).await;
    // One that this release cannot read.
    sqlx::query("SELECT graphile_worker.add_job('jobtest.refused', '{\"old\": true}')")
        .execute(&core.db)
        .await
        .unwrap();

    until("both are given up on", async || letters(core, "jobtest.refused").await.len() == 2).await;
    // Those of other tests come and go.
    assert!(core.dead_letter_count().await.unwrap() >= 2);
    let found = letters(core, "jobtest.refused").await;
    let refused = found.iter().find(|f| f.letter.payload["n"] == 1).expect("the refused one");
    assert!(refused.id.starts_with("job-"), "{}", refused.id);
    assert_eq!(
        (refused.letter.consumer.as_str(), refused.letter.subject.as_str(), refused.letter.deliveries),
        ("job-jobtest-refused", "job.jobtest.refused", 1),
        "at the first try"
    );
    assert!(refused.letter.error.contains("this item cannot be done"), "{}", refused.letter.error);
    let unread = found.iter().find(|f| f.letter.payload["old"] == true).expect("the unreadable one");
    assert!(unread.letter.error.starts_with("undecodable job"), "{}", unread.letter.error);
    let backlog = backlog::measure(&core.db, &core.bus).await.unwrap();
    let row = backlog.consumers.iter().find(|c| c.consumer == "job-jobtest-refused").expect("shown with the others");
    assert_eq!((row.pending, row.unacknowledged), (0, 0), "what was given up on does not wait");

    fixed.store(true, SeqCst);
    let redriven = core.redrive_dead_letters(Some("job-jobtest-refused"), Duration::from_secs(60)).await.unwrap();
    assert_eq!((redriven.sent, redriven.failed, redriven.left), (2, 0, 0));
    until("the redriven one is done", async || done.load(SeqCst) == 1).await;
    until("the unreadable one is given up on again", async || letters(core, "jobtest.refused").await.len() == 1).await;
    stop.cancel();
}

/// More than are read at a time; nobody does them, so that each redrive is seen by itself.
#[tokio::test]
async fn a_redrive_goes_through_all_jobs_and_says_how_many_it_did_not_get_to() {
    let app = app().await;
    let core = &app.core;
    sqlx::query("SELECT graphile_worker.add_job('jobtest.many', '{}') FROM generate_series(1, 230)")
        .execute(&core.db)
        .await
        .unwrap();
    sqlx::query(
        "UPDATE graphile_worker._private_jobs j SET attempts = max_attempts
         FROM graphile_worker._private_tasks t WHERE t.id = j.task_id AND t.identifier = 'jobtest.many'",
    )
    .execute(&core.db)
    .await
    .unwrap();
    let redrive = async |within: Duration| {
        let done = core.redrive_dead_letters(Some("job-jobtest-many"), within).await.unwrap();
        (done.sent, done.failed, done.left)
    };
    assert_eq!(redrive(Duration::ZERO).await, (0, 0, 230));
    assert_eq!(redrive(Duration::from_secs(60)).await, (230, 0, 0));
    assert_eq!(redrive(Duration::from_secs(60)).await, (0, 0, 0));
}

kind!(Flaky, "jobtest.flaky", Item, RETRIES: Retries = SOON);

#[tokio::test]
async fn a_job_that_fails_or_panics_is_tried_again_and_kept_after_its_last_try() {
    let app = app().await;
    let core = &app.core;
    let runs = Arc::new(AtomicUsize::new(0));
    let count = runs.clone();
    core.jobs.serve(Flaky, ServeOptions::default(), move |item: Item| {
        let run = count.fetch_add(1, SeqCst);
        async move {
            assert!(item.n != 1 || run > 0, "the first run panics");
            if item.n == 1 { Ok(()) } else { Err(AppError::unavailable("DOWN", "the other side is down")) }
        }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Flaky::KIND, &stop);
    enqueue(core, Flaky, &Item { id: Uuid::now_v7(), n: 1 }).await;
    until("the second run is done", async || rows(core, "jobtest.flaky").await.is_empty()).await;
    assert_eq!(runs.load(SeqCst), 2);

    let user = Uuid::now_v7();
    enqueue(core, Flaky, &Item { id: user, n: 2 }).await;
    // The library writes down that it failed, and right after that we write why.
    until("the job is given up on", async || {
        letters(core, "jobtest.flaky").await.iter().any(|found| found.letter.error.contains("the other side is down"))
    })
    .await;
    let found = letters(core, "jobtest.flaky").await;
    assert_eq!(found.len(), 1);
    assert_eq!(found[0].letter.deliveries, 2);

    // It goes with the account it mentions.
    assert_eq!(core.erase_dead_letters_about(&[Uuid::now_v7()]).await.unwrap(), 0);
    assert_eq!(core.erase_dead_letters_about(&[user]).await.unwrap(), 1);
    assert!(letters(core, "jobtest.flaky").await.is_empty());
    stop.cancel();
}

struct Keyed;

impl Kind for Keyed {
    type Payload = Item;
    const KIND: JobKind = JobKind::worker("jobtest.keyed");
    const RETRIES: Retries = Retries { tries: 5, ..Retries::DEFAULT };

    fn key(item: &Item) -> Option<String> {
        Some(item.id.to_string())
    }
}

#[tokio::test]
async fn jobs_with_one_key_are_one_job_and_one_that_runs_is_followed_by_the_next() {
    let app = app().await;
    let core = &app.core;
    let (seen, go_on) = (Arc::new(Mutex::new(Vec::new())), Arc::new(tokio::sync::Semaphore::new(0)));
    let (sink, gate) = (seen.clone(), go_on.clone());
    core.jobs.serve(Keyed, ServeOptions::default(), move |item: Item| {
        sink.lock().unwrap().push(item.n);
        let gate = gate.clone();
        async move {
            gate.acquire().await.unwrap().forget();
            // The one that is followed fails: the next one counts.
            if item.n == 2 { Err(AppError::unavailable("DOWN", "down")) } else { Ok(()) }
        }
    });
    let id = Uuid::now_v7();
    enqueue(core, Keyed, &Item { id, n: 1 }).await;
    enqueue(core, Keyed, &Item { id, n: 2 }).await;
    assert_eq!(rows(core, "jobtest.keyed").await, [(0, 5, false)], "the second replaced the first");

    let stop = CancellationToken::new();
    core.jobs.start_kind(Keyed::KIND, &stop);
    until("it runs", async || *seen.lock().unwrap() == [2]).await;
    enqueue(core, Keyed, &Item { id, n: 3 }).await;
    until("the next one runs", async || *seen.lock().unwrap() == [2, 3]).await;
    go_on.add_permits(2);
    until("nothing is left of either", async || rows(core, "jobtest.keyed").await.is_empty()).await;
    assert_eq!(*seen.lock().unwrap(), [2, 3]);
    stop.cancel();
}

kind!(Hourly, "jobtest.hourly", Tick);

#[tokio::test]
async fn the_clock_runs_a_kind_once_whatever_the_number_of_processes() {
    let app = app().await;
    let other = Core::connect(app.core.cfg.clone()).await.unwrap();
    // As if the last process had stopped two hours ago: the time that passed
    // since is made up for.
    sqlx::query("INSERT INTO graphile_worker._private_known_crontabs (identifier, known_since, last_execution) VALUES ('jobtest.hourly', now() - interval '3 days', now() - interval '2 hours')")
        .execute(&app.core.db)
        .await
        .unwrap();
    let (runs, at_once, most) =
        (Arc::new(AtomicUsize::new(0)), Arc::new(AtomicUsize::new(0)), Arc::new(AtomicUsize::new(0)));
    let stop = CancellationToken::new();
    // Not a time that comes while this runs.
    let minute = (chrono::Timelike::minute(&chrono::Utc::now()) + 30) % 60;
    for core in [&app.core, &other] {
        let (runs, at_once, most) = (runs.clone(), at_once.clone(), most.clone());
        core.jobs.every(Hourly, Schedule::HourlyAt(minute), move || {
            let (runs, at_once, most) = (runs.clone(), at_once.clone(), most.clone());
            async move {
                most.fetch_max(at_once.fetch_add(1, SeqCst) + 1, SeqCst);
                tokio::time::sleep(Duration::from_millis(300)).await;
                at_once.fetch_sub(1, SeqCst);
                runs.fetch_add(1, SeqCst);
                Ok(())
            }
        });
        core.jobs.start_kind(Hourly::KIND, &stop);
    }
    until("it ran", async || runs.load(SeqCst) > 0).await;
    tokio::time::sleep(Duration::from_secs(7)).await;
    assert_eq!((runs.load(SeqCst), most.load(SeqCst)), (1, 1));
    stop.cancel();
}

kind!(Broken, "jobtest.broken", Tick);

#[tokio::test]
async fn a_time_that_fails_keeps_none_of_the_minute_from_coming() {
    let app = app().await;
    let core = &app.core;
    let runs = Arc::new(AtomicUsize::new(0));
    let count = runs.clone();
    core.jobs.every(Broken, Schedule::EverySeconds(1), move || {
        count.fetch_add(1, SeqCst);
        // What no retry cures ends any other job at once.
        async { Err(AppError::invalid("BROKEN", "one step never works")) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Broken::KIND, &stop);
    enqueue(core, Broken, &Tick {}).await;
    let began = Instant::now();
    until("it goes on", async || runs.load(SeqCst) >= 7).await;
    assert!(began.elapsed() < Duration::from_secs(12), "every second, not after ever longer waits");
    stop.cancel();
}

kind!(Seconds, "jobtest.seconds", Tick);

#[tokio::test]
async fn one_process_works_through_the_minute_and_another_goes_on_when_it_stops() {
    let app = app().await;
    let other = Core::connect(app.core.cfg.clone()).await.unwrap();
    // The run ends with the minute: not too close to its end.
    let second = chrono::Timelike::second(&chrono::Utc::now());
    if second > 40 {
        tokio::time::sleep(Duration::from_secs(u64::from(60 - second.min(59)))).await;
    }
    let seen: Arc<Mutex<Vec<(usize, Instant)>>> = Default::default();
    let stops = [CancellationToken::new(), CancellationToken::new()];
    for (process, core) in [&app.core, &other].into_iter().enumerate() {
        let seen = seen.clone();
        core.jobs.every(Seconds, Schedule::EverySeconds(1), move || {
            seen.lock().unwrap().push((process, Instant::now()));
            async { Ok(()) }
        });
    }
    let runs_of = |process| seen.lock().unwrap().iter().filter(|(by, _)| *by == process).count();
    app.core.jobs.start_kind(Seconds::KIND, &stops[0]);
    enqueue(&app.core, Seconds, &Tick {}).await;
    until("the first process has it", async || runs_of(0) >= 1).await;
    other.jobs.start_kind(Seconds::KIND, &stops[1]);
    until("it did the work several times", async || runs_of(0) >= 4).await;
    assert_eq!(runs_of(1), 0, "one at a time");
    assert_eq!(rows(&app.core, "jobtest.seconds").await, [(1, 12, true)], "and it is one job");

    stops[0].cancel();
    until("the other goes on", async || runs_of(1) >= 2).await;
    assert_eq!(rows(&app.core, "jobtest.seconds").await, [(1, 12, true)], "which was no try");
    let seen = seen.lock().unwrap().clone();
    let last = seen.iter().rposition(|(by, _)| *by == 0).unwrap();
    assert!(seen[last + 1..].iter().all(|(by, _)| *by == 1));
    let pause = seen[last + 1].1 - seen[last].1;
    assert!(pause < Duration::from_secs(3), "it was handed over at once, not after {pause:?}");
    stops[1].cancel();
}

kind!(Asleep, "jobtest.asleep", Tick);

/// What a test asks for with `TestApp::tick`. A job for it would wait until the minute's run wakes up.
#[tokio::test]
async fn a_timer_works_when_a_test_says_so_while_the_run_of_its_minute_sleeps() {
    let app = app().await;
    let core = &app.core;
    let runs = Arc::new(AtomicUsize::new(0));
    let count = runs.clone();
    core.jobs.every(Asleep, Schedule::EverySeconds(59), move || {
        count.fetch_add(1, SeqCst);
        async { Ok(()) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Asleep::KIND, &stop);
    // The run of a minute does its work and sleeps until second 59. One is asked for here, so as not to wait for the
    // next minute's; when that begins, its own run (of another number of tries) sleeps in place of this one.
    enqueue(core, Asleep, &Tick {}).await;
    let asleep = async || {
        let rows = rows(core, "jobtest.asleep").await;
        rows.iter().filter(|(attempts, _, taken)| *attempts == 1 && *taken).count() == 1
    };
    loop {
        until("a minute's run has it", async || runs.load(SeqCst) >= 1 && asleep().await).await;
        // Where one minute's run ends and the next one's begins, the work is done without being asked for.
        let quiet = |at: chrono::DateTime<chrono::Utc>| (3..55).contains(&chrono::Timelike::second(&at));
        let (started, before) = (chrono::Utc::now(), runs.load(SeqCst));
        app.tick("jobtest.asleep").await;
        let (done, still) = (runs.load(SeqCst), asleep().await);
        let ended = chrono::Utc::now();
        if quiet(started) && quiet(ended) && ended - started < chrono::Duration::seconds(50) {
            assert_eq!(done, before + 1, "it is done, not queued");
            assert!(still, "and the run is asleep all the same");
            break;
        }
        tokio::time::sleep(Duration::from_secs(1)).await;
    }
    stop.cancel();
}

struct Renewed;
impl Kind for Renewed {
    type Payload = Item;
    const KIND: JobKind = JobKind::worker("jobtest.renewed");
    const RETRIES: Retries = SOON;
    fn key(item: &Item) -> Option<String> {
        Some(item.id.to_string())
    }
}

#[tokio::test]
async fn a_job_that_was_given_up_on_is_done_when_it_is_queued_again() {
    let app = app().await;
    let core = &app.core;
    let done = Arc::new(AtomicUsize::new(0));
    let count = done.clone();
    core.jobs.serve(Renewed, ServeOptions::default(), move |item: Item| {
        let result = if item.n == 1 {
            Err(AppError::invalid("BAD_ITEM", "not this one"))
        } else {
            count.fetch_add(1, SeqCst);
            Ok(())
        };
        async { result }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Renewed::KIND, &stop);
    let id = Uuid::now_v7();
    enqueue(core, Renewed, &Item { id, n: 1 }).await;
    until("it is given up on", async || letters(core, "jobtest.renewed").await.len() == 1).await;
    enqueue(core, Renewed, &Item { id, n: 2 }).await;
    until("the new one is done", async || done.load(SeqCst) == 1).await;
    until("only the old one is left", async || rows(core, "jobtest.renewed").await.len() == 1).await;
    assert!(letters(core, "jobtest.renewed").await.is_empty(), "and it is nobody's trouble any more");
    // What it says about somebody still goes with their account.
    assert_eq!(core.erase_dead_letters_about(&[id]).await.unwrap(), 1);
    assert!(rows(core, "jobtest.renewed").await.is_empty());
    stop.cancel();
}

kind!(Orphaned, "jobtest.orphaned", Item);

#[tokio::test]
async fn the_job_of_a_process_that_died_is_taken_over_and_has_failed_once() {
    let app = app().await;
    let core = &app.core;
    enqueue(core, Orphaned, &Item { id: Uuid::now_v7(), n: 1 }).await;
    enqueue(core, Orphaned, &Item { id: Uuid::now_v7(), n: 2 }).await;
    let mut tx = core.db.begin().await.unwrap();
    sqlx::query("INSERT INTO graphile_worker._private_workers (id, started_at, last_heartbeat_at) VALUES ('died', now() - interval '1 hour', now() - interval '10 minutes')")
        .execute(&mut *tx)
        .await
        .unwrap();
    sqlx::query(
        "UPDATE graphile_worker._private_jobs SET locked_by = 'died', locked_at = now() - interval '11 minutes',
             attempts = CASE WHEN payload->>'n' = '2' THEN max_attempts ELSE 1 END
         WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = 'jobtest.orphaned')",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    tx.commit().await.unwrap();
    let attempts = Arc::new(Mutex::new(Vec::new()));
    let (sink, db) = (attempts.clone(), core.db.clone());
    core.jobs.serve(Orphaned, ServeOptions::default(), move |_: Item| {
        let (sink, db) = (sink.clone(), db.clone());
        async move {
            let attempt: i16 = sqlx::query_scalar(
                "SELECT attempts FROM graphile_worker._private_jobs
                 WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = 'jobtest.orphaned')
                   AND payload->>'n' = '1'",
            )
            .fetch_one(&db)
            .await?;
            sink.lock().unwrap().push(attempt);
            Ok(())
        }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Orphaned::KIND, &stop);
    until("somebody else does it", async || *attempts.lock().unwrap() == [2]).await;
    // The process that died took the other one's last try with it.
    let given_up = letters(core, "jobtest.orphaned").await;
    assert_eq!(given_up.len(), 1);
    assert_eq!(given_up[0].letter.payload["n"], 2);
    stop.cancel();
}

kind!(Ringing, "jobtest.ringing", Item, URGENT: bool = true);
kind!(Patient, "jobtest.patient", Item);

#[tokio::test(flavor = "multi_thread")]
async fn an_urgent_job_of_a_killed_process_is_taken_over_within_seconds_and_another_later() {
    let app = app().await;
    let core = &app.core;
    let started = Arc::new(AtomicUsize::new(0));
    let count = started.clone();
    let doomed = Process::start(core.cfg.clone(), move |core| {
        let again = count.clone();
        core.jobs.serve(Ringing, ServeOptions::default(), move |_: Item| {
            count.fetch_add(1, SeqCst);
            std::future::pending()
        });
        core.jobs.serve(Patient, ServeOptions::default(), move |_: Item| {
            again.fetch_add(1, SeqCst);
            std::future::pending()
        });
        vec![Ringing::KIND, Patient::KIND]
    })
    .await;
    enqueue(core, Ringing, &Item { id: Uuid::now_v7(), n: 1 }).await;
    enqueue(core, Patient, &Item { id: Uuid::now_v7(), n: 2 }).await;
    until("the first process has both", async || started.load(SeqCst) == 2).await;

    let (tell, mut told) = tokio::sync::mpsc::unbounded_channel();
    let patient = tell.clone();
    core.jobs.serve(Ringing, ServeOptions::default(), move |item: Item| {
        tell.send(item.n).unwrap();
        async { Ok(()) }
    });
    core.jobs.serve(Patient, ServeOptions::default(), move |item: Item| {
        patient.send(item.n).unwrap();
        async { Ok(()) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Ringing::KIND, &stop);
    core.jobs.start_kind(Patient::KIND, &stop);
    // It lives and says so: nobody takes anything from it.
    assert!(tokio::time::timeout(Duration::from_secs(10), told.recv()).await.is_err(), "taken from a living process");

    doomed.kill();
    let killed = Instant::now();
    let taken = tokio::time::timeout(Duration::from_secs(30), told.recv()).await.expect("taken over");
    println!("taken over after {:?}", killed.elapsed());
    assert_eq!(taken, Some(1));
    // Ten on a machine with time to spare.
    assert!(killed.elapsed() < Duration::from_secs(15), "{:?}", killed.elapsed());
    assert_eq!(rows(core, "jobtest.patient").await, [(1, 12, true)], "what nobody waits for has two minutes");
    stop.cancel();
}

struct Paused;
impl Kind for Paused {
    type Payload = Item;
    const KIND: JobKind = JobKind::worker("jobtest.paused");
    const URGENT: bool = true;
    fn key(item: &Item) -> Option<String> {
        Some(item.id.to_string())
    }
}

/// A frozen container, a network that came back: the first process goes on
/// with a job that another one has been given.
#[tokio::test(flavor = "multi_thread")]
async fn a_worker_that_was_only_paused_does_not_settle_a_job_that_was_taken_from_it() {
    let app = app().await;
    let core = &app.core;
    let other = Core::connect(core.cfg.clone()).await.unwrap();
    let stop = CancellationToken::new();
    let runs = Arc::new(AtomicUsize::new(0));
    // The run that was cut off waits at the first gate, the others at the second.
    let gates = Arc::new([tokio::sync::Semaphore::new(0), tokio::sync::Semaphore::new(0)]);
    for core in [core, &other] {
        let (runs, gates) = (runs.clone(), gates.clone());
        core.jobs.serve(Paused, ServeOptions { concurrency: 1, ..Default::default() }, move |item: Item| {
            let first = runs.fetch_add(1, SeqCst) % 2 == 0;
            let gates = gates.clone();
            async move {
                gates[usize::from(!first)].acquire().await.unwrap().forget();
                if first && item.n == 2 { Err(AppError::invalid("BAD_ITEM", "a permanent error")) } else { Ok(()) }
            }
        });
        core.jobs.start_kind(Paused::KIND, &stop);
    }
    let holder = async || -> Option<(i64, Option<String>)> {
        sqlx::query_as(
            "SELECT id, locked_by FROM graphile_worker._private_jobs
             WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = 'jobtest.paused')",
        )
        .fetch_optional(&core.db)
        .await
        .unwrap()
    };
    // The first run succeeds late, then fails for good late.
    for (n, seen) in [(1, 2), (2, 4)] {
        enqueue(core, Paused, &Item { id: Uuid::now_v7(), n }).await;
        until("it runs", async || runs.load(SeqCst) == seen - 1).await;
        let (id, Some(first)) = holder().await.unwrap() else { panic!("nobody has it") };
        until("another worker has it", async || {
            sqlx::query("UPDATE graphile_worker._private_workers SET last_heartbeat_at = now() - interval '1 minute' WHERE id = $1")
                .bind(&first)
                .execute(&core.db)
                .await
                .unwrap();
            runs.load(SeqCst) == seen
        })
        .await;
        let now = holder().await.unwrap();
        assert!(now.0 != id && now.1.as_ref() != Some(&first), "{now:?}");

        gates[0].add_permits(1);
        tokio::time::sleep(Duration::from_secs(1)).await;
        assert_eq!(holder().await, Some(now), "what the first says about it concerns nobody");
        gates[1].add_permits(1);
        until("the second is done with it", async || holder().await.is_none()).await;
    }
    assert!(letters(core, "jobtest.paused").await.is_empty());
    stop.cancel();
}

kind!(Slow, "jobtest.slow", Item);

#[tokio::test]
async fn a_process_told_to_stop_gives_back_what_it_was_doing_and_the_try_does_not_count() {
    let app = app().await;
    let core = &app.core;
    let started = Arc::new(AtomicUsize::new(0));
    let count = started.clone();
    core.jobs.serve(Slow, ServeOptions::default(), move |_: Item| {
        count.fetch_add(1, SeqCst);
        async {
            tokio::time::sleep(Duration::from_secs(600)).await;
            Ok(())
        }
    });
    assert!(
        job_coverage::unserved(core).await.unwrap().iter().any(|u| u.job == "jobtest.slow" && u.waiting == 0),
        "nobody does it"
    );
    enqueue(core, Slow, &Item { id: Uuid::now_v7(), n: 1 }).await;
    let unserved = job_coverage::unserved(core).await.unwrap();
    assert!(unserved.iter().any(|u| u.job == "jobtest.slow" && u.waiting == 1 && u.role == Some("worker")));

    let stop = CancellationToken::new();
    core.jobs.start_kind(Slow::KIND, &stop);
    until("it runs", async || started.load(SeqCst) == 1).await;
    job_coverage::announce(core).await.unwrap();
    assert!(job_coverage::unserved(core).await.unwrap().iter().all(|u| u.job != "jobtest.slow"), "somebody does it");
    stop.cancel();
    core.jobs.stopped(Duration::from_secs(20)).await;
    assert_eq!(rows(core, "jobtest.slow").await, [(0, 12, false)]);
}

kind!(Endless, "jobtest.endless", Item);

#[tokio::test]
async fn a_run_has_a_time_limit_and_old_failures_are_forgotten() {
    let app = app().await;
    let core = &app.core;
    let options = ServeOptions { concurrency: 1, time_limit: Duration::from_millis(100) };
    core.jobs.serve(Endless, options, |_: Item| std::future::pending());
    let stop = CancellationToken::new();
    core.jobs.start_kind(Endless::KIND, &stop);
    enqueue(core, Endless, &Item { id: Uuid::now_v7(), n: 1 }).await;
    until("it is stopped", async || rows(core, "jobtest.endless").await == [(1, 12, false)]).await;
    stop.cancel();
    core.jobs.stopped(Duration::from_secs(20)).await;

    let of_this_kind = "task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = 'jobtest.endless')";
    let given_up = async |since: &str| {
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE graphile_worker._private_jobs SET attempts = max_attempts, updated_at = now() - interval '{since}' WHERE {of_this_kind}"
        )))
        .execute(&core.db)
        .await
        .unwrap();
    };
    // A core of its own: this one's workers have stopped.
    let other = Core::connect(core.cfg.clone()).await.unwrap();
    let prune = JobKind::worker("core.prune_failed_jobs");
    let (stop, run) = (CancellationToken::new(), "SELECT graphile_worker.add_job('core.prune_failed_jobs')");
    other.jobs.start_kind(prune, &stop);
    given_up("6 days").await;
    sqlx::query(run).execute(&core.db).await.unwrap();
    until("it was looked for", async || rows(core, prune.name()).await.is_empty()).await;
    assert_eq!(letters(core, "jobtest.endless").await.len(), 1, "kept for a week");
    given_up("8 days").await;
    sqlx::query(run).execute(&core.db).await.unwrap();
    until("it is forgotten", async || letters(core, "jobtest.endless").await.is_empty()).await;
    stop.cancel();
}

struct Same;
impl Kind for Same {
    type Payload = Item;
    const KIND: JobKind = JobKind::worker("jobtest.same");
    fn key(item: &Item) -> Option<String> {
        (item.n > 0).then(|| item.id.to_string())
    }
}

/// `enqueue_jobs` is the library's `add_jobs` but for the notification: this is
/// what tells when an upgrade of the library makes them differ.
#[tokio::test]
async fn a_job_is_queued_as_the_library_would() {
    let app = app().await;
    let core = &app.core;
    // Every column but what tells the two apart, and what the job is due after.
    let kept = |id: Uuid| {
        sqlx::query_scalar::<_, serde_json::Value>(
            "SELECT to_jsonb(j) - ARRAY['id', 'created_at', 'updated_at', 'payload', 'key', 'locked_by', 'locked_at', 'run_at']
                    || jsonb_build_object('payload', j.payload::jsonb - 'id', 'key', split_part(j.key, ':', 1),
                           'locked', j.locked_at IS NOT NULL,
                           'due', round(extract(epoch FROM j.run_at - j.updated_at) / 60),
                           'retired', EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id))
             FROM graphile_worker._private_jobs j WHERE j.payload ->> 'id' = $1 ORDER BY j.id",
        )
        .bind(id.to_string())
        .fetch_all(&core.db)
    };
    let library = async |item: &Item, due: Option<chrono::DateTime<chrono::Utc>>| {
        sqlx::query(
            "SELECT graphile_worker.add_job('jobtest.same', $1::json, run_at := $3, max_attempts := 12, job_key := $2)",
        )
        .bind(sqlx::types::Json(item))
        .bind(Same::key(item).map(|key| format!("jobtest.same:{key}")))
        .bind(due)
        .execute(&core.db)
        .await
        .unwrap();
    };
    let ours = async |item: &Item, due: Option<chrono::DateTime<chrono::Utc>>| {
        let mut tx = core.db.begin().await.unwrap();
        jobs::enqueue(&mut tx, Same, item, EnqueueOptions { run_at: due }).await.unwrap();
        tx.commit().await.unwrap();
    };
    let (us, them) = (Uuid::now_v7(), Uuid::now_v7());
    // What happened to the job before it is queued again. `n` = 0 has no key.
    let waits = "SET run_at = run_at";
    let runs = "SET locked_by = 'jobtest', locked_at = now(), attempts = 1";
    let failed = "SET attempts = 3, last_error = 'no', run_at = now() + interval '5 minutes', priority = 4";
    let given_up = "SET attempts = max_attempts, last_error = 'no'";
    let cases = [(0, waits), (1, waits), (2, waits), (3, runs), (4, failed), (5, given_up), (6, waits)];
    for (n, before) in cases {
        for due in [None, Some(chrono::Utc::now() + chrono::Duration::minutes(30))] {
            sqlx::query(sqlx::AssertSqlSafe(format!(
                "UPDATE graphile_worker._private_jobs {before} WHERE key IS NOT NULL AND payload ->> 'id' = ANY ($1)"
            )))
            .bind(vec![us.to_string(), them.to_string()])
            .execute(&core.db)
            .await
            .unwrap();
            ours(&Item { id: us, n }, due).await;
            library(&Item { id: them, n }, due).await;
            assert_eq!(kept(us).await.unwrap(), kept(them).await.unwrap(), "after {before} ({n}, due {due:?})");
        }
    }
    // Two without a key, two that ran, two that were given up, and the one that waits.
    assert_eq!(kept(us).await.unwrap().len(), 7);

    // Several at once: of those with one key the last counts.
    let (one, two) = (Uuid::now_v7(), Uuid::now_v7());
    let mut tx = core.db.begin().await.unwrap();
    let items = [Item { id: one, n: 1 }, Item { id: two, n: 1 }, Item { id: one, n: 2 }];
    jobs::enqueue_all(&mut tx, Same, &items, EnqueueOptions::default()).await.unwrap();
    tx.commit().await.unwrap();
    let (first, second) = (kept(one).await.unwrap(), kept(two).await.unwrap());
    assert_eq!((first.len(), first[0]["payload"]["n"].as_i64(), second.len()), (1, Some(2), 1));
}

/// A library that migrated its tables further than `enqueue_jobs` knows stops the server.
#[tokio::test]
async fn another_schema_of_the_library_is_refused() {
    let app = app().await;
    let mut tx = app.core.db.begin().await.unwrap();
    tokuly_core::db::check_enqueue_jobs(&mut *tx).await.unwrap();
    sqlx::query("INSERT INTO graphile_worker.migrations (id) SELECT max(id) + 1 FROM graphile_worker.migrations")
        .execute(&mut *tx)
        .await
        .unwrap();
    let refused = tokuly_core::db::check_enqueue_jobs(&mut *tx).await.unwrap_err().to_string();
    assert!(refused.contains("enqueue_jobs"), "{refused}");
}

#[tokio::test]
async fn a_job_queued_by_many_at_once_under_one_key_is_one_job() {
    let app = app().await;
    let core = &app.core;
    let id = Uuid::now_v7();
    futures::future::join_all((1..=20).map(|n| async move { enqueue(core, Same, &Item { id, n }).await })).await;
    let left: i64 =
        sqlx::query_scalar("SELECT count(*) FROM graphile_worker._private_jobs WHERE payload ->> 'id' = $1")
            .bind(id.to_string())
            .fetch_one(&core.db)
            .await
            .unwrap();
    assert_eq!(left, 1);
}

struct Paged;
impl Kind for Paged {
    type Payload = Item;
    const KIND: JobKind = JobKind::worker("jobtest.paged");
    fn key(item: &Item) -> Option<String> {
        Some(item.id.to_string())
    }
}

/// How work goes through an audience: a run commits its page together with the
/// next job, under the same key.
#[tokio::test]
async fn a_run_that_queued_the_next_one_is_not_done_again_when_its_process_dies() {
    let app = app().await;
    let core = &app.core;
    let id = Uuid::now_v7();
    enqueue(core, Paged, &Item { id, n: 1 }).await;
    // In one transaction: a look for dead processes forgets one that holds nothing.
    let mut tx = core.db.begin().await.unwrap();
    sqlx::query("INSERT INTO graphile_worker._private_workers (id, started_at, last_heartbeat_at) VALUES ('died-paged', now() - interval '1 hour', now() - interval '10 minutes')")
        .execute(&mut *tx)
        .await
        .unwrap();
    sqlx::query(
        "UPDATE graphile_worker._private_jobs SET locked_by = 'died-paged', locked_at = now() - interval '11 minutes', attempts = 1
         WHERE payload ->> 'id' = $1",
    )
    .bind(id.to_string())
    .execute(&mut *tx)
    .await
    .unwrap();
    tx.commit().await.unwrap();
    // The last thing it did.
    enqueue(core, Paged, &Item { id, n: 2 }).await;

    let seen = Arc::new(Mutex::new(Vec::new()));
    let sink = seen.clone();
    core.jobs.serve(Paged, ServeOptions::default(), move |item: Item| {
        sink.lock().unwrap().push(item.n);
        async { Ok(()) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Paged::KIND, &stop);
    until("the dead one's job is let go of", async || {
        *seen.lock().unwrap() == [2] && rows(core, "jobtest.paged").await.is_empty()
    })
    .await;
    tokio::time::sleep(Duration::from_secs(1)).await;
    assert_eq!(*seen.lock().unwrap(), [2]);
    assert!(letters(core, "jobtest.paged").await.is_empty(), "and it is nobody's trouble");
    stop.cancel();
}

kind!(Asked, "jobtest.asked", Item);

/// The statement of the library that takes a job is changed on its way
/// (`of_one_kind` in `core::jobs::wake`): after an upgrade it may read
/// differently, and a flood of one kind would slow all others.
#[tokio::test]
async fn a_worker_asks_for_the_jobs_of_its_kind_alone() {
    let app = app().await;
    let core = &app.core;
    core.jobs.serve(Asked, ServeOptions::default(), |_: Item| async { Ok(()) });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Asked::KIND, &stop);
    until("the statement is seen", async || {
        enqueue(core, Asked, &Item { id: Uuid::now_v7(), n: 1 }).await;
        let asked: Vec<String> = sqlx::query_scalar(
            "SELECT query FROM pg_stat_activity
             WHERE datname = current_database() AND query ILIKE '%skip locked%' AND query ILIKE '%_private_jobs%'
               AND pid <> pg_backend_pid()",
        )
        .fetch_all(&core.db)
        .await
        .unwrap();
        assert!(asked.iter().all(|sql| !sql.contains("task_id = any(")), "{asked:?}");
        asked.iter().any(|sql| sql.contains("task_id = ($2::int[])[1]"))
    })
    .await;
    stop.cancel();
}

kind!(Bench, "jobtest.bench", Item);

/// `cargo test -p tokuly-server --test server --release -- --ignored --nocapture jobs_throughput`
#[tokio::test(flavor = "multi_thread")]
#[ignore = "a measurement"]
async fn jobs_throughput() {
    let app = app().await;
    let core = &app.core;
    let (tell, mut told) = tokio::sync::mpsc::unbounded_channel();
    core.jobs.serve(Bench, ServeOptions { concurrency: 16, ..Default::default() }, move |item: Item| {
        tell.send((item.n, Instant::now())).unwrap();
        async { Ok(()) }
    });
    let stop = CancellationToken::new();
    core.jobs.start_kind(Bench::KIND, &stop);
    enqueue(core, Bench, &Item { id: Uuid::now_v7(), n: -1 }).await;
    told.recv().await;
    tokio::time::sleep(Duration::from_secs(1)).await;

    let mut starts = async |when: &str, look_now: bool| {
        let mut waits = Vec::new();
        for n in 0..500 {
            enqueue(core, Bench, &Item { id: Uuid::now_v7(), n }).await;
            let queued = Instant::now();
            if look_now {
                core.jobs.look_now();
            }
            let (_, started) = told.recv().await.unwrap();
            waits.push(started.saturating_duration_since(queued));
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        waits.sort();
        let [p50, p95, p99, most] = [250, 475, 495, 499].map(|at: usize| waits[at]);
        println!("commit to start, {when}: p50 {p50:?}, p95 {p95:?}, p99 {p99:?}, most {most:?}");
    };
    starts("nothing else queued", false).await;
    starts("nothing else queued, asked to look", true).await;
    // As much of another kind at once, before PostgreSQL has counted them.
    let flood = vec![serde_json::json!({}); 200_000];
    let none: Vec<Option<String>> = vec![None; flood.len()];
    sqlx::query("SELECT enqueue_jobs('jobtest.flood', $1, $2, NULL, 12)")
        .bind(&flood)
        .bind(&none)
        .execute(&core.db)
        .await
        .unwrap();
    starts("200,000 jobs of another kind due", false).await;

    const JOBS: i32 = 5_000;
    let writing = Instant::now();
    let writers = (0..8).map(|w| async move {
        for n in 0..JOBS / 8 {
            enqueue(core, Bench, &Item { id: Uuid::now_v7(), n: w * JOBS + n }).await;
        }
    });
    futures::future::join_all(writers).await;
    let written = writing.elapsed();
    for _ in 0..JOBS {
        told.recv().await.unwrap();
    }
    let done = writing.elapsed();
    println!(
        "{JOBS} jobs, 8 writers: written {:.0}/s, done {:.0}/s",
        f64::from(JOBS) / written.as_secs_f64(),
        f64::from(JOBS) / done.as_secs_f64()
    );
    stop.cancel();
}
