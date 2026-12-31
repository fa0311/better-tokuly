//! `ConversationService`: direct conversations and message requests, groups
//! and their members, the conversation list, private preferences, read state.
use crate::common;

use common::*;
use tokuly_chat::ChatConfig;
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::SubjectType,
    identity::Audience,
    media::{AssetKind, AssetPurpose},
};
use uuid::Uuid;

fn conversation_request(conversation_id: &str) -> GetConversationRequest {
    GetConversationRequest { conversation_id: conversation_id.to_owned(), ..Default::default() }
}

fn ids(conversations: &[Conversation]) -> Vec<String> {
    conversations.iter().map(|conversation| conversation.id.clone()).collect()
}

#[tokio::test]
async fn capabilities_describe_the_server() {
    let ctx = start().await;
    let user = ctx.app.user("taro").await;
    let response: GetCapabilitiesResponse =
        ctx.call("Conversation", "GetCapabilities", &user, &GetCapabilitiesRequest::default()).await.unwrap();
    let capabilities = response.capabilities.as_option().unwrap();
    assert_eq!(capabilities.max_text_length, 4000);
    assert_eq!(capabilities.max_attachments, 10);
    assert_eq!(capabilities.max_group_members, 100);
    assert_eq!(capabilities.request_message_limit, 3);
    assert_eq!(capabilities.pov_answer_seconds, 7200);
    assert_eq!(capabilities.pov_reply_seconds, 86400);
    assert!(!capabilities.calls_enabled && !capabilities.assist_enabled, "neither is configured in this test");
    assert_eq!(
        ctx.anonymous_reason("Conversation", "GetCapabilities", &GetCapabilitiesRequest::default()).await,
        "SIGN_IN_REQUIRED"
    );
}

#[tokio::test]
async fn friends_share_one_direct_conversation() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;

    let opened = ctx.direct(&taro, &hanako).await;
    assert_eq!(opened.kind, ConversationKind::CONVERSATION_KIND_DIRECT);
    assert_eq!(opened.member_count, 2);
    assert!(opened.name.is_empty() && !opened.read_only);
    let mut members: Vec<&str> = opened.members.iter().map(|member| member.id()).collect();
    members.sort_unstable();
    let mut expected = vec![taro.id.to_string(), hanako.id.to_string()];
    expected.sort_unstable();
    assert_eq!(members, expected);
    let viewer = opened.viewer.as_option().unwrap();
    assert_eq!(viewer.request_state, RequestState::REQUEST_STATE_ACCEPTED);
    assert_eq!(viewer.request_messages_left, -1, "friends talk without a request");
    assert!(opened.last_message.is_unset());

    // The same conversation from the other side, and when asked again.
    assert_eq!(ctx.direct(&hanako, &taro).await.id, opened.id);
    assert_eq!(ctx.direct(&taro, &hanako).await.id, opened.id);
    let created = ctx.app.events_by("chat.conversation.created", taro.id).await;
    assert_eq!(created.len(), 1);
    assert_eq!(created[0].data["conversation_id"], opened.id);
}

#[tokio::test]
async fn strangers_get_in_only_when_the_recipient_allows_it() {
    let ctx = start().await;
    let taro = ctx.app.user("taro").await;
    let hanako = ctx.app.user("hanako").await;
    let open =
        |user: &tokuly_testkit::TestUser| OpenDirectRequest { user_id: user.id.to_string(), ..Default::default() };

    // By default only friends may message someone.
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &open(&hanako)).await, "DM_NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &open(&taro)).await, "CANNOT_MESSAGE_SELF");
    let nobody = OpenDirectRequest { user_id: Uuid::now_v7().to_string(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &nobody).await, "USER_NOT_FOUND");
    let garbage = OpenDirectRequest { user_id: "not-an-id".into(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &garbage).await, "INVALID_ID");
    assert_eq!(ctx.anonymous_reason("Conversation", "OpenDirect", &open(&hanako)).await, "SIGN_IN_REQUIRED");

    ctx.open_to_everyone(&hanako).await;
    let opened = ctx.direct(&taro, &hanako).await;
    let viewer = opened.viewer.as_option().unwrap();
    assert_eq!(viewer.request_state, RequestState::REQUEST_STATE_ACCEPTED);
    assert_eq!(viewer.request_messages_left, 3, "a stranger's messages are a request with an allowance");
    let hanako_view = ctx.conversation(&hanako, &opened.id).await;
    assert_eq!(hanako_view.conversation.viewer.request_state, RequestState::REQUEST_STATE_PENDING);

    // Nobody can be forbidden from messaging everyone, and a block hides a user entirely.
    let jiro = ctx.app.user("jiro").await;
    ctx.set_privacy(&jiro, |privacy| privacy.direct_messages_from = Some(Audience::AUDIENCE_NOBODY.into())).await;
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &open(&jiro)).await, "DM_NOT_ALLOWED");
    let saburo = ctx.app.user("saburo").await;
    ctx.open_to_everyone(&saburo).await;
    ctx.block(&saburo, &taro).await;
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &taro, &open(&saburo)).await, "USER_NOT_FOUND");
    assert_eq!(ctx.reason("Conversation", "OpenDirect", &saburo, &open(&taro)).await, "USER_NOT_FOUND");
}

#[tokio::test]
async fn a_message_request_waits_until_it_is_accepted() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let conversation = ctx.direct(&stranger, &hanako).await;

    // Only plain content, and only a few messages, before the request is accepted.
    let photo = ctx.photo(&stranger).await;
    let with_photo = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: client_id(),
        attachment_asset_ids: vec![photo],
        ..Default::default()
    };
    assert_eq!(ctx.send(&stranger, &with_photo).await.unwrap_err().reason, "REQUEST_PENDING");
    ctx.text(&stranger, &conversation.id, "はじめまして！").await;
    ctx.text(&stranger, &conversation.id, "ともだちのともだちです").await;
    assert_eq!(ctx.conversation(&stranger, &conversation.id).await.conversation.viewer.request_messages_left, 1);

    // The request announces itself once and stays out of the inbox and the badge.
    assert_eq!(ctx.notification_kinds(&hanako).await, vec!["chat.request"]);
    assert!(ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.is_empty());
    let requests = ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await;
    assert_eq!(ids(&requests.conversations), vec![conversation.id.clone()]);
    assert_eq!(requests.conversations[0].viewer.unread_count, 2);
    let unread = ctx.unread(&hanako).await;
    assert_eq!((unread.badge, unread.pending_requests), (0, 1));

    // Looking at a request tells its sender nothing.
    let mut stranger_events = ctx.listen(&stranger).await;
    ctx.mark_read(&hanako, &conversation.id).await;
    assert!(ctx.events(&mut stranger_events).await.is_empty(), "no read receipt for a request");

    ctx.text(&stranger, &conversation.id, "三通目").await;
    let fourth = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: client_id(),
        text: "四通目".into(),
        ..Default::default()
    };
    assert_eq!(ctx.send(&stranger, &fourth).await.unwrap_err().reason, "REQUEST_PENDING");

    // Accepting moves it to the inbox and lifts the sender's allowance.
    let mut stranger_events = ctx.listen(&stranger).await;
    let respond =
        RespondToRequestRequest { conversation_id: conversation.id.clone(), accept: true, ..Default::default() };
    let accepted: RespondToRequestResponse =
        ctx.call("Conversation", "RespondToRequest", &hanako, &respond).await.unwrap();
    assert_eq!(accepted.conversation.viewer.request_state, RequestState::REQUEST_STATE_ACCEPTED);
    let updates: Vec<i32> = ctx
        .events(&mut stranger_events)
        .await
        .into_iter()
        .filter_map(|event| match event {
            Push::ConversationUpdated(updated) => Some(updated.conversation.viewer.request_messages_left),
            _ => None,
        })
        .collect();
    assert_eq!(updates, vec![-1], "the sender learns that the request was accepted");
    assert_eq!(
        ids(&ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations),
        vec![conversation.id.clone()]
    );
    ctx.send(&stranger, &fourth).await.expect("no allowance after acceptance");
    assert_eq!(ctx.reason("Conversation", "RespondToRequest", &hanako, &respond).await, "NO_PENDING_REQUEST");
    assert_eq!(ctx.reason("Conversation", "RespondToRequest", &stranger, &respond).await, "NO_PENDING_REQUEST");
}

#[tokio::test]
async fn a_burst_of_sends_cannot_stretch_a_request_allowance() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let conversation = ctx.direct(&stranger, &hanako).await;

    // Eight messages at once, each judged before any of them is stored.
    let burst: Vec<SendMessageRequest> = (0..8)
        .map(|index| SendMessageRequest {
            conversation_id: conversation.id.clone(),
            client_id: client_id(),
            text: format!("ねえ{index}"),
            ..Default::default()
        })
        .collect();
    let outcomes = futures::future::join_all(burst.iter().map(|request| ctx.send(&stranger, request))).await;
    let delivered = outcomes.iter().filter(|outcome| outcome.is_ok()).count();
    assert_eq!(delivered, 3, "the allowance holds under concurrent sends: {outcomes:?}");
    assert!(
        outcomes.iter().filter_map(|outcome| outcome.as_ref().err()).all(|error| error.reason == "REQUEST_PENDING")
    );
    assert_eq!(ctx.latest(&hanako, &conversation.id).await.len(), 3);
    assert_eq!(ctx.conversation(&stranger, &conversation.id).await.conversation.viewer.request_messages_left, 0);
}

