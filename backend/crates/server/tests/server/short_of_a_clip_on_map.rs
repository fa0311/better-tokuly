//! A short made from somebody else's clip, on the maps of those its source
//! reaches. The one test of its module, and so alone with its events: its
//! source closes and opens again, and `World::relay` of a test beside it would
//! read while it is closed and say so once it is open.
use serde_json::json;
use tokuly_media::testing::ready_video;
use tokuly_proto::{common::SubjectType, media::AssetPurpose};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::wheres::{World, gone, gone_by_reading, text, video};

/// A short made from somebody else's clip is on the map of those its source
/// reaches at that moment.
#[tokio::test]
async fn a_short_is_on_the_map_only_of_those_its_source_reaches() {
    let world = World::start().await;
    let world = &world;
    let db = &world.app.core.db;
    let channel_of = async |user: &TestUser| {
        let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let channel = world
            .call(user, "video.v1.ChannelService/CreateChannel", json!({ "handle": handle, "name": "散歩" }))
            .await;
        text(&channel["channel"]["summary"]["id"])
    };
    // Far's video is what the clip was cut from.
    let film = ready_video(&world.app.core, world.far.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.expect("video").id;
    let source = json!({
        "channelId": channel_of(&world.far).await,
        "assetId": film,
        "title": "もとの動画",
        "visibility": "VISIBILITY_PUBLIC",
    });
    let source = world.call(&world.far, "video.v1.VideoService/CreateVideo", source).await;
    let source_id: Uuid = text(&source["video"]["summary"]["id"]).parse().unwrap();
    world.call(&world.far, "video.v1.VideoService/PublishVideo", json!({ "videoId": source_id })).await;

    let short = json!({
        "channelId": channel_of(&world.author).await,
        "assetId": video(world, AssetPurpose::ASSET_PURPOSE_SHORT).await,
        "visibility": "VISIBILITY_FRIENDS",
        "onMap": true,
    });
    let short = text(&world.post("shorts.v1.ShortService/CreateShort", short).await["short"]["id"]);
    let clip = Uuid::now_v7();
    sqlx::query(
        "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, video_id, title, start_seconds,
                                 duration_seconds, status, asset_id)
         SELECT $1, left($1::text, 8), s.owner_id, v.channel_id, v.owner_id, v.id, '神回', 0, 5, 2, s.asset_id
         FROM shorts s, videos v WHERE s.id = $2::uuid AND v.id = $3",
    )
    .bind(clip)
    .bind(&short)
    .bind(source_id)
    .execute(db)
    .await
    .unwrap();
    sqlx::query("UPDATE shorts SET source_type = $2, source_id = $3, owns_asset = false WHERE id = $1::uuid")
        .bind(&short)
        .bind(SubjectType::SUBJECT_TYPE_CLIP as i32)
        .bind(clip)
        .execute(db)
        .await
        .unwrap();
    let on_nears_map = async || world.map_of(&world.near).await.iter().any(|(id, _)| *id == short);
    let near_is = async |years: i32| {
        sqlx::query("UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date WHERE id = $1")
            .bind(world.near.id)
            .bind(years)
            .execute(db)
            .await
            .unwrap();
    };
    let grown = world.app.user("grown").await;
    for (from, to) in [(&world.author, &grown), (&grown, &world.author)] {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    near_is(15).await;
    assert!(on_nears_map().await, "the source is open");
    let where_id = world.where_id(&grown, &short).await;
    let (mut nears, mut growns) = (world.open_app(&world.near).await, world.open_app(&grown).await);
    let mut fars = world.open_app(&world.far).await;
    let mut told = async |cause: &str, near: bool, for_grown: bool| {
        world.relay().await;
        for (who, user, app, told) in
            [("Near", &world.near, &mut nears, near), ("an adult", &grown, &mut growns, for_grown)]
        {
            assert_eq!(gone(world, user, app).await.contains(&where_id), told, "{cause}: {who}");
        }
        assert!(!gone(world, &world.far, &mut fars).await.contains(&where_id), "{cause}: whose video it was cut from");
    };
    told("nothing yet", false, false).await;
    let restricted = json!({ "videoId": source_id, "adultsOnly": true });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", restricted).await;
    assert!(!on_nears_map().await, "the source was marked for adults and Near is 15");
    told("for adults", true, false).await;
    near_is(30).await;
    assert!(on_nears_map().await, "an adult");
    near_is(15).await;
    let corrected = json!({ "user_id": world.near.id, "minor": true });
    let key = tokuly_core::events::Key::of("user", world.near.id);
    tokuly_core::events::emit(db, "identity.user.birthdate_given", key, Some(world.near.id), &corrected).await.unwrap();
    told("Near turns out to be 15", true, false).await;
    near_is(30).await;
    assert!(on_nears_map().await, "and is 30 after all");
    let closed = json!({ "videoId": source_id, "visibility": "VISIBILITY_PRIVATE" });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", closed.clone()).await;
    assert!(!on_nears_map().await, "the source closed");
    told("the source closed", true, true).await;

    let opened = json!({ "videoId": source_id, "visibility": "VISIBILITY_PUBLIC" });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", opened.clone()).await;
    assert!(on_nears_map().await, "open again");
    world.where_id(&grown, &short).await;

    // What is said to be gone may arrive after the source opened again and the
    // map was read again: its number is between those of the two readings.
    let read = async || world.read_numbers(&world.near, SubjectType::SUBJECT_TYPE_SHORT, &short).await;
    let mut late = world.open_app(&world.near).await;
    let before = read().await;
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", closed).await;
    world.relay().await;
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", opened).await;
    let after = read().await;
    let said = gone_by_reading(world, &world.near, &mut late).await;
    let numbers: Vec<i64> = said.into_iter().filter(|(id, _)| *id == where_id).map(|(_, number)| number).collect();
    assert!(!numbers.is_empty(), "the source closed");
    for number in numbers {
        assert!(before.iter().all(|read| (1..number).contains(read)), "{before:?} is older than {number}");
        assert!(after.iter().all(|read| *read > number), "{after:?} is newer than {number}");
    }
    told("closed and opened again", true, true).await;
    let far = json!({ "userId": world.far.id });
    world.call(&world.near, "social.v1.FriendService/BlockUser", far.clone()).await;
    told("Near blocked the source's owner", true, false).await;
    world.call(&world.near, "social.v1.FriendService/UnblockUser", far).await;
    assert!(on_nears_map().await, "unblocked");
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(world.far.id).execute(db).await.unwrap();
    let banned = json!({ "user_id": world.far.id });
    let key = tokuly_core::events::Key::of("user", world.far.id);
    tokuly_core::events::emit(db, "identity.user.banned", key, Some(world.far.id), &banned).await.unwrap();
    told("the source's owner is suspended", true, true).await;
    assert!(world.map_of(&world.author).await.iter().any(|(id, _)| *id == short), "one's own stays");
}
