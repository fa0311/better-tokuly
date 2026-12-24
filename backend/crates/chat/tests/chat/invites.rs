//! Joining a group by an invite: who an invite lets in and who it keeps out
//! (blocks with the managers, the reach policy for minors, removed
//! members, the member limit), approval, and what ends an invite.
use tokuly_proto::chat::*;
use tokuly_testkit::TestUser;

use crate::common::{Ctx, start, start_with, test_config};

const STANDING_MEMBER: GroupInviteStanding = GroupInviteStanding::GROUP_INVITE_STANDING_MEMBER;
const STANDING_REQUESTED: GroupInviteStanding = GroupInviteStanding::GROUP_INVITE_STANDING_REQUESTED;
const STANDING_NONE: GroupInviteStanding = GroupInviteStanding::GROUP_INVITE_STANDING_NONE;

impl Ctx {
    async fn invite(&self, manager: &TestUser, conversation_id: &str, max_uses: i32) -> GroupInvite {
        let request =
            CreateGroupInviteRequest { conversation_id: conversation_id.to_owned(), max_uses, ..Default::default() };
        let response: CreateGroupInviteResponse =
            self.call("GroupInvite", "CreateGroupInvite", manager, &request).await.expect("create invite");
        response.invite.as_option().expect("invite").clone()
    }

    async fn join(&self, user: &TestUser, code: &str) -> JoinGroupByInviteResponse {
        self.call("GroupInvite", "JoinGroupByInvite", user, &join(code)).await.expect("join by invite")
    }

    async fn join_reason(&self, user: &TestUser, code: &str) -> String {
        self.reason("GroupInvite", "JoinGroupByInvite", user, &join(code)).await
    }

    async fn preview(&self, user: &TestUser, code: &str) -> PreviewGroupInviteResponse {
        let request = PreviewGroupInviteRequest { code: code.to_owned(), ..Default::default() };
        self.call("GroupInvite", "PreviewGroupInvite", user, &request).await.expect("preview invite")
    }

    async fn preview_reason(&self, user: &TestUser, code: &str) -> String {
        let request = PreviewGroupInviteRequest { code: code.to_owned(), ..Default::default() };
        self.reason("GroupInvite", "PreviewGroupInvite", user, &request).await
    }

    async fn reset_reason(&self, user: &TestUser, conversation_id: &str, invite_id: &str) -> String {
        self.reason("GroupInvite", "ResetGroupInvite", user, &reset(conversation_id, invite_id)).await
    }

    /// How many uses an invite counts, as `manager` reads it.
    async fn used(&self, manager: &TestUser, conversation_id: &str, invite_id: &str) -> i32 {
        let list = ListGroupInvitesRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
        let listed: ListGroupInvitesResponse =
            self.call("GroupInvite", "ListGroupInvites", manager, &list).await.unwrap();
        listed.invites.iter().find(|invite| invite.id == invite_id).expect("listed").use_count
    }

    async fn members_invite(&self, manager: &TestUser, conversation_id: &str, on: bool) {
        let request = UpdateGroupRequest {
            conversation_id: conversation_id.to_owned(),
            members_can_invite: Some(on),
            ..Default::default()
        };
        let _: UpdateGroupResponse = self.call("Conversation", "UpdateGroup", manager, &request).await.unwrap();
    }

    async fn remove(&self, manager: &TestUser, conversation_id: &str, user: &TestUser) {
        let request = RemoveMemberRequest {
            conversation_id: conversation_id.to_owned(),
            user_id: user.id.to_string(),
            ..Default::default()
        };
        let _: RemoveMemberResponse = self.call("Conversation", "RemoveMember", manager, &request).await.unwrap();
    }

    async fn born(&self, user: &TestUser, birthdate: Option<&str>) {
        sqlx::query("UPDATE users SET birthdate = $2::date WHERE id = $1")
            .bind(user.id)
            .bind(birthdate)
            .execute(&self.app.core.db)
            .await
            .expect("set birthdate");
    }

    async fn minor(&self, name: &str) -> TestUser {
        let user = self.app.user(name).await;
        let fifteen = (chrono::Utc::now().date_naive() - chrono::Months::new(15 * 12 + 3)).to_string();
        self.born(&user, Some(&fifteen)).await;
        user
    }

    /// Friends from before (an adult stranger cannot ask a minor: the friend-request row of the policy).
    async fn friends_already(&self, a: &TestUser, b: &TestUser) {
        sqlx::query("INSERT INTO friendships (user_id, friend_id) VALUES ($1, $2), ($2, $1)")
            .bind(a.id)
            .bind(b.id)
            .execute(&self.app.core.db)
            .await
            .expect("insert friendship");
    }

    async fn approval(&self, manager: &TestUser, conversation_id: &str, on: bool) {
        let request = UpdateGroupRequest {
            conversation_id: conversation_id.to_owned(),
            join_approval: Some(on),
            ..Default::default()
        };
        let _: UpdateGroupResponse = self.call("Conversation", "UpdateGroup", manager, &request).await.unwrap();
    }

    async fn respond(&self, manager: &TestUser, conversation_id: &str, user: &TestUser, approve: bool) -> String {
        let request = RespondToGroupJoinRequestRequest {
            conversation_id: conversation_id.to_owned(),
            user_id: user.id.to_string(),
            approve,
            ..Default::default()
        };
        match self
            .call::<_, RespondToGroupJoinRequestResponse>("GroupInvite", "RespondToGroupJoinRequest", manager, &request)
            .await
        {
            Ok(_) => String::new(),
            Err(error) => error.reason,
        }
    }

    async fn is_member(&self, user: &TestUser, conversation_id: &str) -> bool {
        let request = GetConversationRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
        self.call::<_, GetConversationResponse>("Conversation", "GetConversation", user, &request).await.is_ok()
    }
}

fn reset(conversation_id: &str, invite_id: &str) -> ResetGroupInviteRequest {
    ResetGroupInviteRequest {
        conversation_id: conversation_id.to_owned(),
        invite_id: invite_id.to_owned(),
        ..Default::default()
    }
}

