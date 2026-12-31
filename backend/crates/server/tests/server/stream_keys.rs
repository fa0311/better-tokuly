//! What `live:broadcast` opens to a token; that every access has a stream key
//! of its own, which ends with it at once and leaves everybody else's alone;
//! and that nobody pushes out who publishes.
use axum::{body::Body, extract::ConnectInfo};
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_dev::{Dev, DevConfig};
use tokuly_live::{Live, LiveConfig, hooks::AuthRequest, media_server::MediaPath};
use tokuly_media::{Media, MediaConfig};
use tokuly_proto::{
    common::SubjectType,
    live::{LiveEvent, live_event::Event},
};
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

/// One test at a time: a look at the media server is about every stream of the database.
static ALONE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

pub(crate) struct World {
    pub(crate) app: TestApp,
    dev: Dev,
    pub(crate) live: Live,
    http: axum::Router,
    _alone: tokio::sync::MutexGuard<'static, ()>,
}

impl World {
    pub(crate) async fn start() -> Self {
        Self::start_with(format!("http://{}", tokuly_testkit::nobody_listens())).await
    }

    /// With a media server whose control API is at this address.
    async fn start_with(media_server: String) -> Self {
        let alone = ALONE.lock().await;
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
        // Whoever the tests before left connected.
        sqlx::query("DELETE FROM live_publishers").execute(&app.core.db).await.unwrap();
        Self { app, dev, live, http, _alone: alone }
    }

    pub(crate) async fn call(&self, by: &TestUser, method: &str, request: Value) -> Value {
        self.app.call(&format!("tokuly.{method}"), Some(by), &request).await.unwrap_or_else(|e| panic!("{method}: {e}"))
    }

    pub(crate) async fn refusal(&self, by: &TestUser, method: &str, request: Value) -> String {
        let answer: Result<Value, _> = self.app.call(&format!("tokuly.{method}"), Some(by), &request).await;
        answer.expect_err(method).reason
    }

    /// A new channel of `owner`.
    pub(crate) async fn channel(&self, owner: &TestUser) -> String {
        let handle = format!("ch{}", tokuly_core::ids::random_base62(10).to_ascii_lowercase());
        let channel = json!({ "handle": handle, "name": "Channel" });
        let channel = self.call(owner, "video.v1.ChannelService/CreateChannel", channel).await;
        channel["channel"]["summary"]["id"].as_str().unwrap().to_owned()
    }

    /// A stream of `owner` on a channel of its own that waits for its encoder: `(id, short_id)`.
    pub(crate) async fn stream(&self, owner: &TestUser) -> (String, String) {
        let stream = json!({ "channelId": self.channel(owner).await, "title": "On air" });
        let stream = self.call(owner, "live.v1.LiveStreamService/CreateStream", stream).await;
        let summary = &stream["stream"]["summary"];
        (summary["id"].as_str().unwrap().to_owned(), summary["shortId"].as_str().unwrap().to_owned())
    }

    /// `person` with a personal token of theirs that holds `scopes`, and its ID.
    pub(crate) async fn token(&self, person: &TestUser, scopes: &[&str]) -> (TestUser, String) {
        let created =
            self.call(person, "dev.v1.TokenService/CreateToken", json!({ "name": "obs", "scopes": scopes })).await;
        let token = created["secret"].as_str().unwrap().to_owned();
        (TestUser { token, ..person.clone() }, created["token"]["id"].as_str().unwrap().to_owned())
    }

    /// An application of `owner` that may ask for `scopes`.
    pub(crate) async fn application(&self, owner: &TestUser, scopes: &[&str]) -> String {
        let app = json!({ "name": "Studio", "redirectUris": [BACK], "scopes": scopes,
            "clientType": "APP_CLIENT_TYPE_PUBLIC" });
        let created = self.call(owner, "dev.v1.AppService/CreateApp", app).await;
        created["app"]["id"].as_str().unwrap().to_owned()
    }

