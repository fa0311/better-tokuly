//! A mini app's token spends and collects coins as any OAuth token does: through
//! the same RPCs, with `wallet:write`, within the person's own spending limit.
//! Paying the application's developer is another matter: the application asks,
//! and the person confirms with their own session (`AppPaymentService`).
use std::sync::{Arc, Mutex};

use axum::{body::Body, extract::ConnectInfo};
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_dev::{Dev, DevConfig};
use tokuly_media::{Media, MediaConfig, testing::ready_image};
use tokuly_proto::media::AssetPurpose;
use tokuly_quest::{Quest, QuestConfig};
use tokuly_stamp::{Stamp, StampConfig};
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::{Wallet, WalletConfig, ledger, ledger_tx};
use tower::ServiceExt as _;
use uuid::Uuid;

const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "1400", "1900", "2400"];

struct World {
    app: TestApp,
    dev: Dev,
    wallet: Wallet,
    http: axum::Router,
}

impl World {
    async fn start() -> Self {
        let mut domains = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            Media::new(c(), MediaConfig::default()).expect("media");
            let stamp =
                Stamp::new(c(), i(), StampConfig { seed_official: false, ..Default::default() }).expect("stamp");
            let wallet = Wallet::new(c(), i(), WalletConfig::default()).expect("wallet");
            let dev = Dev::new(c(), i(), DevConfig { webhook_allow_private: true, ..Default::default() }).expect("dev");
            let quest = Quest::new(c(), i(), QuestConfig::default()).expect("quest");
            let router = quest.register(dev.register(wallet.register(stamp.register(identity.register(router)))));
            domains = Some((dev, wallet));
            router
        })
        .await;
        let (dev, wallet) = domains.expect("register ran");
        let http = dev.http_routes();
        Self { app, dev, wallet, http }
    }

    async fn call(&self, by: &TestUser, method: &str, request: Value) -> Value {
        self.app.call(&format!("tokuly.{method}"), Some(by), &request).await.unwrap_or_else(|e| panic!("{method}: {e}"))
    }

    async fn refusal(&self, by: &TestUser, method: &str, request: Value) -> String {
        let answer: Result<Value, _> = self.app.call(&format!("tokuly.{method}"), Some(by), &request).await;
        answer.expect_err(method).reason
    }

    /// A pack in the store at `price` coins.
    async fn pack(&self, creator: &TestUser, moderator: &TestUser, price: i32) -> String {
        let draft = json!({ "name": "ゆうりょう", "description": "pack", "price": price });
        let created = self.call(creator, "stamp.v1.StampStudioService/CreatePack", draft).await;
        let id = created["pack"]["summary"]["id"].as_str().unwrap().to_owned();
        let image = ready_image(&self.app.core, creator.id, AssetPurpose::ASSET_PURPOSE_STAMP).await.unwrap().id;
        let stamps = json!({ "packId": id, "stamps": [{ "assetId": image, "name": "stamp" }] });
        self.call(creator, "stamp.v1.StampStudioService/AddStamps", stamps).await;
        self.call(creator, "stamp.v1.StampStudioService/SubmitPack", json!({ "packId": id })).await;
        self.call(moderator, "stamp.v1.StampReviewService/ApprovePack", json!({ "packId": id })).await;
        id
    }

    /// An approved mini app of a public client that asks for `scopes`.
    async fn mini_app(&self, owner: &TestUser, moderator: &TestUser, scopes: &[&str]) -> String {
        let app = json!({ "name": "Shop", "description": "shop", "homepageUrl": "https://shop.example",
            "redirectUris": ["https://shop.example/back"], "scopes": ["notes:read"], "clientType": "APP_CLIENT_TYPE_PUBLIC" });
        let created = self.call(owner, "dev.v1.AppService/CreateApp", app).await;
        let id = created["app"]["id"].as_str().unwrap().to_owned();
        let manifest =
            json!({ "appId": id, "name": "Shop", "launchUrl": "https://shop.example/app", "scopes": scopes });
        let set = self.call(owner, "dev.v1.MiniAppService/SetMiniAppManifest", manifest).await;
        self.call(owner, "dev.v1.MiniAppService/SubmitMiniApp", json!({ "appId": id })).await;
        let decision = json!({ "appId": id, "revision": set["review"]["revision"], "approve": true });
        self.call(moderator, "dev.v1.MiniAppReviewService/ReviewMiniApp", decision).await;
        id
    }

    /// `person` allows the mini app `scopes`; the page redeems its code.
    async fn token(&self, person: &TestUser, app_id: &str, scopes: &[&str]) -> TestUser {
        self.call(person, "dev.v1.MiniAppService/GrantMiniApp", json!({ "appId": app_id, "scopes": scopes })).await;
        let verifier = tokuly_core::ids::random_base62(64);
        let challenge = tokuly_core::keys::b64url(&Sha256::digest(verifier.as_bytes()));
        let asked = json!({ "appId": app_id, "scopes": scopes, "codeChallenge": challenge });
        let answer = self.call(person, "dev.v1.MiniAppService/AuthorizeMiniApp", asked).await;
        let code = answer["code"].as_str().expect("a code");
        let form = format!("grant_type=authorization_code&client_id={app_id}&code={code}&code_verifier={verifier}");
        let request = axum::http::Request::post("/oauth/token")
            .header("content-type", "application/x-www-form-urlencoded")
            .extension(ConnectInfo(std::net::SocketAddr::from(([10, 9, 8, 7], 0))))
            .body(Body::from(form))
            .unwrap();
        let reply = self.http.clone().oneshot(request).await.unwrap();
        let body = axum::body::to_bytes(reply.into_body(), 1 << 20).await.unwrap();
        let tokens: Value = serde_json::from_slice(&body).unwrap();
        let access = tokens["access_token"].as_str().unwrap_or_else(|| panic!("{tokens}"));
        TestUser { token: access.to_owned(), ..person.clone() }
    }

    async fn coins(&self, person: &TestUser) -> i64 {
        ledger::balance(&self.app.core, person.id).await.unwrap().coins
    }
}

#[tokio::test]
async fn a_mini_app_spends_within_the_persons_limit_and_only_with_the_wallet() {
    const PURCHASE: &str = "stamp.v1.StampLibraryService/PurchasePack";
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let moderator = w.app.user_with_roles("mod", &["moderator"]).await;
    let (first, second) = (w.pack(&dana, &moderator, 100).await, w.pack(&dana, &moderator, 100).await);
    ledger::grant(&w.app.core, eve.id, 1000, "test.fund", "fund:eve:mini-app", json!({})).await.unwrap();
    w.call(&eve, "wallet.v1.WalletService/SetSpendingLimit", json!({ "limitYen": "150" })).await;
    let app = w.mini_app(&dana, &moderator, &["stamp:write", "wallet:write"]).await;
    let buy = |pack: &str| json!({ "packId": pack, "expectedPrice": 100 });

    // Stamps alone do not pay.
    let stamps_only = w.token(&eve, &app, &["stamp:write"]).await;
    assert_eq!(w.refusal(&stamps_only, PURCHASE, buy(&first)).await, "INSUFFICIENT_SCOPE");
    assert_eq!(w.coins(&eve).await, 1000);

    let shop = w.token(&eve, &app, &["stamp:write", "wallet:write"]).await;
    w.call(&shop, PURCHASE, buy(&first)).await;
    assert_eq!(w.coins(&eve).await, 900);
    // Asked again it charges nothing, and past the limit nothing either.
    w.call(&shop, PURCHASE, buy(&first)).await;
    assert_eq!(w.refusal(&shop, PURCHASE, buy(&second)).await, "SPENDING_LIMIT_REACHED");
    assert_eq!(w.coins(&eve).await, 900);

    // The limit is the person's to set, and so is buying coins.
    let raise = json!({ "limitYen": "100000" });
    assert_eq!(w.refusal(&shop, "wallet.v1.WalletService/SetSpendingLimit", raise).await, "SESSION_REQUIRED");
    assert_eq!(w.refusal(&shop, "wallet.v1.WalletService/StartPurchase", json!({})).await, "SESSION_REQUIRED");
}

