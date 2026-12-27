//! OAuth 2.1 for applications, on `oauth-as`: the library holds the
//! protocol (RFC 6749, PKCE RFC 7636, revocation RFC 7009, metadata RFC 8414,
//! the device flow RFC 8628, `iss` RFC 9207), [`crate::oauth_store`] its
//! records. What is Tokuly's is here and in `oauth_http.rs`:
//!
//! - **Clients are applications.** The library asks for a client and gets
//!   the application as it is now (`dev_apps`): disabled, or its owner
//!   suspended, and it is unknown. Its secret is checked against our keyed
//!   hashes ([`ClientSecrets`]); `x:write` lets it ask for `x:read` too.
//! - **The person's side**: the consent screen and the device page (over
//!   RPC, `consent_svc.rs`) validate through the library and record what was
//!   granted as the library's consent (`dev_oauth_consents`), with a notice
//!   the first time. The session that approved is kept beside the code or
//!   the device code (`dev_oauth_approvals`): the code is worth nothing once
//!   that session is revoked.
//! - **Withdrawal and the API token verifier**: withdrawing an application,
//!   deleting it or an account, and `tokuly sessions revoke-all` go through
//!   the store's revocations, and every access token they remove has its
//!   cached verdict dropped at once (`verify.rs`).
use std::{
    borrow::Cow,
    sync::{Arc, Weak},
    time::{Duration, SystemTime},
};

