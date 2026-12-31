//! A group that asks people in (たまり場): invitations by name and their answers, links for the friends of who made them,
//! and an owner who closes it for everybody.
use crate::common;

use common::*;
use futures::future::join_all;
use serde_json::{Value, json};
use tokuly_core::events::Event;
use tokuly_proto::chat::{chat_event::Event as Push, *};
use tokuly_testkit::TestUser;
use uuid::Uuid;

impl Ctx {
    /// A たまり場 without anybody but its owner.
    async fn hangout(&self, owner: &TestUser, members_can_invite: bool) -> String {
        let request = json!({
            "name": "いつメン", "emoji": "🛋️", "membersCanInvite": members_can_invite,
            "asksFirst": true, "linksForFriends": true, "ownerCanClose": true,
        });
        let made: Value = self.call("Conversation", "CreateGroup", owner, &request).await.expect("create group");
        made["conversation"]["id"].as_str().unwrap().to_owned()
    }

    async fn done(&self, service: &str, method: &str, user: &TestUser, request: Value) -> Value {
        self.call(service, method, user, &request).await.unwrap_or_else(|error| panic!("{method}: {error}"))
    }

    async fn ask_in(&self, inviter: &TestUser, id: &str, people: &[&TestUser]) -> i64 {
        let people: Vec<Uuid> = people.iter().map(|person| person.id).collect();
        let answer =
            self.done("Conversation", "AddMembers", inviter, json!({ "conversationId": id, "userIds": people })).await;
        assert!(answer.get("added").is_none(), "nobody is in unasked: {answer}");
        answer["invitedCount"].as_i64().unwrap_or(0)
    }

    async fn ask_reason(&self, inviter: &TestUser, id: &str, person: &TestUser) -> String {
        let request = json!({ "conversationId": id, "userIds": [person.id] });
        self.reason("Conversation", "AddMembers", inviter, &request).await
    }

    async fn answer(&self, person: &TestUser, id: &str, accept: bool) -> Value {
        let request = json!({ "conversationId": id, "accept": accept });
        self.done("GroupInvite", "RespondToGroupInvitation", person, request).await
    }

    async fn enter(&self, inviter: &TestUser, id: &str, person: &TestUser) {
        self.ask_in(inviter, id, &[person]).await;
        self.answer(person, id, true).await;
    }

    async fn invitations(&self, person: &TestUser) -> Vec<GroupInvitation> {
        let listed: ListGroupInvitationsResponse =
            self.call("GroupInvite", "ListGroupInvitations", person, &json!({})).await.expect("invitations");
        listed.invitations
    }

    async fn invited(&self, member: &TestUser, id: &str) -> Vec<String> {
        let request = json!({ "conversationId": id });
        let listed: ListInvitedToGroupResponse =
            self.call("GroupInvite", "ListInvitedToGroup", member, &request).await.expect("who is asked");
        listed.invited.iter().map(|one| one.user.display_name.clone()).collect()
    }

    async fn members(&self, viewer: &TestUser, id: &str) -> Vec<String> {
        let listed = self.done("Conversation", "ListMembers", viewer, json!({ "conversationId": id })).await;
        let mut names: Vec<String> = listed["members"]
            .as_array()
            .unwrap()
            .iter()
            .map(|member| member["user"]["account"]["displayName"].as_str().unwrap().to_owned())
            .collect();
        names.sort();
        names
    }

    async fn change(&self, owner: &TestUser, id: &str, mut request: Value) {
        request["conversationId"] = json!(id);
        self.done("Conversation", "UpdateGroup", owner, request).await;
    }

    async fn link(&self, user: &TestUser, id: &str) -> Value {
        self.done("GroupInvite", "CreateGroupInvite", user, json!({ "conversationId": id })).await["invite"].clone()
    }

    async fn preview_link(&self, viewer: Option<&TestUser>, link: &Value) -> Result<Value, String> {
        self.app
            .call("tokuly.chat.v1.GroupInviteService/PreviewGroupInvite", viewer, &json!({ "code": link["code"] }))
            .await
            .map_err(|error| error.reason)
    }

    async fn take(&self, user: &TestUser, link: &Value) -> Result<Value, String> {
        self.call("GroupInvite", "JoinGroupByInvite", user, &json!({ "code": link["code"] }))
            .await
            .map_err(|error| error.reason)
    }