#[tokio::test]
async fn a_mini_app_collects_a_missions_reward_for_the_person_with_both_scopes() {
    const CLAIM: &str = "quest.v1.MissionService/ClaimMission";
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let moderator = w.app.user_with_roles("mod", &["moderator"]).await;
    let app = w.mini_app(&dana, &moderator, &["quest:read", "quest:write", "wallet:write"]).await;
    w.call(&eve, "quest.v1.MissionService/ListMissions", json!({})).await;
    let (mission, reward): (Uuid, i32) = sqlx::query_as(
        "UPDATE quest_missions SET progress = target, completed_at = now()
         WHERE user_id = $1 AND period = 1 AND slot = 0 RETURNING id, reward_coins",
    )
    .bind(eve.id)
    .fetch_one(&w.app.core.db)
    .await
    .unwrap();
    assert!(reward > 0);
    let claim = json!({ "missionId": mission });

    for one in [["quest:write"], ["wallet:write"]] {
        let token = w.token(&eve, &app, &one).await;
        assert_eq!(w.refusal(&token, CLAIM, claim.clone()).await, "INSUFFICIENT_SCOPE", "{one:?}");
    }
    assert_eq!(w.coins(&eve).await, 0);
    let both = w.token(&eve, &app, &["quest:write", "wallet:write"]).await;
    // Asked again it grants nothing more.
    for granted in [true, false] {
        let answer = w.call(&both, CLAIM, claim.clone()).await;
        assert_eq!(answer["granted"].as_bool().unwrap_or(false), granted);
        assert_eq!(w.coins(&eve).await, i64::from(reward));
    }
}

const REQUEST: &str = "dev.v1.AppPaymentService/RequestAppPayment";
const GET: &str = "dev.v1.AppPaymentService/GetAppPayment";
const CONFIRM: &str = "dev.v1.AppPaymentService/ConfirmAppPayment";
const DECLINE: &str = "dev.v1.AppPaymentService/DeclineAppPayment";
const REFUND: &str = "dev.v1.AppPaymentService/RefundAppPayment";

impl World {
    async fn earnings(&self, person: &TestUser) -> i64 {
        ledger::balance(&self.app.core, person.id).await.unwrap().earnings
    }

    /// `by` asks for a payment of `amount` under `key`; the payment's ID.
    async fn asked(&self, by: &TestUser, app: &str, amount: i64, key: &str) -> String {
        let ask =
            json!({ "appId": app, "amount": amount, "title": "Extra lives", "reference": key, "idempotencyKey": key });
        let answer = self.call(by, REQUEST, ask).await;
        assert_eq!(answer["payment"]["state"], "APP_PAYMENT_STATE_REQUESTED");
        answer["payment"]["id"].as_str().unwrap().to_owned()
    }

    async fn state(&self, by: &TestUser, id: &str) -> String {
        self.call(by, GET, json!({ "id": id })).await["payment"]["state"].as_str().unwrap().to_owned()
    }
}

