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
//!    One caller at a time asks for a URL; the others wait for what it finds;
//! 5. a page without a title or a picture that names an oEmbed endpoint
//!    ([`oembed`]) has it asked, once, under the same limits and in what is
//!    left of the page's time.
//!
//! A failed or refused fetch is not an error for the caller: the link then
//! has the plain preview of [`plain`], what its address says and nothing else, and the
//! reason is logged. When the page may still have more to show ([`Later`]), the
//! answer says when to look again and is not remembered as one. Every such preview looks the same, so it says nothing
//! about what stands behind an address we refuse to reach.
//!
//! The pictures of a preview are never handed out as the other site's
//! addresses: [`image_proxy`] serves them from this instance, so viewing a
//! preview tells the other site nothing about the viewer.
use std::{sync::OnceLock, time::Duration};

use serde::{Deserialize, Serialize};
use sha2::{Digest as _, Sha256};
use tokuly_core::{
    host::{server, site_name},
    prelude::*,
};
use tokuly_proto::media::{LinkPreview, LinkPreviewState};
use url::Url;

pub mod card_image;
pub mod embed;
pub mod fetch;
pub mod html;
pub mod image_proxy;
mod oembed;

use embed::Embed;
use fetch::{Failed, FetchError, Page};
use html::PageMeta;
use oembed::OEmbed;
use tokio::time::Instant;
use tokuly_core::egress::{Policy, pauses};

/// How long a found preview / a "nothing to show" result is reused.
const POSITIVE_TTL_SECONDS: i64 = 7 * 24 * 3600;
const NEGATIVE_TTL_SECONDS: i64 = 30 * 60;
/// How long a preview with a gap is reused whose oEmbed endpoint could not be
/// asked: gone by the next look ([`Looked::again`]).
const PASSING_TTL_SECONDS: i64 = 60;
/// When a link is looked at again after a failure that may pass, from the
/// look before; later when the site is left alone for longer.
const LOOK_AGAIN_AFTER: [Duration; 2] = [Duration::from_secs(2 * 60), Duration::from_secs(30 * 60)];
/// How often a link waits for a free place in our own limits, a minute each
/// time, before a wait counts as a look: an hour, or 1800 links to one server.
const MOST_WAITS: u8 = 60;
/// Added to every wait, so that a look does not come just before its end.
const AFTER_THE_WAIT: Duration = Duration::from_secs(1);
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
const MINUTE: Duration = Duration::from_secs(60);
/// How long one caller has a URL to itself: both looks and what is around them.
const ONE_ASKER: Duration = Duration::from_secs(20);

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
    asker: Asker,
    /// Bounds the pictures [`image_proxy`] fetches and decodes at once.
    work_slots: tokio::sync::Semaphore,
    /// Bounds the pictures [`image_proxy`] decodes at once.
    decode_slots: tokio::sync::Semaphore,
    /// The pictures waiting for a work slot.
    waiting: image_proxy::Waiting,
}

/// What asks the other sites. Cloned into the task that asks.
#[derive(Clone)]
struct Asker {
    /// Asks as a link-preview crawler ([`crawler_user_agent`]).
    client: reqwest::Client,
    /// Asks as a browser would ([`BROWSER_USER_AGENT`]): the second try for a
    /// page the first one got nothing from.
    browser: reqwest::Client,
    policy: Policy,
}

/// What a look at a link brought: a card, that there is none, or, with
/// `later`, that this is not known yet (the preview is then the plain link, or
/// a card with a gap).
#[derive(Debug, Clone, PartialEq)]
pub struct Looked {
    pub preview: Option<LinkPreview>,
    pub later: Option<Later>,
}

/// Why a page may still have more to show than a look brought, and until when
/// asking is of no use.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Later {
    /// The site could not be asked (no answer in time, a server in trouble),
    /// and is left alone this long ([`pauses`]).
    LeftAlone(Duration),
    /// It was not asked: a limit of ours has its next free place then.
    Queued(Duration),
}