use chrono::Utc;
use oauth_as::{
    AuthorizationRequest as LibraryRequest, Client, ClientAuth, ClientId, DeviceGrant, DeviceGrantState, ErrorCode,
    GrantType, SecretHash, SecretVerifier,
    authorization::{
        AuthorizationCodeRecord, AuthorizationError, AuthorizationErrorRedirect, ValidatedAuthorizationRequest,
    },
    consent::ConsentRecord,
    device::normalize_user_code,
    http::{AuthorizationService, ServiceBuilder},
    scope::ScopeSet,
    server::{AuthorizationServer, ServerConfig, UserApproval},
    store::{RevocationWindow, Storage, StorageError},
};
use tokuly_core::{
    api_tokens::{Ended, Scopes},
    events,
    host::Host,
    keys::{Keys, secure_eq},
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::dev::{AuthorizationRequest, Consent};

use crate::{
    Dev, DevConfig, DevInner,
    apps::AppRow,
    events::AccessEnded,
    mini_app_consents::{Opened, SIGN_IN_SCOPE},
    oauth_store::{ConsentKind, OAuthStore, Removed},
    scopes,
    secrets::{self, SecretKind},
};

/// The scheme of a client's stored secret: our keyed hashes, comma separated.
const SECRET_SCHEME: &str = "tokuly-keyed";

/// Everything the person behind a consent (table alias `$c`) allows its
/// application, as an array: on the consent screen and inside the mini app.
macro_rules! allowed_scopes {
    ($c:literal) => {
        concat!(
            "ARRAY(SELECT DISTINCT unnest(string_to_array(a.record->>'scope', ' ')) FROM dev_oauth_consents a WHERE a.client_id = ",
            $c,
            ".client_id AND a.subject = ",
            $c,
            ".subject ORDER BY 1)"
        )
    };
}
pub(crate) use allowed_scopes;

pub(crate) type Server = AuthorizationServer<TokulyStore>;
pub(crate) type Service = AuthorizationService<TokulyStore, oauth_as::server::SystemClock>;

/// The authorization server, its HTTP service and its store.
pub(crate) struct OAuth {
    /// What the consent screen, the device page and the metadata document use.
    pub server: Arc<Server>,
    /// The token and device authorization endpoints.
    pub service: Service,
    /// The revocation endpoint: an application that gives a token back.
    pub revocation: Service,
    /// The token endpoint for what came from a consent inside the mini app,
    /// and inside its draft.
    mini_app: MiniAppTokens,
    mini_app_draft: MiniAppTokens,
    pub store: OAuthStore,
}

struct MiniAppTokens {
    service: Service,
    /// For the page of a public client: no refresh token comes with the
    /// access token. The page has nowhere to keep one (RFC 10017, 6.3.2.3) and
    /// asks the bridge again.
    without_refresh: Service,
}

impl OAuth {
    /// The token endpoint for what was issued from a consent of `kind`.
    pub(crate) fn tokens_of(&self, kind: ConsentKind, public_client: bool) -> &Service {
        let of_mini_app = match kind {
            ConsentKind::Screen => return &self.service,
            ConsentKind::MiniApp => &self.mini_app,
            ConsentKind::MiniAppDraft => &self.mini_app_draft,
        };
        if public_client { &of_mini_app.without_refresh } else { &of_mini_app.service }
    }

    pub(crate) fn new(dev: Weak<DevInner>, core: &Core, cfg: &DevConfig) -> anyhow::Result<Self> {
        let store = OAuthStore::new(core.db.clone(), core.keys.clone());
        // Every server is built here and only here. Every hook, verifier or
        // setting one of them gets (an event sink, a rate limiter, a grant
        // of a feature) is added to this builder, so that they cannot
        // diverge: the token endpoint and the consent screen must be the
        // same server but for what is set below.
        let server_over = |kind: ConsentKind, config: ServerConfig, family_ends: FamilyEnds| {
            AuthorizationServer::new(config, TokulyStore { store: store.of(kind), dev: dev.clone(), family_ends })
                .with_secret_verifier(Box::new(ClientSecrets(core.keys.clone())))
        };
        let config = server_config(core, cfg);
        // The library's HTTP service serves every endpoint the metadata
        // advertises, and refuses to start when one is not under the issuer:
        // the authorization endpoint, the web app's consent screen, is not.
        // So the service runs over a second server, identical but for that
        // endpoint, over the same store; only the token, revocation and
        // device authorization paths are ever routed to it.
        let mut wire = config.clone();
        wire.authorization_endpoint = None;
        let service_over = |kind: ConsentKind, config: ServerConfig, family_ends: FamilyEnds| {
            ServiceBuilder::new(Arc::new(server_over(kind, config, family_ends)))
                .build()
                .map_err(|e| anyhow::anyhow!("the OAuth service: {e}"))
        };
        let mut without_refresh = wire.clone();
        without_refresh.issue_refresh_tokens = false;
        let mini_app = |kind: ConsentKind| -> anyhow::Result<MiniAppTokens> {
            Ok(MiniAppTokens {
                service: service_over(kind, wire.clone(), FamilyEnds::Replayed)?,
                without_refresh: service_over(kind, without_refresh.clone(), FamilyEnds::Replayed)?,
            })
        };
        Ok(Self {
            service: service_over(ConsentKind::Screen, wire.clone(), FamilyEnds::Replayed)?,
            revocation: service_over(ConsentKind::Screen, wire.clone(), FamilyEnds::GivenBack)?,
            mini_app: mini_app(ConsentKind::MiniApp)?,
            mini_app_draft: mini_app(ConsentKind::MiniAppDraft)?,
            server: Arc::new(server_over(ConsentKind::Screen, config, FamilyEnds::Replayed)),
            store,
        })
    }
}

/// The issuer identifier: the API's public base URL.
pub(crate) fn issuer(core: &Core) -> String {
    format!("{}{}", core.cfg.public_url(), core.cfg.api_path_prefix())
}

fn server_config(core: &Core, cfg: &DevConfig) -> ServerConfig {
    let issuer = issuer(core);
    let mut config = ServerConfig::new(issuer.clone(), core.web_url(&tokuly_core::pages::DEVICE));
    // The consent screen and the device page are the web app's.
    config.authorization_endpoint = Some(core.web_url(&tokuly_core::pages::OAUTH_AUTHORIZE));
    config.token_endpoint = Some(format!("{issuer}/oauth/token"));
    config.revocation_endpoint = Some(format!("{issuer}/oauth/revoke"));
    config.device_authorization_endpoint = Some(format!("{issuer}/oauth/device_authorization"));
    // RFC 7662, for a mini app's server to learn who signed in (`oauth_http.rs` answers only
    // a client's own `miniapp:account` tokens, with the person's ID for that mini app).
    config.introspection_endpoint = Some(format!("{issuer}/oauth/introspect"));
    config.scopes_supported = Some(scopes::catalogue().into_iter().map(|scope| scope.scope).collect());
    config.service_documentation = Some(core.web_url(&tokuly_core::pages::DEVELOPERS));
    // The device page fills the code in from the link (it is shown, then confirmed).
    config.include_verification_uri_complete = true;
    config.authorization_code_ttl = Duration::from_secs(cfg.auth_code_seconds);
    config.device_code_ttl = Duration::from_secs(cfg.device_code_seconds);
    config.poll_interval = Duration::from_secs(cfg.device_poll_seconds);
    config.access_token_ttl = Duration::from_secs(cfg.access_token_seconds.max(1) as u64);
    config.refresh_token_ttl = Some(Duration::from_secs(cfg.refresh_token_days.max(1) as u64 * 86_400));
    // No grace for a refresh token presented twice (RFC 9700 section 4.14.2):
    // of parallel refreshes one wins, and a used token sent again revokes
    // the family. Applications refresh one at a time (the developer docs say so).
    config.refresh_retry_window = Duration::ZERO;
    config
}

// ───────────────────────────── the store, as the library sees it ─────────────────────────────

/// [`OAuthStore`] with the applications as clients, and the API token
/// verifier told about every access token a revocation removes.
pub(crate) struct TokulyStore {
    store: OAuthStore,
    dev: Weak<DevInner>,
    family_ends: FamilyEnds,
}

/// Why the library ends a family of tokens, or an access token that has none:
/// it says only that it does, and each endpoint has one reason to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum FamilyEnds {
    /// At the token endpoint: a refresh token or a code came a second time
    /// (RFC 9700 section 4.14.2), so somebody else holds it.
    Replayed,
    /// At the revocation endpoint: its application is done with it.
    GivenBack,
}

