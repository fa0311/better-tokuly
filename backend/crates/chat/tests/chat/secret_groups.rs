//! Secret talks of groups: who may be in one, and that whoever is gone is out of the group before anything more is said.
use std::sync::Arc;

use async_trait::async_trait;
use serde_json::json;
use tokuly_chat::ChatConfig;
use tokuly_core::api_tokens::{ApiToken, ApiTokenKind, ApiTokenVerifier, RateTier, Scopes, TokenRejection};
use tokuly_core::presence::{ConversationPresenceSignal, TypingSignal};
use tokuly_proto::chat::{chat_event::Event as Push, *};
use tokuly_testkit::{RpcError, TestUser};

use uuid::Uuid;

use crate::{
    bot::{agree, bot_id, start_with_stub},
    common::*,
    secret::{added, commit, enabled},
};

struct Member {
    user: TestUser,
    device: String,
}

impl Ctx {
    async fn secret_group_result(&self, owner: &TestUser, members: &[&TestUser]) -> Result<Conversation, String> {
        self.call::<_, StartSecretGroupResponse>(
            "SecretTalk",
            "StartSecretGroup",
            owner,
            &StartSecretGroupRequest {
                member_ids: members.iter().map(|member| member.id.to_string()).collect(),
                ..Default::default()
            },
        )
        .await
        .map(|response| response.conversation.as_option().expect("conversation").clone())
        .map_err(|error| error.reason)
    }

    /// Hana's secret group with two friends, everybody's device in it, at epoch 1.
    async fn secret_group(&self) -> (String, [Member; 3]) {
        let (hana, sora) = self.friends("hana", "sora").await;
        let riku = self.app.user("riku").await;
        self.befriend(&hana, &riku).await;
        let conversation = self.secret_group_result(&hana, &[&sora, &riku]).await.expect("secret group");
        let mut members = Vec::new();
        for user in [hana, sora, riku] {
            let device = self.device(&user).await;
            self.upload_packages(&user, &device, 3).await.unwrap();
            members.push(Member { user, device });
        }
        let members: [Member; 3] = members.try_into().unwrap_or_else(|_| unreachable!());
        self.everyone_in(&conversation.id, &members[0], &[&members[1], &members[2]], 0).await.expect("first commit");
        (conversation.id, members)
    }

    /// The commit of `by` that adds the others.
    async fn everyone_in(&self, id: &str, by: &Member, others: &[&Member], epoch: i64) -> Result<i64, String> {
        let mut welcomed = Vec::new();
        for other in others {
            let claimed = self.claim(&by.user, id, &by.device, &other.device).await?;
            welcomed.push(added(&other.device, &claimed[0].key_package_id));
        }
        self.mls_commit(&by.user, id, &by.device, epoch, welcomed).await
    }

    async fn add(&self, by: &TestUser, id: &str, who: &TestUser) -> Result<AddMembersResponse, String> {
        self.call(
            "Conversation",
            "AddMembers",
            by,
            &AddMembersRequest {
                conversation_id: id.to_owned(),
                user_ids: vec![who.id.to_string()],
                ..Default::default()
            },
        )
        .await
        .map_err(|error: RpcError| error.reason)
    }

    async fn try_remove(&self, by: &TestUser, id: &str, who: &TestUser) -> Result<RemoveMemberResponse, String> {
        self.call(
            "Conversation",
            "RemoveMember",
            by,
            &RemoveMemberRequest { conversation_id: id.to_owned(), user_id: who.id.to_string(), ..Default::default() },
        )
        .await
        .map_err(|error: RpcError| error.reason)
    }

    async fn waiting(&self, member: &Member) -> Vec<GroupWelcome> {
        let request = ListWelcomesRequest { device_id: member.device.clone(), ..Default::default() };
        let response: ListWelcomesResponse =
            self.call("SecretTalk", "ListWelcomes", &member.user, &request).await.expect("welcomes");
        response.welcomes
    }
}