/// The looks at one link so far, in the payload of the job that looks.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Looks {
    /// How often the link was looked at.
    #[serde(default)]
    pub looks: u8,
    /// How often it waited for a free place in our own limits instead.
    #[serde(default)]
    pub waits: u8,
}

impl Looks {
    /// Whether this is the first look: its result is kept whatever it is.
    pub fn is_first(self) -> bool {
        self == Self::default()
    }
}

impl Looked {
    /// When whoever keeps the preview looks again, after the looks `before`,
    /// and what to count by then; `None` when this one stands. Keeping a
    /// preview that failed for a passing reason would leave the link bare for
    /// good.
    pub fn again(&self, before: Looks) -> Option<(Looks, Duration)> {
        let (wait, queued) = match self.later? {
            Later::LeftAlone(wait) => (wait, false),
            Later::Queued(wait) => (wait, true),
        };
        let wait = wait + AFTER_THE_WAIT;
        if queued && before.waits < MOST_WAITS {
            return Some((Looks { waits: before.waits + 1, ..before }, wait));
        }
        let after = LOOK_AGAIN_AFTER.get(usize::from(before.looks))?;
        Some((Looks { looks: before.looks + 1, ..before }, wait.max(*after)))
    }

    /// Whether whoever keeps the preview puts this one in the place of what
    /// the looks `before` found. A later look is there to fill a gap: one
    /// that brought no more than the bare link leaves what was found.
    pub fn replaces(&self, before: Looks) -> bool {
        before.is_first() || self.preview.as_ref().is_some_and(has_content)
    }
}

/// The oEmbed endpoint of one preview, for both looks at its page: one is
/// asked per preview, whatever its pages name.
#[derive(Default)]
struct Endpoint {
    asked: bool,
    /// It could not be asked, for a reason that may pass.
    later: Option<Later>,
}

