//! The social graph's audiences on live streams: followers, close friends,
//! circles, and the open streams of locked accounts.
use crate::common;

use common::*;
use tokuly_live::{access, hooks::AuthRequest};
use tokuly_proto::{
    common::{SubjectType, Visibility},
    live::*,
    video::Channel,
};
use tokuly_testkit::TestUser;
use tokuly_video::access::Viewer;

async fn channel_streams(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> Vec<String> {
    let request = ListChannelStreamsRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let listed: ListChannelStreamsResponse = ctx.call(STREAMS, "ListChannelStreams", viewer, &request).await.unwrap();
    listed.streams.into_iter().map(|stream| stream.title).collect()
}

async fn live_now(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> Vec<String> {
    let listed: ListLiveStreamsResponse =
        ctx.call(STREAMS, "ListLiveStreams", viewer, &ListLiveStreamsRequest::default()).await.unwrap();
    listed
        .streams
        .into_iter()
        .filter(|stream| stream.channel.id == channel.summary.id)
        .map(|stream| stream.title)
        .collect()
}

fn read(stream: &Stream) -> AuthRequest {
    AuthRequest {
        action: "read".into(),
        path: format!("live/{}", card(stream).short_id),
        protocol: "hls".into(),
        ..Default::default()
    }
}

#[tokio::test]
async fn followers_close_friends_and_circles_watch_what_is_shared_with_them() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let follower = ctx.app.user("follower").await;
    let friend = ctx.app.user("friend").await;
    let close = ctx.app.user("close").await;
    let member = ctx.app.user("member").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.follow(&follower, &owner).await;
    ctx.befriend(&owner, &friend).await;
    ctx.follow(&close, &owner).await;
    ctx.follow(&member, &owner).await;
    let close_friends = ctx.close_friends_circle(&owner).await;
    ctx.add_to_circle(&owner, &close_friends, &[&close]).await;
    let circle = ctx.circle(&owner, "部活", &[&member]).await;
    let channel = ctx.channel(&owner, "ch").await;

    use Visibility::*;
    let mut streams = Vec::new();
    for visibility in [VISIBILITY_FOLLOWERS, VISIBILITY_CLOSE_FRIENDS, VISIBILITY_CIRCLE] {
        let stream = ctx
            .stream_with(&owner, &channel, &format!("{visibility:?}"), |request| {
                request.visibility = visibility.into();
                if visibility == VISIBILITY_CIRCLE {
                    request.circle_id = circle.clone();
                }
            })
            .await;
        streams.push(stream);
    }
    let viewers: [(&str, Option<&TestUser>, [bool; 3]); 6] = [
        ("anonymous", None, [false, false, false]),
        ("stranger", Some(&stranger), [false, false, false]),
        ("follower", Some(&follower), [true, false, false]),
        ("friend", Some(&friend), [true, false, false]),
        ("close friend", Some(&close), [true, true, false]),
        ("circle member", Some(&member), [true, false, true]),
    ];
    for (name, user, expected) in viewers {
        let viewer = Viewer::load(&ctx.app.core, user.map(|user| user.id)).await.unwrap();
        let listed = channel_streams(&ctx, user, &channel).await;
        for (stream, expected) in streams.iter().zip(expected) {
            let facts = ctx.row(stream).await.facts();
            assert_eq!(
                ctx.get_stream(user, &card(stream).id).await.is_ok(),
                expected,
                "{name}: {}",
                card(stream).title
            );
            assert_eq!(access::can_watch(&viewer, &facts), expected, "{name}: the rule in code");
            assert_eq!(listed.contains(&card(stream).title), expected, "{name}: the channel page agrees");
        }
    }
    let seen = ctx.get_stream(Some(&member), &card(&streams[2]).id).await.unwrap();
    assert_eq!(card(&seen).visibility, buffa::EnumValue::from(VISIBILITY_FOLLOWERS), "the circle stays unnamed");
    let own = ctx.get_stream(Some(&owner), &card(&streams[2]).id).await.unwrap();
    assert_eq!(
        (card(&own).visibility, own.studio.circle_id.clone()),
        (buffa::EnumValue::from(VISIBILITY_CIRCLE), circle)
    );

    // Narrowing a stream names who may still watch it.
    let request = UpdateStreamRequest {
        stream_id: card(&streams[0]).id.clone(),
        visibility: Some(VISIBILITY_FRIENDS.into()),
        ..Default::default()
    };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&owner), &request).await.unwrap();
    let last = ctx.app.events_by("live.stream.visibility_changed", owner.id).await.pop().expect("announced");
    assert_eq!(last.data["stream_id"], card(&streams[0]).id);
    assert_eq!(last.data["visibility"], 4);
    assert_eq!(last.data["visible_to"], serde_json::json!([friend.id.to_string()]));
}