#[tokio::test]
async fn a_secret_group_is_started_with_friends_who_are_in_it_at_once() {
    let ctx = start_with(ChatConfig { e2ee_max_group_members: 3, ..enabled() }).await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let riku = ctx.app.user("riku").await;
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.secret_group_result(&hana, &[]).await, Err("NO_MEMBERS".into()));
    assert_eq!(ctx.secret_group_result(&hana, &[&hana]).await, Err("NO_MEMBERS".into()));
    assert_eq!(ctx.secret_group_result(&hana, &[&sora, &stranger]).await, Err("NOT_FRIENDS".into()));
    ctx.befriend(&hana, &riku).await;
    ctx.befriend(&hana, &stranger).await;
    assert_eq!(ctx.secret_group_result(&hana, &[&sora, &riku, &stranger]).await, Err("TOO_MANY_MEMBERS".into()));

    let group = ctx.secret_group_result(&hana, &[&sora, &riku]).await.unwrap();
    assert_eq!(group.kind.as_known(), Some(ConversationKind::CONVERSATION_KIND_SECRET_GROUP));
    assert_eq!((group.member_count, group.name.as_str()), (3, ""));
    let seen = ctx.mls_group(&sora, &group.id).await;
    assert!(seen.open, "nobody has to accept a group");
    // The notice names who added them, and says that it is a secret one.
    let notices = ctx.notifications(&sora).await;
    let notice = notices.iter().find(|notice| notice.kind == "chat.group").expect("told");
    assert!(notice.title.ja.contains("シークレットグループ"), "{:?}", notice.title);
    // The same people may have another one: it is no pair.
    assert_ne!(ctx.secret_group_result(&hana, &[&sora, &riku]).await.unwrap().id, group.id);

    assert_eq!(ctx.add(&hana, &group.id, &stranger).await.unwrap_err(), "TOO_MANY_MEMBERS");
}

/// Takes `tkl_test` for a token of this account that may read and write chats.
struct TokenOf(Uuid);

#[async_trait]
impl ApiTokenVerifier for TokenOf {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        (token == "tkl_test").then_some(()).ok_or(TokenRejection::Invalid)?;
        Ok(ApiToken {
            kind: ApiTokenKind::Personal,
            id: Uuid::now_v7(),
            name: "test".into(),
            user_id: self.0,
            app_id: None,
            scopes: Scopes::new(["chat:read", "chat:write"]),
            expires_at: None,
            rate: RateTier { name: "test".into(), per_minute: 0 },
        })
    }
}

#[tokio::test]
async fn an_application_brings_nobody_into_a_secret_group() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, _]) = ctx.secret_group().await;
    let mio = ctx.app.user("mio").await;
    ctx.befriend(&hana.user, &mio).await;
    ctx.app.core.api_tokens.register(Arc::new(TokenOf(hana.user.id)));
    let token = TestUser { token: "tkl_test".into(), ..hana.user.clone() };
    assert_eq!(ctx.add(&token, &id, &mio).await.unwrap_err(), "SESSION_REQUIRED");
    assert_eq!(ctx.add(&hana.user, &id, &mio).await.unwrap().conversation.member_count, 4);
    // An ordinary group is not closed to it.
    let group = ctx.group(&hana.user, "Trip", &[&sora.user]).await;
    assert_eq!(ctx.add(&token, &group.id, &mio).await.unwrap().conversation.member_count, 3);
}

#[tokio::test]
async fn a_block_between_two_friends_keeps_neither_out_and_is_not_told() {
    let ctx = start_with(enabled()).await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let riku = ctx.app.user("riku").await;
    ctx.befriend(&hana, &riku).await;
    ctx.block(&riku, &sora).await;
    // Made with both, and whoever of the two is there first.
    assert_eq!(ctx.secret_group_result(&hana, &[&sora, &riku]).await.unwrap().member_count, 3);
    for (first, second) in [(&sora, &riku), (&riku, &sora)] {
        let id = ctx.secret_group_result(&hana, &[first]).await.unwrap().id;
        let added = ctx.add(&hana, &id, second).await.unwrap();
        assert_eq!((added.added.len(), added.conversation.member_count), (1, 3));
    }
    // An ordinary group takes them the same.
    let group = ctx.group(&hana, "Trip", &[&sora]).await;
    assert_eq!(ctx.add(&hana, &group.id, &riku).await.unwrap().conversation.member_count, 3);
}

