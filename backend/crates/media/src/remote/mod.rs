//! Pictures, videos and recordings that live on other servers (posts and
//! accounts from elsewhere in the fediverse), served by this instance.
//!
//! They never reach a viewer's app from the other server: clients get a URL
//! of this instance,
//!
//! ```text
//! {public_url}{api_path_prefix}/media/remote/{kind}/{signature}/{target}
//! ```
//!
//! `kind` is `image`, `icon`, `video` or `audio`, `target` the original URL in
//! base64url and `signature` a MAC of both under the instance secret, so the
//! route serves only what this instance named.
//!
//! Pictures and videos are screened like uploads before they are served
//! ([`files`]). While one waits, the route waits with it for [`WAIT`] and then
//! answers `503` with `Retry-After`; one that is withheld or was removed is not
//! there (`404`).
//!
//! A video is not copied or transcoded (as the
//! fediverse's own servers do: Misskey proxies remote files, Mastodon keeps
//! the originals): it is streamed, with the viewer's byte range passed on,
//! so a long video costs neither storage nor transcoding.
//!
//! A server that cannot be asked (not reached, too slow, in trouble) says nothing
//! about its files: nothing is remembered of them, it is left alone for a while
//! ([`pauses`]) and the route answers `504` with `Retry-After` until then.
//!
//! What may pass: a file whose first bytes are a video or audio container
//! the `infer` crate recognises, of the kind the URL names (remembered per URL:
//! a day what it is, half an hour that it is none), at most [`MAX_BYTES`] long, fetched through the egress guard.
//! It is served under the sniffed type (never the other server's), with
//! `nosniff` and a sandboxing CSP, so nothing else can be made of it. The
//! viewer's cookies and headers are not passed on; only a single
//! `bytes=start-[end]` range is.
use std::{
    collections::HashMap,
    ops::Bound,
    sync::{Arc, Mutex},
    time::{Duration, SystemTime},
};

