//! Links that invite to a hangout or a room: whom they let in, what they show to whom, and what ends them.
use crate::{cleanup::account, common::*};

use std::sync::Arc;

use serde_json::{Value, json};
use tokuly_core::api_tokens::{ApiToken, ApiTokenKind, ApiTokenVerifier, RateTier, Scopes, TokenRejection};
use tokuly_proto::spaces::{SpaceAudience, spaces_event::Event as Push};
use tokuly_spaces::SpacesConfig;
use tokuly_testkit::{RpcError, TestUser};

const INVITES: &str = "tokuly.invites.v1.RoomInviteService";

fn hangout(id: &str) -> Value {
    json!({ "kind": "ROOM_KIND_HANGOUT", "id": id })
}

fn space(id: &str) -> Value {
    json!({ "kind": "ROOM_KIND_SPACE", "id": id })
}

impl Ctx {
    async fn link_call(&self, method: &str, user: Option<&TestUser>, request: Value) -> Result<Value, RpcError> {
        self.app.call(&format!("{INVITES}/{method}"), user, &request).await
    }

    async fn link_reason(&self, method: &str, user: Option<&TestUser>, request: Value) -> String {
        match self.link_call(method, user, request).await {
            Ok(response) => panic!("{method} should fail, got {response}"),
            Err(error) => error.reason,
        }
    }

    /// A link to `room` without an end or a limit.
    async fn link(&self, user: &TestUser, room: &Value) -> Value {
        self.link_call("CreateRoomInvite", Some(user), json!({ "room": room })).await.expect("a link")["invite"].clone()
    }

    async fn preview(&self, viewer: Option<&TestUser>, link: &Value) -> Result<Value, RpcError> {
        self.link_call("PreviewRoomInvite", viewer, json!({ "code": link["code"] })).await
    }

    async fn take(&self, user: &TestUser, link: &Value) -> Result<Value, RpcError> {
        self.link_call("JoinRoomByInvite", Some(user), json!({ "code": link["code"] })).await
    }

    async fn refused(&self, user: &TestUser, link: &Value) -> [String; 2] {
        let code = json!({ "code": link["code"] });
        [
            self.link_reason("PreviewRoomInvite", Some(user), code.clone()).await,
            self.link_reason("JoinRoomByInvite", Some(user), code).await,
        ]
    }

    async fn links(&self, user: &TestUser, room: &Value) -> Vec<Value> {
        let listed = self.link_call("ListRoomInvites", Some(user), json!({ "room": room })).await.expect("links");
        listed["invites"].as_array().cloned().unwrap_or_default()
    }

    /// Who came by a link, latest first.
    async fn came(&self, user: &TestUser, room: &Value, link: &Value) -> Vec<String> {
        let request = json!({ "room": room, "inviteId": link["id"] });
        let uses = self.link_call("ListRoomInviteUses", Some(user), request).await.expect("uses");
        uses["uses"]
            .as_array()
            .map(|uses| uses.iter().map(|u| u["user"]["displayName"].as_str().unwrap().to_owned()).collect())
            .unwrap_or_default()
    }

    async fn new_hangout(&self, owner: &TestUser, members_can_invite: bool) -> String {
        let request = json!({ "name": "いつメン", "membersCanInvite": members_can_invite });
        let made: Value = self.call("Hangout", "CreateHangout", owner, &request).await.expect("a hangout");
        made["hangout"]["id"].as_str().unwrap().to_owned()
    }

    async fn done(&self, service: &str, method: &str, user: &TestUser, request: Value) {
        let _: Value = self.call(service, method, user, &request).await.unwrap_or_else(|e| panic!("{method}: {e}"));
    }
}

