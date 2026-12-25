//! `HappeningService.LookAtMap` and `MarkOpenedOnMap`: what on the map is new to somebody.
use std::time::Duration;

use tokuly_core::prelude::*;
use tokuly_proto::feed::{
    FeedEvent, LookAtMapRequest, LookAtMapResponse, MarkOpenedOnMapRequest, MarkOpenedOnMapResponse, feed_event::Event,
};
use tokuly_testkit::{RpcError, TestUser};

use crate::common::*;

const SERVICE: &str = "tokuly.feed.v1.HappeningService";

async fn looked(ctx: &Ctx, user: &TestUser) -> LookAtMapResponse {
    ctx.call(SERVICE, "LookAtMap", Some(user), &LookAtMapRequest::default()).await.unwrap()
}

async fn look(ctx: &Ctx, user: &TestUser) -> Time {
    from_ts(looked(ctx, user).await.since.as_option().unwrap())
}

async fn open(ctx: &Ctx, user: Option<&TestUser>, things: &[&str]) -> Result<(), RpcError> {
    let things = things.iter().map(|thing| thing.to_string()).collect();
    ctx.call::<_, MarkOpenedOnMapResponse>(
        SERVICE,
        "MarkOpenedOnMap",
        user,
        &MarkOpenedOnMapRequest { things, ..Default::default() },
    )
    .await
    .map(|_| ())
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

#[tokio::test]
async fn what_was_opened_is_told_to_every_device_until_the_visit_after() {
    let ctx = start().await;
    let (me, other) = (ctx.app.user("me").await, ctx.app.user("other").await);
    look(&ctx, &me).await;
    let mut device = ctx.app.open_app(me.id).await;
    let mut theirs = ctx.app.open_app(other.id).await;
    open(&ctx, Some(&me), &["activity:1", "room:2:3", "activity:1"]).await.unwrap();
    open(&ctx, Some(&me), &["activity:1"]).await.unwrap();

    let told: Vec<FeedEvent> = device.events(Duration::from_secs(2)).await;
    let mut things: Vec<String> = told
        .into_iter()
        .flat_map(|event| match event.event {
            Some(Event::Opened(opened)) => opened.things,
            _ => Vec::new(),
        })
        .collect();
    things.sort();
    assert_eq!(things, ["activity:1", "room:2:3"], "once each");
    assert!(theirs.events::<FeedEvent>(Duration::from_millis(300)).await.is_empty(), "nobody else learns of it");
    assert_eq!(looked(&ctx, &me).await.opened.len(), 2);
    assert!(looked(&ctx, &other).await.opened.is_empty());

    // Long ago by the next visit: whatever began before it is not new anyway.
    sqlx::query("UPDATE map_opens SET opened_at = now() - interval '2 hours' WHERE user_id = $1")
        .bind(me.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    away(&ctx, &me, 60).await;
    assert!(looked(&ctx, &me).await.opened.is_empty());
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM map_opens WHERE user_id = $1")
        .bind(me.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);
}

#[tokio::test]
async fn what_was_opened_after_the_last_look_stays_opened_in_the_next_visit() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    look(&ctx, &me).await;
    away(&ctx, &me, 60).await;
    open(&ctx, Some(&me), &["activity:1"]).await.unwrap();
    assert_eq!(looked(&ctx, &me).await.opened, ["activity:1"]);
}

#[tokio::test]
async fn devices_that_open_the_same_together_agree_and_the_newest_are_kept() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    look(&ctx, &me).await;
    let (up, down) = (["activity:1", "activity:2"], ["activity:2", "activity:1"]);
    let opens = (0..8).map(|at| open(&ctx, Some(&me), if at % 2 == 0 { &up } else { &down }));
    assert!(futures::future::join_all(opens).await.iter().all(Result::is_ok));
    assert_eq!(looked(&ctx, &me).await.opened.len(), 2);

    sqlx::query("INSERT INTO map_opens (user_id, thing) SELECT $1, 'activity:' || n FROM generate_series(10, 1100) n")
        .bind(me.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    open(&ctx, Some(&me), &["activity:new"]).await.unwrap();
    let opened = looked(&ctx, &me).await.opened;
    assert_eq!(opened.len(), 1000);
    assert!(opened.contains(&"activity:new".to_owned()));
}

#[tokio::test]
async fn only_names_are_taken_and_from_an_account() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    let long = format!("activity:{}", "a".repeat(100));
    for (things, reason) in [
        (vec![], "IDS_REQUIRED"),
        (vec!["activity:1"; 201], "TOO_MANY_IDS"),
        (vec!["あ"], "INVALID_ID"),
        (vec!["activity"], "INVALID_ID"),
        (vec![long.as_str()], "INVALID_ID"),
    ] {
        assert_eq!(open(&ctx, Some(&me), &things).await.unwrap_err().reason, reason);
    }
    assert!(open(&ctx, None, &["activity:1"]).await.is_err());
}