impl TokulyStore {
    fn dev(&self) -> Result<Dev, StorageError> {
        self.dev.upgrade().map(Dev).ok_or_else(|| StorageError::new("the developer platform is shutting down"))
    }

    async fn forget(&self, removed: &Removed) -> Result<(), StorageError> {
        self.dev()?.forget_tokens(&removed.access_tokens).await;
        Ok(())
    }
}

impl Storage for TokulyStore {
    async fn get_client(&self, client_id: &ClientId) -> Result<Option<Arc<Client>>, StorageError> {
        let Ok(app_id) = Uuid::parse_str(client_id.as_str()) else { return Ok(None) };
        let dev = self.dev()?;
        let app = dev.find_app(app_id).await.map_err(|e| StorageError::new(e.to_string()))?;
        // Disabled, or its owner suspended: the same answer as for an ID nobody registered.
        let Some(app) = app.filter(|app| app.is_usable(&dev.identity)) else { return Ok(None) };
        let mut db = dev.core.db.acquire().await.map_err(|e| StorageError::new(e.to_string()))?;
        let asked = dev.asked_scopes(&mut db, app.id, &app.scopes, self.store.kind()).await;
        let asked = asked.map_err(|e| StorageError::new(e.to_string()))?;
        Ok(Some(Arc::new(client_of(&app, &asked))))
    }

    async fn delete_client(&self, client_id: &ClientId, window: RevocationWindow) -> Result<bool, StorageError> {
        let removed = self.store.remove_client(client_id.as_str(), window).await?;
        self.forget(&removed).await?;
        Ok(removed.existed)
    }

    async fn delete_token(&self, access_token: &str) -> Result<(), StorageError> {
        match self.family_ends {
            FamilyEnds::Replayed => self.store.end_replayed_token(access_token).await?,
            FamilyEnds::GivenBack => self.store.delete_token(access_token).await?,
        }
        let hashes = self.dev()?.core.keys.token_hashes(access_token);
        self.forget(&Removed { access_tokens: hashes, ..Default::default() }).await
    }

    async fn revoke_token_family(&self, family_id: &str, window: RevocationWindow) -> Result<u64, StorageError> {
        let removed = match self.family_ends {
            FamilyEnds::Replayed => self.store.revoke_replayed_family(family_id, window).await?,
            FamilyEnds::GivenBack => self.store.revoke_family(family_id, window).await?,
        };
        self.forget(&removed).await?;
        Ok(removed.records)
    }

    async fn revoke_consent(&self, consent_id: &str, window: RevocationWindow) -> Result<u64, StorageError> {
        let removed = self.store.withdraw(consent_id, window).await?;
        self.forget(&removed).await?;
        Ok(removed.records)
    }

    oauth_as::delegate_storage! {
        to store;
        put_client, compare_and_swap_client,
        put_device_grant, get_device_grant, find_device_grant_by_user_code,
        take_device_grant, compare_and_swap_device_grant,
        put_authorization_code, compare_and_swap_authorization_code, take_authorization_code,
        put_token, get_token,
        put_refresh_token, get_refresh_token, take_refresh_token, rotate_refresh_token,
        put_consent, compare_and_swap_consent, get_consent, find_consent, consents_for_subject,
        sweep_expired,
    }
}

/// An application as the OAuth client that asks for `asked`.
fn client_of(app: &AppRow, asked: &[String]) -> Client {
    let auth = if app.confidential {
        // The current secret, and the previous one while it is still honoured.
        let previous = app.previous_secret_expires_at.is_some_and(|at| at > Utc::now());
        let hashes: Vec<&str> = app
            .secret_hash
            .iter()
            .chain(app.previous_secret_hash.iter().filter(|_| previous))
            .map(String::as_str)
            .collect();
        ClientAuth::ConfidentialSecretHash { hash: SecretHash::custom(SECRET_SCHEME, hashes.join(",")) }
    } else {
        ClientAuth::Public
    };
    let mut grant_types = vec![GrantType::AuthorizationCode, GrantType::RefreshToken];
    // The flow where approval happens away from the client is what phishing
    // uses; an application gets it only by asking at registration.
    if app.device_flow {
        grant_types.push(GrantType::DeviceCode);
    }
    Client {
        client_id: ClientId::new(app.id.to_string()),
        auth,
        grant_types,
        redirect_uris: app.redirect_uris.iter().flat_map(|uri| redirect_uri_variants(uri)).collect(),
        // `x:write` covers `x:read`, so who asks for the first may ask for the second.
        allowed_scopes: scope_set(&scopes::with_implied(asked)),
        default_scopes: scope_set(asked),
        name: Some(app.name.clone()),
        registration: None,
    }
}

/// Where a redirect address leads, as the consent screen names it: another
/// site's host, or the scheme of an app's own address.
pub(crate) fn leads_to(redirect_uri: &str) -> String {
    let Ok(url) = url::Url::parse(redirect_uri) else { return String::new() };
    Host::of(&url).map_or_else(|| url.scheme().to_owned(), |host| host.shown())
}

