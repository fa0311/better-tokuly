//! The voice room of a group (たまり場): who may enter is the group's to say, and it is open whenever somebody is inside.
use crate::common;

use common::*;
use serde_json::json;
use tokuly_core::events::Event;
use tokuly_proto::{
    common::SubjectType,
    spaces::{spaces_event::Event as Push, *},
};
use tokuly_spaces::{SpacesConfig, Venue};
use tokuly_testkit::TestUser;
use uuid::Uuid;

const SPACE: SubjectType = SubjectType::SUBJECT_TYPE_SPACE;

fn get(group_id: &str) -> GetGroupRoomRequest {
    GetGroupRoomRequest { group_id: group_id.to_owned(), ..Default::default() }
}

fn enter(group_id: &str) -> JoinGroupRoomRequest {
    JoinGroupRoomRequest { group_id: group_id.to_owned(), ..Default::default() }
}

fn muted(group_id: &str, muted: bool) -> SetGroupRoomMutedRequest {
    SetGroupRoomMutedRequest { group_id: group_id.to_owned(), muted, ..Default::default() }
}

fn names(room: &GroupRoom) -> Vec<&str> {
    room.inside.iter().map(|person| person.user.display_name.as_str()).collect()
}

impl Ctx {
    async fn rooms_of(&self, user: &TestUser) -> Vec<GroupRoom> {
        let listed: ListGroupRoomsResponse =
            self.call("GroupRoom", "ListGroupRooms", user, &ListGroupRoomsRequest::default()).await.expect("rooms");
        listed.rooms
    }

    async fn told_of_open(&self, user: &TestUser) -> usize {
        self.notifications(user).await.iter().filter(|notice| notice.kind == "spaces.hangout_joined").count()
    }

    /// Whether `user` may name the room in a report.
    async fn may_report(&self, user: &TestUser, group_id: &str) -> bool {
        self.app.core.subjects.resolve_for_report(SPACE, group_id, Some(user.id)).await.is_ok()
    }
}

#[tokio::test]
async fn the_room_shows_who_is_inside() {
    let ctx = start().await;
    let owner = ctx.app.user("taro").await;
    let (silent, eager) = (ctx.app.user("hanako").await, ctx.app.user("jiro").await);
    ctx.befriend(&owner, &silent).await;
    ctx.befriend(&owner, &eager).await;
    let group = ctx.group(&owner, "いつメン", &[&silent, &eager]).await;
    let id = &group.group_id;
    assert_eq!((group.name.as_str(), group.emoji.as_str(), group.member_count), ("いつメン", "🛋️", 3));
    assert!(group.inside.is_empty() && group.last_active_at.is_unset() && !group.closed && !group.muted);
    let set: SetGroupRoomMutedResponse =
        ctx.call("GroupRoom", "SetGroupRoomMuted", &silent, &muted(id, true)).await.unwrap();
    assert!(set.room.muted);
    assert!(!ctx.group_room(&owner, id).await.muted, "each decides for themselves");

    // The first one in opens the room.
    let mut eager_events = ctx.listen(&eager).await;
    let joined = ctx.join_group_room(&owner, id).await;
    assert_eq!(names(&joined.room), ["taro"]);
    assert!(joined.room.last_active_at.is_set() && joined.room.inside[0].since.is_set());
    // Everyone inside may talk.
    let credentials = joined.credentials.as_option().unwrap();
    assert!(credentials.can_publish);
    let claims = ctx.claims(credentials);
    assert_eq!(claims.sub, owner.id.to_string());
    assert_eq!((claims.video.can_publish, claims.video.can_subscribe), (Some(true), Some(true)));
    assert_eq!(claims.video.can_publish_sources, ["microphone"]);
    assert!(!claims.video.room_admin);

    // The members see it at once…
    assert!(ctx.events(&mut eager_events).await.iter().any(|event| matches!(
        event,
        Push::GroupRoomPresence(presence)
            if presence.group_id == *id && presence.inside && presence.inside_count == 1
                && presence.user.id == owner.id.to_string()
    )));
    // …and friends among them are told, unless they silenced the room.
    let told = ctx.notifications(&eager).await;
    let notification = told.last().unwrap();
    assert_eq!((told.len(), notification.kind.as_str()), (1, "spaces.hangout_joined"));
    assert_eq!(notification.title.ja, "taroさんがたまり場にいるよ！");
    assert_eq!(notification.actor_id, Some(owner.id), "so that muting the friend silences it too");
    assert!(!notification.urgent, "quiet hours apply");
    assert_eq!(notification.data["group_id"], *id);
    assert_eq!(ctx.told_of_open(&silent).await, 0);

    // The second one in is no news for the notifications, but shows on the list.
    ctx.join_group_room(&eager, id).await;
    assert_eq!(ctx.told_of_open(&owner).await, 0);
    assert_eq!(names(&ctx.rooms_of(&silent).await[0]), ["taro", "jiro"], "who came first leads");
    // Coming in again (a reconnect) counts nobody twice.
    assert_eq!(ctx.join_group_room(&eager, id).await.room.inside.len(), 2);

    // Its members see who is in there, in the list of who is together: friends first.
    let together: ListTogetherResponse =
        ctx.call("Space", "ListTogether", &silent, &ListTogetherRequest::default()).await.unwrap();
    assert_eq!(together.places.len(), 1);
    let place = &together.places[0];
    assert_eq!((place.id.as_str(), place.title.as_str(), place.count), (id.as_str(), "いつメン", 2));
    let inside: Vec<(&str, bool)> =
        place.people.iter().map(|person| (person.user.display_name.as_str(), person.friend)).collect();
    assert_eq!(inside, [("taro", true), ("jiro", false)], "hanako and jiro are not friends");

    // Leaving: they stay in the group, the presence goes.
    let mut silent_events = ctx.listen(&silent).await;
    ctx.leave_group_room(&owner, id).await;
    assert!(ctx.events(&mut silent_events).await.iter().any(|event| matches!(
        event,
        Push::GroupRoomPresence(presence)
            if !presence.inside && presence.inside_count == 1 && presence.user.id == owner.id.to_string()
    )));
    ctx.leave_group_room(&owner, id).await;
    ctx.leave_group_room(&eager, id).await;
    let empty = ctx.group_room(&owner, id).await;
    assert_eq!((empty.inside.len(), empty.member_count), (0, 3));

    // Opening it again a moment later does not ring everyone's phone again.
    ctx.join_group_room(&owner, id).await;
    assert_eq!(ctx.told_of_open(&eager).await, 1);
}

