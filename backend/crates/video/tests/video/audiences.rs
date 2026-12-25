//! The social graph's audiences on videos: followers, close friends,
//! circles, and the open videos of locked accounts.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, video::*};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// Search documents written for `id`, oldest first (`None` = removed).
async fn search_docs(ctx: &Ctx, id: &str) -> Vec<Option<serde_json::Value>> {
    ctx.app
        .events("search.changed")
        .await
        .into_iter()
        .filter(|event| event.data["id"] == id)
        .map(|event| Some(event.data["doc"].clone()).filter(|doc| !doc.is_null()))
        .collect()
}

async fn channel_titles(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> Vec<String> {
    let request = ListChannelVideosRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let listed: ListChannelVideosResponse = ctx.call(CHANNELS, "ListChannelVideos", viewer, &request).await.unwrap();
    listed.videos.iter().map(|video| video.title.clone()).collect()
}

async fn batch_titles(ctx: &Ctx, viewer: Option<&TestUser>, ids: &[String]) -> Vec<String> {
    let request = BatchGetVideosRequest { video_ids: ids.to_vec(), ..Default::default() };
    let batch: BatchGetVideosResponse = ctx.call(VIDEOS, "BatchGetVideos", viewer, &request).await.unwrap();
    batch.videos.iter().map(|video| video.title.clone()).collect()
}

#[tokio::test]
async fn followers_close_friends_and_circles_watch_what_is_shared_with_them() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let follower = ctx.app.user("follower").await;
    let friend = ctx.app.user("friend").await;
    let close = ctx.app.user("close").await;
    let member = ctx.app.user("member").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.follow(&follower, &alice).await;
    ctx.befriend(&alice, &friend).await;
    ctx.follow(&close, &alice).await;
    ctx.follow(&member, &alice).await;
    let close_friends = ctx.close_friends_circle(&alice).await;
    ctx.add_to_circle(&alice, &close_friends, &[&close]).await;
    let circle = ctx.circle(&alice, "部活", &[&member]).await;
    let channel = ctx.channel(&alice, "ch").await;

    use Visibility::*;
    let followers = ctx.published(&alice, &channel, "followers", VISIBILITY_FOLLOWERS).await;
    let close_only = ctx.published(&alice, &channel, "close", VISIBILITY_CLOSE_FRIENDS).await;
    let circled = ctx
        .published_with(&alice, &channel, "circle", VISIBILITY_CIRCLE, |request| request.circle_id = circle.clone())
        .await;
    let ids: Vec<String> = [&followers, &close_only, &circled].iter().map(|video| card(video).id.clone()).collect();

    let viewers: [(&str, Option<&TestUser>, [bool; 3]); 7] = [
        ("anonymous", None, [false, false, false]),
        ("stranger", Some(&stranger), [false, false, false]),
        ("follower", Some(&follower), [true, false, false]),
        ("friend", Some(&friend), [true, false, false]),
        ("close friend", Some(&close), [true, true, false]),
        ("circle member", Some(&member), [true, false, true]),
        ("owner", Some(&alice), [true, true, true]),
    ];
    for (name, viewer, expected) in viewers {
        let mut can_open = Vec::new();
        for (video_id, expected) in ids.iter().zip(expected) {
            let result = ctx.get_video(viewer, video_id).await;
            assert_eq!(result.is_ok(), expected, "{name} opening {video_id}");
            if let Ok(video) = result {
                can_open.push(card(&video).title.clone());
            }
        }
        // The SQL of the batch lookup and of the channel page agree with the single lookup.
        assert_eq!(batch_titles(&ctx, viewer, &ids).await, can_open, "{name}: batch");
        let mut listed = channel_titles(&ctx, viewer, &channel).await;
        listed.reverse();
        assert_eq!(listed, can_open, "{name}: channel page");
    }
    // Members never learn about the circle: the video reads as FOLLOWERS to them.
    let seen = ctx.get_video(Some(&member), &ids[2]).await.unwrap();
    assert_eq!(card(&seen).visibility, VISIBILITY_FOLLOWERS);
    let own = ctx.get_video(Some(&alice), &ids[2]).await.unwrap();
    assert_eq!(card(&own).visibility, VISIBILITY_CIRCLE);
    assert_eq!(own.studio.circle_id, circle);
    let close_seen = ctx.get_video(Some(&close), &ids[1]).await.unwrap();
    assert_eq!(card(&close_seen).visibility, VISIBILITY_CLOSE_FRIENDS, "the close-friends mark");

    // A circle must be one of the owner's.
    let other = ctx.circle(&stranger, "よそ", &[]).await;
    let request = CreateVideoRequest {
        channel_id: channel.summary.id.clone(),
        asset_id: ctx.video_upload(&alice).await,
        visibility: VISIBILITY_CIRCLE.into(),
        circle_id: other,
        ..Default::default()
    };
    assert_eq!(ctx.reason(VIDEOS, "CreateVideo", Some(&alice), &request).await, "CIRCLE_NOT_FOUND");
    let request = CreateVideoRequest { circle_id: String::new(), asset_id: ctx.video_upload(&alice).await, ..request };
    assert_eq!(ctx.reason(VIDEOS, "CreateVideo", Some(&alice), &request).await, "CIRCLE_REQUIRED");
    // Nothing shared with an audience is in search.
    for video_id in &ids {
        assert!(search_docs(&ctx, video_id).await.iter().all(Option::is_none), "{video_id} is not searchable");
    }
}