/// An application asks and the person pays with their own session: no token moves coins to its developer.
#[tokio::test]
async fn a_person_pays_an_applications_owner_by_confirming_it_themselves() {
    let w = World::start().await;
    let (dana, eve, fay) = (w.app.user("dana").await, w.app.user("eve").await, w.app.user("fay").await);
    let moderator = w.app.user_with_roles("mod", &["moderator"]).await;
    ledger::grant(&w.app.core, eve.id, 1000, "test.fund", "fund:eve:payments", json!({})).await.unwrap();
    let app = w.mini_app(&dana, &moderator, &["wallet:write"]).await;
    let shop = w.token(&eve, &app, &["wallet:write"]).await;

    // Asking moves nothing, and asking again under the key is the same payment.
    let id = w.asked(&shop, "", 100, "order-0001").await;
    assert_eq!(w.asked(&shop, &app, 100, "order-0001").await, id);
    let other =
        json!({ "amount": 200, "title": "Extra lives", "reference": "order-0001", "idempotencyKey": "order-0001" });
    assert_eq!(w.refusal(&shop, REQUEST, other).await, "IDEMPOTENCY_KEY_REUSED");
    assert_eq!(w.coins(&eve).await, 1000);

    // The application cannot pay itself, nor decide for the person; nobody else can either.
    let it = json!({ "id": id });
    assert_eq!(w.refusal(&shop, CONFIRM, it.clone()).await, "SESSION_REQUIRED");
    assert_eq!(w.refusal(&shop, DECLINE, it.clone()).await, "SESSION_REQUIRED");
    assert_eq!(w.refusal(&fay, CONFIRM, it.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!(w.refusal(&dana, CONFIRM, it.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (1000, 0));

    let paid = w.call(&eve, CONFIRM, it.clone()).await;
    assert_eq!(paid["payment"]["state"], "APP_PAYMENT_STATE_PAID");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70), "the fee is 30 percent");
    // Again it answers and moves nothing.
    assert_eq!(w.call(&eve, CONFIRM, it.clone()).await["payment"]["state"], "APP_PAYMENT_STATE_PAID");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));

    // Two confirmations at once pay once.
    let twice = json!({ "id": w.asked(&shop, "", 100, "order-0002").await });
    let (one, two) = tokio::join!(w.call(&eve, CONFIRM, twice.clone()), w.call(&eve, CONFIRM, twice.clone()));
    assert_eq!(
        (&one["payment"]["state"], &two["payment"]["state"]),
        (&json!("APP_PAYMENT_STATE_PAID"), &json!("APP_PAYMENT_STATE_PAID"))
    );
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (800, 140));

    // The application reads it with the person's token of it, the owner as the owner; the owner is not told who paid.
    assert_eq!(w.state(&shop, &id).await, "APP_PAYMENT_STATE_PAID");
    let for_owner = w.call(&dana, GET, it.clone()).await;
    assert_eq!(for_owner["payment"]["net"], "70");
    assert!(!for_owner["payment"]["appUserId"].as_str().unwrap().is_empty());
    assert!(!for_owner.to_string().contains(&eve.id.to_string()));
    let history = w.call(&dana, "wallet.v1.WalletService/ListLedgerEntries", json!({})).await;
    assert!(!history.to_string().contains(&eve.id.to_string()), "{history}");
    assert_eq!(w.refusal(&fay, GET, it.clone()).await, "PAYMENT_NOT_FOUND");

    // Giving it back is the owner's: not the application's acting for the payer.
    assert_eq!(w.refusal(&shop, REFUND, it.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!(w.call(&dana, REFUND, it.clone()).await["payment"]["state"], "APP_PAYMENT_STATE_REFUNDED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));
    assert_eq!(w.call(&dana, REFUND, it.clone()).await["payment"]["state"], "APP_PAYMENT_STATE_REFUNDED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70), "once");
    assert_eq!(w.refusal(&eve, CONFIRM, it.clone()).await, "PAYMENT_REFUNDED");
    assert_eq!(w.refusal(&eve, DECLINE, it).await, "PAYMENT_REFUNDED");
    assert_eq!(w.coins(&eve).await, 900);
    // Both histories say of the refund what they say of the payment: which application, and what for.
    for account in [&eve, &dana] {
        let history = w.call(account, "wallet.v1.WalletService/ListLedgerEntries", json!({})).await;
        let memo = |reason: &str| -> Value {
            let entries = history["entries"].as_array().unwrap();
            // The oldest of its kind is the one of `id`.
            let entry = entries.iter().rfind(|entry| entry["reason"] == reason).unwrap();
            serde_json::from_str(entry["memoJson"].as_str().unwrap()).unwrap()
        };
        let refunded = memo("dev.payment.refunded");
        assert_eq!(refunded, memo("dev.payment"));
        assert_eq!((&refunded["payment_id"], &refunded["app_id"]), (&json!(id), &json!(app)));
        assert!(refunded["app_name"].as_str().is_some_and(|name| !name.is_empty()));
        assert!(refunded["title"].as_str().is_some_and(|title| !title.is_empty()));
        if account.id == dana.id {
            assert!(!history.to_string().contains(&eve.id.to_string()), "{history}");
        }
    }
}

impl World {
    /// `person` allows an application `wallet:write` on the consent screen; its token.
    async fn consented(&self, person: &TestUser, app_id: &str, redirect_uri: &str) -> TestUser {
        let verifier = tokuly_core::ids::random_base62(64);
        let challenge = tokuly_core::keys::b64url(&Sha256::digest(verifier.as_bytes()));
        let request = json!({ "request": { "clientId": app_id, "redirectUri": redirect_uri, "responseType": "code",
            "scope": "wallet:write", "codeChallenge": challenge, "codeChallengeMethod": "S256" } });
        let answer = self.call(person, "dev.v1.AuthorizationService/ApproveAuthorization", request).await;
        let back = reqwest::Url::parse(answer["redirectUrl"].as_str().unwrap()).unwrap();
        let code = back.query_pairs().find(|(name, _)| name == "code").expect("a code").1.into_owned();
        let form = [
            ("grant_type", "authorization_code"),
            ("client_id", app_id),
            ("code", &code),
            ("code_verifier", &verifier),
            ("redirect_uri", redirect_uri),
        ];
        let form = reqwest::Url::parse_with_params("https://form.example", form).unwrap().query().unwrap().to_owned();
        let request = axum::http::Request::post("/oauth/token")
            .header("content-type", "application/x-www-form-urlencoded")
            .extension(ConnectInfo(std::net::SocketAddr::from(([10, 9, 8, 7], 0))))
            .body(Body::from(form))
            .unwrap();
        let reply = self.http.clone().oneshot(request).await.unwrap();
        let body = axum::body::to_bytes(reply.into_body(), 1 << 20).await.unwrap();
        let tokens: Value = serde_json::from_slice(&body).unwrap();
        let access = tokens["access_token"].as_str().unwrap_or_else(|| panic!("{tokens}"));
        TestUser { token: access.to_owned(), ..person.clone() }
    }
}

/// An application that is no mini app sends the person to Tokuly's page for the payment, which sends them back
/// to an address the application registered and to no other.
#[tokio::test]
async fn an_application_sends_the_person_to_pay_and_gets_them_back_where_it_registered() {
    // A name in another alphabet, with a query of its own; and an app on the person's computer.
    const SHOP: &str = "https://xn--y8j6b9ett.xn--w8j2f.example/paid?lang=ja";
    const LOCAL: &str = "http://127.0.0.1/paid";
    let w = World::start().await;
    let (dana, eve, fay) = (w.app.user("dana").await, w.app.user("eve").await, w.app.user("fay").await);
    ledger::grant(&w.app.core, eve.id, 1000, "test.fund", "fund:eve:pay-page", json!({})).await.unwrap();
    let app = json!({ "name": "Shop", "homepageUrl": "https://shop.example", "redirectUris": [SHOP, LOCAL],
        "scopes": ["wallet:write"], "clientType": "APP_CLIENT_TYPE_PUBLIC" });
    let created = w.call(&dana, "dev.v1.AppService/CreateApp", app).await;
    let app = created["app"]["id"].as_str().unwrap().to_owned();
    let shop = w.consented(&eve, &app, SHOP).await;
    let ask = |key: &str, redirect_uri: &str| json!({ "amount": 100, "title": "Extra lives", "idempotencyKey": key, "redirectUri": redirect_uri });

    // As the consent screen refuses it: what is not registered, to the letter.
    for (n, other) in [
        "https://evil.example/paid",
        "https://xn--y8j6b9ett.xn--w8j2f.example/paid",
        "https://xn--y8j6b9ett.xn--w8j2f.example/paid?lang=ja&next=https://evil.example",
        "https://xn--y8j6b9ett.xn--w8j2f.example/paid?lang=ja#x",
        "https://xn--y8j6b9ett.xn--w8j2f.example/",
        "http://127.0.0.1/elsewhere",
        "javascript:alert(1)",
        "/paid",
    ]
    .iter()
    .enumerate()
    {
        assert_eq!(
            w.refusal(&shop, REQUEST, ask(&format!("mismatch-{n}"), other)).await,
            "REDIRECT_URI_MISMATCH",
            "{other}"
        );
    }

    let asked = w.call(&shop, REQUEST, ask("order-0001", SHOP)).await;
    let it = json!({ "id": asked["payment"]["id"] });
    let id = asked["payment"]["id"].as_str().unwrap();
    assert!(asked["confirmUrl"].as_str().unwrap().ends_with(&format!("/pay/{id}")), "{asked}");
    // The key is of this payment, the address included.
    assert_eq!(w.refusal(&shop, REQUEST, ask("order-0001", LOCAL)).await, "IDEMPOTENCY_KEY_REUSED");

    // The page has who asks and where it leads; there is no way back before the answer, and none of it for others.
    let shown = w.call(&eve, GET, it.clone()).await;
    assert_eq!((&shown["app"]["name"], &shown["redirectHost"]), (&json!("Shop"), &json!("とくりー.ゆき.example")));
    assert_eq!(shown["redirectUrl"], Value::Null);
    for other in [&shop, &dana] {
        let read = w.call(other, GET, it.clone()).await;
        assert_eq!((&read["app"], &read["redirectHost"]), (&Value::Null, &Value::Null));
    }
    assert_eq!(w.refusal(&fay, GET, it.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!(w.refusal(&shop, CONFIRM, it.clone()).await, "SESSION_REQUIRED");

    let paid = w.call(&eve, CONFIRM, it.clone()).await;
    let back = format!("{SHOP}&payment_id={id}&payment_state=paid");
    assert_eq!(paid["redirectUrl"], json!(back));
    assert_eq!(w.call(&eve, GET, it.clone()).await["redirectUrl"], json!(back), "opened again");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));

    // A no goes back too, to any port of the person's own computer.
    let local = w.call(&shop, REQUEST, ask("order-0002", "http://127.0.0.1:49152/paid")).await;
    let id = local["payment"]["id"].as_str().unwrap();
    let declined = w.call(&eve, DECLINE, json!({ "id": id })).await;
    assert_eq!(
        declined["redirectUrl"],
        json!(format!("http://127.0.0.1:49152/paid?payment_id={id}&payment_state=declined"))
    );

    // One that ran out leads back, without an answer.
    let late = w.call(&shop, REQUEST, ask("order-0003", SHOP)).await;
    let id = late["payment"]["id"].as_str().unwrap();
    sqlx::query("UPDATE dev_app_payments SET expires_at = now() - interval '1 minute' WHERE id = $1::uuid")
        .bind(id)
        .execute(&w.app.core.db)
        .await
        .unwrap();
    let ran_out = w.call(&eve, GET, json!({ "id": id })).await;
    assert_eq!(ran_out["redirectUrl"], json!(format!("{SHOP}&payment_id={id}&payment_state=expired")));

    // Asked for without an address, it leads nowhere.
    let nowhere = w.call(&shop, REQUEST, ask("order-0004", "")).await;
    let answer = w.call(&eve, CONFIRM, json!({ "id": nowhere["payment"]["id"] })).await;
    assert_eq!(answer["redirectUrl"], Value::Null);

    // An address its owner took out since leads nobody there; the payment itself still counts.
    let taken_out = w.call(&shop, REQUEST, ask("order-0005", SHOP)).await;
    let it = json!({ "id": taken_out["payment"]["id"] });
    let update = json!({ "appId": app, "name": "Shop", "redirectUris": [LOCAL], "scopes": ["wallet:write"] });
    w.call(&dana, "dev.v1.AppService/UpdateApp", update).await;
    assert_eq!(w.call(&eve, GET, it.clone()).await["redirectHost"], Value::Null);
    let answer = w.call(&eve, CONFIRM, it).await;
    assert_eq!((&answer["payment"]["state"], &answer["redirectUrl"]), (&json!("APP_PAYMENT_STATE_PAID"), &Value::Null));
}

/// What refuses a payment, and that nothing moved.
#[tokio::test]
async fn a_payment_that_is_refused_moves_nothing() {
    let w = World::start().await;
    let (dana, eve, fay) = (w.app.user("dana").await, w.app.user("eve").await, w.app.user("fay").await);
    let moderator = w.app.user_with_roles("mod", &["moderator"]).await;
    ledger::grant(&w.app.core, eve.id, 1000, "test.fund", "fund:eve:refused", json!({})).await.unwrap();
    let app = w.mini_app(&dana, &moderator, &["stamp:write", "wallet:write"]).await;
    let shop = w.token(&eve, &app, &["stamp:write", "wallet:write"]).await;
    let ask = |amount: i64, title: &str, key: &str| json!({ "appId": app, "amount": amount, "title": title, "idempotencyKey": key });

    // What cannot be asked for.
    let stamps_only = w.token(&fay, &app, &["stamp:write"]).await;
    assert_eq!(w.refusal(&stamps_only, REQUEST, ask(100, "Lives", "refused-01")).await, "INSUFFICIENT_SCOPE");
    assert_eq!(w.refusal(&fay, REQUEST, ask(100, "Lives", "refused-02")).await, "MINI_APP_SCOPE_NOT_GRANTED");
    assert_eq!(w.refusal(&shop, REQUEST, ask(0, "Lives", "refused-03")).await, "AMOUNT_INVALID");
    assert_eq!(w.refusal(&shop, REQUEST, ask(10_001, "Lives", "refused-04")).await, "AMOUNT_INVALID");
    assert_eq!(w.refusal(&shop, REQUEST, ask(100, " ", "refused-05")).await, "TITLE_INVALID");
    assert_eq!(w.refusal(&shop, REQUEST, ask(100, "Lives", "short")).await, "IDEMPOTENCY_KEY_INVALID");
    // The owner in their own mini app, with Tokuly's own client asking for it.
    w.call(&dana, "dev.v1.MiniAppService/GrantMiniApp", json!({ "appId": app, "scopes": ["wallet:write"] })).await;
    assert_eq!(w.refusal(&dana, REQUEST, ask(100, "Lives", "refused-06")).await, "OWN_APPLICATION");

    // Declined, and run out.
    let declined = json!({ "id": w.asked(&shop, "", 100, "refused-07").await });
    assert_eq!(w.call(&eve, DECLINE, declined.clone()).await["payment"]["state"], "APP_PAYMENT_STATE_DECLINED");
    assert_eq!(w.refusal(&eve, CONFIRM, declined).await, "PAYMENT_DECLINED");
    let late = w.asked(&shop, "", 100, "refused-08").await;
    sqlx::query("UPDATE dev_app_payments SET expires_at = now() - interval '1 minute' WHERE id = $1::uuid")
        .bind(&late)
        .execute(&w.app.core.db)
        .await
        .unwrap();
    assert_eq!(w.state(&shop, &late).await, "APP_PAYMENT_STATE_EXPIRED");
    assert_eq!(w.refusal(&eve, CONFIRM, json!({ "id": late })).await, "PAYMENT_EXPIRED");

    // The person's own limit, and what they have.
    w.call(&eve, "wallet.v1.WalletService/SetSpendingLimit", json!({ "limitYen": "150" })).await;
    let within = json!({ "id": w.asked(&shop, "", 100, "refused-09").await });
    w.call(&eve, CONFIRM, within.clone()).await;
    assert_eq!(w.refusal(&eve, DECLINE, within).await, "PAYMENT_PAID");
    let beyond = json!({ "id": w.asked(&shop, "", 100, "refused-10").await });
    assert_eq!(w.refusal(&eve, CONFIRM, beyond).await, "SPENDING_LIMIT_REACHED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));
    // Tokuly's own client asks for a mini app the person granted the wallet.
    w.call(&fay, "dev.v1.MiniAppService/GrantMiniApp", json!({ "appId": app, "scopes": ["wallet:write"] })).await;
    let broke = w.call(&fay, REQUEST, ask(100, "Lives", "refused-11")).await;
    assert_eq!(w.refusal(&fay, CONFIRM, json!({ "id": broke["payment"]["id"] })).await, "INSUFFICIENT_COINS");

    // The owner is suspended after it was asked for.
    w.call(&eve, "wallet.v1.WalletService/SetSpendingLimit", json!({ "limitYen": "100000" })).await;
    let asked = json!({ "id": w.asked(&shop, "", 100, "refused-12").await });
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(dana.id)
        .execute(&w.app.core.db)
        .await
        .unwrap();
    assert_eq!(w.refusal(&eve, CONFIRM, asked).await, "APP_SUSPENDED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));
}

const LIST: &str = "dev.v1.AppPaymentService/ListAppPayments";

impl World {
    /// A mini app of `owner` that `payer` (who gets `coins`) granted the wallet; its ID and the payer's token of it.
    async fn shop(&self, owner: &TestUser, payer: &TestUser, coins: i64) -> (String, TestUser) {
        let moderator = self.app.user_with_roles("mod", &["moderator"]).await;
        let key = format!("fund:{}", payer.id);
        ledger::grant(&self.app.core, payer.id, coins, "test.fund", &key, json!({})).await.unwrap();
        let app = self.mini_app(owner, &moderator, &["wallet:write"]).await;
        let token = self.token(payer, &app, &["wallet:write"]).await;
        (app, token)
    }

    /// `by` with a personal token of theirs that has `scopes`.
    async fn personal(&self, by: &TestUser, scopes: &[&str]) -> TestUser {
        let asked = json!({ "name": "script", "scopes": scopes });
        let made = self.call(by, "dev.v1.TokenService/CreateToken", asked).await;
        TestUser { token: made["secret"].as_str().unwrap().to_owned(), ..by.clone() }
    }

    /// What the ledger holds of everybody in this database: 0 as long as no coin was made or lost, and what the
    /// accounts hold next to what was posted to them.
    async fn ledger_adds_up(&self) {
        let (sum, unlike): (i64, i64) = sqlx::query_as(
            "SELECT (SELECT COALESCE(sum(delta), 0)::bigint FROM wallet_postings),
                    (SELECT count(*) FROM wallet_accounts a WHERE a.coins <> (SELECT COALESCE(sum(delta), 0) FROM wallet_postings WHERE account = 'user:' || a.user_id || ':coins')
                         OR a.earnings <> (SELECT COALESCE(sum(delta), 0) FROM wallet_postings WHERE account = 'user:' || a.user_id || ':earnings'))",
        )
        .fetch_one(&self.app.core.db)
        .await
        .unwrap();
        assert_eq!((sum, unlike), (0, 0));
    }

    /// The payment events of `app`, in the order they were written.
    async fn payment_events(&self, app: &str) -> Vec<tokuly_core::events::Event> {
        let all = self.app.events("dev.payment.").await;
        all.into_iter().filter(|event| event.data["app_id"] == app).collect()
    }
}

/// Whatever the amount, what the person loses is what the owner gets and the fee, and giving it back undoes all of it.
#[tokio::test]
async fn a_payment_and_its_refund_make_and_lose_no_coin() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 20_000).await;
    // Of one coin the fee is the whole: it is not asked for. Cut into the smallest that is, a price pays more fee, not less.
    let one = json!({ "appId": app, "amount": 1, "title": "Lives", "idempotencyKey": "amount-1" });
    assert_eq!(w.refusal(&shop, REQUEST, one).await, "AMOUNT_INVALID");
    for (amount, net) in [(2, 1), (3, 2), (4, 2), (15, 10), (10_000, 7_000)] {
        let it = json!({ "id": w.asked(&shop, "", amount, &format!("amount-{amount}")).await });
        w.call(&eve, CONFIRM, it.clone()).await;
        assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (20_000 - amount, net), "{amount}");
        w.ledger_adds_up().await;
        w.call(&dana, REFUND, it).await;
        assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (20_000, 0), "{amount}");
        w.ledger_adds_up().await;
    }

    // The owner took their earnings out: nothing is given back, not even a part, and nobody goes below zero.
    let it = json!({ "id": w.asked(&shop, "", 100, "taken-out").await });
    w.call(&eve, CONFIRM, it.clone()).await;
    let mut tx = w.app.core.db.begin().await.unwrap();
    let held = ledger_tx::hold_payout(&mut tx, dana.id, 1, &format!("payout:{app}"), &json!({})).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(w.refusal(&dana, REFUND, it.clone()).await, "REFUND_IMPOSSIBLE");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (19_900, 69));
    assert_eq!(w.state(&eve, it["id"].as_str().unwrap()).await, "APP_PAYMENT_STATE_PAID");
    // Once they have them again, it can be.
    let mut tx = w.app.core.db.begin().await.unwrap();
    ledger_tx::release_payout(&mut tx, held.entry_id, "payout.cancelled").await.unwrap();
    tx.commit().await.unwrap();
    w.call(&dana, REFUND, it).await;
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (20_000, 0));
    w.ledger_adds_up().await;
}

