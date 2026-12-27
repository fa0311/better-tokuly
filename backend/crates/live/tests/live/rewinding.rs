//! Rewinding a stream on air: the recording as HLS, what of it is served, and to whom.
use crate::common;
use crate::lifecycle::{ffmpeg_available, record, with_media_server};

use std::path::PathBuf;

use axum::{body::Body, http::StatusCode};
use common::*;
use http_body_util::BodyExt as _;
use tokuly_core::prelude::*;
use tokuly_live::LiveConfig;
use tokuly_proto::{common::Visibility, live::*};
use tower::ServiceExt as _;

struct Recording {
    ctx: Ctx,
    recordings: tempfile::TempDir,
}

impl Recording {
    async fn start() -> Option<Self> {
        if !ffmpeg_available() {
            eprintln!("skipped: ffmpeg is not installed, so nothing can be recorded");
            return None;
        }
        let recordings = tempfile::tempdir().unwrap();
        let recordings_dir = recordings.path().to_string_lossy().into_owned();
        let ctx = start_with(LiveConfig { recordings_dir, ..with_media_server() }).await;
        Some(Self { ctx, recordings })
    }

    /// The stream went on air `ago` seconds ago. Returns that moment.
    async fn on_air_since(&self, stream: &Stream, ago: i64) -> Time {
        sqlx::query_scalar(
            "UPDATE live_streams SET started_at = date_trunc('milliseconds', now() - make_interval(secs => $2))
                 + interval '700 microseconds' WHERE id = $1 RETURNING started_at",
        )
        .bind(sid(stream))
        .bind(ago as f64)
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap()
    }

    /// A file the media server began at `start`, with a key frame and a fragment a second.
    fn records(&self, stream: &Stream, start: Time, seconds: u32) -> PathBuf {
        let dir = self.recordings.path().join("live").join(&card(stream).short_id);
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join(format!("{}-{:06}.mp4", start.timestamp(), start.timestamp_subsec_micros()));
        record(&path, seconds);
        path
    }

    async fn get(&self, path: &str) -> (StatusCode, Vec<u8>) {
        let request = http::Request::builder().uri(path).body(Body::empty()).unwrap();
        let answer = self.ctx.live.dvr_routes().oneshot(request).await.unwrap();
        (answer.status(), answer.into_body().collect().await.unwrap().to_bytes().to_vec())
    }

    async fn playlist(&self, stream: &Stream, start: Time, duration: f64, more: &str) -> (StatusCode, String) {
        let start = start.to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
        let path = format!("/{}/index.m3u8?start={start}&duration={duration}{more}", card(stream).short_id);
        let (status, body) = self.get(&path).await;
        (status, String::from_utf8(body).unwrap())
    }

    /// A player's request for an address of a playlist.
    async fn piece(&self, stream: &Stream, uri: &str) -> StatusCode {
        self.get(&format!("/{}/{uri}", card(stream).short_id)).await.0
    }
}

fn uris(playlist: &str) -> Vec<String> {
    playlist.lines().filter(|line| !line.is_empty() && !line.starts_with('#')).map(str::to_owned).collect()
}

fn maps(playlist: &str) -> Vec<String> {
    let maps = playlist.lines().filter_map(|line| line.strip_prefix("#EXT-X-MAP:URI=\"")?.strip_suffix('"'));
    maps.map(str::to_owned).collect()
}

fn dates(playlist: &str) -> Vec<Time> {
    let dates = playlist.lines().filter_map(|line| line.strip_prefix("#EXT-X-PROGRAM-DATE-TIME:"));
    dates.map(|date| date.parse().unwrap()).collect()
}

fn length(playlist: &str) -> f64 {
    let lengths = playlist.lines().filter_map(|line| line.strip_prefix("#EXTINF:")?.strip_suffix(','));
    lengths.map(|length| length.parse::<f64>().unwrap()).sum()
}

/// `<from>-<to>` of a piece's address, and what stands before them.
fn places(uri: &str) -> (&str, u64, u64) {
    let (before, places) = uri.rsplit_once('/').unwrap();
    let (from, to) = places.strip_suffix(".m4s").unwrap().split_once('-').unwrap();
    (before, from.parse().unwrap(), to.parse().unwrap())
}

const MS: fn(i64) -> chrono::Duration = chrono::Duration::milliseconds;

