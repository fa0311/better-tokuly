//! The whole path with the real media server: MediaMTX started with
//! `infra/mediamtx/mediamtx.yml`, an encoder (ffmpeg) publishing over RTMP,
//! the auth hook, the reconciler, playback, the viewer count, a viewer
//! being cut off when the stream is restricted, an encoder being
//! disconnected when its stream is deleted, the end and the archive.
//!
//! Skipped (with a message) when `mediamtx` or `ffmpeg` is not installed.
//! The binary is looked for in `TOKULY_MEDIAMTX_BIN`, in
//! `$TOKULY_DEV_HOME/bin` (default `~/tokuly-dev/bin`) and on the PATH. The
//! server listens on an address of its own, so the test runs next to the
//! dev infra's MediaMTX and next to itself.
use crate::common;

use std::{
    net::IpAddr,
    path::PathBuf,
    process::{Child, Command, Stdio},
    time::Duration,
};

use common::*;
use tokuly_core::jobs::Kind as _;
use tokuly_live::{
    LiveConfig,
    events::{ArchiveJob, Ladder, LadderJob},
};
use tokuly_proto::live::*;
use tokuly_testkit::OwnHost;
use uuid::Uuid;

const SECRET: &str = "e2e-hook-secret-0123456789abcdef";
const API_SECRET: &str = "e2e-api-secret-fedcba9876543210";

/// One test at a time: they have one database, and each one's reconciler takes
/// the encoders of the others for gone, which its own media server does not have.
static TURN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// Kills the process when the test ends, however it ends.
struct Process(Child);

impl Drop for Process {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

fn dev_home() -> PathBuf {
    std::env::var_os("TOKULY_DEV_HOME")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from(std::env::var_os("HOME").unwrap_or_default()).join("tokuly-dev"))
}

fn runs(program: &std::path::Path, arg: &str) -> bool {
    Command::new(program)
        .arg(arg)
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .is_ok_and(|status| status.success())
}

fn mediamtx_binary() -> Option<PathBuf> {
    let candidates = [
        std::env::var_os("TOKULY_MEDIAMTX_BIN").map(PathBuf::from),
        Some(dev_home().join("bin/mediamtx")),
        Some(PathBuf::from("mediamtx")),
    ];
    candidates.into_iter().flatten().find(|candidate| runs(candidate, "--version"))
}

/// How long an encoder sends unless its test ends before: longer than all that a test waits for on a busy machine, one
/// after the other. One that stops by itself takes the stream away under the test.
const ON_AIR: u32 = 600;

fn encoder(url: &str, seconds: u32) -> Command {
    let mut command = Command::new("ffmpeg");
    command
        .args([
            "-hide_banner",
            "-loglevel",
            "error",
            "-re",
            "-f",
            "lavfi",
            "-i",
            "testsrc2=size=640x360:rate=30",
            "-f",
            "lavfi",
            "-i",
            "sine",
        ])
        .args(["-c:v", "libx264", "-preset", "veryfast", "-tune", "zerolatency", "-g", "30", "-c:a", "aac"])
        .args(["-t", &seconds.to_string(), "-f", "flv", url])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    command
}

/// An encoder whose picture grows on air, as a browser's does: `first` until
/// `grows_after` seconds, then `then`. Made ahead and sent as it is, over SRT,
/// whose container lets the size change.
fn growing_encoder(dir: &std::path::Path, url: &str, first: &str, grows_after: u32, then: &str) -> Command {
    let part = |name: &str, size: &str, from: u32, seconds: u32| {
        let file = dir.join(name);
        let made = Command::new("ffmpeg")
            .args(["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i"])
            .arg(format!("testsrc2=size={size}:rate=30"))
            .args(["-f", "lavfi", "-i", "sine", "-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency"])
            .args(["-g", "30", "-c:a", "aac", "-t", &seconds.to_string()])
            .args(["-output_ts_offset", &from.to_string(), "-muxdelay", "0", "-f", "mpegts"])
            .arg(&file)
            .stdin(Stdio::null())
            .status();
        assert!(made.unwrap().success(), "a part of the growing stream was not made");
        file.display().to_string()
    };
    let parts = [part("small.ts", first, 0, grows_after), part("large.ts", then, grows_after, 60)];
    let mut command = Command::new("ffmpeg");
    command
        .args(["-hide_banner", "-loglevel", "error", "-re", "-i"])
        .arg(format!("concat:{}", parts.join("|")))
        .args(["-map", "0:v", "-map", "0:a", "-c", "copy", "-f", "mpegts", url])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    command
}

/// Tries `check` until it says yes or `seconds` have passed.
async fn eventually(seconds: u64, mut check: impl AsyncFnMut() -> bool) -> bool {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(seconds);
    loop {
        if check().await {
            return true;
        }
        if tokio::time::Instant::now() > deadline {
            return false;
        }
        tokio::time::sleep(Duration::from_millis(500)).await;
    }
}

/// A browser that sends `codec`, whose size the media server does not name: 320x180 until `grows_after` seconds, then
/// 640x360.
fn growing_browser(dir: &std::path::Path, url: &str, codec: &[&str], grows_after: u32) -> Command {
    let part = |name: &str, size: &str, seconds: u32| {
        let made = Command::new("ffmpeg")
            .args(["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i"])
            .arg(format!("testsrc2=size={size}:rate=30"))
            .args(["-f", "lavfi", "-i", "sine", "-g", "60", "-c:a", "libopus", "-t", &seconds.to_string()])
            .args(codec)
            .arg(dir.join(name))
            .stdin(Stdio::null())
            .status();
        assert!(made.unwrap().success(), "a part of the growing stream was not made");
    };
    part("small.mkv", "320x180", grows_after);
    part("large.mkv", "640x360", 90);
    let list = dir.join("parts.txt");
    std::fs::write(&list, "file small.mkv\nfile large.mkv\n").unwrap();
    let mut command = Command::new("ffmpeg");
    command
        .args(["-hide_banner", "-loglevel", "error", "-re", "-f", "concat", "-i"])
        .arg(list)
        .args(["-c", "copy", "-f", "flv", url])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    command
}

