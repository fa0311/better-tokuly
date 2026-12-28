//! Link previews against a local HTTP server. Reaching loopback is exactly
//! what the fetcher must refuse, so these tests enable it through the
//! test-only configuration switch — and verify that without the switch the
//! same URLs are refused.
use crate::support;

use std::sync::{
    Arc,
    atomic::{AtomicUsize, Ordering},
};

use support::*;
use tokio::{
    io::{AsyncReadExt as _, AsyncWriteExt as _},
    net::TcpListener,
};
use tokuly_core::{Core, egress::pauses, jobs::Kind as _, limits, text_tables::TextTable};
use tokuly_media::{
    Looked, Looks, MediaConfig,
    link_preview::{
        Previews,
        image_proxy::{Kind, proxy_url},
    },
    remote,
    text_links::{self, Link, LookUp, LookUpJob},
};
use tokuly_proto::media::*;

const ARTICLE: &str = r#"<!doctype html><html><head>
<meta charset="utf-8">
<title>ignored in favour of og:title</title>
<meta property="og:title" content="今日のおでかけ &amp; ごはん">
<meta property="og:description" content="ともだちと位置情報共有を楽しもう！">
<meta property="og:site_name" content="Example Times">
<meta property="og:image" content="/images/cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" href="/favicon-32.png">
</head><body><h1>hello</h1></body></html>"#;

const OEMBED: &str = r#"{"type":"rich","version":"1.0","title":"題\u0000名","author_name":"だれか","provider_name":"Provider",
"thumbnail_url":"/images/cover.jpg","thumbnail_width":"640","thumbnail_height":320,"html":"<script>alert('html')</script>"}"#;

/// A tiny HTTP/1.1 server with a handful of canned pages. Counts requests
/// so tests can tell a cache hit from a fetch.
struct Site {
    origin: String,
    hits: Arc<AtomicUsize>,
}

impl Site {
    async fn start() -> Self {
        // The port stays taken until the process ends: the previews of a site are remembered by its address, in a
        // database that the tests of this module share, and another test's site must not get the same one.
        let listener = std::net::TcpListener::bind("127.0.0.1:0").expect("bind");
        std::mem::forget(listener.try_clone().expect("a second handle"));
        listener.set_nonblocking(true).expect("nonblocking");
        let listener = TcpListener::from_std(listener).expect("a listener");
        let origin = format!("http://127.0.0.1:{}", listener.local_addr().unwrap().port());
        let hits = Arc::new(AtomicUsize::new(0));
        let counter = hits.clone();
        let stalled = Arc::new(AtomicUsize::new(0));
        tokio::spawn(async move {
            loop {
                let Ok((mut socket, _)) = listener.accept().await else { break };
                let (counter, stalled) = (counter.clone(), stalled.clone());
                tokio::spawn(async move {
                    let mut request = Vec::new();
                    let mut buffer = [0u8; 2048];
                    while !request.windows(4).any(|w| w == b"\r\n\r\n") {
                        match socket.read(&mut buffer).await {
                            Ok(0) | Err(_) => return,
                            Ok(read) => request.extend_from_slice(&buffer[..read]),
                        }
                    }
                    let earlier = counter.fetch_add(1, Ordering::SeqCst);
                    let head = String::from_utf8_lossy(&request);
                    let path = head.split_whitespace().nth(1).unwrap_or("/").to_owned();
                    if path.starts_with("/slow") {
                        // Holds a download slot of the proxy for a while.
                        tokio::time::sleep(std::time::Duration::from_millis(1500)).await;
                    } else if path.starts_with("/brief") {
                        // A picture of an ordinary site.
                        tokio::time::sleep(std::time::Duration::from_millis(300)).await;
                    } else if path.starts_with("/late/") {
                        // A page that takes most of a look's five seconds.
                        tokio::time::sleep(std::time::Duration::from_secs(3)).await;
                    } else if path.starts_with("/oembed/slow") {
                        tokio::time::sleep(std::time::Duration::from_secs(30)).await;
                    }
                    if path == "/stalls-once.png" && stalled.fetch_add(1, Ordering::SeqCst) == 0 {
                        // Longer than anybody waits.
                        tokio::time::sleep(std::time::Duration::from_secs(30)).await;
                    }
                    if path == "/tarpit" {
                        // Lets an unknown client wait for just over five seconds.
                        tokio::time::sleep(std::time::Duration::from_millis(5300)).await;
                    }
                    let crawler = head.contains("facebookexternalhit") && head.contains("TokulyBot");
                    let response = match path.as_str() {
                        // A site that knows the crawlers of messengers and
                        // hands everyone else a script-only shell.
                        "/for-crawlers" if !crawler => respond("/empty"),
                        // A site that turns bots away and answers a browser.
                        "/for-browsers" if crawler => http("403 Forbidden", &[], b""),
                        // A server in trouble for its first two requests.
                        "/recovers" if earlier < 2 => http("503 Service Unavailable", &[], b""),
                        "/for-crawlers" | "/for-browsers" | "/recovers" | "/tarpit" => respond("/article"),
                        // A site that turns bots away and sends browsers inward.
                        "/inward-for-browsers" | "/metadata-for-browsers" if crawler => http("403 Forbidden", &[], b""),
                        "/inward-for-browsers" => respond("/to-private"),
                        "/metadata-for-browsers" => respond("/to-metadata"),
                        path => respond(path),
                    };
                    let _ = socket.write_all(&response).await;
                    let _ = socket.shutdown().await;
                });
            }
        });
        Self { origin, hits }
    }

    fn url(&self, path: &str) -> String {
        format!("{}{path}", self.origin)
    }

    fn hits(&self) -> usize {
        self.hits.load(Ordering::SeqCst)
    }
}

fn http(status: &str, headers: &[(&str, &str)], body: &[u8]) -> Vec<u8> {
    let mut response = format!("HTTP/1.1 {status}\r\nContent-Length: {}\r\nConnection: close\r\n", body.len());
    for (name, value) in headers {
        response.push_str(&format!("{name}: {value}\r\n"));
    }
    response.push_str("\r\n");
    let mut bytes = response.into_bytes();
    bytes.extend_from_slice(body);
    bytes
}

