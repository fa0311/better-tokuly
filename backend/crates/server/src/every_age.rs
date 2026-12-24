//! One Tokuly for every age: what an account posts, publishes and opens for
//! everyone is the same at every age, and without a birthdate.
use serde_json::{Value, json};
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

const AGES: [Option<i32>; 7] = [Some(13), Some(15), Some(16), Some(17), Some(18), Some(30), None];

/// The answer, or the reason of the refusal in its place.
async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    match app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await {
        Ok(answer) => answer,
        Err(error) => json!({ "refused": error.reason }),
    }
}

/// What of an answer has to be the same for everybody: the value at `path`,
/// or the whole answer when it is not there (a refusal, for one).
fn at(answer: &Value, path: &str) -> Value {
    answer.pointer(path).unwrap_or(answer).clone()
}

fn name(prefix: &str) -> String {
    format!("{prefix}{}", tokuly_core::ids::random_base62(10).to_lowercase())
}

/// Makes one of each kind of thing for everyone, and says how each came out.
async fn open_everything(app: &TestApp, user: &TestUser) -> Vec<(&'static str, Value)> {
    let ready = async |purpose, kind| {
        tokuly_media::testing::ready_asset(&app.core, user.id, purpose, kind).await.expect("an upload").id.to_string()
    };
    let video_of = async |purpose| {
        tokuly_media::testing::ready_video(&app.core, user.id, purpose).await.expect("a video").id.to_string()
    };
    let public = "VISIBILITY_PUBLIC";
    let shibuya = json!({ "lat": 35.6595, "lng": 139.7005 });
    let mut made = Vec::new();

    let rules = ask(app, user, "notes.v1.NoteService/GetNoteRules", json!({})).await;
    ask(app, user, "notes.v1.NoteService/AgreeToNoteRules", json!({ "version": rules["version"] })).await;
    let tagged =
        json!({ "text": "ここにいる", "visibility": public, "place": { "name": "渋谷", "location": shibuya } });
    let note = ask(app, user, "notes.v1.NoteService/CreateNote", tagged).await;
    made.push(("note", at(&note, "/note/visibility")));
    made.push(("place on a note", at(&note, "/note/place/name")));
    for (kind, procedure) in [("note list", "NoteListService/CreateList"), ("note clip", "ClipService/CreateClip")] {
        let request = json!({ "name": kind, "public": true });
        let answer = ask(app, user, &format!("notes.v1.{procedure}"), request).await;
        let made_public = ["/list/public", "/clip/public"].iter().find_map(|path| answer.pointer(path)).cloned();
        made.push((kind, made_public.unwrap_or(answer)));
    }
    let request = json!({ "name": name("ch") });
    let answer = ask(app, user, "notes.v1.NoteChannelService/CreateChannel", request).await;
    made.push(("note channel", at(&answer, "/channel/isOwner")));

    let request = json!({ "handle": name("v"), "name": "チャンネル" });
    let channel = ask(app, user, "video.v1.ChannelService/CreateChannel", request).await;
    let channel_id = at(&channel, "/channel/summary/id");
    let request = json!({
        "channelId": channel_id, "title": "動画", "visibility": public,
        "assetId": video_of(AssetPurpose::ASSET_PURPOSE_VIDEO).await,
    });
    let video = ask(app, user, "video.v1.VideoService/CreateVideo", request).await;
    let video_id = at(&video, "/video/summary/id");
    let answer = ask(app, user, "video.v1.VideoService/PublishVideo", json!({ "videoId": video_id })).await;
    made.push(("video", at(&answer, "/video/summary/visibility")));
    let request = json!({ "videoId": video_id, "allowGuests": true });
    let answer = ask(app, user, "video.v1.WatchPartyService/CreateParty", request).await;
    made.push(("watch party with guests", at(&answer, "/session/party/allowGuests")));
    let request = json!({ "title": "リスト", "visibility": public });
    let answer = ask(app, user, "video.v1.PlaylistService/CreatePlaylist", request).await;
    made.push(("playlist", at(&answer, "/playlist/visibility")));
    let request = json!({
        "channelId": channel_id, "visibility": public,
        "assetId": video_of(AssetPurpose::ASSET_PURPOSE_SHORT).await,
    });
    let answer = ask(app, user, "shorts.v1.ShortService/CreateShort", request).await;
    made.push(("short", at(&answer, "/short/visibility")));
    let request = json!({ "channelId": channel_id, "title": "配信", "visibility": public });
    let answer = ask(app, user, "live.v1.LiveStreamService/CreateStream", request).await;
    made.push(("live stream", at(&answer, "/stream/summary/visibility")));

    let request = json!({ "title": "部屋", "audience": "SPACE_AUDIENCE_PUBLIC" });
    let answer = ask(app, user, "spaces.v1.SpaceService/CreateSpace", request).await;
    made.push(("audio room", at(&answer, "/space/audience")));
    let request = json!({ "title": "もくもく", "audience": "ROOM_AUDIENCE_PUBLIC" });
    let answer = ask(app, user, "school.v1.StudyRoomService/CreateStudyRoom", request).await;
    made.push(("study room", at(&answer, "/room/audience")));
    let request = json!({
        "name": "コミュニティ", "handle": name("c"), "category": "COMMUNITY_CATEGORY_GAME",
        "visibility": "COMMUNITY_VISIBILITY_PUBLIC", "language": "ja",
    });
    let answer = ask(app, user, "community.v1.CommunityService/CreateCommunity", request).await;
    made.push(("community", at(&answer, "/community/visibility")));
    let request = json!({ "name": "カフェ", "center": shibuya, "visibility": public });
    let answer = ask(app, user, "geo.v1.PlaceService/CreatePlace", request).await;
    made.push(("place", at(&answer, "/place/visibility")));

    let request = json!({ "name": "スタンプ" });
    let pack = ask(app, user, "stamp.v1.StampStudioService/CreatePack", request).await;
    let pack_id = at(&pack, "/pack/summary/id");
    let mut stamps = Vec::new();
    for n in 0..8 {
        let asset = ready(AssetPurpose::ASSET_PURPOSE_STAMP, AssetKind::ASSET_KIND_IMAGE).await;
        stamps.push(json!({ "name": format!("s{n}"), "assetId": asset }));
    }
    let request = json!({ "packId": pack_id, "stamps": stamps });
    ask(app, user, "stamp.v1.StampStudioService/AddStamps", request).await;
    let answer = ask(app, user, "stamp.v1.StampStudioService/SubmitPack", json!({ "packId": pack_id })).await;
    made.push(("stamp pack for the store", at(&answer, "/pack/summary/status")));
    let request = json!({
        "name": name("e"), "license": "じぶんでかいたよ",
        "assetId": ready(AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI, AssetKind::ASSET_KIND_IMAGE).await,
    });
    let answer = ask(app, user, "emoji.v1.EmojiSubmissionService/SubmitEmoji", request).await;
    made.push(("emoji for the catalogue", at(&answer, "/emoji/state")));

    let request = json!({
        "name": "割り勘", "redirectUris": ["https://warikan.example/callback"], "scopes": ["notes:read"],
        "clientType": "APP_CLIENT_TYPE_PUBLIC",
    });
    let created = ask(app, user, "dev.v1.AppService/CreateApp", request).await;
    let app_id = at(&created, "/app/id");
    let request = json!({ "appId": app_id, "name": "割り勘", "launchUrl": "https://warikan.example/app" });
    ask(app, user, "dev.v1.MiniAppService/SetMiniAppManifest", request).await;
    let answer = ask(app, user, "dev.v1.MiniAppService/SubmitMiniApp", json!({ "appId": app_id })).await;
    made.push(("mini app for the store", at(&answer, "/review/state")));
    made
}

#[tokio::test]
async fn what_is_opened_to_everyone_is_the_same_at_every_age() {
    let (app, _domains) = every_domain().await;
    let adult = open_everything(&app, &app.user_aged("adult", Some(30)).await).await;
    let refused: Vec<_> =
        adult.iter().filter(|(_, outcome)| !outcome.is_string() && outcome.as_bool() != Some(true)).collect();
    assert!(refused.is_empty(), "not opened: {refused:#?}");
    for years in AGES {
        let made = open_everything(&app, &app.user_aged("aged", years).await).await;
        for ((kind, outcome), (_, expected)) in made.iter().zip(&adult) {
            assert_eq!(outcome, expected, "{kind} at {years:?}");
        }
    }
}
