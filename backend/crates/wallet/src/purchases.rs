//! Buying coins: purchases and their life cycle.
//!
//! ```text
//! start ──► pending ──► completed        (provider says "paid": coins granted)
//!              ├──────► failed           (provider says it will never be paid)
//!              ├──────► cancelled        (buyer gave up)
//!              └──────► expired          (still unpaid at `expires_at`)
//! ```
//!
//! "Paid" wins over everything except `completed` itself: if a provider
//! reports a payment for a purchase we already failed, cancelled or expired,
//! the buyer still gets the coins, because the money was taken. The grant uses
//! the idempotency key `purchase:<id>` and happens in the transaction that
//! marks the purchase completed, so no path can grant twice or complete
//! without granting.
//!
//! # When the provider does not answer
//!
//! Every call has a time limit ([`Provider`]), and an error or a missing answer
//! means that the outcome is not known. One rule says for which purchases that
//! is so ([`PurchaseRow::is_unknown`]): no reference is stored and the provider
//! never said that there is no checkout. It does not depend on how the purchase
//! got there, so it holds for what an earlier release left behind. Such a
//! purchase stays as it is and the provider is asked what it has for it, by the
//! next try of the buyer, a confirmation, or the `wallet.checkouts` job: a
//! checkout is taken over, a payment becomes coins, and "none" settles it. Only
//! then may one be opened, and only for a buyer who asks. The job charges
//! nothing.
//!
//! "None" is final for the job and for the spending limit, not for the buyer or
//! the provider, which may have charged after it said so: a buyer who confirms
//! has it asked again, and a webhook that names the purchase finds it.
//!
//! The monthly spending limit (`spending.rs`) is checked when a purchase
//! starts, never when it completes: by then the money was taken.
use std::{collections::BTreeMap, time::Duration};

use futures::{StreamExt as _, future, stream};
use sqlx::{PgExecutor, Postgres, Transaction};
use tokuly_core::{
    analytics::AnalyticsEvent,
    jobs::Turns,
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::{
    common::PageInfo,
    wallet::{Purchase, PurchaseStatus, wallet_event::Event},
};

use crate::{
    Wallet,
    entries::NEWEST,
    ledger_tx,
    money::{format_coins, format_money},
    packages::PackageRow,
    postings::lock_account,
    providers::{Checkout, PaymentState, Provider, PurchaseOrder},
    spending,
};

/// Purchases one round of `wallet.checkouts` asks one provider about at once.
/// Each provider has turns of its own: one that hangs keeps no other waiting.
const ASKED_AT_ONCE: usize = 8;

/// How long a round goes on taking purchases. What it did not get to comes
/// first in the next one.
const ROUND: Duration = Duration::from_secs(60);

/// How old a purchase may be for the job to look for a checkout nobody heard
/// of. Providers do not answer about older ones for certain; a buyer who says
/// that they paid is still looked for.
const LOOKED_FOR_WITHIN: chrono::TimeDelta = chrono::TimeDelta::days(90);

/// From when on a request for a checkout is over: longer than the most a
/// provider may take (`TOKULY_WALLET_PAYMENT_PROVIDER_TIMEOUT_SECONDS`). Before
/// that, a provider that has no checkout may be about to open it.
const ASKING_IS_OVER_AFTER: chrono::TimeDelta = chrono::TimeDelta::minutes(1);

/// How long after `expires_at` a purchase is waited for whose provider does not
/// say what became of it. Then it is closed without its word and stops counting
/// against the spending limit (`spending.rs`); the job goes on asking.
pub(crate) const GRACE: chrono::TimeDelta = chrono::TimeDelta::hours(24);

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct PurchaseRow {
    pub id: Uuid,
    /// `None` once the buyer's account was deleted.
    pub user_id: Option<Uuid>,
    pub package_id: Uuid,
    pub sku: String,
    pub coins: i64,
    pub bonus_coins: i64,
    pub price_minor: i64,
    pub currency: String,
    pub provider: String,
    pub provider_ref: String,
    pub checkout_url: String,
    pub status: String,
    pub failure_reason: String,
    pub entry_id: Option<Uuid>,
    pub created_at: Time,
    pub completed_at: Option<Time>,
    pub expires_at: Time,
    pub checkout_asked_at: Option<Time>,
    pub checkout_absent_at: Option<Time>,
}

macro_rules! purchase_columns {
    () => {
        "id, user_id, package_id, sku, coins, bonus_coins, price_minor, currency, provider, provider_ref, checkout_url, \
         status, failure_reason, entry_id, created_at, completed_at, expires_at, checkout_asked_at, checkout_absent_at"
    };
}
pub(crate) use purchase_columns;

fn status_to_proto(status: &str) -> PurchaseStatus {
    match status {
        "pending" => PurchaseStatus::PURCHASE_STATUS_PENDING,
        "completed" => PurchaseStatus::PURCHASE_STATUS_COMPLETED,
        "failed" => PurchaseStatus::PURCHASE_STATUS_FAILED,
        "cancelled" => PurchaseStatus::PURCHASE_STATUS_CANCELLED,
        "expired" => PurchaseStatus::PURCHASE_STATUS_EXPIRED,
        _ => PurchaseStatus::PURCHASE_STATUS_UNSPECIFIED,
    }
}

impl PurchaseRow {
    pub fn to_proto(&self) -> Purchase {
        Purchase {
            id: self.id.to_string(),
            status: status_to_proto(&self.status).into(),
            package_id: self.package_id.to_string(),
            sku: self.sku.clone(),
            coins: self.coins,
            bonus_coins: self.bonus_coins,
            price_minor: self.price_minor,
            currency: self.currency.clone(),
            provider: self.provider.clone(),
            checkout_url: self.checkout_url.clone(),
            failure_reason: self.failure_reason.clone(),
            entry_id: self.entry_id.map(|id| id.to_string()).unwrap_or_default(),
            created_at: ts(self.created_at),
            completed_at: opt_ts(self.completed_at),
            expires_at: ts(self.expires_at),
            ..Default::default()
        }
    }

    /// Coins the buyer receives, bonus included.
    fn total_coins(&self) -> i64 {
        self.coins + self.bonus_coins
    }

    fn is_pending(&self) -> bool {
        self.status == "pending"
    }

    /// Whether there is a checkout, and whether it was paid, is not known: the
    /// provider has to be asked ([`Wallet::look_for_checkout`]).
    fn is_unknown(&self) -> bool {
        self.status != "completed" && self.provider_ref.is_empty() && self.checkout_absent_at.is_none()
    }

    /// The provider has a checkout for it, or may have one.
    fn may_have_checkout(&self) -> bool {
        !self.provider_ref.is_empty() || self.is_unknown()
    }

    /// The provider may still be working on the request for its checkout.
    fn is_being_asked(&self) -> bool {
        self.is_unknown() && now() - self.checkout_asked_at.unwrap_or(self.created_at) < ASKING_IS_OVER_AFTER
    }

    /// The purchase as a provider needs to see it; `None` when the buyer's
    /// account is gone.
    fn order(&self, core: &Core) -> Option<PurchaseOrder> {
        Some(PurchaseOrder {
            purchase_id: self.id,
            user_id: self.user_id?,
            sku: self.sku.clone(),
            coins: self.total_coins(),
            price_minor: self.price_minor,
            currency: self.currency.clone(),
            return_url: core.web_url(&tokuly_core::pages::wallet_purchase(self.id)),
        })
    }
}

/// What a buyer agreed to, as their screen showed it: a purchase is started on these terms or not at all.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) struct AgreedPrice {
    pub price_minor: i64,
    pub currency: String,
    /// Bonus included.
    pub coins: i64,
}