/// A registered redirect URI as the library compares it. RFC 8252 section
/// 7.3 leaves the port of a loopback redirect free; the library applies that
/// to loopback URIs registered with a port (any port then matches any
/// other), and ours may be registered without one, so such a URI also gets
/// a stand-in port.
fn redirect_uri_variants(uri: &str) -> Vec<String> {
    let portless = ["http://127.0.0.1", "http://[::1]"].into_iter().find_map(|host| {
        let rest = uri.strip_prefix(host)?;
        (rest.is_empty() || rest.starts_with('/') || rest.starts_with('?')).then_some((host, rest))
    });
    match portless {
        Some((host, rest)) => vec![uri.to_owned(), format!("{host}:1{rest}")],
        None => vec![uri.to_owned()],
    }
}

/// Scopes as the library holds them. Ours are all valid RFC 6749 tokens;
/// one that were not would be left out rather than fail the client.
pub(crate) fn scope_set(scopes: &[String]) -> ScopeSet {
    ScopeSet::from_tokens(scopes.iter().filter(|scope| ScopeSet::parse(scope).is_ok()))
        .unwrap_or_else(|_| ScopeSet::empty())
}

/// Which of the scopes `asked` an application registered for `registered` may
/// not ask for, for its developer: the library says only that there is one.
fn beyond_registration(registered: &[String], asked: &str) -> Option<String> {
    let asked = ScopeSet::parse(asked).ok()?;
    let extra: Vec<&str> =
        asked.iter().map(|scope| scope.as_str()).filter(|scope| !scopes::includes(registered, scope)).collect();
    (!extra.is_empty()).then(|| format!("the application is not registered for: {}", extra.join(" ")))
}

/// A store failure as ours.
pub(crate) fn storage(error: StorageError) -> AppError {
    AppError::internal(anyhow::anyhow!(error))
}

/// The library's scopes as ours.
pub(crate) fn scopes_of(scope: &ScopeSet) -> Scopes {
    Scopes::new(scope.iter().map(|scope| scope.as_str().to_owned()))
}

/// Checks a presented client secret against our keyed hashes of the
/// application's secrets, under the current and the previous TOKULY_SECRET.
struct ClientSecrets(Keys);

impl SecretVerifier for ClientSecrets {
    fn verify(&self, stored: &SecretHash, presented: &str) -> bool {
        if stored.scheme() != SECRET_SCHEME || !secrets::is(presented, SecretKind::ClientSecret) {
            return false;
        }
        let presented = self.0.token_hashes(presented);
        stored
            .encoded()
            .split(',')
            .filter(|hash| !hash.is_empty())
            .any(|hash| presented.iter().any(|candidate| secure_eq(hash.as_bytes(), candidate.as_bytes())))
    }
}

// ───────────────────────────── the consent screen ─────────────────────────────

/// An authorization request whose client and redirect URI are genuine, so
/// its outcome — good or bad — may be sent back to the application.
pub(crate) struct CheckedRequest {
    pub app: AppRow,
    /// What to ask the user, or the error to redirect with.
    outcome: Result<ValidatedAuthorizationRequest, AuthorizationErrorRedirect>,
}

impl CheckedRequest {
    pub(crate) fn validated(&self) -> Result<&ValidatedAuthorizationRequest, &AuthorizationErrorRedirect> {
        self.outcome.as_ref()
    }

    /// The redirect that tells the application its request was refused by the user.
    pub(crate) fn denied_redirect(&self) -> String {
        match &self.outcome {
            Ok(validated) => validated.denied().location(),
            Err(error) => error.location(),
        }
    }
}

/// The library's form of our RPC's authorization request.
fn library_request(request: &AuthorizationRequest) -> LibraryRequest<'_> {
    fn given(value: &str) -> Option<Cow<'_, str>> {
        (!value.is_empty()).then_some(Cow::Borrowed(value))
    }
    let mut library = LibraryRequest::default();
    library.response_type = given(&request.response_type);
    library.client_id = given(&request.client_id);
    library.redirect_uri = given(&request.redirect_uri);
    library.scope = given(&request.scope);
    library.state = given(&request.state);
    library.code_challenge = given(&request.code_challenge);
    library.code_challenge_method = given(&request.code_challenge_method);
    library
}

impl Dev {
    pub(crate) fn oauth_store(&self) -> &OAuthStore {
        &self.oauth().store
    }

    /// How long a revocation's barrier stands: as long as anything it
    /// removed could have lived.
    pub(crate) fn revocation_window(&self) -> RevocationWindow {
        let now = SystemTime::now();
        let longest = Duration::from_secs((self.cfg.refresh_token_days.max(1) as u64) * 86_400)
            .max(Duration::from_secs(self.cfg.access_token_seconds.max(1) as u64));
        RevocationWindow { recorded_at: now, until: now + longest }
    }

