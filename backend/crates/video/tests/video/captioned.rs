//! The HLS playlist that lists a video's subtitle tracks: fetched over HTTP
//! the way a player does it, and read by ffprobe.
use std::collections::BTreeSet;

use crate::{common, pipeline::processed_video};

use common::*;
use tokio::net::TcpListener;
use tokuly_core::storage::Bucket;
use tokuly_media::assets::Settled;
use tokuly_proto::video::*;
use tokuly_testkit::TestUser;
use url::Url;

/// This instance behind one origin, as the edge serves it: the API below its
/// prefix and the media bucket below `/media`.
async fn edge(ctx: &Ctx) -> String {
    let core = ctx.app.core.clone();
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    let storage = core.storage.clone();
    let media = axum::routing::get(move |axum::extract::Path(key): axum::extract::Path<String>| async move {
        storage.get(Bucket::Media, &key).await.map_err(|_| axum::http::StatusCode::NOT_FOUND)
    });
    let router =
        axum::Router::new().nest(core.cfg.api_path_prefix(), ctx.video.http_routes()).route("/media/{*key}", media);
    tokio::spawn(async move { axum::serve(listener, router).await });
    origin
}

/// `address` of this instance as `origin` serves it.
fn at(ctx: &Ctx, origin: &str, address: &str) -> Url {
    let path = address.strip_prefix(ctx.app.core.cfg.public_url()).unwrap_or_else(|| panic!("{address} is not ours"));
    Url::parse(&format!("{origin}{path}")).unwrap()
}

async fn text(url: Url) -> String {
    let response = reqwest::get(url.clone()).await.unwrap();
    assert_eq!(response.status(), 200, "{url}");
    assert_eq!(response.headers()["cache-control"], "private, no-cache");
    response.text().await.unwrap()
}

/// `(language, name, default, address)` of the subtitle tracks a master playlist lists.
async fn tracks(master: &Url) -> Vec<(String, String, bool, Url)> {
    let playlist = m3u8_rs::parse_master_playlist_res(text(master.clone()).await.as_bytes()).unwrap();
    let listed = playlist.alternatives.into_iter().filter(|m| m.media_type == m3u8_rs::AlternativeMediaType::Subtitles);
    let listed: Vec<_> =
        listed.map(|m| (m.language.unwrap(), m.name, m.default, master.join(&m.uri.unwrap()).unwrap())).collect();
    let group = (!listed.is_empty()).then_some("subtitles");
    assert!(playlist.variants.iter().all(|variant| variant.subtitles.as_deref() == group));
    listed
}

/// All the text of a track: what its pieces hold together.
async fn words(track: &Url) -> String {
    let playlist = m3u8_rs::parse_media_playlist_res(text(track.clone()).await.as_bytes()).unwrap();
    assert!(playlist.end_list && !playlist.segments.is_empty());
    let mut all = String::new();
    for segment in playlist.segments {
        all += &text(track.join(&segment.uri).unwrap()).await;
    }
    all
}

async fn add(ctx: &Ctx, owner: &TestUser, video_id: &str, language: &str, says: &str, is_default: bool) -> String {
    let request = AddSubtitleRequest {
        video_id: video_id.to_owned(),
        source: Some(add_subtitle_request::Source::Content(format!("WEBVTT\n\n00:00.200 --> 00:01.500\n{says}\n"))),
        language: language.to_owned(),
        label: format!("Label {language}"),
        is_default,
        ..Default::default()
    };
    let added: AddSubtitleResponse = ctx.call(VIDEOS, "AddSubtitle", Some(owner), &request).await.unwrap();
    added.subtitle.id.clone()
}

async fn ffmpeg_tool(tool: &str, args: &[&str]) -> String {
    let output = tokio::process::Command::new(tool).args(["-v", "error"]).args(args).output().await.unwrap();
    assert!(output.status.success(), "{tool}: {}", String::from_utf8_lossy(&output.stderr));
    String::from_utf8(output.stdout).unwrap()
}