    /// `person` with an access token of the application, which they allow `scope` on the consent screen.
    pub(crate) async fn allow(&self, person: &TestUser, app_id: &str, scope: &str) -> TestUser {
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

    /// Whether the media server lets an encoder with this key in, which then goes away again.
    async fn opens(&self, short_id: &str, key: &str) -> bool {
        let id = Uuid::now_v7().to_string();
        let opened = self.connects(short_id, key, &id).await;
        self.db("DELETE FROM live_publishers WHERE connection = $1", &id).await;
        opened
    }

    /// Whether it lets the connection it calls `id` in.
    async fn connects(&self, short_id: &str, key: &str, id: &str) -> bool {
        let request = AuthRequest {
            id: Some(id.to_owned()),
            action: "publish".into(),
            path: format!("live/{short_id}"),
            protocol: "rtmp".into(),
            token: key.to_owned(),
            ..Default::default()
        };
        self.live.authorize_media(&request).await.unwrap().is_ok()
    }

    /// One statement with an ID or a connection in it.
    pub(crate) async fn db(&self, statement: &'static str, of: &str) {
        sqlx::query(statement).bind(of).execute(&self.app.core.db).await.unwrap();
    }

    /// One look at the media server, where these connections publish: `(short_id, connection)`.
    async fn look(&self, publishers: &[(&str, &str)]) -> u32 {
        let paths: Vec<MediaPath> = publishers.iter().map(|(short_id, id)| publishing(short_id, id)).collect();
        self.live.apply_media_state(Some(&paths)).await.unwrap().kicked
    }

    /// Who keeps a key of the stream: how many credentials, and whether the person.
    async fn keys(&self, stream: &str) -> (i64, bool) {
        sqlx::query_as(
            "SELECT count(access_id), count(*) > count(access_id) FROM live_stream_keys WHERE stream_id = $1::uuid",
        )
        .bind(stream)
        .fetch_one(&self.app.core.db)
        .await
        .unwrap()
    }

    async fn about(&self, topic: &str, person: Uuid) {
        let event = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: topic.into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": person }),
        };
        self.dev.on_account_event(&event).await.unwrap();
    }

    /// A bot of `owner` with a token that holds `scopes`, and the token's ID.
    pub(crate) async fn bot(&self, owner: &TestUser, scopes: &[&str]) -> (TestUser, String) {
        let handle = format!("caster_{}", tokuly_core::ids::random_base62(6).to_lowercase());
        let bot = json!({ "handle": handle, "displayName": "Caster" });
        let bot = self.call(owner, "dev.v1.BotService/CreateBot", bot).await;
        let id = bot["bot"]["user"]["id"].as_str().unwrap();
        let request = json!({ "botId": id, "name": "obs", "scopes": scopes });
        let made = self.call(owner, "dev.v1.BotService/CreateBotToken", request).await;
        let token = made["secret"].as_str().unwrap().to_owned();
        let bot = TestUser { id: id.parse().unwrap(), token, ..owner.clone() };
        (bot, made["token"]["id"].as_str().unwrap().to_owned())
    }

    /// The application asks for `scopes` and nothing else from now on.
    async fn asks_for(&self, owner: &TestUser, app: &str, scopes: &[&str]) {
        let app = json!({ "appId": app, "name": "Studio", "redirectUris": [BACK], "scopes": scopes });
        self.call(owner, "dev.v1.AppService/UpdateApp", app).await;
    }

    async fn on_air(&self, stream: &str) {
        self.live.go_live(stream.parse().unwrap()).await.unwrap().expect("on air");
    }

    pub(crate) async fn revoke(&self, by: &TestUser, token: &str) {
        self.call(by, "dev.v1.TokenService/RevokeToken", json!({ "tokenId": token })).await;
    }

    pub(crate) async fn withdraw(&self, by: &TestUser, app: &str) {
        self.call(by, "dev.v1.AuthorizationService/RevokeAuthorizedApp", json!({ "appId": app })).await;
    }

    /// What `person` was told about stream keys, in order: the English title and body, and where it leads.
    async fn told(&self, person: &TestUser) -> Vec<[String; 3]> {
        let requests = self.app.events("notify.requested").await.into_iter().map(|event| event.data);
        requests
            .filter(|asked| asked["kind"] == "live.stream_key" && asked["user_id"] == json!(person.id))
            .map(|asked| {
                [&asked["title"]["en"], &asked["body"]["en"], &asked["path"]].map(|of| of.as_str().unwrap().to_owned())
            })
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
    }

    /// Hands the live domain every end of a key and of an address so far, as its consumer would: some again.
    pub(crate) async fn deliver(&self) {
        for topic in ["live.stream_key.ended", "live.overlay_address.ended"] {
            for event in self.app.events(topic).await {
                self.live.handle_event(event).await.expect("the live domain takes it");
            }
        }
    }

