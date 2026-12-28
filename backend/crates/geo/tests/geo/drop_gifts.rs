//! A gift of coins in a drop: held when it is made, found by the first who open
//! it, and back with its author when it ends, whichever way.
use std::{sync::Arc, time::Duration};

use async_trait::async_trait;
use rand::{RngExt as _, SeedableRng as _, rngs::StdRng};
use serde_json::{Value, json};
use sqlx::PgPool;
use tokuly_core::api_tokens::{ApiToken, ApiTokenKind, ApiTokenVerifier, RateTier, Scopes, TokenRejection};
use tokuly_geo::GeoConfig;
use tokuly_media::testing::ready_image;
use tokuly_proto::{common::SubjectType, geo::LocationSample, media::AssetPurpose};
use tokuly_testkit::TestUser;
use tokuly_wallet::{ledger, ledger_tx};
use uuid::Uuid;

use crate::{
    common::*,
    drops::{Three, three_with},
};

const DROP: SubjectType = SubjectType::SUBJECT_TYPE_DROP;
/// What Aoi has before each test.
const FUND: i64 = 1000;

/// The request of a gift: the coins, among how many, and the attempt's name.
fn gift(coins: i64, shares: i32) -> Value {
    json!({ "gift": { "coins": coins.to_string(), "shares": shares }, "idempotencyKey": Uuid::now_v7() })
}

async fn funded() -> Three {
    funded_with(GeoConfig::default()).await
}

async fn funded_with(cfg: GeoConfig) -> Three {
    let three = three_with(cfg).await;
    three.fund(&three.aoi, FUND).await;
    three
}

impl Three {
    async fn fund(&self, user: &TestUser, coins: i64) {
        let key = format!("fund:{}", Uuid::now_v7());
        ledger::grant(&self.ctx.app.core, user.id, coins, "test.fund", &key, json!({})).await.unwrap();
    }

    async fn has(&self, user: &TestUser) -> (i64, i64) {
        let has = ledger::balance(&self.ctx.app.core, user.id).await.unwrap();
        (has.coins, has.earnings)
    }

    /// What of Aoi's held gifts is in `account`, which every test's gifts pass through.
    async fn account(&self, account: &str) -> i64 {
        sqlx::query_scalar(
            "SELECT COALESCE(sum(p.delta), 0)::bigint FROM wallet_postings p
             JOIN wallet_entries e ON e.id = p.entry_id
             JOIN wallet_postings giver ON giver.entry_id = COALESCE(e.hold_id, e.id)
             WHERE p.account = $1 AND giver.account LIKE 'user:' || $2 || ':%'",
        )
        .bind(account)
        .bind(self.aoi.id.to_string())
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap()
    }

    async fn held(&self) -> i64 {
        self.account("system:gift_hold").await
    }

    /// The reasons of `user`'s entries, the newest first.
    async fn entries(&self, user: &TestUser) -> Vec<String> {
        sqlx::query_scalar(
            "SELECT e.reason FROM wallet_entries e
             WHERE EXISTS (SELECT 1 FROM wallet_postings p WHERE p.entry_id = e.id AND p.account LIKE 'user:' || $1 || ':%')
             ORDER BY e.id DESC",
        )
        .bind(user.id.to_string())
        .fetch_all(&self.ctx.app.core.db)
        .await
        .unwrap()
    }

    async fn time_is_up(&self, id: &str) {
        sql(&self.ctx, "UPDATE geo_drops SET ends_at = now() - interval '1 second' WHERE id = $1", id.parse().unwrap())
            .await;
        self.ctx.geo.sweep().await.unwrap();
    }
}

/// Whether 300 stands in it as a number: ids and times hold those digits by chance.
fn says_300(text: &str) -> bool {
    text.split(|c: char| !c.is_ascii_alphanumeric()).any(|word| word == "300")
}