fn uses_of(conversation_id: &str, invite_id: &str) -> ListGroupInviteUsesRequest {
    ListGroupInviteUsesRequest {
        conversation_id: conversation_id.to_owned(),
        invite_id: invite_id.to_owned(),
        ..Default::default()
    }
}

fn join(code: &str) -> JoinGroupByInviteRequest {
    JoinGroupByInviteRequest { code: code.to_owned(), ..Default::default() }
}

#[tokio::test]
async fn a_stranger_joins_by_an_invite_only_managers_make() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("3年B組", 1).await;
    let plain = &members[0];
    let before = ctx.text(&owner, &group.id, "入る前の話").await;

    // Plain members and outsiders make, list and revoke nothing.
    let create = CreateGroupInviteRequest { conversation_id: group.id.clone(), ..Default::default() };
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", plain, &create).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &outsider, &create).await, "CONVERSATION_NOT_FOUND");
    let list = ListGroupInvitesRequest { conversation_id: group.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("GroupInvite", "ListGroupInvites", plain, &list).await, "NOT_ALLOWED");

    let invite = ctx.invite(&owner, &group.id, 0).await;
    assert!(invite.url.ends_with(&format!("/join/group/{}", invite.code)));
    let revoke = RevokeGroupInviteRequest {
        conversation_id: group.id.clone(),
        invite_id: invite.id.clone(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("GroupInvite", "RevokeGroupInvite", plain, &revoke).await, "INVITE_INVALID");
    assert_eq!(ctx.reset_reason(plain, &group.id, &invite.id).await, "NOT_ALLOWED");
    let uses = uses_of(&group.id, &invite.id);
    assert_eq!(ctx.reason("GroupInvite", "ListGroupInviteUses", plain, &uses).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("GroupInvite", "ListGroupInviteUses", &outsider, &uses).await, "CONVERSATION_NOT_FOUND");

    // Without an account the invite shows the group and nothing of the viewer.
    let preview = PreviewGroupInviteRequest { code: invite.code.clone(), ..Default::default() };
    let anonymous: PreviewGroupInviteResponse =
        ctx.app.call("tokuly.chat.v1.GroupInviteService/PreviewGroupInvite", None, &preview).await.unwrap();
    assert_eq!(anonymous.name, "3年B組");
    assert_eq!(anonymous.standing, STANDING_NONE);
    assert_eq!(ctx.anonymous_reason("GroupInvite", "JoinGroupByInvite", &join(&invite.code)).await, "SIGN_IN_REQUIRED");

    // A stranger to everyone comes in, sees nothing from before, and is nobody's friend.
    let seen = ctx.preview(&outsider, &invite.code).await;
    assert_eq!((seen.name.as_str(), seen.member_count), ("3年B組", 2));
    assert_eq!(seen.standing, STANDING_NONE);
    assert!(seen.conversation_id.is_empty(), "not a member: no conversation to open");
    let joined = ctx.join(&outsider, &invite.code).await;
    assert_eq!(joined.standing, STANDING_MEMBER);
    assert_eq!(joined.conversation.member_count, 3);
    assert_eq!(joined.conversation.viewer.history_from_seq, before.seq);
    let visible = ctx.latest(&outsider, &group.id).await;
    assert_eq!(visible.len(), 1, "only the line announcing them");
    assert_eq!(visible[0].system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_JOINED);
    let friends: i64 = sqlx::query_scalar("SELECT count(*) FROM friendships WHERE user_id = $1")
        .bind(outsider.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(friends, 0);

    // Joining again changes nothing and spends no use.
    assert_eq!(ctx.join(&outsider, &invite.code).await.conversation.member_count, 3);
    assert_eq!(ctx.preview(&outsider, &invite.code).await.conversation_id, group.id);
    let listed: ListGroupInvitesResponse = ctx.call("GroupInvite", "ListGroupInvites", &owner, &list).await.unwrap();
    assert_eq!(listed.invites[0].use_count, 1);
    let came: ListGroupInviteUsesResponse =
        ctx.call("GroupInvite", "ListGroupInviteUses", &owner, &uses).await.unwrap();
    assert_eq!(came.uses.len(), 1);
    assert_eq!(came.uses[0].user.id, outsider.id.to_string());

    // Revoked, it lets nobody in and shows nothing.
    let _: RevokeGroupInviteResponse = ctx.call("GroupInvite", "RevokeGroupInvite", &owner, &revoke).await.unwrap();
    let late = ctx.app.user("late").await;
    assert_eq!(ctx.join_reason(&late, &invite.code).await, "INVITE_INVALID");
    assert_eq!(ctx.reason("GroupInvite", "PreviewGroupInvite", &late, &preview).await, "INVITE_INVALID");
    assert_eq!(ctx.join_reason(&late, "nosuchcode").await, "INVITE_INVALID");
    // Who came by it can still be looked up.
    let listed: ListGroupInvitesResponse = ctx.call("GroupInvite", "ListGroupInvites", &owner, &list).await.unwrap();
    assert_eq!((listed.invites.len(), listed.invites[0].active), (1, false));
    let came: ListGroupInviteUsesResponse =
        ctx.call("GroupInvite", "ListGroupInviteUses", &owner, &uses).await.unwrap();
    assert_eq!(came.uses.len(), 1);
}

#[tokio::test]
async fn an_invite_ends_with_its_uses_its_time_and_its_makers_role() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    let admin = &members[0];
    let role = |role: MemberRole| SetMemberRoleRequest {
        conversation_id: group.id.clone(),
        user_id: admin.id.to_string(),
        role: role.into(),
        ..Default::default()
    };
    let _: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", &owner, &role(MemberRole::MEMBER_ROLE_ADMIN)).await.unwrap();

    // One use: the second person finds it used up.
    let single = ctx.invite(admin, &group.id, 1).await;
    let (first, second) = (ctx.app.user("first").await, ctx.app.user("second").await);
    assert_eq!(ctx.join(&first, &single.code).await.standing, STANDING_MEMBER);
    assert_eq!(ctx.join_reason(&second, &single.code).await, "INVITE_INVALID");

    // Past its time.
    let timed = ctx.invite(admin, &group.id, 0).await;
    sqlx::query("UPDATE chat_invites SET expires_at = now() - interval '1 minute' WHERE code = $1")
        .bind(&timed.code)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.join_reason(&second, &timed.code).await, "INVITE_INVALID");

    // Its maker is a plain member again: their word no longer opens the group.
    let theirs = ctx.invite(admin, &group.id, 0).await;
    let _: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", &owner, &role(MemberRole::MEMBER_ROLE_MEMBER)).await.unwrap();
    assert_eq!(ctx.join_reason(&second, &theirs.code).await, "INVITE_INVALID");
    assert!(!ctx.is_member(&second, &group.id).await);

    let bad = CreateGroupInviteRequest { conversation_id: group.id.clone(), max_uses: -1, ..Default::default() };
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &owner, &bad).await, "MAX_USES_INVALID");
    let bad = CreateGroupInviteRequest {
        conversation_id: group.id.clone(),
        expires_in_seconds: 31 * 86_400,
        ..Default::default()
    };
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &owner, &bad).await, "EXPIRY_INVALID");
}