use axum::{
    Extension, Router,
    body::Body,
    extract::{Path, State},
    http::{HeaderMap, HeaderValue, Method, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use futures::StreamExt as _;
use headers::{ContentRange, HeaderMapExt as _, Range};
use sha2::{Digest as _, Sha256};
use tokuly_core::{
    auth::ClientMeta,
    egress::{self, Policy, pauses},
    host, keys,
    prelude::*,
    storage::Bucket,
};
use url::Url;

use crate::{
    Media,
    assets::AssetRow,
    link_preview::{
        fetch::{status_is_of_the_site, status_may_pass},
        image_proxy::{Origin, client_key, origin_of},
    },
};

mod files;

use files::Known;
pub(crate) use files::{enqueue_in, expire, file_kept, given_back, looked_at, url_of};
pub use files::{let_go, take};

/// Where the route is mounted, below the API's own root.
pub const ROUTE: &str = "/media/remote";

/// How long a request waits for what is being fetched or looked at: mostly
/// longer than it takes, and shorter than a browser's patience.
const WAIT: Duration = Duration::from_secs(8);
const LOOK_AGAIN: Duration = Duration::from_millis(300);
/// Requests waiting in one API process, and of those, from one client.
pub(crate) const WAITING: usize = 512;
pub(crate) const WAITING_PER_CLIENT: usize = 64;
/// When to ask again for what still waits.
const RETRY_SECONDS: &str = "5";
/// Files nobody asked for yet that one address may ask for per minute.
const NEW_PER_MINUTE_PER_CLIENT: u32 = 240;
/// How long a picture may be reused without asking: what is withheld after it
/// was shown is gone everywhere by then.
const PICTURE_CACHE: &str = "public, max-age=3600";

/// The longest file streamed (its full length, whatever range is asked for).
pub const MAX_BYTES: u64 = 256 * 1024 * 1024;
/// How much of the file is read to tell what it is.
const SNIFF_BYTES: u64 = 4096;
/// How long what a URL turned out to be is remembered, by us and by caches.
const KNOWN_SECONDS: u64 = 24 * 3600;
/// How long it is remembered that a URL is no video or recording: its site said
/// so, but a file may still come there, so it is asked again sooner.
const NOTHING_SECONDS: u64 = files::FAILURE_SECONDS as u64;
/// One request to the other server, whole stream included.
const STREAM_TIMEOUT: Duration = Duration::from_secs(15 * 60);
/// Requests one address may make per minute (players ask for many ranges
/// while seeking).
const REQUESTS_PER_MINUTE_PER_CLIENT: u32 = 600;
/// Requests towards one site per minute, across all viewers.
const HOST_REQUESTS_PER_MINUTE: u32 = 1200;
/// Streams open at once in one API process; beyond them, `503`.
pub(crate) const STREAM_SLOTS: usize = 64;
/// Streams one address (per /64) may hold open at once in one process: a
/// player needs one or two while seeking. Without it a single viewer reading
/// slowly could hold every slot for [`STREAM_TIMEOUT`].
const STREAMS_PER_CLIENT: usize = 4;
/// Streams towards one site at once in one process: a site that answers a
/// byte at a time keeps its own share busy, not everyone's.
const STREAMS_PER_HOST: usize = 16;
/// A stream whose server sends nothing for this long is given up.
const READ_TIMEOUT: Duration = Duration::from_secs(30);

const ACCEPT: &str = "video/*,audio/*;q=0.9,*/*;q=0.1";

/// What a URL is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// A picture: at most 1200 px on its longest edge.
    Image,
    /// An avatar or a custom emoji: at most 128 px.
    Icon,
    Video,
    Audio,
}

impl Kind {
    fn segment(self) -> &'static str {
        match self {
            Self::Image => "image",
            Self::Icon => "icon",
            Self::Video => "video",
            Self::Audio => "audio",
        }
    }

    fn parse(segment: &str) -> Option<Self> {
        match segment {
            "image" => Some(Self::Image),
            "icon" => Some(Self::Icon),
            "video" => Some(Self::Video),
            "audio" => Some(Self::Audio),
            _ => None,
        }
    }

    /// The size a picture is served at.
    fn longest_edge(self) -> u32 {
        if self == Self::Icon { 128 } else { 1200 }
    }

    /// The type a video or recording of this kind is served under: sniffed from its first
    /// bytes; `None` when it is not one (an audio container passes as a
    /// video too: a video URL may hold only sound).
    fn admits(self, prefix: &[u8]) -> Option<&'static str> {
        let found = infer::get(prefix)?;
        match (self, found.matcher_type()) {
            (Self::Video, infer::MatcherType::Video) => Some(found.mime_type()),
            (_, infer::MatcherType::Audio) if found.mime_type() != "audio/midi" => Some(found.mime_type()),
            _ => None,
        }
    }
}

const SIGNATURE_LABEL: &str = "media/remote";

fn signed_text(kind: Kind, target: &str) -> String {
    format!("{}\n{target}", kind.segment())
}

fn signature(core: &Core, kind: Kind, target: &str) -> String {
    keys::b64url(&core.keys.mac(SIGNATURE_LABEL, signed_text(kind, target).as_bytes())[..18])
}

fn signature_matches(core: &Core, kind: Kind, target: &str, signed: &str) -> bool {
    keys::b64url_decode(signed).is_some_and(|tag| {
        tag.len() == 18 && core.keys.verify_mac(SIGNATURE_LABEL, signed_text(kind, target).as_bytes(), &tag)
    })
}

/// The URL clients get for the file at `target`: a URL of
/// this instance that serves it, the URL itself when it is this
/// instance's own public media, empty for anything else.
pub fn proxy_url(core: &Core, kind: Kind, target: &str) -> String {
    let Some(url) = Url::parse(target).ok().filter(|url| matches!(url.scheme(), "http" | "https")) else {
        return String::new();
    };
    match origin_of(core, &url) {
        Origin::OwnMedia => return target.to_owned(),
        Origin::Own => return String::new(),
        Origin::Elsewhere => {}
    }
    format!(
        "{}{}{ROUTE}/{}/{}/{}",
        core.cfg.public_url(),
        core.cfg.api_path_prefix(),
        kind.segment(),
        signature(core, kind, target),
        keys::b64url(target.as_bytes()),
    )
}

