//! Replacing the file a video plays: the owner rule, the switch when the new
//! file is ready, a failed replacement, and what is cleaned up.
use crate::common;

use common::*;
use tokuly_media::testing::Reported;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    media::{AssetKind, AssetPurpose},
    video::*,
};
use tokuly_testkit::TestUser;
use tokuly_video::{
    replace,
    videos::{self, NewVideo},
};
use uuid::Uuid;

/// A video upload of `owner` that the media domain is still processing.
async fn processing_upload(ctx: &Ctx, owner: &TestUser) -> String {
    let asset_id = ctx.video_upload(owner).await;
    sqlx::query("UPDATE media_assets SET status = 2, video = NULL, image = NULL, ready_at = NULL WHERE id = $1")
        .bind(id(&asset_id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    asset_id
}

/// The media domain finished `asset_id` (`seconds` long), and says so.
async fn finish(ctx: &Ctx, owner: &TestUser, asset_id: &str, seconds: f64) {
    let fixture =
        tokuly_media::testing::ready_video(&ctx.app.core, owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap();
    // The fixture's streams and poster, under this asset's own name.
    let mut video = serde_json::to_value(fixture.video()).unwrap();
    video["durationSeconds"] = serde_json::json!(seconds);
    let text = serde_json::to_string(&video).unwrap().replace(&fixture.id.to_string(), asset_id);
    let image = serde_json::to_string(&fixture.image).unwrap().replace(&fixture.id.to_string(), asset_id);
    sqlx::query(
        "UPDATE media_assets SET status = 3, video = $2::jsonb, image = $3::jsonb, ready_at = now() WHERE id = $1",
    )
    .bind(id(asset_id))
    .bind(text)
    .bind(image)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    asset_event(ctx, owner, asset_id, "media.asset.ready", "").await;
}

/// The media domain could not process `asset_id`, and says so.
async fn fail(ctx: &Ctx, owner: &TestUser, asset_id: &str, error: &str) {
    sqlx::query("UPDATE media_assets SET status = 4, error = $2 WHERE id = $1")
        .bind(id(asset_id))
        .bind(error)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    asset_event(ctx, owner, asset_id, "media.asset.failed", error).await;
}

async fn asset_event(ctx: &Ctx, owner: &TestUser, asset_id: &str, topic: &str, error: &str) {
    let data = serde_json::json!({
        "asset_id": asset_id,
        "owner_id": owner.id,
        "purpose": AssetPurpose::ASSET_PURPOSE_VIDEO as i32,
        "kind": AssetKind::ASSET_KIND_VIDEO as i32,
        "error": error,
    });
    ctx.deliver_event(topic, Some(owner.id), data).await;
}

async fn replace_file(
    ctx: &Ctx,
    user: &TestUser,
    video_id: &str,
    asset_id: &str,
) -> Result<Video, tokuly_testkit::RpcError> {
    let request =
        ReplaceVideoFileRequest { video_id: video_id.to_owned(), asset_id: asset_id.to_owned(), ..Default::default() };
    let response: ReplaceVideoFileResponse = ctx.call(VIDEOS, "ReplaceVideoFile", Some(user), &request).await?;
    Ok(response.video.as_option().cloned().expect("the video"))
}

/// Whether the media domain still has the asset (not deleted).
async fn exists(ctx: &Ctx, asset_id: &str) -> bool {
    sqlx::query_scalar("SELECT deleted_at IS NULL FROM media_assets WHERE id = $1")
        .bind(id(asset_id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

fn hls_of(video: &Video) -> String {
    video.playback.as_option().map(|playback| playback.hls_url.clone()).unwrap_or_default()
}

/// Makes the file kept after a switch old enough for the sweep.
async fn age_retired(ctx: &Ctx, video_id: &str) {
    sqlx::query("UPDATE videos SET retired_at = now() - interval '1 hour' WHERE id = $1")
        .bind(id(video_id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn the_video_keeps_playing_its_file_until_the_new_one_is_ready_then_switches() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let chapters = vec![
        Chapter { start_seconds: 0.0, title: "intro".into(), ..Default::default() },
        Chapter { start_seconds: 6.0, title: "later".into(), ..Default::default() },
    ];
    let published = ctx
        .published_with(&alice, &channel, "first cut", Visibility::VISIBILITY_PUBLIC, |request| {
            request.chapters = chapters.clone();
        })
        .await;
    let video_id = card(&published).id.clone();
    let old_asset = published.studio.as_option().unwrap().asset_id.clone();
    let old_hls = hls_of(&published);
    ctx.rate(&bob, &video_id, Rating::RATING_LIKE).await;
    sqlx::query(
        "INSERT INTO watch_history (user_id, video_id, position_seconds, watched_seconds) VALUES ($1, $2, 10, 10)",
    )
    .bind(bob.id)
    .bind(id(&video_id))
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(ctx.app.core.topic_guards.may_subscribe(Some(bob.id), &replace::topic(id(&video_id))).await.unwrap());
    assert!(ctx.app.core.topic_guards.may_subscribe(None, &replace::topic(id(&video_id))).await.unwrap());

    let new_asset = processing_upload(&ctx, &alice).await;
    let pending = replace_file(&ctx, &alice, &video_id, &new_asset).await.unwrap();
    let replacement = pending.studio.as_option().unwrap().replacement.as_option().cloned().expect("pending");
    assert_eq!(
        (replacement.asset_id.as_str(), replacement.processing),
        (new_asset.as_str(), ProcessingState::PROCESSING_STATE_PROCESSING.into())
    );
    // Meanwhile everyone still watches the current file, and nothing says it was replaced.
    let seen = ctx.get_video(Some(&bob), &video_id).await.unwrap();
    assert_eq!(hls_of(&seen), old_hls);
    assert!(seen.replaced_at.as_option().is_none());

    let mut owner_frames = ctx.app.listen_user(alice.id).await;
    let mut viewers = ctx.app.listen_topic(&replace::topic(id(&video_id))).await;
    finish(&ctx, &alice, &new_asset, 5.0).await;

    let after = ctx.get_video(Some(&bob), &video_id).await.unwrap();
    assert!(hls_of(&after).contains(&new_asset), "{}", hls_of(&after));
    assert!(after.replaced_at.as_option().is_some());
    let summary = card(&after);
    // The video is the same: link, title, ratings, publication.
    assert_eq!(
        (summary.short_id.as_str(), summary.title.as_str(), summary.like_count, summary.status),
        (card(&published).short_id.as_str(), "first cut", 1, VideoStatus::VIDEO_STATUS_PUBLISHED.into())
    );
    assert_eq!(summary.duration_seconds, 5.0);
    assert_eq!(summary.thumbnail.as_option().unwrap().asset_id, new_asset, "the new poster frame");
    // A chapter past the new end is gone (with one left, none are); a resume point past it starts over.
    assert!(after.chapters.is_empty());
    let position: f64 = sqlx::query_scalar("SELECT position_seconds FROM watch_history WHERE video_id = $1")
        .bind(id(&video_id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(position, 0.0);
    let studio = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    assert!(studio.studio.as_option().unwrap().replacement.as_option().is_none());
    assert_eq!(studio.studio.as_option().unwrap().asset_id, new_asset);

    // Viewers hear of the switch on the video's topic; the owner's devices get the card.
    assert!(matches!(next_push(&mut viewers).await, Push::VideoReplaced(replaced) if replaced.video_id == video_id));
    assert!(pushes(owner_frames.drain(QUIET).await).iter().any(|push| matches!(push, Push::VideoUpdated(_))));

    // The old file stays a little while for players still on it, then goes.
    assert!(exists(&ctx, &old_asset).await);
    assert_eq!(replace::delete_retired(&ctx.app.core).await.unwrap(), 0);
    age_retired(&ctx, &video_id).await;
    assert_eq!(replace::delete_retired(&ctx.app.core).await.unwrap(), 1);
    assert!(!exists(&ctx, &old_asset).await);
    assert!(exists(&ctx, &new_asset).await);
}

#[tokio::test]
async fn only_the_owner_replaces_and_only_with_an_unused_upload_of_their_own() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let bobs_channel = ctx.channel(&bob, "bob").await;
    let video = ctx.public_video(&alice, &channel, "mine").await;
    let video_id = card(&video).id.clone();
    let other = ctx.public_video(&alice, &channel, "other").await;
    let alices_upload = ctx.video_upload(&alice).await;
    let bobs_upload = ctx.video_upload(&bob).await;

    let reason = |user: &TestUser, video_id: &str, asset_id: &str| {
        let request = ReplaceVideoFileRequest {
            video_id: video_id.to_owned(),
            asset_id: asset_id.to_owned(),
            ..Default::default()
        };
        let user = user.clone();
        let ctx = &ctx;
        async move { ctx.reason(VIDEOS, "ReplaceVideoFile", Some(&user), &request).await }
    };
    // Someone else's video reads as not there; someone else's upload too.
    assert_eq!(reason(&bob, &video_id, &bobs_upload).await, "VIDEO_NOT_FOUND");
    assert_eq!(reason(&alice, &video_id, &bobs_upload).await, "ASSET_NOT_FOUND");
    let request =
        ReplaceVideoFileRequest { video_id: video_id.clone(), asset_id: alices_upload.clone(), ..Default::default() };
    assert_eq!(ctx.reason(VIDEOS, "ReplaceVideoFile", None, &request).await, "SIGN_IN_REQUIRED");
    // An upload another video plays, or one of the wrong kind.
    let others_file = other.studio.as_option().unwrap().asset_id.clone();
    assert_eq!(reason(&alice, &video_id, &others_file).await, "ASSET_ALREADY_USED");
    let picture = ctx.image_upload(&alice, AssetPurpose::ASSET_PURPOSE_THUMBNAIL).await;
    assert_eq!(reason(&alice, &video_id, &picture).await, "ASSET_WRONG_PURPOSE");
    // The archive of a live stream keeps its file.
    let archive_asset = ctx.video_upload(&alice).await;
    let archive = videos::create_from_asset(
        &ctx.app.core,
        NewVideo {
            origin: VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE,
            origin_id: Some(Uuid::now_v7()),
            ..NewVideo::new(id(&channel.summary.id), id(&archive_asset), "archive")
        },
    )
    .await
    .unwrap();
    assert_eq!(reason(&alice, &archive.to_string(), &alices_upload).await, "VIDEO_NOT_REPLACEABLE");
    // Nothing changed for any of it.
    assert!(ctx.get_video(Some(&alice), &video_id).await.unwrap().studio.as_option().unwrap().replacement.is_unset());
    let _ = bobs_channel;

    // The upload pending for one video is not free for another.
    replace_file(&ctx, &alice, &video_id, &alices_upload).await.unwrap_or_else(|e| panic!("{e}"));
    assert_eq!(reason(&alice, &card(&other).id, &alices_upload).await, "ASSET_ALREADY_USED");
    let create = CreateVideoRequest {
        channel_id: channel.summary.id.clone(),
        asset_id: alices_upload.clone(),
        ..Default::default()
    };
    assert_eq!(ctx.reason(VIDEOS, "CreateVideo", Some(&alice), &create).await, "ASSET_ALREADY_USED");
}

#[tokio::test]
async fn two_videos_asking_for_the_same_upload_at_once_get_it_once() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let first = card(&ctx.public_video(&alice, &channel, "one").await).id.clone();
    let second = card(&ctx.public_video(&alice, &channel, "two").await).id.clone();
    let upload = processing_upload(&ctx, &alice).await;
    let (a, b) =
        tokio::join!(replace_file(&ctx, &alice, &first, &upload), replace_file(&ctx, &alice, &second, &upload));
    assert_eq!(usize::from(a.is_ok()) + usize::from(b.is_ok()), 1, "{a:?} {b:?}");
    let loser = a.err().or(b.err()).unwrap();
    assert_eq!(loser.reason, "ASSET_ALREADY_USED");
}

#[tokio::test]
async fn a_failed_replacement_leaves_the_old_file_playing_and_can_be_dropped() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "stays").await;
    let video_id = card(&video).id.clone();
    let old_hls = hls_of(&video);

    let broken = processing_upload(&ctx, &alice).await;
    replace_file(&ctx, &alice, &video_id, &broken).await.unwrap();
    fail(&ctx, &alice, &broken, "CORRUPT_MEDIA").await;

    let seen = ctx.get_video(Some(&bob), &video_id).await.unwrap();
    assert_eq!(hls_of(&seen), old_hls, "the old file still plays");
    assert!(seen.replaced_at.as_option().is_none());
    let studio = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    let replacement = studio.studio.as_option().unwrap().replacement.as_option().cloned().unwrap();
    assert_eq!(
        (replacement.processing, replacement.error.as_str()),
        (ProcessingState::PROCESSING_STATE_FAILED.into(), "CORRUPT_MEDIA")
    );
    // A late ready event of the failed upload changes nothing.
    asset_event(&ctx, &alice, &broken, "media.asset.ready", "").await;
    assert_eq!(hls_of(&ctx.get_video(Some(&bob), &video_id).await.unwrap()), old_hls);

    // Dropping it deletes the upload; dropping nothing says so.
    let request = CancelVideoReplacementRequest { video_id: video_id.clone(), ..Default::default() };
    let response: CancelVideoReplacementResponse =
        ctx.call(VIDEOS, "CancelVideoReplacement", Some(&alice), &request).await.unwrap();
    assert!(response.video.as_option().unwrap().studio.as_option().unwrap().replacement.is_unset());
    assert!(!exists(&ctx, &broken).await);
    assert_eq!(ctx.reason(VIDEOS, "CancelVideoReplacement", Some(&alice), &request).await, "REPLACEMENT_NOT_FOUND");
    assert_eq!(ctx.reason(VIDEOS, "CancelVideoReplacement", Some(&bob), &request).await, "VIDEO_NOT_FOUND");

    // A second try while one is pending replaces the pending upload, which goes.
    let first = processing_upload(&ctx, &alice).await;
    let second = processing_upload(&ctx, &alice).await;
    replace_file(&ctx, &alice, &video_id, &first).await.unwrap();
    replace_file(&ctx, &alice, &video_id, &second).await.unwrap();
    assert!(!exists(&ctx, &first).await);
    finish(&ctx, &alice, &first, 3.0).await; // a stale event of the dropped upload
    assert_eq!(hls_of(&ctx.get_video(Some(&bob), &video_id).await.unwrap()), old_hls);
}

#[tokio::test]
async fn a_video_with_nothing_playing_yet_takes_the_new_file_at_once() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let failed_upload = processing_upload(&ctx, &alice).await;
    let request = CreateVideoRequest {
        channel_id: channel.summary.id.clone(),
        asset_id: failed_upload.clone(),
        ..Default::default()
    };
    let draft = ctx.create_video(&alice, &request).await.unwrap();
    let video_id = card(&draft).id.clone();
    fail(&ctx, &alice, &failed_upload, "CORRUPT_MEDIA").await;
    assert_eq!(
        card(&ctx.get_video(Some(&alice), &video_id).await.unwrap()).processing,
        ProcessingState::PROCESSING_STATE_FAILED
    );

    let fresh = processing_upload(&ctx, &alice).await;
    let video = replace_file(&ctx, &alice, &video_id, &fresh).await.unwrap();
    assert_eq!(card(&video).processing, ProcessingState::PROCESSING_STATE_PROCESSING);
    assert_eq!(video.studio.as_option().unwrap().asset_id, fresh);
    assert!(video.studio.as_option().unwrap().replacement.is_unset());
    assert!(!exists(&ctx, &failed_upload).await);
    finish(&ctx, &alice, &fresh, 8.0).await;
    let ready = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    assert_eq!(card(&ready).processing, ProcessingState::PROCESSING_STATE_READY);
    assert!(ready.replaced_at.as_option().is_none(), "nobody saw the earlier file");
}

#[tokio::test]
async fn deleting_a_video_deletes_every_file_it_holds() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "gone").await;
    let video_id = card(&video).id.clone();
    let first = video.studio.as_option().unwrap().asset_id.clone();
    let second = processing_upload(&ctx, &alice).await;
    replace_file(&ctx, &alice, &video_id, &second).await.unwrap();
    finish(&ctx, &alice, &second, 5.0).await;
    let pending = processing_upload(&ctx, &alice).await;
    replace_file(&ctx, &alice, &video_id, &pending).await.unwrap();

    let request = DeleteVideoRequest { video_id: video_id.clone(), ..Default::default() };
    let _: DeleteVideoResponse = ctx.call(VIDEOS, "DeleteVideo", Some(&alice), &request).await.unwrap();
    for asset in [&first, &second, &pending] {
        assert!(!exists(&ctx, asset).await, "{asset} should be deleted");
    }
}

#[tokio::test]
async fn a_reported_video_keeps_the_file_it_had_for_moderators() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "reported").await;
    let video_id = card(&video).id.clone();
    let reported_file = video.studio.as_option().unwrap().asset_id.clone();
    let kind = SubjectType::SUBJECT_TYPE_VIDEO;
    let reported = Reported::new(&ctx.app.core, kind, id(&video_id), &[id(&reported_file)]).await;

    let new_file = processing_upload(&ctx, &alice).await;
    replace_file(&ctx, &alice, &video_id, &new_file).await.unwrap();
    finish(&ctx, &alice, &new_file, 5.0).await;
    replace::delete_retired(&ctx.app.core).await.unwrap();
    assert!(reported.is_public().await, "whoever was watching has the old file playing for ten minutes");
    // Reported now, the video is reported with the file it played a moment ago.
    let later = Reported::new(&ctx.app.core, kind, id(&video_id), &[id(&reported_file), id(&new_file)]).await;
    age_retired(&ctx, &video_id).await;
    replace::delete_retired(&ctx.app.core).await.unwrap();
    assert!(exists(&ctx, &reported_file).await, "the case still holds what was reported");
    assert!(!reported.is_public().await && later.is_public().await, "only the new file is anyone's to watch");
    let request = DeleteVideoRequest { video_id: video_id.clone(), ..Default::default() };
    let _: DeleteVideoResponse = ctx.call(VIDEOS, "DeleteVideo", Some(&alice), &request).await.unwrap();
    // One case may let go of the old file while the other still has it.
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    tokuly_media::assets::detach_holder(&mut conn, reported.case()).await.unwrap();
    drop(conn);
    later.is_only_the_cases().await;
}

#[tokio::test]
async fn a_video_deleted_by_its_owner_is_only_there_for_its_case() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "deleted").await;
    let video_id = card(&video).id.clone();
    let file = id(&video.studio.as_option().unwrap().asset_id);
    let thumbnail = ctx.image_upload(&alice, AssetPurpose::ASSET_PURPOSE_THUMBNAIL).await;
    let request = UpdateVideoRequest {
        video_id: video_id.clone(),
        thumbnail_asset_id: Some(thumbnail.clone()),
        ..Default::default()
    };
    let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &request).await.unwrap();
    let uploads = [file, id(&thumbnail)];
    let reported = Reported::new(&ctx.app.core, SubjectType::SUBJECT_TYPE_VIDEO, id(&video_id), &uploads).await;
    let request = DeleteVideoRequest { video_id, ..Default::default() };
    let _: DeleteVideoResponse = ctx.call(VIDEOS, "DeleteVideo", Some(&alice), &request).await.unwrap();
    reported.is_only_the_cases().await;
}

#[tokio::test]
async fn replacements_are_bounded_per_day() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video_id = card(&ctx.public_video(&alice, &channel, "often").await).id.clone();
    ctx.app.core.cache.set_rate_limits(true);
    for _ in 0..replace::REPLACEMENTS_PER_DAY {
        let upload = processing_upload(&ctx, &alice).await;
        replace_file(&ctx, &alice, &video_id, &upload).await.unwrap();
    }
    let upload = processing_upload(&ctx, &alice).await;
    let request = ReplaceVideoFileRequest { video_id, asset_id: upload, ..Default::default() };
    assert_eq!(ctx.reason(VIDEOS, "ReplaceVideoFile", Some(&alice), &request).await, "RATE_LIMITED");
}
