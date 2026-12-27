//! What `live:broadcast` opens to a token, and that a stream key which a
//! token was given goes with its access: the developer platform ends it, the
//! live domain replaces the key.
use axum::{body::Body, extract::ConnectInfo};
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_dev::{Dev, DevConfig};
use tokuly_live::{Live, LiveConfig, hooks::AuthRequest, media_server::MediaPath};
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
const BACK: &str = "https://studio.example/back";

struct World {
    app: TestApp,
    dev: Dev,
    live: Live,
    http: axum::Router,
}

impl World {
    async fn start() -> Self {
        Self::start_with(format!("http://{}", tokuly_testkit::nobody_listens())).await
    }

    /// With a media server whose control API is at this address.
    async fn start_with(media_server: String) -> Self {
        let mut domains = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            let media = Media::new(c(), MediaConfig::default()).expect("media");
            let social = Social::new(c(), i(), SocialConfig::default()).expect("social");
            let wallet = Wallet::new(c(), i(), WalletConfig::default()).expect("wallet");
            let video = Video::new(c(), i(), VideoConfig::default()).expect("video");
            let cfg = LiveConfig {
                mediamtx_api_url: media_server.clone(),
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

    /// A stream of `owner` on a channel of its own that waits for its encoder: `(id, short_id)`.
    async fn stream(&self, owner: &TestUser) -> (String, String) {
        let handle = format!("ch{}", tokuly_core::ids::random_base62(10).to_ascii_lowercase());
        let channel = json!({ "handle": handle, "name": "Channel" });
        let channel = self.call(owner, "video.v1.ChannelService/CreateChannel", channel).await;
        let stream = json!({ "channelId": channel["channel"]["summary"]["id"], "title": "On air" });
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
        let tokens = self.authorize(person, app_id, scope).await;
        let token = tokens["access_token"].as_str().unwrap_or_else(|| panic!("{tokens}")).to_owned();
        TestUser { token, ..person.clone() }
    }

    /// What the token endpoint gives the application once `person` allowed it `scope`.
    async fn authorize(&self, person: &TestUser, app_id: &str, scope: &str) -> Value {
        let verifier = tokuly_core::ids::random_base62(64);
        let request = json!({ "responseType": "code", "clientId": app_id, "redirectUri": BACK, "scope": scope,
            "codeChallenge": tokuly_core::keys::b64url(&Sha256::digest(verifier.as_bytes())), "codeChallengeMethod": "S256" });
        let approved =
            self.call(person, "dev.v1.AuthorizationService/ApproveAuthorization", json!({ "request": request })).await;
        let back = url::Url::parse(approved["redirectUrl"].as_str().unwrap()).unwrap();
        let code = back.query_pairs().find(|(name, _)| name == "code").expect("a code").1.into_owned();
        let grant = [("grant_type", "authorization_code"), ("client_id", app_id), ("code", &code)];
        self.token_endpoint(&[&grant[..], &[("code_verifier", &*verifier), ("redirect_uri", BACK)]].concat()).await
    }

    async fn token_endpoint(&self, form: &[(&str, &str)]) -> Value {
        let form = url::form_urlencoded::Serializer::new(String::new()).extend_pairs(form).finish();
        let request = axum::http::Request::post("/oauth/token")
            .header("content-type", "application/x-www-form-urlencoded")
            .extension(ConnectInfo(std::net::SocketAddr::from(([10, 9, 8, 6], 0))))
            .body(Body::from(form))
            .unwrap();
        let reply = self.http.clone().oneshot(request).await.unwrap();
        let body = axum::body::to_bytes(reply.into_body(), 1 << 20).await.unwrap();
        serde_json::from_slice(&body).unwrap()
    }

    /// The stream's key, as `by` is told it.
    async fn key(&self, by: &TestUser, stream: &str) -> String {
        let info = self.call(by, KEY, json!({ "streamId": stream })).await;
        info["ingest"]["streamKey"].as_str().unwrap().to_owned()
    }

    /// Whether the media server lets an encoder with this key in.
    async fn opens(&self, short_id: &str, key: &str) -> bool {
        self.connects(short_id, key, None).await
    }

    /// The same for the connection the media server calls `id`.
    async fn connects(&self, short_id: &str, key: &str, id: Option<&str>) -> bool {
        let request = AuthRequest {
            id: id.map(str::to_owned),
            action: "publish".into(),
            path: format!("live/{short_id}"),
            protocol: "rtmp".into(),
            token: key.to_owned(),
            ..Default::default()
        };
        self.live.authorize_media(&request).await.unwrap().is_ok()
    }

    async fn on_air(&self, stream: &str) {
        self.live.go_live(stream.parse().unwrap()).await.unwrap().expect("on air");
    }

    async fn revoke(&self, by: &TestUser, token: &str) {
        self.call(by, "dev.v1.TokenService/RevokeToken", json!({ "tokenId": token })).await;
        self.deliver().await;
    }

    async fn withdraw(&self, by: &TestUser, app: &str) {
        self.call(by, "dev.v1.AuthorizationService/RevokeAuthorizedApp", json!({ "appId": app })).await;
        self.deliver().await;
    }

    /// What `person` was told about their stream keys, in order: the English
    /// title and whether the key waits for the end of a stream.
    async fn told(&self, person: &TestUser) -> Vec<(String, bool)> {
        let requests = self.app.events("notify.requested").await.into_iter().map(|event| event.data);
        requests
            .filter(|asked| asked["kind"] == "live.stream_key" && asked["user_id"] == json!(person.id))
            .map(|asked| (asked["title"]["en"].as_str().unwrap().to_owned(), asked["data"]["waits"].as_bool().unwrap()))
            .collect()
    }

    /// Moderation takes the application down.
    async fn take_down(&self, app: &str) {
        let removed = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: "admin.content.removed".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "subject_type": SubjectType::SUBJECT_TYPE_APP as i32, "subject_id": app }),
        };
        self.dev.on_account_event(&removed).await.unwrap();
        self.deliver().await;
    }

    /// Hands the live domain every event of the developer platform so far, as its consumer would: some again.
    async fn deliver(&self) {
        for event in self.app.events("dev.").await {
            self.live.handle_event(event).await.expect("the live domain takes it");
        }
    }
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
    let (one, two) = tokio::join!(w.live.settle_keys(Some(alice.id)), w.live.settle_keys(Some(alice.id)));
    // (The timer of another test may have been first.)
    assert!(one.unwrap() + two.unwrap() <= 1);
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
    w.take_down(&app).await;
    assert_eq!(w.refusal(&studio, KEY, json!({ "streamId": stream })).await, "APP_SUSPENDED");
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
    let title = "The access token \"t\" no longer has access to your streams";
    assert_eq!(w.told(&owen).await, [(title.to_owned(), false)], "the bot's owner looks after its streams");
    assert!(w.told(&caster).await.is_empty());
}

