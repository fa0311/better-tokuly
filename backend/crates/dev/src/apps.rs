//! OAuth applications (`dev_apps`) and `AppService`, the developer's side.
use std::{collections::HashMap, time::Duration};

use chrono::Utc;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{AccessEnd, Left, Scopes},
    outbound,
    prelude::*,
};
use tokuly_identity::Identity;
use tokuly_proto::{
    common::{Image, SubjectType},
    dev::*,
};

use crate::{
    Dev, clean_name, clean_text,
    images::{ImageChange, app_icon_holder},
    lock_limit,
    mini_app_consents::queue_clearing,
    oauth::{allowed_scopes, storage},
    oauth_store::ConsentKind,
    scopes,
    secrets::{self, SecretKind},
};

const MAX_PAGE_SIZE: i64 = 100;
const MAX_URL_LEN: usize = 2000;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct AppRow {
    pub id: Uuid,
    pub owner_id: Uuid,
    pub name: String,
    pub description: String,
    pub icon: Option<serde_json::Value>,
    pub homepage_url: String,
    pub privacy_policy_url: String,
    pub redirect_uris: Vec<String>,
    pub scopes: Vec<String>,
    pub confidential: bool,
    pub device_flow: bool,
    pub secret_hash: Option<String>,
    pub secret_hint: String,
    pub previous_secret_hash: Option<String>,
    pub previous_secret_expires_at: Option<Time>,
    pub status: String,
    pub disabled_reason: String,
    pub created_at: Time,
    pub updated_at: Time,
    /// Whether the owner's account is in good standing: neither suspended nor gone.
    pub owner_active: bool,
    pub owner_birthdate: Option<chrono::NaiveDate>,
    pub owner_time_zone: String,
    pub owner_confirmed: bool,
}

/// `SELECT … FROM` the applications (`p`) as [`AppRow`]s, with their owner (`w`).
macro_rules! select_apps {
    () => {
        "SELECT p.id, p.owner_id, p.name, p.description, p.icon, p.homepage_url, p.privacy_policy_url, p.redirect_uris, p.scopes, p.confidential, p.device_flow, \
         p.secret_hash, p.secret_hint, p.previous_secret_hash, p.previous_secret_expires_at, p.status, p.disabled_reason, p.created_at, p.updated_at, \
         COALESCE(w.banned_at IS NULL AND w.deleted_at IS NULL, false) AS owner_active, \
         w.birthdate AS owner_birthdate, COALESCE(w.time_zone, 'UTC') AS owner_time_zone, \
         w.email_verified_at IS NOT NULL AS owner_confirmed \
         FROM dev_apps p LEFT JOIN users w ON w.id = p.owner_id"
    };
}
pub(crate) use select_apps;

fn image(icon: &Option<serde_json::Value>) -> Option<Image> {
    icon.as_ref().and_then(|json| serde_json::from_value(json.clone()).ok())
}

impl AppRow {
    /// Not taken down by moderation.
    pub(crate) fn is_active(&self) -> bool {
        self.status == "active"
    }

    /// Whether the application may be used at all: not taken down, and its
    /// owner neither suspended nor gone nor under the minimum age (until that
    /// birthday) nor held until it confirms its address. Everything users and
    /// clients see treats an application that is not usable as one that does
    /// not exist.
    pub(crate) fn is_usable(&self, identity: &Identity) -> bool {
        self.is_active()
            && self.owner_active
            && !identity.too_young(self.owner_birthdate, &self.owner_time_zone)
            && !identity.held_for_email(self.owner_confirmed)
    }