/// The channel header as `viewer` sees it: what a page shows of a channel.
async fn channel_header(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> serde_json::Value {
    let request =
        tokuly_proto::video::GetChannelRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let page: tokuly_proto::video::GetChannelResponse =
        ctx.app.call("tokuly.video.v1.ChannelService/GetChannel", viewer, &request).await.unwrap();
    let page = page.channel.as_option().cloned().unwrap();
    serde_json::json!({
        "video_count": page.video_count,
        "view_count": page.view_count,
        "trailer": page.trailer_video_id,
        "subscribers": page.summary.as_option().map(|summary| summary.subscriber_count).unwrap_or_default(),
    })
}

/// What a viewer can tell about a locked account's channel from outside.
async fn what_one_learns(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> serde_json::Value {
    let upcoming: ListUpcomingStreamsResponse =
        ctx.call(STREAMS, "ListUpcomingStreams", viewer, &ListUpcomingStreamsRequest::default()).await.unwrap();
    let upcoming: Vec<String> = upcoming
        .streams
        .into_iter()
        .filter(|stream| stream.channel.id == channel.summary.id)
        .map(|stream| stream.title)
        .collect();
    serde_json::json!({
        "header": channel_header(ctx, viewer, channel).await,
        "channel": channel_streams(ctx, viewer, channel).await,
        "live": live_now(ctx, viewer, channel).await,
        "upcoming": upcoming,
    })
}

#[tokio::test]
async fn a_stranger_learns_nothing_from_a_locked_accounts_streams() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let follower = ctx.app.user("follower").await;
    // Two worlds: a locked account that streams publicly, and an empty channel.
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
    let on_air = ctx.on_air(&posted, &channels[0], "鍵アカの配信").await;
    let later = ctx
        .stream_with(&posted, &channels[0], "予定", |request| {
            request.scheduled_at = tokuly_core::time::ts(chrono::Utc::now() + chrono::Duration::hours(2))
        })
        .await;
    assert_eq!(card(&on_air).visibility, buffa::EnumValue::from(Visibility::VISIBILITY_PUBLIC), "still public");
    for world in &channels {
        ctx.subscribe(&stranger, world, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    }

    for viewer in [Some(&stranger), None] {
        let seen = what_one_learns(&ctx, viewer, &channels[0]).await;
        let other = what_one_learns(&ctx, viewer, &channels[1]).await;
        assert_eq!(seen, other, "the two worlds look the same from outside");
        for stream in [&on_air, &later] {
            assert_eq!(ctx.get_stream(viewer, &card(stream).id).await.unwrap_err().reason, "STREAM_NOT_FOUND");
        }
    }
    assert!(ctx.search_docs(&card(&on_air).id).await.iter().all(Option::is_none), "nothing in search");
    assert!(ctx.live.authorize_media(&read(&on_air)).await.unwrap().is_err(), "no playing without a token");
    // Followers watch, with a token.
    let watched = ctx.get_stream(Some(&follower), &card(&on_air).id).await.unwrap();
    assert_eq!(channel_streams(&ctx, Some(&follower), &channels[0]).await.len(), 2);
    if let Some(playback) = watched.playback.as_option() {
        assert!(!playback.token.is_empty(), "a locked account's stream needs a token");
    }
}

#[tokio::test]
async fn locking_an_account_applies_at_the_next_read_and_takes_streams_off_the_directories() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let follower = ctx.app.user("follower").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.follow(&follower, &owner).await;
    let channel = ctx.channel(&owner, "ch").await;
    let stream = ctx.on_air(&owner, &channel, "公開配信").await;
    assert_eq!(live_now(&ctx, None, &channel).await, vec!["公開配信".to_owned()]);
    assert_eq!(ctx.live.authorize_media(&read(&stream)).await.unwrap(), Ok(()));

    ctx.set_locked(&owner, true).await;
    // Before this domain hears of the lock, reads ask the social domain.
    assert_eq!(ctx.get_stream(Some(&stranger), &card(&stream).id).await.unwrap_err().reason, "STREAM_NOT_FOUND");
    assert!(live_now(&ctx, Some(&stranger), &channel).await.is_empty());
    assert!(ctx.live.authorize_media(&read(&stream)).await.unwrap().is_err(), "the media server asks too");
    assert!(ctx.get_stream(Some(&follower), &card(&stream).id).await.is_ok());

    ctx.deliver_lock_change(&owner).await;
    assert!(ctx.row(&stream).await.owner_locked);
    assert!(live_now(&ctx, Some(&follower), &channel).await.is_empty(), "off the directories for everyone");
    assert!(ctx.search_docs(&card(&stream).id).await.last().unwrap().is_none(), "out of search");
    let events = ctx.app.events_by("live.stream.visibility_changed", owner.id).await;
    let last = events.last().expect("the lock changes the stream's reach");
    assert_eq!(
        (last.data["stream_id"].as_str(), last.data["visibility"].as_i64()),
        (Some(card(&stream).id.as_str()), Some(6))
    );
    assert_eq!(last.data["visible_to"], serde_json::json!([follower.id.to_string()]));
    ctx.deliver_lock_change(&owner).await;
    assert_eq!(ctx.app.events_by("live.stream.visibility_changed", owner.id).await.len(), events.len(), "idempotent");

    ctx.set_locked(&owner, false).await;
    ctx.deliver_lock_change(&owner).await;
    assert!(ctx.get_stream(Some(&stranger), &card(&stream).id).await.is_ok(), "unlocked: open again");
    assert_eq!(ctx.live.authorize_media(&read(&stream)).await.unwrap(), Ok(()));
    let last = ctx.app.events_by("live.stream.visibility_changed", owner.id).await.pop().unwrap();
    assert!(last.data["visible_to"].is_null());
}

#[tokio::test]
async fn clips_of_a_locked_accounts_stream_and_video_leave_search() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let fan = ctx.app.user("fan").await;
    let channel = ctx.channel(&owner, "ch").await;
    let stream = ctx.on_air(&owner, &channel, "クリップされる配信").await;
    sqlx::query("UPDATE live_streams SET started_at = now() - interval '100 seconds' WHERE id = $1")
        .bind(sid(&stream))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let asset = tokuly_media::testing::ready_video(
        &ctx.app.core,
        owner.id,
        tokuly_proto::media::AssetPurpose::ASSET_PURPOSE_VIDEO,
    )
    .await
    .unwrap();
    let video_id = tokuly_video::videos::create_from_asset(
        &ctx.app.core,
        tokuly_video::videos::NewVideo {
            visibility: Visibility::VISIBILITY_PUBLIC,
            publish: true,
            ..tokuly_video::videos::NewVideo::new(id(&channel.summary.id), asset.id, "元動画")
        },
    )
    .await
    .unwrap();
    let mut clip_ids = Vec::new();
    for request in [
        CreateClipRequest {
            stream_id: card(&stream).id.clone(),
            title: "配信の".into(),
            start_seconds: 60.0,
            duration_seconds: 10.0,
            ..Default::default()
        },
        CreateClipRequest {
            video_id: video_id.to_string(),
            title: "動画の".into(),
            start_seconds: 0.0,
            duration_seconds: 5.0,
            ..Default::default()
        },
    ] {
        let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&fan), &request).await.unwrap();
        let clip_id = created.clip.id.clone();
        // Ready, and in search, as processing would leave it.
        sqlx::query("UPDATE live_clips SET status = 2 WHERE id = $1")
            .bind(id(&clip_id))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        clip_ids.push(clip_id);
    }
    ctx.live.reindex_clips_of_stream(sid(&stream)).await.unwrap();
    ctx.live.reindex_clips_of_video(video_id).await.unwrap();
    for clip_id in &clip_ids {
        assert!(ctx.search_docs(clip_id).await.last().unwrap().is_some(), "{clip_id} searchable");
    }

    ctx.set_locked(&owner, true).await;
    ctx.deliver_lock_change(&owner).await;
    assert!(ctx.search_docs(&clip_ids[0]).await.last().unwrap().is_none(), "the stream's clip leaves search");
    // The video domain's pass tells this one through video.video.visibility_changed.
    tokuly_video::locks::sync_owner(&ctx.app.core, owner.id).await.unwrap();
    for event in ctx.app.events_by("video.video.visibility_changed", owner.id).await {
        ctx.live.handle_event(event).await.unwrap();
    }
    assert!(ctx.search_docs(&clip_ids[1]).await.last().unwrap().is_none(), "the video's clip leaves search");
}

