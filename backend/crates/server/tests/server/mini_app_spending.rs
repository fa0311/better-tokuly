//! A mini app's token spends coins as any OAuth token does: through the same
//! RPCs, with `wallet:write`, within the person's own spending limit.
//! Paying the application's developer is another matter: the application asks,
//! and the person confirms with their own session (`AppPaymentService`).
use axum::{body::Body, extract::ConnectInfo};
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_dev::{Dev, DevConfig};
use tokuly_media::{Media, MediaConfig, testing::ready_image};
use tokuly_proto::media::AssetPurpose;
use tokuly_stamp::{Stamp, StampConfig};
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::{Wallet, WalletConfig, ledger};
use tower::ServiceExt as _;

const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "1400", "2400"];

struct World {
    app: TestApp,
    http: axum::Router,
}

impl World {
    async fn start() -> Self {
        let mut http = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            Media::new(c(), MediaConfig::default()).expect("media");
            let stamp =
                Stamp::new(c(), i(), StampConfig { seed_official: false, ..Default::default() }).expect("stamp");
            let wallet = Wallet::new(c(), i(), WalletConfig::default()).expect("wallet");
            let dev = Dev::new(c(), i(), DevConfig::default()).expect("dev");
            http = Some(dev.http_routes());
            dev.register(wallet.register(stamp.register(identity.register(router))))
        })
        .await;
        Self { app, http: http.expect("register ran") }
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
    assert_eq!(w.refusal(&eve, CONFIRM, it).await, "PAYMENT_REFUNDED");
    assert_eq!(w.coins(&eve).await, 900);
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
