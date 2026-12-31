//! Following the media server: the reconciler brings the streams in line
//! with the paths MediaMTX reports.
//!
//! A look at the media server concerns every stream there is, so these
//! tests have a test binary (and with it a database) of their own and take
//! turns.
use crate::common;

use std::{
    collections::BTreeMap,
    sync::{Arc, Mutex},
    time::Duration,
};

use common::*;
use tokio::io::{AsyncReadExt as _, AsyncWriteExt as _};
use tokuly_core::presence;
use tokuly_live::{LiveConfig, hooks::AuthRequest, lifecycle::Reconciled, media_server::MediaPath};
use tokuly_proto::live::*;
use tokuly_realtime::testing::TestGateway;
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// One test at a time: each one's look at the media server would end the
/// other's streams.
static TURN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// A media server that is configured (but, here, never reachable).
fn with_media_server() -> LiveConfig {
    LiveConfig {
        mediamtx_api_url: format!("http://{}", tokuly_testkit::nobody_listens()),
        hook_secret: "test-hook-secret-0123456789".into(),
        mediamtx_api_secret: "test-api-secret-9876543210".into(),
        ..test_config()
    }
}

#[tokio::test]
async fn the_reconciler_follows_the_encoder() {
    let _turn = TURN.lock().await;
    let ctx = start_with(LiveConfig { reconnect_grace_seconds: 2, ..test_config() }).await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "エンコーダch").await;
    let stream = ctx.stream(&alice, &channel, "自動で始まる").await;
    let manual = ctx.stream_with(&alice, &channel, "手動で始める", |r| r.auto_start = Some(false)).await;
    let short_id = card(&stream).short_id.clone();
    let mut feed = ctx.app.listen_user(alice.id).await;
    let mut topic = ctx.app.listen_topic(&stream.realtime_topic).await;

    // The encoders connect: the first stream goes on air by itself, the second waits for its owner.
    let paths = vec![online_path(&short_id, 0), online_path(&card(&manual).short_id, 0)];
    let report = ctx.live.apply_media_state(Some(&paths)).await.unwrap();
    assert_eq!((report.connected, report.started), (2, 1));
    let state = wait_for(&mut feed, |push| match push {
        Push::EncoderState(state) => Some(state),
        _ => None,
    })
    .await;
    assert!(state.connected && state.protocol == "rtmp");
    let went_live = wait_for(&mut topic, |push| match push {
        Push::StreamUpdated(summary) => Some(summary),
        _ => None,
    })
    .await;
    assert_eq!(went_live.status, StreamStatus::STREAM_STATUS_LIVE);
    let row = ctx.row(&stream).await;
    assert!(row.is_live() && row.encoder_connected && row.started_at.is_some());
    assert_eq!(
        ctx.app
            .events_by("live.stream.started", alice.id)
            .await
            .iter()
            .filter(|e| e.data["short_id"] == short_id.as_str())
            .count(),
        1
    );
    let waiting = ctx.get_stream(Some(&alice), &card(&manual).id).await.unwrap();
    assert_eq!(card(&waiting).status, StreamStatus::STREAM_STATUS_UPCOMING);
    assert!(waiting.studio.as_option().unwrap().encoder_connected);

    // The same look again, twice at once: nothing changes, nothing is announced twice (checklist 6, 10).
    let (a, b) = tokio::join!(ctx.live.apply_media_state(Some(&paths)), ctx.live.apply_media_state(Some(&paths)));
    assert_eq!((a.unwrap().started, b.unwrap().started), (0, 0));
    assert_eq!(
        ctx.app
            .events_by("live.stream.started", alice.id)
            .await
            .iter()
            .filter(|e| e.data["short_id"] == short_id.as_str())
            .count(),
        1
    );
    let sessions: i64 = sqlx::query_scalar("SELECT count(*) FROM live_ingest_sessions WHERE stream_id = $1")
        .bind(sid(&stream))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(sessions, 1);

    // The media server could not be asked: nothing is assumed.
    assert_eq!(ctx.live.apply_media_state(None).await.unwrap(), Reconciled::default());
    assert!(ctx.row(&stream).await.encoder_connected);

    // The encoder goes away and comes back within the grace period: still on air, a second session.
    let report = ctx.live.apply_media_state(Some(&paths[1..])).await.unwrap();
    assert_eq!((report.disconnected, report.ended), (1, 0));
    assert!(ctx.row(&stream).await.encoder_lost_at.is_some());
    let report = ctx.live.apply_media_state(Some(&paths)).await.unwrap();
    assert_eq!(report.connected, 1);
    let row = ctx.row(&stream).await;
    assert!(row.is_live() && row.encoder_lost_at.is_none());
    let sessions: i64 = sqlx::query_scalar("SELECT count(*) FROM live_ingest_sessions WHERE stream_id = $1")
        .bind(sid(&stream))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(sessions, 2);

    // It goes away for good (the media server restarted, say): after the grace period the stream ends.
    ctx.live.apply_media_state(Some(&[])).await.unwrap();
    assert!(ctx.row(&stream).await.is_live(), "the grace period is running");
    tokio::time::sleep(Duration::from_millis(2300)).await;
    let report = ctx.live.apply_media_state(Some(&[])).await.unwrap();
    assert!(report.ended >= 1);
    let ended = ctx.get_stream(Some(&alice), &card(&stream).id).await.unwrap();
    assert_eq!(card(&ended).status, StreamStatus::STREAM_STATUS_ENDED);
    assert_eq!(ended.studio.as_option().unwrap().end_reason, EndReason::END_REASON_ENCODER_GONE);
    assert_eq!(ended.archive_status, ArchiveStatus::ARCHIVE_STATUS_PENDING);
    // An upcoming stream whose encoder left just waits again.
    let waiting = ctx.row(&manual).await;
    assert!(waiting.is_upcoming() && !waiting.encoder_connected);
}

