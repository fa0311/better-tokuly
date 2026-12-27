//! Migration 1813: hints that were paid for and never stored. A module of its own: it looks at every charge of the
//! database.
use serde_json::json;
use tokuly_wallet::ledger;
use uuid::Uuid;

use crate::common::*;

const MIGRATION: &str = include_str!("../../../../migrations/1813_ask_hints_paid_for.sql");

#[tokio::test]
async fn every_hint_that_was_paid_for_is_given() {
    let ctx = start().await;
    let (core, buyer) = (&ctx.app.core, ctx.user("Buyer").await);
    ctx.give_coins(&buyer, 1000).await;
    // The question bank is there from the first round on.
    ctx.friends_of(&buyer, 4).await;
    ctx.round(&buyer).await;
    let flame = || async {
        sqlx::query_scalar::<_, Uuid>(
            "INSERT INTO ask_flames (receiver_id, question_id, hints, delivered_at)
             SELECT $1, id, $2, now() FROM ask_poll_questions LIMIT 1 RETURNING id",
        )
        .bind(buyer.id)
        .bind(json!([{ "kind": 1, "value": "H" }, { "kind": 3, "value": "7" }]))
        .fetch_one(&core.db)
        .await
        .unwrap()
    };
    let charge = |flame: Uuid, hint: i32, price: i64| async move {
        let (key, memo) = (format!("ask.hint:{flame}:{}", hint - 1), json!({ "flame_id": flame, "hint": hint }));
        ledger::spend(core, buyer.id, price, "ask.hint", &key, memo).await.unwrap().0
    };
    // At a price from before the setting changed: the next attempt could not have paid with it.
    let first = flame().await;
    let of_first = charge(first, 1, 45).await;
    // The first hint is there, the second was only paid for.
    let second = flame().await;
    let stored = charge(second, 1, 30).await;
    sqlx::query(
        "INSERT INTO ask_flame_hints (flame_id, position, kind, value, price, request_keys, entry_id)
         VALUES ($1, 0, 1, 'H', 30, '{purchase-0001}', $2)",
    )
    .bind(second)
    .bind(stored)
    .execute(&core.db)
    .await
    .unwrap();
    let of_second = charge(second, 2, 60).await;
    // Given back, and paid for a flame that is gone.
    let refunded = flame().await;
    ledger::refund(core, charge(refunded, 1, 30).await, "test").await.unwrap();
    charge(Uuid::now_v7(), 1, 30).await;

    for _ in 0..2 {
        sqlx::raw_sql(MIGRATION).execute(&core.db).await.unwrap();
    }
    let hints: Vec<(Uuid, i16, i16, String, i64, Uuid)> = sqlx::query_as(
        "SELECT flame_id, position, kind, value, price, entry_id FROM ask_flame_hints ORDER BY flame_id, position",
    )
    .fetch_all(&core.db)
    .await
    .unwrap();
    assert_eq!(
        hints,
        [
            (first, 0, 1, "H".to_owned(), 45, of_first),
            (second, 0, 1, "H".to_owned(), 30, stored),
            (second, 1, 3, "7".to_owned(), 60, of_second),
        ]
    );
}
