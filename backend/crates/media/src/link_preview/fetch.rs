//! Fetching a page for its preview metadata, within strict limits.
//!
//! One fetch costs at most [`TOTAL_TIMEOUT`] of wall-clock time (unless its
//! caller says otherwise),
//! [`MAX_BODY_BYTES`] of downloaded (decompressed) body and
//! [`MAX_REDIRECTS`] redirect hops. Redirects are followed by hand so that
//! every hop passes the SSRF checks of `tokuly_core::egress`.
use std::time::{Duration, SystemTime};

use reqwest::{StatusCode, header};
use tokio::time::Instant;
use tokuly_core::{
    cache::Cache,
    egress::{self, Policy, Refusal, check_url, pauses},
};
use url::Url;

pub const TOTAL_TIMEOUT: Duration = Duration::from_secs(5);
pub const MAX_BODY_BYTES: usize = 1024 * 1024;
/// Short links often chain (a share link, a tracker, the canonical address).
pub const MAX_REDIRECTS: usize = 5;

/// A fetched document.
#[derive(Debug)]
pub struct Page {
    /// Where the content finally came from (after redirects).
    pub url: Url,
    /// The `Content-Type` header, lowercased.
    pub content_type: String,
    /// The values of its `Link` headers.
    pub links: Vec<String>,
    /// At most the limit of the fetch ([`MAX_BODY_BYTES`] for pages);
    /// longer bodies are cut off.
    pub body: bytes::Bytes,
    /// Whether the body was longer than the limit (and was cut off).
    pub truncated: bool,
}

#[derive(Debug)]
pub enum FetchError {
    /// The URL, a redirect target or a resolved address is off limits.
    Refused(Refusal),
    /// The server answered, but not with a usable document.
    Status {
        status: StatusCode,
        /// How long it asks to be left alone (`Retry-After`, RFC 9110 section 10.2.3).
        retry_after: Option<Duration>,
    },
    TooManyRedirects,
    Timeout,
    /// The site was not reached at all: its name does not resolve, nobody
    /// takes the connection, or its certificate does not hold.
    Unreached(String),
    /// The connection broke or was not HTTP.
    Network(String),
}

/// A [`FetchError`] and where it came from.
#[derive(Debug)]
pub struct Failed {
    pub error: FetchError,
    /// The address that failed: after redirects, another one than was asked for.
    pub at: Url,
}

impl Failed {
    /// How long the site asks to be left alone.
    pub fn retry_after(&self) -> Option<Duration> {
        match self.error {
            FetchError::Status { retry_after, .. } => retry_after,
            _ => None,
        }
    }

    /// What this failure means for the next request to `asked`: how long the
    /// address (or its site, if that is what failed) is left alone; `None` when it
    /// is no failure to ask but what the site says, or a refusal of ours, and stands.
    pub async fn pause(&self, cache: &Cache, asked: &Url) -> Option<Duration> {
        if self.error.may_pass() {
            let site = self.error.is_of_the_site().then_some(&self.at);
            return Some(pauses::failed(cache, pauses::Failure { asked, site, retry_after: self.retry_after() }).await);
        }
        if matches!(self.error, FetchError::Status { .. }) {
            pauses::answered(cache, asked).await;
        }
        None
    }
}

impl FetchError {
    fn status(response: &reqwest::Response) -> Self {
        Self::Status { status: response.status(), retry_after: retry_after(response.headers(), SystemTime::now()) }
    }

    /// Whether the same request may get an answer a little later: the site
    /// was not reached, is in trouble or asks to wait. Otherwise this is what
    /// it says of the page, or a refusal of ours, and both stand.
    pub fn may_pass(&self) -> bool {
        match self {
            Self::Timeout | Self::Unreached(_) | Self::Network(_) => true,
            Self::Status { status, .. } => status_may_pass(*status),
            Self::Refused(_) | Self::TooManyRedirects => false,
        }
    }

    /// Whether it is the whole site that cannot be asked now, not only this address.
    fn is_of_the_site(&self) -> bool {
        match self {
            Self::Unreached(_) => true,
            Self::Status { status, .. } => status_is_of_the_site(*status),
            Self::Refused(_) | Self::TooManyRedirects | Self::Timeout | Self::Network(_) => false,
        }
    }
}

/// Whether an answer with this status says nothing about what was asked for:
/// the server is in trouble or asks to wait.
pub(crate) fn status_may_pass(status: StatusCode) -> bool {
    status.is_server_error()
        || matches!(status, StatusCode::REQUEST_TIMEOUT | StatusCode::TOO_EARLY | StatusCode::TOO_MANY_REQUESTS)
}

