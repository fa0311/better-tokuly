//! Ledger operations that run inside the caller's transaction.
//!
//! In [`crate::ledger`], which most domains call, each function is its own
//! transaction. Some flows need more than that: a purchase
//! must flip to "completed" in the same transaction that grants its coins, a
//! payout request must exist if and only if its earnings are locked, and a
//! manual adjustment must never exist without its audit row. Another domain's
//! order may be charged if and only if it is delivered (a streak restore, a
//! live gift): it pays with [`spend`] or [`transfer`] and gives back with
//! [`refund_by_key`] or [`refund`]. And a gift may wait for whoever comes for
//! it (one in a drop): [`hold_gift`] takes the coins when it is made,
//! [`give_held`] and [`return_held`] pay them out. The functions
//! here post to the same tables under the same rules — account rows locked,
//! postings that sum to zero, one idempotency key per movement, balances that
//! cannot go negative — but on a transaction the caller owns and commits.
//!
//! **A movement leaves everything or nothing.** Each is a step of its own in the
//! caller's transaction (a savepoint), kept only when coins moved. One that is
//! refused, or was made before, leaves no trace, not even the account row it
//! locked (and made, for a user who had none); the caller's transaction goes on.
//!
//! They also cover the movements [`crate::ledger`] has no operation for:
//!
//! | operation | postings |
//! |---|---|
//! | [`hold_gift`] | giver's `user:coins` → `system:gift_hold` |
//! | [`give_held`] | `system:gift_hold` → taker's `user:earnings` + `system:fees` (a transfer from the giver) |
//! | [`return_held`] | `system:gift_hold` → giver's `user:coins` (a refund of the hold), or `system:forfeited` |
//! | [`hold_payout`] | `user:earnings` → `system:payout_hold` |
//! | [`release_payout`] | `system:payout_hold` → `user:earnings` (a refund of the hold) |
//! | [`settle_payout`] | `system:payout_hold` → `system:paid_out` |
//! | [`adjust`] | `system:adjustments` ↔ `user:coins` / `user:earnings` |
//! | [`close_account`] | `user:coins` + `user:earnings` → `system:forfeited` |
//! | [`unlink_user`] | none: removes a deleted user's ID from entries |
//!
//! Lock order, everywhere in this crate: ledger entry rows (when existing
//! entries are reversed, settled or unlinked) before account rows. A caller from
//! another domain locks its own rows before it calls anything here.
//!
//! The row-level steps (locking, posting, applying) are the ones the base
//! ledger uses, from `postings.rs`.
//!
//! Other domains use [`spend`], [`transfer`] and the refunds here, when what is
//! paid for is a row of theirs that must change with the coins, and
//! [`crate::ledger`] for everything else.
use sqlx::{Connection, Postgres, Transaction};
use tokuly_core::prelude::*;

pub use crate::postings::Account;
use crate::{
    ledger::{self, KeyedEntry, TransferReceipt},
    postings::{
        NewEntry, announce, apply, check_amount, check_key, existing_entry, key_reused, lock_account, post, system,
    },
    spending,
};

/// Bounds the transaction of a [`transfer`] or [`spend`]: from here on it waits
/// for no lock longer than 5 seconds, and no statement runs longer than 10.
/// With its dozen-odd statements a movement is over within about two minutes
/// whatever happens, and requests that queue up do not keep every connection.
/// Call it right after the transaction began.
pub async fn bound(tx: &mut Transaction<'_, Postgres>) -> AppResult<()> {
    for limit in ["SET LOCAL lock_timeout = '5s'", "SET LOCAL statement_timeout = '10s'"] {
        sqlx::query(limit).execute(&mut **tx).await?;
    }
    Ok(())
}

/// Outcome of a posting attempt.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Posted {
    pub entry_id: Uuid,
    /// False when the idempotency key was used before: nothing moved now.
    pub applied: bool,
}

/// What to answer when `key` was used before: the original entry, not
/// applied again — or `IDEMPOTENCY_KEY_REUSED` when it was another movement.
async fn replay_of(
    tx: &mut Transaction<'_, Postgres>,
    key: &str,
    kind: &str,
    from: Option<Uuid>,
    to: Option<Uuid>,
    amount: i64,
) -> AppResult<Option<Posted>> {
    match existing_entry(tx, key).await? {
        Some(existing) => {
            Ok(Some(Posted { entry_id: existing.retry_of(kind, from, to, amount)?.entry_id, applied: false }))
        }
        None => Ok(None),
    }
}

