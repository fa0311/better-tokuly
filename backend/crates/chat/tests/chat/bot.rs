//! Tokuly Bot, against a local stand-in for the Anthropic Messages API
//! (`TOKULY_ANTHROPIC_BASE_URL`). The stub records what the server sends,
//! so the tests can check that only the messages of people who allow it
//! leave the server, labelled without names. Nothing here talks to a real
//! API. No job runner runs in tests: what job `chat.bot_reply` would do is
//! done by calling [`tokuly_chat::Chat::answer_as_bot`].
use crate::common;

use std::sync::{Arc, Mutex};

use axum::{
    Json, Router,
    body::Body,
    extract::State,
    http::StatusCode,
    response::{IntoResponse as _, Response},
    routing::post,
};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use common::*;
use futures::future::BoxFuture;
use tokuly_chat::{BotLookup, ChatConfig, Fits, Found, Thing};
use tokuly_core::prelude::{AppError, AppResult};
use tokuly_proto::chat::*;
use tokuly_testkit::{
    TestUser,
    messages_api::{Paper, Pen, answer, event_stream, text_of},
};
use uuid::Uuid;

pub(crate) const ANSWER: &str = "やっほー！なんでも聞いてね✨";

#[derive(Clone, Default)]
pub(crate) struct Stub {
    prompts: Arc<Mutex<Vec<serde_json::Value>>>,
    /// Writes the next answer piece by piece ([`Stub::pen`]).
    pen: Arc<Mutex<Option<Paper>>>,
    /// Refuses a request with a picture in it with this status ([`Stub::blind`]).
    blind: Arc<Mutex<Option<u16>>>,
    /// The tool the next answer calls first ([`Stub::calls`]).
    call: Arc<Mutex<Option<(String, serde_json::Value)>>>,
}

impl Stub {
    /// The next answer is written by the test.
    pub(crate) fn pen(&self) -> Pen {
        let (pen, paper) = Pen::new();
        *self.pen.lock().unwrap() = Some(paper);
        pen
    }

    /// Its model does not look at pictures: a request with one is refused with `status`.
    pub(crate) fn blind(&self, status: u16) {
        *self.blind.lock().unwrap() = Some(status);
    }

    /// The pictures of the last request, as the bytes that were sent.
    pub(crate) fn last_pictures(&self) -> Vec<Vec<u8>> {
        pictures_in(&self.last_body())
    }

    /// The model calls `tool` before it answers the next question, whatever that says.
    pub(crate) fn calls(&self, tool: &str, input: serde_json::Value) {
        *self.call.lock().unwrap() = Some((tool.to_owned(), input));
    }

    pub(crate) fn count(&self) -> usize {
        self.prompts.lock().unwrap().len()
    }

    /// The first user turn of the last request: the conversation and the question.
    pub(crate) fn last_prompt(&self) -> String {
        text_of(&self.last_body()["messages"][0]["content"])
    }

    /// The system prompt of the last request.
    pub(crate) fn last_system(&self) -> String {
        text_of(&self.last_body()["system"])
    }

    /// The system prompt and the first user turn of every request, in order.
    pub(crate) fn asked(&self) -> Vec<(String, String)> {
        let asked = self.prompts.lock().unwrap();
        asked.iter().map(|body| (text_of(&body["system"]), text_of(&body["messages"][0]["content"]))).collect()
    }

    pub(crate) fn last_body(&self) -> serde_json::Value {
        self.prompts.lock().unwrap().last().cloned().expect("the stub received a request")
    }
}

fn pictures_in(body: &serde_json::Value) -> Vec<Vec<u8>> {
    let blocks = body["messages"][0]["content"].as_array().cloned().unwrap_or_default();
    let pictures = blocks.iter().filter(|block| block["type"] == "image");
    pictures
        .map(|block| {
            assert_eq!(
                (&block["source"]["type"], &block["source"]["media_type"]),
                (&"base64".into(), &"image/jpeg".into())
            );
            BASE64.decode(block["source"]["data"].as_str().unwrap()).unwrap()
        })
        .collect()
}

/// Answers like the Messages API would, steered by marker words in the
/// question. A question with LOOK asks for the first tool it is offered whose
/// name it says, and answers with what the tool returned.
async fn messages(State(stub): State<Stub>, Json(body): Json<serde_json::Value>) -> Response {
    stub.prompts.lock().unwrap().push(body.clone());
    let blind = *stub.blind.lock().unwrap();
    if let Some(status) = blind.filter(|_| !pictures_in(&body).is_empty()) {
        return (StatusCode::from_u16(status).unwrap(), "no pictures").into_response();
    }
    if let Some(pen) = stub.pen.lock().unwrap().take() {
        return pen.into_response();
    }
    if let Some((name, input)) = stub.call.lock().unwrap().take() {
        let call = serde_json::json!([{ "type": "tool_use", "id": "toolu_1", "name": name, "input": input }]);
        return answer(&body, call, "tool_use");
    }
    let prompt = text_of(&body["messages"][0]["content"]);
    let question = prompt.split("<question>").nth(1).unwrap_or_default();
    if question.contains("REFUSE") {
        return answer(&body, serde_json::json!([]), "refusal");
    }
    let turns = body["messages"].as_array().cloned().unwrap_or_default();
    let tool_result = turns
        .iter()
        .flat_map(|turn| turn["content"].as_array().cloned().unwrap_or_default())
        .find(|block| block["type"] == "tool_result");
    if let Some(result) = tool_result {
        return answer(
            &body,
            serde_json::json!([{ "type": "text", "text": format!("見たよ: {}", text_of(&result["content"])) }]),
            "end_turn",
        );
    }
    let tools = body["tools"].as_array().cloned().unwrap_or_default();
    let named = tools.iter().filter_map(|tool| tool["name"].as_str()).find(|name| question.contains(name));
    if let Some(name) = named.filter(|_| question.contains("LOOK")) {
        // Some services write a whole number as a float.
        let days = if question.contains("FLOAT") { serde_json::json!(2.0) } else { serde_json::json!(2) };
        return answer(
            &body,
            serde_json::json!([{ "type": "tool_use", "id": "toolu_1", "name": name, "input": { "days": days } }]),
            "tool_use",
        );
    }
    answer(&body, serde_json::json!([{ "type": "text", "text": ANSWER }]), "end_turn")
}