/// The streams of one API process: a guarded client, the open slots, and
/// how many of them each client and each site holds.
pub(crate) struct Streams {
    client: reqwest::Client,
    policy: Policy,
    slots: Arc<tokio::sync::Semaphore>,
    held: Arc<Mutex<HashMap<String, usize>>>,
}

impl Streams {
    pub(crate) fn new(policy: Policy) -> anyhow::Result<Self> {
        let client = egress::client_builder(Some(policy), STREAM_TIMEOUT)
            .read_timeout(READ_TIMEOUT)
            .user_agent(concat!("Tokuly/", env!("CARGO_PKG_VERSION"), " (media)"))
            .build()?;
        Ok(Self {
            client,
            policy,
            slots: Arc::new(tokio::sync::Semaphore::new(STREAM_SLOTS)),
            held: Arc::new(Mutex::new(HashMap::new())),
        })
    }

    /// One more stream held under `key` (a client or a site), unless it
    /// already holds `most`; given back when the hold is dropped.
    fn hold(&self, key: String, most: usize) -> Option<Hold> {
        let mut held = self.held.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let count = held.entry(key.clone()).or_insert(0);
        if *count >= most {
            return None;
        }
        *count += 1;
        Some(Hold { held: self.held.clone(), key })
    }
}

/// A stream counted against a client or a site while it is open.
struct Hold {
    held: Arc<Mutex<HashMap<String, usize>>>,
    key: String,
}

impl Drop for Hold {
    fn drop(&mut self) {
        let mut held = self.held.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if let Some(count) = held.get_mut(&self.key) {
            *count -= 1;
            if *count == 0 {
                held.remove(&self.key);
            }
        }
    }
}

/// The route; mount it on the API's HTTP router.
pub fn routes(media: Media) -> Router {
    Router::new().route(&format!("{ROUTE}/{{kind}}/{{signature}}/{{target}}"), get(serve)).with_state(media)
}

/// Why there is nothing to stream.
#[derive(Debug, PartialEq, Eq)]
enum Refused {
    /// Not a URL we signed.
    Unknown,
    /// Not a video or recording of that kind, too long, not there, or not where we go.
    Nothing,
    /// Its server could not be asked, and is left alone for this long.
    Unreachable(Duration),
    /// Withheld until a moderator decided; it may come back at any time.
    Withheld,
    /// It is still being fetched or looked at.
    Waiting,
    /// Too many requests (this client, that site, or open streams).
    Busy,
}

impl IntoResponse for Refused {
    fn into_response(self) -> Response {
        let (status, cache) = match self {
            Self::Unknown => (StatusCode::NOT_FOUND, "public, max-age=86400"),
            Self::Nothing => (StatusCode::NOT_FOUND, "public, max-age=1800"),
            Self::Withheld => (StatusCode::NOT_FOUND, "no-store"),
            Self::Unreachable(_) => (StatusCode::GATEWAY_TIMEOUT, "no-store"),
            Self::Waiting | Self::Busy => (StatusCode::SERVICE_UNAVAILABLE, "no-store"),
        };
        let mut response = status.into_response();
        let headers = response.headers_mut();
        headers.insert(header::CACHE_CONTROL, HeaderValue::from_static(cache));
        match self {
            Self::Waiting => headers.insert(header::RETRY_AFTER, HeaderValue::from_static(RETRY_SECONDS)),
            Self::Busy => headers.insert(header::RETRY_AFTER, HeaderValue::from_static("30")),
            Self::Unreachable(wait) => headers.insert(header::RETRY_AFTER, HeaderValue::from(wait.as_secs())),
            _ => None,
        };
        response
    }
}