impl AgreedPrice {
    fn of_package(package: &PackageRow) -> Self {
        Self {
            price_minor: package.price_minor,
            currency: package.currency.clone(),
            coins: package.coins + package.bonus_coins,
        }
    }

    fn of_purchase(purchase: &PurchaseRow) -> Self {
        Self { price_minor: purchase.price_minor, currency: purchase.currency.clone(), coins: purchase.total_coins() }
    }
}

/// Who learned that a purchase was paid. Decides how loudly the buyer is told.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Trigger {
    /// The buyer's own request: the result is on their screen already.
    Buyer,
    /// A provider webhook or the expiry check: the buyer may be elsewhere.
    Background,
}

fn provider_error(context: &'static str, error: AppError) -> AppError {
    tracing::error!(error = %error, "payment provider failed to {context}");
    AppError::unavailable("PAYMENT_PROVIDER_ERROR", "the payment provider is not responding, try again shortly")
}

/// An answer that makes no sense decides as little as none.
fn bad_answer(what: &'static str) -> AppError {
    AppError::unavailable("PAYMENT_PROVIDER_ERROR", what)
}

fn unknown_checkout() -> AppError {
    AppError::not_found("PURCHASE_NOT_FOUND", "no purchase has this checkout reference")
}

fn orphaned() -> AppError {
    AppError::precondition("PURCHASE_ORPHANED", "the buyer's account no longer exists")
}

impl Wallet {
    /// Starts buying `package_id` through the named provider (empty = the
    /// default one) at the price the buyer agreed to. See
    /// `WalletService.StartPurchase`.
    pub(crate) async fn open_purchase(
        &self,
        user_id: Uuid,
        package_id: Uuid,
        agreed: &AgreedPrice,
        provider_name: &str,
        idempotency_key: &str,
    ) -> AppResult<PurchaseRow> {
        let provider = self.resolve_provider(provider_name)?;
        if let Some(existing) = purchase_by_key(&self.core.db, user_id, idempotency_key).await? {
            return self.resume_purchase(existing, package_id, agreed, provider).await;
        }
        self.core
            .cache
            .rate_limit(&format!("wallet:purchase:{user_id}"), 30, std::time::Duration::from_secs(3600))
            .await?;
        let ceiling = spending::ceiling_for(&self.core, user_id).await?;
        // Under the account lock every charge of the user takes, so that two
        // starts at once are counted against the spending limit one after
        // the other, and an identical start that won the race is found.
        let mut tx = self.core.db.begin().await?;
        lock_account(&mut tx, user_id).await?;
        if let Some(existing) = purchase_by_key(&mut *tx, user_id, idempotency_key).await? {
            drop(tx);
            return self.resume_purchase(existing, package_id, agreed, provider).await;
        }
        let package = self.hold_package_on_sale(&mut tx, package_id).await?;
        ensure!(
            AgreedPrice::of_package(&package) == *agreed,
            precondition,
            "PRICE_CHANGED",
            "the package is now {} coins for {}; confirm the new price",
            format_coins(package.coins + package.bonus_coins),
            format_money(package.price_minor, &package.currency)
        );
        spending::check(
            &mut tx,
            user_id,
            ceiling,
            spending::purchase_yen(&package.currency, package.price_minor, package.coins),
        )
        .await?;
        let purchase = self.insert_purchase(&mut tx, user_id, &package, provider.name(), idempotency_key).await?;
        tx.commit().await?;
        self.ask_for_checkout(purchase, provider).await
    }

