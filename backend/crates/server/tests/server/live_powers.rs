//! What `live:broadcast` and `live:manage` open to a token, and that a secret
//! a token was told (a stream key, the address of an overlay) goes with its
//! access: the developer platform ends it, the live domain replaces the secret.
use axum::{body::Body, extract::ConnectInfo};
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_dev::{Dev, DevConfig};
use tokuly_live::{Live, LiveConfig, hooks::AuthRequest};
use tokuly_media::{Media, MediaConfig};
use tokuly_proto::common::SubjectType;
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{TestApp, TestUser};
use tokuly_video::{Video, VideoConfig};
use tokuly_wallet::{Wallet, WalletConfig};
use tower::ServiceExt as _;
use uuid::Uuid;

const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "0800", "0900", "1400", "2400"];
const KEY: &str = "live.v1.LiveStreamService/GetIngestInfo";
const ROTATE: &str = "live.v1.LiveStreamService/RotateStreamKey";
const START: &str = "live.v1.LiveStreamService/StartStream";
const RAID: &str = "live.v1.LiveStreamService/RaidStream";
const ADD: &str = "live.v1.LiveChatService/AddModerator";
const DISMISS: &str = "live.v1.LiveChatService/RemoveModerator";
const MODERATORS: &str = "live.v1.LiveChatService/ListModerators";
const OVERLAYS: &str = "live.v1.OverlayService/ListOverlays";
const CREATE: &str = "live.v1.OverlayService/CreateOverlay";
const UPDATE: &str = "live.v1.OverlayService/UpdateOverlay";
const DELETE: &str = "live.v1.OverlayService/DeleteOverlay";
const RENEW: &str = "live.v1.OverlayService/RotateOverlayToken";
const BACK: &str = "https://studio.example/back";

struct World {
    app: TestApp,
    dev: Dev,
    live: Live,
    http: axum::Router,
}

