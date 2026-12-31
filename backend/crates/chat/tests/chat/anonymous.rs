//! Anonymous groups: members are personas to each other, wherever something
//! about a member leaves the server. [`nothing_tells_who_a_persona_is`] walks
//! every RPC and event; the other tests hold what differs from a group.
use std::collections::{BTreeSet, HashSet};

use base64::{Engine as _, engine::general_purpose::URL_SAFE_NO_PAD};
use futures::future::join_all;
use serde_json::{Value, json};
use tokuly_core::{
    api_access,
    events::Event,
    presence::{ConversationPresenceSignal, TypingSignal},
    subject::Authorship,
};
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::SubjectType,
};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

use crate::common::{Ctx, SOON, Who as _, chat_events, client_id, created_messages, livekit_config, start, start_with};

const ANONYMOUS_REFUSAL: &str = "NOT_IN_ANONYMOUS_GROUP";

/// An anonymous group with its link.
struct Group {
    id: String,
    code: String,
    invite_id: String,
}

impl Ctx {
    async fn json(&self, service: &str, method: &str, user: &TestUser, request: Value) -> Value {
        match self.call::<_, Value>(service, method, user, &request).await {
            Ok(answer) => answer,
            Err(error) => panic!("{service}/{method}: {error:?}"),
        }
    }

    async fn anonymous_group(&self, owner: &TestUser) -> Group {
        let made =
            self.json("Conversation", "CreateGroup", owner, json!({ "name": "なやみ相談", "anonymous": true })).await;
        let id = made["conversation"]["id"].as_str().expect("id").to_owned();
        let invite = self.json("GroupInvite", "CreateGroupInvite", owner, json!({ "conversationId": id })).await;
        let text = |key: &str| invite["invite"][key].as_str().expect(key).to_owned();
        Group { code: text("code"), invite_id: text("id"), id }
    }

    async fn come_in(&self, user: &TestUser, group: &Group) {
        self.json("GroupInvite", "JoinGroupByInvite", user, json!({ "code": group.code })).await;
    }

    async fn set(&self, manager: &TestUser, group: &Group, mut change: Value) {
        change["conversationId"] = json!(group.id);
        self.json("Conversation", "UpdateGroup", manager, change).await;
    }

    /// Who `user` is there, as they are told themselves.
    async fn persona(&self, user: &TestUser, group: &Group) -> Persona {
        let shown = self.conversation(user, &group.id).await;
        let own = &shown.conversation.viewer.persona_id;
        shown.personas.iter().find(|persona| persona.id == *own).expect("their own look").clone()
    }

    /// Posts `content` as the group itself.
    async fn as_group(&self, user: &TestUser, group: &Group, content: Value) -> Value {
        let mut request = json!({ "conversationId": group.id, "clientId": client_id(), "asGroup": true });
        for (key, value) in content.as_object().expect("fields") {
            request[key] = value.clone();
        }
        self.json("Message", "SendMessage", user, request).await["message"].clone()
    }

    async fn renamed(&self, user: &TestUser, group: &Group, name: &str) -> String {
        let request = json!({ "conversationId": group.id, "name": name });
        match self.call::<_, Value>("Conversation", "UpdatePersona", user, &request).await {
            Ok(_) => String::new(),
            Err(error) => error.reason,
        }
    }

    /// `user` opens the conversation and types.
    async fn is_there(&self, user: &TestUser, group: &Group) {
        let conversation_id = group.id.parse().unwrap();
        let opened = ConversationPresenceSignal { user_id: user.id, conversation_id, present: true };
        self.chat.handle_conversation_presence(opened).await.expect("presence");
        let typing = TypingSignal { user_id: user.id, conversation_id, typing: true };
        self.chat.handle_typing(typing).await.expect("typing");
    }

    async fn refusal(&self, service: &str, method: &str, user: &TestUser, request: Value) -> String {
        self.reason(service, method, user, &request).await
    }

    /// Gives an account the kind of picture a profile has.
    async fn picture(&self, user: &TestUser) -> String {
        let address = format!("https://media.test/avatar-{}", Uuid::new_v4().simple());
        sqlx::query("UPDATE users SET avatar = jsonb_build_object('url', $2::text) WHERE id = $1")
            .bind(user.id)
            .bind(&address)
            .execute(&self.app.core.db)
            .await
            .expect("set a picture");
        address
    }
}

/// What would tell that an account is somebody in the group.
struct Known {
    who: &'static str,
    id: Uuid,
    values: Vec<String>,
}

impl Known {
    async fn of(ctx: &Ctx, who: &'static str, user: &TestUser) -> Self {
        let id = user.id;
        let values = vec![
            id.to_string(),
            id.simple().to_string(),
            user.handle.to_lowercase(),
            who.to_lowercase(),
            ctx.picture(user).await.to_lowercase(),
        ];
        Self { who, id, values }
    }
}

/// Everything readable in an answer: its own text, and what the client could
/// read out of opaque strings (cursors are encoded, not encrypted).
fn readable(value: &Value) -> String {
    fn collect(value: &Value, into: &mut String) {
        match value {
            Value::String(text) => {
                for decoded in [URL_SAFE_NO_PAD.decode(text)].into_iter().flatten() {
                    into.push('\n');
                    into.push_str(&String::from_utf8_lossy(&decoded));
                }
            }
            Value::Array(items) => items.iter().for_each(|item| collect(item, into)),
            Value::Object(fields) => fields.values().for_each(|field| collect(field, into)),
            _ => {}
        }
    }
    let mut text = value.to_string();
    collect(value, &mut text);
    text.to_lowercase()
}

/// Fails when `value`, told to `viewer`, says who somebody else is.
fn assert_unnamed(place: &str, viewer: &TestUser, value: &Value, people: &[Known]) {
    let text = readable(value);
    for known in people.iter().filter(|known| known.id != viewer.id) {
        for told in &known.values {
            assert!(
                !text.contains(told.as_str()),
                "{place} tells {} of {} ({told}): {value}",
                viewer.handle,
                known.who
            );
        }
    }
    assert_looks_beside(place, value);
}

/// Nobody is an account there, and whoever is named by a persona's ID is
/// named by nothing else: how they look is beside it, once.
fn assert_looks_beside(place: &str, value: &Value) {
    fn walk(place: &str, value: &Value, named: &mut BTreeSet<String>, looks: &mut Vec<String>) {
        match value {
            Value::Object(fields) => {
                assert!(!fields.contains_key("account"), "{place} names an account: {value}");
                for (key, field) in fields {
                    match (key.as_str(), field) {
                        ("personaId" | "senderId", Value::String(id)) => {
                            named.insert(id.clone());
                        }
                        ("personas", Value::Array(told)) => {
                            looks.extend(told.iter().map(|look| look["id"].as_str().expect("an ID").to_owned()));
                        }
                        _ => walk(place, field, named, looks),
                    }
                }
            }
            Value::Array(items) => items.iter().for_each(|item| walk(place, item, named, looks)),
            _ => {}
        }
    }
    let (mut named, mut looks) = (BTreeSet::new(), Vec::new());
    walk(place, value, &mut named, &mut looks);
    let told: BTreeSet<String> = looks.iter().cloned().collect();
    assert_eq!(told.len(), looks.len(), "{place} says a look twice: {value}");
    let missing: Vec<&String> = named.difference(&told).collect();
    assert!(missing.is_empty(), "{place} does not say how {missing:?} look: {value}");
}

/// What was posted as the group says nowhere which persona posted it.
fn assert_unsigned(place: &str, value: &Value) {
    match value {
        Value::Object(fields) => {
            let signed = fields.get("asGroup") == Some(&json!(true)) && fields.contains_key("sender");
            assert!(!signed, "{place} tells who posted as the group: {value}");
            fields.values().for_each(|field| assert_unsigned(place, field));
        }
        Value::Array(items) => items.iter().for_each(|item| assert_unsigned(place, item)),
        _ => {}
    }
}

async fn heard(listener: &mut FrameListener) -> Vec<Push> {
    chat_events(listener.drain(SOON).await)
}

