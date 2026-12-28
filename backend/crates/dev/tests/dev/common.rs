//! Shared helpers for the dev integration tests.
use std::{
    collections::HashMap,
    net::{IpAddr, SocketAddr},
    sync::{
        Arc,
        atomic::{AtomicU16, Ordering},
    },
    time::Duration,
};

use async_trait::async_trait;
use base64::Engine as _;
use serde::Serialize;
use sha2::{Digest as _, Sha256};
use sqlx::PgConnection;
use tokuly_core::outbound::Localized;
use tokuly_core::{AppError, AppResult, events::Event};
use tokuly_dev::{ConversationNotices, Dev, DevConfig, ImageStore, SocialGraph};
use tokuly_proto::{
    dev::*,
    identity::{ChangePasswordRequest, ChangePasswordResponse, ResetPasswordRequest, ResetPasswordResponse},
};
use tokuly_testkit::{TestApp, TestUser};
use tower::ServiceExt as _;
use uuid::Uuid;

pub const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "2400"];

pub const TOKEN_SERVICE: &str = "tokuly.dev.v1.TokenService";
pub const APP_SERVICE: &str = "tokuly.dev.v1.AppService";
pub const AUTHORIZATION_SERVICE: &str = "tokuly.dev.v1.AuthorizationService";
pub const BOT_SERVICE: &str = "tokuly.dev.v1.BotService";
pub const WEBHOOK_SERVICE: &str = "tokuly.dev.v1.WebhookService";

/// A running app with identity's and this domain's services, the domain
/// object for calling handlers directly, and the plain HTTP routes behind
/// the same auth middleware.
pub struct Ctx {
    pub app: TestApp,
    pub dev: Dev,
    pub images: Arc<FakeImages>,
    pub notices: Arc<FakeNotices>,
    http: axum::Router,
    pub ip: IpAddr,
}

/// The defaults, except that webhooks may reach the local test receiver, which
/// is one host for every test there is: its budget is off but where a test
/// brings a host of its own ([`Receiver::on_its_own_host`]).
pub fn config() -> DevConfig {
    DevConfig { webhook_allow_private: true, webhook_host_rate_per_minute: 0, ..Default::default() }
}

pub async fn start() -> Ctx {
    start_with(config()).await
}

pub async fn start_with(cfg: DevConfig) -> Ctx {
    start_configured(cfg, |_| {}).await
}

/// A server whose `TOKULY_SECRET` is `secret`, replacing `previous`.
pub async fn start_with_secret(secret: &str, previous: &str) -> Ctx {
    start_configured(config(), |core| {
        core.secret = secret.to_owned();
        core.secret_previous = previous.to_owned();
    })
    .await
}

pub async fn start_configured(cfg: DevConfig, configure: impl FnOnce(&mut tokuly_core::config::Config)) -> Ctx {
    let mut holder = None;
    let app = TestApp::start_with(MIGRATIONS, configure, |core, identity, router| {
        // The social domain answers identity's "may these two see each other" (blocks).
        let social = tokuly_social::Social::new(core.clone(), identity.clone(), tokuly_social::SocialConfig::default())
            .expect("social starts");
        let dev = Dev::new(core.clone(), identity.clone(), cfg).expect("dev starts");
        let router = dev.register(social.register(identity.register(router)));
        holder = Some(dev);
        router
    })
    .await;
    let dev = holder.expect("register ran");
    let images = Arc::new(FakeImages::default());
    dev.set_images(images.clone());
    let notices = Arc::new(FakeNotices::default());
    dev.set_conversation_notices(notices.clone());
    dev.set_social_graph(Arc::new(SocialGraphOfTests(app.core.clone())));
    let http = dev
        .http_routes()
        .layer(axum::middleware::from_fn_with_state(app.core.auth_layer.clone(), tokuly_core::auth::auth_middleware));
    // An address of its own per app, so per-address limits never collide across tests.
    let bytes = Uuid::new_v4().into_bytes();
    let ip = IpAddr::from([10, bytes[0], bytes[1], bytes[2].max(1)]);
    Ctx { app, dev, images, notices, http, ip }
}