    /// A start repeated with the key of an earlier one. Normally a retry has
    /// nothing left to do; only a start that never heard of its checkout is
    /// picked up where it stopped.
    async fn resume_purchase(
        &self,
        existing: PurchaseRow,
        package_id: Uuid,
        agreed: &AgreedPrice,
        provider: Provider,
    ) -> AppResult<PurchaseRow> {
        ensure!(
            existing.package_id == package_id
                && existing.provider == provider.name()
                && AgreedPrice::of_purchase(&existing) == *agreed,
            already_exists,
            "IDEMPOTENCY_KEY_REUSED",
            "this idempotency key was used for a different purchase"
        );
        if existing.is_pending() && existing.provider_ref.is_empty() {
            return self.resume_checkout(existing, provider).await;
        }
        Ok(existing)
    }

    /// Writes down that its provider is about to be asked, by the clock as it
    /// is: `now()` is from before the wait for the account's lock.
    async fn insert_purchase(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        package: &PackageRow,
        provider: &str,
        idempotency_key: &str,
    ) -> AppResult<PurchaseRow> {
        Ok(sqlx::query_as(concat!(
            "INSERT INTO wallet_purchases (user_id, package_id, sku, coins, bonus_coins, price_minor, currency, provider, idempotency_key, expires_at, checkout_asked_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(mins => $10), clock_timestamp())
             RETURNING ",
            purchase_columns!()
        ))
        .bind(user_id)
        .bind(package.id)
        .bind(&package.sku)
        .bind(package.coins)
        .bind(package.bonus_coins)
        .bind(package.price_minor)
        .bind(&package.currency)
        .bind(provider)
        .bind(idempotency_key)
        .bind(self.cfg.purchase_ttl_minutes.clamp(1, i64::from(i32::MAX)) as i32)
        .fetch_one(&mut **tx)
        .await?)
    }

    /// Goes on with a pending purchase without a checkout: looks for the one it
    /// was asked for, and has it opened when there is none.
    async fn resume_checkout(&self, purchase: PurchaseRow, provider: Provider) -> AppResult<PurchaseRow> {
        let order = purchase.order(&self.core).or_not_found("PURCHASE_NOT_FOUND", "purchase not found")?;
        if purchase.is_unknown()
            && let Some((purchase, state)) = self
                .look_for_checkout(&purchase, &provider, &order)
                .await
                .map_err(|e| provider_error("say whether it opened a checkout", e))?
        {
            return self.apply_payment_state(purchase, state, Trigger::Buyer).await;
        }
        // Not past its time: how long a purchase counts against the spending
        // limit is reckoned from there.
        let asking: Option<PurchaseRow> = sqlx::query_as(concat!(
            "UPDATE wallet_purchases SET checkout_asked_at = now(), checkout_absent_at = NULL
             WHERE id = $1 AND status = 'pending' AND provider_ref = '' AND expires_at > now() RETURNING ",
            purchase_columns!()
        ))
        .bind(purchase.id)
        .fetch_optional(&self.core.db)
        .await?;
        match asking {
            Some(purchase) => self.ask_for_checkout(purchase, provider).await,
            // Another call was faster, or its time is up.
            None => self.current(purchase.id).await,
        }
    }

    /// Has the provider open the checkout of a purchase, and acts on the state
    /// it reports (instant providers report "paid"). That it is asked
    /// (`checkout_asked_at`) is written down already.
    async fn ask_for_checkout(&self, purchase: PurchaseRow, provider: Provider) -> AppResult<PurchaseRow> {
        let order = purchase.order(&self.core).or_not_found("PURCHASE_NOT_FOUND", "purchase not found")?;
        // An error decides nothing: the purchase waits until it is known.
        let checkout =
            provider.create_checkout(&order).await.map_err(|e| provider_error("answer about a checkout", e))?;
        let (purchase, state) = self
            .keep_checkout(&purchase, &provider, &order, checkout)
            .await
            .inspect_err(|e| tracing::error!(purchase_id = %purchase.id, error = %e, "a checkout could not be kept"))?;
        self.apply_payment_state(purchase, state, Trigger::Buyer).await
    }

    /// Asks the provider what it has for a purchase of unknown fate, and keeps
    /// it. `None`: there is none, which settles it, unless the request for it
    /// may still be on its way.
    async fn look_for_checkout(
        &self,
        purchase: &PurchaseRow,
        provider: &Provider,
        order: &PurchaseOrder,
    ) -> AppResult<Option<(PurchaseRow, PaymentState)>> {
        // As it was before the provider is asked.
        let being_asked = purchase.is_being_asked();
        match provider.find_checkout(order).await? {
            Some(checkout) => self.keep_checkout(purchase, provider, order, checkout).await.map(Some),
            None => {
                if !being_asked {
                    self.note_absence(purchase).await?;
                }
                Ok(None)
            }
        }
    }