async fn serve(
    State(media): State<Media>,
    Path((kind, signed, target)): Path<(String, String, String)>,
    client: Option<Extension<ClientMeta>>,
    method: Method,
    request: HeaderMap,
) -> Response {
    let client_ip = client.map(|Extension(meta)| meta.ip).unwrap_or_default();
    match media.serve(&kind, &signed, &target, &client_ip, &method, &request).await {
        Ok(response) => response,
        Err(refused) => refused.into_response(),
    }
}

/// Something of ours failed, not the other server.
fn unavailable(error: AppError) -> Refused {
    tracing::warn!(%error, "a file of another server cannot be served now");
    Refused::Busy
}

/// The one range a viewer asked for, as passed on: `bytes=start-` or
/// `bytes=start-end`; anything else (several ranges, a suffix) is not
/// passed on, and the whole file is served (as HTTP allows).
pub(crate) fn single_range(request: &HeaderMap) -> Option<Range> {
    // A suffix (`bytes=-500`) needs the length to mean anything: not passed on.
    let raw = request.get(header::RANGE)?.to_str().ok()?;
    if raw.split_once('=').is_none_or(|(_, specs)| specs.trim_start().starts_with('-')) {
        return None;
    }
    let range = request.typed_get::<Range>()?;
    let mut ranges = range.satisfiable_ranges(u64::MAX);
    let first = ranges.next()?;
    if ranges.next().is_some() {
        return None;
    }
    match first {
        (Bound::Included(start), Bound::Unbounded) => Range::bytes(start..).ok(),
        (Bound::Included(start), Bound::Included(end)) if start <= end => Range::bytes(start..=end).ok(),
        _ => None,
    }
}

