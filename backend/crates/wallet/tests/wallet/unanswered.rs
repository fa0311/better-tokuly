//! A payment provider that does not answer: what it did is not known, so it is asked again before anything else is tried,
//! and nothing is charged or granted twice.
use crate::common;

use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};

use common::*;
use tokuly_core::prelude::*;
use tokuly_proto::wallet::*;
use tokuly_testkit::{RpcError, TestApp, TestUser};
use tokuly_wallet::{Checkout, PaymentProvider, PaymentState, PurchaseOrder, Wallet, WalletConfig, ledger};

/// Does what it is asked, and answers only the calls that are not `silent`.
#[derive(Default)]
struct SilentPay {
    silent: Mutex<HashSet<&'static str>>,
    /// Requests for a checkout never arrive.
    lost: Mutex<bool>,
    /// The state a new checkout is in.
    opens: Mutex<Option<PaymentState>>,
    checkouts: Mutex<HashMap<Uuid, PaymentState>>,
    creates: Mutex<u32>,
    /// What was looked for, in this order.
    finds: Mutex<Vec<Uuid>>,
    voided: Mutex<Vec<Uuid>>,
}

impl SilentPay {
    fn silence(&self, calls: &[&'static str]) {
        *self.silent.lock().unwrap() = calls.iter().copied().collect();
    }

    fn opens(&self, state: PaymentState) {
        *self.opens.lock().unwrap() = Some(state);
    }

    fn set(&self, purchase: Uuid, state: PaymentState) {
        self.checkouts.lock().unwrap().insert(purchase, state);
    }

    fn creates(&self) -> u32 {
        *self.creates.lock().unwrap()
    }

    fn finds(&self) -> Vec<Uuid> {
        self.finds.lock().unwrap().clone()
    }

    fn voided(&self) -> Vec<Uuid> {
        self.voided.lock().unwrap().clone()
    }

    async fn answer(&self, call: &'static str) {
        let silent = self.silent.lock().unwrap().contains(call);
        if silent {
            std::future::pending::<()>().await;
        }
    }

    fn checkout(&self, purchase: Uuid) -> Option<Checkout> {
        let state = self.checkouts.lock().unwrap().get(&purchase).cloned()?;
        let reference = format!("si_{}", purchase.simple());
        Some(Checkout { checkout_url: Some(format!("https://pay.example/{reference}")), reference, state })
    }
}

#[async_trait::async_trait]
impl PaymentProvider for SilentPay {
    fn name(&self) -> &'static str {
        "silentpay"
    }

    async fn create_checkout(&self, order: &PurchaseOrder) -> AppResult<Checkout> {
        *self.creates.lock().unwrap() += 1;
        if !*self.lost.lock().unwrap() {
            let state = self.opens.lock().unwrap().clone().unwrap_or(PaymentState::Pending);
            self.checkouts.lock().unwrap().entry(order.purchase_id).or_insert(state);
        }
        self.answer("create").await;
        Ok(self.checkout(order.purchase_id).expect("answers only what arrived"))
    }

    async fn find_checkout(&self, order: &PurchaseOrder) -> AppResult<Option<Checkout>> {
        self.finds.lock().unwrap().push(order.purchase_id);
        self.answer("find").await;
        Ok(self.checkout(order.purchase_id))
    }

    async fn confirm(&self, order: &PurchaseOrder, _reference: &str, _client_proof: &str) -> AppResult<PaymentState> {
        self.answer("confirm").await;
        Ok(self.checkout(order.purchase_id).expect("known").state)
    }

    async fn cancel_checkout(&self, order: &PurchaseOrder, _reference: &str) -> AppResult<()> {
        self.answer("cancel").await;
        self.voided.lock().unwrap().push(order.purchase_id);
        Ok(())
    }
}

const ALL: &[&str] = &["create", "find", "confirm", "cancel"];

/// A round settles every purchase of the database, and only the provider of the test that made one knows about it: these
/// tests run one after the other.
static ROUNDS: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

async fn impatient_app() -> (TestApp, Wallet, Arc<SilentPay>, tokio::sync::MutexGuard<'static, ()>) {
    let turn = ROUNDS.lock().await;
    let (app, wallet) = app_with(WalletConfig { payment_provider_timeout_seconds: 1, ..Default::default() }).await;
    // What the tests before left open is not this one's.
    sqlx::query(
        "UPDATE wallet_purchases SET status = 'cancelled', checkout_voided_at = now() WHERE status <> 'completed'",
    )
    .execute(&app.core.db)
    .await
    .unwrap();
    let provider = Arc::new(SilentPay::default());
    wallet.add_payment_provider(provider.clone());
    (app, wallet, provider, turn)
}

