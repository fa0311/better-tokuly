//! Payloads of the events this domain emits and consumes
//! (`docs/domains/dev.md`).
use serde::{Deserialize, Serialize};
use uuid::Uuid;

/// `dev.token.revoked` and `dev.authorization.revoked`: a credential of
/// `user_id`'s ended, the account it acted as. No actor.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AccessEnded {
    pub user_id: Uuid,
}

/// `dev.app.deleted` and `dev.app.disabled`: nobody's consent to it lets it
/// in any more. No actor.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppEnded {
    pub app_id: Uuid,
}

/// `dev.bot.transferred`: a bot was handed over (`from_id` to `to_id`).
/// Actor: the receiver, who accepted.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BotTransferEvent {
    pub bot_id: Uuid,
    pub from_id: Uuid,
    pub to_id: Uuid,
}

/// `identity.user.*` events carry just the user.
#[derive(Debug, Clone, Deserialize)]
pub struct UserRef {
    pub user_id: Uuid,
}

/// `admin.content.removed`.
#[derive(Debug, Clone, Deserialize)]
pub struct ContentRemoved {
    pub subject_type: i32,
    pub subject_id: Uuid,
    #[serde(default)]
    pub reason: String,
}

/// `media.asset.deleted`: an upload and its files are gone.
#[derive(Debug, Clone, Deserialize)]
pub struct AssetDeleted {
    pub asset_id: Uuid,
    /// `tokuly.media.v1.AssetPurpose` as its number.
    pub purpose: i32,
}

/// The job that makes one attempt at a webhook delivery (`dev.webhook.deliver`).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DeliverJob {
    pub delivery_id: Uuid,
}

/// `dev.payment.paid` / `.refunded`: a person paid an application's owner, or
/// the owner gave it back. No actor, and the payer only as the application
/// knows them: the payload goes to the owner's webhooks as it is.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaymentEvent {
    pub payment_id: Uuid,
    pub app_id: Uuid,
    pub owner_id: Uuid,
    /// The payer's ID for this application (`MiniAppPerson.app_user_id`).
    pub app_user_id: String,
    /// Coins the person paid.
    pub amount: i64,
    /// Coins that reached the owner's earnings after the fee.
    pub net: i64,
    /// The owner tried it in their own draft: no coins moved.
    #[serde(default)]
    pub trial: bool,
    pub title: String,
    pub reference: String,
}
