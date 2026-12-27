//! Gifts for whoever comes for them: held from the giver's coins when they are
//! made, given in parts, and what nobody took returned.
use crate::common;

use common::*;
use serde_json::json;
use tokuly_core::{events::Event, prelude::*};
use tokuly_proto::wallet::EntryKind;
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::{
    ledger::{self, Balance, TransferReceipt},
    ledger_tx,
};

const FEE: u32 = 30;

async fn hold(app: &TestApp, giver: &TestUser, coins: i64, key: &str) -> AppResult<ledger_tx::Posted> {
    let ceiling = ledger_tx::spending_ceiling(&app.core, giver.id).await?;
    let mut tx = app.core.db.begin().await?;
    let memo = json!({ "drop_id": "d1" });
    let held = ledger_tx::hold_gift(&mut tx, giver.id, coins, "geo.drop.gift", key, &memo, ceiling).await?;
    tx.commit().await?;
    Ok(held)
}

async fn give(app: &TestApp, hold_id: Uuid, to: &TestUser, coins: i64) -> AppResult<TransferReceipt> {
    let mut tx = app.core.db.begin().await?;
    let key = format!("geo.drop.gift:{hold_id}:{}", to.id);
    let given =
        ledger_tx::give_held(&mut tx, hold_id, to.id, coins, ledger_tx::fee_of(coins, FEE), "geo.drop.gift", &key)
            .await?;
    tx.commit().await?;
    Ok(given)
}

async fn give_back(app: &TestApp, hold_id: Uuid, reason: &str) -> AppResult<Option<Uuid>> {
    let mut tx = app.core.db.begin().await?;
    let returned = ledger_tx::return_held(&mut tx, hold_id, reason).await?;
    tx.commit().await?;
    Ok(returned)
}

async fn has(app: &TestApp, user: &TestUser) -> (i64, i64) {
    let Balance { coins, earnings } = ledger::balance(&app.core, user.id).await.unwrap();
    (coins, earnings)
}

/// What of one hold is in a system account: every test's holds pass through the same ones.
async fn of_hold(app: &TestApp, hold_id: Uuid, account: &str) -> i64 {
    sqlx::query_scalar(
        "SELECT COALESCE(sum(p.delta), 0)::bigint FROM wallet_postings p
         JOIN wallet_entries e ON e.id = p.entry_id
         WHERE p.account = $1 AND (e.id = $2 OR e.hold_id = $2)",
    )
    .bind(account)
    .bind(hold_id)
    .fetch_one(&app.core.db)
    .await
    .unwrap()
}

async fn held(app: &TestApp, hold_id: Uuid) -> i64 {
    of_hold(app, hold_id, "system:gift_hold").await
}

/// Yen of the month's limit `user` has used.
async fn spent(app: &TestApp, user: &TestUser) -> i64 {
    let answer: serde_json::Value =
        app.call(&format!("{WALLET}/GetSpendingLimit"), Some(user), &json!({})).await.unwrap();
    answer["limit"]["spentYen"].as_str().map_or(0, |yen| yen.parse().unwrap())
}

async fn balanced(app: &TestApp) {
    assert_eq!((postings_sum(app).await, unbalanced_entries(app).await), (0, 0));
}

fn reason<T: std::fmt::Debug>(refused: AppResult<T>) -> String {
    refused.unwrap_err().reason.into_owned()
}

