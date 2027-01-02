//! Access tokens and the per-request authentication state.
//!
//! Access tokens are short-lived EdDSA (Ed25519) JWTs. The signing key is
//! derived from the master secret, so the API and the realtime gateway verify
//! each other's tokens without sharing key files.
//!
//! A token says who it was issued to, for which session and with which
//! rotation of its refresh token (the first request with it tells that the
//! rotation's answer arrived: [`SessionSource::rotation_used`]), and nothing
//! about what that session may do: whether it was revoked, the account's
//! roles, and whether the account is held back (too young, address not
//! confirmed) are looked up for every request ([`crate::session_state`]), so
//! a change holds from the next request on, in every process.
//!
//! The other kind of bearer credential is an API token (`tkl_…`): opaque,
//! long-lived, limited to its scopes. [`auth_middleware`] hands those to
//! [`crate::api_tokens`], which verifies them and enforces scopes and rate
//! limits before a handler runs.
use std::{sync::Arc, time::Duration};

use axum::{extract::Request, middleware::Next, response::Response};
use chrono::Utc;
use ed25519_dalek::{SigningKey, pkcs8::EncodePrivateKey as _};
use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    api_access::{Access, access_for},
    api_tokens::{self, ApiGate, ApiToken, ApiTokens, Guarded, Refusal, Scopes},
    cache::Cache,
    error::{AppError, AppResult},
    keys::Keys,
    language::AskedLanguage,
    origins::AllowedOrigins,
    request_limits::{RequestGate, RequestLimits},
    session_state::{Refused, SessionSource, SessionStates, Standing},
    time::Time,
};

pub const ACCESS_TOKEN_TTL: Duration = Duration::from_secs(15 * 60);
/// Names what the claims mean: a process of a release that read others
/// refuses these tokens rather than misreading them.
const ISSUER: &str = "tokuly/2";
/// The issuer of tokens that carried the session's state themselves. They
/// are refused as expired, which clients answer with a refresh.
const RETIRED_ISSUER: &str = "tokuly";

/// The authenticated caller of a request.
#[derive(Debug, Clone)]
pub struct AuthContext {
    pub user_id: Uuid,
    /// The session. For an API token, which has no session, the ID of the
    /// credential ([`ApiToken::id`]): stable and unique, but not a row in
    /// `sessions`.
    pub session_id: Uuid,
    /// Staff roles. Always empty for API tokens.
    pub roles: Vec<String>,
    /// When the access token that proved this identity stops being valid.
    pub expires_at: Time,
    /// The API token making the request, with the scopes that limit it.
    /// `None` for a normal session, which may do everything its user may.
    pub api_token: Option<ApiToken>,
    /// The account is under the minimum age: its session reaches only what
    /// [`reachable_while_too_young`] lets through.
    pub too_young: bool,
    /// The account has not confirmed its address on a server that asks for
    /// it first: its session reaches only what [`reachable_while_unverified`]
    /// lets through.
    pub unverified: bool,
}

impl AuthContext {
    /// The caller an API token stands for. Tokens never carry roles, whoever
    /// their account is.
    pub fn from_api_token(token: ApiToken) -> Self {
        Self {
            user_id: token.user_id,
            session_id: token.id,
            roles: Vec::new(),
            expires_at: token.expires_at.unwrap_or(Time::MAX_UTC),
            api_token: Some(token),
            too_young: false,
            unverified: false,
        }
    }

    /// The scopes limiting this caller; `None` for a session (no limit).
    pub fn scopes(&self) -> Option<&Scopes> {
        self.api_token.as_ref().map(|token| &token.scopes)
    }

    /// Whether the caller may use `scope` (`<domain>:read` / `<domain>:write`).
    /// A session always may. The middleware already checked the scope of the
    /// RPC being called; this is for handlers that reach into another
    /// domain's data on the caller's behalf.
    pub fn allows(&self, scope: &str) -> bool {
        self.scopes().is_none_or(|scopes| scopes.allows(scope))
    }

    /// Fails with `INSUFFICIENT_SCOPE` for a token without `scope`: for an
    /// RPC whose scope depends on what the request names.
    pub fn ensure_scope(&self, scope: &str) -> AppResult<()> {
        if self.allows(scope) {
            Ok(())
        } else {
            Err(AppError::denied("INSUFFICIENT_SCOPE", format!("this token lacks the scope {scope}")))
        }
    }

    /// Whether this is a signed-in session rather than an API token.
    pub fn is_session(&self) -> bool {
        self.api_token.is_none()
    }

    /// Fails with `SESSION_REQUIRED` for an API token.
    pub fn ensure_session(&self) -> AppResult<()> {
        if self.is_session() {
            Ok(())
        } else {
            Err(AppError::denied("SESSION_REQUIRED", "API tokens cannot do this; it takes a signed-in session"))
        }
    }

    pub fn has_role(&self, role: &str) -> bool {
        self.roles.iter().any(|r| r == role || r == "admin")
    }

    pub fn is_staff(&self) -> bool {
        self.roles.iter().any(|r| r == "admin" || r == "moderator" || r == "staff")
    }
}

/// What the auth middleware learned about a request; stored in request extensions.
#[derive(Debug, Clone)]
pub enum AuthState {
    Anonymous,
    Authenticated(AuthContext),
    /// A token was presented but is expired, malformed or revoked.
    Invalid(&'static str),
}

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    sub: Uuid,
    sid: Uuid,
    iat: i64,
    exp: i64,
    iss: String,
    /// Missing in tokens of releases that did not name it.
    #[serde(default)]
    rot: Option<i32>,
}

/// Issues and verifies access tokens.
#[derive(Clone)]
pub struct Tokens {
    inner: Arc<TokensInner>,
    states: SessionStates,
}

struct TokensInner {
    encoding: EncodingKey,
    /// The current key first, then the previous secret's (while it is set).
    decoding: Vec<DecodingKey>,
    validation: Validation,
    public_key: [u8; 32],
}

/// What a genuine token says ([`Tokens::read`]): not yet that its session is good.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TokenClaims {
    pub user_id: Uuid,
    pub session_id: Uuid,
    /// Which rotation of the session's refresh token it was issued with.
    pub rotation: Option<i32>,
    pub expires_at: Time,
}

impl Tokens {
    pub fn new(keys: &Keys) -> anyhow::Result<Self> {
        let signing = SigningKey::from_bytes(&keys.derive("jwt/ed25519"));
        let pkcs8 = signing.to_pkcs8_der().map_err(|e| anyhow::anyhow!("failed to encode signing key: {e}"))?;
        let public_key = signing.verifying_key().to_bytes();
        let mut validation = Validation::new(Algorithm::EdDSA);
        validation.set_issuer(&[ISSUER, RETIRED_ISSUER]);
        validation.set_required_spec_claims(&["exp", "iss", "sub"]);
        validation.leeway = 5;
        Ok(Self {
            inner: Arc::new(TokensInner {
                encoding: EncodingKey::from_ed_der(pkcs8.as_bytes()),
                decoding: keys
                    .derive_all("jwt/ed25519")
                    .iter()
                    .map(|seed| DecodingKey::from_ed_der(&SigningKey::from_bytes(seed).verifying_key().to_bytes()))
                    .collect(),
                validation,
                public_key,
            }),
            states: SessionStates::default(),
        })
    }

    /// Keeps the state of sessions and accounts in `cache`, for every process.
    pub fn with_cache(mut self, cache: Cache) -> Self {
        self.states.keep_in(cache);
        self
    }

    /// The deployment's processes, of those sharing the Valkey database:
    /// its NATS prefix (tests make their own).
    pub fn in_namespace(mut self, namespace: &str) -> Self {
        self.states.set_namespace(namespace);
        self
    }

    /// Where the state of sessions and accounts is read from. Until the
    /// domain that owns them has registered, no session can be verified.
    pub fn register_source(&self, source: Arc<dyn SessionSource>) {
        self.states.register(source);
    }

    /// Raw Ed25519 public key (for publishing as a JWK).
    pub fn public_key(&self) -> [u8; 32] {
        self.inner.public_key
    }