#[tokio::test]
async fn a_rewound_stream_plays_across_its_files_and_never_from_before_it_went_on_air() {
    let Some(recording) = Recording::start().await else { return };
    let ctx = &recording.ctx;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "巻き戻しch").await;
    let stream = ctx.on_air(&alice, &channel, "巻き戻せる配信").await;
    let started_at = recording.on_air_since(&stream, 60).await;
    // The encoder was there before the stream was on air, went away, and came back.
    recording.records(&stream, started_at - MS(3400), 10);
    recording.records(&stream, started_at + MS(20_000), 8);
    let first = started_at - chrono::Duration::microseconds(700);

    // From the first moment of the broadcast: the fragment it began in is left out.
    let (status, playlist) = recording.playlist(&stream, first, 40.0, "").await;
    assert_eq!(status, StatusCode::OK);
    let begins = dates(&playlist)[0];
    assert!(begins >= first && begins - first <= MS(1100), "{begins} {started_at}\n{playlist}");
    assert_eq!(playlist.matches("#EXT-X-DISCONTINUITY\n").count(), 1, "{playlist}");
    assert!((length(&playlist) - 14.0).abs() < 0.5, "{playlist}");
    assert!(!playlist.contains("#EXT-X-START"), "it begins as early as it may:\n{playlist}");
    let (inits, media) = (maps(&playlist), uris(&playlist));
    assert_eq!(inits.len(), 2);
    let mut whole = Vec::new();
    let mut of = String::new();
    for uri in &media {
        let init = inits.iter().find(|init| init.rsplit_once('/').unwrap().0 == places(uri).0).unwrap();
        if &of != init {
            of.clone_from(init);
            whole.push(recording.get(&format!("/{}/{init}", card(&stream).short_id)).await.1);
        }
        let (status, bytes) = recording.get(&format!("/{}/{uri}", card(&stream).short_id)).await;
        let (_, from, to) = places(uri);
        assert_eq!((status, bytes.len() as u64), (StatusCode::OK, to - from));
        whole.last_mut().unwrap().extend(bytes);
    }
    // What a player gets are films of their own.
    for (index, (film, seconds)) in whole.iter().zip([6.0, 8.0]).enumerate() {
        let path = recording.recordings.path().join(format!("{index}.mp4"));
        std::fs::write(&path, film).unwrap();
        let counted = std::process::Command::new("ffprobe")
            .args(["-v", "error", "-select_streams", "v", "-count_frames"])
            .args(["-show_entries", "stream=nb_read_frames", "-of", "csv=p=0"])
            .arg(&path)
            .output()
            .unwrap();
        assert!(counted.stderr.is_empty(), "{}", String::from_utf8_lossy(&counted.stderr));
        let frames: f64 = String::from_utf8(counted.stdout).unwrap().trim().trim_end_matches(',').parse().unwrap();
        assert!((frames / 15.0 - seconds).abs() < 0.2, "{frames} frames in film {index}");
    }

    // In the middle: from the key frame before, and the player is told where to start.
    let (_, playlist) = recording.playlist(&stream, first + MS(3000), 2.0, "").await;
    let lead = dates(&playlist)[0] - (first + MS(3000));
    assert!(lead <= MS(0) && lead > MS(-1100), "{lead} {playlist}");
    let offset = playlist.lines().find_map(|line| line.strip_prefix("#EXT-X-START:TIME-OFFSET=")).unwrap();
    let offset: f64 = offset.split(',').next().unwrap().parse().unwrap();
    assert!((offset + lead.as_seconds_f64()).abs() < 0.01, "{offset} {lead}");

    // What the playlist does not name is not given out, whatever the address says.
    let (before, from, to) = places(&media[0]);
    let (grant, file) = before.split_once('/').unwrap();
    let path = recording.recordings.path().join("live").join(&card(&stream).short_id).join(format!("{file}.mp4"));
    let bytes = std::fs::read(path).unwrap();
    let preview = bytes.windows(4).position(|window| window == b"moof").unwrap() as u64 - 4;
    assert!(preview < from);
    // Its first fragment, and all of it up to a border inside the broadcast.
    let second = bytes.windows(4).skip(preview as usize + 8).position(|window| window == b"moof").unwrap() as u64;
    let second = second + preview + 8 - 4;
    assert_eq!(recording.piece(&stream, &format!("{before}/{preview}-{second}.m4s")).await, StatusCode::FORBIDDEN);
    assert_eq!(recording.piece(&stream, &format!("{before}/{preview}-{to}.m4s")).await, StatusCode::FORBIDDEN);
    for piece in [format!("0-{to}.m4s"), format!("{}-{to}.m4s", from + 1), format!("{from}-{}.m4s", to - 1)] {
        assert_eq!(recording.piece(&stream, &format!("{before}/{piece}")).await, StatusCode::NOT_FOUND, "{piece}");
    }
    for file in ["..", "%2e%2e%2f1-1", "1-000001", "index"] {
        assert_eq!(recording.piece(&stream, &format!("{grant}/{file}/init.mp4")).await, StatusCode::NOT_FOUND);
    }
    assert_eq!(recording.piece(&stream, &format!("{grant}x/{file}/{from}-{to}.m4s")).await, StatusCode::FORBIDDEN);
    // A grant begins where its playlist does.
    let (_, later) = recording.playlist(&stream, first + MS(22_000), 2.0, "").await;
    let later = uris(&later)[0].split_once('/').unwrap().0.to_owned();
    assert_eq!(recording.piece(&stream, &format!("{later}/{file}/{from}-{to}.m4s")).await, StatusCode::FORBIDDEN);

    // A file grows while it is played, and what is not wholly written yet is not named.
    let path = recording.records(&stream, started_at + MS(40_000), 6);
    let bytes = std::fs::read(&path).unwrap();
    let fourth = bytes.windows(4).enumerate().filter(|(_, window)| window == b"moof").nth(3).unwrap().0;
    for (written, seconds) in [(fourth + 900, 3.0), (bytes.len(), 6.0)] {
        std::fs::write(&path, &bytes[..written]).unwrap();
        let playlist = recording.playlist(&stream, first + MS(40_000), 20.0, "").await.1;
        assert!((length(&playlist) - seconds).abs() < 0.3, "{playlist}");
    }
}

