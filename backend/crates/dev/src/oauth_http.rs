//! The plain HTTP endpoints of the developer platform: what OAuth
//! libraries, CLIs and code generators call without speaking Connect.
//!
//! - `POST /oauth/token` — RFC 6749 section 3.2
//! - `POST /oauth/revoke` — RFC 7009
//! - `POST /oauth/device_authorization` — RFC 8628
//! - `GET /.well-known/oauth-authorization-server` — RFC 8414
//! - `GET /reference/descriptor.binpb` — the API's descriptor set
//!
//! The first three are `oauth-as`'s HTTP service (it parses the request,
//! authenticates the client and writes the RFC's answer). In front of it:
//! the limits per address, the frame of the credentials (`oauth_edge.rs`),
//! and what Tokuly refuses that the library does not know about — a grant
//! of a suspended or deleted account, a code or device approved by a session
//! that has been revoked since.
use std::time::Duration;

use axum::{
    Extension, Json, Router,
    body::Bytes,
    extract::State,
    http::{HeaderMap, HeaderValue, Method, StatusCode, header},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use oauth_as::{ErrorCode, ErrorResponse, store::Storage as _};
use tokuly_core::{auth::ClientMeta, prelude::*};

use crate::{
    Dev,
    mini_app_consents::SIGN_IN_SCOPE,
    oauth::{Service, issuer},
    oauth_edge::{Endpoint, Form, outgoing},
    oauth_store::ConsentKind,
};

/// Requests one address may make to the OAuth endpoints per minute.
const REQUESTS_PER_MINUTE: u32 = 120;
/// Device flows one address may start per minute: each parks a code that
/// waits a quarter of an hour for a person.
const DEVICE_STARTS_PER_MINUTE: u32 = 20;
const MAX_FORM_BYTES: usize = 16 * 1024;
const GRANT_DEVICE_CODE: &str = "urn:ietf:params:oauth:grant-type:device_code";

pub(crate) fn routes(dev: Dev) -> Router {
    Router::new()
        .route("/oauth/token", post(token))
        .route("/oauth/revoke", post(revoke))
        .route("/oauth/introspect", post(introspect))
        .route("/oauth/device_authorization", post(device_authorization))
        .route("/.well-known/oauth-authorization-server", get(metadata))
        .route("/reference/descriptor.binpb", get(descriptor))
        .with_state(dev)
}

/// An answer in the RFC 6749 section 5.2 shape, never cached.
fn refusal(status: StatusCode, error: ErrorCode, description: &'static str) -> Response {
    let mut response = (status, Json(ErrorResponse::new(error).with_description(description))).into_response();
    no_store(response.headers_mut());
    response
}

fn no_store(headers: &mut HeaderMap) {
    headers.insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    headers.insert(header::PRAGMA, HeaderValue::from_static("no-cache"));
}

fn too_many_requests() -> Response {
    refusal(StatusCode::TOO_MANY_REQUESTS, ErrorCode::SlowDown, "too many requests")
}

/// The limit cannot count ([`tokuly_core::limits`]). RFC 7009 section 2.2.1
/// has a client try again after this answer, when `Retry-After` says.
fn uncounted() -> Response {
    let mut response =
        refusal(StatusCode::SERVICE_UNAVAILABLE, ErrorCode::TemporarilyUnavailable, "try again in a moment");
    response.headers_mut().insert(header::RETRY_AFTER, HeaderValue::from_static("30"));
    response
}

fn server_error() -> Response {
    refusal(StatusCode::INTERNAL_SERVER_ERROR, ErrorCode::ServerError, "the request could not be processed")
}

/// Holds an address to its budget for the OAuth endpoints.
async fn limit(dev: &Dev, client: &Option<Extension<ClientMeta>>, limit: Limit, max: u32) -> Result<(), Response> {
    let ip = client.as_ref().map(|Extension(meta)| meta.ip.clone()).unwrap_or_default();
    match dev.core.cache.rate_limit(limit, ip, max, Duration::from_secs(60)).await {
        Ok(()) => Ok(()),
        Err(error) if error.code == connectrpc::ErrorCode::ResourceExhausted => Err(too_many_requests()),
        Err(_) => Err(uncounted()),
    }
}

/// Reads a form request for `endpoint`, its credentials out of the frame.
fn read_form(endpoint: Endpoint, headers: &HeaderMap, body: &Bytes) -> Result<Form, Response> {
    let content_type = headers.get(header::CONTENT_TYPE).and_then(|v| v.to_str().ok()).unwrap_or_default();
    if !content_type.to_ascii_lowercase().starts_with("application/x-www-form-urlencoded")
        || body.len() > MAX_FORM_BYTES
    {
        return Err(refusal(
            StatusCode::BAD_REQUEST,
            ErrorCode::InvalidRequest,
            "the body must be application/x-www-form-urlencoded",
        ));
    }
    Form::incoming(endpoint, body)
        .ok_or_else(|| refusal(StatusCode::BAD_REQUEST, ErrorCode::InvalidRequest, "a parameter is repeated"))
}

/// Hands the request to the library's service at the path it serves
/// `endpoint` on, and puts the credentials of a successful answer back in
/// the frame.
async fn serve(dev: &Dev, service: &Service, endpoint: Endpoint, headers: &HeaderMap, form: &Form) -> Response {
    let base = issuer(&dev.core);
    let url = match endpoint {
        Endpoint::Token => format!("{base}/oauth/token"),
        Endpoint::Revocation => format!("{base}/oauth/revoke"),
        Endpoint::Introspection => format!("{base}/oauth/introspect"),
        Endpoint::DeviceAuthorization => format!("{base}/oauth/device_authorization"),
    };
    let path = url::Url::parse(&url).map(|url| url.path().to_owned()).unwrap_or_default();
    let mut request = http::Request::builder().method(Method::POST).uri(path);
    for name in [header::CONTENT_TYPE, header::AUTHORIZATION] {
        if let Some(value) = headers.get(&name) {
            request = request.header(name, value);
        }
    }
    let Ok(request) = request.body(oauth_as::http::Body::from(form.encode())) else { return server_error() };
    let (parts, body) = service.handle(request).await.into_parts();
    let body = body.into_bytes();
    let body = if parts.status.is_success() && !body.is_empty() {
        match outgoing(&body) {
            Some(framed) => Bytes::from(framed),
            None => {
                tracing::error!("oauth-as answered with a credential of another shape");
                return server_error();
            }
        }
    } else {
        body
    };
    let mut response = Response::from_parts(parts, axum::body::Body::from(body));
    response.headers_mut().remove(header::CONTENT_LENGTH);
    response
}

/// What the library cannot know: the person behind the grant is suspended
/// or gone, or the session that approved it was revoked. Answered as the
/// RFC answers a grant that is no good, before the library spends it.
async fn refused_grant(dev: &Dev, form: &Form) -> AppResult<Option<Response>> {
    let store = dev.oauth_store();
    let bad_grant =
        || refusal(StatusCode::BAD_REQUEST, ErrorCode::InvalidGrant, "the grant is invalid, expired or revoked");
    let storage = |e: oauth_as::store::StorageError| AppError::internal(anyhow::anyhow!(e));
    match form.get("grant_type") {
        Some("authorization_code") => {
            let Some(code) = form.get("code") else { return Ok(None) };
            let Some(holder) = store.code_holder(code).await.map_err(storage)? else { return Ok(None) };
            if dev.account_gone(&holder.subject).await? || dev.approval_revoked(code).await? {
                return Ok(Some(bad_grant()));
            }
        }
        Some("refresh_token") => {
            let Some(refresh_token) = form.get("refresh_token") else { return Ok(None) };
            let Some(holder) = store.refresh_holder(refresh_token).await.map_err(storage)? else {
                return Ok(None);
            };
            if dev.account_gone(&holder.subject).await? {
                return Ok(Some(bad_grant()));
            }
        }
        Some(GRANT_DEVICE_CODE) => {
            let Some(device_code) = form.get("device_code") else { return Ok(None) };
            let Some(grant) = store.get_device_grant(device_code).await.map_err(storage)? else { return Ok(None) };
            let oauth_as::DeviceGrantState::Approved { subject } = &grant.state else { return Ok(None) };
            if dev.account_gone(subject).await? || dev.approval_revoked(device_code).await? {
                // The approval is worth nothing: so is the device code.
                store.take_device_grant(device_code).await.map_err(storage)?;
                return Ok(Some(refusal(
                    StatusCode::BAD_REQUEST,
                    ErrorCode::ExpiredToken,
                    "the device code is invalid or has expired",
                )));
            }
        }
        _ => {}
    }
    Ok(None)
}

async fn token(
    State(dev): State<Dev>,
    client: Option<Extension<ClientMeta>>,
    headers: HeaderMap,
    body: Bytes,
) -> Response {
    if let Err(limited) = limit(&dev, &client, limits::DEV_OAUTH, REQUESTS_PER_MINUTE).await {
        return limited;
    }
    let form = match read_form(Endpoint::Token, &headers, &body) {
        Ok(form) => form,
        Err(refused) => return refused,
    };
    match refused_grant(&dev, &form).await {
        Ok(Some(refused)) => refused,
        Ok(None) => match token_service(&dev, &form).await {
            Ok(service) => serve(&dev, service, Endpoint::Token, &headers, &form).await,
            Err(error) => {
                tracing::error!(error = %error, "OAuth code check failed");
                server_error()
            }
        },
        Err(error) => {
            tracing::error!(error = %error, "OAuth grant check failed");
            server_error()
        }
    }
}

/// Who answers a token request: the server of the consent that the code or the
/// refresh token came from.
async fn token_service<'a>(dev: &'a Dev, form: &Form) -> AppResult<&'a Service> {
    let oauth = dev.oauth();
    let holder = match (form.get("grant_type"), form.get("code"), form.get("refresh_token")) {
        (Some("authorization_code"), Some(code), _) => oauth.store.code_holder(code).await,
        (Some("refresh_token"), _, Some(refresh_token)) => oauth.store.refresh_holder(refresh_token).await,
        _ => Ok(None),
    };
    let holder = holder.map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
    let Some(holder) = holder.filter(|holder| holder.kind != ConsentKind::Screen) else { return Ok(&oauth.service) };
    let app = match Uuid::parse_str(&holder.client_id) {
        Ok(app_id) => dev.find_app(app_id).await?,
        Err(_) => None,
    };
    Ok(oauth.tokens_of(holder.kind, !app.is_some_and(|app| app.confidential)))
}

