//! The transactional ledger operations against a real database: atomicity
//! with the caller's transaction, idempotency, balances that cannot go
//! negative, and postings that always balance.
use crate::common;

use common::*;
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::{
    ledger::{self, Balance},
    ledger_tx::{self, Account},
};
use uuid::Uuid;

fn no_memo() -> serde_json::Value {
    serde_json::json!({})
}

async fn ledger_balance(app: &TestApp, user: &TestUser) -> Balance {
    ledger::balance(&app.core, user.id).await.unwrap()
}

/// A user with `net` coins of earnings.
async fn creator_with_earnings(app: &TestApp, net: i64) -> TestUser {
    let creator = app.user("creator").await;
    earn(app, &creator, net * 10 / 7, "live.gift").await;
    assert_eq!(ledger_balance(app, &creator).await.earnings, net);
    creator
}

/// Takes a payout hold in its own transaction and returns the hold entry.
async fn hold(
    app: &TestApp,
    user: &TestUser,
    amount: i64,
    hold_key: &str,
) -> tokuly_core::AppResult<ledger_tx::Posted> {
    let mut tx = app.core.db.begin().await?;
    let posted = ledger_tx::hold_payout(&mut tx, user.id, amount, hold_key, &no_memo()).await?;
    tx.commit().await?;
    Ok(posted)
}