fn respond(path: &str) -> Vec<u8> {
    const HTML: (&str, &str) = ("Content-Type", "text/html; charset=utf-8");
    const JSON: (&str, &str) = ("Content-Type", "application/json");
    match path {
        path if path == "/article" || path.starts_with("/article?") => http("200 OK", &[HTML], ARTICLE.as_bytes()),
        "/moved" => http("301 Moved Permanently", &[("Location", "/hop")], b""),
        "/hop" => http("302 Found", &[("Location", "/article")], b""),
        "/loop" => http("302 Found", &[("Location", "/loop")], b""),
        "/chain5" => http("302 Found", &[("Location", "/chain4")], b""),
        "/chain4" => http("302 Found", &[("Location", "/chain3")], b""),
        "/chain3" => http("302 Found", &[("Location", "/moved")], b""),
        "/to-metadata" => http("302 Found", &[("Location", "http://169.254.169.254/latest/meta-data/")], b""),
        "/to-private" => http("302 Found", &[("Location", "http://10.0.0.1/admin")], b""),
        "/to-file" => http("302 Found", &[("Location", "file:///etc/passwd")], b""),
        "/nul" => http("200 OK", &[HTML], b"<title>N\0UL</title>"),
        "/empty" => http("200 OK", &[HTML], b"<html><body><p>nothing to see</p></body></html>"),
        "/asks-to-wait" => http("429 Too Many Requests", &[("Retry-After", "600")], b""),
        "/missing" => http("404 Not Found", &[HTML], b"<title>Not found</title>"),
        "/sjis" => {
            let (body, _, _) = encoding_rs::SHIFT_JIS.encode("<html><head><title>渋谷で集合中！</title></head></html>");
            http("200 OK", &[("Content-Type", "text/html; charset=Shift_JIS")], &body)
        }
        "/huge" => {
            // The title is at the very start; megabytes of filler follow.
            let mut body = b"<title>Huge page</title>".to_vec();
            body.extend(std::iter::repeat_n(b'x', 3 * 1024 * 1024));
            http("200 OK", &[HTML], &body)
        }
        "/late-title" => {
            // Metadata beyond the 1 MB cap is never seen.
            let mut body = vec![b' '; 1024 * 1024 + 10];
            body.extend_from_slice(b"<title>Too late</title>");
            http("200 OK", &[HTML], &body)
        }
        "/photo.png" | "/stalls-once.png" => http("200 OK", &[("Content-Type", "image/png")], &png(8, 8)),
        "/images/cover.jpg" => http("200 OK", &[("Content-Type", "image/png")], &png(1600, 800)),
        "/favicon-32.png" => http("200 OK", &[("Content-Type", "image/png")], &png(32, 32)),
        "/vector.svg" => http("200 OK", &[("Content-Type", "image/svg+xml")], br#"<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>"#),
        "/fake.png" => http("200 OK", &[("Content-Type", "image/png")], b"<html><script>alert(1)</script></html>"),
        "/page.png" => http("200 OK", &[HTML], &png(8, 8)),
        "/heavy.png" => {
            // A valid PNG header, then more than the 8 MB a picture may weigh.
            let mut body = png(8, 8);
            body.extend(std::iter::repeat_n(0u8, 9 * 1024 * 1024));
            http("200 OK", &[("Content-Type", "image/png")], &body)
        }
        path if path.starts_with("/slow") || path.starts_with("/brief") => http("200 OK", &[("Content-Type", "image/png")], &png(16, 16)),
        "/own-media" => http(
            "200 OK",
            &[HTML],
            br#"<title>Reposted</title>
<meta property="og:image" content="http://localhost:8080/media/img/0195f0aa-0000-7000-8000-000000000001/1024-0123456789abcdef.webp">
<link rel="icon" href="http://localhost:8080/api/tokuly.identity.v1.AccountService/GetMe">"#,
        ),
        // Pages that name an oEmbed endpoint and lack a title or a picture.
        path if path.starts_with("/offers/") || path.starts_with("/late/") => {
            let what = path.rsplit('/').next().unwrap_or_default();
            let link = |href: &str| {
                format!(r#"<title>Offer</title><link rel="alternate" type="application/json+oembed" href="{href}">"#)
            };
            let body = match what {
                "untitled" => link("/oembed/rich").replace("<title>Offer</title>", ""),
                "untitled-slow" => link("/oembed/slow").replace("<title>Offer</title>", ""),
                "untitled-gone" => link("/oembed/gone").replace("<title>Offer</title>", ""),
                "header" => "<title>Offer</title>".to_owned(),
                "complete" => link("/oembed/rich") + r#"<meta property="og:image" content="/photo.png">"#,
                "itself" => link(path),
                "private" => link("http://10.0.0.1/oembed"),
                "ftp" => link("ftp://127.0.0.1/oembed"),
                "own" => link("http://localhost:8080/oembed?url=x"),
                name => link(&format!("/oembed/{name}")),
            };
            let header = r#"</feed>; rel=alternate; type="application/rss+xml", </oembed/rich>; rel="alternate"; type="application/json+oembed""#;
            let headers = [HTML, ("Link", header)];
            http("200 OK", if what == "header" { &headers } else { &headers[..1] }, body.as_bytes())
        }
        path if path.starts_with("/names/") => http(
            "200 OK",
            &[HTML, ("Link", &format!(r#"<{}/oembed/rich>; rel=alternate; type="application/json+oembed""#, &path[7..]))],
            b"<title>Offer</title>",
        ),
        "/oembed/rich" => http("200 OK", &[JSON], OEMBED.as_bytes()),
        "/oembed/moved" => http("302 Found", &[("Location", "/oembed/rich")], b""),
        "/oembed/inward" => http("302 Found", &[("Location", "http://10.0.0.1/oembed")], b""),
        "/oembed/metadata" => http("302 Found", &[("Location", "http://169.254.169.254/latest/meta-data/")], b""),
        "/oembed/back" => http("302 Found", &[("Location", "/offers/back")], b""),
        "/oembed/list" => http("200 OK", &[JSON], b"[1,2]"),
        "/oembed/hologram" => http("200 OK", &[JSON], OEMBED.replace("rich", "hologram").as_bytes()),
        "/oembed/huge" => {
            // A whole document only after more than the megabyte that is read.
            let filler = format!(r#"{{"filler":"{}","#, "x".repeat(2 * 1024 * 1024));
            http("200 OK", &[JSON], OEMBED.replacen('{', &filler, 1).as_bytes())
        }
        path if path.starts_with("/oembed/slow") => http("200 OK", &[JSON], OEMBED.as_bytes()),
        "/to-private.png" => http("302 Found", &[("Location", "http://10.0.0.1/cat.png")], b""),
        "/data.json" => http("200 OK", &[("Content-Type", "application/json")], b"{\"title\":\"not html\"}"),
        _ => http("404 Not Found", &[HTML], b""),
    }
}

async fn loopback_harness() -> Harness {
    start_with(MediaConfig { link_preview_allow_loopback: true, ..Default::default() }).await
}

async fn preview(h: &Harness, user: &tokuly_testkit::TestUser, url: &str) -> Option<LinkPreview> {
    let response: GetLinkPreviewResponse = h
        .rpc("GetLinkPreview", Some(user), &GetLinkPreviewRequest { url: url.to_owned(), ..Default::default() })
        .await
        .expect("GetLinkPreview");
    response.preview.into_option()
}

/// What is kept of a link when no preview could be made: its host and nothing else.
fn kept_plain(url: &str, host: &str) -> Option<LinkPreview> {
    Some(LinkPreview { url: url.to_owned(), site_name: host.to_owned(), ..Default::default() })
}

/// The same as clients are given it.
fn plain(url: &str, host: &str) -> Option<LinkPreview> {
    let state = LinkPreviewState::LINK_PREVIEW_STATE_NONE.into();
    kept_plain(url, host).map(|preview| LinkPreview { state, ..preview })
}

#[tokio::test]
async fn open_graph_metadata_is_fetched_and_cached() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;

    let url = site.url("/article");
    let found = preview(&h, &alice, &format!("  {url}#comments ")).await.expect("preview");
    assert_eq!(found.url, url, "normalised: trimmed, without fragment");
    assert_eq!(found.title, "今日のおでかけ & ごはん");
    assert_eq!(found.description, "ともだちと位置情報共有を楽しもう！");
    assert_eq!(found.site_name, "Example Times");
    let core = &h.app.core;
    assert_eq!(
        found.image_url,
        proxy_url(core, Kind::Image, &site.url("/images/cover.jpg")),
        "relative URLs are resolved, and served by us"
    );
    assert!(found.image_url.starts_with("http://localhost:8080/api/media/link-image/image/"), "{}", found.image_url);
    assert!(!found.image_url.contains("127.0.0.1"), "the other site's address is not handed out");
    assert_eq!((found.image_width, found.image_height), (1200, 630));
    assert_eq!(found.favicon_url, proxy_url(core, Kind::Icon, &site.url("/favicon-32.png")));
    assert_eq!((found.embed_provider.as_str(), found.embed_id.as_str()), ("", ""));
    assert_eq!(site.hits(), 1);

    // Asked again (by anyone), the answer comes from the cache.
    let bob = h.app.user("bob").await;
    assert_eq!(preview(&h, &bob, &url).await, Some(found.clone()));
    assert_eq!(preview(&h, &alice, &url).await, Some(found));
    assert_eq!(site.hits(), 1);

    // "Nothing to show" is remembered too. A page without metadata is asked
    // for once more as a browser; a missing page and what is not a page are not.
    for (path, requests) in [("/empty", 2), ("/missing", 1), ("/data.json", 1)] {
        let before = site.hits();
        let url = site.url(path);
        assert_eq!(preview(&h, &alice, &url).await, plain(&url, "127.0.0.1"), "{path}");
        assert_eq!(site.hits(), before + requests, "{path} is looked up once");
    }
}

#[tokio::test]
async fn sites_that_answer_only_some_clients_still_preview() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;

    // Tags for the crawlers a site knows: the first request names them.
    let before = site.hits();
    let found = preview(&h, &alice, &site.url("/for-crawlers")).await.expect("served to a known crawler");
    assert_eq!(found.title, "今日のおでかけ & ごはん");
    assert_eq!(site.hits(), before + 1);

    // Bots turned away: asked once more as a browser.
    let before = site.hits();
    let found = preview(&h, &alice, &site.url("/for-browsers")).await.expect("served to a browser");
    assert_eq!(found.title, "今日のおでかけ & ごはん");
    assert_eq!(site.hits(), before + 2);
}

fn loopback_previews(core: &Core) -> Previews {
    Previews::new(tokuly_core::egress::Policy { allow_loopback: true }, core.cfg.public_url()).unwrap()
}

/// The pause of a site (and of `url`) is over.
async fn pause_ends(core: &Core, url: &str) {
    pauses::answered(&core.cache, &url.parse().unwrap()).await;
}

/// In how many seconds a link is looked at again after its first look.
fn again_in(looked: &Looked) -> Option<u64> {
    looked.again(Looks::default()).map(|(_, after)| after.as_secs())
}

/// Whether anything is remembered as the answer about `url`.
async fn remembered(core: &Core, url: &str) -> bool {
    let row = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM link_previews WHERE url = $1)");
    row.bind(url).fetch_one(&core.db).await.unwrap()
}

/// A server in trouble says nothing about its page: that is remembered as a
/// pause of the site and never as the page's answer, and whoever keeps the
/// preview is told when to look again.
#[tokio::test]
async fn a_failure_that_may_pass_is_not_the_answer() {
    let h = loopback_harness().await;
    let core = &h.app.core;
    let site = Site::start().await;
    let previews = loopback_previews(core);

    let url = site.url("/recovers");
    for _ in 0..2 {
        let failed = previews.look(core, &url).await.unwrap();
        assert_eq!(failed.preview, kept_plain(&url, "127.0.0.1"));
        assert_eq!(again_in(&failed), Some(120));
        assert!(!remembered(core, &url).await);
        assert_eq!(site.hits(), 2, "the site is left alone for a minute");
    }
    pause_ends(core, &url).await;
    let found = previews.look(core, &url).await.unwrap();
    assert_eq!(found.preview.as_ref().expect("a preview").title, "今日のおでかけ & ごはん");
    assert_eq!(found.later, None);
    assert!(remembered(core, &url).await);

    // What the site itself says stands, and so does a refusal of ours.
    for path in ["/missing", "/empty", "/data.json", "/to-private", "/loop"] {
        let url = site.url(path);
        assert_eq!(previews.look(core, &url).await.unwrap().later, None, "{path}");
        assert!(remembered(core, &url).await, "{path}");
    }

    // Not reached at all, and no answer in time to either look.
    let slow = site.url("/oembed/slow-page");
    for url in [format!("http://{}/", tokuly_testkit::nobody_listens()), slow] {
        let failed = previews.look(core, &url).await.unwrap();
        assert_eq!((failed.preview.clone(), again_in(&failed)), (kept_plain(&url, "127.0.0.1"), Some(120)), "{url}");
        assert!(!remembered(core, &url).await, "{url}");
    }
}

/// A site that says when to come back is asked by nobody before that, not as
/// a browser either.
#[tokio::test]
async fn a_site_is_left_alone_for_as_long_as_it_asks() {
    let h = loopback_harness().await;
    let core = &h.app.core;
    let site = Site::start().await;
    let previews = loopback_previews(core);
    let url = site.url("/asks-to-wait");
    let failed = previews.look(core, &url).await.unwrap();
    assert_eq!((again_in(&failed), site.hits()), (Some(601), 1));
    // Nor is another page of it.
    let other = previews.look(core, &site.url("/article")).await.unwrap();
    assert!(again_in(&other).is_some_and(|seconds| seconds > 590), "{other:?}");
    assert_eq!(site.hits(), 1);
    pause_ends(core, &url).await;
    assert_eq!(previews.look(core, &site.url("/article")).await.unwrap().later, None);
}

/// More links to one server than it is asked for in a minute wait for the
/// next one, which costs them no look.
#[tokio::test]
async fn links_over_a_servers_allowance_wait_for_their_turn() {
    let h = loopback_harness().await;
    let core = &h.app.core;
    let site = Site::start().await;
    let previews = loopback_previews(core);
    for n in 1..=30 {
        assert_eq!(previews.look(core, &site.url(&format!("/article?{n}"))).await.unwrap().later, None, "{n}");
    }
    let url = site.url("/article?31");
    let waits = previews.look(core, &url).await.unwrap();
    assert_eq!((waits.preview.clone(), site.hits()), (kept_plain(&url, "127.0.0.1"), 30));
    let (next, after) = waits.again(Looks::default()).expect("a turn");
    assert_eq!(next, Looks { looks: 0, waits: 1 });
    assert!((1..=61).contains(&after.as_secs()), "{after:?}");
    assert!(!remembered(core, &url).await);
    // What is known already waits for nothing.
    assert_eq!(previews.look(core, &site.url("/article?1")).await.unwrap().later, None);

    // The minute is over.
    let server = site.origin.strip_prefix("http://").unwrap();
    core.cache.del(&limits::MEDIA_PREVIEW_HOST.key(server)).await.unwrap();
    let found = previews.look(core, &url).await.unwrap();
    assert_eq!((found.preview.expect("a preview").title.as_str(), found.later), ("今日のおでかけ & ごはん", None));
}

/// The first look gives up, the second waits longer. Two that ask for the
/// link at once share them.
#[tokio::test]
async fn a_site_that_lets_strangers_wait_still_previews() {
    let h = loopback_harness().await;
    let core = &h.app.core;
    let site = Site::start().await;
    let (one, other) = (loopback_previews(core), loopback_previews(core));
    let url = site.url("/tarpit");
    let (first, second) = tokio::join!(one.look(core, &url), other.look(core, &url));
    for found in [first, second] {
        assert_eq!(found.unwrap().preview.expect("a preview").title, "今日のおでかけ & ごはん");
    }
    assert_eq!(site.hits(), 2);
}

#[tokio::test]
async fn redirects_charsets_and_size_limits() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;

    // Two hops, then the article; the preview keeps the URL that was asked for.
    let moved = preview(&h, &alice, &site.url("/moved")).await.expect("followed redirects");
    assert_eq!(moved.url, site.url("/moved"));
    assert_eq!(moved.title, "今日のおでかけ & ごはん");
    assert_eq!(
        moved.image_url,
        proxy_url(&h.app.core, Kind::Image, &site.url("/images/cover.jpg")),
        "resolved against the final page"
    );
    assert_eq!(site.hits(), 3);

    // Five hops (a short link, a tracker, the canonical address) are followed.
    assert_eq!(
        preview(&h, &alice, &site.url("/chain5")).await.expect("five redirects").title,
        "今日のおでかけ & ごはん"
    );

    // A redirect loop ends after the hop limit (first request + 5 redirects),
    // and is not tried again as a browser.
    let before = site.hits();
    let endless = site.url("/loop");
    assert_eq!(preview(&h, &alice, &endless).await, plain(&endless, "127.0.0.1"));
    assert_eq!(site.hits(), before + 6);

    // Pages that are not UTF-8.
    assert_eq!(preview(&h, &alice, &site.url("/sjis")).await.expect("shift_jis page").title, "渋谷で集合中！");

    // A NUL in the page, which the database does not take.
    assert_eq!(preview(&h, &alice, &site.url("/nul")).await.expect("a page with a NUL").title, "NUL");

    // Only the first megabyte is read.
    let huge = preview(&h, &alice, &site.url("/huge")).await.expect("title within the cap");
    assert_eq!(huge.title, "Huge page");
    assert_eq!(
        huge.favicon_url,
        proxy_url(&h.app.core, Kind::Icon, &site.url("/favicon.ico")),
        "the conventional icon location is assumed"
    );
    let late = site.url("/late-title");
    assert_eq!(preview(&h, &alice, &late).await, plain(&late, "127.0.0.1"));

    // A link straight to an image previews as that image.
    let photo = preview(&h, &alice, &site.url("/photo.png")).await.expect("image preview");
    assert_eq!(
        (photo.title.as_str(), photo.image_url.as_str()),
        ("photo.png", proxy_url(&h.app.core, Kind::Image, &site.url("/photo.png")).as_str())
    );
}

#[tokio::test]
async fn requests_that_lead_inward_are_refused() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;

    // Even with loopback allowed for the test, redirects into private
    // ranges, to the metadata service or to other schemes go nowhere.
    for path in ["/to-metadata", "/to-private", "/to-file"] {
        let before = site.hits();
        let url = site.url(path);
        assert_eq!(preview(&h, &alice, &url).await, plain(&url, "127.0.0.1"), "{path}");
        assert_eq!(site.hits(), before + 1, "only the redirecting page itself was requested");
    }
    // The second look, as a browser, is a client of its own: a site that turns
    // the crawler away and sends only browsers inward gets no further with it.
    for path in ["/inward-for-browsers", "/metadata-for-browsers"] {
        let before = site.hits();
        let url = site.url(path);
        assert_eq!(preview(&h, &alice, &url).await, plain(&url, "127.0.0.1"), "{path}");
        assert_eq!(site.hits(), before + 2, "{path}: asked as a crawler and as a browser, and followed by neither");
    }
    // The answer is the one any page without a preview gets: it does not say
    // that the address was refused.
    for (url, host) in [
        ("http://10.0.0.1/", "10.0.0.1"),
        ("http://169.254.169.254/latest/meta-data/", "169.254.169.254"),
        ("http://192.168.1.1:8080/", "192.168.1.1"),
        ("http://[fd00::1]/", "[fd00::1]"),
        ("http://[::ffff:10.0.0.1]/", "[::ffff:a00:1]"),
    ] {
        let found = preview(&h, &alice, url).await.expect("a plain preview");
        assert_eq!((found.site_name.as_str(), found.title.as_str(), found.image_url.as_str()), (host, "", ""), "{url}");
    }

    // The production policy (what chat and notes get) refuses loopback
    // outright: the local site is never contacted.
    let core = &h.app.core;
    let before = site.hits();
    let strict = Previews::new(tokuly_core::egress::Policy::default(), core.cfg.public_url()).unwrap();
    for url in [
        site.url("/article"),
        "http://127.0.0.1/".to_owned(),
        "http://localhost/".to_owned(),
        "http://[::1]/".to_owned(),
        "http://0x7f000001/".to_owned(),
    ] {
        let found = strict.look(core, &url).await.unwrap().preview.expect("a plain preview");
        assert!(found.title.is_empty() && !found.site_name.is_empty(), "{url}: {found:?}");
    }
    assert_eq!(site.hits(), before);
    assert_eq!(strict.look(core, "ftp://example.com/x").await.unwrap_err().reason, "URL_INVALID");
}

#[tokio::test]
async fn an_oembed_endpoint_fills_what_the_page_lacks() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;
    let cover = proxy_url(&h.app.core, Kind::Image, &site.url("/images/cover.jpg"));
    let ask = async |path: &str| {
        let before = site.hits();
        let found = preview(&h, &alice, &site.url(path)).await.expect("a preview");
        (found, site.hits() - before)
    };

    // No picture: the endpoint has one, and the page's title stays. The same
    // from a `Link` header, and through a redirect of the endpoint.
    for (path, requests) in [("/offers/rich", 2), ("/offers/header", 2), ("/offers/moved", 3)] {
        let (found, asked) = ask(path).await;
        assert_eq!(asked, requests, "{path}");
        assert_eq!((found.title.as_str(), found.description.as_str()), ("Offer", "だれか"), "{path}");
        assert_eq!(found.site_name, "Provider", "{path}");
        assert_eq!((found.image_width, found.image_height), (640, 320), "{path}");
        assert_eq!(found.image_url, cover, "{path}: the picture is served by us");
        assert_eq!((found.embed_provider.as_str(), found.embed_id.as_str()), ("", ""), "{path}");
        assert!(!format!("{found:?}").contains("alert"), "its html goes nowhere: {found:?}");
    }
    // Nothing of its own: one look is enough. A NUL in the title can be stored.
    let (found, asked) = ask("/offers/untitled").await;
    assert_eq!((found.title.as_str(), asked), ("題名", 2));
    // Nothing missing: nobody is asked.
    let (found, asked) = ask("/offers/complete").await;
    assert_eq!((found.title.as_str(), found.description.as_str(), asked), ("Offer", "", 1));
}

