//! The list of who is together right now holds the places of every domain, each
//! for whom that domain tells of it and to a token only what its scopes read.
use std::collections::BTreeMap;

use serde_json::{Value, json};
use tokuly_media::testing::ready_asset;
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{procedure}: {}", error.reason))
}

/// As [`done`], and the ID at `path` of the answer.
async fn made(app: &TestApp, user: &TestUser, procedure: &str, path: &str, request: Value) -> String {
    let answer = done(app, user, procedure, request).await;
    answer.pointer(path).and_then(Value::as_str).unwrap_or_else(|| panic!("{procedure}: {answer}")).to_owned()
}

async fn befriend(app: &TestApp, a: &TestUser, b: &TestUser) {
    for (from, to) in [(a, b), (b, a)] {
        done(app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
}

/// The places `user` is shown, by kind: the title, and the names in it.
async fn places(app: &TestApp, user: &TestUser) -> BTreeMap<String, (String, Vec<String>)> {
    let answer = done(app, user, "spaces.v1.SpaceService/ListTogether", json!({})).await;
    let places = answer["places"].as_array().cloned().unwrap_or_default();
    let shown: BTreeMap<_, _> = places
        .iter()
        .map(|place| {
            let text = |field: &str| place[field].as_str().unwrap_or_default().to_owned();
            let people = place["people"].as_array().cloned().unwrap_or_default();
            let names = people.iter().map(|person| person["user"]["displayName"].as_str().unwrap().to_owned());
            assert!(text("path").starts_with('/'), "{place}");
            (text("kind").trim_start_matches("TOGETHER_KIND_").to_owned(), (text("title"), names.collect()))
        })
        .collect();
    assert_eq!(shown.len(), places.len(), "one of each kind: {answer}");
    shown
}

fn kinds(places: &BTreeMap<String, (String, Vec<String>)>) -> Vec<&str> {
    places.keys().map(String::as_str).collect()
}

const PUBLIC: &str = "VISIBILITY_PUBLIC";

/// A published video of `owner`.
async fn video_of(app: &TestApp, owner: &TestUser, title: &str) -> String {
    let handle = format!("t{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let channel = json!({ "handle": handle, "name": "ch" });
    let channel = made(app, owner, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", channel).await;
    let asset = ready_asset(&app.core, owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO, AssetKind::ASSET_KIND_VIDEO);
    let video =
        json!({ "channelId": channel, "assetId": asset.await.unwrap().id, "title": title, "visibility": PUBLIC });
    let video = made(app, owner, "video.v1.VideoService/CreateVideo", "/video/summary/id", video).await;
    done(app, owner, "video.v1.VideoService/PublishVideo", json!({ "videoId": video })).await;
    video
}

#[tokio::test]
async fn who_is_together_is_listed_from_every_domain_by_its_own_rule() {
    let (app, _domains) = every_domain().await;
    let (me, friend, mate) = (app.user("me").await, app.user("friend").await, app.user("mate").await);
    let stranger = app.user("stranger").await;
    for other in [&friend, &mate] {
        befriend(&app, &me, other).await;
    }
    assert!(places(&app, &me).await.is_empty());

    // The friend is in a room, a study room, a party and a group's call; the mate in the voice room of another group.
    let room = json!({ "title": "夜のラジオ", "audience": "SPACE_AUDIENCE_FRIENDS" });
    made(&app, &friend, "spaces.v1.SpaceService/CreateSpace", "/space/id", room).await;
    let study = json!({ "title": "英語", "audience": "ROOM_AUDIENCE_FRIENDS" });
    made(&app, &friend, "school.v1.StudyRoomService/CreateStudyRoom", "/room/id", study).await;
    let video = video_of(&app, &friend, "文化祭").await;
    let party = json!({ "videoId": video });
    let party = made(&app, &friend, "video.v1.WatchPartyService/CreateParty", "/session/party/id", party).await;
    let group = json!({ "name": "班", "memberIds": [me.id] });
    let group = made(&app, &friend, "chat.v1.ConversationService/CreateGroup", "/conversation/id", group).await;
    done(&app, &friend, "chat.v1.CallService/StartCall", json!({ "conversationId": group })).await;
    let hangout = json!({ "name": "いつメン", "memberIds": [me.id], "asksFirst": true });
    let hangout = made(&app, &mate, "chat.v1.ConversationService/CreateGroup", "/conversation/id", hangout).await;
    done(&app, &mate, "spaces.v1.GroupRoomService/JoinGroupRoom", json!({ "groupId": hangout })).await;

    // Asked into that group and not in it yet, and nobody told me of the party.
    assert_eq!(kinds(&places(&app, &me).await), ["CALL", "ROOM", "STUDY"]);
    let accept = json!({ "conversationId": hangout, "accept": true });
    done(&app, &me, "chat.v1.GroupInviteService/RespondToGroupInvitation", accept).await;
    let invite = json!({ "partyId": party, "userIds": [me.id] });
    done(&app, &friend, "video.v1.WatchPartyService/InviteToParty", invite).await;
    let everything = places(&app, &me).await;
    let of = |title: &str, name: &str| (title.to_owned(), vec![name.to_owned()]);
    assert_eq!(
        everything,
        BTreeMap::from([
            ("CALL".to_owned(), of("班", "friend")),
            ("HANGOUT".to_owned(), of("いつメン", "mate")),
            ("PARTY".to_owned(), of("文化祭", "friend")),
            ("ROOM".to_owned(), of("夜のラジオ", "friend")),
            ("STUDY".to_owned(), of("英語", "friend")),
        ])
    );
    assert!(places(&app, &stranger).await.is_empty());

    // A token reads here what its scopes read elsewhere.
    for (scopes, sees) in [
        (vec!["spaces:read", "social:read"], vec!["ROOM"]),
        (vec!["spaces:read", "social:read", "school:read"], vec!["ROOM", "STUDY"]),
        (vec!["spaces:read", "social:read", "video:read", "chat:read"], vec!["CALL", "HANGOUT", "PARTY", "ROOM"]),
    ] {
        let token = json!({ "name": "t", "scopes": scopes });
        let token = made(&app, &me, "dev.v1.TokenService/CreateToken", "/secret", token).await;
        let app_of_mine = TestUser { token, ..me.clone() };
        assert_eq!(kinds(&places(&app, &app_of_mine).await), sees, "{scopes:?}");
    }

    // Over, it is gone.
    done(&app, &friend, "video.v1.WatchPartyService/EndParty", json!({ "partyId": party })).await;
    assert_eq!(kinds(&places(&app, &me).await), ["CALL", "HANGOUT", "ROOM", "STUDY"]);

    // Behind a block nothing they host is left; the group is still both's, as its call is.
    done(&app, &friend, "social.v1.FriendService/BlockUser", json!({ "userId": me.id })).await;
    assert_eq!(kinds(&places(&app, &me).await), ["CALL", "HANGOUT"]);
}

/// In a room of somebody else's, a friend is seen as long as they show it.
#[tokio::test]
async fn a_friend_who_hides_it_leads_nobody_to_a_strangers_room() {
    let (app, _domains) = every_domain().await;
    let (me, friend, host) = (app.user("me").await, app.user("friend").await, app.user("host").await);
    befriend(&app, &me, &friend).await;
    let room = json!({ "title": "ひろば", "audience": "SPACE_AUDIENCE_PUBLIC" });
    let room = made(&app, &host, "spaces.v1.SpaceService/CreateSpace", "/space/id", room).await;
    let study = json!({ "title": "自習", "audience": "ROOM_AUDIENCE_PUBLIC" });
    let study = made(&app, &host, "school.v1.StudyRoomService/CreateStudyRoom", "/room/id", study).await;
    assert!(places(&app, &me).await.is_empty(), "public rooms with nobody one knows");

    done(&app, &friend, "spaces.v1.SpaceService/JoinSpace", json!({ "spaceId": room })).await;
    done(&app, &friend, "school.v1.StudyRoomService/JoinStudyRoom", json!({ "roomId": study })).await;
    let shown = places(&app, &me).await;
    assert_eq!(kinds(&shown), ["ROOM", "STUDY"]);
    assert_eq!(shown["ROOM"].1, ["friend"]);

    let hide = json!({ "privacyChange": { "shareOnlineStatus": false } });
    done(&app, &friend, "identity.v1.AccountService/UpdateSettings", hide).await;
    assert_eq!(kinds(&places(&app, &me).await), ["STUDY"]);
    let hide = json!({ "studyVisibility": "STUDY_VISIBILITY_NOBODY" });
    done(&app, &friend, "school.v1.SchoolService/UpdateSchoolSettings", hide).await;
    assert!(places(&app, &me).await.is_empty());
}