const APP_GONE: &str = "\"Studio\" no longer has access to your streams";
const TOKEN_GONE: &str = "The access token \"obs\" no longer has access to your streams";

/// Nobody took anything back, whichever way the access ended: the person's own
/// encoder has the same key, and their stream goes on.
#[tokio::test]
async fn a_person_stays_on_air_when_access_ends_without_them() {
    let w = World::start().await;
    for end in ["owner suspended", "taken down", "deleted", "expired"] {
        let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
        let (stream, short_id) = w.stream(&alice).await;
        let (waiting, waiting_short_id) = w.stream(&alice).await;
        let app = w.application(&dana, &["live:broadcast"]).await;
        let (holder, token) = match end {
            "expired" => w.token(&alice, &["live:broadcast"]).await,
            _ => (w.allow(&alice, &app, "live:broadcast").await, String::new()),
        };
        w.key(&holder, &stream).await;
        let own = w.key(&alice, &stream).await;
        w.on_air(&stream).await;
        match end {
            "owner suspended" => w.app.identity.set_banned(dana.id, Some("spam")).await.map(drop).unwrap(),
            "taken down" => w.take_down(&app).await,
            "deleted" => {
                w.call(&dana, "dev.v1.AppService/DeleteApp", json!({ "appId": app })).await;
                w.deliver().await;
            }
            _ => {
                sqlx::query("UPDATE dev_tokens SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
                    .bind(&token)
                    .execute(&w.app.core.db)
                    .await
                    .map(drop)
                    .unwrap();
            }
        }
        for _ in 0..2 {
            w.app.tick("live.stream_keys").await;
            w.deliver().await;
        }
        assert!(w.opens(&short_id, &own).await, "{end}: their own encoder is refused in the middle of their stream");
        let title = if end == "expired" { TOKEN_GONE } else { APP_GONE };
        assert_eq!(w.told(&alice).await, [(title.to_owned(), true)], "{end}: told once, that it waits");

        // The key is over with its stream, and nobody hears of it again.
        w.call(&alice, "live.v1.LiveStreamService/EndStream", json!({ "streamId": stream })).await;
        w.app.tick("live.stream_keys").await;
        assert!(!w.opens(&short_id, &own).await, "{end}: the stream is over");
        assert_eq!(w.told(&alice).await.len(), 1, "{end}");
        // A stream whose key it was never told is not concerned.
        let untold = w.key(&alice, &waiting).await;
        assert!(w.opens(&waiting_short_id, &untold).await, "{end}");
    }
}

#[tokio::test]
async fn a_person_who_ends_the_access_themselves_gets_a_new_key_on_air_too() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let app = w.application(&dana, &["live:broadcast"]).await;

    let (stream, short_id) = w.stream(&alice).await;
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    w.on_air(&stream).await;
    w.withdraw(&alice, &app).await;
    assert!(!w.opens(&short_id, &key).await, "withdrawn");
    assert_eq!(w.told(&alice).await, [(APP_GONE.to_owned(), false)]);

    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let key = w.key(&caster, &stream).await;
    w.revoke(&alice, &token).await;
    assert!(!w.opens(&short_id, &key).await, "revoked");
    assert_eq!(w.told(&alice).await[1..], [(TOKEN_GONE.to_owned(), false)]);

    // The timer comes first, before any event: it is still their own act.
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let key = w.key(&caster, &stream).await;
    w.call(&alice, "dev.v1.TokenService/RevokeToken", json!({ "tokenId": token })).await;
    w.app.tick("live.stream_keys").await;
    assert!(!w.opens(&short_id, &key).await, "revoked, found by the timer");

    // First the application's owner is suspended, and it waits; then the
    // person withdraws it, and it does not.
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    w.app.identity.set_banned(dana.id, Some("spam")).await.unwrap();
    w.app.tick("live.stream_keys").await;
    assert!(w.opens(&short_id, &key).await);
    w.withdraw(&alice, &app).await;
    assert!(!w.opens(&short_id, &key).await, "withdrawn while it waited");
    let told = w.told(&alice).await;
    assert_eq!(told[3..], [(APP_GONE.to_owned(), true), (APP_GONE.to_owned(), false)]);

    // Replacing the key is no end of anybody's access: nothing to tell.
    w.call(&alice, ROTATE, json!({ "streamId": stream })).await;
    w.app.tick("live.stream_keys").await;
    assert_eq!(w.told(&alice).await.len(), told.len());
}

