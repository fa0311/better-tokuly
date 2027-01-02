//! Whom the uploads of a video are shown to while it is a draft: nobody else, whatever its visibility says.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, media::AssetPurpose, video::*};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn file_of(video: &Video) -> Uuid {
    id(&video.studio.as_option().unwrap().asset_id)
}

/// Held by a test that runs a migration's file, from before it lays its rows out: the file takes every draft of the
/// database, which the tests of this module share.
static MIGRATING: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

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
    let _turn = MIGRATING.lock().await;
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

/// The same migration on every other shape a draft had: what has an address leaves it, what has none or is
/// gone does not, and every upload is still held.
#[tokio::test]
async fn drafts_of_every_kind_are_carried_over() {
    let _turn = MIGRATING.lock().await;
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let mut files = Vec::new();
    for (name, visibility) in [
        ("never published", Visibility::VISIBILITY_PUBLIC),
        ("for nobody", Visibility::VISIBILITY_PRIVATE),
        ("being encoded", Visibility::VISIBILITY_PUBLIC),
        ("upload deleted", Visibility::VISIBILITY_PUBLIC),
        ("scheduled", Visibility::VISIBILITY_PUBLIC),
    ] {
        let draft = ctx.draft_with(&alice, &channel, name, |request| request.visibility = visibility.into()).await;
        let open = visibility == Visibility::VISIBILITY_PUBLIC;
        sqlx::query("UPDATE media_asset_holders SET open = $2 WHERE asset_id = $1")
            .bind(file_of(&draft))
            .bind(open)
            .execute(db)
            .await
            .unwrap();
        files.push(file_of(&draft));
    }
    for (change, file) in [
        ("UPDATE media_assets SET status = 2, url = '' WHERE id = $1", files[2]),
        ("UPDATE media_assets SET deleted_at = now() WHERE id = $1", files[3]),
        ("UPDATE videos SET status = 2, scheduled_at = now() + interval '1 day' WHERE asset_id = $1", files[4]),
    ] {
        sqlx::query(change).bind(file).execute(db).await.unwrap();
    }

    let migration = include_str!("../../../../migrations/0811_video_draft_uploads.sql");
    sqlx::raw_sql(migration).execute(db).await.unwrap();
    let mut after = Vec::new();
    for file in files {
        let moves: bool =
            sqlx::query_scalar("SELECT next_place IS NOT NULL OR place <> '' FROM media_assets WHERE id = $1")
                .bind(file)
                .fetch_one(db)
                .await
                .unwrap();
        after.push((open(&ctx, file).await, moves));
    }
    assert_eq!(after, [(false, true), (false, false), (false, false), (false, false), (true, false)]);
}

/// The scheduler has listed a video as due while its owner is taking it back, or putting it off: what the owner
/// decided stands.
#[tokio::test]
async fn a_schedule_changed_at_the_last_moment_publishes_nothing() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (alice, viewer) = (ctx.app.user("alice").await, ctx.app.user("viewer").await);
    let channel = ctx.channel(&alice, "ch").await;
    for (change, status) in [
        ("UPDATE videos SET status = 1, scheduled_at = NULL WHERE id = $1", VideoStatus::VIDEO_STATUS_DRAFT),
        (
            "UPDATE videos SET scheduled_at = now() + interval '1 day' WHERE id = $1",
            VideoStatus::VIDEO_STATUS_SCHEDULED,
        ),
    ] {
        let draft =
            ctx.draft_with(&alice, &channel, "later", |r| r.visibility = Visibility::VISIBILITY_PUBLIC.into()).await;
        let video_id = card(&draft).id.clone();
        sqlx::query("UPDATE videos SET status = 2, scheduled_at = now() - interval '1 second' WHERE id = $1")
            .bind(id(&video_id))
            .execute(db)
            .await
            .unwrap();
        let mut owner = db.begin().await.unwrap();
        sqlx::query(change).bind(id(&video_id)).execute(&mut *owner).await.unwrap();
        let core = ctx.app.core.clone();
        let scheduler = tokio::spawn(async move { tokuly_video::videos::publish_due(&core).await });
        // It lists the video as it was, and waits for the owner.
        tokio::time::sleep(std::time::Duration::from_millis(700)).await;
        owner.commit().await.unwrap();
        scheduler.await.unwrap().unwrap();

        assert_eq!(card(&ctx.get_video(Some(&alice), &video_id).await.unwrap()).status, status);
        assert_eq!(ctx.get_video(Some(&viewer), &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");
    }
}

/// Published and taken back at the same moment: whichever comes last, the uploads are shown to whom the video is.
#[tokio::test]
async fn published_and_taken_back_at_once_the_uploads_follow_the_video() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let draft = ctx.draft_with(&alice, &channel, "both", |r| r.visibility = Visibility::VISIBILITY_PUBLIC.into()).await;
    let video_id = card(&draft).id.clone();
    for _ in 0..6 {
        let publish = PublishVideoRequest { video_id: video_id.clone(), ..Default::default() };
        let (published, ()) = tokio::join!(
            ctx.call::<_, PublishVideoResponse>(VIDEOS, "PublishVideo", Some(&alice), &publish),
            unpublish(&ctx, &alice, &video_id),
        );
        published.unwrap();
        let now = ctx.get_video(Some(&alice), &video_id).await.unwrap();
        let live = card(&now).status == VideoStatus::VIDEO_STATUS_PUBLISHED;
        assert_eq!(open(&ctx, file_of(&draft)).await, live);
    }
}

/// A new file takes the place of the one everyone had while that one is still being moved: the subtitles, which
/// belong to the video, leave their address all the same.
#[tokio::test]
async fn the_subtitles_of_a_draft_move_also_when_its_file_was_just_replaced() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "with subtitles").await;
    let video_id = card(&video).id.clone();
    let add = AddSubtitleRequest {
        video_id: video_id.clone(),
        language: "ja".into(),
        source: Some(add_subtitle_request::Source::Content("WEBVTT\n\n00:01.000 --> 00:02.000\nこんにちは\n".into())),
        ..Default::default()
    };
    let _: AddSubtitleResponse = ctx.call(VIDEOS, "AddSubtitle", Some(&alice), &add).await.unwrap();
    let address = async || ctx.get_video(Some(&alice), &video_id).await.unwrap().subtitles[0].url.clone();
    let before = address().await;

    let file = file_of(&video);
    let public = tokuly_media::testing::Narrowed::new(&ctx.app.core, &[file]).await;
    unpublish(&ctx, &alice, &video_id).await;
    let request = ReplaceVideoFileRequest {
        video_id: video_id.clone(),
        asset_id: ctx.video_upload(&alice).await,
        ..Default::default()
    };
    let _: ReplaceVideoFileResponse = ctx.call(VIDEOS, "ReplaceVideoFile", Some(&alice), &request).await.unwrap();
    public.moved().await;
    let told = ctx.app.events("media.asset.put_away").await;
    let told = told.into_iter().find(|event| event.data["asset_id"] == file.to_string()).expect("the file was moved");
    ctx.video.handle_event(told).await.unwrap();
    assert_ne!(address().await, before);
}