/// Calls that arrive together: held back until all of them wait, so that they do run at once.
#[tokio::test]
async fn decisions_that_arrive_together_settle_a_payment_once() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;
    let id = w.asked(&shop, "", 100, "together-1").await;
    let it = json!({ "id": id });
    let hold = async || {
        let mut held = w.app.core.db.begin().await.unwrap();
        sqlx::query("SELECT 1 FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
            .bind(eve.id)
            .execute(&mut *held)
            .await
            .unwrap();
        held
    };
    let all_wait = async { tokio::time::sleep(std::time::Duration::from_millis(500)).await };

    let work = async { tokio::join!(w.call(&eve, CONFIRM, it.clone()), w.call(&eve, CONFIRM, it.clone())) };
    let (one, two) = w.app.once_it_waits(hold().await, work, all_wait).await;
    assert_eq!(
        (&one["payment"]["state"], &two["payment"]["state"]),
        (&json!("APP_PAYMENT_STATE_PAID"), &json!("APP_PAYMENT_STATE_PAID"))
    );
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));
    assert_eq!(w.payment_events(&app).await.len(), 1, "told once");

    let all_wait = async { tokio::time::sleep(std::time::Duration::from_millis(500)).await };
    let confirm = format!("tokuly.{CONFIRM}");
    let work = async {
        tokio::join!(
            w.call(&dana, REFUND, it.clone()),
            w.call(&dana, REFUND, it.clone()),
            w.app.call::<_, Value>(&confirm, Some(&eve), &it)
        )
    };
    let (one, two, _paid_or_refunded) = w.app.once_it_waits(hold().await, work, all_wait).await;
    assert_eq!(
        (&one["payment"]["state"], &two["payment"]["state"]),
        (&json!("APP_PAYMENT_STATE_REFUNDED"), &json!("APP_PAYMENT_STATE_REFUNDED"))
    );
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (1000, 0));
    assert_eq!(w.payment_events(&app).await.len(), 2, "told once");

    // Yes and no at once: whichever came first stands.
    let both = json!({ "id": w.asked(&shop, "", 100, "together-2").await });
    let (yes, no) = (format!("tokuly.{CONFIRM}"), format!("tokuly.{DECLINE}"));
    let (yes, no) =
        tokio::join!(w.app.call::<_, Value>(&yes, Some(&eve), &both), w.app.call::<_, Value>(&no, Some(&eve), &both));
    assert!(yes.is_ok() != no.is_ok());
    assert_eq!(w.coins(&eve).await, if yes.is_ok() { 900 } else { 1000 });
    w.ledger_adds_up().await;
}