#[tokio::test]
async fn the_first_who_opens_it_finds_all_of_it() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let id = three.leave(gift(300, 1)).await.unwrap();
    assert_eq!((three.has(aoi).await, three.held().await), ((700, 0), 300), "paid when it is left");
    let mine = three.get(aoi, &id).await.unwrap()["gift"].clone();
    assert_eq!(mine, json!({ "state": "DROP_GIFT_STATE_THERE", "coins": "300", "shares": 1 }));

    // Sealed: that there is a gift, and nothing of how much or for how many.
    let there = json!({ "state": "DROP_GIFT_STATE_THERE" });
    assert_eq!(three.get(ren, &id).await.unwrap()["gift"], there);
    let on_map = serde_json::to_string(&ctx.happenings(ren).await).unwrap();
    assert!(on_map.contains("コイン入り") && !says_300(&on_map), "{on_map}");
    let told = ctx.notifications_for(ren.id, "geo.drop").await;
    let told = serde_json::to_string(&told.iter().map(|told| format!("{told:?}")).collect::<Vec<_>>()).unwrap();
    assert!(told.contains("コインのギフト入り") && !says_300(&told), "{told}");

    let found = three.find(ren, &id).await;
    assert_eq!(found["gift"], json!({ "state": "DROP_GIFT_STATE_FOUND", "foundCoins": "210" }));
    assert_eq!((three.has(ren).await, three.held().await), ((0, 210), 0), "as any gift: earnings, less the fee");
    // Asked again, by a retry or another day, it gives nothing more.
    assert_eq!(three.open(ren, &id).await.unwrap(), found);
    assert_eq!(three.has(ren).await, (0, 210));

    // Whoever is late is told before they go, and still opens what else is in it.
    let gone = json!({ "state": "DROP_GIFT_STATE_FOUND" });
    assert_eq!(three.get(kai, &id).await.unwrap()["gift"], gone);
    assert!(!serde_json::to_string(&ctx.happenings(kai).await).unwrap().contains("コイン入り"));
    let late = three.find(kai, &id).await;
    assert_eq!((&late["gift"], &late["content"]["text"]), (&gone, &json!("ここだよ")));
    assert_eq!(three.has(kai).await, (0, 0));
    assert_eq!(three.get(aoi, &id).await.unwrap()["gift"]["sharesFound"], 1);

    let _ = three.call("DeleteDrop", aoi, json!({ "dropId": id })).await.unwrap();
    assert_eq!(three.has(aoi).await, (700, 0), "nothing was left");
    assert_eq!(three.entries(aoi).await, ["geo.drop.gift", "test.fund"]);
    assert_eq!(three.entries(ren).await, ["geo.drop.gift"]);
}

#[tokio::test]
async fn openers_at_once_share_what_is_there_and_never_more() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, spot } = &three;
    ctx.at(ren, *spot).await;
    ctx.at(kai, *spot).await;
    // One gift, two friends, each on two devices.
    let id = three.leave(gift(100, 1)).await.unwrap();
    let (a, b, c, d) =
        tokio::join!(three.open(ren, &id), three.open(kai, &id), three.open(ren, &id), three.open(kai, &id));
    let mut found = Vec::new();
    for opened in [a, b, c, d] {
        let opened = opened.unwrap();
        assert_eq!(opened["content"]["text"], "ここだよ");
        found.push(opened["gift"].get("foundCoins").is_some());
    }
    assert_eq!((found[0], found[1]), (found[2], found[3]));
    assert_ne!(found[0], found[1], "one of them was the first");
    assert_eq!(three.has(ren).await.1 + three.has(kai).await.1, 70);

    // Among more than come: the first ones have the odd coin.
    let id = three.leave(gift(103, 3)).await.unwrap();
    let (a, b) = tokio::join!(three.open(ren, &id), three.open(kai, &id));
    let mut found = [a.unwrap(), b.unwrap()].map(|drop| drop["gift"]["foundCoins"].as_str().unwrap().to_owned());
    found.sort();
    assert_eq!(found, ["24".to_owned(), "25".to_owned()], "34 and 35, less 10 each of the fee");
    assert_eq!(three.held().await, 34);
    three.time_is_up(&id).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND - 100 - 69, 0), 0));
    assert_eq!(three.entries(aoi).await[0], "geo.drop.returned");
}

/// Splitting a gift changes nothing of its fee: fifty coins among ten pay the 15 they pay as one gift.
#[tokio::test]
async fn a_split_gift_carries_the_fee_of_a_whole_one() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let id = three.leave(gift(50, 10)).await.unwrap();
    let mut finders = vec![ren.clone(), kai.clone()];
    for n in 0..8 {
        let friend = ctx.app.user(&format!("friend{n}")).await;
        ctx.befriend(aoi, &friend).await;
        finders.push(friend);
    }
    let mut found = Vec::new();
    for finder in &finders {
        let opened = three.find(finder, &id).await;
        found.push(three.has(finder).await.1);
        assert_eq!(opened["gift"]["foundCoins"], found.last().unwrap().to_string());
    }
    assert_eq!(found, [4, 4, 4, 4, 4, 3, 3, 3, 3, 3], "the first ones do best");
    assert_eq!((three.account("system:fees").await, three.held().await), (15, 0));
}

/// What nobody found goes back whole, the fee in it too, whatever the server's fee is by then.
#[tokio::test]
async fn a_drop_found_by_some_pays_their_fee_and_returns_the_rest_whole() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    for (coins, shares, found, fees) in [(50, 10, [4, 4], 2), (103, 3, [25, 24], 20), (77, 5, [11, 11], 10)] {
        let before = (three.has(ren).await.1, three.has(kai).await.1, three.account("system:fees").await);
        let has = three.has(aoi).await.0;
        let id = three.leave(gift(coins, shares)).await.unwrap();
        three.find(ren, &id).await;
        three.find(kai, &id).await;
        three.time_is_up(&id).await;
        let paid = [three.has(ren).await.1 - before.0, three.has(kai).await.1 - before.1];
        let fee = three.account("system:fees").await - before.2;
        assert_eq!((paid, fee), (found, fees), "{coins} among {shares}");
        let back = coins - (has - three.has(aoi).await.0);
        assert_eq!((paid[0] + paid[1] + fee + back, three.held().await), (coins, 0), "{coins} among {shares}");
        let kept: Vec<i64> = sqlx::query_scalar("SELECT unnest(gift_fees) FROM geo_drops WHERE id = $1::uuid")
            .bind(&id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(kept.iter().sum::<i64>(), ledger_tx::fee_of(coins, 30), "that of one gift: {kept:?}");
    }
}

