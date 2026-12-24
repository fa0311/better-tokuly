//! Link previews: Open Graph / Twitter-card metadata of a web page, plus
//! recognition of links that embed (YouTube, Spotify, this instance).
//!
//! Other domains call [`link_preview`]; clients call
//! `MediaService.GetLinkPreview`. Both go through [`Previews::preview`]:
//!
//! 1. the URL is normalised and validated;
//! 2. links to this instance are answered without any request (the client
//!    renders them natively, with the viewer's own permissions);
//! 3. the `link_previews` table answers repeat lookups, including "nothing
//!    to show" results, so a URL pasted into a busy chat is fetched once;
//! 4. otherwise the page (or the provider's oEmbed document) is fetched
//!    under the limits in [`fetch`] and the SSRF rules of `tokuly_core::egress`;
//! 5. a page without a title or a picture that names an oEmbed endpoint
//!    ([`oembed`]) has it asked, once, under the same limits and in what is
//!    left of the page's time.
//!
//! A failed or refused fetch is not an error for the caller: the link then
//! has the plain preview of [`plain`], its host and nothing else, and the
//! reason is logged. Every such preview looks the same, so it says nothing
//! about what stands behind an address we refuse to reach.
//!
//! The pictures of a preview are never handed out as the other site's
//! addresses: [`image_proxy`] serves them from this instance, so viewing a
//! preview tells the other site nothing about the viewer.
use std::{sync::OnceLock, time::Duration};

use sha2::{Digest as _, Sha256};
use tokuly_core::prelude::*;
use tokuly_proto::media::LinkPreview;
use url::Url;

pub mod card_image;
pub mod embed;
pub mod fetch;
pub mod html;
pub mod image_proxy;
mod oembed;

use embed::Embed;
use fetch::{FetchError, Page};
use html::PageMeta;
use oembed::OEmbed;
use tokio::time::Instant;
use tokuly_core::{egress::Policy, host::Host};

/// How long a found preview / a "nothing to show" result is reused.
const POSITIVE_TTL_SECONDS: i64 = 7 * 24 * 3600;
const NEGATIVE_TTL_SECONDS: i64 = 30 * 60;
/// How long the result of a failure that may pass is reused: long enough that
/// a server in trouble is not asked by everyone, and gone by the next look
/// ([`Looked::again`]).
const PASSING_TTL_SECONDS: i64 = 60;
/// When a link is looked at again after a failure that may pass, from the
/// look before.
const LOOK_AGAIN_AFTER: [Duration; 2] = [Duration::from_secs(2 * 60), Duration::from_secs(30 * 60)];
/// Time for the second look at a page, as a browser: some shops and
/// newspapers let an unknown client wait for just over five seconds.
const SECOND_LOOK_TIMEOUT: Duration = Duration::from_secs(10);
/// Cached rows older than this are deleted by the janitor.
pub(crate) const CACHE_RETENTION_DAYS: i32 = 30;
const MAX_URL_LENGTH: usize = 2048;
/// Longest address of a picture or an endpoint that is kept, as written by a
/// page. A picture's travels with every copy of the preview, and one much
/// longer than this could not be asked for through [`image_proxy`] anyway.
const MAX_REFERENCE_LENGTH: usize = 8 * 1024;
/// Fetches per minute towards one server, across all users: we must not be
/// usable as a traffic amplifier against someone else's site.
const HOST_FETCHES_PER_MINUTE: u32 = 30;

/// How the fetcher names itself. Many sites (TikTok, Reddit, newspapers)
/// hand their Open Graph tags only to the crawlers they know and a
/// script-only page to everyone else, so the name says what this is, a
/// link-preview bot, and whose markup it reads, as the bots of other
/// messengers do.
fn crawler_user_agent(public_url: &str) -> String {
    format!("Mozilla/5.0 (compatible; TokulyBot/1.0; +{public_url}) facebookexternalhit/1.1 Twitterbot/1.0")
}

/// The second try: some sites answer unknown bots slowly or not at all and
/// an ordinary browser at once.
const BROWSER_USER_AGENT: &str =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const HTML_ACCEPT: &str = "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5";
const JSON_ACCEPT: &str = "application/json";

