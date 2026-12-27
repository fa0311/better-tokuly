//! Rewards of poll rounds that were not paid when the round ended. A module of its own: the timer looks at every round
//! of the database, and here one fails.
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// A round that ended `seconds` ago with `coins` still owed.
async fn unpaid(ctx: &Ctx, player: &TestUser, seconds: i32, coins: i64) -> Uuid {
    sqlx::query_scalar(
        "INSERT INTO ask_rounds (user_id, question_ids, completed_at, reward_coins)
         VALUES ($1, '{}', now() - make_interval(secs => $2), $3) RETURNING id",
    )
    .bind(player.id)
    .bind(f64::from(seconds))
    .bind(coins)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

/// What the round says it paid; `None` while it is owed.
async fn paid(ctx: &Ctx, round: Uuid) -> Option<i64> {
    sqlx::query_scalar("SELECT CASE WHEN rewarded_at IS NOT NULL THEN reward_coins END FROM ask_rounds WHERE id = $1")
        .bind(round)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// Nobody here comes back to look. The wallet refuses the one who has waited longest: everybody else has their turn,
/// the run says that one failed, and it is paid once the wallet takes it. However many runs there are at once, and a
/// player who looks meanwhile, a reward is paid once.
#[tokio::test]
async fn a_reward_is_paid_whether_or_not_the_player_comes_back() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (refused, gone, idle) = (ctx.user("Refused").await, ctx.user("Gone").await, ctx.user("Idle").await);
    let (bot, erased, playing) = (ctx.user("Robot").await, ctx.user("Erased").await, ctx.user("Playing").await);
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(bot.id).execute(db).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(erased.id).execute(db).await.unwrap();
    let of_refused = unpaid(&ctx, &refused, 9000, 7).await;
    let of_gone = [unpaid(&ctx, &gone, 8000, 5).await, unpaid(&ctx, &gone, 7000, 4).await];
    let of_idle = unpaid(&ctx, &idle, 6000, 0).await;
    let of_bot = unpaid(&ctx, &bot, 5000, 5).await;
    let of_erased = unpaid(&ctx, &erased, 4000, 5).await;
    // Neither has lost the wallet: a suspension ends, and a request to be deleted can be taken back until the erasure.
    let (suspended, leaving) = (ctx.user("Suspended").await, ctx.user("Leaving").await);
    ctx.app.set_suspended(&suspended, true).await;
    sqlx::query("UPDATE users SET deletion_scheduled_at = now() + interval '1 day' WHERE id = $1")
        .bind(leaving.id)
        .execute(db)
        .await
        .unwrap();
    let of_suspended = unpaid(&ctx, &suspended, 3000, 5).await;
    let of_leaving = unpaid(&ctx, &leaving, 2000, 5).await;
    // The request that ended this one is paying it right now.
    let of_playing = unpaid(&ctx, &playing, 5, 5).await;
    ctx.app.refuse_changes("wallet_accounts", "user_id", refused.id).await;

    ctx.ask.settle_unpaid_rounds().await.expect_err("the run says that one failed");
    assert_eq!(ctx.coins(&gone).await, 9);
    assert_eq!((paid(&ctx, of_gone[0]).await, paid(&ctx, of_gone[1]).await), (Some(5), Some(4)));
    assert_eq!(paid(&ctx, of_idle).await, Some(0), "nothing was owed");
    assert_eq!(paid(&ctx, of_bot).await, Some(0), "a bot plays for nothing");
    assert_eq!(paid(&ctx, of_erased).await, Some(0), "there is no wallet to pay into");
    assert_eq!((paid(&ctx, of_suspended).await, ctx.coins(&suspended).await), (Some(5), 5), "not written off");
    assert_eq!((paid(&ctx, of_leaving).await, ctx.coins(&leaving).await), (Some(5), 5), "not written off");
    assert_eq!(paid(&ctx, of_playing).await, None);
    assert_eq!((paid(&ctx, of_refused).await, ctx.coins(&refused).await), (None, 0));

    sqlx::query("ALTER TABLE wallet_accounts DISABLE TRIGGER USER").execute(db).await.unwrap();
    ctx.friends_of(&refused, 4).await;
    let run = || async { ctx.ask.settle_unpaid_rounds().await.unwrap() };
    tokio::join!(run(), run(), ctx.round(&refused), run(), ctx.round(&refused));
    assert_eq!((paid(&ctx, of_refused).await, ctx.coins(&refused).await), (Some(7), 7), "once");
    ctx.app.tick("ask.rewards").await;
    assert_eq!((ctx.coins(&refused).await, ctx.coins(&gone).await), (7, 9), "nothing is paid again");
}