#[tokio::test]
async fn a_lock_never_widens_a_stream_that_was_announced_to_nobody() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let channel = ctx.channel(&owner, "ch").await;
    let public = ctx.on_air(&owner, &channel, "公開").await;
    let unlisted =
        ctx.on_air_with(&owner, &channel, "限定", |r| r.visibility = Visibility::VISIBILITY_UNLISTED.into()).await;
    ctx.set_locked(&owner, true).await;
    ctx.deliver_lock_change(&owner).await;
    let events = ctx.app.events_by("live.stream.visibility_changed", owner.id).await;
    let visibility_of = |stream: &Stream| {
        events
            .iter()
            .find(|event| event.data["stream_id"] == card(stream).id)
            .map(|event| event.data["visibility"].clone())
    };
    assert_eq!(visibility_of(&public), Some(serde_json::json!(6)));
    assert_eq!(visibility_of(&unlisted), Some(serde_json::json!(3)), "not widened to friends in the feed");
}

/// Sets `user`'s birthdate `years` ago today.
async fn aged(ctx: &Ctx, user: &TestUser, years: i32) {
    sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
        .bind(user.id)
        .bind(years)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

/// Under 16 a stream reaches followers at most: a public one (the default)
/// is set up for followers and never listed. From 16 it may be public. What
/// was set up before stays as it was set up
/// ([`under_sixteen_what_was_open_before_reaches_followers_and_friends`]).
#[tokio::test]
async fn under_sixteen_a_public_stream_is_for_followers() {
    let ctx = start().await;
    let (young, teen) = (ctx.app.user("young").await, ctx.app.user("teen").await);
    let (young_channel, teen_channel) = (ctx.channel(&young, "中学生").await, ctx.channel(&teen, "高校生").await);
    let earlier = ctx.stream(&young, &young_channel, "前からの公開").await;
    aged(&ctx, &young, 14).await;
    aged(&ctx, &teen, 16).await;
    let followers = buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS);
    let public = buffa::EnumValue::from(Visibility::VISIBILITY_PUBLIC);

    let stream = ctx.stream(&young, &young_channel, "はじめまして").await;
    assert_eq!(card(&stream).visibility, followers);
    let stream = ctx.stream(&teen, &teen_channel, "はじめまして").await;
    assert_eq!(card(&stream).visibility, public);

    // Resending the audience it has changes nothing; a new one is settled.
    let change = |visibility: Visibility| UpdateStreamRequest {
        stream_id: card(&earlier).id.clone(),
        visibility: Some(visibility.into()),
        ..Default::default()
    };
    let changed = |response: UpdateStreamResponse| card(response.stream.as_option().unwrap()).visibility;
    let kept: UpdateStreamResponse =
        ctx.call(STREAMS, "UpdateStream", Some(&young), &change(Visibility::VISIBILITY_PUBLIC)).await.unwrap();
    assert_eq!(changed(kept), public);
    let _: UpdateStreamResponse =
        ctx.call(STREAMS, "UpdateStream", Some(&young), &change(Visibility::VISIBILITY_PRIVATE)).await.unwrap();
    let back: UpdateStreamResponse =
        ctx.call(STREAMS, "UpdateStream", Some(&young), &change(Visibility::VISIBILITY_PUBLIC)).await.unwrap();
    assert_eq!(changed(back), followers);
}