/// The link preview fetcher: a guarded HTTP client and its policy.
pub struct Previews {
    /// Asks as a link-preview crawler ([`crawler_user_agent`]).
    client: reqwest::Client,
    /// Asks as a browser would ([`BROWSER_USER_AGENT`]): the second try for a
    /// page the first one got nothing from.
    browser: reqwest::Client,
    policy: Policy,
    /// Bounds the pictures [`image_proxy`] fetches and decodes at once.
    work_slots: tokio::sync::Semaphore,
    /// Bounds the pictures [`image_proxy`] decodes at once.
    decode_slots: tokio::sync::Semaphore,
    /// The pictures waiting for a work slot.
    waiting: image_proxy::Waiting,
}

/// What a look at a link brought.
#[derive(Debug, Clone, PartialEq)]
pub struct Looked {
    pub preview: Option<LinkPreview>,
    /// The page was not read for a reason that may pass: no answer in time, a
    /// server in trouble, or too many links this minute to ask at all.
    pub passing: bool,
}

impl Looked {
    /// When whoever keeps the preview looks again, after `before` earlier
    /// looks; `None` when this one stands. Keeping a preview that failed for a
    /// passing reason would leave the link bare for good.
    pub fn again(&self, before: u8) -> Option<Duration> {
        LOOK_AGAIN_AFTER.get(usize::from(before)).copied().filter(|_| self.passing)
    }

    /// Whether whoever keeps the preview puts this one in the place of what
    /// `before` earlier looks found. A later look is there to fill a gap: one
    /// that brought no more than the bare link leaves what was found.
    pub fn replaces(&self, before: u8) -> bool {
        before == 0
            || self.preview.as_ref().is_some_and(|preview| {
                [&preview.title, &preview.description, &preview.image_url, &preview.embed_id]
                    .iter()
                    .any(|text| !text.is_empty())
            })
    }
}

/// The oEmbed endpoint of one preview, for both looks at its page: one is
/// asked per preview, whatever its pages name.
#[derive(Default)]
struct Endpoint {
    asked: bool,
    /// It did not answer for a reason that may pass.
    passing: bool,
}

impl Endpoint {
    /// A preview that was made; one with a gap the endpoint may fill later does not stand.
    fn looked(&self, preview: LinkPreview) -> Looked {
        let gap = preview.title.is_empty() || preview.image_url.is_empty();
        Looked { passing: self.passing && gap, preview: Some(preview) }
    }
}

/// Fetches (or recalls) the preview of `url`: the plain one ([`plain`]) when
/// the page has nothing to show, cannot be reached, or may not be fetched.
/// `None` only for a page of this instance that is not one thing. The only
/// error is `URL_INVALID` (besides infrastructure failures). Its
/// `image_url` and `favicon_url` are URLs of this instance
/// ([`image_proxy`]), whatever the page referred to.
///
/// Callers are expected to rate-limit their own users; the fetch itself is
/// throttled per target host.
pub async fn link_preview(core: &Core, url: &str) -> AppResult<Looked> {
    static STRICT: OnceLock<Previews> = OnceLock::new();
    let previews = match STRICT.get() {
        Some(previews) => previews,
        None => {
            let built = Previews::new(Policy::default(), core.cfg.public_url()).map_err(AppError::internal)?;
            STRICT.get_or_init(|| built)
        }
    };
    previews.look(core, url).await
}

/// The preview of a link to another site when none could be made: where the
/// link leads, by its host, and nothing else. `None` for a page of this
/// instance, which clients show themselves.
pub fn plain(core: &Core, url: &Url) -> Option<LinkPreview> {
    if embed::is_own(url, core.cfg.public_url()) {
        return None;
    }
    let host = url.host_str().unwrap_or_default();
    Some(LinkPreview {
        url: url.to_string(),
        site_name: host.strip_prefix("www.").unwrap_or(host).to_owned(),
        ..Default::default()
    })
}

/// [`plain`] for a caller that may not ask for a fetch right now (one person
/// sending link after link), with the reason logged like every other.
pub fn plain_unasked(core: &Core, url: &str) -> AppResult<Looked> {
    let url = normalize_url(url)?;
    let preview = plain(core, &url);
    if preview.is_some() {
        log_no_preview(&url, &NoPreview::TooMany("sender"), None);
    }
    Ok(Looked { passing: preview.is_some(), preview })
}

