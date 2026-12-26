//! The restores a player ordered and never got, when one cannot be settled. A module of its own: the worker looks at
//! every order of the database, and here one fails.
use serde_json::json;
use uuid::Uuid;

use crate::common::*;

/// Two orders that were charged and whose streaks are gone. The older one cannot be withdrawn: the other is given back
/// as soon as the player looks, once, and what they came for is shown all the same.
#[tokio::test]
async fn a_restore_that_cannot_be_settled_keeps_no_later_one_from_its_turn() {
    let ctx = start().await;
    let (carol, dave) = (ctx.app.user("carol").await, ctx.app.user("dave").await);
    ctx.befriend(&carol, &dave).await;
    ctx.fund(&carol, 200).await;
    let mut orders = Vec::new();
    for months_ago in [2, 1] {
        let order = Uuid::now_v7();
        let key = format!("quest.streak_restore:{order}");
        tokuly_wallet::ledger::spend(&ctx.app.core, carol.id, 100, "quest.streak_restore", &key, json!({}))
            .await
            .unwrap();
        sqlx::query(
            "INSERT INTO quest_streak_restores (id, user_id, month, friend_id, cost, lost_at, created_at)
             VALUES ($1, $2, (date_trunc('month', now()) - make_interval(months => $4))::date, $3, 100, now(),
                     now() - make_interval(days => $4))",
        )
        .bind(order)
        .bind(carol.id)
        .bind(dave.id)
        .bind(months_ago)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
        orders.push(order);
    }
    ctx.app.refuse_deletion("quest_streak_restores", "id", orders[0]).await;

    let look = || ctx.streak(&carol, &dave);
    tokio::join!(look(), look());
    assert_eq!(ctx.coins(&carol).await, 100, "one came back, once");
    let left: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM quest_streak_restores WHERE user_id = $1")
        .bind(carol.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, [orders[0]]);
    ctx.quest.settle_pending_restores().await.expect_err("the job says so");
}
