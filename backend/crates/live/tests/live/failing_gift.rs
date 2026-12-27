//! Unfinished gifts of an earlier release, when some cannot be finished. A module of its own: the sweep looks at every
//! gift of the database, and here it fails.
use crate::common;

use common::*;
use tokuly_core::events::Event;
use tokuly_proto::{live::*, video::Channel};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// `count` uncharged gifts of 10 from `sender` to `recipient`, old enough for the sweep.
async fn unfinished(
    ctx: &Ctx,
    sender: &TestUser,
    recipient: &TestUser,
    on: (&Channel, &Stream),
    count: i32,
) -> Vec<Uuid> {
    sqlx::query_scalar(
        "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message,
                                 highlight_seconds, client_key, created_at)
         SELECT $1, $2, $3, $4, 10, 1, '', 0, $5 || n, now() - interval '1 minute' FROM generate_series(1, $6) n
         RETURNING id",
    )
    .bind(sid(on.1))
    .bind(id(&on.0.summary.id))
    .bind(recipient.id)
    .bind(sender.id)
    .bind(unique("unfinished-"))
    .bind(count)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

/// How many gifts of `sender` are finished, and how many are not.
async fn gifts_of(ctx: &Ctx, sender: &TestUser) -> (i64, i64) {
    sqlx::query_as(
        "SELECT count(*) FILTER (WHERE status = 2), count(*) FILTER (WHERE status <> 2) FROM live_gifts WHERE sender_id = $1",
    )
    .bind(sender.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

/// Hundreds of older gifts that cannot be finished: a later one is given by the same sweep, which fails; of two sweeps
/// at once, once. Then the streamer's account is erased: the gift after the failing one is finished as well, and
/// nothing of the account goes before all of them are.
#[tokio::test]
async fn gifts_that_cannot_be_finished_keep_no_later_one_from_its_turn() {
    let ctx = start().await;
    let (alice, stuck, bob) = (ctx.app.user("alice").await, ctx.app.user("stuck").await, ctx.app.user("bob").await);
    let channel = ctx.channel(&alice, "とまったch").await;
    let stream = ctx.on_air(&alice, &channel, "とまった配信").await;
    ctx.coins(&stuck, 10_000).await;
    ctx.coins(&bob, 100).await;
    unfinished(&ctx, &stuck, &alice, (&channel, &stream), 210).await;
    unfinished(&ctx, &bob, &alice, (&channel, &stream), 1).await;
    // Whatever would finish a gift of `stuck` fails, and takes the payment back with it.
    ctx.app.refuse_changes("live_gifts", "sender_id", stuck.id).await;

    let (one, two) = tokio::join!(ctx.live.settle_unfinished_gifts(), ctx.live.settle_unfinished_gifts());
    one.unwrap_err();
    two.unwrap_err();
    assert_eq!((gifts_of(&ctx, &bob).await, ctx.balance(&bob).await.0), ((1, 0), 90), "given and paid once");
    assert_eq!((gifts_of(&ctx, &stuck).await, ctx.balance(&stuck).await.0), ((0, 210), 10_000), "nothing is taken");
    ctx.live.sweep_recordings().await.expect_err("the job that sweeps says so");

    unfinished(&ctx, &bob, &alice, (&channel, &stream), 1).await;
    let erased = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".to_owned(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": alice.id }),
    };
    ctx.live.handle_event(erased).await.unwrap_err();
    assert_eq!((gifts_of(&ctx, &bob).await, ctx.balance(&bob).await.0), ((2, 0), 80));
    let theirs: i64 = sqlx::query_scalar("SELECT count(*) FROM live_gifts WHERE recipient_id = $1")
        .bind(alice.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(theirs, 212, "the books are not touched before");
}