impl Media {
    /// A `HEAD` asks how it stands with a file: it waits for nothing and asks
    /// the other server nothing.
    async fn serve(
        &self,
        kind: &str,
        signed: &str,
        target: &str,
        client_ip: &str,
        method: &Method,
        request: &HeaderMap,
    ) -> Result<Response, Refused> {
        let core = &self.core;
        let kind = Kind::parse(kind).ok_or(Refused::Unknown)?;
        let target =
            keys::b64url_decode(target).and_then(|bytes| String::from_utf8(bytes).ok()).ok_or(Refused::Unknown)?;
        if !signature_matches(core, kind, &target, signed) {
            return Err(Refused::Unknown);
        }
        let url = Url::parse(&target).map_err(|_| Refused::Unknown)?;
        if !matches!(origin_of(core, &url), Origin::Elsewhere) {
            return Err(Refused::Unknown);
        }
        let limited = |limit: Limit, who: String, per_minute: u32| async move {
            core.cache.rate_limit(limit, who, per_minute, Duration::from_secs(60)).await.is_err()
        };
        let client = client_key(client_ip);
        if let Some(client) = &client
            && limited(limits::MEDIA_REMOTE_AV_CLIENT, client.clone(), REQUESTS_PER_MINUTE_PER_CLIENT).await
        {
            return Err(Refused::Busy);
        }
        let looked_at = match kind {
            Kind::Audio => None,
            _ => Some(self.looked_at(kind, &target, client.as_deref(), method == Method::HEAD).await?),
        };
        let picture = matches!(kind, Kind::Image | Kind::Icon);
        if method == Method::HEAD {
            // A picture is here; a stream comes from its server.
            return match pauses::left_alone(&core.cache, &url).await {
                Some(wait) if !picture => Err(Refused::Unreachable(wait)),
                _ => Ok(StatusCode::OK.into_response()),
            };
        }
        if let (true, Some((row, _))) = (picture, &looked_at) {
            return self.picture(row).await;
        }
        let server = host::server(&url);
        if limited(limits::MEDIA_REMOTE_AV_HOST, server.to_string(), HOST_REQUESTS_PER_MINUTE).await {
            return Err(Refused::Busy);
        }
        // Held while the body streams, given back when it ends or the viewer goes.
        let held_by_client = match client {
            Some(client) => {
                Some(self.streams.hold(format!("client:{client}"), STREAMS_PER_CLIENT).ok_or(Refused::Busy)?)
            }
            None => None,
        };
        let held_by_host = self.streams.hold(format!("host:{server}"), STREAMS_PER_HOST).ok_or(Refused::Busy)?;
        let slot = self.streams.slots.clone().try_acquire_owned().map_err(|_| Refused::Busy)?;

        let content_type = self.content_type(kind, &url).await?;
        let mut outgoing = self.streams.client.get(url.clone()).header(header::ACCEPT, ACCEPT);
        if let Some(range) = single_range(request) {
            let mut headers = HeaderMap::new();
            headers.typed_insert(range);
            outgoing = outgoing.headers(headers);
        }
        let remote = self.fetch(outgoing, &url).await?;
        let status = remote.status();
        // The whole file's length, from either answer: it must be known and small enough.
        let total = match status {
            StatusCode::OK => remote.content_length(),
            StatusCode::PARTIAL_CONTENT => {
                remote.headers().typed_get::<ContentRange>().and_then(|range| range.bytes_len())
            }
            _ => None,
        };
        let Some(total) = total.filter(|total| *total <= MAX_BYTES) else {
            tracing::debug!(
                host = url.host_str().unwrap_or_default(),
                status = status.as_u16(),
                "remote media refused"
            );
            return Err(Refused::Nothing);
        };
        // Another file than the one that was looked at: that one is looked at first.
        if let Some((row, length)) = &looked_at
            && length.is_some_and(|length| length as u64 != total)
        {
            files::changed(core, row.id).await.map_err(unavailable)?;
            return Err(Refused::Waiting);
        }

        let mut response = Response::builder().status(status);
        let headers = response.headers_mut().expect("a fresh builder");
        headers.insert(header::CONTENT_TYPE, HeaderValue::from_str(&content_type).map_err(|_| Refused::Nothing)?);
        headers.insert(header::ACCEPT_RANGES, HeaderValue::from_static("bytes"));
        if let Some(length) = remote.content_length() {
            headers.insert(header::CONTENT_LENGTH, HeaderValue::from(length));
        }
        if status == StatusCode::PARTIAL_CONTENT
            && let Some(range) = remote.headers().typed_get::<ContentRange>()
        {
            headers.typed_insert(range);
        }
        headers.insert(
            header::CACHE_CONTROL,
            HeaderValue::from_str(&format!("public, max-age={KNOWN_SECONDS}")).expect("ASCII"),
        );
        headers.insert(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"));
        headers.insert(header::CONTENT_SECURITY_POLICY, HeaderValue::from_static("default-src 'none'; sandbox"));
        // The slot is held while the body streams; never more than the file's length.
        let body = remote.bytes_stream().scan(0u64, move |sent, chunk| {
            let _held = (&slot, &held_by_client, &held_by_host);
            let chunk = match chunk {
                Ok(chunk) => chunk,
                Err(error) => return std::future::ready(Some(Err(error))),
            };
            *sent += chunk.len() as u64;
            std::future::ready((*sent <= total).then_some(Ok(chunk)))
        });
        response.body(Body::from_stream(body)).map_err(|_| Refused::Nothing)
    }

    /// The asset of a picture or video that may be shown, once it was looked at;
    /// asks for it when nobody has yet.
    async fn looked_at(
        &self,
        kind: Kind,
        target: &str,
        client: Option<&str>,
        at_once: bool,
    ) -> Result<(Box<AssetRow>, Option<i64>), Refused> {
        let core = &self.core;
        let until = tokio::time::Instant::now() + WAIT;
        let mut place = None;
        loop {
            match files::known(core, kind, target).await.map_err(unavailable)? {
                Known::Shown(row, length) => return Ok((row, length)),
                Known::Withheld => return Err(Refused::Withheld),
                Known::Gone => return Err(Refused::Nothing),
                Known::Waiting => {}
                Known::Unreachable(asset_id) => {
                    let url = Url::parse(target).map_err(|_| Refused::Unknown)?;
                    if let Some(wait) = pauses::left_alone(&core.cache, &url).await {
                        return Err(Refused::Unreachable(wait));
                    }
                    // Its server may be asked again: as if nobody had yet.
                    files::forget(core, asset_id).await.map_err(unavailable)?;
                    continue;
                }
                Known::Nothing => {
                    if let Some(client) = client {
                        let limit = core.cache.rate_limit(
                            limits::MEDIA_REMOTE_NEW_CLIENT,
                            client,
                            NEW_PER_MINUTE_PER_CLIENT,
                            Duration::from_secs(60),
                        );
                        limit.await.map_err(|_| Refused::Busy)?;
                    }
                    let mut tx = core.db.begin().await.map_err(|error| unavailable(error.into()))?;
                    take(&mut tx, &[(kind, target.to_owned())]).await.map_err(unavailable)?;
                    tx.commit().await.map_err(|error| unavailable(error.into()))?;
                }
            }
            if at_once || tokio::time::Instant::now() >= until {
                return Err(Refused::Waiting);
            }
            if place.is_none() {
                place = Some(self.remote_waiting.enter(client.map(str::to_owned)).ok_or(Refused::Waiting)?);
            }
            tokio::time::sleep(LOOK_AGAIN).await;
        }
    }

    /// The stored picture itself: exactly what was looked at.
    async fn picture(&self, row: &AssetRow) -> Result<Response, Refused> {
        let storage = &self.core.storage;
        let key = storage.media_key(&row.url).ok_or(Refused::Nothing)?;
        // Withheld this moment, it is not there any more.
        let webp = storage.get(Bucket::Media, key).await.map_err(|_| Refused::Waiting)?;
        let headers = [
            (header::CONTENT_TYPE, "image/webp"),
            (header::CACHE_CONTROL, PICTURE_CACHE),
            (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
            (header::CONTENT_SECURITY_POLICY, "default-src 'none'; sandbox"),
        ];
        Ok((headers, webp).into_response())
    }

    /// Sends a request of ours, through the guard, and checks who answered,
    /// unless the server is being left alone. What comes back is what it says
    /// of the file, of whatever status; one in trouble is not among it.
    async fn fetch(&self, request: reqwest::RequestBuilder, url: &Url) -> Result<reqwest::Response, Refused> {
        egress::check_url(url, self.streams.policy).map_err(|_| Refused::Nothing)?;
        if let Some(wait) = pauses::left_alone(&self.core.cache, url).await {
            return Err(Refused::Unreachable(wait));
        }
        let response = match request.send().await {
            Ok(response) => response,
            // A refusal of ours says nothing of the file either, and costs the other server nothing.
            Err(error) if egress::refusal_of(&error).is_some() => return Err(Refused::Nothing),
            Err(error) => return Err(self.unreachable(url, error.is_connect(), None, &error).await),
        };
        egress::check_peer(&response, self.streams.policy).map_err(|_| Refused::Nothing)?;
        let status = response.status();
        if status_may_pass(status) {
            let wait = egress::retry_after(response.headers(), SystemTime::now());
            return Err(self.unreachable(url, status_is_of_the_site(status), wait, &status).await);
        }
        pauses::answered(&self.core.cache, url).await;
        Ok(response)
    }

    /// The file at `url` (or, when `of_the_site`, anything there) could not be asked for: it is left alone for a while.
    async fn unreachable(
        &self,
        url: &Url,
        of_the_site: bool,
        retry_after: Option<Duration>,
        why: &(dyn std::fmt::Display + Send + Sync),
    ) -> Refused {
        tracing::debug!(host = url.host_str().unwrap_or_default(), %why, "remote media unreachable");
        let failure = pauses::Failure { asked: url, site: of_the_site.then_some(url), retry_after };
        Refused::Unreachable(pauses::failed(&self.core.cache, failure).await)
    }

    /// What the file at `url` is, as served here: sniffed from its first
    /// bytes once, then remembered, also that it is nothing we serve. Only what
    /// its server answered is remembered.
    async fn content_type(&self, kind: Kind, url: &Url) -> Result<String, Refused> {
        let key = format!("media:remote-av-type:{}:{}", kind.segment(), hex::encode(Sha256::digest(url.as_str())));
        if let Ok(Some(known)) = self.core.cache.get_string(&key).await {
            return if known == "-" { Err(Refused::Nothing) } else { Ok(known) };
        }
        let mut head = HeaderMap::new();
        head.typed_insert(Range::bytes(0..SNIFF_BYTES).expect("a valid range"));
        let request = self.streams.client.get(url.clone()).header(header::ACCEPT, ACCEPT).headers(head);
        let mut response = self.fetch(request, url).await?;
        let found = if response.status().is_success() {
            match egress::read_capped(&mut response, SNIFF_BYTES as usize).await {
                Ok(prefix) => kind.admits(&prefix),
                Err(error) => return Err(self.unreachable(url, false, None, &error).await),
            }
        } else {
            None
        };
        let (known, seconds) = found.map_or(("-", NOTHING_SECONDS), |found| (found, KNOWN_SECONDS));
        let _ = self.core.cache.set_string(&key, known, Some(Duration::from_secs(seconds))).await;
        found.map(str::to_owned).ok_or(Refused::Nothing)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn range(text: &str) -> Option<String> {
        let mut headers = HeaderMap::new();
        headers.insert(header::RANGE, HeaderValue::from_str(text).unwrap());
        single_range(&headers).map(|range| {
            let mut out = HeaderMap::new();
            out.typed_insert(range);
            out[header::RANGE].to_str().unwrap().to_owned()
        })
    }

    #[test]
    fn a_client_or_a_site_holds_only_its_share_of_the_streams() {
        let streams = Streams::new(Policy::default()).unwrap();
        let held: Vec<Hold> =
            (0..STREAMS_PER_CLIENT).map(|_| streams.hold("client:a".into(), STREAMS_PER_CLIENT).unwrap()).collect();
        assert!(streams.hold("client:a".into(), STREAMS_PER_CLIENT).is_none(), "its share is used up");
        assert!(streams.hold("client:b".into(), STREAMS_PER_CLIENT).is_some(), "not another's");
        drop(held);
        assert!(streams.hold("client:a".into(), STREAMS_PER_CLIENT).is_some(), "given back when they end");
        assert!(streams.held.lock().unwrap().get("client:b").is_none(), "nothing is left counted");
    }

    #[test]
    fn one_plain_range_is_passed_on() {
        assert_eq!(range("bytes=0-").as_deref(), Some("bytes=0-"));
        assert_eq!(range("bytes=100-199").as_deref(), Some("bytes=100-199"));
        // Several ranges, a suffix, nonsense: the whole file instead.
        for other in ["bytes=0-1,5-9", "bytes=-500", "bytes=9-1", "items=0-1", "bytes=x-y"] {
            assert_eq!(range(other), None, "{other}");
        }
    }

    #[test]
    fn only_video_or_audio_of_the_named_kind_passes() {
        // Made with ffmpeg (`tests/fixtures/remote-av`), and two things that are neither.
        let mp4 = include_bytes!("../../tests/fixtures/remote-av/tiny.mp4");
        let webm = include_bytes!("../../tests/fixtures/remote-av/tiny.webm");
        let mp3 = include_bytes!("../../tests/fixtures/remote-av/tiny.mp3");
        let ogg = include_bytes!("../../tests/fixtures/remote-av/tiny.ogg");
        let png = b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR";
        let html = b"<!doctype html><script>alert(1)</script>";
        assert_eq!(Kind::Video.admits(mp4), Some("video/mp4"));
        assert_eq!(Kind::Video.admits(webm), Some("video/webm"));
        assert_eq!(Kind::Audio.admits(mp3), Some("audio/mpeg"));
        assert!(Kind::Audio.admits(ogg).is_some_and(|found| found.starts_with("audio/")));
        assert_eq!(Kind::Video.admits(mp3), Some("audio/mpeg"), "a video URL may hold only sound");
        assert_eq!(Kind::Audio.admits(mp4), None, "a recording URL does not serve video");
        for other in [&png[..], &html[..], b""] {
            assert_eq!(Kind::Video.admits(other), None);
            assert_eq!(Kind::Audio.admits(other), None);
        }
    }
}