#[tokio::test]
async fn a_request_notification_does_not_quote_the_stranger() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let conversation = ctx.direct(&stranger, &hanako).await;
    let message = ctx.text(&stranger, &conversation.id, "ひみつの悪口だよ").await;

    // The request lands in the notification inbox, which outlives the
    // message: unsending it (or a takedown) must not leave its text there.
    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            &stranger,
            &DeleteMessageRequest { message_id: message.id, ..Default::default() },
        )
        .await
        .unwrap();
    let notifications = ctx.notifications(&hanako).await;
    assert_eq!(notifications.len(), 1);
    let request = &notifications[0];
    assert_eq!(request.kind, "chat.request");
    assert!(request.inbox, "a request is kept in the inbox");
    for text in [&request.title.ja, &request.title.en, &request.body.ja, &request.body.en] {
        assert!(!text.contains("悪口"), "the inbox entry quotes the message: {text}");
    }
}

#[tokio::test]
async fn a_request_that_was_read_or_answered_is_said_to_be_seen() {
    let ctx = start().await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let seen = async |conversation_id: &str| -> Vec<Uuid> {
        ctx.app
            .events("chat.request.seen")
            .await
            .into_iter()
            .filter_map(|event| event.data::<tokuly_chat::events::RequestSeen>().ok())
            .filter(|seen| seen.conversation_id.to_string() == conversation_id)
            .map(|seen| seen.user_id)
            .collect()
    };
    let asked = async |handle: &str| {
        let stranger = ctx.app.user(handle).await;
        let id = ctx.direct(&stranger, &hanako).await.id;
        ctx.text(&stranger, &id, "はじめまして！").await;
        (stranger, id)
    };
    let respond = async |conversation_id: &str, accept: bool| {
        let request = RespondToRequestRequest { conversation_id: conversation_id.into(), accept, ..Default::default() };
        let _: RespondToRequestResponse =
            ctx.call("Conversation", "RespondToRequest", &hanako, &request).await.expect("answer");
    };

    let (stranger, read) = asked("reader").await;
    ctx.mark_read(&stranger, &read).await;
    assert!(seen(&read).await.is_empty(), "its sender looking at it says nothing");
    ctx.mark_read(&hanako, &read).await;
    ctx.mark_read(&hanako, &read).await;
    assert_eq!(seen(&read).await, [hanako.id], "once: nothing was new the second time");

    let (_, accepted) = asked("accepted").await;
    respond(&accepted, true).await;
    assert_eq!(seen(&accepted).await, [hanako.id]);
    ctx.text(&hanako, &accepted, "よろしく！").await;
    assert_eq!(seen(&accepted).await, [hanako.id], "an ordinary talk by now");

    let (_, declined) = asked("declined").await;
    respond(&declined, false).await;
    assert_eq!(seen(&declined).await, [hanako.id]);
}

#[tokio::test]
async fn a_request_is_taken_back_until_it_is_answered() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    let outsider = ctx.app.user("outsider").await;
    ctx.open_to_everyone(&hanako).await;
    let conversation = ctx.direct(&stranger, &hanako).await;
    let id = conversation.id.clone();
    let withdraw = WithdrawRequestRequest { conversation_id: id.clone(), ..Default::default() };

    // Nothing was written: there is no request yet.
    assert_eq!(ctx.reason("Conversation", "WithdrawRequest", &stranger, &withdraw).await, "NO_PENDING_REQUEST");
    let first = ctx.text(&stranger, &id, "はじめまして！").await;
    ctx.text(&stranger, &id, "まちがえた").await;

    // Only who sent it takes it back.
    assert_eq!(ctx.reason("Conversation", "WithdrawRequest", &hanako, &withdraw).await, "NO_PENDING_REQUEST");
    assert_eq!(ctx.reason("Conversation", "WithdrawRequest", &outsider, &withdraw).await, "CONVERSATION_NOT_FOUND");

    let mut hanako_events = ctx.listen(&hanako).await;
    let mut stranger_events = ctx.listen(&stranger).await;
    let _: WithdrawRequestResponse =
        ctx.call("Conversation", "WithdrawRequest", &stranger, &withdraw).await.expect("take back");
    for events in [ctx.events(&mut hanako_events).await, ctx.events(&mut stranger_events).await] {
        assert!(
            matches!(events.as_slice(), [Push::ConversationRemoved(event)] if event.conversation_id == id
                && event.reason == ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_WITHDRAWN),
            "the row leaves both lists and nothing is said: {events:?}"
        );
    }
    assert!(ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations.is_empty());
    assert!(ctx.list(&stranger, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.is_empty());
    assert_eq!(ctx.unread(&hanako).await.pending_requests, 0);
    assert!(ctx.latest(&hanako, &id).await.is_empty(), "not even where the messages were");
    assert!(ctx.latest(&stranger, &id).await.is_empty());
    let withdrawn: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM outbox WHERE topic = 'chat.message.deleted' AND data->>'conversation_id' = $1",
    )
    .bind(&id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(withdrawn, 2, "the notification of the request goes with its messages");
    assert_eq!(ctx.reason("Conversation", "WithdrawRequest", &stranger, &withdraw).await, "NO_PENDING_REQUEST");

    // What was received can be reported all the same.
    let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    let subjects = &ctx.app.core.subjects;
    let report = subjects.resolve_for_report(kind, &first.id, Some(hanako.id)).await.unwrap();
    assert_eq!(report.title, "はじめまして！");
    assert!(subjects.resolve_for_report(kind, &first.id, Some(outsider.id)).await.is_err());

    // Writing again is a request again: it announces itself, shows nothing of before, and what was
    // sent stays counted.
    ctx.text(&stranger, &id, "あらためて").await;
    assert_eq!(ctx.notification_kinds(&hanako).await, vec!["chat.request", "chat.request"]);
    let requests = ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations;
    assert_eq!(ids(&requests), vec![id.clone()]);
    assert_eq!(requests[0].viewer.unread_count, 1);
    assert_eq!(ctx.latest(&hanako, &id).await.len(), 1);
    assert_eq!(ctx.conversation(&stranger, &id).await.conversation.viewer.request_messages_left, 0);

    // Answered: there is nothing to take back.
    let accept = RespondToRequestRequest { conversation_id: id.clone(), accept: true, ..Default::default() };
    let _: RespondToRequestResponse = ctx.call("Conversation", "RespondToRequest", &hanako, &accept).await.unwrap();
    assert_eq!(ctx.reason("Conversation", "WithdrawRequest", &stranger, &withdraw).await, "NO_PENDING_REQUEST");
    assert_eq!(ctx.latest(&hanako, &id).await.len(), 1);
}

#[tokio::test]
async fn taking_back_a_declined_request_does_not_tell_that_it_was_declined() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let id = ctx.direct(&stranger, &hanako).await.id;
    ctx.text(&stranger, &id, "ねえねえ").await;
    let decline = RespondToRequestRequest { conversation_id: id.clone(), accept: false, ..Default::default() };
    let _: RespondToRequestResponse = ctx.call("Conversation", "RespondToRequest", &hanako, &decline).await.unwrap();

    let mut hanako_events = ctx.listen(&hanako).await;
    let withdraw = WithdrawRequestRequest { conversation_id: id.clone(), ..Default::default() };
    let _: WithdrawRequestResponse =
        ctx.call("Conversation", "WithdrawRequest", &stranger, &withdraw).await.expect("as if it still waited");
    assert!(ctx.events(&mut hanako_events).await.is_empty(), "gone for them since they declined it");

    // It stays declined.
    ctx.text(&stranger, &id, "もういちど").await;
    assert!(ctx.events(&mut hanako_events).await.is_empty());
    assert!(ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations.is_empty());
}

#[tokio::test]
async fn an_answer_and_taking_a_request_back_at_once_leave_one_of_the_two() {
    let ctx = start().await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    for round in 0..6 {
        let stranger = ctx.app.user(&format!("stranger{round}")).await;
        let id = ctx.direct(&stranger, &hanako).await.id;
        ctx.text(&stranger, &id, "こんにちは").await;
        let accept = RespondToRequestRequest { conversation_id: id.clone(), accept: true, ..Default::default() };
        let withdraw = WithdrawRequestRequest { conversation_id: id.clone(), ..Default::default() };
        let (accepted, withdrawn) = tokio::join!(
            ctx.call::<_, RespondToRequestResponse>("Conversation", "RespondToRequest", &hanako, &accept),
            ctx.call::<_, WithdrawRequestResponse>("Conversation", "WithdrawRequest", &stranger, &withdraw),
        );
        accepted.expect("the answer is taken");
        let left = ctx.latest(&hanako, &id).await.len();
        match withdrawn {
            Ok(_) => assert_eq!(left, 0, "taken back: nothing of it is left"),
            Err(error) => {
                assert_eq!(error.reason, "NO_PENDING_REQUEST");
                assert_eq!(left, 1, "answered first: the message stands");
            }
        }
    }
}