#[tokio::test]
async fn an_attempt_sent_again_leaves_and_charges_once() {
    let three = funded().await;
    let Three { aoi, .. } = &three;
    let request = gift(100, 1);
    let (a, b) = tokio::join!(three.leave(request.clone()), three.leave(request.clone()));
    let id = a.unwrap();
    assert_eq!(b.unwrap(), id);
    // Whatever changed since: the coins are gone, and the drop is there.
    three.fund(aoi, 1).await;
    assert_eq!(three.leave(request).await.unwrap(), id);
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND - 99, 0), 100));
    // The name works without a gift too.
    let named = json!({ "idempotencyKey": "attempt-1" });
    assert_eq!(three.leave(named.clone()).await.unwrap(), three.leave(named).await.unwrap());
}

#[tokio::test]
async fn what_cannot_be_given_is_refused_and_leaves_no_drop() {
    let three = funded_with(GeoConfig { drop_gift_max_coins: 2000, ..Default::default() }).await;
    let Three { ctx, aoi, .. } = &three;
    let key = "attempt-1";
    for (with, reason) in [
        (gift(49, 1), "DROP_GIFT_AMOUNT"),
        (gift(0, 1), "DROP_GIFT_AMOUNT"),
        (gift(2001, 1), "DROP_GIFT_AMOUNT"),
        (gift(100, 0), "DROP_GIFT_SHARES"),
        (gift(100, 2), "DROP_GIFT_SHARES"),
        (gift(1500, 1), "INSUFFICIENT_COINS"),
        (json!({ "gift": { "coins": "100", "shares": 1 } }), "IDEMPOTENCY_KEY_INVALID"),
        (json!({ "idempotencyKey": "short" }), "IDEMPOTENCY_KEY_INVALID"),
        // Coins alone are no drop: who is late would open nothing.
        (json!({ "text": " ", "gift": { "coins": "100", "shares": 1 }, "idempotencyKey": key }), "DROP_EMPTY"),
    ] {
        assert_eq!(three.leave(with.clone()).await.unwrap_err(), reason, "{with}");
    }
    sql(ctx, "UPDATE wallet_accounts SET monthly_limit_yen = 150 WHERE user_id = $1", aoi.id).await;
    three.leave(gift(100, 1)).await.unwrap();
    assert_eq!(three.leave(gift(100, 1)).await.unwrap_err(), "SPENDING_LIMIT_REACHED");
    let drops: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_drops WHERE user_id = $1")
        .bind(aoi.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!((drops, three.has(aoi).await, three.held().await), (1, (FUND - 100, 0), 100));
    let terms = three.call("GetDropGiftTerms", aoi, json!({})).await.unwrap();
    assert_eq!(
        terms,
        json!({ "minCoins": "50", "maxCoins": "2000", "shares": [1, 3, 5, 10], "platformFeePercent": 30 })
    );
}

#[tokio::test]
async fn a_drop_that_is_refused_takes_no_coins() {
    let three = funded_with(GeoConfig { drops_at_once: 1, ..Default::default() }).await;
    three.leave(gift(100, 1)).await.unwrap();
    assert_eq!(three.leave(gift(100, 1)).await.unwrap_err(), "TOO_MANY_DROPS");
    assert_eq!((three.has(&three.aoi).await, three.held().await), ((FUND - 100, 0), 100));
}

#[tokio::test]
async fn an_operator_can_have_no_gifts_in_drops() {
    let three = funded_with(GeoConfig { drop_gift_max_coins: 0, ..Default::default() }).await;
    assert_eq!(three.leave(gift(10, 1)).await.unwrap_err(), "DROP_GIFTS_OFF");
    let terms = three.call("GetDropGiftTerms", &three.aoi, json!({})).await.unwrap();
    assert!(terms.get("minCoins").is_none() && terms.get("maxCoins").is_none(), "{terms}");
}

#[tokio::test]
async fn only_who_is_there_finds_it() {
    let three = funded().await;
    let Three { ctx, ren, spot, .. } = &three;
    let id = three.leave(gift(100, 1)).await.unwrap();
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_POSITION_STALE");
    ctx.at(ren, offset(*spot, 0.0, 300.0)).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_NOT_HERE");
    let mocked = LocationSample { mocked: true, ..sample(*spot, next_fix_time(ren.id)) };
    ctx.report(ren, vec![mocked]).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "LOCATION_MOCKED");
    assert_eq!((three.has(ren).await, three.held().await), ((0, 0), 100));
}