/// The live domain with a media server of its own, configured as the stack ships it.
struct Stack {
    ctx: Ctx,
    /// Port of the hook and of playback in several qualities.
    http: u16,
    /// Where the media server listens.
    host: IpAddr,
    api: u16,
    hls: u16,
    rtmp: u16,
    recordings: tempfile::TempDir,
    _server: Process,
    _turn: tokio::sync::MutexGuard<'static, ()>,
}

/// `None`, with a message, where `mediamtx` or `ffmpeg` is not installed.
async fn stack(ladder: &[&str]) -> Option<Stack> {
    let Some(mediamtx) = mediamtx_binary() else {
        eprintln!(
            "skipped: no mediamtx binary (set TOKULY_MEDIAMTX_BIN or install it into the dev home's bin directory)"
        );
        return None;
    };
    if !runs(std::path::Path::new("ffmpeg"), "-version") {
        eprintln!("skipped: ffmpeg is not installed, so nothing can publish a test stream");
        return None;
    }
    let _turn = TURN.lock().await;
    let own = OwnHost::new();
    let host = own.ip();
    let [rtmp, hls, webrtc, api] = own.tcp_ports();
    let [srt, ice] = own.udp_ports();
    let recordings = tempfile::tempdir().unwrap();
    let ctx = start_with(LiveConfig {
        mediamtx_api_url: format!("http://{host}:{api}"),
        hook_secret: SECRET.into(),
        mediamtx_api_secret: API_SECRET.into(),
        rtmp_url: format!("rtmp://{host}:{rtmp}"),
        srt_url: format!("srt://{host}:{srt}"),
        whip_url: format!("http://{host}:{webrtc}"),
        whep_url: format!("http://{host}:{webrtc}"),
        hls_url: format!("http://{host}:{hls}"),
        recordings_dir: recordings.path().to_string_lossy().into_owned(),
        ladder: ladder.iter().map(|quality| (*quality).to_owned()).collect(),
        ..test_config()
    })
    .await;
    ctx.app.core.storage.ensure_buckets().await.unwrap();

    // The hook and playback, served the way the server mounts them.
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let http = listener.local_addr().unwrap().port();
    let app = axum::Router::new()
        .nest("/hooks/live", ctx.live.http_routes())
        .nest("/live/hls", ctx.live.playback_routes())
        .nest("/live/dvr", ctx.live.dvr_routes());
    tokio::spawn(async move { axum::serve(listener, app).await });

    // MediaMTX with the configuration the stack ships, moved onto the ports picked above.
    let config = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../../infra/mediamtx/mediamtx.yml");
    let log = std::fs::File::create(recordings.path().join("mediamtx.log")).unwrap();
    let _server = Process(
        Command::new(&mediamtx)
            .arg(&config)
            .env("MTX_AUTHHTTPADDRESS", format!("http://mediamtx:{SECRET}@127.0.0.1:{http}/hooks/live/auth"))
            .env("MTX_HLSCDNSECRET", SECRET)
            .env("MTX_APIADDRESS", format!("{host}:{api}"))
            .env("MTX_RTMPADDRESS", format!("{host}:{rtmp}"))
            .env("MTX_SRTADDRESS", format!("{host}:{srt}"))
            .env("MTX_HLSADDRESS", format!("{host}:{hls}"))
            .env("MTX_WEBRTCADDRESS", format!("{host}:{webrtc}"))
            .env("MTX_WEBRTCLOCALUDPADDRESS", format!("{host}:{ice}"))
            .env("MTX_PATHDEFAULTS_RECORDPATH", format!("{}/%path/%s-%f", recordings.path().display()))
            .stdin(Stdio::null())
            .stdout(log.try_clone().unwrap())
            .stderr(log)
            .spawn()
            .expect("mediamtx starts"),
    );
    // Its control API answers the worker (and, through the hook, nobody else).
    assert!(
        eventually(20, || async { ctx.live.media_paths().await.is_ok() }).await,
        "MediaMTX did not come up on port {api}; its log:\n{}",
        std::fs::read_to_string(recordings.path().join("mediamtx.log")).unwrap_or_default()
    );
    Some(Stack { ctx, http, host, api, hls, rtmp, recordings, _server, _turn })
}