/// One end, one notification, whatever number of streams it knew the key of.
#[tokio::test]
async fn off_air_the_key_is_replaced_at_once_whoever_ended_the_access() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let app = w.application(&dana, &["live:broadcast"]).await;
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let (on_air, on_air_short_id) = w.stream(&alice).await;
    let (planned, planned_short_id) = w.stream(&alice).await;
    let (kept, dead) = (w.key(&studio, &on_air).await, w.key(&studio, &planned).await);
    w.on_air(&on_air).await;
    w.take_down(&app).await;
    assert!(w.opens(&on_air_short_id, &kept).await && !w.opens(&planned_short_id, &dead).await);
    assert_eq!(w.told(&alice).await, [(APP_GONE.to_owned(), true)]);
}

/// A bot switched off or handed over is an act of its owner's: at once, on air too.
#[tokio::test]
async fn a_bot_switched_off_or_handed_over_on_air_loses_its_key_at_once() {
    let w = World::start().await;
    let (owen, mia) = (w.app.user("owen").await, w.app.user("mia").await);
    let gone = [("The access token \"t\" no longer has access to your streams".to_owned(), false)];
    for end in ["switched off", "handed over"] {
        let handle = format!("caster_{}", tokuly_core::ids::random_base62(6).to_lowercase());
        let bot = json!({ "handle": handle, "displayName": "Caster" });
        let bot = w.call(&owen, "dev.v1.BotService/CreateBot", bot).await;
        let id = bot["bot"]["user"]["id"].as_str().unwrap();
        let request = json!({ "botId": id, "name": "t", "scopes": ["live:write", "live:broadcast", "video:write"] });
        let made = w.call(&owen, "dev.v1.BotService/CreateBotToken", request).await;
        let token = made["secret"].as_str().unwrap().to_owned();
        let caster = TestUser { id: id.parse().unwrap(), token, ..owen.clone() };
        let (stream, short_id) = w.stream(&caster).await;
        let key = w.key(&caster, &stream).await;
        w.on_air(&stream).await;
        if end == "switched off" {
            w.call(&owen, "dev.v1.BotService/SetBotDisabled", json!({ "botId": id, "disabled": true })).await;
        } else {
            let offer = json!({ "botId": id, "userId": mia.id });
            let offer = w.call(&owen, "dev.v1.BotService/OfferBotTransfer", offer).await;
            let accept = json!({ "transferId": offer["transfer"]["id"] });
            w.call(&mia, "dev.v1.BotService/AcceptBotTransfer", accept).await;
            w.deliver().await;
        }
        w.app.tick("live.stream_keys").await;
        assert!(!w.opens(&short_id, &key).await, "{end}");
        // Whoever has the bot now looks after its streams.
        assert_eq!(w.told(&owen).await, gone, "{end}");
        assert_eq!(w.told(&mia).await.len(), usize::from(end == "handed over"), "{end}");
    }
}