    /// The token in the address `by` is told of the first overlay of the channel.
    pub(crate) async fn overlay(&self, by: &TestUser, channel: &str) -> String {
        let listed = self.call(by, "live.v1.OverlayService/ListOverlays", json!({ "channelId": channel })).await;
        listed["overlays"][0]["token"].as_str().expect("an overlay's token").to_owned()
    }

    /// Whether the page of an overlay with this token opens, and on which topic.
    pub(crate) async fn page(&self, token: &str) -> Option<String> {
        let request = json!({ "token": token });
        let answer: Result<Value, _> = self.app.call("tokuly.live.v1.OverlayService/GetOverlay", None, &request).await;
        match answer {
            Ok(page) => Some(page["realtimeTopic"].as_str().unwrap().to_owned()),
            Err(refused) => {
                assert_eq!(refused.reason, "OVERLAY_NOT_FOUND");
                None
            }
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

    // Its own key, and never the person's: theirs is another, whoever asks first, and stays when it replaces its own.
    let key = w.key(&caster, &stream).await;
    let own = w.key(&alice, &stream).await;
    assert!(key != own && key == w.key(&caster, &stream).await && own == w.key(&alice, &stream).await);
    let (second, _) = w.token(&alice, &["live:broadcast"]).await;
    assert!(![&key, &own].contains(&&w.key(&second, &stream).await));
    assert!(w.opens(&short_id, &key).await && w.opens(&short_id, &own).await);
    let rotated = w.call(&caster, ROTATE, request.clone()).await;
    let rotated = rotated["ingest"]["streamKey"].as_str().unwrap();
    assert!(w.opens(&short_id, rotated).await && !w.opens(&short_id, &key).await);
    assert!(w.opens(&short_id, &own).await);
    let replaced = w.call(&alice, ROTATE, request.clone()).await;
    assert!(w.opens(&short_id, rotated).await && !w.opens(&short_id, &own).await);
    assert!(w.opens(&short_id, replaced["ingest"]["streamKey"].as_str().unwrap()).await);

    // On air, and on to somebody else's stream.
    w.live.go_live(stream.parse().unwrap()).await.unwrap().expect("on air");
    assert_eq!(w.call(&caster, START, request.clone()).await["stream"]["summary"]["id"], stream.as_str());
    let (target, _) = w.stream(&bob).await;
    w.live.go_live(target.parse().unwrap()).await.unwrap().expect("on air");
    let raid = w.call(&caster, RAID, json!({ "streamId": stream, "targetStreamId": target })).await;
    assert_eq!(raid["target"]["id"], target.as_str(), "{raid}");
    assert_eq!(w.refusal(&caster, KEY, request.clone()).await, "STREAM_ENDED");
    assert_eq!(w.refusal(&caster, ROTATE, request).await, "STREAM_ENDED");
    assert_eq!(w.keys(&stream).await, (0, false), "a stream that is over has no keys");
}

/// How an access ends, and whether the person did it themselves.
const ENDS: &[(&str, bool)] = &[
    ("token revoked", true),
    ("password changed", true),
    ("token expired", false),
    ("withdrawn", true),
    ("scope no longer asked for", false),
    ("application deleted", false),
    ("application taken down", false),
    ("its owner suspended", false),
    ("refresh token used twice", false),
    ("bot token revoked", true),
    ("bot switched off", true),
    ("bot handed over", true),
    ("bot deleted", true),
    ("bot token expired", false),
    ("everybody's revoked", false),
];

/// Whichever way the access ends, its key and its address of an overlay open nothing from that moment on: before any
/// event is delivered and any job runs. The person's are what they were, and they can go on with it. (Every way there is, those of mini apps with them,
/// is held against the one place it passes by `tokuly-dev`'s `access_ends`.)
#[tokio::test]
async fn a_key_and_an_overlays_address_end_with_their_access_at_once_and_the_persons_own_stay() {
    let w = World::start().await;
    for (end, by_them) in ENDS {
        let (alice, dana, mia) = (w.app.user("alice").await, w.app.user("dana").await, w.app.user("mia").await);
        let scopes = ["live:broadcast", "live:manage", "live:write", "video:write"];
        let (app, refresh) = (w.application(&dana, &scopes).await, std::cell::OnceCell::new());
        let (holder, token) = if end.starts_with("bot") {
            w.bot(&alice, &scopes).await
        } else if end.contains("token re") || end.contains("token ex") || end.contains("password") {
            w.token(&alice, &scopes).await
        } else {
            let tokens = w.authorize(&alice, &app, &scopes.join(" ")).await;
            refresh.set(tokens["refresh_token"].as_str().unwrap().to_owned()).unwrap();
            let token = tokens["access_token"].as_str().unwrap_or_else(|| panic!("{tokens}")).to_owned();
            (TestUser { token, ..alice.clone() }, String::new())
        };
        // (A bot has no session: no key but its token's.)
        let bot = holder.id != alice.id;
        let (stream, short_id) = w.stream(&holder).await;
        let own = if bot { None } else { Some(w.key(&alice, &stream).await) };
        let key = w.key(&holder, &stream).await;
        assert!(w.connects(&short_id, &key, "app").await, "{end}");
        w.on_air(&stream).await;
        let channel = w.channel(&holder).await;
        let overlay = json!({ "channelId": channel, "kind": "OVERLAY_KIND_CHAT_BOX", "name": "Chat" });
        w.call(&holder, "live.v1.OverlayService/CreateOverlay", overlay).await;
        let own_address = if bot { None } else { Some(w.overlay(&alice, &channel).await) };
        let address = w.overlay(&holder, &channel).await;
        let topic = w.page(&address).await.expect("it stands");

        let bot_request = json!({ "botId": holder.id });
        match *end {
            "token revoked" => w.revoke(&alice, &token).await,
            "bot token revoked" => {
                let revoke = json!({ "tokenId": token });
                w.call(&alice, "dev.v1.BotService/RevokeBotToken", revoke).await;
            }
            "password changed" => {
                w.db("UPDATE users SET password_hash = 'another' WHERE id = $1::uuid", &alice.id.to_string()).await;
                assert!(!w.opens(&short_id, &key).await, "{end}: before the event about it");
            }
            "token expired" | "bot token expired" => {
                w.db("UPDATE dev_tokens SET expires_at = now() - interval '1 s' WHERE id = $1::uuid", &token).await;
            }
            "withdrawn" => w.withdraw(&alice, &app).await,
            "scope no longer asked for" => w.asks_for(&dana, &app, &["live:write"]).await,
            "application deleted" => {
                w.call(&dana, "dev.v1.AppService/DeleteApp", json!({ "appId": app })).await;
            }
            "application taken down" => w.take_down(&app).await,
            "its owner suspended" => {
                w.db("UPDATE users SET banned_at = now() WHERE id = $1::uuid", &dana.id.to_string()).await;
                assert!(!w.opens(&short_id, &key).await, "{end}: before the event about it");
                w.about("identity.user.banned", dana.id).await;
            }
            "refresh token used twice" => {
                let token = refresh.get().unwrap();
                let form = [("grant_type", "refresh_token"), ("client_id", &*app), ("refresh_token", token)];
                w.token_endpoint(&form).await;
                assert_eq!(w.token_endpoint(&form).await["error"], "invalid_grant");
            }
            "bot switched off" => {
                let off = json!({ "botId": holder.id, "disabled": true });
                w.call(&alice, "dev.v1.BotService/SetBotDisabled", off).await;
            }
            "bot handed over" => {
                let offer = json!({ "botId": holder.id, "userId": mia.id });
                let offer = w.call(&alice, "dev.v1.BotService/OfferBotTransfer", offer).await;
                let accept = json!({ "transferId": offer["transfer"]["id"] });
                w.call(&mia, "dev.v1.BotService/AcceptBotTransfer", accept).await;
            }
            "bot deleted" => drop(w.call(&alice, "dev.v1.BotService/DeleteBot", bot_request).await),
            _ => drop(w.dev.revoke_every_token(chrono::Utc::now()).await.unwrap()),
        }
        assert!(!w.opens(&short_id, &key).await, "{end}: the key of the access");
        assert!(!w.app.core.topic_guards.may_subscribe(None, &topic).await.unwrap(), "{end}: its topic");
        assert_eq!(w.page(&address).await, None, "{end}: its address of the overlay");
        if let Some(own) = &own_address {
            assert!(w.page(own).await.is_some() && &w.overlay(&alice, &channel).await == own, "{end}");
        }
        // What ends without anything happening is found while it publishes, by the next look.
        w.look(&[(&short_id, "app")]).await;
        assert_eq!(w.keys(&stream).await, (0, !bot), "{end}");
        if let Some(own) = &own {
            assert!(w.opens(&short_id, own).await, "{end}: the person's own key");
            assert_eq!(&w.key(&alice, &stream).await, own, "{end}");
        }
        assert_eq!(w.told(&alice).await.len(), usize::from(!by_them), "{end}");
        assert!(w.told(&mia).await.is_empty() && w.told(&dana).await.is_empty(), "{end}");
    }
}

/// What the notification says is what its reader can do, and it opens where they do it.
#[tokio::test]
async fn the_person_is_told_once_of_what_took_them_off_the_air_without_them() {
    let w = World::start().await;
    let (alice, dana) = (w.app.user("alice").await, w.app.user("dana").await);
    let scopes = ["live:broadcast", "live:write", "video:write"];
    let app = w.application(&dana, &scopes).await;

    // On two streams with it, and a third it only knew the key of.
    let studio = w.allow(&alice, &app, "live:broadcast").await;
    let mut short_ids = Vec::new();
    for on_air in [true, true, false] {
        let (stream, short_id) = w.stream(&alice).await;
        let key = w.key(&studio, &stream).await;
        if on_air {
            assert!(w.connects(&short_id, &key, &short_id).await);
            w.on_air(&stream).await;
            short_ids.push(short_id);
        }
    }
    w.asks_for(&dana, &app, &["live:write"]).await;
    let told = w.told(&alice).await;
    assert_eq!(told.len(), 1, "{told:?}");
    let [title, body, path] = &told[0];
    assert_eq!(title, "An app is off the air");
    assert_eq!(
        body,
        "Your own stream key has not changed and still works. \"Studio\" is no longer broadcasting for you."
    );
    assert!(short_ids.iter().any(|short_id| *path == format!("/studio/live/{short_id}")), "{path}");
    // It asks for the key every minute, and does not get another, nor the person another notification.
    let (stream, _) = w.stream(&alice).await;
    for _ in 0..3 {
        assert_eq!(w.refusal(&studio, KEY, json!({ "streamId": stream })).await, "INSUFFICIENT_SCOPE");
        w.asks_for(&dana, &app, &["live:write"]).await;
    }
    assert_eq!(w.told(&alice).await.len(), 1);

    // Nobody publishes with it: nothing happened to the person's stream.
    let (caster, token) = w.token(&alice, &scopes).await;
    let (planned, _) = w.stream(&alice).await;
    w.key(&caster, &planned).await;
    w.on_air(&planned).await;
    w.db("UPDATE dev_tokens SET expires_at = now() - interval '1 s' WHERE id = $1::uuid", &token).await;
    w.look(&[]).await;
    assert_eq!(w.told(&alice).await.len(), 1);

    // A bot's stream is not its owner's to open; the bot is.
    let (bot, token) = w.bot(&alice, &scopes).await;
    let (stream, short_id) = w.stream(&bot).await;
    assert_eq!(w.refusal(&alice, KEY, json!({ "streamId": stream })).await, "STREAM_NOT_FOUND");
    let key = w.key(&bot, &stream).await;
    assert!(w.connects(&short_id, &key, "bot").await);
    w.on_air(&stream).await;
    w.db("UPDATE dev_tokens SET expires_at = now() - interval '1 s' WHERE id = $1::uuid", &token).await;
    w.look(&[(&short_id, "bot")]).await;
    let [title, body, path] = &w.told(&alice).await[1];
    assert_eq!(title, "Your bot is off the air");
    assert_eq!(
        body,
        "You can make it a new token on the page of your bots. The token \"obs\" of Caster no longer broadcasts."
    );
    assert_eq!(path, "/developers/bots");
    assert!(w.told(&bot).await.is_empty());
}

/// How often a key may be replaced is counted for whose it is: an application that keeps replacing its own does not
/// leave the person with a key they cannot replace.
#[tokio::test]
async fn an_application_does_not_use_up_how_often_the_person_may_replace_their_key() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let (stream, _) = w.stream(&alice).await;
    let (caster, _) = w.token(&alice, &["live:broadcast"]).await;
    let request = json!({ "streamId": stream });
    for _ in 0..10 {
        w.call(&caster, ROTATE, request.clone()).await;
    }
    assert_eq!(w.refusal(&caster, ROTATE, request.clone()).await, "RATE_LIMITED");
    w.call(&alice, ROTATE, request).await;
}

/// An application suspended for a while gets a key again when it asks afterwards, and not the one before.
#[tokio::test]
async fn after_a_suspension_the_next_key_is_a_new_one() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let (bot, _) = w.bot(&alice, &["live:broadcast", "live:write", "video:write"]).await;
    let (stream, short_id) = w.stream(&bot).await;
    let before = w.key(&bot, &stream).await;
    for disabled in [true, false] {
        let switch = json!({ "botId": bot.id, "disabled": disabled });
        w.call(&alice, "dev.v1.BotService/SetBotDisabled", switch).await;
        assert!(!w.opens(&short_id, &before).await);
    }
    let after = w.key(&bot, &stream).await;
    assert!(after != before && w.opens(&short_id, &after).await);
}