#[tokio::test]
async fn a_gift_is_held_given_in_parts_and_what_is_left_comes_back() {
    let (app, wallet) = app().await;
    let (giver, ren, kai) = (app.user("giver").await, app.user("ren").await, app.user("kai").await);
    fund(&app, &giver, 1000).await;
    let name = key("gift");
    let hold_id = hold(&app, &giver, 300, &name).await.unwrap().entry_id;
    assert_eq!((has(&app, &giver).await, held(&app, hold_id).await), ((700, 0), 300));
    let again = hold(&app, &giver, 300, &name).await.unwrap();
    assert_eq!((again.entry_id, again.applied), (hold_id, false));
    assert_eq!(reason(hold(&app, &giver, 301, &name).await), "IDEMPOTENCY_KEY_REUSED");

    // As any gift: earnings, without the platform's share; and once.
    let given = give(&app, hold_id, &ren, 100).await.unwrap();
    assert_eq!((given.fee, given.net, given.applied), (30, 70, true));
    assert!(!give(&app, hold_id, &ren, 100).await.unwrap().applied);
    give(&app, hold_id, &kai, 100).await.unwrap();
    assert_eq!((has(&app, &ren).await, has(&app, &kai).await, held(&app, hold_id).await), ((0, 70), (0, 70), 100));

    assert!(give_back(&app, hold_id, "geo.drop.returned").await.unwrap().is_some());
    assert_eq!(give_back(&app, hold_id, "geo.drop.returned").await.unwrap(), None, "once");
    assert_eq!((has(&app, &giver).await, held(&app, hold_id).await), ((800, 0), 0));
    balanced(&app).await;

    // What each of them reads.
    let line = |entry: &tokuly_proto::wallet::LedgerEntry| {
        (entry.kind.as_known().unwrap(), entry.reason.clone(), entry.coins_delta, entry.earnings_delta)
    };
    let givers = history(&app, &giver).await;
    assert_eq!(
        givers.iter().take(2).map(line).collect::<Vec<_>>(),
        [
            (EntryKind::ENTRY_KIND_REFUND, "geo.drop.returned".into(), 100, 0),
            (EntryKind::ENTRY_KIND_TRANSFER, "geo.drop.gift".into(), -300, 0),
        ],
        "who took what is told by the drop, not by the giver's history"
    );
    assert_eq!(givers[0].memo_json, givers[1].memo_json);
    assert!(!givers[1].refunded, "a part of it came back, not the gift");
    let rens = history(&app, &ren).await;
    assert_eq!(line(&rens[0]), (EntryKind::ENTRY_KIND_TRANSFER, "geo.drop.gift".into(), 0, 70));
    assert_eq!(rens[0].counterpart.as_option().unwrap().id, giver.id.to_string());

    // And is told: the finder in the inbox, the giver of what came back.
    for user in [&giver, &ren] {
        for event in balance_events(&app, user).await {
            wallet.handle_event(event).await.unwrap();
        }
    }
    let told = notifications(&app, &giver, "wallet.received").await;
    assert_eq!(told.len(), 1, "{told:?}");
    assert!(told[0].to_string().contains("ドロップに残ったコイン"), "{told:?}");
    assert_eq!(notifications(&app, &ren, "wallet.received").await.len(), 1);
}

#[tokio::test]
async fn a_gift_taken_back_by_its_giver_is_not_news_to_them() {
    let (app, wallet) = app().await;
    let giver = app.user("giver").await;
    fund(&app, &giver, 100).await;
    let hold_id = hold(&app, &giver, 100, &key("gift")).await.unwrap().entry_id;
    give_back(&app, hold_id, "geo.drop.withdrawn").await.unwrap();
    for event in balance_events(&app, &giver).await {
        wallet.handle_event(event).await.unwrap();
    }
    assert!(notifications(&app, &giver, "wallet.received").await.is_empty());
    assert!(history(&app, &giver).await[1].refunded, "all of it came back");
}

#[tokio::test]
async fn takers_at_once_never_take_more_than_was_held() {
    let (app, _) = app().await;
    let giver = app.user("giver").await;
    fund(&app, &giver, 100).await;
    let hold_id = hold(&app, &giver, 100, &key("gift")).await.unwrap().entry_id;
    let mut takers = Vec::new();
    for _ in 0..5 {
        takers.push(app.user("taker").await);
    }
    let taken = futures::future::join_all(takers.iter().map(|taker| give(&app, hold_id, taker, 50))).await;
    assert_eq!(taken.iter().filter(|given| given.is_ok()).count(), 2);
    for refused in taken.into_iter().filter(Result::is_err) {
        assert_eq!(reason(refused), "GIFT_HOLD_EMPTY");
    }
    assert_eq!(held(&app, hold_id).await, 0);
    assert_eq!(give_back(&app, hold_id, "geo.drop.returned").await.unwrap(), None);

    // A gift that is given and returned at once goes one way.
    fund(&app, &giver, 100).await;
    let hold_id = hold(&app, &giver, 100, &key("gift")).await.unwrap().entry_id;
    let (given, returned) =
        tokio::join!(give(&app, hold_id, &takers[0], 100), give_back(&app, hold_id, "geo.drop.returned"));
    assert_ne!(given.is_ok(), returned.unwrap().is_some());
    assert_eq!(held(&app, hold_id).await, 0);
    balanced(&app).await;
}