impl Endpoint {
    /// A preview that was made; one with a gap the endpoint may fill later does not stand.
    fn looked(&self, preview: LinkPreview) -> Looked {
        let gap = preview.title.is_empty() || preview.image_url.is_empty();
        Looked { later: self.later.filter(|_| gap), preview: Some(preview) }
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
/// link leads, by its host, and the player it is known to be. `None` for a page of this
/// instance, which clients show themselves.
pub fn plain(core: &Core, url: &Url) -> Option<LinkPreview> {
    if embed::is_own(url, core.cfg.public_url()) {
        return None;
    }
    Some(match embed::recognise(url, core.cfg.public_url()) {
        Some(embed) => of_embed(url, embed),
        None => LinkPreview { url: url.to_string(), site_name: site_name(url), ..Default::default() },
    })
}

/// What an embed's address alone says of it.
fn of_embed(url: &Url, embed: Embed) -> LinkPreview {
    LinkPreview {
        url: url.to_string(),
        site_name: embed.site_name().to_owned(),
        embed_provider: embed.provider.to_owned(),
        embed_id: embed.id,
        ..Default::default()
    }
}

/// What clients are given for the link of a text, at any moment: what was
/// `stored` of it, else what its address alone says, with the state the lookup
/// is in (`looked`: a look has been stored, whatever it found). `None` for a
/// page of this instance that is not one thing, which nobody looks at.
///
/// The state is told here and nowhere stored: it follows from the rest.
pub fn shown(core: &Core, link: Option<&str>, stored: Option<LinkPreview>, looked: bool) -> Option<LinkPreview> {
    let looked = looked || stored.is_some();
    let of_address = || {
        let url = Url::parse(link?).ok()?;
        let own = || embed::recognise(&url, core.cfg.public_url()).map(|embed| of_embed(&url, embed));
        plain(core, &url).or_else(own)
    };
    let mut preview = match stored {
        // One stored while the site was not asked may lack its player.
        Some(mut stored) if stored.embed_id.is_empty() => {
            if let Some(known) = of_address().filter(|known| !known.embed_id.is_empty()) {
                stored.embed_provider = known.embed_provider;
                stored.embed_id = known.embed_id;
            }
            stored
        }
        Some(stored) => stored,
        None => of_address()?,
    };
    let state = if has_content(&preview) || preview.embed_provider == embed::OWN {
        LinkPreviewState::LINK_PREVIEW_STATE_CARD
    } else if looked {
        LinkPreviewState::LINK_PREVIEW_STATE_NONE
    } else {
        LinkPreviewState::LINK_PREVIEW_STATE_PENDING
    };
    preview.state = state.into();
    Some(preview)
}

/// Whether a preview shows more than the address says.
fn has_content(preview: &LinkPreview) -> bool {
    [&preview.title, &preview.description, &preview.image_url].iter().any(|text| !text.is_empty())
}

/// Whether a copy of a message may keep this preview instead of having its
/// link looked at: one without a title may be the gap of a lookup that failed.
pub fn is_complete(preview: &LinkPreview) -> bool {
    !preview.title.is_empty() || preview.embed_provider == embed::OWN
}

/// [`plain`] for a caller that may not ask for a fetch right now (one person
/// sending link after link) but in `wait`, with the reason logged like every other.
pub fn plain_unasked(core: &Core, url: &str, wait: Duration) -> AppResult<Looked> {
    let url = normalize_url(url)?;
    let preview = plain(core, &url);
    if preview.is_some() {
        log_no_preview(&url, &NoPreview::TooMany { whose: "sender", wait }, None);
    }
    Ok(Looked { later: preview.is_some().then_some(Later::Queued(wait)), preview })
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
    let site_name = if meta.site_name.is_empty() { site_name(page) } else { meta.site_name };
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
        site_name: site_name(&page.url),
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
            asker: Asker {
                client: fetch::guarded_client(policy, &crawler_user_agent(public_url))?,
                browser: fetch::guarded_client_within(policy, BROWSER_USER_AGENT, SECOND_LOOK_TIMEOUT)?,
                policy,
            },
            work_slots: tokio::sync::Semaphore::new(image_proxy::WORK_SLOTS),
            decode_slots: tokio::sync::Semaphore::new(image_proxy::DECODE_SLOTS),
            waiting: image_proxy::Waiting::new(image_proxy::WAITING, image_proxy::WAITING_PER_CLIENT),
        })
    }

    /// The preview alone, as clients are given it, for a caller that keeps nothing.
    pub async fn preview(&self, core: &Core, input: &str) -> AppResult<Option<LinkPreview>> {
        Ok(shown(core, Some(input), self.look(core, input).await?.preview, true))
    }

    /// See [`link_preview`].
    pub async fn look(&self, core: &Core, input: &str) -> AppResult<Looked> {
        // The cache keeps the pictures' own addresses (the proxy needs them
        // to sign); clients only ever get the proxied ones.
        let Looked { preview, later } = self.asker.look(core, input).await?;
        Ok(Looked { preview: preview.map(|preview| image_proxy::proxied(core, preview)), later })
    }
}

impl Asker {
    async fn look(&self, core: &Core, input: &str) -> AppResult<Looked> {
        let url = normalize_url(input)?;
        let embed = embed::recognise(&url, core.cfg.public_url());
        if embed::is_own(&url, core.cfg.public_url()) {
            // Our own pages are never fetched: the client shows them natively.
            let preview = embed.map(|embed| of_embed(&url, embed));
            return Ok(Looked { preview, later: None });
        }

        let key = cache_key(&url);
        let or_plain = |found: Looked| Looked { preview: found.preview.or_else(|| plain(core, &url)), ..found };
        if let Some(cached) = self.cached(core, &key).await? {
            return Ok(or_plain(cached));
        }
        // The same link posted twice at once is one request: the second
        // caller finds what the first one stored, or that the site is left alone.
        let found = {
            let (asker, core, url) = (self.clone(), core.clone(), url.clone());
            let cache = core.cache.clone();
            let lock = format!("media:preview-asked:{key}");
            cache
                .locked(lock, ONE_ASKER, ONE_ASKER, move |_| async move {
                    if let Some(cached) = asker.cached(&core, &key).await? {
                        return Ok(cached);
                    }
                    let found = match &embed {
                        Some(embed) => asker.fetch_embed(&core, &url, embed).await,
                        None => asker.fetch_page(&core, &url).await,
                    };
                    // Nothing known is no answer: what is remembered of it is the pause of the site.
                    if found.preview.is_some() || found.later.is_none() {
                        asker.store(&core, &key, &url, &found).await?;
                    }
                    Ok(found)
                })
                .await?
        };
        Ok(or_plain(found.unwrap_or(Looked { preview: None, later: Some(Later::Queued(MINUTE)) })))
    }