/// OpenAI's Chat Completions API declining whatever it is asked: no content, a
/// `refusal` text.
async fn declining_completions(State(stub): State<Stub>, Json(body): Json<serde_json::Value>) -> Response {
    let streamed = body["stream"] == true;
    stub.prompts.lock().unwrap().push(body);
    if streamed {
        let chunk = |delta: serde_json::Value, finish: serde_json::Value| {
            let choice = serde_json::json!({ "index": 0, "delta": delta, "finish_reason": finish });
            let chunk = serde_json::json!({
                "id": "chatcmpl-stub", "object": "chat.completion.chunk", "model": "gpt-stub", "choices": [choice],
            });
            format!("data: {chunk}\n\n")
        };
        let declining =
            chunk(serde_json::json!({ "role": "assistant", "refusal": "I can't help " }), serde_json::Value::Null)
                + &chunk(serde_json::json!({ "refusal": "with that request." }), serde_json::Value::Null)
                + &chunk(serde_json::json!({}), "stop".into());
        return event_stream(Body::from(declining + "data: [DONE]\n\n"));
    }
    Json(serde_json::json!({
        "id": "chatcmpl-stub",
        "object": "chat.completion",
        "model": "gpt-stub",
        "choices": [{
            "index": 0,
            "message": { "role": "assistant", "content": null, "refusal": "I can't help with that request." },
            "finish_reason": "stop",
        }],
        "usage": { "prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2 },
    }))
    .into_response()
}

pub(crate) async fn start_with_stub(change: impl FnOnce(&mut ChatConfig)) -> (Ctx, Stub) {
    let stub = Stub::default();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.expect("bind stub");
    let address = listener.local_addr().unwrap();
    let router = Router::new()
        .route("/v1/messages", post(messages))
        .route("/v1/chat/completions", post(declining_completions))
        .with_state(stub.clone());
    tokio::spawn(async move { axum::serve(listener, router).await.expect("stub server") });
    let mut cfg = ChatConfig {
        anthropic_api_key: "sk-ant-test-key".into(),
        anthropic_base_url: format!("http://{address}/"),
        ai_timeout_seconds: 15,
        ai_allow_loopback: true,
        ..ChatConfig::default()
    };
    change(&mut cfg);
    (start_with(cfg).await, stub)
}

async fn settings_of(ctx: &Ctx, user: &TestUser) -> AssistSettings {
    let response: GetAssistSettingsResponse =
        ctx.call("Assist", "GetAssistSettings", user, &GetAssistSettingsRequest::default()).await.unwrap();
    response.settings.into_option().expect("settings")
}

/// Agrees, as the clients ask, to the bot sending what `user` asks it where it would go now.
pub(crate) async fn agree(ctx: &Ctx, user: &TestUser) -> AssistSettings {
    let request = SetBotEnabledRequest {
        enabled: true,
        agreed_recipient: settings_of(ctx, user).await.recipient,
        agreed_wording: 6,
        ..Default::default()
    };
    let response: SetBotEnabledResponse = ctx.call("Assist", "SetBotEnabled", user, &request).await.unwrap();
    let settings = response.settings.into_option().unwrap();
    assert!(settings.bot_enabled && settings.bot_recipient_agreed);
    settings
}

/// The bot's conversation with `user`, who agreed to where it sends it.
pub(crate) async fn open_bot(ctx: &Ctx, user: &TestUser) -> Conversation {
    agree(ctx, user).await;
    open_bot_unasked(ctx, user).await
}

async fn open_bot_unasked(ctx: &Ctx, user: &TestUser) -> Conversation {
    let response: OpenBotConversationResponse =
        ctx.call("Assist", "OpenBotConversation", user, &OpenBotConversationRequest::default()).await.unwrap();
    response.conversation.into_option().expect("conversation")
}

pub(crate) async fn set_bot_enabled(ctx: &Ctx, user: &TestUser, enabled: bool) -> AssistSettings {
    let response: SetBotEnabledResponse = ctx
        .call("Assist", "SetBotEnabled", user, &SetBotEnabledRequest { enabled, ..Default::default() })
        .await
        .unwrap();
    response.settings.into_option().unwrap()
}

pub(crate) async fn consent(ctx: &Ctx, user: &TestUser, allow: bool) {
    let _: SetAiMessageConsentResponse = ctx
        .call(
            "Assist",
            "SetAiMessageConsent",
            user,
            &SetAiMessageConsentRequest { allow, wording: 5, ..Default::default() },
        )
        .await
        .unwrap();
}

async fn make_minor(ctx: &Ctx, user: &TestUser) {
    let today = chrono::Utc::now().date_naive();
    sqlx::query("UPDATE users SET birthdate = $2::date WHERE id = $1")
        .bind(user.id)
        .bind(format!("{}-01-01", chrono::Datelike::year(&today) - 15))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

pub(crate) async fn bot_id(ctx: &Ctx, user: &TestUser) -> Uuid {
    settings_of(ctx, user).await.bot.as_option().expect("the bot is available").id.parse().unwrap()
}

/// Sends a text and has the bot (maybe) answer it, as the job would.
pub(crate) async fn ask(ctx: &Ctx, sender: &TestUser, conversation_id: &str, text: &str) -> Message {
    let message = ctx.text(sender, conversation_id, text).await;
    ctx.chat.answer_as_bot(message.id.parse().unwrap()).await.unwrap();
    message
}

/// The bot's answers in a conversation, as `viewer` sees them.
pub(crate) async fn answers(ctx: &Ctx, viewer: &TestUser, conversation_id: &str, bot: Uuid) -> Vec<Message> {
    let bot = bot.to_string();
    ctx.latest(viewer, conversation_id)
        .await
        .into_iter()
        .filter(|message| message.sender.as_option().is_some_and(|sender| sender.id() == bot))
        .collect()
}

pub(crate) async fn add_members(
    ctx: &Ctx,
    user: &TestUser,
    conversation_id: &str,
    ids: &[Uuid],
) -> Result<AddMembersResponse, String> {
    let request = AddMembersRequest {
        conversation_id: conversation_id.to_owned(),
        user_ids: ids.iter().map(Uuid::to_string).collect(),
        ..Default::default()
    };
    ctx.call("Conversation", "AddMembers", user, &request).await.map_err(|error| error.reason)
}

#[tokio::test]
async fn without_an_ai_provider_there_is_no_bot() {
    let ctx = start().await;
    let taro = ctx.app.user("taro").await;
    assert!(settings_of(&ctx, &taro).await.bot.as_option().is_none());
    assert_eq!(
        ctx.reason("Assist", "OpenBotConversation", &taro, &OpenBotConversationRequest::default()).await,
        "AI_DISABLED"
    );
    assert_eq!(
        ctx.anonymous_reason("Assist", "OpenBotConversation", &OpenBotConversationRequest::default()).await,
        "SIGN_IN_REQUIRED"
    );

    // The operator switched the bot off while the assistant stays.
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_enabled = false).await;
    let taro = ctx.app.user("taro").await;
    assert!(settings_of(&ctx, &taro).await.bot.as_option().is_none());
    assert_eq!(
        ctx.reason("Assist", "OpenBotConversation", &taro, &OpenBotConversationRequest::default()).await,
        "AI_DISABLED"
    );
    assert_eq!(stub.count(), 0);
}

#[tokio::test]
async fn the_bot_answers_in_its_direct_conversation() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let settings = settings_of(&ctx, &taro).await;
    let bot = settings.bot.as_option().expect("the bot").clone();
    assert!(bot.bot, "shown with the bot badge");
    assert_eq!((bot.handle.as_str(), bot.display_name.as_str()), ("tokuly_bot", "Tokuly Bot"));
    assert!(settings.bot_enabled, "on until they switch it off");

    let direct = open_bot(&ctx, &taro).await;
    assert_eq!(open_bot(&ctx, &taro).await.id, direct.id, "one conversation");
    assert_eq!(ctx.direct(&taro, &TestUser { id: bot.id.parse().unwrap(), ..taro.clone() }).await.id, direct.id);
    assert!(direct.members.iter().any(|member| member.id() == bot.id && member.account().bot));

    ctx.text(&taro, &direct.id, "こんにちは").await;
    let question = ask(&ctx, &taro, &direct.id, "おすすめの映画ある？").await;
    let replies = answers(&ctx, &taro, &direct.id, bot.id.parse().unwrap()).await;
    assert_eq!(replies.len(), 1);
    assert_eq!(replies[0].text, ANSWER);
    assert_eq!(replies[0].reply_to.as_option().map(|reply| reply.message_id.as_str()), Some(question.id.as_str()));

    // What went to the AI service: the conversation and the question, without names.
    assert_eq!(stub.count(), 1);
    let prompt = stub.last_prompt();
    assert!(prompt.contains("asker: こんにちは"), "{prompt}");
    assert!(prompt.ends_with("<question>\nおすすめの映画ある？\n</question>"), "{prompt}");
    let body = stub.last_body().to_string();
    for secret in [taro.id.to_string(), taro.handle.clone(), "taro".to_owned()] {
        assert!(!body.contains(&secret), "{secret} was sent to the AI service");
    }
    assert!(stub.last_system().contains("Tokuly Bot"));

    // A job delivered again answers nothing twice, nor do the bot's own messages get an answer.
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    ctx.chat.answer_as_bot(replies[0].id.parse().unwrap()).await.unwrap();
    assert_eq!(stub.count(), 1);
    assert_eq!(answers(&ctx, &taro, &direct.id, bot.id.parse().unwrap()).await.len(), 1);

    // Its earlier answers are part of the conversation it sees.
    ask(&ctx, &taro, &direct.id, "ほかには？").await;
    assert!(stub.last_prompt().contains(&format!("tokuly_bot: {ANSWER}")));
}

#[tokio::test]
async fn the_same_question_delivered_at_once_is_answered_once() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let question = ctx.text(&taro, &direct.id, "いっせいに").await;
    let id: Uuid = question.id.parse().unwrap();
    let results = futures::future::join_all((0..6).map(|_| ctx.chat.answer_as_bot(id))).await;
    assert!(results.iter().all(Result::is_ok));
    assert_eq!(stub.count(), 1);
    assert_eq!(answers(&ctx, &taro, &direct.id, bot).await.len(), 1);
}