#[tokio::test]
async fn declining_a_request_is_silent_and_answering_one_accepts_it() {
    let ctx = start().await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;

    // Declined: gone for the recipient, nothing ever reaches them again, and
    // the sender cannot tell (the allowance simply runs out).
    let pest = ctx.app.user("pest").await;
    let conversation = ctx.direct(&pest, &hanako).await;
    ctx.text(&pest, &conversation.id, "ねえねえ").await;
    let mut hanako_events = ctx.listen(&hanako).await;
    let mut pest_events = ctx.listen(&pest).await;
    let decline =
        RespondToRequestRequest { conversation_id: conversation.id.clone(), accept: false, ..Default::default() };
    let declined: RespondToRequestResponse =
        ctx.call("Conversation", "RespondToRequest", &hanako, &decline).await.unwrap();
    assert!(declined.conversation.is_unset());
    let removed: Vec<_> = ctx.events(&mut hanako_events).await;
    assert!(
        matches!(removed.as_slice(), [Push::ConversationRemoved(event)] if event.reason == ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_DECLINED),
        "the recipient's other devices drop the request"
    );
    assert!(ctx.events(&mut pest_events).await.is_empty(), "the sender is not told");

    let mut hanako_events = ctx.listen(&hanako).await;
    ctx.text(&pest, &conversation.id, "無視しないで").await;
    assert!(ctx.events(&mut hanako_events).await.is_empty(), "messages after a decline go unnoticed");
    assert!(ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations.is_empty());
    assert_eq!(ctx.unread(&hanako).await.pending_requests, 0);
    assert_eq!(ctx.notification_kinds(&hanako).await, vec!["chat.request"], "only the very first message notified");
    ctx.text(&pest, &conversation.id, "三通目").await;
    let more = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: client_id(),
        text: "四通目".into(),
        ..Default::default()
    };
    assert_eq!(ctx.send(&pest, &more).await.unwrap_err().reason, "REQUEST_PENDING");

    // Answered: replying to a request accepts it.
    let nice = ctx.app.user("nice").await;
    let conversation = ctx.direct(&nice, &hanako).await;
    ctx.text(&nice, &conversation.id, "こんにちは").await;
    ctx.text(&hanako, &conversation.id, "こんにちは！").await;
    assert_eq!(
        ctx.conversation(&hanako, &conversation.id).await.conversation.viewer.request_state,
        RequestState::REQUEST_STATE_ACCEPTED
    );
    assert_eq!(ctx.conversation(&nice, &conversation.id).await.conversation.viewer.request_messages_left, -1);
}

#[tokio::test]
async fn groups_are_created_with_friends() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let (hanako, jiro) = (ctx.app.user("hanako").await, ctx.app.user("jiro").await);
    ctx.befriend(&owner, &hanako).await;
    ctx.befriend(&owner, &jiro).await;
    let mut hanako_events = ctx.listen(&hanako).await;

    let avatar = ctx.upload(&owner, AssetPurpose::ASSET_PURPOSE_AVATAR, AssetKind::ASSET_KIND_IMAGE).await;
    let request = CreateGroupRequest {
        name: "  放課後メンバー ".into(),
        member_ids: vec![hanako.id.to_string(), jiro.id.to_string(), hanako.id.to_string(), owner.id.to_string()],
        icon_asset_id: avatar.clone(),
        ..Default::default()
    };
    let created: CreateGroupResponse = ctx.call("Conversation", "CreateGroup", &owner, &request).await.unwrap();
    let group = created.conversation.as_option().unwrap();
    assert_eq!(group.kind, ConversationKind::CONVERSATION_KIND_GROUP);
    assert_eq!(group.name, "放課後メンバー");
    assert_eq!(group.member_count, 3, "duplicates and the creator themselves are not counted twice");
    assert_eq!(group.icon.asset_id, avatar);
    assert_eq!(group.viewer.role, MemberRole::MEMBER_ROLE_OWNER);
    assert_eq!(
        group.members[0].id(),
        owner.id.to_string(),
        "the avatar collage starts with the longest standing member"
    );
    assert!(
        tokuly_media::assets::is_attached(&ctx.app.core, avatar.parse().unwrap()).await.unwrap(),
        "the icon upload is held"
    );

    // The story starts with a system message, which everyone receives.
    let system = group.last_message.system.as_option().expect("a system message");
    assert_eq!(system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_GROUP_CREATED);
    assert_eq!(system.actor.id(), owner.id.to_string());
    assert_eq!(system.targets.len(), 2);
    assert_eq!(system.text, "放課後メンバー");
    let received = created_messages(&ctx.events(&mut hanako_events).await);
    assert_eq!(received.len(), 1);
    assert_eq!(received[0].kind, MessageKind::MESSAGE_KIND_SYSTEM);
    assert!(received[0].sender.is_unset());

    // Members are told they were added; a system message is nothing to read.
    assert_eq!(ctx.notification_kinds(&hanako).await, vec!["chat.group"]);
    let hanako_view = ctx.conversation(&hanako, &group.id).await;
    assert_eq!(hanako_view.conversation.viewer.role, MemberRole::MEMBER_ROLE_MEMBER);
    assert_eq!(hanako_view.conversation.viewer.unread_count, 0);
}

#[tokio::test]
async fn group_creation_is_validated() {
    let cfg = ChatConfig { max_group_members: 3, ..Default::default() };
    let ctx = start_with(cfg).await;
    let owner = ctx.app.user("owner").await;
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&owner, &friend).await;
    let stranger = ctx.app.user("stranger").await;
    let group = |name: &str, members: &[&tokuly_testkit::TestUser]| CreateGroupRequest {
        name: name.to_owned(),
        member_ids: members.iter().map(|member| member.id.to_string()).collect(),
        ..Default::default()
    };

    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &group("  ", &[&friend])).await, "GROUP_NAME_INVALID");
    assert_eq!(
        ctx.reason("Conversation", "CreateGroup", &owner, &group(&"あ".repeat(51), &[&friend])).await,
        "GROUP_NAME_INVALID"
    );
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &group("ひとり", &[])).await, "NO_MEMBERS");
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &group("ひとり", &[&owner])).await, "NO_MEMBERS");
    assert_eq!(
        ctx.reason("Conversation", "CreateGroup", &owner, &group("知らない人", &[&friend, &stranger])).await,
        "NOT_FRIENDS"
    );
    assert_eq!(
        ctx.anonymous_reason("Conversation", "CreateGroup", &group("だれ", &[&friend])).await,
        "SIGN_IN_REQUIRED"
    );

    // Three members at most in this test: the creator and two others.
    let (second, third) = (ctx.app.user("second").await, ctx.app.user("third").await);
    ctx.befriend(&owner, &second).await;
    ctx.befriend(&owner, &third).await;
    assert_eq!(
        ctx.reason("Conversation", "CreateGroup", &owner, &group("多すぎ", &[&friend, &second, &third])).await,
        "TOO_MANY_MEMBERS"
    );

    // The icon must be an avatar upload of the caller.
    let chat_photo = ctx.photo(&owner).await;
    let wrong_purpose = CreateGroupRequest { icon_asset_id: chat_photo, ..group("アイコン", &[&friend]) };
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &wrong_purpose).await, "ASSET_WRONG_PURPOSE");
    let someone_elses = ctx.upload(&friend, AssetPurpose::ASSET_PURPOSE_AVATAR, AssetKind::ASSET_KIND_IMAGE).await;
    let not_mine = CreateGroupRequest { icon_asset_id: someone_elses, ..group("アイコン", &[&friend]) };
    assert_eq!(ctx.reason("Conversation", "CreateGroup", &owner, &not_mine).await, "ASSET_NOT_FOUND");

    let created = ctx.group(&owner, "ちょうど", &[&friend, &second]).await;
    assert_eq!(created.member_count, 3);
    // Full: nobody else fits.
    let add = AddMembersRequest {
        conversation_id: created.id.clone(),
        user_ids: vec![third.id.to_string()],
        ..Default::default()
    };
    assert_eq!(ctx.reason("Conversation", "AddMembers", &owner, &add).await, "TOO_MANY_MEMBERS");
}

#[tokio::test]
async fn conversations_exist_only_for_their_members() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let outsider = ctx.app.user("outsider").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let id = conversation.id.clone();

    assert_eq!(
        ctx.reason("Conversation", "GetConversation", &outsider, &conversation_request(&id)).await,
        "CONVERSATION_NOT_FOUND"
    );
    assert_eq!(
        ctx.reason("Conversation", "GetConversation", &taro, &conversation_request(&Uuid::now_v7().to_string())).await,
        "CONVERSATION_NOT_FOUND"
    );
    assert_eq!(
        ctx.anonymous_reason("Conversation", "GetConversation", &conversation_request(&id)).await,
        "SIGN_IN_REQUIRED"
    );
    let members = ListMembersRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "ListMembers", &outsider, &members).await, "CONVERSATION_NOT_FOUND");
    let read = MarkReadRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "MarkRead", &outsider, &read).await, "CONVERSATION_NOT_FOUND");
    let preferences =
        UpdatePreferencesRequest { conversation_id: id.clone(), pinned: Some(true), ..Default::default() };
    assert_eq!(
        ctx.reason("Conversation", "UpdatePreferences", &outsider, &preferences).await,
        "CONVERSATION_NOT_FOUND"
    );
    let hide = HideConversationRequest { conversation_id: id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "HideConversation", &outsider, &hide).await, "CONVERSATION_NOT_FOUND");
    let respond = RespondToRequestRequest { conversation_id: id.clone(), accept: true, ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "RespondToRequest", &outsider, &respond).await, "CONVERSATION_NOT_FOUND");
    assert_eq!(
        ctx.anonymous_reason("Conversation", "ListConversations", &ListConversationsRequest::default()).await,
        "SIGN_IN_REQUIRED"
    );
    assert_eq!(
        ctx.anonymous_reason("Conversation", "GetUnreadCounts", &GetUnreadCountsRequest::default()).await,
        "SIGN_IN_REQUIRED"
    );
    assert!(ctx.list(&outsider, ConversationFilter::CONVERSATION_FILTER_UNSPECIFIED).await.conversations.is_empty());
}

