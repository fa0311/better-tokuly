//! What the jobs owe to players who have no wallet: a bot, and an account identity erased before quest heard of it. A
//! module of its own: the jobs look at every player of the database.
use tokuly_testkit::TestUser;

use crate::common::*;

/// A claimed mission, a finished day and a level, none of them paid.
async fn owed(ctx: &Ctx, player: &TestUser) {
    for sql in [
        "INSERT INTO quest_missions (user_id, period, period_start, slot, mission_key, metric, target, progress,
                                     reward_coins, reward_xp, completed_at, claimed_at)
         VALUES ($1, 1, $2, 0, 'stamp_1', 'stamps_sent', 1, 1, 5, 10, now(), now() - interval '5 minutes')",
        "INSERT INTO quest_mission_days (user_id, day, bonus_granted_at, bonus_coins)
         VALUES ($1, $2, now() - interval '5 minutes', 15)",
        "INSERT INTO quest_profiles (user_id, xp, level, rewarded_level, updated_at)
         SELECT $1, 260, 3, 1, $2::date - interval '1 day'",
    ] {
        sqlx::query(sql).bind(player.id).bind(today()).execute(&ctx.app.core.db).await.unwrap();
    }
}

async fn still_owed(ctx: &Ctx) -> i64 {
    sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM quest_missions WHERE claimed_at IS NOT NULL AND paid_at IS NULL)
              + (SELECT count(*) FROM quest_mission_days WHERE bonus_granted_at IS NOT NULL AND bonus_paid_at IS NULL)
              + (SELECT count(*) FROM quest_profiles WHERE rewarded_level < level)
              + (SELECT count(*) FROM quest_streak_restores WHERE applied_at IS NULL)",
    )
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn what_a_bot_or_an_erased_player_is_owed_is_settled_without_coins() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (bot, erased, player) = (ctx.app.user("bot").await, ctx.app.user("erased").await, ctx.app.user("player").await);
    for user in [&bot, &erased, &player] {
        owed(&ctx, user).await;
    }
    // The erased player could still pay: the wallet has not closed their account yet, and refuses it all the same.
    ctx.fund(&erased, 500).await;
    // Both ordered a restore that was not settled yet.
    ctx.befriend(&bot, &player).await;
    ctx.befriend(&erased, &player).await;
    for user in [&bot, &erased] {
        ctx.seed_streak(user, &player, 5, 2).await;
        assert_eq!(ctx.streak(user, &player).await.lost_days, 5);
        sqlx::query(
            "INSERT INTO quest_streak_restores (user_id, month, friend_id, cost, lost_at, created_at)
             SELECT $1, date_trunc('month', now())::date, $2, 100, expires_at, now() - interval '5 minutes'
             FROM quest_streaks WHERE $1 IN (user_lo, user_hi)",
        )
        .bind(user.id)
        .bind(player.id)
        .execute(db)
        .await
        .unwrap();
    }
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(bot.id).execute(db).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(erased.id).execute(db).await.unwrap();

    ctx.quest.pay_stragglers().await.unwrap();
    ctx.quest.settle_pending_restores().await.unwrap();
    ctx.quest.reward_stragglers().await.unwrap();
    assert_eq!(still_owed(&ctx).await, 0);
    assert_eq!((ctx.coins(&bot).await, ctx.coins(&erased).await), (0, 500), "nothing was paid or taken");
    assert_eq!(ctx.coins(&player).await, 5 + 15 + 40, "who has a wallet is paid");

    // A bot that asks itself is told why, and leaves nothing behind that fails every minute.
    let refused = ctx.restore(&bot, &player).await.unwrap_err();
    assert_eq!(refused.reason, tokuly_wallet::ledger::NOT_FOR_BOTS);
    assert_eq!(still_owed(&ctx).await, 0);
}