#[tokio::test]
async fn opening_the_bot_conversation_at_once_from_one_account_makes_one() {
    let (ctx, _stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let opened = futures::future::join_all((0..8).map(|_| open_bot(&ctx, &taro))).await;
    assert!(opened.iter().all(|conversation| conversation.id == opened[0].id));
}

#[tokio::test]
async fn in_a_group_the_bot_answers_mentions_with_the_messages_of_people_who_allow_it() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("遊びの相談", 3).await;
    let (adult, minor, blocked) = (&members[0], &members[1], &members[2]);
    make_minor(&ctx, minor).await;
    let bot = bot_id(&ctx, &owner).await;

    for user in [&owner, adult] {
        agree(&ctx, user).await;
    }

    // Anyone whose bot is on may bring it in, without being its friend.
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    let listed: ListMembersResponse = ctx
        .call(
            "Conversation",
            "ListMembers",
            &owner,
            &ListMembersRequest { conversation_id: group.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(listed.members.iter().any(|member| member.user.as_option().is_some_and(|user| user.account().bot)));

    // The adult said yes, as did the one in a block with the owner; the minor was never asked.
    consent(&ctx, adult, true).await;
    consent(&ctx, blocked, true).await;
    ctx.text(adult, &group.id, "土曜は駅前に10時で！").await;
    ctx.text(minor, &group.id, "わたしの秘密の予定").await;
    ctx.text(blocked, &group.id, "ブロックされた人の話").await;
    ctx.block(&owner, blocked).await;

    // Without a mention, the bot stays out of it.
    ask(&ctx, adult, &group.id, "楽しみだね").await;
    assert_eq!(stub.count(), 0);

    let question = ask(&ctx, &owner, &group.id, "@tokuly_bot 集合何時だっけ？").await;
    assert_eq!(question.mentions.len(), 1);
    assert_eq!(stub.count(), 1);
    let prompt = stub.last_prompt();
    assert!(prompt.contains("member1: 土曜は駅前に10時で！"), "{prompt}");
    assert!(prompt.contains("member1: 楽しみだね"), "{prompt}");
    assert!(!prompt.contains("秘密"), "a minor's messages need their consent: {prompt}");
    assert!(!prompt.contains("ブロック"), "nothing of someone in a block with the asker: {prompt}");
    for user in [&owner, adult, minor, blocked] {
        assert!(!stub.last_body().to_string().contains(&user.handle));
    }
    let replies = answers(&ctx, adult, &group.id, bot).await;
    assert_eq!(replies.len(), 1, "every member sees the answer");

    // A reply to the bot's answer addresses it too.
    let request = SendMessageRequest {
        conversation_id: group.id.clone(),
        client_id: client_id(),
        text: "ありがとう！".into(),
        reply_to_message_id: replies[0].id.clone(),
        ..Default::default()
    };
    let thanks = ctx.send(adult, &request).await.unwrap().message.into_option().unwrap();
    ctx.chat.answer_as_bot(thanks.id.parse().unwrap()).await.unwrap();
    assert_eq!(stub.count(), 2);
    assert!(stub.last_prompt().contains("asker: 土曜は駅前に10時で！"), "labels follow the asker");

    // Whoever has not agreed to who receives their text gets no answer.
    ask(&ctx, minor, &group.id, "@tokuly_bot ねえねえ").await;
    assert_eq!(stub.count(), 2);

    // Once they agree it answers them, but their consent is still
    // off: neither their question nor the answer to it goes into anyone
    // else's request.
    agree(&ctx, minor).await;
    ask(&ctx, minor, &group.id, "@tokuly_bot わたしの秘密を覚えてて").await;
    assert_eq!(stub.count(), 3);
    assert_eq!(answers(&ctx, &owner, &group.id, bot).await.len(), 3);
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一回教えて").await;
    let prompt = stub.last_prompt();
    assert!(!prompt.contains("秘密"), "{prompt}");
    assert_eq!(
        prompt.matches("\ntokuly_bot: ").count(),
        1,
        "the answer to the adult read someone the owner blocked, so only the owner's own answer remains: {prompt}"
    );
}

#[tokio::test]
async fn a_bot_answer_keeps_the_consent_and_blocks_of_everyone_it_read() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("秘密の相談", 2).await;
    let (friend, author) = (&members[0], &members[1]);
    let bot = bot_id(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    agree(&ctx, &owner).await;
    agree(&ctx, friend).await;

    for user in [&owner, friend, author] {
        consent(&ctx, user, true).await;
    }

    // The answer to `friend` was written with `author`'s words in its prompt.
    ctx.text(author, &group.id, "ふたりだけの秘密").await;
    ask(&ctx, friend, &group.id, "@tokuly_bot きいて").await;
    assert_eq!(answers(&ctx, &owner, &group.id, bot).await.len(), 1);

    // Once `author` stops allowing AI use, that answer no longer goes into
    // anyone else's prompt either: it may repeat their words second hand.
    consent(&ctx, author, false).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一度").await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("member1: @tokuly_bot きいて"), "friend's own question stays: {prompt}");
    assert!(!prompt.contains("tokuly_bot:"), "the answer that read the author stays out: {prompt}");

    // Consent again: the answer is part of the context again.
    consent(&ctx, author, true).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot どうかな").await;
    assert!(stub.last_prompt().contains("tokuly_bot:"), "{}", stub.last_prompt());

    // A block with the next asker hides it the same way.
    ctx.block(&owner, author).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot おさらい").await;
    let prompt = stub.last_prompt();
    assert_eq!(
        prompt.matches("\ntokuly_bot: ").count(),
        1,
        "the answer written without the author stays, the one that read them does not: {prompt}"
    );
}

#[tokio::test]
async fn a_forwarded_message_follows_its_original_author_in_the_bots_context() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("転送の相談", 2).await;
    let (forwarder, author) = (&members[0], &members[1]);
    let bot = bot_id(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    agree(&ctx, &owner).await;
    ctx.befriend(forwarder, author).await;
    let source = ctx.direct(forwarder, author).await;
    consent(&ctx, forwarder, true).await;
    consent(&ctx, author, true).await;

    // Only the copy is in the group: what the bot may read of it follows the
    // original author, not the forwarder alone.
    let original = ctx.text(author, &source.id, "転送だけの秘密").await;
    let forwarded: ForwardMessagesResponse = ctx
        .call(
            "Message",
            "ForwardMessages",
            forwarder,
            &ForwardMessagesRequest {
                message_ids: vec![original.id],
                conversation_ids: vec![group.id.clone()],
                client_id: client_id(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(forwarded.messages.len(), 1);

    ask(&ctx, &owner, &group.id, "@tokuly_bot 読めた？").await;
    assert!(stub.last_prompt().contains("転送だけの秘密"), "{}", stub.last_prompt());

    consent(&ctx, author, false).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一度").await;
    assert!(!stub.last_prompt().contains("転送だけの秘密"), "{}", stub.last_prompt());

    consent(&ctx, author, true).await;
    ctx.block(&owner, author).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot おさらい").await;
    assert!(!stub.last_prompt().contains("転送だけの秘密"), "a block reaches the copy too: {}", stub.last_prompt());
}

#[tokio::test]
async fn the_bot_starts_on_at_every_age_and_answers_nobody_who_switched_it_off() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    for years in [Some(13), Some(17), Some(30), None] {
        let user = ctx.app.user_aged("any", years).await;
        let settings = settings_of(&ctx, &user).await;
        assert!(settings.bot_enabled && !settings.bot_recipient_agreed, "{years:?}: on, and nothing is sent yet");
    }
    let (teen, friend) = ctx.friends("teen", "friend").await;
    let bot = bot_id(&ctx, &teen).await;
    let direct = open_bot(&ctx, &teen).await;
    ask(&ctx, &teen, &direct.id, "宿題てつだって").await;
    assert_eq!(stub.count(), 1);

    // Switched off: the bot stays silent in the conversation that is already there and joins no group.
    set_bot_enabled(&ctx, &teen, false).await;
    ask(&ctx, &teen, &direct.id, "まだいる？").await;
    assert_eq!(stub.count(), 1);
    assert_eq!(answers(&ctx, &teen, &direct.id, bot).await.len(), 1);
    assert_eq!(
        ctx.reason("Assist", "OpenBotConversation", &teen, &OpenBotConversationRequest::default()).await,
        "BOT_TURNED_OFF"
    );
    let group = ctx.group(&teen, "クラス", &[&friend]).await;
    assert_eq!(add_members(&ctx, &teen, &group.id, &[bot]).await.unwrap_err(), "BOT_TURNED_OFF");
}

#[tokio::test]
async fn limits_refusals_and_a_switched_off_assistant_get_a_fixed_answer() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_hourly_limit = 2).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;

    ask(&ctx, &taro, &direct.id, "REFUSE this").await;
    ask(&ctx, &taro, &direct.id, "ふつうの質問").await;
    // The limit is reached: said once, then silence.
    ask(&ctx, &taro, &direct.id, "もう一個").await;
    ask(&ctx, &taro, &direct.id, "さらに").await;
    assert_eq!(stub.count(), 2);
    let texts: Vec<String> = answers(&ctx, &taro, &direct.id, bot).await.into_iter().map(|m| m.text).collect();
    assert_eq!(texts.len(), 3, "{texts:?}");
    assert!(texts[0].contains("お答えできない"), "{texts:?}");
    assert_eq!(texts[1], ANSWER);
    assert!(texts[2].contains("休憩"), "{texts:?}");

    // The asker switched the AI assistant off: the bot says where to turn it on.
    let hanako = ctx.app.user("hanako").await;
    let direct = open_bot(&ctx, &hanako).await;
    let _: ChooseAssistProviderResponse = ctx
        .call(
            "Assist",
            "ChooseAssistProvider",
            &hanako,
            &ChooseAssistProviderRequest { off: true, ..Default::default() },
        )
        .await
        .unwrap();
    ask(&ctx, &hanako, &direct.id, "こんにちは").await;
    assert_eq!(stub.count(), 2);
    let texts: Vec<String> = answers(&ctx, &hanako, &direct.id, bot).await.into_iter().map(|m| m.text).collect();
    assert_eq!(texts.len(), 1);
    assert!(texts[0].contains("AI 設定"), "{texts:?}");
    assert_eq!(
        ctx.reason("Assist", "OpenBotConversation", &hanako, &OpenBotConversationRequest::default()).await,
        "AI_TURNED_OFF"
    );

    // In a group the others would learn about her settings from that text: silence there.
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&friend, &hanako).await;
    let group = ctx.group(&friend, "放課後", &[&hanako]).await;
    add_members(&ctx, &friend, &group.id, &[bot]).await.unwrap();
    ask(&ctx, &hanako, &group.id, "@tokuly_bot いる？").await;
    assert_eq!(stub.count(), 2);
    assert!(answers(&ctx, &friend, &group.id, bot).await.is_empty());
}

#[tokio::test]
async fn nothing_goes_to_a_recipient_the_asker_did_not_agree_to() {
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.openai_base_url = format!("{}/v1", cfg.anthropic_base_url.trim_end_matches('/'));
        cfg.openai_api_key = "sk-test-key".into();
    })
    .await;
    let (taro, friend) = ctx.friends("taro", "friend").await;
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot_unasked(&ctx, &taro).await;
    let last_answer = async || answers(&ctx, &taro, &direct.id, bot).await.pop().expect("an answer").text;

    // On by default for an adult, but they were never asked who receives it.
    let settings = settings_of(&ctx, &taro).await;
    assert!(settings.bot_enabled && !settings.bot_recipient_agreed);
    ask(&ctx, &taro, &direct.id, "こんにちは").await;
    assert_eq!(stub.count(), 0);
    assert!(last_answer().await.contains("どの AI に届くか"), "{}", last_answer().await);

    // An agreement names who would receive it now, exactly; switching on alone is none.
    let shown = settings.recipient.as_option().unwrap().clone();
    let name = |agreed: AssistRecipient| SetBotEnabledRequest {
        enabled: true,
        agreed_recipient: agreed.into(),
        agreed_wording: 6,
        ..Default::default()
    };
    for other in [
        AssistRecipient { name: "elsewhere.example".into(), ..shown.clone() },
        AssistRecipient { own_key: true, ..shown.clone() },
        AssistRecipient { provider: AiProvider::AI_PROVIDER_OPENAI.into(), ..shown.clone() },
        AssistRecipient::default(),
    ] {
        assert_eq!(ctx.reason("Assist", "SetBotEnabled", &taro, &name(other)).await, "AI_RECIPIENT_NOT_AGREED");
    }
    // Nor is a yes to no question we know the wording of.
    let unworded = SetBotEnabledRequest { agreed_wording: 0, ..name(shown.clone()) };
    assert_eq!(ctx.reason("Assist", "SetBotEnabled", &taro, &unworded).await, "AI_RECIPIENT_NOT_AGREED");
    let settings = set_bot_enabled(&ctx, &taro, true).await;
    assert!(settings.bot_enabled && !settings.bot_recipient_agreed);
    agree(&ctx, &taro).await;
    ask(&ctx, &taro, &direct.id, "こんにちは").await;
    assert_eq!((stub.count(), last_answer().await.as_str()), (1, ANSWER));

    // In a group the bot is silent for a member who did not agree, and nobody learns why.
    let group = ctx.group(&taro, "放課後", &[&friend]).await;
    add_members(&ctx, &taro, &group.id, &[bot]).await.unwrap();
    ask(&ctx, &friend, &group.id, "@tokuly_bot いる？").await;
    assert_eq!(stub.count(), 1);
    assert!(answers(&ctx, &taro, &group.id, bot).await.is_empty());

    // The recipient changes between the message and its job: their own key now, another provider next.
    let queued = ctx.text(&taro, &direct.id, "ひみつの話").await;
    let key = SetOwnApiKeyRequest {
        provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(),
        api_key: "sk-ant-own-key".into(),
        ..Default::default()
    };
    let _: SetOwnApiKeyResponse = ctx.call("Assist", "SetOwnApiKey", &taro, &key).await.unwrap();
    ctx.chat.answer_as_bot(queued.id.parse().unwrap()).await.unwrap();
    assert_eq!(stub.count(), 1);
    assert!(last_answer().await.contains("どの AI に届くか"));
    agree(&ctx, &taro).await;
    let choose = ChooseAssistProviderRequest { provider: AiProvider::AI_PROVIDER_OPENAI.into(), ..Default::default() };
    let changed: ChooseAssistProviderResponse =
        ctx.call("Assist", "ChooseAssistProvider", &taro, &choose).await.unwrap();
    assert!(!changed.settings.as_option().unwrap().bot_recipient_agreed);
    ask(&ctx, &taro, &direct.id, "ひみつの話").await;
    assert_eq!(stub.count(), 1);

    // Back to a recipient agreed to before: no need to ask again, until its address changes.
    let back = ChooseAssistProviderRequest::default();
    let changed: ChooseAssistProviderResponse = ctx.call("Assist", "ChooseAssistProvider", &taro, &back).await.unwrap();
    assert!(changed.settings.as_option().unwrap().bot_recipient_agreed);
    ask(&ctx, &taro, &direct.id, "ただいま").await;
    assert_eq!(stub.count(), 2);
    sqlx::query("UPDATE chat_bot_agreements SET name = 'former.example' WHERE user_id = $1")
        .bind(taro.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ask(&ctx, &taro, &direct.id, "ひみつの話").await;
    assert_eq!(stub.count(), 2);

    // An agreement to an older wording no longer counts; agreeing again brings it up to date.
    agree(&ctx, &taro).await;
    sqlx::query("UPDATE chat_bot_agreements SET wording = 0 WHERE user_id = $1")
        .bind(taro.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ask(&ctx, &taro, &direct.id, "ひみつの話").await;
    assert_eq!(stub.count(), 2);
    assert!(!settings_of(&ctx, &taro).await.bot_recipient_agreed);

    // Switching the bot off takes the agreements back.
    agree(&ctx, &taro).await;
    assert!(!set_bot_enabled(&ctx, &taro, false).await.bot_recipient_agreed);
    assert!(!set_bot_enabled(&ctx, &taro, true).await.bot_recipient_agreed);
}

#[tokio::test]
async fn a_block_silences_the_bot() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    ctx.block(&taro, &TestUser { id: bot, ..taro.clone() }).await;
    let error = ctx
        .send(
            &taro,
            &SendMessageRequest {
                conversation_id: direct.id.clone(),
                client_id: client_id(),
                text: "おーい".into(),
                ..Default::default()
            },
        )
        .await
        .unwrap_err();
    assert_eq!(error.reason, "CONVERSATION_READ_ONLY");
    assert_eq!(stub.count(), 0);

    // Someone who blocked the bot before ever talking to it is told so,
    // and cannot bring it into a group either.
    let (hanako, friend) = ctx.friends("hanako", "friend").await;
    ctx.block(&hanako, &TestUser { id: bot, ..hanako.clone() }).await;
    assert_eq!(
        ctx.reason("Assist", "OpenBotConversation", &hanako, &OpenBotConversationRequest::default()).await,
        "BOT_BLOCKED"
    );
    assert_eq!(
        ctx.reason(
            "Conversation",
            "OpenDirect",
            &hanako,
            &OpenDirectRequest { user_id: bot.to_string(), ..Default::default() }
        )
        .await,
        "BOT_BLOCKED"
    );
    let group = ctx.group(&hanako, "クラス", &[&friend]).await;
    assert_eq!(add_members(&ctx, &hanako, &group.id, &[bot]).await.unwrap_err(), "BOT_BLOCKED");
}