#[tokio::test]
async fn only_the_group_enters_and_whoever_was_asked_may_look() {
    let ctx = start().await;
    let (owner, asked) = ctx.friends("taro", "hanako").await;
    let stranger = ctx.app.user("shiro").await;
    let group = ctx.group(&owner, "部室", &[]).await;
    let id = &group.group_id;
    ctx.ask(&owner, id, &asked).await;
    assert_eq!(ctx.group_room(&asked, id).await.name, "部室");
    assert_eq!(ctx.reason("GroupRoom", "JoinGroupRoom", &asked, &enter(id)).await, "CONVERSATION_NOT_FOUND");
    assert!(ctx.rooms_of(&asked).await.is_empty());
    for (method, request) in [
        ("GetGroupRoom", json!({ "groupId": id })),
        ("JoinGroupRoom", json!({ "groupId": id })),
        ("LeaveGroupRoom", json!({ "groupId": id })),
        ("SetGroupRoomMuted", json!({ "groupId": id, "muted": true })),
    ] {
        assert_eq!(ctx.reason("GroupRoom", method, &stranger, &request).await, "CONVERSATION_NOT_FOUND", "{method}");
        assert_eq!(ctx.anonymous_reason("GroupRoom", method, &request).await, "SIGN_IN_REQUIRED", "{method}");
        let nowhere = json!({ "groupId": Uuid::now_v7() });
        assert_eq!(ctx.reason("GroupRoom", method, &owner, &nowhere).await, "CONVERSATION_NOT_FOUND", "{method}");
    }

    ctx.answer(&asked, id, true).await;
    ctx.join_group_room(&asked, id).await;
}

#[tokio::test]
async fn a_group_that_asks_nobody_has_a_room_and_an_anonymous_one_has_none() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("taro", "hanako").await;
    let made = async |anonymous: bool| -> String {
        // People join an anonymous group themselves.
        let members: &[Uuid] = if anonymous { &[] } else { &[member.id] };
        let request = json!({ "name": "3年B組", "memberIds": members, "anonymous": anonymous });
        let made: serde_json::Value = ctx
            .app
            .call("tokuly.chat.v1.ConversationService/CreateGroup", Some(&owner), &request)
            .await
            .expect("create group");
        made["conversation"]["id"].as_str().unwrap().to_owned()
    };
    let group = made(false).await;
    // Added at once, as every group does that does not ask first.
    ctx.join_group_room(&member, &group).await;
    assert_eq!(names(&ctx.group_room(&owner, &group).await), ["hanako"]);
    let anonymous = made(true).await;
    assert_eq!(ctx.reason("GroupRoom", "GetGroupRoom", &owner, &get(&anonymous)).await, "CONVERSATION_NOT_FOUND");
    assert_eq!(ctx.reason("GroupRoom", "JoinGroupRoom", &owner, &enter(&anonymous)).await, "CONVERSATION_NOT_FOUND");
    let listed: Vec<String> = ctx.rooms_of(&owner).await.into_iter().map(|room| room.group_id).collect();
    assert_eq!(listed, [group]);
}