#[tokio::test]
async fn a_link_to_a_hangout_lets_in_a_friend_of_its_maker_and_nobody_else() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let stranger = ctx.app.user("stranger").await;
    let room = hangout(&ctx.new_hangout(&owner, false).await);
    let link = ctx.link(&owner, &room).await;
    assert_eq!(link["room"], room);
    assert!(link["url"].as_str().unwrap().ends_with(&format!("/join/room/{}", link["code"].as_str().unwrap())));

    // Signed out: that it is a hangout and who invites, not which one.
    let seen = ctx.preview(None, &link).await.unwrap();
    assert_eq!((&seen["kind"], &seen["inviter"]["displayName"]), (&json!("ROOM_KIND_HANGOUT"), &json!("owner")));
    assert_eq!((seen.get("title"), seen.get("emoji"), seen.get("room")), (None, None, None));
    // Somebody it is not for is told what the hangout tells them.
    assert_eq!(ctx.refused(&stranger, &link).await, ["HANGOUT_NOT_FOUND", "HANGOUT_NOT_FOUND"]);
    assert_eq!(ctx.link_reason("JoinRoomByInvite", None, json!({ "code": link["code"] })).await, "SIGN_IN_REQUIRED");

    let seen = ctx.preview(Some(&friend), &link).await.unwrap();
    assert_eq!((&seen["title"], &seen["peopleCount"], seen.get("room")), (&json!("いつメン"), &json!(1), None));
    let mut pushes = ctx.listen(&owner).await;
    assert_eq!(ctx.take(&friend, &link).await.unwrap()["room"], room);
    let told = ctx.events(&mut pushes).await;
    assert!(told.iter().any(|push| matches!(push, Push::HangoutUpdated(update) if update.hangout.member_count == 2)));
    // Nobody is rung for having come by themselves.
    assert!(ctx.notifications(&friend).await.is_empty());

    // Again is the same: they are in, and no second use is spent.
    ctx.take(&friend, &link).await.unwrap();
    assert_eq!(ctx.preview(Some(&friend), &link).await.unwrap()["room"], room);
    assert_eq!(ctx.links(&owner, &room).await[0]["useCount"], 1);
    assert_eq!(ctx.came(&owner, &room, &link).await, ["friend"]);
}

#[tokio::test]
async fn who_may_invite_to_a_hangout_makes_links_and_losing_that_ends_them() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let third = ctx.app.user("third").await;
    ctx.befriend(&member, &third).await;
    let id = ctx.new_hangout(&owner, false).await;
    let room = hangout(&id);
    let owners = ctx.link(&owner, &room).await;
    ctx.take(&member, &owners).await.unwrap();

    assert_eq!(
        ctx.link_reason("CreateRoomInvite", Some(&member), json!({ "room": room })).await,
        "INVITES_NOT_ALLOWED"
    );
    assert_eq!(ctx.link_reason("ListRoomInvites", Some(&third), json!({ "room": room })).await, "HANGOUT_NOT_FOUND");
    let allow = |allowed: bool| json!({ "hangoutId": id, "membersCanInvite": allowed });
    ctx.done("Hangout", "UpdateHangout", &owner, allow(true)).await;
    let theirs = ctx.link(&member, &room).await;
    // A member sees and ends their own, whoever runs the hangout everybody's.
    assert_eq!(ctx.links(&member, &room).await.len(), 1);
    assert_eq!(ctx.links(&owner, &room).await.len(), 2);
    for method in ["RevokeRoomInvite", "ResetRoomInvite", "ListRoomInviteUses"] {
        let others = json!({ "room": room, "inviteId": owners["id"] });
        assert_eq!(ctx.link_reason(method, Some(&member), others).await, "INVITE_INVALID", "{method}");
    }
    // The owner's friend is not the member's: a link is its maker's word.
    assert_eq!(ctx.refused(&third, &owners).await, ["HANGOUT_NOT_FOUND", "HANGOUT_NOT_FOUND"]);
    assert_eq!(ctx.preview(Some(&third), &theirs).await.unwrap()["inviter"]["displayName"], "member");

    // The right goes, and the link does not come back with it.
    ctx.done("Hangout", "UpdateHangout", &owner, allow(false)).await;
    ctx.done("Hangout", "UpdateHangout", &owner, allow(true)).await;
    assert_eq!(ctx.refused(&third, &theirs).await, ["INVITE_INVALID", "INVITE_INVALID"]);
    let theirs = ctx.link(&member, &room).await;
    ctx.done("Hangout", "QuitHangout", &member, json!({ "hangoutId": id })).await;
    assert_eq!(ctx.refused(&third, &theirs).await, ["INVITE_INVALID", "INVITE_INVALID"]);

    // A closed hangout has no way in.
    ctx.done("Hangout", "DeleteHangout", &owner, json!({ "hangoutId": id })).await;
    assert_eq!(ctx.refused(&member, &owners).await, ["INVITE_INVALID", "INVITE_INVALID"]);
}