/// Parses and normalises a user-supplied URL: http(s), with a host, without
/// fragment, of sane length.
pub fn normalize_url(input: &str) -> AppResult<Url> {
    let input = input.trim();
    ensure!(!input.is_empty() && input.len() <= MAX_URL_LENGTH, invalid, "URL_INVALID", "the URL is empty or too long");
    let mut url = Url::parse(input).map_err(|_| AppError::invalid("URL_INVALID", "not a valid URL"))?;
    ensure!(
        matches!(url.scheme(), "http" | "https") && url.host_str().is_some_and(|h| !h.is_empty()),
        invalid,
        "URL_INVALID",
        "only http(s) links have previews"
    );
    url.set_fragment(None);
    Ok(url)
}

fn cache_key(url: &Url) -> String {
    hex::encode(Sha256::digest(url.as_str().as_bytes()))
}

/// The server of `url`, as its allowances are counted: one, however its name
/// is spelled.
fn server(url: &Url) -> String {
    let host = Host::of(url).map(|host| host.to_string()).unwrap_or_default();
    format!("{host}:{}", url.port_or_known_default().unwrap_or(0))
}

/// An absolute http(s) URL for `reference` as found in `page`; empty when it
/// is missing, too long or points anywhere else (`data:`, `javascript:`…).
fn resolve_reference(page: &Url, reference: &str) -> String {
    let reference = reference.trim();
    if reference.is_empty() {
        return String::new();
    }
    match page.join(reference) {
        Ok(url) if matches!(url.scheme(), "http" | "https") && url.as_str().len() <= MAX_REFERENCE_LENGTH => url.into(),
        _ => String::new(),
    }
}

/// What `page` says of itself, its references resolved: a picture that is no
/// http(s) address counts as none.
fn page_meta(page: &Page) -> PageMeta {
    let mut meta = html::extract(&html::decode(&page.body, &page.content_type));
    meta.image = resolve_reference(&page.url, &meta.image);
    let favicon = if meta.favicon.is_empty() { "/favicon.ico" } else { &meta.favicon };
    meta.favicon = resolve_reference(&page.url, favicon);
    meta
}

/// The preview of a page's metadata ([`page_meta`]), or `None` when it offers nothing to show.
fn preview_from_meta(requested: &Url, page: &Url, meta: PageMeta) -> Option<LinkPreview> {
    if meta.title.is_empty() && meta.description.is_empty() && meta.image.is_empty() {
        return None;
    }
    let site_name = if meta.site_name.is_empty() {
        page.host_str().unwrap_or_default().trim_start_matches("www.").to_owned()
    } else {
        meta.site_name
    };
    Some(LinkPreview {
        url: requested.to_string(),
        title: meta.title,
        description: meta.description,
        site_name,
        image_url: meta.image,
        favicon_url: meta.favicon,
        image_width: meta.image_width,
        image_height: meta.image_height,
        ..Default::default()
    })
}

/// A link straight to an image previews as that image.
fn preview_from_image(requested: &Url, page: &Page) -> LinkPreview {
    let file_name = page.url.path_segments().and_then(|mut segments| segments.next_back()).unwrap_or_default();
    LinkPreview {
        url: requested.to_string(),
        title: file_name.to_owned(),
        site_name: page.url.host_str().unwrap_or_default().to_owned(),
        image_url: page.url.to_string(),
        ..Default::default()
    }
}

/// The preview of a recognised embed, from its oEmbed document when there is one.
fn preview_from_embed(requested: &Url, embed: &Embed, document: Option<OEmbed>) -> LinkPreview {
    let document = document.unwrap_or_default();
    let image_url = if document.thumbnail_url.is_empty() {
        embed.fallback_image().unwrap_or_default()
    } else {
        document.thumbnail_url
    };
    LinkPreview {
        url: requested.to_string(),
        title: document.title,
        description: document.author_name,
        site_name: embed.site_name().to_owned(),
        image_url,
        image_width: document.thumbnail_width,
        image_height: document.thumbnail_height,
        embed_provider: embed.provider.to_owned(),
        embed_id: embed.id.clone(),
        ..Default::default()
    }
}