#[tokio::test]
async fn the_list_shows_pinned_conversations_first_then_the_latest() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    let mut conversations = Vec::new();
    for name in ["first", "second", "third"] {
        let friend = ctx.app.user(name).await;
        ctx.befriend(&me, &friend).await;
        let conversation = ctx.direct(&me, &friend).await;
        ctx.text(&friend, &conversation.id, &format!("{name} より")).await;
        conversations.push((conversation.id, friend));
    }
    // A conversation nobody wrote in is not listed.
    let quiet = ctx.app.user("quiet").await;
    ctx.befriend(&me, &quiet).await;
    ctx.direct(&me, &quiet).await;

    let inbox = ctx.list(&me, ConversationFilter::CONVERSATION_FILTER_UNSPECIFIED).await;
    let order: Vec<String> = conversations.iter().rev().map(|(id, _)| id.clone()).collect();
    assert_eq!(ids(&inbox.conversations), order, "latest activity first");
    let newest = &inbox.conversations[0];
    assert_eq!(newest.last_message.text, "third より");
    assert_eq!(newest.last_message.sender.id(), conversations[2].1.id.to_string(), "the preview says who wrote it");
    assert_eq!(newest.viewer.unread_count, 1);
    let unread = ctx.unread(&me).await;
    assert_eq!((unread.badge, unread.unread_conversations), (3, 3));

    // My own reply shows as the preview ("あなた: …" on the client) and clears what was unread.
    ctx.text(&me, &conversations[0].0, "了解！").await;
    let inbox = ctx.list(&me, ConversationFilter::CONVERSATION_FILTER_INBOX).await;
    assert_eq!(inbox.conversations[0].id, conversations[0].0);
    assert_eq!(inbox.conversations[0].last_message.sender.id(), me.id.to_string());
    assert_eq!(inbox.conversations[0].viewer.unread_count, 0);
    assert_eq!(ctx.unread(&me).await.badge, 2);

    // Pinned conversations lead, whatever happens later.
    let pin = UpdatePreferencesRequest {
        conversation_id: conversations[1].0.clone(),
        pinned: Some(true),
        ..Default::default()
    };
    let pinned: UpdatePreferencesResponse = ctx.call("Conversation", "UpdatePreferences", &me, &pin).await.unwrap();
    assert!(pinned.conversation.viewer.pinned);
    ctx.text(&conversations[2].1, &conversations[2].0, "もう一通").await;
    let inbox = ctx.list(&me, ConversationFilter::CONVERSATION_FILTER_INBOX).await;
    assert_eq!(
        ids(&inbox.conversations),
        vec![conversations[1].0.clone(), conversations[2].0.clone(), conversations[0].0.clone()]
    );

    // Pages follow the same order.
    let first_page: ListConversationsResponse = ctx
        .call(
            "Conversation",
            "ListConversations",
            &me,
            &ListConversationsRequest {
                page: tokuly_proto::common::PageRequest { limit: 2, ..Default::default() }.into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(ids(&first_page.conversations), vec![conversations[1].0.clone(), conversations[2].0.clone()]);
    assert!(first_page.page.has_more);
    let next = tokuly_proto::common::PageRequest {
        limit: 2,
        cursor: first_page.page.next_cursor.clone(),
        ..Default::default()
    };
    let second_page: ListConversationsResponse = ctx
        .call(
            "Conversation",
            "ListConversations",
            &me,
            &ListConversationsRequest { page: next.into(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(ids(&second_page.conversations), vec![conversations[0].0.clone()]);
    assert!(!second_page.page.has_more);
    let bad_cursor = tokuly_proto::common::PageRequest { cursor: "???".into(), ..Default::default() };
    assert_eq!(
        ctx.reason(
            "Conversation",
            "ListConversations",
            &me,
            &ListConversationsRequest { page: bad_cursor.into(), ..Default::default() }
        )
        .await,
        "INVALID_CURSOR"
    );
}

#[tokio::test]
async fn groups_are_renamed_and_get_icons_by_those_who_manage_them() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("旧名", 2).await;
    let member = &members[0];
    let rename = |name: &str| UpdateGroupRequest {
        conversation_id: group.id.clone(),
        name: Some(name.to_owned()),
        ..Default::default()
    };

    assert_eq!(ctx.reason("Conversation", "UpdateGroup", member, &rename("乗っ取り")).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", &owner, &rename("")).await, "GROUP_NAME_INVALID");
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", &outsider, &rename("x")).await, "CONVERSATION_NOT_FOUND");

    let mut member_events = ctx.listen(member).await;
    let renamed: UpdateGroupResponse =
        ctx.call("Conversation", "UpdateGroup", &owner, &rename("新しい名前")).await.unwrap();
    assert_eq!(renamed.conversation.name, "新しい名前");
    let events = ctx.events(&mut member_events).await;
    assert!(events.iter().any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.name == "新しい名前" && updated.conversation.viewer.is_unset())));
    let system = created_messages(&events);
    assert_eq!(system.len(), 1);
    assert_eq!(system[0].system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED);
    assert_eq!(system[0].system.text, "新しい名前");

    // The same name again changes nothing and says nothing.
    let mut member_events = ctx.listen(member).await;
    let _: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &rename("新しい名前")).await.unwrap();
    assert!(ctx.events(&mut member_events).await.is_empty());

    // An admin may change the icon; removing it releases the upload.
    let promote = SetMemberRoleRequest {
        conversation_id: group.id.clone(),
        user_id: member.id.to_string(),
        role: MemberRole::MEMBER_ROLE_ADMIN.into(),
        ..Default::default()
    };
    let _: SetMemberRoleResponse = ctx.call("Conversation", "SetMemberRole", &owner, &promote).await.unwrap();
    let avatar = ctx.upload(member, AssetPurpose::ASSET_PURPOSE_AVATAR, AssetKind::ASSET_KIND_IMAGE).await;
    let with_icon = UpdateGroupRequest {
        conversation_id: group.id.clone(),
        icon_asset_id: Some(avatar.clone()),
        ..Default::default()
    };
    let updated: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", member, &with_icon).await.unwrap();
    assert_eq!(updated.conversation.icon.asset_id, avatar);
    assert_eq!(updated.conversation.last_message.system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_ICON_CHANGED);
    let avatar_id: Uuid = avatar.parse().unwrap();
    assert!(tokuly_media::assets::is_attached(&ctx.app.core, avatar_id).await.unwrap());
    let without_icon = UpdateGroupRequest {
        conversation_id: group.id.clone(),
        icon_asset_id: Some(String::new()),
        ..Default::default()
    };
    let updated: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &without_icon).await.unwrap();
    assert!(updated.conversation.icon.is_unset());
    assert!(!tokuly_media::assets::is_attached(&ctx.app.core, avatar_id).await.unwrap());

    // Direct conversations have nothing to rename.
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let rename_direct = UpdateGroupRequest { conversation_id: direct.id, name: Some("x".into()), ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "UpdateGroup", &taro, &rename_direct).await, "NOT_A_GROUP");
}

#[tokio::test]
async fn friends_are_added_and_see_the_conversation_from_then_on() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    let member = &members[0];
    let before = ctx.text(&owner, &group.id, "入る前の話").await;

    // Any member may add their own friends, and only those.
    let newcomer = ctx.app.user("newcomer").await;
    let add = |users: &[&tokuly_testkit::TestUser]| AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: users.iter().map(|user| user.id.to_string()).collect(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Conversation", "AddMembers", member, &add(&[&newcomer])).await, "NOT_FRIENDS");
    assert_eq!(ctx.reason("Conversation", "AddMembers", member, &add(&[])).await, "NO_MEMBERS");
    assert_eq!(ctx.reason("Conversation", "AddMembers", &newcomer, &add(&[&newcomer])).await, "CONVERSATION_NOT_FOUND");
    ctx.befriend(member, &newcomer).await;

    let mut newcomer_events = ctx.listen(&newcomer).await;
    let added: AddMembersResponse =
        ctx.call("Conversation", "AddMembers", member, &add(&[&newcomer, &owner])).await.unwrap();
    assert_eq!(added.conversation.member_count, 3);
    assert_eq!(added.added.len(), 1, "people who are already members are skipped");
    assert_eq!(added.added[0].user.id(), newcomer.id.to_string());
    assert_eq!(added.added[0].added_by_id, member.id.to_string());
    let again: AddMembersResponse = ctx.call("Conversation", "AddMembers", member, &add(&[&newcomer])).await.unwrap();
    assert!(again.added.is_empty());

    // The newcomer is told, with their own view of the conversation.
    let events = ctx.events(&mut newcomer_events).await;
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.viewer.is_set()))
    );
    let system = created_messages(&events);
    assert_eq!(system[0].system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED);
    assert_eq!(ctx.notification_kinds(&newcomer).await, vec!["chat.group"]);

    // History starts at the moment they joined.
    let view = ctx.conversation(&newcomer, &group.id).await;
    assert_eq!(view.conversation.viewer.unread_count, 0);
    assert_eq!(view.conversation.viewer.history_from_seq, before.seq);
    let visible = ctx.latest(&newcomer, &group.id).await;
    assert_eq!(visible.len(), 1, "only the message announcing them");
    assert_eq!(visible[0].kind, MessageKind::MESSAGE_KIND_SYSTEM);
    let old = GetMessageRequest { message_id: before.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "GetMessage", &newcomer, &old).await, "MESSAGE_NOT_FOUND");
    assert_eq!(ctx.latest(&owner, &group.id).await.len(), 3, "old members keep the whole history");
}