#[tokio::test]
async fn an_endpoint_that_cannot_be_asked_leaves_the_gap() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;
    for (name, requests) in [
        // Not an address to ask, or not one that is not known already.
        ("private", 1),
        ("ftp", 1),
        ("itself", 1),
        ("own", 1),
        // Asked, and sent inward or back to the page: no further.
        ("inward", 2),
        ("metadata", 2),
        ("back", 3),
        // Asked, and no use.
        ("gone", 2),
        ("list", 2),
        ("hologram", 2),
        ("huge", 2),
    ] {
        let before = site.hits();
        let found = preview(&h, &alice, &site.url(&format!("/offers/{name}"))).await.expect("a preview");
        assert_eq!(site.hits() - before, requests, "{name}");
        assert_eq!((found.title.as_str(), found.image_url.as_str()), ("Offer", ""), "{name}");
        assert_eq!((found.site_name.as_str(), found.description.as_str()), ("127.0.0.1", ""), "{name}");
    }

    // A page without anything is looked at twice, its endpoint asked once.
    let before = site.hits();
    let url = site.url("/offers/untitled-gone");
    assert_eq!(preview(&h, &alice, &url).await, plain(&url, "127.0.0.1"));
    assert_eq!(site.hits() - before, 3);

    // What an endpoint answered stands; that it did not answer in time, or could not be asked this
    // minute, is looked at again.
    let previews = loopback_previews(&h.app.core);
    for (name, title, again) in [
        ("gone", "Offer", false),
        ("list", "Offer", false),
        ("private", "Offer", false),
        ("slow", "Offer", true),
        ("untitled-gone", "", false),
        ("untitled-slow", "", true),
    ] {
        let looked = previews.look(&h.app.core, &site.url(&format!("/offers/{name}"))).await.unwrap();
        assert_eq!(looked.later.is_some(), again, "{name}");
        assert_eq!(looked.preview.expect("a preview").title, title, "{name}");
    }

    // A slow endpoint gets what is left of the page's five seconds.
    pause_ends(&h.app.core, &site.url("/oembed/slow")).await;
    let started = std::time::Instant::now();
    let found = preview(&h, &alice, &site.url("/late/slow")).await.expect("a preview");
    assert_eq!((found.title.as_str(), found.image_url.as_str()), ("Offer", ""));
    assert!(started.elapsed() < std::time::Duration::from_millis(6500), "{:?}", started.elapsed());
}

