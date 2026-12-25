//! A mini app's token spends coins as any OAuth token does: through the same
//! RPCs, with `wallet:write`, within the person's own spending limit.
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