/// What the stand-in asks every tool with.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Deserialize, schemars::JsonSchema)]
struct Days {
    /// How many days.
    days: u8,
}

/// A tool as the bridge gives it: the same things for whoever asks, until a test changes them.
struct FakeLookup {
    leave: BotTool,
    name: &'static str,
    list: &'static str,
    /// `None`: it fails.
    things: Mutex<Option<Vec<Thing>>>,
    fits: Option<Fits>,
    asked_with: Mutex<Vec<Days>>,
    /// What happens while it looks, once.
    meanwhile: Mutex<Option<BoxFuture<'static, ()>>>,
}

impl FakeLookup {
    fn new(leave: BotTool, name: &'static str, list: &'static str, things: Vec<Thing>) -> Arc<Self> {
        let things = Mutex::new(Some(things));
        Arc::new(Self {
            leave,
            name,
            list,
            things,
            fits: None,
            asked_with: Mutex::default(),
            meanwhile: Mutex::default(),
        })
    }

    /// What it gives from now on.
    fn gives(&self, things: Option<Vec<Thing>>) {
        *self.things.lock().unwrap() = things;
    }
}

#[async_trait::async_trait]
impl BotLookup for FakeLookup {
    type Arguments = Days;

    fn leave(&self) -> BotTool {
        self.leave
    }

    fn name(&self) -> &'static str {
        self.name
    }

    fn description(&self) -> &'static str {
        "for a test"
    }

    async fn look_up(&self, _: Uuid, arguments: Days) -> AppResult<Found> {
        self.asked_with.lock().unwrap().push(arguments);
        let meanwhile = self.meanwhile.lock().unwrap().take();
        if let Some(meanwhile) = meanwhile {
            meanwhile.await;
        }
        let things = self.things.lock().unwrap().clone();
        let things = things.ok_or_else(|| AppError::unavailable("AWAY", "the database is away"))?;
        Ok(Found { list: self.list, things, fits: self.fits, ..Found::default() })
    }
}