/// Whichever comes first, no key is left of an access that ends while it asks for one.
#[tokio::test]
async fn a_key_asked_for_while_the_access_ends_does_not_stay() {
    let w = World::start().await;
    for round in 0..12 {
        let (dana, alice) = (w.app.user("dana").await, w.app.user("alice").await);
        let app = w.application(&dana, &["live:broadcast", "live:read"]).await;
        let (stream, _) = w.stream(&alice).await;
        let tokens = w.authorize(&alice, &app, "live:broadcast live:read").await;
        let holder = TestUser { token: tokens["access_token"].as_str().unwrap().to_owned(), ..alice.clone() };
        let (personal, token) = w.token(&alice, &["live:broadcast"]).await;
        let request = json!({ "streamId": stream });
        let ask = async |by: &TestUser, delay: u64| {
            tokio::time::sleep(std::time::Duration::from_millis(delay)).await;
            let _: Result<Value, _> = w.app.call(&format!("tokuly.{KEY}"), Some(by), &request).await;
        };
        let end = async {
            tokio::time::sleep(std::time::Duration::from_millis(2 * (round % 4))).await;
            match round % 3 {
                0 => w.withdraw(&alice, &app).await,
                1 => w.asks_for(&dana, &app, &["live:read"]).await,
                _ => {
                    let refresh = tokens["refresh_token"].as_str().unwrap();
                    let form = [("grant_type", "refresh_token"), ("client_id", &*app), ("refresh_token", refresh)];
                    w.token_endpoint(&form).await;
                    assert_eq!(w.token_endpoint(&form).await["error"], "invalid_grant");
                }
            }
        };
        tokio::join!(
            end,
            w.revoke(&alice, &token),
            ask(&holder, 0),
            ask(&holder, 4),
            ask(&holder, 9),
            ask(&personal, 0),
            ask(&personal, 3)
        );
        assert_eq!(w.keys(&stream).await.0, 0, "round {round}");
    }
}