#[tokio::test]
async fn who_was_removed_from_a_hangout_comes_back_by_name_only() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let id = ctx.new_hangout(&owner, false).await;
    let link = ctx.link(&owner, &hangout(&id)).await;
    ctx.take(&friend, &link).await.unwrap();
    // Going by oneself is no removal.
    ctx.done("Hangout", "QuitHangout", &friend, json!({ "hangoutId": id })).await;
    ctx.take(&friend, &link).await.unwrap();
    ctx.done("Hangout", "RemoveHangoutMember", &owner, json!({ "hangoutId": id, "userId": friend.id })).await;
    assert_eq!(ctx.refused(&friend, &link).await, ["HANGOUT_NOT_FOUND", "HANGOUT_NOT_FOUND"]);
    // What is purged of former members leaves that standing.
    sqlx::query("UPDATE hangout_members SET left_at = now() - interval '1000 days' WHERE user_id = $1")
        .bind(friend.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.spaces.purge().await.unwrap();
    assert_eq!(ctx.refused(&friend, &link).await, ["HANGOUT_NOT_FOUND", "HANGOUT_NOT_FOUND"]);

    ctx.done("Hangout", "InviteToHangout", &owner, json!({ "hangoutId": id, "userIds": [friend.id] })).await;
    ctx.take(&friend, &link).await.unwrap();
}

#[tokio::test]
async fn a_link_ends_by_hand_by_its_time_and_by_its_uses() {
    let ctx = start().await;
    let (owner, first) = ctx.friends("owner", "first").await;
    let (second, third) = (ctx.app.user("second").await, ctx.app.user("third").await);
    ctx.befriend(&owner, &second).await;
    ctx.befriend(&owner, &third).await;
    let room = hangout(&ctx.new_hangout(&owner, false).await);
    for (request, reason) in [
        (json!({ "room": room, "expiresInSeconds": 30 * 86_400 + 1 }), "EXPIRY_INVALID"),
        (json!({ "room": room, "maxUses": 1001 }), "MAX_USES_INVALID"),
        (json!({ "room": { "kind": "ROOM_KIND_UNSPECIFIED", "id": room["id"] } }), "INVALID_ROOM_KIND"),
        (json!({}), "INVALID_ID"),
        (json!({ "room": space(room["id"].as_str().unwrap()) }), "SPACE_NOT_FOUND"),
    ] {
        assert_eq!(ctx.link_reason("CreateRoomInvite", Some(&owner), request).await, reason);
    }
    let request = json!({ "room": room, "maxUses": 1, "expiresInSeconds": 3600 });
    let one = ctx.link_call("CreateRoomInvite", Some(&owner), request).await.unwrap()["invite"].clone();
    // Two at once for one place.
    let (a, b) = tokio::join!(ctx.take(&first, &one), ctx.take(&second, &one));
    assert_eq!(a.is_ok() as i32 + b.is_ok() as i32, 1, "{a:?} {b:?}");
    assert_eq!(a.err().or(b.err()).unwrap().reason, "INVITE_INVALID");
    let listed = ctx.links(&owner, &room).await;
    assert_eq!((listed[0].get("active"), &listed[0]["useCount"]), (None, &json!(1)), "used up, and still told of");
    assert_eq!(ctx.came(&owner, &room, &one).await.len(), 1);

    // Another in its place: a new code, the same terms.
    let request = json!({ "room": room, "maxUses": 5, "expiresInSeconds": 7200 });
    let old = ctx.link_call("CreateRoomInvite", Some(&owner), request).await.unwrap()["invite"].clone();
    let named = |link: &Value| json!({ "room": room, "inviteId": link["id"] });
    let new = ctx.link_call("ResetRoomInvite", Some(&owner), named(&old)).await.unwrap()["invite"].clone();
    assert_ne!(new["code"], old["code"]);
    assert_eq!(new["maxUses"], 5);
    assert!(new.get("expiresAt").is_some());
    assert_eq!(ctx.link_reason("ResetRoomInvite", Some(&owner), named(&old)).await, "INVITE_INVALID");
    assert_eq!(ctx.refused(&third, &old).await, ["INVITE_INVALID", "INVITE_INVALID"]);
    assert!(ctx.preview(Some(&third), &new).await.is_ok());
    for _ in 0..2 {
        ctx.link_call("RevokeRoomInvite", Some(&owner), named(&new)).await.unwrap();
    }
    assert_eq!(ctx.refused(&third, &new).await, ["INVITE_INVALID", "INVITE_INVALID"]);

    let timed = ctx.link(&owner, &room).await;
    sqlx::query("UPDATE invites SET expires_at = now() - interval '1 minute' WHERE code = $1")
        .bind(timed["code"].as_str().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.refused(&third, &timed).await, ["INVITE_INVALID", "INVITE_INVALID"]);
    assert_eq!(
        ctx.link_reason("PreviewRoomInvite", None, json!({ "code": "0123456789abcdef" })).await,
        "INVITE_INVALID"
    );
}