/// A page can name anyone's server as its endpoint: that server is asked no
/// more often than one whose pages are linked.
#[tokio::test]
async fn endpoints_are_limited_per_server() {
    let h = loopback_harness().await;
    let (site, victim) = (Site::start().await, Site::start().await);
    let core = &h.app.core;
    let server = victim.origin.strip_prefix("http://").unwrap();
    for _ in 0..30 {
        let minute = std::time::Duration::from_secs(60);
        core.cache.rate_limit(limits::MEDIA_PREVIEW_HOST, server, 30, minute).await.unwrap();
    }
    let alice = h.app.user("alice").await;
    let found = preview(&h, &alice, &site.url(&format!("/names/{}", victim.origin))).await.expect("a preview");
    assert_eq!((found.title.as_str(), found.image_url.as_str()), ("Offer", ""));
    assert_eq!((site.hits(), victim.hits()), (1, 0));
}

/// The limits towards one server hold for every spelling of its name: pages,
/// their pictures, and the recordings of other servers.
#[tokio::test]
async fn a_server_has_one_allowance_however_it_is_spelled() {
    let h = loopback_harness().await;
    let core = &h.app.core;
    let alice = h.app.user("alice").await;
    let proxy = Proxy::new(&h);
    let client = client_network();
    let minute = std::time::Duration::from_secs(60);
    // Names under `.invalid` never resolve (RFC 6761): only the counting is seen.
    let label = tokuly_core::ids::random_base62(10).to_ascii_lowercase();
    let ascii = format!("xn--y8j6b9ett.{label}.invalid");
    let spellings = [
        format!("とくりー.{label}.invalid"),
        ascii.clone(),
        ascii.to_uppercase(),
        format!("とくりー.{label}.invalid."),
    ];
    let limited =
        [(limits::MEDIA_PREVIEW_HOST, 30), (limits::MEDIA_LINK_IMAGE_HOST, 60), (limits::MEDIA_REMOTE_AV_HOST, 1200)];
    let server = format!("{ascii}:443");
    // All but four of each allowance are spent, then each spelling asks once.
    for (limit, most) in limited {
        for _ in 4..most {
            core.cache.rate_limit(limit, &server, most, minute).await.unwrap();
        }
    }
    for (n, host) in (1..).zip(&spellings) {
        let page = format!("https://{host}/{n}");
        // The spelling before did not resolve, and the site would be left alone.
        pause_ends(core, &page).await;
        let found = preview(&h, &alice, &page).await.expect("a plain preview");
        assert_eq!(found.site_name, spellings[0], "shown in its own alphabet");
        assert_eq!(proxy.get(proxy.path(core, &page), client(n)).await.0, 504, "{host}");
        let sound = remote::proxy_url(core, remote::Kind::Audio, &page);
        let sound = sound[sound.find("/media/remote/").unwrap()..].to_owned();
        assert_eq!(proxy.get(sound, client(n)).await.0, 504, "{host}");
    }
    for (limit, most) in limited {
        assert!(
            core.cache.rate_limit(limit, &server, most, minute).await.is_err(),
            "{limit:?}: four spellings, one server"
        );
    }
}