#[tokio::test]
async fn open_rooms_lead_the_list_then_the_latest_used() {
    let ctx = start().await;
    let owner = ctx.app.user("taro").await;
    let mut ids = Vec::new();
    for name in ["一", "二", "三", "四"] {
        ids.push(ctx.group(&owner, name, &[]).await.group_id);
    }
    ctx.join_group_room(&owner, &ids[1]).await;
    ctx.join_group_room(&owner, &ids[0]).await;
    // One room at a time: entering the first left the second.
    let mut seen = Vec::new();
    let mut cursor = String::new();
    loop {
        let request = json!({ "page": { "cursor": cursor, "pageSize": 1 } });
        let page: ListGroupRoomsResponse = ctx.call("GroupRoom", "ListGroupRooms", &owner, &request).await.unwrap();
        seen.extend(page.rooms.iter().map(|room| room.name.clone()));
        cursor = page.page.next_cursor.clone();
        if cursor.is_empty() {
            break;
        }
    }
    assert_eq!(seen, ["一", "二", "四", "三"]);
}

#[tokio::test]
async fn whoever_leaves_the_group_is_out_of_its_room() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("taro", "hanako").await;
    let group = ctx.group(&owner, "部室", &[&member]).await;
    let id = &group.group_id;
    let _: SetGroupRoomMutedResponse =
        ctx.call("GroupRoom", "SetGroupRoomMuted", &member, &muted(id, true)).await.unwrap();
    let credentials = ctx.join_group_room(&member, id).await.credentials.as_option().unwrap().clone();
    let _connection = ctx.connect(&credentials).await;
    let connected = ctx.connected(&credentials.room, &member.id.to_string()).await.unwrap();
    assert!(connected.permission.unwrap().can_publish);

    let mut owner_events = ctx.listen(&owner).await;
    ctx.remove_from_group(&owner, id, &member).await;
    ctx.wait_until_connected(&credentials.room, &member.id.to_string(), false).await;
    assert!(ctx.events(&mut owner_events).await.iter().any(|event| matches!(
        event,
        Push::GroupRoomPresence(presence) if !presence.inside && presence.inside_count == 0
    )));
    assert_eq!(ctx.reason("GroupRoom", "JoinGroupRoom", &member, &enter(id)).await, "CONVERSATION_NOT_FOUND");

    // They come back: the news of their leaving, told once more, does not put them out, and nothing is silenced.
    ctx.ask(&owner, id, &member).await;
    ctx.answer(&member, id, true).await;
    ctx.join_group_room(&member, id).await;
    ctx.settle(id).await;
    let room = ctx.group_room(&member, id).await;
    assert_eq!((names(&room), room.muted), (vec!["hanako"], false));
}