/// The media server lets whoever may publish take a path over from its publisher (`overridePublisher`), so the hook has
/// to say no: to an application whose access stands as to a former one, and to the person while an application is on.
/// The same key takes over from its own stale connection.
#[tokio::test]
async fn who_knows_another_key_does_not_push_out_the_encoder_on_air() {
    let Some(Stack { ctx, recordings: _recordings, _server, _turn, .. }) = stack(&[]).await else { return };
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "横取りch").await;
    let stream = ctx.stream(&alice, &channel, "横取り").await;
    let url = async || {
        let request = GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
        let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
        info.ingest.as_option().unwrap().rtmp_url.clone()
    };
    let row = ctx.row(&stream).await;
    // The key of an application, as the person's own is made: theirs is another.
    let of_app = url().await;
    sqlx::query("UPDATE live_stream_keys SET access_id = $2, name = 'Studio' WHERE stream_id = $1")
        .bind(row.id)
        .bind(Uuid::now_v7())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.app.core.api_tokens.register(std::sync::Arc::new(EveryAccessStands));
    let own_url = url().await;
    assert_ne!(own_url, of_app);

    let publisher = async || ctx.live.media_path(&row.media_path()).await.unwrap().map(|path| path.source_id);
    let changed_from = async |before: &str, seconds: u64| {
        eventually(seconds, || async {
            // In this order: a connection no look has seen yet holds the stream for a while after it is gone.
            let now = publisher().await;
            ctx.live.reconcile().await.unwrap();
            now.is_some_and(|now| !now.is_empty() && now != before)
        })
        .await
    };
    let own = Process(encoder(&own_url, 120).spawn().expect("ffmpeg starts"));
    assert!(changed_from("", 30).await, "the person did not go on air");
    let first = publisher().await.unwrap();
    let refused = async |url: &str| {
        let url = url.to_owned();
        tokio::task::spawn_blocking(move || !encoder(&url, 5).status().unwrap().success()).await.unwrap()
    };
    assert!(refused(&of_app).await, "the application pushes the person out");
    assert_eq!(publisher().await.as_deref(), Some(&*first));
    assert!(ctx.row(&stream).await.encoder_refused_at.is_some(), "the control room does not learn of it");

    // A second encoder with the same key, as one that comes back while its old connection is still there.
    let again = Process(encoder(&own_url, 120).spawn().expect("ffmpeg starts"));
    assert!(changed_from(&first, 15).await, "an encoder is refused by its own stale connection");
    assert!(ctx.row(&stream).await.is_live());

    // The other way round, once the person's encoders are gone.
    drop((own, again));
    let free = eventually(15, || async {
        ctx.live.reconcile().await.unwrap();
        !ctx.row(&stream).await.encoder_connected
    })
    .await;
    assert!(free, "the encoders are still there");
    let _app = Process(encoder(&of_app, 60).spawn().expect("ffmpeg starts"));
    assert!(changed_from("", 30).await, "the application did not go on air");
    let app = publisher().await.unwrap();
    assert!(refused(&own_url).await, "the person's second encoder pushes the application out");
    assert_eq!(publisher().await.as_deref(), Some(&*app));
}

/// The developer platform where nothing ends.
struct EveryAccessStands;

#[async_trait::async_trait]
impl tokuly_core::api_tokens::ApiTokenVerifier for EveryAccessStands {
    async fn verify(
        &self,
        _token: &str,
    ) -> Result<tokuly_core::api_tokens::ApiToken, tokuly_core::api_tokens::TokenRejection> {
        Err(tokuly_core::api_tokens::TokenRejection::Invalid)
    }

    async fn gives(&self, _id: Uuid, _scope: &str) -> tokuly_core::error::AppResult<bool> {
        Ok(true)
    }
}

