//! `HappeningService.LookAtMap`: since when things on the map are new to somebody.
use tokuly_core::prelude::*;
use tokuly_proto::feed::{LookAtMapRequest, LookAtMapResponse};
use tokuly_testkit::TestUser;

use crate::common::*;

async fn look(ctx: &Ctx, user: &TestUser) -> Time {
    let looked: LookAtMapResponse = ctx
        .call("tokuly.feed.v1.HappeningService", "LookAtMap", Some(user), &LookAtMapRequest::default())
        .await
        .unwrap();
    from_ts(looked.since.as_option().unwrap())
}

/// As if the last look had been that long ago.
async fn away(ctx: &Ctx, user: &TestUser, minutes: i32) -> Time {
    sqlx::query_scalar(
        "UPDATE map_looks SET looked_at = now() - make_interval(mins => $2) WHERE user_id = $1 RETURNING looked_at",
    )
    .bind(user.id)
    .bind(minutes)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn things_are_new_since_the_visit_before_this_one() {
    let ctx = start().await;
    let (me, other) = (ctx.app.user("me").await, ctx.app.user("other").await);
    let before = now();
    let first = look(&ctx, &me).await;
    assert!((first - before).num_seconds().abs() < 30, "nothing is new on the first visit");
    assert_eq!(look(&ctx, &me).await, first);

    away(&ctx, &me, 9).await;
    assert_eq!(look(&ctx, &me).await, first, "a visit goes on");

    let left = away(&ctx, &me, 45).await;
    assert_eq!(look(&ctx, &me).await, left, "back again: since they left");
    assert_eq!(look(&ctx, &me).await, left, "and for the whole visit");
    assert!(look(&ctx, &other).await > left, "each person's own");
}

#[tokio::test]
async fn devices_that_come_back_together_agree() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    look(&ctx, &me).await;
    let left = away(&ctx, &me, 60).await;
    let looks = futures::future::join_all((0..8).map(|_| look(&ctx, &me))).await;
    assert!(looks.iter().all(|since| *since == left), "{looks:?}");
}

#[tokio::test]
async fn it_takes_an_account() {
    let ctx = start().await;
    let refused = ctx
        .call::<_, LookAtMapResponse>(
            "tokuly.feed.v1.HappeningService",
            "LookAtMap",
            None,
            &LookAtMapRequest::default(),
        )
        .await;
    assert!(refused.is_err());
}
