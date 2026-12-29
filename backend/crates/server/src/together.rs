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

/// What `user` is shown of `group`, by kind and title, as the group's page asks it.
async fn of_group(app: &TestApp, user: &TestUser, group: &str) -> Vec<(String, String)> {
    let answer = done(app, user, "spaces.v1.SpaceService/ListTogether", json!({})).await;
    let mut shown: Vec<_> = answer["places"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|place| place["groupId"].as_str().unwrap_or_default() == group)
        .map(|place| {
            let text = |field: &str| place[field].as_str().unwrap_or_default().to_owned();
            (text("kind").trim_start_matches("TOGETHER_KIND_").to_owned(), text("title"))
        })
        .collect();
    shown.sort();
    shown
}

/// A party and a study room started from a group are on its page for whoever finds them in the list anyway:
/// the group they are of is one word more about a place, and opens none.
#[tokio::test]
async fn what_was_started_from_a_group_says_so_to_its_members() {
    let (app, _domains) = every_domain().await;
    let (host, member) = (app.user("host").await, app.user("member").await);
    let (late, guest) = (app.user("late").await, app.user("guest").await);
    for other in [&member, &late, &guest] {
        befriend(&app, &host, other).await;
    }
    let group = json!({ "name": "班", "memberIds": [member.id] });
    let group = made(&app, &host, "chat.v1.ConversationService/CreateGroup", "/conversation/id", group).await;
    let video = video_of(&app, &host, "文化祭").await;
    let party = json!({ "videoId": video, "groupId": group });
    let party = made(&app, &host, "video.v1.WatchPartyService/CreateParty", "/session/party/id", party).await;
    let study = json!({ "title": "英語", "audience": "ROOM_AUDIENCE_INVITED", "groupId": group });
    let study = made(&app, &host, "school.v1.StudyRoomService/CreateStudyRoom", "/room/id", study).await;
    done(&app, &host, "spaces.v1.GroupRoomService/JoinGroupRoom", json!({ "groupId": group })).await;
    done(&app, &host, "chat.v1.CallService/StartCall", json!({ "conversationId": group })).await;

    let place = |kind: &str, title: &str| (kind.to_owned(), title.to_owned());
    let everything = [place("CALL", "班"), place("HANGOUT", "班"), place("PARTY", "文化祭"), place("STUDY", "英語")];
    assert_eq!(of_group(&app, &member, &group).await, everything);

    // Without a group, a place is of none.
    let other = video_of(&app, &member, "体育祭").await;
    let other = json!({ "videoId": other });
    let other = made(&app, &member, "video.v1.WatchPartyService/CreateParty", "/session/party/id", other).await;
    let invite = json!({ "partyId": other, "userIds": [host.id] });
    done(&app, &member, "video.v1.WatchPartyService/InviteToParty", invite).await;
    assert_eq!(of_group(&app, &host, "").await, [place("PARTY", "体育祭")]);
    assert!(!of_group(&app, &host, &group).await.contains(&place("PARTY", "体育祭")));

    // Asked by name and not in the group: the places are theirs to enter, and nothing is said of the group.
    let invite = json!({ "partyId": party, "userIds": [guest.id] });
    done(&app, &host, "video.v1.WatchPartyService/InviteToParty", invite).await;
    let invite = json!({ "roomId": study, "userIds": [guest.id] });
    done(&app, &host, "school.v1.StudyRoomService/InviteToStudyRoom", invite).await;
    assert_eq!(of_group(&app, &guest, &group).await, []);
    assert_eq!(of_group(&app, &guest, "").await, [place("PARTY", "文化祭"), place("STUDY", "英語")]);

    // In the group since, and asked to neither: no page tells them of what the list does not.
    let add = json!({ "conversationId": group, "userIds": [late.id] });
    done(&app, &host, "chat.v1.ConversationService/AddMembers", add).await;
    assert_eq!(of_group(&app, &late, &group).await, [place("CALL", "班"), place("HANGOUT", "班")]);

    // A token that may not read chats is not told which of them it is.
    let token = json!({ "name": "t", "scopes": ["spaces:read", "social:read", "video:read", "school:read"] });
    let token = made(&app, &member, "dev.v1.TokenService/CreateToken", "/secret", token).await;
    let app_of_theirs = TestUser { token, ..member.clone() };
    assert_eq!(of_group(&app, &app_of_theirs, &group).await, []);
    assert!(of_group(&app, &app_of_theirs, "").await.contains(&place("PARTY", "文化祭")));

    // Over, it is off the page; and behind a block so is what the other hosts.
    done(&app, &host, "video.v1.WatchPartyService/EndParty", json!({ "partyId": party })).await;
    assert!(!of_group(&app, &member, &group).await.contains(&place("PARTY", "文化祭")));
    done(&app, &host, "social.v1.FriendService/BlockUser", json!({ "userId": member.id })).await;
    assert_eq!(of_group(&app, &member, &group).await, [place("CALL", "班"), place("HANGOUT", "班")]);
}