#[tokio::test]
async fn members_are_removed_by_those_above_them() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 3).await;
    let (admin, plain, other) = (&members[0], &members[1], &members[2]);
    let role = |user: &tokuly_testkit::TestUser, role: MemberRole| SetMemberRoleRequest {
        conversation_id: group.id.clone(),
        user_id: user.id.to_string(),
        role: role.into(),
        ..Default::default()
    };
    let _: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", &owner, &role(admin, MemberRole::MEMBER_ROLE_ADMIN)).await.unwrap();
    let remove = |user: &tokuly_testkit::TestUser| RemoveMemberRequest {
        conversation_id: group.id.clone(),
        user_id: user.id.to_string(),
        ..Default::default()
    };

    assert_eq!(ctx.reason("Conversation", "RemoveMember", plain, &remove(other)).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "RemoveMember", admin, &remove(&owner)).await, "NOT_ALLOWED");
    assert_eq!(ctx.reason("Conversation", "RemoveMember", admin, &remove(admin)).await, "CANNOT_REMOVE_SELF");
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("Conversation", "RemoveMember", &owner, &remove(&outsider)).await, "MEMBER_NOT_FOUND");
    assert_eq!(ctx.reason("Conversation", "RemoveMember", &outsider, &remove(plain)).await, "CONVERSATION_NOT_FOUND");

    // An admin removes a plain member.
    let mut plain_events = ctx.listen(plain).await;
    let mut other_events = ctx.listen(other).await;
    let removed: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", admin, &remove(plain)).await.unwrap();
    assert_eq!(removed.conversation.member_count, 3);
    assert!(matches!(
        ctx.events(&mut plain_events).await.as_slice(),
        [Push::ConversationRemoved(event)] if event.reason == ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_REMOVED
    ));
    let story = created_messages(&ctx.events(&mut other_events).await);
    assert_eq!(story[0].system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_REMOVED);
    assert_eq!(story[0].system.actor.id(), admin.id.to_string());
    assert_eq!(story[0].system.targets[0].id(), plain.id.to_string());
    assert_eq!(
        ctx.reason("Conversation", "GetConversation", plain, &conversation_request(&group.id)).await,
        "CONVERSATION_NOT_FOUND"
    );
    assert!(ctx.list(plain, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.is_empty());
    let left = ctx.app.events("chat.member.left").await;
    assert!(
        left.iter()
            .any(|event| event.data["user_id"] == plain.id.to_string()
                && event.data["removed_by"] == admin.id.to_string())
    );

    // The owner removes an admin.
    let _: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", &owner, &remove(admin)).await.unwrap();
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.member_count, 2);
}

#[tokio::test]
async fn roles_change_and_the_group_can_be_handed_over() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 2).await;
    let (first, second) = (&members[0], &members[1]);
    let role = |user: &tokuly_testkit::TestUser, role: MemberRole| SetMemberRoleRequest {
        conversation_id: group.id.clone(),
        user_id: user.id.to_string(),
        role: role.into(),
        ..Default::default()
    };

    assert_eq!(
        ctx.reason("Conversation", "SetMemberRole", first, &role(second, MemberRole::MEMBER_ROLE_ADMIN)).await,
        "NOT_ALLOWED"
    );
    assert_eq!(
        ctx.reason("Conversation", "SetMemberRole", &owner, &role(&owner, MemberRole::MEMBER_ROLE_ADMIN)).await,
        "CANNOT_CHANGE_OWN_ROLE"
    );
    assert_eq!(
        ctx.reason("Conversation", "SetMemberRole", &owner, &role(first, MemberRole::MEMBER_ROLE_UNSPECIFIED)).await,
        "ROLE_INVALID"
    );
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        ctx.reason("Conversation", "SetMemberRole", &owner, &role(&outsider, MemberRole::MEMBER_ROLE_ADMIN)).await,
        "MEMBER_NOT_FOUND"
    );

    let mut first_events = ctx.listen(first).await;
    let promoted: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", &owner, &role(first, MemberRole::MEMBER_ROLE_ADMIN)).await.unwrap();
    assert_eq!(promoted.member.role, MemberRole::MEMBER_ROLE_ADMIN);
    let events = ctx.events(&mut first_events).await;
    assert!(events.iter().any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.viewer.role == MemberRole::MEMBER_ROLE_ADMIN)));
    assert_eq!(created_messages(&events)[0].system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_ADDED);

    // Owner first, then admins, then members in the order they joined.
    let listed: ListMembersResponse = ctx
        .call(
            "Conversation",
            "ListMembers",
            second,
            &ListMembersRequest { conversation_id: group.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let order: Vec<(String, MemberRole)> =
        listed.members.iter().map(|member| (member.user.id().to_owned(), member.role.as_known().unwrap())).collect();
    assert_eq!(
        order,
        vec![
            (owner.id.to_string(), MemberRole::MEMBER_ROLE_OWNER),
            (first.id.to_string(), MemberRole::MEMBER_ROLE_ADMIN),
            (second.id.to_string(), MemberRole::MEMBER_ROLE_MEMBER),
        ]
    );
    let paged = ListMembersRequest {
        conversation_id: group.id.clone(),
        page: tokuly_proto::common::PageRequest { limit: 2, ..Default::default() }.into(),
        ..Default::default()
    };
    let first_page: ListMembersResponse = ctx.call("Conversation", "ListMembers", second, &paged).await.unwrap();
    assert_eq!(first_page.members.len(), 2);
    let rest = ListMembersRequest {
        page: tokuly_proto::common::PageRequest {
            limit: 2,
            cursor: first_page.page.next_cursor.clone(),
            ..Default::default()
        }
        .into(),
        ..paged
    };
    let second_page: ListMembersResponse = ctx.call("Conversation", "ListMembers", second, &rest).await.unwrap();
    assert_eq!(second_page.members.len(), 1);
    assert_eq!(second_page.members[0].user.id(), second.id.to_string());

    // Handing the group over makes the old owner an admin.
    let handed: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", &owner, &role(second, MemberRole::MEMBER_ROLE_OWNER)).await.unwrap();
    assert_eq!(handed.member.role, MemberRole::MEMBER_ROLE_OWNER);
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.viewer.role, MemberRole::MEMBER_ROLE_ADMIN);
    assert_eq!(
        ctx.conversation(&owner, &group.id).await.conversation.last_message.system.r#type,
        SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED
    );
    assert_eq!(
        ctx.reason("Conversation", "SetMemberRole", &owner, &role(first, MemberRole::MEMBER_ROLE_MEMBER)).await,
        "NOT_ALLOWED"
    );
    let demoted: SetMemberRoleResponse =
        ctx.call("Conversation", "SetMemberRole", second, &role(first, MemberRole::MEMBER_ROLE_MEMBER)).await.unwrap();
    assert_eq!(demoted.member.role, MemberRole::MEMBER_ROLE_MEMBER);
}