    /// Topics the domain told of one group, in order.
    async fn told(&self, id: &str) -> Vec<String> {
        let events = self.app.events("chat.").await.into_iter();
        events
            .filter(|event| {
                event.data["conversation_id"] == id
                    && ["chat.member.left", "chat.invitation.ended", "chat.group.ended"].contains(&event.topic.as_str())
            })
            .map(|event| event.topic)
            .collect()
    }

    async fn delivered(&self, topic: &str, by: &TestUser) {
        let event = self.app.events_by(topic, by.id).await.pop().expect("told");
        self.chat.handle_event(&event).await.unwrap();
    }
}

#[tokio::test]
async fn a_friend_is_asked_and_answers() {
    let ctx = start().await;
    let owner = ctx.app.user("taro").await;
    let (first, second) = (ctx.app.user("hanako").await, ctx.app.user("jiro").await);
    let stranger = ctx.app.user("shiro").await;
    for friend in [&first, &second] {
        ctx.befriend(&owner, friend).await;
    }
    let create = json!({
        "name": "いつメン", "emoji": "🛋️", "memberIds": [first.id, second.id], "asksFirst": true, "membersCanInvite": true,
    });
    let with_stranger = json!({ "name": "いつメン", "memberIds": [stranger.id], "asksFirst": true });
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &with_stranger).await, "NOT_FRIENDS");
    let bad = json!({ "name": "いつメン", "emoji": "abc" });
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &bad).await, "EMOJI_INVALID");
    let anonymous = json!({ "name": "いつメン", "anonymous": true, "asksFirst": true });
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &anonymous).await, "NOT_IN_ANONYMOUS_GROUP");

    let mut first_events = ctx.listen(&first).await;
    let made = ctx.done("Conversation", "CreateGroup", &owner, create).await["conversation"].clone();
    let id = made["id"].as_str().unwrap();
    assert_eq!((&made["emoji"], &made["asksFirst"], &made["memberCount"]), (&json!("🛋️"), &json!(true), &json!(1)));
    assert_eq!(ctx.members(&owner, id).await, ["taro"], "asked is not in");
    let mut asked = ctx.invited(&owner, id).await;
    asked.sort();
    assert_eq!(asked, ["hanako", "jiro"]);

    // The invitation: a notification, a realtime event, an entry in their list. It shows who they would be joining, not
    // who else was asked.
    let notification = ctx.notifications(&first).await.pop().unwrap();
    assert_eq!((notification.kind.as_str(), notification.actor_id), ("chat.invited", Some(owner.id)));
    assert_eq!(notification.path, format!("/spaces/hangouts/{id}"));
    assert!(ctx.events(&mut first_events).await.iter().any(|event| matches!(
        event,
        Push::GroupInvitation(changed)
            if changed.conversation_id == id && changed.invitation.invited_by.id == owner.id.to_string()
    )));
    let waiting = ctx.invitations(&first).await;
    assert_eq!(waiting.len(), 1);
    assert_eq!((waiting[0].name.as_str(), waiting[0].emoji.as_str(), waiting[0].member_count), ("いつメン", "🛋️", 1));
    assert_eq!(waiting[0].members.iter().map(|m| m.display_name.as_str()).collect::<Vec<_>>(), ["taro"]);

    // Nothing of the group is theirs yet, and a stranger does not know that it exists.
    let get = json!({ "conversationId": id });
    for person in [&first, &stranger] {
        assert_eq!(ctx.reason("Conversation", "GetConversation", person, &get).await, "CONVERSATION_NOT_FOUND");
        assert_eq!(ctx.reason("GroupInvite", "ListInvitedToGroup", person, &get).await, "CONVERSATION_NOT_FOUND");
        assert_eq!(ctx.ask_reason(person, id, &second).await, "CONVERSATION_NOT_FOUND");
    }
    let accept = json!({ "conversationId": id, "accept": true });
    assert_eq!(ctx.reason("GroupInvite", "RespondToGroupInvitation", &stranger, &accept).await, "NO_INVITATION");

    // Accepting: they are in, everybody sees it, and what was said before is not theirs to read.
    ctx.text(&owner, id, "入る前の話").await;
    let mut owner_events = ctx.listen(&owner).await;
    assert_eq!(ctx.answer(&first, id, true).await["conversation"]["memberCount"], 2);
    assert!(ctx.events(&mut owner_events).await.iter().any(|event| matches!(event, Push::InvitedToGroup(_))));
    assert_eq!(ctx.members(&first, id).await, ["hanako", "taro"]);
    let lines = ctx.latest(&first, id).await;
    assert_eq!(lines.len(), 1);
    assert_eq!(
        lines[0].system.r#type.as_known(),
        Some(SystemEventType::SYSTEM_EVENT_TYPE_INVITATION_ACCEPTED),
        "{lines:?}"
    );
    assert_eq!(ctx.reason("GroupInvite", "RespondToGroupInvitation", &first, &accept).await, "NO_INVITATION");

    // Declining leaves no trace for the members.
    let answer = ctx.answer(&second, id, false).await;
    assert!(answer.get("conversation").is_none());
    assert!(ctx.invited(&owner, id).await.is_empty() && ctx.invitations(&second).await.is_empty());
    assert_eq!(ctx.latest(&owner, id).await.last().unwrap().id, lines[0].id);
    assert_eq!(ctx.told(id).await, ["chat.invitation.ended"]);
}

