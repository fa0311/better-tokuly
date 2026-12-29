//! The card of a link and the page behind it, for somebody in a block with
//! whoever the thing belongs to: both are there or neither is. A card that was
//! gone where the page opens would tell of the block.
use serde_json::{Value, json};
use tokuly_core::prelude::*;
use tokuly_media::testing::{ready_asset, ready_image, ready_video};
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: &Value) -> Result<Value, String> {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), request).await;
    answer.map_err(|error| error.reason)
}

/// A call that has to work, and the text at `path` of its answer.
async fn make(app: &TestApp, user: &TestUser, procedure: &str, path: &str, request: Value) -> String {
    let answer = ask(app, user, procedure, &request).await.unwrap_or_else(|reason| panic!("{procedure}: {reason}"));
    answer.pointer(path).and_then(Value::as_str).unwrap_or_else(|| panic!("{procedure}: {answer}")).to_owned()
}

fn unique(prefix: &str) -> String {
    format!("{prefix}{}", tokuly_core::ids::random_base62(10).to_lowercase())
}

/// A thing of the owner's.
struct Thing {
    link: String,
    /// The call its page opens with.
    page: (&'static str, Value),
    /// Whether it stays with somebody in a block with the owner.
    stays: bool,
}

/// One of each kind whose link has a card, all of them open to `friends`.
async fn things_of(app: &TestApp, owner: &TestUser, moderator: &TestUser, friends: [&TestUser; 2]) -> Vec<Thing> {
    let mut things = Vec::new();
    let mut add = |link: String, page: &'static str, request: Value, stays: bool| {
        things.push(Thing { link, page: (page, request), stays });
    };
    let them = json!(friends.map(|friend| friend.id));
    let soon = json!({ "startAt": (now() + chrono::Duration::days(3)).to_rfc3339(), "timeZone": "Asia/Tokyo" });

    let request = json!({ "title": "花火", "time": soon, "inviteeIds": them });
    let plan = make(app, owner, "plans.v1.PlanService/CreatePlan", "/plan/id", request).await;
    add(format!("/plans/{plan}"), "plans.v1.PlanService/GetPlan", json!({ "planId": plan }), true);
    let request = json!({ "title": "いつにする？", "slots": [{ "startAt": soon["startAt"] }], "inviteeIds": them });
    let poll = make(app, owner, "plans.v1.PollService/CreatePoll", "/poll/id", request).await;
    add(format!("/plans/polls/{poll}"), "plans.v1.PollService/GetPoll", json!({ "pollId": poll }), true);

    let handle = unique("g");
    let request = json!({
        "name": "散歩部", "handle": handle, "category": "COMMUNITY_CATEGORY_CLUB",
        "visibility": "COMMUNITY_VISIBILITY_PUBLIC",
    });
    let community = make(app, owner, "community.v1.CommunityService/CreateCommunity", "/community/id", request).await;
    let of_community = json!({ "communityId": community });
    for friend in friends {
        ask(app, friend, "community.v1.CommunityService/JoinCommunity", &of_community).await.expect("joined");
    }
    add(format!("/g/{handle}"), "community.v1.CommunityService/GetCommunity", of_community.clone(), true);
    let request = json!({ "communityId": community, "title": "オフ会", "time": soon, "place": { "name": "カフェ" } });
    let event = make(app, owner, "plans.v1.PlanService/CreatePlan", "/plan/id", request).await;
    add(format!("/g/{handle}/events/{event}"), "plans.v1.PlanService/GetPlan", json!({ "planId": event }), true);
    let boards = "community.v1.CommunityBoardService/ListChannels";
    let board = make(app, owner, boards, "/channels/0/id", of_community).await;
    let request = json!({ "channelId": board, "title": "道", "body": "どこ歩く？" });
    let thread = make(app, owner, "community.v1.CommunityBoardService/CreateThread", "/thread/id", request).await;
    let page = "community.v1.CommunityBoardService/GetThread";
    add(format!("/g/{handle}/t/{thread}"), page, json!({ "threadId": thread }), false);

    let request = json!({ "name": "たまり場", "memberIds": them });
    let group = make(app, owner, "chat.v1.ConversationService/CreateGroup", "/conversation/id", request).await;
    let page = "spaces.v1.GroupRoomService/GetGroupRoom";
    add(format!("/spaces/hangouts/{group}"), page, json!({ "groupId": group }), true);
    let request = json!({ "title": "よる", "audience": "SPACE_AUDIENCE_PUBLIC" });
    let space = make(app, owner, "spaces.v1.SpaceService/CreateSpace", "/space/id", request).await;
    add(format!("/spaces/{space}"), "spaces.v1.SpaceService/GetSpace", json!({ "spaceId": space }), false);

    let pack = json!({ "name": unique("pack") });
    let pack = make(app, owner, "stamp.v1.StampStudioService/CreatePack", "/pack/summary/id", pack).await;
    let mut stamps = Vec::new();
    for n in 0..8 {
        let picture = ready_asset(&app.core, owner.id, AssetPurpose::ASSET_PURPOSE_STAMP, AssetKind::ASSET_KIND_IMAGE);
        stamps.push(json!({ "name": format!("s{n}"), "assetId": picture.await.unwrap().id }));
    }
    let of_pack = json!({ "packId": pack });
    let request = json!({ "packId": pack, "stamps": stamps });
    ask(app, owner, "stamp.v1.StampStudioService/AddStamps", &request).await.unwrap();
    ask(app, owner, "stamp.v1.StampStudioService/SubmitPack", &of_pack).await.unwrap();
    ask(app, moderator, "stamp.v1.StampReviewService/ApprovePack", &of_pack).await.unwrap();
    add(format!("/stamps/{pack}"), "stamp.v1.StampStoreService/GetPack", of_pack, true);