/// Every chat RPC, asked by a member about the group and what is in it. The
/// ones that take something away come last.
fn every_rpc(
    group: &Group,
    theirs: &str,
    own: &str,
    poll: &str,
    persona: &str,
) -> Vec<(&'static str, &'static str, Value)> {
    let conv = || json!({ "conversationId": group.id });
    let with = |more: Value| {
        let mut request = conv();
        for (key, value) in more.as_object().expect("fields") {
            request[key] = value.clone();
        }
        request
    };
    let message = json!({ "messageId": theirs });
    let nobody = Uuid::new_v4().to_string();
    let call = json!({ "callId": nobody });
    let pov = json!({ "requestId": nobody });
    let small = json!({ "limit": 1 });
    vec![
        ("Conversation", "GetCapabilities", json!({})),
        ("Conversation", "CreateGroup", json!({ "name": "べつの相談", "anonymous": true })),
        ("Conversation", "OpenDirect", json!({ "userId": persona })),
        ("Conversation", "GetConversation", conv()),
        ("Conversation", "ListConversations", json!({})),
        ("Conversation", "ListMembers", with(json!({ "page": small }))),
        ("Conversation", "ListMembers", conv()),
        ("Conversation", "AddMembers", with(json!({ "userIds": [persona] }))),
        ("Conversation", "SetMemberRole", with(json!({ "userId": persona, "role": "MEMBER_ROLE_ADMIN" }))),
        ("Conversation", "SetMemberRole", with(json!({ "userId": persona, "role": "MEMBER_ROLE_MEMBER" }))),
        ("Conversation", "SilenceMember", with(json!({ "userId": persona, "silenced": true }))),
        ("Conversation", "SilenceMember", with(json!({ "userId": persona }))),
        ("Conversation", "UpdateGroup", with(json!({ "name": "よるの相談" }))),
        ("Conversation", "SetDisappearing", with(json!({ "afterSeconds": 86400 }))),
        ("Conversation", "SetDisappearing", with(json!({ "afterSeconds": 0 }))),
        ("Conversation", "UpdatePersona", with(json!({ "color": 3 }))),
        ("Conversation", "GetPersonas", with(json!({ "personaIds": [persona, nobody] }))),
        ("Conversation", "UpdatePreferences", with(json!({ "pinned": true }))),
        ("Conversation", "RespondToRequest", with(json!({ "accept": true }))),
        ("Conversation", "WithdrawRequest", conv()),
        ("Conversation", "MarkRead", conv()),
        ("Conversation", "SetMarkedUnread", with(json!({ "markedUnread": true }))),
        ("Conversation", "GetUnreadCounts", json!({})),
        (
            "Message",
            "SendMessage",
            with(json!({ "clientId": client_id(), "text": "うんうん", "replyToMessageId": theirs })),
        ),
        ("Message", "SendHello", json!({ "userId": persona })),
        ("Message", "EditMessage", json!({ "messageId": own, "text": "なおした" })),
        ("Message", "GetMessage", message.clone()),
        ("Message", "ListMessages", conv()),
        ("Message", "SearchMessages", with(json!({ "query": "ねむれない" }))),
        ("Message", "SearchAllMessages", json!({ "query": "ねむれない" })),
        (
            "Message",
            "ForwardMessages",
            json!({ "messageIds": [theirs], "conversationIds": [group.id], "clientId": client_id() }),
        ),
        ("Message", "OpenViewOnce", json!({ "messageId": theirs, "viewId": client_id() })),
        ("Message", "ReportScreenshot", message.clone()),
        ("Message", "AddReaction", json!({ "messageId": theirs, "emoji": "👍" })),
        ("Message", "ListReactions", json!({ "messageId": theirs, "page": small })),
        ("Message", "ListReactions", message.clone()),
        ("Message", "RemoveReaction", json!({ "messageId": theirs, "emoji": "👍" })),
        ("Message", "VotePoll", json!({ "messageId": poll, "choices": [0] })),
        ("Message", "ClosePoll", json!({ "messageId": poll })),
        ("Message", "PinMessage", message.clone()),
        ("Message", "ListPinnedMessages", conv()),
        ("Message", "UnpinMessage", message.clone()),
        ("Message", "ListReadReceipts", json!({ "messageId": own })),
        ("Message", "ListReadReceipts", message.clone()),
        ("Message", "ListSharedMedia", with(json!({ "filter": "SHARED_MEDIA_FILTER_VISUAL" }))),
        ("Message", "ListSharedMedia", with(json!({ "filter": "SHARED_MEDIA_FILTER_FILES" }))),
        ("Pov", "RequestPov", conv()),
        ("Pov", "AnswerPov", json!({ "requestId": nobody, "clientId": client_id() })),
        ("Pov", "DeclinePov", pov.clone()),
        ("Pov", "CancelPov", pov.clone()),
        ("Pov", "SavePov", pov),
        ("Call", "StartCall", conv()),
        ("Call", "JoinCall", call.clone()),
        ("Call", "DeclineCall", call.clone()),
        ("Call", "LeaveCall", call.clone()),
        ("Call", "GetCall", call),
        ("Call", "ListCalls", json!({})),
        ("Assist", "RewriteDraft", json!({ "text": "ねむい" })),
        ("Assist", "SuggestReplies", conv()),
        ("Assist", "TranslateMessage", json!({ "messageId": theirs, "targetLanguage": "en" })),
        ("Assist", "GetAssistSettings", json!({})),
        ("Assist", "ChooseAssistProvider", json!({})),
        ("Assist", "SetOwnApiKey", json!({})),
        ("Assist", "RemoveOwnApiKey", json!({})),
        ("Assist", "SetAiMessageConsent", json!({ "allow": true })),
        ("Assist", "PutOffAiMessageQuestion", conv()),
        ("Assist", "OpenBotConversation", json!({})),
        ("Assist", "SetBotEnabled", json!({})),
        ("Assist", "SetBotToolAllowed", json!({})),
        ("Assist", "StopBotAnswer", json!({ "messageId": theirs })),
        ("Assist", "SummarizeUnread", conv()),
        ("Assist", "GetBotInstructions", conv()),
        ("Assist", "SetBotInstructions", with(json!({ "text": "やさしく" }))),
        ("Assist", "ListBotMemories", json!({})),
        ("Assist", "AddBotMemory", json!({ "text": "犬が好き" })),
        ("Assist", "EditBotMemory", json!({ "memoryId": nobody, "text": "犬が好き" })),
        ("Assist", "DeleteBotMemory", json!({ "memoryId": nobody })),
        ("Assist", "DeleteAllBotMemories", json!({})),
        ("AssistAdmin", "GetAssistInstance", json!({})),
        ("AssistAdmin", "UpdateAssistProvider", json!({})),
        ("AssistAdmin", "SetDefaultAssistProvider", json!({})),
        ("SecretTalk", "StartSecretTalk", json!({ "userId": persona })),
        ("SecretTalk", "StartSecretGroup", json!({ "memberIds": [persona, nobody] })),
        ("SecretTalk", "RegisterDevice", json!({})),
        ("SecretTalk", "ListDevices", json!({})),
        ("SecretTalk", "UploadKeyPackages", json!({})),
        ("SecretTalk", "GetGroup", conv()),
        ("SecretTalk", "ListDeviceKeys", with(json!({ "deviceIds": [nobody] }))),
        ("SecretTalk", "ClaimKeyPackages", with(json!({ "deviceId": nobody, "deviceIds": [nobody] }))),
        ("SecretTalk", "Commit", conv()),
        ("SecretTalk", "ReportEpoch", conv()),
        ("SecretTalk", "ListCommits", conv()),
        ("SecretTalk", "ListWelcomes", json!({})),
        ("SecretTalk", "DeleteWelcome", json!({})),
        ("SecretTalk", "SendEncrypted", conv()),
        ("SecretTalk", "GetEncryptedAttachments", json!({ "messageId": own })),
        ("SecretTalk", "ListUnsent", json!({})),
        ("GroupInvite", "CreateGroupInvite", conv()),
        ("GroupInvite", "ListGroupInvites", conv()),
        ("GroupInvite", "ListGroupInviteUses", with(json!({ "inviteId": group.invite_id }))),
        ("GroupInvite", "PreviewGroupInvite", json!({ "code": group.code })),
        ("GroupInvite", "JoinGroupByInvite", json!({ "code": group.code })),
        ("GroupInvite", "CancelGroupJoinRequest", json!({ "code": group.code })),
        ("GroupInvite", "ListGroupJoinRequests", conv()),
        ("GroupInvite", "RespondToGroupJoinRequest", with(json!({ "userId": persona, "approve": true }))),
        ("GroupInvite", "ListRemovedMembers", with(json!({ "page": small }))),
        ("GroupInvite", "ListRemovedMembers", conv()),
        ("GroupInvite", "ListGroupInvitations", json!({})),
        ("GroupInvite", "ListInvitedToGroup", conv()),
        ("GroupInvite", "RespondToGroupInvitation", with(json!({ "accept": true }))),
        ("GroupInvite", "WithdrawGroupInvitation", with(json!({ "userId": persona }))),
        ("Conversation", "RemoveMember", with(json!({ "userId": persona }))),
        ("GroupInvite", "AllowRemovedMember", with(json!({ "userId": persona }))),
        ("GroupInvite", "ResetGroupInvite", with(json!({ "inviteId": group.invite_id }))),
        ("GroupInvite", "RevokeGroupInvite", with(json!({ "inviteId": group.invite_id }))),
        ("Message", "DeleteMessage", json!({ "messageId": own })),
        ("Message", "DeleteMessage", message),
        ("Conversation", "CloseGroup", conv()),
        ("Conversation", "HideConversation", conv()),
        ("Conversation", "LeaveConversation", conv()),
    ]
}