#[tokio::test]
async fn own_pages_are_embeds_and_input_is_validated() {
    let h = loopback_harness().await;
    let alice = h.app.user("alice").await;

    // The test app's public URL is http://localhost:8080; its pages are
    // described without any request.
    let own = preview(&h, &alice, "http://localhost:8080/watch/dQw4w9WgXcQ?t=42").await.expect("own page");
    assert_eq!(
        (own.embed_provider.as_str(), own.embed_id.as_str(), own.site_name.as_str()),
        ("tokuly", "video/dQw4w9WgXcQ", "Tokuly")
    );
    assert_eq!(preview(&h, &alice, "http://localhost:8080/settings/privacy").await, None);

    let request = |url: &str| GetLinkPreviewRequest { url: url.to_owned(), ..Default::default() };
    for bad in ["", "not a url", "ftp://example.com/file", "javascript:alert(1)", "file:///etc/passwd"] {
        let error =
            h.rpc::<_, GetLinkPreviewResponse>("GetLinkPreview", Some(&alice), &request(bad)).await.unwrap_err();
        assert_eq!((error.code.as_str(), error.reason.as_str()), ("invalid_argument", "URL_INVALID"), "{bad}");
    }
    let anonymous =
        h.rpc::<_, GetLinkPreviewResponse>("GetLinkPreview", None, &request("https://example.com/")).await.unwrap_err();
    assert_eq!(anonymous.status, 401);
}

#[tokio::test]
async fn callers_are_rate_limited() {
    let h = loopback_harness().await;
    let alice = h.app.user("alice").await;
    let request = GetLinkPreviewRequest { url: "http://localhost:8080/@alice".into(), ..Default::default() };
    for _ in 0..60 {
        let _: GetLinkPreviewResponse = h.rpc("GetLinkPreview", Some(&alice), &request).await.unwrap();
    }
    let error = h.rpc::<_, GetLinkPreviewResponse>("GetLinkPreview", Some(&alice), &request).await.unwrap_err();
    assert_eq!((error.code.as_str(), error.reason.as_str()), ("resource_exhausted", "RATE_LIMITED"));
    // Limits are per caller.
    let bob = h.app.user("bob").await;
    let _: GetLinkPreviewResponse = h.rpc("GetLinkPreview", Some(&bob), &request).await.unwrap();
}