    /// Whether `url` may be asked now: its site is not left alone, and its
    /// server may get one more page request from us this minute (pictures have
    /// their own budget, see [`image_proxy`]).
    async fn may_ask(&self, core: &Core, url: &Url) -> Result<(), NoPreview> {
        if let Some(wait) = pauses::left_alone(&core.cache, url).await {
            return Err(NoPreview::LeftAlone(wait));
        }
        let key = format!("media:preview-host:{}", server(url));
        match core.cache.allowance(&key, HOST_FETCHES_PER_MINUTE, MINUTE).await {
            Ok(None) => Ok(()),
            Ok(Some(wait)) => Err(NoPreview::TooMany { whose: "host", wait }),
            // Whether there is a place is not known: as if there were none.
            Err(_) => Err(NoPreview::TooMany { whose: "host", wait: MINUTE }),
        }
    }

    /// The preview of a page: asked as a crawler, and once more as a browser
    /// when that got nothing a second look could change.
    async fn fetch_page(&self, core: &Core, url: &Url) -> Looked {
        if let Err(reason) = self.may_ask(core, url).await {
            log_no_preview(url, &reason, None);
            return Looked { preview: None, later: reason.settle(core, url).await };
        }
        let mut endpoint = Endpoint::default();
        let first = match self.page_preview(core, &self.client, url, fetch::TOTAL_TIMEOUT, &mut endpoint).await {
            Ok(preview) => {
                pauses::answered(&core.cache, url).await;
                return endpoint.looked(preview);
            }
            Err(reason) => reason,
        };
        if !first.worth_asking_as_a_browser() {
            log_no_preview(url, &first, None);
            return Looked { preview: None, later: first.settle(core, url).await };
        }
        match self.page_preview(core, &self.browser, url, SECOND_LOOK_TIMEOUT, &mut endpoint).await {
            Ok(preview) => {
                pauses::answered(&core.cache, url).await;
                endpoint.looked(preview)
            }
            Err(second) => {
                log_no_preview(url, &first, Some(&second));
                // If either may pass, the page is not known yet.
                let reason = if !second.may_pass() && first.may_pass() { first } else { second };
                Looked { preview: None, later: reason.settle(core, url).await.or(endpoint.later) }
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
                match self.document(core, client, &endpoint, deadline).await {
                    Ok(document) => document.unwrap_or_default().fill(&mut meta),
                    Err(later) => asked.later = later,
                }
            }
            preview_from_meta(url, &page.url, meta).ok_or(NoPreview::NoMetadata)
        } else if page.content_type.starts_with("image/") {
            Ok(preview_from_image(url, &page))
        } else {
            Err(NoPreview::NotAPage(page.content_type))
        }
    }

    /// The document of an oEmbed endpoint, `None` when the answer is none, or
    /// when to ask again if it is worth it. Its server has the same allowance
    /// as one whose page is linked, or pages naming somebody else's endpoint
    /// would lead around it.
    async fn document(
        &self,
        core: &Core,
        client: &reqwest::Client,
        endpoint: &Url,
        deadline: Instant,
    ) -> Result<Option<OEmbed>, Option<Later>> {
        let answer = match self.may_ask(core, endpoint).await {
            Ok(()) => self.ask_endpoint(client, endpoint, deadline).await.map_err(NoPreview::Fetch),
            Err(reason) => Err(reason),
        };
        match answer {
            Ok(document) => {
                pauses::answered(&core.cache, endpoint).await;
                Ok(document)
            }
            Err(reason) => {
                log_no_preview(endpoint, &reason, None);
                Err(reason.settle(core, endpoint).await)
            }
        }
    }