#[tokio::test]
async fn what_nobody_found_comes_back_whichever_way_it_ends() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let core = &ctx.app.core;

    let deleted = three.leave(gift(100, 1)).await.unwrap();
    assert_eq!(three.has(aoi).await, (900, 0));
    for _ in 0..2 {
        let _ = three.call("DeleteDrop", aoi, json!({ "dropId": deleted })).await.unwrap();
        assert_eq!((three.has(aoi).await, three.held().await), ((FUND, 0), 0), "deleted, and once");
    }
    assert_eq!(three.entries(aoi).await[0], "geo.drop.withdrawn");

    let expired = three.leave(gift(100, 1)).await.unwrap();
    three.time_is_up(&expired).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND, 0), 0), "its time was up");
    assert_eq!(three.entries(aoi).await[0], "geo.drop.returned");

    let picture = ready_image(core, aoi.id, AssetPurpose::ASSET_PURPOSE_DROP).await.unwrap().id;
    let mut only_a_picture = gift(100, 1);
    only_a_picture["text"] = json!("");
    only_a_picture["pictureAssetIds"] = json!([picture]);
    three.leave(only_a_picture).await.unwrap();
    let asset = json!({ "asset_id": picture, "purpose": AssetPurpose::ASSET_PURPOSE_DROP as i32 });
    ctx.deliver("media.asset.deleted", aoi.id, asset).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND, 0), 0), "nothing else was in it");

    // Taken down after one of three was found; it comes back without its gift.
    let id = three.leave(gift(300, 3)).await.unwrap();
    three.find(ren, &id).await;
    let takedown = ctx.app.take_down(DROP, &id).await;
    ctx.deliver("admin.content.removed", aoi.id, takedown.removed.clone()).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND - 100, 0), 0));
    ctx.app.reverse_takedown(&takedown).await;
    ctx.deliver("admin.content.restored", aoi.id, takedown.restored.clone()).await;
    assert!(three.get(kai, &id).await.unwrap().get("gift").is_none(), "it promises nothing");
    assert!(!serde_json::to_string(&ctx.happenings(kai).await).unwrap().contains("コイン入り"));
    assert!(three.find(kai, &id).await.get("gift").is_none());
    assert_eq!(three.get(ren, &id).await.unwrap()["gift"]["foundCoins"], "70", "what was found was found");
    assert_eq!(three.get(aoi, &id).await.unwrap()["gift"]["state"], "DROP_GIFT_STATE_RETURNED");
    three.time_is_up(&id).await;
    assert_eq!((three.has(aoi).await, three.has(kai).await), ((FUND - 100, 0), (0, 0)), "nor does it end twice");
}

#[tokio::test]
async fn an_opening_and_the_end_at_once_give_the_coins_to_one_of_them() {
    let three = funded().await;
    let Three { ctx, aoi, ren, spot, .. } = &three;
    ctx.at(ren, *spot).await;
    for _ in 0..4 {
        let id = three.leave(gift(100, 1)).await.unwrap();
        let before = three.has(ren).await.1;
        let (opened, deleted) =
            tokio::join!(three.open(ren, &id), three.call("DeleteDrop", aoi, json!({ "dropId": id })));
        deleted.unwrap();
        if let Err(reason) = opened {
            assert_eq!(reason, "DROP_GONE");
        }
        let found = three.has(ren).await.1 - before;
        assert_eq!(three.held().await, 0);
        assert_eq!(three.entries(aoi).await[0] == "geo.drop.withdrawn", found == 0);
    }
}

#[tokio::test]
async fn a_suspended_author_s_gift_waits_and_ends_like_any_other() {
    let three = funded().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let id = three.leave(gift(100, 1)).await.unwrap();
    sql(ctx, "UPDATE users SET banned_at = now() WHERE id = $1", aoi.id).await;
    ctx.at(ren, three.spot).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_GONE");
    assert_eq!(three.held().await, 100);
    three.time_is_up(&id).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND, 0), 0));
}

#[tokio::test]
async fn an_erased_account_leaves_nothing_held_and_what_was_found_is_not_found_twice() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let id = three.leave(gift(300, 3)).await.unwrap();
    three.find(ren, &id).await;
    // An opener goes: their share was taken all the same.
    ctx.deliver("identity.user.deleted", ren.id, json!({ "user_id": ren.id })).await;
    assert_eq!(three.get(aoi, &id).await.unwrap()["gift"]["sharesFound"], 1);
    assert_eq!(three.held().await, 200);
    three.find(kai, &id).await;
    assert_eq!((three.has(kai).await, three.held().await), ((0, 70), 100));
    // The author goes, as identity erases them; this domain hears of it before the wallet.
    sql(ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", aoi.id).await;
    ctx.deliver("identity.user.deleted", aoi.id, json!({ "user_id": aoi.id })).await;
    assert_eq!((three.held().await, three.account("system:forfeited").await), (0, 100));
    assert_eq!(three.has(kai).await, (0, 70));
}