#[tokio::test]
async fn a_player_finds_the_tracks_in_the_playlist_as_they_are_now() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let video_id = processed_video(&ctx, &alice).await;
    let origin = edge(&ctx).await;
    let read = async || ctx.get_video(None, &video_id).await.unwrap();

    let plain = read().await;
    assert_eq!(plain.captioned_hls_url, "", "a video without subtitles has its streams and nothing else");
    let streams = plain.playback.hls_url.clone();

    let japanese = add(&ctx, &alice, &video_id, "ja", "こんにちは", true).await;
    let english = add(&ctx, &alice, &video_id, "en", "Hello", false).await;
    let video = read().await;
    assert_eq!(video.playback.hls_url, streams, "the streams themselves are not touched");
    let master = at(&ctx, &origin, &video.captioned_hls_url);

    let listed = tracks(&master).await;
    let named: Vec<_> = listed.iter().map(|(l, n, d, _)| (l.as_str(), n.as_str(), *d)).collect();
    assert_eq!(named, [("ja", "Label ja", true), ("en", "Label en", false)]);
    let (ja, en) = (listed[0].3.clone(), listed[1].3.clone());
    assert!(words(&ja).await.contains("00:00.200 --> 00:01.500\nこんにちは"));
    assert!(words(&en).await.contains("Hello"));

    // ffmpeg finds picture, sound and both tracks in it. (It gives no packets of a track beside
    // fMP4 segments, not even of a playlist it wrote itself, so the text is read from the track's own.)
    // Some versions list a playlist's streams once more, under its program: each counts once.
    let kinds = ffmpeg_tool(
        "ffprobe",
        &["-show_entries", "stream=index,codec_type,codec_name", "-of", "csv=p=0", master.as_str()],
    )
    .await;
    let found: BTreeSet<&str> = kinds.lines().collect();
    assert_eq!(found.iter().filter(|stream| stream.contains("webvtt,subtitle")).count(), 2, "{kinds}");
    assert!(kinds.contains("video") && kinds.contains("audio"), "{kinds}");
    let shown = ffmpeg_tool("ffmpeg", &["-i", ja.as_str(), "-f", "webvtt", "-"]).await;
    assert!(shown.contains("00:00.200 --> 00:01.500\nこんにちは"), "{shown}");

    // An edit is there at the next request, under the addresses a player already has.
    let request = UpdateSubtitleRequest {
        subtitle_id: english.clone(),
        label: Some("English".into()),
        is_default: Some(true),
        source: Some(update_subtitle_request::Source::Content("WEBVTT\n\n00:00.300 --> 00:01.000\nGood day\n".into())),
        ..Default::default()
    };
    let _: UpdateSubtitleResponse = ctx.call(VIDEOS, "UpdateSubtitle", Some(&alice), &request).await.unwrap();
    let listed = tracks(&master).await;
    assert_eq!((listed[0].0.as_str(), listed[0].1.as_str(), listed[0].2), ("en", "English", true));
    let now = words(&en).await;
    assert!(now.contains("Good day") && !now.contains("Hello"), "{now}");

    // Who is watching with a track that is removed goes on without its text.
    for id in [japanese, english] {
        let request = DeleteSubtitleRequest { subtitle_id: id, ..Default::default() };
        let _: DeleteSubtitleResponse = ctx.call(VIDEOS, "DeleteSubtitle", Some(&alice), &request).await.unwrap();
    }
    assert!(!words(&ja).await.contains("-->"));
    assert!(tracks(&master).await.is_empty(), "and the playlist is there without tracks");
    assert_eq!(read().await.captioned_hls_url, "");
}

#[tokio::test]
async fn the_address_is_worth_what_the_address_of_the_streams_is() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let video_id = processed_video(&ctx, &alice).await;
    let track = add(&ctx, &alice, &video_id, "ja", "ひみつ", true).await;
    let origin = edge(&ctx).await;
    let address = ctx.get_video(None, &video_id).await.unwrap().captioned_hls_url.clone();
    let master = at(&ctx, &origin, &address);
    let status = async |url: Url| reqwest::get(url).await.unwrap().status().as_u16();
    let files =
        ["master.m3u8".to_owned(), format!("captions/{track}/index.m3u8"), format!("captions/{track}/0-60000.vtt")];
    for file in &files {
        assert_eq!(status(master.join(file).unwrap()).await, 200, "{file}");
    }

    // The video's ID, which everyone with the link knows, is not enough, nor is another video's signature.
    let other = processed_video(&ctx, &alice).await;
    add(&ctx, &alice, &other, "ja", "べつ", true).await;
    let theirs = ctx.get_video(None, &other).await.unwrap().captioned_hls_url.clone();
    let signature = |address: &str| address.rsplit('/').nth(1).unwrap().to_owned();
    for wrong in ["AAAAAAAAAAAAAAAAAAAAAAAA", "x", &signature(&theirs)] {
        let guessed = address.replace(&signature(&address), wrong);
        for file in &files {
            assert_eq!(status(at(&ctx, &origin, &guessed).join(file).unwrap()).await, 404, "{wrong} {file}");
        }
    }
    assert_eq!(status(master.join(&format!("captions/{track}/other")).unwrap()).await, 404);

    // Gone with the video.
    let delete = DeleteVideoRequest { video_id: video_id.clone(), ..Default::default() };
    let _: DeleteVideoResponse = ctx.call(VIDEOS, "DeleteVideo", Some(&alice), &delete).await.unwrap();
    for file in &files {
        assert_eq!(status(master.join(file).unwrap()).await, 404, "{file}");
    }
}

/// Narrowed to friends, the streams and the subtitles get new addresses, and so does the playlist that lists both.
#[tokio::test]
async fn the_playlist_of_a_narrowed_video_ends_and_the_new_one_has_its_tracks() {
    let ctx = start().await;
    let (alice, friend) = (ctx.app.user("alice").await, ctx.app.user("friend").await);
    ctx.befriend(&alice, &friend).await;
    let video_id = processed_video(&ctx, &alice).await;
    let origin = edge(&ctx).await;
    add(&ctx, &alice, &video_id, "ja", "こんにちは", true).await;
    let before = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    let old = at(&ctx, &origin, &before.captioned_hls_url);
    let old_track = tracks(&old).await[0].3.clone();

    let narrow = UpdateVideoRequest {
        video_id: video_id.clone(),
        visibility: Some(tokuly_proto::common::Visibility::VISIBILITY_FRIENDS.into()),
        ..Default::default()
    };
    let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &narrow).await.unwrap();
    let file = id(&before.studio.as_option().unwrap().asset_id);
    let settled = loop {
        match tokuly_media::assets::settle_files(&ctx.app.core, &[file]).await {
            Settled::Moving => {}
            settled => break settled,
        }
    };
    assert_eq!(settled, Settled::InPlace);
    let told = ctx.app.events("media.asset.put_away").await;
    let told = told.into_iter().find(|event| event.data["asset_id"] == file.to_string()).expect("the files moved");
    ctx.video.handle_event(told).await.unwrap();

    for address in [old, old_track] {
        assert_eq!(reqwest::get(address.clone()).await.unwrap().status(), 404, "{address}");
    }
    let after = ctx.get_video(Some(&friend), &video_id).await.unwrap();
    assert_ne!(after.subtitles[0].url, before.subtitles[0].url);
    let listed = tracks(&at(&ctx, &origin, &after.captioned_hls_url)).await;
    assert!(words(&listed[0].3).await.contains("こんにちは"));
}