#[tokio::test]
async fn nothing_tells_who_a_persona_is() {
    let ctx = start().await;
    let owner = ctx.app.user("Zz Ownerperson").await;
    let friend = ctx.app.user("Zz Friendperson").await;
    let stranger = ctx.app.user("Zz Strangerperson").await;
    let victim = ctx.app.user("Zz Victimperson").await;
    let removed = ctx.app.user("Zz Removedperson").await;
    let waiting = ctx.app.user("Zz Waitingperson").await;
    ctx.befriend(&owner, &friend).await;
    ctx.befriend(&friend, &stranger).await;
    let members = [&owner, &friend, &stranger, &victim, &removed, &waiting];
    let names = [
        "Zz Ownerperson",
        "Zz Friendperson",
        "Zz Strangerperson",
        "Zz Victimperson",
        "Zz Removedperson",
        "Zz Waitingperson",
    ];
    let mut people = Vec::new();
    for (who, user) in names.into_iter().zip(members) {
        people.push(Known::of(&ctx, who, user).await);
    }

    let group = ctx.anonymous_group(&owner).await;
    let mut ears = Vec::new();
    for member in members {
        ears.push((member, ctx.listen(member).await));
    }
    for member in [&friend, &stranger, &victim, &removed] {
        ctx.come_in(member, &group).await;
    }

    // Something of every kind by everybody.
    let mut said = Vec::new();
    for member in [&owner, &friend, &stranger, &victim, &removed] {
        let called = ctx.persona(&friend, &group).await.name;
        let words = json!({
            "conversationId": group.id, "clientId": client_id(),
            "text": format!("ねむれない @{called} @all https://example.test/a"),
        });
        let sent = ctx.json("Message", "SendMessage", member, words).await;
        let id = sent["message"]["id"].as_str().unwrap().to_owned();
        let photo = json!({
            "conversationId": group.id, "clientId": client_id(), "replyToMessageId": id,
            "attachmentAssetIds": [ctx.photo(member).await],
        });
        ctx.json("Message", "SendMessage", member, photo).await;
        let stamp = json!({ "conversationId": group.id, "clientId": client_id(), "stampId": ctx.stamp(member).await });
        ctx.json("Message", "SendMessage", member, stamp).await;
        ctx.is_there(member, &group).await;
        ctx.mark_read(member, &group.id).await;
        said.push(id);
    }
    for id in &said {
        for member in [&owner, &friend, &stranger, &victim] {
            ctx.json("Message", "AddReaction", member, json!({ "messageId": id, "emoji": "🔥" })).await;
        }
    }
    ctx.json("Message", "PinMessage", &friend, json!({ "messageId": said[2] })).await;
    let asked = json!({
        "conversationId": group.id, "clientId": client_id(), "text": "ねむれる？",
        "poll": { "choices": ["はい", "いいえ"], "durationSeconds": 3600 },
    });
    let poll = ctx.json("Message", "SendMessage", &victim, asked).await["message"]["id"].as_str().unwrap().to_owned();
    ctx.json("Message", "VotePoll", &removed, json!({ "messageId": poll, "choices": [1] })).await;
    // And of the group itself, answered by somebody.
    let news = ctx.as_group(&owner, &group, json!({ "text": "ねむれない人へ" })).await;
    ctx.as_group(&owner, &group, json!({ "attachmentAssetIds": [ctx.photo(&owner).await] })).await;
    ctx.as_group(&owner, &group, json!({ "stampId": ctx.stamp(&owner).await })).await;
    let answer = json!({
        "conversationId": group.id, "clientId": client_id(), "text": "ねむれない", "replyToMessageId": news["id"],
    });
    ctx.json("Message", "SendMessage", &victim, answer).await;
    let gone = ctx.persona(&removed, &group).await.id;
    ctx.json("Conversation", "RemoveMember", &owner, json!({ "conversationId": group.id, "userId": gone })).await;
    ctx.set(&owner, &group, json!({ "joinApproval": true })).await;
    ctx.json("GroupInvite", "JoinGroupByInvite", &waiting, json!({ "code": group.code, "message": "いれてほしい" }))
        .await;

    // What other domains keep or are asked about these messages. Quest gives XP that friends see, and
    // a subject with an owner is kept from whoever is in a block with them.
    let kept: Vec<(Uuid, Option<Uuid>)> = sqlx::query_as(
        "SELECT sender_id, stamp_id FROM chat_messages WHERE conversation_id = $1::uuid AND stamp_id IS NOT NULL",
    )
    .bind(&group.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(kept.len(), 6);
    let subjects = &ctx.app.core.subjects;
    for (sender, stamp) in kept {
        let (kind, stamp) = (SubjectType::SUBJECT_TYPE_STAMP, stamp.unwrap().to_string());
        let asked = subjects.resolve(kind, &stamp, Some(waiting.id)).await.unwrap();
        assert!(asked.owner_id.is_nil(), "a stamp somebody made names them");
        assert_eq!(subjects.resolve(kind, &stamp, Some(sender)).await.unwrap().owner_id, sender);
        let reported = subjects.resolve_for_report(kind, &stamp, Some(waiting.id)).await.unwrap();
        assert!(reported.owner_id.is_nil(), "nor does a report about it");
    }
    ctx.app.flush_analytics().await;
    let events = &ctx.app.core.analytics.ch;
    let count = async |more: &str| -> u64 {
        let sql = format!("SELECT count() FROM events WHERE toString(user_id) = ? AND {more}");
        events.query(&sql).bind(friend.id.to_string()).fetch_one().await.unwrap()
    };
    let hidden = "(name = 'chat.message.send' AND JSONExtractBool(props, 'anonymous')) \
                  OR (name = 'stamp.send' AND JSONExtractString(props, 'context') = 'anonymous_chat')";
    assert_eq!(count(&format!("({hidden})")).await, 4, "three messages and the stamp among them");
    assert_eq!(count(&format!("name IN ('chat.message.send', 'stamp.send') AND NOT ({hidden})")).await, 0);
    let elsewhere = ctx.anonymous_group(&stranger).await.id;
    // A persona's words, and the group's.
    for original in [&json!(said[1]), &news["id"]] {
        let copied = json!({ "messageIds": [original], "conversationIds": [elsewhere], "clientId": client_id() });
        let copy = ctx.json("Message", "ForwardMessages", &stranger, copied).await["messages"][0].clone();
        assert!(copy.get("asGroup").is_none(), "a copy is what its forwarder says: {copy}");
        let author: Option<Uuid> =
            sqlx::query_scalar("SELECT forwarded_sender_id FROM chat_messages WHERE id = $1::uuid")
                .bind(copy["id"].as_str().unwrap())
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(author, None, "a copy that left the group has no known author");
    }

    // The list above is every RPC there is.
    let target = ctx.persona(&victim, &group).await.id;
    let walked: BTreeSet<String> = every_rpc(&group, &said[1], &said[0], &poll, &target)
        .iter()
        .map(|(service, method, _)| format!("tokuly.chat.v1.{service}Service/{method}"))
        .collect();
    let there: BTreeSet<String> = api_access::classified()
        .map(|(path, _)| path.trim_start_matches('/').to_owned())
        .filter(|path| path.starts_with("tokuly.chat.v1."))
        .collect();
    let different: Vec<&String> = walked.symmetric_difference(&there).collect();
    assert!(different.is_empty(), "the walk does not ask every chat RPC there is: {different:?}");

    // A plain member, then the owner, who may do everything.
    let mut answered = HashSet::new();
    for (viewer, own, theirs) in
        [(&stranger, &said[2], &said[1]), (&friend, &said[1], &said[0]), (&owner, &said[0], &said[3])]
    {
        for (service, method, request) in every_rpc(&group, theirs, own, &poll, &target) {
            let place = format!("{service}/{method}");
            let answer = match ctx.call::<_, Value>(service, method, viewer, &request).await {
                Ok(answer) => {
                    answered.insert(place.clone());
                    answer
                }
                Err(error) => {
                    json!({ "refused": format!("{error:?}") })
                }
            };
            assert_unnamed(&place, viewer, &answer, &people);
            if viewer.id != owner.id {
                assert_unsigned(&place, &answer);
            }
        }
    }
    // The walk means something only where the answers have somebody in them.
    for place in [
        "Conversation/GetConversation",
        "Conversation/ListConversations",
        "Conversation/ListMembers",
        "Conversation/SetMemberRole",
        "Conversation/RemoveMember",
        "Conversation/SilenceMember",
        "Conversation/UpdatePersona",
        "Conversation/GetPersonas",
        "Message/SendMessage",
        "Message/GetMessage",
        "Message/ListMessages",
        "Message/SearchMessages",
        "Message/SearchAllMessages",
        "Message/ForwardMessages",
        "Message/ListReactions",
        "Message/VotePoll",
        "Message/ClosePoll",
        "Message/ListPinnedMessages",
        "Message/ListReadReceipts",
        "Message/ListSharedMedia",
        "GroupInvite/ListGroupInvites",
        "GroupInvite/PreviewGroupInvite",
        "GroupInvite/ListGroupJoinRequests",
        "GroupInvite/ListRemovedMembers",
    ] {
        assert!(answered.contains(place), "{place} was refused to everybody");
    }

    // What everybody was told while it happened: events, and what is pushed.
    let mut kinds = HashSet::new();
    for (member, ear) in &mut ears {
        for frame in ear.drain(SOON).await {
            let told = json!({ "topic": frame.topic, "event": frame.event::<ChatEvent>() });
            for event in chat_events(vec![frame]) {
                assert!(!matches!(event, Push::Presence(_)), "nobody is told who is there");
                kinds.insert(std::mem::discriminant(&event));
            }
            assert_unnamed("an event", member, &told, &people);
            if member.id != owner.id {
                assert_unsigned("an event", &told);
            }
        }
        for request in ctx.notifications(member).await {
            assert!(request.actor_id.is_none() || request.actor_unnamed, "{} names its actor", request.kind);
            assert!(request.call.is_none(), "nobody rings an anonymous group");
            let mut told = serde_json::to_value(&request).unwrap();
            for internal in ["user_id", "actor_id"] {
                told.as_object_mut().unwrap().remove(internal);
            }
            assert_unnamed(&request.kind, member, &told, &people);
        }
    }
    assert!(kinds.len() >= 7, "messages, changes, reactions, reading, typing, the conversation and its end");
}

#[tokio::test]
async fn a_persona_is_random_unique_there_and_kept() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let (group, other) = (ctx.anonymous_group(&owner).await, ctx.anonymous_group(&owner).await);
    ctx.come_in(&member, &group).await;
    ctx.come_in(&member, &other).await;
    let (first, elsewhere) = (ctx.persona(&member, &group).await, ctx.persona(&member, &other).await);
    assert_ne!(first.id, elsewhere.id, "two groups have two personas");
    // Not an ID that carries when it was made.
    assert_eq!(first.id.parse::<Uuid>().unwrap().get_version_num(), 4);
    assert!(!first.name.is_empty() && !first.emoji.is_empty());

    // Chosen by the member, alike names being one name, and told to the others.
    let mut ear = ctx.listen(&owner).await;
    assert_eq!(ctx.renamed(&member, &group, "ﾈｺ").await, "");
    assert!(heard(&mut ear).await.iter().any(|event| matches!(event, Push::PersonaChanged(_))));
    assert_eq!(ctx.renamed(&owner, &group, "ネコ").await, "PERSONA_NAME_TAKEN");
    assert_eq!(ctx.renamed(&owner, &other, "ネコ").await, "", "another group has names of its own");
    for bad in ["", "a b", "a@b", "all", "ALL", "ね\u{200b}こ", &"あ".repeat(21)] {
        assert_eq!(ctx.renamed(&owner, &group, bad).await, "PERSONA_NAME_INVALID", "{bad:?}");
    }
    let look = |emoji: &str, color: i32| json!({ "conversationId": group.id, "emoji": emoji, "color": color });
    assert_eq!(ctx.refusal("Conversation", "UpdatePersona", &owner, look("ab", 1)).await, "EMOJI_INVALID");
    assert_eq!(ctx.refusal("Conversation", "UpdatePersona", &owner, look("🐧", 12)).await, "PERSONA_COLOR_INVALID");

    // Gone and back, they are who they were; meanwhile nobody takes the name.
    let line = ctx.text(&member, &group.id, "またね").await;
    ctx.json("Conversation", "LeaveConversation", &member, json!({ "conversationId": group.id })).await;
    assert_eq!(ctx.message(&owner, &line.id).await.sender.id(), first.id, "what they said stays theirs");
    assert_eq!(ctx.renamed(&owner, &group, "ネコ").await, "PERSONA_NAME_TAKEN");
    ctx.come_in(&member, &group).await;
    let back = ctx.persona(&member, &group).await;
    assert_eq!((back.id, back.name.as_str()), (first.id, "ﾈｺ"));

    let ordinary = ctx.group(&owner, "ふつう", &[&member]).await;
    let request = json!({ "conversationId": ordinary.id, "name": "ネコ" });
    assert_eq!(ctx.refusal("Conversation", "UpdatePersona", &member, request).await, "NOT_ANONYMOUS_GROUP");
    let shown = ctx.conversation(&member, &ordinary.id).await;
    assert!(shown.conversation.viewer.persona_id.is_empty() && shown.personas.is_empty());
}