/// While somebody publishes, no other key opens the stream; the same one does, for an encoder that comes back.
#[tokio::test]
async fn who_publishes_is_not_pushed_out_by_another_key() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let (stream, short_id) = w.stream(&alice).await;
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let (own, apps) = (w.key(&alice, &stream).await, w.key(&caster, &stream).await);

    // From the moment it is let in, before anybody saw it publish.
    assert!(w.connects(&short_id, &own, "own").await);
    assert!(!w.connects(&short_id, &apps, "app").await);
    w.look(&[(&short_id, "own")]).await;
    assert!(!w.connects(&short_id, &apps, "app").await, "on the air");
    assert!(w.connects(&short_id, &own, "own again").await, "its own stale connection is not in its way");
    w.look(&[(&short_id, "own again")]).await;
    assert!(!w.connects(&short_id, &apps, "app").await);
    // It went away: the next one may come. And the other way round.
    w.look(&[]).await;
    assert!(w.connects(&short_id, &apps, "app").await);
    w.look(&[(&short_id, "app")]).await;
    assert!(!w.connects(&short_id, &own, "own").await);
    // The person takes the access back, and is not kept waiting for its encoder to be gone.
    w.revoke(&alice, &token).await;
    assert!(w.connects(&short_id, &own, "own").await);

    // One that was let in and never came does not hold the stream for good.
    let (stream, short_id) = w.stream(&alice).await;
    let (caster, _) = w.token(&alice, &["live:broadcast"]).await;
    let (own, apps) = (w.key(&alice, &stream).await, w.key(&caster, &stream).await);
    assert!(w.connects(&short_id, &apps, "lost").await);
    w.look(&[]).await;
    assert!(!w.connects(&short_id, &own, "own").await, "it may still be coming in");
    w.db("UPDATE live_publishers SET let_in_at = now() - interval '31 s' WHERE connection = $1", "lost").await;
    w.look(&[]).await;
    assert!(w.connects(&short_id, &own, "own").await);

    // Of many at once, those of one key get in.
    let (stream, short_id) = w.stream(&alice).await;
    let keys = [w.key(&alice, &stream).await, w.key(&caster, &stream).await];
    let came = futures::future::join_all((0..12).map(|i| {
        let (w, key, short_id) = (&w, &keys[i % 2], &short_id);
        async move { w.connects(short_id, key, &format!("c{i}")).await }
    }))
    .await;
    let let_in = |of: usize| came.iter().skip(of).step_by(2).filter(|came| **came).count();
    assert!(matches!((let_in(0), let_in(1)), (6, 0) | (0, 6)), "{came:?}");
}