/// However an invitation ends, what the person was told of it is read; while it waits, nothing is said.
#[tokio::test]
async fn an_invitation_that_is_over_is_said_to_be_seen() {
    let ctx = start().await;
    let (owner, person) = ctx.friends("owner", "person").await;
    let id = &ctx.hangout(&owner, false).await;
    for accept in [false, true] {
        ctx.ask_in(&owner, id, &[&person]).await;
        ctx.invitations(&person).await;
        assert_eq!(ctx.requests_seen(id).await.len(), usize::from(accept), "one that waits is not");
        ctx.answer(&person, id, accept).await;
    }
    assert_eq!(ctx.requests_seen(id).await, [person.id, person.id], "declined, then accepted");

    let back = &ctx.hangout(&owner, false).await;
    ctx.ask_in(&owner, back, &[&person]).await;
    let request = json!({ "conversationId": back, "userId": person.id });
    ctx.done("GroupInvite", "WithdrawGroupInvitation", &owner, request).await;
    assert_eq!(ctx.requests_seen(back).await, [person.id], "taken back");

    let closed = &ctx.hangout(&owner, false).await;
    ctx.ask_in(&owner, closed, &[&person]).await;
    ctx.done("Conversation", "CloseGroup", &owner, json!({ "conversationId": closed })).await;
    assert_eq!(ctx.requests_seen(closed).await, [person.id], "the group is gone");
}

#[tokio::test]
async fn who_may_invite_asks_and_takes_back_what_they_asked() {
    let ctx = start().await;
    let owner = ctx.app.user("taro").await;
    let (member, other) = (ctx.app.user("hanako").await, ctx.app.user("jiro").await);
    let theirs = ctx.app.user("saburo").await;
    ctx.befriend(&owner, &member).await;
    ctx.befriend(&owner, &other).await;
    ctx.befriend(&member, &theirs).await;
    let id = &ctx.hangout(&owner, false).await;
    ctx.enter(&owner, id, &member).await;
    ctx.enter(&owner, id, &other).await;
    assert_eq!(ctx.ask_reason(&member, id, &theirs).await, "NOT_ALLOWED");

    ctx.change(&owner, id, json!({ "membersCanInvite": true })).await;
    assert_eq!(ctx.ask_reason(&other, id, &theirs).await, "NOT_FRIENDS");
    assert_eq!(ctx.ask_in(&member, id, &[&theirs]).await, 1);
    assert_eq!(ctx.ask_in(&member, id, &[&theirs, &owner]).await, 0, "asked and in already");
    assert_eq!(ctx.notifications(&theirs).await.len(), 1);
    let withdraw = json!({ "conversationId": id, "userId": theirs.id });
    assert_eq!(ctx.reason("GroupInvite", "WithdrawGroupInvitation", &other, &withdraw).await, "NOT_ALLOWED");
    let mut events = ctx.listen(&theirs).await;
    ctx.done("GroupInvite", "WithdrawGroupInvitation", &member, withdraw.clone()).await;
    assert!(ctx.events(&mut events).await.iter().any(|event| matches!(
        event,
        Push::GroupInvitation(changed) if changed.invitation.is_unset()
    )));
    assert_eq!(ctx.reason("GroupInvite", "WithdrawGroupInvitation", &member, &withdraw).await, "NO_INVITATION");
    ctx.ask_in(&member, id, &[&theirs]).await;
    ctx.done("GroupInvite", "WithdrawGroupInvitation", &owner, withdraw).await;

    // The three settings are the owner's.
    let request = json!({ "conversationId": id, "userId": member.id, "role": "MEMBER_ROLE_ADMIN" });
    ctx.done("Conversation", "SetMemberRole", &owner, request).await;
    for setting in ["asksFirst", "linksForFriends", "ownerCanClose"] {
        let request = json!({ "conversationId": id, setting: false });
        assert_eq!(ctx.reason("Conversation", "UpdateGroup", &member, &request).await, "NOT_ALLOWED", "{setting}");
    }
    // Without the first, a friend is added at once, and who was asked before still answers.
    ctx.ask_in(&member, id, &[&theirs]).await;
    ctx.change(&owner, id, json!({ "asksFirst": false })).await;
    assert_eq!(ctx.invited(&owner, id).await, ["saburo"]);
    let added = json!({ "conversationId": id, "userIds": [theirs.id] });
    let added = ctx.done("Conversation", "AddMembers", &member, added).await;
    assert_eq!(added["added"].as_array().map(Vec::len), Some(1), "{added}");
    assert!(ctx.invited(&owner, id).await.is_empty() && ctx.invitations(&theirs).await.is_empty());
}