    /// The provider has no checkout for `purchase`. Unless it was asked for one
    /// once more meanwhile.
    async fn note_absence(&self, purchase: &PurchaseRow) -> AppResult<()> {
        sqlx::query(
            "UPDATE wallet_purchases SET checkout_absent_at = now()
             WHERE id = $1 AND provider_ref = '' AND checkout_absent_at IS NULL
               AND checkout_asked_at IS NOT DISTINCT FROM $2",
        )
        .bind(purchase.id)
        .bind(purchase.checkout_asked_at)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Writes down the checkout of a purchase. Returns the purchase as it is
    /// then, and the state its checkout is in.
    async fn keep_checkout(
        &self,
        purchase: &PurchaseRow,
        provider: &Provider,
        order: &PurchaseOrder,
        checkout: Checkout,
    ) -> AppResult<(PurchaseRow, PaymentState)> {
        if checkout.reference.is_empty() {
            // Refused before there was a checkout: that is an answer.
            if matches!(checkout.state, PaymentState::Failed { .. }) {
                self.note_absence(purchase).await?;
                return Ok((self.current(purchase.id).await?, checkout.state));
            }
            return Err(bad_answer("the payment provider did not name its checkout"));
        }
        // Only the first checkout is kept: a retry that ran while another
        // call was still opening one must not replace it, or a payment into
        // the replaced checkout would never find its purchase. It is open now,
        // so a purchase closed meanwhile has something to void.
        let saved: Result<Option<PurchaseRow>, sqlx::Error> = sqlx::query_as(concat!(
            "UPDATE wallet_purchases SET provider_ref = $2, checkout_url = $3, checkout_voided_at = NULL WHERE id = $1 AND provider_ref = '' RETURNING ",
            purchase_columns!()
        ))
        .bind(purchase.id)
        .bind(&checkout.reference)
        .bind(checkout.checkout_url.as_deref().unwrap_or_default())
        .fetch_optional(&self.core.db)
        .await;
        match saved.map_err(AppError::from) {
            Ok(Some(purchase)) => Ok((purchase, checkout.state)),
            Ok(None) => {
                let current = self.current(purchase.id).await?;
                // Another call saved the same checkout, as it should be.
                if current.provider_ref == checkout.reference {
                    return Ok((current, checkout.state));
                }
                // It saved another one first. Money already taken by ours counts all the same.
                if checkout.state == PaymentState::Paid {
                    tracing::error!(purchase_id = %purchase.id, reference = %checkout.reference, "provider was paid through a second checkout for one purchase");
                    return Ok((current, checkout.state));
                }
                // Void ours and answer with that one.
                if let Err(e) = provider.cancel_checkout(order, &checkout.reference).await {
                    tracing::error!(purchase_id = %purchase.id, reference = %checkout.reference, error = %e, "provider opened a second checkout for one purchase and could not void it");
                }
                Ok((current, PaymentState::Pending))
            }
            // The unique index on (provider, provider_ref): the provider reused a reference.
            Err(e) if e.is_already_exists() => Err(bad_answer("the payment provider used a checkout reference twice")),
            Err(e) => Err(e),
        }
    }

    async fn current(&self, purchase_id: Uuid) -> AppResult<PurchaseRow> {
        Ok(sqlx::query_as(concat!("SELECT ", purchase_columns!(), " FROM wallet_purchases WHERE id = $1"))
            .bind(purchase_id)
            .fetch_one(&self.core.db)
            .await?)
    }

    /// Asks the provider about a purchase of `user_id` and acts on the answer.
    /// See `WalletService.ConfirmPurchase`.
    pub(crate) async fn confirm_payment(
        &self,
        user_id: Uuid,
        purchase_id: Uuid,
        client_proof: &str,
    ) -> AppResult<PurchaseRow> {
        let purchase = self.find_purchase(user_id, purchase_id).await?;
        // Only completed is final. A failed, cancelled or expired purchase is
        // asked about again: the buyer may have retried the payment or paid at
        // the last moment, and money that was taken must become coins. So is
        // one whose provider said before that there is no checkout.
        if purchase.status == "completed" {
            return Ok(purchase);
        }
        let (Some(provider), Some(order)) = (self.provider(&purchase.provider), purchase.order(&self.core)) else {
            return Ok(purchase);
        };
        if purchase.provider_ref.is_empty() {
            let found = self.look_for_checkout(&purchase, &provider, &order).await;
            return match found.map_err(|e| provider_error("say whether it opened a checkout", e))? {
                Some((purchase, state)) => self.apply_payment_state(purchase, state, Trigger::Buyer).await,
                None => Ok(purchase),
            };
        }
        let state = provider
            .confirm(&order, &purchase.provider_ref, client_proof)
            .await
            .map_err(|e| provider_error("confirm a payment", e))?;
        self.apply_payment_state(purchase, state, Trigger::Buyer).await
    }

    /// Records what a provider learned about a checkout on its own (a
    /// webhook, verified by its implementation). Safe to call any number of
    /// times for the same payment. `purchase_id` is the purchase the webhook
    /// names ([`PurchaseOrder::purchase_id`]), if it names one: that finds a
    /// purchase without a reference. Fails with `PURCHASE_NOT_FOUND` when this
    /// provider has no purchase here with either.
    pub async fn settle_purchase(
        &self,
        provider: &str,
        reference: &str,
        purchase_id: Option<Uuid>,
        state: PaymentState,
    ) -> AppResult<()> {
        let purchase: Option<PurchaseRow> = sqlx::query_as(concat!(
            "SELECT ",
            purchase_columns!(),
            " FROM wallet_purchases WHERE provider = $1 AND provider_ref = $2 AND provider_ref <> ''"
        ))
        .bind(provider)
        .bind(reference)
        .fetch_optional(&self.core.db)
        .await?;
        match (purchase, purchase_id) {
            (Some(purchase), _) => {
                self.apply_payment_state(purchase, state, Trigger::Background).await?;
                Ok(())
            }
            (None, Some(purchase_id)) => self.settle_named_purchase(provider, reference, purchase_id, state).await,
            (None, None) => Err(unknown_checkout()),
        }
    }

    /// [`Self::settle_purchase`] for a purchase that has no reference yet: the
    /// provider is asked about the checkout, and its answer counts, not what
    /// was `reported`.
    async fn settle_named_purchase(
        &self,
        provider: &str,
        reference: &str,
        purchase_id: Uuid,
        reported: PaymentState,
    ) -> AppResult<()> {
        // With the same reference: another call was faster.
        let purchase: Option<PurchaseRow> = sqlx::query_as(concat!(
            "SELECT ",
            purchase_columns!(),
            " FROM wallet_purchases WHERE id = $1 AND provider = $2 AND provider_ref IN ('', $3) AND $3 <> ''"
        ))
        .bind(purchase_id)
        .bind(provider)
        .bind(reference)
        .fetch_optional(&self.core.db)
        .await?;
        let purchase = purchase.ok_or_else(unknown_checkout)?;
        let provider = self.resolve_provider(provider)?;
        let order = purchase.order(&self.core).ok_or_else(orphaned)?;
        let state = provider.confirm(&order, reference, "").await?;
        if state == PaymentState::Pending {
            // Nothing is kept: the page to pay on is known only to who opens or
            // finds the checkout. An error has the webhook sent again.
            ensure!(
                reported == PaymentState::Pending,
                unavailable,
                "PAYMENT_PROVIDER_ERROR",
                "the payment provider does not confirm its webhook yet"
            );
            return Ok(());
        }
        let checkout = Checkout { reference: reference.to_owned(), checkout_url: None, state };
        let (purchase, state) = self.keep_checkout(&purchase, &provider, &order, checkout).await?;
        self.apply_payment_state(purchase, state, Trigger::Background).await?;
        Ok(())
    }

    async fn apply_payment_state(
        &self,
        purchase: PurchaseRow,
        state: PaymentState,
        trigger: Trigger,
    ) -> AppResult<PurchaseRow> {
        match state {
            PaymentState::Paid => self.complete_purchase(purchase.id, trigger).await,
            // Only a purchase still waiting can fail; closed ones stay as they are.
            PaymentState::Failed { reason } => {
                Ok(self.close_unpaid(purchase.id, "failed", &reason).await?.unwrap_or(purchase))
            }
            PaymentState::Pending => Ok(purchase),
        }
    }

    /// Grants the coins of a paid purchase and marks it completed, in one
    /// transaction. Repeating it changes nothing.
    async fn complete_purchase(&self, purchase_id: Uuid, trigger: Trigger) -> AppResult<PurchaseRow> {
        let mut tx = self.core.db.begin().await?;
        let purchase: PurchaseRow =
            sqlx::query_as(concat!("SELECT ", purchase_columns!(), " FROM wallet_purchases WHERE id = $1 FOR UPDATE"))
                .bind(purchase_id)
                .fetch_optional(&mut *tx)
                .await?
                .or_not_found("PURCHASE_NOT_FOUND", "purchase not found")?;
        if purchase.status == "completed" {
            return Ok(purchase);
        }
        let user_id = purchase.user_id.ok_or_else(orphaned)?;
        let total = purchase.total_coins();
        let memo = serde_json::json!({ "purchase_id": purchase.id, "sku": purchase.sku, "provider": purchase.provider, "bonus_coins": purchase.bonus_coins });
        let granted =
            ledger_tx::grant(&mut tx, user_id, total, "purchase", &format!("purchase:{}", purchase.id), &memo).await?;
        let purchase: PurchaseRow = sqlx::query_as(concat!(
            "UPDATE wallet_purchases SET status = 'completed', completed_at = now(), entry_id = $2, failure_reason = '' WHERE id = $1 RETURNING ",
            purchase_columns!()
        ))
        .bind(purchase.id)
        .bind(granted.entry_id)
        .fetch_one(&mut *tx)
        .await?;
        let mut notice = NotificationRequest::new(
            user_id,
            "wallet.purchase",
            Localized::new("コインを購入したよ！", "Coins purchased!"),
            Localized::new(
                format!("{}コインがウォレットに追加されたよ！", format_coins(total)),
                format!("{} coins were added to your wallet.", format_coins(total)),
            ),
            tokuly_core::pages::WALLET,
        )
        .collapse(format!("wallet.purchase:{}", purchase.id))
        .data(serde_json::json!({ "purchase_id": purchase.id, "coins": total }));
        if trigger == Trigger::Buyer {
            // They are watching the purchase finish; the inbox entry is the receipt.
            notice = notice.inbox_only();
        }
        outbound::notify(&mut *tx, &notice).await?;
        tx.commit().await?;
        tracing::info!(purchase_id = %purchase.id, %user_id, coins = total, provider = %purchase.provider, "purchase completed");
        let sale = serde_json::json!({ "sku": purchase.sku, "provider": purchase.provider, "price_minor": purchase.price_minor, "currency": purchase.currency });
        self.core
            .analytics
            .track(
                AnalyticsEvent::new("wallet.purchase")
                    .user(Some(user_id))
                    .subject("purchase", purchase.id)
                    .value(total as f64)
                    .props(sale),
            )
            .await;
        self.push(user_id, Event::PurchaseUpdated(Box::new(purchase.to_proto()))).await;
        Ok(purchase)
    }

    /// Moves a still-pending purchase to a closed, unpaid status
    /// (`failed`, `cancelled` or `expired`) and voids its checkout. `None`
    /// when it was not pending. It comes back completed when the provider, asked
    /// on the way, turned out to have been paid.
    async fn close_unpaid(
        &self,
        purchase_id: Uuid,
        status: &'static str,
        failure_reason: &str,
    ) -> AppResult<Option<PurchaseRow>> {
        let Some(purchase) = self.close(purchase_id, status, failure_reason).await? else { return Ok(None) };
        Ok(Some(match self.void_checkout(&purchase).await {
            Ok(paid) => paid.unwrap_or(purchase),
            Err(e) => {
                // The job takes it from here, and reports a provider that goes on failing.
                tracing::debug!(purchase_id = %purchase.id, error = %e, "the checkout of an unpaid purchase is not voided yet; will retry");
                purchase
            }
        }))
    }

    /// [`Self::close_unpaid`] without a word to the provider.
    async fn close(
        &self,
        purchase_id: Uuid,
        status: &'static str,
        failure_reason: &str,
    ) -> AppResult<Option<PurchaseRow>> {
        let failure_reason: String = failure_reason.chars().take(200).collect();
        let closed: Option<PurchaseRow> = sqlx::query_as(concat!(
            "UPDATE wallet_purchases SET status = $2, failure_reason = $3 WHERE id = $1 AND status = 'pending' RETURNING ",
            purchase_columns!()
        ))
        .bind(purchase_id)
        .bind(status)
        .bind(failure_reason)
        .fetch_optional(&self.core.db)
        .await?;
        if let Some(purchase) = &closed
            && let Some(user_id) = purchase.user_id
        {
            self.push(user_id, Event::PurchaseUpdated(Box::new(purchase.to_proto()))).await;
        }
        Ok(closed)
    }

    /// Has the provider make the checkout of a closed, unpaid purchase
    /// impossible to pay, and records that it did. Until then the purchase
    /// may still be paid (a declined card tried again, a payment at the last
    /// moment), so it counts against the spending limit for a while
    /// (`spending.rs`). When that fails the job tries again. A checkout nobody
    /// heard of is looked for first. Returns the purchase if that one was paid.
    async fn void_checkout(&self, purchase: &PurchaseRow) -> AppResult<Option<PurchaseRow>> {
        if !purchase.may_have_checkout() {
            return Ok(None);
        }
        let mut reference = purchase.provider_ref.clone();
        // Without either, nobody can pay into it through this wallet (provider removed, buyer deleted).
        if let (Some(provider), Some(order)) = (self.provider(&purchase.provider), purchase.order(&self.core)) {
            if purchase.is_unknown() {
                match self.look_for_checkout(purchase, &provider, &order).await? {
                    Some((purchase, PaymentState::Paid)) => {
                        return self.complete_purchase(purchase.id, Trigger::Background).await.map(Some);
                    }
                    Some((purchase, _)) => reference = purchase.provider_ref,
                    None => {}
                }
                // There is none, or it may be about to open: then the job looks again.
                if reference.is_empty() {
                    return Ok(None);
                }
            }
            provider.cancel_checkout(&order, &reference).await?;
        }
        // Only the one it was done for: another may have come to light.
        sqlx::query(
            "UPDATE wallet_purchases SET checkout_voided_at = now()
             WHERE id = $1 AND provider_ref = $2 AND checkout_voided_at IS NULL",
        )
        .bind(purchase.id)
        .bind(reference)
        .execute(&self.core.db)
        .await?;
        Ok(None)
    }

    /// One round of `wallet.checkouts`: takes its turn with every purchase that
    /// waits for its provider, the one looked at longest ago first. One the
    /// provider said nothing about is left alone for two minutes, then four, up
    /// to an hour. Each provider that failed is one failure in `turns`. Returns
    /// how many purchases it did something for.
    pub(crate) async fn settle_waiting_purchases(&self, turns: &mut Turns) -> AppResult<u64> {
        // The first three conditions are those of the index.
        let due: Vec<(String, Uuid, Option<Time>)> = sqlx::query_as(
            "SELECT provider, id, checkout_looked_at FROM wallet_purchases
             WHERE status <> 'completed' AND checkout_voided_at IS NULL
               AND (status = 'pending' OR provider_ref <> '' OR checkout_absent_at IS NULL)
               AND ((status = 'pending' AND expires_at <= now())
                    OR (status <> 'pending' AND provider_ref <> '')
                    OR (provider_ref = '' AND checkout_absent_at IS NULL
                        AND COALESCE(checkout_asked_at, created_at) < $1 AND created_at > $2))
               AND (checkout_silences = 0
                    OR checkout_looked_at <= now() - make_interval(mins => LEAST(60, 1 << LEAST(checkout_silences, 6))))
             ORDER BY checkout_looked_at NULLS FIRST, id",
        )
        .bind(now() - ASKING_IS_OVER_AFTER)
        .bind(now() - LOOKED_FOR_WITHIN)
        .fetch_all(&self.core.db)
        .await?;
        let mut lanes: BTreeMap<String, Vec<(Uuid, Option<Time>)>> = BTreeMap::new();
        for (provider, id, looked_at) in due {
            lanes.entry(provider).or_default().push((id, looked_at));
        }
        let went = future::join_all(lanes.into_iter().map(async |(provider, due)| {
            (provider, Lane::run(due, ROUND, |id, looked_at| self.settle_waiting_purchase(id, looked_at)).await)
        }))
        .await;
        let mut done = 0;
        for (provider, lane) in went {
            done += lane.done;
            if let Some((purchase_id, error)) = lane.first_failure {
                let what =
                    format!("{} of {} purchases with {provider}, first {purchase_id}", lane.failures, lane.taken);
                turns.took::<()>(what, Err(error));
            }
        }
        Ok(done)
    }

    /// Takes its turn with one purchase that was last looked at `looked_at`.
    /// `false` when there was nothing to do.
    async fn settle_waiting_purchase(&self, purchase_id: Uuid, looked_at: Option<Time>) -> AppResult<bool> {
        // Before anything is asked: one that ends the process goes to the back
        // as well, and of two rounds at once (the other process was taken for
        // dead) one has it.
        let purchase: Option<PurchaseRow> = sqlx::query_as(concat!(
            "UPDATE wallet_purchases SET checkout_looked_at = now(), checkout_silences = checkout_silences + 1
             WHERE id = $1 AND checkout_looked_at IS NOT DISTINCT FROM $2 RETURNING ",
            purchase_columns!()
        ))
        .bind(purchase_id)
        .bind(looked_at)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(purchase) = purchase else { return Ok(false) };
        // As it is now: it may have been paid since the round began.
        let done = match purchase.status.as_str() {
            "completed" => false,
            "pending" if purchase.expires_at <= now() => self.expire_purchase(purchase).await?,
            "pending" => self.find_unknown_checkout(purchase).await?,
            _ => self.void_closed_checkout(purchase).await?,
        };
        sqlx::query("UPDATE wallet_purchases SET checkout_silences = 0 WHERE id = $1")
            .bind(purchase_id)
            .execute(&self.core.db)
            .await?;
        Ok(done)
    }

    /// Voids the checkout of a closed purchase that is not known to be void.
    async fn void_closed_checkout(&self, purchase: PurchaseRow) -> AppResult<bool> {
        if !purchase.may_have_checkout() {
            return Ok(false);
        }
        // It was asked to void it before, and what came of that is not known:
        // it may have been paid instead.
        if let (false, Some(provider), Some(order)) =
            (purchase.is_unknown(), self.provider(&purchase.provider), purchase.order(&self.core))
            && provider.confirm(&order, &purchase.provider_ref, "").await? == PaymentState::Paid
        {
            self.complete_purchase(purchase.id, Trigger::Background).await?;
            return Ok(true);
        }
        self.void_checkout(&purchase).await?;
        Ok(true)
    }

    /// Looks for the checkout an open purchase never heard of. `false` when
    /// there is none.
    async fn find_unknown_checkout(&self, purchase: PurchaseRow) -> AppResult<bool> {
        if !purchase.is_unknown() {
            return Ok(false);
        }
        let (Some(provider), Some(order)) = (self.provider(&purchase.provider), purchase.order(&self.core)) else {
            return Ok(false);
        };
        let Some((purchase, state)) = self.look_for_checkout(&purchase, &provider, &order).await? else {
            return Ok(false);
        };
        let waits = state == PaymentState::Pending;
        let purchase = self.apply_payment_state(purchase, state, Trigger::Background).await?;
        if waits && let Some(user_id) = purchase.user_id {
            // There is a page to pay on now.
            self.push(user_id, Event::PurchaseUpdated(Box::new(purchase.to_proto()))).await;
        }
        Ok(true)
    }

    /// The buyer abandons an unpaid purchase. See `WalletService.CancelPurchase`.
    pub(crate) async fn abandon_purchase(&self, user_id: Uuid, purchase_id: Uuid) -> AppResult<PurchaseRow> {
        let purchase = self.find_purchase(user_id, purchase_id).await?;
        ensure!(
            purchase.is_pending(),
            precondition,
            "PURCHASE_NOT_PENDING",
            "only a pending purchase can be cancelled"
        );
        let cancelled = self.close_unpaid(purchase.id, "cancelled", "").await?;
        // Its checkout was voided on the way (if the provider could not, it
        // still completes when paid, and counts as spending for a while).
        cancelled
            .ok_or_else(|| AppError::precondition("PURCHASE_NOT_PENDING", "only a pending purchase can be cancelled"))
    }

    /// One of `user_id`'s purchases, or `PURCHASE_NOT_FOUND`.
    pub(crate) async fn find_purchase(&self, user_id: Uuid, purchase_id: Uuid) -> AppResult<PurchaseRow> {
        let purchase: Option<PurchaseRow> = sqlx::query_as(concat!(
            "SELECT ",
            purchase_columns!(),
            " FROM wallet_purchases WHERE id = $1 AND user_id = $2"
        ))
        .bind(purchase_id)
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?;
        purchase.or_not_found("PURCHASE_NOT_FOUND", "purchase not found")
    }

    /// One page of `user_id`'s purchases, newest first.
    pub(crate) async fn purchases_page(&self, user_id: Uuid, page: &Page) -> AppResult<(Vec<PurchaseRow>, PageInfo)> {
        let before: Option<Uuid> = page.decode()?;
        let mut rows: Vec<PurchaseRow> = sqlx::query_as(concat!(
            "SELECT ",
            purchase_columns!(),
            " FROM wallet_purchases WHERE user_id = $1 AND id < $2 ORDER BY id DESC LIMIT $3"
        ))
        .bind(user_id)
        .bind(before.unwrap_or(NEWEST))
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| row.id);
        Ok((rows, info))
    }