/// Of each place `user` is shown: its title, who else is named in it, and whether they are inside.
async fn found(app: &TestApp, user: &TestUser) -> Vec<(String, Vec<String>, bool)> {
    let answer = done(app, user, "spaces.v1.SpaceService/ListTogether", json!({})).await;
    let mut found: Vec<_> = answer["places"]
        .as_array()
        .into_iter()
        .flatten()
        .map(|place| {
            let people = place["people"].as_array().into_iter().flatten();
            let names = people.map(|person| person["user"]["displayName"].as_str().unwrap().to_owned()).collect();
            (place["title"].as_str().unwrap_or_default().to_owned(), names, place["joined"] == true)
        })
        .collect();
    found.sort();
    found
}

fn at(title: &str, names: &[&str], joined: bool) -> (String, Vec<String>, bool) {
    (title.to_owned(), names.iter().map(|name| (*name).to_owned()).collect(), joined)
}

/// A group of `host`'s with `member` in it, who is no friend of theirs, and `late`, a friend who is not in it yet.
async fn circle(app: &TestApp, host: &TestUser, member: &TestUser, late: &TestUser) -> String {
    let mate = app.user("mate").await;
    for (a, b) in [(host, &mate), (&mate, member), (host, late)] {
        befriend(app, a, b).await;
    }
    let group = json!({ "name": "班", "memberIds": [mate.id] });
    let group = made(app, host, "chat.v1.ConversationService/CreateGroup", "/conversation/id", group).await;
    let add = json!({ "conversationId": group, "userIds": [member.id] });
    done(app, &mate, "chat.v1.ConversationService/AddMembers", add).await;
    group
}