/// Serves the media domain's HTTP routes on a local port, the way the API
/// does (without the auth layer, so without a client address).
async fn serve_routes(h: &Harness) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let origin = format!("http://127.0.0.1:{}", listener.local_addr().unwrap().port());
    let router = h.media.http_routes();
    tokio::spawn(async move { axum::serve(listener, router).await });
    origin
}

/// The proxy URL, pointed at the local server instead of the public URL.
fn local(origin: &str, proxied: &str) -> String {
    let at = proxied.find("/media/link-image/").expect("a proxy URL");
    format!("{origin}{}", &proxied[at..])
}

#[tokio::test]
async fn preview_pictures_are_served_by_this_instance() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let origin = serve_routes(&h).await;
    let alice = h.app.user("alice").await;
    let core = &h.app.core;

    let found = preview(&h, &alice, &site.url("/article")).await.expect("preview");
    let hits = site.hits();
    let response = h.http.get(local(&origin, &found.image_url)).send().await.unwrap();
    assert_eq!(response.status(), 200);
    assert_eq!(response.headers()["content-type"], "image/webp");
    assert_eq!(response.headers()["cache-control"], "public, max-age=86400");
    assert_eq!(response.headers()["x-content-type-options"], "nosniff");
    let picture = image::load_from_memory(&response.bytes().await.unwrap()).expect("a WebP");
    assert_eq!((picture.width(), picture.height()), (1200, 600), "re-encoded at a bounded size");
    assert_eq!(site.hits(), hits + 1);

    // Seen again (by anyone): from our cache, the other site is not asked.
    let again = h.http.get(local(&origin, &found.image_url)).send().await.unwrap();
    assert_eq!(again.status(), 200);
    assert_eq!(site.hits(), hits + 1);

    // Kept in the object store, not in Valkey, and expired by the janitor.
    let cache_key = format!("image/{}", sha256_hex(site.url("/images/cover.jpg").as_bytes()));
    let object = format!("link-images/{cache_key}.webp");
    assert!(core.storage.head(tokuly_core::storage::Bucket::Private, &object).await.unwrap().is_some());
    sqlx::query("UPDATE link_preview_images SET fetched_at = now() - interval '2 days' WHERE cache_key = $1")
        .bind(&cache_key)
        .execute(&core.db)
        .await
        .unwrap();
    assert!(h.media.sweep().await.unwrap().expired_link_images >= 1);
    assert!(core.storage.head(tokuly_core::storage::Bucket::Private, &object).await.unwrap().is_none());
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM link_preview_images WHERE cache_key = $1")
        .bind(&cache_key)
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(rows, 0);
    // Asked for again, it is fetched again.
    assert_eq!(h.http.get(local(&origin, &found.image_url)).send().await.unwrap().status(), 200);
    assert_eq!(site.hits(), hits + 2);

    let icon = h.http.get(local(&origin, &found.favicon_url)).send().await.unwrap();
    assert_eq!(icon.status(), 200);
    let icon = image::load_from_memory(&icon.bytes().await.unwrap()).unwrap();
    assert_eq!((icon.width(), icon.height()), (32, 32), "small icons are not enlarged");

    // Only URLs we signed are served: not a changed signature, not another
    // kind under the same signature, not another target.
    let hits = site.hits();
    let image_path = local(&origin, &found.image_url);
    let tampered = format!("{}x", &image_path[..image_path.len() - 1]);
    let other_kind = image_path.replace("/link-image/image/", "/link-image/icon/");
    let signature = image_path.rsplit('/').nth(1).unwrap();
    let other_target = format!(
        "{origin}/media/link-image/image/{signature}/{}",
        tokuly_core::keys::b64url(site.url("/photo.png").as_bytes())
    );
    for url in [
        tampered,
        other_kind,
        other_target,
        format!("{origin}/media/link-image/image/x/y"),
        format!("{origin}/media/link-image/file/x/y"),
    ] {
        assert_eq!(h.http.get(&url).send().await.unwrap().status(), 404, "{url}");
    }
    assert_eq!(site.hits(), hits, "nothing was fetched for them");

    // What is not a raster image, too heavy, or leads inward is not served;
    // the failure is remembered too.
    for path in ["/vector.svg", "/fake.png", "/page.png", "/heavy.png", "/to-private.png", "/missing"] {
        let url = local(&origin, &proxy_url(core, Kind::Image, &site.url(path)));
        let hits = site.hits();
        assert_eq!(h.http.get(&url).send().await.unwrap().status(), 404, "{path}");
        assert_eq!(h.http.get(&url).send().await.unwrap().status(), 404, "{path}");
        assert_eq!(site.hits(), hits + 1, "{path} is fetched once");
    }

    // One that could not be asked for is not remembered as none: a time-out, then the picture.
    let slow = site.url("/stalls-once.png");
    let url = local(&origin, &proxy_url(core, Kind::Image, &slow));
    let hits = site.hits();
    for _ in 0..2 {
        let answer = h.http.get(&url).send().await.unwrap();
        assert_eq!((answer.status().as_u16(), &answer.headers()["cache-control"]), (504, &"no-store".parse().unwrap()));
    }
    assert_eq!(site.hits(), hits + 1, "left alone for a while");
    core.cache.del(&format!("egress:pause:{}", sha256_hex(slow.as_bytes()))).await.unwrap();
    assert_eq!(h.http.get(&url).send().await.unwrap().status(), 200);

    // Pictures on addresses the egress guard refuses are never requested.
    let refused = local(&origin, &proxy_url(core, Kind::Image, "http://169.254.169.254/latest/meta-data/x.png"));
    assert_eq!(h.http.get(&refused).send().await.unwrap().status(), 404);
}

#[tokio::test]
async fn this_instances_own_media_is_never_copied() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let alice = h.app.user("alice").await;
    let core = &h.app.core;

    // A page whose og:image is one of our own public files: the preview
    // points at the file itself, so a takedown or deletion ends it at once
    // (a proxied copy would live on for a day). Other URLs of this instance
    // are dropped.
    let found = preview(&h, &alice, &site.url("/own-media")).await.expect("preview");
    let own = "http://localhost:8080/media/img/0195f0aa-0000-7000-8000-000000000001/1024-0123456789abcdef.webp";
    assert_eq!(found.image_url, own);
    assert_eq!(found.favicon_url, "");
    assert_eq!(proxy_url(core, Kind::Icon, "http://localhost:8080/api/x.png"), "");
    assert_eq!(
        proxy_url(core, Kind::Image, "http://localhost:8080/media/../api/x.png"),
        "",
        "normalised before it is judged"
    );

    // A URL signed for an own file anyway (another media URL configured
    // back then) is refused without a request.
    let signature =
        tokuly_core::keys::b64url(&core.keys.mac("media/link-image", format!("image\n{own}").as_bytes())[..18]);
    let origin = serve_routes(&h).await;
    let forged = format!("{origin}/media/link-image/image/{signature}/{}", tokuly_core::keys::b64url(own.as_bytes()));
    assert_eq!(h.http.get(&forged).send().await.unwrap().status(), 404);
}