/// Whether a server answers so when it takes nobody now, whatever they ask for.
pub(crate) fn status_is_of_the_site(status: StatusCode) -> bool {
    matches!(status, StatusCode::TOO_MANY_REQUESTS | StatusCode::SERVICE_UNAVAILABLE)
}

/// The wait a `Retry-After` header names, in seconds or as a date.
pub(crate) fn retry_after(headers: &header::HeaderMap, now: SystemTime) -> Option<Duration> {
    let value = headers.get(header::RETRY_AFTER)?.to_str().ok()?.trim();
    match value.parse() {
        Ok(seconds) => Some(Duration::from_secs(seconds)),
        Err(_) => httpdate::parse_http_date(value).ok()?.duration_since(now).ok(),
    }
}

impl std::fmt::Display for FetchError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Refused(refusal) => write!(f, "refused: {refusal}"),
            Self::Status { status, .. } => write!(f, "HTTP {status}"),
            Self::TooManyRedirects => write!(f, "more than {MAX_REDIRECTS} redirects"),
            Self::Timeout => write!(f, "no answer in time"),
            Self::Unreached(detail) => write!(f, "not reached: {detail}"),
            Self::Network(detail) => write!(f, "network: {detail}"),
        }
    }
}

/// An HTTP client that can only talk to what `policy` permits.
pub fn guarded_client(policy: Policy, user_agent: &str) -> anyhow::Result<reqwest::Client> {
    guarded_client_within(policy, user_agent, TOTAL_TIMEOUT)
}

/// [`guarded_client`] whose requests may take up to `limit`.
pub fn guarded_client_within(policy: Policy, user_agent: &str, limit: Duration) -> anyhow::Result<reqwest::Client> {
    // Hops are followed (and checked) by `fetch`.
    egress::client_builder(Some(policy), limit)
        .user_agent(user_agent)
        // Every preview goes to a different site; keeping connections around
        // buys nothing.
        .pool_max_idle_per_host(0)
        .connect_timeout(Duration::from_secs(3))
        .build()
        .map_err(|e| anyhow::anyhow!("link preview http client: {e}"))
}

fn network_error(error: reqwest::Error) -> FetchError {
    match egress::refusal_of(&error) {
        Some(refusal) => FetchError::Refused(refusal),
        None if error.is_connect() => FetchError::Unreached(format!("{error:#}")),
        None if error.is_timeout() => FetchError::Timeout,
        None => FetchError::Network(format!("{error:#}")),
    }
}

/// GETs `url`, following up to [`MAX_REDIRECTS`] checked redirects, and
/// reads at most [`MAX_BODY_BYTES`] of the answer.
pub async fn fetch(client: &reqwest::Client, policy: Policy, url: Url, accept: &str) -> Result<Page, Failed> {
    fetch_limited(client, policy, url, accept, MAX_BODY_BYTES).await
}

/// [`fetch`] with another body limit: at most `max_bytes` are kept, and
/// [`Page::truncated`] says whether there was more.
pub async fn fetch_limited(
    client: &reqwest::Client,
    policy: Policy,
    url: Url,
    accept: &str,
    max_bytes: usize,
) -> Result<Page, Failed> {
    fetch_until(client, policy, url, accept, max_bytes, Instant::now() + TOTAL_TIMEOUT).await
}

/// [`fetch_limited`] that ends at `deadline`: for a second request within
/// the time of the first.
pub async fn fetch_until(
    client: &reqwest::Client,
    policy: Policy,
    url: Url,
    accept: &str,
    max_bytes: usize,
    deadline: Instant,
) -> Result<Page, Failed> {
    let mut at = url;
    let fetched = tokio::time::timeout_at(deadline, fetch_unbounded(client, policy, &mut at, accept, max_bytes)).await;
    fetched.unwrap_or(Err(FetchError::Timeout)).map_err(|error| Failed { error, at })
}