async fn revoke(
    State(dev): State<Dev>,
    client: Option<Extension<ClientMeta>>,
    headers: HeaderMap,
    body: Bytes,
) -> Response {
    if let Err(limited) = limit(&dev, &client, limits::DEV_OAUTH, REQUESTS_PER_MINUTE).await {
        return limited;
    }
    match read_form(Endpoint::Revocation, &headers, &body) {
        Ok(form) => serve(&dev, &dev.oauth().revocation, Endpoint::Revocation, &headers, &form).await,
        Err(refused) => refused,
    }
}

/// RFC 7662, for a mini app's server to learn who signed in. The library
/// authenticates the client and answers only its own tokens; of those, only
/// one with `account` (`miniapp:account`) is described, and only by what the
/// mini app asked to know: `sub` is the person's ID for that mini app (the bridge's), never
/// Tokuly's, and nothing else of the record goes out. Anything else is
/// `active: false`, as for a token that does not exist.
async fn introspect(
    State(dev): State<Dev>,
    client: Option<Extension<ClientMeta>>,
    headers: HeaderMap,
    body: Bytes,
) -> Response {
    if let Err(limited) = limit(&dev, &client, limits::DEV_OAUTH, REQUESTS_PER_MINUTE).await {
        return limited;
    }
    let form = match read_form(Endpoint::Introspection, &headers, &body) {
        Ok(form) => form,
        Err(refused) => return refused,
    };
    let response = serve(&dev, &dev.oauth().service, Endpoint::Introspection, &headers, &form).await;
    if !response.status().is_success() {
        return response;
    }
    let (parts, body) = response.into_parts();
    let Ok(body) = axum::body::to_bytes(body, MAX_FORM_BYTES).await else { return server_error() };
    let answer = match sign_in_of(&dev, &body).await {
        Ok(answer) => answer,
        Err(error) => {
            tracing::error!(error = %error, "introspection could not be answered");
            return server_error();
        }
    };
    let mut response = Response::from_parts(parts, axum::body::Body::from(answer.to_string()));
    response.headers_mut().remove(header::CONTENT_LENGTH);
    no_store(response.headers_mut());
    response
}

