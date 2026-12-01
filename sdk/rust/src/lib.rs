//! Small async client for the Tokuly API.
//!
//! Calls use Connect RPC's unary JSON protocol: `POST {base_url}/{service}/{method}` with
//! `content-type: application/json` and `connect-protocol-version: 1`. Request and response
//! bodies use protoJSON field names (`lowerCamelCase`), so `passkeys_available` is written as
//! `passkeysAvailable` in a [`serde_json::Value`]. The typed helpers in this crate do that
//! translation for the messages they cover.
//!
//! Generated protobuf schema types are out of scope; generated wrappers cover the full proto RPC surface.

use std::{error, fmt, pin::Pin, sync::Arc, time::Duration};

use futures_util::{Stream, StreamExt};

use reqwest::{
    header::{HeaderValue, AUTHORIZATION, CONTENT_TYPE},
    StatusCode,
};
use serde_json::{json, Value};

/// Fully-qualified service names from `proto/tokuly/identity/v1/identity.proto`.
pub const AUTH_SERVICE: &str = "tokuly.identity.v1.AuthService";
pub const PROFILE_SERVICE: &str = "tokuly.identity.v1.ProfileService";

const CONNECT_PROTOCOL_VERSION: &str = "1";
const REASON_HEADER: &str = "x-tokuly-error";
const CLIENT_HEADER: &str = "x-tokuly-client";
const USER_AGENT: &str = "tokuly-sdk-rust/0.1.0";

type TokenProvider = dyn Fn() -> Option<String> + Send + Sync;

/// A machine-readable Tokuly API failure.
///
/// `code`, `message` and `details` come from the Connect JSON error body. `reason` is the
/// `x-tokuly-error` header (or trailer) used for SCREAMING_SNAKE_CASE reasons such as
/// `HANDLE_TAKEN`. `status` is the HTTP status code even when the body is not JSON.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ApiError {
    pub status: u16,
    pub code: Option<String>,
    pub message: String,
    pub details: Vec<Value>,
    pub reason: Option<String>,
}

impl fmt::Display for ApiError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let mut parts = vec![format!("HTTP {}", self.status)];
        if let Some(code) = &self.code {
            parts.push(format!("code {code}"));
        }
        if let Some(reason) = &self.reason {
            parts.push(format!("reason {reason}"));
        }
        write!(f, "Tokuly API error ({})", parts.join(", "))?;
        if !self.message.is_empty() {
            write!(f, ": {}", self.message)?;
        }
        Ok(())
    }
}

impl error::Error for ApiError {}

/// Everything that can go wrong while making a call.
#[derive(Debug)]
pub enum Error {
    /// Invalid client configuration.
    Config(String),
    /// Invalid service or method name.
    Request(String),
    /// The request could not be encoded as JSON.
    Encode(serde_json::Error),
    /// The HTTP request failed (including timeouts).
    Transport(reqwest::Error),
    /// A successful response was not valid JSON.
    Decode(serde_json::Error),
    /// The server returned a Connect error response.
    Api(ApiError),
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Config(message) | Self::Request(message) => write!(f, "{message}"),
            Self::Encode(err) => write!(f, "failed to encode request: {err}"),
            Self::Transport(err) => write!(f, "Tokuly request failed: {err}"),
            Self::Decode(err) => write!(f, "failed to decode Tokuly response: {err}"),
            Self::Api(err) => write!(f, "{err}"),
        }
    }
}

impl error::Error for Error {
    fn source(&self) -> Option<&(dyn error::Error + 'static)> {
        match self {
            Self::Encode(err) | Self::Decode(err) => Some(err),
            Self::Transport(err) => Some(err),
            Self::Api(err) => Some(err),
            Self::Config(_) | Self::Request(_) => None,
        }
    }
}

/// Whether this server supports passkeys.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct AuthCapabilities {
    pub passkeys_available: bool,
}

/// Result of `AuthService/CheckHandle`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HandleAvailability {
    pub available: bool,
    pub normalized: String,
    /// `INVALID_FORMAT`, `TAKEN` or `RESERVED` when not available.
    pub reason: String,
}