#[tokio::test]
async fn a_hangout_has_twenty_open_links_however_many_are_asked_for_at_once() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let room = hangout(&ctx.new_hangout(&owner, false).await);
    let made = futures::future::join_all(
        (0..25).map(|_| ctx.link_call("CreateRoomInvite", Some(&owner), json!({ "room": room }))),
    )
    .await;
    let refused: Vec<String> = made.into_iter().filter_map(|made| made.err().map(|error| error.reason)).collect();
    assert_eq!(refused, vec!["TOO_MANY_INVITES"; 5]);
    assert_eq!(ctx.links(&owner, &room).await.len(), 20);
}

#[tokio::test]
async fn a_full_hangout_and_a_block_keep_out() {
    let ctx = start_with(SpacesConfig { max_hangout_members: 2, ..Default::default() }).await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let third = ctx.app.user("third").await;
    ctx.befriend(&owner, &third).await;
    ctx.befriend(&member, &third).await;
    let room = hangout(&ctx.new_hangout(&owner, true).await);
    let owners = ctx.link(&owner, &room).await;
    ctx.take(&member, &owners).await.unwrap();
    assert_eq!(ctx.refused(&third, &owners).await, ["HANGOUT_FULL", "HANGOUT_FULL"]);
    assert_eq!(ctx.links(&owner, &room).await[0]["useCount"], 1, "nobody came, no use is spent");

    // In a block with the owner: a member's link does not say so.
    let theirs = ctx.link(&member, &room).await;
    ctx.block(&owner, &third).await;
    assert_eq!(ctx.refused(&third, &theirs).await, ["HANGOUT_NOT_FOUND", "HANGOUT_NOT_FOUND"]);
    // In one with whoever made the link.
    ctx.block(&member, &third).await;
    assert_eq!(ctx.refused(&third, &theirs).await, ["INVITE_INVALID", "INVITE_INVALID"]);
}

#[tokio::test]
async fn a_link_to_a_public_room_is_open_and_one_to_another_is_its_makers_word() {
    let ctx = start().await;
    let (host, friend) = ctx.friends("host", "friend").await;
    let (stranger, listener) = (ctx.app.user("stranger").await, ctx.app.user("listener").await);
    let public = ctx.public_room(&host, "みんなの部屋").await;
    let room = space(&public.id);
    assert_eq!(ctx.link_reason("CreateRoomInvite", Some(&listener), json!({ "room": room })).await, "NOT_MODERATOR");
    ctx.join(&listener, &public.id).await;
    let link = ctx.link(&listener, &room).await;
    assert_eq!(ctx.preview(None, &link).await.unwrap()["title"], "みんなの部屋");
    // It stays good when they step out: the room is everybody's to share.
    ctx.leave(&listener, &public.id).await;
    let seen = ctx.preview(Some(&stranger), &link).await.unwrap();
    assert_eq!((&seen["title"], seen.get("room")), (&json!("みんなの部屋"), None));
    assert_eq!(ctx.take(&stranger, &link).await.unwrap()["room"], room);
    ctx.join(&stranger, &public.id).await;
    assert_eq!(ctx.preview(Some(&stranger), &link).await.unwrap()["room"], room);

    // Banned: neither in, nor their links.
    let ban = json!({ "spaceId": public.id, "userId": listener.id, "ban": true });
    ctx.done("Space", "RemoveParticipant", &host, ban).await;
    assert_eq!(ctx.refused(&stranger, &link).await, ["INVITE_INVALID", "INVITE_INVALID"]);
    let hosts = ctx.link(&host, &room).await;
    assert_eq!(ctx.refused(&listener, &hosts).await, ["SPACE_NOT_FOUND", "SPACE_NOT_FOUND"]);

    let closed = ctx.schedule(&friend, "ふたりの部屋", SpaceAudience::SPACE_AUDIENCE_INVITED).await;
    let room = space(&closed.id);
    let link = ctx.link(&friend, &room).await;
    assert!(ctx.preview(None, &link).await.unwrap().get("title").is_none());
    assert_eq!(ctx.refused(&stranger, &link).await, ["SPACE_NOT_FOUND", "SPACE_NOT_FOUND"]);
    assert_eq!(ctx.preview(Some(&host), &link).await.unwrap()["title"], "ふたりの部屋");
    let get = json!({ "spaceId": closed.id });
    assert_eq!(ctx.reason("Space", "GetSpace", &host, &get).await, "SPACE_NOT_FOUND");
    ctx.take(&host, &link).await.unwrap();
    assert_eq!(ctx.get(&host, &closed.id).await.title, "ふたりの部屋");
    assert_eq!(ctx.came(&friend, &room, &link).await, ["host"]);
    // Called off: over.
    ctx.done("Space", "CancelSpace", &friend, get).await;
    assert_eq!(ctx.refused(&host, &link).await, ["INVITE_INVALID", "INVITE_INVALID"]);
}