impl World {
    async fn start() -> Self {
        let mut domains = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            let media = Media::new(c(), MediaConfig::default()).expect("media");
            let social = Social::new(c(), i(), SocialConfig::default()).expect("social");
            let wallet = Wallet::new(c(), i(), WalletConfig::default()).expect("wallet");
            let video = Video::new(c(), i(), VideoConfig::default()).expect("video");
            let cfg = LiveConfig {
                mediamtx_api_url: format!("http://{}", tokuly_testkit::nobody_listens()),
                hook_secret: "test-hook-secret-0123456789".into(),
                mediamtx_api_secret: "test-api-secret-9876543210".into(),
                rtmp_url: "rtmp://live.example.test:1935".into(),
                srt_url: "srt://live.example.test:8890".into(),
                whip_url: "https://live.example.test/rtc".into(),
                whep_url: "https://live.example.test/rtc".into(),
                hls_url: "https://live.example.test/hls".into(),
                ladder: Vec::new(),
                ..LiveConfig::default()
            };
            let live = Live::new(c(), i(), cfg, wallet.clone(), media.clone()).expect("live");
            let dev = Dev::new(c(), i(), DevConfig::default()).expect("dev");
            let router = dev.register(live.register(video.register(social.register(identity.register(router)))));
            domains = Some((dev, live));
            router
        })
        .await;
        let (dev, live) = domains.expect("register ran");
        let http = dev.http_routes();
        Self { app, dev, live, http }
    }

    async fn call(&self, by: &TestUser, method: &str, request: Value) -> Value {
        self.app.call(&format!("tokuly.{method}"), Some(by), &request).await.unwrap_or_else(|e| panic!("{method}: {e}"))
    }

    async fn refusal(&self, by: &TestUser, method: &str, request: Value) -> String {
        let answer: Result<Value, _> = self.app.call(&format!("tokuly.{method}"), Some(by), &request).await;
        answer.expect_err(method).reason
    }

    /// A new channel of `owner`.
    async fn channel(&self, owner: &TestUser) -> String {
        let handle = format!("ch{}", tokuly_core::ids::random_base62(10).to_ascii_lowercase());
        let channel = json!({ "handle": handle, "name": "Channel" });
        let channel = self.call(owner, "video.v1.ChannelService/CreateChannel", channel).await;
        channel["channel"]["summary"]["id"].as_str().unwrap().to_owned()
    }

    /// A stream of `owner` on a channel of its own that waits for its encoder: `(id, short_id)`.
    async fn stream(&self, owner: &TestUser) -> (String, String) {
        let stream = json!({ "channelId": self.channel(owner).await, "title": "On air" });
        let stream = self.call(owner, "live.v1.LiveStreamService/CreateStream", stream).await;
        let summary = &stream["stream"]["summary"];
        (summary["id"].as_str().unwrap().to_owned(), summary["shortId"].as_str().unwrap().to_owned())
    }

    /// `person` with a personal token of theirs that holds `scopes`, and its ID.
    async fn token(&self, person: &TestUser, scopes: &[&str]) -> (TestUser, String) {
        let created =
            self.call(person, "dev.v1.TokenService/CreateToken", json!({ "name": "obs", "scopes": scopes })).await;
        let token = created["secret"].as_str().unwrap().to_owned();
        (TestUser { token, ..person.clone() }, created["token"]["id"].as_str().unwrap().to_owned())
    }

    /// An application of `owner` that may ask for `scopes`.
    async fn application(&self, owner: &TestUser, scopes: &[&str]) -> String {
        let app = json!({ "name": "Studio", "redirectUris": [BACK], "scopes": scopes,
            "clientType": "APP_CLIENT_TYPE_PUBLIC" });
        let created = self.call(owner, "dev.v1.AppService/CreateApp", app).await;
        created["app"]["id"].as_str().unwrap().to_owned()
    }

    /// `person` with an access token of the application, which they allow `scope` on the consent screen.
    async fn allow(&self, person: &TestUser, app_id: &str, scope: &str) -> TestUser {
        let verifier = tokuly_core::ids::random_base62(64);
        let request = json!({ "responseType": "code", "clientId": app_id, "redirectUri": BACK, "scope": scope,
            "codeChallenge": tokuly_core::keys::b64url(&Sha256::digest(verifier.as_bytes())), "codeChallengeMethod": "S256" });
        let approved =
            self.call(person, "dev.v1.AuthorizationService/ApproveAuthorization", json!({ "request": request })).await;
        let back = url::Url::parse(approved["redirectUrl"].as_str().unwrap()).unwrap();
        let code = back.query_pairs().find(|(name, _)| name == "code").expect("a code").1.into_owned();
        let form = url::form_urlencoded::Serializer::new(String::new())
            .extend_pairs([("grant_type", "authorization_code"), ("client_id", app_id), ("code", &code)])
            .extend_pairs([("code_verifier", &*verifier), ("redirect_uri", BACK)])
            .finish();
        let request = axum::http::Request::post("/oauth/token")
            .header("content-type", "application/x-www-form-urlencoded")
            .extension(ConnectInfo(std::net::SocketAddr::from(([10, 9, 8, 6], 0))))
            .body(Body::from(form))
            .unwrap();
        let reply = self.http.clone().oneshot(request).await.unwrap();
        let body = axum::body::to_bytes(reply.into_body(), 1 << 20).await.unwrap();
        let tokens: Value = serde_json::from_slice(&body).unwrap();
        let token = tokens["access_token"].as_str().unwrap_or_else(|| panic!("{tokens}")).to_owned();
        TestUser { token, ..person.clone() }
    }

    /// The stream's key, as `by` is told it.
    async fn key(&self, by: &TestUser, stream: &str) -> String {
        let info = self.call(by, KEY, json!({ "streamId": stream })).await;
        info["ingest"]["streamKey"].as_str().unwrap().to_owned()
    }

    /// Whether the media server lets an encoder with this key in.
    async fn opens(&self, short_id: &str, key: &str) -> bool {
        let request = AuthRequest {
            action: "publish".into(),
            path: format!("live/{short_id}"),
            protocol: "rtmp".into(),
            token: key.to_owned(),
            ..Default::default()
        };
        self.live.authorize_media(&request).await.unwrap().is_ok()
    }

    /// A new overlay of the channel, as `by` is told it: its ID and token.
    async fn overlay(&self, by: &TestUser, channel: &str) -> (String, String) {
        let request = json!({ "channelId": channel, "kind": "OVERLAY_KIND_CHAT_BOX", "name": "Chat" });
        let made = self.call(by, CREATE, request).await;
        (made["overlay"]["id"].as_str().unwrap().to_owned(), told(&made["overlay"]))
    }

    /// Whether the page of an overlay with this token opens.
    async fn shows(&self, token: &str) -> bool {
        let request = json!({ "token": token });
        let answer: Result<Value, _> = self.app.call("tokuly.live.v1.OverlayService/GetOverlay", None, &request).await;
        answer.map_err(|refused| assert_eq!(refused.reason, "OVERLAY_NOT_FOUND")).is_ok()
    }

    /// Hands the live domain every event of the developer platform so far, as its consumer would: some again.
    async fn deliver(&self) {
        for event in self.app.events("dev.").await {
            self.live.handle_event(event).await.expect("the live domain takes it");
        }
    }
}