async fn start(app: &TestApp, buyer: &TestUser, provider: &str, sku: &str, key: &str) -> Result<Purchase, RpcError> {
    let request = StartPurchaseRequest {
        package_id: package(app, sku).await.id,
        provider: provider.to_owned(),
        idempotency_key: key.to_owned(),
        ..Default::default()
    };
    let response: StartPurchaseResponse = app.call(&format!("{WALLET}/StartPurchase"), Some(buyer), &request).await?;
    Ok(response.purchase.into_option().unwrap())
}

/// Starts a purchase of 100 coins the provider does not answer about.
async fn start_unanswered(app: &TestApp, buyer: &TestUser, key: &str) -> Uuid {
    let err = start(app, buyer, "silentpay", "coins_100", key).await.unwrap_err();
    assert_eq!((err.code.as_str(), err.reason.as_str()), ("unavailable", "PAYMENT_PROVIDER_ERROR"));
    sqlx::query_scalar("SELECT id FROM wallet_purchases WHERE user_id = $1 AND idempotency_key = $2")
        .bind(buyer.id)
        .bind(key)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

async fn cancel(app: &TestApp, buyer: &TestUser, purchase: Uuid) -> Purchase {
    let request = CancelPurchaseRequest { purchase_id: purchase.to_string(), ..Default::default() };
    let response: CancelPurchaseResponse =
        app.call(&format!("{WALLET}/CancelPurchase"), Some(buyer), &request).await.unwrap();
    response.purchase.into_option().unwrap()
}

/// Lets the time pass in which a request for a checkout may still be on its way, and after which the job looks again.
async fn asked_long_ago(app: &TestApp, purchase: Uuid) {
    sqlx::query(
        "UPDATE wallet_purchases SET checkout_asked_at = checkout_asked_at - interval '2 minutes',
                checkout_looked_at = checkout_looked_at - interval '2 hours' WHERE id = $1",
    )
    .bind(purchase)
    .execute(&app.core.db)
    .await
    .unwrap();
}

async fn expired_for(app: &TestApp, purchase: Uuid, hours: i32) {
    sqlx::query("UPDATE wallet_purchases SET expires_at = now() - make_interval(hours => $2) WHERE id = $1")
        .bind(purchase)
        .bind(hours)
        .execute(&app.core.db)
        .await
        .unwrap();
}

/// The status of a purchase, and whether it is known that no checkout of it can be paid.
async fn state(app: &TestApp, purchase: Uuid) -> (String, bool) {
    sqlx::query_as("SELECT status, checkout_voided_at IS NOT NULL OR checkout_absent_at IS NOT NULL FROM wallet_purchases WHERE id = $1")
        .bind(purchase)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

fn is(status: &str, void: bool) -> (String, bool) {
    (status.to_owned(), void)
}

async fn spent(app: &TestApp, user: &TestUser) -> i64 {
    let response: GetSpendingLimitResponse =
        app.call(&format!("{WALLET}/GetSpendingLimit"), Some(user), &GetSpendingLimitRequest::default()).await.unwrap();
    response.limit.into_option().unwrap().spent_yen
}

/// No call holds anything up for longer than the limit; the purchase stays open, or counts as spending once closed,
/// and no second checkout is asked for. Others have their turn in the same round.
#[tokio::test]
async fn a_provider_that_never_answers_decides_nothing() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let fakepay = with_fakepay(&wallet);
    provider.silence(ALL);
    let buyer = app.user("waiting").await;
    let retry_key = key("buy");

    let began = Instant::now();
    let purchase = start_unanswered(&app, &buyer, &retry_key).await;
    assert_eq!(start_unanswered(&app, &buyer, &retry_key).await, purchase, "one purchase");
    assert_eq!(provider.creates(), 1, "the retry asks what became of the first, and no more");
    assert_eq!(state(&app, purchase).await, is("pending", false));

    let other: Uuid = start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.unwrap().id.parse().unwrap();
    expired_for(&app, other, 1).await;
    asked_long_ago(&app, purchase).await;
    assert_eq!(wallet.close_checkouts().await.unwrap_err().reason, "PAYMENT_PROVIDER_ERROR", "the round says so");
    assert_eq!(state(&app, purchase).await, is("pending", false));
    assert_eq!(state(&app, other).await, is("expired", true));
    assert_eq!(fakepay.voided.lock().unwrap().len(), 1);

    let cancelled = cancel(&app, &buyer, purchase).await;
    assert_eq!(cancelled.status.as_known(), Some(PurchaseStatus::PURCHASE_STATUS_CANCELLED));
    asked_long_ago(&app, purchase).await;
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(state(&app, purchase).await, is("cancelled", false));
    assert_eq!(spent(&app, &buyer).await, 100, "it may be paid");
    assert!(began.elapsed() < Duration::from_secs(30), "took {:?}", began.elapsed());

    // It speaks again: the checkout is found and voided.
    provider.silence(&[]);
    asked_long_ago(&app, purchase).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!(state(&app, purchase).await, is("cancelled", true));
    assert_eq!((provider.voided(), provider.creates()), (vec![purchase], 1));
    assert_eq!((spent(&app, &buyer).await, balance(&app, &buyer).await.coins), (0, 0));
}

/// The provider charged and its answer came too late. Two rounds of the job at once find it, and the coins arrive once.
#[tokio::test]
async fn a_charge_answered_too_late_becomes_coins_once_by_the_job() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.opens(PaymentState::Paid);
    provider.silence(&["create"]);
    let buyer = app.user("charged").await;
    let retry_key = key("buy");
    let purchase = start_unanswered(&app, &buyer, &retry_key).await;

    // Not while the request may still be waiting for its answer.
    wallet.close_checkouts().await.unwrap();
    assert_eq!(state(&app, purchase).await.0, "pending");

    asked_long_ago(&app, purchase).await;
    let (one, two) = tokio::join!(wallet.close_checkouts(), wallet.close_checkouts());
    one.unwrap();
    two.unwrap();
    assert_eq!(state(&app, purchase).await.0, "completed");
    let again = start(&app, &buyer, "silentpay", "coins_100", &retry_key).await.unwrap();
    assert_eq!(again.status.as_known(), Some(PurchaseStatus::PURCHASE_STATUS_COMPLETED));
    assert_eq!((balance(&app, &buyer).await.coins, history(&app, &buyer).await.len()), (100, 1), "granted once");
    assert_eq!(notifications(&app, &buyer, "wallet.purchase").await.len(), 1);
    assert_eq!((provider.creates(), provider.voided()), (1, vec![]), "charged once, and what was paid is not voided");
}