/// What to answer when `key` was used before for a grant into `account`:
/// the original entry, not applied again — or `IDEMPOTENCY_KEY_REUSED` when
/// that entry was another movement. The two grants share kind, payer,
/// recipient and amount shape, so the posting account is what tells them apart.
async fn replay_grant(
    tx: &mut Transaction<'_, Postgres>,
    key: &str,
    user_id: Uuid,
    amount: i64,
    account: Account,
) -> AppResult<Option<Posted>> {
    let Some(existing) = existing_entry(tx, key).await? else { return Ok(None) };
    let existing = existing.retry_of("grant", None, Some(user_id), amount)?;
    let same_account: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM wallet_postings WHERE entry_id = $1 AND account = $2 AND delta = $3)",
    )
    .bind(existing.entry_id)
    .bind(account.of(user_id))
    .bind(amount)
    .fetch_one(&mut **tx)
    .await?;
    if !same_account {
        return Err(key_reused());
    }
    Ok(Some(Posted { entry_id: existing.entry_id, applied: false }))
}

/// Issues new spendable coins to a user as part of the caller's transaction.
/// [`crate::ledger::grant`] is this same operation committed on its own.
pub async fn grant(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    key: &str,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    check_amount(amount)?;
    check_key(key)?;
    let mut step = tx.begin().await?;
    let tx = &mut step;
    lock_account(tx, user_id).await?;
    if let Some(replay) = replay_grant(tx, key, user_id, amount, Account::Coins).await? {
        return Ok(replay);
    }
    let postings = [(system::ISSUED.to_owned(), -amount), (Account::Coins.of(user_id), amount)];
    let entry =
        NewEntry { kind: "grant", reason, key, from: None, to: Some(user_id), amount, fee: 0, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let after = apply(tx, user_id, amount, 0).await?;
    announce(tx, user_id, after, entry_id, reason).await?;
    step.commit().await?;
    Ok(Posted { entry_id, applied: true })
}

/// Issues new coins straight to a user's earnings as part of the caller's
/// transaction. [`crate::ledger::grant_earnings`] is this same operation
/// committed on its own.
pub async fn grant_earnings(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    key: &str,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    check_amount(amount)?;
    check_key(key)?;
    let mut step = tx.begin().await?;
    let tx = &mut step;
    lock_account(tx, user_id).await?;
    if let Some(replay) = replay_grant(tx, key, user_id, amount, Account::Earnings).await? {
        return Ok(replay);
    }
    let postings = [(system::ISSUED.to_owned(), -amount), (Account::Earnings.of(user_id), amount)];
    let entry =
        NewEntry { kind: "grant", reason, key, from: None, to: Some(user_id), amount, fee: 0, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let after = apply(tx, user_id, 0, amount).await?;
    announce(tx, user_id, after, entry_id, reason).await?;
    step.commit().await?;
    Ok(Posted { entry_id, applied: true })
}

/// Takes coins from a user for something the platform sells, as part of the
/// caller's transaction. [`crate::ledger::spend`] is this same operation
/// committed on its own.
pub async fn spend(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    amount: i64,
    reason: &str,
    key: &str,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    check_amount(amount)?;
    check_key(key)?;
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let before = lock_account(tx, user_id).await?;
    if let Some(replay) = replay_of(tx, key, "spend", Some(user_id), None, amount).await? {
        return Ok(replay);
    }
    ensure!(before.coins >= amount, precondition, "INSUFFICIENT_COINS", "not enough coins");
    let postings = [(Account::Coins.of(user_id), -amount), (system::SPENT.to_owned(), amount)];
    let entry =
        NewEntry { kind: "spend", reason, key, from: Some(user_id), to: None, amount, fee: 0, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let after = apply(tx, user_id, -amount, 0).await?;
    announce(tx, user_id, after, entry_id, reason).await?;
    step.commit().await?;
    Ok(Posted { entry_id, applied: true })
}

/// Which party of a transfer the other one is not told of. Whoever moves the
/// coins says it, and the entry keeps it: the other party's history, live
/// updates, inbox and data export show the entry without a counterpart
/// (`counterpart_hidden`), and so does its refund. Say in `memo` what was paid
/// for. Staff see both parties.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Hides {
    /// Both are told who the other is.
    Nobody,
    /// The recipient is told who paid (that is the point of a gift), the payer
    /// not whose account it went to: a gift to a channel pays the channel's
    /// owner, and a channel does not reveal who is behind it.
    Recipient,
    /// The payer knows whom they pay, the recipient does not learn who paid:
    /// who buys something from a creator is not the creator's to know.
    Payer,
}

/// The platform's fee of `amount` coins at `percent` (0-100). Every fee is
/// worked out here. It is rounded up: rounded down, an amount small enough
/// would carry none, and a price cut into such amounts neither.
pub fn fee_of(amount: i64, percent: u32) -> i64 {
    (amount * i64::from(percent) + 99) / 100
}

/// The least amount of which anything is left after the fee; 1 where the fee
/// is all of it, and nothing ever is.
pub fn least_with_fee(percent: u32) -> i64 {
    match 100 - i64::from(percent) {
        ..=0 => 1,
        kept => (100 + kept - 1) / kept,
    }
}

/// Coins of one user that become the earnings of another, minus the platform
/// fee: what [`transfer`] moves.
#[derive(Debug, Clone, Copy)]
pub struct Transfer<'a> {
    pub from: Uuid,
    pub to: Uuid,
    pub amount: i64,
    /// 0-100, of `amount` ([`fee_of`]).
    pub fee_percent: u32,
    pub reason: &'a str,
    pub key: &'a str,
    pub memo: &'a serde_json::Value,
    pub hides: Hides,
}

impl Transfer<'_> {
    /// Refuses what no balance could make possible, before anything is asked of the database.
    pub(crate) fn check(&self) -> AppResult<()> {
        check_amount(self.amount)?;
        check_key(self.key)?;
        ensure!(self.from != self.to, invalid, "SELF_TRANSFER", "you cannot send coins to yourself");
        ensure!(self.fee_percent <= 100, invalid, "FEE_INVALID", "fee must be 0-100 percent");
        Ok(())
    }
}