#[tokio::test]
async fn narrowing_a_video_names_who_may_still_watch_it() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let friend = ctx.app.user("friend").await;
    let follower = ctx.app.user("follower").await;
    ctx.befriend(&alice, &friend).await;
    ctx.follow(&follower, &alice).await;
    let channel = ctx.channel(&alice, "ch").await;
    let video = ctx.public_video(&alice, &channel, "みんなへ").await;
    let video_id = card(&video).id.clone();
    let change = |visibility: Visibility| UpdateVideoRequest {
        video_id: video_id.clone(),
        visibility: Some(visibility.into()),
        ..Default::default()
    };
    for visibility in [Visibility::VISIBILITY_FOLLOWERS, Visibility::VISIBILITY_FRIENDS, Visibility::VISIBILITY_PUBLIC]
    {
        let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &change(visibility)).await.unwrap();
    }
    let events = ctx.app.events_by("video.video.visibility_changed", alice.id).await;
    let seen: Vec<(i64, serde_json::Value)> = events
        .iter()
        .map(|event| (event.data["visibility"].as_i64().unwrap(), event.data["visible_to"].clone()))
        .collect();
    let mut tied = vec![friend.id.to_string(), follower.id.to_string()];
    tied.sort();
    assert_eq!(
        seen,
        vec![
            (6, serde_json::json!(tied)),
            (4, serde_json::json!([friend.id.to_string()])),
            (1, serde_json::Value::Null),
        ]
    );
    assert!(events.iter().all(|event| event.data["changed_at"].is_string()));
}