/// Without lower qualities players read the media server itself.
#[tokio::test]
async fn a_stream_goes_from_encoder_to_archive_through_the_real_media_server() {
    let Some(Stack { ctx, http, host, api, rtmp, recordings, _server, _turn, .. }) = stack(&[]).await else {
        return;
    };
    let unauthenticated = reqwest::get(format!("http://{host}:{api}/v3/paths/list")).await.unwrap();
    assert_eq!(unauthenticated.status().as_u16(), 401);
    // The secret the media server calls the hook with does not open its control API.
    let with_hook_secret = reqwest::Client::new()
        .get(format!("http://{host}:{api}/v3/paths/list"))
        .basic_auth("tokuly", Some(SECRET))
        .send()
        .await
        .unwrap();
    assert_eq!(with_hook_secret.status().as_u16(), 401);

    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "本番ch").await;
    let stream = ctx.stream(&alice, &channel, "本物の配信").await;
    let info: GetIngestInfoResponse = ctx
        .call(
            STREAMS,
            "GetIngestInfo",
            Some(&alice),
            &GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let ingest = info.ingest.as_option().unwrap();

    // A wrong key is refused by the media server, and the stream stays off air.
    let wrong = format!("rtmp://{host}:{rtmp}/live/{}?token=not-the-key", ingest.stream_name);
    let refused = tokio::task::spawn_blocking(move || encoder(&wrong, 3).status().unwrap()).await.unwrap();
    assert!(!refused.success(), "publishing with a wrong key must fail");
    ctx.live.reconcile().await.unwrap();
    assert!(ctx.row(&stream).await.is_upcoming());

    // An encoder that is connected to a stream which is then deleted (before it ever went on
    // air) is disconnected: nothing keeps sending into, and being recorded for, a stream that is gone.
    let preview = ctx.stream_with(&alice, &channel, "消すプレビュー", |r| r.auto_start = Some(false)).await;
    let preview_info: GetIngestInfoResponse = ctx
        .call(
            STREAMS,
            "GetIngestInfo",
            Some(&alice),
            &GetIngestInfoRequest { stream_id: card(&preview).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let _preview_encoder =
        Process(encoder(&preview_info.ingest.as_option().unwrap().rtmp_url, ON_AIR).spawn().expect("ffmpeg starts"));
    let connected = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&preview).await.encoder_connected
    })
    .await;
    assert!(connected, "the preview encoder did not connect");
    let preview_path = ctx.row(&preview).await.media_path();
    // The connection the hook was asked about is the one the server lists: that is how the reconciler finds who came
    // with a key that ended.
    let publisher = ctx.live.media_path(&preview_path).await.unwrap().expect("the preview's path").source_id;
    let let_in: Option<bool> = sqlx::query_scalar(
        "SELECT seen_at IS NOT NULL FROM live_publishers p JOIN live_stream_keys k ON k.id = p.key_id
         WHERE p.stream_id = $1 AND p.connection = $2 AND p.protocol = 'rtmp' AND k.access_id IS NULL",
    )
    .bind(ctx.row(&preview).await.id)
    .bind(&publisher)
    .fetch_optional(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(let_in, Some(true), "{publisher}");
    let _: DeleteStreamResponse = ctx
        .call(
            STREAMS,
            "DeleteStream",
            Some(&alice),
            &DeleteStreamRequest { stream_id: card(&preview).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let kicked =
        eventually(15, || async { !ctx.live.media_path(&preview_path).await.unwrap().is_some_and(|path| path.online) })
            .await;
    assert!(kicked, "the encoder of a deleted stream was left connected");

    // The right key: the encoder connects and the next looks at the media server put the stream on air.
    let _publisher = Process(encoder(&ingest.rtmp_url, ON_AIR).spawn().expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    })
    .await;
    assert!(on_air, "the stream did not go on air");
    let row = ctx.row(&stream).await;
    assert!(row.encoder_connected && row.encoder_protocol == "rtmp");

    // Playback: the HLS URL of the page answers with a playlist.
    let page = ctx.get_stream(None, &card(&stream).id).await.unwrap();
    let playback = page.playback.as_option().expect("a stream on air plays");
    let client = reqwest::Client::new();
    let hls_url = playback.hls_url.clone();
    let playlist = eventually(20, || {
        let (client, hls_url) = (client.clone(), hls_url.clone());
        async move {
            match client.get(&hls_url).send().await {
                Ok(response) if response.status().is_success() => {
                    response.text().await.is_ok_and(|body| body.contains("#EXTM3U"))
                }
                _ => false,
            }
        }
    })
    .await;
    assert!(playlist, "the HLS playlist did not answer at {}", playback.hls_url);
    // That reader is a viewer: the media server reports it and the count follows.
    let counted = eventually(15, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.viewer_count >= 1
    })
    .await;
    assert!(counted, "the HLS reader was not counted as a viewer");
    assert!(ctx.row(&stream).await.peak_viewer_count >= 1);
    // The recording is being written, and a viewer can rewind in it.
    tokio::time::sleep(Duration::from_secs(4)).await;
    assert!(!tokuly_live::recordings::segments(&ctx.live.cfg, &row.short_id).await.is_empty(), "nothing was recorded");
    let start = row.started_at.unwrap().to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let rewound = format!("http://127.0.0.1:{http}/live/dvr/{}/index.m3u8?start={start}&duration=30", row.short_id);
    let played = tokio::process::Command::new("ffprobe")
        .args(["-v", "error", "-count_frames", "-show_entries", "stream=codec_type,nb_read_frames", "-of", "csv=p=0"])
        .arg(&rewound)
        .output()
        .await
        .unwrap();
    assert!(played.stderr.is_empty(), "{}", String::from_utf8_lossy(&played.stderr));
    let played = String::from_utf8(played.stdout).unwrap();
    for (kind, least) in [("video", 60), ("audio", 80)] {
        let frames = played.lines().find_map(|line| line.strip_prefix(kind)?.strip_prefix(',')?.parse::<u32>().ok());
        assert!(frames.is_some_and(|frames| frames >= least), "{kind}: {played}");
    }

    // Friends only, with two friends watching over HLS. What MediaMTX does (observed with 1.21):
    // it asks the hook once per HLS session, when the multivariant playlist is requested, and
    // serves the playlists and segments of that session on the session's own ID without asking
    // again. So a viewer who loses access is cut on the media server, and the hook refuses
    // their token when they come back.
    let friend = ctx.app.user("friend").await;
    let other_friend = ctx.app.user("friend2").await;
    ctx.befriend(&alice, &friend).await;
    ctx.befriend(&alice, &other_friend).await;
    let friends_only = UpdateStreamRequest {
        stream_id: card(&stream).id.clone(),
        visibility: Some(tokuly_proto::common::Visibility::VISIBILITY_FRIENDS.into()),
        ..Default::default()
    };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&alice), &friends_only).await.unwrap();
    // Opens an HLS session with the viewer's own playback URL; returns that URL and the URL
    // of a media playlist inside the session.
    let open_session = |viewer: &tokuly_testkit::TestUser| {
        let (viewer, client, ctx, stream_id) = (viewer.clone(), client.clone(), &ctx, card(&stream).id.clone());
        async move {
            let page = ctx.get_stream(Some(&viewer), &stream_id).await.unwrap();
            let url = page.playback.as_option().unwrap().hls_url.clone();
            assert!(url.contains("?t="), "a friends-only stream plays with a token");
            let index = client.get(&url).send().await.unwrap();
            assert!(index.status().is_success(), "the friend's playlist answered {}", index.status());
            let index = index.text().await.unwrap();
            let media = index.lines().find(|line| !line.starts_with('#') && line.contains(".m3u8")).unwrap().to_owned();
            assert!(media.contains("session="), "MediaMTX serves an HLS session on its own ID: {media}");
            (url.clone(), format!("{}/{media}", url.rsplit_once('/').unwrap().0))
        }
    };
    let plays = |url: &str| {
        let (client, url) = (client.clone(), url.to_owned());
        async move { client.get(&url).send().await.is_ok_and(|response| response.status().is_success()) }
    };
    let (friend_url, friend_session) = open_session(&friend).await;
    let (_, other_session) = open_session(&other_friend).await;
    assert!(plays(&friend_session).await && plays(&other_session).await);
    // The reader IDs MediaMTX lists are the IDs it named when it asked the hook: both
    // sessions are known, with their viewers, and the regular pass leaves them alone.
    let readers = ctx.live.media_path(&row.media_path()).await.unwrap().unwrap().reader_ids;
    assert_eq!(readers.len(), 2, "the plain reader went when the stream was restricted: {readers:?}");
    assert!(readers.iter().all(|(kind, _)| kind == "hlsSession"));
    let known: std::collections::HashMap<String, String> = redis::cmd("HGETALL")
        .arg(format!("live:sessions:{}", row.id))
        .query_async(&mut ctx.app.core.cache.conn())
        .await
        .unwrap();
    for (_, id) in &readers {
        assert!(known.contains_key(id), "MediaMTX lists a reader under another ID than it asked the hook with");
    }
    assert_eq!(ctx.live.enforce_access(&ctx.row(&stream).await, false).await.unwrap(), 0);
    assert!(plays(&friend_session).await && plays(&other_session).await);

    // The friendship ends: that friend's open session stops within the handling of the
    // event, their token (valid for minutes yet) opens no new one, the other friend plays on.
    ctx.unfriend(&alice, &friend).await;
    assert!(!plays(&friend_session).await, "an unfriended viewer's open HLS session still plays");
    assert!(!plays(&friend_url).await, "an unfriended viewer's token still opens a session");
    assert!(plays(&other_session).await, "a friend was cut along with the unfriended viewer");

    // Lost bookkeeping throws nobody out on the regular pass; a pass after a change cuts what
    // it cannot vouch for, and that viewer simply comes back through the hook.
    ctx.app.core.cache.del(&format!("live:sessions:{}", row.id)).await.unwrap();
    assert_eq!(ctx.live.enforce_access(&ctx.row(&stream).await, false).await.unwrap(), 0);
    assert!(plays(&other_session).await);
    assert_eq!(ctx.live.enforce_access(&ctx.row(&stream).await, true).await.unwrap(), 1);
    assert!(!plays(&other_session).await);
    let (_, other_session) = open_session(&other_friend).await;
    assert!(plays(&other_session).await);

    // The stream becomes private while that viewer is watching: their session is cut, the plain
    // URL opens nothing any more, and the owner's own (token-carrying) URL still plays.
    let restrict = UpdateStreamRequest {
        stream_id: card(&stream).id.clone(),
        visibility: Some(tokuly_proto::common::Visibility::VISIBILITY_PRIVATE.into()),
        ..Default::default()
    };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&alice), &restrict).await.unwrap();
    let cut = eventually(15, || async {
        ctx.live.media_path(&row.media_path()).await.unwrap().is_some_and(|path| path.reader_ids.is_empty())
    })
    .await;
    assert!(cut, "the viewer of a stream that became private was not cut off");
    let shut_out = client.get(&hls_url).send().await.unwrap();
    assert!(!shut_out.status().is_success(), "the plain URL still plays a private stream ({})", shut_out.status());
    let own = ctx.get_stream(Some(&alice), &card(&stream).id).await.unwrap();
    let own_url = own.playback.as_option().unwrap().hls_url.clone();
    assert!(own_url.contains("?t="));
    let own_plays = eventually(20, || {
        let (client, own_url) = (client.clone(), own_url.clone());
        async move { client.get(&own_url).send().await.is_ok_and(|response| response.status().is_success()) }
    })
    .await;
    assert!(own_plays, "the owner can no longer watch their own private stream");
    // The owner's session came in with their token, so it is theirs to keep.
    assert_eq!(ctx.live.enforce_access(&ctx.row(&stream).await, true).await.unwrap(), 0);
    assert!(!plays(&other_session).await, "a friend still watches a stream that became private");

    // The end: the encoder is disconnected and the path goes away.
    let ended = ctx.end(&alice, &stream).await;
    assert_eq!(card(&ended).status, StreamStatus::STREAM_STATUS_ENDED);
    let name = row.media_path();
    let gone =
        eventually(15, || async { !ctx.live.media_path(&name).await.unwrap().is_some_and(|path| path.online) }).await;
    assert!(gone, "the encoder was not disconnected");
    // Publishing into a stream that is over is refused.
    let late_url = ingest.rtmp_url.clone();
    let late = tokio::task::spawn_blocking(move || encoder(&late_url, 3).status().unwrap()).await.unwrap();
    assert!(!late.success());

    // The archive job turns the recording into a video on the channel and removes the segments.
    ctx.live.archive(ArchiveJob { stream_id: row.id }).await.unwrap();
    let archived = ctx.row(&stream).await;
    let video_id = archived.archive_video_id.unwrap_or_else(|| panic!("no archive: {}", archived.archive_error));
    let video = tokuly_video::videos::find_by_id(&ctx.app.core, video_id).await.unwrap().expect("the archive video");
    ctx.media.process_now(video.asset_id).await.unwrap();
    let asset = tokuly_media::assets::find(&ctx.app.core, video.asset_id).await.unwrap().unwrap();
    assert!(asset.is_ready(), "the archive could not be processed: {}", asset.error);
    assert!(asset.video().unwrap().duration_seconds > 3.0);
    assert!(tokuly_live::recordings::segments(&ctx.live.cfg, &row.short_id).await.is_empty());

    // Now nothing of the stream is left on the media server. That is an everyday thing to find out, and so is all that
    // happened here: whoever runs a server finds no error of it in the log.
    assert_eq!(ctx.live.media_path(&name).await.unwrap(), None);
    let log = std::fs::read_to_string(recordings.path().join("mediamtx.log")).unwrap();
    assert!(!log.contains(" ERR "), "{log}");
}