/// The token in an overlay's answer; its address carries the same.
fn told(overlay: &Value) -> String {
    let token = overlay["token"].as_str().expect("the overlay's token");
    assert!(overlay["url"].as_str().unwrap().ends_with(&format!("/overlay/{token}")));
    token.to_owned()
}

#[tokio::test]
async fn going_on_air_and_the_key_take_their_own_scope_and_ones_own_stream() {
    let w = World::start().await;
    let (alice, bob) = (w.app.user("alice").await, w.app.user("bob").await);
    let (stream, short_id) = w.stream(&alice).await;
    let request = json!({ "streamId": stream });
    let (writer, _) = w.token(&alice, &["live:write", "wallet:write"]).await;
    let (caster, _) = w.token(&alice, &["live:broadcast"]).await;
    let (stranger, _) = w.token(&bob, &["live:broadcast"]).await;
    for method in [KEY, ROTATE, START, RAID] {
        assert_eq!(w.refusal(&writer, method, request.clone()).await, "INSUFFICIENT_SCOPE", "{method}");
        assert_eq!(w.refusal(&stranger, method, request.clone()).await, "STREAM_NOT_FOUND", "{method}");
    }
    // The power gives itself alone: not writing, not reading.
    for method in ["EndStream", "GetStream"] {
        let method = format!("live.v1.LiveStreamService/{method}");
        assert_eq!(w.refusal(&caster, &method, request.clone()).await, "INSUFFICIENT_SCOPE", "{method}");
    }

    let key = w.key(&caster, &stream).await;
    assert_eq!(key, w.key(&alice, &stream).await);
    assert!(w.opens(&short_id, &key).await);
    let rotated = w.call(&caster, ROTATE, request.clone()).await;
    let rotated = rotated["ingest"]["streamKey"].as_str().unwrap();
    assert!(w.opens(&short_id, rotated).await && !w.opens(&short_id, &key).await);

    // On air, and on to somebody else's stream.
    w.live.go_live(stream.parse().unwrap()).await.unwrap().expect("on air");
    assert_eq!(w.call(&caster, START, request.clone()).await["stream"]["summary"]["id"], stream.as_str());
    let (target, _) = w.stream(&bob).await;
    w.live.go_live(target.parse().unwrap()).await.unwrap().expect("on air");
    let raid = w.call(&caster, RAID, json!({ "streamId": stream, "targetStreamId": target })).await;
    assert_eq!(raid["target"]["id"], target.as_str(), "{raid}");
    assert_eq!(w.refusal(&caster, KEY, request.clone()).await, "STREAM_ENDED");
    assert_eq!(w.refusal(&caster, ROTATE, request).await, "STREAM_ENDED");
}