#[tokio::test]
async fn a_block_with_a_manager_hides_the_invite_and_a_block_with_a_member_does_not() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("クラス", 1).await;
    let plain = &members[0];
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let preview = PreviewGroupInviteRequest { code: invite.code.clone(), ..Default::default() };

    // Blocked by the owner, or blocking the owner: the invite reads as gone, both ways.
    let blocked = ctx.app.user("blocked").await;
    ctx.block(&owner, &blocked).await;
    assert_eq!(ctx.reason("GroupInvite", "PreviewGroupInvite", &blocked, &preview).await, "INVITE_INVALID");
    assert_eq!(ctx.join_reason(&blocked, &invite.code).await, "INVITE_INVALID");
    let blocker = ctx.app.user("blocker").await;
    ctx.block(&blocker, &owner).await;
    assert_eq!(ctx.join_reason(&blocker, &invite.code).await, "INVITE_INVALID");
    assert!(!ctx.is_member(&blocked, &group.id).await && !ctx.is_member(&blocker, &group.id).await);

    // A block with a plain member does not touch the group, as when a friend adds someone.
    let other = ctx.app.user("other").await;
    ctx.block(plain, &other).await;
    assert_eq!(ctx.join(&other, &invite.code).await.standing, STANDING_MEMBER);
}

#[tokio::test]
async fn an_invite_never_puts_an_adult_and_a_minor_who_are_strangers_together() {
    let ctx = start().await;

    // A class of minors: its owner and one classmate.
    let owner = ctx.minor("owner").await;
    let classmate = ctx.minor("classmate").await;
    ctx.befriend(&owner, &classmate).await;
    let class = ctx.group(&owner, "1年A組", &[&classmate]).await;
    let invite = ctx.invite(&owner, &class.id, 0).await;

    // Minors who know nobody there come in: that is how a class forms.
    let newcomer = ctx.minor("newcomer").await;
    assert_eq!(ctx.join(&newcomer, &invite.code).await.standing, STANDING_MEMBER);

    // An unknown adult does not, and neither does an account without a birthdate.
    let adult = ctx.app.user("adult").await;
    assert_eq!(ctx.join_reason(&adult, &invite.code).await, "INVITE_INVALID");
    let ageless = ctx.app.user("ageless").await;
    ctx.born(&ageless, None).await;
    assert_eq!(ctx.join_reason(&ageless, &invite.code).await, "INVITE_INVALID");
    assert!(!ctx.is_member(&adult, &class.id).await && !ctx.is_member(&ageless, &class.id).await);

    // Approval does not open a way around it: the adult may ask, and no manager can say yes.
    ctx.approval(&owner, &class.id, true).await;
    assert_eq!(ctx.join_reason(&adult, &invite.code).await, "INVITE_INVALID");
    // (Someone who asked while they were let in, and whose standing changed before the answer.)
    let turning = ctx.minor("turning").await;
    assert_eq!(ctx.join(&turning, &invite.code).await.standing, STANDING_REQUESTED);
    ctx.born(&turning, Some("2000-01-01")).await;
    assert_eq!(ctx.respond(&owner, &class.id, &turning, true).await, "JOIN_REQUEST_NOT_FOUND", "no word on why");
    assert_eq!(ctx.used(&owner, &class.id, &invite.id).await, 1, "the use it held is given back");
    assert!(!ctx.is_member(&turning, &class.id).await);
    ctx.approval(&owner, &class.id, false).await;

    // An adult who is a friend of every minor there, or a friend of their friends, is known: they come in.
    let teacher = ctx.app.user("teacher").await;
    ctx.friends_already(&teacher, &owner).await;
    assert_eq!(
        ctx.join_reason(&teacher, &invite.code).await,
        "INVITE_INVALID",
        "the newcomer is neither their friend nor a friend of a friend"
    );
    ctx.befriend(&owner, &newcomer).await;
    assert_eq!(ctx.join(&teacher, &invite.code).await.standing, STANDING_MEMBER);

    // The other way round: a group of adults does not take in an unknown minor either,
    // since each of them would then reach the minor.
    let (adults, adult_owner, _) = ctx.group_of("サークル", 1).await;
    let open = ctx.invite(&adult_owner, &adults.id, 0).await;
    let kid = ctx.minor("kid").await;
    assert_eq!(ctx.join_reason(&kid, &open.code).await, "INVITE_INVALID");
    assert!(!ctx.is_member(&kid, &adults.id).await);
    assert_eq!(ctx.join(&adult, &open.code).await.standing, STANDING_MEMBER, "adults meet adults");
}