/// One server-streaming Connect JSON response.
///
/// `next_message` returns `Ok(None)` after the end-of-stream frame. Only
/// uncompressed Connect JSON frames are supported.
pub struct ConnectStream {
    inner: Pin<Box<dyn Stream<Item = Result<bytes::Bytes, reqwest::Error>> + Send>>,
    buffer: Vec<u8>,
    status: u16,
    finished: bool,
}

impl ConnectStream {
    /// Reads the next protoJSON response message.
    pub async fn next_message(&mut self) -> Result<Option<Value>, Error> {
        loop {
            if let Some(value) = self.parse_buffered_frame()? {
                return Ok(value);
            }
            match self.inner.next().await {
                Some(Ok(bytes)) => self.buffer.extend_from_slice(&bytes),
                Some(Err(err)) => return Err(Error::Transport(err)),
                None => {
                    return Err(Error::Api(ApiError {
                        status: self.status,
                        code: Some("data_loss".to_owned()),
                        message: "Connect stream ended without an end-of-stream frame".to_owned(),
                        details: Vec::new(),
                        reason: None,
                    }))
                }
            }
        }
    }

    fn parse_buffered_frame(&mut self) -> Result<Option<Option<Value>>, Error> {
        if self.finished {
            return Ok(Some(None));
        }
        if self.buffer.len() < 5 {
            return Ok(None);
        }
        let flags = self.buffer[0];
        let length = u32::from_be_bytes([self.buffer[1], self.buffer[2], self.buffer[3], self.buffer[4]]) as usize;
        if self.buffer.len() < 5 + length {
            return Ok(None);
        }
        let payload: Vec<u8> = self.buffer.drain(..5 + length).skip(5).collect();
        if flags & 0x01 != 0 {
            return Err(Error::Api(ApiError {
                status: self.status,
                code: Some("unimplemented".to_owned()),
                message: "compressed Connect stream frames are not supported".to_owned(),
                details: Vec::new(),
                reason: None,
            }));
        }
        let value: Value = if payload.iter().all(|byte| byte.is_ascii_whitespace()) {
            json!({})
        } else {
            serde_json::from_slice(&payload).map_err(Error::Decode)?
        };
        if flags & 0x02 != 0 {
            self.finished = true;
            if let Some(error) = value.get("error") {
                return Err(Error::Api(ApiError {
                    status: self.status,
                    code: error.get("code").and_then(Value::as_str).map(str::to_owned),
                    message: error
                        .get("message")
                        .and_then(Value::as_str)
                        .map(str::to_owned)
                        .unwrap_or_else(|| "Connect stream failed".to_owned()),
                    details: error
                        .get("details")
                        .and_then(Value::as_array)
                        .cloned()
                        .unwrap_or_default(),
                    reason: None,
                }));
            }
            return Ok(Some(None));
        }
        Ok(Some(Some(value)))
    }
}

/// Builder for [`Client`].
pub struct ClientBuilder {
    base_url: Option<String>,
    token: Option<String>,
    token_provider: Option<Arc<TokenProvider>>,
    timeout: Duration,
    client_name: Option<String>,
}

impl Default for ClientBuilder {
    fn default() -> Self {
        Self {
            base_url: None,
            token: None,
            token_provider: None,
            timeout: Duration::from_secs(10),
            client_name: None,
        }
    }
}

impl ClientBuilder {
    /// Server origin, with or without a trailing slash.
    pub fn base_url(mut self, base_url: impl Into<String>) -> Self {
        self.base_url = Some(base_url.into());
        self
    }

    /// Static bearer token. Mutually exclusive with [`Self::token_provider`].
    pub fn access_token(mut self, token: impl Into<String>) -> Self {
        self.token = Some(token.into());
        self
    }

    /// Called before every request, so it can return a freshly refreshed token.
    /// Mutually exclusive with [`Self::access_token`].
    pub fn token_provider<F>(mut self, provider: F) -> Self
    where
        F: Fn() -> Option<String> + Send + Sync + 'static,
    {
        self.token_provider = Some(Arc::new(provider));
        self
    }