/// The media routes behind the auth layer, as the API serves them: requests
/// come from a client address.
struct Proxy {
    router: axum::Router,
    origin: String,
}

impl Proxy {
    fn new(h: &Harness) -> Self {
        let core = &h.app.core;
        let router = h
            .media
            .http_routes()
            .layer(axum::middleware::from_fn_with_state(core.auth_layer.clone(), tokuly_core::auth::auth_middleware));
        Self { router, origin: core.cfg.public_url().to_owned() }
    }

    /// The path of the proxy URL of `target`.
    fn path(&self, core: &tokuly_core::Core, target: &str) -> String {
        let proxied = proxy_url(core, Kind::Image, target);
        assert!(proxied.starts_with(&self.origin));
        proxied[proxied.find("/media/link-image/").unwrap()..].to_owned()
    }

    /// Status and `Cache-Control` of a request from `ip`.
    fn get(&self, path: String, ip: std::net::IpAddr) -> impl Future<Output = (u16, Option<String>)> + Send + 'static {
        use tower::ServiceExt as _;
        let router = self.router.clone();
        async move {
            let request = axum::http::Request::get(path)
                .extension(axum::extract::ConnectInfo(std::net::SocketAddr::new(ip, 4000)))
                .body(axum::body::Body::empty())
                .unwrap();
            let response = router.oneshot(request).await.unwrap();
            (
                response.status().as_u16(),
                response.headers().get("cache-control").map(|v| v.to_str().unwrap().to_owned()),
            )
        }
    }
}

/// An address of a fresh /64 of the documentation range: its own client.
fn client_network() -> impl Fn(u16) -> std::net::IpAddr {
    let net = rand_u16();
    move |host| std::net::IpAddr::from([0x2001, 0xdb8, net, 7, 0, 0, 0, host])
}

#[tokio::test]
async fn a_list_of_new_pictures_loads_at_once() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let proxy = Proxy::new(&h);
    let client = client_network()(1);

    // A news list shows a dozen pictures nobody has asked for yet: more than
    // there are download slots, all requested together. Each waits its turn.
    let started = std::time::Instant::now();
    let answers = futures::future::join_all(
        (0..12).map(|n| proxy.get(proxy.path(&h.app.core, &site.url(&format!("/brief-{n}.png"))), client)),
    )
    .await;
    for (n, (status, _)) in answers.iter().enumerate() {
        assert_eq!(*status, 200, "picture {n}");
    }
    assert!(started.elapsed() < std::time::Duration::from_secs(5), "{:?}", started.elapsed());
}

#[tokio::test]
async fn one_client_cannot_park_requests_beyond_its_share() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let proxy = Proxy::new(&h);
    let core = &h.app.core;
    let address = client_network();
    let picture = |name: String| proxy.path(core, &site.url(&name));

    // Slow downloads take every slot; sixteen more misses of the same client
    // wait for one.
    let holding: Vec<_> =
        (0..4).map(|n| tokio::spawn(proxy.get(picture(format!("/slow-{n}.png")), address(1)))).collect();
    tokio::time::sleep(std::time::Duration::from_millis(300)).await;
    let waiting: Vec<_> =
        (0..16).map(|n| tokio::spawn(proxy.get(picture(format!("/brief-{n}.png")), address(n + 2)))).collect();
    tokio::time::sleep(std::time::Duration::from_millis(200)).await;

    // One more of that client is turned away at once, and not remembered.
    let started = std::time::Instant::now();
    assert_eq!(proxy.get(picture("/brief-extra.png".into()), address(99)).await, (503, Some("no-store".to_owned())));
    assert!(started.elapsed() < std::time::Duration::from_millis(500), "refused without waiting");
    // Another client still gets a place in the queue.
    let elsewhere = std::net::IpAddr::from([0x2001, 0xdb8, rand_u16(), 8, 0, 0, 0, 1]);
    let other = tokio::spawn(proxy.get(picture("/brief-other.png".into()), elsewhere));

    for task in holding.into_iter().chain(waiting) {
        assert_eq!(task.await.unwrap().0, 200);
    }
    assert_eq!(other.await.unwrap().0, 200);
    assert_eq!(proxy.get(picture("/brief-extra.png".into()), address(99)).await.0, 200);
}

#[tokio::test]
async fn misses_are_limited_per_client_through_the_auth_layer() {
    let h = loopback_harness().await;
    let site = Site::start().await;
    let proxy = Proxy::new(&h);
    let core = &h.app.core;
    let net: u16 = rand_u16();
    let address = |host: u16| std::net::IpAddr::from([0x2001, 0xdb8, net, 7, 0, 0, 0, host]);
    let path = |name: &str| proxy.path(core, &site.url(name));

    // One picture fetched while the client is within its limit.
    assert_eq!(proxy.get(path("/photo.png"), address(1)).await.0, 200);
    // Use up the rest of the minute's 120 misses of this /64.
    for _ in 0..119 {
        let _ = core
            .cache
            .rate_limit(
                limits::MEDIA_LINK_IMAGE_CLIENT,
                format!("2001:db8:{net:x}:7::/64"),
                120,
                std::time::Duration::from_secs(60),
            )
            .await;
    }
    let hits = site.hits();
    // Another address of the same /64 is the same client.
    assert_eq!(proxy.get(path("/favicon-32.png"), address(2)).await, (503, Some("no-store".to_owned())));
    assert_eq!(site.hits(), hits, "nothing was fetched");
    // What is cached is still served; other networks are not affected.
    assert_eq!(proxy.get(path("/photo.png"), address(3)).await.0, 200);
    let elsewhere = std::net::IpAddr::from([0x2001, 0xdb8, net, 8, 0, 0, 0, 1]);
    assert_eq!(proxy.get(path("/favicon-32.png"), elsewhere).await.0, 200);
}

fn rand_u16() -> u16 {
    use std::hash::{BuildHasher as _, Hasher as _};
    let mut hasher = std::collections::hash_map::RandomState::new().build_hasher();
    hasher.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos());
    hasher.finish() as u16
}

/// A table of texts, as a domain registers one, with `texts` written before it had the columns of links.
async fn texts_of_earlier(core: &Core, table: &'static str, texts: &[String]) -> Vec<uuid::Uuid> {
    let made = sqlx::AssertSqlSafe(format!(
        "CREATE TABLE {table} (id uuid PRIMARY KEY, author_id uuid, text text NOT NULL,
             link_url text, link_preview jsonb, link_checked_at timestamptz, link_set_at timestamptz NOT NULL DEFAULT now())"
    ));
    sqlx::raw_sql(made).execute(&core.db).await.unwrap();
    core.text_tables.register(TextTable {
        table,
        key: "id",
        rows: table,
        text: "text",
        author: "author_id",
        live: "true",
        walked: true,
        changed: None,
    });
    let ids: Vec<uuid::Uuid> = texts.iter().map(|_| uuid::Uuid::now_v7()).collect();
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "INSERT INTO {table} (id, text) SELECT * FROM unnest($1::uuid[], $2::text[])"
    )))
    .bind(&ids)
    .bind(texts)
    .execute(&core.db)
    .await
    .unwrap();
    ids
}