#[tokio::test]
async fn a_study_room_is_found_by_whoever_opened_it_or_was_asked_whoever_is_inside() {
    let (app, _domains) = every_domain().await;
    let (host, member, late) = (app.user("host").await, app.user("member").await, app.user("late").await);
    let stranger = app.user("stranger").await;
    let group = circle(&app, &host, &member, &late).await;
    let study = json!({ "title": "英語", "audience": "ROOM_AUDIENCE_INVITED", "groupId": group });
    let study = made(&app, &host, "school.v1.StudyRoomService/CreateStudyRoom", "/room/id", study).await;
    let add = json!({ "conversationId": group, "userIds": [late.id] });
    done(&app, &host, "chat.v1.ConversationService/AddMembers", add).await;

    // Alone in what they opened, and asked with no friend inside.
    assert_eq!(found(&app, &host).await, [at("英語", &[], true)]);
    assert_eq!(found(&app, &member).await, [at("英語", &["host"], false)]);
    // In the group only since, or nobody to it.
    assert_eq!(found(&app, &late).await, []);
    assert_eq!(found(&app, &stranger).await, []);

    // Left, it is found for as long as it is open.
    let room = json!({ "roomId": study });
    done(&app, &host, "school.v1.StudyRoomService/LeaveStudyRoom", json!({})).await;
    assert_eq!(found(&app, &host).await, [at("英語", &[], false)]);
    assert_eq!(found(&app, &member).await, [at("英語", &[], false)]);
    assert_eq!(found(&app, &late).await, []);
    done(&app, &member, "school.v1.StudyRoomService/JoinStudyRoom", room.clone()).await;
    assert_eq!(found(&app, &host).await, [at("英語", &["member"], false)]);
    assert_eq!(found(&app, &member).await, [at("英語", &[], true)]);
    done(&app, &member, "school.v1.StudyRoomService/LeaveStudyRoom", json!({})).await;

    // Behind a block an invitation leads nowhere, and closed it is gone for everybody.
    done(&app, &member, "social.v1.FriendService/BlockUser", json!({ "userId": host.id })).await;
    assert_eq!(found(&app, &member).await, []);
    assert_eq!(found(&app, &host).await, [at("英語", &[], false)]);
    done(&app, &host, "school.v1.StudyRoomService/CloseStudyRoom", room).await;
    assert_eq!(found(&app, &host).await, []);

    // A public room of somebody unknown is as it was: open to all, and in nobody's list.
    let open = json!({ "title": "ひろば", "audience": "ROOM_AUDIENCE_PUBLIC" });
    let open = made(&app, &stranger, "school.v1.StudyRoomService/CreateStudyRoom", "/room/id", open).await;
    assert_eq!(found(&app, &host).await, []);
    let room = json!({ "roomId": open });
    done(&app, &host, "school.v1.StudyRoomService/JoinStudyRoom", room.clone()).await;
    done(&app, &stranger, "school.v1.StudyRoomService/LeaveStudyRoom", json!({})).await;
    assert_eq!(found(&app, &host).await, [], "neither theirs nor asked");
}

#[tokio::test]
async fn a_party_is_found_by_whoever_started_it_while_it_runs() {
    let (app, _domains) = every_domain().await;
    let (host, member, late) = (app.user("host").await, app.user("member").await, app.user("late").await);
    let stranger = app.user("stranger").await;
    let group = circle(&app, &host, &member, &late).await;
    let video = video_of(&app, &stranger, "文化祭").await;
    let party = json!({ "videoId": video, "groupId": group });
    let answer = done(&app, &host, "video.v1.WatchPartyService/CreateParty", party).await;
    let party = answer["session"]["party"]["id"].as_str().unwrap().to_owned();
    let code = answer["session"]["party"]["code"].as_str().unwrap().to_owned();
    let add = json!({ "conversationId": group, "userIds": [late.id] });
    done(&app, &host, "chat.v1.ConversationService/AddMembers", add).await;

    // Alone in what they started.
    assert_eq!(found(&app, &host).await, [at("文化祭", &[], true)]);
    assert_eq!(found(&app, &member).await, [at("文化祭", &["host"], false)]);
    assert_eq!(found(&app, &late).await, []);
    assert_eq!(found(&app, &stranger).await, []);

    // They leave, and another hosts it: they are told that one, as an invited person is.
    let (enter, leave) = (json!({ "code": code }), json!({ "partyId": party }));
    for guest in [&member, &stranger] {
        done(&app, guest, "video.v1.WatchPartyService/JoinParty", enter.clone()).await;
    }
    done(&app, &host, "video.v1.WatchPartyService/LeaveParty", leave.clone()).await;
    assert_eq!(found(&app, &host).await, [at("文化祭", &["member"], false)]);
    assert_eq!(found(&app, &late).await, []);

    // Whoever came by its link and is alone in it is not told of it, as before; the two others are.
    done(&app, &member, "video.v1.WatchPartyService/LeaveParty", leave.clone()).await;
    assert_eq!(found(&app, &stranger).await, []);
    assert_eq!(found(&app, &host).await, [at("文化祭", &["stranger"], false)]);
    assert_eq!(found(&app, &member).await, [at("文化祭", &["stranger"], false)]);

    // Hidden from the one who hosts it now, they find nothing, though they started it.
    done(&app, &stranger, "social.v1.FriendService/BlockUser", json!({ "userId": host.id })).await;
    assert_eq!(found(&app, &host).await, []);
    done(&app, &stranger, "video.v1.WatchPartyService/EndParty", leave).await;
    assert_eq!(found(&app, &member).await, []);
}