#[tokio::test]
async fn leaving_passes_the_group_on_and_an_empty_group_is_deleted() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 2).await;
    let (first, second) = (&members[0], &members[1]);
    let leave = LeaveConversationRequest { conversation_id: group.id.clone(), ..Default::default() };
    let photo = ctx.photo(&owner).await;
    let with_photo = SendMessageRequest {
        conversation_id: group.id.clone(),
        client_id: client_id(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    let shown = ctx.send(&owner, &with_photo).await.unwrap().message;
    let unsent = ctx.text(&owner, &group.id, "やっぱなし").await;
    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            &owner,
            &DeleteMessageRequest { message_id: unsent.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();

    // The owner leaves: the longest standing member inherits the group.
    let mut owner_events = ctx.listen(&owner).await;
    let mut first_events = ctx.listen(first).await;
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", &owner, &leave).await.unwrap();
    assert!(matches!(
        ctx.events(&mut owner_events).await.as_slice(),
        [Push::ConversationRemoved(event)] if event.reason == ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_LEFT
    ));
    let events = ctx.events(&mut first_events).await;
    let story: Vec<SystemEventType> =
        created_messages(&events).iter().map(|message| message.system.r#type.as_known().unwrap()).collect();
    assert_eq!(
        story,
        vec![SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_LEFT, SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED]
    );
    let view = ctx.conversation(first, &group.id).await;
    assert_eq!(view.conversation.viewer.role, MemberRole::MEMBER_ROLE_OWNER);
    assert_eq!(view.conversation.member_count, 2);
    assert_eq!(ctx.reason("Conversation", "LeaveConversation", &owner, &leave).await, "CONVERSATION_NOT_FOUND");

    // A long history, more than one batch of announcements.
    sqlx::query(
        "INSERT INTO chat_messages (conversation_id, seq, sender_id, kind, text)
         SELECT c.id, c.last_seq + n, $2, 1, 'むかしの話' FROM chat_conversations c, generate_series(1, 1500) AS n
         WHERE c.id = $1::uuid",
    )
    .bind(&group.id)
    .bind(second.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE chat_conversations SET last_seq = last_seq + 1500 WHERE id = $1::uuid")
        .bind(&group.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let history: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM chat_messages WHERE conversation_id = $1::uuid")
        .bind(&group.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();

    // Everyone leaves: the group and what it held are gone.
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", first, &leave).await.unwrap();
    assert_eq!(ctx.conversation(second, &group.id).await.conversation.viewer.role, MemberRole::MEMBER_ROLE_OWNER);
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", second, &leave).await.unwrap();
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_conversations WHERE id = $1::uuid")
        .bind(&group.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(rows, 0);
    assert!(
        !tokuly_media::assets::is_attached(&ctx.app.core, photo.parse().unwrap()).await.unwrap(),
        "uploads of deleted messages are released"
    );
    // Saves of its messages elsewhere go with them: each message is
    // announced once, the one deleted before only when it was deleted.
    let announced: Vec<String> = sqlx::query_scalar(
        "SELECT data->>'subject_id' FROM outbox WHERE topic = 'subject.deleted' AND data->>'subject_type' = $1
           AND (data->>'subject_id')::uuid = ANY($2)",
    )
    .bind((tokuly_proto::common::SubjectType::SUBJECT_TYPE_CHAT_MESSAGE as i32).to_string())
    .bind(&history)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(history.len() > 1500);
    assert_eq!(announced.len(), history.len(), "every message once");
    assert_eq!(announced.iter().filter(|id| **id == unsent.id).count(), 1);
    assert!(announced.contains(&shown.id));

    // A direct conversation cannot be left, only hidden.
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let leave_direct = LeaveConversationRequest { conversation_id: direct.id, ..Default::default() };
    assert_eq!(ctx.reason("Conversation", "LeaveConversation", &taro, &leave_direct).await, "NOT_A_GROUP");
}

#[tokio::test]
async fn preferences_are_private_to_each_member() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let preferences = |change: UpdatePreferencesRequest| UpdatePreferencesRequest {
        conversation_id: conversation.id.clone(),
        ..change
    };

    // Mute: unread still counts, but nothing notifies and the badge ignores it.
    let mut taro_events = ctx.listen(&taro).await;
    let muted: UpdatePreferencesResponse = ctx
        .call(
            "Conversation",
            "UpdatePreferences",
            &taro,
            &preferences(UpdatePreferencesRequest { muted: Some(true), ..Default::default() }),
        )
        .await
        .unwrap();
    assert!(muted.conversation.viewer.muted && muted.conversation.viewer.muted_until.is_unset());
    assert!(
        ctx.events(&mut taro_events)
            .await
            .iter()
            .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.viewer.muted)),
        "the caller's other devices follow"
    );
    ctx.text(&hanako, &conversation.id, "聞こえる？").await;
    assert!(ctx.notifications(&taro).await.is_empty());
    let unread = ctx.unread(&taro).await;
    assert_eq!((unread.badge, unread.unread_conversations), (0, 1));
    assert!(
        !ctx.conversation(&hanako, &conversation.id).await.conversation.viewer.muted,
        "the other side has its own settings"
    );

    // A timed mute must end in the future.
    let past = tokuly_core::time::ts(chrono::Utc::now() - chrono::Duration::minutes(1));
    let invalid = preferences(UpdatePreferencesRequest { muted: Some(true), muted_until: past, ..Default::default() });
    assert_eq!(ctx.reason("Conversation", "UpdatePreferences", &taro, &invalid).await, "MUTE_UNTIL_INVALID");
    let later = tokuly_core::time::ts(chrono::Utc::now() + chrono::Duration::hours(8));
    let timed: UpdatePreferencesResponse = ctx
        .call(
            "Conversation",
            "UpdatePreferences",
            &taro,
            &preferences(UpdatePreferencesRequest { muted: Some(true), muted_until: later, ..Default::default() }),
        )
        .await
        .unwrap();
    assert!(timed.conversation.viewer.muted && timed.conversation.viewer.muted_until.is_set());
    let unmuted: UpdatePreferencesResponse = ctx
        .call(
            "Conversation",
            "UpdatePreferences",
            &taro,
            &preferences(UpdatePreferencesRequest { muted: Some(false), ..Default::default() }),
        )
        .await
        .unwrap();
    assert!(!unmuted.conversation.viewer.muted);
    ctx.text(&hanako, &conversation.id, "今度は？").await;
    assert_eq!(ctx.notification_kinds(&taro).await, vec!["chat.message"]);
    assert_eq!(ctx.unread(&taro).await.badge, 2);

    // Archive: out of the inbox, into the archive, with its own unread total.
    let archived: UpdatePreferencesResponse = ctx
        .call(
            "Conversation",
            "UpdatePreferences",
            &taro,
            &preferences(UpdatePreferencesRequest { archived: Some(true), ..Default::default() }),
        )
        .await
        .unwrap();
    assert!(archived.conversation.viewer.archived);
    assert!(ctx.list(&taro, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.is_empty());
    assert_eq!(
        ids(&ctx.list(&taro, ConversationFilter::CONVERSATION_FILTER_ARCHIVED).await.conversations),
        vec![conversation.id.clone()]
    );
    let unread = ctx.unread(&taro).await;
    assert_eq!((unread.badge, unread.archived_unread), (0, 2));
    // Pinning brings it back.
    let pinned: UpdatePreferencesResponse = ctx
        .call(
            "Conversation",
            "UpdatePreferences",
            &taro,
            &preferences(UpdatePreferencesRequest { pinned: Some(true), ..Default::default() }),
        )
        .await
        .unwrap();
    assert!(pinned.conversation.viewer.pinned && !pinned.conversation.viewer.archived);
}

#[tokio::test]
async fn at_most_twenty_conversations_can_be_pinned() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    let mut conversation_ids = Vec::new();
    for index in 0..21 {
        let other = ctx.app.user(&format!("other{index}")).await;
        conversation_ids.push(ctx.chat.open_direct(me.id, other.id).await.unwrap().to_string());
    }
    let pin = |conversation_id: &str, pinned: bool| UpdatePreferencesRequest {
        conversation_id: conversation_id.to_owned(),
        pinned: Some(pinned),
        ..Default::default()
    };
    for conversation_id in &conversation_ids[..20] {
        let _: UpdatePreferencesResponse =
            ctx.call("Conversation", "UpdatePreferences", &me, &pin(conversation_id, true)).await.unwrap();
    }
    assert_eq!(
        ctx.reason("Conversation", "UpdatePreferences", &me, &pin(&conversation_ids[20], true)).await,
        "TOO_MANY_PINNED"
    );
    // Pinning a pinned one again is fine, and unpinning makes room.
    let _: UpdatePreferencesResponse =
        ctx.call("Conversation", "UpdatePreferences", &me, &pin(&conversation_ids[0], true)).await.unwrap();
    let _: UpdatePreferencesResponse =
        ctx.call("Conversation", "UpdatePreferences", &me, &pin(&conversation_ids[0], false)).await.unwrap();
    let _: UpdatePreferencesResponse =
        ctx.call("Conversation", "UpdatePreferences", &me, &pin(&conversation_ids[20], true)).await.unwrap();
}

#[tokio::test]
async fn hiding_takes_a_conversation_out_until_the_next_message() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let old = ctx.text(&hanako, &conversation.id, "古い話").await;

    let mut taro_events = ctx.listen(&taro).await;
    let mut hanako_events = ctx.listen(&hanako).await;
    let hide = HideConversationRequest { conversation_id: conversation.id.clone(), ..Default::default() };
    let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", &taro, &hide).await.unwrap();
    assert!(matches!(
        ctx.events(&mut taro_events).await.as_slice(),
        [Push::ConversationRemoved(event)] if event.reason == ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_HIDDEN
    ));
    assert!(ctx.events(&mut hanako_events).await.is_empty(), "hiding is nobody else's business");
    assert!(ctx.list(&taro, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.is_empty());
    assert_eq!(ctx.unread(&taro).await.badge, 0);
    assert_eq!(
        ids(&ctx.list(&hanako, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations),
        vec![conversation.id.clone()]
    );

    // The next message brings it back, history included.
    ctx.text(&hanako, &conversation.id, "新しい話").await;
    let inbox = ctx.list(&taro, ConversationFilter::CONVERSATION_FILTER_INBOX).await;
    assert_eq!(ids(&inbox.conversations), vec![conversation.id.clone()]);
    assert_eq!(inbox.conversations[0].viewer.unread_count, 1);
    assert_eq!(ctx.latest(&taro, &conversation.id).await.len(), 2);

    // Clearing the history forgets everything so far, for the caller only.
    let clear =
        HideConversationRequest { conversation_id: conversation.id.clone(), clear_history: true, ..Default::default() };
    let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", &taro, &clear).await.unwrap();
    assert!(ctx.latest(&taro, &conversation.id).await.is_empty());
    let gone = GetMessageRequest { message_id: old.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "GetMessage", &taro, &gone).await, "MESSAGE_NOT_FOUND");
    assert_eq!(ctx.latest(&hanako, &conversation.id).await.len(), 2);
    assert!(ctx.conversation(&taro, &conversation.id).await.conversation.last_message.is_unset());
    let fresh = ctx.text(&hanako, &conversation.id, "まっさら").await;
    let visible = ctx.latest(&taro, &conversation.id).await;
    assert_eq!(visible.iter().map(|message| message.id.as_str()).collect::<Vec<_>>(), vec![fresh.id.as_str()]);
    assert_eq!(ctx.conversation(&taro, &conversation.id).await.conversation.viewer.unread_count, 1);
}

#[tokio::test]
async fn reading_moves_the_cursor_forward_and_clears_what_was_unread() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let first = ctx.text(&hanako, &conversation.id, "一").await;
    let second = ctx.text(&hanako, &conversation.id, "二").await;
    let third = ctx.text(&hanako, &conversation.id, "三").await;
    assert_eq!(ctx.unread(&taro).await.badge, 3);
    assert_eq!(ctx.unread(&hanako).await.badge, 0, "your own messages are never unread");

    // Read up to the second message.
    let mut hanako_events = ctx.listen(&hanako).await;
    let mut taro_events = ctx.listen(&taro).await;
    let up_to = |message: &Message| MarkReadRequest {
        conversation_id: conversation.id.clone(),
        message_id: message.id.clone(),
        ..Default::default()
    };
    let read: MarkReadResponse = ctx.call("Conversation", "MarkRead", &taro, &up_to(&second)).await.unwrap();
    assert_eq!((read.state.read_seq, read.state.unread_count), (second.seq, 1));
    assert_eq!(ctx.unread(&taro).await.badge, 1);
    let events = ctx.events(&mut hanako_events).await;
    assert!(
        matches!(events.as_slice(), [Push::ReadReceipt(receipt)] if receipt.user_id == taro.id.to_string() && receipt.read_seq == second.seq),
        "the sender learns how far it was read, and nothing else: {events:?}"
    );
    let events = ctx.events(&mut taro_events).await;
    assert!(
        matches!(events.as_slice(), [Push::ReadState(changed)] if changed.state == read.state),
        "the reader's other devices get the state the answer had: {events:?}"
    );

    // The cursor never moves back.
    let back: MarkReadResponse = ctx.call("Conversation", "MarkRead", &taro, &up_to(&first)).await.unwrap();
    assert_eq!(back.state, read.state, "nothing changed, the version included");
    let all = ctx.mark_read(&taro, &conversation.id).await;
    assert_eq!((all.state.read_seq, all.state.unread_count), (third.seq, 0));
    assert!(all.state.version > read.state.version);
    assert_eq!(ctx.unread(&taro).await.badge, 0);

    // What the others see: cursors on the chat screen, readers of one message.
    let screen = ctx.conversation(&hanako, &conversation.id).await;
    let cursor = screen.read_cursors.iter().find(|cursor| cursor.user_id == taro.id.to_string()).unwrap();
    assert_eq!(cursor.read_seq, third.seq);
    assert!(cursor.read_at.is_set());
    assert_eq!(ctx.message(&hanako, &third.id).await.read_count, 1);
    let receipts: ListReadReceiptsResponse = ctx
        .call(
            "Message",
            "ListReadReceipts",
            &hanako,
            &ListReadReceiptsRequest { message_id: third.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(receipts.receipts.len(), 1);
    assert_eq!(receipts.receipts[0].user.id, taro.id.to_string());
    assert_eq!(receipts.unread_member_count, 0);

    // A message of another conversation is not a position in this one.
    let (other, friend) = ctx.friends("other", "friend").await;
    let elsewhere = ctx.direct(&other, &friend).await;
    let foreign = ctx.text(&other, &elsewhere.id, "別の話").await;
    assert_eq!(ctx.reason("Conversation", "MarkRead", &taro, &up_to(&foreign)).await, "MESSAGE_NOT_FOUND");
}

#[tokio::test]
async fn a_conversation_marked_as_unread_counts_once_until_it_is_read() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &conversation.id, "あとで返事ちょうだい").await;
    let read = ctx.mark_read(&taro, &conversation.id).await;

    let mut hanako_events = ctx.listen(&hanako).await;
    let mut taro_events = ctx.listen(&taro).await;
    let marked = ctx.set_marked_unread(&taro, &conversation.id, true).await;
    assert!(marked.marked_unread && marked.version > read.state.version);
    assert_eq!((marked.unread_count, marked.read_seq), (0, message.seq), "the read cursor stays");
    let unread = ctx.unread(&taro).await;
    assert_eq!((unread.badge, unread.unread_conversations), (1, 1));
    let row = ctx.list(&taro, ConversationFilter::CONVERSATION_FILTER_INBOX).await.conversations.remove(0);
    assert_eq!((row.viewer.marked_unread, row.viewer.version), (true, marked.version));

    // The reader's other devices follow; the other person gets nothing, and what they knew stands.
    let events = ctx.events(&mut taro_events).await;
    assert!(matches!(events.as_slice(), [Push::ReadState(changed)] if *changed.state == marked), "{events:?}");
    assert!(ctx.events(&mut hanako_events).await.is_empty());
    assert_eq!(ctx.message(&hanako, &message.id).await.read_count, 1, "a receipt is not taken back");
    let screen = ctx.conversation(&hanako, &conversation.id).await;
    let cursor = screen.read_cursors.iter().find(|cursor| cursor.user_id == taro.id.to_string()).unwrap();
    assert_eq!(cursor.read_seq, message.seq);
    assert!(!screen.conversation.viewer.marked_unread);

    // Marked twice is marked once, and new messages count instead of the mark, not on top of it.
    assert_eq!(ctx.set_marked_unread(&taro, &conversation.id, true).await, marked);
    ctx.text(&hanako, &conversation.id, "ねえ").await;
    let second = ctx.text(&hanako, &conversation.id, "まだ？").await;
    assert_eq!(ctx.unread(&taro).await.badge, 2);

    // Reading takes it back, also where the cursor stands already; taking back the mark alone reads nothing.
    let back = ctx.set_marked_unread(&taro, &conversation.id, false).await;
    assert_eq!((back.marked_unread, back.unread_count, back.read_seq), (false, 2, message.seq));
    ctx.mark_read(&taro, &conversation.id).await;
    ctx.set_marked_unread(&taro, &conversation.id, true).await;
    let mut hanako_events = ctx.listen(&hanako).await;
    let again = ctx.mark_read(&taro, &conversation.id).await;
    assert_eq!((again.state.marked_unread, again.state.read_seq), (false, second.seq));
    assert!(ctx.events(&mut hanako_events).await.is_empty(), "nothing new was read");
    assert_eq!(ctx.unread(&taro).await.badge, 0);

    // So does answering, and hiding the conversation.
    ctx.set_marked_unread(&taro, &conversation.id, true).await;
    ctx.text(&taro, &conversation.id, "いま返す！").await;
    assert_eq!(ctx.unread(&taro).await.badge, 0);
    ctx.set_marked_unread(&taro, &conversation.id, true).await;
    let hide = HideConversationRequest { conversation_id: conversation.id.clone(), ..Default::default() };
    let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", &taro, &hide).await.unwrap();
    assert_eq!(ctx.unread(&taro).await.badge, 0);
    assert!(!ctx.conversation(&taro, &conversation.id).await.conversation.viewer.marked_unread);
}

#[tokio::test]
async fn an_unread_mark_counts_where_the_conversation_is_and_only_for_members() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &conversation.id, "メモ").await;
    ctx.set_marked_unread(&taro, &conversation.id, true).await;
    let set = |muted: Option<bool>, archived: Option<bool>| UpdatePreferencesRequest {
        conversation_id: conversation.id.clone(),
        muted,
        archived,
        ..Default::default()
    };
    let _: UpdatePreferencesResponse =
        ctx.call("Conversation", "UpdatePreferences", &taro, &set(Some(true), None)).await.unwrap();
    let unread = ctx.unread(&taro).await;
    assert_eq!((unread.badge, unread.unread_conversations), (0, 1), "muted: out of the badge, as its messages are");
    let _: UpdatePreferencesResponse =
        ctx.call("Conversation", "UpdatePreferences", &taro, &set(None, Some(true))).await.unwrap();
    let unread = ctx.unread(&taro).await;
    assert_eq!((unread.unread_conversations, unread.archived_unread), (0, 1));

    let mark =
        |id: &str| SetMarkedUnreadRequest { conversation_id: id.to_owned(), marked_unread: true, ..Default::default() };
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        ctx.reason("Conversation", "SetMarkedUnread", &outsider, &mark(&conversation.id)).await,
        "CONVERSATION_NOT_FOUND"
    );
    ctx.anonymous_reason("Conversation", "SetMarkedUnread", &mark(&conversation.id)).await;

    // A message request is waiting anyway; it has no mark.
    ctx.open_to_everyone(&taro).await;
    let request = ctx.direct(&outsider, &taro).await;
    assert_eq!(ctx.unread(&taro).await.pending_requests, 0, "nobody wrote yet: no list shows it");
    ctx.text(&outsider, &request.id, "はじめまして").await;
    assert_eq!(ctx.unread(&taro).await.pending_requests, 1);
    assert_eq!(ctx.reason("Conversation", "SetMarkedUnread", &taro, &mark(&request.id)).await, "REQUEST_PENDING");
}