/// The link of one text: its address, its card as clients get it, and whether it was looked up.
async fn link_of(core: &Core, table: &str, id: uuid::Uuid) -> (Option<String>, Option<LinkPreview>, bool) {
    let link: Link = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT link_url, link_preview, link_checked_at FROM {table} WHERE id = $1"
    )))
    .bind(id)
    .fetch_one(&core.db)
    .await
    .unwrap();
    (link.link_url.clone(), link.shown(core), link.link_checked_at.is_some())
}

/// Texts from before their table had cards are looked at once: a minute's
/// worth for each site, on from there by the next run (of another process
/// too), and never again after the end.
#[tokio::test]
async fn texts_written_earlier_are_looked_at_once() {
    const TABLE: &str = "texts_walked";
    let h = loopback_harness().await;
    let core = &h.app.core;
    let previews = loopback_previews(core);
    let (busy, quiet) = (Site::start().await, Site::start().await);
    let mut texts: Vec<String> = (0..18).map(|n| format!("見て {} ！", busy.url(&format!("/late-{n}")))).collect();
    texts.insert(0, format!("記事 {}", quiet.url("/article")));
    texts.insert(1, "リンクなし".into());
    // What may not be asked is not asked, and costs the walk nothing but its place.
    texts.insert(2, "http://10.0.0.1/router".into());
    texts.push(format!("最後 {}", quiet.url("/for-crawlers")));
    let ids = texts_of_earlier(core, TABLE, &texts).await;

    text_links::walk(core, &previews).await.unwrap();
    assert_eq!(busy.hits(), 15, "a server's share of one minute");
    let (url, card, looked) = link_of(core, TABLE, ids[0]).await;
    assert_eq!(url, Some(quiet.url("/article")));
    assert_eq!(card.expect("a card").title, "今日のおでかけ & ごはん");
    assert!(looked);
    assert_eq!(link_of(core, TABLE, ids[1]).await, (None, None, false));
    let (_, card, _) = link_of(core, TABLE, ids[2]).await;
    assert_eq!(card, plain("http://10.0.0.1/router", "10.0.0.1"), "a private address is never reached");
    assert_eq!(link_of(core, TABLE, ids[18]).await.0, None, "it waits for the next minute");

    // The same minute has nothing left; the next one goes on where this one stopped, in whatever process.
    text_links::walk(core, &previews).await.unwrap();
    assert_eq!(busy.hits(), 15);
    let server = busy.origin.strip_prefix("http://").unwrap();
    core.cache.del(&limits::MEDIA_TEXT_WALK.key(server)).await.unwrap();
    text_links::walk(core, &previews).await.unwrap();
    assert_eq!(busy.hits(), 18, "each once");
    assert_eq!(link_of(core, TABLE, *ids.last().unwrap()).await.1.expect("a card").title, "今日のおでかけ & ごはん");

    // The end was reached: what comes now is looked up as it is written, and nothing is read again.
    let done: bool = sqlx::query_scalar("SELECT done_at IS NOT NULL FROM media_text_walks WHERE table_name = $1")
        .bind(TABLE)
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert!(done);
    let before = quiet.hits();
    sqlx::query("INSERT INTO texts_walked (id, text) VALUES ($1, $2)")
        .bind(uuid::Uuid::now_v7())
        .bind(quiet.url("/never"))
        .execute(&core.db)
        .await
        .unwrap();
    assert_eq!(text_links::walk(core, &previews).await.unwrap(), 0);
    assert_eq!(quiet.hits(), before);
}

/// A lookup whose job was given up on is queued again for a day, whatever the table.
#[tokio::test]
async fn links_whose_lookup_was_given_up_on_are_queued_again() {
    const TABLE: &str = "texts_swept";
    let h = loopback_harness().await;
    let core = &h.app.core;
    let previews = loopback_previews(core);
    let site = Site::start().await;
    let ids = texts_of_earlier(core, TABLE, &["".into(), "".into(), "".into(), "".into()]).await;
    // Lost, given up on, just written, and one from before the time of a look was kept.
    for (id, age, kept) in [(0, 5, false), (1, 2 * 24 * 60, false), (2, 0, false), (3, 5, true)] {
        sqlx::query(
            "UPDATE texts_swept SET link_url = $2, link_set_at = now() - make_interval(mins => $3),
                    link_preview = CASE WHEN $4 THEN '{}'::jsonb END WHERE id = $1",
        )
        .bind(ids[id])
        .bind(site.url("/article"))
        .bind(age)
        .bind(kept)
        .execute(&core.db)
        .await
        .unwrap();
    }
    text_links::sweep(core).await.unwrap();
    let mut waiting = Vec::new();
    for id in &ids {
        waiting.push(h.app.job_waits(LookUp::KIND, format!("{TABLE}:{id}")).await);
    }
    assert_eq!(waiting, [true, false, false, false]);
    let job = LookUpJob { table: TABLE.into(), id: ids[0], before: Looks::default() };
    text_links::look(core, &previews, job.clone()).await.unwrap();
    text_links::look(core, &previews, job).await.unwrap();
    assert_eq!(link_of(core, TABLE, ids[0]).await.1.expect("a card").title, "今日のおでかけ & ごはん");
    assert_eq!(site.hits(), 1);
    assert!(link_of(core, TABLE, ids[1]).await.2, "older than a day: given up on");
    assert_eq!(link_of(core, TABLE, ids[1]).await.1, plain(&site.url("/article"), "127.0.0.1"));
}

/// A text whose link was changed while the old one was looked up: the old answer is not stored with it, and does not
/// put the lookup of the new link off.
#[tokio::test]
async fn a_link_changed_during_its_lookup_has_its_own_lookup() {
    const TABLE: &str = "texts_changed";
    let h = loopback_harness().await;
    let core = &h.app.core;
    let previews = loopback_previews(core);
    let site = Site::start().await;
    let ids = texts_of_earlier(core, TABLE, &["".into()]).await;
    let write = async |url: String| {
        let mut tx = core.db.begin().await.unwrap();
        text_links::edited(&mut tx, &core.text_tables.get(TABLE).unwrap(), ids[0], &url).await.unwrap();
        tx.commit().await.unwrap();
    };
    // Nobody answers in time, which is worth a later look.
    write(site.url("/oembed/slow-first")).await;
    let look =
        text_links::look(core, &previews, LookUpJob { table: TABLE.into(), id: ids[0], before: Looks::default() });
    let edit = async {
        while site.hits() == 0 {
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
        write(site.url("/article")).await;
    };
    let (looked, ()) = tokio::join!(look, edit);
    looked.unwrap();
    let (url, card, looked) = link_of(core, TABLE, ids[0]).await;
    assert_eq!((url, looked), (Some(site.url("/article")), false));
    assert_eq!(card.expect("a card").state, LinkPreviewState::LINK_PREVIEW_STATE_PENDING);
    let (first, soon): (bool, bool) = sqlx::query_as(
        "SELECT (payload->>'looks')::int = 0, run_at < now() + interval '5 seconds'
         FROM graphile_worker._private_jobs WHERE key = $1",
    )
    .bind(format!("{}:{TABLE}:{}", LookUp::KIND.name(), ids[0]))
    .fetch_one(&core.db)
    .await
    .unwrap();
    assert!(first && soon, "the new link waits for its own first look");
}