/// The same person, calling with an API token instead of their session.
pub fn with_token(user: &TestUser, secret: &str) -> TestUser {
    TestUser { token: secret.to_owned(), ..user.clone() }
}

/// Retries `check` for a few seconds: for effects that happen after the
/// response (the middleware's usage hook).
pub async fn eventually<F, Fut>(what: &str, check: F)
where
    F: Fn() -> Fut,
    Fut: Future<Output = bool>,
{
    for _ in 0..200 {
        if check().await {
            return;
        }
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    panic!("never happened: {what}");
}

/// Runs `count` copies of a request at the same moment and returns their
/// results. Fails if they do not all finish in good time: a handler that
/// held a connection while waiting for another would hang here.
pub async fn at_once<T, F, Fut>(count: usize, request: F) -> Vec<T>
where
    F: Fn(usize) -> Fut,
    Fut: Future<Output = T>,
{
    tokio::time::timeout(Duration::from_secs(60), futures::future::join_all((0..count).map(request)))
        .await
        .expect("concurrent requests stalled")
}

/// How many times the app's database pool can be taken at once.
pub const POOL_SIZE: usize = 5;

pub fn event(topic: &str, data: impl Serialize) -> Event {
    Event {
        id: Uuid::now_v7(),
        topic: topic.to_owned(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::to_value(data).expect("payload serializes"),
    }
}

// ───────────────────────────── passwords ─────────────────────────────

const PASSWORD: &str = "correct horse battery";

/// How an account gets another password.
#[derive(Debug, Clone, Copy)]
pub enum NewPassword {
    Changed,
    Reset,
}

pub async fn user_with_password(ctx: &Ctx, name: &str) -> TestUser {
    let user = ctx.app.user(name).await;
    let hash = tokuly_identity::password::hash_new(PASSWORD, Default::default()).await.unwrap();
    sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1")
        .bind(user.id)
        .bind(hash)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    user
}

/// `user` changes or resets their password; returned signed in anew.
pub async fn secure(ctx: &Ctx, user: &TestUser, how: NewPassword) -> TestUser {
    let new_password = "a much better secret".to_owned();
    match how {
        NewPassword::Changed => {
            let request =
                ChangePasswordRequest { current_password: PASSWORD.into(), new_password, ..Default::default() };
            let service = "tokuly.identity.v1.AccountService/ChangePassword";
            let _: ChangePasswordResponse = ctx.app.call(service, Some(user), &request).await.unwrap();
        }
        NewPassword::Reset => {
            // The real link only travels by mail.
            let token = tokuly_core::keys::random_token(32);
            sqlx::query(
                "INSERT INTO email_tokens (token_hash, user_id, purpose, email, expires_at)
                 SELECT $1, id, 'reset', email, now() + interval '1 hour' FROM users WHERE id = $2",
            )
            .bind(ctx.app.core.keys.token_hash(&token))
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
            let request = ResetPasswordRequest { token, new_password, ..Default::default() };
            let service = "tokuly.identity.v1.AuthService/ResetPassword";
            let _: ResetPasswordResponse = ctx.app.call(service, None, &request).await.unwrap();
        }
    }
    ctx.app.sign_in(user.id).await
}

/// What identity told about the last new password of `user`.
pub async fn password_event(ctx: &Ctx, user: &TestUser) -> Event {
    let events = ctx.app.events("identity.user.password_changed").await;
    events.into_iter().rfind(|event| event.data["user_id"] == user.id.to_string()).expect("identity tells")
}

pub async fn revoked_reasons(ctx: &Ctx, user: &TestUser) -> Vec<String> {
    sqlx::query_scalar("SELECT revoked_reason FROM dev_tokens WHERE created_by = $1 AND revoked_at IS NOT NULL")
        .bind(user.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
}

// ───────────────────────────── plain HTTP ─────────────────────────────

pub struct HttpReply {
    pub status: u16,
    pub headers: http::HeaderMap,
    pub body: bytes::Bytes,
}

impl HttpReply {
    pub fn json(&self) -> serde_json::Value {
        serde_json::from_slice(&self.body)
            .unwrap_or_else(|e| panic!("not JSON ({e}): {}", String::from_utf8_lossy(&self.body)))
    }

    pub fn header(&self, name: &str) -> &str {
        self.headers.get(name).and_then(|v| v.to_str().ok()).unwrap_or_default()
    }

    /// The OAuth error code of an error response.
    pub fn error(&self) -> String {
        self.json()["error"].as_str().unwrap_or_default().to_owned()
    }
}

impl Ctx {
    async fn send(&self, request: http::request::Builder, body: Vec<u8>) -> HttpReply {
        let request = request
            .extension(axum::extract::ConnectInfo(SocketAddr::new(self.ip, 0)))
            .body(axum::body::Body::from(body))
            .expect("request");
        let response = self.http.clone().oneshot(request).await.expect("router is infallible");
        let (parts, body) = response.into_parts();
        HttpReply {
            status: parts.status.as_u16(),
            headers: parts.headers,
            body: axum::body::to_bytes(body, 8 * 1024 * 1024).await.expect("body"),
        }
    }

    /// `POST <path>` with a form body, optionally with HTTP Basic client credentials.
    pub async fn form(&self, path: &str, basic: Option<(&str, &str)>, params: &[(&str, &str)]) -> HttpReply {
        let body = url::form_urlencoded::Serializer::new(String::new()).extend_pairs(params).finish();
        let mut request = http::Request::builder()
            .method("POST")
            .uri(path)
            .header("content-type", "application/x-www-form-urlencoded");
        if let Some((id, secret)) = basic {
            let credentials = base64::engine::general_purpose::STANDARD.encode(format!("{id}:{secret}"));
            request = request.header("authorization", format!("Basic {credentials}"));
        }
        self.send(request, body.into_bytes()).await
    }

    pub async fn get(&self, path: &str) -> HttpReply {
        self.send(http::Request::builder().method("GET").uri(path), Vec::new()).await
    }

    /// `notify.requested` events of `kind` addressed to `user_id`.
    pub async fn notifications(&self, user_id: Uuid, kind: &str) -> Vec<serde_json::Value> {
        let events = self.app.events("notify.requested").await;
        events
            .into_iter()
            .map(|e| e.data)
            .filter(|data| data["user_id"] == user_id.to_string() && data["kind"] == kind)
            .collect()
    }

    /// How many security events of `kind` the account has.
    pub async fn security_events(&self, user_id: Uuid, kind: &str) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM security_events WHERE user_id = $1 AND type = $2")
            .bind(user_id)
            .bind(kind)
            .fetch_one(&self.app.core.db)
            .await
            .expect("security events")
    }
}

// ───────────────────────────── tokens ─────────────────────────────

/// Creates a personal access token for `user` and returns it with its secret.
pub async fn personal_token(ctx: &Ctx, user: &TestUser, scopes: &[&str]) -> (AccessToken, String) {
    let request = CreateTokenRequest {
        name: "test token".into(),
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        ..Default::default()
    };
    let created: CreateTokenResponse =
        ctx.app.call(&format!("{TOKEN_SERVICE}/CreateToken"), Some(user), &request).await.expect("token is created");
    (created.token.into_option().expect("token"), created.secret)
}

/// What the credential is, as `GetCurrentToken` reports it.
pub async fn whoami(ctx: &Ctx, caller: &TestUser) -> Result<GetCurrentTokenResponse, tokuly_testkit::RpcError> {
    ctx.app.call(&format!("{TOKEN_SERVICE}/GetCurrentToken"), Some(caller), &GetCurrentTokenRequest::default()).await
}

// ───────────────────────────── OAuth ─────────────────────────────

pub const REDIRECT_URI: &str = "https://app.example/callback";

/// A registered application with its credentials.
pub struct OAuthApp {
    pub id: String,
    pub secret: String,
    pub app: App,
}

impl OAuthApp {
    pub fn basic(&self) -> Option<(&str, &str)> {
        Some((&self.id, &self.secret))
    }
}

pub fn app_request(name: &str, scopes: &[&str], client_type: AppClientType) -> CreateAppRequest {
    CreateAppRequest {
        name: name.into(),
        description: "An app for tests".into(),
        homepage_url: "https://app.example".into(),
        redirect_uris: vec![REDIRECT_URI.into()],
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        client_type: client_type.into(),
        ..Default::default()
    }
}

pub async fn create_app(ctx: &Ctx, owner: &TestUser, scopes: &[&str], client_type: AppClientType) -> OAuthApp {
    let created: CreateAppResponse = ctx
        .app
        .call(&format!("{APP_SERVICE}/CreateApp"), Some(owner), &app_request("Test App", scopes, client_type))
        .await
        .expect("app is created");
    let app = created.app.into_option().expect("app");
    OAuthApp { id: app.id.clone(), secret: created.client_secret, app }
}

/// A public client that asked for the device flow at registration: a CLI.
pub async fn create_cli(ctx: &Ctx, owner: &TestUser, scopes: &[&str]) -> OAuthApp {
    let request = CreateAppRequest {
        device_flow: true,
        ..app_request("Test CLI", scopes, AppClientType::APP_CLIENT_TYPE_PUBLIC)
    };
    let created: CreateAppResponse =
        ctx.app.call(&format!("{APP_SERVICE}/CreateApp"), Some(owner), &request).await.expect("app is created");
    let app = created.app.into_option().expect("app");
    OAuthApp { id: app.id.clone(), secret: created.client_secret, app }
}

/// A PKCE pair: the verifier and its `S256` challenge.
pub fn pkce() -> (String, String) {
    let verifier = tokuly_core::ids::random_base62(64);
    let challenge = tokuly_core::keys::b64url(&Sha256::digest(verifier.as_bytes()));
    (verifier, challenge)
}

pub fn authorization_request(app: &OAuthApp, scope: &str, challenge: &str) -> AuthorizationRequest {
    AuthorizationRequest {
        client_id: app.id.clone(),
        redirect_uri: REDIRECT_URI.into(),
        response_type: "code".into(),
        scope: scope.into(),
        state: "state-123".into(),
        code_challenge: challenge.into(),
        code_challenge_method: "S256".into(),
        ..Default::default()
    }
}

/// The query parameters of a URL.
pub fn query(url: &str) -> HashMap<String, String> {
    url::Url::parse(url).expect("a URL").query_pairs().into_owned().collect()
}

/// `user` approves `app` for `scope`; returns the authorization code and the PKCE verifier.
pub async fn authorize(ctx: &Ctx, user: &TestUser, app: &OAuthApp, scope: &str) -> (String, String) {
    let (verifier, challenge) = pkce();
    let request = ApproveAuthorizationRequest {
        request: authorization_request(app, scope, &challenge).into(),
        ..Default::default()
    };
    let approved: ApproveAuthorizationResponse = ctx
        .app
        .call(&format!("{AUTHORIZATION_SERVICE}/ApproveAuthorization"), Some(user), &request)
        .await
        .expect("approved");
    let code = query(&approved.redirect_url).remove("code").expect("the redirect carries a code");
    (code, verifier)
}

/// Exchanges a code at the token endpoint and returns the JSON answer. The
/// authorization request named its redirect URI, so this names it again
/// (RFC 6749 section 4.1.3).
pub async fn exchange(ctx: &Ctx, app: &OAuthApp, code: &str, verifier: &str) -> HttpReply {
    ctx.form(
        "/oauth/token",
        app.basic(),
        &[
            ("grant_type", "authorization_code"),
            ("code", code),
            ("code_verifier", verifier),
            ("redirect_uri", REDIRECT_URI),
        ],
    )
    .await
}

/// The whole authorization code flow; returns `(access_token, refresh_token)`.
pub async fn obtain_tokens(ctx: &Ctx, user: &TestUser, app: &OAuthApp, scope: &str) -> (String, String) {
    let (code, verifier) = authorize(ctx, user, app, scope).await;
    let reply = exchange(ctx, app, &code, &verifier).await;
    assert_eq!(reply.status, 200, "{}", String::from_utf8_lossy(&reply.body));
    let tokens = reply.json();
    (tokens["access_token"].as_str().unwrap().to_owned(), tokens["refresh_token"].as_str().unwrap().to_owned())
}

// ───────────────────────────── images ─────────────────────────────

/// Stands in for the media domain: knows which assets exist and remembers
/// what holds them.
#[derive(Default)]
pub struct FakeImages {
    /// asset → uploader
    assets: parking_lot::Mutex<HashMap<Uuid, Uuid>>,
    /// holder → asset
    pub holds: parking_lot::Mutex<HashMap<String, Uuid>>,
}

impl FakeImages {
    /// An image `uploader` uploaded.
    pub fn upload(&self, uploader: Uuid) -> Uuid {
        let asset = Uuid::now_v7();
        self.assets.lock().insert(asset, uploader);
        asset
    }

    pub fn held_by(&self, holder: &str) -> Option<Uuid> {
        self.holds.lock().get(holder).copied()
    }
}

#[async_trait]
impl ImageStore for FakeImages {
    async fn image(&self, uploader: Uuid, asset_id: Uuid) -> AppResult<serde_json::Value> {
        if self.assets.lock().get(&asset_id) != Some(&uploader) {
            return Err(AppError::not_found("ASSET_NOT_FOUND", "asset not found"));
        }
        Ok(
            serde_json::json!({ "assetId": asset_id, "url": format!("https://media.test/{asset_id}.webp"), "width": 256, "height": 256 }),
        )
    }

    async fn hold(&self, _tx: &mut PgConnection, asset_id: Uuid, holder: &str) -> AppResult<()> {
        self.holds.lock().insert(holder.to_owned(), asset_id);
        Ok(())
    }

    async fn release(&self, _tx: &mut PgConnection, holder: &str) -> AppResult<()> {
        self.holds.lock().remove(holder);
        Ok(())
    }
}

// ───────────────────────────── friends ─────────────────────────────

/// `blocker` blocks `blocked` (the social domain's block, as people make it).
pub async fn block(ctx: &Ctx, blocker: &tokuly_testkit::TestUser, blocked: &tokuly_testkit::TestUser) {
    let request = tokuly_proto::social::BlockUserRequest { user_id: blocked.id.to_string(), ..Default::default() };
    let _: tokuly_proto::social::BlockUserResponse =
        ctx.app.call("tokuly.social.v1.FriendService/BlockUser", Some(blocker), &request).await.expect("block");
}

/// The social graph, as the server bridges it.
pub struct SocialGraphOfTests(pub tokuly_core::Core);

#[async_trait]
impl SocialGraph for SocialGraphOfTests {
    async fn friends_among(&self, user_id: Uuid, candidates: &[Uuid]) -> AppResult<std::collections::HashSet<Uuid>> {
        let friends = tokuly_social::graph::friend_ids(&self.0, user_id).await?;
        Ok(candidates.iter().copied().filter(|id| friends.contains(id)).collect())
    }

    async fn bot_owner_changed(&self, bot_id: Uuid, owners: &[Uuid]) -> AppResult<()> {
        tokuly_social::graph::bot_owner_changed(&self.0, bot_id, owners).await
    }
}

// ───────────────────────────── conversation notices ─────────────────────────────

/// Stands in for the chat domain: remembers the notices it was asked to post
/// as `(account, key, notice)`.
#[derive(Default)]
pub struct FakeNotices {
    pub posted: parking_lot::Mutex<Vec<(Uuid, String, Localized)>>,
}

#[async_trait]
impl ConversationNotices for FakeNotices {
    async fn post_to_direct_conversations(&self, account: Uuid, key: &str, notice: Localized) -> AppResult<()> {
        self.posted.lock().push((account, key.to_owned(), notice));
        Ok(())
    }
}

// ───────────────────────────── a webhook endpoint ─────────────────────────────

/// One request a [`Receiver`] got.
#[derive(Clone)]
pub struct Hit {
    pub path: String,
    pub headers: http::HeaderMap,
    pub body: String,
}

impl Hit {
    pub fn header(&self, name: &str) -> &str {
        self.headers.get(name).and_then(|v| v.to_str().ok()).unwrap_or_default()
    }

    pub fn json(&self) -> serde_json::Value {
        serde_json::from_str(&self.body).expect("deliveries are JSON")
    }

    /// Whether a receiver that holds `secret` takes this for a delivery of
    /// Tokuly's, by the library of the standard.
    pub fn is_signed_with(&self, secret: &str) -> bool {
        let webhook = standardwebhooks::Webhook::new(secret).expect("a secret of the standard");
        webhook.verify(self.body.as_bytes(), &self.headers).is_ok()
    }
}

/// A local HTTP server standing in for a webhook owner's endpoint.
pub struct Receiver {
    pub url: String,
    hits: Arc<parking_lot::Mutex<Vec<Hit>>>,
    status: Arc<AtomicU16>,
    retry_after: Arc<AtomicU16>,
    /// A request is answered while it can take one of these.
    answers: Arc<tokio::sync::Semaphore>,
    challenges: Arc<parking_lot::Mutex<AnswersTo>>,
}

/// The values of `webhook-challenge-response` an endpoint gives to a challenge.
type AnswersTo = Box<dyn Fn(&str) -> Vec<String> + Send>;

impl Receiver {
    pub async fn start() -> Self {
        Self::at("127.0.0.1").await
    }

    /// One at a loopback address no other test uses, so that nothing else
    /// counts in the budget of its host.
    pub async fn on_its_own_host() -> Self {
        let [a, b, c, ..] = Uuid::new_v4().into_bytes();
        Self::at(&format!("127.{}.{b}.{}", a.max(1), c.clamp(1, 254))).await
    }

    async fn at(address: &str) -> Self {
        let challenges: Arc<parking_lot::Mutex<AnswersTo>> =
            Arc::new(parking_lot::Mutex::new(Box::new(|_: &str| Vec::new())));
        let answering = challenges.clone();
        let hits = Arc::new(parking_lot::Mutex::new(Vec::new()));
        let status = Arc::new(AtomicU16::new(200));
        let retry_after = Arc::new(AtomicU16::new(0));
        let answers = Arc::new(tokio::sync::Semaphore::new(64));
        let (recorded, answer, wait, open) = (hits.clone(), status.clone(), retry_after.clone(), answers.clone());
        let handler = move |uri: http::Uri, headers: http::HeaderMap, body: String| async move {
            let challenge = headers.get("webhook-challenge").map(|value| value.to_str().expect("ASCII").to_owned());
            recorded.lock().push(Hit { path: uri.path().to_owned(), headers, body });
            let status = http::StatusCode::from_u16(answer.load(Ordering::SeqCst)).expect("a status");
            let _answered = open.acquire().await.expect("the endpoint answers");
            // A redirect points at this same server, where a followed one would be recorded.
            let wait = wait.load(Ordering::SeqCst).to_string();
            let mut answer = http::HeaderMap::new();
            answer.insert(http::header::LOCATION, "/redirected".parse().expect("a header"));
            answer.insert(http::header::RETRY_AFTER, wait.parse().expect("a header"));
            if let Some(challenge) = challenge {
                for value in answering.lock()(&challenge) {
                    answer.append("webhook-challenge-response", value.parse().expect("a header"));
                }
            }
            (status, answer, "received by the test endpoint")
        };
        let listener = tokio::net::TcpListener::bind((address, 0)).await.expect("a local port");
        let url = format!("http://{}/hook", listener.local_addr().expect("address"));
        tokio::spawn(async move { axum::serve(listener, axum::Router::new().fallback(handler)).await });
        Self { url, hits, status, retry_after, answers, challenges }
    }

    /// What the endpoint answers to challenges from now on; nothing at first.
    pub fn answer_challenges(&self, answer: impl Fn(&str) -> Vec<String> + Send + 'static) {
        *self.challenges.lock() = Box::new(answer);
    }

    /// Answers challenges as the library of the standard does for a receiver that holds `secret`.
    pub fn knows(&self, secret: &str) {
        let webhook = standardwebhooks::Webhook::new(secret).expect("a secret of the standard");
        self.answer_challenges(move |challenge| vec![webhook.endpoint_verification_response(challenge)]);
    }

    /// What the endpoint answers from now on.
    pub fn answer_with(&self, status: u16) {
        self.status.store(status, Ordering::SeqCst);
    }

    /// What it asks for with its answers: to be left alone for so many seconds.
    pub fn asks_to_wait(&self, seconds: u16) {
        self.retry_after.store(seconds, Ordering::SeqCst);
    }

    /// Takes requests and answers none until what this returns is dropped.
    pub async fn hold(&self) -> tokio::sync::SemaphorePermit<'_> {
        let all = u32::try_from(self.answers.available_permits()).expect("a number of permits");
        self.answers.acquire_many(all).await.expect("the endpoint answers")
    }

    pub fn hits(&self) -> Vec<Hit> {
        self.hits.lock().clone()
    }
}

/// Subscribes `owner` (a session or a token) to `event_types` at `url`.
pub async fn create_webhook(ctx: &Ctx, owner: &TestUser, url: &str, event_types: &[&str]) -> (Webhook, String) {
    try_create_webhook(ctx, owner, url, event_types).await.expect("webhook is created")
}

pub async fn try_create_webhook(
    ctx: &Ctx,
    owner: &TestUser,
    url: &str,
    event_types: &[&str],
) -> Result<(Webhook, String), tokuly_testkit::RpcError> {
    let request = CreateWebhookRequest {
        url: url.into(),
        event_types: event_types.iter().map(|t| t.to_string()).collect(),
        ..Default::default()
    };
    let created: CreateWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/CreateWebhook"), Some(owner), &request).await?;
    Ok((created.webhook.into_option().expect("webhook"), created.secret))
}

/// How many webhooks receive the events of an account, whoever made them.
pub async fn webhooks_about(ctx: &Ctx, account: Uuid) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM dev_webhooks w JOIN dev_webhook_holders h ON h.id = w.holder_id WHERE h.account_id = $1",
    )
    .bind(account)
    .fetch_one(&ctx.app.core.db)
    .await
    .expect("a count")
}