#[tokio::test]
async fn two_in_a_block_share_the_keys_and_hear_nothing_of_each_other() {
    let ctx = start_with(enabled()).await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let riku = ctx.app.user("riku").await;
    ctx.befriend(&hana, &riku).await;
    ctx.block(&riku, &sora).await;
    let id = ctx.secret_group_result(&hana, &[&sora, &riku]).await.unwrap().id;
    let mut members = Vec::new();
    for user in [hana, sora, riku] {
        let device = ctx.device(&user).await;
        ctx.upload_packages(&user, &device, 3).await.unwrap();
        members.push(Member { user, device });
    }
    let [hana, sora, riku] = &members[..] else { unreachable!() };
    // The device of one brings in that of the other: the group is whole whoever comes first.
    ctx.everyone_in(&id, sora, &[hana, riku], 0).await.unwrap();

    let conversation_id: Uuid = id.parse().unwrap();
    let told = async |member: &Member| {
        ctx.notification_kinds(&member.user).await.iter().filter(|kind| *kind == "chat.message").count()
    };
    // Whoever of the two blocked.
    for (index, (from, apart)) in [(sora, riku), (riku, sora)].into_iter().enumerate() {
        let (mut apart_hears, mut hana_hears) = (ctx.listen(&apart.user).await, ctx.listen(&hana.user).await);
        let typing = TypingSignal { user_id: from.user.id, conversation_id, typing: true };
        ctx.chat.handle_typing(typing).await.unwrap();
        let here = |present| ConversationPresenceSignal { user_id: from.user.id, conversation_id, present };
        ctx.chat.handle_conversation_presence(here(true)).await.unwrap();
        assert!(ctx.events(&mut apart_hears).await.is_empty(), "neither typing nor presence");
        let heard = ctx.events(&mut hana_hears).await;
        assert!(matches!(heard.as_slice(), [Push::Typing(_), Push::Presence(_)]), "{heard:?}");
        assert!(ctx.conversation(&apart.user, &id).await.present_user_ids.is_empty());
        assert_eq!(ctx.conversation(&hana.user, &id).await.present_user_ids, [from.user.id.to_string()]);
        ctx.chat.handle_conversation_presence(here(false)).await.unwrap();

        // The message is there for both; only the notification is not.
        let before = told(apart).await;
        let sent = ctx.send_encrypted(&from.user, &id, &from.device, 1, false).await.unwrap();
        assert_eq!(told(apart).await, before);
        assert_eq!(told(hana).await, index + 1);
        let last = ctx
            .conversation(&apart.user, &id)
            .await
            .conversation
            .last_message
            .clone()
            .into_option()
            .expect("a last message");
        assert_eq!(last.id, sent.id);
    }
    ctx.send_encrypted(&hana.user, &id, &hana.device, 1, false).await.unwrap();
    assert_eq!((told(sora).await, told(riku).await), (1, 1), "both are told of anybody else's");
}

/// What an ordinary group keeps apart for two in a block, and a secret one has for nobody.
#[tokio::test]
async fn no_reaction_pov_call_or_assistant_in_a_secret_group() {
    let calls = livekit_config();
    let (ctx, stub) = start_with_stub(|cfg| {
        *cfg = ChatConfig {
            e2ee_enabled: true,
            anthropic_api_key: std::mem::take(&mut cfg.anthropic_api_key),
            anthropic_base_url: std::mem::take(&mut cfg.anthropic_base_url),
            ai_allow_loopback: true,
            ..calls
        };
    })
    .await;
    let (id, [hana, sora, _]) = ctx.secret_group().await;
    let agreed = agree(&ctx, &sora.user).await.recipient;
    let said = ctx.send_encrypted(&hana.user, &id, &hana.device, 1, false).await.unwrap().id;
    for (service, method, request) in [
        ("Message", "AddReaction", json!({ "messageId": said, "emoji": "🎉" })),
        ("Pov", "RequestPov", json!({ "conversationId": id })),
        ("Call", "StartCall", json!({ "conversationId": id })),
        ("Assist", "SuggestReplies", json!({ "conversationId": id, "agreedRecipient": agreed })),
        ("Assist", "TranslateMessage", json!({ "messageId": said, "targetLanguage": "en", "agreedRecipient": agreed })),
    ] {
        assert_eq!(ctx.reason(service, method, &sora.user, &request).await, "NOT_IN_SECRET_TALK", "{method}");
    }
    assert_eq!(stub.count(), 0, "nothing went to the AI service");
}

