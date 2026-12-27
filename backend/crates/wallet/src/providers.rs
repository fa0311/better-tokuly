//! Payment providers: how money for coins is collected.
//!
//! Tokuly bundles no payment processor. The wallet drives every purchase
//! through the [`PaymentProvider`] trait — create a checkout, then confirm it
//! was paid — and grants the coins itself, exactly once, when a provider says
//! "paid". A real integration (card processor, app-store receipts) implements
//! the trait and is registered with [`crate::Wallet::add_payment_provider`];
//! if it learns about payments through webhooks it verifies them and reports
//! them with [`crate::Wallet::settle_purchase`], with the purchase ID they carry.
//!
//! The only built-in provider is [`DevelopmentProvider`], which pretends every
//! checkout was paid immediately.
//!
//! # What an error means
//!
//! That the outcome is **not known**: the provider did not answer in time, the
//! connection broke, the answer made no sense. The money may have been taken
//! all the same, so the wallet never takes an error for "failed". It asks
//! about the purchase again ([`PaymentProvider::find_checkout`],
//! [`PaymentProvider::confirm`]) before it tries anything anew or gives up. A
//! provider that refuses says so in its answer, [`PaymentState::Failed`].
use std::{sync::Arc, time::Duration};

use async_trait::async_trait;
use tokuly_core::prelude::*;

/// What a provider needs to know to charge for one purchase.
#[derive(Debug, Clone)]
pub struct PurchaseOrder {
    /// The wallet's purchase ID; pass it to the provider as the order
    /// reference so its records can be matched to ours, and as the idempotency
    /// key of whatever may take money.
    pub purchase_id: Uuid,
    pub user_id: Uuid,
    /// Product identifier of the coin package.
    pub sku: String,
    /// Coins the buyer receives, bonus included.
    pub coins: i64,
    /// Price in the minor unit of `currency`.
    pub price_minor: i64,
    /// ISO 4217 code.
    pub currency: String,
    /// Page of the web app to send the buyer back to after a hosted checkout.
    pub return_url: String,
}

/// Where a payment stands, according to the provider.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PaymentState {
    /// Not paid yet; it still may be.
    Pending,
    /// The money was collected.
    Paid,
    /// The payment was declined or abandoned. `reason` is the provider's
    /// short code, e.g. `card_declined`. The wallet then voids the checkout
    /// ([`PaymentProvider::cancel_checkout`]); should the provider still
    /// report `Paid` later, the purchase completes all the same.
    Failed { reason: String },
}

/// A checkout a provider opened for a purchase.
#[derive(Debug, Clone)]
pub struct Checkout {
    /// The provider's identifier of the checkout (payment intent, order ID).
    /// Must be unique per provider and non-empty.
    pub reference: String,
    /// Hosted page to send the buyer to, when the provider has one.
    pub checkout_url: Option<String>,
    /// State right after creation. Providers that settle instantly return
    /// [`PaymentState::Paid`] and the purchase completes without a second
    /// round trip.
    pub state: PaymentState,
}

#[async_trait]
pub trait PaymentProvider: Send + Sync + 'static {
    /// Stable lowercase name clients select the provider by, e.g. `"stripe"`.
    fn name(&self) -> &'static str;

    /// Opens a checkout for `order`: one for each `purchase_id`, however often
    /// and however many times at once it is asked. Send the ID as the
    /// provider's idempotency key; a repetition returns the same checkout and
    /// charges nothing. It charges `order.price_minor`, which the buyer has
    /// agreed to, and nothing on top. A refusal is a [`Checkout`] in
    /// [`PaymentState::Failed`], whose reference may be empty.
    async fn create_checkout(&self, order: &PurchaseOrder) -> AppResult<Checkout>;

    /// The checkout this provider has for `order`, found by its `purchase_id`,
    /// with what became of it. Asked when [`Self::create_checkout`] did not
    /// answer. Must open and charge nothing. `None` says that there is none:
    /// a provider that cannot be sure yet (a search that lags behind) returns
    /// an error, and is asked again. After "none" only the buyer has it asked
    /// again.
    async fn find_checkout(&self, order: &PurchaseOrder) -> AppResult<Option<Checkout>>;

    /// Reports whether the checkout `reference`, which must be the one of
    /// `order`, was paid; for another it is an error. `client_proof` is
    /// whatever the provider's client SDK handed the app (a receipt, a
    /// session ID); it is empty when the wallet asks on its own, e.g. before
    /// letting an unpaid purchase expire. Must verify with the provider —
    /// never trust `client_proof` by itself.
    async fn confirm(&self, order: &PurchaseOrder, reference: &str, client_proof: &str) -> AppResult<PaymentState>;

    /// Makes the checkout `reference` impossible to pay. The wallet asks when
    /// a purchase is cancelled, fails or expires, and again later while this
    /// returns an error: until it succeeds the purchase may still be paid, and
    /// counts against the buyer's spending limit until a day after its time.
    /// An answer can get lost, so voiding one that is void already succeeds.
    /// One that was paid is an error; the wallet then finds that out with
    /// [`Self::confirm`]. The default does nothing, which is right only for
    /// providers whose checkouts cannot be paid once they were not paid at
    /// once.
    async fn cancel_checkout(&self, _order: &PurchaseOrder, _reference: &str) -> AppResult<()> {
        Ok(())
    }
}