    /// `users`: [`Dev::users_of`].
    fn to_proto(&self, users: i64) -> App {
        App {
            id: self.id.to_string(),
            name: self.name.clone(),
            description: self.description.clone(),
            icon: image(&self.icon).into(),
            homepage_url: self.homepage_url.clone(),
            privacy_policy_url: self.privacy_policy_url.clone(),
            redirect_uris: self.redirect_uris.clone(),
            scopes: self.scopes.clone(),
            client_type: if self.confidential {
                AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL
            } else {
                AppClientType::APP_CLIENT_TYPE_PUBLIC
            }
            .into(),
            client_secret_hint: self.secret_hint.clone(),
            status: if self.is_active() { AppStatus::APP_STATUS_ACTIVE } else { AppStatus::APP_STATUS_DISABLED }.into(),
            disabled_reason: self.disabled_reason.clone(),
            user_count: users.min(i32::MAX as i64) as i32,
            created_at: ts(self.created_at),
            updated_at: ts(self.updated_at),
            previous_secret_expires_at: opt_ts(self.previous_secret_expires_at.filter(|at| *at > Utc::now())),
            device_flow: self.device_flow,
            ..Default::default()
        }
    }

    /// `users`: [`Dev::users_of`].
    pub(crate) fn to_public(&self, owner: tokuly_proto::common::UserSummary, users: i64) -> PublicApp {
        PublicApp {
            id: self.id.to_string(),
            name: self.name.clone(),
            description: self.description.clone(),
            icon: image(&self.icon).into(),
            homepage_url: self.homepage_url.clone(),
            privacy_policy_url: self.privacy_policy_url.clone(),
            owner: owner.into(),
            created_at: ts(self.created_at),
            user_count: users.min(i32::MAX as i64) as i32,
            ..Default::default()
        }
    }
}

/// An `https` URL for an application's pages, or empty.
fn page_url(input: &str) -> AppResult<String> {
    let input = input.trim();
    if input.is_empty() {
        return Ok(String::new());
    }
    let ok = input.len() <= MAX_URL_LEN
        && url::Url::parse(input).is_ok_and(|url| {
            url.scheme() == "https" && url.host_str().is_some() && url.username().is_empty() && url.password().is_none()
        });
    ensure!(ok, invalid, "URL_INVALID", "{input:?} is not an https URL");
    Ok(input.to_owned())
}

/// Whether a host is a loopback address literal (not `localhost`, which a
/// machine may resolve elsewhere: RFC 8252 section 8.3).
pub(crate) fn is_loopback_literal(url: &url::Url) -> bool {
    match url.host() {
        Some(url::Host::Ipv4(ip)) => ip.is_loopback(),
        Some(url::Host::Ipv6(ip)) => ip.is_loopback(),
        _ => false,
    }
}

/// Whether a URL is on the machine that opens it: a loopback address or `localhost`.
pub(crate) fn is_loopback(url: &url::Url) -> bool {
    is_loopback_literal(url) || url.host_str() == Some("localhost")
}

/// Checks a redirect URI at registration: `https`; `http` on a loopback
/// address or `localhost` (native apps and development); or, for public
/// clients, a private-use scheme in reverse-domain form
/// (`com.example.app:/callback`, RFC 8252 section 7.1). Never a fragment.
pub(crate) fn check_redirect_uri(uri: &str, confidential: bool) -> AppResult<()> {
    let invalid = |why: &str| AppError::invalid("REDIRECT_URI_INVALID", format!("redirect URI {uri:?} {why}"));
    if uri.len() > MAX_URL_LEN || uri.trim() != uri {
        return Err(invalid("is too long or has surrounding spaces"));
    }
    let url = url::Url::parse(uri).map_err(|_| invalid("is not an absolute URI"))?;
    if url.fragment().is_some() {
        return Err(invalid("must not have a fragment"));
    }
    if !url.username().is_empty() || url.password().is_some() {
        return Err(invalid("must not contain credentials"));
    }
    match url.scheme() {
        "https" if url.host_str().is_some() => Ok(()),
        "http" if is_loopback(&url) => Ok(()),
        "http" => Err(invalid("must use https (http is only for loopback addresses)")),
        scheme if !confidential && scheme.contains('.') && !url.has_host() => Ok(()),
        _ => Err(invalid("must be https, a loopback http address, or (public clients) a reverse-domain app scheme")),
    }
}

/// The validated, editable part of an application.
struct AppFields {
    name: String,
    description: String,
    homepage_url: String,
    privacy_policy_url: String,
    redirect_uris: Vec<String>,
    scopes: Scopes,
}