#[tokio::test]
async fn who_adds_and_removes_goes_by_the_rules_of_groups() {
    let (ctx, _stub) = start_with_stub(|cfg| cfg.e2ee_enabled = true).await;
    let (id, [hana, sora, riku]) = ctx.secret_group().await;
    let mio = ctx.app.user("mio").await;
    assert_eq!(ctx.add(&sora.user, &id, &mio).await.unwrap_err(), "NOT_FRIENDS");
    assert_eq!(ctx.try_remove(&sora.user, &id, &riku.user).await.unwrap_err(), "NOT_ALLOWED");
    assert_eq!(ctx.try_remove(&sora.user, &id, &hana.user).await.unwrap_err(), "NOT_ALLOWED");
    assert_eq!(ctx.add(&mio, &id, &sora.user).await.unwrap_err(), "CONVERSATION_NOT_FOUND");

    // Removed by a manager: back by a manager only.
    ctx.befriend(&sora.user, &riku.user).await;
    ctx.try_remove(&hana.user, &id, &riku.user).await.unwrap();
    assert_eq!(ctx.add(&sora.user, &id, &riku.user).await.unwrap_err(), "REMOVED_BY_MANAGER");
    ctx.add(&hana.user, &id, &riku.user).await.unwrap();

    // What would tell the server, or a stranger, about it.
    let rename = UpdateGroupRequest { conversation_id: id.clone(), name: Some("旅行".into()), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", &hana.user, &rename).await, "NOT_IN_SECRET_TALK");
    let invite = CreateGroupInviteRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("GroupInvite", "CreateGroupInvite", &hana.user, &invite).await, "NOT_IN_SECRET_TALK");
    // Tokuly Bot would send what is said to an AI.
    let bot = bot_id(&ctx, &hana.user).await.to_string();
    let request = AddMembersRequest { conversation_id: id.clone(), user_ids: vec![bot.clone()], ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "AddMembers", &hana.user, &request).await, "NOT_IN_SECRET_TALK");
    let request = StartSecretGroupRequest { member_ids: vec![bot], ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "StartSecretGroup", &hana.user, &request).await, "NOT_FRIENDS");
}

#[tokio::test]
async fn nothing_is_sent_while_someone_who_is_gone_is_still_in_the_group() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, riku]) = ctx.secret_group().await;
    let sent = ctx.send_encrypted(&sora.user, &id, &sora.device, 1, false).await.unwrap();
    let mut events = ctx.listen(&sora.user).await;
    ctx.try_remove(&hana.user, &id, &riku.user).await.unwrap();
    let events = ctx.events(&mut events).await;
    assert!(events.iter().any(|event| matches!(event, Push::SecretTalk(_))), "the devices left are told");

    // Not a message, not an edit, and no commit that would keep him.
    for control in [false, true] {
        assert_eq!(ctx.send_encrypted(&sora.user, &id, &sora.device, 1, control).await.unwrap_err(), "GROUP_CHANGED");
    }
    let everyone = [hana.device.as_str(), &sora.device, &riku.device];
    assert_eq!(
        ctx.commit_with(&sora.user, commit(&id, &sora.device, 1, &everyone, vec![])).await,
        Err("GROUP_CHANGED".into())
    );
    assert_eq!(ctx.mls_group(&sora.user, &id).await.epoch, 1, "a refused commit moves nothing");
    let left = [hana.device.as_str(), &sora.device];
    assert_eq!(ctx.commit_with(&sora.user, commit(&id, &sora.device, 1, &left, vec![])).await, Ok(2));
    let after = ctx.send_encrypted(&sora.user, &id, &sora.device, 2, false).await.unwrap();

    // He is told nothing any more, also of what was there before, and hands nothing in.
    assert_eq!(
        ctx.commit_with(&riku.user, commit(&id, &riku.device, 2, &[&riku.device], vec![])).await,
        Err("CONVERSATION_NOT_FOUND".into())
    );
    assert_eq!(
        ctx.send_encrypted(&riku.user, &id, &riku.device, 2, false).await.unwrap_err(),
        "CONVERSATION_NOT_FOUND"
    );
    let commits = ListCommitsRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "ListCommits", &riku.user, &commits).await, "CONVERSATION_NOT_FOUND");
    let group = GetGroupRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "GetGroup", &riku.user, &group).await, "CONVERSATION_NOT_FOUND");
    for message in [&sent.id, &after.id] {
        let files = GetEncryptedAttachmentsRequest { message_id: message.clone(), ..Default::default() };
        assert_eq!(ctx.reason("SecretTalk", "GetEncryptedAttachments", &riku.user, &files).await, "MESSAGE_NOT_FOUND");
    }
    assert!(ctx.waiting(&riku).await.is_empty(), "no welcome waits for him");
}

