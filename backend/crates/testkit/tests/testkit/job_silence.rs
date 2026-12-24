//! The database stands still for longer than any job worker may be silent
//! (`tokuly_core::jobs`, `alive.rs`). A module of its own, so a database of its
//! own: here everybody is silent at once.
use std::{
    sync::{
        Arc,
        atomic::{AtomicUsize, Ordering::SeqCst},
    },
    time::{Duration, Instant},
};

use tokuly_core::{
    Core,
    jobs::{self, EnqueueOptions, JobKind, Kind, ServeOptions},
};
use tokuly_testkit::{Process, TestApp};

struct Ringing;
impl Kind for Ringing {
    type Payload = ();
    const KIND: JobKind = JobKind::worker("jobtest.ringing");
    const URGENT: bool = true;
}

struct Importing;
impl Kind for Importing {
    type Payload = ();
    const KIND: JobKind = JobKind::worker("jobtest.importing");
}

/// Both kinds, with jobs that never end.
fn declare(core: &Core, runs: Arc<AtomicUsize>) -> Vec<JobKind> {
    let begun = runs.clone();
    let one = ServeOptions { concurrency: 1, ..Default::default() };
    core.jobs.serve(Ringing, one, move |()| {
        begun.fetch_add(1, SeqCst);
        std::future::pending()
    });
    core.jobs.serve(Importing, one, move |()| {
        runs.fetch_add(1, SeqCst);
        std::future::pending()
    });
    vec![Ringing::KIND, Importing::KIND]
}

#[tokio::test(flavor = "multi_thread")]
async fn after_the_database_stood_still_nobody_takes_the_jobs_of_those_who_live() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let db = &app.core.db;
    let runs = Arc::new(AtomicUsize::new(0));
    let mut processes = Vec::new();
    for _ in 0..2 {
        let runs = runs.clone();
        processes.push(Process::start(app.core.cfg.clone(), move |core| declare(core, runs)).await);
    }
    let mut tx = db.begin().await.unwrap();
    for _ in 0..2 {
        jobs::enqueue(&mut tx, Ringing, &(), EnqueueOptions::default()).await.unwrap();
        jobs::enqueue(&mut tx, Importing, &(), EnqueueOptions::default()).await.unwrap();
    }
    tx.commit().await.unwrap();
    let started = Instant::now();
    while runs.load(SeqCst) < 4 {
        assert!(started.elapsed() < Duration::from_secs(40), "each process has one of each");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    let held = "SELECT id, locked_by FROM graphile_worker._private_jobs ORDER BY id";
    let before: Vec<(i64, Option<String>)> = sqlx::query_as(held).fetch_all(db).await.unwrap();

    // Nobody is heard, for five minutes by the clock.
    let mut still = db.begin().await.unwrap();
    sqlx::query("LOCK TABLE graphile_worker._private_workers").execute(&mut *still).await.unwrap();
    tokio::time::sleep(Duration::from_secs(8)).await;
    sqlx::query("UPDATE graphile_worker._private_workers SET last_heartbeat_at = now() - interval '5 minutes'")
        .execute(&mut *still)
        .await
        .unwrap();
    still.commit().await.unwrap();

    tokio::time::sleep(Duration::from_secs(15)).await;
    let after: Vec<(i64, Option<String>)> = sqlx::query_as(held).fetch_all(db).await.unwrap();
    assert_eq!(after, before);
    assert_eq!(runs.load(SeqCst), 4);
    processes.into_iter().for_each(Process::kill);
}