/// A picture of 640 × 360 in two smaller qualities: made, offered beside the
/// source, played, withheld from whoever may not watch, and gone with the stream.
#[tokio::test]
async fn a_stream_is_played_in_lower_qualities() {
    let Some(stack) = stack(&["480:1000", "240:350", "180:200"]).await else { return };
    let Stack { ctx, http, host, hls, rtmp, recordings, .. } = &stack;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "画質ch").await;
    let stream = ctx.stream(&alice, &channel, "いろいろな画質").await;
    let stream_id = card(&stream).id.clone();
    let request = GetIngestInfoRequest { stream_id: stream_id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let ingest = info.ingest.as_option().unwrap();
    let _publisher = Process(encoder(&ingest.rtmp_url, ON_AIR).spawn().expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    });
    assert!(on_air.await, "the stream did not go on air");
    let row = ctx.row(&stream).await;

    // The encoder's connection queued the job; its handler works for as long as the encoder is there.
    assert!(ctx.app.job_waits(Ladder::KIND, row.id).await, "nobody was asked to make lower qualities");
    let live = ctx.live.clone();
    let making = tokio::spawn(async move { live.make_ladder(LadderJob { stream_id: row.id }).await });

    let page = ctx.get_stream(None, &stream_id).await.unwrap();
    let playback = page.playback.as_option().unwrap();
    let path = format!("/live/hls/{}/index.m3u8", row.short_id);
    assert!(playback.has_lower_qualities && playback.hls_url.ends_with(&path), "{}", playback.hls_url);
    let base = format!("http://127.0.0.1:{http}/live/hls/{}", row.short_id);
    let client = reqwest::Client::new();
    let get = |url: String| {
        let client = client.clone();
        async move {
            let answer = client.get(url).send().await.unwrap();
            (answer.status().as_u16(), answer.text().await.unwrap_or_default())
        }
    };
    // Asked for moments after the encoder came, the playlist waits for the qualities. What is larger
    // than the source is left out.
    let mut playlist = String::new();
    for _ in 0..4 {
        let (status, answer) = get(format!("{base}/index.m3u8")).await;
        assert_eq!(status, 200);
        playlist = answer;
        // A machine that is busy with other tests needs more than one wait.
        if playlist.contains("/180p/") {
            break;
        }
    }
    let listed: Vec<&str> =
        ["640x360", "854x480", "426x240", "320x180"].into_iter().filter(|size| playlist.contains(*size)).collect();
    assert_eq!(listed, ["640x360", "426x240", "320x180"], "{playlist}");
    let uri = |of: &str| playlist.lines().find(|line| !line.starts_with('#') && line.contains(of)).unwrap().to_owned();

    // A player that follows the 240p playlist gets that picture; the sound is the source's.
    let lower = format!("{base}/{}", uri("/240p/"));
    let probed = tokio::process::Command::new("ffprobe")
        .args(["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", &lower])
        .output()
        .await
        .unwrap();
    assert_eq!(String::from_utf8_lossy(&probed.stdout).lines().next(), Some("426,240"), "{probed:?}");
    let sound = playlist.split("URI=\"").nth(1).unwrap().split('"').next().unwrap();
    assert!(sound.contains("/source/"), "{playlist}");
    assert_eq!(get(format!("{base}/{sound}")).await.0, 200);

    // One viewer: neither the maker of the qualities nor this server's own reading counts, nor who only
    // looks which qualities there are.
    for _ in 0..2 {
        assert_eq!(get(format!("{base}/index.m3u8")).await.0, 200);
    }
    let viewers = async || {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.viewer_count
    };
    assert_eq!(viewers().await, 1);

    // Another account on two devices is one more, and so is a guest whose player opens the stream again.
    // Whoever is given a session's address cannot take its place with what stands in it.
    let watch = async |query: String| {
        let playlist = get(format!("{base}/index.m3u8?{query}")).await.1;
        let sound = playlist.split("URI=\"").nth(1).unwrap().split('"').next().unwrap();
        assert_eq!(get(format!("{base}/{sound}")).await.0, 200);
        sound.split('/').next().unwrap().to_owned()
    };
    let bob = ctx.app.user("bob").await;
    for _ in 0..2 {
        let seen = ctx.get_stream(Some(&bob), &stream_id).await.unwrap();
        watch(format!("t={}&player={}", seen.playback.as_option().unwrap().token, Uuid::new_v4())).await;
    }
    assert_eq!(viewers().await, 2);
    let secret = Uuid::new_v4();
    let session = watch(format!("player={secret}")).await;
    watch(format!("player={secret}")).await;
    assert_eq!(viewers().await, 3);
    watch(format!("player={session}")).await;
    assert_eq!(viewers().await, 4);

    // The qualities are not to be had, or replaced, from the media server directly.
    let direct = get(format!("http://{host}:{hls}/ladder/{}/240p/index.m3u8", row.short_id)).await;
    assert_ne!(direct.0, 200);
    let key = &ingest.stream_key;
    let forged = format!("rtmp://{host}:{rtmp}/ladder/{}/240p?token={key}", row.short_id);
    let forged = tokio::task::spawn_blocking(move || encoder(&forged, 3).status().unwrap()).await.unwrap();
    assert!(!forged.success(), "a stream key published a lower quality");
    // A session nobody was given opens nothing.
    let made_up = lower.replace("/240p/", "x/240p/");
    assert_eq!(get(made_up).await.0, 403);

    // Private: the viewer's session ends within seconds, the plain address opens nothing, the owner's
    // does, and whoever makes the qualities goes on.
    let restrict = UpdateStreamRequest {
        stream_id: stream_id.clone(),
        visibility: Some(tokuly_proto::common::Visibility::VISIBILITY_PRIVATE.into()),
        ..Default::default()
    };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&alice), &restrict).await.unwrap();
    let ended = eventually(10, || async { get(lower.clone()).await.0 == 403 }).await;
    assert!(ended, "a viewer went on watching a stream that became private");
    assert_eq!(get(format!("{base}/index.m3u8")).await.0, 403);
    let own = ctx.get_stream(Some(&alice), &stream_id).await.unwrap();
    let token = own.playback.as_option().unwrap().token.clone();
    let (status, own) = get(format!("{base}/index.m3u8?t={token}")).await;
    assert!(status == 200 && own.contains("/240p/"), "{status} {own}");
    assert_eq!(ctx.live.enforce_access(&ctx.row(&stream).await, true).await.unwrap(), 0);

    // Only the stream itself is recorded.
    assert!(!tokuly_live::recordings::segments(&ctx.live.cfg, &row.short_id).await.is_empty());
    assert!(!recordings.path().join("ladder").exists());

    // The end of the stream ends them.
    ctx.end(&alice, &stream).await;
    let done = tokio::time::timeout(Duration::from_secs(20), making).await;
    done.expect("the qualities of an ended stream are still made").unwrap().unwrap();
    assert_eq!(get(format!("{base}/index.m3u8?t={token}")).await.0, 404);
    let left: Option<Uuid> = sqlx::query_scalar("SELECT ladder_run FROM live_streams WHERE id = $1")
        .bind(row.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, None);
}

