//! The coin ledger: the only code that changes balances.
//!
//! Every movement is one `wallet_entries` row plus balanced
//! `wallet_postings`, applied in a single transaction with the account rows
//! locked. Balances cannot go negative, and every operation is idempotent on
//! its key: repeating a call with the same key returns the original entry
//! without moving coins again. Other domains (paid stamp packs) call
//! [`spend`], [`transfer`] and [`refund`] directly.
//!
//! Each function here is a transaction of its own. The steps a movement is
//! made of live in `postings.rs`; the operations that run on their caller's
//! transaction are in [`crate::ledger_tx`].
use serde::{Deserialize, Serialize};
use sqlx::PgExecutor;
use tokuly_core::prelude::*;

use crate::{
    ledger_tx,
    postings::{check_amount, check_key},
};

/// The reason of the error every movement to or from a bot's account ends
/// in: a bot neither earns nor spends coins. Nothing moved; a caller that
/// pays automatically (rewards, settlements) treats it as nothing owed.
pub const NOT_FOR_BOTS: &str = "NOT_FOR_BOTS";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Balance {
    /// Spendable coins.
    pub coins: i64,
    /// Coins earned as a creator (gifts, sales, impression rewards).
    pub earnings: i64,
}

/// Result of a transfer between users.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TransferReceipt {
    pub entry_id: Uuid,
    /// Platform fee withheld.
    pub fee: i64,
    /// What the recipient's earnings grew by (`amount - fee`).
    pub net: i64,
    /// False when this call repeated an earlier one (nothing moved now).
    pub applied: bool,
}

/// Emitted as `wallet.balance.changed` whenever a user's balance changes.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BalanceChanged {
    pub user_id: Uuid,
    pub coins: i64,
    pub earnings: i64,
    pub entry_id: Uuid,
    pub reason: String,
}

/// A user's balance (zero for users who never had coins).
pub async fn balance(core: &Core, user_id: Uuid) -> AppResult<Balance> {
    let row: Option<(i64, i64)> = sqlx::query_as("SELECT coins, earnings FROM wallet_accounts WHERE user_id = $1")
        .bind(user_id)
        .fetch_optional(&core.db)
        .await?;
    Ok(row.map(|(coins, earnings)| Balance { coins, earnings }).unwrap_or(Balance { coins: 0, earnings: 0 }))
}

/// A movement as its idempotency key finds it.
#[derive(Debug, Clone, PartialEq, Eq, sqlx::FromRow)]
pub struct KeyedEntry {
    #[sqlx(rename = "id")]
    pub entry_id: Uuid,
    pub amount: i64,
    /// Platform fee withheld (transfers; 0 otherwise).
    pub fee: i64,
    /// The movement was reversed since.
    pub refunded: bool,
}

/// The committed movement made under `idempotency_key`, if one was. Lets a
/// caller that lost the answer of a [`spend`] or [`transfer`] (a timeout, a
/// crash) tell "paid" from "not paid" without making the movement. It sees
/// committed movements only: a call still running under the key is not
/// found, so "not paid" holds only once no such call can be running (see
/// the time bound of [`transfer`]).
pub async fn find_by_key(core: &Core, idempotency_key: &str) -> AppResult<Option<KeyedEntry>> {
    keyed_entry(&core.db, idempotency_key).await
}

pub(crate) async fn keyed_entry(db: impl PgExecutor<'_>, idempotency_key: &str) -> AppResult<Option<KeyedEntry>> {
    Ok(sqlx::query_as(
        "SELECT id, amount, fee, refunded_at IS NOT NULL AS refunded FROM wallet_entries WHERE idempotency_key = $1",
    )
    .bind(idempotency_key)
    .fetch_optional(db)
    .await?)
}

/// Issues new coins to a user (a purchase, a bonus, an admin adjustment).
/// Returns the entry ID and whether this call applied it.
pub async fn grant(
    core: &Core,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
) -> AppResult<(Uuid, bool)> {
    // Checked here as well so that, as with the other operations, a bad
    // request is refused before a connection is taken.
    check_amount(amount)?;
    check_key(idempotency_key)?;
    // The wallet's own flows grant inside their transactions
    // (`ledger_tx::grant`); this is that operation as a transaction of its own.
    let mut tx = core.db.begin().await?;
    let granted = ledger_tx::grant(&mut tx, user_id, amount, reason, idempotency_key, &memo).await?;
    if granted.applied {
        tx.commit().await?;
    }
    Ok((granted.entry_id, granted.applied))
}