    /// Closes a purchase that ran out of time. Its provider gets a last look
    /// first, so a payment that arrived without the app hearing about it still
    /// turns into coins. `false` when it is closed already.
    async fn expire_purchase(&self, purchase: PurchaseRow) -> AppResult<bool> {
        let last_look = match (self.provider(&purchase.provider), purchase.order(&self.core)) {
            (Some(provider), Some(order)) if purchase.is_unknown() => self
                .look_for_checkout(&purchase, &provider, &order)
                .await
                .map(|found| found.map_or(PaymentState::Pending, |(_, state)| state)),
            (Some(provider), Some(order)) if !purchase.provider_ref.is_empty() => {
                provider.confirm(&order, &purchase.provider_ref, "").await
            }
            // Nobody left to ask (provider removed, buyer deleted), or nothing it was asked for.
            _ => Ok(PaymentState::Pending),
        };
        match last_look {
            Ok(PaymentState::Paid) => self.complete_purchase(purchase.id, Trigger::Background).await.map(|_| true),
            Ok(PaymentState::Failed { reason }) => {
                Ok(self.close_unpaid(purchase.id, "failed", &reason).await?.is_some())
            }
            Ok(PaymentState::Pending) => Ok(self.close_unpaid(purchase.id, "expired", "").await?.is_some()),
            // A provider that cannot be reached gets another chance next round,
            // but not forever. Its checkout is asked about after that, too.
            Err(e) if now() - purchase.expires_at > GRACE => {
                self.close(purchase.id, "expired", "provider_unreachable").await?;
                Err(e)
            }
            Err(e) => Err(e),
        }
    }
}