fn ids(people: &[&TestUser]) -> Vec<Uuid> {
    people.iter().map(|user| user.id).collect()
}

/// A plan whose title and place `authors` wrote.
fn plan(title: &str, place: &str, authors: &[&TestUser]) -> Thing {
    plan_by(title, place, authors, authors)
}

/// A plan whose title `title_authors` wrote and whose place `place_authors` did.
fn plan_by(title: &str, place: &str, title_authors: &[&TestUser], place_authors: &[&TestUser]) -> Thing {
    Thing::own()
        .with("when", "2026-12-01 10:00 (Asia/Tokyo)")
        .with("my_answer", "maybe")
        .by(&ids(title_authors), [("title", title.into())])
        .by(&ids(place_authors), [("place", place.into()), ("address", "".into())])
}

pub(crate) async fn set_tool(ctx: &Ctx, user: &TestUser, tool: BotTool, allowed: bool) -> AssistSettings {
    let response: SetBotToolAllowedResponse = ctx
        .call(
            "Assist",
            "SetBotToolAllowed",
            user,
            &SetBotToolAllowedRequest { tool: tool.into(), allowed, ..Default::default() },
        )
        .await
        .unwrap();
    response.settings.into_option().unwrap()
}

/// Whether the last request offered the model a tool.
pub(crate) fn offered_tools(stub: &Stub) -> bool {
    stub.last_body()["tools"].as_array().is_some_and(|tools| !tools.is_empty())
}

#[tokio::test]
async fn the_bot_looks_at_the_askers_plans_once_allowed_and_only_in_its_direct_conversation() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    // A plan of a host who lets AI services read their words, one of a host who never answered, and the asker's own.
    let (hana, ken) = (ctx.app.user("hana").await, ctx.app.user("ken").await);
    consent(&ctx, &hana, true).await;
    let plans = vec![
        plan("カラオケ", "渋谷駅 ハチ公前", &[&hana]),
        plan("ひみつの会", "ken の家", &[&ken]),
        plan("自分の勉強会", "図書館", &[&taro]),
        // A co-host who does not consent keeps the title and the place back, whoever else organizes it.
        plan("合同練習", "第二体育館", &[&hana, &ken]),
        plan("みんなの打ち上げ", "駅前の焼肉屋", &[&taro, &ken]),
        // Per field: hana wrote the title, ken (a former co-host, say) fixed the place.
        plan_by("駅伝の応援", "ken が直した集合場所", &[&hana], &[&hana, &ken]),
    ];
    ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_PLANS, "my_plans", "plans", plans));
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    assert!(settings_of(&ctx, &taro).await.bot_tools_allowed.is_empty(), "nothing until the person allows it");

    // Not allowed: the model is offered no tool, and is not told it could look.
    ask(&ctx, &taro, &direct.id, "LOOK my_plans 明日の集合どこだっけ？").await;
    assert_eq!(stub.count(), 1);
    assert!(!offered_tools(&stub));
    assert!(!stub.last_system().contains("my_plans"));

    // Allowed: the model asks for the plans, gets them, and answers from them.
    let settings = set_tool(&ctx, &taro, BotTool::BOT_TOOL_PLANS, true).await;
    assert_eq!(
        settings.bot_tools_allowed.iter().map(|tool| tool.as_known()).collect::<Vec<_>>(),
        [Some(BotTool::BOT_TOOL_PLANS)]
    );
    ask(&ctx, &taro, &direct.id, "LOOK my_plans 明日の集合どこだっけ？").await;
    assert_eq!(stub.count(), 3, "the question, then the answer with the tool's result");
    assert!(offered_tools(&stub));
    assert!(stub.last_system().contains("my_plans"));
    let replies = answers(&ctx, &taro, &direct.id, bot).await;
    let last = replies.last().expect("an answer");
    assert!(last.text.contains("渋谷駅 ハチ公前"), "{}", last.text);
    let sent = stub.last_body().to_string();
    assert!(!sent.contains(&taro.handle) && !sent.contains(&taro.id.to_string()), "no names or IDs with the plans");
    for id in [hana.id, ken.id] {
        assert!(!sent.contains(&id.to_string()), "no host IDs");
    }
    // The host's words only with the host's consent; the asker's own plan in full.
    assert!(sent.contains("カラオケ") && sent.contains("渋谷駅 ハチ公前"));
    assert!(!sent.contains("ひみつの会") && !sent.contains("ken の家"), "{sent}");
    for words in ["合同練習", "第二体育館", "みんなの打ち上げ", "駅前の焼肉屋"] {
        assert!(!sent.contains(words), "a co-host's consent is needed too: {words}");
    }
    assert!(sent.contains("withheld") && sent.contains("maybe"), "the time and the asker's answer stay");
    assert!(sent.contains("駅伝の応援"), "a field everyone who wrote it allows goes");
    assert!(!sent.contains("ken が直した集合場所"), "the other is left out");
    let told = replies.last().unwrap().text.split_once(": ").unwrap().1;
    let told: serde_json::Value = serde_json::from_str(told).unwrap();
    assert_eq!(told["plans"][5]["withheld"], serde_json::json!(["place"]), "it is said what is missing");
    assert!(told["plans"][0].get("withheld").is_none(), "an empty field is not one held back");
    assert!(told.get("some_left_out").is_none());
    assert!(sent.contains("自分の勉強会") && sent.contains("図書館"));

    // What the bot said about the plans repeats hana's words: it goes along with a later question
    // only while hana's yes stands.
    ask(&ctx, &taro, &direct.id, "ありがとう").await;
    assert!(stub.last_prompt().contains("カラオケ"));
    consent(&ctx, &hana, false).await;
    ask(&ctx, &taro, &direct.id, "ほかには？").await;
    assert!(!stub.last_body().to_string().contains("カラオケ"), "{}", stub.last_body());

    // In a group the answer would show everyone the asker's plans: no tool there.
    let (group, owner, _members) = ctx.group_of("遊びの相談", 2).await;
    set_tool(&ctx, &owner, BotTool::BOT_TOOL_PLANS, true).await;
    agree(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    let before = stub.count();
    ask(&ctx, &owner, &group.id, "@tokuly_bot LOOK my_plans 集合どこ？").await;
    assert_eq!(stub.count(), before + 1);
    assert!(!offered_tools(&stub));
    assert!(stub.last_system().contains("in your own conversation with the person who asks"));

    // Turned off again, and a tool the server does not know.
    assert!(set_tool(&ctx, &taro, BotTool::BOT_TOOL_PLANS, false).await.bot_tools_allowed.is_empty());
    assert_eq!(
        ctx.reason(
            "Assist",
            "SetBotToolAllowed",
            &taro,
            &SetBotToolAllowedRequest {
                tool: BotTool::BOT_TOOL_UNSPECIFIED.into(),
                allowed: true,
                ..Default::default()
            },
        )
        .await,
        "BOT_TOOL_INVALID"
    );
}