/// Issues new coins straight to a user's earnings (impression rewards and
/// other creator income nobody paid directly). Returns the entry ID and
/// whether this call applied it.
pub async fn grant_earnings(
    core: &Core,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
) -> AppResult<(Uuid, bool)> {
    check_amount(amount)?;
    check_key(idempotency_key)?;
    let mut tx = core.db.begin().await?;
    let granted = ledger_tx::grant_earnings(&mut tx, user_id, amount, reason, idempotency_key, &memo).await?;
    if granted.applied {
        tx.commit().await?;
    }
    Ok((granted.entry_id, granted.applied))
}

/// Takes coins from a user for something the platform sells.
/// Fails with `INSUFFICIENT_COINS` when the balance is too low.
/// Returns the entry ID and whether this call applied it.
pub async fn spend(
    core: &Core,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
) -> AppResult<(Uuid, bool)> {
    check_amount(amount)?;
    check_key(idempotency_key)?;
    let mut tx = core.db.begin().await?;
    // Bounded like a transfer (see `TRANSFER_TIME_BOUND`).
    for limit in TRANSFER_TIME_BOUND {
        sqlx::query(limit).execute(&mut *tx).await?;
    }
    let spent = ledger_tx::spend(&mut tx, user_id, amount, reason, idempotency_key, &memo).await?;
    if spent.applied {
        tx.commit().await?;
    }
    Ok((spent.entry_id, spent.applied))
}

/// Limits of one transfer's (and spend's) transaction: no lock waited for
/// longer than 5 seconds, no statement longer than 10. With its dozen-odd
/// statements a movement is over within about two minutes whatever happens.
const TRANSFER_TIME_BOUND: [&str; 2] = ["SET LOCAL lock_timeout = '5s'", "SET LOCAL statement_timeout = '10s'"];

/// Moves coins from a payer to a recipient's earnings, withholding
/// `fee_percent` (0-100) for the platform. Fails with `INSUFFICIENT_COINS`
/// when the payer cannot afford it, and with `SPENDING_LIMIT_REACHED` when
/// it would take the payer past their monthly spending limit.
pub async fn transfer(
    core: &Core,
    from_user: Uuid,
    to_user: Uuid,
    amount: i64,
    fee_percent: u32,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
) -> AppResult<TransferReceipt> {
    transfer_inner(core, from_user, to_user, amount, fee_percent, reason, idempotency_key, memo, false).await
}

/// [`transfer`] to a recipient whose account the payer must not learn: a
/// gift to a channel pays the channel's owner, and a channel does not
/// reveal who is behind it. The payer's history, live updates and data
/// export show the entry without a counterpart (`counterpart_hidden`), and
/// so does the refund of such a transfer; say in `memo` what was paid (the
/// channel, the stream). The recipient sees the payer as usual.
#[allow(clippy::too_many_arguments)]
pub async fn transfer_to_hidden_recipient(
    core: &Core,
    from_user: Uuid,
    to_user: Uuid,
    amount: i64,
    fee_percent: u32,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
) -> AppResult<TransferReceipt> {
    transfer_inner(core, from_user, to_user, amount, fee_percent, reason, idempotency_key, memo, true).await
}

#[allow(clippy::too_many_arguments)]
async fn transfer_inner(
    core: &Core,
    from_user: Uuid,
    to_user: Uuid,
    amount: i64,
    fee_percent: u32,
    reason: &str,
    idempotency_key: &str,
    memo: serde_json::Value,
    hide_recipient: bool,
) -> AppResult<TransferReceipt> {
    let transfer = ledger_tx::Transfer {
        from: from_user,
        to: to_user,
        amount,
        fee_percent,
        reason,
        key: idempotency_key,
        memo: &memo,
        hide_recipient,
    };
    transfer.check()?;
    let ceiling = ledger_tx::spending_ceiling(core, from_user).await?;
    let mut tx = core.db.begin().await?;
    // A transfer gives up rather than wait long on a lock or a statement:
    // callers that hand the same payment to a retry (stamp purchases) rely
    // on a transfer having ended within a known time.
    for limit in TRANSFER_TIME_BOUND {
        sqlx::query(limit).execute(&mut *tx).await?;
    }
    let receipt = ledger_tx::transfer(&mut tx, transfer, ceiling).await?;
    if receipt.applied {
        tx.commit().await?;
    }
    Ok(receipt)
}

/// Reverses a spend or transfer. Idempotent: refunding twice is a no-op.
/// Fails with `REFUND_IMPOSSIBLE` when the recipient already used the
/// earnings, or when either side's account was deleted.
pub async fn refund(core: &Core, entry_id: Uuid, reason: &str) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    ledger_tx::refund(&mut tx, entry_id, reason).await?;
    tx.commit().await?;
    Ok(())
}