/// The same found by the buyer: two retries at once, a confirmation, and a cancellation.
#[tokio::test]
async fn a_charge_answered_too_late_becomes_coins_once_by_the_buyer() {
    let (app, _wallet, provider, _turn) = impatient_app().await;
    provider.opens(PaymentState::Paid);
    provider.silence(&["create"]);
    let buyer = app.user("charged").await;
    let completed = Some(PurchaseStatus::PURCHASE_STATUS_COMPLETED);

    let retry_key = key("buy");
    let purchase = start_unanswered(&app, &buyer, &retry_key).await;
    let (one, two) = tokio::join!(
        start(&app, &buyer, "silentpay", "coins_100", &retry_key),
        start(&app, &buyer, "silentpay", "coins_100", &retry_key)
    );
    // The one that comes second may see it before the coins are booked.
    assert_eq!((one.unwrap().id, two.unwrap().id), (purchase.to_string(), purchase.to_string()));
    assert_eq!(state(&app, purchase).await.0, "completed");
    assert_eq!((balance(&app, &buyer).await.coins, provider.creates()), (100, 1));

    let purchase = start_unanswered(&app, &buyer, &key("buy")).await;
    let request = ConfirmPurchaseRequest { purchase_id: purchase.to_string(), ..Default::default() };
    let confirmed: ConfirmPurchaseResponse =
        app.call(&format!("{WALLET}/ConfirmPurchase"), Some(&buyer), &request).await.unwrap();
    assert_eq!(confirmed.purchase.as_option().unwrap().status.as_known(), completed);
    assert_eq!((balance(&app, &buyer).await.coins, provider.creates()), (200, 2));

    let purchase = start_unanswered(&app, &buyer, &key("buy")).await;
    assert_eq!(
        cancel(&app, &buyer, purchase).await.status.as_known(),
        completed,
        "it was paid: there is nothing to cancel"
    );
    assert_eq!((balance(&app, &buyer).await.coins, provider.creates()), (300, 3));
    assert_eq!((postings_sum(&app).await, provider.voided()), (0, vec![]));
}

/// The provider stays silent past the expiry and the day of grace. The purchase closes, but it is asked about until
/// the payment comes to light.
#[tokio::test]
async fn a_charge_nobody_answered_about_for_days_still_becomes_coins() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.opens(PaymentState::Paid);
    provider.silence(ALL);
    let buyer = app.user("patient").await;
    let purchase = start_unanswered(&app, &buyer, &key("buy")).await;
    asked_long_ago(&app, purchase).await;

    expired_for(&app, purchase, 1).await;
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(state(&app, purchase).await, is("pending", false));
    assert_eq!(spent(&app, &buyer).await, 100);
    expired_for(&app, purchase, 25).await;
    asked_long_ago(&app, purchase).await;
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(state(&app, purchase).await, is("expired", false));
    assert_eq!(spent(&app, &buyer).await, 0, "waited for long enough");

    provider.silence(&[]);
    asked_long_ago(&app, purchase).await;
    let (one, two) = tokio::join!(wallet.close_checkouts(), wallet.close_checkouts());
    one.unwrap();
    two.unwrap();
    assert_eq!(state(&app, purchase).await.0, "completed");
    assert_eq!(spent(&app, &buyer).await, 100, "it counts in the month it was paid");
    assert_eq!((balance(&app, &buyer).await.coins, provider.creates()), (100, 1));
}