/// Whose encoder is refused because another one sends learns why in the control room: told as it happens, once a minute
/// however often the encoder tries, and in the stream's page until the one that sends is gone.
#[tokio::test]
async fn the_control_room_says_that_another_encoder_was_refused() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let (stream, short_id) = w.stream(&alice).await;
    let (caster, _) = w.token(&alice, &["live:broadcast"]).await;
    let (own, apps) = (w.key(&alice, &stream).await, w.key(&caster, &stream).await);
    let refused_at = async || {
        let page = w.call(&alice, "live.v1.LiveStreamService/GetStream", json!({ "streamId": stream })).await;
        page["stream"]["studio"]["encoderRefusedAt"].as_str().map(str::to_owned)
    };
    let mut feed = w.app.listen_user(alice.id).await;
    let mut told = async || {
        let pushed: Vec<LiveEvent> = feed.events(std::time::Duration::from_millis(500)).await;
        let states = pushed.into_iter().filter_map(|pushed| match pushed.event {
            Some(Event::EncoderState(state)) => Some((state.connected, state.refused_at.is_set())),
            _ => None,
        });
        states.collect::<Vec<_>>()
    };

    assert!(w.connects(&short_id, &own, "own").await);
    w.look(&[(&short_id, "own")]).await;
    assert!(!w.connects(&short_id, "nobody's key", "stranger").await);
    assert_eq!(told().await, [(true, false)], "a wrong key is not another encoder of theirs");
    assert_eq!(refused_at().await, None);

    for i in 0..3 {
        assert!(!w.connects(&short_id, &apps, &format!("app {i}")).await);
    }
    assert_eq!(told().await, [(true, true)]);
    let first = refused_at().await.expect("the page says it");
    w.db("UPDATE live_streams SET encoder_refused_at = now() - interval '61 s' WHERE short_id = $1", &short_id).await;
    assert!(!w.connects(&short_id, &apps, "app later").await);
    assert_eq!(told().await, [(true, true)]);
    assert!(refused_at().await.unwrap() > first);

    w.look(&[]).await;
    assert_eq!(told().await, [(false, false)]);
    assert_eq!(refused_at().await, None);
    // One that was let in and never came; the one refused meanwhile gets in, and is not told about itself.
    assert!(w.connects(&short_id, &own, "lost").await);
    assert!(!w.connects(&short_id, &apps, "app").await);
    w.db("UPDATE live_publishers SET let_in_at = now() - interval '31 s' WHERE connection = $1", "lost").await;
    w.look(&[]).await;
    assert!(w.connects(&short_id, &apps, "app").await);
    assert_eq!(refused_at().await, None);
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
        unsized_picture: false,
    }
}