#[tokio::test]
async fn what_cannot_be_held_or_given_moves_nothing() {
    let (app, _) = app().await;
    let (giver, ren) = (app.user("giver").await, app.user("ren").await);
    fund(&app, &giver, 100).await;
    assert_eq!(reason(hold(&app, &giver, 101, &key("gift")).await), "INSUFFICIENT_COINS");
    assert_eq!(reason(hold(&app, &giver, 0, &key("gift")).await), "AMOUNT_INVALID");
    let hold_id = hold(&app, &giver, 100, &key("gift")).await.unwrap().entry_id;
    assert_eq!(reason(give(&app, hold_id, &giver, 10).await), "SELF_TRANSFER");
    assert_eq!(reason(give(&app, hold_id, &ren, 101).await), "GIFT_HOLD_EMPTY");
    assert_eq!(reason(give(&app, Uuid::now_v7(), &ren, 10).await), "ENTRY_NOT_FOUND");
    let fund_entry: Uuid = history(&app, &giver).await[1].id.parse().unwrap();
    assert_eq!(reason(give(&app, fund_entry, &ren, 10).await), "NOT_A_GIFT_HOLD");
    assert_eq!(reason(give_back(&app, fund_entry, "geo.drop.returned").await), "NOT_A_GIFT_HOLD");
    // A gift ends by its own operations, not by the refund of a payment.
    assert_eq!(reason(ledger::refund(&app.core, hold_id, "x").await), "REFUND_IMPOSSIBLE");
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(ren.id).execute(&app.core.db).await.unwrap();
    assert_eq!(reason(give(&app, hold_id, &ren, 10).await), "NOT_FOR_BOTS");
    assert_eq!((has(&app, &giver).await, held(&app, hold_id).await), ((0, 0), 100));
    balanced(&app).await;
}

#[tokio::test]
async fn a_gift_counts_toward_the_limit_when_it_is_made_and_no_more_once_it_came_back() {
    let (app, _) = app().await;
    let (giver, ren) = (app.user("giver").await, app.user("ren").await);
    fund(&app, &giver, 10_000).await;
    let limit = json!({ "limitYen": "500" });
    let _: serde_json::Value = app.call(&format!("{WALLET}/SetSpendingLimit"), Some(&giver), &limit).await.unwrap();
    let hold_id = hold(&app, &giver, 400, &key("gift")).await.unwrap().entry_id;
    assert_eq!(spent(&app, &giver).await, 400, "before anybody took any");
    assert_eq!(reason(hold(&app, &giver, 101, &key("gift")).await), "SPENDING_LIMIT_REACHED");
    give(&app, hold_id, &ren, 100).await.unwrap();
    assert_eq!(spent(&app, &giver).await, 400, "not once more when it is given");
    assert_eq!(spent(&app, &ren).await, 0);
    give_back(&app, hold_id, "geo.drop.returned").await.unwrap();
    assert_eq!(spent(&app, &giver).await, 100);
    // Two at once are counted one after the other.
    let keys = [key("gift"), key("gift")];
    let (a, b) = tokio::join!(hold(&app, &giver, 300, &keys[0]), hold(&app, &giver, 300, &keys[1]));
    assert_ne!(a.is_ok(), b.is_ok());
    assert_eq!(spent(&app, &giver).await, 400);
}

#[tokio::test]
async fn the_ceiling_under_18_holds_for_a_gift_as_for_any_other() {
    let (app, _) = app().await;
    let giver = app.user("giver").await;
    fund(&app, &giver, 10_000).await;
    sqlx::query("UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1")
        .bind(giver.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    assert_eq!(reason(hold(&app, &giver, 5001, &key("gift")).await), "SPENDING_LIMIT_REACHED");
    hold(&app, &giver, 5000, &key("gift")).await.unwrap();
}

#[tokio::test]
async fn an_erased_giver_leaves_nothing_held_whoever_hears_of_it_first() {
    let (app, wallet) = app().await;
    let ren = app.user("ren").await;
    for wallet_first in [true, false] {
        let giver = app.user("giver").await;
        fund(&app, &giver, 500).await;
        let hold_id = hold(&app, &giver, 300, &key("gift")).await.unwrap().entry_id;
        give(&app, hold_id, &ren, 100).await.unwrap();
        sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
            .bind(giver.id)
            .execute(&app.core.db)
            .await
            .unwrap();
        assert_eq!(reason(give(&app, hold_id, &app.user("late").await, 100).await), "ACCOUNT_CLOSED");
        let deleted = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: Some(giver.id),
            occurred_at: now(),
            data: json!({ "user_id": giver.id }),
        };
        if wallet_first {
            wallet.handle_event(deleted).await.unwrap();
            assert_eq!(held(&app, hold_id).await, 0);
            assert_eq!(give_back(&app, hold_id, "geo.drop.returned").await.unwrap(), None);
        } else {
            assert!(give_back(&app, hold_id, "geo.drop.returned").await.unwrap().is_some());
            assert_eq!(held(&app, hold_id).await, 0);
            wallet.handle_event(deleted).await.unwrap();
        }
        assert_eq!(of_hold(&app, hold_id, "system:forfeited").await, 200);
        assert_eq!(account_sum(&app, &format!("user:{}:coins", giver.id)).await, 0);
        let left = app.rows_naming(&giver.id.to_string(), &["wallet_postings"]).await;
        assert!(!format!("{left:?}").contains("wallet_"), "{left:?}");
    }
    assert_eq!(has(&app, &ren).await, (0, 140), "what was found stays theirs");
    balanced(&app).await;
}