#[tokio::test]
async fn who_may_not_watch_now_gets_no_playlist_and_no_further_piece() {
    let Some(recording) = Recording::start().await else { return };
    let ctx = &recording.ctx;
    let alice = ctx.app.user("alice").await;
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&alice, &friend).await;
    let channel = ctx.channel(&alice, "巻き戻しch").await;
    let ask = async |stream: &Stream, start: Time, more: &str| recording.playlist(stream, start, 5.0, more).await.0;

    let public = ctx.on_air(&alice, &channel, "公開").await;
    let started_at = recording.on_air_since(&public, 45 * 60).await;
    let first = started_at - chrono::Duration::microseconds(700);
    recording.records(&public, started_at, 6);
    assert_eq!(ask(&public, first, "").await, StatusCode::OK);
    assert_eq!(ask(&public, first - MS(1), "").await, StatusCode::FORBIDDEN, "the preview is no part of it");
    assert_eq!(ask(&public, now() - chrono::Duration::hours(2), "").await, StatusCode::FORBIDDEN);
    assert_eq!(ask(&public, now() - chrono::Duration::minutes(30), "").await, StatusCode::NOT_FOUND, "a gap");
    for query in ["", "?start=yesterday", "?duration=5"] {
        let path = format!("/{}/index.m3u8{query}", card(&public).short_id);
        assert_eq!(recording.get(&path).await.0, StatusCode::BAD_REQUEST, "{query}");
    }
    assert_eq!(recording.get("/AAAAAAAAAAA/index.m3u8").await.0, StatusCode::NOT_FOUND);
    // The window ends before the stream began.
    recording.on_air_since(&public, 3 * 3600).await;
    recording.records(&public, now() - chrono::Duration::seconds(3595), 6);
    assert_eq!(ask(&public, now() - chrono::Duration::seconds(3595), "").await, StatusCode::OK);
    assert_eq!(ask(&public, now() - chrono::Duration::seconds(3640), "").await, StatusCode::FORBIDDEN);

    // Without DVR, and before a stream is on air, there is nothing to rewind: not for its owner either.
    let no_dvr = ctx.on_air_with(&alice, &channel, "巻き戻しなし", |r| r.dvr_enabled = Some(false)).await;
    let started_at = recording.on_air_since(&no_dvr, 60).await;
    recording.records(&no_dvr, started_at, 6);
    assert_eq!(ask(&no_dvr, started_at, "").await, StatusCode::FORBIDDEN);
    let upcoming = ctx.stream(&alice, &channel, "まだ").await;
    recording.records(&upcoming, now() - chrono::Duration::seconds(30), 6);
    let soon = now() + chrono::Duration::minutes(5);
    let own = format!("&t={}", ctx.live.playback_token(&card(&upcoming).short_id, alice.id, soon));
    assert_eq!(ask(&upcoming, now() - chrono::Duration::seconds(20), &own).await, StatusCode::FORBIDDEN);

    // Friends only: with the address the page hands out, and only as long as they are friends.
    let friends =
        ctx.on_air_with(&alice, &channel, "友だち", |r| r.visibility = Visibility::VISIBILITY_FRIENDS.into()).await;
    let started_at = recording.on_air_since(&friends, 60).await;
    recording.records(&friends, started_at, 6);
    let start = started_at + MS(1000);
    assert_eq!(ask(&friends, start, "").await, StatusCode::FORBIDDEN);
    let page = ctx.get_stream(Some(&friend), &card(&friends).id).await.unwrap();
    let url = page.playback.as_option().unwrap().dvr_url.clone();
    let token = url.split_once("/index.m3u8?").expect("the address carries a token").1;
    let (status, playlist) = recording.playlist(&friends, start, 5.0, &format!("&{token}")).await;
    assert_eq!(status, StatusCode::OK);
    let (init, media) = (maps(&playlist).remove(0), uris(&playlist).remove(0));
    assert_eq!(recording.piece(&friends, &init).await, StatusCode::OK);
    assert_eq!(recording.piece(&friends, &media).await, StatusCode::OK);
    // The grant is for this stream alone.
    assert_eq!(recording.piece(&public, &media).await, StatusCode::FORBIDDEN);
    ctx.unfriend(&alice, &friend).await;
    assert_eq!(recording.piece(&friends, &init).await, StatusCode::FORBIDDEN);
    assert_eq!(recording.piece(&friends, &media).await, StatusCode::FORBIDDEN);
    assert_eq!(ask(&friends, start, &format!("&{token}")).await, StatusCode::FORBIDDEN);

    // With the stream, rewinding ends.
    let (_, playlist) = recording.playlist(&public, now() - chrono::Duration::seconds(3594), 5.0, "").await;
    let media = uris(&playlist).remove(0);
    assert_eq!(recording.piece(&public, &media).await, StatusCode::OK);
    ctx.end(&alice, &public).await;
    assert_eq!(recording.piece(&public, &media).await, StatusCode::NOT_FOUND);
}