#[tokio::test]
async fn a_gift_the_wallet_forfeited_first_ends_with_its_drop() {
    let three = funded().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let id = three.leave(gift(100, 1)).await.unwrap();
    let hold: Uuid = sqlx::query_scalar("SELECT gift_hold_id FROM geo_drops WHERE id = $1::uuid")
        .bind(&id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    ledger_tx::unlink_user(&mut tx, aoi.id).await.unwrap();
    ledger_tx::return_held(&mut tx, hold, "account.deleted").await.unwrap();
    tx.commit().await.unwrap();
    ctx.at(ren, three.spot).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_GONE");
    ctx.deliver("identity.user.deleted", aoi.id, json!({ "user_id": aoi.id })).await;
    assert_eq!((three.held().await, three.account("system:forfeited").await), (0, 100));
}

/// The backends that wait for a lock which `holder` has, or which one of those waits for, by now `count` of them.
async fn waiting(db: &PgPool, holder: i32, count: i64) {
    let waits = "WITH first AS (SELECT pid FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))
                 SELECT count(*) FROM pg_stat_activity
                 WHERE pid IN (SELECT pid FROM first) OR pg_blocking_pids(pid) && ARRAY(SELECT pid FROM first)";
    while sqlx::query_scalar::<_, i64>(waits).bind(holder).fetch_one(db).await.unwrap() < count {
        tokio::time::sleep(Duration::from_millis(5)).await;
    }
}

/// The author deletes the drop just after an opening paid: the opening is over in the ledger, and its answer
/// is not read yet. Who opened it is told what they found, not that the drop is gone.
#[tokio::test]
async fn who_was_paid_is_told_so_when_the_author_deletes_it_at_once() {
    let three = funded().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let db = &ctx.app.core.db;
    three.fund(ren, 1).await;
    let id = three.leave(gift(100, 3)).await.unwrap();
    ctx.at(ren, three.spot).await;

    // The opening has the drop and waits for its finder's account; the deletion waits for the opening.
    let mut account = db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
        .bind(ren.id)
        .fetch_one(&mut *account)
        .await
        .unwrap();
    let deleting = async {
        waiting(db, holder, 1).await;
        let deleted = three.call("DeleteDrop", aoi, json!({ "dropId": id }));
        let between = async {
            waiting(db, holder, 2).await;
            // Whoever reads drops from here on comes after both: the opening's answer is read when it is deleted.
            let mut drops = db.begin().await.unwrap();
            let last = async {
                sqlx::query("LOCK TABLE geo_drops IN ACCESS EXCLUSIVE MODE").execute(&mut *drops).await.unwrap();
                drops.commit().await.unwrap();
            };
            let release = async {
                let queued = "SELECT EXISTS (SELECT 1 FROM pg_locks WHERE relation = 'geo_drops'::regclass
                              AND mode = 'AccessExclusiveLock' AND NOT granted)";
                while !sqlx::query_scalar::<_, bool>(queued).fetch_one(&mut *account).await.unwrap() {
                    tokio::time::sleep(Duration::from_millis(5)).await;
                }
                account.commit().await.unwrap();
            };
            tokio::join!(last, release);
        };
        tokio::join!(deleted, between).0
    };
    let opening = three.call("OpenDrop", ren, json!({ "dropId": id }));
    let both = async { tokio::join!(opening, deleting) };
    let (opened, deleted) = tokio::time::timeout(Duration::from_secs(60), both).await.expect("both answered");
    deleted.unwrap();
    let opened = opened.expect("it was opened, and paid")["drop"].take();
    assert!(opened.get("where").is_none(), "its place went with it: {opened}");
    assert_eq!((&opened["gift"]["foundCoins"], &opened["content"]["text"]), (&json!("24"), &json!("ここだよ")));
    assert_eq!((three.has(ren).await, three.has(aoi).await), ((1, 24), (FUND - 34, 0)));
    assert_eq!(three.held().await, 0);
    three.is_gone_for(&[ren, aoi], &id).await;
}

/// Takes `tkl_test,<scopes>` for a token of this account with those scopes.
struct TokensOf(Uuid, ApiTokenKind);

#[async_trait]
impl ApiTokenVerifier for TokensOf {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        let scopes = token.strip_prefix("tkl_test,").ok_or(TokenRejection::Invalid)?;
        Ok(ApiToken {
            name: "test".into(),
            kind: self.1,
            id: Uuid::now_v7(),
            user_id: self.0,
            app_id: None,
            scopes: Scopes::new(scopes.split(',')),
            expires_at: None,
            rate: RateTier { name: "test".into(), per_minute: 0 },
        })
    }
}