    /// Overall HTTP timeout. Defaults to 10 seconds.
    pub fn timeout(mut self, timeout: Duration) -> Self {
        self.timeout = timeout;
        self
    }

    /// Value of the `x-tokuly-client` header, for example `rust`, `cli` or `studio`.
    pub fn client_name(mut self, name: impl Into<String>) -> Self {
        self.client_name = Some(name.into());
        self
    }

    pub fn build(self) -> Result<Client, Error> {
        let base_url = self
            .base_url
            .ok_or_else(|| Error::Config("base_url is required".to_owned()))?;
        if base_url.trim().is_empty() {
            return Err(Error::Config("base_url must not be empty".to_owned()));
        }

        let token_provider = match (self.token, self.token_provider) {
            (Some(_), Some(_)) => {
                return Err(Error::Config(
                    "use access_token or token_provider, not both".to_owned(),
                ))
            }
            (Some(token), None) => {
                Some(Arc::new(move || Some(token.clone())) as Arc<TokenProvider>)
            }
            (None, Some(provider)) => Some(provider),
            (None, None) => None,
        };

        let client_header = self
            .client_name
            .map(|name| {
                HeaderValue::from_str(&name)
                    .map_err(|err| Error::Config(format!("invalid client name: {err}")))
            })
            .transpose()?;

        let http = reqwest::Client::builder()
            .timeout(self.timeout)
            .user_agent(USER_AGENT)
            .build()
            .map_err(Error::Transport)?;

        Ok(Client {
            http,
            base_url,
            token_provider,
            client_header,
        })
    }
}

/// Async Tokuly API client. Clone it to share the underlying HTTP connection pool.
#[derive(Clone)]
pub struct Client {
    http: reqwest::Client,
    base_url: String,
    token_provider: Option<Arc<TokenProvider>>,
    client_header: Option<HeaderValue>,
}

impl fmt::Debug for Client {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Client")
            .field("base_url", &self.base_url)
            .finish_non_exhaustive()
    }
}

impl Client {
    pub fn builder() -> ClientBuilder {
        ClientBuilder::default()
    }

    /// Calls any unary RPC with a protoJSON request and returns its protoJSON response.
    ///
    /// `request` can be a `serde_json::Value` from `json!` or a `serde_json::Map`; write field
    /// names in lowerCamelCase (`pageRequest`, `displayName`, ...).
    pub async fn call(
        &self,
        service: &str,
        method: &str,
        request: impl Into<Value>,
    ) -> Result<Value, Error> {
        check_segment("service", service)?;
        check_segment("method", method)?;

        let url = format!("{}/{service}/{method}", self.base_url.trim_end_matches('/'));
        let body = serde_json::to_vec(&request.into()).map_err(Error::Encode)?;
        let mut request = self
            .http
            .post(url)
            .header(CONTENT_TYPE, "application/json")
            .header("connect-protocol-version", CONNECT_PROTOCOL_VERSION)
            .body(body);

        if let Some(header) = &self.client_header {
            request = request.header(CLIENT_HEADER, header.clone());
        }
        if let Some(provider) = &self.token_provider {
            if let Some(token) = provider() {
                let value = HeaderValue::from_str(&format!("Bearer {token}"))
                    .map_err(|err| Error::Config(format!("invalid access token: {err}")))?;
                request = request.header(AUTHORIZATION, value);
            }
        }

        let response = request.send().await.map_err(Error::Transport)?;
        let status = response.status();
        let reason = response
            .headers()
            .get(REASON_HEADER)
            .and_then(|value| value.to_str().ok())
            .map(str::to_owned);
        let text = response.text().await.map_err(Error::Transport)?;

        if !status.is_success() {
            return Err(Error::Api(api_error(status, reason, &text)));
        }
        serde_json::from_str(&text).map_err(Error::Decode)
    }