/// How the turns with the purchases of one provider went.
#[derive(Default)]
struct Lane {
    taken: usize,
    /// For how many there was something to do.
    done: u64,
    failures: usize,
    first_failure: Option<(Uuid, AppError)>,
}

impl Lane {
    /// Does `work` for each of `due` in their order, [`ASKED_AT_ONCE`] at a
    /// time, and begins no more once `round` is over.
    async fn run<F: Future<Output = AppResult<bool>>>(
        due: Vec<(Uuid, Option<Time>)>,
        round: Duration,
        work: impl Fn(Uuid, Option<Time>) -> F,
    ) -> Self {
        let began = tokio::time::Instant::now();
        let mut went = stream::iter(due)
            .take_while(|_| future::ready(began.elapsed() < round))
            .map(|(id, looked_at)| {
                let turn = work(id, looked_at);
                async move { (id, turn.await) }
            })
            .buffer_unordered(ASKED_AT_ONCE);
        let mut lane = Self::default();
        while let Some((id, went)) = went.next().await {
            lane.taken += 1;
            match went {
                Ok(done) => lane.done += u64::from(done),
                Err(e) => {
                    lane.failures += 1;
                    lane.first_failure.get_or_insert((id, e));
                }
            }
        }
        lane
    }
}

/// `user_id`'s purchase started with `idempotency_key`; `None` for an empty key.
async fn purchase_by_key(
    db: impl PgExecutor<'_>,
    user_id: Uuid,
    idempotency_key: &str,
) -> AppResult<Option<PurchaseRow>> {
    if idempotency_key.is_empty() {
        return Ok(None);
    }
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        purchase_columns!(),
        " FROM wallet_purchases WHERE user_id = $1 AND idempotency_key = $2"
    ))
    .bind(user_id)
    .bind(idempotency_key)
    .fetch_optional(db)
    .await?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn a_round_ends_and_leaves_the_rest_for_the_next() {
        let due: Vec<Uuid> = (0..100).map(|_| new_id()).collect();
        let taken = std::sync::Mutex::new(Vec::new());
        let lane = Lane::run(due.iter().map(|id| (*id, None)).collect(), Duration::from_millis(50), |id, _| {
            taken.lock().unwrap().push(id);
            async {
                tokio::time::sleep(Duration::from_millis(200)).await;
                Err(AppError::unavailable("SILENT", "no answer"))
            }
        })
        .await;
        assert_eq!((lane.taken, lane.failures, lane.done), (ASKED_AT_ONCE, ASKED_AT_ONCE, 0));
        assert_eq!(taken.into_inner().unwrap(), due[..ASKED_AT_ONCE], "in their order");
        assert_eq!(lane.first_failure.unwrap().1.reason, "SILENT");
    }

    #[test]
    fn statuses_map_to_the_api_enum() {
        for (stored, api) in [
            ("pending", PurchaseStatus::PURCHASE_STATUS_PENDING),
            ("completed", PurchaseStatus::PURCHASE_STATUS_COMPLETED),
            ("failed", PurchaseStatus::PURCHASE_STATUS_FAILED),
            ("cancelled", PurchaseStatus::PURCHASE_STATUS_CANCELLED),
            ("expired", PurchaseStatus::PURCHASE_STATUS_EXPIRED),
            ("???", PurchaseStatus::PURCHASE_STATUS_UNSPECIFIED),
        ] {
            assert_eq!(status_to_proto(stored), api);
        }
    }
}