/// A picture that grows on air gets the qualities it now has room for beside
/// the one that is being watched, which goes on without a break.
#[tokio::test]
async fn a_growing_picture_does_not_cut_off_who_watches_a_lower_quality() {
    let Some(stack) = stack(&["240:350", "180:200"]).await else { return };
    let Stack { ctx, http, recordings, .. } = &stack;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "育つch").await;
    let stream = ctx.stream(&alice, &channel, "育つ画面").await;
    let request = GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let url = info.ingest.as_option().unwrap().srt_url.clone();
    let dir = recordings.path().to_owned();
    let publisher = tokio::task::spawn_blocking(move || growing_encoder(&dir, &url, "426x240", 15, "640x360").spawn());
    let _publisher = Process(publisher.await.unwrap().expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    });
    assert!(on_air.await, "the stream did not go on air");
    let row = ctx.row(&stream).await;
    let live = ctx.live.clone();
    let making = tokio::spawn(async move { live.make_ladder(LadderJob { stream_id: row.id }).await });

    let base = format!("http://127.0.0.1:{http}/live/hls/{}", row.short_id);
    let client = reqwest::Client::new();
    let get = async |url: String| {
        let answer = client.get(url).send().await.unwrap();
        (answer.status().as_u16(), answer.text().await.unwrap_or_default())
    };
    let mut first = String::new();
    while !first.contains("/180p/") {
        assert!(!making.is_finished(), "nobody makes the lower qualities");
        first = get(format!("{base}/index.m3u8")).await.1;
    }
    assert!(!first.contains("/240p/"), "the picture has not grown yet: {first}");

    // The viewer of the 180p reads its playlist as a player does, while the picture grows.
    let watched = format!("{base}/{}", first.lines().find(|line| line.contains("/180p/")).unwrap());
    let newest = |playlist: &str| -> u64 {
        let first = playlist.lines().find_map(|line| line.strip_prefix("#EXT-X-MEDIA-SEQUENCE:")).unwrap();
        first.parse::<u64>().unwrap() + playlist.matches("#EXTINF").count() as u64
    };
    let mut seen = 0;
    let grown = tokio::time::timeout(Duration::from_secs(60), async {
        loop {
            let (status, playlist) = get(watched.clone()).await;
            assert_eq!(status, 200, "the quality that is being watched went away");
            assert!(newest(&playlist) >= seen, "it began again");
            seen = newest(&playlist);
            if get(format!("{base}/index.m3u8")).await.1.contains("/240p/") {
                break;
            }
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
    });
    grown.await.expect("the picture grew and nobody made the quality it has room for");
    let (status, playlist) = get(watched).await;
    assert!(status == 200 && newest(&playlist) >= seen);
    making.abort();
}