#[tokio::test]
async fn who_was_removed_comes_back_by_name_only() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let member = ctx.app.user("member").await;
    ctx.befriend(&owner, &member).await;
    ctx.befriend(&friend, &member).await;
    let id = &ctx.hangout(&owner, true).await;
    ctx.enter(&owner, id, &member).await;
    let link = ctx.link(&owner, id).await;
    ctx.take(&friend, &link).await.unwrap();
    // Going by oneself is no removal.
    ctx.done("Conversation", "LeaveConversation", &friend, json!({ "conversationId": id })).await;
    ctx.take(&friend, &link).await.unwrap();
    let remove = json!({ "conversationId": id, "userId": friend.id });
    ctx.done("Conversation", "RemoveMember", &owner, remove).await;
    assert_eq!(
        ctx.preview_link(Some(&friend), &link).await.unwrap_err(),
        "INVITE_INVALID",
        "not told that they were removed"
    );
    assert_eq!(ctx.take(&friend, &link).await.unwrap_err(), "INVITE_INVALID");

    // Whoever may invite asks them again.
    assert_eq!(ctx.ask_in(&member, id, &[&friend]).await, 1);
    ctx.take(&friend, &link).await.unwrap();
    assert!(ctx.invited(&owner, id).await.is_empty(), "coming by a link answers the invitation");
}

#[tokio::test]
async fn a_link_for_friends_is_its_makers_word() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let third = ctx.app.user("third").await;
    ctx.befriend(&member, &third).await;
    let id = &ctx.hangout(&owner, false).await;
    let owners = ctx.link(&owner, id).await;

    // Signed out: who invites, and nothing of the group.
    let seen = ctx.preview_link(None, &owners).await.unwrap();
    assert_eq!(seen["inviter"]["displayName"], "owner");
    for hidden in ["name", "emoji", "icon", "memberCount", "conversationId"] {
        assert!(seen.get(hidden).is_none(), "{hidden}: {seen}");
    }
    for refused in [ctx.preview_link(Some(&third), &owners).await, ctx.take(&third, &owners).await] {
        assert_eq!(refused.unwrap_err(), "INVITE_INVALID", "no friend of the owner");
    }
    let seen = ctx.preview_link(Some(&member), &owners).await.unwrap();
    assert_eq!((&seen["name"], &seen["emoji"]), (&json!("いつメン"), &json!("🛋️")));
    ctx.take(&member, &owners).await.unwrap();
    ctx.take(&member, &owners).await.unwrap();

    // Whoever was asked by name comes in by any of them.
    let asked = ctx.app.user("asked").await;
    ctx.befriend(&member, &asked).await;
    let create = json!({ "conversationId": id });
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &member, &create).await, "NOT_ALLOWED");
    ctx.change(&owner, id, json!({ "membersCanInvite": true })).await;
    ctx.ask_in(&member, id, &[&asked]).await;
    ctx.take(&asked, &owners).await.unwrap();

    // Its maker sees who came by it, and of somebody else's nothing.
    let theirs = ctx.link(&member, id).await;
    ctx.take(&third, &theirs).await.unwrap();
    let uses = |link: &Value| json!({ "conversationId": id, "inviteId": link["id"] });
    let came = ctx.done("GroupInvite", "ListGroupInviteUses", &member, uses(&theirs)).await;
    assert_eq!(came["uses"][0]["user"]["displayName"], "third");
    let refused = ctx.reason("GroupInvite", "ListGroupInviteUses", &member, &uses(&owners)).await;
    assert!(["NOT_ALLOWED", "INVITE_INVALID"].contains(&refused.as_str()), "{refused}");
    let came = ctx.done("GroupInvite", "ListGroupInviteUses", &owner, uses(&owners)).await;
    assert_eq!(came["uses"].as_array().unwrap().len(), 2, "one use each: {came}");
}