    /// Checks an authorization request. Fails — to be shown to the user,
    /// never redirected — when the client or the redirect URI is not
    /// genuine; every other defect is in the result's outcome.
    pub(crate) async fn check_authorization_request(
        &self,
        request: &AuthorizationRequest,
    ) -> AppResult<CheckedRequest> {
        let app = match Uuid::parse_str(&request.client_id) {
            Ok(app_id) => self.find_app(app_id).await?,
            Err(_) => None,
        }
        .filter(|app| app.is_usable(&self.identity))
        .or_not_found("CLIENT_NOT_FOUND", "unknown client_id")?;
        let outcome = match self.oauth().server.validate_authorization_request(&library_request(request)).await {
            Ok(validated) => Ok(validated),
            Err(AuthorizationError::Redirect(mut redirect)) => {
                if redirect.error.error == ErrorCode::InvalidScope
                    && let Some(description) = beyond_registration(&app.scopes, &request.scope)
                {
                    redirect.error.error_description = Some(description.into());
                }
                Err(redirect)
            }
            // The client is known, so what cannot be redirected is the redirect URI.
            Err(AuthorizationError::Direct(error)) => bail!(
                invalid,
                "REDIRECT_URI_MISMATCH",
                "{}",
                error.error_description.as_deref().unwrap_or("redirect_uri is not registered for this application")
            ),
        };
        Ok(CheckedRequest { app, outcome })
    }

    /// Refuses a redirect address the application did not register, for whatever else sends a person back to
    /// it: the consent screen's own check of the client and the address, which looks at both before anything
    /// else of a request (RFC 6749 section 4.1.2.1), so nothing else needs to be in it.
    pub(crate) async fn check_redirect(&self, app_id: Uuid, redirect_uri: &str) -> AppResult<()> {
        let request = AuthorizationRequest {
            client_id: app_id.to_string(),
            redirect_uri: redirect_uri.to_owned(),
            ..Default::default()
        };
        self.check_authorization_request(&request).await.map(|_| ())
    }

    /// What the consent screen shows for a request of `scopes` by `app`.
    pub(crate) async fn consent(
        &self,
        app: &AppRow,
        scopes: &Scopes,
        user_id: Uuid,
        redirect_uri: Option<&str>,
    ) -> AppResult<Consent> {
        let owner = tokuly_identity::summary(&self.core, app.owner_id).await?;
        let granted = self.remembered_consent(app.id, user_id).await?;
        Ok(Consent {
            app: app.to_public(owner).into(),
            scopes: scopes::describe(scopes.as_slice()),
            already_granted: granted.is_some_and(|granted| scopes_of(&granted.scope).covers(scopes)),
            redirect_host: redirect_uri.map(leads_to).unwrap_or_default(),
            ..Default::default()
        })
    }

    /// What `user_id` has let `app` do so far, if anything.
    async fn remembered_consent(&self, app_id: Uuid, user_id: Uuid) -> AppResult<Option<Arc<ConsentRecord>>> {
        let client_id = ClientId::new(app_id.to_string());
        self.oauth().server.remembered_consent(&client_id, &user_id.to_string()).await.map_err(storage)
    }

    /// Records that `user_id` lets `app` act with `scopes`: the library's
    /// consent, widened when there is one. Tells the user when the
    /// application is new to them (once, however many approvals race).
    async fn grant(&self, app: &AppRow, user_id: Uuid, scopes: &Scopes) -> AppResult<()> {
        let client_id = ClientId::new(app.id.to_string());
        self.oauth()
            .server
            .record_consent(&client_id, &user_id.to_string(), &scope_set(scopes.as_slice()), &[], None)
            .await
            .map_err(storage)?;
        self.announce_consent(app, user_id, scopes.as_slice()).await
    }