#[tokio::test]
async fn a_key_goes_with_the_token_it_was_given_to() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let (stream, short_id) = w.stream(&alice).await;
    let (other, other_short_id) = w.stream(&alice).await;
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let (idle, idle_token) = w.token(&alice, &["live:broadcast"]).await;
    let revoke = async |id: &str| {
        w.call(&alice, "dev.v1.TokenService/RevokeToken", json!({ "tokenId": id })).await;
        w.deliver().await;
    };
    let untold = w.key(&alice, &other).await;
    let key = w.key(&caster, &stream).await;

    // One that never asked for the key takes nothing with it, and neither does an event about anything else.
    assert_eq!(w.refusal(&idle, KEY, json!({ "streamId": Uuid::now_v7() })).await, "STREAM_NOT_FOUND");
    revoke(&idle_token).await;
    assert!(w.opens(&short_id, &key).await);
    w.app.tick("live.stream_keys").await;
    assert!(w.opens(&short_id, &key).await, "its holder still has access");

    revoke(&token).await;
    assert!(!w.opens(&short_id, &key).await, "revoked: the key it knew is dead");
    assert!(w.opens(&other_short_id, &untold).await, "a key it was not told stays");
    let fresh = w.key(&alice, &stream).await;
    w.deliver().await;
    w.app.tick("live.stream_keys").await;
    assert!(w.opens(&short_id, &fresh).await, "replaced once: the event again changes nothing");

    // A key the person replaced themselves is not the token's any more.
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    w.key(&caster, &stream).await;
    let replaced = w.call(&alice, ROTATE, json!({ "streamId": stream })).await;
    revoke(&token).await;
    assert!(w.opens(&short_id, replaced["ingest"]["streamKey"].as_str().unwrap()).await);

    // Expiry has no event: the timer finds it. Two runs at once replace the key once.
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let rotated = w.call(&caster, ROTATE, json!({ "streamId": stream })).await;
    let key = rotated["ingest"]["streamKey"].as_str().unwrap();
    sqlx::query("UPDATE dev_tokens SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&token)
        .execute(&w.app.core.db)
        .await
        .unwrap();
    assert!(w.opens(&short_id, key).await);
    let (one, two) = tokio::join!(w.live.replace_lapsed_keys(None), w.live.replace_lapsed_keys(None));
    assert_eq!(one.unwrap() + two.unwrap(), 1);
    assert!(!w.opens(&short_id, key).await);
}

#[tokio::test]
async fn a_key_goes_with_the_applications_access() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let (stream, short_id) = w.stream(&alice).await;
    let app = w.application(&dana, &["live:broadcast", "live:read"]).await;

    // Withdrawn.
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    w.deliver().await;
    assert!(w.opens(&short_id, &key).await, "agreeing ends nothing");
    w.call(&alice, "dev.v1.AuthorizationService/RevokeAuthorizedApp", json!({ "appId": app })).await;
    w.deliver().await;
    assert!(!w.opens(&short_id, &key).await, "withdrawn");

    // Allowed again without going on air: what it holds now does not bring the key back.
    let reader = w.allow(&alice, &app, "live:read").await;
    assert_eq!(w.refusal(&reader, KEY, json!({ "streamId": stream })).await, "INSUFFICIENT_SCOPE");

    // The application is taken down: its tokens stop, and what they were given with them.
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    let removed = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: "admin.content.removed".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "subject_type": SubjectType::SUBJECT_TYPE_APP as i32, "subject_id": app }),
    };
    w.dev.on_account_event(&removed).await.unwrap();
    assert_eq!(w.refusal(&studio, KEY, json!({ "streamId": stream })).await, "APP_SUSPENDED");
    w.deliver().await;
    assert!(!w.opens(&short_id, &key).await, "taken down");

    // Its owner deletes it.
    let app = w.application(&dana, &["live:broadcast"]).await;
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    w.call(&dana, "dev.v1.AppService/DeleteApp", json!({ "appId": app })).await;
    w.deliver().await;
    assert!(!w.opens(&short_id, &key).await, "deleted");
}