#[tokio::test]
async fn people_who_join_together_get_different_names() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let group = ctx.anonymous_group(&owner).await;
    let mut crowd = Vec::new();
    for index in 0..12 {
        crowd.push(ctx.app.user(&format!("crowd{index}")).await);
    }
    join_all(crowd.iter().map(|user| ctx.come_in(user, &group))).await;
    let personas = join_all(crowd.iter().map(|user| ctx.persona(user, &group))).await;
    let names: HashSet<String> = personas.iter().map(|persona| persona.name.clone()).collect();
    assert_eq!(names.len(), crowd.len());

    // Two want one name at the same time: one has it.
    let (a, b) = tokio::join!(ctx.renamed(&crowd[0], &group, "ぬし"), ctx.renamed(&crowd[1], &group, "ぬし"));
    let mut both = [a, b];
    both.sort();
    assert_eq!(both, ["", "PERSONA_NAME_TAKEN"]);
}

#[tokio::test]
async fn a_block_changes_nothing_there() {
    let ctx = start().await;
    let (owner, blocker, blocked) =
        (ctx.app.user("owner").await, ctx.app.user("blocker").await, ctx.app.user("blocked").await);
    ctx.block(&blocker, &blocked).await;
    ctx.block(&owner, &blocked).await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&blocker, &group).await;
    // Not even a block with the owner: a refused link would say who made it.
    ctx.come_in(&blocked, &group).await;

    let mut ear = ctx.listen(&blocker).await;
    let line = ctx.text(&blocked, &group.id, "こんばんは").await;
    ctx.is_there(&blocked, &group).await;
    let mine = ctx.text(&blocker, &group.id, "はじめまして").await;
    ctx.json("Message", "AddReaction", &blocked, json!({ "messageId": mine.id, "emoji": "🎉" })).await;
    let events = heard(&mut ear).await;
    assert!(events.iter().any(|event| matches!(event, Push::Typing(_))));
    assert_eq!(created_messages(&events).len(), 2);
    let kinds = ctx.notification_kinds(&blocker).await;
    assert_eq!(kinds, ["chat.message", "chat.reaction"], "as from anybody");

    // The card of a link to the message is held back from nobody. A report names nobody either:
    // a case about it asks for the account.
    let (subjects, kind) = (&ctx.app.core.subjects, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE);
    let card = subjects.resolve(kind, &line.id, Some(blocker.id)).await.unwrap();
    assert!(card.owner_id.is_nil());
    let report = subjects.resolve_for_report(kind, &line.id, Some(blocker.id)).await.unwrap();
    assert!(report.owner_id.is_nil());
    assert_eq!(
        ctx.chat.authorship_for_moderation(line.id.parse().unwrap()).await.unwrap(),
        Authorship::hidden(Some(blocked.id))
    );
    let own = subjects.resolve_for_report(kind, &line.id, Some(blocked.id)).await.unwrap();
    assert_eq!(own.owner_id, blocked.id, "nobody reports themselves");
}

#[tokio::test]
async fn a_reaction_is_not_told_from_the_one_in_a_direct_talk() {
    let ctx = start().await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&friend, &group).await;
    let direct = ctx.direct(&owner, &friend).await;
    let (open, hidden) = (ctx.text(&owner, &direct.id, "ひとつ").await, ctx.text(&owner, &group.id, "ふたつ").await);
    for message in [&open, &hidden] {
        ctx.json("Message", "AddReaction", &friend, json!({ "messageId": message.id, "emoji": "🎉" })).await;
    }
    let reactions = ctx.notification_kinds(&owner).await.into_iter().filter(|kind| kind == "chat.reaction").count();
    assert_eq!(reactions, 2, "the second not kept quiet because the same account reacted just now");

    // Forwarded to both at once, the copies have nothing in common.
    let request = json!({ "messageIds": [open.id], "conversationIds": [group.id, direct.id], "clientId": client_id() });
    ctx.json("Message", "ForwardMessages", &friend, request).await;
    let copy = |messages: Vec<Message>| messages.last().expect("a copy").client_id.clone();
    let (there, here) = (copy(ctx.latest(&owner, &group.id).await), copy(ctx.latest(&owner, &direct.id).await));
    assert_ne!(there, here);
}

/// A new look reaches every copy of the persona; but where members are hidden,
/// not who has seen nothing of it.
#[tokio::test]
async fn a_new_look_is_told_to_who_knows_the_persona() {
    let ctx = start().await;
    let (owner, member) = (ctx.app.user("owner").await, ctx.app.user("member").await);
    let (other, late) = (ctx.app.user("other").await, ctx.app.user("late").await);
    let group = ctx.anonymous_group(&owner).await;
    for user in [&member, &other] {
        ctx.come_in(user, &group).await;
    }
    let told = async |name: &str, to: &[&TestUser]| {
        let mut ears = Vec::new();
        for user in to {
            ears.push(ctx.listen(user).await);
        }
        assert_eq!(ctx.renamed(&member, &group, name).await, "");
        let mut names = Vec::new();
        for ear in &mut ears {
            let events = heard(ear).await;
            names.push(events.iter().find_map(|event| match event {
                Push::PersonaChanged(changed) => Some((**changed).clone().persona.into_option().expect("whose look")),
                _ => None,
            }));
        }
        names
    };
    let before = ctx.persona(&member, &group).await;
    for look in told("ネコ", &[&owner, &other, &member]).await {
        let look = look.expect("everybody is told, the person's other devices too");
        assert_eq!((look.id.as_str(), look.name.as_str()), (before.id.as_str(), "ネコ"));
        assert_eq!(look.version, before.version + 1);
    }

    ctx.set(&owner, &group, json!({ "membersHidden": true })).await;
    let names = |looks: Vec<Option<Persona>>| -> Vec<Option<String>> {
        looks.into_iter().map(|look| look.map(|look| look.name)).collect()
    };
    let is = |name: &str| Some(name.to_owned());
    assert_eq!(names(told("イヌ", &[&owner, &member, &other]).await), [is("イヌ"), is("イヌ"), None]);
    // Something they reacted to, or wrote, is seen with their look; by who came after it, not.
    let line = ctx.text(&owner, &group.id, "いる？").await;
    ctx.json("Message", "AddReaction", &member, json!({ "messageId": line.id, "emoji": "👍" })).await;
    ctx.come_in(&late, &group).await;
    assert_eq!(names(told("トリ", &[&other, &late]).await), [is("トリ"), None]);
    ctx.text(&member, &group.id, "いるよ").await;
    assert_eq!(names(told("サル", &[&other, &late]).await), [is("サル"), is("サル")]);
}