#[tokio::test]
async fn a_block_ends_what_one_asked_the_other_to() {
    let ctx = start().await;
    let (owner, asked) = ctx.friends("owner", "asked").await;
    let member = ctx.app.user("member").await;
    ctx.befriend(&owner, &member).await;
    ctx.befriend(&asked, &member).await;
    let (by_owner, by_member) = (&ctx.hangout(&owner, true).await, &ctx.hangout(&owner, true).await);
    ctx.enter(&owner, by_member, &member).await;
    ctx.ask_in(&owner, by_owner, &[&asked]).await;
    ctx.ask_in(&member, by_member, &[&asked]).await;

    ctx.block(&asked, &owner).await;
    ctx.delivered("social.user.blocked", &asked).await;
    let open: Vec<String> = ctx.invitations(&asked).await.into_iter().map(|one| one.conversation_id).collect();
    assert_eq!(open, std::slice::from_ref(by_member), "what somebody else asked them to is not the block's");
    assert_eq!(ctx.told(by_owner).await, ["chat.invitation.ended"]);
    assert_eq!(ctx.ask_reason(&owner, by_owner, &asked).await, "NOT_FRIENDS");
}

#[tokio::test]
async fn the_owner_closes_it_for_everybody() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let asked = ctx.app.user("asked").await;
    ctx.befriend(&owner, &asked).await;
    let id = &ctx.hangout(&owner, false).await;
    ctx.enter(&owner, id, &member).await;
    ctx.ask_in(&owner, id, &[&asked]).await;
    let link = ctx.link(&owner, id).await;
    ctx.text(&member, id, "またね").await;
    let close = json!({ "conversationId": id });
    assert_eq!(ctx.reason("Conversation", "CloseGroup", &member, &close).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "CloseGroup", &asked, &close).await, "CONVERSATION_NOT_FOUND");
    ctx.change(&owner, id, json!({ "ownerCanClose": false })).await;
    assert_eq!(ctx.reason("Conversation", "CloseGroup", &owner, &close).await, "NOT_ALLOWED");
    ctx.change(&owner, id, json!({ "ownerCanClose": true })).await;

    let mut events = ctx.listen(&member).await;
    ctx.done("Conversation", "CloseGroup", &owner, close.clone()).await;
    assert!(ctx.events(&mut events).await.iter().any(|event| matches!(
        event,
        Push::ConversationRemoved(removed)
            if removed.reason.as_known() == Some(ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_CLOSED)
    )));
    for person in [&owner, &member] {
        assert_eq!(ctx.reason("Conversation", "GetConversation", person, &close).await, "CONVERSATION_NOT_FOUND");
    }
    assert!(ctx.invitations(&asked).await.is_empty());
    assert_eq!(ctx.take(&member, &link).await.unwrap_err(), "INVITE_INVALID");
    // Everybody left, then it ended, with who was asked.
    assert_eq!(ctx.told(id).await, ["chat.member.left", "chat.member.left", "chat.group.ended"]);
    let ended = ctx.app.events_by("chat.group.ended", owner.id).await.pop().unwrap();
    assert_eq!((&ended.data["name"], &ended.data["asked"]), (&json!("いつメン"), &json!([asked.id])));

    // An ordinary group has no such end.
    let plain = ctx.group(&owner, "3年B組", &[&member]).await;
    let close = json!({ "conversationId": plain.id });
    assert_eq!(ctx.reason("Conversation", "CloseGroup", &owner, &close).await, "NOT_ALLOWED");
}

