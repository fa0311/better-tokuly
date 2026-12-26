//! `stamp.settle_purchases`, when some orders cannot be settled. A module of its own: a pass looks at every order of the
//! database, and here it fails.
use crate::common;

use common::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// An order of `buyer` that was paid an hour ago and not recorded.
async fn paid_order(ctx: &Ctx, buyer: &TestUser, creator: &TestUser, pack: Uuid) {
    ctx.grant_coins(buyer, 100).await;
    let key = format!("stamp-pack:{pack}:{}:{}", buyer.id, Uuid::now_v7().simple());
    let hides = tokuly_wallet::ledger::Hides::Payer;
    let memo = serde_json::json!({});
    tokuly_wallet::ledger::transfer(&ctx.app.core, buyer.id, creator.id, 100, 30, "stamp.pack", &key, memo, hides)
        .await
        .unwrap();
    sqlx::query(
        "INSERT INTO stamp_purchase_intents (user_id, pack_id, price, payment_key, created_at)
         VALUES ($1, $2, 100, $3, now() - interval '1 hour')",
    )
    .bind(buyer.id)
    .bind(pack)
    .bind(key)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

/// How many orders and how many purchases a pack has.
async fn counts(ctx: &Ctx, pack: Uuid) -> (i64, i64) {
    sqlx::query_as(
        "SELECT (SELECT count(*) FROM stamp_purchase_intents WHERE pack_id = $1),
                (SELECT count(*) FROM stamp_pack_purchases WHERE pack_id = $1)",
    )
    .bind(pack)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

/// More paid orders than a pass once took cannot be recorded: the later one is, by the same pass, which fails. Of two
/// passes at once one has each order, so it is recorded once. The ones that failed wait out their lease.
#[tokio::test]
async fn orders_that_cannot_be_settled_keep_no_later_one_from_its_turn() {
    let ctx = start().await;
    let (creator, buyer) = (ctx.app.user("creator").await, ctx.app.user("buyer").await);
    let pack = |name: &'static str| async {
        id_of(&ctx.published(&creator, name, 100, &[], 1).await).parse::<Uuid>().unwrap()
    };
    let (stuck, fine) = (pack("つまった").await, pack("ふつうの").await);
    for n in 0..105 {
        paid_order(&ctx, &ctx.app.user(&format!("stuck{n}")).await, &creator, stuck).await;
    }
    paid_order(&ctx, &buyer, &creator, fine).await;
    ctx.app.refuse_deletion("stamp_purchase_intents", "pack_id", stuck).await;

    let (one, two) = tokio::join!(ctx.stamp.settle_unfinished_purchases(), ctx.stamp.settle_unfinished_purchases());
    assert!(one.is_err() && two.is_err(), "each pass met some that fail");
    assert_eq!(counts(&ctx, fine).await, (0, 1));
    assert_eq!(counts(&ctx, stuck).await, (105, 0));
    assert_eq!(ctx.balance(&buyer).await.coins, 0, "paid once");
    assert_eq!(ctx.stamp.settle_unfinished_purchases().await.unwrap(), 0, "they wait out their lease");
}