/// Where members are hidden, whoever sees nothing of a persona hears nothing at all when it changes: an event
/// without content would say that somebody silent did it just now. A line that names them is something of theirs.
#[tokio::test]
async fn who_sees_nothing_of_a_persona_hears_nothing_of_its_new_look() {
    let ctx = start().await;
    let (owner, other) = (ctx.app.user("owner").await, ctx.app.user("other").await);
    let (pins, named) = (ctx.app.user("pins").await, ctx.app.user("named").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.set(&owner, &group, json!({ "membersHidden": true })).await;
    for user in [&other, &pins, &named] {
        ctx.come_in(user, &group).await;
    }
    let heard_of = async |who: &TestUser, name: &str| {
        let mut ear = ctx.listen(&other).await;
        assert_eq!(ctx.renamed(who, &group, name).await, "");
        heard(&mut ear).await
    };
    let is_told = |events: &[Push]| events.iter().any(|event| matches!(event, Push::PersonaChanged(_)));

    assert_eq!(heard_of(&pins, "ネコ").await, [], "never said a word");
    let line = ctx.as_group(&owner, &group, json!({ "text": "おしらせ" })).await;
    assert_eq!(heard_of(&owner, "カバ").await, [], "a new name would say who wrote for the group");

    ctx.json("Message", "PinMessage", &pins, json!({ "messageId": line["id"] })).await;
    assert!(is_told(&heard_of(&pins, "イヌ").await), "the line about the pin names them");

    assert_eq!(heard_of(&named, "トリ").await, []);
    ctx.text(&owner, &group.id, "@トリ いる？").await;
    assert!(is_told(&heard_of(&named, "サル").await), "they are mentioned");
}

/// What a client asks for after a reconnect is what it would have been pushed: the same people, and nothing about
/// anybody else, not even that they exist.
#[tokio::test]
async fn looks_are_answered_to_who_may_know_them() {
    let ctx = start().await;
    let (owner, member) = (ctx.app.user("owner").await, ctx.app.user("member").await);
    let (other, late) = (ctx.app.user("other").await, ctx.app.user("late").await);
    let (group, elsewhere) = (ctx.anonymous_group(&owner).await, ctx.anonymous_group(&owner).await);
    ctx.set(&owner, &group, json!({ "membersHidden": true })).await;
    for user in [&member, &other] {
        ctx.come_in(user, &group).await;
        ctx.come_in(user, &elsewhere).await;
    }
    ctx.come_in(&late, &elsewhere).await;
    let persona = ctx.persona(&member, &group).await;
    let there = ctx.persona(&member, &elsewhere).await;
    let nobody = Uuid::new_v4().to_string();
    let asked = async |viewer: &TestUser| -> Vec<Persona> {
        let request = GetPersonasRequest {
            conversation_id: group.id.clone(),
            persona_ids: vec![persona.id.clone(), there.id.clone(), nobody.clone(), member.id.to_string()],
            ..Default::default()
        };
        let answer: GetPersonasResponse =
            ctx.call("Conversation", "GetPersonas", viewer, &request).await.expect("an answer");
        answer.personas
    };

    // Somebody who never said a word is known to the managers and to themselves.
    assert_eq!(asked(&other).await, []);
    assert_eq!(asked(&owner).await, std::slice::from_ref(&persona));
    assert_eq!(asked(&member).await, std::slice::from_ref(&persona));

    // What they wrote before somebody came in tells that one nothing, and what they write after does.
    ctx.text(&member, &group.id, "いるよ").await;
    ctx.come_in(&late, &group).await;
    assert_eq!(asked(&other).await, std::slice::from_ref(&persona));
    assert_eq!(asked(&late).await, []);
    assert_eq!(ctx.renamed(&member, &group, "ネコ").await, "");
    let renamed = asked(&other).await;
    assert_eq!((renamed[0].name.as_str(), renamed[0].version), ("ネコ", persona.version + 1));
    ctx.text(&member, &group.id, "まだいるよ").await;
    assert_eq!(asked(&late).await, renamed);

    let ask = |id: &str, personas: Vec<String>| json!({ "conversationId": id, "personaIds": personas });
    let refused = async |who: &TestUser, request: Value| ctx.refusal("Conversation", "GetPersonas", who, request).await;
    let outside = ctx.app.user("outside").await;
    assert_eq!(refused(&outside, ask(&group.id, vec![persona.id.clone()])).await, "CONVERSATION_NOT_FOUND");
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&owner, &friend).await;
    let ordinary = ctx.group(&owner, "ふつう", &[&friend]).await;
    assert_eq!(refused(&owner, ask(&ordinary.id, vec![persona.id.clone()])).await, "NOT_ANONYMOUS_GROUP");
    assert_eq!(refused(&owner, ask(&group.id, vec!["x".into()])).await, "INVALID_ID");
    assert_eq!(refused(&owner, ask(&group.id, vec![nobody.clone(); 201])).await, "TOO_MANY_IDS");
}

/// Typing and reactions name a persona without a message that shows it: who may not know the persona is told that
/// somebody types, and not how they look; a reaction to what was said before they came is not theirs to hear of.
#[tokio::test]
async fn an_event_says_a_look_only_to_who_may_know_it() {
    let ctx = start().await;
    let (owner, quiet) = (ctx.app.user("owner").await, ctx.app.user("quiet").await);
    let late = ctx.app.user("late").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.set(&owner, &group, json!({ "membersHidden": true })).await;
    ctx.come_in(&quiet, &group).await;
    let line = ctx.text(&owner, &group.id, "いる？").await;
    ctx.come_in(&late, &group).await;
    let mut ears = [ctx.listen(&owner).await, ctx.listen(&late).await];
    ctx.is_there(&quiet, &group).await;
    ctx.json("Message", "AddReaction", &quiet, json!({ "messageId": line.id, "emoji": "👍" })).await;
    let look = ctx.persona(&quiet, &group).await;
    let mut told = Vec::new();
    for ear in &mut ears {
        let events = heard(ear).await;
        told.push(
            events
                .into_iter()
                .map(|event| match event {
                    Push::Typing(typing) => ("typing", typing.personas.clone()),
                    Push::ReactionChanged(reaction) => ("reaction", reaction.personas.clone()),
                    other => panic!("nothing else happened: {other:?}"),
                })
                .collect::<Vec<_>>(),
        );
    }
    assert_eq!(told[0], [("typing", vec![look.clone()]), ("reaction", vec![look])], "a manager");
    assert_eq!(told[1], [("typing", vec![])], "who came after what they reacted to");
}