/// Two devices of one account and a sender at once: whatever the order was, every state that was answered
/// is one the versions put in order, and the newest one is what is stored.
#[tokio::test]
async fn marking_and_reading_from_two_devices_at_once_agree_on_the_last_state() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let id = conversation.id.as_str();
    ctx.text(&hanako, id, "はじめ").await;
    ctx.mark_read(&taro, id).await; // each round starts with everything read
    for round in 0..8 {
        let mut devices = ctx.listen(&taro).await;
        let (marked, read, sent) = tokio::join!(
            ctx.set_marked_unread(&taro, id, true),
            ctx.mark_read(&taro, id),
            ctx.text(&hanako, id, "同時に"),
        );
        let read = read.state.as_option().unwrap().clone();
        let states = ctx.unread_states(&taro).await;
        let row = ctx.conversation(&taro, id).await.conversation;
        let newest = if marked.version > read.version { &marked } else { &read };
        assert_ne!(marked.version, read.version, "round {round}");
        assert_eq!(row.viewer.marked_unread, newest.marked_unread, "round {round}: the later one stands");

        // The count is what the cursor leaves, whichever came first: a message is never lost or counted twice.
        let left = i32::from(row.viewer.read_seq < sent.seq);
        assert_eq!(row.viewer.unread_count, left, "round {round}");
        assert_eq!(states.len(), usize::from(left > 0 || row.viewer.marked_unread), "round {round}");
        for state in [&marked, &read] {
            if state.last_seq >= sent.seq {
                assert_eq!(state.unread_count, i32::from(state.read_seq < sent.seq), "round {round}: {state:?}");
            }
        }

        // The other devices, keeping the highest version they are told, end where the server is.
        let told = ctx
            .events(&mut devices)
            .await
            .into_iter()
            .filter_map(|event| match event {
                Push::ReadState(changed) => changed.state.as_option().cloned(),
                _ => None,
            })
            .max_by_key(|state| state.version)
            .expect("a state was pushed");
        assert_eq!(told.marked_unread, row.viewer.marked_unread, "round {round}");
        ctx.mark_read(&taro, id).await;
    }
}