/// The library's introspection answer as a mini app may read it (see [`introspect`]).
/// The token of a person who may not act on Tokuly reads as inactive, for as
/// long as that lasts.
async fn sign_in_of(dev: &Dev, body: &[u8]) -> anyhow::Result<serde_json::Value> {
    let inactive = serde_json::json!({ "active": false });
    let document: serde_json::Value = serde_json::from_slice(body)?;
    let field = |name: &str| document.get(name).and_then(serde_json::Value::as_str);
    if document.get("active") != Some(&serde_json::Value::Bool(true)) {
        return Ok(inactive);
    }
    let Some(scope) = field("scope").filter(|scope| scope.split(' ').any(|scope| scope == SIGN_IN_SCOPE)) else {
        return Ok(inactive);
    };
    let (Some(Ok(app_id)), Some(Ok(user_id))) =
        (field("client_id").map(Uuid::parse_str), field("sub").map(Uuid::parse_str))
    else {
        return Ok(inactive);
    };
    if !dev.may_act(user_id).await.map_err(|e| anyhow::anyhow!("{e}"))? {
        return Ok(inactive);
    }
    let mut answer = serde_json::json!({
        "active": true,
        "scope": scope,
        "client_id": app_id.to_string(),
        "sub": dev.app_user_id(app_id, user_id),
    });
    for name in ["token_type", "exp", "iat", "iss"] {
        if let Some(value) = document.get(name) {
            answer[name] = value.clone();
        }
    }
    Ok(answer)
}