/// Net postings of `account` within one entry.
async fn posted(app: &TestApp, entry_id: Uuid, account: &str) -> i64 {
    sqlx::query_scalar(
        "SELECT COALESCE(sum(delta), 0)::bigint FROM wallet_postings WHERE entry_id = $1 AND account = $2",
    )
    .bind(entry_id)
    .bind(account)
    .fetch_one(&app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn a_charge_and_its_refund_live_and_die_with_the_callers_transaction() {
    let (app, _) = app().await;
    let user = app.user("charged").await;
    ledger::grant(&app.core, user.id, 100, "test.fund", &key("fund"), no_memo()).await.unwrap();
    let charge = key("charge");

    // Too dear: refused with nothing written, and the caller's transaction goes on.
    let mut tx = app.core.db.begin().await.unwrap();
    let refused = ledger_tx::spend(&mut tx, user.id, 101, "quest.test", &charge, &no_memo()).await.unwrap_err();
    assert_eq!(refused.reason, "INSUFFICIENT_COINS");
    // Nothing was charged under the key, so there is nothing to give back.
    ledger_tx::refund_by_key(&mut tx, &charge, "quest.test.refund").await.unwrap();
    assert!(ledger_tx::spend(&mut tx, user.id, 100, "quest.test", &charge, &no_memo()).await.unwrap().applied);
    tx.rollback().await.unwrap();
    assert_eq!(ledger_balance(&app, &user).await.coins, 100, "the charge went with the transaction");

    let mut tx = app.core.db.begin().await.unwrap();
    let spent = ledger_tx::spend(&mut tx, user.id, 100, "quest.test", &charge, &no_memo()).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(posted(&app, spent.entry_id, "system:spent").await, 100);
    // The same key on either ledger is the same charge.
    let again = ledger::spend(&app.core, user.id, 100, "quest.test", &charge, no_memo()).await.unwrap();
    assert_eq!(again, (spent.entry_id, false));

    let mut tx = app.core.db.begin().await.unwrap();
    ledger_tx::refund_by_key(&mut tx, &charge, "quest.test.refund").await.unwrap();
    tx.rollback().await.unwrap();
    assert_eq!(ledger_balance(&app, &user).await.coins, 0, "the refund went with the transaction");

    for _ in 0..2 {
        let mut tx = app.core.db.begin().await.unwrap();
        ledger_tx::refund_by_key(&mut tx, &charge, "quest.test.refund").await.unwrap();
        tx.commit().await.unwrap();
        assert_eq!(ledger_balance(&app, &user).await.coins, 100, "given back once");
    }
    let mut tx = app.core.db.begin().await.unwrap();
    let undone = ledger_tx::spend(&mut tx, user.id, 100, "quest.test", &charge, &no_memo()).await.unwrap_err();
    assert_eq!(undone.reason, "ENTRY_REFUNDED");
}

#[tokio::test]
async fn a_transfer_lives_and_dies_with_the_callers_transaction() {
    let (app, _) = app().await;
    let (fan, creator) = (app.user("fan").await, app.user("creator").await);
    ledger::grant(&app.core, fan.id, 1_000, "test.fund", &key("fund"), no_memo()).await.unwrap();
    let (gift, memo) = (key("gift"), no_memo());
    let transfer = |amount| ledger_tx::Transfer {
        from: fan.id,
        to: creator.id,
        amount,
        fee_percent: 30,
        reason: "live.gift",
        key: &gift,
        memo: &memo,
        hides: ledger_tx::Hides::Recipient,
    };
    let balances = async || (ledger_balance(&app, &fan).await.coins, ledger_balance(&app, &creator).await.earnings);
    let ceiling = ledger_tx::spending_ceiling(&app.core, fan.id).await.unwrap();

    // Too dear: refused with nothing moved, and the caller's transaction goes on.
    let mut tx = app.core.db.begin().await.unwrap();
    let refused = ledger_tx::transfer(&mut tx, transfer(1_001), ceiling).await.unwrap_err();
    assert_eq!(refused.reason, "INSUFFICIENT_COINS");
    assert_eq!(ledger_tx::find_by_key(&mut tx, &gift).await.unwrap(), None);
    let moved = ledger_tx::transfer(&mut tx, transfer(100), ceiling).await.unwrap();
    assert_eq!((moved.applied, moved.fee, moved.net), (true, 30, 70));
    assert_eq!(ledger_tx::find_by_key(&mut tx, &gift).await.unwrap().unwrap().entry_id, moved.entry_id);
    tx.rollback().await.unwrap();
    assert_eq!(balances().await, (1_000, 0), "the transfer went with the transaction");

    let mut tx = app.core.db.begin().await.unwrap();
    let paid = ledger_tx::transfer(&mut tx, transfer(100), ceiling).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(balances().await, (900, 70));
    // The same key on either ledger is the same transfer.
    let again =
        ledger::transfer(&app.core, fan.id, creator.id, 100, 30, "live.gift", &gift, no_memo(), ledger::Hides::Nobody)
            .await
            .unwrap();
    assert_eq!((again.entry_id, again.applied), (paid.entry_id, false));
    let hidden: Option<Uuid> = sqlx::query_scalar("SELECT hidden_user_id FROM wallet_entries WHERE id = $1")
        .bind(paid.entry_id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert_eq!(hidden, Some(creator.id));

    // The ceiling of a payer under 18 holds here too.
    sqlx::query("UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1")
        .bind(fan.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    ledger::grant(&app.core, fan.id, 100_000, "test.fund", &key("fund"), no_memo()).await.unwrap();
    let ceiling = ledger_tx::spending_ceiling(&app.core, fan.id).await.unwrap();
    let (other, mut tx) = (key("gift"), app.core.db.begin().await.unwrap());
    let over = ledger_tx::Transfer { key: &other, ..transfer(100_000) };
    assert_eq!(ledger_tx::transfer(&mut tx, over, ceiling).await.unwrap_err().reason, "SPENDING_LIMIT_REACHED");
}

#[tokio::test]
async fn a_grant_lives_and_dies_with_the_callers_transaction() {
    let (app, _) = app().await;
    let user = app.user("granted").await;
    let grant_key = key("grant");

    // Rolled back: no coins, no entry, no event.
    let mut tx = app.core.db.begin().await.unwrap();
    let rolled_back = ledger_tx::grant(&mut tx, user.id, 500, "purchase", &grant_key, &no_memo()).await.unwrap();
    assert!(rolled_back.applied);
    tx.rollback().await.unwrap();
    assert_eq!(ledger_balance(&app, &user).await.coins, 0);
    assert!(balance_events(&app, &user).await.is_empty());

    // Committed: coins, a balanced entry and one event.
    let mut tx = app.core.db.begin().await.unwrap();
    let granted = ledger_tx::grant(&mut tx, user.id, 500, "purchase", &grant_key, &no_memo()).await.unwrap();
    tx.commit().await.unwrap();
    assert!(granted.applied);
    assert_eq!(ledger_balance(&app, &user).await.coins, 500);
    assert_eq!(posted(&app, granted.entry_id, "system:issued").await, -500);
    assert_eq!(posted(&app, granted.entry_id, &Account::Coins.of(user.id)).await, 500);
    assert_eq!(balance_events(&app, &user).await.len(), 1);

    // The same key again — through either ledger API — moves nothing.
    let mut tx = app.core.db.begin().await.unwrap();
    let repeated = ledger_tx::grant(&mut tx, user.id, 500, "purchase", &grant_key, &no_memo()).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!((repeated.entry_id, repeated.applied), (granted.entry_id, false));
    assert_eq!(
        ledger::grant(&app.core, user.id, 500, "purchase", &grant_key, no_memo()).await.unwrap(),
        (granted.entry_id, false)
    );
    assert_eq!(ledger_balance(&app, &user).await.coins, 500);

    let mut tx = app.core.db.begin().await.unwrap();
    assert_eq!(
        ledger_tx::grant(&mut tx, user.id, 0, "x", &key("grant"), &no_memo()).await.unwrap_err().reason,
        "AMOUNT_INVALID"
    );
    assert_eq!(
        ledger_tx::grant(&mut tx, user.id, 5, "x", "", &no_memo()).await.unwrap_err().reason,
        "IDEMPOTENCY_KEY_INVALID"
    );
}

#[tokio::test]
async fn an_earnings_grant_posts_to_earnings_once() {
    let (app, _) = app().await;
    let user = app.user("creator").await;
    let grant_key = key("earnings");

    let granted =
        ledger::grant_earnings(&app.core, user.id, 7, "monetization.impressions.video", &grant_key, no_memo())
            .await
            .unwrap();
    assert!(granted.1);
    assert_eq!(ledger_balance(&app, &user).await, Balance { coins: 0, earnings: 7 });
    assert_eq!(posted(&app, granted.0, "system:issued").await, -7);
    assert_eq!(posted(&app, granted.0, &Account::Earnings.of(user.id)).await, 7);
    assert_eq!(posted(&app, granted.0, &Account::Coins.of(user.id)).await, 0);
    assert_eq!(postings_sum(&app).await, 0);
    assert_eq!(balance_events(&app, &user).await.len(), 1);

    // The same key returns the original entry and never grants twice, through
    // either ledger API.
    let mut tx = app.core.db.begin().await.unwrap();
    let repeated =
        ledger_tx::grant_earnings(&mut tx, user.id, 7, "monetization.impressions.video", &grant_key, &no_memo())
            .await
            .unwrap();
    tx.commit().await.unwrap();
    assert_eq!((repeated.entry_id, repeated.applied), (granted.0, false));
    assert_eq!(
        ledger::grant_earnings(&app.core, user.id, 7, "monetization.impressions.video", &grant_key, no_memo())
            .await
            .unwrap(),
        (granted.0, false)
    );
    assert_eq!(ledger_balance(&app, &user).await, Balance { coins: 0, earnings: 7 });
    assert_eq!(balance_events(&app, &user).await.len(), 1);

    // A spendable-coin grant is another movement even when everything else
    // matches; it may not masquerade as this earnings grant.
    let err = ledger::grant(&app.core, user.id, 7, "monetization.impressions.video", &grant_key, no_memo())
        .await
        .unwrap_err();
    assert_eq!(err.reason, "IDEMPOTENCY_KEY_REUSED");
}

#[tokio::test]
async fn a_payout_hold_locks_earnings_until_released() {
    let (app, _) = app().await;
    let creator = creator_with_earnings(&app, 2100).await;
    let hold_key = key("hold");

    let held = hold(&app, &creator, 1500, &hold_key).await.unwrap();
    assert!(held.applied);
    assert_eq!(ledger_balance(&app, &creator).await, Balance { coins: 0, earnings: 600 });
    assert_eq!(posted(&app, held.entry_id, &Account::Earnings.of(creator.id)).await, -1500);
    assert_eq!(posted(&app, held.entry_id, "system:payout_hold").await, 1500);
    let repeated = hold(&app, &creator, 1500, &hold_key).await.unwrap();
    assert_eq!((repeated.entry_id, repeated.applied), (held.entry_id, false));
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 600);

    // Earnings cannot be held twice, and spendable coins are not earnings.
    assert_eq!(hold(&app, &creator, 601, &key("hold")).await.unwrap_err().reason, "INSUFFICIENT_EARNINGS");
    fund(&app, &creator, 5000).await;
    assert_eq!(hold(&app, &creator, 601, &key("hold")).await.unwrap_err().reason, "INSUFFICIENT_EARNINGS");
    assert_eq!(hold(&app, &creator, 0, &key("hold")).await.unwrap_err().reason, "AMOUNT_INVALID");

    // Releasing puts the coins back, once.
    let mut tx = app.core.db.begin().await.unwrap();
    let refund = ledger_tx::release_payout(&mut tx, held.entry_id, "payout.rejected")
        .await
        .unwrap()
        .expect("first release posts a refund");
    tx.commit().await.unwrap();
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 2100);
    assert_eq!(posted(&app, refund, "system:payout_hold").await, -1500);
    assert_eq!(posted(&app, refund, &Account::Earnings.of(creator.id)).await, 1500);
    let (kind, refund_of): (String, Option<Uuid>) =
        sqlx::query_as("SELECT kind, refund_of FROM wallet_entries WHERE id = $1")
            .bind(refund)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    assert_eq!((kind.as_str(), refund_of), ("refund", Some(held.entry_id)));
    let mut tx = app.core.db.begin().await.unwrap();
    assert_eq!(
        ledger_tx::release_payout(&mut tx, held.entry_id, "payout.rejected").await.unwrap(),
        None,
        "a second release is a no-op"
    );
    // A returned hold can no longer be paid out.
    assert_eq!(
        ledger_tx::settle_payout(&mut tx, held.entry_id, &no_memo()).await.unwrap_err().reason,
        "PAYOUT_ALREADY_RETURNED"
    );
    drop(tx);
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 2100);
    assert_eq!(unbalanced_entries(&app).await, 0);
}

#[tokio::test]
async fn settling_a_hold_moves_it_to_paid_out_for_good() {
    let (app, _) = app().await;
    let creator = creator_with_earnings(&app, 2100).await;
    let held = hold(&app, &creator, 2000, &key("hold")).await.unwrap();

    let mut tx = app.core.db.begin().await.unwrap();
    let settled = ledger_tx::settle_payout(&mut tx, held.entry_id, &no_memo()).await.unwrap();
    tx.commit().await.unwrap();
    assert!(settled.applied);
    assert_eq!(posted(&app, settled.entry_id, "system:payout_hold").await, -2000);
    assert_eq!(posted(&app, settled.entry_id, "system:paid_out").await, 2000);
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 100, "settling touches no user balance");
    let (from, to): (Option<Uuid>, Option<Uuid>) =
        sqlx::query_as("SELECT from_user_id, to_user_id FROM wallet_entries WHERE id = $1")
            .bind(settled.entry_id)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    assert_eq!((from, to), (None, None), "the settlement is not part of anyone's history");

    let mut tx = app.core.db.begin().await.unwrap();
    let again = ledger_tx::settle_payout(&mut tx, held.entry_id, &no_memo()).await.unwrap();
    assert_eq!((again.entry_id, again.applied), (settled.entry_id, false));
    // Money that was sent cannot flow back into earnings.
    assert_eq!(
        ledger_tx::release_payout(&mut tx, held.entry_id, "payout.rejected").await.unwrap_err().reason,
        "PAYOUT_ALREADY_SETTLED"
    );
    drop(tx);

    // Only payout holds can be released or settled.
    let (_, gift) = earn(&app, &creator, 100, "live.gift").await;
    let mut tx = app.core.db.begin().await.unwrap();
    assert_eq!(ledger_tx::release_payout(&mut tx, gift, "x").await.unwrap_err().reason, "NOT_A_PAYOUT_HOLD");
    assert_eq!(ledger_tx::settle_payout(&mut tx, gift, &no_memo()).await.unwrap_err().reason, "NOT_A_PAYOUT_HOLD");
    assert_eq!(
        ledger_tx::settle_payout(&mut tx, Uuid::now_v7(), &no_memo()).await.unwrap_err().reason,
        "ENTRY_NOT_FOUND"
    );
    drop(tx);
    assert_eq!(unbalanced_entries(&app).await, 0);
}