    /// Issues an access token together with the refresh token of `rotation`
    /// (0: the session's first), good for [`ACCESS_TOKEN_TTL`].
    pub fn issue(&self, user_id: Uuid, session_id: Uuid, rotation: i32) -> AppResult<String> {
        let now = Utc::now();
        let claims = Claims {
            sub: user_id,
            sid: session_id,
            iat: now.timestamp(),
            exp: (now + ACCESS_TOKEN_TTL).timestamp(),
            iss: ISSUER.to_owned(),
            rot: Some(rotation),
        };
        jsonwebtoken::encode(&Header::new(Algorithm::EdDSA), &claims, &self.inner.encoding)
            .map_err(|e| AppError::internal(anyhow::anyhow!("jwt encode: {e}")))
    }

    /// What `token` says, when we signed it and it has not expired. Whether
    /// its session is good is another question ([`Self::authenticate`]).
    pub fn read(&self, token: &str) -> Result<TokenClaims, &'static str> {
        use jsonwebtoken::errors::ErrorKind;
        let mut decoded = Err(ErrorKind::InvalidSignature.into());
        for key in &self.inner.decoding {
            decoded = jsonwebtoken::decode::<Claims>(token, key, &self.inner.validation);
            if !matches!(&decoded, Err(e) if *e.kind() == ErrorKind::InvalidSignature) {
                break;
            }
        }
        let claims = decoded
            .map_err(|e| match e.kind() {
                ErrorKind::ExpiredSignature => "TOKEN_EXPIRED",
                _ => "TOKEN_INVALID",
            })?
            .claims;
        if claims.iss == RETIRED_ISSUER {
            return Err("TOKEN_EXPIRED");
        }
        Ok(TokenClaims {
            user_id: claims.sub,
            session_id: claims.sid,
            rotation: claims.rot,
            expires_at: chrono::DateTime::from_timestamp(claims.exp, 0).unwrap_or_default(),
        })
    }

    /// Who a session's access token stands for right now: what every
    /// request and every `Hello` of the realtime gateway goes through.
    pub async fn authenticate(&self, token: &str) -> AuthState {
        let claims = match self.read(token) {
            Ok(claims) => claims,
            Err(reason) => return AuthState::Invalid(reason),
        };
        let (Standing { roles, too_young, unverified }, session) =
            match self.states.standing(claims.user_id, claims.session_id).await {
                Ok(good) => good,
                Err(refused) => return AuthState::Invalid(refused.reason()),
            };
        if let Some(rotation) = claims.rotation
            && rotation > session.used_rotation
        {
            self.states.rotation_used(claims.session_id, rotation).await;
        }
        AuthState::Authenticated(AuthContext {
            user_id: claims.user_id,
            session_id: claims.session_id,
            roles,
            expires_at: claims.expires_at,
            api_token: None,
            too_young,
            unverified,
        })
    }

    /// Whether `session_id` is a good session of `user_id`, and what it may
    /// do right now. For what outlives the request it began with (a stream,
    /// a realtime connection): ask again every so often.
    pub async fn standing(&self, user_id: Uuid, session_id: Uuid) -> Result<Standing, Refused> {
        self.states.standing(user_id, session_id).await.map(|(standing, _)| standing)
    }

    /// Whether a session was revoked: for what one approved earlier and is
    /// redeemed only now (a device's sign-in, a hand-off, an application's
    /// code). Fails when that cannot be known.
    pub async fn session_revoked(&self, session_id: Uuid) -> AppResult<bool> {
        Ok(self.states.revoked(session_id).await?)
    }

    /// Has the next request of these sessions, in every process, read their
    /// state from the source. Call it once a transaction that revoked them
    /// has committed.
    pub async fn forget_sessions(&self, session_ids: &[Uuid]) {
        self.states.forget_sessions(session_ids).await;
    }

    /// [`Self::forget_sessions`] for accounts: after a change of roles, of
    /// the birthdate or the time zone it counts in, or of the confirmed
    /// address, a suspension or its end, and once the account is erased.
    pub async fn forget_accounts(&self, user_ids: &[Uuid]) {
        self.states.forget_accounts(user_ids).await;
    }

    /// [`Self::forget_sessions`] for the instant before which every session
    /// is revoked. Fails when Valkey does not take it: running processes may
    /// go by the instant before until its record runs out.
    pub async fn forget_cut_off(&self) -> AppResult<()> {
        self.states.forget_cut_off().await
    }
}

/// Why a session is refused while neither Valkey nor the database can say
/// what it may do ([`crate::session_state`]). Clients keep the session and
/// try again.
pub const SESSION_UNVERIFIABLE: &str = "SESSION_UNVERIFIABLE";

/// Why a page of another site is refused what takes a session
/// ([`AuthLayer::with_origins`]).
pub const ORIGIN_NOT_ALLOWED: &str = "ORIGIN_NOT_ALLOWED";

/// Why a session of an account under the minimum age is refused
/// ([`reachable_while_too_young`]).
pub const ACCOUNT_TOO_YOUNG: &str = "ACCOUNT_TOO_YOUNG";

/// What the session of an account under the minimum age may call: signing
/// in, out and between accounts, its own account (to show why it cannot use
/// the app), another birthdate for it (a moderator decides) and the deletion
/// of it. Nothing else of the app.
pub fn reachable_while_too_young(path: &str) -> bool {
    let Some((service, method)) = path.strip_prefix('/').unwrap_or(path).split_once('/') else { return false };
    match service {
        "tokuly.identity.v1.AuthService" => true,
        "tokuly.identity.v1.AccountService" => {
            matches!(
                method,
                "GetMe"
                    | "GetBirthdate"
                    | "PreviewBirthdateChange"
                    | "ChangeBirthdate"
                    | "RequestAccountDeletion"
                    | "CancelAccountDeletion"
            )
        }
        _ => false,
    }
}

/// Why a session of an account that has not confirmed its address is refused
/// ([`reachable_while_unverified`]).
pub const EMAIL_UNVERIFIED: &str = "EMAIL_UNVERIFIED";

/// What a session reaches before its account has confirmed its address, on
/// a server that asks for that first: signing in, out and between accounts
/// (the confirmation itself and asking for the mail again are there), its
/// own account, a new address for it, and its deletion. Nothing others
/// would see, and nothing of theirs.
pub fn reachable_while_unverified(path: &str) -> bool {
    let Some((service, method)) = path.strip_prefix('/').unwrap_or(path).split_once('/') else { return false };
    match service {
        "tokuly.identity.v1.AuthService" => true,
        "tokuly.identity.v1.AccountService" => {
            matches!(method, "GetMe" | "ChangeEmail" | "RequestAccountDeletion" | "CancelAccountDeletion")
        }
        _ => false,
    }
}

/// What an `Authorization` header holds.
enum Bearer {
    Absent,
    /// A header that is not `Bearer <token>` (the scheme in any case, RFC 9110 §11.1).
    Malformed,
    Token(String),
}

/// The bearer token a request was made with, as the middleware reads it.
pub fn presented_token(headers: &http::HeaderMap) -> Option<String> {
    match bearer_token(headers.get(http::header::AUTHORIZATION)) {
        Bearer::Token(token) => Some(token),
        Bearer::Absent | Bearer::Malformed => None,
    }
}

fn bearer_token(header: Option<&http::HeaderValue>) -> Bearer {
    use headers::{Authorization, Header as _, authorization};
    let Some(value) = header else { return Bearer::Absent };
    match Authorization::<authorization::Bearer>::decode(&mut std::iter::once(value)) {
        Ok(credentials) => Bearer::Token(credentials.token().trim().to_owned()),
        Err(_) => Bearer::Malformed,
    }
}

/// The language an `Accept-Language` header prefers most (RFC 9110 §12.5.4:
/// by quality, then order), as a valid tag in lowercase (`ja-jp`). Empty when
/// it names none: no header, only `*`, or only tags that are not languages.
fn preferred_language(header: &str) -> String {
    accept_language::parse_with_quality(header)
        .into_iter()
        .filter(|(_, quality)| *quality > 0.0)
        .find_map(|(tag, _)| crate::language::parse_tag(&tag))
        .map(|tag| tag.to_string().to_ascii_lowercase())
        .unwrap_or_default()
}