#[tokio::test]
async fn a_bot_goes_on_air_on_its_own_channel_until_its_token_ends() {
    let w = World::start().await;
    let owen = w.app.user("owen").await;
    let handle = format!("caster_{}", tokuly_core::ids::random_base62(6).to_lowercase());
    let bot = w.call(&owen, "dev.v1.BotService/CreateBot", json!({ "handle": handle, "displayName": "Caster" })).await;
    let id = bot["bot"]["user"]["id"].as_str().unwrap();
    let request = json!({ "botId": id, "name": "t", "scopes": ["live:write", "live:broadcast", "video:write"] });
    let made = w.call(&owen, "dev.v1.BotService/CreateBotToken", request).await;
    let caster =
        TestUser { id: id.parse().unwrap(), token: made["secret"].as_str().unwrap().to_owned(), ..owen.clone() };
    let (stream, short_id) = w.stream(&caster).await;
    let key = w.key(&caster, &stream).await;
    assert!(w.opens(&short_id, &key).await);
    // The bot's stream is not its owner's.
    assert_eq!(w.refusal(&owen, KEY, json!({ "streamId": stream })).await, "STREAM_NOT_FOUND");
    let revoke = json!({ "botId": id, "tokenId": made["token"]["id"] });
    w.call(&owen, "dev.v1.BotService/RevokeBotToken", revoke).await;
    w.deliver().await;
    assert!(!w.opens(&short_id, &key).await);
}

#[tokio::test]
async fn moderators_and_overlays_take_their_own_scope_and_ones_own_channel() {
    let w = World::start().await;
    let (alice, bob, mona) = (w.app.user("alice").await, w.app.user("bob").await, w.app.user("mona").await);
    let channel = w.channel(&alice).await;
    w.call(&mona, "video.v1.ChannelService/Subscribe", json!({ "channelId": channel })).await;
    let (overlay, _) = w.overlay(&alice, &channel).await;
    let on_channel = json!({ "channelId": channel });
    let person = json!({ "channelId": channel, "userId": mona.id });
    let new = json!({ "channelId": channel, "kind": "OVERLAY_KIND_POLL", "name": "Poll" });
    let one = json!({ "overlayId": overlay });
    let (writer, _) = w.token(&alice, &["live:write", "live:broadcast", "video:write"]).await;
    let (setup, _) = w.token(&alice, &["live:manage"]).await;
    let (stranger, _) = w.token(&bob, &["live:manage"]).await;
    for (method, request, hidden) in [
        (ADD, &person, "CHANNEL_NOT_FOUND"),
        (DISMISS, &person, "CHANNEL_NOT_FOUND"),
        (OVERLAYS, &on_channel, "CHANNEL_NOT_FOUND"),
        (CREATE, &new, "CHANNEL_NOT_FOUND"),
        (UPDATE, &one, "OVERLAY_NOT_FOUND"),
        (RENEW, &one, "OVERLAY_NOT_FOUND"),
        (DELETE, &one, "OVERLAY_NOT_FOUND"),
    ] {
        assert_eq!(w.refusal(&writer, method, request.clone()).await, "INSUFFICIENT_SCOPE", "{method}");
        assert_eq!(w.refusal(&stranger, method, request.clone()).await, hidden, "{method}");
    }
    // The power gives itself alone: not reading, not writing, not going on air.
    let (stream, _) = w.stream(&alice).await;
    assert_eq!(w.refusal(&setup, MODERATORS, on_channel.clone()).await, "INSUFFICIENT_SCOPE");
    for method in ["live.v1.LiveStreamService/EndStream", KEY] {
        assert_eq!(w.refusal(&setup, method, json!({ "streamId": stream })).await, "INSUFFICIENT_SCOPE", "{method}");
    }

    let moderators = async || {
        let listed = w.call(&alice, MODERATORS, on_channel.clone()).await;
        listed["moderators"].as_array().map_or(0, Vec::len)
    };
    w.call(&setup, ADD, person.clone()).await;
    assert_eq!(moderators().await, 1);
    w.call(&setup, DISMISS, person).await;
    assert_eq!(moderators().await, 0);
    let made = w.call(&setup, CREATE, new).await;
    assert!(w.shows(&told(&made["overlay"])).await);
    assert_eq!(w.call(&setup, OVERLAYS, on_channel).await["overlays"].as_array().unwrap().len(), 2);
    let renamed = w.call(&setup, UPDATE, json!({ "overlayId": overlay, "name": "Talk" })).await;
    assert_eq!(renamed["overlay"]["name"], "Talk");
    let before = told(&renamed["overlay"]);
    let renewed = told(&w.call(&setup, RENEW, one.clone()).await["overlay"]);
    assert!(w.shows(&renewed).await && !w.shows(&before).await);
    w.call(&setup, DELETE, one).await;
    assert!(!w.shows(&renewed).await);
}