/// The audience is settled when a stream goes on air, not when it was
/// scheduled, and a public stream from before is in no directory.
#[tokio::test]
async fn under_sixteen_a_scheduled_public_stream_goes_on_air_for_followers() {
    let ctx = start().await;
    let (young, follower, stranger) =
        (ctx.app.user("young").await, ctx.app.user("follower").await, ctx.app.user("stranger").await);
    ctx.follow(&follower, &young).await;
    let channel = ctx.channel(&young, "中学生").await;
    let scheduled = ctx.stream(&young, &channel, "予約").await;
    let running = ctx.on_air(&young, &channel, "もう配信中").await;
    assert_eq!(live_now(&ctx, None, &channel).await, vec!["もう配信中"]);
    aged(&ctx, &young, 15).await;

    let stream = ctx.go_live(&young, &scheduled).await;
    assert_eq!(card(&stream).visibility, buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS));
    assert!(ctx.get_stream(Some(&follower), &card(&stream).id).await.is_ok());
    assert_eq!(ctx.get_stream(Some(&stranger), &card(&stream).id).await.unwrap_err().reason, "STREAM_NOT_FOUND");
    let told = ctx.app.events_by("live.stream.visibility_changed", young.id).await;
    assert_eq!(told.len(), 1);
    assert_eq!(told[0].data["visible_to"], serde_json::json!([follower.id]));

    assert!(
        live_now(&ctx, None, &channel).await.is_empty() && live_now(&ctx, Some(&follower), &channel).await.is_empty()
    );
    assert_eq!(ctx.get_stream(Some(&stranger), &card(&running).id).await.unwrap_err().reason, "STREAM_NOT_FOUND");
    assert!(ctx.get_stream(Some(&follower), &card(&running).id).await.is_ok());
}