    /// Asks an oEmbed endpoint under the rules and limits of a page, and at
    /// the latest until `deadline`.
    async fn ask_endpoint(
        &self,
        client: &reqwest::Client,
        endpoint: &Url,
        deadline: Instant,
    ) -> Result<Option<OEmbed>, Failed> {
        let answer =
            fetch::fetch_until(client, self.policy, endpoint.clone(), JSON_ACCEPT, fetch::MAX_BODY_BYTES, deadline)
                .await?;
        Ok(OEmbed::read(&answer))
    }

    /// Embeds always have a preview (the embed itself); the provider's
    /// oEmbed document only adds a title and thumbnail.
    async fn fetch_embed(&self, core: &Core, url: &Url, embed: &Embed) -> Looked {
        let deadline = Instant::now() + fetch::TOTAL_TIMEOUT;
        let (document, later) = match embed.oembed_url(url) {
            Some(endpoint) => match self.document(core, &self.client, &endpoint, deadline).await {
                Ok(document) => (document, None),
                Err(later) => (None, later),
            },
            None => (None, None),
        };
        Looked { preview: Some(preview_from_embed(url, embed, document)), later }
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
            later: passing.then_some(Later::LeftAlone(Duration::ZERO)),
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
        .bind(found.later.is_some())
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
    Fetch(Failed),
    /// Not asked: it, or its site, could not be asked lately.
    LeftAlone(Duration),
    /// The answer is neither a page nor a picture.
    NotAPage(String),
    /// A page without a title, a description or a picture: often the
    /// script-only shell a site hands a client it does not know.
    NoMetadata,
    /// Not asked: this minute's fetches for this host or by this sender are used up.
    TooMany {
        whose: &'static str,
        /// Until there is a free place again.
        wait: Duration,
    },
}

impl NoPreview {
    /// Whether asking again as a browser could change the answer. Not for
    /// what no client gets (a page that is gone, something that is not a
    /// page) nor for what we refuse to reach.
    fn worth_asking_as_a_browser(&self) -> bool {
        match self {
            Self::NoMetadata => true,
            Self::Fetch(failed) => match &failed.error {
                FetchError::Timeout | FetchError::Unreached(_) | FetchError::Network(_) => true,
                // A site that says how long to wait is not asked under another name meanwhile.
                FetchError::Status { status, retry_after } => {
                    let waits = retry_after.is_some() && fetch::status_may_pass(*status);
                    !waits && !matches!(*status, reqwest::StatusCode::NOT_FOUND | reqwest::StatusCode::GONE)
                }
                FetchError::Refused(_) | FetchError::TooManyRedirects => false,
            },
            Self::NotAPage(_) | Self::LeftAlone(_) | Self::TooMany { .. } => false,
        }
    }

    /// Whether the same request may get an answer a little later.
    fn may_pass(&self) -> bool {
        match self {
            Self::TooMany { .. } | Self::LeftAlone(_) => true,
            Self::Fetch(failed) => failed.error.may_pass(),
            Self::NoMetadata | Self::NotAPage(_) => false,
        }
    }