#[tokio::test]
async fn a_device_that_signed_out_is_out_before_the_next_message_also_when_someone_leaves() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, riku]) = ctx.secret_group().await;
    let leave = LeaveConversationRequest { conversation_id: id.clone(), ..Default::default() };
    let _: LeaveConversationResponse =
        ctx.call("Conversation", "LeaveConversation", &riku.user, &leave).await.expect("leave");
    assert_eq!(ctx.send_encrypted(&hana.user, &id, &hana.device, 1, false).await.unwrap_err(), "GROUP_CHANGED");
    let left = [hana.device.as_str(), &sora.device];
    ctx.commit_with(&hana.user, commit(&id, &hana.device, 1, &left, vec![])).await.unwrap();

    sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = $1")
        .bind(sora.user.session_id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.send_encrypted(&hana.user, &id, &hana.device, 2, false).await.unwrap_err(), "GROUP_CHANGED");
    // Whose the gone devices were is known as long as a commit names them: to members only.
    ctx.chat.sweep_secret_devices().await.unwrap();
    let asked = [riku.device.as_str(), &sora.device];
    let mut expected =
        vec![(riku.device.clone(), riku.user.id.to_string()), (sora.device.clone(), sora.user.id.to_string())];
    expected.sort_unstable();
    assert_eq!(ctx.device_keys(&hana.user, &id, &asked).await, Ok(expected));
    assert_eq!(ctx.device_keys(&riku.user, &id, &asked).await, Err("CONVERSATION_NOT_FOUND".into()));
    ctx.commit_with(&hana.user, commit(&id, &hana.device, 2, &[&hana.device], vec![])).await.unwrap();
    ctx.send_encrypted(&hana.user, &id, &hana.device, 3, false).await.unwrap();
}

#[tokio::test]
async fn one_welcome_is_kept_for_all_it_adds_and_goes_with_the_last() {
    let ctx = start_with(enabled()).await;
    let (id, [_, sora, riku]) = ctx.secret_group().await;
    let kept = || async {
        sqlx::query_scalar::<_, i64>("SELECT count(*) FROM chat_mls_welcome_messages WHERE conversation_id = $1::uuid")
            .bind(&id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    assert_eq!(kept().await, 1);
    for (member, left) in [(&sora, 1), (&riku, 0)] {
        let waiting = ctx.waiting(member).await;
        assert_eq!((waiting.len(), waiting[0].epoch, waiting[0].welcome.as_slice()), (1, 1, b"welcome".as_slice()));
        let request = DeleteWelcomeRequest {
            device_id: member.device.clone(),
            conversation_id: id.clone(),
            ..Default::default()
        };
        let _: DeleteWelcomeResponse =
            ctx.call("SecretTalk", "DeleteWelcome", &member.user, &request).await.expect("delete welcome");
        ctx.chat.sweep_secret_devices().await.unwrap();
        assert_eq!(kept().await, left);
    }
}

#[tokio::test]
async fn a_commit_says_what_it_does() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, _]) = ctx.secret_group().await;
    let whole = commit(&id, &hana.device, 1, &[&hana.device], vec![]);
    let package = ctx.claim(&hana.user, &id, &hana.device, &sora.device).await.unwrap()[0].key_package_id.clone();
    for (request, reason) in [
        // Neither a commit nor a new start, and both.
        (CommitRequest { commit: vec![], ..whole.clone() }, "COMMIT_INVALID"),
        (CommitRequest { restart: true, ..whole.clone() }, "COMMIT_INVALID"),
        // Without the device that makes it.
        (CommitRequest { device_ids: vec![sora.device.clone()], ..whole.clone() }, "COMMIT_INVALID"),
        // A welcome for nobody, for a device that is not in the group then, and none for one it adds.
        (CommitRequest { welcome: vec![1], ..whole.clone() }, "WELCOME_INVALID"),
        (
            CommitRequest { welcome: vec![1], welcomed: vec![added(&sora.device, &package)], ..whole.clone() },
            "WELCOME_INVALID",
        ),
        (CommitRequest { welcomed: vec![added(&sora.device, &package)], ..whole.clone() }, "WELCOME_INVALID"),
    ] {
        assert_eq!(ctx.commit_with(&hana.user, request).await, Err(reason.into()));
    }
    // A stranger's device is not let in by anybody.
    let stranger = ctx.app.user("stranger").await;
    let theirs = ctx.device(&stranger).await;
    let sneaked = commit(&id, &hana.device, 1, &[&hana.device, &theirs], vec![added(&theirs, &package)]);
    assert_eq!(ctx.commit_with(&hana.user, sneaked).await, Err("GROUP_CHANGED".into()));
    let restart = CommitRequest { commit: vec![], restart: true, ..whole };
    assert_eq!(ctx.commit_with(&hana.user, restart).await, Ok(2));
}