/// Network-level facts about the caller, stored in request extensions.
#[derive(Debug, Clone, Default)]
pub struct ClientMeta {
    /// The client's address: the TCP peer, or the client named by one of our
    /// proxies (see [`crate::proxies`]). Empty when the peer is unknown.
    pub ip: String,
    pub user_agent: String,
    /// `x-tokuly-client: web` — refresh tokens go into an HttpOnly cookie.
    pub is_web: bool,
    /// Raw `Cookie` header, for RPCs that read the refresh cookie.
    pub cookies: String,
    /// Read by [`crate::core::Core::reply_language`].
    pub language: AskedLanguage,
}

/// What [`auth_middleware`] needs: the verifiers of session tokens and of
/// API tokens, and the proxies whose word is taken for a client's address.
#[derive(Clone)]
pub struct AuthLayer {
    tokens: Tokens,
    trusted_proxies: std::sync::Arc<crate::proxies::TrustedProxies>,
    api: ApiGate,
    requests: RequestGate,
    origins: std::sync::Arc<AllowedOrigins>,
}

impl AuthLayer {
    /// A layer that knows sessions only; every API token is invalid until
    /// [`Self::with_api_tokens`] names their registry, and every web page is
    /// a foreign one until [`Self::with_origins`] names Tokuly's own.
    pub fn new(tokens: Tokens, trusted_proxies: crate::proxies::TrustedProxies) -> Self {
        Self {
            tokens,
            trusted_proxies: std::sync::Arc::new(trusted_proxies),
            api: ApiGate::default(),
            requests: RequestGate::default(),
            origins: std::sync::Arc::new(AllowedOrigins::default()),
        }
    }

    /// The pages whose requests may count as a session.
    pub fn with_origins(mut self, origins: AllowedOrigins) -> Self {
        self.origins = std::sync::Arc::new(origins);
        self
    }

    /// Holds sessions and callers without one to the overall `limits`,
    /// counted in `limiter` (see [`crate::request_limits`]).
    pub fn with_request_limits(mut self, limits: RequestLimits, limiter: Cache) -> Self {
        self.requests = RequestGate { limiter: Some(limiter), limits };
        self
    }

    /// Accepts the API tokens of the verifier registered in `api_tokens`.
    /// Their requests are counted in `limiter`; `None` switches the
    /// per-token rate limits off.
    pub fn with_api_tokens(mut self, api_tokens: ApiTokens, limiter: Option<Cache>) -> Self {
        self.api = ApiGate { tokens: api_tokens, limiter, ..self.api };
        self
    }

    /// How often a token is verified again while a response made with it is
    /// still streaming (half a minute unless set). A stream is cut off at
    /// the first check that finds its token revoked or expired.
    pub fn with_stream_recheck(mut self, every: std::time::Duration) -> Self {
        self.api.recheck = every;
        self
    }
}

/// Every `Cookie` header of a request as one `a=1; b=2` string. HTTP/2 (the
/// edge reaches the API over h2c) may send each cookie as a header field of
/// its own (RFC 9113, 8.2.3); reading only the first would lose the rest —
/// the refresh token whenever another cookie happens to come first.
pub fn cookie_header(headers: &http::HeaderMap) -> String {
    headers
        .get_all(http::header::COOKIE)
        .iter()
        .filter_map(|value| value.to_str().ok())
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .collect::<Vec<_>>()
        .join("; ")
}

/// Whether a request says that it comes from a page of Tokuly's own web (`x-tokuly-client: web`).
pub fn from_our_web(headers: &http::HeaderMap) -> bool {
    headers.get("x-tokuly-client").is_some_and(|client| client.as_bytes().eq_ignore_ascii_case(b"web"))
}

/// Axum middleware: authenticates the request and records [`AuthState`] and
/// [`ClientMeta`] for handlers.
///
/// A request with a session token, a bad token or none is only rejected
/// here over the overall limits ([`crate::request_limits`]), for a
/// session that cannot be checked ([`SESSION_UNVERIFIABLE`]), or for an
/// account that is held back ([`ACCOUNT_TOO_YOUNG`], [`EMAIL_UNVERIFIED`]): handlers decide
/// what an anonymous caller may do. A request with an API token is held to
/// the token's rate limit and scopes first, and may end here (see
/// [`crate::api_tokens`]).
///
/// A page of another origin than Tokuly's own is served as nobody or by its
/// API token, never as a session: its cookies are not looked at, and a
/// session token or an RPC that takes a session is refused
/// ([`ORIGIN_NOT_ALLOWED`]). CORS lets every origin read the answers, so this
/// is what keeps another site from acting as the person who visits it.
///
/// The client address is the TCP peer, or — when the peer is one of our
/// proxies — the client that proxy names in `X-Forwarded-For`. Serve the
/// router with `into_make_service_with_connect_info::<SocketAddr>()` so the
/// peer is known; without it the address stays empty.
pub async fn auth_middleware(
    axum::extract::State(layer): axum::extract::State<AuthLayer>,
    mut req: Request,
    next: Next,
) -> Response {
    let headers = req.headers();
    let header = |name: &str| headers.get(name).and_then(|v| v.to_str().ok());
    let text = |name: &str| header(name).unwrap_or_default().to_owned();
    let address = req
        .extensions()
        .get::<axum::extract::ConnectInfo<std::net::SocketAddr>>()
        .map(|peer| layer.trusted_proxies.client_of(peer.0.ip(), headers));
    let foreign = layer.origins.is_foreign(headers);
    let meta = ClientMeta {
        ip: address.map(|address| address.to_string()).unwrap_or_default(),
        user_agent: text("user-agent"),
        is_web: !foreign && from_our_web(headers),
        cookies: if foreign { String::new() } else { cookie_header(headers) },
        language: AskedLanguage(preferred_language(&text("accept-language"))),
    };
    let mut session_refused = foreign && access_for(req.uri().path()) == Some(Access::SessionOnly);
    let (state, admitted) = match bearer_token(headers.get(http::header::AUTHORIZATION)) {
        Bearer::Absent => (AuthState::Anonymous, None),
        Bearer::Malformed => (AuthState::Invalid("TOKEN_INVALID"), None),
        Bearer::Token(token) if api_tokens::is_api_token(&token) => {
            match layer.api.admit(&token, req.uri().path(), headers, &meta).await {
                Ok(admitted) => {
                    (AuthState::Authenticated(AuthContext::from_api_token(admitted.token.clone())), Some(admitted))
                }
                Err(Refusal::Unauthenticated(reason)) => (AuthState::Invalid(reason), None),
                Err(Refusal::Respond(response)) => return response,
            }
        }
        Bearer::Token(_) if foreign => {
            session_refused = true;
            (AuthState::Anonymous, None)
        }
        Bearer::Token(token) => (layer.tokens.authenticate(&token).await, None),
    };
    if let AuthState::Invalid(SESSION_UNVERIFIABLE) = &state {
        // Unavailable rather than unauthenticated: the app keeps the session and tries again.
        return api_tokens::render(Refused::Unverifiable.into(), headers);
    }
    // API tokens were held to their own limit above.
    if admitted.is_none()
        && let Some(refused) = layer.requests.refusal(req.uri().path(), &state, address).await
    {
        let mut response = api_tokens::render(refused.error, headers);
        if let Some(status) = refused.status {
            status.write_headers(response.headers_mut());
        }
        return response;
    }
    // An API token was told above that it takes a session.
    if session_refused {
        let error = AppError::denied(
            ORIGIN_NOT_ALLOWED,
            "a page of another site calls with an API token only; whoever runs this server names the other \
             addresses of Tokuly's own pages in TOKULY_CORS_ORIGINS",
        );
        return api_tokens::render(error, headers);
    }
    if let AuthState::Authenticated(ctx) = &state
        && ctx.too_young
        && !reachable_while_too_young(req.uri().path())
    {
        let error = AppError::denied(ACCOUNT_TOO_YOUNG, "Tokuly is for people of the minimum age and older");
        return api_tokens::render(error, headers);
    }
    if let AuthState::Authenticated(ctx) = &state
        && ctx.unverified
        && !reachable_while_unverified(req.uri().path())
    {
        let error = AppError::denied(EMAIL_UNVERIFIED, "confirm the account's email address first");
        return api_tokens::render(error, headers);
    }
    // A stream opened with a session must not outlive it either, nor what it was opened by.
    let session = match &state {
        AuthState::Authenticated(ctx) if ctx.is_session() => Some(StreamSession {
            user_id: ctx.user_id,
            session_id: ctx.session_id,
            expires_at: ctx.expires_at,
            roles: ctx.roles.clone(),
            while_too_young: reachable_while_too_young(req.uri().path()),
            while_unverified: reachable_while_unverified(req.uri().path()),
        }),
        _ => None,
    };
    req.extensions_mut().insert(state);
    req.extensions_mut().insert(meta);
    let mut response = next.run(req).await;
    if let Some(admitted) = admitted {
        admitted.respond(&mut response);
    } else if let Some(session) = session {
        Guarded::wrap(&mut response, session_outlived(layer.tokens.clone(), session, layer.api.recheck));
    }
    response
}

