//! Pushes that a killed worker process held: a call and an SOS. Alone in its
//! module: its workers take every push there is.
use std::time::{Duration, Instant};

use tokuly_core::{
    jobs::{Kind as _, ServeOptions},
    outbound::CallSignal,
};
use tokuly_notify::delivery::{PushJob, UrgentPush};
use tokuly_testkit::{Process, TestUser};

use crate::common::*;

/// Jobs of the kind that some worker has, or that wait.
async fn urgent_jobs(ctx: &Ctx, taken: bool) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE t.identifier = $1 AND (j.locked_at IS NOT NULL) = $2",
    )
    .bind(UrgentPush::KIND.name())
    .bind(taken)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test(flavor = "multi_thread")]
async fn a_call_and_an_sos_of_a_killed_worker_are_pushed_within_seconds_but_no_call_that_is_over() {
    let ctx = start_insecure().await;
    let [caller, rung, answered, late, friend] =
        futures::future::join_all(["caller", "rung", "answered", "late", "friend"].map(|name| ctx.app.user(name)))
            .await
            .try_into()
            .unwrap_or_else(|_| unreachable!());
    let stub = Stub::accepting().await;
    for user in [&rung, &answered, &late, &friend] {
        ctx.register(user, &Subscription::new(&format!("{}/{}", stub.url, user.id)).request()).await;
    }

    // It takes every push and gets no further with any.
    let doomed = Process::start(ctx.app.core.cfg.clone(), |core| {
        core.jobs.serve(UrgentPush, ServeOptions { concurrency: 8, ..Default::default() }, |_: PushJob| {
            std::future::pending()
        });
        vec![UrgentPush::KIND]
    })
    .await;
    ctx.deliver_for_push(&call(&rung, &caller, CallSignal::Ring)).await;
    ctx.deliver_for_push(&call(&answered, &caller, CallSignal::Ring)).await;
    ctx.deliver_for_push(&call(&late, &caller, CallSignal::Ring).ttl(1)).await;
    ctx.deliver_for_push(&sos(&friend, &caller)).await;
    let waiting = Instant::now();
    while urgent_jobs(&ctx, true).await < 4 {
        assert!(waiting.elapsed() < Duration::from_secs(30), "the doomed process takes them");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }

    doomed.kill();
    let killed = Instant::now();
    // Answered on another device before anybody noticed.
    ctx.deliver_for_push(&call(&answered, &caller, CallSignal::Stop)).await;
    ctx.app.core.jobs.start_kind(UrgentPush::KIND, &ctx.app.core.shutdown);
    let pushed = |user: &TestUser| stub.requests_to(&format!("/{}", user.id)).len();
    while pushed(&rung) == 0 || pushed(&friend) == 0 {
        assert!(killed.elapsed() < Duration::from_secs(20), "taken over");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    println!("a call and an SOS pushed {:?} after the kill", killed.elapsed());
    // Ten on a machine with time to spare.
    assert!(killed.elapsed() < Duration::from_secs(15), "{:?}", killed.elapsed());

    while urgent_jobs(&ctx, true).await + urgent_jobs(&ctx, false).await > 0 {
        assert!(killed.elapsed() < Duration::from_secs(30), "nothing is left");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert_eq!((pushed(&rung), pushed(&friend)), (1, 1));
    assert_eq!(pushed(&answered), 0, "a call that was answered does not ring");
    assert_eq!(pushed(&late), 0, "nor one whose ringing time is up");
    ctx.app.core.shutdown.cancel();
}