impl AppFields {
    fn check(
        name: &str,
        description: &str,
        homepage_url: &str,
        privacy_policy_url: &str,
        redirect_uris: &[String],
        scopes: &[String],
        confidential: bool,
    ) -> AppResult<Self> {
        let name = clean_name(name, 60, "APP_NAME_INVALID", "the application name")?;
        let description = clean_text(description, 500, "DESCRIPTION_TOO_LONG", "the description")?;
        for uri in redirect_uris {
            check_redirect_uri(uri, confidential)?;
        }
        let mut redirect_uris = redirect_uris.to_vec();
        redirect_uris.dedup();
        Ok(Self {
            name,
            description,
            homepage_url: page_url(homepage_url)?,
            privacy_policy_url: page_url(privacy_policy_url)?,
            redirect_uris,
            scopes: scopes::validate(scopes)?,
        })
    }
}

impl Dev {
    pub(crate) async fn find_app(&self, app_id: Uuid) -> AppResult<Option<AppRow>> {
        Ok(sqlx::query_as(concat!(select_apps!(), " WHERE p.id = $1"))
            .bind(app_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// An application `owner` registered.
    pub(crate) async fn owned_app(&self, app_id: Uuid, owner: Uuid) -> AppResult<AppRow> {
        self.find_app(app_id)
            .await?
            .filter(|app| app.owner_id == owner)
            .or_not_found("APP_NOT_FOUND", "application not found")
    }

    /// The public card of an application that is not disabled.
    pub(crate) async fn find_public_app(&self, app_id: Uuid) -> AppResult<Option<PublicApp>> {
        let app = self.find_app(app_id).await?.filter(|app| app.is_usable(&self.identity));
        let Some(app) = app else { return Ok(None) };
        let owner = tokuly_identity::summary(&self.core, app.owner_id).await?;
        Ok(Some(app.to_public(owner, self.users_of(app.id).await?)))
    }

    /// How many people allow an application anything now, on its consent
    /// screen or in its mini app. Counted where it is shown and only there:
    /// with a million of them that takes a second, and an application is looked
    /// up with every token that is renewed.
    pub(crate) async fn users_of(&self, app_id: Uuid) -> AppResult<i64> {
        Ok(self.users_of_each(&[app_id]).await?.remove(&app_id).unwrap_or_default())
    }

    /// [`Self::users_of`] for several; one nobody allows anything is left out.
    async fn users_of_each(&self, app_ids: &[Uuid]) -> AppResult<HashMap<Uuid, i64>> {
        let ended = self.oauth_store().ended_mini_apps(app_ids).await.map_err(storage)?;
        let whole: Vec<String> = app_ids.iter().filter(|id| !ended.contains_key(id)).map(Uuid::to_string).collect();
        let counted: Vec<(Uuid, i64)> = sqlx::query_as(
            "SELECT client_id::uuid, count(DISTINCT subject) FROM dev_oauth_consents WHERE client_id = ANY($1) GROUP BY client_id",
        )
        .bind(whole)
        .fetch_all(&self.core.db)
        .await?;
        let mut users: HashMap<Uuid, i64> = counted.into_iter().collect();
        // What ended for everybody is there until the job took it away, a million rows of one mini app. Planned with
        // the moment it ended, the count looks at what came later and not at those.
        for (app_id, until) in ended {
            let since = |kind| until.get(&kind).copied().unwrap_or(-1);
            let count: i64 = sqlx::query_scalar(
                "SELECT count(DISTINCT subject) FROM dev_oauth_consents
                 WHERE client_id = $1 AND (kind = 'screen' OR (kind = 'mini_app' AND granted_at_ns > $2)
                                           OR (kind = 'mini_app_draft' AND granted_at_ns > $3))",
            )
            .bind(app_id.to_string())
            .bind(since(ConsentKind::MiniApp))
            .bind(since(ConsentKind::MiniAppDraft))
            .persistent(false)
            .fetch_one(&self.core.db)
            .await?;
            users.insert(app_id, count);
        }
        Ok(users)
    }

    /// Public cards of several applications, by ID.
    pub(crate) async fn public_apps(&self, app_ids: &[Uuid]) -> AppResult<HashMap<Uuid, PublicApp>> {
        let rows: Vec<AppRow> = sqlx::query_as(concat!(select_apps!(), " WHERE p.id = ANY($1)"))
            .bind(app_ids)
            .fetch_all(&self.core.db)
            .await?;
        let owners: Vec<Uuid> = rows.iter().map(|app| app.owner_id).collect();
        let owners = tokuly_identity::summaries(&self.core, &owners).await?;
        let users = self.users_of_each(app_ids).await?;
        let public = |app: AppRow| {
            let users = users.get(&app.id).copied().unwrap_or_default();
            (app.id, app.to_public(tokuly_identity::users::pick(&owners, app.owner_id), users))
        };
        Ok(rows.into_iter().map(public).collect())
    }

    /// What people allowed an application on the consent screen gives `left`
    /// at most from now on, in the transaction that changed its row: whoever
    /// hands something out to one holds that row (`ApiTokens::hold`). Its mini
    /// app asks by its manifest (`Dev::mini_app_asks`) and
    /// is suspended with it.
    pub(crate) async fn end_access_of_app(
        &self,
        tx: &mut PgConnection,
        app_id: Uuid,
        left: Left<'_>,
        by: Option<Uuid>,
    ) -> AppResult<()> {
        // Whoever handed something out knows which scope it takes: which consents hold that one is not asked.
        let kinds: Vec<&str> = match left {
            Left::Scopes(_) => vec![ConsentKind::Screen.as_str()],
            Left::Nothing | Left::Suspended => ConsentKind::ALL.map(ConsentKind::as_str).to_vec(),
        };
        let consents: Vec<Uuid> =
            sqlx::query_scalar("SELECT listed_id FROM dev_oauth_consents WHERE client_id = $1 AND kind = ANY($2)")
                .bind(app_id.to_string())
                .bind(kinds)
                .fetch_all(&mut *tx)
                .await?;
        self.core.api_tokens.end_access(tx, &AccessEnd { ids: &consents, left, by }).await
    }

    /// Removes an application. From the commit on nothing stands that anybody
    /// allowed it or that was issued to it, however many people that is; the
    /// job `dev.clear_mini_app` takes it away.
    pub(crate) async fn delete_app(&self, app: &AppRow) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        if let Ok(images) = self.images() {
            images.release(&mut tx, &app_icon_holder(app.id)).await?;
        }
        self.release_mini_app_icons(&mut tx, app.id).await?;
        // Its mini app goes with the row.
        sqlx::query("DELETE FROM dev_apps WHERE id = $1").bind(app.id).execute(&mut *tx).await?;
        // With a barrier against any issuance in flight.
        self.oauth_store().end_client(&mut tx, &app.id.to_string(), self.revocation_window()).await.map_err(storage)?;
        queue_clearing(&mut tx, app.id, Some(app.owner_id)).await?;
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_APP, app.id).await?;
        tx.commit().await?;
        self.forget_app(app.id).await;
        Ok(())
    }
}

#[protovalidate_buffa::connect_impl]
impl AppService for Dev {
    async fn create_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateAppRequest>,
    ) -> ServiceResult<CreateAppResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let req = request.to_owned_message();
            let confidential = match req.client_type.as_known() {
                Some(AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL) => true,
                Some(AppClientType::APP_CLIENT_TYPE_PUBLIC) => false,
                _ => bail!(invalid, "CLIENT_TYPE_REQUIRED", "say whether the client is confidential or public"),
            };
            let fields = AppFields::check(&req.name, &req.description, &req.homepage_url, &req.privacy_policy_url, &req.redirect_uris, &req.scopes, confidential)?;
            self.core.cache.rate_limit(limits::DEV_APP_CREATE, owner, 10, Duration::from_secs(3600)).await?;
            // Looked up before the transaction: it reads through the pool.
            let icon = ImageChange::resolve(self, owner, Some(req.icon_asset_id.as_str()).filter(|id| !id.is_empty())).await?;
            let secret = confidential.then(|| secrets::generate(SecretKind::ClientSecret));
            let mut tx = self.core.db.begin().await?;
            lock_limit(&mut tx, "dev-apps", owner).await?;
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_apps WHERE owner_id = $1").bind(owner).fetch_one(&mut *tx).await?;
            ensure!(count < self.cfg.max_apps, precondition, "TOO_MANY_APPS", "at most {} applications", self.cfg.max_apps);
            let app_id: Uuid = sqlx::query_scalar(
                "INSERT INTO dev_apps (owner_id, name, description, homepage_url, privacy_policy_url, redirect_uris, scopes, confidential, secret_hash, secret_hint, device_flow)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id",
            )
            .bind(owner)
            .bind(&fields.name)
            .bind(&fields.description)
            .bind(&fields.homepage_url)
            .bind(&fields.privacy_policy_url)
            .bind(&fields.redirect_uris)
            .bind(fields.scopes.as_slice())
            .bind(confidential)
            .bind(secret.as_deref().map(|secret| self.core.keys.token_hash(secret)))
            .bind(secret.as_deref().map(secrets::hint).unwrap_or_default())
            .bind(req.device_flow)
            .fetch_one(&mut *tx)
            .await?;
            if let Some(icon) = icon.apply(self, &mut tx, &app_icon_holder(app_id)).await? {
                sqlx::query("UPDATE dev_apps SET icon = $2 WHERE id = $1").bind(app_id).bind(icon).execute(&mut *tx).await?;
            }
            tx.commit().await?;
            let app = self.owned_app(app_id, owner).await?;
            ok(CreateAppResponse { app: app.to_proto(0).into(), client_secret: secret.unwrap_or_default(), ..Default::default() })
        })
        .await
    }

    async fn update_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateAppRequest>,
    ) -> ServiceResult<UpdateAppResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let req = request.to_owned_message();
            let app = self.owned_app(parse_id(&req.app_id)?, owner).await?;
            let fields = AppFields::check(&req.name, &req.description, &req.homepage_url, &req.privacy_policy_url, &req.redirect_uris, &req.scopes, app.confidential)?;
            self.core.cache.rate_limit(limits::DEV_APP_UPDATE, owner, 60, Duration::from_secs(3600)).await?;
            let icon = ImageChange::resolve(self, owner, req.icon_asset_id.as_deref()).await?;
            let mut tx = self.core.db.begin().await?;
            let asked: Vec<String> = sqlx::query_scalar("UPDATE dev_apps SET name = $2, description = $3, homepage_url = $4, privacy_policy_url = $5, redirect_uris = $6, scopes = $7, device_flow = $8 WHERE id = $1 RETURNING old.scopes")
                .bind(app.id)
                .bind(&fields.name)
                .bind(&fields.description)
                .bind(&fields.homepage_url)
                .bind(&fields.privacy_policy_url)
                .bind(&fields.redirect_uris)
                .bind(fields.scopes.as_slice())
                .bind(req.device_flow)
                .fetch_one(&mut *tx)
                .await?;
            if !scopes::dropped(&asked, fields.scopes.as_slice()).is_empty() {
                self.end_access_of_app(&mut tx, app.id, Left::Scopes(&fields.scopes), Some(owner)).await?;
            }
            if let Some(icon) = icon.apply(self, &mut tx, &app_icon_holder(app.id)).await? {
                sqlx::query("UPDATE dev_apps SET icon = $2 WHERE id = $1").bind(app.id).bind(icon).execute(&mut *tx).await?;
            }
            tx.commit().await?;
            // They hold what it asks for from now on.
            self.forget_app(app.id).await;
            let app = self.owned_app(app.id, owner).await?;
            ok(UpdateAppResponse { app: app.to_proto(self.users_of(app.id).await?).into(), ..Default::default() })
        })
        .await
    }

    async fn get_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetAppRequest>,
    ) -> ServiceResult<GetAppResponse> {
        handle(async {
            let owner = ctx.user_id()?;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            ok(GetAppResponse { app: app.to_proto(self.users_of(app.id).await?).into(), ..Default::default() })
        })
        .await
    }

    async fn list_apps(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAppsRequest>,
    ) -> ServiceResult<ListAppsResponse> {
        handle(async {
            let owner = ctx.user_id()?;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            let after: Option<Uuid> = page.decode()?;
            let mut rows: Vec<AppRow> = sqlx::query_as(concat!(
                select_apps!(),
                " WHERE p.owner_id = $1 AND ($2::uuid IS NULL OR p.id < $2) ORDER BY p.id DESC LIMIT $3"
            ))
            .bind(owner)
            .bind(after)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| row.id);
            let app_ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
            let users = self.users_of_each(&app_ids).await?;
            ok(ListAppsResponse {
                apps: rows.iter().map(|row| row.to_proto(users.get(&row.id).copied().unwrap_or_default())).collect(),
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn delete_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteAppRequest>,
    ) -> ServiceResult<DeleteAppResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            // What moderation took down stays on record: its owner cannot make it vanish.
            ensure!(
                app.is_active(),
                precondition,
                "APP_DISABLED",
                "an application disabled by moderation cannot be deleted"
            );
            self.delete_app(&app).await?;
            ok(DeleteAppResponse::default())
        })
        .await
    }

    async fn rotate_client_secret(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RotateClientSecretRequest>,
    ) -> ServiceResult<RotateClientSecretResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            ensure!(app.confidential, precondition, "CLIENT_IS_PUBLIC", "a public client has no secret");
            self.core.cache.rate_limit(limits::DEV_SECRET_ROTATE, app.id, 10, Duration::from_secs(3600)).await?;
            let secret = secrets::generate(SecretKind::ClientSecret);
            // The secret being replaced stays good for the overlap, unless it leaked.
            let overlap = (!request.revoke_previous).then(|| Utc::now() + self.cfg.secret_overlap());
            sqlx::query(
                "UPDATE dev_apps SET previous_secret_hash = CASE WHEN $4::timestamptz IS NULL THEN NULL ELSE secret_hash END,
                        previous_secret_expires_at = $4, secret_hash = $2, secret_hint = $3 WHERE id = $1",
            )
            .bind(app.id)
            .bind(self.core.keys.token_hash(&secret))
            .bind(secrets::hint(&secret))
            .bind(overlap)
            .execute(&self.core.db)
            .await?;
            let attrs = serde_json::json!({ "app_id": app.id, "name": app.name });
            self.identity.log_security_event(owner, "APP_SECRET_ROTATED", &ctx.client(), "", attrs).await;
            let app = self.owned_app(app.id, owner).await?;
            let users = self.users_of(app.id).await?;
            ok(RotateClientSecretResponse { app: app.to_proto(users).into(), client_secret: secret, ..Default::default() })
        })
        .await
    }

    async fn list_app_webhook_hosts(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAppWebhookHostsRequest>,
    ) -> ServiceResult<ListAppWebhookHostsResponse> {
        handle(async {
            let app = self.owned_app(parse_id(request.app_id)?, ctx.require_session()?.user_id).await?;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            let mut rows = self.app_webhook_hosts(app.id, None, page.decode()?, page.fetch()).await?;
            let info = page.finish(&mut rows, |row| row.id);
            let hosts = rows.iter().map(|row| row.to_proto(&self.cfg)).collect();
            ok(ListAppWebhookHostsResponse { hosts, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn prove_app_webhook_host(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ProveAppWebhookHostRequest>,
    ) -> ServiceResult<ProveAppWebhookHostResponse> {
        handle(async {
            let owner = ctx.require_own_credential()?.user_id;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            ensure!(app.is_active(), precondition, "APP_DISABLED", "nothing is sent for a disabled application");
            let (host, challenged) = self.challenge_app_host(app.id, owner, request.host).await?;
            ok(ProveAppWebhookHostResponse {
                result: challenged.result.into(),
                attempt: challenged.attempt.to_proto().into(),
                host: host.to_proto(&self.cfg).into(),
                retry_at: opt_ts(challenged.retry_at()),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_app_users(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAppUsersRequest>,
    ) -> ServiceResult<ListAppUsersResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            // Most recently active first; never-used authorizations last.
            let after: Option<(Option<Time>, Uuid)> = page.decode()?;
            let (after_used, after_id) = after.unzip();
            let mut rows: Vec<(Uuid, Uuid, Vec<String>, Time, Option<Time>)> = sqlx::query_as(
                concat!(
                "SELECT c.listed_id, c.subject::uuid, ",
                allowed_scopes!("c"),
                // A person once, by the consent that was used last.
                ", to_timestamp((SELECT min(o.granted_at_ns) FROM dev_oauth_standing_consents o
                                 WHERE o.client_id = c.client_id AND o.subject = c.subject) / 1e9), c.last_used_at
                 FROM dev_oauth_standing_consents c
                 WHERE client_id = $1::text
                   AND NOT EXISTS (SELECT 1 FROM dev_oauth_standing_consents o WHERE o.client_id = c.client_id AND o.subject = c.subject
                                   AND (COALESCE(o.last_used_at, '-infinity'), o.listed_id)
                                       > (COALESCE(c.last_used_at, '-infinity'), c.listed_id))
                   AND ($3::uuid IS NULL
                        OR (last_used_at IS NOT NULL AND $2::timestamptz IS NOT NULL AND (last_used_at, listed_id) < ($2, $3))
                        OR (last_used_at IS NULL AND ($2::timestamptz IS NOT NULL OR listed_id < $3)))
                 ORDER BY last_used_at DESC NULLS LAST, listed_id DESC LIMIT $4",
            ))
            .bind(app.id.to_string())
            .bind(after_used.flatten())
            .bind(after_id)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| (row.4, row.0));
            // Not who they are: the owner knows a person as the application does.
            let users = rows
                .into_iter()
                .map(|(_, user_id, scopes, authorized_at, last_used_at)| AppUser {
                    app_user_id: self.app_user_id(app.id, user_id),
                    scopes,
                    authorized_at: ts(authorized_at),
                    last_used_at: opt_ts(last_used_at),
                    ..Default::default()
                })
                .collect();
            ok(ListAppUsersResponse { users, page: info.into(), ..Default::default() })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn redirect_uris_are_vetted_at_registration() {
        for (uri, confidential) in [
            ("https://app.example/callback", true),
            ("https://app.example/callback?x=1", true),
            ("http://127.0.0.1/callback", true),
            ("http://127.0.0.1:8912/callback", false),
            ("http://[::1]/cb", false),
            ("http://localhost:3000/callback", true),
            ("com.example.app:/oauth", false),
        ] {
            assert!(check_redirect_uri(uri, confidential).is_ok(), "{uri}");
        }
        for (uri, confidential) in [
            ("http://app.example/callback", true),
            ("https://app.example/callback#frag", true),
            ("https://user:pw@app.example/cb", true),
            ("/relative", true),
            ("javascript:alert(1)", false),
            ("data:text/html,x", false),
            ("myapp://callback", false),
            // A private-use scheme cannot be bound to a confidential client.
            ("com.example.app:/oauth", true),
            (" https://app.example/cb", true),
            ("http://localhost.evil.example/cb", true),
        ] {
            assert_eq!(check_redirect_uri(uri, confidential).unwrap_err().reason, "REDIRECT_URI_INVALID", "{uri}");
        }
    }

    #[test]
    fn page_urls_are_https_or_empty() {
        assert_eq!(page_url("  ").unwrap(), "");
        assert_eq!(page_url("https://app.example/privacy").unwrap(), "https://app.example/privacy");
        for bad in ["http://app.example", "ftp://app.example", "app.example", "https://u:p@app.example"] {
            assert_eq!(page_url(bad).unwrap_err().reason, "URL_INVALID", "{bad}");
        }
    }
}