impl Previews {
    pub fn new(policy: Policy, public_url: &str) -> anyhow::Result<Self> {
        Ok(Self {
            client: fetch::guarded_client(policy, &crawler_user_agent(public_url))?,
            browser: fetch::guarded_client_within(policy, BROWSER_USER_AGENT, SECOND_LOOK_TIMEOUT)?,
            policy,
            work_slots: tokio::sync::Semaphore::new(image_proxy::WORK_SLOTS),
            decode_slots: tokio::sync::Semaphore::new(image_proxy::DECODE_SLOTS),
            waiting: image_proxy::Waiting::new(),
        })
    }

    /// The preview alone, for a caller that keeps nothing.
    pub async fn preview(&self, core: &Core, input: &str) -> AppResult<Option<LinkPreview>> {
        Ok(self.look(core, input).await?.preview)
    }

    /// See [`link_preview`].
    pub async fn look(&self, core: &Core, input: &str) -> AppResult<Looked> {
        // The cache keeps the pictures' own addresses (the proxy needs them
        // to sign); clients only ever get the proxied ones.
        let Looked { preview, passing } = self.look_unproxied(core, input).await?;
        Ok(Looked { preview: preview.map(|preview| image_proxy::proxied(core, preview)), passing })
    }

    async fn look_unproxied(&self, core: &Core, input: &str) -> AppResult<Looked> {
        let url = normalize_url(input)?;
        let embed = embed::recognise(&url, core.cfg.public_url());
        if embed::is_own(&url, core.cfg.public_url()) {
            // Our own pages are never fetched: the client shows them natively.
            let preview = embed.map(|embed| LinkPreview {
                url: url.to_string(),
                site_name: embed.site_name().to_owned(),
                embed_provider: embed.provider.to_owned(),
                embed_id: embed.id,
                ..Default::default()
            });
            return Ok(Looked { preview, passing: false });
        }

        let key = cache_key(&url);
        let or_plain = |found: Looked| Looked { preview: found.preview.or_else(|| plain(core, &url)), ..found };
        if let Some(cached) = self.cached(core, &key).await? {
            return Ok(or_plain(cached));
        }
        if !self.may_fetch_from(core, &url).await {
            log_no_preview(&url, &NoPreview::TooMany("host"), None);
            // Not cached: the next minute may succeed.
            return Ok(or_plain(Looked { preview: None, passing: true }));
        }

        let found = match &embed {
            Some(embed) => self.fetch_embed(&url, embed).await,
            None => self.fetch_page(core, &url).await,
        };
        self.store(core, &key, &url, &found).await?;
        Ok(or_plain(found))
    }

    /// Whether the server of `url` may get one more page request from us
    /// this minute (pictures have their own budget, see [`image_proxy`]).
    async fn may_fetch_from(&self, core: &Core, url: &Url) -> bool {
        core.cache
            .rate_limit(
                &format!("media:preview-host:{}", server(url)),
                HOST_FETCHES_PER_MINUTE,
                Duration::from_secs(60),
            )
            .await
            .is_ok()
    }

    /// The preview of a page: asked as a crawler, and once more as a browser
    /// when that got nothing a second look could change.
    async fn fetch_page(&self, core: &Core, url: &Url) -> Looked {
        let mut endpoint = Endpoint::default();
        let first = match self.page_preview(core, &self.client, url, fetch::TOTAL_TIMEOUT, &mut endpoint).await {
            Ok(preview) => return endpoint.looked(preview),
            Err(reason) => reason,
        };
        if !first.worth_asking_as_a_browser() {
            log_no_preview(url, &first, None);
            return Looked { preview: None, passing: first.may_pass() };
        }
        match self.page_preview(core, &self.browser, url, SECOND_LOOK_TIMEOUT, &mut endpoint).await {
            Ok(preview) => endpoint.looked(preview),
            Err(second) => {
                log_no_preview(url, &first, Some(&second));
                Looked { preview: None, passing: endpoint.passing || first.may_pass() || second.may_pass() }
            }
        }
    }