#[tokio::test]
async fn a_stream_without_auto_start_goes_on_air_when_its_owner_says_so() {
    let _turn = TURN.lock().await;
    let ctx = start_with(with_media_server()).await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "手動ch").await;
    let stream = ctx.stream_with(&alice, &channel, "プレビューしてから", |r| r.auto_start = Some(false)).await;
    let start = StartStreamRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(STREAMS, "StartStream", Some(&bob), &start).await, "STREAM_NOT_FOUND");
    ctx.live.apply_media_state(Some(&[online_path(&card(&stream).short_id, 0)])).await.unwrap();
    // The owner previews (with a token); nobody else can play yet.
    let preview = ctx.get_stream(Some(&alice), &card(&stream).id).await.unwrap();
    let playback = preview.playback.as_option().expect("the owner previews");
    assert!(!playback.token.is_empty() && playback.hls_url.contains("?t="));
    assert!(!ctx.get_stream(Some(&bob), &card(&stream).id).await.unwrap().playback.is_set());
    // A playback token is a credential for the media server: a caller with an API token is
    // not handed one, not even the owner's own.
    let row = ctx.row(&stream).await;
    assert!(
        ctx.live
            .playback_for(&row, Some(alice.id), true)
            .await
            .unwrap()
            .is_some_and(|playback| !playback.token.is_empty())
    );
    assert!(ctx.live.playback_for(&row, Some(alice.id), false).await.unwrap().is_none());
    let read = AuthRequest {
        action: "read".into(),
        path: format!("live/{}", card(&stream).short_id),
        protocol: "hls".into(),
        ..Default::default()
    };
    assert!(
        ctx.live.authorize_media(&read).await.unwrap().is_err(),
        "not on air: no reading without the owner's token"
    );
    assert_eq!(
        ctx.live
            .authorize_media(&AuthRequest { query: format!("t={}", playback.token), ..read.clone() })
            .await
            .unwrap(),
        Ok(())
    );

    let started: StartStreamResponse = ctx.call(STREAMS, "StartStream", Some(&alice), &start).await.unwrap();
    assert_eq!(card(started.stream.as_option().unwrap()).status, StreamStatus::STREAM_STATUS_LIVE);
    // Starting again is a no-op; now anyone plays, without a token.
    let _: StartStreamResponse = ctx.call(STREAMS, "StartStream", Some(&alice), &start).await.unwrap();
    assert_eq!(ctx.app.events_by("live.stream.started", alice.id).await.len(), 1);
    let seen = ctx.get_stream(None, &card(&stream).id).await.unwrap();
    let playback = seen.playback.as_option().unwrap();
    assert!(
        playback.token.is_empty()
            && playback.hls_url.ends_with(&format!("/live/{}/index.m3u8", card(&stream).short_id))
    );
    // What anyone may watch, an API token may be told the URLs of, the owner's too.
    let row = ctx.row(&stream).await;
    assert!(
        ctx.live
            .playback_for(&row, Some(bob.id), false)
            .await
            .unwrap()
            .is_some_and(|playback| playback.token.is_empty())
    );
    assert!(
        ctx.live
            .playback_for(&row, Some(alice.id), false)
            .await
            .unwrap()
            .is_some_and(|playback| playback.token.is_empty())
    );
    assert!(
        playback.whep_url.ends_with("/whep")
            && playback.dvr_window_seconds == 3600
            && playback.dvr_url.ends_with(&format!("/live/dvr/{}/index.m3u8", card(&stream).short_id))
    );
    assert_eq!(ctx.live.authorize_media(&read).await.unwrap(), Ok(()));
    ctx.end(&alice, &stream).await;
    assert_eq!(ctx.reason(STREAMS, "StartStream", Some(&alice), &start).await, "STREAM_ENDED");
}

