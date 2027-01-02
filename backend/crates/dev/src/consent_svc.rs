//! `AuthorizationService`: the user's side of OAuth — the consent screen,
//! the device page and the list of applications with access.
use std::time::Duration;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::dev::*;

use crate::{
    Dev,
    oauth::{allowed_scopes, scopes_of},
    scopes,
};

const MAX_PAGE_SIZE: i64 = 100;
/// The window of the consent limits below.
const CONSENT_WINDOW: Duration = Duration::from_secs(300);

impl Dev {
    /// Holds one person (or, for what tokens may call, one credential) to a
    /// number of consent requests per five minutes.
    /// Looking at a consent screen is cheap; approving writes a grant,
    /// announces it and mints a code, so it gets the smaller budget.
    pub(crate) async fn limit_consent(&self, caller: Uuid, limit: Limit, max: u32) -> AppResult<()> {
        self.core.cache.rate_limit(limit, caller, max, CONSENT_WINDOW).await
    }
}

fn authorization_request(request: Option<&AuthorizationRequest>) -> AppResult<AuthorizationRequest> {
    request
        .cloned()
        .ok_or_else(|| AppError::invalid("AUTHORIZATION_REQUEST_INVALID", "the authorization request is missing"))
}

#[protovalidate_buffa::connect_impl]
impl AuthorizationService for Dev {
    async fn get_public_app(
        &self,
        _ctx: RequestContext,
        request: ServiceRequest<'_, GetPublicAppRequest>,
    ) -> ServiceResult<GetPublicAppResponse> {
        handle(async {
            let app = match Uuid::parse_str(request.app_id) {
                Ok(app_id) => self.find_public_app(app_id).await?,
                Err(_) => None,
            };
            ok(GetPublicAppResponse {
                app: app.or_not_found("APP_NOT_FOUND", "application not found")?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_consent(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetConsentRequest>,
    ) -> ServiceResult<GetConsentResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.limit_consent(user_id, limits::DEV_CONSENT_VIEW, 120).await?;
            let checked = self
                .check_authorization_request(&authorization_request(request.to_owned_message().request.as_option())?)
                .await?;
            let result = match checked.validated() {
                Ok(validated) => get_consent_response::Result::from(
                    self.consent(&checked.app, &scopes_of(&validated.scope), user_id, Some(&validated.redirect_uri))
                        .await?,
                ),
                Err(redirect) => get_consent_response::Result::RedirectUrl(redirect.location()),
            };
            ok(GetConsentResponse { result: Some(result), ..Default::default() })
        })
        .await
    }

    async fn approve_authorization(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ApproveAuthorizationRequest>,
    ) -> ServiceResult<ApproveAuthorizationResponse> {
        handle(async {
            let (user_id, session_id) = ctx.require_session().map(|auth| (auth.user_id, auth.session_id))?;
            self.limit_consent(user_id, limits::DEV_CONSENT_APPROVE, 30).await?;
            let checked = self
                .check_authorization_request(&authorization_request(request.to_owned_message().request.as_option())?)
                .await?;
            let redirect_url = self.approve_authorization(user_id, session_id, &checked).await?;
            let attrs = serde_json::json!({ "app_id": checked.app.id, "name": checked.app.name });
            self.identity.log_security_event(user_id, "APP_AUTHORIZED", &ctx.client(), "", attrs).await;
            ok(ApproveAuthorizationResponse { redirect_url, ..Default::default() })
        })
        .await
    }

    async fn deny_authorization(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DenyAuthorizationRequest>,
    ) -> ServiceResult<DenyAuthorizationResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.limit_consent(user_id, limits::DEV_CONSENT_VIEW, 120).await?;
            let checked = self
                .check_authorization_request(&authorization_request(request.to_owned_message().request.as_option())?)
                .await?;
            ok(DenyAuthorizationResponse { redirect_url: checked.denied_redirect(), ..Default::default() })
        })
        .await
    }

    async fn get_device_consent(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetDeviceConsentRequest>,
    ) -> ServiceResult<GetDeviceConsentResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            ok(GetDeviceConsentResponse {
                consent: self.device_consent(user_id, request.user_code).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn approve_device(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ApproveDeviceRequest>,
    ) -> ServiceResult<ApproveDeviceResponse> {
        handle(async {
            let (user_id, session_id) = ctx.require_session().map(|auth| (auth.user_id, auth.session_id))?;
            self.answer_device(user_id, Some(session_id), request.user_code).await?;
            self.identity
                .log_security_event(
                    user_id,
                    "APP_AUTHORIZED",
                    &ctx.client(),
                    "",
                    serde_json::json!({ "device_flow": true }),
                )
                .await;
            ok(ApproveDeviceResponse::default())
        })
        .await
    }

    async fn deny_device(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DenyDeviceRequest>,
    ) -> ServiceResult<DenyDeviceResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.answer_device(user_id, None, request.user_code).await?;
            ok(DenyDeviceResponse::default())
        })
        .await
    }

    async fn list_authorized_apps(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAuthorizedAppsRequest>,
    ) -> ServiceResult<ListAuthorizedAppsResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            let after: Option<Uuid> = page.decode()?;
            let mut rows: Vec<(Uuid, Uuid, Vec<String>, Time, Option<Time>)> = sqlx::query_as(
                concat!(
                "SELECT c.listed_id, c.client_id::uuid, ",
                allowed_scopes!("c"),
                // An application once, by the first consent it was given.
                ", to_timestamp(c.granted_at_ns / 1e9),
                   (SELECT max(o.last_used_at) FROM dev_oauth_standing_consents o WHERE o.client_id = c.client_id AND o.subject = c.subject)
                 FROM dev_oauth_standing_consents c
                 WHERE c.subject = $1::text AND ($2::uuid IS NULL OR c.listed_id < $2)
                   AND NOT EXISTS (SELECT 1 FROM dev_oauth_standing_consents o WHERE o.client_id = c.client_id AND o.subject = c.subject
                                   AND o.listed_id < c.listed_id)
                 ORDER BY c.listed_id DESC LIMIT $3",
            ))
            .bind(user_id.to_string())
            .bind(after)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| row.0);
            let app_ids: Vec<Uuid> = rows.iter().map(|row| row.1).collect();
            let mut apps = self.public_apps(&app_ids).await?;
            // One line stands for every consent of the application, and so for the webhooks of each.
            let consents: Vec<(Uuid, Uuid)> = sqlx::query_as(
                "SELECT listed_id, client_id::uuid FROM dev_oauth_standing_consents
                 WHERE subject = $1::text AND client_id = ANY($2::uuid[]::text[]) ORDER BY listed_id",
            )
            .bind(user_id.to_string())
            .bind(&app_ids)
            .fetch_all(&self.core.db)
            .await?;
            let mut held = self.held_webhooks(&consents.iter().map(|(id, _)| *id).collect::<Vec<_>>()).await?;
            let mut webhooks_of = |app_id: Uuid| -> Vec<HeldWebhook> {
                let of_app = consents.iter().filter(|(_, app)| *app == app_id);
                of_app.filter_map(|(id, _)| held.remove(id)).flatten().collect()
            };
            let apps = rows
                .into_iter()
                .filter_map(|(_, app_id, granted, authorized_at, last_used_at)| {
                    Some(AuthorizedApp {
                        app: apps.remove(&app_id)?.into(),
                        scopes: scopes::describe(&granted),
                        authorized_at: ts(authorized_at),
                        last_used_at: opt_ts(last_used_at),
                        webhooks: webhooks_of(app_id),
                        ..Default::default()
                    })
                })
                .collect();
            ok(ListAuthorizedAppsResponse { apps, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn revoke_authorized_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RevokeAuthorizedAppRequest>,
    ) -> ServiceResult<RevokeAuthorizedAppResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            let app_id = parse_id(request.app_id)?;
            let revoked = self.revoke_authorization(app_id, user_id, Some(user_id)).await?;
            ensure!(revoked, not_found, "AUTHORIZATION_NOT_FOUND", "this application has no access to your account");
            self.identity
                .log_security_event(
                    user_id,
                    "APP_ACCESS_REVOKED",
                    &ctx.client(),
                    "",
                    serde_json::json!({ "app_id": app_id }),
                )
                .await;
            ok(RevokeAuthorizedAppResponse::default())
        })
        .await
    }
}
