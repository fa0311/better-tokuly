//! The social graph's audiences on shorts: followers, close friends,
//! circles, and the open shorts of locked accounts.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, shorts::*, video::Channel};
use tokuly_shorts::access;
use tokuly_testkit::TestUser;
use tokuly_video::access::Viewer;

async fn grid(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel) -> Vec<String> {
    let request =
        ListChannelShortsRequest { channel_id: channel.summary.id.clone(), page: page(50, ""), ..Default::default() };
    let listed: ListChannelShortsResponse =
        ctx.call(DISCOVERY, "ListChannelShorts", viewer, &request).await.expect("channel grid");
    listed.shorts.into_iter().map(|short| short.caption).collect()
}

/// The number of shorts of a hashtag and how many its page has, in either order.
async fn hashtag(ctx: &Ctx, viewer: Option<&TestUser>, tag: &str) -> serde_json::Value {
    let request = GetHashtagRequest { tag: tag.to_owned(), ..Default::default() };
    let count = match ctx.call::<_, GetHashtagResponse>(DISCOVERY, "GetHashtag", viewer, &request).await {
        Ok(response) => response.hashtag.short_count.to_string(),
        Err(error) => error.reason,
    };
    let listed = async |sort: HashtagSort| {
        let request = ListHashtagShortsRequest {
            tag: tag.to_owned(),
            sort: sort.into(),
            page: page(50, ""),
            ..Default::default()
        };
        match ctx.call::<_, ListHashtagShortsResponse>(DISCOVERY, "ListHashtagShorts", viewer, &request).await {
            Ok(response) => response.shorts.len().to_string(),
            Err(error) => error.reason,
        }
    };
    let top = listed(HashtagSort::HASHTAG_SORT_TOP).await;
    assert_eq!(listed(HashtagSort::HASHTAG_SORT_RECENT).await, top, "either order has the same shorts");
    serde_json::json!([count, top])
}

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