/// A piece already handed out stops with whatever ends the right to watch, as the media server's hook does.
#[tokio::test]
async fn a_piece_is_refused_as_soon_as_the_stream_closes_to_its_viewer() {
    let Some(recording) = Recording::start().await else { return };
    let ctx = &recording.ctx;
    let alice = ctx.app.user("alice").await;
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&alice, &friend).await;
    let channel = ctx.channel(&alice, "巻き戻しch").await;
    let (public, friends) = (Visibility::VISIBILITY_PUBLIC, Visibility::VISIBILITY_FRIENDS);

    for (ends_by, visibility, refused) in [
        ("made private", public, StatusCode::FORBIDDEN),
        ("rewinding switched off", public, StatusCode::FORBIDDEN),
        ("suspended", public, StatusCode::NOT_FOUND),
        ("deleted", public, StatusCode::NOT_FOUND),
        // Last: it ends the friendship.
        ("blocked", friends, StatusCode::FORBIDDEN),
    ] {
        let stream = ctx.on_air_with(&alice, &channel, ends_by, |r| r.visibility = visibility.into()).await;
        let started_at = recording.on_air_since(&stream, 60).await;
        recording.records(&stream, started_at, 6);
        let soon = now() + chrono::Duration::minutes(5);
        let token = ctx.live.playback_token(&card(&stream).short_id, friend.id, soon);
        let start = started_at + MS(1000);
        let (status, playlist) = recording.playlist(&stream, start, 5.0, &format!("&t={token}")).await;
        assert_eq!(status, StatusCode::OK, "{ends_by}");
        let (init, media) = (maps(&playlist).remove(0), uris(&playlist).remove(0));
        assert_eq!(recording.piece(&stream, &media).await, StatusCode::OK, "{ends_by}");

        let stream_id = card(&stream).id.clone();
        match ends_by {
            "blocked" => {
                ctx.block(&alice, &friend).await;
                ctx.deliver("social.", alice.id).await;
            }
            "suspended" => {
                let suspend = sqlx::query("UPDATE live_streams SET suspended = true WHERE id = $1").bind(sid(&stream));
                suspend.execute(&ctx.app.core.db).await.unwrap();
            }
            "deleted" => {
                let request = DeleteStreamRequest { stream_id, ..Default::default() };
                let _: DeleteStreamResponse = ctx.call(STREAMS, "DeleteStream", Some(&alice), &request).await.unwrap();
            }
            _ => {
                let mut request = UpdateStreamRequest { stream_id, ..Default::default() };
                if ends_by == "made private" {
                    request.visibility = Some(Visibility::VISIBILITY_PRIVATE.into());
                } else {
                    request.dvr_enabled = Some(false);
                }
                let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&alice), &request).await.unwrap();
            }
        }
        for uri in [&init, &media] {
            assert_eq!(recording.piece(&stream, uri).await, refused, "{ends_by}: {uri}");
        }
        let again = recording.playlist(&stream, start, 5.0, &format!("&t={token}")).await.0;
        assert_eq!(again, refused, "{ends_by}: a new playlist");
    }
}