/// The application is deleted while its payment is being confirmed: neither waits for the other in a circle.
#[tokio::test]
async fn an_application_deleted_during_a_confirmation_takes_no_coins() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;
    let id = w.asked(&shop, "", 100, "deleted-app").await;
    let mut deletion = w.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM dev_apps WHERE id = $1::uuid FOR UPDATE")
        .bind(&app)
        .execute(&mut *deletion)
        .await
        .unwrap();
    let confirms = w.refusal(&eve, CONFIRM, json!({ "id": id }));
    let deletes = async {
        tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        sqlx::query("DELETE FROM dev_apps WHERE id = $1::uuid").bind(&app).execute(&mut *deletion).await.unwrap();
        deletion.commit().await.unwrap();
    };
    let (reason, ()) = tokio::join!(confirms, deletes);
    assert_eq!(reason, "APP_SUSPENDED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (1000, 0));
}

/// Every call with every kind of credential that is not the one it is for.
#[tokio::test]
async fn a_payment_answers_nobody_but_its_payer_and_the_owner() {
    let w = World::start().await;
    let (dana, eve, fay) = (w.app.user("dana").await, w.app.user("eve").await, w.app.user("fay").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;
    let moderator = w.app.user_with_roles("mod", &["moderator"]).await;
    let second = w.mini_app(&dana, &moderator, &["wallet:write"]).await;
    let elsewhere = w.token(&eve, &second, &["wallet:write"]).await;
    let of_fay = w.token(&fay, &app, &["wallet:write"]).await;
    let danas_own = w.token(&dana, &app, &["wallet:write"]).await;
    let wallet = &["wallet:read", "wallet:write"];
    let (eves, danas) = (w.personal(&eve, wallet).await, w.personal(&dana, wallet).await);
    let unscoped = w.personal(&dana, &["notes:read"]).await;
    let handle = format!("bot_{}", tokuly_core::ids::random_base62(6).to_lowercase());
    let bot = w.call(&dana, "dev.v1.BotService/CreateBot", json!({ "handle": handle, "displayName": "Bot" })).await;
    let asked = json!({ "botId": bot["bot"]["user"]["id"], "name": "bot", "scopes": ["notes:read"] });
    let made = w.call(&dana, "dev.v1.BotService/CreateBotToken", asked).await;
    let bot = TestUser { token: made["secret"].as_str().unwrap().to_owned(), ..dana.clone() };

    let paid = json!({ "id": w.asked(&shop, "", 100, "callers-1").await });
    w.call(&eve, CONFIRM, paid.clone()).await;
    let open = json!({ "id": w.asked(&shop, "", 100, "callers-2").await });
    for token in [&shop, &elsewhere, &of_fay, &danas_own, &eves, &danas, &unscoped, &bot] {
        assert_eq!(w.refusal(token, CONFIRM, open.clone()).await, "SESSION_REQUIRED");
        assert_eq!(w.refusal(token, DECLINE, open.clone()).await, "SESSION_REQUIRED");
    }
    for nobody in [&elsewhere, &of_fay, &danas_own, &eves, &bot, &fay] {
        assert_eq!(w.refusal(nobody, GET, paid.clone()).await, "PAYMENT_NOT_FOUND");
    }
    for nobody in [&shop, &elsewhere, &of_fay, &danas_own, &eves, &eve, &fay] {
        assert_eq!(w.refusal(nobody, REFUND, paid.clone()).await, "PAYMENT_NOT_FOUND");
    }
    assert_eq!(w.refusal(&unscoped, REFUND, paid.clone()).await, "INSUFFICIENT_SCOPE");
    assert_eq!(w.refusal(&bot, REFUND, paid.clone()).await, "INSUFFICIENT_SCOPE");
    let ask = |app: &str| json!({ "appId": app, "amount": 1, "title": "Lives", "idempotencyKey": "callers-3" });
    assert_eq!(w.refusal(&elsewhere, REQUEST, ask(&app)).await, "APP_NOT_FOUND");
    assert_eq!(w.refusal(&eves, REQUEST, ask(&app)).await, "APP_NOT_FOUND");
    assert_eq!(w.refusal(&eve, LIST, json!({ "appId": app })).await, "APP_NOT_FOUND");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));

    // One person is one payer to an application, and another one to the owner's next.
    let again = json!({ "id": w.asked(&elsewhere, "", 100, "callers-4").await });
    w.call(&eve, CONFIRM, again).await;
    w.call(&eve, CONFIRM, open).await;
    let listed = w.call(&dana, LIST, json!({ "appId": app })).await;
    let payers: Vec<&Value> = listed["payments"].as_array().unwrap().iter().map(|p| &p["appUserId"]).collect();
    assert!(payers.len() == 2 && payers[0] == payers[1], "{listed}");
    // The list of who uses the application knows them by the same one, and by nothing else.
    let people = w.call(&dana, "dev.v1.AppService/ListAppUsers", json!({ "appId": app })).await;
    assert!(people["users"].as_array().unwrap().iter().any(|person| &person["appUserId"] == payers[0]), "{people}");
    let next = w.call(&dana, LIST, json!({ "appId": second })).await;
    assert_ne!(&next["payments"][0]["appUserId"], payers[0]);
    for answer in [listed, people, next, w.call(&danas, GET, paid.clone()).await, w.call(&danas, REFUND, paid).await] {
        let told = answer.to_string();
        assert!(!told.contains(&eve.id.to_string()) && !told.contains(&eve.handle), "{told}");
    }
}