/// What friends show the asker (their timetable, their place on the map) goes only with the
/// friend's own yes, whole or not at all, and each switch opens its own tools only.
#[tokio::test]
async fn what_a_friend_shows_the_asker_goes_to_the_ai_with_the_friends_yes_only() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let (hana, ken) = (ctx.app.user("hana").await, ctx.app.user("ken").await);
    consent(&ctx, &hana, true).await;
    let friends = FakeLookup::new(
        BotTool::BOT_TOOL_TIMETABLE,
        "friend_timetables",
        "friends",
        vec![
            Thing::about(hana.id).with("friend", "はな").with("first_class", "数学"),
            Thing::about(ken.id).with("friend", "けん").with("first_class", "体育"),
        ],
    );
    ctx.chat.add_bot_lookup(friends.clone());
    ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_PLANS, "my_plans", "plans", Vec::new()));
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;

    // Leave for the plans is none for the timetable.
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_PLANS, true).await;
    ask(&ctx, &taro, &direct.id, "LOOK friend_timetables 1限なに？").await;
    assert!(friends.asked_with.lock().unwrap().is_empty());
    assert!(!stub.last_system().contains("friend_timetables"));

    set_tool(&ctx, &taro, BotTool::BOT_TOOL_TIMETABLE, true).await;
    ask(&ctx, &taro, &direct.id, "LOOK friend_timetables 1限なに？").await;
    assert_eq!(*friends.asked_with.lock().unwrap(), [Days { days: 2 }]);
    let schema = &stub.last_body()["tools"][0]["input_schema"];
    assert_eq!(schema["properties"]["days"]["description"], "How many days.", "the model is told what it may ask with");
    let sent = stub.last_body().to_string();
    assert!(sent.contains("はな") && sent.contains("数学"));
    assert!(
        !sent.contains("けん") && !sent.contains("体育"),
        "nothing of who said no yes, not even that they are there"
    );
    assert!(sent.contains("some_left_out"), "that something is missing, not whose");
    for person in [&taro, &hana, &ken] {
        assert!(!sent.contains(&person.id.to_string()) && !sent.contains(&person.handle), "no IDs or handles");
    }

    // The answer repeats hana's lessons, so it goes along later only while hana's yes stands.
    ask(&ctx, &taro, &direct.id, "ありがとう").await;
    assert!(stub.last_prompt().contains("数学"));
    consent(&ctx, &hana, false).await;
    ask(&ctx, &taro, &direct.id, "LOOK friend_timetables もういっかい").await;
    let sent = stub.last_body().to_string();
    assert!(!sent.contains("数学") && !sent.contains("はな"), "{sent}");
    let last = answers(&ctx, &taro, &direct.id, bot).await;
    assert!(last.last().unwrap().text.contains(r#""friends":[]"#));
}

/// An earlier answer is asked for again with the lookup it was made from, with the same arguments, and
/// goes along only while that still gives everything it gave. What was looked up is the asker's.
#[tokio::test]
async fn an_earlier_answer_goes_along_only_while_its_lookup_still_gives_it() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let (hana, ken) = (ctx.app.user("hana").await, ctx.app.user("ken").await);
    consent(&ctx, &hana, true).await;
    consent(&ctx, &ken, true).await;
    let hanas = |lesson: &str| Thing::about(hana.id).with("first_class", lesson);
    let kens = Thing::about(ken.id).with("first_class", "体育");
    let both = vec![hanas("数学"), kens.clone()];
    let friends = FakeLookup::new(BotTool::BOT_TOOL_TIMETABLE, "friend_timetables", "friends", both.clone());
    ctx.chat.add_bot_lookup(friends.clone());
    bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_TIMETABLE, true).await;
    ask(&ctx, &taro, &direct.id, "LOOK friend_timetables 1限なに？").await;
    let again = async || {
        ask(&ctx, &taro, &direct.id, "ありがとう").await;
        stub.last_prompt().contains("数学")
    };

    assert!(again().await);
    assert!(friends.asked_with.lock().unwrap().iter().all(|with| *with == Days { days: 2 }));
    // Other lessons by now, and one more friend: nothing the asker would not be shown.
    friends.gives(Some(vec![hanas("国語"), kens.clone(), Thing::own().with("first_class", "音楽")]));
    assert!(again().await);
    // Ken's is gone: the answer named him too.
    friends.gives(Some(vec![hanas("数学")]));
    assert!(!again().await);
    // Nobody can tell: not sent.
    friends.gives(None);
    assert!(!again().await);
    friends.gives(Some(both));
    assert!(again().await);

    // The export says what was looked up, not whose things came of it; the erased account's is gone.
    let exporter = ctx.app.core.exporters.all().into_iter().find(|one| one.name() == "chat").expect("a chat exporter");
    let export = exporter.export(taro.id).await.unwrap();
    assert_eq!(
        export["bot_replies"][0]["looked_up"],
        serde_json::json!([{ "tool": "friend_timetables", "arguments": { "days": 2 } }])
    );
    let erased = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": taro.id }),
    };
    ctx.chat.handle_event(&erased).await.unwrap();
    let left: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM chat_bot_replies r JOIN chat_messages x ON x.id = r.message_id
         WHERE x.sender_id = $1 AND r.looked_up <> '[]'",
    )
    .bind(taro.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}

/// An unsent question takes along what was looked up for it: what the asker had the bot search for.
#[tokio::test]
async fn an_unsent_question_leaves_nothing_of_what_was_looked_up_for_it() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let things = vec![Thing::own().with("first_class", "数学")];
    let own = FakeLookup::new(BotTool::BOT_TOOL_TIMETABLE, "own_timetable", "lessons", things);
    ctx.chat.add_bot_lookup(own.clone());
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_TIMETABLE, true).await;
    let kept = async |message: &Message| -> Option<serde_json::Value> {
        sqlx::query_scalar("SELECT looked_up FROM chat_bot_replies WHERE message_id = $1")
            .bind(Uuid::parse_str(&message.id).unwrap())
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    let unsend = async |message: &Message| {
        let request = DeleteMessageRequest { message_id: message.id.clone(), ..Default::default() };
        let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &request).await.unwrap();
    };

    let question = ask(&ctx, &taro, &direct.id, "LOOK own_timetable 1限なに？").await;
    let other = ask(&ctx, &taro, &direct.id, "LOOK own_timetable 2限は？").await;
    assert!(kept(&question).await.unwrap().to_string().contains("days"), "the arguments are kept with the question");
    unsend(&question).await;
    assert_eq!(kept(&question).await, None);
    assert!(kept(&other).await.unwrap().to_string().contains("days"), "another question keeps its own");
    // The bot's answers are messages of their own and stay.
    assert_eq!(answers(&ctx, &taro, &direct.id, bot).await.len(), 2);
    unsend(&other).await;
    ask(&ctx, &taro, &direct.id, "ありがとう").await;
    assert!(!stub.last_prompt().contains("数学"), "an answer nobody knows the source of is not read again");

    // One that nothing was looked up for says so still.
    let plain = ask(&ctx, &taro, &direct.id, "こんにちは").await;
    unsend(&plain).await;
    assert_eq!(kept(&plain).await, Some(serde_json::json!([])));

    // Unsent while the bot is still looking.
    let hasty = ctx.text(&taro, &direct.id, "LOOK own_timetable やっぱりいい").await;
    let (id, db) = (Uuid::parse_str(&hasty.id).unwrap(), ctx.app.core.db.clone());
    let unsent = async move {
        let sql = "UPDATE chat_messages SET deleted_at = now(), text = '' WHERE id = $1";
        sqlx::query(sql).bind(id).execute(&db).await.unwrap();
    };
    *own.meanwhile.lock().unwrap() = Some(Box::pin(unsent));
    ctx.chat.answer_as_bot(id).await.unwrap();
    assert!(own.meanwhile.lock().unwrap().is_none(), "it was looked up");
    assert_eq!(kept(&hasty).await, None);
}

/// Who takes back a part of what they show ends the answers made from it, and no others.
#[tokio::test]
async fn an_earlier_answer_ends_with_the_part_it_was_made_from() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hana) = (ctx.app.user("taro").await, ctx.app.user("hana").await);
    consent(&ctx, &hana, true).await;
    let rough = Thing::about(hana.id).with("area", "渋谷区");
    let exact = rough.clone().granted(["exact"]);
    let friends = FakeLookup::new(BotTool::BOT_TOOL_MAP, "friends_on_map", "friends", vec![rough.clone()]);
    ctx.chat.add_bot_lookup(friends.clone());
    bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_MAP, true).await;
    let again = async || {
        ask(&ctx, &taro, &direct.id, "ありがとう").await;
        stub.last_prompt().matches("渋谷区").count()
    };

    ask(&ctx, &taro, &direct.id, "LOOK friends_on_map どこ？").await;
    friends.gives(Some(vec![exact.clone()]));
    assert_eq!(again().await, 1, "more than before takes nothing back");
    ask(&ctx, &taro, &direct.id, "LOOK friends_on_map いまは？").await;
    assert_eq!(again().await, 2);
    friends.gives(Some(vec![rough]));
    assert_eq!(again().await, 1, "the answer from the exact position is gone, the rough one is not");
    friends.gives(Some(vec![exact]));
    assert_eq!(again().await, 2);
}

/// Answers build on answers, so the lookups behind them add up. The bot then lets go of the oldest,
/// never of what it said last.
#[tokio::test]
async fn after_many_lookups_the_bot_still_knows_what_it_said_last() {
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.bot_hourly_limit = 100;
        cfg.bot_conversation_hourly_limit = 100;
    })
    .await;
    let (taro, hana) = (ctx.app.user("taro").await, ctx.app.user("hana").await);
    consent(&ctx, &hana, true).await;
    bot_id(&ctx, &taro).await;
    // As many tools as it takes: each is a lookup of its own.
    for n in 0..20 {
        let name: &'static str = Box::leak(format!("look_{n:02}").into_boxed_str());
        let said: &'static str = Box::leak(format!("こたえ{n:02}").into_boxed_str());
        let things = vec![Thing::about(hana.id).with("at", said)];
        ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_MAP, name, "friends", things));
    }
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_MAP, true).await;
    let mut forgotten = Vec::new();
    for n in 0..20 {
        ask(&ctx, &taro, &direct.id, &format!("LOOK look_{n:02} どこ？")).await;
        if n > 0 && !stub.last_prompt().contains(&format!("こたえ{:02}", n - 1)) {
            forgotten.push(n - 1);
        }
    }
    assert_eq!(forgotten, [16], "once, when there are more behind it than are made again");
}