    /// One look at a page, its oEmbed endpoint included, within `limit`.
    async fn page_preview(
        &self,
        core: &Core,
        client: &reqwest::Client,
        url: &Url,
        limit: Duration,
        asked: &mut Endpoint,
    ) -> Result<LinkPreview, NoPreview> {
        let deadline = Instant::now() + limit;
        let page = fetch::fetch_until(client, self.policy, url.clone(), HTML_ACCEPT, fetch::MAX_BODY_BYTES, deadline)
            .await
            .map_err(NoPreview::Fetch)?;
        if page.content_type.starts_with("text/html") || page.content_type.starts_with("application/xhtml") {
            let mut meta = page_meta(&page);
            if (meta.title.is_empty() || meta.image.is_empty())
                && !asked.asked
                && let Some(endpoint) = oembed::endpoint(url, &page, &meta)
                && !embed::is_own(&endpoint, core.cfg.public_url())
            {
                asked.asked = true;
                // Its server has the same allowance as one whose page is
                // linked, or pages naming somebody else's endpoint would lead
                // around it.
                let failed = if self.may_fetch_from(core, &endpoint).await {
                    match self.ask_endpoint(client, &endpoint, deadline).await {
                        Ok(document) => {
                            document.unwrap_or_default().fill(&mut meta);
                            None
                        }
                        Err(error) => Some(NoPreview::Fetch(error)),
                    }
                } else {
                    Some(NoPreview::TooMany("oEmbed endpoint's host"))
                };
                if let Some(reason) = failed {
                    asked.passing = reason.may_pass();
                    log_no_preview(&endpoint, &reason, None);
                }
            }
            preview_from_meta(url, &page.url, meta).ok_or(NoPreview::NoMetadata)
        } else if page.content_type.starts_with("image/") {
            Ok(preview_from_image(url, &page))
        } else {
            Err(NoPreview::NotAPage(page.content_type))
        }
    }

    /// The document of an oEmbed endpoint, `None` when the answer is none:
    /// under the rules and limits of a page, and at the latest at `deadline`.
    async fn ask_endpoint(
        &self,
        client: &reqwest::Client,
        endpoint: &Url,
        deadline: Instant,
    ) -> Result<Option<OEmbed>, FetchError> {
        let answer =
            fetch::fetch_until(client, self.policy, endpoint.clone(), JSON_ACCEPT, fetch::MAX_BODY_BYTES, deadline)
                .await?;
        Ok(OEmbed::read(&answer))
    }

    /// Embeds always have a preview (the embed itself); the provider's
    /// oEmbed document only adds a title and thumbnail.
    async fn fetch_embed(&self, url: &Url, embed: &Embed) -> Looked {
        let mut passing = false;
        let document = match embed.oembed_url(url) {
            Some(endpoint) => {
                match self.ask_endpoint(&self.client, &endpoint, Instant::now() + fetch::TOTAL_TIMEOUT).await {
                    Ok(document) => document,
                    Err(error) => {
                        let reason = NoPreview::Fetch(error);
                        log_no_preview(url, &reason, None);
                        passing = reason.may_pass();
                        None
                    }
                }
            }
            None => None,
        };
        Looked { preview: Some(preview_from_embed(url, embed, document)), passing }
    }

    /// `Some(result)` when the cache holds a fresh answer (which may be
    /// "nothing to show").
    async fn cached(&self, core: &Core, key: &str) -> AppResult<Option<Looked>> {
        let row: Option<(Option<serde_json::Value>, bool)> = sqlx::query_as(
            "SELECT preview, passing FROM link_previews
             WHERE url_hash = $1 AND fetched_at > now() - make_interval(secs =>
                 CASE WHEN passing THEN $4 WHEN preview IS NULL THEN $2 ELSE $3 END)",
        )
        .bind(key)
        .bind(NEGATIVE_TTL_SECONDS as f64)
        .bind(POSITIVE_TTL_SECONDS as f64)
        .bind(PASSING_TTL_SECONDS as f64)
        .fetch_optional(&core.db)
        .await?;
        Ok(row.map(|(preview, passing)| Looked {
            preview: preview.and_then(|json| serde_json::from_value(json).ok()),
            passing,
        }))
    }