/// The session a response is streamed to.
struct StreamSession {
    user_id: Uuid,
    session_id: Uuid,
    expires_at: Time,
    /// The roles the stream was opened with: the handler may have asked for any of them.
    roles: Vec<String>,
    /// The stream is one a too-young account may have.
    while_too_young: bool,
    /// The stream is one an account may have before it confirms its address.
    while_unverified: bool,
}

impl StreamSession {
    /// Whether a request made now would still be let in as the one that opened the stream was.
    fn still_admitted(&self, standing: &Standing) -> bool {
        (self.while_too_young || !standing.too_young)
            && (self.while_unverified || !standing.unverified)
            && self.roles.iter().all(|role| standing.roles.contains(role))
    }
}

/// Resolves when a stream's session would no longer be let in: its access
/// token expired, or a check (every `recheck`, the one of a request:
/// [`Tokens::standing`]) finds it revoked, held back, without a role it had,
/// or finds nothing to decide by.
async fn session_outlived(tokens: Tokens, session: StreamSession, recheck: Duration) {
    loop {
        let left = (session.expires_at - Utc::now()).to_std().unwrap_or_default();
        tokio::time::sleep(left.min(recheck)).await;
        if session.expires_at <= Utc::now() {
            return;
        }
        match tokens.standing(session.user_id, session.session_id).await {
            Ok(standing) if session.still_admitted(&standing) => {}
            _ => return,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::session_state::{AccountRecord, SessionRecord};

    #[test]
    fn cookies_split_over_several_header_fields_are_all_read() {
        let mut headers = http::HeaderMap::new();
        // As HTTP/2 may deliver them: one field per cookie, in any order.
        headers.append(http::header::COOKIE, "tokuly_ra=parked.token".parse().unwrap());
        headers.append(http::header::COOKIE, "tokuly_rt=active.token; theme=dark".parse().unwrap());
        assert_eq!(cookie_header(&headers), "tokuly_ra=parked.token; tokuly_rt=active.token; theme=dark");
        assert_eq!(cookie_header(&http::HeaderMap::new()), "");
    }

    fn tokens() -> Tokens {
        Tokens::new(&Keys::new("0123456789abcdef0123456789abcdef")).unwrap()
    }

    /// The one account and session of a test, as the database has them.
    struct OneSession {
        user: Uuid,
        session: Uuid,
        account: parking_lot::Mutex<AccountRecord>,
        revoked: std::sync::atomic::AtomicBool,
        down: std::sync::atomic::AtomicBool,
    }

    impl OneSession {
        fn new(roles: &[&str]) -> Arc<Self> {
            let roles = roles.iter().map(|role| (*role).to_owned()).collect();
            let user = Uuid::now_v7();
            Arc::new(Self {
                user,
                session: Uuid::now_v7(),
                account: parking_lot::Mutex::new(AccountRecord { user_id: user, roles, ..Default::default() }),
                revoked: Default::default(),
                down: Default::default(),
            })
        }

        /// The tokens of a process with this database, and the session's.
        fn sign_in(self: &Arc<Self>) -> (Tokens, String) {
            let tokens = tokens();
            tokens.register_source(self.clone());
            let token = tokens.issue(self.user, self.session, 0).unwrap();
            (tokens, token)
        }
    }

    #[async_trait::async_trait]
    impl SessionSource for OneSession {
        async fn session(&self, _: Uuid) -> AppResult<Option<SessionRecord>> {
            if self.down.load(Ordering::SeqCst) {
                return Err(AppError::internal(anyhow::anyhow!("the database is down")));
            }
            Ok(Some(SessionRecord {
                user_id: self.user,
                revoked: self.revoked.load(Ordering::SeqCst),
                used_rotation: 0,
            }))
        }

        async fn account(&self, _: Uuid) -> AppResult<Option<AccountRecord>> {
            Ok(Some(self.account.lock().clone()))
        }

        async fn cut_off(&self) -> AppResult<Option<Time>> {
            Ok(None)
        }

        async fn rotation_used(&self, _: Uuid, _: i32) -> AppResult<()> {
            Ok(())
        }
    }

    #[test]
    fn a_session_with_an_unconfirmed_address_reaches_its_confirmation_and_its_account_only() {
        for path in [
            "/tokuly.identity.v1.AuthService/RequestEmailVerification",
            "/tokuly.identity.v1.AuthService/VerifyEmail",
            "/tokuly.identity.v1.AuthService/RefreshToken",
            "/tokuly.identity.v1.AuthService/SignOut",
            "/tokuly.identity.v1.AccountService/GetMe",
            "/tokuly.identity.v1.AccountService/ChangeEmail",
            "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
        ] {
            assert!(reachable_while_unverified(path), "{path}");
        }
        for path in [
            "/tokuly.identity.v1.AccountService/UpdateSettings",
            "/tokuly.identity.v1.ProfileService/UpdateProfile",
            "/tokuly.notes.v1.NoteService/CreateNote",
            "/tokuly.chat.v1.MessageService/SendMessage",
            "/media/upload",
        ] {
            assert!(!reachable_while_unverified(path), "{path}");
        }
    }

    #[test]
    fn a_too_young_session_reaches_signing_in_and_its_deletion_only() {
        for path in [
            "/tokuly.identity.v1.AuthService/RefreshToken",
            "/tokuly.identity.v1.AuthService/SignOut",
            "/tokuly.identity.v1.AccountService/GetMe",
            "/tokuly.identity.v1.AccountService/ChangeBirthdate",
            "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
        ] {
            assert!(reachable_while_too_young(path), "{path}");
        }
        for path in [
            "/tokuly.identity.v1.AccountService/UpdateSettings",
            "/tokuly.chat.v1.MessageService/SendMessage",
            "/tokuly.identity.v1.AuthServiceX/SignIn",
            "/media/upload",
        ] {
            assert!(!reachable_while_too_young(path), "{path}");
        }
    }

    #[test]
    fn a_token_names_its_account_session_and_rotation_and_nothing_else() {
        let t = tokens();
        let (user, session) = (Uuid::now_v7(), Uuid::now_v7());
        let asked_at = Utc::now().timestamp();
        let token = t.issue(user, session, 3).unwrap();
        let claims = t.read(&token).unwrap();
        assert_eq!((claims.user_id, claims.session_id, claims.rotation), (user, session, Some(3)));
        let lasts = claims.expires_at.timestamp() - asked_at - ACCESS_TOKEN_TTL.as_secs() as i64;
        assert!((0..=1).contains(&lasts), "what the clients are told it lasts: {lasts} s off");
        let payload = jsonwebtoken::dangerous::insecure_decode::<serde_json::Map<String, serde_json::Value>>(&token);
        let mut names: Vec<String> = payload.unwrap().claims.keys().cloned().collect();
        names.sort();
        assert_eq!(names, ["exp", "iat", "iss", "rot", "sid", "sub"]);
    }

    /// A token as releases issued it that carried the session's state in it.
    #[tokio::test]
    async fn a_token_of_the_retired_issuer_is_refused_as_expired() {
        let one = OneSession::new(&[]);
        let (t, _) = one.sign_in();
        let now = Utc::now().timestamp();
        let sign = |issuer: &str| {
            let claims = serde_json::json!({
                "sub": one.user, "sid": one.session, "roles": ["admin"], "iat": now, "exp": now + 600, "iss": issuer,
            });
            jsonwebtoken::encode(&Header::new(Algorithm::EdDSA), &claims, &t.inner.encoding).unwrap()
        };
        assert!(matches!(t.authenticate(&sign("tokuly")).await, AuthState::Invalid("TOKEN_EXPIRED")));
        assert!(matches!(t.authenticate(&sign("someone")).await, AuthState::Invalid("TOKEN_INVALID")));
        assert!(
            matches!(t.authenticate(&sign("tokuly/2")).await, AuthState::Authenticated(ctx) if ctx.roles.is_empty())
        );
    }

    #[test]
    fn tokens_from_another_secret_are_rejected() {
        let other = Tokens::new(&Keys::new("ffffffffffffffffffffffffffffffff")).unwrap();
        let token = other.issue(Uuid::now_v7(), Uuid::now_v7(), 0).unwrap();
        assert_eq!(tokens().read(&token).unwrap_err(), "TOKEN_INVALID");
    }

    #[test]
    fn tokens_of_the_previous_secret_verify_until_it_is_removed() {
        const OLD: &str = "0123456789abcdef0123456789abcdef";
        const NEW: &str = "ffffffffffffffffffffffffffffffff";
        let (user, session) = (Uuid::now_v7(), Uuid::now_v7());
        let old_token = tokens().issue(user, session, 0).unwrap();
        let rotated = Tokens::new(&Keys::new(NEW).with_previous(OLD)).unwrap();
        assert_eq!(rotated.read(&old_token).unwrap().user_id, user);
        let new_token = rotated.issue(user, session, 0).unwrap();
        let after = Tokens::new(&Keys::new(NEW)).unwrap();
        assert_eq!(after.read(&new_token).unwrap().user_id, user, "new tokens are signed with the new secret");
        assert_eq!(after.read(&old_token).unwrap_err(), "TOKEN_INVALID");
    }

    #[tokio::test]
    async fn no_session_is_verified_before_the_domain_that_owns_them_is_there() {
        let t = tokens();
        let token = t.issue(Uuid::now_v7(), Uuid::now_v7(), 0).unwrap();
        assert!(matches!(t.authenticate(&token).await, AuthState::Invalid(SESSION_UNVERIFIABLE)));
    }

    #[test]
    fn the_bearer_scheme_is_read_in_any_case() {
        let token = |value: &'static str| match bearer_token(Some(&http::HeaderValue::from_static(value))) {
            Bearer::Token(token) => Some(token),
            Bearer::Absent | Bearer::Malformed => None,
        };
        for value in ["Bearer abc", "bearer abc", "BEARER abc", "bEaReR  abc "] {
            assert_eq!(token(value).as_deref(), Some("abc"), "{value}");
        }
        for value in ["Basic abc", "Bearerabc", "Bearer", "Token abc"] {
            assert_eq!(token(value), None, "{value}");
        }
        assert!(matches!(bearer_token(None), Bearer::Absent));
    }

    #[test]
    fn the_preferred_language_is_the_best_valid_tag_by_quality() {
        assert_eq!(preferred_language("ja-JP,ja;q=0.9,en-US;q=0.8"), "ja-jp");
        assert_eq!(preferred_language("en;q=0.1, ja;q=0.9"), "ja", "quality decides, not order");
        assert_eq!(preferred_language("fr, de"), "fr", "equal quality keeps the order");
        assert_eq!(preferred_language("*, en;q=0.5"), "en", "a wildcard is no language");
        assert_eq!(preferred_language("ja;q=0, en;q=0.2"), "en", "q=0 means not acceptable");
        assert_eq!(preferred_language("zh_hant_tw"), "zh-hant-tw");
        assert_eq!(preferred_language(""), "");
        assert_eq!(preferred_language("nihongo, *"), "");
    }

    /// The client address a handler sees for a request from `peer` carrying
    /// this `X-Forwarded-For`, when only 10.0.0.0/8 holds our proxies.
    async fn address_seen(peer: Option<&str>, forwarded_for: Option<&str>) -> String {
        use tower::ServiceExt as _;

        let proxies = crate::proxies::TrustedProxies::parse(&["10.0.0.0/8".to_owned()]).unwrap();
        let app = axum::Router::new()
            .route("/", axum::routing::get(|axum::Extension(meta): axum::Extension<ClientMeta>| async move { meta.ip }))
            .layer(axum::middleware::from_fn_with_state(AuthLayer::new(tokens(), proxies), auth_middleware));
        let mut request = http::Request::builder().uri("/");
        if let Some(forwarded_for) = forwarded_for {
            request = request.header("x-forwarded-for", forwarded_for);
        }
        if let Some(peer) = peer {
            request =
                request.extension(axum::extract::ConnectInfo(std::net::SocketAddr::new(peer.parse().unwrap(), 40_000)));
        }
        let response = app.oneshot(request.body(axum::body::Body::empty()).unwrap()).await.unwrap();
        String::from_utf8(axum::body::to_bytes(response.into_body(), 256).await.unwrap().to_vec()).unwrap()
    }

    #[tokio::test]
    async fn the_client_address_comes_from_our_proxies_only() {
        // Through the edge proxy: the client it names.
        assert_eq!(address_seen(Some("10.0.0.2"), Some("203.0.113.7")).await, "203.0.113.7");
        // Reached directly: the header is the caller's own claim and is ignored.
        assert_eq!(address_seen(Some("198.51.100.4"), Some("203.0.113.7")).await, "198.51.100.4");
        assert_eq!(address_seen(Some("198.51.100.4"), None).await, "198.51.100.4");
        // Served without peer information: unknown rather than whatever the header says.
        assert_eq!(address_seen(None, Some("203.0.113.7")).await, "");
    }

    // ───────────────────────────── API tokens ─────────────────────────────

    use std::{
        collections::HashMap,
        sync::atomic::{AtomicUsize, Ordering},
    };

    use axum::response::IntoResponse as _;
    use futures::StreamExt as _;

    use crate::api_tokens::{ApiCall, ApiTokenKind, ApiTokenVerifier, RateTier, TokenRejection};

    /// A verifier that knows a fixed set of tokens and remembers what the
    /// middleware reported.
    #[derive(Default)]
    struct FakeVerifier {
        known: HashMap<&'static str, Result<ApiToken, TokenRejection>>,
        calls: parking_lot::Mutex<Vec<(Uuid, ApiCall)>>,
        /// Tokens turned down since the test started.
        turned_down: parking_lot::Mutex<HashMap<String, TokenRejection>>,
    }

    #[async_trait::async_trait]
    impl ApiTokenVerifier for FakeVerifier {
        async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
            if let Some(rejection) = self.turned_down.lock().get(token) {
                return Err(*rejection);
            }
            self.known.get(token).cloned().unwrap_or(Err(TokenRejection::Invalid))
        }

        async fn record(&self, token: &ApiToken, call: ApiCall) {
            self.calls.lock().push((token.id, call));
        }
    }

    impl FakeVerifier {
        /// The calls reported so far, once `count` of them arrived (the hook runs after the response).
        async fn calls(&self, count: usize) -> Vec<(Uuid, ApiCall)> {
            for _ in 0..200 {
                if self.calls.lock().len() >= count {
                    break;
                }
                tokio::time::sleep(Duration::from_millis(5)).await;
            }
            self.calls.lock().clone()
        }
    }

    fn api_token(scopes: &[&str]) -> ApiToken {
        ApiToken {
            kind: ApiTokenKind::Personal,
            id: Uuid::now_v7(),
            name: "test".into(),
            user_id: Uuid::now_v7(),
            app_id: None,
            scopes: Scopes::new(scopes.iter().copied()),
            expires_at: None,
            rate: RateTier { name: "standard".into(), per_minute: 0 },
        }
    }

    /// An app whose only handler says what the middleware made of the caller.
    struct TokenApp {
        router: axum::Router,
        verifier: Arc<FakeVerifier>,
        /// Requests that reached the handler.
        handled: Arc<AtomicUsize>,
    }

    impl TokenApp {
        fn new(known: impl IntoIterator<Item = (&'static str, Result<ApiToken, TokenRejection>)>) -> Self {
            let verifier = Arc::new(FakeVerifier { known: known.into_iter().collect(), ..Default::default() });
            let registry = ApiTokens::default();
            registry.register(verifier.clone());
            let layer = AuthLayer::new(tokens(), crate::proxies::TrustedProxies::parse(&[]).unwrap())
                .with_api_tokens(registry, None);
            Self::with_layer(layer, verifier)
        }

        fn with_layer(layer: AuthLayer, verifier: Arc<FakeVerifier>) -> Self {
            let handled = Arc::new(AtomicUsize::new(0));
            let counter = handled.clone();
            let describe = move |axum::Extension(state): axum::Extension<AuthState>, uri: http::Uri| async move {
                counter.fetch_add(1, Ordering::SeqCst);
                if uri.path().ends_with("/WatchAsset") {
                    // A server stream: one message, then silence for as long as the client listens.
                    let messages = futures::stream::once(async {
                        Ok::<_, std::convert::Infallible>(bytes::Bytes::from_static(b"first"))
                    })
                    .chain(futures::stream::pending());
                    return axum::body::Body::from_stream(messages).into_response();
                }
                if uri.path().ends_with("/GetNoteThread") {
                    // What a handler's `AppError::not_found` looks like on the way out.
                    return (http::StatusCode::NOT_FOUND, [(crate::error::REASON_HEADER, "THING_NOT_FOUND")])
                        .into_response();
                }
                let seen = match state {
                    AuthState::Anonymous => "anonymous".to_owned(),
                    AuthState::Invalid(reason) => format!("invalid {reason}"),
                    AuthState::Authenticated(auth) => format!(
                        "user {} session {} roles {:?} scopes {}",
                        auth.user_id,
                        auth.session_id,
                        auth.roles,
                        auth.scopes().map(Scopes::to_string).unwrap_or_else(|| "everything".to_owned())
                    ),
                };
                seen.into_response()
            };
            let router = axum::Router::new()
                .fallback(describe)
                .layer(axum::middleware::from_fn_with_state(layer, auth_middleware));
            Self { router, verifier, handled }
        }

        async fn call(
            &self,
            path: &str,
            bearer: Option<&str>,
            content_type: &str,
        ) -> (http::response::Parts, bytes::Bytes) {
            use tower::ServiceExt as _;

            let mut request = http::Request::builder()
                .method("POST")
                .uri(path)
                .header("content-type", content_type)
                .header("user-agent", "curl/8");
            if let Some(bearer) = bearer {
                request = request.header("authorization", format!("Bearer {bearer}"));
            }
            let response = self.router.clone().oneshot(request.body(axum::body::Body::empty()).unwrap()).await.unwrap();
            let (parts, body) = response.into_parts();
            (parts, axum::body::to_bytes(body, 64 * 1024).await.unwrap())
        }

        /// A Connect unary call: status, error reason and body text.
        async fn unary(&self, path: &str, bearer: Option<&str>) -> (u16, String, String) {
            let (parts, body) = self.call(path, bearer, "application/json").await;
            let reason = parts
                .headers
                .get(crate::error::REASON_HEADER)
                .and_then(|v| v.to_str().ok())
                .unwrap_or_default()
                .to_owned();
            (parts.status.as_u16(), reason, String::from_utf8_lossy(&body).into_owned())
        }
    }

    const LIST_NOTES: &str = "/tokuly.notes.v1.NoteService/GetNote";
    const CREATE_NOTE: &str = "/tokuly.notes.v1.NoteService/CreateNote";

    #[tokio::test]
    async fn an_api_token_acts_as_its_account_within_its_scopes() {
        let token = api_token(&["notes:write", "geo:read"]);
        let app = TokenApp::new([("tkl_pat_reader", Ok(token.clone()))]);
        let expected = format!("user {} session {} roles [] scopes geo:read notes:write", token.user_id, token.id);
        // Writing includes reading.
        for path in [LIST_NOTES, CREATE_NOTE, "/tokuly.geo.v1.LocationService/ListFriendLocations"] {
            assert_eq!(app.unary(path, Some("tkl_pat_reader")).await, (200, String::new(), expected.clone()), "{path}");
        }
    }

    #[tokio::test]
    async fn a_token_without_the_scope_never_reaches_the_handler() {
        let app = TokenApp::new([("tkl_pat_reader", Ok(api_token(&["notes:read"])))]);
        let (parts, body) = app.call(CREATE_NOTE, Some("tkl_pat_reader"), "application/json").await;
        assert_eq!(parts.status, http::StatusCode::FORBIDDEN);
        assert_eq!(parts.headers[crate::error::REASON_HEADER], "INSUFFICIENT_SCOPE");
        assert_eq!(parts.headers["x-tokuly-scope"], "notes:write");
        assert_eq!(parts.headers["www-authenticate"], r#"Bearer error="insufficient_scope", scope="notes:write""#);
        let error: serde_json::Value = serde_json::from_slice(&body).unwrap();
        assert_eq!(error["code"], "permission_denied");
        assert_eq!(error["message"], "this token lacks the scope notes:write");
        // Another domain entirely.
        let (status, reason, _) =
            app.unary("/tokuly.geo.v1.LocationService/ListFriendLocations", Some("tkl_pat_reader")).await;
        assert_eq!((status, reason.as_str()), (403, "INSUFFICIENT_SCOPE"));
        assert_eq!(app.handled.load(Ordering::SeqCst), 0);
    }

    #[tokio::test]
    async fn refusals_speak_the_protocol_of_the_request() {
        let app = TokenApp::new([("tkl_pat_reader", Ok(api_token(&["notes:read"])))]);
        let reason =
            |parts: &http::response::Parts| parts.headers[crate::error::REASON_HEADER].to_str().unwrap().to_owned();

        // Connect streaming: 200 and an end-of-stream envelope carrying the error.
        let (parts, body) = app.call(CREATE_NOTE, Some("tkl_pat_reader"), "application/connect+json").await;
        assert_eq!((parts.status.as_u16(), reason(&parts).as_str()), (200, "INSUFFICIENT_SCOPE"));
        assert_eq!(parts.headers["content-type"], "application/connect+json");
        assert_eq!(body[0], 0x02, "end-of-stream flag");
        let end: serde_json::Value = serde_json::from_slice(&body[5..]).unwrap();
        assert_eq!(end["error"]["code"], "permission_denied");
        assert_eq!(end["metadata"][crate::error::REASON_HEADER][0], "INSUFFICIENT_SCOPE");

        // gRPC: 200 with the status where a trailers-only response puts it.
        let (parts, body) = app.call(CREATE_NOTE, Some("tkl_pat_reader"), "application/grpc").await;
        assert_eq!((parts.status.as_u16(), reason(&parts).as_str()), (200, "INSUFFICIENT_SCOPE"));
        assert_eq!(parts.headers["grpc-status"], "7");
        assert_eq!(parts.headers["grpc-message"], "this token lacks the scope notes:write");
        assert!(body.is_empty());

        // gRPC-Web: 200 with the trailers as the only body frame.
        let (parts, body) = app.call(CREATE_NOTE, Some("tkl_pat_reader"), "application/grpc-web+proto").await;
        assert_eq!((parts.status.as_u16(), reason(&parts).as_str()), (200, "INSUFFICIENT_SCOPE"));
        assert_eq!(body[0], 0x80, "trailer frame flag");
        let trailers = String::from_utf8_lossy(&body[5..]).into_owned();
        assert!(
            trailers.contains("grpc-status: 7\r\n") && trailers.contains("x-tokuly-error: INSUFFICIENT_SCOPE\r\n"),
            "{trailers}"
        );
        assert_eq!(app.handled.load(Ordering::SeqCst), 0);
    }

    #[tokio::test]
    async fn tokens_cannot_reach_session_only_rpcs_or_anything_that_is_not_an_rpc() {
        // Even a token holding every scope of the domain.
        let app = TokenApp::new([("tkl_pat_all", Ok(api_token(&["identity:write", "dev:write", "admin:write"])))]);
        for path in [
            "/tokuly.identity.v1.AuthService/SignIn",
            "/tokuly.identity.v1.AccountService/ChangePassword",
            "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
            "/tokuly.dev.v1.TokenService/CreateToken",
            "/tokuly.admin.v1.UserAdminService/SuspendUser",
        ] {
            let (status, reason, _) = app.unary(path, Some("tkl_pat_all")).await;
            assert_eq!((status, reason.as_str()), (403, "SESSION_REQUIRED"), "{path}");
        }
        for path in ["/oauth/token", "/healthz", "/"] {
            let (status, reason, _) = app.unary(path, Some("tkl_pat_all")).await;
            assert_eq!((status, reason.as_str()), (403, "TOKEN_NOT_ALLOWED"), "{path}");
        }
        assert_eq!(app.handled.load(Ordering::SeqCst), 0);
        // What every token may call, whatever its scopes.
        let (status, _, _) = app.unary("/tokuly.dev.v1.TokenService/GetCurrentToken", Some("tkl_pat_all")).await;
        assert_eq!(status, 200);
    }

    #[tokio::test]
    async fn a_rejected_token_leaves_the_request_unauthenticated_with_the_reason() {
        let app = TokenApp::new([
            ("tkl_pat_revoked", Err(TokenRejection::Revoked)),
            ("tkl_pat_expired", Err(TokenRejection::Expired)),
            ("tkl_pat_outage", Err(TokenRejection::Unavailable)),
            ("tkl_pat_held", Err(TokenRejection::Unverified)),
            ("tkl_oat_suspended", Err(TokenRejection::AppSuspended)),
        ]);
        for (token, seen) in [
            ("tkl_pat_revoked", "invalid TOKEN_REVOKED"),
            ("tkl_pat_expired", "invalid TOKEN_EXPIRED"),
            ("tkl_pat_unknown", "invalid TOKEN_INVALID"),
        ] {
            assert_eq!(app.unary(LIST_NOTES, Some(token)).await, (200, String::new(), seen.to_owned()), "{token}");
        }
        // A verifier that cannot answer fails the request instead of demoting the caller to a guest.
        let (status, reason, _) = app.unary(LIST_NOTES, Some("tkl_pat_outage")).await;
        assert_eq!((status, reason.as_str()), (503, "TOKEN_CHECK_UNAVAILABLE"));
        // An account that has yet to confirm its address is refused as its sessions are.
        let (status, reason, _) = app.unary(LIST_NOTES, Some("tkl_pat_held")).await;
        assert_eq!((status, reason.as_str()), (403, "EMAIL_UNVERIFIED"));
        // Nor is a token of an application that is suspended for now a dead one.
        let (status, reason, _) = app.unary(LIST_NOTES, Some("tkl_oat_suspended")).await;
        assert_eq!((status, reason.as_str()), (403, "APP_SUSPENDED"));
        assert!(app.verifier.calls(0).await.is_empty(), "nothing is recorded for tokens that were never valid");

        // Without a verifier no API token is valid.
        let bare = TokenApp::with_layer(
            AuthLayer::new(tokens(), crate::proxies::TrustedProxies::parse(&[]).unwrap()),
            Arc::default(),
        );
        assert_eq!(bare.unary(LIST_NOTES, Some("tkl_pat_reader")).await.2, "invalid TOKEN_INVALID");
    }

    #[tokio::test]
    async fn sessions_are_unaffected_by_the_token_rules() {
        let one = OneSession::new(&["admin"]);
        let (session_tokens, jwt) = one.sign_in();
        let layer = AuthLayer::new(session_tokens.clone(), crate::proxies::TrustedProxies::parse(&[]).unwrap());
        let app = TokenApp::with_layer(layer, Arc::default());
        let expected = format!("user {} session {} roles [\"admin\"] scopes everything", one.user, one.session);
        // Including the RPCs and paths closed to API tokens.
        for path in [
            CREATE_NOTE,
            "/tokuly.identity.v1.AccountService/ChangePassword",
            "/tokuly.admin.v1.UserAdminService/SuspendUser",
            "/healthz",
        ] {
            assert_eq!(app.unary(path, Some(&jwt)).await, (200, String::new(), expected.clone()), "{path}");
        }
        assert_eq!(app.unary(CREATE_NOTE, None).await.2, "anonymous");
        assert_eq!(app.unary(CREATE_NOTE, Some("nope")).await.2, "invalid TOKEN_INVALID");
        assert!(app.verifier.calls(0).await.is_empty());

        let AuthState::Authenticated(auth) = session_tokens.authenticate(&jwt).await else { panic!("refused") };
        assert!(auth.is_session() && auth.scopes().is_none() && auth.allows("geo:write"));
        let auth = AuthContext::from_api_token(api_token(&["geo:read"]));
        assert!(!auth.is_session() && auth.allows("geo:read") && !auth.allows("geo:write") && !auth.is_staff());
    }

    /// Another site's page is nobody, whatever it sends along, unless it brings an API token.
    #[tokio::test]
    async fn a_page_of_another_origin_never_counts_as_a_session() {
        use tower::ServiceExt as _;
        const REFRESH: &str = "/tokuly.identity.v1.AuthService/RefreshToken";
        let one = OneSession::new(&["admin"]);
        let (session_tokens, jwt) = one.sign_in();
        let known = [("tkl_pat_reader", Ok(api_token(&["notes:read"])))].into();
        let registry = ApiTokens::default();
        registry.register(Arc::new(FakeVerifier { known, ..Default::default() }));
        let layer = AuthLayer::new(session_tokens, crate::proxies::TrustedProxies::parse(&[]).unwrap())
            .with_api_tokens(registry, None)
            .with_origins(AllowedOrigins::new(["https://とくりー.ゆき.com"], false));
        let app = axum::Router::new()
            .fallback(|req: Request| async move {
                let who = match req.extensions().get::<AuthState>() {
                    Some(AuthState::Authenticated(ctx)) if ctx.is_session() => "session",
                    Some(AuthState::Authenticated(_)) => "token",
                    _ => "nobody",
                };
                let meta = req.extensions().get::<ClientMeta>().unwrap();
                format!("{who} web={} cookies={}", meta.is_web, meta.cookies)
            })
            .layer(axum::middleware::from_fn_with_state(layer, auth_middleware));
        let ask = |origins: &[&str], path: &str, bearer: Option<&str>| {
            let mut request = Request::post(path)
                .header("content-type", "application/json")
                .header("x-tokuly-client", "web")
                .header("cookie", "tokuly_rt=secret");
            for origin in origins {
                request = request.header("origin", *origin);
            }
            if let Some(bearer) = bearer {
                request = request.header("authorization", format!("Bearer {bearer}"));
            }
            let (app, request) = (app.clone(), request.body(axum::body::Body::empty()).unwrap());
            async move {
                let response = app.oneshot(request).await.unwrap();
                let reason =
                    response.headers().get(crate::error::REASON_HEADER).map(|r| r.to_str().unwrap().to_owned());
                let body = axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap();
                reason.unwrap_or_else(|| String::from_utf8(body.to_vec()).unwrap())
            }
        };
        const OWN: &str = "https://xn--y8j6b9ett.xn--w8j2f.com";
        // Tokuly's own page, and an app, which names no origin.
        for own in [&[OWN][..], &[]] {
            assert_eq!(ask(own, LIST_NOTES, Some(&jwt)).await, "session web=true cookies=tokuly_rt=secret");
            assert_eq!(ask(own, REFRESH, None).await, "nobody web=true cookies=tokuly_rt=secret");
        }
        for foreign in [&["https://xn--w8j2f.com"][..], &["null"], &[""], &[OWN, "https://evil.example"]] {
            // The session's own token, and the cookie that would start one.
            assert_eq!(ask(foreign, LIST_NOTES, Some(&jwt)).await, ORIGIN_NOT_ALLOWED, "{foreign:?}");
            assert_eq!(ask(foreign, REFRESH, None).await, ORIGIN_NOT_ALLOWED, "{foreign:?}");
            assert_eq!(ask(foreign, LIST_NOTES, None).await, "nobody web=false cookies=", "{foreign:?}");
            // The same request with an API token works, within what tokens may do.
            assert_eq!(
                ask(foreign, LIST_NOTES, Some("tkl_pat_reader")).await,
                "token web=false cookies=",
                "{foreign:?}"
            );
            assert_eq!(ask(foreign, REFRESH, Some("tkl_pat_reader")).await, "SESSION_REQUIRED", "{foreign:?}");
        }
    }

    #[tokio::test]
    async fn every_request_made_with_a_token_is_reported_to_its_verifier() {
        let token = api_token(&["notes:read"]);
        let app = TokenApp::new([("tkl_pat_reader", Ok(token.clone()))]);
        app.unary(LIST_NOTES, Some("tkl_pat_reader")).await;
        app.unary("/tokuly.notes.v1.NoteService/GetNoteThread", Some("tkl_pat_reader")).await;
        app.unary(CREATE_NOTE, Some("tkl_pat_reader")).await;
        let calls = app.verifier.calls(3).await;
        let mut seen: Vec<(String, Option<String>)> =
            calls.iter().map(|(_, call)| (call.procedure.clone(), call.error.clone())).collect();
        seen.sort();
        assert_eq!(
            seen,
            [
                ("tokuly.notes.v1.NoteService/CreateNote".to_owned(), Some("INSUFFICIENT_SCOPE".to_owned())),
                ("tokuly.notes.v1.NoteService/GetNote".to_owned(), None),
                ("tokuly.notes.v1.NoteService/GetNoteThread".to_owned(), Some("THING_NOT_FOUND".to_owned())),
            ]
        );
        assert!(calls.iter().all(|(id, call)| *id == token.id && call.user_agent == "curl/8"));
    }

    #[tokio::test]
    async fn an_rpc_nobody_classified_is_closed_to_tokens() {
        let app = TokenApp::new([("tkl_pat_all", Ok(api_token(&["notes:write", "live:write", "wallet:write"])))]);
        // Names a prefix rule would have waved through as reads, and a service that does not exist.
        for path in [
            "/tokuly.notes.v1.NoteService/BatchDeleteNotes",
            "/tokuly.wallet.v1.WalletService/CheckoutCart",
            "/tokuly.live.v1.LiveService/GetStreamKey",
        ] {
            let (status, reason, _) = app.unary(path, Some("tkl_pat_all")).await;
            assert_eq!((status, reason.as_str()), (403, "TOKEN_NOT_ALLOWED"), "{path}");
        }
        assert_eq!(app.handled.load(Ordering::SeqCst), 0);
    }

    #[tokio::test]
    async fn an_rpc_that_needs_several_scopes_names_the_one_that_is_missing() {
        let app = TokenApp::new([
            ("tkl_pat_feed", Ok(api_token(&["feed:read"]))),
            ("tkl_pat_both", Ok(api_token(&["feed:read", "geo:read"]))),
        ]);
        let (parts, _) =
            app.call("/tokuly.feed.v1.MapStoryService/ListMapStories", Some("tkl_pat_feed"), "application/json").await;
        assert_eq!(
            (parts.status.as_u16(), parts.headers[crate::error::REASON_HEADER].to_str().unwrap()),
            (403, "INSUFFICIENT_SCOPE")
        );
        assert_eq!(parts.headers["x-tokuly-scope"], "geo:read");
        assert_eq!(app.unary("/tokuly.feed.v1.MapStoryService/ListMapStories", Some("tkl_pat_both")).await.0, 200);
        assert_eq!(app.unary("/tokuly.feed.v1.NewsService/ListNews", Some("tkl_pat_feed")).await.0, 200);
    }

    /// Reads a streaming response until it ends; `None` if it is still open after `patience`.
    async fn stream_ends_within(mut body: axum::body::BodyDataStream, patience: Duration) -> Option<Vec<bytes::Bytes>> {
        let mut received = Vec::new();
        let read = async {
            while let Some(Ok(chunk)) = body.next().await {
                received.push(chunk);
            }
        };
        tokio::time::timeout(patience, read).await.ok().map(|()| received)
    }

    #[tokio::test]
    async fn a_stream_ends_when_its_token_is_revoked_or_expires() {
        use tower::ServiceExt as _;

        let expiring = ApiToken {
            expires_at: Some(Utc::now() + chrono::Duration::milliseconds(300)),
            ..api_token(&["media:read"])
        };
        let verifier = Arc::new(FakeVerifier {
            known: [("tkl_pat_stream", Ok(api_token(&["media:read"]))), ("tkl_pat_expiring", Ok(expiring))]
                .into_iter()
                .collect(),
            ..Default::default()
        });
        let registry = ApiTokens::default();
        registry.register(verifier.clone());
        let layer = AuthLayer::new(tokens(), crate::proxies::TrustedProxies::parse(&[]).unwrap())
            .with_api_tokens(registry, None)
            .with_stream_recheck(Duration::from_millis(50));
        let app = TokenApp::with_layer(layer, verifier.clone());
        let open = |bearer: String| {
            let router = app.router.clone();
            async move {
                let request = http::Request::builder()
                    .method("POST")
                    .uri("/tokuly.media.v1.MediaService/WatchAsset")
                    .header("content-type", "application/connect+json");
                let request = request
                    .header("authorization", format!("Bearer {bearer}"))
                    .body(axum::body::Body::empty())
                    .unwrap();
                router.oneshot(request).await.unwrap().into_body().into_data_stream()
            }
        };

        // While the token is good the stream stays open through many re-checks.
        let stream = open("tkl_pat_stream".to_owned()).await;
        assert!(stream_ends_within(stream, Duration::from_millis(400)).await.is_none());
        // Revoked while a stream is open, or its account held until it confirms
        // its address: the stream ends at the next check.
        for rejection in [TokenRejection::Revoked, TokenRejection::Unverified] {
            verifier.turned_down.lock().clear();
            let stream = open("tkl_pat_stream".to_owned()).await;
            verifier.turned_down.lock().insert("tkl_pat_stream".to_owned(), rejection);
            assert_eq!(
                stream_ends_within(stream, Duration::from_secs(5)).await.expect("the stream was cut off"),
                ["first"]
            );
        }
        // A token that runs out mid-stream ends it too, without the verifier having to say so.
        let stream = open("tkl_pat_expiring".to_owned()).await;
        assert!(stream_ends_within(stream, Duration::from_secs(5)).await.is_some());
    }

    /// Opens a stream with `one`'s session, makes a change to it, and says
    /// whether the stream was cut off.
    async fn stream_ends_after(one: &Arc<OneSession>, path: &'static str, change: impl FnOnce(&OneSession)) -> bool {
        use tower::ServiceExt as _;

        let (session_tokens, jwt) = one.sign_in();
        let layer = AuthLayer::new(session_tokens, crate::proxies::TrustedProxies::parse(&[]).unwrap())
            .with_stream_recheck(Duration::from_millis(50));
        let app = TokenApp::with_layer(layer, Arc::default());
        let request = http::Request::post(path)
            .header("content-type", "application/connect+json")
            .header("authorization", format!("Bearer {jwt}"))
            .body(axum::body::Body::empty())
            .unwrap();
        let response = app.router.clone().oneshot(request).await.unwrap();
        assert_eq!(response.status(), http::StatusCode::OK);
        change(one);
        let ended = stream_ends_within(response.into_body().into_data_stream(), Duration::from_millis(500)).await;
        assert!(ended.as_ref().is_none_or(|received| received == &["first"]));
        ended.is_some()
    }

    #[tokio::test]
    async fn a_sessions_stream_ends_once_a_request_like_it_would_be_refused() {
        const WATCH: &str = "/tokuly.media.v1.MediaService/WatchAsset";
        let staff = || OneSession::new(&["moderator"]);
        assert!(!stream_ends_after(&staff(), WATCH, |_| {}).await, "open while nothing changes");
        let gained = |one: &OneSession| one.account.lock().roles.push("staff".to_owned());
        assert!(!stream_ends_after(&staff(), WATCH, gained).await, "a role more takes nothing away");

        assert!(stream_ends_after(&staff(), WATCH, |one| one.revoked.store(true, Ordering::SeqCst)).await);
        assert!(stream_ends_after(&staff(), WATCH, |one| one.account.lock().roles.clear()).await);
        assert!(stream_ends_after(&staff(), WATCH, |one| one.account.lock().unverified = true).await);
        let young = |one: &OneSession| one.account.lock().young_until = Some(Utc::now() + chrono::Duration::days(1));
        assert!(stream_ends_after(&staff(), WATCH, young).await);
        // Nothing left to decide by.
        assert!(stream_ends_after(&staff(), WATCH, |one| one.down.store(true, Ordering::SeqCst)).await);
        // One that a held account may have goes on.
        let member = OneSession::new(&[]);
        assert!(!stream_ends_after(&member, "/tokuly.identity.v1.AuthService/WatchAsset", young).await);
    }
}