/// What does not fit is cut from what may be sent, and the model is told of both apart.
#[tokio::test]
async fn a_list_is_cut_after_consent() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let mut people = Vec::new();
    for name in ["quiet1", "quiet2", "quiet3", "open1", "open2", "open3"] {
        let user = ctx.app.user(name).await;
        consent(&ctx, &user, name.starts_with("open")).await;
        people.push(Thing::about(user.id).with("friend", name));
    }
    let mut friends =
        Arc::into_inner(FakeLookup::new(BotTool::BOT_TOOL_MAP, "friends_on_map", "friends", people)).unwrap();
    friends.fits = Some(Fits { most: 2, more: "ask by name", stopped: false });
    ctx.chat.add_bot_lookup(Arc::new(friends));
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_MAP, true).await;
    ask(&ctx, &taro, &direct.id, "LOOK friends_on_map みんなどこ？").await;
    let replies = answers(&ctx, &taro, &direct.id, bot).await;
    let told: serde_json::Value =
        serde_json::from_str(replies.last().unwrap().text.split_once(": ").unwrap().1).unwrap();
    assert_eq!(told["friends"], serde_json::json!([{ "friend": "open1" }, { "friend": "open2" }]));
    assert_eq!(told["more_than_fit"], "ask by name");
    assert_eq!(told["some_left_out"], true);
    assert!(!stub.last_body().to_string().contains("quiet"));
}

/// A yes that stands is not enough: what a friend showed the asker goes neither with a new lookup nor
/// with the bot's earlier answer while a block, a suspension or a leaving account stands against it.
#[tokio::test]
async fn what_a_friend_showed_is_not_sent_across_a_block_or_from_an_account_shut_out() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    consent(&ctx, &hana, true).await;
    let shown = vec![Thing::about(hana.id).with("friend", "はな").with("first_class", "数学")];
    ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_TIMETABLE, "friend_timetables", "friends", shown));
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_TIMETABLE, true).await;
    let told = async || {
        ask(&ctx, &taro, &direct.id, "LOOK friend_timetables FLOAT 1限なに？").await;
        stub.last_body().to_string().contains("数学")
    };
    let set = async |change: &str| {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET {change} WHERE id = $1")))
            .bind(hana.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    assert!(told().await);

    for (blocker, blocked) in [(&taro, &hana), (&hana, &taro)] {
        ctx.block(blocker, blocked).await;
        assert!(!told().await, "a block, whoever made it: {}", stub.last_body());
        ctx.unblock(blocker, blocked).await;
        assert!(told().await);
    }
    for (held, let_go) in [
        ("banned_at = now()", "banned_at = NULL"),
        ("deletion_scheduled_at = now() + interval '30 days'", "deletion_scheduled_at = NULL"),
        ("deleted_at = now()", "deleted_at = NULL"),
    ] {
        set(held).await;
        assert!(!told().await, "{held}: {}", stub.last_body());
        set(let_go).await;
        assert!(told().await, "{let_go}");
    }
}

/// A yes given before the question named what the bot looks up counts for nothing any more, and
/// one to an older wording is refused.
#[tokio::test]
async fn a_yes_to_the_question_as_it_was_before_the_tools_is_asked_for_again() {
    let (ctx, _stub) = start_with_stub(|_| {}).await;
    let hana = ctx.app.user("hana").await;
    consent(&ctx, &hana, true).await;
    agree(&ctx, &hana).await;
    for query in [
        "UPDATE chat_ai_user_settings SET message_use_wording = 3 WHERE user_id = $1",
        "UPDATE chat_bot_agreements SET wording = 2 WHERE user_id = $1",
    ] {
        sqlx::query(query).bind(hana.id).execute(&ctx.app.core.db).await.unwrap();
    }
    let settings = settings_of(&ctx, &hana).await;
    assert!(!settings.allow_message_use && !settings.message_use_answered && !settings.bot_recipient_agreed);
    let older = SetAiMessageConsentRequest { allow: true, wording: 3, ..Default::default() };
    assert_eq!(ctx.reason("Assist", "SetAiMessageConsent", &hana, &older).await, "AI_QUESTION_OUTDATED");

    // Who said no to less is not asked about more.
    let no = SetAiMessageConsentRequest { allow: false, wording: 3, ..Default::default() };
    let _: SetAiMessageConsentResponse = ctx.call("Assist", "SetAiMessageConsent", &hana, &no).await.unwrap();
    let settings = settings_of(&ctx, &hana).await;
    assert!(!settings.allow_message_use && settings.message_use_answered);
}

#[tokio::test]
async fn a_refusal_in_a_chat_completion_is_never_posted_as_the_bots_answer() {
    // OpenAI instead of Anthropic: its refusal is a text beside an empty content.
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.openai_base_url = format!("{}/v1", cfg.anthropic_base_url.trim_end_matches('/'));
        cfg.openai_api_key = "sk-test-key".into();
        cfg.anthropic_api_key = String::new();
    })
    .await;
    let taro = ctx.app.user("taro").await;
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    ask(&ctx, &taro, &direct.id, "教えて").await;
    assert_eq!(stub.count(), 1);
    let replies = answers(&ctx, &taro, &direct.id, bot).await;
    let answer = &replies.last().expect("an answer").text;
    assert!(!answer.contains("I can't help with that request."), "{answer}");
    assert!(answer.contains("お答えできない"), "the fixed refusal: {answer}");
}

/// Whether `user` is asked, in this conversation, if an AI may read their messages.
pub(crate) async fn is_asked(ctx: &Ctx, user: &TestUser, conversation_id: &str) -> bool {
    let request = GetConversationRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
    let response: GetConversationResponse = ctx.call("Conversation", "GetConversation", user, &request).await.unwrap();
    response.conversation.viewer.ask_ai_message_use
}

/// #2138: with nobody having said yes, only the asker's own words are sent, whoever the others are.
#[tokio::test]
async fn in_a_group_where_nobody_answered_only_the_askers_words_are_sent() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("放課後", 3).await;
    let (adult, minor, quiet) = (&members[0], &members[1], &members[2]);
    make_minor(&ctx, minor).await;
    let bot = bot_id(&ctx, &owner).await;
    agree(&ctx, &owner).await;
    agree(&ctx, adult).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    // What an adult's sign-up stored before: "on", which nobody chose.
    sqlx::query(
        "INSERT INTO chat_ai_user_settings (user_id, allow_message_use) VALUES ($1, true)
         ON CONFLICT (user_id) DO UPDATE SET allow_message_use = true",
    )
    .bind(adult.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(!settings_of(&ctx, adult).await.allow_message_use);

    ctx.text(&owner, &group.id, "わたしの話").await;
    ctx.text(adult, &group.id, "おとなの秘密").await;
    ctx.text(minor, &group.id, "こどもの秘密").await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot 集合何時だっけ？").await;
    assert_eq!(stub.count(), 1);
    let prompt = stub.last_prompt();
    assert!(prompt.contains("asker: わたしの話"), "{prompt}");
    assert!(!prompt.contains("秘密") && !prompt.contains("member1:"), "{prompt}");

    // Whoever asked is told that something was left out; the group is not.
    let told = |messages: Vec<Message>| messages.iter().map(|m| m.ai_messages_left_out).collect::<Vec<_>>();
    assert_eq!(told(answers(&ctx, &owner, &group.id, bot).await), [true]);
    for other in [adult, minor, quiet] {
        assert_eq!(told(answers(&ctx, other, &group.id, bot).await), [false]);
    }
    let marked: Vec<Message> =
        ctx.latest(&owner, &group.id).await.into_iter().filter(|message| message.ai_messages_left_out).collect();
    assert_eq!(marked.len(), 1, "only the answer carries it");

    // Those left out are asked there; the asker, and who wrote nothing, are not.
    assert!(is_asked(&ctx, adult, &group.id).await && is_asked(&ctx, minor, &group.id).await);
    assert!(!is_asked(&ctx, &owner, &group.id).await && !is_asked(&ctx, quiet, &group.id).await);

    // "Not now": not asked there again, still not sent, and no answer.
    let later = PutOffAiMessageQuestionRequest { conversation_id: group.id.clone(), ..Default::default() };
    let put_off: PutOffAiMessageQuestionResponse =
        ctx.call("Assist", "PutOffAiMessageQuestion", minor, &later).await.unwrap();
    assert!(!put_off.conversation.viewer.ask_ai_message_use);
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一回").await;
    assert!(!stub.last_prompt().contains("秘密"));
    assert!(!is_asked(&ctx, minor, &group.id).await);
    assert!(!settings_of(&ctx, minor).await.message_use_answered);
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.reason("Assist", "PutOffAiMessageQuestion", &stranger, &later).await, "CONVERSATION_NOT_FOUND");

    // Yes: sent from now on, asked nowhere again. No: neither.
    consent(&ctx, adult, true).await;
    consent(&ctx, minor, false).await;
    assert!(!is_asked(&ctx, adult, &group.id).await);
    ask(&ctx, &owner, &group.id, "@tokuly_bot さいご").await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("おとなの秘密") && !prompt.contains("こどもの秘密"), "{prompt}");
    assert!(!is_asked(&ctx, minor, &group.id).await);
}