#[tokio::test]
async fn groups_count_readers() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 3).await;
    let message = ctx.text(&owner, &group.id, "集合！").await;
    assert_eq!(message.read_count, 0);
    ctx.mark_read(&members[0], &group.id).await;
    ctx.mark_read(&members[1], &group.id).await;

    assert_eq!(ctx.message(&owner, &message.id).await.read_count, 2);
    let receipts: ListReadReceiptsResponse = ctx
        .call(
            "Message",
            "ListReadReceipts",
            &owner,
            &ListReadReceiptsRequest { message_id: message.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let readers: Vec<&str> = receipts.receipts.iter().map(|receipt| receipt.user.id.as_str()).collect();
    assert_eq!(
        readers,
        vec![members[1].id.to_string().as_str(), members[0].id.to_string().as_str()],
        "most recent reader first"
    );
    assert_eq!(receipts.unread_member_count, 1);
    let outsider = ctx.app.user("outsider").await;
    let request = ListReadReceiptsRequest { message_id: message.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "ListReadReceipts", &outsider, &request).await, "MESSAGE_NOT_FOUND");
}

#[tokio::test]
async fn other_domains_can_ask_who_a_direct_conversation_is_between() {
    let ctx = start().await;
    let (taro, hana) = (ctx.app.user("taro").await, ctx.app.user("hana").await);
    let direct = ctx.chat.open_direct(taro.id, hana.id).await.unwrap();
    let pair = tokuly_chat::direct_members(&ctx.app.core, direct)
        .await
        .unwrap()
        .expect("a direct conversation has two people");
    assert!(pair == (taro.id, hana.id) || pair == (hana.id, taro.id));

    // Groups have no pair, and neither has a conversation that does not exist.
    let (group, _, _) = ctx.group_of("班", 2).await;
    assert_eq!(tokuly_chat::direct_members(&ctx.app.core, group.id.parse().unwrap()).await.unwrap(), None);
    assert_eq!(tokuly_chat::direct_members(&ctx.app.core, Uuid::now_v7()).await.unwrap(), None);
}

#[tokio::test]
async fn the_server_can_open_conversations_and_post_in_them() {
    let ctx = start().await;
    let (shop, customer) = (ctx.app.user("shop").await, ctx.app.user("customer").await);

    // No friendship and no privacy check: both simply have a conversation.
    let conversation_id = ctx.chat.open_direct(shop.id, customer.id).await.unwrap();
    assert_eq!(ctx.chat.open_direct(customer.id, shop.id).await.unwrap(), conversation_id, "one conversation per pair");
    let view = ctx.conversation(&customer, &conversation_id.to_string()).await;
    assert_eq!(view.conversation.viewer.request_state, RequestState::REQUEST_STATE_ACCEPTED);

    let mut customer_events = ctx.listen(&customer).await;
    let message_id = ctx.chat.post_text(conversation_id, shop.id, "ご購入ありがとうございます！").await.unwrap();
    let received = created_messages(&ctx.events(&mut customer_events).await);
    assert_eq!(received.len(), 1);
    assert_eq!(received[0].id, message_id.to_string());
    assert_eq!(received[0].sender.id(), shop.id.to_string());
    assert_eq!(ctx.notification_kinds(&customer).await, vec!["chat.message"]);
    assert_eq!(ctx.unread(&customer).await.badge, 1);

    // The sender must be a member, and there must be something to say.
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        ctx.chat.post_text(conversation_id, outsider.id, "hi").await.unwrap_err().reason,
        "CONVERSATION_NOT_FOUND"
    );
    assert_eq!(ctx.chat.post_text(conversation_id, shop.id, "   ").await.unwrap_err().reason, "MESSAGE_EMPTY");
    assert_eq!(ctx.chat.open_direct(shop.id, shop.id).await.unwrap_err().reason, "CANNOT_MESSAGE_SELF");
    assert_eq!(ctx.chat.open_direct(shop.id, Uuid::now_v7()).await.unwrap_err().reason, "USER_NOT_FOUND");

    // A request that was waiting is settled by the server's say-so.
    let stranger = ctx.app.user("stranger").await;
    ctx.open_to_everyone(&customer).await;
    let requested = ctx.direct(&stranger, &customer).await;
    assert_eq!(ctx.chat.open_direct(customer.id, stranger.id).await.unwrap().to_string(), requested.id);
    assert_eq!(
        ctx.conversation(&customer, &requested.id).await.conversation.viewer.request_state,
        RequestState::REQUEST_STATE_ACCEPTED
    );
}

#[tokio::test]
async fn who_came_later_has_not_read_what_was_said_before() {
    let ctx = start().await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let (riku, mio) = (ctx.app.user("riku").await, ctx.app.user("mio").await);
    ctx.befriend(&hana, &riku).await;
    let group = ctx.group(&hana, "Trip", &[&sora]).await;
    let before = ctx.text(&hana, &group.id, "before").await;
    ctx.mark_read(&sora, &group.id).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![riku.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &hana, &add).await.unwrap();
    let made: CreateGroupInviteResponse = ctx
        .call(
            "GroupInvite",
            "CreateGroupInvite",
            &hana,
            &CreateGroupInviteRequest { conversation_id: group.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let join = JoinGroupByInviteRequest { code: made.invite.code.clone(), ..Default::default() };
    let _: JoinGroupByInviteResponse = ctx.call("GroupInvite", "JoinGroupByInvite", &mio, &join).await.unwrap();

    let who_read = async |message: &Message| {
        let receipts: ListReadReceiptsResponse = ctx
            .call(
                "Message",
                "ListReadReceipts",
                &hana,
                &ListReadReceiptsRequest { message_id: message.id.clone(), ..Default::default() },
            )
            .await
            .unwrap();
        let mut readers: Vec<String> = receipts.receipts.iter().map(|receipt| receipt.user.id.clone()).collect();
        readers.sort();
        (ctx.message(&hana, &message.id).await.read_count, readers, receipts.unread_member_count)
    };
    let ids = |users: &[&tokuly_testkit::TestUser]| {
        let mut ids: Vec<String> = users.iter().map(|user| user.id.to_string()).collect();
        ids.sort();
        ids
    };
    assert_eq!(who_read(&before).await, (1, ids(&[&sora]), 0), "nor do they have it still to read");

    // What is said from then on is said to them, and the others hear since when they are there.
    let after = ctx.text(&hana, &group.id, "after").await;
    assert_eq!(who_read(&after).await, (0, vec![], 3));
    let mut hana_events = ctx.listen(&hana).await;
    ctx.mark_read(&riku, &group.id).await;
    ctx.text(&mio, &group.id, "hello").await;
    let events = ctx.events(&mut hana_events).await;
    let told: Vec<i64> = [&riku, &mio]
        .iter()
        .filter_map(|user| {
            events.iter().find_map(|event| match event {
                Push::ReadReceipt(read) if read.user_id == user.id.to_string() => Some(read.joined_seq),
                _ => None,
            })
        })
        .collect();
    assert_eq!(told.len(), 2, "{events:?}");
    let cursors = ctx.conversation(&hana, &group.id).await.read_cursors;
    for (user, joined_seq) in [&riku, &mio].iter().zip(told) {
        let cursor = cursors.iter().find(|cursor| cursor.user_id == user.id.to_string()).unwrap();
        assert_eq!(cursor.joined_seq, joined_seq);
        assert!(before.seq <= joined_seq && joined_seq < after.seq);
    }
    assert_eq!(who_read(&after).await, (2, ids(&[&riku, &mio]), 1));
    assert_eq!(who_read(&before).await, (1, ids(&[&sora]), 0));

    // Whoever clears the history has read it all the same.
    let hide = HideConversationRequest { conversation_id: group.id.clone(), clear_history: true, ..Default::default() };
    let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", &sora, &hide).await.unwrap();
    assert_eq!(who_read(&before).await, (1, ids(&[&sora]), 0), "clearing it is nobody else's to notice");
}
