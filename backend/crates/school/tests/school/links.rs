//! Links that invite to a study room: they are the host's, and let in whom the host could invite.
use crate::common::*;

use serde_json::{Value, json};
use tokuly_proto::school::{school_event::Event as Push, *};
use tokuly_testkit::TestUser;

const INVITES: &str = "tokuly.invites.v1.RoomInviteService";

impl Ctx {
    async fn link(&self, host: &TestUser, room: &Value) -> Value {
        let made: Value = self.ok(INVITES, "CreateRoomInvite", host, &json!({ "room": room })).await;
        made["invite"].clone()
    }

    async fn refused(&self, user: &TestUser, link: &Value) -> [String; 2] {
        let code = json!({ "code": link["code"] });
        [
            self.reason(INVITES, "PreviewRoomInvite", user, &code).await,
            self.reason(INVITES, "JoinRoomByInvite", user, &code).await,
        ]
    }
}

fn named(id: &str) -> Value {
    json!({ "kind": "ROOM_KIND_STUDY_ROOM", "id": id })
}

fn enter(id: &str) -> Value {
    json!({ "roomId": id })
}

#[tokio::test]
async fn a_link_to_a_study_room_lets_in_the_hosts_friends() {
    let ctx = start().await;
    let (host, friend, stranger) =
        (ctx.app.user("host").await, ctx.app.user("friend").await, ctx.app.user("stranger").await);
    ctx.befriend(&host, &friend).await;
    let created = ctx
        .create_room(&host, |room| {
            room.title = "ひみつの自習室".into();
            room.audience = RoomAudience::ROOM_AUDIENCE_INVITED.into();
        })
        .await;
    let id = created.room.as_option().unwrap().id.clone();
    let room = named(&id);
    // The host's to give out, as inviting by name is.
    assert_eq!(ctx.reason(INVITES, "CreateRoomInvite", &friend, &json!({ "room": room })).await, "ROOM_NOT_FOUND");
    let link = ctx.link(&host, &room).await;
    let code = json!({ "code": link["code"] });

    let seen: Value = ctx.app.call(&format!("{INVITES}/PreviewRoomInvite"), None, &code).await.unwrap();
    assert_eq!((&seen["kind"], &seen["inviter"]["displayName"]), (&json!("ROOM_KIND_STUDY_ROOM"), &json!("host")));
    assert!(seen.get("title").is_none(), "no study room is shown without an account");
    assert_eq!(ctx.refused(&stranger, &link).await, ["ROOM_NOT_FOUND", "ROOM_NOT_FOUND"]);

    assert_eq!(ctx.reason(ROOMS, "JoinStudyRoom", &friend, &enter(&id)).await, "ROOM_NOT_FOUND");
    let seen: Value = ctx.ok(INVITES, "PreviewRoomInvite", &friend, &code).await;
    assert_eq!((&seen["title"], &seen["peopleCount"], seen.get("room")), (&json!("ひみつの自習室"), &json!(1), None));
    let joined: Value = ctx.ok(INVITES, "JoinRoomByInvite", &friend, &code).await;
    assert_eq!(joined["room"], room);
    let _: Value = ctx.ok(ROOMS, "JoinStudyRoom", &friend, &enter(&id)).await;
    let seen: Value = ctx.ok(INVITES, "PreviewRoomInvite", &friend, &code).await;
    assert_eq!(seen["room"], room, "they are in");
    let uses: Value =
        ctx.ok(INVITES, "ListRoomInviteUses", &host, &json!({ "room": room, "inviteId": link["id"] })).await;
    assert_eq!(uses["uses"][0]["user"]["displayName"], "friend");

    // The host put them out: no link undoes it.
    let _: Value = ctx.ok(ROOMS, "RemoveStudyRoomMember", &host, &json!({ "roomId": id, "userId": friend.id })).await;
    assert_eq!(ctx.refused(&friend, &link).await, ["ROOM_NOT_FOUND", "ROOM_NOT_FOUND"]);
    let _: Value = ctx.ok(ROOMS, "CloseStudyRoom", &host, &enter(&id)).await;
    assert_eq!(ctx.refused(&friend, &link).await, ["INVITE_INVALID", "INVITE_INVALID"]);
    assert_eq!(ctx.reason(INVITES, "CreateRoomInvite", &host, &json!({ "room": room })).await, "ROOM_CLOSED");
}

#[tokio::test]
async fn a_link_to_a_public_study_room_lets_everybody_in_until_it_is_full() {
    let ctx = start().await;
    let (host, first, second) = (ctx.app.user("host").await, ctx.app.user("first").await, ctx.app.user("second").await);
    let created = ctx
        .create_room(&host, |room| {
            room.title = "だれでも".into();
            room.audience = RoomAudience::ROOM_AUDIENCE_PUBLIC.into();
            room.member_cap = 2;
        })
        .await;
    let id = created.room.as_option().unwrap().id.clone();
    let link = ctx.link(&host, &named(&id)).await;
    let mut pushes = ctx.app.listen_user(first.id).await;
    let _: Value = ctx.ok(INVITES, "JoinRoomByInvite", &first, &json!({ "code": link["code"] })).await;
    assert!(
        !heard(&mut pushes).await.iter().any(|push| matches!(push, Push::RoomInvitation(_))),
        "they came by themselves"
    );
    let _: Value = ctx.ok(ROOMS, "JoinStudyRoom", &first, &enter(&id)).await;
    assert_eq!(ctx.refused(&second, &link).await, ["ROOM_FULL", "ROOM_FULL"]);
}