/// The owner's webhook gets the payment as it is posted, the payer only as the application knows them.
#[tokio::test]
async fn a_webhook_that_may_read_the_wallet_is_told_of_a_payment_but_not_who_paid() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;
    let posted: Arc<Mutex<Vec<String>>> = Arc::default();
    let inbox = posted.clone();
    let receiver = axum::Router::new().fallback(move |body: String| {
        inbox.lock().unwrap().push(body);
        async { "" }
    });
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}/hook", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, receiver).await });

    const CREATE: &str = "dev.v1.WebhookService/CreateWebhook";
    let hook = |types: &[&str]| json!({ "url": url, "eventTypes": types });
    let payments = &["app_payment.paid", "app_payment.refunded"];
    // The payer's own webhook and the owner's for other events hear nothing of it.
    let (blind, reads) =
        (w.personal(&dana, &["dev:write"]).await, w.personal(&dana, &["dev:write", "wallet:read"]).await);
    // With a token only what the wallet's scope covers can be had, and read.
    assert_eq!(w.refusal(&blind, CREATE, hook(payments)).await, "INSUFFICIENT_SCOPE");
    let created = w.call(&reads, CREATE, hook(payments)).await;
    w.call(&dana, CREATE, hook(&["friend.added"])).await;
    w.call(&eve, CREATE, hook(payments)).await;

    let it = json!({ "id": w.asked(&shop, "", 100, "webhook-1").await });
    w.call(&eve, CONFIRM, it.clone()).await;
    w.call(&dana, REFUND, it.clone()).await;
    let events = w.payment_events(&app).await;
    assert_eq!(events.len(), 2);
    for event in &events {
        assert_eq!((w.dev.fan_out(event).await.unwrap(), event.actor_id), (1, None));
    }
    let deliveries: Vec<(Uuid, Uuid)> = sqlx::query_as(
        "SELECT d.id, d.webhook_id FROM dev_webhook_deliveries d JOIN dev_webhooks w ON w.id = d.webhook_id JOIN dev_webhook_holders h ON h.id = w.holder_id WHERE h.account_id = ANY($1) ORDER BY d.id",
    )
    .bind([dana.id, eve.id])
    .fetch_all(&w.app.core.db)
    .await
    .unwrap();
    assert_eq!(deliveries.len(), 2);
    for (delivery, webhook) in deliveries {
        assert_eq!(json!(webhook), created["webhook"]["id"]);
        w.dev.deliver(delivery).await.unwrap();
        let asked = json!({ "deliveryId": delivery });
        assert_eq!(w.refusal(&blind, "dev.v1.WebhookService/GetDelivery", asked.clone()).await, "DELIVERY_NOT_FOUND");
        w.call(&reads, "dev.v1.WebhookService/GetDelivery", asked).await;
    }
    let posted = posted.lock().unwrap().clone();
    let told: Vec<Value> = posted.iter().map(|body| serde_json::from_str(body).unwrap()).collect();
    assert_eq!((&told[0]["type"], &told[1]["type"]), (&json!("app_payment.paid"), &json!("app_payment.refunded")));
    assert_eq!((&told[0]["data"]["payment_id"], &told[0]["data"]["net"]), (&it["id"], &json!(70)));
    for body in posted {
        assert!(!body.contains(&eve.id.to_string()) && !body.contains(&eve.handle), "{body}");
    }
}