#[tokio::test]
async fn concurrent_holds_never_overdraw_earnings() {
    let (app, _) = app().await;
    let creator = creator_with_earnings(&app, 700).await;
    let attempts = (0..12).map(|_| {
        let app = &app;
        let creator = &creator;
        async move { hold(app, creator, 300, &key("race")).await.is_ok() }
    });
    let succeeded = futures::future::join_all(attempts).await.into_iter().filter(|ok| *ok).count();
    assert_eq!(succeeded, 2, "exactly the affordable number of holds succeed");
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 100);
}

#[tokio::test]
async fn a_hold_and_its_release_racing_a_settlement_end_in_one_outcome() {
    let (app, _) = app().await;
    let creator = creator_with_earnings(&app, 700).await;
    let held = hold(&app, &creator, 700, &key("hold")).await.unwrap();
    let release = async {
        let mut tx = app.core.db.begin().await?;
        ledger_tx::release_payout(&mut tx, held.entry_id, "payout.rejected").await?;
        tx.commit().await?;
        tokuly_core::AppResult::Ok(())
    };
    let settle = async {
        let mut tx = app.core.db.begin().await?;
        ledger_tx::settle_payout(&mut tx, held.entry_id, &no_memo()).await?;
        tx.commit().await?;
        tokuly_core::AppResult::Ok(())
    };
    let (released, settled) = futures::future::join(release, settle).await;
    assert!(released.is_ok() != settled.is_ok(), "exactly one of them wins: {released:?} / {settled:?}");
    let earnings = ledger_balance(&app, &creator).await.earnings;
    assert_eq!(earnings, if released.is_ok() { 700 } else { 0 });
    assert_eq!(unbalanced_entries(&app).await, 0);
}