/// The request never arrived. The job opens nothing; the buyer's retry does.
#[tokio::test]
async fn a_request_that_got_lost_is_made_again_only_by_the_buyer() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.silence(&["create"]);
    *provider.lost.lock().unwrap() = true;
    let buyer = app.user("lost").await;
    let retry_key = key("buy");
    let purchase = start_unanswered(&app, &buyer, &retry_key).await;
    asked_long_ago(&app, purchase).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!((state(&app, purchase).await, provider.creates()), (is("pending", true), 1));

    provider.silence(&[]);
    *provider.lost.lock().unwrap() = false;
    let started = start(&app, &buyer, "silentpay", "coins_100", &retry_key).await.unwrap();
    assert_eq!((started.id.parse(), provider.creates()), (Ok(purchase), 2));
    assert!(started.checkout_url.starts_with("https://pay.example/si_"));
    assert!(provider.voided().is_empty());
}

/// Cancelled while the request was on its way: "there is none" is not believed yet, and the checkout that opens after
/// it is voided.
#[tokio::test]
async fn a_checkout_that_opens_after_the_cancellation_is_voided() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.silence(&["create"]);
    *provider.lost.lock().unwrap() = true;
    let buyer = app.user("hasty").await;
    let (late, never) =
        (start_unanswered(&app, &buyer, &key("buy")).await, start_unanswered(&app, &buyer, &key("buy")).await);
    for purchase in [late, never] {
        cancel(&app, &buyer, purchase).await;
        assert_eq!(state(&app, purchase).await, is("cancelled", false));
    }
    assert_eq!(spent(&app, &buyer).await, 200);

    provider.set(late, PaymentState::Pending);
    asked_long_ago(&app, late).await;
    asked_long_ago(&app, never).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!((state(&app, late).await, state(&app, never).await), (is("cancelled", true), is("cancelled", true)));
    assert_eq!((provider.voided(), spent(&app, &buyer).await), (vec![late], 0));
}

/// The voiding got no answer, and the checkout was paid before it: that comes first when it is tried again.
#[tokio::test]
async fn a_voiding_without_an_answer_is_not_repeated_over_a_payment() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let buyer = app.user("crossed").await;
    let started = start(&app, &buyer, "silentpay", "coins_100", &key("buy")).await.unwrap();
    let purchase: Uuid = started.id.parse().unwrap();
    provider.silence(&["cancel"]);
    cancel(&app, &buyer, purchase).await;
    assert_eq!(state(&app, purchase).await, is("cancelled", false));

    provider.silence(&[]);
    provider.set(purchase, PaymentState::Paid);
    wallet.close_checkouts().await.unwrap();
    assert_eq!(state(&app, purchase).await.0, "completed");
    assert_eq!((balance(&app, &buyer).await.coins, provider.voided()), (100, vec![]));
}

/// A provider that refuses to open a checkout.
struct RefusingPay;

#[async_trait::async_trait]
impl PaymentProvider for RefusingPay {
    fn name(&self) -> &'static str {
        "refusingpay"
    }

    async fn create_checkout(&self, _order: &PurchaseOrder) -> AppResult<Checkout> {
        Ok(Checkout {
            reference: String::new(),
            checkout_url: None,
            state: PaymentState::Failed { reason: "country_blocked".to_owned() },
        })
    }

    async fn find_checkout(&self, _order: &PurchaseOrder) -> AppResult<Option<Checkout>> {
        Ok(None)
    }

    async fn confirm(&self, _order: &PurchaseOrder, _reference: &str, _client_proof: &str) -> AppResult<PaymentState> {
        unreachable!("there is no checkout")
    }
}

/// A refusal is an answer: the purchase failed, and nothing of it is left to be paid.
#[tokio::test]
async fn a_refusal_fails_the_purchase_at_once() {
    let _turn = ROUNDS.lock().await;
    let (app, wallet) = app().await;
    wallet.add_payment_provider(Arc::new(RefusingPay));
    let buyer = app.user("refused").await;
    let failed = start(&app, &buyer, "refusingpay", "coins_100", &key("buy")).await.unwrap();
    assert_eq!(
        (failed.status.as_known(), failed.failure_reason.as_str()),
        (Some(PurchaseStatus::PURCHASE_STATUS_FAILED), "country_blocked")
    );
    assert_eq!(spent(&app, &buyer).await, 0);
    wallet.close_checkouts().await.unwrap();
}