/// [`commit`], after which the group has a name with this digest.
fn named(id: &str, by: &Member, epoch: i64, devices: &[&str], digest: u8) -> CommitRequest {
    CommitRequest { name_digest: vec![digest; 32], ..commit(id, &by.device, epoch, devices, vec![]) }
}

async fn renames(ctx: &Ctx, id: &str, user: &TestUser) -> Vec<(String, String)> {
    let page = ctx.latest(user, id).await;
    page.iter()
        .filter(|message| message.system.r#type == SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED)
        .map(|message| (message.system.actor.id().to_owned(), message.system.text.clone()))
        .collect()
}

#[tokio::test]
async fn only_the_owner_and_admins_name_a_secret_group_and_the_server_sees_a_digest() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, riku]) = ctx.secret_group().await;
    let everyone = [hana.device.as_str(), &sora.device, &riku.device];
    assert_eq!(ctx.mls_group(&sora.user, &id).await.name_digest, b"");
    assert_eq!(ctx.commit_with(&sora.user, named(&id, &sora, 1, &everyone, 1)).await, Err("NOT_ALLOWED".into()));
    let short = CommitRequest { name_digest: vec![1; 31], ..commit(&id, &hana.device, 1, &everyone, vec![]) };
    assert_eq!(ctx.commit_with(&hana.user, short).await, Err("COMMIT_INVALID".into()));
    assert_eq!(ctx.commit_with(&hana.user, named(&id, &hana, 1, &everyone, 1)).await, Ok(2));
    assert_eq!(ctx.mls_group(&sora.user, &id).await.name_digest, [1; 32]);
    // Who did it is a line for everybody; what it is called now is not in it.
    assert_eq!(renames(&ctx, &id, &riku.user).await, [(hana.user.id.to_string(), String::new())]);

    // Anybody changes the group under the name it has, and starts it over without; none of that is a new name.
    assert_eq!(ctx.commit_with(&sora.user, named(&id, &sora, 2, &everyone, 1)).await, Ok(3));
    let over = CommitRequest { commit: vec![], restart: true, ..commit(&id, &riku.device, 3, &everyone, vec![]) };
    assert_eq!(ctx.commit_with(&riku.user, over.clone()).await, Ok(4));
    assert_eq!(ctx.mls_group(&sora.user, &id).await.name_digest, [1; 32]);
    // Whoever knows it puts it back, but no other one, also not by starting over.
    let other = CommitRequest { epoch: 4, name_digest: vec![2; 32], ..over };
    assert_eq!(ctx.commit_with(&riku.user, other).await, Err("NOT_ALLOWED".into()));
    assert_eq!(ctx.commit_with(&riku.user, named(&id, &riku, 4, &everyone, 1)).await, Ok(5));
    assert_eq!(renames(&ctx, &id, &riku.user).await.len(), 1);
    let request = ListCommitsRequest { conversation_id: id.clone(), from_epoch: 1, ..Default::default() };
    let commits: ListCommitsResponse = ctx.call("SecretTalk", "ListCommits", &sora.user, &request).await.unwrap();
    let told: Vec<_> = commits.commits.iter().map(|commit| commit.name_digest.first().copied()).collect();
    assert_eq!(told, [Some(1), Some(1), None, Some(1)]);
}

#[tokio::test]
async fn a_name_is_given_to_no_group_that_somebody_who_is_gone_can_still_read() {
    let ctx = start_with(enabled()).await;
    let (id, [hana, sora, riku]) = ctx.secret_group().await;
    ctx.try_remove(&hana.user, &id, &riku.user).await.unwrap();
    let left = [hana.device.as_str(), &sora.device];
    // The commit is encrypted for the epoch it is made in, which has Riku's device.
    assert_eq!(ctx.commit_with(&hana.user, named(&id, &hana, 1, &left, 1)).await, Err("GROUP_CHANGED".into()));
    assert_eq!(ctx.commit_with(&hana.user, commit(&id, &hana.device, 1, &left, vec![])).await, Ok(2));
    assert_eq!(ctx.commit_with(&hana.user, named(&id, &hana, 2, &left, 1)).await, Ok(3));
}

#[tokio::test]
async fn a_secret_talk_of_two_has_no_name() {
    let ctx = start_with(enabled()).await;
    let (a, _, talk) = ctx.open_secret().await;
    let device = ctx.device(&a).await;
    let request = CommitRequest { name_digest: vec![1; 32], ..commit(&talk, &device, 0, &[&device], vec![]) };
    assert_eq!(ctx.commit_with(&a, request).await, Err("COMMIT_INVALID".into()));
}