    async fn store(&self, core: &Core, key: &str, url: &Url, found: &Looked) -> AppResult<()> {
        let json = found
            .preview
            .as_ref()
            .map(serde_json::to_value)
            .transpose()
            .map_err(|e| AppError::internal(anyhow::anyhow!("preview encode: {e}")))?;
        sqlx::query(
            "INSERT INTO link_previews (url_hash, url, preview, passing, fetched_at) VALUES ($1, $2, $3, $4, now())
             ON CONFLICT (url_hash) DO UPDATE
             SET url = EXCLUDED.url, preview = EXCLUDED.preview, passing = EXCLUDED.passing, fetched_at = now()",
        )
        .bind(key)
        .bind(url.as_str())
        .bind(json)
        .bind(found.passing)
        .execute(&core.db)
        .await?;
        Ok(())
    }
}

/// A picture of a preview that could not be fetched, with its reason (the
/// host only, as below).
fn log_failure(url: &Url, error: &FetchError) {
    let host = url.host_str().unwrap_or_default();
    match error {
        FetchError::Refused(refusal) => tracing::warn!(host, %refusal, "link preview refused"),
        reason => tracing::info!(host, %reason, "link preview picture not fetched"),
    }
}

/// Why a page has no preview.
#[derive(Debug)]
enum NoPreview {
    /// The page could not be fetched.
    Fetch(FetchError),
    /// The answer is neither a page nor a picture.
    NotAPage(String),
    /// A page without a title, a description or a picture: often the
    /// script-only shell a site hands a client it does not know.
    NoMetadata,
    /// Not asked: this minute's fetches for this host or by this sender are used up.
    TooMany(&'static str),
}

impl NoPreview {
    /// Whether asking again as a browser could change the answer. Not for
    /// what no client gets (a page that is gone, something that is not a
    /// page) nor for what we refuse to reach.
    fn worth_asking_as_a_browser(&self) -> bool {
        match self {
            Self::NoMetadata | Self::Fetch(FetchError::Timeout | FetchError::Network(_)) => true,
            Self::Fetch(FetchError::Status(status)) => {
                !matches!(*status, reqwest::StatusCode::NOT_FOUND | reqwest::StatusCode::GONE)
            }
            Self::NotAPage(_)
            | Self::TooMany(_)
            | Self::Fetch(FetchError::Refused(_) | FetchError::TooManyRedirects) => false,
        }
    }

    /// Whether the same request may get an answer a little later.
    fn may_pass(&self) -> bool {
        use reqwest::StatusCode;
        match self {
            Self::TooMany(_) | Self::Fetch(FetchError::Timeout | FetchError::Network(_)) => true,
            Self::Fetch(FetchError::Status(status)) => {
                status.is_server_error()
                    || matches!(
                        *status,
                        StatusCode::REQUEST_TIMEOUT | StatusCode::TOO_EARLY | StatusCode::TOO_MANY_REQUESTS
                    )
            }
            Self::NoMetadata
            | Self::NotAPage(_)
            | Self::Fetch(FetchError::Refused(_) | FetchError::TooManyRedirects) => false,
        }
    }
}

impl std::fmt::Display for NoPreview {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Fetch(error) => error.fmt(f),
            Self::NotAPage(content_type) => write!(f, "not a page: {content_type}"),
            Self::NoMetadata => f.write_str("no title, description or picture in the page"),
            Self::TooMany(whose) => write!(f, "too many fetches this minute for the {whose}"),
        }
    }
}