    /// Starts a server-streaming RPC using Connect JSON frames.
    ///
    /// The request itself is one framed JSON message, as Connect requires.
    pub async fn call_stream(
        &self,
        service: &str,
        method: &str,
        request: impl Into<Value>,
    ) -> Result<ConnectStream, Error> {
        check_segment("service", service)?;
        check_segment("method", method)?;

        let url = format!("{}/{service}/{method}", self.base_url.trim_end_matches('/'));
        let body = serde_json::to_vec(&request.into()).map_err(Error::Encode)?;
        let mut frame = Vec::with_capacity(5 + body.len());
        frame.push(0);
        frame.extend_from_slice(&(body.len() as u32).to_be_bytes());
        frame.extend_from_slice(&body);

        let mut request = self
            .http
            .post(url)
            .header(CONTENT_TYPE, "application/connect+json")
            .header("connect-protocol-version", CONNECT_PROTOCOL_VERSION)
            .header("accept", "application/connect+json")
            .body(frame);

        if let Some(header) = &self.client_header {
            request = request.header(CLIENT_HEADER, header.clone());
        }
        if let Some(provider) = &self.token_provider {
            if let Some(token) = provider() {
                let value = HeaderValue::from_str(&format!("Bearer {token}"))
                    .map_err(|err| Error::Config(format!("invalid access token: {err}")))?;
                request = request.header(AUTHORIZATION, value);
            }
        }

        let response = request.send().await.map_err(Error::Transport)?;
        let status = response.status();
        if !status.is_success() {
            let reason = response
                .headers()
                .get(REASON_HEADER)
                .and_then(|value| value.to_str().ok())
                .map(str::to_owned);
            let text = response.text().await.map_err(Error::Transport)?;
            return Err(Error::Api(api_error(status, reason, &text)));
        }
        Ok(ConnectStream {
            inner: Box::pin(response.bytes_stream()),
            buffer: Vec::new(),
            status: status.as_u16(),
            finished: false,
        })
    }

    /// `tokuly.identity.v1.AuthService/GetAuthCapabilities`.
    pub async fn get_auth_capabilities(&self) -> Result<AuthCapabilities, Error> {
        let response = self
            .call(AUTH_SERVICE, "GetAuthCapabilities", json!({}))
            .await?;
        Ok(AuthCapabilities {
            passkeys_available: response
                .get("capabilities")
                .and_then(|capabilities| capabilities.get("passkeysAvailable"))
                .and_then(Value::as_bool)
                .unwrap_or(false),
        })
    }

    /// `tokuly.identity.v1.AuthService/CheckHandle`.
    pub async fn check_handle(&self, handle: &str) -> Result<HandleAvailability, Error> {
        let response = self
            .call(AUTH_SERVICE, "CheckHandle", json!({ "handle": handle }))
            .await?;
        Ok(HandleAvailability {
            available: response
                .get("available")
                .and_then(Value::as_bool)
                .unwrap_or(false),
            normalized: response
                .get("normalized")
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned(),
            reason: response
                .get("reason")
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned(),
        })
    }
}

fn check_segment(kind: &str, value: &str) -> Result<(), Error> {
    if value.is_empty()
        || value
            .chars()
            .any(|c| c.is_whitespace() || matches!(c, '/' | '?' | '#'))
    {
        return Err(Error::Request(format!("invalid {kind}: {value:?}")));
    }
    Ok(())
}

fn api_error(status: StatusCode, reason: Option<String>, body: &str) -> ApiError {
    let parsed = serde_json::from_str::<Value>(body).ok();
    let fallback = if body.trim().is_empty() {
        status
            .canonical_reason()
            .unwrap_or("request failed")
            .to_owned()
    } else {
        body.trim().to_owned()
    };
    ApiError {
        status: status.as_u16(),
        code: parsed
            .as_ref()
            .and_then(|value| value.get("code"))
            .and_then(Value::as_str)
            .map(str::to_owned),
        message: parsed
            .as_ref()
            .and_then(|value| value.get("message"))
            .and_then(Value::as_str)
            .map(str::to_owned)
            .unwrap_or(fallback),
        details: parsed
            .as_ref()
            .and_then(|value| value.get("details"))
            .and_then(Value::as_array)
            .cloned()
            .unwrap_or_default(),
        reason,
    }
}

pub mod generated;