#[tokio::test]
async fn a_cohosts_links_end_with_the_role() {
    let ctx = start().await;
    let (host, cohost) = ctx.friends("host", "cohost").await;
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&cohost, &friend).await;
    let (room, _) = ctx.open_room(&host, "友だちの部屋", SpaceAudience::SPACE_AUDIENCE_FRIENDS).await;
    ctx.join(&cohost, &room.id).await;
    ctx.make_cohost(&host, &cohost, &room.id).await;
    let link = ctx.link(&cohost, &space(&room.id)).await;
    ctx.leave(&cohost, &room.id).await;
    assert!(ctx.preview(Some(&friend), &link).await.is_ok(), "the role waits for them, and so does their word");
    ctx.join(&cohost, &room.id).await;
    let cohosting = |on: bool| json!({ "spaceId": room.id, "userId": cohost.id, "cohost": on });
    ctx.done("Space", "SetCohost", &host, cohosting(false)).await;
    ctx.done("Space", "SetCohost", &host, cohosting(true)).await;
    assert_eq!(ctx.refused(&friend, &link).await, ["INVITE_INVALID", "INVITE_INVALID"]);
}

#[tokio::test]
async fn an_erased_account_leaves_no_links_and_no_trace_in_others() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let room = hangout(&ctx.new_hangout(&owner, true).await);
    let owners = ctx.link(&owner, &room).await;
    ctx.take(&friend, &owners).await.unwrap();
    let theirs = ctx.link(&friend, &room).await;
    let exporters = ctx.app.core.exporters.all();
    let exporter = exporters.into_iter().find(|exporter| exporter.name() == "spaces").expect("registered");
    let links = &exporter.export(friend.id).await.unwrap()["hangout_links"];
    assert_eq!((&links["made"][0]["code"], &links["joined_by"][0]["room_id"]), (&theirs["code"], &room["id"]));

    ctx.spaces.handle_event(&account("identity.user.deleted", &friend)).await.unwrap();
    assert!(ctx.came(&owner, &room, &owners).await.is_empty());
    assert_eq!(ctx.links(&owner, &room).await.len(), 1);
}

/// Every token of one person: `tkl_<scope>` has that scope.
struct TokensOf(uuid::Uuid);

#[async_trait::async_trait]
impl ApiTokenVerifier for TokensOf {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        Ok(ApiToken {
            kind: ApiTokenKind::Personal,
            id: self.0,
            name: "test".into(),
            user_id: self.0,
            app_id: None,
            scopes: Scopes::new([token.trim_start_matches("tkl_")]),
            expires_at: None,
            rate: RateTier { name: "test".into(), per_minute: 1000 },
        })
    }
}

#[tokio::test]
async fn a_token_reaches_the_links_of_the_rooms_its_scope_is_for() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let request = json!({ "room": hangout(&ctx.new_hangout(&owner, false).await) });
    let with = |user: &TestUser, scope: &str| TestUser { token: format!("tkl_{scope}"), ..user.clone() };

    ctx.app.core.api_tokens.register(Arc::new(TokensOf(owner.id)));
    let link = ctx.link_call("CreateRoomInvite", Some(&with(&owner, "spaces:write")), request.clone()).await.unwrap();
    for (method, scope) in [
        ("CreateRoomInvite", "spaces:read"),
        ("CreateRoomInvite", "school:write"),
        ("ListRoomInvites", "school:read"),
        ("ListRoomInvites", "notes:read"),
    ] {
        let refused = ctx.link_reason(method, Some(&with(&owner, scope)), request.clone()).await;
        assert_eq!(refused, "INSUFFICIENT_SCOPE", "{method} with {scope}");
    }

    ctx.app.core.api_tokens.register(Arc::new(TokensOf(friend.id)));
    let code = json!({ "code": link["invite"]["code"] });
    for (method, scope) in [("PreviewRoomInvite", "school:read"), ("JoinRoomByInvite", "school:write")] {
        let refused = ctx.link_reason(method, Some(&with(&friend, scope)), code.clone()).await;
        assert_eq!(refused, "INSUFFICIENT_SCOPE", "{method} with {scope}");
    }
    ctx.link_call("PreviewRoomInvite", Some(&with(&friend, "spaces:read")), code.clone()).await.unwrap();
    ctx.link_call("JoinRoomByInvite", Some(&with(&friend, "spaces:write")), code).await.unwrap();
}