#[tokio::test]
async fn adjustments_credit_and_debit_either_balance() {
    let (app, _) = app().await;
    let user = app.user("adjusted").await;
    let adjust = |account: Account, delta: i64, adjust_key: String| {
        let app = &app;
        let user = &user;
        async move {
            let mut tx = app.core.db.begin().await?;
            let posted = ledger_tx::adjust(&mut tx, user.id, account, delta, &adjust_key, &no_memo()).await?;
            tx.commit().await?;
            tokuly_core::AppResult::Ok(posted)
        }
    };

    let credit_key = key("adj");
    let credit = adjust(Account::Coins, 400, credit_key.clone()).await.unwrap();
    assert_eq!(posted(&app, credit.entry_id, "system:adjustments").await, -400);
    assert_eq!(
        adjust(Account::Coins, 400, credit_key).await.unwrap(),
        ledger_tx::Posted { entry_id: credit.entry_id, applied: false }
    );
    let debit = adjust(Account::Coins, -150, key("adj")).await.unwrap();
    assert_eq!(posted(&app, debit.entry_id, "system:adjustments").await, 150);
    adjust(Account::Earnings, 90, key("adj")).await.unwrap();
    assert_eq!(ledger_balance(&app, &user).await, Balance { coins: 250, earnings: 90 });

    assert_eq!(adjust(Account::Coins, -251, key("adj")).await.unwrap_err().reason, "INSUFFICIENT_COINS");
    assert_eq!(adjust(Account::Earnings, -91, key("adj")).await.unwrap_err().reason, "INSUFFICIENT_EARNINGS");
    assert_eq!(adjust(Account::Coins, 0, key("adj")).await.unwrap_err().reason, "AMOUNT_INVALID");
    assert_eq!(adjust(Account::Coins, i64::MIN, key("adj")).await.unwrap_err().reason, "AMOUNT_INVALID");
    assert_eq!(adjust(Account::Coins, 100_000_001, key("adj")).await.unwrap_err().reason, "AMOUNT_INVALID");
    assert_eq!(
        ledger_balance(&app, &user).await,
        Balance { coins: 250, earnings: 90 },
        "failed adjustments change nothing"
    );

    // Debits and credits name the user on the right side of the entry.
    let sides = |entry_id: Uuid| {
        let app = &app;
        async move {
            sqlx::query_as::<_, (Option<Uuid>, Option<Uuid>)>(
                "SELECT from_user_id, to_user_id FROM wallet_entries WHERE id = $1",
            )
            .bind(entry_id)
            .fetch_one(&app.core.db)
            .await
            .unwrap()
        }
    };
    assert_eq!(sides(credit.entry_id).await, (None, Some(user.id)));
    assert_eq!(sides(debit.entry_id).await, (Some(user.id), None));
    assert_eq!(unbalanced_entries(&app).await, 0);
}