/// A browser without an H.264 encoder sends VP9 or AV1. The media server says no size of theirs, and hands them over
/// RTMP only to a reader that names them.
async fn is_played_in_lower_qualities(codec: &[&str]) {
    let Some(stack) = stack(&["240:350", "144:150"]).await else { return };
    let Stack { ctx, http, recordings, .. } = &stack;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ブラウザch").await;
    let stream = ctx.stream(&alice, &channel, "ブラウザから").await;
    let request = GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let url = info.ingest.as_option().unwrap().rtmp_url.clone();
    let (dir, codec) = (recordings.path().to_owned(), codec.iter().map(|arg| (*arg).to_owned()).collect::<Vec<_>>());
    let publisher = tokio::task::spawn_blocking(move || {
        let codec: Vec<&str> = codec.iter().map(String::as_str).collect();
        growing_browser(&dir, &url, &codec, 15).spawn()
    });
    let _publisher = Process(publisher.await.unwrap().expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    });
    assert!(on_air.await, "the stream did not go on air");
    let row = ctx.row(&stream).await;
    let live = ctx.live.clone();
    let making = tokio::spawn(async move {
        // The job queues itself anew while the picture has no smaller quality.
        loop {
            live.make_ladder(LadderJob { stream_id: row.id }).await.unwrap();
        }
    });

    let playlist = format!("http://127.0.0.1:{http}/live/hls/{}/index.m3u8", row.short_id);
    let listed = async || reqwest::get(&playlist).await.unwrap().text().await.unwrap();
    let mut first = String::new();
    let small = eventually(20, async || {
        first = listed().await;
        first.contains("/144p/")
    });
    assert!(small.await, "nobody made a lower quality");
    assert!(!first.contains("/240p/"), "the picture has not grown yet: {first}");
    let mut grown = String::new();
    let large = eventually(60, async || {
        grown = listed().await;
        grown.contains("/240p/")
    });
    assert!(large.await, "the picture grew and nobody made the quality it has room for");
    assert!(grown.contains("RESOLUTION=640x360"), "the source's size is not the one it has now: {grown}");
    making.abort();
}

#[tokio::test]
async fn a_vp9_stream_is_played_in_lower_qualities() {
    is_played_in_lower_qualities(&["-c:v", "libvpx-vp9", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "500k"])
        .await;
}

#[tokio::test]
async fn an_av1_stream_is_played_in_lower_qualities() {
    is_played_in_lower_qualities(&["-c:v", "libsvtav1", "-preset", "12", "-b:v", "500k"]).await;
}