/// The limit on new looks: past it the persona stays as it is, and nobody hears of the attempt.
#[tokio::test]
async fn a_refused_new_look_is_told_to_nobody() {
    let ctx = start().await;
    let (owner, member) = (ctx.app.user("owner").await, ctx.app.user("member").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let taken = ctx.persona(&owner, &group).await.name;
    let mut last = String::new();
    // Every attempt counts, the one refused for its name too.
    for n in 0..29 {
        last = format!("ネコ{n}");
        assert_eq!(ctx.renamed(&member, &group, &last).await, "");
    }
    let mut ear = ctx.listen(&owner).await;
    assert_eq!(ctx.renamed(&member, &group, &taken).await, "PERSONA_NAME_TAKEN");
    assert_eq!(ctx.renamed(&member, &group, "イヌ").await, "RATE_LIMITED");
    assert_eq!(heard(&mut ear).await, []);
    assert_eq!(ctx.persona(&member, &group).await.name, last);
}

#[tokio::test]
async fn who_was_removed_stays_out_under_any_name() {
    let ctx = start().await;
    let (owner, member) = (ctx.app.user("owner").await, ctx.app.user("member").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let persona = ctx.persona(&member, &group).await.id;
    let named = |id: String| json!({ "conversationId": group.id, "userId": id });

    // Knowing somebody's account finds nobody.
    assert_eq!(
        ctx.refusal("Conversation", "RemoveMember", &owner, named(member.id.to_string())).await,
        "MEMBER_NOT_FOUND"
    );
    ctx.json("Conversation", "RemoveMember", &owner, named(persona.clone())).await;
    let join = json!({ "code": group.code });
    assert_eq!(ctx.refusal("GroupInvite", "JoinGroupByInvite", &member, join.clone()).await, "REMOVED_FROM_GROUP");
    let again = ctx.json("GroupInvite", "CreateGroupInvite", &owner, json!({ "conversationId": group.id })).await;
    let second = json!({ "code": again["invite"]["code"] });
    assert_eq!(ctx.refusal("GroupInvite", "JoinGroupByInvite", &member, second).await, "REMOVED_FROM_GROUP");

    let listed = ctx.json("GroupInvite", "ListRemovedMembers", &owner, json!({ "conversationId": group.id })).await;
    assert_eq!(listed["members"][0]["user"]["personaId"], json!(persona));
    ctx.json("GroupInvite", "AllowRemovedMember", &owner, named(persona.clone())).await;
    ctx.come_in(&member, &group).await;
    assert_eq!(ctx.persona(&member, &group).await.id, persona);
}

#[tokio::test]
async fn a_manager_answers_a_persona_and_what_it_wrote() {
    let ctx = start().await;
    let (owner, asker) = (ctx.app.user("owner").await, ctx.app.user("asker").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.set(&owner, &group, json!({ "joinApproval": true })).await;
    let ask = json!({ "code": group.code, "message": "  2年のものです " });
    ctx.json("GroupInvite", "JoinGroupByInvite", &asker, ask).await;
    let long = json!({ "code": group.code, "message": "あ".repeat(201) });
    assert_eq!(ctx.refusal("GroupInvite", "JoinGroupByInvite", &asker, long).await, "TEXT_TOO_LONG");

    let waiting = ctx.json("GroupInvite", "ListGroupJoinRequests", &owner, json!({ "conversationId": group.id })).await;
    let request = &waiting["requests"][0];
    assert_eq!(request["message"], json!("2年のものです"));
    let persona = request["user"]["personaId"].as_str().unwrap().to_owned();
    let answer = |approve: bool| json!({ "conversationId": group.id, "userId": persona, "approve": approve });
    ctx.json("GroupInvite", "RespondToGroupJoinRequest", &owner, answer(false)).await;
    let kept: Vec<String> = sqlx::query_scalar("SELECT message FROM chat_join_requests WHERE user_id = $1")
        .bind(asker.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, [""], "a declined request keeps no words");

    let second = ctx.app.user("second").await;
    ctx.json("GroupInvite", "JoinGroupByInvite", &second, json!({ "code": group.code })).await;
    let waiting = ctx.json("GroupInvite", "ListGroupJoinRequests", &owner, json!({ "conversationId": group.id })).await;
    let id = waiting["requests"][0]["user"]["personaId"].clone();
    let approve = json!({ "conversationId": group.id, "userId": id, "approve": true });
    let answered = ctx.json("GroupInvite", "RespondToGroupJoinRequest", &owner, approve).await;
    assert_eq!(answered["member"]["user"]["personaId"], id);
    assert!(answered["member"].get("joinedAt").is_none() && answered["member"].get("addedById").is_none());
    assert_eq!(json!(ctx.persona(&second, &group).await.id), id);
}

#[tokio::test]
async fn a_link_is_the_groups_and_only_managers_make_one() {
    let ctx = start().await;
    let (owner, member, late) = (ctx.app.user("owner").await, ctx.app.user("member").await, ctx.app.user("late").await);
    let guest = ctx.app.user("guest").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let conv = json!({ "conversationId": group.id });
    assert_eq!(ctx.refusal("GroupInvite", "CreateGroupInvite", &member, conv.clone()).await, "NOT_ALLOWED");
    let everyone = json!({ "conversationId": group.id, "membersCanInvite": true });
    assert_eq!(ctx.refusal("Conversation", "UpdateGroup", &owner, everyone).await, ANONYMOUS_REFUSAL);
    let uses = json!({ "conversationId": group.id, "inviteId": group.invite_id });
    assert_eq!(ctx.refusal("GroupInvite", "ListGroupInviteUses", &owner, uses).await, ANONYMOUS_REFUSAL);
    let listed = ctx.json("GroupInvite", "ListGroupInvites", &owner, conv.clone()).await;
    assert!(listed["invites"][0].get("creator").is_none());
    // Somebody came by it. A link for one person would tell by any of these which persona is theirs.
    assert!(listed["invites"][0].get("useCount").is_none(), "{listed}");
    let once = json!({ "conversationId": group.id, "maxUses": 1 });
    assert_eq!(ctx.refusal("GroupInvite", "CreateGroupInvite", &owner, once).await, ANONYMOUS_REFUSAL);
    let second = ctx.json("GroupInvite", "CreateGroupInvite", &owner, conv.clone()).await["invite"].clone();
    ctx.json("GroupInvite", "JoinGroupByInvite", &guest, json!({ "code": second["code"] })).await;
    let ended = json!({ "conversationId": group.id, "inviteId": second["id"] });
    ctx.json("GroupInvite", "RevokeGroupInvite", &owner, ended).await;
    let listed = ctx.json("GroupInvite", "ListGroupInvites", &owner, conv.clone()).await;
    assert_eq!(listed["invites"].as_array().unwrap().len(), 1, "an ended link is not told to have been used");
    let seen: Value = ctx
        .app
        .call("tokuly.chat.v1.GroupInviteService/PreviewGroupInvite", None, &json!({ "code": group.code }))
        .await
        .unwrap();
    assert_eq!(seen["anonymous"], json!(true));

    // That a link stopped with somebody leaving would tell whose it was.
    ctx.json("Conversation", "LeaveConversation", &owner, conv).await;
    ctx.come_in(&late, &group).await;
}

#[tokio::test]
async fn what_would_show_somebody_is_refused() {
    let ctx = start_with(livekit_config()).await;
    let (owner, friend) = ctx.friends("owner", "friend").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&friend, &group).await;
    let theirs = ctx.text(&friend, &group.id, "やあ").await;
    let conv = json!({ "conversationId": group.id });
    let once = json!({
        "conversationId": group.id, "clientId": client_id(), "viewOnce": true, "attachmentAssetIds": [ctx.photo(&owner).await],
    });
    let brought = json!({ "conversationId": group.id, "userIds": [friend.id.to_string()] });
    let with = json!({ "name": "x", "anonymous": true, "memberIds": [friend.id.to_string()] });
    let agreed = json!({ "name": "127.0.0.1" });
    let translate = json!({ "messageId": theirs.id, "targetLanguage": "en", "agreedRecipient": agreed });
    let suggest = json!({ "conversationId": group.id, "agreedRecipient": agreed });
    for (service, method, request) in [
        ("Conversation", "CreateGroup", with),
        ("Conversation", "AddMembers", brought),
        ("Message", "SendMessage", once),
        ("Call", "StartCall", conv.clone()),
        ("Pov", "RequestPov", conv),
        ("Assist", "SuggestReplies", suggest),
        ("Assist", "TranslateMessage", translate),
    ] {
        assert_eq!(ctx.refusal(service, method, &owner, request).await, ANONYMOUS_REFUSAL, "{service}/{method}");
    }
}

#[tokio::test]
async fn a_name_mentions_a_persona_and_a_handle_nobody() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    assert_eq!(ctx.renamed(&member, &group, "ネコ").await, "");
    let persona = ctx.persona(&member, &group).await.id;

    let said = ctx.text(&owner, &group.id, "@ネコさん おはよう").await;
    assert_eq!(said.mentions.len(), 1);
    assert_eq!((said.mentions[0].user.id(), said.mentions[0].handle.as_str()), (persona.as_str(), "ネコ"));
    let kinds = ctx.notification_kinds(&member).await;
    assert_eq!(kinds.last().map(String::as_str), Some("chat.mention"));

    let said = ctx.text(&owner, &group.id, &format!("@{} いる？", member.handle)).await;
    assert!(said.mentions.is_empty(), "that it worked would say they are here");
}

#[tokio::test]
async fn reading_is_counted_and_not_told_by_whom() {
    let ctx = start().await;
    let (owner, a, b) = (ctx.app.user("owner").await, ctx.app.user("a").await, ctx.app.user("b").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&a, &group).await;
    ctx.come_in(&b, &group).await;
    let first = ctx.text(&owner, &group.id, "いち").await;
    let second = ctx.text(&owner, &group.id, "に").await;
    let mut ear = ctx.listen(&owner).await;
    ctx.mark_read(&a, &group.id).await;
    let events = heard(&mut ear).await;
    let read = events.iter().find_map(|event| match event {
        Push::ReadReceipt(read) => Some(read.clone()),
        _ => None,
    });
    let read = read.expect("the count moves live");
    assert!(read.user_id.is_empty() && !read.read_at.is_set());
    assert!(read.from_seq < first.seq && read.read_seq == second.seq);

    assert_eq!(ctx.message(&owner, &second.id).await.read_count, 1);
    let who = ctx.json("Message", "ListReadReceipts", &owner, json!({ "messageId": second.id })).await;
    assert_eq!((who.get("receipts"), &who["unreadMemberCount"]), (None, &json!(1)));
    let cursors = ctx.conversation(&owner, &group.id).await.read_cursors;
    assert_eq!(cursors.len(), 1, "their own alone");
    assert_eq!(cursors[0].user_id, ctx.persona(&owner, &group).await.id);
}

#[tokio::test]
async fn only_managers_post_and_the_members_are_a_number() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let own = ctx.text(&member, &group.id, "まえの").await;
    ctx.set(&owner, &group, json!({ "onlyManagersPost": true, "membersHidden": true })).await;

    let send = json!({ "conversationId": group.id, "clientId": client_id(), "text": "x" });
    let edit = json!({ "messageId": own.id, "text": "かえた" });
    for (method, request) in [
        ("SendMessage", send),
        ("EditMessage", edit),
        ("PinMessage", json!({ "messageId": own.id })),
        ("UnpinMessage", json!({ "messageId": own.id })),
    ] {
        assert_eq!(ctx.refusal("Message", method, &member, request).await, "ONLY_MANAGERS_POST", "{method}");
    }
    let news = ctx.text(&owner, &group.id, "おしらせ").await;
    // They still react, vote, and take back what they said.
    let poll = json!({ "choices": ["はい", "いいえ"], "durationSeconds": "3600" });
    let ask = |client_id: String| json!({ "conversationId": group.id, "clientId": client_id, "poll": poll });
    assert_eq!(ctx.refusal("Message", "SendMessage", &member, ask(client_id())).await, "ONLY_MANAGERS_POST");
    let asked = ctx.json("Message", "SendMessage", &owner, ask(client_id())).await;
    let vote = json!({ "messageId": asked["message"]["id"], "choices": [1] });
    assert_eq!(ctx.json("Message", "VotePoll", &member, vote).await["poll"]["voterCount"], json!("1"));
    ctx.json("Message", "AddReaction", &member, json!({ "messageId": news.id, "emoji": "👍" })).await;
    ctx.json("Message", "DeleteMessage", &member, json!({ "messageId": own.id })).await;

    let conv = json!({ "conversationId": group.id });
    assert_eq!(ctx.refusal("Conversation", "ListMembers", &member, conv.clone()).await, "MEMBERS_HIDDEN");
    let managers = ctx.json("Conversation", "ListMembers", &owner, conv).await;
    assert_eq!(managers["members"].as_array().map(Vec::len), Some(2));
    let seen = ctx.conversation(&member, &group.id).await.conversation;
    assert_eq!((seen.member_count, seen.members.len()), (2, 0));

    // Nobody is announced either.
    let before = ctx.latest(&owner, &group.id).await.len();
    let guest = ctx.app.user("guest").await;
    ctx.come_in(&guest, &group).await;
    ctx.json("Conversation", "LeaveConversation", &guest, json!({ "conversationId": group.id })).await;
    assert_eq!(ctx.latest(&owner, &group.id).await.len(), before);

    let ordinary = ctx.group(&owner, "ふつう", &[&member]).await;
    for change in ["onlyManagersPost", "membersHidden"] {
        let request = json!({ "conversationId": ordinary.id, change: true });
        assert_eq!(ctx.refusal("Conversation", "UpdateGroup", &owner, request).await, "NOT_ANONYMOUS_GROUP");
    }
}