#[tokio::test]
async fn the_streamer_is_no_viewer_of_their_own_stream() {
    let _turn = TURN.lock().await;
    let ctx = start_with(with_media_server()).await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ひとりch").await;
    let stream = ctx.on_air(&alice, &channel, "だれも見てない").await;
    let short_id = card(&stream).short_id.clone();
    // Their studio and control room follow the stream's topic without being its audience.
    let uncounted = presence::topic_uncounted(&ctx.app.core.cache, &stream.realtime_topic).await.unwrap();
    assert_eq!(uncounted, [alice.id].into_iter().collect());

    // On a public stream on air, whoever is signed in still gets a token, so that the
    // media server's hook knows the session is theirs; a guest plays without one.
    let own = ctx.get_stream(Some(&alice), &card(&stream).id).await.unwrap();
    let own = own.playback.as_option().unwrap();
    assert!(!own.token.is_empty() && own.whep_url.contains("?t="));
    let seen = ctx.get_stream(Some(&bob), &card(&stream).id).await.unwrap();
    assert!(seen.playback.as_option().unwrap().hls_url.contains("?t="));
    let seen = ctx.get_stream(None, &card(&stream).id).await.unwrap();
    assert!(seen.playback.as_option().unwrap().token.is_empty());
    let read = |session: &str, query: String| AuthRequest {
        action: "read".into(),
        path: format!("live/{short_id}"),
        protocol: "webrtc".into(),
        id: Some(session.to_owned()),
        query,
        ..Default::default()
    };
    assert_eq!(ctx.live.authorize_media(&read("monitor", format!("t={}", own.token))).await.unwrap(), Ok(()));
    assert_eq!(ctx.live.authorize_media(&read("viewer", String::new())).await.unwrap(), Ok(()));
    // The streamer's monitor reports watching too: that is the dashboard.
    let watch = ReportWatchingRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let _: ReportWatchingResponse = ctx.call(STREAMS, "ReportWatching", Some(&alice), &watch).await.unwrap();

    // Monitor and viewer read the path: one viewer.
    let readers = |sessions: &[&str]| MediaPath {
        reader_ids: sessions.iter().map(|id| ("webRTCSession".to_owned(), (*id).to_owned())).collect(),
        ..online_path(&short_id, 0)
    };
    ctx.live.apply_media_state(Some(&[readers(&["monitor", "viewer"])])).await.unwrap();
    let row = ctx.row(&stream).await;
    assert_eq!((row.viewer_count, row.peak_viewer_count), (1, 1));
    // The viewer leaves; the monitor alone is nobody, and the peak stays what the viewers made it.
    ctx.live.apply_media_state(Some(&[readers(&["monitor"])])).await.unwrap();
    let row = ctx.row(&stream).await;
    assert_eq!((row.viewer_count, row.peak_viewer_count), (0, 1));
    ctx.end(&alice, &stream).await;
}