/// The most a payer may spend this month because of their age, which
/// [`transfer`] holds them to ([`spending_ceiling`]).
#[derive(Debug, Clone, Copy)]
pub struct SpendingCeiling(Option<i64>);

/// The ceiling of `payer` today. It reads on the pool: ask before the
/// transaction of the [`transfer`] opens.
pub async fn spending_ceiling(core: &Core, payer: Uuid) -> AppResult<SpendingCeiling> {
    Ok(SpendingCeiling(spending::ceiling_for(core, payer).await?))
}

/// Moves coins between users as part of the caller's transaction, with the
/// failures of [`crate::ledger::transfer`], which is this same operation
/// committed on its own. `ceiling` is the payer's.
pub async fn transfer(
    tx: &mut Transaction<'_, Postgres>,
    transfer: Transfer<'_>,
    ceiling: SpendingCeiling,
) -> AppResult<TransferReceipt> {
    transfer.check()?;
    let Transfer { from, to, amount, fee_percent, reason, key, memo, hides } = transfer;
    let fee = fee_of(amount, fee_percent);
    let net = amount - fee;
    // Lock both accounts in a stable order so opposite transfers cannot deadlock.
    let (first, second) = if from < to { (from, to) } else { (to, from) };
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let first_balance = lock_account(tx, first).await?;
    let second_balance = lock_account(tx, second).await?;
    if let Some(existing) = existing_entry(tx, key).await? {
        // What the original moved, even if the fee setting changed since.
        let existing = existing.retry_of("transfer", Some(from), Some(to), amount)?;
        return Ok(TransferReceipt {
            entry_id: existing.entry_id,
            fee: existing.fee,
            net: existing.amount - existing.fee,
            applied: false,
        });
    }
    let payer = if first == from { first_balance } else { second_balance };
    ensure!(payer.coins >= amount, precondition, "INSUFFICIENT_COINS", "not enough coins");
    spending::check(tx, from, ceiling.0, amount).await?;
    let postings =
        [(Account::Coins.of(from), -amount), (Account::Earnings.of(to), net), (system::FEES.to_owned(), fee)];
    let entry =
        NewEntry { kind: "transfer", reason, key, from: Some(from), to: Some(to), amount, fee, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let hidden = match hides {
        Hides::Nobody => None,
        Hides::Recipient => Some(to),
        Hides::Payer => Some(from),
    };
    if let Some(hidden) = hidden {
        sqlx::query("UPDATE wallet_entries SET hidden_user_id = $2 WHERE id = $1")
            .bind(entry_id)
            .bind(hidden)
            .execute(&mut **tx)
            .await?;
    }
    let payer_after = apply(tx, from, -amount, 0).await?;
    let recipient_after = apply(tx, to, 0, net).await?;
    announce(tx, from, payer_after, entry_id, reason).await?;
    announce(tx, to, recipient_after, entry_id, reason).await?;
    step.commit().await?;
    Ok(TransferReceipt { entry_id, fee, net, applied: true })
}

/// Takes the coins of a gift that is for whoever comes for it: they leave the
/// giver's coins now and wait in `system:gift_hold` until they are given
/// ([`give_held`]) or returned ([`return_held`]). It is the giver's spending, all
/// of it, from now on: refused like a [`transfer`], with `INSUFFICIENT_COINS` or
/// `SPENDING_LIMIT_REACHED`. `ceiling` is the giver's.
pub async fn hold_gift(
    tx: &mut Transaction<'_, Postgres>,
    from: Uuid,
    amount: i64,
    reason: &str,
    key: &str,
    memo: &serde_json::Value,
    ceiling: SpendingCeiling,
) -> AppResult<Posted> {
    check_amount(amount)?;
    check_key(key)?;
    let before = lock_account(tx, from).await?;
    if let Some(replay) = replay_of(tx, key, "gift_hold", Some(from), None, amount).await? {
        return Ok(replay);
    }
    ensure!(before.coins >= amount, precondition, "INSUFFICIENT_COINS", "not enough coins");
    spending::check(tx, from, ceiling.0, amount).await?;
    let postings = [(Account::Coins.of(from), -amount), (system::GIFT_HOLD.to_owned(), amount)];
    let entry =
        NewEntry { kind: "gift_hold", reason, key, from: Some(from), to: None, amount, fee: 0, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let after = apply(tx, from, -amount, 0).await?;
    announce(tx, from, after, entry_id, reason).await?;
    Ok(Posted { entry_id, applied: true })
}

/// A held gift, locked for the rest of the transaction.
struct GiftHold {
    /// `None` once the giver's account was erased.
    from: Option<Uuid>,
    /// What was neither given nor returned yet.
    rest: i64,
    memo: serde_json::Value,
}

async fn lock_gift(tx: &mut Transaction<'_, Postgres>, hold_id: Uuid) -> AppResult<GiftHold> {
    let row: Option<(String, Option<Uuid>, i64, serde_json::Value)> =
        sqlx::query_as("SELECT kind, from_user_id, amount, memo FROM wallet_entries WHERE id = $1 FOR UPDATE")
            .bind(hold_id)
            .fetch_optional(&mut **tx)
            .await?;
    let (kind, from, amount, memo) = row.or_not_found("ENTRY_NOT_FOUND", "ledger entry not found")?;
    ensure!(kind == "gift_hold", precondition, "NOT_A_GIFT_HOLD", "this ledger entry does not hold a gift");
    // A statement of its own, after the lock: it sees what whoever held it before has paid out.
    let paid: i64 =
        sqlx::query_scalar("SELECT COALESCE(sum(amount), 0)::bigint FROM wallet_entries WHERE hold_id = $1")
            .bind(hold_id)
            .fetch_one(&mut **tx)
            .await?;
    // The giver is gone from the moment identity erased them, whether or not the wallet has heard of it.
    let from = match from {
        Some(user_id) => {
            sqlx::query_scalar("SELECT id FROM users WHERE id = $1 AND deleted_at IS NULL")
                .bind(user_id)
                .fetch_optional(&mut **tx)
                .await?
        }
        None => None,
    };
    Ok(GiftHold { from, rest: amount - paid, memo })
}

async fn paid_from(tx: &mut Transaction<'_, Postgres>, entry_id: Uuid, hold_id: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE wallet_entries SET hold_id = $2 WHERE id = $1")
        .bind(entry_id)
        .bind(hold_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Gives `amount` of a held gift to `to`: their earnings, minus the platform's
/// `fee` in it, as a transfer from the giver with the memo of the hold. Both are told
/// who the other is. It is no spending of the giver's: the hold was.
///
/// Never more than is left of it (`GIFT_HOLD_EMPTY`), and nothing of a giver who
/// is gone (`ACCOUNT_CLOSED`): that goes to [`return_held`].
pub async fn give_held(
    tx: &mut Transaction<'_, Postgres>,
    hold_id: Uuid,
    to: Uuid,
    amount: i64,
    fee: i64,
    reason: &str,
    key: &str,
) -> AppResult<TransferReceipt> {
    check_amount(amount)?;
    check_key(key)?;
    ensure!((0..=amount).contains(&fee), invalid, "FEE_INVALID", "the fee is a part of what is given");
    let hold = lock_gift(tx, hold_id).await?;
    let from =
        hold.from.ok_or_else(|| AppError::precondition(ledger::ACCOUNT_CLOSED, "the giver's account was deleted"))?;
    ensure!(from != to, invalid, "SELF_TRANSFER", "you cannot send coins to yourself");
    lock_account(tx, to).await?;
    if let Some(existing) = existing_entry(tx, key).await? {
        let existing = existing.retry_of("transfer", Some(from), Some(to), amount)?;
        return Ok(TransferReceipt {
            entry_id: existing.entry_id,
            fee: existing.fee,
            net: existing.amount - existing.fee,
            applied: false,
        });
    }
    ensure!(hold.rest >= amount, precondition, "GIFT_HOLD_EMPTY", "less than that is left of this gift");
    let net = amount - fee;
    let mut postings = vec![(system::GIFT_HOLD.to_owned(), -amount)];
    postings.extend([(Account::Earnings.of(to), net), (system::FEES.to_owned(), fee)].into_iter().filter(|p| p.1 > 0));
    let entry = NewEntry {
        kind: "transfer",
        reason,
        key,
        from: Some(from),
        to: Some(to),
        amount,
        fee,
        refund_of: None,
        memo: &hold.memo,
    };
    let entry_id = post(tx, entry, &postings).await?;
    paid_from(tx, entry_id, hold_id).await?;
    let after = apply(tx, to, 0, net).await?;
    announce(tx, to, after, entry_id, reason).await?;
    Ok(TransferReceipt { entry_id, fee, net, applied: true })
}

/// Returns what is left of a held gift to its giver's coins, with the memo of
/// the hold; to nobody (`system:forfeited`) when their account was erased. It is
/// no spending of theirs any more. Idempotent: `None` when nothing was left.
///
/// They are notified of it, unless `reason` ends in `.withdrawn`: they took the
/// gift back themselves.
pub async fn return_held(tx: &mut Transaction<'_, Postgres>, hold_id: Uuid, reason: &str) -> AppResult<Option<Uuid>> {
    let GiftHold { from, rest, memo } = lock_gift(tx, hold_id).await?;
    if rest == 0 {
        return Ok(None);
    }
    let key = format!("refund:{hold_id}");
    let entry = NewEntry {
        kind: "refund",
        reason,
        key: &key,
        from: None,
        to: from,
        amount: rest,
        fee: 0,
        refund_of: Some(hold_id),
        memo: &memo,
    };
    let entry_id = match from {
        Some(user_id) => {
            lock_account(tx, user_id).await?;
            let postings = [(system::GIFT_HOLD.to_owned(), -rest), (Account::Coins.of(user_id), rest)];
            let entry_id = post(tx, entry, &postings).await?;
            let after = apply(tx, user_id, rest, 0).await?;
            announce(tx, user_id, after, entry_id, reason).await?;
            entry_id
        }
        None => {
            let postings = [(system::GIFT_HOLD.to_owned(), -rest), (system::FORFEITED.to_owned(), rest)];
            post(tx, entry, &postings).await?
        }
    };
    paid_from(tx, entry_id, hold_id).await?;
    // Reversed is only what came back whole.
    sqlx::query("UPDATE wallet_entries SET refunded_at = now() WHERE id = $1 AND amount = $2")
        .bind(hold_id)
        .bind(rest)
        .execute(&mut **tx)
        .await?;
    Ok(Some(entry_id))
}

/// The gifts of `user_id` of which something is held still.
pub(crate) async fn open_gifts(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT h.id FROM wallet_entries h WHERE h.from_user_id = $1 AND h.kind = 'gift_hold'
           AND h.amount > (SELECT COALESCE(sum(paid.amount), 0) FROM wallet_entries paid WHERE paid.hold_id = h.id)
         ORDER BY h.id",
    )
    .bind(user_id)
    .fetch_all(&mut **tx)
    .await?)
}

/// The movement made under `key`, if one was, for a caller that holds the row
/// the key is made of: whoever moves coins under the key holds it too, so
/// "none" stays true until the caller lets go.
pub async fn find_by_key(tx: &mut Transaction<'_, Postgres>, key: &str) -> AppResult<Option<KeyedEntry>> {
    ledger::keyed_entry(&mut **tx, key).await
}

/// Reverses the spend or transfer made under `key`, if there was one and it
/// was not reversed yet, as part of the caller's transaction. The caller
/// holds the row the key is made of, and every spend under the key is made
/// by someone holding it: otherwise one could still be on its way unseen.
pub async fn refund_by_key(tx: &mut Transaction<'_, Postgres>, key: &str, reason: &str) -> AppResult<()> {
    match existing_entry(tx, key).await? {
        Some(existing) => refund(tx, existing.entry_id, reason).await,
        None => Ok(()),
    }
}

/// Reverses a spend or transfer as part of the caller's transaction, with the
/// failures of [`crate::ledger::refund`], which is this same operation
/// committed on its own. The refund says what it gives back: it carries the
/// memo of the entry it reverses.
pub async fn refund(tx: &mut Transaction<'_, Postgres>, entry_id: Uuid, reason: &str) -> AppResult<()> {
    refund_inner(tx, entry_id, reason).await.map_err(|e| {
        // Coins cannot go back to, or be taken back from, a deleted account.
        if e.reason == ledger::ACCOUNT_CLOSED {
            AppError::precondition("REFUND_IMPOSSIBLE", "an account of this movement was deleted")
        } else {
            e
        }
    })
}

async fn refund_inner(tx: &mut Transaction<'_, Postgres>, entry_id: Uuid, reason: &str) -> AppResult<()> {
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let row: Option<(String, Option<Uuid>, Option<Uuid>, i64, i64, bool, serde_json::Value)> = sqlx::query_as(
        "SELECT kind, from_user_id, to_user_id, amount, fee, refunded_at IS NOT NULL, memo FROM wallet_entries WHERE id = $1 FOR UPDATE",
    )
    .bind(entry_id)
    .fetch_optional(&mut **tx)
    .await?;
    let (kind, from, to, amount, fee, refunded, memo) =
        row.or_not_found("ENTRY_NOT_FOUND", "ledger entry not found")?;
    if refunded {
        return Ok(());
    }
    let payer = from.or_not_found("REFUND_IMPOSSIBLE", "the payer no longer exists")?;
    let key = format!("refund:{entry_id}");
    let refund_id = match kind.as_str() {
        "spend" => {
            lock_account(tx, payer).await?;
            let postings = [(system::SPENT.to_owned(), -amount), (Account::Coins.of(payer), amount)];
            let entry = NewEntry {
                kind: "refund",
                reason,
                key: &key,
                from: None,
                to: Some(payer),
                amount,
                fee: 0,
                refund_of: Some(entry_id),
                memo: &memo,
            };
            let id = post(tx, entry, &postings).await?;
            let after = apply(tx, payer, amount, 0).await?;
            announce(tx, payer, after, id, reason).await?;
            id
        }
        "transfer" => {
            let recipient = to.or_not_found("REFUND_IMPOSSIBLE", "the recipient no longer exists")?;
            let net = amount - fee;
            let (first, second) = if payer < recipient { (payer, recipient) } else { (recipient, payer) };
            let first_balance = lock_account(tx, first).await?;
            let second_balance = lock_account(tx, second).await?;
            let recipient_balance = if first == recipient { first_balance } else { second_balance };
            ensure!(
                recipient_balance.earnings >= net,
                precondition,
                "REFUND_IMPOSSIBLE",
                "the recipient already withdrew these earnings"
            );
            let postings = [
                (Account::Earnings.of(recipient), -net),
                (Account::Coins.of(payer), amount),
                (system::FEES.to_owned(), -fee),
            ];
            let entry = NewEntry {
                kind: "refund",
                reason,
                key: &key,
                from: Some(recipient),
                to: Some(payer),
                amount,
                fee: 0,
                refund_of: Some(entry_id),
                memo: &memo,
            };
            let id = post(tx, entry, &postings).await?;
            let payer_after = apply(tx, payer, amount, 0).await?;
            let recipient_after = apply(tx, recipient, 0, -net).await?;
            announce(tx, payer, payer_after, id, reason).await?;
            announce(tx, recipient, recipient_after, id, reason).await?;
            id
        }
        _ => bail!(precondition, "REFUND_IMPOSSIBLE", "only spends and transfers can be refunded"),
    };
    // The refund keeps the same account hidden as the entry it reverses.
    sqlx::query("UPDATE wallet_entries SET hidden_user_id = (SELECT hidden_user_id FROM wallet_entries WHERE id = $1) WHERE id = $2")
        .bind(entry_id)
        .bind(refund_id)
        .execute(&mut **tx)
        .await?;
    sqlx::query("UPDATE wallet_entries SET refunded_at = now() WHERE id = $1")
        .bind(entry_id)
        .execute(&mut **tx)
        .await?;
    step.commit().await?;
    tracing::info!(%entry_id, %refund_id, "ledger entry refunded");
    Ok(())
}

/// Locks `amount` of a user's earnings for a payout request: the coins leave
/// the earnings balance and wait in `system:payout_hold` until the request is
/// settled ([`settle_payout`]) or returned ([`release_payout`]).
/// Fails with `INSUFFICIENT_EARNINGS` when the user has not earned that much.
pub async fn hold_payout(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    amount: i64,
    key: &str,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    check_amount(amount)?;
    check_key(key)?;
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let before = lock_account(tx, user_id).await?;
    if let Some(replay) = replay_of(tx, key, "payout", Some(user_id), None, amount).await? {
        return Ok(replay);
    }
    ensure!(before.earnings >= amount, precondition, "INSUFFICIENT_EARNINGS", "not enough earnings");
    let postings = [(Account::Earnings.of(user_id), -amount), (system::PAYOUT_HOLD.to_owned(), amount)];
    let entry = NewEntry {
        kind: "payout",
        reason: "payout",
        key,
        from: Some(user_id),
        to: None,
        amount,
        fee: 0,
        refund_of: None,
        memo,
    };
    let entry_id = post(tx, entry, &postings).await?;
    let after = apply(tx, user_id, 0, -amount).await?;
    announce(tx, user_id, after, entry_id, "payout").await?;
    step.commit().await?;
    Ok(Posted { entry_id, applied: true })
}

/// A payout hold, locked for the rest of the transaction.
struct Hold {
    user_id: Option<Uuid>,
    amount: i64,
    returned: bool,
    memo: serde_json::Value,
}

async fn lock_hold(tx: &mut Transaction<'_, Postgres>, hold_entry_id: Uuid) -> AppResult<Hold> {
    let row: Option<(String, Option<Uuid>, i64, bool, serde_json::Value)> = sqlx::query_as(
        "SELECT kind, from_user_id, amount, refunded_at IS NOT NULL, memo FROM wallet_entries WHERE id = $1 FOR UPDATE",
    )
    .bind(hold_entry_id)
    .fetch_optional(&mut **tx)
    .await?;
    let (kind, user_id, amount, returned, memo) = row.or_not_found("ENTRY_NOT_FOUND", "ledger entry not found")?;
    ensure!(kind == "payout", precondition, "NOT_A_PAYOUT_HOLD", "this ledger entry is not a payout hold");
    Ok(Hold { user_id, amount, returned, memo })
}

fn settlement_key(hold_entry_id: Uuid) -> String {
    format!("payout.settled:{hold_entry_id}")
}

/// Returns a payout hold to the user's earnings (the request was rejected or
/// cancelled), with the memo of the hold. `reason` names why, e.g. `payout.rejected`. Idempotent:
/// returning twice is a no-op (`None`). Fails with `PAYOUT_ALREADY_SETTLED`
/// once the payout was paid.
///
/// When the hold was unlinked from its user ([`unlink_user`]: the account is
/// being deleted) the coins cannot go back to anyone and are forfeited
/// instead, so the hold account still empties.
pub async fn release_payout(
    tx: &mut Transaction<'_, Postgres>,
    hold_entry_id: Uuid,
    reason: &str,
) -> AppResult<Option<Uuid>> {
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let hold = lock_hold(tx, hold_entry_id).await?;
    if hold.returned {
        return Ok(None);
    }
    let settled = existing_entry(tx, &settlement_key(hold_entry_id)).await?.is_some();
    ensure!(!settled, precondition, "PAYOUT_ALREADY_SETTLED", "this payout was already paid");
    let key = format!("refund:{hold_entry_id}");
    let entry = NewEntry {
        kind: "refund",
        reason,
        key: &key,
        from: None,
        to: hold.user_id,
        amount: hold.amount,
        fee: 0,
        refund_of: Some(hold_entry_id),
        memo: &hold.memo,
    };
    let refund_id = match hold.user_id {
        Some(user_id) => {
            lock_account(tx, user_id).await?;
            let postings =
                [(system::PAYOUT_HOLD.to_owned(), -hold.amount), (Account::Earnings.of(user_id), hold.amount)];
            let refund_id = post(tx, entry, &postings).await?;
            let after = apply(tx, user_id, 0, hold.amount).await?;
            announce(tx, user_id, after, refund_id, reason).await?;
            refund_id
        }
        None => {
            let postings =
                [(system::PAYOUT_HOLD.to_owned(), -hold.amount), (system::FORFEITED.to_owned(), hold.amount)];
            post(tx, entry, &postings).await?
        }
    };
    sqlx::query("UPDATE wallet_entries SET refunded_at = now() WHERE id = $1")
        .bind(hold_entry_id)
        .execute(&mut **tx)
        .await?;
    step.commit().await?;
    Ok(Some(refund_id))
}

/// Records that a payout hold was paid out as money: the coins move from
/// `system:payout_hold` to `system:paid_out` and are gone for good. No user
/// balance changes (the hold already took the coins), so the settlement entry
/// names no user and stays out of ledger histories. Idempotent per hold.
/// Fails with `PAYOUT_ALREADY_RETURNED` when the hold went back to the user.
pub async fn settle_payout(
    tx: &mut Transaction<'_, Postgres>,
    hold_entry_id: Uuid,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    let hold = lock_hold(tx, hold_entry_id).await?;
    ensure!(
        !hold.returned,
        precondition,
        "PAYOUT_ALREADY_RETURNED",
        "this payout hold was already returned to the user"
    );
    let key = settlement_key(hold_entry_id);
    if let Some(replay) = replay_of(tx, &key, "payout_settlement", None, None, hold.amount).await? {
        return Ok(replay);
    }
    let postings = [(system::PAYOUT_HOLD.to_owned(), -hold.amount), (system::PAID_OUT.to_owned(), hold.amount)];
    let entry = NewEntry {
        kind: "payout_settlement",
        reason: "payout.paid",
        key: &key,
        from: None,
        to: None,
        amount: hold.amount,
        fee: 0,
        refund_of: None,
        memo,
    };
    let entry_id = post(tx, entry, &postings).await?;
    Ok(Posted { entry_id, applied: true })
}

/// A manual correction by an admin: adds (`delta > 0`) or removes
/// (`delta < 0`) coins on one of a user's balances, against
/// `system:adjustments`. Fails with `INSUFFICIENT_COINS` /
/// `INSUFFICIENT_EARNINGS` when a removal would push the balance below zero.
pub async fn adjust(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    account: Account,
    delta: i64,
    key: &str,
    memo: &serde_json::Value,
) -> AppResult<Posted> {
    ensure!(delta != 0 && delta != i64::MIN, invalid, "AMOUNT_INVALID", "an adjustment cannot be zero");
    let amount = delta.abs();
    check_amount(amount)?;
    check_key(key)?;
    let mut step = tx.begin().await?;
    let tx = &mut step;
    let before = lock_account(tx, user_id).await?;
    let (from, to) = if delta > 0 { (None, Some(user_id)) } else { (Some(user_id), None) };
    if let Some(replay) = replay_of(tx, key, "adjustment", from, to, amount).await? {
        return Ok(replay);
    }
    let user_account = account.of(user_id);
    let postings = if delta > 0 {
        [(system::ADJUSTMENTS.to_owned(), -amount), (user_account, amount)]
    } else {
        match account {
            Account::Coins => ensure!(before.coins >= amount, precondition, "INSUFFICIENT_COINS", "not enough coins"),
            Account::Earnings => {
                ensure!(before.earnings >= amount, precondition, "INSUFFICIENT_EARNINGS", "not enough earnings")
            }
        }
        [(user_account, -amount), (system::ADJUSTMENTS.to_owned(), amount)]
    };
    let entry =
        NewEntry { kind: "adjustment", reason: "adjustment", key, from, to, amount, fee: 0, refund_of: None, memo };
    let entry_id = post(tx, entry, &postings).await?;
    let after = match account {
        Account::Coins => apply(tx, user_id, delta, 0).await?,
        Account::Earnings => apply(tx, user_id, 0, delta).await?,
    };
    announce(tx, user_id, after, entry_id, "adjustment").await?;
    step.commit().await?;
    Ok(Posted { entry_id, applied: true })
}

/// `wallet_entries.hidden_user_id` of an entry whose hidden party was
/// deleted: still hidden from the other party, no longer naming anyone.
pub const UNLINKED_HIDDEN_PARTY: Uuid = Uuid::nil();

/// Unlinks a deleted user from every ledger entry, doing by hand what the
/// schema's `ON DELETE SET NULL` would do if the user row were removed. The
/// entries stay for accounting but no longer say whose they were;
/// counterparts still see their side of a transfer, without a name.
///
/// Takes entry-row locks, so it must run before anything in the same
/// transaction locks an account row (see the lock order in the module docs).
pub async fn unlink_user(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    // A hidden party is always one of the entry's two users, so this finds every entry that names the user as hidden.
    // The mark stays, unlinked: the other side's line must read as before, or it would tell them the account behind
    // it was just deleted.
    sqlx::query("UPDATE wallet_entries SET hidden_user_id = $2 WHERE hidden_user_id = $1 AND (from_user_id = $1 OR to_user_id = $1)")
        .bind(user_id)
        .bind(UNLINKED_HIDDEN_PARTY)
        .execute(&mut **tx)
        .await?;
    sqlx::query("UPDATE wallet_entries SET from_user_id = NULL WHERE from_user_id = $1")
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
    sqlx::query("UPDATE wallet_entries SET to_user_id = NULL WHERE to_user_id = $1")
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Closes the account of a deleted user: whatever is left on both balances
/// is forfeited to `system:forfeited` with a closing entry (so the postings
/// of the account sum to zero) and the account row is deleted, as the
/// schema's `ON DELETE CASCADE` would. The closing entry is written already
/// unlinked from the user.
///
/// Returns the closing entry, if one was needed. Safe to repeat: a second
/// call finds no account to close.
pub async fn close_account(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<Option<Uuid>> {
    let row: Option<(i64, i64)> =
        sqlx::query_as("SELECT coins, earnings FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
            .bind(user_id)
            .fetch_optional(&mut **tx)
            .await?;
    let Some((coins, earnings)) = row else { return Ok(None) };
    let mut closing_entry = None;
    let total = coins + earnings;
    if total > 0 {
        let mut postings = vec![(system::FORFEITED.to_owned(), total)];
        if coins > 0 {
            postings.push((Account::Coins.of(user_id), -coins));
        }
        if earnings > 0 {
            postings.push((Account::Earnings.of(user_id), -earnings));
        }
        // The account row is deleted below, and that is what makes a repeat
        // harmless; the key only has to be unique.
        let key = format!("closure:{}", new_id());
        let memo = serde_json::json!({ "coins": coins, "earnings": earnings });
        let entry = NewEntry {
            kind: "closure",
            reason: "account.deleted",
            key: &key,
            from: None,
            to: None,
            amount: total,
            fee: 0,
            refund_of: None,
            memo: &memo,
        };
        closing_entry = Some(post(tx, entry, &postings).await?);
    }
    sqlx::query("DELETE FROM wallet_accounts WHERE user_id = $1").bind(user_id).execute(&mut **tx).await?;
    Ok(closing_entry)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_fee_is_rounded_up() {
        assert_eq!([1, 2, 3, 4, 10, 15, 100].map(|amount| fee_of(amount, 30)), [1, 1, 1, 2, 3, 5, 30]);
        assert_eq!((fee_of(7, 0), fee_of(7, 100), fee_of(100_000_000, 30)), (0, 7, 30_000_000));
        // Cut into parts, an amount never carries less.
        for percent in 0..=100 {
            for part in 1..=20 {
                assert!(fee_of(part, percent) * 12 >= fee_of(part * 12, percent), "{part} at {percent}");
            }
        }
    }

    #[test]
    fn of_the_least_amount_something_is_left() {
        assert_eq!([0, 1, 30, 50, 51, 99, 100].map(least_with_fee), [1, 2, 2, 2, 3, 100, 1]);
        for percent in 0..100 {
            let least = least_with_fee(percent);
            assert!(least - fee_of(least, percent) > 0, "{percent}");
            assert_eq!(least - 1, fee_of(least - 1, percent), "{percent}");
        }
    }
}