    let name = unique("e");
    let picture = ready_image(&app.core, moderator.id, AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI).await.unwrap().id;
    let request = json!({ "name": name, "license": "じぶんでかいたよ", "assetId": picture, "authorId": owner.id });
    ask(app, moderator, "emoji.v1.EmojiAdminService/AddEmoji", &request).await.unwrap();
    add(format!("/emoji/{name}"), "emoji.v1.EmojiService/GetEmoji", json!({ "emoji": name }), true);

    let place = json!({
        "name": "公園", "center": { "latitude": 35.0, "longitude": 139.0 }, "radiusMeters": 100,
        "visibility": "VISIBILITY_PUBLIC",
    });
    let place = make(app, owner, "geo.v1.PlaceService/CreatePlace", "/place/id", place).await;
    add(format!("/places/{place}"), "geo.v1.PlaceService/GetPlace", json!({ "placeId": place }), false);

    let profile = json!({ "handle": owner.handle });
    add(format!("/u/{}", owner.handle), "identity.v1.ProfileService/GetProfile", profile, false);
    let video = video_of(app, owner).await;
    add(format!("/watch/{video}"), "video.v1.VideoService/GetVideo", json!({ "videoId": video }), false);
    let party = json!({ "videoId": video });
    let party = make(app, owner, "video.v1.WatchPartyService/CreateParty", "/session/party/code", party).await;
    add(format!("/party/{party}"), "video.v1.WatchPartyService/PreviewParty", json!({ "code": party }), false);
    let clip = clip_of(app, owner, &video).await;
    add(format!("/clip/{clip}"), "live.v1.ClipService/GetClip", json!({ "clipId": clip }), false);
    things
}

async fn video_of(app: &TestApp, owner: &TestUser) -> String {
    let request = json!({ "handle": unique("v"), "name": "チャンネル" });
    let channel = make(app, owner, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", request).await;
    let film = ready_video(&app.core, owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap().id;
    let request = json!({ "channelId": channel, "title": "動画", "visibility": "VISIBILITY_PUBLIC", "assetId": film });
    let video = make(app, owner, "video.v1.VideoService/CreateVideo", "/video/summary/id", request).await;
    ask(app, owner, "video.v1.VideoService/PublishVideo", &json!({ "videoId": video })).await.unwrap();
    video
}

/// A clip that `cutter` cut from `video`, as the worker leaves it.
async fn clip_of(app: &TestApp, cutter: &TestUser, video: &str) -> Uuid {
    let clip = Uuid::now_v7();
    let cut = ready_video(&app.core, cutter.id, AssetPurpose::ASSET_PURPOSE_SHORT).await.unwrap().id;
    sqlx::query(
        "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, video_id, title, start_seconds,
                                 duration_seconds, status, asset_id)
         SELECT $1, right($1::text, 11), $2, v.channel_id, v.owner_id, v.id, '神回', 0, 5, 2, $4
         FROM videos v WHERE v.id = $3::uuid",
    )
    .bind(clip)
    .bind(cutter.id)
    .bind(video)
    .bind(cut)
    .execute(&app.core.db)
    .await
    .unwrap();
    clip
}

#[tokio::test]
async fn a_card_is_there_for_whom_its_page_opens() {
    let (app, _domains) = every_domain().await;
    let (app, owner) = (&app, &app.user("owner").await);
    let moderator = app.user_with_roles("moderator", &["moderator"]).await;
    let (blocked, blocking) = (&app.user("blocked").await, &app.user("blocking").await);
    for friend in [blocked, blocking] {
        for (from, to) in [(owner, friend), (friend, owner)] {
            let request = json!({ "userId": to.id });
            ask(app, from, "social.v1.FriendService/SendFriendRequest", &request).await.expect("friends");
        }
    }
    let things = things_of(app, owner, &moderator, [blocked, blocking]).await;
    // What the owner of the blocks cut from the footage of each of them.
    let mut cut = Vec::new();
    for friend in [blocked, blocking] {
        let clip = clip_of(app, owner, &video_of(app, friend).await).await;
        let page = ("live.v1.ClipService/GetClip", json!({ "clipId": clip }));
        cut.push(Thing { link: format!("/clip/{clip}"), page, stays: true });
    }

    for across_a_block in [false, true] {
        if across_a_block {
            for (from, to) in [(owner, blocked), (blocking, owner)] {
                ask(app, from, "social.v1.FriendService/BlockUser", &json!({ "userId": to.id })).await.expect("block");
            }
        }
        for (viewer, own) in [blocked, blocking].into_iter().zip(&cut) {
            for thing in things.iter().chain([own]) {
                let who = format!("{} for {}, across a block: {across_a_block}", thing.link, viewer.handle);
                let (page, request) = &thing.page;
                let opened = ask(app, viewer, page, request).await;
                assert_eq!(opened.is_ok(), thing.stays || !across_a_block, "{page} {who}: {opened:?}");
                let urls =
                    json!({ "urls": [app.core.cfg.public_url().trim_end_matches('/').to_owned() + &thing.link] });
                let answer = ask(app, viewer, "engagement.v1.EngagementService/ResolveLinks", &urls).await.unwrap();
                let card = &answer["targets"][0];
                assert_eq!(card["subject"]["available"] == true, opened.is_ok(), "{who}: {card}");
                assert!(!across_a_block || card["owner"].is_null(), "it names nobody: {who}: {card}");
            }
        }
    }
}