/// Viewers are people: an account is one on all its devices, and a player that opens the stream again
/// keeps its place, in the number shown and in the peak.
#[tokio::test]
async fn a_viewer_with_several_sessions_is_one() {
    let _turn = TURN.lock().await;
    let ctx = start_with(with_media_server()).await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let channel = ctx.channel(&alice, "ひとり一つch").await;
    let count = async |stream: &Stream, sessions: &[(&str, String)]| {
        let short_id = &card(stream).short_id;
        for (session, query) in sessions {
            let read = AuthRequest {
                action: "read".into(),
                path: format!("live/{short_id}"),
                protocol: "webrtc".into(),
                id: Some((*session).to_owned()),
                query: query.clone(),
                ..Default::default()
            };
            assert_eq!(ctx.live.authorize_media(&read).await.unwrap(), Ok(()));
        }
        let reader_ids = sessions.iter().map(|(id, _)| ("webRTCSession".to_owned(), (*id).to_owned())).collect();
        ctx.live.apply_media_state(Some(&[MediaPath { reader_ids, ..online_path(short_id, 0) }])).await.unwrap();
        let row = ctx.row(stream).await;
        (row.viewer_count, row.peak_viewer_count)
    };
    let (mine, theirs) = (format!("player={}", Uuid::new_v4()), format!("player={}", Uuid::new_v4()));

    // Two devices of one account, and one of them opens the stream again.
    let stream = ctx.on_air(&alice, &channel, "二台で見る").await;
    let seen = ctx.get_stream(Some(&bob), &card(&stream).id).await.unwrap();
    let token = format!("t={}", seen.playback.as_option().unwrap().token);
    let (phone, desk) = (format!("{token}&{mine}"), format!("{token}&{theirs}"));
    let sessions = [("phone", phone.clone()), ("desk", desk), ("phone-again", phone), ("elsewhere", token)];
    assert_eq!(count(&stream, &sessions).await, (1, 1));
    ctx.end(&alice, &stream).await;

    // Nobody signed in: a player that opens the stream again is one, two players are two.
    let stream = ctx.on_air(&alice, &channel, "ゲストが見る").await;
    assert_eq!(count(&stream, &[("first", mine.clone()), ("again", mine.clone())]).await, (1, 1));
    assert_eq!(count(&stream, &[("again", mine.clone()), ("other", theirs.clone())]).await, (2, 2));
    ctx.end(&alice, &stream).await;

    // A stranger takes nobody's place: not by a session's ID, not by what is stored of its place, and not by
    // a name anybody could think of, which is no name.
    let stream = ctx.on_air(&alice, &channel, "人の席").await;
    assert_eq!(count(&stream, &[("first", mine.clone())]).await, (1, 1));
    let key = format!("live:sessions:{}", sid(&stream));
    let stored: String =
        redis::cmd("HGET").arg(key).arg("first").query_async(&mut ctx.app.core.cache.conn()).await.unwrap();
    let hash = stored.rsplit_once('.').unwrap().1;
    assert!(!mine.contains(hash));
    let strangers = ["player=first".to_owned(), format!("player={stored}"), format!("player={hash}")];
    let [by_id, by_place, by_hash] = strangers;
    let sessions = [("first", mine), ("a", by_id.clone()), ("b", by_id), ("c", by_place), ("d", by_hash)];
    assert_eq!(count(&stream, &sessions).await, (5, 5));
    ctx.end(&alice, &stream).await;
}

