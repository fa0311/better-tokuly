//! Nothing is charged or paid at a price other than the one the person was shown.
use crate::common;

use common::*;
use tokuly_proto::wallet::*;
use tokuly_testkit::{RpcError, TestApp, TestUser};
use tokuly_wallet::WalletConfig;

async fn buy(app: &TestApp, buyer: &TestUser, request: &StartPurchaseRequest) -> Result<Purchase, RpcError> {
    let response: StartPurchaseResponse = app.call(&format!("{WALLET}/StartPurchase"), Some(buyer), request).await?;
    Ok(response.purchase.into_option().unwrap())
}

async fn pay_out(app: &TestApp, creator: &TestUser, request: &RequestPayoutRequest) -> Result<PayoutRequest, RpcError> {
    let response: RequestPayoutResponse =
        app.call(&format!("{EARNINGS}/RequestPayout"), Some(creator), request).await?;
    Ok(response.payout.into_option().unwrap())
}

async fn on_sale(app: &TestApp) -> (TestUser, CoinPackage) {
    let admin = app.user_with_roles("boss", &["admin"]).await;
    let package = save_package(app, &admin, new_package(&unique_sku("agreed"))).await.unwrap();
    (admin, package)
}

async fn purchases_of(app: &TestApp, buyer: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM wallet_purchases WHERE user_id = $1")
        .bind(buyer.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

fn refused(answer: Result<impl std::fmt::Debug, RpcError>, message: &str) {
    let err = answer.unwrap_err();
    assert_eq!((err.code.as_str(), err.reason.as_str()), ("failed_precondition", "PRICE_CHANGED"));
    assert!(err.message.contains(message), "it says the new price: {}", err.message);
}

#[tokio::test]
async fn a_package_changed_between_the_list_and_the_tap_is_not_bought() {
    let (app, _) = app().await;
    let buyer = app.user("buyer").await;
    let (admin, shown) = on_sale(&app).await;
    for (changed, now) in [
        (CoinPackage { price_minor: 300, ..shown.clone() }, "255 coins for ¥300"),
        (CoinPackage { price_minor: 200, ..shown.clone() }, "255 coins for ¥200"),
        (CoinPackage { coins: 100, ..shown.clone() }, "105 coins for ¥250"),
        (CoinPackage { bonus_coins: 0, ..shown.clone() }, "250 coins for ¥250"),
        (CoinPackage { currency: "KRW".into(), ..shown.clone() }, "255 coins for "),
    ] {
        let changed = save_package(&app, &admin, changed).await.unwrap();
        refused(buy(&app, &buyer, &buying(&shown)).await, now);
        assert_eq!((purchases_of(&app, &buyer).await, balance(&app, &buyer).await.coins), (0, 0), "{now}");
        // Shown as it is now and agreed to, it is bought at that.
        let other = app.user("agrees").await;
        let bought = buy(&app, &other, &buying(&changed)).await.unwrap();
        assert_eq!(
            (bought.price_minor, bought.currency, bought.coins + bought.bonus_coins),
            (changed.price_minor, changed.currency, changed.coins + changed.bonus_coins)
        );
    }
}

/// A client that says no price agreed to none.
#[tokio::test]
async fn a_start_or_a_payout_without_a_price_is_refused() {
    let (app, _) = app().await;
    let creator = app.user("creator").await;
    earn(&app, &creator, 3000, "live.gift").await;
    let (_, package) = on_sale(&app).await;
    let silent = StartPurchaseRequest { package_id: package.id.clone(), ..Default::default() };
    refused(buy(&app, &creator, &silent).await, "¥250");
    let silent = RequestPayoutRequest { expected_price: 0, expected_currency: String::new(), ..paying_out(1000) };
    refused(pay_out(&app, &creator, &silent).await, "¥1,000");
    assert_eq!((purchases_of(&app, &creator).await, balance(&app, &creator).await.earnings), (0, 2100));
}

/// The price is read in the transaction that writes the purchase: a change
/// that gets in while the start waits for the account counts.
#[tokio::test]
async fn a_price_changed_while_the_start_waits_is_not_charged() {
    let (app, _) = app().await;
    let buyer = app.user("buyer").await;
    fund(&app, &buyer, 1).await;
    let (admin, shown) = on_sale(&app).await;
    let mut held = app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
        .bind(buyer.id)
        .execute(&mut *held)
        .await
        .unwrap();
    let request = buying(&shown);
    let answer = app
        .once_it_waits(held, buy(&app, &buyer, &request), async {
            save_package(&app, &admin, CoinPackage { price_minor: 900, ..shown.clone() }).await.unwrap();
        })
        .await;
    refused(answer, "¥900");
    assert_eq!((purchases_of(&app, &buyer).await, balance(&app, &buyer).await.coins), (0, 1));
}

#[tokio::test]
async fn of_two_devices_shown_different_prices_one_buys() {
    let (app, _) = app().await;
    let buyer = app.user("buyer").await;
    let (admin, before) = on_sale(&app).await;
    let after = save_package(&app, &admin, CoinPackage { price_minor: 400, ..before.clone() }).await.unwrap();
    let (old, new) = (
        StartPurchaseRequest { idempotency_key: key("phone"), ..buying(&before) },
        StartPurchaseRequest { idempotency_key: key("tablet"), ..buying(&after) },
    );
    let (phone, tablet) = tokio::join!(buy(&app, &buyer, &old), buy(&app, &buyer, &new));
    refused(phone, "¥400");
    assert_eq!(tablet.unwrap().price_minor, 400);
    assert_eq!((purchases_of(&app, &buyer).await, balance(&app, &buyer).await.coins), (1, 255));
}

#[tokio::test]
async fn a_key_belongs_to_the_price_it_was_used_with() {
    let (app, _) = app().await;
    let buyer = app.user("buyer").await;
    let (admin, before) = on_sale(&app).await;
    let first = StartPurchaseRequest { idempotency_key: key("buy"), ..buying(&before) };
    let bought = buy(&app, &buyer, &first).await.unwrap();
    let after = save_package(&app, &admin, CoinPackage { price_minor: 400, ..before.clone() }).await.unwrap();

    // The answer was lost: the same request is the same purchase, whatever the package costs since.
    let again = buy(&app, &buyer, &first).await.unwrap();
    assert_eq!((again.id.as_str(), again.price_minor), (bought.id.as_str(), 250));
    for different in [
        buying(&after),
        buying(&CoinPackage { bonus_coins: 6, ..before.clone() }),
        buying(&CoinPackage { currency: "USD".into(), ..before.clone() }),
    ] {
        let different = StartPurchaseRequest { idempotency_key: first.idempotency_key.clone(), ..different };
        let err = buy(&app, &buyer, &different).await.unwrap_err();
        assert_eq!((err.code.as_str(), err.reason.as_str()), ("already_exists", "IDEMPOTENCY_KEY_REUSED"));
    }
    // A refusal used up nothing: the key is free for the price agreed to next.
    let refused_first = StartPurchaseRequest { idempotency_key: key("buy"), ..buying(&before) };
    refused(buy(&app, &buyer, &refused_first).await, "¥400");
    let agreed = StartPurchaseRequest { idempotency_key: refused_first.idempotency_key, ..buying(&after) };
    assert_eq!(buy(&app, &buyer, &agreed).await.unwrap().price_minor, 400);
    assert_eq!((purchases_of(&app, &buyer).await, balance(&app, &buyer).await.coins), (2, 510));
}

/// The rate is the server's configuration: it moves with a restart, or
/// between two servers while one replaces the other.
#[tokio::test]
async fn a_payout_whose_rate_moved_is_not_asked_for() {
    let (before, _) = app().await;
    let (after, _) = app_with(WalletConfig { payout_minor_per_100_coins: 85, ..Default::default() }).await;
    let (abroad, _) = app_with(WalletConfig { payout_currency: "USD".into(), ..Default::default() }).await;
    let creator = before.user("creator").await;
    earn(&before, &creator, 3000, "live.gift").await;
    let shown = RequestPayoutRequest { idempotency_key: key("payout"), ..paying_out(1010) };

    refused(pay_out(&after, &creator, &shown).await, "1,010 coins are now paid out as ¥858");
    refused(pay_out(&abroad, &creator, &shown).await, "1,010 coins are now paid out as ");
    assert_eq!(balance(&before, &creator).await.earnings, 2100, "a refused request holds nothing");

    // Rounded down, as the terms say.
    let agreed = RequestPayoutRequest { expected_price: 858, ..shown.clone() };
    let asked = pay_out(&after, &creator, &agreed).await.unwrap();
    assert_eq!((asked.payout_minor, asked.currency.as_str()), (858, "JPY"));
    assert_eq!(balance(&before, &creator).await.earnings, 1090);

    // The same request again is that one, at whatever rate; with other money it is another request.
    assert_eq!(pay_out(&before, &creator, &agreed).await.unwrap().id, asked.id);
    for different in [shown, RequestPayoutRequest { expected_currency: "USD".into(), ..agreed }] {
        let err = pay_out(&after, &creator, &different).await.unwrap_err();
        assert_eq!((err.code.as_str(), err.reason.as_str()), ("already_exists", "IDEMPOTENCY_KEY_REUSED"));
    }
}

#[tokio::test]
async fn of_two_devices_shown_different_money_one_asks_for_the_payout() {
    let (app, _) = app_with(WalletConfig { payout_minor_per_100_coins: 85, ..Default::default() }).await;
    let creator = app.user("creator").await;
    earn(&app, &creator, 3000, "live.gift").await;
    let (old, new) = (paying_out(1000), RequestPayoutRequest { expected_price: 850, ..paying_out(1000) });
    refused(pay_out(&app, &creator, &old).await, "¥850");
    assert_eq!(pay_out(&app, &creator, &new).await.unwrap().payout_minor, 850);
    assert_eq!(balance(&app, &creator).await.earnings, 1100);
}
