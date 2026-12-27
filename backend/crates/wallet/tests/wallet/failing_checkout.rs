//! `wallet.checkouts`, when the payment provider keeps failing for some purchases. A module of its own: a round looks at
//! every purchase of the database, and here it fails.
use crate::common;

use common::*;
use tokuly_proto::wallet::*;
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::PaymentState;
use uuid::Uuid;

/// More than the round once took at a time.
const STUCK: i32 = 210;

async fn start(app: &TestApp, buyer: &TestUser) -> Uuid {
    let request = StartPurchaseRequest {
        package_id: package(app, "coins_1000").await.id,
        provider: FakePay::NAME.to_owned(),
        idempotency_key: key("buy"),
        ..Default::default()
    };
    let response: StartPurchaseResponse =
        app.call(&format!("{WALLET}/StartPurchase"), Some(buyer), &request).await.unwrap();
    response.purchase.into_option().unwrap().id.parse().unwrap()
}

/// [`STUCK`] purchases in `status`, long overdue, about which the provider answers nothing but errors.
async fn stuck(app: &TestApp, fakepay: &FakePay, status: &str) {
    let crowd = app.user("crowd").await;
    let model = start(app, &crowd).await;
    let references: Vec<String> = sqlx::query_scalar(
        "INSERT INTO wallet_purchases (user_id, package_id, sku, coins, price_minor, currency, provider, provider_ref, status, expires_at)
         SELECT user_id, package_id, sku, coins, price_minor, currency, provider, 'stuck_' || $3 || n, $3, now() - interval '2 hours'
         FROM wallet_purchases, generate_series(1, $2) n WHERE id = $1 RETURNING provider_ref",
    )
    .bind(model)
    .bind(STUCK)
    .bind(status)
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    fakepay.stuck.lock().unwrap().extend(references);
}

async fn overdue(app: &TestApp, purchase: Uuid) {
    sqlx::query("UPDATE wallet_purchases SET expires_at = now() - interval '1 minute' WHERE id = $1")
        .bind(purchase)
        .execute(&app.core.db)
        .await
        .unwrap();
}

/// The status of a purchase, and whether its checkout is voided.
async fn state(app: &TestApp, purchase: Uuid) -> (String, bool) {
    sqlx::query_as("SELECT status, checkout_voided_at IS NOT NULL FROM wallet_purchases WHERE id = $1")
        .bind(purchase)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

/// How many of the stuck ones in `status` are left as they were.
async fn left(app: &TestApp, status: &str) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM wallet_purchases
         WHERE status = $1 AND provider_ref LIKE 'stuck_%' AND checkout_voided_at IS NULL",
    )
    .bind(status)
    .fetch_one(&app.core.db)
    .await
    .unwrap()
}

/// Hundreds of older purchases that can be neither closed nor voided: the later ones are paid out, closed and voided by
/// the same round, which fails. So do two rounds at once, and the coins arrive once.
#[tokio::test]
async fn purchases_that_cannot_be_finished_keep_no_later_one_from_its_turn() {
    let (app, wallet) = app().await;
    let fakepay = with_fakepay(&wallet);
    stuck(&app, &fakepay, "pending").await;
    stuck(&app, &fakepay, "expired").await;

    let buyer = app.user("buyer").await;
    let (paid, unpaid) = (start(&app, &buyer).await, start(&app, &buyer).await);
    // Closed while the provider was away: only the voiding is left.
    let unvoided = start(&app, &buyer).await;
    *fakepay.refuse_voids.lock().unwrap() = true;
    let request = CancelPurchaseRequest { purchase_id: unvoided.to_string(), ..Default::default() };
    let _: CancelPurchaseResponse =
        app.call(&format!("{WALLET}/CancelPurchase"), Some(&buyer), &request).await.expect("closed all the same");
    *fakepay.refuse_voids.lock().unwrap() = false;
    assert_eq!(state(&app, unvoided).await, ("cancelled".to_owned(), false));
    fakepay.set(&provider_ref(&app, &paid.to_string()).await, PaymentState::Paid);
    overdue(&app, paid).await;
    overdue(&app, unpaid).await;

    let (one, two) = tokio::join!(wallet.close_checkouts(), wallet.close_checkouts());
    for round in [one, two] {
        assert_eq!(round.unwrap_err().reason, "FAKEPAY_DOWN");
    }
    assert_eq!(state(&app, paid).await.0, "completed");
    assert_eq!(state(&app, unpaid).await, ("expired".to_owned(), true));
    assert_eq!(state(&app, unvoided).await, ("cancelled".to_owned(), true));
    let bought = package(&app, "coins_1000").await;
    assert_eq!(balance(&app, &buyer).await.coins, bought.coins + bought.bonus_coins, "granted once");
    assert_eq!((left(&app, "pending").await, left(&app, "expired").await), (STUCK.into(), STUCK.into()));

    // The provider is back: they are all finished, and the round is well again.
    fakepay.stuck.lock().unwrap().clear();
    looked_long_ago(&app).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!((left(&app, "pending").await, left(&app, "expired").await), (0, 0));
}