    /// Tells `user_id` that they allowed `app` `scopes`: the first time,
    /// wherever they allowed it.
    pub(crate) async fn announce_consent(&self, app: &AppRow, user_id: Uuid, scopes: &[String]) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let first = sqlx::query(
            "WITH held AS (SELECT consent_id, noticed_at FROM dev_oauth_consents
                           WHERE client_id = $1 AND subject = $2 ORDER BY consent_id FOR UPDATE)
             UPDATE dev_oauth_consents c SET noticed_at = now() FROM held
             WHERE c.consent_id = held.consent_id AND NOT EXISTS (SELECT 1 FROM held WHERE noticed_at IS NOT NULL)",
        )
        .bind(app.id.to_string())
        .bind(user_id.to_string())
        .execute(&mut *tx)
        .await?
        .rows_affected()
            > 0;
        if first {
            let notice = NotificationRequest::new(
                user_id,
                "dev.app_authorized",
                Localized::new("アプリにアクセスを許可したよ", "You gave an app access"),
                Localized::new(
                    format!("「{}」があなたのアカウントにアクセスできるよ。設定からいつでも取り消せるよ。", app.name),
                    format!(
                        "\"{}\" can now access your account. You can withdraw this in settings at any time.",
                        app.name
                    ),
                ),
                tokuly_core::pages::DEVELOPERS_AUTHORIZED,
            )
            .data(serde_json::json!({ "app_id": app.id, "scopes": scopes }));
            outbound::notify(&mut *tx, &notice).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// The user approved: records the grant and returns the redirect that
    /// carries the code.
    pub(crate) async fn approve_authorization(
        &self,
        user_id: Uuid,
        session_id: Uuid,
        checked: &CheckedRequest,
    ) -> AppResult<String> {
        let validated = match &checked.outcome {
            Ok(validated) => validated,
            Err(error) => bail!(invalid, "AUTHORIZATION_REQUEST_INVALID", "{}", error.error.error.as_str()),
        };
        self.grant(&checked.app, user_id, &scopes_of(&validated.scope)).await?;
        let mut response = self
            .oauth()
            .server
            .issue_authorization_code(UserApproval::granted(validated, user_id.to_string()))
            .await
            .map_err(|_| AppError::unavailable("AUTHORIZATION_FAILED", "the authorization could not be completed"))?;
        self.record_approval(&response.code, session_id, Duration::from_secs(self.cfg.auth_code_seconds)).await?;
        response.code = secrets::wrap(SecretKind::Code, &response.code)
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("oauth-as minted a code of another shape")))?;
        Ok(response.location(&validated.redirect_uri))
    }

    /// Notes the session that approved a code or a device.
    async fn record_approval(&self, credential: &str, session_id: Uuid, ttl: Duration) -> AppResult<()> {
        sqlx::query(
            "INSERT INTO dev_oauth_approvals (credential_hash, session_id, expires_at) VALUES ($1, $2, now() + $3)
             ON CONFLICT (credential_hash) DO UPDATE SET session_id = EXCLUDED.session_id, expires_at = EXCLUDED.expires_at",
        )
        .bind(self.core.keys.token_hash(credential))
        .bind(session_id)
        .bind(chrono::Duration::from_std(ttl).unwrap_or(chrono::Duration::hours(1)))
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// A one-time authorization code for the opened mini app: for
    /// `scopes` and the PKCE `code_challenge` (S256), redeemable once at the
    /// token endpoint within the lifetime of every such code. The session
    /// that asked stands behind it, as behind a consent screen's.
    pub(crate) async fn issue_bridge_code(
        &self,
        opened: &Opened,
        user_id: Uuid,
        session_id: Uuid,
        scopes: &[String],
        code_challenge: &str,
    ) -> AppResult<String> {
        let ttl = Duration::from_secs(self.cfg.auth_code_seconds);
        let code = hex::encode(rand::random::<[u8; 32]>());
        let now = SystemTime::now();
        let mut record = AuthorizationCodeRecord::new(
            code.clone(),
            ClientId::new(opened.app.id.to_string()),
            String::new(),
            scope_set(scopes),
            user_id.to_string(),
            code_challenge,
            now + ttl,
        );
        // Decided now; handed over by the bridge, never a redirect, so the token request names none.
        record.issued_at = now;
        record.redirect_uri_was_explicit = false;
        // The approving session first: no redemption may outrun it.
        self.record_approval(&code, session_id, ttl).await?;
        self.oauth().store.of(opened.kind()).put_authorization_code(record).await.map_err(storage)?;
        secrets::wrap(SecretKind::Code, &code)
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("an authorization code of another shape")))
    }

    /// Takes back a code that was just issued (its consent went meanwhile).
    pub(crate) async fn take_back_code(&self, framed: &str) -> AppResult<()> {
        let Some(code) = secrets::unwrap(SecretKind::Code, framed) else { return Ok(()) };
        self.oauth().store.take_authorization_code(code).await.map_err(storage)?;
        Ok(())
    }

    /// Whether the session that approved this code or device code has been
    /// revoked since (signed out everywhere, say).
    pub(crate) async fn approval_revoked(&self, credential: &str) -> AppResult<bool> {
        let session: Option<Uuid> =
            sqlx::query_scalar("SELECT session_id FROM dev_oauth_approvals WHERE credential_hash = ANY($1)")
                .bind(self.core.keys.token_hashes(credential))
                .fetch_optional(&self.core.db)
                .await?;
        match session {
            Some(session_id) => self.core.tokens.session_revoked(session_id).await,
            None => Ok(false),
        }
    }

    /// Whether `subject` (a user ID as the library holds it) is suspended or gone.
    pub(crate) async fn account_gone(&self, subject: &str) -> AppResult<bool> {
        let Ok(user_id) = Uuid::parse_str(subject) else { return Ok(true) };
        let active: Option<bool> =
            sqlx::query_scalar("SELECT banned_at IS NULL AND deleted_at IS NULL FROM users WHERE id = $1")
                .bind(user_id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(active != Some(true))
    }

    /// Whether `user_id` may act on Tokuly now: neither suspended nor gone,
    /// nor held for its age or until it confirms its address.
    pub(crate) async fn may_act(&self, user_id: Uuid) -> AppResult<bool> {
        let account: Option<(Option<chrono::NaiveDate>, String, bool)> = sqlx::query_as(
            "SELECT birthdate, time_zone, email_verified_at IS NOT NULL FROM users
             WHERE id = $1 AND banned_at IS NULL AND deleted_at IS NULL",
        )
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(account.is_some_and(|(birthdate, time_zone, confirmed)| {
            !self.identity.too_young(birthdate, &time_zone) && !self.identity.held_for_email(confirmed)
        }))
    }

    // ───────────────────────────── the device page ─────────────────────────────

    /// The waiting device a user code stands for. One answer for every code
    /// that cannot be answered: unknown, expired, answered already, or of an
    /// application that gave the device flow up.
    async fn pending_device(&self, user_id: Uuid, user_code: &str) -> AppResult<(DeviceGrant, AppRow)> {
        // The code space is small on purpose (people type it): guessing is slowed here.
        self.core.cache.rate_limit(&format!("dev-user-code:{user_id}"), 10, Duration::from_secs(300)).await?;
        let not_found =
            || AppError::not_found("DEVICE_CODE_INVALID", "this code is invalid, expired or already answered");
        let grant = self
            .oauth()
            .store
            .find_device_grant_by_user_code(&normalize_user_code(user_code))
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?
            .filter(|grant| grant.state == DeviceGrantState::Pending && grant.expires_at > SystemTime::now())
            .ok_or_else(not_found)?;
        let app = match Uuid::parse_str(grant.client_id.as_str()) {
            Ok(app_id) => self.find_app(app_id).await?,
            Err(_) => None,
        }
        .filter(|app| app.is_usable(&self.identity) && app.device_flow)
        .ok_or_else(not_found)?;
        Ok((grant, app))
    }

    /// What the device page shows for a user code.
    pub(crate) async fn device_consent(&self, user_id: Uuid, user_code: &str) -> AppResult<Consent> {
        let (grant, app) = self.pending_device(user_id, user_code).await?;
        self.consent(&app, &scopes_of(&grant.scope), user_id, None).await
    }

    /// The user's answer to a waiting device: approved by the session
    /// `approved_by`, or denied. The first answer stands: a second one — a
    /// double click, another tab — is told the code is spent.
    pub(crate) async fn answer_device(
        &self,
        user_id: Uuid,
        approved_by: Option<Uuid>,
        user_code: &str,
    ) -> AppResult<()> {
        let (grant, app) = self.pending_device(user_id, user_code).await?;
        let spent = |_| AppError::not_found("DEVICE_CODE_INVALID", "this code is invalid, expired or already answered");
        let Some(session_id) = approved_by else {
            return self.oauth().server.deny_device(user_code).await.map_err(spent);
        };
        // Before the answer, so that no poll can collect tokens the approving session does not stand behind.
        self.record_approval(&grant.device_code, session_id, Duration::from_secs(self.cfg.device_code_seconds)).await?;
        self.oauth().server.approve_device(user_code, user_id.to_string()).await.map_err(spent)?;
        self.grant(&app, user_id, &scopes_of(&grant.scope)).await
    }

    // ───────────────────────────── withdrawal ─────────────────────────────

    /// Ends a user's authorization of an application, on the consent screen
    /// and inside its mini app, with everything issued from it. `false` when
    /// there was none. That they withdrew it themselves is kept for a while:
    /// whoever handed something out to it asks ([`Dev::ended_credentials`]).
    pub(crate) async fn revoke_authorization(&self, app_id: Uuid, user_id: Uuid, how: Ended) -> AppResult<bool> {
        let (client_id, subject) = (app_id.to_string(), user_id.to_string());
        let mut tx = self.core.db.begin().await?;
        let removed = self
            .oauth()
            .store
            .withdraw_all(&mut tx, &client_id, &subject, self.revocation_window())
            .await
            .map_err(storage)?;
        // Of two withdrawals at once, the one that removed the consents tells.
        if removed.existed {
            if how == Ended::ByThem {
                sqlx::query("INSERT INTO dev_withdrawn_authorizations (authorization_id) SELECT unnest($1::uuid[])")
                    .bind(&removed.authorizations)
                    .execute(&mut *tx)
                    .await?;
            }
            let event = AccessEnded { user_id };
            events::emit(&mut *tx, "dev.authorization.revoked", Key::of("user", user_id), None, &event).await?;
        }
        tx.commit().await?;
        self.forget_tokens(&removed.access_tokens).await;
        Ok(removed.existed)
    }

    /// Forgets which authorizations their people withdrew: whoever handed
    /// something out to one asks within minutes.
    pub(crate) async fn purge_withdrawn_authorizations(&self) -> AppResult<u64> {
        let done =
            sqlx::query("DELETE FROM dev_withdrawn_authorizations WHERE withdrawn_at < now() - interval '30 days'")
                .execute(&self.core.db)
                .await?;
        Ok(done.rows_affected())
    }

    /// Everything an application was issued goes with it.
    pub(crate) async fn revoke_app_grants(&self, app_id: Uuid) -> AppResult<()> {
        let removed = self
            .oauth()
            .store
            .remove_client(&app_id.to_string(), self.revocation_window())
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        self.forget_tokens(&removed.access_tokens).await;
        Ok(())
    }

    /// Erases the OAuth tokens and codes of a deleted account.
    pub(crate) async fn remove_account_grants(&self, user_id: Uuid) -> AppResult<()> {
        let removed = self
            .oauth()
            .store
            .remove_subject(&user_id.to_string())
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        self.forget_tokens(&removed.access_tokens).await;
        Ok(())
    }

    /// Revokes every token whose grant was made by `made_before`
    /// (`tokuly sessions revoke-all`), and then every webhook an application
    /// made; returns how many records of tokens went. The applications ask
    /// again.
    pub(crate) async fn revoke_every_oauth_token(&self, made_before: Time) -> AppResult<u64> {
        let removed = self
            .oauth()
            .store
            .revoke_granted_before(made_before.into(), self.revocation_window())
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        self.forget_tokens(&removed.access_tokens).await;
        self.end_application_webhooks().await?;
        Ok(removed.records)
    }

    /// One step of an upgrade that SQL cannot do, after the migrations
    /// ([`OAuthStore::read_earlier_records`]).
    pub async fn read_earlier_oauth_records(&self) -> AppResult<()> {
        let read = self.oauth().store.read_earlier_records(SIGN_IN_SCOPE).await.map_err(storage)?;
        if read > 0 {
            tracing::info!(records = read, "OAuth tokens from before the consents of mini apps are read");
        }
        Ok(())
    }

    /// Removes what nobody can use any more.
    pub(crate) async fn purge_dead_oauth_tokens(&self) -> AppResult<u64> {
        let swept = self
            .oauth()
            .store
            .sweep_expired(SystemTime::now())
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        let approvals =
            sqlx::query("DELETE FROM dev_oauth_approvals WHERE expires_at < now()").execute(&self.core.db).await?;
        Ok(swept + approvals.rows_affected())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_consent_names_where_it_leads_and_shows_a_look_alike() {
        assert_eq!(leads_to("https://とくりー.ゆき.com/cb"), "とくりー.ゆき.com");
        assert_eq!(leads_to("https://xn--w8j2f.com/cb"), "ゆき.com");
        assert_eq!(leads_to("https://bаnk.example/cb"), "xn--bnk-6cd.example");
        assert_eq!(leads_to("app.example:/cb"), "app.example");
    }

    #[test]
    fn a_developer_reads_which_scope_was_not_registered() {
        let registered = ["chat:write".to_owned()];
        assert_eq!(beyond_registration(&registered, "chat:read chat:write"), None, "writing includes reading");
        assert_eq!(
            beyond_registration(&registered, "chat:read miniapp:account geo:read").unwrap(),
            "the application is not registered for: geo:read miniapp:account"
        );
        assert_eq!(beyond_registration(&registered, "not \"a scope"), None);
    }

    #[test]
    fn a_portless_loopback_redirect_takes_any_port() {
        assert_eq!(redirect_uri_variants("http://127.0.0.1/cb"), ["http://127.0.0.1/cb", "http://127.0.0.1:1/cb"]);
        assert_eq!(redirect_uri_variants("http://[::1]"), ["http://[::1]", "http://[::1]:1"]);
        for exact in
            ["http://127.0.0.1:3000/cb", "https://app.example/cb", "http://localhost/cb", "http://127.0.0.10/cb"]
        {
            assert_eq!(redirect_uri_variants(exact), [exact], "{exact}");
        }
    }

    #[test]
    fn client_secrets_are_checked_against_our_keyed_hashes() {
        let keys = Keys::new("a-secret-a-secret-a-secret-a-secret");
        let secret = secrets::generate(SecretKind::ClientSecret);
        let other = secrets::generate(SecretKind::ClientSecret);
        let stored =
            SecretHash::custom(SECRET_SCHEME, format!("{},{}", keys.token_hash(&other), keys.token_hash(&secret)));
        let verifier = ClientSecrets(keys.clone());
        assert!(verifier.verify(&stored, &secret), "the previous secret, while it is honoured");
        assert!(verifier.verify(&stored, &other));
        assert!(!verifier.verify(&stored, &secrets::generate(SecretKind::ClientSecret)));
        assert!(!verifier.verify(&SecretHash::custom(SECRET_SCHEME, ""), &secret), "no secret stored");
        assert!(!verifier.verify(&SecretHash::custom("other", keys.token_hash(&secret)), &secret));
        // Under the previous TOKULY_SECRET too.
        let rotated = ClientSecrets(
            Keys::new("b-secret-b-secret-b-secret-b-secret").with_previous("a-secret-a-secret-a-secret-a-secret"),
        );
        assert!(rotated.verify(&stored, &secret));
    }
}