/// A block reads like a missing yes to whoever asked, and nothing is said when nothing was left out.
#[tokio::test]
async fn what_a_block_keeps_out_is_told_like_a_missing_yes() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("ふたり", 2).await;
    let (friend, blocker) = (&members[0], &members[1]);
    let bot = bot_id(&ctx, &owner).await;
    agree(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    consent(&ctx, friend, true).await;
    consent(&ctx, blocker, true).await;
    ctx.text(friend, &group.id, "いつもの話").await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot なんの話？").await;
    assert!(answers(&ctx, &owner, &group.id, bot).await.iter().all(|message| !message.ai_messages_left_out));
    ctx.block(blocker, &owner).await;
    ctx.text(blocker, &group.id, "ブロックした人の話").await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot まとめて").await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("いつもの話") && !prompt.contains("ブロックした人"), "{prompt}");
    let told = async || answers(&ctx, &owner, &group.id, bot).await.last().unwrap().ai_messages_left_out;
    assert!(told().await);
    assert!(!is_asked(&ctx, blocker, &group.id).await);
    // The same answer as for somebody whose answer was no.
    ctx.unblock(blocker, &owner).await;
    consent(&ctx, blocker, false).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一回").await;
    assert!(told().await);
}

/// A forward brings another person's words into the bot's direct conversation.
#[tokio::test]
async fn in_its_direct_conversation_the_bot_reads_a_forward_only_with_the_authors_yes() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let bot = bot_id(&ctx, &taro).await;
    let source = ctx.direct(&taro, &hana).await;
    let direct = open_bot(&ctx, &taro).await;
    let forward = async |text: &str| {
        let original = ctx.text(&hana, &source.id, text).await;
        let request = ForwardMessagesRequest {
            message_ids: vec![original.id],
            conversation_ids: vec![direct.id.clone()],
            client_id: client_id(),
            ..Default::default()
        };
        let copies: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", &taro, &request).await.unwrap();
        ctx.chat.answer_as_bot(copies.messages[0].id.parse().unwrap()).await.unwrap();
    };

    // The bot says why it does not answer, and nothing left.
    forward("はなの秘密").await;
    assert_eq!(stub.count(), 0);
    let said = answers(&ctx, &taro, &direct.id, bot).await;
    assert!(said.last().unwrap().text.contains("転送されたメッセージ"), "{}", said.last().unwrap().text);

    // Nor does it go along with the next question; the asker is told.
    ask(&ctx, &taro, &direct.id, "さっきのどう思う？").await;
    assert_eq!(stub.count(), 1);
    assert!(!stub.last_body().to_string().contains("はなの秘密"));
    assert!(answers(&ctx, &taro, &direct.id, bot).await.last().unwrap().ai_messages_left_out);

    consent(&ctx, &hana, true).await;
    forward("はなのおすすめ").await;
    assert_eq!(stub.count(), 2);
    assert!(stub.last_prompt().contains("はなのおすすめ"));
    assert!(!answers(&ctx, &taro, &direct.id, bot).await.last().unwrap().ai_messages_left_out);
}

/// #2174: Tokuly Bot reads nothing of somebody found to be too young, whatever they had answered:
/// messages, forwards, plans, nor its own answers made from them.
#[tokio::test]
async fn the_bot_leaves_out_who_was_found_too_young() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("放課後", 2).await;
    let (child, friend) = (&members[0], &members[1]);
    let bot = bot_id(&ctx, &owner).await;
    let direct = open_bot(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    let plans = vec![plan("カラオケ", "渋谷駅", &[child])];
    ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_PLANS, "my_plans", "plans", plans));
    set_tool(&ctx, &owner, BotTool::BOT_TOOL_PLANS, true).await;
    consent(&ctx, child, true).await;
    consent(&ctx, friend, true).await;
    let original = ctx.text(child, &group.id, "こどもの秘密").await;
    let forward = async |to: &str| {
        let request = ForwardMessagesRequest {
            message_ids: vec![original.id.clone()],
            conversation_ids: vec![to.to_owned()],
            client_id: client_id(),
            ..Default::default()
        };
        let copies: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", &owner, &request).await.unwrap();
        ctx.chat.answer_as_bot(copies.messages[0].id.parse().unwrap()).await.unwrap();
    };

    // While the yes counts, all of it goes, and the bot's answers carry who they were made from.
    ask(&ctx, &owner, &group.id, "@tokuly_bot なんの話？").await;
    assert!(stub.last_prompt().contains("こどもの秘密"));
    forward(&direct.id).await;
    assert!(stub.last_prompt().contains("こどもの秘密"));
    ask(&ctx, &owner, &direct.id, "LOOK my_plans 集合どこ？").await;
    assert!(stub.last_body().to_string().contains("カラオケ"));

    ctx.correct_age(child, 10).await;
    ctx.text(friend, &group.id, "ともだちの話").await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot もう一回").await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("ともだちの話") && !prompt.contains("こどもの秘密"), "{prompt}");
    assert!(!prompt.contains(ANSWER), "its answer drew on the child's words: {prompt}");
    assert!(answers(&ctx, &owner, &group.id, bot).await.last().unwrap().ai_messages_left_out);

    let before = stub.count();
    forward(&direct.id).await;
    assert_eq!(stub.count(), before, "the forward is not sent");
    ask(&ctx, &owner, &direct.id, "LOOK my_plans 集合どこだっけ？").await;
    let sent = stub.last_body().to_string();
    assert!(sent.contains(r#"\"withheld\":[\"title\",\"place\"]"#), "{sent}");
    for words in ["カラオケ", "渋谷駅", "こどもの秘密"] {
        assert!(!sent.contains(words), "{words}: {sent}");
    }
    assert!(!ctx.noted_to_ask(child, &group.id).await);

    // Let in again: asked like anybody who never answered, and still left out until then.
    ctx.correct_age(child, 15).await;
    ask(&ctx, &owner, &group.id, "@tokuly_bot さいご").await;
    assert!(!stub.last_prompt().contains("こどもの秘密"));
    assert!(is_asked(&ctx, child, &group.id).await);
}

/// A question waits for its job: nothing is sent for somebody who was shut out meanwhile.
#[tokio::test]
async fn the_bot_does_not_answer_who_was_shut_out_since_they_asked() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;
    let set = async |change: &str| {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET {change} WHERE id = $1")))
            .bind(taro.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    let born = |years: u32| (chrono::Utc::now().date_naive() - chrono::Months::new(12 * years)).to_string();
    for (held, let_go) in [
        (format!("birthdate = '{}'", born(10)), format!("birthdate = '{}'", born(20))),
        ("banned_at = now()".to_owned(), "banned_at = NULL".to_owned()),
        ("deleted_at = now()".to_owned(), "deleted_at = NULL".to_owned()),
    ] {
        let queued = ctx.text(&taro, &direct.id, "ひみつの話").await;
        set(&held).await;
        ctx.chat.answer_as_bot(queued.id.parse().unwrap()).await.unwrap();
        set(&let_go).await;
        assert_eq!(stub.count(), 0, "{held}");
        assert!(answers(&ctx, &taro, &direct.id, bot).await.is_empty(), "{held}: silent, no fixed text either");
    }
    // Who is leaving still uses the app: what they ask is answered.
    set("deletion_scheduled_at = now() + interval '30 days'").await;
    ask(&ctx, &taro, &direct.id, "さいごにひとつ").await;
    assert_eq!(stub.count(), 1);
}

/// What somebody agreed to for Tokuly Bot while too young is as void as their answer about others' AI.
#[tokio::test]
async fn an_agreement_to_the_bot_given_under_a_wrong_age_does_not_count_again() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let plans = vec![plan("カラオケ", "渋谷駅", &[&taro])];
    ctx.chat.add_bot_lookup(FakeLookup::new(BotTool::BOT_TOOL_PLANS, "my_plans", "plans", plans));
    let direct = open_bot(&ctx, &taro).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_PLANS, true).await;
    ask(&ctx, &taro, &direct.id, "LOOK my_plans 集合どこ？").await;
    let before = stub.count();
    assert!(stub.last_body().to_string().contains("カラオケ"));

    ctx.correct_age(&taro, 10).await;
    ctx.correct_age(&taro, 20).await;
    let settings = settings_of(&ctx, &taro).await;
    assert!(!settings.bot_recipient_agreed && settings.bot_tools_allowed.is_empty());
    ask(&ctx, &taro, &direct.id, "LOOK my_plans もう一回").await;
    assert_eq!(stub.count(), before);

    // Agreed anew, to the same recipient and tool as before: each counts, and each by itself.
    assert!(agree(&ctx, &taro).await.bot_tools_allowed.is_empty());
    ask(&ctx, &taro, &direct.id, "LOOK my_plans もう一回").await;
    assert!(!offered_tools(&stub));
    assert_eq!(set_tool(&ctx, &taro, BotTool::BOT_TOOL_PLANS, true).await.bot_tools_allowed.len(), 1);
    ask(&ctx, &taro, &direct.id, "LOOK my_plans もう一回").await;
    assert!(offered_tools(&stub));
}
