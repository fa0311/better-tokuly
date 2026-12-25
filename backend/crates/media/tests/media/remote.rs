//! Pictures, videos and recordings of other servers, screened like uploads and
//! served by this instance,
//! against a local server (reached through the test-only loopback switch).
use std::sync::atomic::{AtomicBool, Ordering};

use crate::{
    screening::{png_of, shapes},
    support,
};

use axum::{
    Router,
    extract::Path,
    http::{HeaderMap, HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use headers::{ContentRange, HeaderMapExt as _, Range};
use support::*;
use tokio::net::TcpListener;
use tokuly_media::{
    MediaConfig,
    remote::{self, Kind, proxy_url},
};

const MP4: &[u8] = include_bytes!("../fixtures/remote-av/tiny.mp4");
const MP3: &[u8] = include_bytes!("../fixtures/remote-av/tiny.mp3");

const WEBM: &[u8] = include_bytes!("../fixtures/remote-av/tiny.webm");

static SWAPPED: AtomicBool = AtomicBool::new(false);

/// From now on `swapped.mp4` is another video.
pub(crate) fn swap() {
    SWAPPED.store(true, Ordering::SeqCst);
}

/// Another server: files under a wrong type (we sniff, never believe it),
/// honouring one byte range, and one that claims to be far too long. Its files are at a path of its own: what an address
/// turned out to be is remembered for a day in a cache that all test runs of the machine share, and ports come again.
pub(crate) async fn other_server() -> String {
    async fn file(Path((_, name)): Path<(String, String)>, request: HeaderMap) -> Response {
        if name == "shapes.png" {
            let picture = png_of(&shapes(40.0));
            return ([(header::CONTENT_TYPE, "image/png")], picture).into_response();
        }
        let (body, claimed): (&[u8], Option<u64>) = match name.as_str() {
            "swapped.mp4" if SWAPPED.load(Ordering::SeqCst) => (WEBM, None),
            "swapped.mp4" => (MP4, None),
            "clip.mp4" => (MP4, None),
            "song.mp3" => (MP3, None),
            "huge.mp4" => (MP4, Some(10 * 1024 * 1024 * 1024)),
            "page.html" => (b"<!doctype html><script>alert(1)</script>", None),
            _ => return StatusCode::NOT_FOUND.into_response(),
        };
        let total = claimed.unwrap_or(body.len() as u64);
        let mut headers = HeaderMap::new();
        headers.insert(header::CONTENT_TYPE, HeaderValue::from_static("text/html"));
        let Some((start, end)) = request
            .typed_get::<Range>()
            .and_then(|range| range.satisfiable_ranges(body.len() as u64).next())
            .map(|(start, end)| {
                let start = match start {
                    std::ops::Bound::Included(start) => start,
                    _ => 0,
                };
                let end = match end {
                    std::ops::Bound::Included(end) => end.min(body.len() as u64 - 1),
                    _ => body.len() as u64 - 1,
                };
                (start, end)
            })
        else {
            return (headers, body.to_vec()).into_response();
        };
        headers.typed_insert(ContentRange::bytes(start..=end, total).unwrap());
        (StatusCode::PARTIAL_CONTENT, headers, body[start as usize..=end as usize].to_vec()).into_response()
    }
    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let site = format!("http://127.0.0.1:{}/{}", listener.local_addr().unwrap().port(), uuid::Uuid::now_v7().simple());
    tokio::spawn(async move { axum::serve(listener, Router::new().route("/{site}/{name}", get(file))).await });
    site
}

/// Does the jobs of a file that a post brings.
async fn looked_at(h: &Harness, kind: Kind, url: &str) -> uuid::Uuid {
    let id = taken(h, kind, url).await;
    h.media.process_now(id).await.unwrap();
    h.media.screen_waiting(id).await.unwrap();
    id
}

/// What storing a post does, twice.
async fn taken(h: &Harness, kind: Kind, url: &str) -> uuid::Uuid {
    for _ in 0..2 {
        let mut tx = h.app.core.db.begin().await.unwrap();
        remote::take(&mut tx, &[(kind, url.to_owned()), (kind, url.to_owned())]).await.unwrap();
        tx.commit().await.unwrap();
    }
    asset_of(h, url).await.expect("it is taken once")
}

async fn asset_of(h: &Harness, url: &str) -> Option<uuid::Uuid> {
    sqlx::query_scalar("SELECT asset_id FROM media_remote_files WHERE url = $1")
        .bind(url)
        .fetch_optional(&h.app.core.db)
        .await
        .unwrap()
}

/// This instance's routes on a local port, and a proxy URL pointed there.
pub(crate) async fn this_instance(h: &Harness) -> impl Fn(&str) -> String + use<> {
    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let origin = format!("http://127.0.0.1:{}", listener.local_addr().unwrap().port());
    let router = h.media.http_routes();
    tokio::spawn(async move { axum::serve(listener, router).await });
    move |proxied: &str| {
        let at = proxied.find("/media/remote/").expect("a proxy URL");
        format!("{origin}{}", &proxied[at..])
    }
}

#[tokio::test]
async fn videos_and_recordings_elsewhere_are_streamed_by_this_instance() {
    let h = start_with(MediaConfig { link_preview_allow_loopback: true, ..Default::default() }).await;
    let core = &h.app.core;
    let site = other_server().await;
    let local = this_instance(&h).await;

    let video = proxy_url(core, Kind::Video, &format!("{site}/clip.mp4"));
    assert!(video.starts_with("http://localhost:8080/api/media/remote/video/"), "{video}");
    assert!(!video.contains(&site));
    looked_at(&h, Kind::Video, &format!("{site}/clip.mp4")).await;
    let whole = h.http.get(local(&video)).send().await.unwrap();
    assert_eq!(whole.status(), 200);
    let headers = whole.headers().clone();
    assert_eq!(headers["content-type"], "video/mp4", "sniffed, not the other server's text/html");
    assert_eq!(headers["x-content-type-options"], "nosniff");
    assert_eq!(headers["content-security-policy"], "default-src 'none'; sandbox");
    assert_eq!(headers["accept-ranges"], "bytes");
    assert_eq!(whole.bytes().await.unwrap(), MP4);

    // A player's range is passed on, and answered as a range.
    let part = h.http.get(local(&video)).header("range", "bytes=100-199").send().await.unwrap();
    assert_eq!(part.status(), 206);
    assert_eq!(part.headers()["content-range"], format!("bytes 100-199/{}", MP4.len()));
    assert_eq!(part.bytes().await.unwrap(), &MP4[100..200]);

    let song = proxy_url(core, Kind::Audio, &format!("{site}/song.mp3"));
    let answer = h.http.get(local(&song)).send().await.unwrap();
    assert_eq!(
        (answer.status().as_u16(), answer.headers()["content-type"].clone()),
        (200, HeaderValue::from_static("audio/mpeg"))
    );
}

#[tokio::test]
async fn nothing_else_is_streamed() {
    let h = start_with(MediaConfig { link_preview_allow_loopback: true, ..Default::default() }).await;
    let core = &h.app.core;
    let site = other_server().await;
    let local = this_instance(&h).await;
    let status = |url: String| {
        let http = h.http.clone();
        async move { http.get(url).send().await.unwrap().status().as_u16() }
    };
    for name in ["page.html", "huge.mp4"] {
        looked_at(&h, Kind::Video, &format!("{site}/{name}")).await;
    }
    // Not a video, a video at a recording's URL, a file too long to stream.
    assert_eq!(status(local(&proxy_url(core, Kind::Video, &format!("{site}/page.html")))).await, 404);
    assert_eq!(status(local(&proxy_url(core, Kind::Audio, &format!("{site}/clip.mp4")))).await, 404);
    let huge = local(&proxy_url(core, Kind::Video, &format!("{site}/huge.mp4")));
    let answer = h.http.get(huge).header("range", "bytes=0-").send().await.unwrap();
    assert_eq!(answer.status(), 404, "its whole length is far beyond what is streamed");
    // Only what this instance signed: another target, another kind, nonsense.
    let signed = local(&proxy_url(core, Kind::Video, &format!("{site}/clip.mp4")));
    let (head, target) = signed.rsplit_once('/').unwrap();
    let elsewhere = tokuly_core::keys::b64url(format!("{site}/song.mp3").as_bytes());
    assert_eq!(status(format!("{head}/{elsewhere}")).await, 404);
    assert_eq!(status(signed.replace("/remote/video/", "/remote/audio/")).await, 404);
    assert_eq!(status(format!("{head}/{target}x")).await, 404);
    // This instance's own addresses are never streamed; its public media passes as it is.
    assert_eq!(proxy_url(core, Kind::Video, "http://localhost:8080/api/whatever"), "");
    assert_eq!(proxy_url(core, Kind::Video, "javascript:alert(1)"), "");

    // Without the loopback switch, the same file is refused.
    let guarded = start().await;
    looked_at(&guarded, Kind::Video, &format!("{site}/clip.mp4")).await;
    let local = this_instance(&guarded).await;
    let url = proxy_url(&guarded.app.core, Kind::Video, &format!("{site}/clip.mp4"));
    assert_eq!(status(local(&url)).await, 404);
}

/// What a server is up to that is in trouble now and then.
#[derive(Clone, Copy)]
enum Mood {
    /// Takes the request and closes the connection.
    HangsUp,
    Answers(u16),
    HasFiles,
}

/// A server whose mood can be set, and how often it was asked.
struct Moody {
    site: String,
    mood: std::sync::Arc<std::sync::Mutex<Mood>>,
    asked: std::sync::Arc<std::sync::atomic::AtomicUsize>,
}

impl Moody {
    async fn start() -> Self {
        use tokio::io::{AsyncReadExt as _, AsyncWriteExt as _};
        let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
        let site = format!("http://{}", listener.local_addr().unwrap());
        let (mood, asked) = (std::sync::Arc::new(std::sync::Mutex::new(Mood::HasFiles)), std::sync::Arc::default());
        let moody = Self { site, mood, asked };
        let (mood, asked) = (moody.mood.clone(), moody.asked.clone());
        tokio::spawn(async move {
            while let Ok((mut socket, _)) = listener.accept().await {
                let mut request = vec![0u8; 8192];
                let read = socket.read(&mut request).await.unwrap_or_default();
                asked.fetch_add(1, Ordering::SeqCst);
                let head = String::from_utf8_lossy(&request[..read]).into_owned();
                let name = head.split_whitespace().nth(1).unwrap_or_default().to_owned();
                let (status, kind, body): (u16, &str, Vec<u8>) = match *mood.lock().unwrap() {
                    Mood::HangsUp => continue,
                    Mood::Answers(status) => (status, "text/plain", Vec::new()),
                    Mood::HasFiles if name.ends_with(".png") => (200, "image/png", png_of(&shapes(40.0))),
                    Mood::HasFiles if name.ends_with(".mp3") => (200, "audio/mpeg", MP3.to_vec()),
                    Mood::HasFiles if name.ends_with(".mp4") => (200, "video/mp4", MP4.to_vec()),
                    Mood::HasFiles => (200, "text/html", b"<!doctype html><p>nothing</p>".to_vec()),
                };
                let head = format!(
                    "HTTP/1.1 {status} X\r\ncontent-type: {kind}\r\ncontent-length: {}\r\nconnection: close\r\n\r\n",
                    body.len()
                );
                let _ = socket.write_all(&[head.as_bytes(), &body].concat()).await;
                let _ = socket.shutdown().await;
            }
        });
        moody
    }

    fn is(&self, mood: Mood) {
        *self.mood.lock().unwrap() = mood;
    }

    fn asked(&self) -> usize {
        self.asked.load(Ordering::SeqCst)
    }

    /// The time for which `url` is left alone passes.
    async fn pause_passes(&self, h: &Harness, url: &str) {
        let url = url::Url::parse(url).unwrap();
        for of in [tokuly_core::host::server(&url), sha256_hex(url.as_str().as_bytes())] {
            h.app.core.cache.del(&format!("egress:pause:{of}")).await.unwrap();
        }
    }
}

/// A server that cannot be asked says nothing about its files: they are there as soon as it is back.
#[tokio::test]
async fn a_server_in_trouble_does_not_lose_its_files() {
    let h = start_with(MediaConfig { link_preview_allow_loopback: true, ..Default::default() }).await;
    let core = &h.app.core;
    let local = this_instance(&h).await;
    let site = Moody::start().await;
    let ask = |url: String| {
        let http = h.http.clone();
        async move {
            let answer = http.get(url).send().await.unwrap();
            let header = |name: &str| answer.headers().get(name).map(|value| value.to_str().unwrap().to_owned());
            (answer.status().as_u16(), header("cache-control"), header("retry-after").is_some())
        }
    };
    let later = (504, Some("no-store".to_owned()), true);

    for (n, trouble) in
        [Mood::HangsUp, Mood::Answers(500), Mood::Answers(503), Mood::Answers(429)].into_iter().enumerate()
    {
        // A recording: nothing is kept of it but what it is.
        let song = format!("{}/{n}.mp3", site.site);
        let shown = local(&proxy_url(core, Kind::Audio, &song));
        site.is(trouble);
        let before = site.asked();
        assert_eq!(ask(shown.clone()).await, later, "{n}");
        assert_eq!(ask(shown.clone()).await, later, "{n}");
        assert_eq!(h.http.head(&shown).send().await.unwrap().status(), 504, "{n}");
        assert_eq!(site.asked(), before + 1, "it is left alone for a while");
        site.is(Mood::HasFiles);
        site.pause_passes(&h, &song).await;
        assert_eq!(ask(shown).await.0, 200, "{n}");

        // A video and a picture, which are fetched and looked at first.
        for (kind, name) in [(Kind::Video, "mp4"), (Kind::Image, "png")] {
            let file = format!("{}/{n}.{name}", site.site);
            let shown = local(&proxy_url(core, kind, &file));
            site.is(trouble);
            looked_at(&h, kind, &file).await;
            assert_eq!(ask(shown.clone()).await, later, "{n}.{name}");
            site.is(Mood::HasFiles);
            site.pause_passes(&h, &file).await;
            // The next look asks for it anew.
            assert_eq!(h.http.head(&shown).send().await.unwrap().status(), 503, "{n}.{name}");
            looked_at(&h, kind, &file).await;
            assert_eq!(ask(shown).await.0, 200, "{n}.{name}");
        }
    }

    // What the server says of a file stands: that it is something else, or not there.
    let (page, gone) = (format!("{}/page.html", site.site), format!("{}/gone.mp3", site.site));
    for (url, mood) in [(page, Mood::HasFiles), (gone, Mood::Answers(404))] {
        let shown = local(&proxy_url(core, Kind::Audio, &url));
        site.is(mood);
        let before = site.asked();
        assert_eq!(ask(shown.clone()).await, (404, Some("public, max-age=1800".to_owned()), false));
        site.is(Mood::HasFiles);
        assert_eq!(ask(shown).await.0, 404);
        assert_eq!(site.asked(), before + 1, "remembered");
    }
}

/// A stream that breaks off for its server's sake is not told to be gone, and a file that fails keeps no other away.
#[tokio::test]
async fn a_file_that_fails_keeps_no_other_away() {
    let h = start_with(MediaConfig { link_preview_allow_loopback: true, ..Default::default() }).await;
    let core = &h.app.core;
    let local = this_instance(&h).await;
    let site = Moody::start().await;
    let status = |name: &str| {
        let request = h.http.get(local(&proxy_url(core, Kind::Audio, &format!("{}/{name}", site.site))));
        async move { request.send().await.unwrap().status().as_u16() }
    };
    assert_eq!(status("known.mp3").await, 200);
    site.is(Mood::Answers(500));
    assert_eq!(status("known.mp3").await, 504, "known, and still its server has to send it");
    site.is(Mood::HasFiles);
    assert_eq!(status("other.mp3").await, 200);
    assert_eq!(status("known.mp3").await, 504, "left alone for its own sake");
    site.pause_passes(&h, &format!("{}/known.mp3", site.site)).await;
    assert_eq!(status("known.mp3").await, 200);
}