#[tokio::test]
async fn an_overlays_address_goes_with_the_access_it_was_told_to() {
    let w = World::start().await;
    let (alice, dana, mona) = (w.app.user("alice").await, w.app.user("dana").await, w.app.user("mona").await);
    let channel = w.channel(&alice).await;
    let revoke = async |id: &str| {
        w.call(&alice, "dev.v1.TokenService/RevokeToken", json!({ "tokenId": id })).await;
        w.deliver().await;
    };

    // Whichever answer told it.
    for method in [CREATE, OVERLAYS, UPDATE, RENEW] {
        let channel = w.channel(&alice).await;
        let (setup, id) = w.token(&alice, &["live:manage"]).await;
        let known = if method == CREATE {
            w.overlay(&setup, &channel).await.1
        } else {
            let (overlay, _) = w.overlay(&alice, &channel).await;
            let request = match method {
                OVERLAYS => json!({ "channelId": channel }),
                _ => json!({ "overlayId": overlay }),
            };
            let answer = w.call(&setup, method, request).await;
            told(if method == OVERLAYS { &answer["overlays"][0] } else { &answer["overlay"] })
        };
        w.app.tick("live.overlay_tokens").await;
        assert!(w.shows(&known).await, "{method}: its holder still has access");
        revoke(&id).await;
        assert!(!w.shows(&known).await, "{method}");
    }

    // An address the token was not told stays, and so does one the person replaced since, and a moderator.
    let (setup, id) = w.token(&alice, &["live:manage"]).await;
    let (overlay, _) = w.overlay(&setup, &channel).await;
    w.call(&mona, "video.v1.ChannelService/Subscribe", json!({ "channelId": channel })).await;
    w.call(&setup, ADD, json!({ "channelId": channel, "userId": mona.id })).await;
    let (_, untold) = w.overlay(&alice, &channel).await;
    let own = told(&w.call(&alice, RENEW, json!({ "overlayId": overlay })).await["overlay"]);
    revoke(&id).await;
    assert!(w.shows(&own).await && w.shows(&untold).await);
    let moderators = w.call(&alice, MODERATORS, json!({ "channelId": channel })).await;
    assert_eq!(moderators["moderators"].as_array().unwrap().len(), 1, "appointed is appointed");

    // An application, once its authorization is withdrawn.
    let app = w.application(&dana, &["live:manage"]).await;
    let studio = w.allow(&alice, &app, "live:manage").await;
    let (_, known) = w.overlay(&studio, &channel).await;
    w.deliver().await;
    assert!(w.shows(&known).await);
    w.call(&alice, "dev.v1.AuthorizationService/RevokeAuthorizedApp", json!({ "appId": app })).await;
    w.deliver().await;
    assert!(!w.shows(&known).await && w.shows(&untold).await);

    // Expiry has no event: the timer finds it. Two runs at once replace the address once.
    let (setup, id) = w.token(&alice, &["live:manage"]).await;
    let (_, known) = w.overlay(&setup, &channel).await;
    sqlx::query("UPDATE dev_tokens SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&id)
        .execute(&w.app.core.db)
        .await
        .unwrap();
    let (one, two) = tokio::join!(w.live.replace_lapsed_overlays(None), w.live.replace_lapsed_overlays(None));
    assert_eq!(one.unwrap() + two.unwrap(), 1);
    assert!(!w.shows(&known).await);
}