#[tokio::test]
async fn a_group_that_approves_joiners_lets_in_only_whom_a_manager_accepts() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("同好会", 1).await;
    let plain = &members[0];
    ctx.approval(&owner, &group.id, true).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let list = ListGroupJoinRequestsRequest { conversation_id: group.id.clone(), ..Default::default() };

    let asker = ctx.app.user("asker").await;
    assert!(ctx.preview(&asker, &invite.code).await.join_approval);
    assert_eq!(ctx.join(&asker, &invite.code).await.standing, STANDING_REQUESTED);
    assert!(!ctx.is_member(&asker, &group.id).await, "asking is not joining");
    assert_eq!(ctx.preview(&asker, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.notification_kinds(&owner).await, vec!["chat.join_request"]);
    // Asking again tells the managers nothing more.
    assert_eq!(ctx.join(&asker, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.notification_kinds(&owner).await.len(), 1);

    // Only managers see and answer requests.
    assert_eq!(ctx.reason("GroupInvite", "ListGroupJoinRequests", plain, &list).await, "NOT_ALLOWED");
    assert_eq!(ctx.respond(plain, &group.id, &asker, true).await, "NOT_ALLOWED");
    assert_eq!(ctx.respond(&asker, &group.id, &asker, true).await, "CONVERSATION_NOT_FOUND");
    let waiting: ListGroupJoinRequestsResponse =
        ctx.call("GroupInvite", "ListGroupJoinRequests", &owner, &list).await.unwrap();
    assert_eq!(waiting.requests.len(), 1);
    assert_eq!(waiting.requests[0].user.id, asker.id.to_string());

    assert_eq!(ctx.respond(&owner, &group.id, &asker, true).await, "");
    assert!(ctx.is_member(&asker, &group.id).await);
    assert_eq!(ctx.notification_kinds(&asker).await, vec!["chat.group"]);
    assert_eq!(ctx.respond(&owner, &group.id, &asker, true).await, "JOIN_REQUEST_NOT_FOUND");

    // Declined: the requester cannot tell, is not let in, and asking again reaches nobody.
    let unwanted = ctx.app.user("unwanted").await;
    assert_eq!(ctx.join(&unwanted, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.respond(&owner, &group.id, &unwanted, false).await, "");
    assert_eq!(ctx.preview(&unwanted, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.join(&unwanted, &invite.code).await.standing, STANDING_REQUESTED);
    let waiting: ListGroupJoinRequestsResponse =
        ctx.call("GroupInvite", "ListGroupJoinRequests", &owner, &list).await.unwrap();
    assert!(waiting.requests.is_empty());
    assert_eq!(ctx.respond(&owner, &group.id, &unwanted, true).await, "JOIN_REQUEST_NOT_FOUND");
    assert!(!ctx.is_member(&unwanted, &group.id).await);

    // A request can be withdrawn.
    let shy = ctx.app.user("shy").await;
    assert_eq!(ctx.join(&shy, &invite.code).await.standing, STANDING_REQUESTED);
    let cancel = CancelGroupJoinRequestRequest { code: invite.code.clone(), ..Default::default() };
    let _: CancelGroupJoinRequestResponse =
        ctx.call("GroupInvite", "CancelGroupJoinRequest", &shy, &cancel).await.unwrap();
    assert_eq!(ctx.preview(&shy, &invite.code).await.standing, STANDING_NONE);
    assert_eq!(ctx.respond(&owner, &group.id, &shy, true).await, "JOIN_REQUEST_NOT_FOUND");
}

#[tokio::test]
async fn a_removed_member_comes_back_by_no_invite_and_the_group_keeps_its_limit() {
    let mut cfg = test_config();
    cfg.max_group_members = 3;
    let ctx = start_with(cfg).await;
    let (group, owner, _) = ctx.group_of("少人数", 1).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;

    let troll = ctx.app.user("troll").await;
    assert_eq!(ctx.join(&troll, &invite.code).await.standing, STANDING_MEMBER);
    let full = ctx.app.user("full").await;
    assert_eq!(ctx.join_reason(&full, &invite.code).await, "INVITE_INVALID", "a full group says no more");
    assert_eq!(ctx.preview_reason(&full, &invite.code).await, "INVITE_INVALID");

    let remove =
        RemoveMemberRequest { conversation_id: group.id.clone(), user_id: troll.id.to_string(), ..Default::default() };
    let _: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", &owner, &remove).await.unwrap();
    assert_eq!(ctx.join_reason(&troll, &invite.code).await, "INVITE_INVALID");
    // Not by a new invite either.
    let fresh = ctx.invite(&owner, &group.id, 0).await;
    assert_eq!(ctx.join_reason(&troll, &fresh.code).await, "INVITE_INVALID");
    assert!(!ctx.is_member(&troll, &group.id).await);

    // Someone who left by themselves may come back; a manager adding the removed one brings them back.
    assert_eq!(ctx.join(&full, &invite.code).await.standing, STANDING_MEMBER);
    let leave = LeaveConversationRequest { conversation_id: group.id.clone(), ..Default::default() };
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", &full, &leave).await.unwrap();
    assert_eq!(ctx.join(&full, &invite.code).await.standing, STANDING_MEMBER);
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", &full, &leave).await.unwrap();
    ctx.befriend(&owner, &troll).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![troll.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", &troll, &leave).await.unwrap();
    assert_eq!(ctx.join(&troll, &invite.code).await.standing, STANDING_MEMBER, "the removal was taken back");
}

#[tokio::test]
async fn joins_at_once_keep_the_limit_and_the_uses() {
    let mut cfg = test_config();
    cfg.max_group_members = 4;
    let ctx = start_with(cfg).await;
    let (group, owner, _) = ctx.group_of("同時", 1).await;
    // Room for two more, an invite for three: two get in, whatever the order.
    let invite = ctx.invite(&owner, &group.id, 3).await;
    let mut joiners = Vec::new();
    for index in 0..5 {
        joiners.push(ctx.app.user(&format!("joiner{index}")).await);
    }
    let request = join(&invite.code);
    let results =
        futures::future::join_all(joiners.iter().map(|joiner| {
            ctx.call::<_, JoinGroupByInviteResponse>("GroupInvite", "JoinGroupByInvite", joiner, &request)
        }))
        .await;
    assert_eq!(results.iter().filter(|result| result.is_ok()).count(), 2);
    let view = ctx.conversation(&owner, &group.id).await;
    assert_eq!(view.conversation.member_count, 4);
    let members: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_members WHERE conversation_id = $1::uuid")
        .bind(&group.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(members, 4);
}

#[tokio::test]
async fn two_joins_at_the_last_use_let_one_in() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("最後の1回", 1).await;
    for round in 0..5 {
        let invite = ctx.invite(&owner, &group.id, 1).await;
        let (a, b) = (ctx.app.user(&format!("a{round}")).await, ctx.app.user(&format!("b{round}")).await);
        let request = join(&invite.code);
        let (first, second) = tokio::join!(
            ctx.call::<_, JoinGroupByInviteResponse>("GroupInvite", "JoinGroupByInvite", &a, &request),
            ctx.call::<_, JoinGroupByInviteResponse>("GroupInvite", "JoinGroupByInvite", &b, &request),
        );
        let refused = match (first, second) {
            (Ok(_), Err(error)) | (Err(error), Ok(_)) => error.reason,
            (first, second) => panic!("one of two: {} {}", first.is_ok(), second.is_ok()),
        };
        assert_eq!(refused, "INVITE_INVALID");
        assert_ne!(ctx.is_member(&a, &group.id).await, ctx.is_member(&b, &group.id).await);
        assert_eq!(ctx.used(&owner, &group.id, &invite.id).await, 1);
    }
}

#[tokio::test]
async fn a_whole_class_opens_one_link_together() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("2年C組", 1).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let mut class = Vec::new();
    for index in 0..30 {
        class.push(ctx.app.user(&format!("pupil{index}")).await);
    }
    let request = join(&invite.code);
    let results =
        futures::future::join_all(class.iter().map(|pupil| {
            ctx.call::<_, JoinGroupByInviteResponse>("GroupInvite", "JoinGroupByInvite", pupil, &request)
        }))
        .await;
    let refused: Vec<String> =
        results.into_iter().filter_map(|result| result.err().map(|error| error.reason)).collect();
    assert!(refused.is_empty(), "{refused:?}");
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.member_count, 32);
}

#[tokio::test]
async fn members_invite_only_where_the_group_lets_them_and_only_their_own() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("文化祭", 2).await;
    let (plain, other) = (&members[0], &members[1]);
    let list = ListGroupInvitesRequest { conversation_id: group.id.clone(), ..Default::default() };
    // The setting is the managers'.
    let allow =
        UpdateGroupRequest { conversation_id: group.id.clone(), members_can_invite: Some(true), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", plain, &allow).await, "NOT_ALLOWED");
    ctx.members_invite(&owner, &group.id, true).await;
    assert!(ctx.conversation(plain, &group.id).await.conversation.members_can_invite);

    let owners = ctx.invite(&owner, &group.id, 0).await;
    let theirs = ctx.invite(plain, &group.id, 0).await;
    let listed: ListGroupInvitesResponse = ctx.call("GroupInvite", "ListGroupInvites", plain, &list).await.unwrap();
    assert_eq!(listed.invites.iter().map(|invite| invite.id.as_str()).collect::<Vec<_>>(), [theirs.id.as_str()]);
    let listed: ListGroupInvitesResponse = ctx.call("GroupInvite", "ListGroupInvites", &owner, &list).await.unwrap();
    assert_eq!(listed.invites.len(), 2);
    // Nobody else's invite is theirs to end, to reset or to look into.
    for user in [plain, other] {
        let foreign = if std::ptr::eq(user, plain) { &owners } else { &theirs };
        let revoke = RevokeGroupInviteRequest {
            conversation_id: group.id.clone(),
            invite_id: foreign.id.clone(),
            ..Default::default()
        };
        assert_eq!(ctx.reason("GroupInvite", "RevokeGroupInvite", user, &revoke).await, "INVITE_INVALID");
        assert_eq!(ctx.reset_reason(user, &group.id, &foreign.id).await, "INVITE_INVALID");
    }
    let uses = uses_of(&group.id, &theirs.id);
    assert_eq!(ctx.reason("GroupInvite", "ListGroupInviteUses", plain, &uses).await, "NOT_ALLOWED");

    // Someone its creator is in a block with does not come in by it, nor learn of it.
    let blocked = ctx.app.user("blocked").await;
    ctx.block(plain, &blocked).await;
    assert_eq!(ctx.join_reason(&blocked, &theirs.code).await, "INVITE_INVALID");
    assert_eq!(ctx.preview_reason(&blocked, &theirs.code).await, "INVITE_INVALID");
    assert_eq!(ctx.join(&blocked, &owners.code).await.standing, STANDING_MEMBER);

    // Switched off, the members' invites end for good; the managers' stay.
    ctx.members_invite(&owner, &group.id, false).await;
    let late = ctx.app.user("late").await;
    assert_eq!(ctx.join_reason(&late, &theirs.code).await, "INVITE_INVALID");
    ctx.members_invite(&owner, &group.id, true).await;
    assert_eq!(ctx.join_reason(&late, &theirs.code).await, "INVITE_INVALID", "it does not come back");
    assert_eq!(ctx.join(&late, &owners.code).await.standing, STANDING_MEMBER);

    // Leaving the group ends what the leaver made.
    let another = ctx.invite(plain, &group.id, 0).await;
    ctx.remove(&owner, &group.id, plain).await;
    let last = ctx.app.user("last").await;
    assert_eq!(ctx.join_reason(&last, &another.code).await, "INVITE_INVALID");
}

#[tokio::test]
async fn resetting_an_invite_ends_the_old_link_at_once() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("作り直し", 1).await;
    let request = CreateGroupInviteRequest {
        conversation_id: group.id.clone(),
        expires_in_seconds: 86_400,
        max_uses: 10,
        ..Default::default()
    };
    let made: CreateGroupInviteResponse = ctx.call("GroupInvite", "CreateGroupInvite", &owner, &request).await.unwrap();
    let old = made.invite.as_option().unwrap().clone();
    let again: ResetGroupInviteResponse =
        ctx.call("GroupInvite", "ResetGroupInvite", &owner, &reset(&group.id, &old.id)).await.unwrap();
    let new = again.invite.as_option().unwrap();
    assert_ne!(new.code, old.code);
    assert_eq!((new.max_uses, new.use_count, new.active), (10, 0, true));
    let left = new.expires_at.seconds - chrono::Utc::now().timestamp();
    assert!((86_300..=86_460).contains(&left), "the whole time again: {left}");

    let joiner = ctx.app.user("joiner").await;
    assert_eq!(ctx.join_reason(&joiner, &old.code).await, "INVITE_INVALID");
    assert_eq!(ctx.preview_reason(&joiner, &old.code).await, "INVITE_INVALID");
    assert_eq!(ctx.join(&joiner, &new.code).await.standing, STANDING_MEMBER);
    assert_eq!(ctx.reset_reason(&owner, &group.id, &old.id).await, "INVITE_INVALID", "it ended already");
}

#[tokio::test]
async fn a_removal_is_lifted_by_managers_alone() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("出禁", 1).await;
    let plain = &members[0];
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let troll = ctx.app.user("troll").await;
    ctx.join(&troll, &invite.code).await;
    ctx.remove(&owner, &group.id, &troll).await;
    assert_eq!(ctx.preview_reason(&troll, &invite.code).await, "INVITE_INVALID");

    // A friend among the members does not get them around it.
    ctx.befriend(plain, &troll).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![troll.id.to_string()],
        ..Default::default()
    };
    assert_eq!(ctx.reason("Conversation", "AddMembers", plain, &add).await, "REMOVED_BY_MANAGER");

    let list = ListRemovedMembersRequest { conversation_id: group.id.clone(), ..Default::default() };
    let allow = AllowRemovedMemberRequest {
        conversation_id: group.id.clone(),
        user_id: troll.id.to_string(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("GroupInvite", "ListRemovedMembers", plain, &list).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("GroupInvite", "AllowRemovedMember", plain, &allow).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("GroupInvite", "AllowRemovedMember", &troll, &allow).await, "CONVERSATION_NOT_FOUND");
    let removed: ListRemovedMembersResponse =
        ctx.call("GroupInvite", "ListRemovedMembers", &owner, &list).await.unwrap();
    assert_eq!(removed.members[0].user.id, troll.id.to_string());

    let _: AllowRemovedMemberResponse = ctx.call("GroupInvite", "AllowRemovedMember", &owner, &allow).await.unwrap();
    assert!(!ctx.is_member(&troll, &group.id).await, "allowed is not added");
    assert_eq!(ctx.join(&troll, &invite.code).await.standing, STANDING_MEMBER);
}