/// A purchase as the release before left it, whose request hung and which nobody marked: in `status`, `age` old.
async fn left_behind(app: &TestApp, buyer: &TestUser, status: &str, age: &str) -> Uuid {
    let purchase = start_unanswered(app, buyer, &key("buy")).await;
    sqlx::query(
        "UPDATE wallet_purchases SET status = $2, checkout_asked_at = NULL, created_at = now() - $3::interval,
                expires_at = now() - $3::interval + interval '1 hour' WHERE id = $1",
    )
    .bind(purchase)
    .bind(status)
    .bind(age)
    .execute(&app.core.db)
    .await
    .unwrap();
    purchase
}

/// What is not known is told by what is missing, whatever became of the purchase: no migration has to list it, and it
/// holds for what a process of the release before still writes.
#[tokio::test]
async fn a_charge_from_before_the_migration_that_expired_becomes_coins() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.opens(PaymentState::Paid);
    provider.silence(&["create"]);
    let buyer = app.user("before").await;
    let mut left = Vec::new();
    for (status, age) in
        [("pending", "2 minutes"), ("expired", "3 days"), ("cancelled", "80 days"), ("failed", "2 hours")]
    {
        left.push(left_behind(&app, &buyer, status, age).await);
    }
    wallet.close_checkouts().await.unwrap();
    for purchase in &left {
        assert_eq!(state(&app, *purchase).await.0, "completed");
    }
    assert_eq!((balance(&app, &buyer).await.coins, provider.creates()), (400, 4));

    // "I did pay", before the job came by.
    let purchase = left_behind(&app, &buyer, "expired", "3 days").await;
    let request = ConfirmPurchaseRequest { purchase_id: purchase.to_string(), ..Default::default() };
    let _: ConfirmPurchaseResponse =
        app.call(&format!("{WALLET}/ConfirmPurchase"), Some(&buyer), &request).await.unwrap();
    assert_eq!((state(&app, purchase).await.0.as_str(), balance(&app, &buyer).await.coins), ("completed", 500));
}

/// "None" is asked for once and holds; the job leaves alone what is older than 90 days, the buyer's word does not.
#[tokio::test]
async fn a_purchase_the_provider_knows_nothing_of_is_looked_for_once() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.silence(&["create"]);
    *provider.lost.lock().unwrap() = true;
    let buyer = app.user("nothing").await;
    let recent = left_behind(&app, &buyer, "expired", "3 days").await;
    let old = left_behind(&app, &buyer, "expired", "91 days").await;
    for _ in 0..3 {
        wallet.close_checkouts().await.unwrap();
        looked_long_ago(&app).await;
    }
    assert_eq!(provider.finds(), [recent]);
    assert_eq!((state(&app, recent).await, state(&app, old).await), (is("expired", true), is("expired", false)));

    provider.set(old, PaymentState::Paid);
    let request = ConfirmPurchaseRequest { purchase_id: old.to_string(), ..Default::default() };
    let _: ConfirmPurchaseResponse =
        app.call(&format!("{WALLET}/ConfirmPurchase"), Some(&buyer), &request).await.unwrap();
    assert_eq!((state(&app, old).await.0.as_str(), balance(&app, &buyer).await.coins), ("completed", 100));
}

/// `n` open purchases in the place of `model`, which the provider was asked about long ago. The first was looked at last.
async fn crowd(app: &TestApp, model: Uuid, n: i32) -> Vec<Uuid> {
    sqlx::query("UPDATE wallet_purchases SET checkout_voided_at = now() WHERE id = $1")
        .bind(model)
        .execute(&app.core.db)
        .await
        .unwrap();
    sqlx::query_scalar(
        "INSERT INTO wallet_purchases (user_id, package_id, sku, coins, price_minor, currency, provider, expires_at,
                                       checkout_asked_at, checkout_looked_at)
         SELECT user_id, package_id, sku, coins, price_minor, currency, provider, expires_at,
                now() - interval '1 hour', now() - make_interval(mins => i)
         FROM wallet_purchases, generate_series(1, $2) i WHERE id = $1 ORDER BY i RETURNING id",
    )
    .bind(model)
    .bind(n)
    .fetch_all(&app.core.db)
    .await
    .unwrap()
}