#[tokio::test]
async fn an_erased_account_leaves_no_name_behind() {
    let ctx = start().await;
    let (owner, member) = (ctx.app.user("owner").await, ctx.app.user("member").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let line = ctx.text(&member, &group.id, "いたよ").await;
    assert_eq!(ctx.renamed(&member, &group, "ネコ").await, "");
    // What identity does when the grace period is over: anonymise, then announce.
    sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
        .bind(member.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let deleted = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": member.id }),
    };
    ctx.chat.handle_event(&deleted).await.unwrap();

    let request = GetMessageRequest { message_id: line.id.clone(), ..Default::default() };
    let kept: GetMessageResponse = ctx.call("Message", "GetMessage", &owner, &request).await.unwrap();
    let [left] = kept.personas.as_slice() else { panic!("one persona: {kept:?}") };
    assert_eq!(kept.message.sender.id(), left.id);
    assert!(left.deleted && left.name.is_empty() && left.emoji.is_empty());
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.member_count, 1);
    assert_eq!(ctx.renamed(&owner, &group, "ネコ").await, "", "the name is free");
}

#[tokio::test]
async fn a_live_message_tells_nothing_of_the_ages_of_the_members() {
    let ctx = start().await;
    let (owner, adult) = (ctx.app.user("owner").await, ctx.app.user("adult").await);
    let minor = ctx.app.user_aged("minor", Some(15)).await;
    let stamp: Uuid = ctx.stamp(&owner).await.parse().unwrap();
    sqlx::query(
        "WITH pack AS (INSERT INTO stamp_packs (short_id, creator_id, name, status, published_at, adults_only)
                       VALUES ($1, $2, 'おとな', 3, now(), true) RETURNING id)
         UPDATE stamps SET pack_id = (SELECT id FROM pack), owner_id = NULL WHERE id = $3",
    )
    .bind(Uuid::new_v4().simple().to_string())
    .bind(owner.id)
    .bind(stamp)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();

    let (adults, mixed) = (ctx.anonymous_group(&owner).await, ctx.anonymous_group(&owner).await);
    ctx.come_in(&adult, &adults).await;
    ctx.come_in(&adult, &mixed).await;
    ctx.come_in(&minor, &mixed).await;
    let mut told = Vec::new();
    for group in [&adults, &mixed] {
        let mut frames = ctx.app.listen_user(adult.id).await;
        let sent = json!({ "conversationId": group.id, "clientId": client_id(), "stampId": stamp });
        ctx.json("Message", "SendMessage", &owner, sent).await;
        let created = created_messages(&chat_events(frames.drain(SOON).await));
        told.push(created.first().expect("the message arrives").stamp.is_set());
    }
    assert_eq!(told, [false, false], "the same, whoever is there");

    // Asked for, each is told by their own age.
    let seen = |messages: Vec<Message>| messages.iter().any(|message| message.stamp.is_set());
    assert!(seen(ctx.latest(&adult, &mixed.id).await));
    assert!(!seen(ctx.latest(&minor, &mixed.id).await));
}

/// A message for the group.
fn words(group: &Group) -> Value {
    json!({ "conversationId": group.id, "clientId": client_id(), "text": "x" })
}

#[tokio::test]
async fn what_the_group_says_is_nobodys() {
    let ctx = start().await;
    let (owner, admin, member) =
        (ctx.app.user("owner").await, ctx.app.user("admin").await, ctx.app.user("member").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&admin, &group).await;
    ctx.come_in(&member, &group).await;
    let admin_there = ctx.persona(&admin, &group).await.id;
    let raise = json!({ "conversationId": group.id, "userId": admin_there, "role": "MEMBER_ROLE_ADMIN" });
    ctx.json("Conversation", "SetMemberRole", &owner, raise).await;
    let as_group = |user: &str| {
        let mut request = words(&group);
        request["asGroup"] = json!(true);
        request["text"] = json!(user);
        request
    };
    assert_eq!(ctx.refusal("Message", "SendMessage", &member, as_group("x")).await, "NOT_ALLOWED");
    let ordinary = ctx.app.user("other").await;
    ctx.befriend(&owner, &ordinary).await;
    let plain = ctx.group(&owner, "ふつう", &[&ordinary]).await;
    let mut elsewhere = as_group("x");
    elsewhere["conversationId"] = json!(plain.id);
    assert_eq!(ctx.refusal("Message", "SendMessage", &owner, elsewhere).await, "NOT_ANONYMOUS_GROUP");

    let (mut hers, mut theirs) = (ctx.listen(&owner).await, ctx.listen(&admin).await);
    let sent = ctx.as_group(&owner, &group, json!({ "text": "おしらせ" })).await;
    let mine = ctx.persona(&owner, &group).await.id;
    assert_eq!(sent["sender"]["personaId"], json!(mine), "who sent it is told it is theirs");
    let told = |events: Vec<Push>| created_messages(&events).first().expect("it arrives").clone();
    let (own, others) = (told(heard(&mut hers).await), told(heard(&mut theirs).await));
    assert_eq!((own.as_group, own.sender.id()), (true, mine.as_str()));
    assert!(others.as_group && !others.sender.is_set(), "another manager is not told either");
    let id = sent["id"].as_str().unwrap().to_owned();
    assert!(!ctx.message(&admin, &id).await.sender.is_set());

    // The push is the group's.
    let pushed = ctx.notifications(&member).await.pop().expect("a push");
    assert_eq!((pushed.title.ja.as_str(), pushed.body.ja.as_str()), ("なやみ相談", "おしらせ"));
    assert!(pushed.actor_unnamed);

    // Nor do its photos or a refusal say whose it is; a report reaches the account.
    let photo = ctx.as_group(&owner, &group, json!({ "attachmentAssetIds": [ctx.photo(&owner).await] })).await;
    let media = ctx.json("Message", "ListSharedMedia", &member, json!({ "conversationId": group.id })).await;
    assert_eq!((&media["items"][0]["messageId"], media["items"][0].get("senderId")), (&photo["id"], None));
    let edit = json!({ "messageId": id, "text": "かえた" });
    assert_eq!(ctx.refusal("Message", "EditMessage", &admin, edit.clone()).await, "NOT_ALLOWED");
    let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    let report = ctx.app.core.subjects.resolve_for_report(kind, &id, Some(member.id)).await.unwrap();
    assert!(report.owner_id.is_nil());
    assert_eq!(
        ctx.chat.authorship_for_moderation(id.parse().unwrap()).await.unwrap(),
        Authorship::hidden(Some(owner.id))
    );
    let edited = ctx.json("Message", "EditMessage", &owner, edit).await;
    assert_eq!(edited["message"]["asGroup"], json!(true));
    // Every manager takes it back, the owner's too; its place says as little.
    assert_eq!(ctx.refusal("Message", "DeleteMessage", &member, json!({ "messageId": id })).await, "NOT_ALLOWED");
    let gone = ctx.json("Message", "DeleteMessage", &admin, json!({ "messageId": id })).await;
    assert!(gone["message"]["deleted"] == json!(true) && gone["message"].get("sender").is_none());
}

