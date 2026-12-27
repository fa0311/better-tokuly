//! Migration 1814: hints that were paid for and never stored. A module of its own: it looks at every charge of the
//! database.
use serde_json::json;
use tokuly_proto::ask::{BuyHintRequest, BuyHintResponse};
use tokuly_wallet::ledger;
use uuid::Uuid;

use crate::common::*;

const MIGRATION: &str = include_str!("../../../../migrations/1814_ask_hints_paid_for.sql");

/// Held by a test that applies the migration: it finishes the charges of every other one, too.
static CHARGES: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

#[tokio::test]
async fn every_hint_that_was_paid_for_is_given() {
    let ctx = start().await;
    let _alone = CHARGES.lock().await;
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
        "SELECT h.flame_id, h.position, h.kind, h.value, h.price, h.entry_id
         FROM ask_flame_hints h JOIN ask_flames f ON f.id = h.flame_id
         WHERE f.receiver_id = $1 ORDER BY h.flame_id, h.position",
    )
    .bind(buyer.id)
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

/// The server stops between the charge and the hint, to be replaced by the release with this migration, while the
/// buyer's confirmation is open. They see an error and tap again: the same request, under the same key.
#[tokio::test]
async fn a_purchase_the_migration_finished_is_not_sold_the_next_hint_when_it_is_sent_again() {
    let ctx = start().await;
    let _alone = CHARGES.lock().await;
    let voter = ctx.user("Voter").await;
    let friends = ctx.friends_of(&voter, 4).await;
    let (core, receiver) = (&ctx.app.core, &friends[0]);
    ctx.give_coins(receiver, 100).await;
    ctx.vote_for(&voter, receiver).await;
    let flame = ctx.flames(receiver).await.remove(0);
    let (key, memo) = (format!("ask.hint:{}:0", flame.id), json!({ "flame_id": flame.id, "hint": 1 }));
    ledger::spend(core, receiver.id, 30, "ask.hint", &key, memo).await.unwrap();
    sqlx::raw_sql(MIGRATION).execute(&core.db).await.unwrap();

    let again = BuyHintRequest {
        flame_id: flame.id,
        position: 1,
        expected_price: 30,
        idempotency_key: "first-tap-0001".into(),
        ..Default::default()
    };
    let answer: BuyHintResponse = ctx.call(POLLS, "BuyHint", receiver, &again).await.unwrap();
    assert_eq!((answer.coins_spent, answer.hint.as_option().unwrap().value.as_str()), (0, "V"));
    assert_eq!(ctx.coins(receiver).await, 70);
}
