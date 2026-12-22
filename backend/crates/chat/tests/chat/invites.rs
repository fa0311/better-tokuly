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
            self.call("Conversation", "CreateGroupInvite", manager, &request).await.expect("create invite");
        response.invite.as_option().expect("invite").clone()
    }

    async fn join(&self, user: &TestUser, code: &str) -> JoinGroupByInviteResponse {
        self.call("Conversation", "JoinGroupByInvite", user, &join(code)).await.expect("join by invite")
    }

    async fn join_reason(&self, user: &TestUser, code: &str) -> String {
        self.reason("Conversation", "JoinGroupByInvite", user, &join(code)).await
    }

    async fn preview(&self, user: &TestUser, code: &str) -> PreviewGroupInviteResponse {
        let request = PreviewGroupInviteRequest { code: code.to_owned(), ..Default::default() };
        self.call("Conversation", "PreviewGroupInvite", user, &request).await.expect("preview invite")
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
        match self.call::<_, RespondToGroupJoinRequestResponse>("Conversation", "RespondToGroupJoinRequest", manager, &request).await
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
    assert_eq!(ctx.reason("Conversation", "CreateGroupInvite", plain, &create).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "CreateGroupInvite", &outsider, &create).await, "CONVERSATION_NOT_FOUND");
    let list = ListGroupInvitesRequest { conversation_id: group.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "ListGroupInvites", plain, &list).await, "NOT_ALLOWED");

    let invite = ctx.invite(&owner, &group.id, 0).await;
    assert!(invite.url.ends_with(&format!("/join/group/{}", invite.code)));
    let revoke = RevokeGroupInviteRequest {
        conversation_id: group.id.clone(),
        invite_id: invite.id.clone(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Conversation", "RevokeGroupInvite", plain, &revoke).await, "NOT_ALLOWED");

    // Without an account the invite shows the group and nothing of the viewer.
    let preview = PreviewGroupInviteRequest { code: invite.code.clone(), ..Default::default() };
    let anonymous: PreviewGroupInviteResponse =
        ctx.app.call("tokuly.chat.v1.ConversationService/PreviewGroupInvite", None, &preview).await.unwrap();
    assert_eq!(anonymous.name, "3年B組");
    assert_eq!(anonymous.standing, STANDING_NONE);
    assert_eq!(ctx.anonymous_reason("Conversation", "JoinGroupByInvite", &join(&invite.code)).await, "SIGN_IN_REQUIRED");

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
    let listed: ListGroupInvitesResponse = ctx.call("Conversation", "ListGroupInvites", &owner, &list).await.unwrap();
    assert_eq!(listed.invites[0].use_count, 1);

    // Revoked, it lets nobody in and shows nothing.
    let _: RevokeGroupInviteResponse = ctx.call("Conversation", "RevokeGroupInvite", &owner, &revoke).await.unwrap();
    let late = ctx.app.user("late").await;
    assert_eq!(ctx.join_reason(&late, &invite.code).await, "INVITE_INVALID");
    assert_eq!(ctx.reason("Conversation", "PreviewGroupInvite", &late, &preview).await, "INVITE_INVALID");
    assert_eq!(ctx.join_reason(&late, "nosuchcode").await, "INVITE_INVALID");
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
    assert_eq!(ctx.reason("Conversation", "CreateGroupInvite", &owner, &bad).await, "MAX_USES_INVALID");
    let bad = CreateGroupInviteRequest {
        conversation_id: group.id.clone(),
        expires_in_seconds: 31 * 86_400,
        ..Default::default()
    };
    assert_eq!(ctx.reason("Conversation", "CreateGroupInvite", &owner, &bad).await, "EXPIRY_INVALID");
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
    assert_eq!(ctx.reason("Conversation", "PreviewGroupInvite", &blocked, &preview).await, "INVITE_INVALID");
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
    assert_eq!(ctx.join_reason(&adult, &invite.code).await, "GROUP_NOT_OPEN_TO_YOU");
    let ageless = ctx.app.user("ageless").await;
    ctx.born(&ageless, None).await;
    assert_eq!(ctx.join_reason(&ageless, &invite.code).await, "GROUP_NOT_OPEN_TO_YOU");
    assert!(!ctx.is_member(&adult, &class.id).await && !ctx.is_member(&ageless, &class.id).await);

    // Approval does not open a way around it: the adult may ask, and no manager can say yes.
    ctx.approval(&owner, &class.id, true).await;
    assert_eq!(ctx.join_reason(&adult, &invite.code).await, "GROUP_NOT_OPEN_TO_YOU");
    // (Someone who asked while they were let in, and whose standing changed before the answer.)
    let turning = ctx.minor("turning").await;
    assert_eq!(ctx.join(&turning, &invite.code).await.standing, STANDING_REQUESTED);
    ctx.born(&turning, Some("2000-01-01")).await;
    assert_eq!(ctx.respond(&owner, &class.id, &turning, true).await, "GROUP_NOT_OPEN_TO_YOU");
    assert!(!ctx.is_member(&turning, &class.id).await);
    ctx.approval(&owner, &class.id, false).await;

    // An adult who is a friend of every minor there, or a friend of their friends, is known: they come in.
    let teacher = ctx.app.user("teacher").await;
    ctx.friends_already(&teacher, &owner).await;
    assert_eq!(
        ctx.join_reason(&teacher, &invite.code).await,
        "GROUP_NOT_OPEN_TO_YOU",
        "the newcomer is neither their friend nor a friend of a friend"
    );
    ctx.befriend(&owner, &newcomer).await;
    assert_eq!(ctx.join(&teacher, &invite.code).await.standing, STANDING_MEMBER);

    // The other way round: a group of adults does not take in an unknown minor either,
    // since each of them would then reach the minor.
    let (adults, adult_owner, _) = ctx.group_of("サークル", 1).await;
    let open = ctx.invite(&adult_owner, &adults.id, 0).await;
    let kid = ctx.minor("kid").await;
    assert_eq!(ctx.join_reason(&kid, &open.code).await, "GROUP_NOT_OPEN_TO_YOU");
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
    assert_eq!(ctx.reason("Conversation", "ListGroupJoinRequests", plain, &list).await, "NOT_ALLOWED");
    assert_eq!(ctx.respond(plain, &group.id, &asker, true).await, "NOT_ALLOWED");
    assert_eq!(ctx.respond(&asker, &group.id, &asker, true).await, "CONVERSATION_NOT_FOUND");
    let waiting: ListGroupJoinRequestsResponse =
        ctx.call("Conversation", "ListGroupJoinRequests", &owner, &list).await.unwrap();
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
        ctx.call("Conversation", "ListGroupJoinRequests", &owner, &list).await.unwrap();
    assert!(waiting.requests.is_empty());
    assert_eq!(ctx.respond(&owner, &group.id, &unwanted, true).await, "JOIN_REQUEST_NOT_FOUND");
    assert!(!ctx.is_member(&unwanted, &group.id).await);

    // A request can be withdrawn.
    let shy = ctx.app.user("shy").await;
    assert_eq!(ctx.join(&shy, &invite.code).await.standing, STANDING_REQUESTED);
    let cancel = CancelGroupJoinRequestRequest { code: invite.code.clone(), ..Default::default() };
    let _: CancelGroupJoinRequestResponse =
        ctx.call("Conversation", "CancelGroupJoinRequest", &shy, &cancel).await.unwrap();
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
    assert_eq!(ctx.join_reason(&full, &invite.code).await, "TOO_MANY_MEMBERS");

    let remove = RemoveMemberRequest {
        conversation_id: group.id.clone(),
        user_id: troll.id.to_string(),
        ..Default::default()
    };
    let _: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", &owner, &remove).await.unwrap();
    assert_eq!(ctx.join_reason(&troll, &invite.code).await, "REMOVED_FROM_GROUP");
    // Not by a new invite either.
    let fresh = ctx.invite(&owner, &group.id, 0).await;
    assert_eq!(ctx.join_reason(&troll, &fresh.code).await, "REMOVED_FROM_GROUP");
    assert!(!ctx.is_member(&troll, &group.id).await);

    // Someone who left by themselves may come back; a member adding the removed one brings them back.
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
    let results = futures::future::join_all(joiners.iter().map(|joiner| {
        ctx.call::<_, JoinGroupByInviteResponse>("Conversation", "JoinGroupByInvite", joiner, &request)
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