/// Something open to everyone from before the rule reaches, while its owner
/// may not post publicly, the people a locked owner's does: decided at the
/// read, so that nothing has to be touched for it to open again.
#[tokio::test]
async fn under_sixteen_what_was_open_before_reaches_followers_and_friends() {
    // A media server that is configured (but never reachable), so that playback is handed out.
    let ctx = start_with(tokuly_live::LiveConfig {
        mediamtx_api_url: "http://127.0.0.1:9".into(),
        hook_secret: "test-hook-secret-0123456789".into(),
        mediamtx_api_secret: "test-api-secret-9876543210".into(),
        ..test_config()
    })
    .await;
    let (young, follower, friend, stranger) = (
        ctx.app.user("young").await,
        ctx.app.user("follower").await,
        ctx.app.user("friend").await,
        ctx.app.user("stranger").await,
    );
    ctx.follow(&follower, &young).await;
    ctx.befriend(&young, &friend).await;
    let channel = ctx.channel(&young, "中学生").await;
    let public = ctx.on_air(&young, &channel, "公開").await;
    let unlisted = ctx
        .on_air_with(&young, &channel, "限定公開", |request| {
            request.visibility = Visibility::VISIBILITY_UNLISTED.into()
        })
        .await;
    let outside = [None, Some(&stranger)];
    let inside = [Some(&young), Some(&follower), Some(&friend)];
    // By ID, by link, and as what a link's card and a share page ask.
    let opens = async |viewer: Option<&TestUser>, stream: &Stream| {
        let by_id = ctx.get_stream(viewer, &card(stream).id).await;
        let by_link = ctx.get_stream(viewer, &card(stream).short_id).await;
        let resolved = ctx
            .app
            .core
            .subjects
            .resolve(SubjectType::SUBJECT_TYPE_LIVE_STREAM, &card(stream).short_id, viewer.map(|user| user.id))
            .await;
        let kind = SubjectType::SUBJECT_TYPE_LIVE_STREAM;
        let cards = ctx.app.card_titles(kind, &[&card(stream).short_id], viewer.map(|user| user.id)).await;
        assert_eq!(cards.len(), usize::from(by_link.is_ok()));
        assert_eq!((by_id.is_ok(), resolved.is_ok()), (by_link.is_ok(), by_link.is_ok()));
        if let Err(error) = by_link {
            assert_eq!(error.reason, "STREAM_NOT_FOUND");
        }
        by_id.ok()
    };
    for years in [30, 15, 16] {
        aged(&ctx, &young, years).await;
        for stream in [&public, &unlisted] {
            for viewer in outside {
                assert_eq!(opens(viewer, stream).await.is_some(), years >= 16, "{years}");
            }
            // The media server asks the same: without a token only what is
            // open now, and whoever may watch is given a token when one is needed.
            assert_eq!(ctx.live.authorize_media(&read(stream)).await.unwrap().is_ok(), years >= 16, "{years}");
            for viewer in inside {
                let seen = opens(viewer, stream).await.expect("reaches them");
                let token = seen.playback.as_option().expect("plays").token.clone();
                if viewer.is_some_and(|user| user.id != young.id) {
                    assert_eq!(token.is_empty(), years >= 16, "{years}");
                }
                let request = AuthRequest { query: format!("t={token}"), ..read(stream) };
                assert_eq!(ctx.live.authorize_media(&request).await.unwrap(), Ok(()), "{years}");
            }
        }
        for viewer in outside {
            assert_eq!(!channel_streams(&ctx, viewer, &channel).await.is_empty(), years >= 16, "{years}");
        }
        for viewer in inside {
            assert!(channel_streams(&ctx, viewer, &channel).await.contains(&"公開".to_owned()), "{years}");
        }
    }
}