const DEVELOPER_MODE: &str = "dev.v1.MiniAppService/SetDeveloperMode";
const GRANT: &str = "dev.v1.MiniAppService/GrantMiniApp";

/// What the owner's draft asks them to pay.
fn draft_ask(app: &str, key: &str) -> Value {
    json!({ "appId": app, "amount": 5000, "title": "Lives", "idempotencyKey": key, "draft": true })
}

impl World {
    /// `owner` in developer mode, with the wallet granted to their draft.
    async fn draft_open(&self, owner: &TestUser, app: &str) {
        self.call(owner, DEVELOPER_MODE, json!({ "on": true })).await;
        self.call(owner, GRANT, json!({ "appId": app, "scopes": ["wallet:write"], "draft": true })).await;
    }

    /// The entries of the ledger that name `person`, and those that name the payment `id`.
    async fn ledger_entries(&self, person: &TestUser, id: &Value) -> (i64, i64) {
        sqlx::query_as(
            "SELECT count(*) FILTER (WHERE $1 IN (from_user_id, to_user_id)),
                    count(*) FILTER (WHERE memo ->> 'payment_id' = $2 OR idempotency_key LIKE '%' || $2)
             FROM wallet_entries",
        )
        .bind(person.id)
        .bind(id.as_str().unwrap())
        .fetch_one(&self.app.core.db)
        .await
        .unwrap()
    }
}

/// The owner tries a payment in their own draft: all of it happens but the coins.
#[tokio::test]
async fn a_trial_goes_the_whole_way_and_moves_nothing() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, _) = w.shop(&dana, &eve, 1000).await;
    w.draft_open(&dana, &app).await;

    // Far more than the nothing they have, and past a limit of nothing.
    w.call(&dana, "wallet.v1.WalletService/SetSpendingLimit", json!({ "limitYen": "0" })).await;
    let asked = w.call(&dana, REQUEST, draft_ask(&app, "trial-001")).await["payment"].clone();
    assert_eq!((&asked["trial"], &asked["state"]), (&json!(true), &json!("APP_PAYMENT_STATE_REQUESTED")));
    let it = json!({ "id": asked["id"] });
    let again = w.call(&dana, REQUEST, draft_ask(&app, "trial-001")).await;
    assert_eq!(again["payment"]["id"], asked["id"]);

    // Confirmed twice at once, given back twice: one of each.
    let (one, two) = tokio::join!(w.call(&dana, CONFIRM, it.clone()), w.call(&dana, CONFIRM, it.clone()));
    for paid in [one, two] {
        assert_eq!(
            (&paid["payment"]["state"], &paid["payment"]["trial"]),
            (&json!("APP_PAYMENT_STATE_PAID"), &json!(true))
        );
    }
    let listed = w.call(&dana, LIST, json!({ "appId": app })).await;
    assert_eq!((&listed["payments"][0]["trial"], listed["payments"][0].get("net")), (&json!(true), None), "{listed}");
    for _ in 0..2 {
        let back = w.call(&dana, REFUND, it.clone()).await;
        assert_eq!(
            (&back["payment"]["state"], &back["payment"]["trial"]),
            (&json!("APP_PAYMENT_STATE_REFUNDED"), &json!(true))
        );
    }
    assert_eq!((w.coins(&dana).await, w.earnings(&dana).await), (0, 0));
    assert_eq!(w.ledger_entries(&dana, &asked["id"]).await, (0, 0));

    let events = w.payment_events(&app).await;
    let told: Vec<(&str, &Value, &Value)> =
        events.iter().map(|event| (event.topic.as_str(), &event.data["trial"], &event.data["net"])).collect();
    assert_eq!(
        told,
        [("dev.payment.paid", &json!(true), &json!(0)), ("dev.payment.refunded", &json!(true), &json!(0))]
    );
    let exporter = w.app.core.exporters.all().into_iter().find(|e| e.name() == "dev").unwrap();
    let export = exporter.export(dana.id).await.unwrap();
    for part in ["app_payments", "app_payments_received"] {
        assert_eq!(export[part][0]["trial"], true, "{export}");
    }
}