/// Every link without a preview is logged with its reason: the host only,
/// never the path or the query (a link in a private message is private).
fn log_no_preview(url: &Url, first: &NoPreview, as_browser: Option<&NoPreview>) {
    let host = url.host_str().unwrap_or_default();
    // Worth seeing: someone pointed the fetcher at something internal, at once
    // or with a site that sends only browsers there.
    let refused = [Some(first), as_browser].into_iter().flatten().find_map(|reason| match reason {
        NoPreview::Fetch(FetchError::Refused(refusal)) => Some(refusal),
        _ => None,
    });
    let as_browser = as_browser.map(ToString::to_string).unwrap_or_default();
    match (refused, first) {
        (Some(refusal), _) => tracing::warn!(host, %refusal, "link preview refused"),
        (None, reason) => tracing::info!(host, %reason, as_browser, "no link preview"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page(url: &str, content_type: &str, body: &str) -> Page {
        Page {
            url: Url::parse(url).unwrap(),
            content_type: content_type.to_owned(),
            links: Vec::new(),
            body: bytes::Bytes::copy_from_slice(body.as_bytes()),
            truncated: false,
        }
    }

    fn from_html(requested: &Url, page: &Page) -> Option<LinkPreview> {
        preview_from_meta(requested, &page.url, page_meta(page))
    }

    /// A name that leads inward is refused when it is resolved, by the client
    /// of the first look and by that of the second.
    #[tokio::test]
    async fn neither_client_connects_to_a_name_that_leads_inward() {
        let previews = Previews::new(Policy::default(), "https://tokuly.example").unwrap();
        let url = Url::parse("http://localhost/").unwrap();
        for client in [&previews.client, &previews.browser] {
            let refused = fetch::fetch(client, previews.policy, url.clone(), HTML_ACCEPT).await.unwrap_err();
            assert!(matches!(refused, FetchError::Refused(_)), "{refused}");
        }
    }

    /// The address of an endpoint is a stranger's to write: it is refused
    /// wherever a page's own would be, before anything is asked.
    #[tokio::test]
    async fn an_endpoint_that_leads_inward_is_refused() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let previews = Previews::new(Policy::default(), "https://tokuly.example").unwrap();
        for address in [
            format!("http://127.0.0.1:{port}/oembed"),
            "http://127.0.0.1/oembed".to_owned(),
            "https://localhost/oembed".to_owned(),
            "http://[::1]/oembed".to_owned(),
            "http://[::ffff:127.0.0.1]/oembed".to_owned(),
            "http://10.0.0.1/oembed".to_owned(),
            "http://192.168.1.1/oembed".to_owned(),
            "http://169.254.169.254/latest/meta-data/".to_owned(),
            "http://[fd00::1]/oembed".to_owned(),
            "https://example.com:8443/oembed".to_owned(),
            "https://user:password@example.com/oembed".to_owned(),
            "ftp://example.com/oembed".to_owned(),
            "file:///etc/passwd".to_owned(),
        ] {
            let endpoint = Url::parse(&address).unwrap();
            for client in [&previews.client, &previews.browser] {
                let deadline = Instant::now() + fetch::TOTAL_TIMEOUT;
                let answer = previews.ask_endpoint(client, &endpoint, deadline).await;
                assert!(matches!(answer, Err(FetchError::Refused(_))), "{address}: {answer:?}");
            }
        }
        let nobody = tokio::time::timeout(Duration::from_millis(50), listener.accept()).await;
        assert!(nobody.is_err(), "a refused address was connected to");
    }

    #[test]
    fn urls_are_normalised_and_validated() {
        assert_eq!(normalize_url("  https://Example.com/a?b=1#frag ").unwrap().as_str(), "https://example.com/a?b=1");
        for bad in [
            "",
            "not a url",
            "ftp://example.com/x",
            "javascript:alert(1)",
            "file:///etc/passwd",
            "http://",
            "mailto:a@example.com",
        ] {
            let error = normalize_url(bad).unwrap_err();
            assert_eq!(error.reason, "URL_INVALID", "{bad}");
        }
        assert!(normalize_url(&format!("https://example.com/{}", "a".repeat(3000))).is_err());
    }

    #[test]
    fn html_previews_resolve_relative_urls() {
        let requested = Url::parse("https://short.example/x").unwrap();
        let page = page(
            "https://www.example.com/articles/1",
            "text/html; charset=utf-8",
            r#"<title>記事</title><meta property="og:image" content="/img/cover.jpg"><link rel="icon" href="icon.png">"#,
        );
        let preview = from_html(&requested, &page).unwrap();
        assert_eq!(preview.url, "https://short.example/x", "the preview is keyed by the requested URL");
        assert_eq!(preview.title, "記事");
        assert_eq!(preview.site_name, "example.com");
        assert_eq!(preview.image_url, "https://www.example.com/img/cover.jpg");
        assert_eq!(preview.favicon_url, "https://www.example.com/articles/icon.png");
    }

    #[test]
    fn pages_without_metadata_have_no_preview() {
        let requested = Url::parse("https://example.com/").unwrap();
        assert!(from_html(&requested, &page("https://example.com/", "text/html", "<p>hi</p>")).is_none());
        // Without an explicit icon the conventional location is assumed.
        let titled = from_html(&requested, &page("https://example.com/a/b", "text/html", "<title>T</title>")).unwrap();
        assert_eq!(titled.favicon_url, "https://example.com/favicon.ico");
    }

    #[test]
    fn unsafe_references_are_dropped() {
        let base = Url::parse("https://example.com/a").unwrap();
        assert_eq!(resolve_reference(&base, "javascript:alert(1)"), "");
        assert_eq!(resolve_reference(&base, "data:image/png;base64,AAAA"), "");
        assert_eq!(resolve_reference(&base, "//cdn.example.com/x.png"), "https://cdn.example.com/x.png");
        assert_eq!(resolve_reference(&base, "  "), "");
        // An address of a megabyte would travel with every copy of the message.
        assert_eq!(resolve_reference(&base, &format!("/{}", "x".repeat(MAX_REFERENCE_LENGTH))), "");
        assert_ne!(resolve_reference(&base, &format!("/{}", "x".repeat(4000))), "");
    }

    #[test]
    fn a_server_has_one_allowance_however_it_is_spelled() {
        for (address, counted) in [
            ("https://とくりー.ゆき.com/oembed", "xn--y8j6b9ett.xn--w8j2f.com:443"),
            ("https://XN--Y8J6B9ETT.xn--w8j2f.com./other", "xn--y8j6b9ett.xn--w8j2f.com:443"),
            ("http://example.com./x", "example.com:80"),
            ("http://127.0.0.1:8000/", "127.0.0.1:8000"),
        ] {
            assert_eq!(server(&Url::parse(address).unwrap()), counted, "{address}");
        }
    }

    #[test]
    fn a_later_look_replaces_only_with_something() {
        let looked = |preview: LinkPreview| Looked { preview: Some(preview), passing: true };
        let bare = looked(LinkPreview { site_name: "example.com".into(), ..Default::default() });
        assert_eq!([0, 1, 2].map(|before| bare.replaces(before)), [true, false, false]);
        assert!(looked(LinkPreview { title: "T".into(), ..Default::default() }).replaces(1));
        assert!(looked(LinkPreview { embed_id: "x".into(), ..Default::default() }).replaces(1));
        assert!(!Looked { preview: None, passing: false }.replaces(1));
    }

    #[test]
    fn embeds_use_oembed_with_a_fallback() {
        let requested = Url::parse("https://youtu.be/dQw4w9WgXcQ").unwrap();
        let embed = embed::recognise(&requested, "https://tokuly.example").unwrap();
        let answer = page(
            "https://www.youtube.com/oembed",
            "application/json",
            r#"{"type":"video","title":"Never Gonna Give You Up","author_name":"Rick Astley","thumbnail_url":"https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg","thumbnail_width":480,"thumbnail_height":360,"html":"<iframe></iframe>"}"#,
        );
        let preview = preview_from_embed(&requested, &embed, OEmbed::read(&answer));
        assert_eq!((preview.embed_provider.as_str(), preview.embed_id.as_str()), ("youtube", "dQw4w9WgXcQ"));
        assert_eq!(
            (preview.title.as_str(), preview.description.as_str(), preview.site_name.as_str()),
            ("Never Gonna Give You Up", "Rick Astley", "YouTube")
        );
        assert_eq!((preview.image_width, preview.image_height), (480, 360));

        // Provider unreachable: still an embed, with the predictable thumbnail.
        let bare = preview_from_embed(&requested, &embed, None);
        assert_eq!(bare.image_url, "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
        assert_eq!(bare.embed_id, "dQw4w9WgXcQ");
    }

    #[test]
    fn image_links_preview_as_the_image() {
        let requested = Url::parse("https://example.com/cat.png").unwrap();
        let preview = preview_from_image(&requested, &page("https://example.com/cat.png", "image/png", ""));
        assert_eq!((preview.title.as_str(), preview.image_url.as_str()), ("cat.png", "https://example.com/cat.png"));
    }
}