/// A media server as far as the regular pass asks it: the paths with their
/// readers, and cutting one of them. Returns its address.
async fn stand_in_media_server(paths: Arc<Mutex<BTreeMap<String, Vec<String>>>>) -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move {
        while let Ok((mut socket, _)) = listener.accept().await {
            let mut request = Vec::new();
            let mut chunk = [0u8; 1024];
            while !request.windows(4).any(|end| end == b"\r\n\r\n") {
                match socket.read(&mut chunk).await {
                    Ok(read) if read > 0 => request.extend_from_slice(&chunk[..read]),
                    _ => break,
                }
            }
            let request = String::from_utf8_lossy(&request).into_owned();
            let target = request.split(' ').nth(1).unwrap_or_default().split('?').next().unwrap_or_default().to_owned();
            let answer = {
                let mut paths = paths.lock().unwrap();
                let item = |(name, readers): (&String, &Vec<String>)| {
                    let readers: Vec<_> =
                        readers.iter().map(|id| serde_json::json!({ "type": "hlsSession", "id": id })).collect();
                    let source = serde_json::json!({ "type": "rtmpConn", "id": "encoder" });
                    serde_json::json!({ "name": name, "online": true, "source": source, "readers": readers })
                };
                if target.ends_with("/paths/list") {
                    let items: Vec<_> = paths.iter().map(item).collect();
                    Some(serde_json::json!({ "pageCount": 1, "items": items }))
                } else if let Some((_, id)) = target.split_once("/kick/") {
                    paths.values_mut().for_each(|readers| readers.retain(|reader| reader != id));
                    Some(serde_json::json!({}))
                } else {
                    None
                }
            };
            let (status, body) = match answer {
                Some(body) => ("200 OK", body.to_string()),
                None => ("404 Not Found", String::new()),
            };
            let head = format!(
                "HTTP/1.1 {status}\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n",
                body.len()
            );
            let _ = socket.write_all((head + &body).as_bytes()).await;
        }
    });
    address
}

/// The event that tells of a lock may be late: the regular pass cuts the guests of their running open stream,
/// from the picture and from the chat, and nobody else.
#[tokio::test]
async fn the_regular_pass_cuts_the_guests_of_an_owner_who_locked_their_account() {
    let _turn = TURN.lock().await;
    let paths = Arc::new(Mutex::new(BTreeMap::new()));
    let ctx =
        start_with(LiveConfig { mediamtx_api_url: stand_in_media_server(paths.clone()).await, ..with_media_server() })
            .await;
    let gateway = TestGateway::start(&ctx.app.core).await;
    let (owner, other) = (ctx.app.user("owner").await, ctx.app.user("other").await);
    let (follower, friend) = (ctx.app.user("follower").await, ctx.app.user("friend").await);
    ctx.follow(&follower, &owner).await;
    ctx.befriend(&owner, &friend).await;
    let mut streams = Vec::new();
    for owner in [&owner, &other] {
        let channel = ctx.channel(owner, "公開ch").await;
        let stream = ctx.on_air(owner, &channel, "公開").await;
        paths.lock().unwrap().insert(format!("live/{}", card(&stream).short_id), Vec::new());
        streams.push(stream);
    }
    // Opens a media session with the URLs the viewer is given.
    let watch = async |stream: &Stream, viewer: Option<&TestUser>, session: &str| {
        let seen = ctx.get_stream(viewer, &card(stream).id).await.unwrap();
        let token = seen.playback.as_option().unwrap().token.clone();
        let path = format!("live/{}", card(stream).short_id);
        let request = AuthRequest {
            action: "read".into(),
            path: path.clone(),
            protocol: "hls".into(),
            id: Some(session.to_owned()),
            query: format!("t={token}"),
            ..Default::default()
        };
        assert_eq!(ctx.live.authorize_media(&request).await.unwrap(), Ok(()));
        paths.lock().unwrap().get_mut(&path).unwrap().push(session.to_owned());
    };
    let readers = |stream: &Stream| paths.lock().unwrap()[&format!("live/{}", card(stream).short_id)].clone();
    // The pass runs once in ten looks.
    let pass = async || {
        for _ in 0..10 {
            ctx.live.reconcile().await.unwrap();
        }
    };
    watch(&streams[0], None, "guest").await;
    watch(&streams[0], Some(&owner), "owner").await;
    watch(&streams[1], None, "guest-of-other").await;
    let topic = streams[0].realtime_topic.clone();
    let mut guest = gateway.client(None).await;
    let mut follows = gateway.client(Some(&follower.token)).await;
    guest.subscribe(&[&topic]).await.unwrap();
    follows.subscribe(&[&topic]).await.unwrap();
    pass().await;
    assert_eq!(readers(&streams[0]), ["guest", "owner"], "open to everyone: nobody is cut");

    ctx.set_locked(&owner, true).await;
    watch(&streams[0], Some(&follower), "follower").await;
    watch(&streams[0], Some(&friend), "friend").await;
    pass().await;
    assert_eq!(readers(&streams[0]), ["owner", "follower", "friend"]);
    assert_eq!(readers(&streams[1]), ["guest-of-other"], "the guests of an owner who is not locked stay");
    assert_eq!(guest.unsubscribed(&topic, Duration::from_secs(2)).await.as_deref(), Some("TOPIC_FORBIDDEN"));
    ctx.app.core.rt.to_topic(&topic, &LiveEvent::default()).await.unwrap();
    assert!(follows.next_event_on::<LiveEvent>(&topic, Duration::from_secs(2)).await.is_some());
    pass().await;
    assert_eq!(readers(&streams[0]), ["owner", "follower", "friend"], "and they stay");
    ctx.end(&owner, &streams[0]).await;
    ctx.end(&other, &streams[1]).await;
}