#[tokio::test]
async fn an_application_leaves_no_coins_and_takes_none_without_the_wallet_scope() {
    let three = funded().await;
    let Three { ctx, aoi, ren, kai, spot } = &three;
    ctx.app.core.api_tokens.register(Arc::new(TokensOf(ren.id, ApiTokenKind::Personal)));
    let with = |scopes: &str| TestUser { token: format!("tkl_test,{scopes}"), ..ren.clone() };
    let (with_gift, without) = (three.leave(gift(100, 1)).await.unwrap(), three.dropped().await);
    ctx.at(ren, *spot).await;

    let map = with("geo:read,geo:write");
    let leaving = json!({ "position": { "lat": spot.0, "lng": spot.1 }, "text": "x", "audience": "DROP_AUDIENCE_FRIENDS",
                          "gift": { "coins": "100", "shares": 1 }, "idempotencyKey": "attempt-1" });
    let all = with("geo:read,geo:write,wallet:read,wallet:write");
    for token in [&map, &all] {
        assert_eq!(three.call("CreateDrop", token, leaving.clone()).await.unwrap_err(), "SESSION_REQUIRED");
        // It sees that there are coins before it opens the drop.
        let sealed = three.get(token, &with_gift).await.unwrap();
        assert_eq!(sealed["gift"], json!({ "state": "DROP_GIFT_STATE_THERE" }));
    }
    for scopes in ["geo:read,geo:write", "geo:read,geo:write,wallet:read"] {
        assert_eq!(three.open(&with(scopes), &with_gift).await.unwrap_err(), "INSUFFICIENT_SCOPE", "{scopes}");
        assert!(three.get(ren, &with_gift).await.unwrap().get("openedAt").is_none(), "the coins wait for the person");
    }
    three.open(&map, &without).await.unwrap();
    assert_eq!((three.has(ren).await, three.held().await), ((0, 0), 100));

    // The person finds them, and a token reads how many with the wallet's scope.
    three.open(ren, &with_gift).await.unwrap();
    assert_eq!(three.has(ren).await, (0, 70));
    let found = |amount: Value| json!({ "state": "DROP_GIFT_STATE_FOUND", "foundCoins": amount });
    assert_eq!(three.get(&all, &with_gift).await.unwrap()["gift"], found(json!("70")));
    let seen = three.get(&map, &with_gift).await.unwrap();
    assert_eq!(seen["gift"], json!({ "state": "DROP_GIFT_STATE_FOUND" }), "amounts are the wallet's to read");

    // With all of it found, or back with its author, it is a drop like any other.
    let taken = three.leave(gift(100, 1)).await.unwrap();
    three.find(kai, &taken).await;
    assert_eq!(three.open(&map, &taken).await.unwrap()["content"]["text"], "ここだよ");
    let back = three.leave(gift(100, 1)).await.unwrap();
    let takedown = ctx.app.take_down(DROP, &back).await;
    ctx.deliver("admin.content.removed", aoi.id, takedown.removed.clone()).await;
    ctx.app.reverse_takedown(&takedown).await;
    ctx.deliver("admin.content.restored", aoi.id, takedown.restored.clone()).await;
    assert_eq!(three.open(&map, &back).await.unwrap()["content"]["text"], "ここだよ");
}

/// "Opening one that gives coins asks for what the wallet's scopes ask for" (#2861): with them they arrive as for a
/// session, and once, however often the application asks.
#[tokio::test]
async fn a_token_with_the_wallet_scope_finds_the_coins_once() {
    for kind in [ApiTokenKind::OAuth, ApiTokenKind::Personal] {
        let three = funded().await;
        let Three { ctx, aoi, ren, kai, .. } = &three;
        let id = three.leave(gift(100, 3)).await.unwrap();
        ctx.app.core.api_tokens.register(Arc::new(TokensOf(ren.id, kind)));
        ctx.at(ren, three.spot).await;
        let app = TestUser { token: "tkl_test,geo:write,wallet:write".into(), ..ren.clone() };
        // At once, again after it, and by the person themselves.
        let (a, b, c) = tokio::join!(three.open(&app, &id), three.open(&app, &id), three.open(ren, &id));
        for opened in [a.unwrap(), b.unwrap(), c.unwrap(), three.open(&app, &id).await.unwrap()] {
            assert_eq!((&opened["gift"]["foundCoins"], &opened["content"]["text"]), (&json!("24"), &json!("ここだよ")));
        }
        assert_eq!((three.has(ren).await, three.held().await), ((0, 24), 66), "34, less 10 of the fee");
        assert_eq!(three.entries(ren).await, ["geo.drop.gift"]);
        // The next share is the next person's.
        three.find(kai, &id).await;
        assert_eq!((three.has(kai).await, three.has(aoi).await), ((0, 23), (FUND - 100, 0)));
    }
}

#[tokio::test]
async fn a_bot_opens_the_drop_and_leaves_the_coins_to_people() {
    let three = funded().await;
    let Three { ctx, ren, kai, .. } = &three;
    let id = three.leave(gift(100, 1)).await.unwrap();
    sql(ctx, "UPDATE users SET bot = true WHERE id = $1", ren.id).await;
    assert_eq!(three.find(ren, &id).await["content"]["text"], "ここだよ");
    assert_eq!(three.held().await, 100);
    three.find(kai, &id).await;
    assert_eq!(three.has(kai).await, (0, 70));
}

#[tokio::test]
async fn a_bot_s_token_opens_it_without_the_wallet_scope_no_bot_can_have() {
    let three = funded().await;
    let Three { ctx, ren, kai, .. } = &three;
    let id = three.leave(gift(100, 1)).await.unwrap();
    sql(ctx, "UPDATE users SET bot = true WHERE id = $1", ren.id).await;
    ctx.app.core.api_tokens.register(Arc::new(TokensOf(ren.id, ApiTokenKind::Bot)));
    ctx.at(ren, three.spot).await;
    let bot = TestUser { token: "tkl_test,geo:read,geo:write".into(), ..ren.clone() };
    assert_eq!(three.open(&bot, &id).await.unwrap()["content"]["text"], "ここだよ");
    assert_eq!(three.held().await, 100);
    three.find(kai, &id).await;
    assert_eq!(three.has(kai).await, (0, 70));
}