/// The person withdraws while staff take the application down, and both are noticed at once.
#[tokio::test]
async fn two_ends_at_once_replace_the_key_once_and_tell_once() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let app = w.application(&dana, &["live:broadcast"]).await;
    let (stream, short_id) = w.stream(&alice).await;
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let key = w.key(&studio, &stream).await;
    w.on_air(&stream).await;
    let withdraw = json!({ "appId": app });
    tokio::join!(w.call(&alice, "dev.v1.AuthorizationService/RevokeAuthorizedApp", withdraw), async {
        w.dev.disable_app(app.parse().unwrap(), "spam").await.unwrap()
    },);
    let (one, two) = tokio::join!(w.live.settle_keys(Some(alice.id)), w.live.settle_keys(Some(alice.id)));
    assert!(one.unwrap() + two.unwrap() <= 1);
    assert!(!w.opens(&short_id, &key).await);
    let fresh = w.key(&alice, &stream).await;
    w.deliver().await;
    assert!(w.opens(&short_id, &fresh).await);
    assert_eq!(w.told(&alice).await, [(APP_GONE.to_owned(), false)]);
}

/// The application stops asking for the scope: a token refreshed from then on does not hold it.
#[tokio::test]
#[ignore = "#2885, to be decided: `ended` asks what the person agreed to, not what the application still asks for"]
async fn a_key_goes_when_the_application_stops_asking_for_the_scope() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let app = w.application(&dana, &["live:broadcast", "live:read"]).await;
    let (stream, short_id) = w.stream(&alice).await;
    let tokens = w.authorize(&alice, &app, "live:broadcast live:read").await;
    let studio = TestUser { token: tokens["access_token"].as_str().unwrap().to_owned(), ..alice.clone() };
    let key = w.key(&studio, &stream).await;
    let narrowed = json!({ "appId": app, "name": "Studio", "redirectUris": [BACK], "scopes": ["live:read"] });
    w.call(&dana, "dev.v1.AppService/UpdateApp", narrowed).await;
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let form = [("grant_type", "refresh_token"), ("client_id", &*app), ("refresh_token", refresh)];
    let refreshed = w.token_endpoint(&form).await;
    assert!(!refreshed["scope"].as_str().unwrap_or_default().contains("live:broadcast"), "{refreshed}");
    w.deliver().await;
    w.app.tick("live.stream_keys").await;
    assert!(!w.opens(&short_id, &key).await, "the application lost the scope and still broadcasts with the key");
    assert_eq!(w.told(&alice).await, [(APP_GONE.to_owned(), false)]);
}