/// A media server's control API from now on at `address`, which notes the connections it is told to disconnect.
async fn answers_at(address: std::net::SocketAddr, kicked: std::sync::Arc<std::sync::Mutex<Vec<String>>>) {
    let server = axum::Router::new().fallback(move |uri: axum::http::Uri| {
        if let Some((_, connection)) = uri.path().split_once("/kick/") {
            kicked.lock().unwrap().push(connection.to_owned());
        }
        async { "{}" }
    });
    let listener = tokio::net::TcpListener::bind(address).await.unwrap();
    tokio::spawn(async move { axum::serve(listener, server).await.unwrap() });
}

/// The control API is silent for so long that its encoders are taken for gone, and they are not: with which key each
/// came is still known afterwards, and one whose key ended meanwhile is sent away.
#[tokio::test]
async fn an_outage_does_not_make_an_applications_encoder_the_persons_own() {
    let gone = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let address = gone.local_addr().unwrap();
    drop(gone);
    let w = World::start_with(format!("http://{address}")).await;
    let alice = w.app.user("alice").await;
    let (stream, short_id) = w.stream(&alice).await;
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let key = w.key(&caster, &stream).await;
    let own = w.key(&alice, &stream).await;
    assert!(w.connects(&short_id, &key, "caster").await);
    w.look(&[(&short_id, "caster")]).await;

    let long_ago = (chrono::Utc::now().timestamp() - tokuly_live::lifecycle::OUTAGE_GRACE_SECONDS - 1).to_string();
    w.app.core.cache.set_string("live:media-down-since", &long_ago, None).await.unwrap();
    w.live.reconcile().await.unwrap();
    w.revoke(&alice, &token).await;
    let kicked = std::sync::Arc::new(std::sync::Mutex::new(Vec::new()));
    answers_at(address, kicked.clone()).await;
    w.look(&[(&short_id, "caster")]).await;
    assert_eq!(*kicked.lock().unwrap(), ["caster"], "it goes on with a key that ended");
    w.look(&[]).await;
    assert!(w.connects(&short_id, &own, "own").await);
}

