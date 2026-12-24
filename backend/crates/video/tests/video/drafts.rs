//! Whom the uploads of a video are shown to while it is a draft: nobody else, whatever its visibility says.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, media::AssetPurpose, video::*};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn file_of(video: &Video) -> Uuid {
    id(&video.studio.as_option().unwrap().asset_id)
}

/// Who `asset` is shown to by the video: `true` for everyone.
async fn open(ctx: &Ctx, asset: Uuid) -> bool {
    sqlx::query_scalar("SELECT open FROM media_asset_holders WHERE asset_id = $1 AND holder LIKE 'video:%'")
        .bind(asset)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

async fn unpublish(ctx: &Ctx, owner: &TestUser, video_id: &str) {
    let request = UnpublishVideoRequest { video_id: video_id.into(), ..Default::default() };
    let _: UnpublishVideoResponse = ctx.call(VIDEOS, "UnpublishVideo", Some(owner), &request).await.unwrap();
}

/// The check found something that is not for everyone.
async fn score(ctx: &Ctx, asset: Uuid) {
    sqlx::query("INSERT INTO media_screenings (asset_id, verdict) VALUES ($1, 2)")
        .bind(asset)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_video_taken_back_to_a_draft_is_at_none_of_the_addresses_everyone_had() {
    let ctx = start().await;
    let (alice, viewer) = (ctx.app.user("alice").await, ctx.app.user("viewer").await);
    let channel = ctx.channel(&alice, "ch").await;
    let thumbnail = ctx.image_upload(&alice, AssetPurpose::ASSET_PURPOSE_THUMBNAIL).await;
    let video = ctx
        .published_with(&alice, &channel, "for everyone", Visibility::VISIBILITY_PUBLIC, |request| {
            request.thumbnail_asset_id = thumbnail.clone();
        })
        .await;
    let video_id = card(&video).id.clone();
    let retired = file_of(&video);
    // Its file was replaced a moment ago: whoever watches still plays the old one.
    let request = ReplaceVideoFileRequest {
        video_id: video_id.clone(),
        asset_id: ctx.video_upload(&alice).await,
        ..Default::default()
    };
    let _: ReplaceVideoFileResponse = ctx.call(VIDEOS, "ReplaceVideoFile", Some(&alice), &request).await.unwrap();
    let file = file_of(&ctx.get_video(Some(&alice), &video_id).await.unwrap());
    assert_ne!(file, retired);

    let public = tokuly_media::testing::Narrowed::new(&ctx.app.core, &[file, retired, id(&thumbnail)]).await;
    unpublish(&ctx, &alice, &video_id).await;
    public.moved().await;
    let mine = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    assert!(public.is_seen_anew_in(&mine).await > 0);
    assert_eq!(ctx.get_video(Some(&viewer), &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");

    // Published again, everyone gets the new addresses.
    ctx.publish(&alice, &video_id).await;
    assert!(open(&ctx, file).await && open(&ctx, id(&thumbnail)).await);
    let seen = ctx.get_video(Some(&viewer), &video_id).await.unwrap();
    assert!(public.is_seen_anew_in(&seen).await > 0);
}

#[tokio::test]
async fn a_draft_shows_its_uploads_to_nobody_whatever_is_changed_about_it() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let draft = ctx.draft_with(&alice, &channel, "soon", |r| r.visibility = Visibility::VISIBILITY_PUBLIC.into()).await;
    let video_id = card(&draft).id.clone();
    assert!(!open(&ctx, file_of(&draft)).await);

    let picture = ctx.image_upload(&alice, AssetPurpose::ASSET_PURPOSE_THUMBNAIL).await;
    let request = UpdateVideoRequest {
        video_id: video_id.clone(),
        visibility: Some(Visibility::VISIBILITY_UNLISTED.into()),
        thumbnail_asset_id: Some(picture.clone()),
        ..Default::default()
    };
    let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &request).await.unwrap();
    let request = ReplaceVideoFileRequest {
        video_id: video_id.clone(),
        asset_id: ctx.video_upload(&alice).await,
        ..Default::default()
    };
    let _: ReplaceVideoFileResponse = ctx.call(VIDEOS, "ReplaceVideoFile", Some(&alice), &request).await.unwrap();
    let file = file_of(&ctx.get_video(Some(&alice), &video_id).await.unwrap());
    assert!(!open(&ctx, file).await && !open(&ctx, id(&picture)).await);

    ctx.publish(&alice, &video_id).await;
    assert!(open(&ctx, file).await && open(&ctx, id(&picture)).await);
}

#[tokio::test]
async fn what_the_check_found_stops_the_publication_and_not_the_draft() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let found = ctx.video_upload(&alice).await;
    score(&ctx, id(&found)).await;
    let draft = ctx
        .draft_with(&alice, &channel, "checked", |request| {
            request.asset_id = found.clone();
            request.visibility = Visibility::VISIBILITY_PUBLIC.into();
        })
        .await;
    let video_id = card(&draft).id.clone();
    let publish = |publish_at: Option<chrono::Duration>| PublishVideoRequest {
        video_id: video_id.clone(),
        publish_at: publish_at
            .map(|after| tokuly_proto::Timestamp::from(chrono::Utc::now() + after))
            .map_or_else(Default::default, buffa::MessageField::some),
        ..Default::default()
    };
    // At once, and for later: whoever asks is told now, not nobody when its time comes.
    for request in [publish(None), publish(Some(chrono::Duration::hours(2)))] {
        assert_eq!(ctx.reason(VIDEOS, "PublishVideo", Some(&alice), &request).await, "ASSET_BEING_CHECKED");
    }
    let still = ctx.get_video(Some(&alice), &video_id).await.unwrap();
    assert_eq!(card(&still).status, VideoStatus::VIDEO_STATUS_DRAFT);
    assert!(!open(&ctx, id(&found)).await);

    // For chosen people a score alone stops nothing.
    let friends = PublishVideoRequest { visibility: Some(Visibility::VISIBILITY_FRIENDS.into()), ..publish(None) };
    let _: PublishVideoResponse = ctx.call(VIDEOS, "PublishVideo", Some(&alice), &friends).await.unwrap();
}

#[tokio::test]
async fn a_scheduled_video_passed_the_gate_when_it_was_scheduled() {
    let ctx = start().await;
    let (alice, viewer) = (ctx.app.user("alice").await, ctx.app.user("viewer").await);
    let channel = ctx.channel(&alice, "ch").await;
    let draft =
        ctx.draft_with(&alice, &channel, "later", |r| r.visibility = Visibility::VISIBILITY_PUBLIC.into()).await;
    let video_id = card(&draft).id.clone();
    let schedule = PublishVideoRequest {
        video_id: video_id.clone(),
        publish_at: buffa::MessageField::some(tokuly_proto::Timestamp::from(
            chrono::Utc::now() + chrono::Duration::hours(2),
        )),
        ..Default::default()
    };
    let _: PublishVideoResponse = ctx.call(VIDEOS, "PublishVideo", Some(&alice), &schedule).await.unwrap();
    assert!(open(&ctx, file_of(&draft)).await);

    // Cancelled, it is a draft like any other.
    unpublish(&ctx, &alice, &video_id).await;
    assert!(!open(&ctx, file_of(&draft)).await);

    let _: PublishVideoResponse = ctx.call(VIDEOS, "PublishVideo", Some(&alice), &schedule).await.unwrap();
    sqlx::query("UPDATE videos SET scheduled_at = now() - interval '1 second' WHERE id = $1")
        .bind(id(&video_id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(tokuly_video::videos::publish_due(&ctx.app.core).await.unwrap() >= 1);
    assert!(open(&ctx, file_of(&draft)).await);
    ctx.get_video(Some(&viewer), &video_id).await.unwrap();
}

/// Migration 0811, on a draft as it was before: shown to everyone.
#[tokio::test]
async fn drafts_from_before_leave_the_addresses_everyone_had() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let live = ctx.public_video(&alice, &channel, "live").await;
    let taken_back = ctx.public_video(&alice, &channel, "taken back").await;
    sqlx::query("UPDATE videos SET status = 1 WHERE id = $1")
        .bind(id(&card(&taken_back).id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let stays = tokuly_media::testing::Narrowed::new(&ctx.app.core, &[file_of(&live)]).await;
    let leaves = tokuly_media::testing::Narrowed::new(&ctx.app.core, &[file_of(&taken_back)]).await;

    sqlx::raw_sql(include_str!("../../../../migrations/0811_video_draft_uploads.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    stays.work().await;
    assert!(stays.is_public().await);
    leaves.moved().await;
}