/// Many purchases with a provider that hangs: one with another provider is done meanwhile, the hanging ones are taken in
/// the order they were looked at, and then left alone for longer each time.
#[tokio::test]
async fn a_hanging_provider_keeps_no_other_waiting_and_is_asked_less_and_less() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let fakepay = with_fakepay(&wallet);
    provider.silence(ALL);
    let buyer = app.user("crowd").await;
    let model = start_unanswered(&app, &buyer, &key("buy")).await;
    let hanging = crowd(&app, model, 24).await;
    let paid = start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.unwrap();
    fakepay.set(&provider_ref(&app, &paid.id).await, PaymentState::Paid);
    let paid: Uuid = paid.id.parse().unwrap();
    expired_for(&app, paid, 1).await;

    let round = tokio::spawn({
        let wallet = wallet.clone();
        async move { wallet.close_checkouts().await }
    });
    while state(&app, paid).await.0 != "completed" {
        assert!(!round.is_finished(), "it is not kept until the end");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(!round.is_finished(), "the others still hang");
    assert_eq!(round.await.unwrap().unwrap_err().reason, "PAYMENT_PROVIDER_ERROR");
    let asked = provider.finds();
    assert_eq!(asked.len(), 24);
    let oldest: HashSet<&Uuid> = hanging.iter().rev().take(8).collect();
    assert_eq!(asked.iter().take(8).collect::<HashSet<_>>(), oldest, "looked at longest ago");

    // Two minutes of rest, then four.
    for (minutes, times) in [(1, 1), (2, 2), (3, 2), (2, 3)] {
        sqlx::query("UPDATE wallet_purchases SET checkout_looked_at = checkout_looked_at - make_interval(mins => $1)")
            .bind(minutes)
            .execute(&app.core.db)
            .await
            .unwrap();
        let _ = wallet.close_checkouts().await;
        assert_eq!(provider.finds().len(), 24 * times, "after {minutes} more minutes");
    }
    // However long it stays silent, once an hour.
    sqlx::query("UPDATE wallet_purchases SET checkout_silences = 1000, checkout_looked_at = now() - interval '61 minutes' WHERE id = ANY($1)")
        .bind(&hanging)
        .execute(&app.core.db)
        .await
        .unwrap();
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(provider.finds().len(), 24 * 4);
}

/// One tap on "buy" while the provider is away, given up at once, fills the month of someone under 18 only as long as it
/// may be paid: two months later they buy elsewhere and give coins, though nobody ever heard what became of it.
#[tokio::test]
async fn a_provider_that_stays_silent_does_not_keep_a_minor_from_buying_for_ever() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    with_fakepay(&wallet);
    provider.silence(ALL);
    let buyer = app.user("minor").await;
    let birthdate = "UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1";
    sqlx::query(birthdate).bind(buyer.id).execute(&app.core.db).await.unwrap();
    start(&app, &buyer, "silentpay", "coins_5000", "once").await.unwrap_err();
    let purchase: Uuid =
        sqlx::query_scalar("SELECT id FROM wallet_purchases WHERE user_id = $1 AND idempotency_key = 'once'")
            .bind(buyer.id)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    cancel(&app, &buyer, purchase).await;
    let refused = start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.unwrap_err();
    assert_eq!(refused.reason, "SPENDING_LIMIT_REACHED", "it may be paid yet");
    let creator = app.user("creator").await;
    fund(&app, &buyer, 100).await;
    let gift = async || {
        let (from, to) = (buyer.id, creator.id);
        let memo = serde_json::json!({});
        ledger::transfer(&app.core, from, to, 100, 30, "live.gift", &key("gift"), memo, ledger::Hides::Nobody).await
    };
    assert_eq!(gift().await.unwrap_err().reason, "SPENDING_LIMIT_REACHED", "gifts share the limit");
    let long_ago = "UPDATE wallet_purchases SET created_at = created_at - interval '2 months',
                    expires_at = expires_at - interval '2 months', checkout_asked_at = checkout_asked_at - interval '2 months'
                    WHERE id = $1";
    sqlx::query(long_ago).bind(purchase).execute(&app.core.db).await.unwrap();
    wallet.close_checkouts().await.unwrap_err();

    start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.expect("another month, another provider");
    gift().await.expect("and a gift");
}

/// The same for a checkout that is known and that the provider does not void.
#[tokio::test]
async fn a_checkout_that_is_never_voided_counts_for_a_day_after_its_time() {
    let (app, _wallet, provider, _turn) = impatient_app().await;
    let buyer = app.user("known").await;
    let started = start(&app, &buyer, "silentpay", "coins_100", &key("buy")).await.unwrap();
    let purchase: Uuid = started.id.parse().unwrap();
    provider.silence(ALL);
    cancel(&app, &buyer, purchase).await;
    expired_for(&app, purchase, 23).await;
    assert_eq!(spent(&app, &buyer).await, 100);
    expired_for(&app, purchase, 25).await;
    assert_eq!(spent(&app, &buyer).await, 0);
}

