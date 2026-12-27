//! A gift of coins in a drop: held when it is made, found by the first who open
//! it, and back with its author when it ends, whichever way.
use std::sync::Arc;

use async_trait::async_trait;
use serde_json::{Value, json};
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
    assert!(on_map.contains("コイン入り") && !on_map.contains("300"), "{on_map}");
    let told = ctx.notifications_for(ren.id, "geo.drop").await;
    let told = serde_json::to_string(&told.iter().map(|told| format!("{told:?}")).collect::<Vec<_>>()).unwrap();
    assert!(told.contains("コインのギフト入り") && !told.contains("300"), "{told}");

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
    assert_eq!(found, ["24".to_owned(), "25".to_owned()], "34 and 35, less the fee");
    assert_eq!(three.held().await, 34);
    three.time_is_up(&id).await;
    assert_eq!((three.has(aoi).await, three.held().await), ((FUND - 100 - 69, 0), 0));
    assert_eq!(three.entries(aoi).await[0], "geo.drop.returned");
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
        (gift(9, 1), "DROP_GIFT_AMOUNT"),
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
        json!({ "minCoins": "10", "maxCoins": "2000", "shares": [1, 3, 5, 10], "platformFeePercent": 30 })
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
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_POSITION_MOCKED");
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

/// Takes `tkl_test,<scopes>` for a token of this account with those scopes.
struct TokensOf(Uuid);

#[async_trait]
impl ApiTokenVerifier for TokensOf {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        let scopes = token.strip_prefix("tkl_test,").ok_or(TokenRejection::Invalid)?;
        Ok(ApiToken {
            kind: ApiTokenKind::Personal,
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
async fn an_application_moves_no_coins_without_the_wallet() {
    let three = funded().await;
    let Three { ctx, ren, spot, .. } = &three;
    ctx.app.core.api_tokens.register(Arc::new(TokensOf(ren.id)));
    let with = |scopes: &str| TestUser { token: format!("tkl_test,{scopes}"), ..ren.clone() };
    let (with_gift, without) = (three.leave(gift(100, 1)).await.unwrap(), three.dropped().await);
    ctx.at(ren, *spot).await;

    let map = with("geo:read,geo:write");
    let leaving = json!({ "position": { "lat": spot.0, "lng": spot.1 }, "text": "x", "audience": "DROP_AUDIENCE_FRIENDS",
                          "gift": { "coins": "100", "shares": 1 }, "idempotencyKey": "attempt-1" });
    let all = with("geo:read,geo:write,wallet:read,wallet:write");
    for token in [&map, &all] {
        assert_eq!(three.call("CreateDrop", token, leaving.clone()).await.unwrap_err(), "SESSION_REQUIRED");
    }
    three.open(&map, &without).await.unwrap();
    assert_eq!(three.open(&map, &with_gift).await.unwrap_err(), "INSUFFICIENT_SCOPE");
    assert!(three.get(ren, &with_gift).await.unwrap().get("openedAt").is_none(), "the coins wait for the person");
    assert_eq!(three.held().await, 100);

    let payer = with("geo:read,geo:write,wallet:write");
    let opened = three.open(&payer, &with_gift).await.unwrap();
    assert_eq!((&opened["gift"]["foundCoins"], three.has(ren).await), (&json!("70"), (0, 70)));
    let seen = three.get(&map, &with_gift).await.unwrap();
    assert_eq!(seen["gift"], json!({ "state": "DROP_GIFT_STATE_FOUND" }), "amounts are the wallet's to read");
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