async fn device_authorization(
    State(dev): State<Dev>,
    client: Option<Extension<ClientMeta>>,
    headers: HeaderMap,
    body: Bytes,
) -> Response {
    if let Err(limited) = limit(&dev, &client, limits::DEV_DEVICE_START, DEVICE_STARTS_PER_MINUTE).await {
        return limited;
    }
    if let Err(limited) = limit(&dev, &client, limits::DEV_OAUTH, REQUESTS_PER_MINUTE).await {
        return limited;
    }
    match read_form(Endpoint::DeviceAuthorization, &headers, &body) {
        Ok(form) => serve(&dev, &dev.oauth().service, Endpoint::DeviceAuthorization, &headers, &form).await,
        Err(refused) => refused,
    }
}

/// Authorization server metadata (RFC 8414), the library's document.
async fn metadata(State(dev): State<Dev>) -> Response {
    Json(dev.oauth().server.metadata()).into_response()
}

/// The `google.protobuf.FileDescriptorSet` of the whole API, for code
/// generators and reflection-based tools. A large download open to anyone,
/// so it is counted per address.
async fn descriptor(State(dev): State<Dev>, client: Option<Extension<ClientMeta>>) -> Response {
    let client = client.map(|Extension(meta)| meta).unwrap_or_default();
    if dev.core.cache.rate_limit(limits::DEV_DESCRIPTOR, &client.ip, 30, Duration::from_secs(60)).await.is_err() {
        return (StatusCode::TOO_MANY_REQUESTS, "too many requests").into_response();
    }
    let headers = [(header::CONTENT_TYPE, "application/x-protobuf"), (header::CACHE_CONTROL, "public, max-age=300")];
    (headers, tokuly_proto::FILE_DESCRIPTOR_SET).into_response()
}