#[tokio::test]
async fn a_request_holds_one_use_until_it_is_answered() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("承認制", 1).await;
    ctx.approval(&owner, &group.id, true).await;
    let invite = ctx.invite(&owner, &group.id, 1).await;
    let (first, second) = (ctx.app.user("first").await, ctx.app.user("second").await);
    assert_eq!(ctx.join(&first, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.join_reason(&second, &invite.code).await, "INVITE_INVALID");
    // Withdrawn, also while the link is used up, the use is free again.
    let cancel = CancelGroupJoinRequestRequest { code: invite.code.clone(), ..Default::default() };
    let _: CancelGroupJoinRequestResponse =
        ctx.call("GroupInvite", "CancelGroupJoinRequest", &first, &cancel).await.unwrap();
    assert_eq!(ctx.join(&second, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.respond(&owner, &group.id, &second, false).await, "");
    assert_eq!(ctx.used(&owner, &group.id, &invite.id).await, 0);
    assert_eq!(ctx.join(&first, &invite.code).await.standing, STANDING_REQUESTED);
    assert_eq!(ctx.respond(&owner, &group.id, &first, true).await, "");
    assert_eq!(ctx.used(&owner, &group.id, &invite.id).await, 1);
    let came: ListGroupInviteUsesResponse =
        ctx.call("GroupInvite", "ListGroupInviteUses", &owner, &uses_of(&group.id, &invite.id)).await.unwrap();
    assert_eq!(came.uses[0].user.id, first.id.to_string());
}

#[tokio::test]
async fn only_groups_have_invites() {
    let ctx = start().await;
    let (a, b) = (ctx.app.user("a").await, ctx.app.user("b").await);
    ctx.befriend(&a, &b).await;
    let direct = ctx.direct(&a, &b).await;
    let create = CreateGroupInviteRequest { conversation_id: direct.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &a, &create).await, "NOT_A_GROUP");
    // A secret talk is of the same kind to the server: not a group.
    sqlx::query("UPDATE chat_conversations SET kind = 3 WHERE id = $1::uuid")
        .bind(&direct.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &a, &create).await, "NOT_A_GROUP");
}

