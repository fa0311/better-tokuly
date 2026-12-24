//! A takedown that is reversed: the video is back, row for row.
use crate::common;

use common::*;
use tokuly_media::assets;
use tokuly_proto::{common::SubjectType, video::*};

/// When a row was written.
const BUT: &[&str] = &["media_asset_holders.created_at", "playlists.updated_at"];

#[tokio::test]
async fn a_video_comes_back_with_its_subtitles_ratings_and_places_in_playlists() {
    let ctx = start().await;
    ctx.app.core.storage.ensure_buckets().await.unwrap();
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "消されて戻る").await;
    let video_id = card(&video).id.clone();
    let upload = id(&video.studio.as_option().unwrap().asset_id);
    let vtt = "WEBVTT\n\n00:01.000 --> 00:03.000\nこんにちは\n";
    let subtitle = AddSubtitleRequest {
        video_id: video_id.clone(),
        source: Some(add_subtitle_request::Source::Content(vtt.into())),
        language: "ja".into(),
        ..Default::default()
    };
    let subtitle: AddSubtitleResponse = ctx.call(VIDEOS, "AddSubtitle", Some(&alice), &subtitle).await.unwrap();
    ctx.rate(&bob, &video_id, Rating::RATING_LIKE).await;
    ctx.watch(Some(&bob), &video_id, 3.0, TrafficSource::TRAFFIC_SOURCE_HOME).await;
    let playlist = CreatePlaylistRequest { title: "list".into(), video_id: video_id.clone(), ..Default::default() };
    let playlist: CreatePlaylistResponse = ctx.call(PLAYLISTS, "CreatePlaylist", Some(&bob), &playlist).await.unwrap();
    let rows = async || {
        let list = ctx.app.rows_naming(&playlist.playlist.id, BUT).await;
        [ctx.app.rows_naming(&video_id, BUT).await, list, ctx.app.rows_naming(&channel.summary.id, BUT).await]
    };
    let (before, seen) = (rows().await, ctx.get_video(Some(&bob), &video_id).await.unwrap());

    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_VIDEO, &video_id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    assert_eq!(ctx.get_video(Some(&alice), &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");
    assert!(assets::is_attached(&ctx.app.core, upload).await.unwrap(), "kept");
    assert!(assets::find(&ctx.app.core, upload).await.unwrap().is_none(), "where nobody gets at it");

    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    for _ in 0..2 {
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    }
    assert_eq!(rows().await, before);
    let back = ctx.get_video(Some(&bob), &video_id).await.unwrap();
    assert_eq!(back, seen);
    assert_eq!(back.subtitles.len(), 1);
    assert!(!subtitle.subtitle.url.is_empty());
}