    /// What this means for the next request to `asked`: when to ask again, or
    /// `None` when it stands. A failure begins the site's pause, an answer ends it.
    async fn settle(&self, core: &Core, asked: &Url) -> Option<Later> {
        match self {
            Self::TooMany { wait, .. } => Some(Later::Queued(*wait)),
            Self::LeftAlone(wait) => Some(Later::LeftAlone(*wait)),
            Self::Fetch(failed) => failed.pause(&core.cache, asked).await.map(Later::LeftAlone),
            Self::NoMetadata | Self::NotAPage(_) => {
                pauses::answered(&core.cache, asked).await;
                None
            }
        }
    }
}

impl std::fmt::Display for NoPreview {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Fetch(failed) => failed.error.fmt(f),
            Self::LeftAlone(wait) => write!(f, "left alone for {} seconds more", wait.as_secs()),
            Self::NotAPage(content_type) => write!(f, "not a page: {content_type}"),
            Self::NoMetadata => f.write_str("no title, description or picture in the page"),
            Self::TooMany { whose, .. } => write!(f, "too many fetches this minute for the {whose}"),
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
        NoPreview::Fetch(Failed { error: FetchError::Refused(refusal), .. }) => Some(refusal),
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
        for client in [&previews.asker.client, &previews.asker.browser] {
            let refused = fetch::fetch(client, previews.asker.policy, url.clone(), HTML_ACCEPT).await.unwrap_err();
            assert!(matches!(refused.error, FetchError::Refused(_)), "{refused:?}");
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
            for client in [&previews.asker.client, &previews.asker.browser] {
                let deadline = Instant::now() + fetch::TOTAL_TIMEOUT;
                let answer = previews.asker.ask_endpoint(client, &endpoint, deadline).await;
                assert!(matches!(answer, Err(Failed { error: FetchError::Refused(_), .. })), "{address}: {answer:?}");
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
    fn a_later_look_replaces_only_with_something() {
        let looked = |preview: LinkPreview| Looked {
            preview: Some(preview),
            later: Some(Later::LeftAlone(Duration::from_secs(60))),
        };
        let one = Looks { looks: 1, waits: 0 };
        let bare = looked(LinkPreview { site_name: "example.com".into(), ..Default::default() });
        assert_eq!(
            [Looks::default(), one, Looks { looks: 0, waits: 1 }].map(|before| bare.replaces(before)),
            [true, false, false]
        );
        assert!(looked(LinkPreview { title: "T".into(), ..Default::default() }).replaces(one));
        // The player follows from the address: it is no find.
        assert!(!looked(LinkPreview { embed_id: "x".into(), ..Default::default() }).replaces(one));
        assert!(!Looked { preview: None, later: None }.replaces(one));
    }

    /// A site that failed is looked at twice more, not before its pause is over; our own limits cost
    /// no look, only so many waits.
    #[test]
    fn when_a_link_is_looked_at_again() {
        let again = |later, looks, waits| {
            let again = Looked { preview: None, later }.again(Looks { looks, waits });
            again.map(|(next, after)| (next.looks, next.waits, after.as_secs()))
        };
        let left_alone = |seconds| Some(Later::LeftAlone(Duration::from_secs(seconds)));
        let queued = Some(Later::Queued(Duration::from_secs(40)));
        assert_eq!(again(None, 0, 0), None);
        assert_eq!(again(left_alone(60), 0, 0), Some((1, 0, 120)));
        assert_eq!(again(left_alone(600), 0, 3), Some((1, 3, 601)));
        assert_eq!(again(left_alone(60), 1, 0), Some((2, 0, 1800)));
        assert_eq!(again(left_alone(60), 2, 0), None);
        assert_eq!(again(queued, 2, 0), Some((2, 1, 41)));
        assert_eq!(again(queued, 0, MOST_WAITS), Some((1, MOST_WAITS, 120)));
        assert_eq!(again(queued, 2, MOST_WAITS), None);
    }

    /// Asked under another name, a site that said when to come back would be led around.
    #[test]
    fn a_site_that_asks_to_wait_is_not_asked_as_a_browser() {
        let answered = |status: u16, retry_after| {
            let error = FetchError::Status { status: reqwest::StatusCode::from_u16(status).unwrap(), retry_after };
            let at = Url::parse("https://example.com/").unwrap();
            NoPreview::Fetch(Failed { error, at }).worth_asking_as_a_browser()
        };
        let wait = Some(Duration::from_secs(30));
        assert_eq!([(429, wait), (503, wait)].map(|(status, wait)| answered(status, wait)), [false, false]);
        assert_eq!([429, 503, 403].map(|status| answered(status, None)), [true, true, true]);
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