#[tokio::test]
async fn tokuly_bot_and_a_suspended_inviter() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("ボット", 1).await;
    // The bot has no age; it keeps nobody out.
    let bot = tokuly_identity::bots::service_bot(&ctx.app.core, "tokuly_bot", "Tokuly Bot", "").await.unwrap();
    sqlx::query("INSERT INTO chat_members (conversation_id, user_id, role) VALUES ($1::uuid, $2, 1)")
        .bind(&group.id)
        .bind(bot)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let joiner = ctx.app.user("joiner").await;
    assert_eq!(ctx.join(&joiner, &invite.code).await.standing, STANDING_MEMBER);

    ctx.members_invite(&owner, &group.id, true).await;
    let theirs = ctx.invite(&members[0], &group.id, 0).await;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(members[0].id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let late = ctx.app.user("late").await;
    assert_eq!(ctx.join_reason(&late, &theirs.code).await, "INVITE_INVALID");
}

#[tokio::test]
async fn the_card_of_a_link_shows_what_the_page_shows_to_the_same_people() {
    use tokuly_proto::common::SubjectType;
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("カード", 1).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let subjects = &ctx.app.core.subjects;
    let kind = SubjectType::SUBJECT_TYPE_GROUP_INVITE;
    let stranger = ctx.app.user("stranger").await;
    for viewer in [None, Some(stranger.id), Some(owner.id)] {
        let card = subjects.resolve(kind, &invite.code, viewer).await.expect("a card");
        assert_eq!((card.title.as_str(), card.owner_id), ("カード", uuid::Uuid::nil()));
        assert_eq!(card.path, format!("/join/group/{}", invite.code));
        assert_eq!(card.id.to_string(), invite.id, "the conversation is not named");
    }
    let blocked = ctx.app.user("blocked").await;
    ctx.block(&owner, &blocked).await;
    let kid = ctx.minor("kid").await;
    for viewer in [blocked.id, kid.id] {
        assert!(subjects.resolve(kind, &invite.code, Some(viewer)).await.is_err_and(|error| error.is_not_found()));
    }
}