/// What a viewer can tell about a locked account's channel from outside.
async fn what_one_learns(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> serde_json::Value {
    let page = ctx.get_channel(viewer, &channel.summary.id).await.unwrap();
    let subscribers = page.summary.as_option().map(|summary| summary.subscriber_count).unwrap_or_default();
    let request = ListChannelPlaylistsRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let playlists: ListChannelPlaylistsResponse =
        ctx.call(PLAYLISTS, "ListChannelPlaylists", viewer, &request).await.unwrap();
    serde_json::json!({
        "video_count": page.video_count,
        "view_count": page.view_count,
        "trailer": page.trailer_video_id,
        "subscribers": subscribers,
        "videos": channel_titles(ctx, viewer, channel).await,
        "playlists": playlists.playlists.len(),
    })
}

#[tokio::test]
async fn a_stranger_learns_nothing_from_a_locked_accounts_channel() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let follower = ctx.app.user("follower").await;
    // Two worlds: a locked account that published, and an empty channel.
    let (posted, silent) = (ctx.app.user("posted").await, ctx.app.user("silent").await);
    let mut channels = Vec::new();
    // The other world is an account that is not locked and has a channel
    // with nothing on it.
    for world in [&posted, &silent] {
        ctx.follow(&follower, world).await;
        if world.id == posted.id {
            ctx.set_locked(world, true).await;
        }
        channels.push(ctx.channel(world, "鍵チャンネル").await);
    }
    let channel = &channels[0];
    let public = ctx.public_video(&posted, channel, "鍵アカの動画").await;
    let unlisted = ctx.published(&posted, channel, "リンク限定", Visibility::VISIBILITY_UNLISTED).await;
    let video_id = card(&public).id.clone();
    ctx.rate(&posted, &video_id, Rating::RATING_LIKE).await;
    let request = UpdateChannelRequest {
        channel_id: channel.summary.id.clone(),
        trailer_video_id: Some(video_id.clone()),
        ..Default::default()
    };
    let _: UpdateChannelResponse = ctx.call(CHANNELS, "UpdateChannel", Some(&posted), &request).await.unwrap();
    let playlist = CreatePlaylistRequest {
        title: "鍵リスト".into(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        channel_id: channel.summary.id.clone(),
        video_id: video_id.clone(),
        ..Default::default()
    };
    let created: CreatePlaylistResponse =
        ctx.call(PLAYLISTS, "CreatePlaylist", Some(&posted), &playlist).await.unwrap();
    // A stranger subscribed to both channels.
    for world in &channels {
        ctx.subscribe(&stranger, &world.summary.id, NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    }
    assert_eq!(card(&public).visibility, Visibility::VISIBILITY_PUBLIC, "still shared publicly");

    for viewer in [Some(&stranger), None] {
        let seen = what_one_learns(&ctx, viewer, &channels[0]).await;
        let other = what_one_learns(&ctx, viewer, &channels[1]).await;
        assert_eq!(seen, other, "the two worlds look the same from outside");
        for video in [&public, &unlisted] {
            assert_eq!(ctx.get_video(viewer, &card(video).id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");
        }
        let request = GetPlaylistRequest { playlist_id: created.playlist.id.clone(), ..Default::default() };
        let error = ctx.call::<_, GetPlaylistResponse>(PLAYLISTS, "GetPlaylist", viewer, &request).await.unwrap_err();
        assert_eq!(error.reason, "PLAYLIST_NOT_FOUND");
    }
    let subscriptions: GetSubscriptionsFeedResponse = ctx
        .call(FEEDS, "GetSubscriptionsFeed", Some(&stranger), &GetSubscriptionsFeedRequest::default())
        .await
        .unwrap();
    assert!(subscriptions.videos.iter().all(|video| video.id != video_id), "not in a stranger's subscriptions");
    assert!(search_docs(&ctx, &video_id).await.iter().all(Option::is_none), "nothing in search");
    // Followers see it all.
    let page = what_one_learns(&ctx, Some(&follower), channel).await;
    assert_eq!(page["videos"], serde_json::json!(["鍵アカの動画"]));
    assert_eq!(page["trailer"], card(&public).short_id);
    assert!(ctx.get_video(Some(&follower), &card(&unlisted).id).await.is_ok());
}

#[tokio::test]
async fn locking_an_account_applies_at_the_next_read_and_withdraws_what_was_open() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let follower = ctx.app.user("follower").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.follow(&follower, &alice).await;
    let channel = ctx.channel(&alice, "ch").await;
    ctx.subscribe(&follower, &channel.summary.id, NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    ctx.subscribe(&stranger, &channel.summary.id, NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    let video = ctx.public_video(&alice, &channel, "公開動画").await;
    let video_id = card(&video).id.clone();
    assert!(ctx.get_video(Some(&stranger), &video_id).await.is_ok());

    ctx.set_locked(&alice, true).await;
    // Before this domain hears of the lock, reads ask the social domain.
    assert_eq!(ctx.get_video(Some(&stranger), &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");
    assert_eq!(ctx.get_video(None, &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");
    assert!(channel_titles(&ctx, Some(&stranger), &channel).await.is_empty());
    assert!(batch_titles(&ctx, None, std::slice::from_ref(&video_id)).await.is_empty());
    assert!(ctx.get_video(Some(&follower), &video_id).await.is_ok());

    ctx.deliver_lock_change(&alice).await;
    let events = ctx.app.events_by("video.video.visibility_changed", alice.id).await;
    let last = events.last().expect("the lock changes the video's reach");
    assert_eq!(last.data["video_id"], video_id);
    assert_eq!(last.data["visibility"], 6, "a locked account's public video reaches followers");
    assert_eq!(last.data["visible_to"], serde_json::json!([follower.id.to_string()]), "subscribers who follow");
    assert!(search_docs(&ctx, &video_id).await.last().unwrap().is_none(), "out of search");
    // Delivering it again changes nothing.
    ctx.deliver_lock_change(&alice).await;
    assert_eq!(ctx.app.events_by("video.video.visibility_changed", alice.id).await.len(), events.len());

    // Unlocking opens the video once this domain hears of it (being late
    // here hides something for a moment; it never shows too much).
    ctx.set_locked(&alice, false).await;
    ctx.deliver_lock_change(&alice).await;
    assert!(ctx.get_video(Some(&stranger), &video_id).await.is_ok(), "unlocked: open again");
    let events = ctx.app.events_by("video.video.visibility_changed", alice.id).await;
    let last = events.last().unwrap();
    assert_eq!((last.data["visibility"].as_i64(), last.data["visible_to"].is_null()), (Some(1), true));
    assert!(search_docs(&ctx, &video_id).await.last().unwrap().is_some(), "back in search");
}

#[tokio::test]
async fn passes_of_one_lock_running_at_once_change_each_video_once() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    for title in ["一本目", "二本目", "三本目"] {
        ctx.public_video(&alice, &channel, title).await;
    }
    ctx.set_locked(&alice, true).await;
    let pass = || ctx.video.sync_owner_lock(alice.id);
    let (a, b, c, d) = tokio::join!(pass(), pass(), pass(), pass());
    let changed: u64 = [a, b, c, d].into_iter().map(|pass| pass.expect("a pass")).sum();
    assert_eq!(changed, 3, "each video changes once, whichever pass gets it");
    assert_eq!(ctx.app.events_by("video.video.visibility_changed", alice.id).await.len(), 3);
}

#[tokio::test]
async fn a_lock_never_widens_a_video_that_was_announced_to_nobody() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let public = ctx.public_video(&alice, &channel, "公開").await;
    let unlisted = ctx.published(&alice, &channel, "限定", Visibility::VISIBILITY_UNLISTED).await;
    let no_feed = ctx.published(&alice, &channel, "フィード外", Visibility::VISIBILITY_NO_FEED).await;
    ctx.set_locked(&alice, true).await;
    ctx.deliver_lock_change(&alice).await;
    let events = ctx.app.events_by("video.video.visibility_changed", alice.id).await;
    let visibility_of = |video: &Video| {
        events
            .iter()
            .find(|event| event.data["video_id"] == card(video).id)
            .map(|event| event.data["visibility"].clone())
    };
    // The feed shows the owner's entries to friends for 6 (followers); an
    // unlisted or no-feed video's entry stays the owner's own.
    assert_eq!(visibility_of(&public), Some(serde_json::json!(6)));
    assert_eq!(visibility_of(&unlisted), Some(serde_json::json!(3)));
    assert_eq!(visibility_of(&no_feed), Some(serde_json::json!(2)));
}

/// Subscribing is not following: a video for followers reaches the
/// subscriptions feed of a subscriber who follows, and of no other.
#[tokio::test]
async fn a_followers_video_is_not_in_the_feed_of_someone_who_only_subscribed() {
    let ctx = start().await;
    let (alice, subscriber, follower) =
        (ctx.app.user("alice").await, ctx.app.user("subscriber").await, ctx.app.user("follower").await);
    let channel = ctx.channel(&alice, "ch").await;
    ctx.follow(&follower, &alice).await;
    for user in [&subscriber, &follower] {
        ctx.subscribe(user, &channel.summary.id, NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    }
    let video = ctx.published(&alice, &channel, "はじめまして", Visibility::VISIBILITY_FOLLOWERS).await;
    for (viewer, shown) in [(&subscriber, false), (&follower, true)] {
        let feed: GetSubscriptionsFeedResponse = ctx
            .call(FEEDS, "GetSubscriptionsFeed", Some(viewer), &GetSubscriptionsFeedRequest::default())
            .await
            .unwrap();
        assert_eq!(feed.videos.iter().any(|entry| entry.id == card(&video).id), shown, "{}", viewer.handle);
    }
}

#[tokio::test]
async fn a_video_narrowed_to_friends_is_at_none_of_the_addresses_everyone_had() {
    use tokuly_core::storage::Bucket;
    use tokuly_proto::media::AssetPurpose;
    let ctx = start().await;
    let (alice, friend) = (ctx.app.user("alice").await, ctx.app.user("friend").await);
    let stranger = ctx.app.user("stranger").await;
    ctx.befriend(&alice, &friend).await;
    let channel = ctx.channel(&alice, "ch").await;
    let thumbnail = ctx.image_upload(&alice, AssetPurpose::ASSET_PURPOSE_THUMBNAIL).await;
    let video = ctx
        .published_with(&alice, &channel, "for everyone", Visibility::VISIBILITY_PUBLIC, |request| {
            request.thumbnail_asset_id = thumbnail.clone();
        })
        .await;
    let video_id = card(&video).id.clone();
    let file = id(&video.studio.as_option().unwrap().asset_id);
    let add = AddSubtitleRequest {
        video_id: video_id.clone(),
        language: "ja".into(),
        source: Some(add_subtitle_request::Source::Content("WEBVTT\n\n00:01.000 --> 00:02.000\nこんにちは\n".into())),
        ..Default::default()
    };
    let _: AddSubtitleResponse = ctx.call(VIDEOS, "AddSubtitle", Some(&alice), &add).await.unwrap();
    let subtitles = async || {
        let prefix = format!("subtitles/{video_id}/");
        ctx.app.core.storage.list_prefix(Bucket::Media, &prefix).await.unwrap()
    };
    let public = tokuly_media::testing::Narrowed::new(&ctx.app.core, &[file, id(&thumbnail)]).await;
    let before = subtitles().await;
    let change = |visibility: Visibility| UpdateVideoRequest {
        video_id: video_id.clone(),
        visibility: Some(visibility.into()),
        ..Default::default()
    };
    let narrow = change(Visibility::VISIBILITY_FRIENDS);
    let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &narrow).await.unwrap();
    public.moved().await;

    // What the CDN hears, and what moves the subtitles.
    let told: Vec<_> = ctx.app.events("media.asset.put_away").await;
    let told: Vec<_> = told.into_iter().filter(|event| event.data["asset_id"] == file.to_string()).collect();
    assert_eq!(told.len(), 1);
    ctx.video.handle_event(told[0].clone()).await.unwrap();
    let kind = tokuly_core::jobs::JobKind::worker("video.moved_subtitles");
    ctx.app.core.jobs.start_kind(kind, &ctx.app.core.shutdown);
    let gone = async {
        while subtitles().await.contains(&before[0]) {
            tokio::time::sleep(std::time::Duration::from_millis(50)).await;
        }
    };
    tokio::time::timeout(std::time::Duration::from_secs(20), gone).await.expect("the old subtitles are deleted");
    let after = subtitles().await;
    assert!(before.len() == 1 && after.len() == 1 && before != after, "{before:?} {after:?}");

    for viewer in [&alice, &friend] {
        let seen = ctx.get_video(Some(viewer), &video_id).await.unwrap();
        assert!(public.is_seen_anew_in(&seen).await >= 10, "the renditions, the poster, the thumbnail, the subtitles");
        assert!(serde_json::to_string(&seen).unwrap().contains(&after[0]));
    }
    assert_eq!(ctx.get_video(Some(&stranger), &video_id).await.unwrap_err().reason, "VIDEO_NOT_FOUND");

    // Saved again with the text it had when everyone saw it, and with another one: not back at the old address.
    let track = ctx.get_video(Some(&alice), &video_id).await.unwrap().subtitles[0].id.clone();
    for text in ["こんにちは", "またね", "こんにちは"] {
        let content = format!("WEBVTT\n\n00:01.000 --> 00:02.000\n{text}\n");
        let request = UpdateSubtitleRequest {
            subtitle_id: track.clone(),
            source: Some(update_subtitle_request::Source::Content(content)),
            ..Default::default()
        };
        let _: UpdateSubtitleResponse = ctx.call(VIDEOS, "UpdateSubtitle", Some(&alice), &request).await.unwrap();
        let stored = subtitles().await;
        assert!(stored.len() == 1 && stored != before, "{before:?} {stored:?}");
        let seen = ctx.get_video(Some(&friend), &video_id).await.unwrap();
        assert!(seen.subtitles[0].url.ends_with(&stored[0]), "{} {stored:?}", seen.subtitles[0].url);
    }

    let widen = change(Visibility::VISIBILITY_PUBLIC);
    let _: UpdateVideoResponse = ctx.call(VIDEOS, "UpdateVideo", Some(&alice), &widen).await.unwrap();
    public.work().await;
    public.is_seen_anew_in(&ctx.get_video(Some(&stranger), &video_id).await.unwrap()).await;
}

/// The backend that waits for `holder`, as soon as one does.
async fn waiter_of(ctx: &Ctx, holder: i32) -> i32 {
    for _ in 0..1000 {
        let waiting: Option<i32> = sqlx::query_scalar(
            "SELECT pid FROM pg_stat_activity
             WHERE wait_event_type = 'Lock' AND datname = current_database() AND $1 = ANY(pg_blocking_pids(pid))",
        )
        .bind(holder)
        .fetch_optional(&ctx.app.core.db)
        .await
        .unwrap();
        if let Some(waiter) = waiting {
            return waiter;
        }
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    }
    panic!("nobody waits");
}

/// The account changes back while a pass is in its third batch, and a second
/// pass starts: both end, the last change holds, and every video tells of each
/// change it went through once.
#[tokio::test]
async fn of_a_lock_and_an_unlock_in_quick_succession_the_last_one_holds() {
    for locked in [true, false] {
        let ctx = start().await;
        let alice = ctx.app.user("alice").await;
        let channel = ctx.channel(&alice, "ch").await;
        ctx.public_video(&alice, &channel, "たくさん").await;
        multiply(&ctx, &alice, 901).await;
        if !locked {
            ctx.set_locked(&alice, true).await;
            assert_eq!(ctx.video.sync_owner_lock(alice.id).await.unwrap(), 901);
        }
        let told = async || ctx.app.events_by("video.video.visibility_changed", alice.id).await.len();
        let (marked, before) = (marked_locked(&ctx, &alice).await, told().await);

        ctx.set_locked(&alice, locked).await;
        let mut held = ctx.app.core.db.begin().await.unwrap();
        let holder: i32 = sqlx::query_scalar(
            "SELECT pg_backend_pid() FROM videos
             WHERE id = (SELECT id FROM videos WHERE owner_id = $1 ORDER BY id OFFSET 450 LIMIT 1) FOR UPDATE",
        )
        .bind(alice.id)
        .fetch_one(&mut *held)
        .await
        .unwrap();
        let second = async {
            let first = waiter_of(&ctx, holder).await;
            assert_eq!((marked_locked(&ctx, &alice).await - marked).abs(), 400, "within the third batch");
            ctx.set_locked(&alice, !locked).await;
            let release = async {
                waiter_of(&ctx, first).await;
                held.rollback().await.unwrap();
            };
            tokio::join!(ctx.video.sync_owner_lock(alice.id), release).0.unwrap()
        };
        let both = async { tokio::join!(ctx.video.sync_owner_lock(alice.id), second) };
        let (first, second) =
            tokio::time::timeout(std::time::Duration::from_secs(60), both).await.expect("both passes end");
        assert_eq!(marked_locked(&ctx, &alice).await, marked, "as the account is");
        // The first two batches there and back; the third read the lock before the change came.
        assert_eq!(first.unwrap() + second, 1200);
        assert_eq!(told().await - before, 1200);
        assert_eq!(ctx.video.sync_owner_lock(alice.id).await.unwrap(), 0, "nothing is left to do");
    }
}

/// What is added while the account is locked, and its event has not been
/// handled, is stored as locked: it was never in search.
#[tokio::test]
async fn what_is_added_right_after_a_lock_is_never_in_search() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    ctx.set_locked(&alice, true).await;
    let video = card(&ctx.public_video(&alice, &channel, "あとから").await).id.clone();
    assert!(search_docs(&ctx, &video).await.iter().all(Option::is_none));
    assert_eq!(marked_locked(&ctx, &alice).await, 1);
    // A pass and an upload at the same moment wait for each other, not forever.
    let (pass, more) = tokio::join!(ctx.video.sync_owner_lock(alice.id), ctx.public_video(&alice, &channel, "同時に"));
    assert_eq!(pass.unwrap(), 0);
    assert!(search_docs(&ctx, &card(&more).id).await.iter().all(Option::is_none));
}

/// Whether nobody holds the row `id` of `table`.
async fn is_free(ctx: &Ctx, table: &str, id: Uuid) -> bool {
    let sql = format!("SELECT id FROM {table} WHERE id = $1 FOR UPDATE SKIP LOCKED");
    let free: Option<Uuid> =
        sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(id).fetch_optional(&ctx.app.core.db).await.unwrap();
    free.is_some()
}

/// Whoever locks several channels or playlists waits for the one with the
/// lowest ID before holding another (`crate::locks`), and so never crosses with
/// a pass over an account's.
#[tokio::test]
async fn several_channels_and_playlists_are_locked_by_id() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let (low, high) = (ctx.channel(&alice, "one").await, ctx.channel(&alice, "two").await);
    let default = async |channel: &Channel| {
        let request = SetDefaultChannelRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
        let _: SetDefaultChannelResponse =
            ctx.call(CHANNELS, "SetDefaultChannel", Some(&alice), &request).await.unwrap();
    };
    let hold = async |table: &str, id: Uuid| {
        let mut held = ctx.app.core.db.begin().await.unwrap();
        let sql = format!("SELECT pg_backend_pid() FROM {table} WHERE id = $1 FOR UPDATE");
        let holder: i32 = sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(id).fetch_one(&mut *held).await.unwrap();
        (held, holder)
    };
    let (low_id, high_id) = (id(&low.summary.id), id(&high.summary.id));
    assert!(low_id < high_id);

    default(&high).await;
    let (held, holder) = hold("channels", low_id).await;
    let look = async {
        waiter_of(&ctx, holder).await;
        let free = is_free(&ctx, "channels", high_id).await;
        held.rollback().await.unwrap();
        free
    };
    assert!(tokio::join!(default(&low), look).1, "the default moves from the higher to the lower");

    let video = ctx.public_video(&alice, &high, "リストの動画").await;
    let mut lists = Vec::new();
    for title in ["一", "二"] {
        let request = CreatePlaylistRequest { title: title.into(), ..Default::default() };
        let created: CreatePlaylistResponse =
            ctx.call(PLAYLISTS, "CreatePlaylist", Some(&alice), &request).await.unwrap();
        lists.push(created.playlist.id.clone());
    }
    lists.sort();
    // The higher one first, so that its entry is also the first to go.
    for list in lists.iter().rev() {
        let request = AddPlaylistItemRequest {
            playlist_id: list.clone(),
            video_id: card(&video).id.clone(),
            ..Default::default()
        };
        let _: AddPlaylistItemResponse = ctx.call(PLAYLISTS, "AddPlaylistItem", Some(&alice), &request).await.unwrap();
    }
    let (held, holder) = hold("playlists", id(&lists[0])).await;
    let look = async {
        waiter_of(&ctx, holder).await;
        let free = is_free(&ctx, "playlists", id(&lists[1])).await;
        held.rollback().await.unwrap();
        free
    };
    let request = DeleteVideoRequest { video_id: card(&video).id.clone(), ..Default::default() };
    let delete = async {
        let _: DeleteVideoResponse = ctx.call(VIDEOS, "DeleteVideo", Some(&alice), &request).await.unwrap();
    };
    assert!(tokio::join!(delete, look).1, "a video leaves the playlists it was in");
}