/// Two workers at once (one was taken for dead and is not): each purchase is looked at by one of them.
#[tokio::test]
async fn two_rounds_at_once_look_at_each_purchase_once() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.silence(&["create"]);
    let buyer = app.user("twice").await;
    let model = start_unanswered(&app, &buyer, &key("buy")).await;
    let mut waiting = crowd(&app, model, 60).await;
    let (one, two) = tokio::join!(wallet.close_checkouts(), wallet.close_checkouts());
    one.unwrap();
    two.unwrap();
    let mut asked = provider.finds();
    asked.sort();
    waiting.sort();
    assert_eq!(asked, waiting);
}

/// Dozens of failures of two providers are two lines in the log, not one for each purchase.
#[tokio::test]
async fn a_round_logs_one_line_for_each_provider_that_failed() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let fakepay = with_fakepay(&wallet);
    let buyer = app.user("log").await;
    provider.silence(ALL);
    let model = start_unanswered(&app, &buyer, &key("buy")).await;
    crowd(&app, model, 12).await;
    for _ in 0..3 {
        let bought = start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.unwrap();
        expired_for(&app, bought.id.parse().unwrap(), 1).await;
    }
    *fakepay.down.lock().unwrap() = true;
    let (_, lines) = tokuly_testkit::warnings(async { wallet.close_checkouts().await.unwrap_err() }).await;
    let turns: Vec<_> = lines.iter().filter(|line| line.contains("one of many failed")).collect();
    assert_eq!(turns.len(), 2, "{lines:#?}");
    assert!(turns.iter().any(|line| line.contains("12 of 12 purchases with silentpay")), "{turns:#?}");
    assert!(turns.iter().any(|line| line.contains("3 of 3 purchases with fakepay")), "{turns:#?}");
}

async fn confirm(app: &TestApp, buyer: &TestUser, purchase: Uuid) -> Result<Purchase, RpcError> {
    let request = ConfirmPurchaseRequest { purchase_id: purchase.to_string(), ..Default::default() };
    let response: ConfirmPurchaseResponse =
        app.call(&format!("{WALLET}/ConfirmPurchase"), Some(buyer), &request).await?;
    Ok(response.purchase.into_option().unwrap())
}

/// A purchase whose request got lost and whose provider said that there is no checkout.
async fn settled_by_none(app: &TestApp, wallet: &Wallet, provider: &SilentPay, buyer: &TestUser) -> Uuid {
    provider.silence(&["create"]);
    *provider.lost.lock().unwrap() = true;
    let purchase = start_unanswered(app, buyer, &key("buy")).await;
    asked_long_ago(app, purchase).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!(state(app, purchase).await, is("pending", true));
    purchase
}

/// The provider had nothing when it was asked, and charged after that (it worked on the request for longer than the
/// wallet waited). The job does not ask again; "I did pay" does, whatever became of the purchase and however old it is.
#[tokio::test]
async fn a_charge_made_after_none_becomes_coins_when_the_buyer_says_so() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let buyer = app.user("slow").await;
    let open = settled_by_none(&app, &wallet, &provider, &buyer).await;
    let cancelled = settled_by_none(&app, &wallet, &provider, &buyer).await;
    cancel(&app, &buyer, cancelled).await;
    let expired = settled_by_none(&app, &wallet, &provider, &buyer).await;
    expired_for(&app, expired, 1).await;
    wallet.close_checkouts().await.unwrap();
    let two_months = "UPDATE wallet_purchases SET created_at = created_at - interval '2 months',
                      expires_at = expires_at - interval '2 months', checkout_asked_at = checkout_asked_at - interval '2 months',
                      checkout_absent_at = checkout_absent_at - interval '2 months' WHERE id = $1";
    sqlx::query(two_months).bind(expired).execute(&app.core.db).await.unwrap();
    assert_eq!(
        (state(&app, cancelled).await, state(&app, expired).await),
        (is("cancelled", true), is("expired", true))
    );
    assert_eq!(spent(&app, &buyer).await, 100, "only the open one");

    let asked = provider.finds().len();
    for purchase in [open, cancelled, expired] {
        provider.set(purchase, PaymentState::Paid);
    }
    looked_long_ago(&app).await;
    wallet.close_checkouts().await.unwrap();
    assert_eq!((provider.finds().len(), balance(&app, &buyer).await.coins), (asked, 0), "final for the job");

    let stranger = app.user("stranger").await;
    for (n, purchase) in (1..).zip([open, cancelled, expired]) {
        assert_eq!(confirm(&app, &stranger, purchase).await.unwrap_err().reason, "PURCHASE_NOT_FOUND");
        let (one, two) = tokio::join!(confirm(&app, &buyer, purchase), confirm(&app, &buyer, purchase));
        one.unwrap();
        two.unwrap();
        assert_eq!(state(&app, purchase).await.0, "completed");
        assert_eq!(balance(&app, &buyer).await.coins, 100 * n, "once");
    }
    assert_eq!(spent(&app, &buyer).await, 300, "in the month they were found");
    assert_eq!((history(&app, &buyer).await.len(), postings_sum(&app).await), (3, 0));
}