/// Whoever a link does not let in is told the same, to the byte: a refusal for an age, a block, a
/// removal or a full group reads as a link that ended or never was.
#[tokio::test]
async fn every_refusal_is_the_same_answer_to_the_byte() {
    let mut cfg = test_config();
    cfg.max_group_members = 3;
    let ctx = start_with(cfg).await;
    let owner = ctx.minor("owner").await;
    let classmate = ctx.minor("classmate").await;
    ctx.befriend(&owner, &classmate).await;
    let class = ctx.group(&owner, "1年A組", &[&classmate]).await;
    let open = ctx.invite(&owner, &class.id, 0).await;

    let adult = ctx.app.user("adult").await;
    let ageless = ctx.app.user("ageless").await;
    ctx.born(&ageless, None).await;
    let blocked = ctx.minor("blocked").await;
    ctx.block(&owner, &blocked).await;
    let removed = ctx.minor("removed").await;
    ctx.join(&removed, &open.code).await;
    ctx.remove(&owner, &class.id, &removed).await;

    let crowd = ctx.group(&owner, "満員", &[&classmate]).await;
    let full = ctx.invite(&owner, &crowd.id, 0).await;
    ctx.join(&ctx.minor("one").await, &full.code).await;
    let ended = ctx.invite(&owner, &class.id, 0).await;
    let revoke = RevokeGroupInviteRequest {
        conversation_id: class.id.clone(),
        invite_id: ended.id.clone(),
        ..Default::default()
    };
    let _: RevokeGroupInviteResponse = ctx.call("GroupInvite", "RevokeGroupInvite", &owner, &revoke).await.unwrap();
    // (One each: the tries of an account are counted.)
    let (nobody, typist, late, fourth) =
        (ctx.minor("nobody").await, ctx.minor("typist").await, ctx.minor("late").await, ctx.minor("fourth").await);

    // Also where a manager approves joiners, and however often they try.
    for approval in [false, true] {
        ctx.approval(&owner, &class.id, approval).await;
        for method in ["PreviewGroupInvite", "JoinGroupByInvite"] {
            let mut answers = Vec::new();
            for (why, who, code) in [
                ("no such link", &nobody, "Ab12Cd34Ef56Gh78"),
                ("not a code", &typist, "nosuchcode"),
                ("revoked", &late, ended.code.as_str()),
                ("full", &fourth, full.code.as_str()),
                ("age", &adult, open.code.as_str()),
                ("no age", &ageless, open.code.as_str()),
                ("blocked", &blocked, open.code.as_str()),
                ("removed", &removed, open.code.as_str()),
            ] {
                let path = format!("tokuly.chat.v1.GroupInviteService/{method}");
                for _ in 0..4 {
                    let (status, mut headers, body) = ctx.app.raw(&path, Some(who), &join(code)).await;
                    headers.remove("date");
                    headers.remove("x-request-id");
                    answers.push((why, (status, headers, body)));
                }
            }
            for (why, answer) in &answers[1..] {
                assert_eq!(answer, &answers[0].1, "{method}: {why}, approval {approval}");
            }
        }
    }
}

/// An adult can choose what holds for a minor, so a link that refuses one more
/// adult does not tell that somebody in the group is one.
#[tokio::test]
async fn an_adult_may_keep_strangers_out_of_their_groups_as_a_minor_does() {
    use tokuly_proto::identity::Audience;
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("サークル", 1).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;
    let choose = async |audience: Audience| {
        ctx.set_privacy(&members[0], |privacy| privacy.group_joins_from = Some(audience.into())).await;
    };
    choose(Audience::AUDIENCE_FRIENDS_OF_FRIENDS).await;
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.preview_reason(&stranger, &invite.code).await, "INVITE_INVALID");
    assert_eq!(ctx.join_reason(&stranger, &invite.code).await, "INVITE_INVALID");
    let known = ctx.app.user("known").await;
    ctx.befriend(&owner, &known).await;
    assert_eq!(ctx.join(&known, &invite.code).await.standing, STANDING_MEMBER, "a friend of a friend");
    choose(Audience::AUDIENCE_EVERYONE).await;
    assert_eq!(ctx.join(&stranger, &invite.code).await.standing, STANDING_MEMBER);
}