/// A refresh token used twice is in two hands, and so is what was read with it.
#[tokio::test]
#[ignore = "#2885, to be decided: a replayed refresh token ends the family and the webhooks, and leaves the stream key"]
async fn a_key_goes_when_a_refresh_token_is_replayed() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let app = w.application(&dana, &["live:broadcast"]).await;
    let (stream, short_id) = w.stream(&alice).await;
    let tokens = w.authorize(&alice, &app, "live:broadcast").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let form = [("grant_type", "refresh_token"), ("client_id", &*app), ("refresh_token", refresh)];
    // The thief comes first, and reads the key with what the stolen token gave.
    let stolen = w.token_endpoint(&form).await;
    let thief = TestUser { token: stolen["access_token"].as_str().unwrap().to_owned(), ..alice.clone() };
    let key = w.key(&thief, &stream).await;
    assert_eq!(w.token_endpoint(&form).await["error"], "invalid_grant", "the application comes second: noticed");
    let answer: Result<Value, _> =
        w.app.call(&format!("tokuly.{KEY}"), Some(&thief), &json!({ "streamId": stream })).await;
    assert!(answer.is_err(), "the family is over");
    w.deliver().await;
    w.app.tick("live.stream_keys").await;
    assert!(!w.opens(&short_id, &key).await, "the thief broadcasts as the person");
}

/// Who publishes to a stream, as the media server lists them.
fn publishing(short_id: &str, connection: &str) -> MediaPath {
    MediaPath {
        name: format!("live/{short_id}"),
        online: true,
        source_type: "rtmpConn".into(),
        source_id: connection.into(),
        reader_ids: Vec::new(),
        size: None,
    }
}

/// The media server does not answer at the moment the key is replaced, and does a moment later.
#[tokio::test]
async fn who_publishes_with_a_replaced_key_is_sent_away_in_the_end() {
    let gone = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let address = gone.local_addr().unwrap();
    drop(gone);
    let w = World::start_with(format!("http://{address}")).await;
    let alice = w.app.user("alice").await;
    let (stream, short_id) = w.stream(&alice).await;
    let (own, own_short_id) = w.stream(&alice).await;
    let (late, late_short_id) = w.stream(&alice).await;
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let look = async |publishers: &[(&str, &str)]| {
        let paths: Vec<MediaPath> = publishers.iter().map(|(short_id, id)| publishing(short_id, id)).collect();
        w.live.apply_media_state(Some(&paths)).await.unwrap().kicked
    };

    // Through a token that is revoked; the hook was not told which connection it was.
    let key = w.key(&caster, &stream).await;
    look(&[(&short_id, "caster")]).await;
    w.revoke(&alice, &token).await;
    assert!(!w.opens(&short_id, &key).await, "the key is replaced");
    assert_eq!(look(&[(&short_id, "caster")]).await, 0, "the media server does not answer yet");
    // By the person themselves.
    let key = w.key(&alice, &own).await;
    assert!(w.connects(&own_short_id, &key, Some("theirs")).await);
    look(&[(&short_id, "caster"), (&own_short_id, "theirs")]).await;
    w.call(&alice, ROTATE, json!({ "streamId": own })).await;
    // Let in with the old key, and first seen when it is replaced already.
    let key = w.key(&alice, &late).await;
    assert!(w.connects(&late_short_id, &key, Some("late")).await);
    w.call(&alice, ROTATE, json!({ "streamId": late })).await;

    let kicked = std::sync::Arc::new(std::sync::Mutex::new(Vec::new()));
    let noted = kicked.clone();
    let server = axum::Router::new().fallback(move |uri: axum::http::Uri| {
        if let Some((_, connection)) = uri.path().split_once("/kick/") {
            noted.lock().unwrap().push(connection.to_owned());
        }
        async { "{}" }
    });
    let listener = tokio::net::TcpListener::bind(address).await.unwrap();
    tokio::spawn(async move { axum::serve(listener, server).await.unwrap() });
    let all = [(&*short_id, "caster"), (&*own_short_id, "theirs"), (&*late_short_id, "late")];
    assert_eq!(look(&all).await, 3, "on air with a replaced key, and left there");
    let mut kicked = std::mem::take(&mut *kicked.lock().unwrap());
    kicked.sort();
    assert_eq!(kicked, ["caster", "late", "theirs"]);

    // Whoever comes with the new key stays, remembered or not.
    let own_key = w.key(&alice, &own).await;
    assert!(w.connects(&own_short_id, &own_key, Some("again")).await);
    for _ in 0..2 {
        assert_eq!(look(&[(&own_short_id, "again"), (&short_id, "unknown")]).await, 0);
    }
}