/// Where the coins of the hold of a drop are, by the ledger.
#[derive(Debug, sqlx::FromRow)]
struct Books {
    coins: i64,
    held: i64,
    /// What finders got, the platform's fee on it, and what was forfeited.
    found: i64,
    fee: i64,
    forfeited: i64,
    /// Back in the author's coins.
    back: i64,
    /// How many found something, and how many different people they are.
    finders: i64,
    people: i64,
    /// What the drop says of the same.
    drop_found: i64,
    drop_coins: i64,
    ended: bool,
}

impl Three {
    async fn books(&self, hold: Uuid) -> Books {
        sqlx::query_as(
            "WITH p AS (SELECT p.account, p.delta, e.id FROM wallet_postings p JOIN wallet_entries e ON e.id = p.entry_id
                        WHERE e.id = $1 OR e.hold_id = $1),
                  of AS (SELECT COALESCE(sum(delta) FILTER (WHERE account = 'system:gift_hold'), 0)::bigint AS held,
                                COALESCE(sum(delta) FILTER (WHERE account LIKE 'user:%:earnings'), 0)::bigint AS found,
                                COALESCE(sum(delta) FILTER (WHERE account = 'system:fees'), 0)::bigint AS fee,
                                COALESCE(sum(delta) FILTER (WHERE account = 'system:forfeited'), 0)::bigint AS forfeited,
                                COALESCE(sum(delta) FILTER (WHERE account LIKE 'user:%:coins' AND id <> $1), 0)::bigint AS back,
                                count(*) FILTER (WHERE account LIKE 'user:%:earnings') AS finders,
                                count(DISTINCT account) FILTER (WHERE account LIKE 'user:%:earnings') AS people FROM p)
             SELECT (SELECT amount FROM wallet_entries WHERE id = $1) AS coins, of.*,
                    COALESCE(d.gift_found, of.finders)::bigint AS drop_found,
                    COALESCE(d.gift_coins, (SELECT amount FROM wallet_entries WHERE id = $1)) AS drop_coins,
                    d.id IS NULL OR d.ended_at IS NOT NULL AS ended
             FROM of LEFT JOIN geo_drops d ON d.gift_hold_id = $1",
        )
        .bind(hold)
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap()
    }

    /// `user` opens it, if they can: what is answered while it ends is not looked at.
    async fn tries(&self, user: &TestUser, id: &str) {
        let _ = self.call("OpenDrop", user, json!({ "dropId": id })).await;
    }

    /// The balances of `user` are what the ledger says they are.
    async fn agrees(&self, user: &TestUser) -> bool {
        let (coins, earnings) = self.has(user).await;
        let (by_coins, by_earnings): (i64, i64) = sqlx::query_as(
            "SELECT COALESCE(sum(delta) FILTER (WHERE account = 'user:' || $1 || ':coins'), 0)::bigint,
                    COALESCE(sum(delta) FILTER (WHERE account = 'user:' || $1 || ':earnings'), 0)::bigint
             FROM wallet_postings WHERE account LIKE 'user:' || $1 || ':%'",
        )
        .bind(user.id.to_string())
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap();
        (coins, earnings) == (by_coins, by_earnings)
    }
}