#[tokio::test]
async fn who_was_there_may_report_the_room_for_a_while() {
    let ctx = start().await;
    let owner = ctx.app.user("taro").await;
    let (member, declined, taken_back) =
        (ctx.app.user("hanako").await, ctx.app.user("jiro").await, ctx.app.user("saburo").await);
    for friend in [&member, &declined, &taken_back] {
        ctx.befriend(&owner, friend).await;
    }
    let stranger = ctx.app.user("shiro").await;
    let group = ctx.group(&owner, "部室", &[&member]).await;
    let id = &group.group_id;
    for person in [&declined, &taken_back] {
        ctx.ask(&owner, id, person).await;
        assert!(ctx.may_report(person, id).await, "asked");
    }
    ctx.answer(&declined, id, false).await;
    let withdraw = json!({ "conversationId": id, "userId": taken_back.id });
    ctx.chat("GroupInvite", "WithdrawGroupInvitation", &owner, &withdraw).await;
    ctx.remove_from_group(&owner, id, &member).await;
    for person in [&owner, &member, &declined, &taken_back] {
        assert!(ctx.may_report(person, id).await);
    }
    assert!(!ctx.may_report(&stranger, id).await);
    // To report is all they may.
    assert!(ctx.app.core.subjects.resolve(SPACE, id, Some(member.id)).await.is_ok());
    assert_eq!(ctx.reason("GroupRoom", "GetGroupRoom", &member, &get(id)).await, "CONVERSATION_NOT_FOUND");

    // The group goes: its room stays on record, as what it was.
    let mut events = ctx.listen(&owner).await;
    ctx.join_group_room(&owner, id).await;
    ctx.close_group(&owner, id).await;
    assert!(ctx.events(&mut events).await.iter().any(|event| matches!(
        event,
        Push::GroupRoomPresence(presence) if !presence.inside
    )));
    for person in [&owner, &member, &declined, &taken_back] {
        assert!(ctx.may_report(person, id).await);
    }
    let subject = ctx.app.core.subjects.resolve_for_report(SPACE, id, Some(member.id)).await.unwrap();
    assert_eq!((subject.owner_id, subject.title.as_str()), (owner.id, "部室"));
    assert_eq!(ctx.reason("GroupRoom", "JoinGroupRoom", &owner, &enter(id)).await, "CONVERSATION_NOT_FOUND");
    assert!(ctx.rooms_of(&owner).await.is_empty());

    // Not for ever.
    let _sweeps = SWEEPS.lock().await;
    sqlx::query("UPDATE group_rooms SET ended_at = now() - interval '1000 days' WHERE id = $1::uuid")
        .bind(id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.spaces.purge().await.unwrap();
    assert!(!ctx.may_report(&member, id).await);
}

#[tokio::test]
async fn a_takedown_closes_the_room_and_nothing_else_until_it_is_reversed() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("taro", "hanako").await;
    let group = ctx.group(&owner, "よくない場", &[&member]).await;
    let id = &group.group_id;
    ctx.join_group_room(&member, id).await;
    let act = async |topic: &str, data: &serde_json::Value| {
        let (id, occurred_at) = (Uuid::now_v7(), chrono::Utc::now());
        let event = Event { id, topic: topic.into(), actor_id: None, occurred_at, data: data.clone() };
        ctx.spaces.handle_event(&event).await.unwrap();
    };

    let mut events = ctx.listen(&owner).await;
    let takedown = ctx.app.take_down(SPACE, id).await;
    for _ in 0..2 {
        act("admin.content.removed", &takedown.removed).await;
    }
    let told = ctx.events(&mut events).await;
    assert_eq!(
        told.iter().filter(|event| matches!(event, Push::GroupRoomUpdated(updated) if updated.room.closed)).count(),
        1
    );
    let room = ctx.group_room(&owner, id).await;
    assert_eq!((room.closed, room.inside.len(), room.member_count), (true, 0, 2), "the group stays");
    assert_eq!(ctx.reason("GroupRoom", "JoinGroupRoom", &member, &enter(id)).await, "GROUP_ROOM_CLOSED");
    ctx.chat("Conversation", "GetConversation", &member, &json!({ "conversationId": id })).await;

    ctx.app.reverse_takedown(&takedown).await;
    for _ in 0..2 {
        act("admin.content.restored", &takedown.restored).await;
    }
    assert!(
        ctx.events(&mut events)
            .await
            .iter()
            .any(|event| matches!(event, Push::GroupRoomUpdated(updated) if !updated.room.closed))
    );
    ctx.join_group_room(&member, id).await;
}

#[tokio::test]
async fn a_ghost_in_a_groups_room_is_taken_out() {
    let cfg = SpacesConfig { connect_grace_seconds: 0, reconnect_grace_seconds: 0, ..Default::default() };
    let ctx = start_with(cfg).await;
    let (owner, member) = ctx.friends("taro", "hanako").await;
    let group = ctx.group(&owner, "いつメン", &[&member]).await;
    let id = &group.group_id;
    let owner_credentials = ctx.join_group_room(&owner, id).await.credentials.as_option().unwrap().clone();
    let _connection = ctx.connect(&owner_credentials).await;
    // Entered and never connected.
    assert_eq!(ctx.join_group_room(&member, id).await.room.inside.len(), 2);

    let mut owner_events = ctx.listen(&owner).await;
    let changed = ctx.spaces.reconcile_venue(Venue::Group(Uuid::parse_str(id).unwrap())).await.unwrap();
    assert_eq!((changed.ghosts, changed.strays), (1, 0));
    assert_eq!(names(&ctx.group_room(&owner, id).await), ["taro"]);
    assert!(ctx.events(&mut owner_events).await.iter().any(|event| matches!(
        event,
        Push::GroupRoomPresence(presence) if !presence.inside && presence.user.id == member.id.to_string()
    )));
}