/// `url` is the address of the hop it is at.
async fn fetch_unbounded(
    client: &reqwest::Client,
    policy: Policy,
    url: &mut Url,
    accept: &str,
    max_bytes: usize,
) -> Result<Page, FetchError> {
    for _hop in 0..=MAX_REDIRECTS {
        check_url(url, policy).map_err(FetchError::Refused)?;
        let mut response = client
            .get(url.clone())
            .header(header::ACCEPT, accept)
            .header(header::ACCEPT_LANGUAGE, "ja,en;q=0.8")
            .send()
            .await
            .map_err(network_error)?;
        // Belt and braces: whatever we ended up connected to must be permitted.
        egress::check_peer(&response, policy).map_err(FetchError::Refused)?;

        let status = response.status();
        if status.is_redirection() {
            let location = response.headers().get(header::LOCATION).and_then(|value| value.to_str().ok());
            let Some(next) = location.and_then(|location| url.join(location).ok()) else {
                return Err(FetchError::status(&response));
            };
            *url = next;
            continue;
        }
        if !status.is_success() {
            return Err(FetchError::status(&response));
        }

        let content_type = response
            .headers()
            .get(header::CONTENT_TYPE)
            .and_then(|value| value.to_str().ok())
            .unwrap_or_default()
            .to_ascii_lowercase();
        let links = response.headers().get_all(header::LINK).iter();
        let links = links.filter_map(|value| value.to_str().ok()).map(str::to_owned).collect();
        // One byte more than the limit tells a body of exactly the limit
        // from a longer one.
        let mut body = egress::read_capped(&mut response, max_bytes.saturating_add(1)).await.map_err(network_error)?;
        let truncated = body.len() > max_bytes;
        body.truncate(max_bytes);
        return Ok(Page { url: url.clone(), content_type, links, body, truncated });
    }
    Err(FetchError::TooManyRedirects)
}

#[cfg(test)]
mod tests {
    use std::sync::{
        Arc,
        atomic::{AtomicUsize, Ordering},
    };

    use tokio::io::{AsyncReadExt as _, AsyncWriteExt as _};

    use super::*;

    /// A page that sends its reader to `localhost`, a name for a loopback
    /// address on every system, and what is there. Returns its port and how
    /// many requests came.
    async fn site_leading_inward() -> (u16, Arc<AtomicUsize>) {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let hits = Arc::new(AtomicUsize::new(0));
        let counted = hits.clone();
        tokio::spawn(async move {
            while let Ok((mut socket, _)) = listener.accept().await {
                counted.fetch_add(1, Ordering::Relaxed);
                let mut request = [0u8; 4096];
                let read = socket.read(&mut request).await.unwrap_or_default();
                let answer = if request[..read].starts_with(b"GET /inside") {
                    "HTTP/1.1 200 OK\r\ncontent-length: 6\r\nconnection: close\r\n\r\nsecret".to_owned()
                } else {
                    format!(
                        "HTTP/1.1 302 Found\r\nlocation: http://localhost:{port}/inside\r\ncontent-length: 0\r\nconnection: close\r\n\r\n"
                    )
                };
                let _ = socket.write_all(answer.as_bytes()).await;
            }
        });
        (port, hits)
    }

    #[test]
    fn a_wait_is_named_in_seconds_or_as_a_date() {
        let now = httpdate::parse_http_date("Fri, 25 Dec 2026 00:00:00 GMT").unwrap();
        let wait = |value: &'static str| {
            let value = header::HeaderValue::from_static(value);
            retry_after(&header::HeaderMap::from_iter([(header::RETRY_AFTER, value)]), now)
        };
        assert_eq!(wait("120"), Some(Duration::from_secs(120)));
        assert_eq!(wait("Fri, 25 Dec 2026 01:00:00 GMT"), Some(Duration::from_secs(3600)));
        for none in ["Thu, 24 Dec 2026 00:00:00 GMT", "-5", "soon", ""] {
            assert_eq!(wait(none), None, "{none}");
        }
        assert_eq!(retry_after(&header::HeaderMap::new(), now), None);
    }

    /// The name of a redirect says nothing of where it leads: what counts is
    /// the address it resolves to when the hop is made.
    #[tokio::test]
    async fn a_redirect_to_a_name_with_an_inward_address_is_not_followed() {
        let test = Policy { allow_loopback: true };
        let (port, hits) = site_leading_inward().await;
        let start = Url::parse(&format!("http://127.0.0.1:{port}/")).unwrap();

        // The first page is on loopback itself, so the checks of the URL and
        // of the peer let loopback through here; the names go through the
        // client's resolver, with the rules of production.
        let client = guarded_client(Policy::default(), "test").unwrap();
        let refused = fetch(&client, test, start.clone(), "*/*").await.unwrap_err().error;
        assert!(matches!(refused, FetchError::Refused(Refusal::Address(ip)) if ip.is_loopback()), "{refused}");
        assert_eq!(hits.load(Ordering::Relaxed), 1, "only the page that redirects was asked");

        // It is the address that was refused: the redirect itself works.
        let open = guarded_client(test, "test").unwrap();
        assert_eq!(fetch(&open, test, start, "*/*").await.unwrap().body.as_ref(), b"secret");
        assert_eq!(hits.load(Ordering::Relaxed), 3);
    }
}
