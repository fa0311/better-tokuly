//! A payment provider that does not answer: what it did is not known, so it is asked again before anything else is tried,
//! and nothing is charged or granted twice.
use crate::common;

use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};

use common::*;
use sqlx::Connection as _;
use tokuly_core::prelude::*;
use tokuly_proto::wallet::*;
use tokuly_testkit::{RpcError, TestApp, TestUser};
use tokuly_wallet::{Checkout, PaymentProvider, PaymentState, PurchaseOrder, Wallet, WalletConfig};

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

/// Lets the time pass in which a request for a checkout may still be on its way.
async fn asked_long_ago(app: &TestApp, purchase: Uuid) {
    sqlx::query(
        "UPDATE wallet_purchases SET checkout_asked_at = checkout_asked_at - interval '2 minutes' WHERE id = $1",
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

/// The status of a purchase, and whether its checkout is known to be void.
async fn state(app: &TestApp, purchase: Uuid) -> (String, bool) {
    sqlx::query_as("SELECT status, checkout_voided_at IS NOT NULL FROM wallet_purchases WHERE id = $1")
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
    assert_eq!(wallet.close_checkouts().await.unwrap_err().reason, "PAYMENT_PROVIDER_TIMEOUT", "the round says so");
    assert_eq!(state(&app, purchase).await, is("pending", false));
    assert_eq!(state(&app, other).await, is("expired", true));
    assert_eq!(fakepay.voided.lock().unwrap().len(), 1);

    let cancelled = cancel(&app, &buyer, purchase).await;
    assert_eq!(cancelled.status.as_known(), Some(PurchaseStatus::PURCHASE_STATUS_CANCELLED));
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(state(&app, purchase).await, is("cancelled", false));
    assert_eq!(spent(&app, &buyer).await, 100, "it may be paid");
    assert!(began.elapsed() < Duration::from_secs(30), "took {:?}", began.elapsed());

    // It speaks again: the checkout is found and voided.
    provider.silence(&[]);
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
    expired_for(&app, purchase, 25).await;
    wallet.close_checkouts().await.unwrap_err();
    assert_eq!(state(&app, purchase).await, is("expired", false));
    assert_eq!(spent(&app, &buyer).await, 100);

    provider.silence(&[]);
    let (one, two) = tokio::join!(wallet.close_checkouts(), wallet.close_checkouts());
    one.unwrap();
    two.unwrap();
    assert_eq!(state(&app, purchase).await.0, "completed");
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
    assert_eq!((state(&app, purchase).await, provider.creates()), (is("pending", false), 1));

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

/// Before migration 1405 a purchase whose request hung kept no trace of it, and expired (or was cancelled) with neither
/// a reference nor a reason. It may have been paid like the ones that are marked.
#[tokio::test]
#[ignore = "open question of #2893: the migration leaves these rows out, so their payment is never found"]
async fn a_charge_from_before_the_migration_that_expired_becomes_coins() {
    let (app, wallet, provider, _turn) = impatient_app().await;
    provider.opens(PaymentState::Paid);
    provider.silence(&["create"]);
    let buyer = app.user("before").await;
    let purchase = start_unanswered(&app, &buyer, &key("buy")).await;
    // As the binary before left it, and the migration after it.
    let row = "UPDATE wallet_purchases SET status = 'expired', checkout_asked_at = NULL WHERE id = $1";
    sqlx::query(row).bind(purchase).execute(&app.core.db).await.unwrap();

    wallet.close_checkouts().await.unwrap();
    let request = ConfirmPurchaseRequest { purchase_id: purchase.to_string(), ..Default::default() };
    let _: ConfirmPurchaseResponse =
        app.call(&format!("{WALLET}/ConfirmPurchase"), Some(&buyer), &request).await.unwrap();
    assert_eq!((state(&app, purchase).await.0.as_str(), balance(&app, &buyer).await.coins), ("completed", 100));
}

/// One tap on "buy" while the provider is away, given up at once: two months later it still fills the month of someone
/// under 18, who can neither buy elsewhere nor give the coins they have.
#[tokio::test]
#[ignore = "open question of #2893: nothing bounds how long a silent provider keeps a buyer at their limit"]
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
    let long_ago = "UPDATE wallet_purchases SET created_at = created_at - interval '2 months',
                    expires_at = expires_at - interval '2 months', checkout_asked_at = checkout_asked_at - interval '2 months'
                    WHERE id = $1";
    sqlx::query(long_ago).bind(purchase).execute(&app.core.db).await.unwrap();
    wallet.close_checkouts().await.unwrap_err();

    start(&app, &buyer, FakePay::NAME, "coins_100", &key("buy")).await.expect("another month, another provider");
}

/// Migration 1405, on a temporary table of the same name: what was taken for failed, or left without an answer, is
/// asked about.
#[tokio::test]
async fn stored_purchases_without_an_answer_are_marked() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    sqlx::raw_sql(
        "CREATE TEMP TABLE wallet_purchases (n int, provider_ref text, status text, failure_reason text, created_at timestamptz DEFAULT now());
         INSERT INTO wallet_purchases VALUES
             (1, '', 'pending', ''), (2, '', 'failed', 'checkout_error'),
             (3, '', 'failed', 'card_declined'), (4, 'r4', 'pending', ''), (5, '', 'expired', ''), (6, 'r6', 'completed', '');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/1405_wallet_checkouts_asked_for.sql"))
        .execute(&mut conn)
        .await
        .unwrap();
    let marked: Vec<i32> =
        sqlx::query_scalar("SELECT n FROM wallet_purchases WHERE checkout_asked_at = created_at ORDER BY n")
            .fetch_all(&mut conn)
            .await
            .unwrap();
    assert_eq!(marked, [1, 2]);
}