#[tokio::test]
async fn followers_close_friends_and_circles_see_what_is_shared_with_them() {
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
    let mut shorts = Vec::new();
    for visibility in [VISIBILITY_FOLLOWERS, VISIBILITY_CLOSE_FRIENDS, VISIBILITY_CIRCLE] {
        let short = ctx
            .short_with(&owner, &channel, &format!("{visibility:?}"), |request| {
                request.visibility = visibility.into();
                if visibility == VISIBILITY_CIRCLE {
                    request.circle_id = circle.clone();
                }
            })
            .await;
        shorts.push(short);
    }
    let viewers: [(&str, Option<&TestUser>, [bool; 3]); 7] = [
        ("anonymous", None, [false, false, false]),
        ("stranger", Some(&stranger), [false, false, false]),
        ("follower", Some(&follower), [true, false, false]),
        ("friend", Some(&friend), [true, false, false]),
        ("close friend", Some(&close), [true, true, false]),
        ("circle member", Some(&member), [true, false, true]),
        ("owner", Some(&owner), [true, true, true]),
    ];
    for (name, user, expected) in viewers {
        let viewer = Viewer::load(&ctx.app.core, user.map(|user| user.id)).await.unwrap();
        let listed = grid(&ctx, user, &channel).await;
        for (short, expected) in shorts.iter().zip(expected) {
            let facts = ctx.row(&short.id).await.facts();
            assert_eq!(ctx.get(user, &short.id).await.is_ok(), expected, "{name} opening {}", short.caption);
            assert_eq!(access::can_watch(&viewer, &facts), expected, "{name}: the rule in code");
            assert_eq!(listed.contains(&short.caption), expected, "{name}: the grid agrees");
        }
    }
    let seen = ctx.get(Some(&member), &shorts[2].id).await.unwrap();
    assert_eq!(seen.visibility, buffa::EnumValue::from(VISIBILITY_FOLLOWERS), "members never learn about the circle");
    let own = ctx.get(Some(&owner), &shorts[2].id).await.unwrap();
    assert_eq!((own.visibility, own.studio.circle_id.clone()), (buffa::EnumValue::from(VISIBILITY_CIRCLE), circle));

    // Narrowing a published short names who may still watch it.
    ctx.set_visibility(&owner, &shorts[0].id, VISIBILITY_FRIENDS).await;
    let events = ctx.app.events_by("shorts.short.visibility_changed", owner.id).await;
    let last = events.last().expect("the narrowing is announced");
    assert_eq!(last.data["id"], shorts[0].id);
    assert_eq!(last.data["visibility"], 4);
    assert_eq!(last.data["visible_to"], serde_json::json!([friend.id.to_string()]));
    assert!(last.data["changed_at"].is_string());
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
async fn what_one_learns(ctx: &Ctx, viewer: Option<&TestUser>, channel: &Channel, tag: &str) -> serde_json::Value {
    serde_json::json!({
        "header": channel_header(ctx, viewer, channel).await,
        "grid": grid(ctx, viewer, channel).await,
        "hashtag": hashtag(ctx, viewer, tag).await,
    })
}

#[tokio::test]
async fn a_stranger_learns_nothing_from_a_locked_accounts_shorts() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let follower = ctx.app.user("follower").await;
    // Two worlds: a locked account that posted publicly, and an empty channel.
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
    let (posted_tag, silent_tag) = (unique("locked"), unique("locked"));
    let public = ctx.short(&posted, &channels[0], &format!("鍵アカのショート #{posted_tag}")).await;
    let unlisted = ctx
        .short_with(&posted, &channels[0], &format!("リンク限定 #{posted_tag}"), |request| {
            request.visibility = Visibility::VISIBILITY_UNLISTED.into()
        })
        .await;
    assert_eq!(public.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_PUBLIC), "still shared publicly");
    for world in &channels {
        ctx.subscribe(&stranger, world, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    }

    for viewer in [Some(&stranger), None] {
        let seen = what_one_learns(&ctx, viewer, &channels[0], &posted_tag).await;
        let other = what_one_learns(&ctx, viewer, &channels[1], &silent_tag).await;
        assert_eq!(seen, other, "the two worlds look the same from outside");
        for short in [&public, &unlisted] {
            assert_eq!(ctx.get(viewer, &short.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
        }
    }
    assert!(search_docs(&ctx, &public.id).await.iter().all(Option::is_none), "nothing in search");
    assert!(!ctx.row(&public.id).await.listed, "not counted anywhere");
    // Followers see them.
    assert_eq!(grid(&ctx, Some(&follower), &channels[0]).await.len(), 1, "the public one on the grid");
    assert!(ctx.get(Some(&follower), &unlisted.id).await.is_ok());
}

#[tokio::test]
async fn locking_an_account_applies_at_the_next_read_and_unlists_its_shorts() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let follower = ctx.app.user("follower").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.follow(&follower, &owner).await;
    let channel = ctx.channel(&owner, "ch").await;
    let tag = unique("lock");
    let short = ctx.short(&owner, &channel, &format!("公開 #{tag}")).await;
    assert!(ctx.get(Some(&stranger), &short.id).await.is_ok());
    assert_eq!(hashtag(&ctx, None, &tag).await, serde_json::json!(["1", "1"]));

    ctx.set_locked(&owner, true).await;
    // Before this domain hears of the lock, reads ask the social domain.
    assert_eq!(ctx.get(Some(&stranger), &short.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
    assert!(grid(&ctx, None, &channel).await.is_empty());
    assert_eq!(hashtag(&ctx, Some(&stranger), &tag).await[1], "0", "the page leaves it out at once");
    // Nor is it remixed, or shown behind its sound.
    let remix = CreateShortRequest {
        channel_id: ctx.channel(&stranger, "リミックス").await.summary.id.clone(),
        asset_id: ctx.upload(&stranger).await,
        remix: RemixInput {
            short_id: short.id.clone(),
            kind: RemixKind::REMIX_KIND_REMIX.into(),
            ..Default::default()
        }
        .into(),
        ..Default::default()
    };
    assert_eq!(ctx.create(&stranger, &remix).await.unwrap_err().reason, "REMIX_NOT_FOUND");
    let sound_id = short.sound.as_option().map(|sound| sound.id.clone()).expect("its own sound");
    let sound: GetSoundResponse = ctx
        .call(DISCOVERY, "GetSound", Some(&stranger), &GetSoundRequest { sound_id, ..Default::default() })
        .await
        .unwrap();
    assert!(sound.sound.origin_short_id.is_empty(), "the sound does not lead to the short");
    assert!(ctx.get(Some(&follower), &short.id).await.is_ok());

    ctx.deliver_lock_change(&owner).await;
    assert!(!ctx.row(&short.id).await.listed);
    assert_eq!(hashtag(&ctx, None, &tag).await[0], "HASHTAG_NOT_FOUND", "the hashtag no longer counts it");
    assert!(search_docs(&ctx, &short.id).await.last().unwrap().is_none(), "out of search");
    let events = ctx.app.events_by("shorts.short.visibility_changed", owner.id).await;
    let last = events.last().expect("the lock changes the short's reach");
    assert_eq!((last.data["id"].as_str(), last.data["visibility"].as_i64()), (Some(short.id.as_str()), Some(6)));
    assert_eq!(last.data["visible_to"], serde_json::json!([follower.id.to_string()]));
    ctx.deliver_lock_change(&owner).await;
    assert_eq!(ctx.app.events_by("shorts.short.visibility_changed", owner.id).await.len(), events.len(), "idempotent");

    ctx.set_locked(&owner, false).await;
    ctx.deliver_lock_change(&owner).await;
    assert!(ctx.get(Some(&stranger), &short.id).await.is_ok(), "unlocked: open again");
    assert_eq!(hashtag(&ctx, None, &tag).await, serde_json::json!(["1", "1"]));
    let last = ctx.app.events_by("shorts.short.visibility_changed", owner.id).await.pop().unwrap();
    assert!(last.data["visible_to"].is_null());
}

#[tokio::test]
async fn passes_of_one_lock_running_at_once_change_each_short_once() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let channel = ctx.channel(&owner, "ch").await;
    for caption in ["一本目", "二本目", "三本目"] {
        ctx.short(&owner, &channel, caption).await;
    }
    ctx.set_locked(&owner, true).await;
    let passes = futures::future::join_all((0..4).map(|_| ctx.shorts.sync_owner_lock(owner.id))).await;
    let changed: u64 = passes.into_iter().map(|pass| pass.expect("a pass")).sum();
    assert_eq!(changed, 3, "each short changes once, whichever pass gets it");
    assert_eq!(ctx.app.events_by("shorts.short.visibility_changed", owner.id).await.len(), 3);
}

#[tokio::test]
async fn a_lock_with_more_followers_than_an_event_can_name_names_nobody() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    // More followers than `visible_to` may list (made directly, as the social API would).
    let prefix = unique("crowd");
    sqlx::query(
        "WITH crowd AS (
             INSERT INTO users (handle, display_name)
             SELECT $1 || n, 'crowd' FROM generate_series(1, $2) AS n RETURNING id
         )
         INSERT INTO follows (follower_id, followee_id) SELECT id, $3 FROM crowd",
    )
    .bind(&prefix)
    .bind(tokuly_core::events::MAX_VISIBLE_TO as i32 + 1)
    .bind(owner.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let channel = ctx.channel(&owner, "ch").await;
    let short = ctx.short(&owner, &channel, "みんなへ").await;
    ctx.set_locked(&owner, true).await;
    ctx.deliver_lock_change(&owner).await;
    let last = ctx.app.events_by("shorts.short.visibility_changed", owner.id).await.pop().expect("announced");
    assert_eq!(last.data["id"], short.id);
    assert_eq!(last.data["visible_to"], serde_json::json!([]), "too many to name: withdraws from everyone");
}

#[tokio::test]
async fn a_lock_never_widens_a_short_that_was_announced_to_nobody() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let channel = ctx.channel(&owner, "ch").await;
    let public = ctx.short(&owner, &channel, "公開").await;
    let unlisted = ctx
        .short_with(&owner, &channel, "限定", |request| request.visibility = Visibility::VISIBILITY_UNLISTED.into())
        .await;
    ctx.set_locked(&owner, true).await;
    ctx.deliver_lock_change(&owner).await;
    let events = ctx.app.events_by("shorts.short.visibility_changed", owner.id).await;
    let visibility_of = |short: &Short| {
        events.iter().find(|event| event.data["id"] == short.id).map(|event| event.data["visibility"].clone())
    };
    assert_eq!(visibility_of(&public), Some(serde_json::json!(6)));
    assert_eq!(visibility_of(&unlisted), Some(serde_json::json!(3)), "not widened to friends in the feed");
}