#[tokio::test]
async fn the_readers_of_what_the_group_says_do_not_tell_who_said_it() {
    let ctx = start().await;
    let people = [ctx.app.user("owner").await, ctx.app.user("a").await, ctx.app.user("b").await];
    let [owner, first, second] = &people;
    let member = ctx.app.user("member").await;
    let group = ctx.anonymous_group(owner).await;
    for joining in [first, second, &member] {
        ctx.come_in(joining, &group).await;
    }
    for admin in [first, second] {
        let there = ctx.persona(admin, &group).await.id;
        let raise = json!({ "conversationId": group.id, "userId": there, "role": "MEMBER_ROLE_ADMIN" });
        ctx.json("Conversation", "SetMemberRole", owner, raise).await;
    }
    // One of each manager's, read by everybody.
    let mut said = Vec::new();
    for manager in &people {
        let sent = ctx.as_group(manager, &group, json!({ "text": "おしらせ" })).await;
        said.push(sent["id"].as_str().unwrap().to_owned());
    }
    for reader in [owner, first, second, &member] {
        ctx.mark_read(reader, &group.id).await;
    }
    let counts = async || {
        let mut counts = Vec::new();
        for id in &said {
            counts.push(ctx.message(&member, id).await.read_count);
        }
        counts
    };
    assert_eq!(counts().await, [4, 4, 4]);
    assert_eq!(ctx.message(owner, &said[0]).await.read_count, 3, "its author counts the others");
    ctx.json("Conversation", "LeaveConversation", first, json!({ "conversationId": group.id })).await;
    assert_eq!(counts().await, [3, 3, 3], "one reader fewer of each, whoever wrote it");
}

#[tokio::test]
async fn a_slowed_group_takes_one_message_at_a_time() {
    let ctx = start().await;
    let (owner, member) = ctx.friends("owner", "member").await;
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&member, &group).await;
    let before = ctx.text(&member, &group.id, "まえの").await;
    let bad = json!({ "conversationId": group.id, "slowModeSeconds": 7 });
    assert_eq!(ctx.refusal("Conversation", "UpdateGroup", &owner, bad).await, "SLOW_MODE_INVALID");
    ctx.set(&owner, &group, json!({ "slowModeSeconds": 60 })).await;

    // Two at the same moment: one gets through.
    let (one, other) = (words(&group), words(&group));
    let (a, b) = tokio::join!(
        ctx.call::<_, Value>("Message", "SendMessage", &member, &one),
        ctx.call::<_, Value>("Message", "SendMessage", &member, &other)
    );
    let mut refused: Vec<String> = [a, b].into_iter().filter_map(|sent| sent.err().map(|e| e.reason)).collect();
    assert_eq!(refused.pop().as_deref(), Some("SLOW_MODE"));
    assert!(refused.is_empty());
    let viewer = ctx.conversation(&member, &group.id).await.conversation.viewer.clone();
    assert!(viewer.next_post_at.is_set());
    // The managers do not wait, and nor does what is no new message.
    ctx.text(&owner, &group.id, "いち").await;
    ctx.text(&owner, &group.id, "に").await;
    assert!(!ctx.conversation(&owner, &group.id).await.conversation.viewer.next_post_at.is_set());
    ctx.json("Message", "EditMessage", &member, json!({ "messageId": before.id, "text": "かえた" })).await;

    // Leaving and coming back does not shorten it, only time does.
    ctx.json("Conversation", "LeaveConversation", &member, json!({ "conversationId": group.id })).await;
    ctx.come_in(&member, &group).await;
    assert_eq!(ctx.refusal("Message", "SendMessage", &member, words(&group)).await, "SLOW_MODE");
    sqlx::query("UPDATE chat_personas SET last_post_at = last_post_at - interval '61 seconds'")
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let direct = ctx.direct(&owner, &member).await;
    let mut from = Vec::new();
    for text in ["ひとつ", "ふたつ"] {
        from.push(ctx.text(&member, &direct.id, text).await.id);
    }
    let forward = json!({ "messageIds": from, "conversationIds": [group.id], "clientId": client_id() });
    assert_eq!(ctx.refusal("Message", "ForwardMessages", &member, forward).await, "SLOW_MODE", "two at once");
    ctx.json("Message", "SendMessage", &member, words(&group)).await;
}

#[tokio::test]
async fn a_silenced_member_reads_and_reacts() {
    let ctx = start().await;
    let (owner, admin, member) =
        (ctx.app.user("owner").await, ctx.app.user("admin").await, ctx.app.user("member").await);
    let group = ctx.anonymous_group(&owner).await;
    ctx.come_in(&admin, &group).await;
    ctx.come_in(&member, &group).await;
    let own = ctx.text(&member, &group.id, "まえの").await;
    let (admin_there, there) = (ctx.persona(&admin, &group).await.id, ctx.persona(&member, &group).await.id);
    let role = |id: &str, role: &str| json!({ "conversationId": group.id, "userId": id, "role": role });
    let silence = |id: &str, silenced: bool| json!({ "conversationId": group.id, "userId": id, "silenced": silenced });
    ctx.json("Conversation", "SetMemberRole", &owner, role(&admin_there, "MEMBER_ROLE_ADMIN")).await;
    for (who, whom) in [(&member, &admin_there), (&owner, &admin_there), (&admin, &admin_there)] {
        assert_eq!(ctx.refusal("Conversation", "SilenceMember", who, silence(whom, true)).await, "NOT_ALLOWED");
    }
    let account = silence(&member.id.to_string(), true);
    assert_eq!(ctx.refusal("Conversation", "SilenceMember", &admin, account).await, "MEMBER_NOT_FOUND");
    let mut past = silence(&there, true);
    past["silencedUntil"] = json!("2020-01-01T00:00:00Z");
    assert_eq!(ctx.refusal("Conversation", "SilenceMember", &admin, past).await, "MUTE_UNTIL_INVALID");

    let version = |state: &GetConversationResponse| state.conversation.viewer.version;
    let was = version(&ctx.conversation(&member, &group.id).await);
    let (mut ear, mut bystander) = (ctx.listen(&member).await, ctx.listen(&owner).await);
    let answered = ctx.json("Conversation", "SilenceMember", &admin, silence(&there, true)).await;
    assert_eq!(answered["member"]["silenced"], json!(true));
    assert!(heard(&mut ear).await.iter().any(
        |event| matches!(event, Push::ConversationUpdated(e) if e.conversation.viewer.silenced && e.conversation.viewer.version > was)
    ));
    assert!(heard(&mut bystander).await.is_empty(), "no line, no event for the others");

    for (method, request) in [
        ("SendMessage", words(&group)),
        ("EditMessage", json!({ "messageId": own.id, "text": "かえた" })),
        ("PinMessage", json!({ "messageId": own.id })),
    ] {
        assert_eq!(ctx.refusal("Message", method, &member, request).await, "SILENCED", "{method}");
    }
    let news = ctx.text(&owner, &group.id, "おしらせ").await;
    ctx.json("Message", "AddReaction", &member, json!({ "messageId": news.id, "emoji": "👍" })).await;

    // Kept over leaving; seen by the managers in the list, and by no member.
    ctx.json("Conversation", "LeaveConversation", &member, json!({ "conversationId": group.id })).await;
    ctx.come_in(&member, &group).await;
    assert_eq!(ctx.refusal("Message", "SendMessage", &member, words(&group)).await, "SILENCED");
    let conv = json!({ "conversationId": group.id });
    let told = |list: Value| list.to_string().contains("silenced");
    assert!(told(ctx.json("Conversation", "ListMembers", &admin, conv.clone()).await));
    assert!(!told(ctx.json("Conversation", "ListMembers", &member, conv).await));

    // It ends by its time or by a manager, and holds for no manager.
    let mut timed = silence(&there, true);
    timed["silencedUntil"] = json!((chrono::Utc::now() + chrono::Duration::hours(1)).to_rfc3339());
    ctx.json("Conversation", "SilenceMember", &admin, timed).await;
    assert!(ctx.conversation(&member, &group.id).await.conversation.viewer.silenced_until.is_set());
    sqlx::query("UPDATE chat_personas SET silenced_until = now() - interval '1 second' WHERE silenced")
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.json("Message", "SendMessage", &member, words(&group)).await;
    ctx.json("Conversation", "SilenceMember", &admin, silence(&there, true)).await;
    ctx.json("Conversation", "SilenceMember", &admin, silence(&there, false)).await;
    ctx.json("Message", "SendMessage", &member, words(&group)).await;
    ctx.json("Conversation", "SilenceMember", &admin, silence(&there, true)).await;
    ctx.json("Conversation", "SetMemberRole", &owner, role(&there, "MEMBER_ROLE_ADMIN")).await;
    ctx.json("Message", "SendMessage", &member, words(&group)).await;
}