/// The buyer's word is no payment: as long as the provider has none, asking changes nothing, and it can be repeated up
/// to the limit of requests.
#[tokio::test]
async fn saying_so_without_a_payment_changes_nothing() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let buyer = app.user("claims").await;
    let purchase = settled_by_none(&app, &wallet, &provider, &buyer).await;
    cancel(&app, &buyer, purchase).await;
    let row = async || -> serde_json::Value {
        sqlx::query_scalar("SELECT to_jsonb(p) FROM wallet_purchases p WHERE id = $1")
            .bind(purchase)
            .fetch_one(&app.core.db)
            .await
            .unwrap()
    };
    let (before, asked) = (row().await, provider.finds().len());
    for _ in 0..60 {
        let same = confirm(&app, &buyer, purchase).await.unwrap();
        assert_eq!(same.status.as_known(), Some(PurchaseStatus::PURCHASE_STATUS_CANCELLED));
    }
    assert_eq!(confirm(&app, &buyer, purchase).await.unwrap_err().reason, "RATE_LIMITED");
    assert_eq!((row().await, provider.finds().len()), (before, asked + 60));
    assert_eq!((spent(&app, &buyer).await, balance(&app, &buyer).await.coins), (0, 0));

    // A checkout that is not paid is no payment either: it is voided.
    let buyer = app.user("unpaid").await;
    let other = settled_by_none(&app, &wallet, &provider, &buyer).await;
    provider.set(other, PaymentState::Pending);
    cancel(&app, &buyer, other).await;
    confirm(&app, &buyer, other).await.unwrap();
    wallet.close_checkouts().await.unwrap();
    assert_eq!((state(&app, other).await, provider.voided()), (is("cancelled", true), vec![other]));
    assert_eq!(balance(&app, &buyer).await.coins, 0);
}

/// A webhook that names the purchase finds it without a stored reference. What it says is not believed: the provider is
/// asked, and the coins arrive once.
#[tokio::test]
async fn a_webhook_that_names_the_purchase_completes_it_when_the_provider_says_paid() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    let buyer = app.user("webhook").await;
    let purchase = settled_by_none(&app, &wallet, &provider, &buyer).await;
    cancel(&app, &buyer, purchase).await;
    let reference = format!("si_{}", purchase.simple());
    let settle = async |by: &str, reference: &str, named: Option<Uuid>, state: PaymentState| {
        wallet.settle_purchase(by, reference, named, state).await.map_err(|e| e.reason)
    };

    // "Paid", but the provider does not say so, or does not answer.
    provider.set(purchase, PaymentState::Pending);
    let not_believed = Err("PAYMENT_PROVIDER_ERROR".into());
    assert_eq!(settle("silentpay", &reference, Some(purchase), PaymentState::Paid).await, not_believed);
    assert_eq!(settle("silentpay", &reference, Some(purchase), PaymentState::Pending).await, Ok(()));
    provider.set(purchase, PaymentState::Paid);
    provider.silence(ALL);
    assert_eq!(settle("silentpay", &reference, Some(purchase), PaymentState::Paid).await, not_believed);
    provider.silence(&[]);
    // It names nothing of ours, or not to this provider.
    let refused = Err("PURCHASE_NOT_FOUND".into());
    with_fakepay(&wallet);
    for (by, reference, named) in [
        ("silentpay", reference.as_str(), None),
        ("silentpay", reference.as_str(), Some(new_id())),
        ("silentpay", "", Some(purchase)),
        (FakePay::NAME, reference.as_str(), Some(purchase)),
    ] {
        assert_eq!(settle(by, reference, named, PaymentState::Paid).await, refused);
    }
    assert_eq!((state(&app, purchase).await, balance(&app, &buyer).await.coins), (is("cancelled", true), 0));
    assert_eq!(provider_ref(&app, &purchase.to_string()).await, "");

    let (one, two) = tokio::join!(
        settle("silentpay", &reference, Some(purchase), PaymentState::Paid),
        settle("silentpay", &reference, Some(purchase), PaymentState::Paid)
    );
    assert_eq!((one, two), (Ok(()), Ok(())));
    assert_eq!(settle("silentpay", &reference, None, PaymentState::Paid).await, Ok(()), "known by its reference now");
    assert_eq!(state(&app, purchase).await.0, "completed");
    assert_eq!(provider_ref(&app, &purchase.to_string()).await, reference);
    assert_eq!((balance(&app, &buyer).await.coins, history(&app, &buyer).await.len()), (100, 1), "granted once");
    assert_eq!(spent(&app, &buyer).await, 100, "in the month it was found");
    // One that has a reference is not found by another.
    assert_eq!(settle("silentpay", "si_other", Some(purchase), PaymentState::Paid).await, refused);
}