#[tokio::test]
async fn a_hashtags_number_leaves_a_just_locked_or_suspended_account_out() {
    let ctx = start().await;
    let (author, other) = (ctx.app.user("author").await, ctx.app.user("other").await);
    let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
    ctx.follow(&follower, &author).await;
    let (shared, theirs) = (unique("all"), unique("one"));
    let (a, b) = (ctx.channel(&author, "a").await, ctx.channel(&other, "b").await);
    ctx.short(&author, &a, &format!("a #{shared} #{theirs}")).await;
    ctx.short(&other, &b, &format!("b #{shared}")).await;
    let numbers = async |viewer: Option<&TestUser>| {
        [hashtag(&ctx, viewer, &shared).await[0].clone(), hashtag(&ctx, viewer, &theirs).await[0].clone()]
    };
    assert_eq!(numbers(Some(&stranger)).await, ["2", "1"]);

    // The worker has heard of nothing yet.
    ctx.set_locked(&author, true).await;
    for viewer in [Some(&stranger), None] {
        assert_eq!(hashtag(&ctx, viewer, &shared).await, serde_json::json!(["1", "1"]), "number and page agree");
        assert_eq!(numbers(viewer).await, ["1", "HASHTAG_NOT_FOUND"], "locked");
    }
    for viewer in [Some(&follower), Some(&author)] {
        assert_eq!(hashtag(&ctx, viewer, &shared).await, serde_json::json!(["2", "2"]), "number and page agree");
        assert_eq!(hashtag(&ctx, viewer, &theirs).await, serde_json::json!(["1", "1"]), "who sees the short");
    }
    ctx.set_locked(&author, false).await;
    assert_eq!(numbers(Some(&stranger)).await, ["2", "1"], "unlocked");
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(author.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(numbers(None).await, ["1", "HASHTAG_NOT_FOUND"], "suspended");
}

/// A hashtag that only the shorts of a just locked account carry is there for that account and its followers, whatever
/// the account's age, and for a minor their own marked short with it.
#[tokio::test]
async fn a_hashtag_of_a_just_locked_account_alone_is_there_for_itself_and_its_followers() {
    let ctx = start().await;
    let follower = ctx.app.user_aged("follower", Some(30)).await;
    let stranger = ctx.app.user_aged("stranger", Some(30)).await;
    for age in [30, 17] {
        let author = ctx.app.user_aged("author", Some(age)).await;
        ctx.follow(&follower, &author).await;
        let channel = ctx.channel(&author, "a").await;
        let (open, marked) = (unique("open"), unique("marked"));
        ctx.short(&author, &channel, &format!("#{open}")).await;
        let short = ctx.short(&author, &channel, &format!("#{open} #{marked}")).await;
        // Staff may mark a short of anybody.
        let core = &ctx.app.core;
        let kind = tokuly_proto::common::SubjectType::SUBJECT_TYPE_SHORT;
        let mut tx = core.db.begin().await.unwrap();
        let marks = core.subjects.marks(kind).unwrap();
        tokuly_core::adults_only::mark_by_staff(&mut tx, marks, kind, id(&short.id), true).await.unwrap();
        tx.commit().await.unwrap();

        ctx.set_locked(&author, true).await;
        for viewer in [&author, &follower] {
            let who = format!("{} of an account of {age}", viewer.handle);
            assert_eq!(hashtag(&ctx, Some(viewer), &open).await, serde_json::json!(["2", "2"]), "{who}");
            assert_eq!(hashtag(&ctx, Some(viewer), &marked).await, serde_json::json!(["1", "1"]), "{who}: marked");
        }
        for viewer in [Some(&stranger), None] {
            for tag in [&open, &marked] {
                assert_eq!(hashtag(&ctx, viewer, tag).await[0], "HASHTAG_NOT_FOUND", "{age}");
            }
        }
    }
}

/// The uses of a sound, the remixes of a short and the sounds offered, against the lists behind them.
#[tokio::test]
async fn uses_and_remixes_leave_a_just_locked_or_suspended_account_out() {
    let ctx = start().await;
    let (maker, author, other) =
        (ctx.app.user("maker").await, ctx.app.user("author").await, ctx.app.user("other").await);
    let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
    ctx.follow(&follower, &author).await;
    let (m, a, o) = (ctx.channel(&maker, "m").await, ctx.channel(&author, "a").await, ctx.channel(&other, "o").await);
    let original = ctx.short(&maker, &m, "original").await;
    let sound_id = original.sound.as_option().unwrap().id.clone();
    let using = |request: &mut CreateShortRequest| {
        let sound = SoundInput { sound: Some(sound_input::Sound::SoundId(sound_id.clone())), ..Default::default() };
        request.sound = buffa::MessageField::some(sound);
        request.remix = buffa::MessageField::some(RemixInput {
            short_id: original.id.clone(),
            kind: RemixKind::REMIX_KIND_REMIX.into(),
            ..Default::default()
        });
    };
    let track = unique("track");
    let named = |request: &mut CreateShortRequest| {
        let track = ExternalTrack { title: track.clone(), artist: "someone".into(), ..Default::default() };
        let sound = SoundInput { sound: Some(sound_input::Sound::External(Box::new(track))), ..Default::default() };
        request.sound = buffa::MessageField::some(sound);
    };
    ctx.short_with(&author, &a, "theirs", using).await;
    ctx.short_with(&other, &o, "kept", using).await;
    ctx.short_with(&author, &a, "the only one", named).await;
    // The uses of the sound (the original is one), the remixes, and how often the track is said to be used when offered.
    let numbers = async |viewer: Option<&TestUser>, lists: bool| {
        let request = GetSoundRequest { sound_id: sound_id.clone(), ..Default::default() };
        let sound: GetSoundResponse = ctx.call(DISCOVERY, "GetSound", viewer, &request).await.unwrap();
        let uses = sound.sound.as_option().unwrap().use_count;
        let request = ListSoundShortsRequest { sound_id: sound_id.clone(), ..Default::default() };
        let listed: ListSoundShortsResponse = ctx.call(DISCOVERY, "ListSoundShorts", viewer, &request).await.unwrap();
        assert!(!lists || uses as usize == listed.shorts.len(), "uses");
        let short = ctx.get(viewer, &original.id).await.unwrap();
        assert_eq!(short.sound.as_option().unwrap().use_count, uses, "the sound on a short");
        let request = ListRemixesRequest { short_id: original.id.clone(), ..Default::default() };
        let listed: ListRemixesResponse = ctx.call(SHORTS, "ListRemixes", viewer, &request).await.unwrap();
        assert!(!lists || short.remix_count as usize == listed.shorts.len(), "remixes");
        [uses, short.remix_count]
    };
    let offered = async |viewer: &TestUser| {
        let request = SuggestSoundsRequest { query: track.clone(), ..Default::default() };
        let found: SuggestSoundsResponse = ctx.call(DISCOVERY, "SuggestSounds", Some(viewer), &request).await.unwrap();
        found.sounds.iter().map(|sound| sound.use_count).collect::<Vec<_>>()
    };
    // `strangers`, `tied`: whether the author's shorts are there for others, and for the author and who follows them.
    let agree = async |when: &str, strangers: bool, tied: bool| {
        let viewers = [(Some(&stranger), strangers), (None, strangers), (Some(&follower), tied), (Some(&author), tied)];
        for (viewer, there) in viewers {
            let expected = if there { [3, 2] } else { [2, 1] };
            assert_eq!(numbers(viewer, true).await, expected, "{when}");
            if let Some(viewer) = viewer {
                assert_eq!(offered(viewer).await, if there { vec![1] } else { vec![] }, "{when}: offered");
            }
        }
    };
    agree("open", true, true).await;
    ctx.set_locked(&author, true).await;
    agree("locked, before the event", false, true).await;
    ctx.deliver_lock_change(&author).await;
    agree("locked, after it", false, false).await;
    ctx.set_locked(&author, false).await;
    ctx.deliver_lock_change(&author).await;
    agree("unlocked", true, true).await;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(author.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    // The lists follow with the event.
    for viewer in [Some(&stranger), None] {
        assert_eq!(numbers(viewer, false).await, [2, 1], "suspended");
    }
    assert!(offered(&stranger).await.is_empty(), "suspended: offered");
}