/// The first minor of a group closes it to unknown adults, by links made before too.
#[tokio::test]
async fn a_link_from_before_the_first_minor_lets_no_unknown_adult_in() {
    let ctx = start().await;
    let (owner, neighbour) = (ctx.app.user("owner").await, ctx.app.user("neighbour").await);
    let child = ctx.minor("child").await;
    ctx.friends_already(&owner, &child).await;
    ctx.befriend(&owner, &neighbour).await;
    let group = ctx.group(&owner, "ご近所", &[&neighbour]).await;
    let invite = ctx.invite(&owner, &group.id, 0).await;
    ctx.join(&ctx.app.user("early").await, &invite.code).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![child.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();
    let late = ctx.app.user("late").await;
    assert_eq!(ctx.join_reason(&late, &invite.code).await, "INVITE_INVALID");
    assert_eq!(ctx.preview_reason(&late, &invite.code).await, "INVITE_INVALID");
}

/// Nothing the page answers tells a declined person from one who still waits:
/// not a link with one use, not withdrawing, not asking again.
#[tokio::test]
async fn a_declined_request_reads_as_a_waiting_one() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("承認制", 1).await;
    ctx.approval(&owner, &group.id, true).await;
    let (waiting, declined) = (ctx.app.user("waiting").await, ctx.app.user("declined").await);
    let mut told = Vec::new();
    for asker in [&waiting, &declined] {
        // One use each: held while they wait, given back when they are declined.
        let invite = ctx.invite(&owner, &group.id, 1).await;
        let mut seen = vec![ctx.join(asker, &invite.code).await.standing];
        if std::ptr::eq(asker, &declined) {
            assert_eq!(ctx.respond(&owner, &group.id, asker, false).await, "");
        }
        seen.push(ctx.preview(asker, &invite.code).await.standing);
        seen.push(ctx.join(asker, &invite.code).await.standing);
        let cancel = CancelGroupJoinRequestRequest { code: invite.code.clone(), ..Default::default() };
        let _: CancelGroupJoinRequestResponse =
            ctx.call("GroupInvite", "CancelGroupJoinRequest", asker, &cancel).await.unwrap();
        seen.push(ctx.preview(asker, &invite.code).await.standing);
        seen.push(ctx.join(asker, &invite.code).await.standing);
        seen.push(ctx.preview(asker, &invite.code).await.standing);
        // Ended, it still shows them that they asked, and nobody else anything.
        let revoke = RevokeGroupInviteRequest {
            conversation_id: group.id.clone(),
            invite_id: invite.id.clone(),
            ..Default::default()
        };
        let _: RevokeGroupInviteResponse = ctx.call("GroupInvite", "RevokeGroupInvite", &owner, &revoke).await.unwrap();
        seen.push(ctx.preview(asker, &invite.code).await.standing);
        assert_eq!(ctx.preview_reason(&ctx.app.user("other").await, &invite.code).await, "INVITE_INVALID");
        told.push(seen);
    }
    assert_eq!(told[0], told[1]);
    let requested = STANDING_REQUESTED;
    assert_eq!(told[0], [requested, requested, requested, STANDING_NONE, requested, requested, requested]);
    // Asking again after a decline reached nobody.
    let list = ListGroupJoinRequestsRequest { conversation_id: group.id.clone(), ..Default::default() };
    let open: ListGroupJoinRequestsResponse =
        ctx.call("GroupInvite", "ListGroupJoinRequests", &owner, &list).await.unwrap();
    assert_eq!(
        open.requests.iter().map(|request| request.user.id.clone()).collect::<Vec<_>>(),
        [waiting.id.to_string()]
    );
}

/// A reset and a join at once: they came in before it, or not at all.
#[tokio::test]
async fn a_reset_and_a_join_at_once_leave_no_way_in_by_the_old_link() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("作り直し", 1).await;
    for round in 0..5 {
        let old = ctx.invite(&owner, &group.id, 0).await;
        let joiner = ctx.app.user(&format!("joiner{round}")).await;
        let (request, change) = (join(&old.code), reset(&group.id, &old.id));
        let (joined, made) = tokio::join!(
            ctx.call::<_, JoinGroupByInviteResponse>("GroupInvite", "JoinGroupByInvite", &joiner, &request),
            ctx.call::<_, ResetGroupInviteResponse>("GroupInvite", "ResetGroupInvite", &owner, &change),
        );
        assert!(made.is_ok());
        assert_eq!(joined.is_ok(), ctx.is_member(&joiner, &group.id).await);
        let late = ctx.app.user(&format!("late{round}")).await;
        assert_eq!(ctx.join_reason(&late, &old.code).await, "INVITE_INVALID");
    }
}

/// The page of a link shows the group's picture to anyone, so what screening
/// keeps from open content gets no link, and does not replace the picture of
/// a group that has one.
#[tokio::test]
async fn a_picture_that_may_not_be_shown_openly_gets_no_link() {
    use tokuly_proto::media::{AssetKind, AssetPurpose};
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("アイコン", 1).await;
    let icon = async || {
        let id = ctx.upload(&owner, AssetPurpose::ASSET_PURPOSE_AVATAR, AssetKind::ASSET_KIND_IMAGE).await;
        // Scored above the hold threshold (`screening::Verdict`).
        sqlx::query(
            "INSERT INTO media_screenings (asset_id, verdict) VALUES ($1::uuid, 2)
             ON CONFLICT (asset_id) DO UPDATE SET verdict = 2",
        )
        .bind(&id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
        UpdateGroupRequest { conversation_id: group.id.clone(), icon_asset_id: Some(id), ..Default::default() }
    };
    // Its members may see it: they were chosen.
    let _: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &icon().await).await.unwrap();
    let create = CreateGroupInviteRequest { conversation_id: group.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &owner, &create).await, "ASSET_BEING_CHECKED");

    let none = UpdateGroupRequest {
        conversation_id: group.id.clone(),
        icon_asset_id: Some(String::new()),
        ..Default::default()
    };
    let _: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &none).await.unwrap();
    let invite = ctx.invite(&owner, &group.id, 0).await;
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", &owner, &icon().await).await, "ASSET_BEING_CHECKED");
    let stranger = ctx.app.user("stranger").await;
    assert!(ctx.preview(&stranger, &invite.code).await.icon.as_option().is_none_or(|icon| icon.url.is_empty()));
}

/// Both ways in by an invite turn disappearing messages off in the transaction
/// of the join, when they could not have been on with whom it lets in.
#[tokio::test]
async fn a_join_by_invite_turns_disappearing_messages_off_at_once() {
    let ctx = start().await;
    for approval in [false, true] {
        let (group, owner, members) = ctx.group_of("部活", 1).await;
        let day =
            SetDisappearingRequest { conversation_id: group.id.clone(), after_seconds: 86_400, ..Default::default() };
        let _: SetDisappearingResponse = ctx.call("Conversation", "SetDisappearing", &owner, &day).await.unwrap();
        ctx.approval(&owner, &group.id, approval).await;
        let invite = ctx.invite(&owner, &group.id, 0).await;
        let left = async || ctx.conversation(&owner, &group.id).await.conversation.disappear_after_seconds;

        let (adult, minor) = (ctx.app.user("adult").await, ctx.minor("minor").await);
        // Everybody's friend, so that the invite lets them in.
        for friend in [&owner, &members[0], &adult] {
            ctx.friends_already(friend, &minor).await;
        }
        for (user, expected) in [(&adult, 86_400), (&minor, 0)] {
            ctx.join(user, &invite.code).await;
            if approval {
                assert_eq!(left().await, 86_400, "asking is not joining");
                assert_eq!(ctx.respond(&owner, &group.id, user, true).await, "");
            }
            assert!(ctx.is_member(user, &group.id).await);
            assert_eq!(left().await, expected);
        }
    }
}