#[tokio::test]
async fn an_erased_account_leaves_no_invitation_and_hands_the_group_on() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let asked = ctx.app.user("asked").await;
    ctx.befriend(&owner, &asked).await;
    let id = &ctx.hangout(&owner, false).await;
    ctx.enter(&owner, id, &member).await;
    ctx.ask_in(&owner, id, &[&asked]).await;
    let lonely = &ctx.hangout(&owner, false).await;
    ctx.ask_in(&owner, lonely, &[&asked]).await;
    let erased = async |user: &TestUser| {
        sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let (id, occurred_at) = (Uuid::now_v7(), chrono::Utc::now());
        let data = json!({ "user_id": user.id });
        let event = Event { id, topic: "identity.user.deleted".into(), actor_id: None, occurred_at, data };
        for _ in 0..2 {
            ctx.chat.handle_event(&event).await.unwrap();
        }
    };

    erased(&owner).await;
    let close = json!({ "conversationId": id });
    assert_eq!(ctx.invitations(&asked).await.len(), 1, "the group nobody was left in is gone with what it asked");
    assert_eq!(ctx.told(lonely).await, ["chat.member.left", "chat.group.ended"]);
    erased(&asked).await;
    assert!(ctx.invited(&member, id).await.is_empty());
    ctx.done("Conversation", "CloseGroup", &member, close).await;
}

#[tokio::test]
async fn asked_many_times_at_once_is_asked_once_and_the_last_place_goes_to_one() {
    let ctx = start_with(tokuly_chat::ChatConfig { max_group_members: 3, ..test_config() }).await;
    let owner = ctx.app.user("owner").await;
    let friends = [ctx.app.user("a").await, ctx.app.user("b").await, ctx.app.user("c").await];
    for friend in &friends {
        ctx.befriend(&owner, friend).await;
    }
    let id = &ctx.hangout(&owner, false).await;
    let request = json!({ "conversationId": id, "userIds": [friends[0].id] });
    let asked = join_all((0..8).map(|_| ctx.done("Conversation", "AddMembers", &owner, request.clone()))).await;
    assert_eq!(asked.iter().filter(|answer| answer.get("invitedCount").is_some()).count(), 1);
    assert_eq!(ctx.notifications(&friends[0]).await.len(), 1);

    // Two answers at once: one is the answer.
    let accept = json!({ "conversationId": id, "accept": true });
    let answers =
        join_all((0..2).map(|_| ctx.call::<_, Value>("GroupInvite", "RespondToGroupInvitation", &friends[0], &accept)))
            .await;
    assert_eq!(answers.iter().filter(|answer| answer.is_ok()).count(), 1, "{answers:?}");

    // Who is asked counts: of the three places one is left, for one of two asked at once.
    let asks = [&friends[1], &friends[2]].map(|friend| json!({ "conversationId": id, "userIds": [friend.id] }));
    let one_each = join_all(asks.into_iter().map(|request| ctx_call(&ctx, &owner, request))).await;
    let refused: Vec<&String> = one_each.iter().filter_map(|answer| answer.as_ref().err()).collect();
    assert_eq!(refused, ["TOO_MANY_MEMBERS"]);
}

async fn ctx_call(ctx: &Ctx, user: &TestUser, request: Value) -> Result<Value, String> {
    ctx.call("Conversation", "AddMembers", user, &request).await.map_err(|error| error.reason)
}

#[tokio::test]
async fn somebody_asked_again_and_again_is_told_three_times_a_day() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let id = &ctx.hangout(&owner, false).await;
    for _ in 0..5 {
        assert_eq!(ctx.ask_in(&owner, id, &[&friend]).await, 1);
        ctx.answer(&friend, id, false).await;
    }
    ctx.ask_in(&owner, id, &[&friend]).await;
    assert_eq!(ctx.notifications(&friend).await.len(), 3);
    assert_eq!(ctx.invitations(&friend).await.len(), 1, "it is there all the same");
}