/// The IDs of a webhook's deliveries, oldest first.
pub async fn delivery_ids(ctx: &Ctx, webhook_id: &str) -> Vec<Uuid> {
    sqlx::query_scalar("SELECT id FROM dev_webhook_deliveries WHERE webhook_id = $1 ORDER BY id")
        .bind(Uuid::parse_str(webhook_id).expect("id"))
        .fetch_all(&ctx.app.core.db)
        .await
        .expect("deliveries")
}

pub fn friend_request(to: &TestUser, from: &TestUser) -> tokuly_core::events::Event {
    event(
        "social.friend.requested",
        serde_json::json!({ "request_id": Uuid::now_v7(), "from_user_id": from.id, "to_user_id": to.id, "source": 1 }),
    )
}

pub async fn deliveries(ctx: &Ctx, caller: &TestUser, webhook_id: &str) -> Vec<Delivery> {
    let request = ListDeliveriesRequest { webhook_id: webhook_id.into(), ..Default::default() };
    let listed: ListDeliveriesResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/ListDeliveries"), Some(caller), &request).await.unwrap();
    listed.deliveries
}

/// In how many seconds each job of a delivery runs.
pub async fn jobs_of(ctx: &Ctx, delivery: Uuid) -> Vec<i64> {
    sqlx::query_scalar(
        "SELECT round(extract(epoch FROM run_at - now()))::bigint FROM graphile_worker._private_jobs WHERE key = $1",
    )
    .bind(format!("dev.webhook.deliver:{delivery}"))
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}