/// Nobody but the owner, nowhere but in their draft, and only in developer mode.
#[tokio::test]
async fn a_trial_is_never_made_outside_the_owners_own_draft() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;

    // Another person has no draft to open, in developer mode or not.
    assert_eq!(w.refusal(&eve, REQUEST, draft_ask(&app, "other-001")).await, "MINI_APP_NOT_FOUND");
    w.call(&eve, DEVELOPER_MODE, json!({ "on": true })).await;
    assert_eq!(w.refusal(&eve, REQUEST, draft_ask(&app, "other-002")).await, "MINI_APP_NOT_FOUND");
    // An application that says "draft" with their token asks for a real payment, and coins move.
    let real = w.call(&shop, REQUEST, draft_ask(&app, "other-003")).await["payment"].clone();
    assert!(real.get("trial").is_none(), "{real}");
    let unpaid = json!({ "id": real["id"] });
    assert_eq!(w.refusal(&eve, CONFIRM, unpaid.clone()).await, "INSUFFICIENT_COINS");
    let real = json!({ "id": w.asked(&shop, "", 100, "other-004").await });
    assert!(w.call(&eve, CONFIRM, real.clone()).await["payment"].get("trial").is_none());
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));

    // The owner: not without developer mode, not in the approved copy, not with a token of their own application.
    assert_eq!(w.refusal(&dana, REQUEST, draft_ask(&app, "owner-001")).await, "DEVELOPER_MODE_OFF");
    w.draft_open(&dana, &app).await;
    w.call(&dana, GRANT, json!({ "appId": app, "scopes": ["wallet:write"] })).await;
    let mut live = draft_ask(&app, "owner-002");
    live["draft"] = json!(false);
    assert_eq!(w.refusal(&dana, REQUEST, live).await, "OWN_APPLICATION");
    let danas = w.token(&dana, &app, &["wallet:write"]).await;
    assert_eq!(w.refusal(&danas, REQUEST, draft_ask(&app, "owner-003")).await, "OWN_APPLICATION");

    // A trial is the owner's to confirm, with their session, while the mode is on.
    let trial = json!({ "id": w.call(&dana, REQUEST, draft_ask(&app, "owner-004")).await["payment"]["id"] });
    assert_eq!(w.refusal(&eve, CONFIRM, trial.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!(w.refusal(&eve, GET, trial.clone()).await, "PAYMENT_NOT_FOUND");
    assert_eq!(w.refusal(&danas, CONFIRM, trial.clone()).await, "SESSION_REQUIRED");
    w.call(&dana, DEVELOPER_MODE, json!({ "on": false })).await;
    assert_eq!(w.refusal(&dana, CONFIRM, trial.clone()).await, "DEVELOPER_MODE_OFF");
    assert_eq!(w.state(&dana, trial["id"].as_str().unwrap()).await, "APP_PAYMENT_STATE_REQUESTED");
    assert_eq!((w.coins(&eve).await, w.earnings(&dana).await), (900, 70));

    // The table itself refuses each way a trial and a payment could be taken for one another.
    for (change, id, rule) in [
        ("trial = true", &unpaid, "dev_app_payments_trial"),
        ("trial = false", &trial, "dev_app_payments_trial"),
        ("entry_id = NULL", &real, "dev_app_payments_moved"),
        ("entry_id = gen_random_uuid(), state = 'paid', paid_at = now(), net = 0", &trial, "dev_app_payments_moved"),
        ("state = 'paid', paid_at = now(), net = 70", &trial, "dev_app_payments_trial_net"),
    ] {
        let refused =
            sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE dev_app_payments SET {change} WHERE id = $1::uuid")))
                .bind(id["id"].as_str().unwrap())
                .execute(&w.app.core.db)
                .await
                .unwrap_err();
        let constraint = refused.as_database_error().and_then(|e| e.constraint().map(str::to_owned));
        assert_eq!(constraint.as_deref(), Some(rule), "{change}");
    }
}

/// The hourly pass takes what nobody paid, a day after it ran out, and never a payment that was made.
#[tokio::test]
async fn housekeeping_removes_only_what_nobody_paid() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (_, shop) = w.shop(&dana, &eve, 1000).await;
    let mut ids = Vec::new();
    for key in
        ["paid-long-ago", "refunded-long-ago", "declined-long-ago", "asked-long-ago", "ran-out-now", "still-open"]
    {
        ids.push(w.asked(&shop, "", 100, key).await);
    }
    for paid in &ids[..2] {
        w.call(&eve, CONFIRM, json!({ "id": paid })).await;
    }
    w.call(&dana, REFUND, json!({ "id": ids[1] })).await;
    w.call(&eve, DECLINE, json!({ "id": ids[2] })).await;
    let ran_out = "UPDATE dev_app_payments SET expires_at = now() - $2::interval WHERE id = ANY($1::uuid[])";
    for (which, since) in [(&ids[..4], "25 hours"), (&ids[4..5], "1 hour")] {
        sqlx::query(ran_out).bind(which).bind(since).execute(&w.app.core.db).await.unwrap();
    }
    w.app.tick("dev.housekeeping").await;
    let left: Vec<String> = sqlx::query_scalar("SELECT id::text FROM dev_app_payments WHERE payer_id = $1 ORDER BY id")
        .bind(eve.id)
        .fetch_all(&w.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, [&ids[0], &ids[1], &ids[4], &ids[5]].map(Clone::clone));
}

/// Either side goes: its open requests end, what was paid stays without it, and the export says each side's own.
#[tokio::test]
async fn an_erased_account_leaves_its_payments_without_a_name() {
    let w = World::start().await;
    let (dana, eve) = (w.app.user("dana").await, w.app.user("eve").await);
    let (app, shop) = w.shop(&dana, &eve, 1000).await;
    let paid = json!({ "id": w.asked(&shop, "", 100, "erased-1").await });
    let late = json!({ "id": w.asked(&shop, "", 100, "erased-2").await });
    w.call(&eve, CONFIRM, paid.clone()).await;
    w.asked(&shop, "", 100, "erased-3").await;

    let exporter = w.app.core.exporters.all().into_iter().find(|e| e.name() == "dev").unwrap();
    let (danas, eves) = (exporter.export(dana.id).await.unwrap(), exporter.export(eve.id).await.unwrap());
    assert_eq!((danas["app_payments_received"].as_array().unwrap().len(), &danas["app_payments"]), (1, &json!([])));
    assert_eq!((eves["app_payments"].as_array().unwrap().len(), &eves["app_payments_received"]), (3, &json!([])));
    assert!(!danas.to_string().contains(&eve.id.to_string()), "{danas}");

    // The owner's own trial has the same account on both sides, and goes with it as the others do.
    w.draft_open(&dana, &app).await;
    let trial = json!({ "id": w.call(&dana, REQUEST, draft_ask(&app, "erased-4")).await["payment"]["id"] });
    w.call(&dana, CONFIRM, trial.clone()).await;

    let erase = async |user: Uuid| {
        sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
            .bind(user)
            .execute(&w.app.core.db)
            .await
            .unwrap();
        let event = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": user }),
        };
        w.dev.on_account_event(&event).await.unwrap();
        w.wallet.handle_event(event).await.unwrap();
    };
    erase(dana.id).await;
    // The payer keeps what they paid; what was still open pays nobody.
    let kept = w.call(&eve, GET, paid.clone()).await;
    assert_eq!(
        (&kept["payment"]["state"], &kept["payment"]["appName"]),
        (&json!("APP_PAYMENT_STATE_PAID"), &json!("Shop"))
    );
    assert!(kept["payment"].get("developer").is_none() && kept["payment"].get("appId").is_none(), "{kept}");
    assert_eq!(w.refusal(&eve, CONFIRM, late).await, "APP_SUSPENDED");
    assert_eq!(w.coins(&eve).await, 900);
    let named: (Option<Uuid>, Option<Uuid>, Option<Uuid>) =
        sqlx::query_as("SELECT app_id, payer_id, owner_id FROM dev_app_payments WHERE id = $1::uuid")
            .bind(trial["id"].as_str())
            .fetch_one(&w.app.core.db)
            .await
            .unwrap();
    assert_eq!(named, (None, None, None));
    erase(eve.id).await;
    let left: Vec<(String, Option<Uuid>, Option<Uuid>)> =
        sqlx::query_as("SELECT state, payer_id, owner_id FROM dev_app_payments WHERE id = $1::uuid OR payer_id = $2")
            .bind(paid["id"].as_str())
            .bind(eve.id)
            .fetch_all(&w.app.core.db)
            .await
            .unwrap();
    assert_eq!(left, [("paid".to_owned(), None, None)]);
    w.ledger_adds_up().await;
}