#[tokio::test]
async fn closing_an_account_forfeits_what_is_left() {
    let (app, _) = app().await;
    let leaver = creator_with_earnings(&app, 700).await;
    fund(&app, &leaver, 300).await;
    let held = hold(&app, &leaver, 500, &key("hold")).await.unwrap();
    // The leaver was also paid as a hidden recipient: that mark names them too.
    let fan = app.user("fan").await;
    fund(&app, &fan, 100).await;
    let hidden = ledger::transfer(
        &app.core,
        fan.id,
        leaver.id,
        100,
        0,
        "live.gift",
        &key("hidden"),
        serde_json::json!({}),
        ledger::Hides::Recipient,
    )
    .await
    .unwrap();

    let mut tx = app.core.db.begin().await.unwrap();
    ledger_tx::unlink_user(&mut tx, leaver.id).await.unwrap();
    // The hold lost its owner, so releasing it forfeits the coins.
    let forfeited_hold = ledger_tx::release_payout(&mut tx, held.entry_id, "payout.cancelled").await.unwrap().unwrap();
    let closing = ledger_tx::close_account(&mut tx, leaver.id).await.unwrap().expect("a balance was left");
    tx.commit().await.unwrap();

    assert_eq!(posted(&app, forfeited_hold, "system:forfeited").await, 500);
    assert_eq!(posted(&app, closing, "system:forfeited").await, 600, "300 coins + 300 earnings");
    assert_eq!(posted(&app, closing, &Account::Coins.of(leaver.id)).await, -300);
    assert_eq!(posted(&app, closing, &Account::Earnings.of(leaver.id)).await, -300);
    assert_eq!(account_sum(&app, &Account::Coins.of(leaver.id)).await, 0);
    assert_eq!(account_sum(&app, &Account::Earnings.of(leaver.id)).await, 0);
    assert_eq!(ledger_balance(&app, &leaver).await, Balance { coins: 0, earnings: 0 });
    let linked: i64 =
        sqlx::query_scalar("SELECT count(*) FROM wallet_entries WHERE from_user_id = $1 OR to_user_id = $1")
            .bind(leaver.id)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    assert_eq!(linked, 0);
    let still_hidden: Option<Uuid> = sqlx::query_scalar("SELECT hidden_user_id FROM wallet_entries WHERE id = $1")
        .bind(hidden.entry_id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert_eq!(
        still_hidden,
        Some(ledger_tx::UNLINKED_HIDDEN_PARTY),
        "the hidden mark stays, without the deleted user's ID"
    );

    // Nothing left to close the second time; an account that never existed is fine too.
    let mut tx = app.core.db.begin().await.unwrap();
    assert_eq!(ledger_tx::close_account(&mut tx, leaver.id).await.unwrap(), None);
    assert_eq!(ledger_tx::close_account(&mut tx, Uuid::now_v7()).await.unwrap(), None);
    tx.commit().await.unwrap();
    assert_eq!(unbalanced_entries(&app).await, 0);
    assert_eq!(postings_sum(&app).await, 0);
}

/// Of each refusal nothing stays, although the caller goes on and commits: no
/// account for who had none, and none opened again for who was erased.
#[tokio::test]
async fn a_refused_movement_leaves_no_account_behind() {
    let (app, _) = app().await;
    let db = &app.core.db;
    let (fan, poor, bot) = (app.user("fan").await, app.user("poor").await, app.user("bot").await);
    let (leaver, creator) = (app.user("leaver").await, app.user("creator").await);
    ledger::grant(&app.core, fan.id, 1_000, "test.fund", &key("fund"), no_memo()).await.unwrap();
    ledger::grant(&app.core, leaver.id, 100, "test.fund", &key("fund"), no_memo()).await.unwrap();
    // A charge made before the account went.
    let made = key("made");
    let (spent, _) = ledger::spend(&app.core, leaver.id, 40, "quest.test", &made, no_memo()).await.unwrap();
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(bot.id).execute(db).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(leaver.id).execute(db).await.unwrap();
    // As closing it leaves the wallet, except that the entries still name the account.
    let mut tx = db.begin().await.unwrap();
    ledger_tx::close_account(&mut tx, leaver.id).await.unwrap();
    tx.commit().await.unwrap();

    let ceiling = ledger_tx::spending_ceiling(&app.core, fan.id).await.unwrap();
    let memo = no_memo();
    let accounts = async || -> Vec<Uuid> {
        sqlx::query_scalar("SELECT user_id FROM wallet_accounts WHERE user_id = ANY($1)")
            .bind([leaver.id, poor.id, bot.id, creator.id])
            .fetch_all(db)
            .await
            .unwrap()
    };
    /// Refused inside a transaction that then does something of its own and commits.
    macro_rules! refused {
        ($reason:literal, $move:ident($($arg:expr),*)) => {{
            let mut tx = db.begin().await.unwrap();
            let error = ledger_tx::$move(&mut tx, $($arg),*).await.unwrap_err();
            assert_eq!(error.reason, $reason, "{}", stringify!($move($($arg),*)));
            assert_eq!(sqlx::query_scalar::<_, i32>("SELECT 1").fetch_one(&mut *tx).await.unwrap(), 1);
            tx.commit().await.unwrap();
            assert_eq!(accounts().await, Vec::<Uuid>::new(), "{}", stringify!($move($($arg),*)));
        }};
    }
    let gift = |from, to, amount| ledger_tx::Transfer {
        from,
        to,
        amount,
        fee_percent: 30,
        reason: "live.gift",
        key: "refused-gift",
        memo: &memo,
        hides: ledger_tx::Hides::Nobody,
    };
    refused!("ACCOUNT_CLOSED", grant(leaver.id, 5, "test", &key("k"), &memo));
    refused!("ACCOUNT_CLOSED", grant_earnings(leaver.id, 5, "test", &key("k"), &memo));
    refused!("ACCOUNT_CLOSED", adjust(leaver.id, Account::Coins, 5, &key("k"), &memo));
    refused!("INSUFFICIENT_COINS", spend(leaver.id, 5, "test", &key("k"), &memo));
    refused!("INSUFFICIENT_COINS", spend(poor.id, 5, "test", &key("k"), &memo));
    refused!("INSUFFICIENT_COINS", adjust(poor.id, Account::Coins, -5, &key("k"), &memo));
    refused!("INSUFFICIENT_EARNINGS", hold_payout(poor.id, 5, &key("k"), &memo));
    refused!("ACCOUNT_CLOSED", transfer(gift(fan.id, leaver.id, 10), ceiling));
    // The other party had no account either, and gets none.
    refused!("INSUFFICIENT_COINS", transfer(gift(fan.id, creator.id, 5_000), ceiling));
    refused!("NOT_FOR_BOTS", transfer(gift(poor.id, bot.id, 5), ceiling));
    refused!("NOT_FOR_BOTS", transfer(gift(bot.id, creator.id, 5), ceiling));
    refused!("REFUND_IMPOSSIBLE", refund(spent, "test.refund"));
    // The key was used by somebody else for something else.
    refused!("IDEMPOTENCY_KEY_REUSED", grant(poor.id, 5, "test", &made, &memo));

    // What happened before is answered, and opens no account again either.
    let mut tx = db.begin().await.unwrap();
    let again = ledger_tx::spend(&mut tx, leaver.id, 40, "quest.test", &made, &memo).await.unwrap();
    assert_eq!((again.entry_id, again.applied), (spent, false));
    tx.commit().await.unwrap();
    assert_eq!(accounts().await, Vec::<Uuid>::new());

    // A movement that goes through makes the account it needs.
    let mut tx = db.begin().await.unwrap();
    ledger_tx::transfer(&mut tx, gift(fan.id, creator.id, 100), ceiling).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(accounts().await, [creator.id]);
    assert_eq!(ledger_balance(&app, &creator).await.earnings, 70);
    assert_eq!(postings_sum(&app).await, 0);
}