/// The media server does not answer at the moment the key ends, and does a moment later. Whoever came with it is sent
/// away in the end, also one that had not begun to publish; nobody else is.
#[tokio::test]
async fn who_came_with_a_key_that_ended_is_sent_away_and_nobody_else() {
    let gone = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let address = gone.local_addr().unwrap();
    drop(gone);
    let w = World::start_with(format!("http://{address}")).await;
    let alice = w.app.user("alice").await;
    let kicked = std::sync::Arc::new(std::sync::Mutex::new(Vec::new()));

    // On the air through a token that is revoked; with the person's own key, which they replace; let in with a token
    // and not there yet; and with a key nobody touches.
    let (stream, short_id) = w.stream(&alice).await;
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let (replaced, replaced_short_id) = w.stream(&alice).await;
    let (pending, pending_short_id) = w.stream(&alice).await;
    let (kept, kept_short_id) = w.stream(&alice).await;
    let caster_key = w.key(&caster, &stream).await;
    let replaced_key = w.key(&alice, &replaced).await;
    let pending_key = w.key(&caster, &pending).await;
    let kept_key = w.key(&alice, &kept).await;
    assert!(w.connects(&short_id, &caster_key, "caster").await);
    assert!(w.connects(&replaced_short_id, &replaced_key, "theirs").await);
    assert!(w.connects(&kept_short_id, &kept_key, "kept").await);
    let on_air = [(&*short_id, "caster"), (&*replaced_short_id, "theirs"), (&*kept_short_id, "kept")];
    assert_eq!(w.look(&on_air).await, 0);
    assert!(w.connects(&pending_short_id, &pending_key, "pending").await);
    w.revoke(&alice, &token).await;
    w.call(&alice, ROTATE, json!({ "streamId": replaced })).await;
    assert_eq!(w.look(&on_air).await, 0, "the media server does not answer yet");

    answers_at(address, kicked.clone()).await;
    let taken = || {
        let mut taken = std::mem::take(&mut *kicked.lock().unwrap());
        taken.sort();
        taken
    };
    assert_eq!(w.look(&on_air).await, 3);
    assert_eq!(taken(), ["caster", "pending", "theirs"]);
    for _ in 0..2 {
        assert_eq!(w.look(&[(&kept_short_id, "kept")]).await, 0);
    }
    assert!(taken().is_empty());

    // Reached at once, by the event and not by a look.
    let (caster, token) = w.token(&alice, &["live:broadcast"]).await;
    let key = w.key(&caster, &stream).await;
    assert!(w.connects(&short_id, &key, "second").await);
    w.look(&[(&short_id, "second"), (&kept_short_id, "kept")]).await;
    w.revoke(&alice, &token).await;
    w.deliver().await;
    assert_eq!(taken(), ["second"]);
    // A look that began before does not take it for somebody new.
    w.look(&[(&short_id, "second"), (&kept_short_id, "kept")]).await;
    let own = w.key(&alice, &stream).await;
    assert!(w.connects(&short_id, &own, "own").await, "the person goes on with their own key");
}