/// A picture that has no key frame after its first tells nobody its size. It is looked at for as long as it is on air,
/// each time by a reader that is gone before the next one comes.
#[tokio::test]
async fn a_picture_nobody_can_measure_gathers_no_readers() {
    let Some(stack) = stack(&["144:150"]).await else { return };
    let Stack { ctx, .. } = &stack;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "はかれないch").await;
    let stream = ctx.stream(&alice, &channel, "はかれない").await;
    let request = GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let url = info.ingest.as_option().unwrap().rtmp_url.clone();
    let publisher = Command::new("ffmpeg")
        .args(["-hide_banner", "-loglevel", "error", "-re", "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30"])
        .args(["-c:v", "libvpx-vp9", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "500k", "-g", "99999"])
        .args(["-t", "120", "-f", "flv", &url])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn();
    let _publisher = Process(publisher.expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    });
    assert!(on_air.await, "the stream did not go on air");
    let row = ctx.row(&stream).await;
    let live = ctx.live.clone();
    // The job queues itself anew for as long as the picture has no smaller quality.
    let looking = tokio::spawn(async move {
        loop {
            live.make_ladder(LadderJob { stream_id: row.id }).await.unwrap();
        }
    });
    let mut seen = std::collections::HashSet::new();
    let several = tokio::time::timeout(Duration::from_secs(60), async {
        while seen.len() < 4 {
            let path = ctx.live.media_path(&row.media_path()).await.unwrap().expect("the stream is on air");
            assert!(path.reader_ids.len() <= 1, "readers gather: {:?}", path.reader_ids);
            seen.extend(path.reader_ids);
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
    });
    several.await.expect("the picture was not looked at again");
    looking.abort();
    let gone = eventually(10, || async {
        ctx.live.media_path(&row.media_path()).await.unwrap().is_some_and(|path| path.reader_ids.is_empty())
    });
    assert!(gone.await, "a reader stayed after the last look");
}

/// The date a media playlist gives a segment, and the timestamp that segment begins with.
async fn dated_moment(client: &reqwest::Client, playlist: &str) -> Option<(chrono::DateTime<chrono::Utc>, f64)> {
    use mp4_atom::{Moof, Moov, ReadUntil as _};
    let get = async |url: String| client.get(url).send().await.unwrap().error_for_status().ok()?.bytes().await.ok();
    let beside = |file: &str| format!("{}/{file}", playlist.rsplit_once('/').unwrap().0);
    let uri = |line: &str| line.split("URI=\"").nth(1).and_then(|rest| rest.split('"').next()).map(beside);
    let text = String::from_utf8(get(playlist.to_owned()).await?.to_vec()).unwrap();
    let map = uri(text.lines().find(|line| line.starts_with("#EXT-X-MAP:"))?)?;
    let (_, after) = text.split_once("#EXT-X-PROGRAM-DATE-TIME:")?;
    let part = uri(after.lines().find(|line| line.starts_with("#EXT-X-PART:"))?)?;
    let moov = Moov::read_until(&mut get(map).await?.as_ref()).unwrap();
    let moof = Moof::read_until(&mut get(part).await?.as_ref()).unwrap();
    let begins = moof.traf[0].tfdt.as_ref().unwrap().base_media_decode_time;
    Some((after.lines().next()?.parse().unwrap(), begins as f64 / f64::from(moov.trak[0].mdia.mdhd.timescale)))
}

/// The media server dates each of its paths by itself, and a lower quality of
/// an encoder that lags seconds beside it. A player that takes the sound of the
/// one and the picture of the other would look for the sound in the wrong place.
#[tokio::test]
async fn all_qualities_have_the_same_clock_when_the_encoder_lags() {
    let Some(stack) = stack(&["180:200"]).await else { return };
    let Stack { ctx, http, .. } = &stack;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "おくれch").await;
    let stream = ctx.stream(&alice, &channel, "おくれる配信").await;
    let request = GetIngestInfoRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let publisher =
        Process(encoder(&info.ingest.as_option().unwrap().rtmp_url, ON_AIR).spawn().expect("ffmpeg starts"));
    let on_air = eventually(30, || async {
        ctx.live.reconcile().await.unwrap();
        ctx.row(&stream).await.is_live()
    });
    assert!(on_air.await, "the stream did not go on air");
    let signal = |name: &str| {
        let sent = Command::new("kill").args([name, &publisher.0.id().to_string()]).status();
        assert!(sent.unwrap().success());
    };
    // Below the five seconds after which the media server sets its clock anew.
    signal("-STOP");
    tokio::time::sleep(Duration::from_secs(3)).await;
    signal("-CONT");
    let row = ctx.row(&stream).await;
    let live = ctx.live.clone();
    let making = tokio::spawn(async move { live.make_ladder(LadderJob { stream_id: row.id }).await });

    let base = format!("http://127.0.0.1:{http}/live/hls/{}", row.short_id);
    let client = reqwest::Client::new();
    let mut playlist = String::new();
    while !playlist.contains("/180p/") {
        assert!(!making.is_finished(), "nobody makes the lower qualities");
        let answer = client.get(format!("{base}/index.m3u8")).send().await.unwrap();
        playlist = answer.text().await.unwrap();
    }
    let of = |quality: &str| {
        let uri = playlist.lines().find(|line| !line.starts_with('#') && line.contains(quality)).unwrap();
        format!("{base}/{uri}")
    };
    let (source, lower) = (of("/source/"), of("/180p/"));
    for _ in 0..3 {
        let read = tokio::join!(dated_moment(&client, &source), dated_moment(&client, &lower));
        let (Some(source), Some(lower)) = read else { panic!("a playlist without a date: {read:?}") };
        // What the clock says of the same timestamp.
        let apart = (lower.0 - source.0).as_seconds_f64() - (lower.1 - source.1);
        assert!(apart.abs() < 0.05, "the qualities are {apart} s apart: {source:?} {lower:?}");
        tokio::time::sleep(Duration::from_secs(2)).await;
    }
    making.abort();
}