/// An encoder that loses its connection comes back with the same key at once. The looks at the media server around
/// that take the old connection off the list and leave the new one alone, before it publishes and after.
#[tokio::test]
async fn an_encoder_that_comes_back_with_its_key_is_not_swept_away() {
    let _turn = TURN.lock().await;
    // Whom the media server is told to disconnect goes from here.
    let connected =
        Arc::new(Mutex::new(BTreeMap::from([("connections".to_owned(), vec!["first".into(), "again".into()])])));
    let media_server = stand_in_media_server(connected.clone()).await;
    let ctx = start_with(LiveConfig { mediamtx_api_url: media_server, ..with_media_server() }).await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "戻ってくるch").await;
    let stream = ctx.stream(&alice, &channel, "回線が切れた").await;
    let short_id = card(&stream).short_id.clone();
    let request = GetIngestInfoRequest { stream_id: short_id.clone(), ..Default::default() };
    let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
    let key = info.ingest.as_option().unwrap().stream_key.clone();
    let comes = async |connection: &str| {
        let request = AuthRequest {
            action: "publish".into(),
            path: format!("live/{short_id}"),
            protocol: "rtmp".into(),
            token: key.clone(),
            id: Some(connection.to_owned()),
            ..Default::default()
        };
        assert_eq!(ctx.live.authorize_media(&request).await.unwrap(), Ok(()), "{connection}");
    };
    let look = async |source: Option<&str>| {
        let paths: Vec<MediaPath> = source
            .map(|source| MediaPath { source_id: source.to_owned(), ..online_path(&short_id, 0) })
            .into_iter()
            .collect();
        ctx.live.apply_media_state(Some(&paths)).await.unwrap()
    };
    let listed = async || -> Vec<(String, bool)> {
        sqlx::query_as(
            "SELECT connection, seen_at IS NOT NULL FROM live_publishers WHERE stream_id = $1 ORDER BY let_in_at",
        )
        .bind(sid(&stream))
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
    };
    let (first, again) = (|seen| ("first".to_owned(), seen), |seen| ("again".to_owned(), seen));

    comes("first").await;
    look(Some("first")).await;
    assert!(ctx.row(&stream).await.is_live());
    assert_eq!(listed().await, [first(true)]);

    // It breaks off and is let in again. The look between that and its first picture frees the old connection only.
    comes("again").await;
    assert_eq!(look(None).await.disconnected, 1);
    assert_eq!(listed().await, [again(false)]);
    assert_eq!(look(Some("again")).await.connected, 1);
    look(Some("again")).await;
    assert_eq!(listed().await, [again(true)]);

    // A look that is older than its picture takes it off the list; the next one knows it by its key again.
    look(None).await;
    assert_eq!(listed().await, []);
    look(Some("again")).await;
    assert_eq!(listed().await, [again(true)]);
    let row = ctx.row(&stream).await;
    assert!(row.is_live() && row.encoder_connected && row.encoder_lost_at.is_none());
    assert_eq!(connected.lock().unwrap()["connections"], ["first", "again"], "somebody was sent away");
    ctx.end(&alice, &stream).await;
}