/// A registered provider as the wallet calls it: every call ends within the
/// limit (`TOKULY_WALLET_PAYMENT_PROVIDER_TIMEOUT_SECONDS`), whatever the
/// implementation does. Nothing else in the wallet holds a provider, so no call
/// goes without.
#[derive(Clone)]
pub(crate) struct Provider {
    inner: Arc<dyn PaymentProvider>,
    limit: Duration,
}

impl Provider {
    pub fn new(inner: Arc<dyn PaymentProvider>, limit: Duration) -> Self {
        Self { inner, limit }
    }

    pub fn name(&self) -> &'static str {
        self.inner.name()
    }

    pub async fn create_checkout(&self, order: &PurchaseOrder) -> AppResult<Checkout> {
        self.within(self.inner.create_checkout(order)).await
    }

    pub async fn find_checkout(&self, order: &PurchaseOrder) -> AppResult<Option<Checkout>> {
        self.within(self.inner.find_checkout(order)).await
    }

    pub async fn confirm(&self, order: &PurchaseOrder, reference: &str, proof: &str) -> AppResult<PaymentState> {
        self.within(self.inner.confirm(order, reference, proof)).await
    }

    pub async fn cancel_checkout(&self, order: &PurchaseOrder, reference: &str) -> AppResult<()> {
        self.within(self.inner.cancel_checkout(order, reference)).await
    }

    async fn within<T>(&self, call: impl Future<Output = AppResult<T>>) -> AppResult<T> {
        tokio::time::timeout(self.limit, call).await.unwrap_or_else(|_| {
            Err(AppError::unavailable("PAYMENT_PROVIDER_ERROR", "the payment provider did not answer in time"))
        })
    }
}

/// Grants coins without taking money: every checkout is paid the moment it
/// is created. For development and tests only — it is registered when
/// `TOKULY_WALLET_DEV_PROVIDER` allows it (see [`crate::WalletConfig`]).
pub struct DevelopmentProvider;

impl DevelopmentProvider {
    pub const NAME: &'static str = "development";
}

#[async_trait]
impl PaymentProvider for DevelopmentProvider {
    fn name(&self) -> &'static str {
        Self::NAME
    }

    async fn create_checkout(&self, order: &PurchaseOrder) -> AppResult<Checkout> {
        Ok(Checkout {
            reference: format!("dev_{}", order.purchase_id.simple()),
            checkout_url: None,
            state: PaymentState::Paid,
        })
    }

    /// It keeps no record: a purchase that never heard of its checkout is
    /// started again by the buyer, or expires.
    async fn find_checkout(&self, _order: &PurchaseOrder) -> AppResult<Option<Checkout>> {
        Ok(None)
    }

    async fn confirm(&self, _order: &PurchaseOrder, _reference: &str, _client_proof: &str) -> AppResult<PaymentState> {
        Ok(PaymentState::Paid)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn development_provider_settles_instantly() {
        let order = PurchaseOrder {
            purchase_id: new_id(),
            user_id: new_id(),
            sku: "coins_100".into(),
            coins: 100,
            price_minor: 100,
            currency: "JPY".into(),
            return_url: "http://localhost:8080/wallet".into(),
        };
        let checkout = DevelopmentProvider.create_checkout(&order).await.unwrap();
        assert_eq!(checkout.state, PaymentState::Paid);
        assert!(checkout.reference.starts_with("dev_") && checkout.checkout_url.is_none());
        let again = DevelopmentProvider.create_checkout(&order).await.unwrap();
        assert_eq!(again.reference, checkout.reference, "one checkout for each purchase, however often it is asked");
        assert_eq!(DevelopmentProvider.confirm(&order, &checkout.reference, "").await.unwrap(), PaymentState::Paid);
    }
}