/// Whatever happens to a drop and its people, in whichever order: every coin that was put in is in one place.
#[tokio::test]
async fn whatever_happens_no_coin_is_made_or_lost() {
    let mut three = three_with(GeoConfig { drops_per_day: 1000, ..Default::default() }).await;
    // How many of the gifts had something found, returned, forfeited.
    let mut reached = [0; 3];
    for seed in 0..24_u64 {
        let mut rng = StdRng::seed_from_u64(seed);
        let app = &three.ctx.app;
        let author = app.user("author").await;
        let mut friends = Vec::new();
        for _ in 0..4 {
            let friend = app.user("friend").await;
            three.ctx.befriend(&author, &friend).await;
            three.ctx.at(&friend, three.spot).await;
            friends.push(friend);
        }
        let everybody: Vec<_> = friends.iter().cloned().chain([author.clone()]).collect();
        three.fund(&author, FUND).await;
        three.aoi = author;
        let (ctx, aoi) = (&three.ctx, &three.aoi);
        let (coins, shares) = (rng.random_range(50..=FUND), [1, 3, 5, 10][rng.random_range(0..4)]);
        let id = three.leave(gift(coins, shares)).await.unwrap();
        let hold: Uuid = sqlx::query_scalar("SELECT gift_hold_id FROM geo_drops WHERE id = $1::uuid")
            .bind(&id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        let mut erased = Vec::new();
        let mut done = vec![format!("seed {seed}: {coins} among {shares}")];
        for step in 0..9 {
            let (one, other) = (rng.random_range(0..friends.len()), rng.random_range(0..friends.len()));
            let (a, b) = (&friends[one], &friends[other]);
            // What ends it comes in the later steps.
            let what = rng.random_range(0..if step < 4 { 9 } else { 14 });
            done.push(format!("{what} by {one} and {other}"));
            match what {
                0..=2 => three.tries(a, &id).await,
                // Two at once, or one of them on two devices.
                3 | 4 => {
                    tokio::join!(three.tries(a, &id), three.tries(b, &id));
                }
                5 => {
                    let (method, blocker, blocked) = match rng.random_range(0..3) {
                        0 => ("BlockUser", aoi, a),
                        1 => ("BlockUser", a, aoi),
                        _ => ("RemoveFriend", aoi, a),
                    };
                    let path = format!("tokuly.social.v1.FriendService/{method}");
                    let _ = ctx.app.call::<_, Value>(&path, Some(blocker), &json!({ "userId": blocked.id })).await;
                }
                6 => sql(ctx, "UPDATE users SET banned_at = now() WHERE id = $1", aoi.id).await,
                7 => sql(ctx, "UPDATE users SET banned_at = NULL WHERE id = $1", aoi.id).await,
                8 if friends.len() > 1 => {
                    let gone = friends.remove(one);
                    sql(ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", gone.id).await;
                    ctx.deliver("identity.user.deleted", gone.id, json!({ "user_id": gone.id })).await;
                    erased.push(gone.id);
                }
                9 | 10 => {
                    let delete = three.call("DeleteDrop", aoi, json!({ "dropId": id }));
                    let ((), deleted, ()) = tokio::join!(three.tries(a, &id), delete, three.tries(b, &id));
                    // An author who is gone or shut out deletes nothing; anybody else can.
                    drop(deleted);
                }
                11 if !three.books(hold).await.ended => {
                    let takedown = ctx.app.take_down(DROP, &id).await;
                    ctx.deliver("admin.content.removed", aoi.id, takedown.removed.clone()).await;
                    three.tries(a, &id).await;
                    ctx.app.reverse_takedown(&takedown).await;
                    ctx.deliver("admin.content.restored", aoi.id, takedown.restored.clone()).await;
                }
                12 => {
                    let ends = "UPDATE geo_drops SET ends_at = now() - interval '1 second' WHERE id = $1";
                    sql(ctx, ends, id.parse().unwrap()).await;
                    let (_, ended) = tokio::join!(three.tries(a, &id), ctx.geo.sweep());
                    ended.unwrap();
                }
                13 => {
                    sql(ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", aoi.id).await;
                    if rng.random_bool(0.5) {
                        // The wallet hears of it first.
                        let mut tx = ctx.app.core.db.begin().await.unwrap();
                        ledger_tx::unlink_user(&mut tx, aoi.id).await.unwrap();
                        ledger_tx::return_held(&mut tx, hold, "account.deleted").await.unwrap();
                        tx.commit().await.unwrap();
                    }
                    let deleted = ctx.deliver("identity.user.deleted", aoi.id, json!({ "user_id": aoi.id }));
                    tokio::join!(three.tries(a, &id), deleted);
                    erased.push(aoi.id);
                }
                _ => {}
            }
            let books = three.books(hold).await;
            let placed = books.held + books.found + books.fee + books.back + books.forfeited;
            assert_eq!((placed, books.drop_coins), (books.coins, coins), "{books:?} {done:?}");
            assert_eq!((books.finders, books.people), (books.drop_found, books.finders), "{books:?} {done:?}");
            assert!(books.held >= 0 && books.finders <= i64::from(shares), "{books:?} {done:?}");
            assert!(!books.ended || books.held == 0, "{books:?} {done:?}");
            assert!(books.forfeited == 0 || erased.contains(&aoi.id), "{books:?} {done:?}");
        }
        three.time_is_up(&id).await;
        let books = three.books(hold).await;
        assert_eq!((books.held, books.found + books.fee + books.back + books.forfeited), (0, coins), "{done:?}");
        for (count, coins) in reached.iter_mut().zip([books.found, books.back, books.forfeited]) {
            *count += i32::from(coins > 0);
        }
        for user in &everybody {
            assert!(three.agrees(user).await, "{done:?}");
        }
    }
    assert!(reached.iter().all(|gifts| *gifts > 1), "every end is among them: {reached:?}");
}

#[tokio::test]
async fn the_export_says_what_was_put_in_and_what_was_found() {
    let three = funded().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let id = three.leave(gift(300, 3)).await.unwrap();
    three.find(ren, &id).await;
    let exporter = ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "geo").unwrap();
    let (aois, rens) = (exporter.export(aoi.id).await.unwrap(), exporter.export(ren.id).await.unwrap());
    let drop = &aois["drops"][0];
    assert_eq!((&drop["gift_coins"], &drop["gift_shares"], &drop["gift_found"]), (&json!(300), &json!(3), &json!(1)));
    assert_eq!(rens["drops_opened"][0]["gift_coins"], 70);
}
