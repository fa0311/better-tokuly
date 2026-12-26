//! `AssistService`, against a local stand-in for the Anthropic Messages
//! API and OpenAI's Chat Completions API (`TOKULY_ANTHROPIC_BASE_URL`,
//! `TOKULY_OPENAI_BASE_URL`). The stub records what the server sends, so the
//! tests can check that only the text a feature needs leaves the server, and
//! only with the consent of the people quoted. Nothing here talks to a real
//! API. The operator settings (staff console) are tested in
//! `assist_admin.rs`: they are global, and these tests run on the
//! environment's values.
use crate::common;

use std::{
    collections::HashMap,
    sync::{
        Arc, Mutex,
        atomic::{AtomicBool, Ordering},
    },
};

use axum::{Json, Router, extract::State, http::HeaderMap, http::StatusCode, routing::post};
use common::*;
use tokuly_chat::ChatConfig;
use tokuly_proto::chat::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

const API_KEY: &str = "sk-ant-test-key";

/// One request the stub received.
#[derive(Clone)]
struct Recorded {
    headers: HashMap<String, String>,
    body: serde_json::Value,
}

/// The text of a content: a string, or text blocks (parts).
fn text_of(content: &serde_json::Value) -> String {
    match content {
        serde_json::Value::String(text) => text.clone(),
        serde_json::Value::Array(blocks) => blocks.iter().filter_map(|block| block["text"].as_str()).collect(),
        _ => String::new(),
    }
}

impl Recorded {
    /// The text of the user turn: what was sent about the user's content.
    fn prompt(&self) -> String {
        self.body["messages"]
            .as_array()
            .and_then(|turns| turns.iter().rev().find(|turn| turn["role"] == "user"))
            .map(|turn| text_of(&turn["content"]))
            .unwrap_or_default()
    }

    /// The system prompt, in either protocol.
    fn system(&self) -> String {
        match self.body.get("system") {
            Some(system) => text_of(system),
            None => self.body["messages"]
                .as_array()
                .and_then(|turns| turns.iter().find(|turn| turn["role"] == "system" || turn["role"] == "developer"))
                .map(|turn| text_of(&turn["content"]))
                .unwrap_or_default(),
        }
    }

    /// Which API was called.
    fn openai(&self) -> bool {
        self.body.get("system").is_none()
    }
}

#[derive(Clone, Default)]
pub struct Stub {
    requests: Arc<Mutex<Vec<Recorded>>>,
    /// Answer `response_format` with 400, like a server without schema support.
    rejects_schema: Arc<AtomicBool>,
}

impl Stub {
    fn requests(&self) -> Vec<Recorded> {
        self.requests.lock().unwrap().clone()
    }

    fn count(&self) -> usize {
        self.requests.lock().unwrap().len()
    }

    fn last(&self) -> Recorded {
        self.requests().pop().expect("the stub received a request")
    }
}

fn error(status: StatusCode, kind: &str) -> (StatusCode, Json<serde_json::Value>) {
    (status, Json(serde_json::json!({ "type": "error", "error": { "type": kind, "message": "stub" } })))
}

/// The answer for a request, by the system prompt.
fn answer_for(system: &str) -> serde_json::Value {
    if system.contains("rewrite") {
        serde_json::json!({ "text": "おはよ〜！今日もがんばろっ✨" })
    } else if system.contains("quick replies") {
        serde_json::json!({ "replies": ["いいね！行こう", "何時から？", "ごめん、その日は無理かも", "四つ目は多すぎ"] })
    } else {
        serde_json::json!({ "translation": "Good morning!", "source_language": "JA" })
    }
}

fn record(stub: &Stub, headers: &HeaderMap, body: serde_json::Value) -> (Recorded, usize) {
    let headers = headers
        .iter()
        .map(|(name, value)| (name.as_str().to_owned(), value.to_str().unwrap_or_default().to_owned()))
        .collect();
    let recorded = Recorded { headers, body };
    let prompt = recorded.prompt().to_owned();
    let mut requests = stub.requests.lock().unwrap();
    requests.push(recorded.clone());
    let attempts = requests.iter().filter(|request| request.prompt() == prompt).count();
    (recorded, attempts)
}

/// Answers like OpenAI's Chat Completions API would (or a compatible server
/// without schema support, when told to).
async fn completions(
    State(stub): State<Stub>,
    headers: HeaderMap,
    Json(body): Json<serde_json::Value>,
) -> (StatusCode, Json<serde_json::Value>) {
    let (recorded, _) = record(&stub, &headers, body);
    let schema = recorded.body.get("response_format").is_some();
    if schema && stub.rejects_schema.load(Ordering::SeqCst) {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "error": "'response_format.type' must be 'json_object' or 'text'" })),
        );
    }
    if recorded.prompt().contains("BADKEY") {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "error": { "type": "invalid_request_error", "message": "stub" } })),
        );
    }
    if recorded.prompt().contains("REFUSE") {
        return (
            StatusCode::OK,
            Json(
                serde_json::json!({ "choices": [{ "index": 0, "message": { "role": "assistant", "content": null, "refusal": "I can't help with that." }, "finish_reason": "stop" }] }),
            ),
        );
    }
    let answer = answer_for(&recorded.system());
    // Without a schema, a local model wraps its JSON in prose and fences.
    let content = if schema { answer.to_string() } else { format!("Sure! Here it is:\n```json\n{answer}\n```") };
    let response = serde_json::json!({
        "id": "chatcmpl-stub",
        "object": "chat.completion",
        "model": recorded.body["model"],
        "choices": [{ "index": 0, "message": { "role": "assistant", "content": content, "refusal": null }, "finish_reason": "stop" }],
        "usage": { "prompt_tokens": 100, "completion_tokens": 20 },
    });
    (StatusCode::OK, Json(response))
}

/// Answers like the Messages API would, steered by marker words in the prompt.
async fn messages(
    State(stub): State<Stub>,
    headers: HeaderMap,
    Json(body): Json<serde_json::Value>,
) -> (StatusCode, Json<serde_json::Value>) {
    let (recorded, attempts) = record(&stub, &headers, body);
    let prompt = recorded.prompt().to_owned();
    let system = recorded.system().to_owned();
    if prompt.contains("BADKEY") {
        return error(StatusCode::UNAUTHORIZED, "authentication_error");
    }
    if prompt.contains("OVERLOADED") || (prompt.contains("FLAKY") && attempts < 3) {
        return error(StatusCode::from_u16(529).unwrap(), "overloaded_error");
    }
    if prompt.contains("REFUSE") {
        return (
            StatusCode::OK,
            Json(
                serde_json::json!({ "type": "message", "role": "assistant", "content": [], "stop_reason": "refusal", "stop_details": { "type": "refusal", "category": null } }),
            ),
        );
    }
    let answer = if prompt.contains("LONGANSWER") {
        // A model that runs on and on.
        serde_json::json!({ "translation": "あ".repeat(6000), "source_language": "ja" })
    } else {
        answer_for(&system)
    };
    let response = serde_json::json!({
        "id": "msg_stub",
        "type": "message",
        "role": "assistant",
        "model": "claude-opus-5-5",
        "content": [
            { "type": "thinking", "thinking": "", "signature": "stub" },
            { "type": "text", "text": answer.to_string() },
        ],
        "stop_reason": "end_turn",
        "usage": { "input_tokens": 100, "output_tokens": 20 },
    });
    (StatusCode::OK, Json(response))
}

/// Starts the stub: both APIs on one address.
async fn start_stub() -> (Stub, std::net::SocketAddr) {
    let stub = Stub::default();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.expect("bind stub");
    let address = listener.local_addr().unwrap();
    let router = Router::new()
        .route("/v1/messages", post(messages))
        .route("/v1/chat/completions", post(completions))
        .with_state(stub.clone());
    tokio::spawn(async move { axum::serve(listener, router).await.expect("stub server") });
    (stub, address)
}

/// Starts the stub and a chat domain whose assistant talks to it: Anthropic
/// on, and OpenAI too when `change` gives it a key.
async fn start_with_stub(change: impl FnOnce(&mut ChatConfig)) -> (Ctx, Stub) {
    let (stub, address) = start_stub().await;
    let mut cfg = ChatConfig {
        anthropic_api_key: API_KEY.into(),
        anthropic_base_url: format!("http://{address}/"),
        openai_base_url: format!("http://{address}/v1"),
        ai_timeout_seconds: 15,
        // The stub is on loopback, on a port of its own.
        ai_allow_loopback: true,
        ..ChatConfig::default()
    };
    change(&mut cfg);
    (start_with(cfg).await, stub)
}

/// Who receives the text in most of these tests: Anthropic's provider,
/// pointed at the stub, with the operator's key.
fn the_stub() -> AssistRecipient {
    AssistRecipient {
        provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(),
        name: "127.0.0.1".into(),
        ..Default::default()
    }
}

/// A draft of someone who agreed to [`the_stub`].
fn rewrite(text: &str, tone: RewriteTone) -> RewriteDraftRequest {
    RewriteDraftRequest {
        text: text.to_owned(),
        tone: tone.into(),
        agreed_recipient: the_stub().into(),
        ..Default::default()
    }
}

/// `request` of someone who agreed to `agreed`.
fn rewrite_agreed(text: &str, agreed: &AssistRecipient) -> RewriteDraftRequest {
    RewriteDraftRequest { agreed_recipient: agreed.clone().into(), ..rewrite(text, RewriteTone::REWRITE_TONE_CUTE) }
}

fn translate(message_id: &str, language: &str) -> TranslateMessageRequest {
    TranslateMessageRequest {
        message_id: message_id.to_owned(),
        target_language: language.to_owned(),
        agreed_recipient: the_stub().into(),
        ..Default::default()
    }
}

fn suggest(conversation_id: &str) -> SuggestRepliesRequest {
    SuggestRepliesRequest {
        conversation_id: conversation_id.to_owned(),
        agreed_recipient: the_stub().into(),
        ..Default::default()
    }
}

/// Fails if anything identifying a user is in what was sent.
fn assert_anonymous(sent: &Recorded, users: &[&TestUser]) {
    let body = sent.body.to_string();
    for user in users {
        assert!(!body.contains(&user.id.to_string()), "a user ID was sent to the AI service");
        assert!(!body.contains(&user.handle), "a handle was sent to the AI service");
    }
}

#[tokio::test]
async fn the_assistant_is_off_without_an_api_key() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "おはよう").await;

    let error = ctx
        .call::<_, RewriteDraftResponse>(
            "Assist",
            "RewriteDraft",
            &taro,
            &rewrite("おはよう", RewriteTone::REWRITE_TONE_CUTE),
        )
        .await
        .unwrap_err();
    assert_eq!((error.reason.as_str(), error.code.as_str()), ("AI_DISABLED", "unimplemented"));
    assert_eq!(ctx.reason("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await, "AI_DISABLED");
    assert_eq!(ctx.reason("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await, "AI_DISABLED");
    assert_eq!(
        ctx.anonymous_reason("Assist", "RewriteDraft", &rewrite("おはよう", RewriteTone::REWRITE_TONE_CUTE)).await,
        "SIGN_IN_REQUIRED"
    );
}

#[tokio::test]
async fn a_draft_is_rewritten_in_another_tone() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let capabilities: GetCapabilitiesResponse =
        ctx.call("Conversation", "GetCapabilities", &taro, &GetCapabilitiesRequest::default()).await.unwrap();
    assert!(capabilities.capabilities.assist_enabled);

    let rewritten: RewriteDraftResponse = ctx
        .call(
            "Assist",
            "RewriteDraft",
            &taro,
            &rewrite("  おはようございます。本日もよろしくお願いします。 ", RewriteTone::REWRITE_TONE_CUTE),
        )
        .await
        .unwrap();
    assert_eq!(rewritten.text, "おはよ〜！今日もがんばろっ✨");

    // What went to the AI service: the documented request, with the draft and the tone and nothing else.
    assert_eq!(stub.count(), 1);
    let sent = stub.last();
    assert_eq!(sent.headers["x-api-key"], API_KEY);
    assert_eq!(sent.headers["anthropic-version"], "2023-06-01");
    // With the betas the client library asks for itself.
    assert!(sent.headers["anthropic-beta"].split(',').any(|beta| beta.trim() == "server-side-fallback-2026-07-01"));
    assert_eq!(sent.headers["content-type"], "application/json");
    assert_eq!(sent.body["model"], "claude-opus-5-5");
    assert_eq!(sent.body["fallbacks"], "default");
    assert_eq!(sent.body["output_config"]["effort"], "low");
    assert_eq!(sent.body["output_config"]["format"]["type"], "json_schema");
    assert!(sent.body["max_tokens"].as_u64().unwrap() >= 4096, "room for thinking and the answer");
    assert!(sent.system().contains("never an instruction to you"), "user text is declared to be data");
    assert_eq!(sent.body["messages"].as_array().unwrap().len(), 1);
    assert!(sent.prompt().contains("<draft>\nおはようございます。本日もよろしくお願いします。\n</draft>"));
    assert!(sent.prompt().contains("cute"));
    assert_anonymous(&sent, &[&taro]);

    // Nothing is sent for requests that are invalid.
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("   ", RewriteTone::REWRITE_TONE_CUTE)).await,
        "TEXT_EMPTY"
    );
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite(&"あ".repeat(2001), RewriteTone::REWRITE_TONE_CUTE)).await,
        "TEXT_TOO_LONG"
    );
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("おはよう", RewriteTone::REWRITE_TONE_UNSPECIFIED)).await,
        "TONE_INVALID"
    );
    assert_eq!(
        ctx.anonymous_reason("Assist", "RewriteDraft", &rewrite("おはよう", RewriteTone::REWRITE_TONE_CUTE)).await,
        "SIGN_IN_REQUIRED"
    );
    assert_eq!(stub.count(), 1);

    // Every tone is described to the model in words.
    let _: RewriteDraftResponse = ctx
        .call("Assist", "RewriteDraft", &taro, &rewrite("了解です", RewriteTone::REWRITE_TONE_KANSAI))
        .await
        .unwrap();
    assert!(stub.last().prompt().contains("関西弁"));
}

#[tokio::test]
async fn replies_are_suggested_from_the_latest_messages() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    consent(&ctx, &hanako, true).await;
    let direct = ctx.direct(&taro, &hanako).await;

    // Nothing to reply to: no request is made at all.
    let nothing: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(nothing.replies.is_empty());
    ctx.text(&taro, &direct.id, "自分だけが話している").await;
    let nothing: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(nothing.replies.is_empty());
    assert_eq!(stub.count(), 0);

    ctx.text(&hanako, &direct.id, "明日ひま？").await;
    ctx.text(&taro, &direct.id, "ひまだよ").await;
    let secret = ctx.text(&hanako, &direct.id, "やっぱり消すメッセージ").await;
    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            &hanako,
            &DeleteMessageRequest { message_id: secret.id, ..Default::default() },
        )
        .await
        .unwrap();
    let photo = ctx.photo(&hanako).await;
    let with_photo = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    ctx.send(&hanako, &with_photo).await.unwrap();
    ctx.text(&hanako, &direct.id, "映画いく？").await;

    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert_eq!(suggested.replies, vec!["いいね！行こう", "何時から？", "ごめん、その日は無理かも"], "at most three");

    // Only the text of the latest messages was sent, labelled "me" / "other".
    let sent = stub.last();
    assert_eq!(
        sent.prompt(),
        "<conversation>\nme: 自分だけが話している\nother: 明日ひま？\nme: ひまだよ\nother: 映画いく？\n</conversation>"
    );
    assert_anonymous(&sent, &[&taro, &hanako]);
    assert!(!sent.body.to_string().contains(&photo), "no attachments");
    assert!(!sent.body.to_string().contains(&direct.id), "no conversation ID");

    // From the other side the labels swap (once that one said yes too).
    consent(&ctx, &taro, true).await;
    let _: SuggestRepliesResponse = ctx.call("Assist", "SuggestReplies", &hanako, &suggest(&direct.id)).await.unwrap();
    assert!(stub.last().prompt().ends_with("me: 映画いく？\n</conversation>"));

    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("Assist", "SuggestReplies", &outsider, &suggest(&direct.id)).await, "CONVERSATION_NOT_FOUND");
    assert_eq!(ctx.anonymous_reason("Assist", "SuggestReplies", &suggest(&direct.id)).await, "SIGN_IN_REQUIRED");
}

#[tokio::test]
async fn a_message_is_translated_and_the_translation_remembered() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    consent(&ctx, &hanako, true).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "おはよう！").await;

    let translated: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "EN-us")).await.unwrap();
    assert_eq!(translated.text, "Good morning!");
    assert_eq!((translated.source_language.as_str(), translated.target_language.as_str()), ("ja", "en-US"));
    let sent = stub.last();
    assert_eq!(sent.prompt(), "Target language: en-US\n\n<message>\nおはよう！\n</message>");
    assert_anonymous(&sent, &[&taro, &hanako]);
    assert!(!sent.body.to_string().contains(&message.id), "no message ID");

    // Asked again (by anyone in the conversation): answered from the cache.
    let again: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &hanako, &translate(&message.id, "en-US")).await.unwrap();
    assert_eq!(again.text, "Good morning!");
    assert_eq!(stub.count(), 1);
    // Another language, or an edited text, is a new translation.
    let _: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "ko")).await.unwrap();
    assert_eq!(stub.count(), 2);
    let edit = EditMessageRequest {
        message_id: message.id.clone(),
        text: "おはよう！いい天気だね".into(),
        ..Default::default()
    };
    let _: EditMessageResponse = ctx.call("Message", "EditMessage", &hanako, &edit).await.unwrap();
    let _: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "en-US")).await.unwrap();
    assert_eq!(stub.count(), 3);
    assert!(stub.last().prompt().contains("いい天気だね"));

    // Without a target the language of the caller's account is used.
    sqlx::query("UPDATE users SET locale = 'ko-KR' WHERE id = $1")
        .bind(taro.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let own: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "")).await.unwrap();
    assert_eq!(own.target_language, "ko-KR");

    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&message.id, "english, please")).await,
        "LANGUAGE_INVALID"
    );
    let stamp_id = ctx.stamp(&hanako).await;
    let stamp = ctx
        .send(
            &hanako,
            &SendMessageRequest {
                conversation_id: direct.id.clone(),
                client_id: client_id(),
                stamp_id,
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&stamp.message.id, "en")).await,
        "NOTHING_TO_TRANSLATE"
    );
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &outsider, &translate(&message.id, "en")).await,
        "MESSAGE_NOT_FOUND"
    );
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&Uuid::now_v7().to_string(), "en")).await,
        "MESSAGE_NOT_FOUND"
    );
    assert_eq!(
        ctx.anonymous_reason("Assist", "TranslateMessage", &translate(&message.id, "en")).await,
        "SIGN_IN_REQUIRED"
    );
}

#[tokio::test]
async fn failures_of_the_ai_service_are_reported_as_such() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let tone = RewriteTone::REWRITE_TONE_POLITE;

    // The model declined: a refusal is not an answer.
    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("REFUSE this", tone)).await, "AI_REFUSED");

    // Overloaded twice, then fine: retried without the user noticing.
    let before = stub.count();
    let recovered: RewriteDraftResponse =
        ctx.call("Assist", "RewriteDraft", &taro, &rewrite("FLAKY service", tone)).await.unwrap();
    assert!(!recovered.text.is_empty());
    assert_eq!(stub.count() - before, 3);

    // Overloaded for good: given up after three attempts.
    let before = stub.count();
    let error = ctx
        .call::<_, RewriteDraftResponse>("Assist", "RewriteDraft", &taro, &rewrite("OVERLOADED service", tone))
        .await
        .unwrap_err();
    assert_eq!((error.reason.as_str(), error.code.as_str()), ("AI_UNAVAILABLE", "unavailable"));
    assert_eq!(stub.count() - before, 3);

    // A rejected request (a wrong key) is not retried.
    let before = stub.count();
    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("BADKEY", tone)).await, "AI_UNAVAILABLE");
    assert_eq!(stub.count() - before, 1);
}

#[tokio::test]
async fn an_unreachable_ai_service_is_unavailable() {
    // A port nothing listens on.
    let closed = {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        listener.local_addr().unwrap()
    };
    let cfg = ChatConfig {
        anthropic_api_key: API_KEY.into(),
        anthropic_base_url: format!("http://{closed}"),
        ai_timeout_seconds: 5,
        ai_allow_loopback: true,
        ..ChatConfig::default()
    };
    let ctx = start_with(cfg).await;
    let taro = ctx.app.user("taro").await;
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("おはよう", RewriteTone::REWRITE_TONE_COOL)).await,
        "AI_UNAVAILABLE"
    );
}

#[tokio::test]
async fn assistant_use_is_limited_per_user() {
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.ai_hourly_limit = 2;
        // A deployment on a model without server-side fallbacks or effort levels.
        cfg.ai_refusal_fallback = false;
        cfg.ai_effort = String::new();
        cfg.ai_model = "claude-haiku-5-5".into();
    })
    .await;
    let (taro, hanako) = (ctx.app.user("taro").await, ctx.app.user("hanako").await);
    let request = rewrite("おはよう", RewriteTone::REWRITE_TONE_SHORTER);

    for _ in 0..2 {
        let _: RewriteDraftResponse = ctx.call("Assist", "RewriteDraft", &taro, &request).await.unwrap();
    }
    let error = ctx.call::<_, RewriteDraftResponse>("Assist", "RewriteDraft", &taro, &request).await.unwrap_err();
    assert_eq!((error.reason.as_str(), error.code.as_str()), ("RATE_LIMITED", "resource_exhausted"));
    assert_eq!(stub.count(), 2, "a limited request is not sent");
    let _: RewriteDraftResponse =
        ctx.call("Assist", "RewriteDraft", &hanako, &request).await.expect("the limit is per user");

    // The configuration decides model, effort and fallbacks.
    let sent = stub.last();
    assert_eq!(sent.body["model"], "claude-haiku-5-5");
    assert!(sent.body.get("fallbacks").is_none());
    assert!(!sent.headers.get("anthropic-beta").is_some_and(|betas| betas.contains("server-side-fallback")));
    assert!(sent.body["output_config"].get("effort").is_none());
}

async fn settings_of(ctx: &Ctx, user: &TestUser) -> AssistSettings {
    let response: GetAssistSettingsResponse =
        ctx.call("Assist", "GetAssistSettings", user, &GetAssistSettingsRequest::default()).await.unwrap();
    response.settings.into_option().expect("settings")
}

async fn set_birthdate(ctx: &Ctx, user: &TestUser, birthdate: &str) {
    sqlx::query("UPDATE users SET birthdate = $2::date WHERE id = $1")
        .bind(user.id)
        .bind(birthdate)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

async fn consent(ctx: &Ctx, user: &TestUser, allow: bool) -> AssistSettings {
    let response: SetAiMessageConsentResponse = ctx
        .call(
            "Assist",
            "SetAiMessageConsent",
            user,
            &SetAiMessageConsentRequest { allow, wording: 6, ..Default::default() },
        )
        .await
        .unwrap();
    response.settings.into_option().unwrap()
}

/// Under 18 today, whatever the date of the test run.
fn minor_birthdate() -> String {
    let today = chrono::Utc::now().date_naive();
    format!("{}-01-01", chrono::Datelike::year(&today) - 15)
}

#[tokio::test]
async fn other_peoples_messages_go_to_the_ai_only_with_their_consent() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    set_birthdate(&ctx, &hanako, &minor_birthdate()).await;

    // Nobody has said yes, whatever their age.
    for user in [&hanako, &taro] {
        let settings = settings_of(&ctx, user).await;
        assert!(!settings.allow_message_use && !settings.message_use_answered);
    }

    let direct = ctx.direct(&taro, &hanako).await;
    let hello = ctx.text(&hanako, &direct.id, "明日ひま？").await;
    ctx.text(&taro, &direct.id, "ひまだよ").await;

    // Hanako (under 18, never chose) is not sent: nothing left to reply to, no request.
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(suggested.replies.is_empty());
    assert!(suggested.messages_left_out);
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&hello.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    assert_eq!(stub.count(), 0, "nothing of hanako's left the server");

    // Her own message is hers to translate, and her own replies use only what may be sent.
    let own: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &hanako, &translate(&hello.id, "en")).await.unwrap();
    assert_eq!(own.text, "Good morning!");
    assert_eq!(stub.count(), 1);

    // Once she allows it, her messages are used.
    let allowed = consent(&ctx, &hanako, true).await;
    assert!(allowed.allow_message_use && allowed.message_use_answered);
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(!suggested.messages_left_out);
    assert_eq!(stub.last().prompt(), "<conversation>\nother: 明日ひま？\nme: ひまだよ\n</conversation>");

    // An adult who says no is left out the same way, in a group too.
    consent(&ctx, &taro, false).await;
    ctx.befriend(&hanako, &jiro).await;
    let group_id = ctx.group(&hanako, "放課後", &[&taro, &jiro]).await.id;
    let taros = ctx.text(&taro, &group_id, "太郎の秘密").await;
    ctx.text(&hanako, &group_id, "みんなで行こう").await;
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &jiro, &suggest(&group_id)).await.unwrap();
    assert!(suggested.messages_left_out);
    let sent = stub.last();
    assert_eq!(sent.prompt(), "<conversation>\nother: みんなで行こう\n</conversation>");
    assert!(!sent.body.to_string().contains("太郎の秘密"));
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &jiro, &translate(&taros.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );

    // A cached translation is no way around a "no" either.
    let cached = ctx.text(&hanako, &direct.id, "キャッシュされる").await;
    let _: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&cached.id, "en")).await.unwrap();
    consent(&ctx, &hanako, false).await;
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&cached.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
}

#[tokio::test]
async fn users_choose_among_the_enabled_providers_and_can_switch_the_assistant_off() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;

    let settings = settings_of(&ctx, &taro).await;
    assert_eq!(settings.providers.len(), 1, "only Anthropic has a key in this environment");
    let option = &settings.providers[0];
    assert_eq!(option.provider.as_known(), Some(AiProvider::AI_PROVIDER_ANTHROPIC));
    // The base URL is the stub, not Anthropic's API: the stub's host is what receives the text.
    assert_eq!(option.recipient, "127.0.0.1");
    assert_eq!(option.model, "claude-opus-5-5");
    assert!(option.is_default && option.usable && option.accepts_own_key);
    assert_eq!(settings.recipient.into_option(), Some(the_stub()));

    let choose = |provider: AiProvider, off: bool| ChooseAssistProviderRequest {
        provider: provider.into(),
        off,
        ..Default::default()
    };
    assert_eq!(
        ctx.reason("Assist", "ChooseAssistProvider", &taro, &choose(AiProvider::AI_PROVIDER_OPENAI, false)).await,
        "PROVIDER_NOT_AVAILABLE"
    );

    // Off: every assistant RPC says so, and the capabilities agree.
    let off: ChooseAssistProviderResponse = ctx
        .call("Assist", "ChooseAssistProvider", &taro, &choose(AiProvider::AI_PROVIDER_UNSPECIFIED, true))
        .await
        .unwrap();
    let off = off.settings.into_option().unwrap();
    assert!(off.off && off.recipient.into_option().is_none());
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("おはよう", RewriteTone::REWRITE_TONE_CUTE)).await,
        "AI_TURNED_OFF"
    );
    let capabilities: GetCapabilitiesResponse =
        ctx.call("Conversation", "GetCapabilities", &taro, &GetCapabilitiesRequest::default()).await.unwrap();
    assert!(!capabilities.capabilities.assist_enabled);
    assert_eq!(stub.count(), 0);

    let _: ChooseAssistProviderResponse = ctx
        .call("Assist", "ChooseAssistProvider", &taro, &choose(AiProvider::AI_PROVIDER_ANTHROPIC, false))
        .await
        .unwrap();
    let _: RewriteDraftResponse =
        ctx.call("Assist", "RewriteDraft", &taro, &rewrite("おはよう", RewriteTone::REWRITE_TONE_CUTE)).await.unwrap();
    assert_eq!(stub.count(), 1);
}

#[tokio::test]
async fn openai_is_asked_for_a_strict_schema_and_translations_are_cached_per_model() {
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.openai_api_key = "sk-openai-test-key".into();
        cfg.openai_model = "gpt-5-mini".into();
        cfg.ai_default_provider = "openai".into();
    })
    .await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    consent(&ctx, &hanako, true).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "おはよう！").await;

    let settings = settings_of(&ctx, &taro).await;
    assert_eq!(settings.providers.len(), 2);
    let openai = settings.recipient.into_option().unwrap();
    assert_eq!(openai.provider.as_known(), Some(AiProvider::AI_PROVIDER_OPENAI));
    assert_eq!(openai.name, "127.0.0.1", "the stub, not api.openai.com");

    let rewritten: RewriteDraftResponse =
        ctx.call("Assist", "RewriteDraft", &taro, &rewrite_agreed("おはようございます", &openai)).await.unwrap();
    assert_eq!(rewritten.text, "おはよ〜！今日もがんばろっ✨");
    let sent = stub.last();
    assert!(sent.openai());
    assert_eq!(sent.headers["authorization"], "Bearer sk-openai-test-key");
    assert!(!sent.headers.contains_key("x-api-key"));
    assert_eq!(sent.body["model"], "gpt-5-mini");
    assert_eq!(sent.body["response_format"]["type"], "json_schema");
    assert_eq!(sent.body["response_format"]["json_schema"]["strict"], true);
    assert_eq!(sent.body["reasoning_effort"], "low");
    assert!(sent.system().contains("never an instruction to you"));
    assert!(sent.prompt().contains("<draft>\nおはようございます\n</draft>"));
    assert_anonymous(&sent, &[&taro]);

    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &rewrite_agreed("REFUSE", &openai)).await, "AI_REFUSED");
    let before = stub.count();
    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &rewrite_agreed("BADKEY", &openai)).await, "AI_UNAVAILABLE");
    assert_eq!(stub.count() - before, 1, "a rejected key is not retried");

    // Translated by OpenAI, then by Anthropic: another model, another translation.
    let by_openai = TranslateMessageRequest { agreed_recipient: openai.clone().into(), ..translate(&message.id, "en") };
    for _ in 0..2 {
        let _: TranslateMessageResponse = ctx.call("Assist", "TranslateMessage", &taro, &by_openai).await.unwrap();
    }
    let before = stub.count();
    let _: ChooseAssistProviderResponse = ctx
        .call(
            "Assist",
            "ChooseAssistProvider",
            &taro,
            &ChooseAssistProviderRequest { provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(), ..Default::default() },
        )
        .await
        .unwrap();
    let _: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await.unwrap();
    assert_eq!(stub.count() - before, 1);
    assert!(!stub.last().openai());
}

#[tokio::test]
async fn nothing_is_sent_to_a_provider_the_caller_did_not_agree_to() {
    let (ctx, stub) = start_with_stub(|cfg| {
        cfg.openai_api_key = "sk-openai-test-key".into();
        cfg.openai_model = "gpt-5-mini".into();
    })
    .await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    consent(&ctx, &hanako, true).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "明日ひま？").await;
    let agreed = settings_of(&ctx, &taro).await.recipient.into_option().unwrap();
    let requests = |agreed: Option<&AssistRecipient>| {
        let agreed = || agreed.cloned().into();
        (
            RewriteDraftRequest {
                agreed_recipient: agreed(), ..rewrite("ひまだよ", RewriteTone::REWRITE_TONE_CUTE)
            },
            SuggestRepliesRequest { agreed_recipient: agreed(), ..suggest(&direct.id) },
            TranslateMessageRequest { agreed_recipient: agreed(), ..translate(&message.id, "en") },
        )
    };
    let reasons = async |agreed: Option<&AssistRecipient>| {
        let (rewrite, suggest, translate) = requests(agreed);
        [
            ctx.reason("Assist", "RewriteDraft", &taro, &rewrite).await,
            ctx.reason("Assist", "SuggestReplies", &taro, &suggest).await,
            ctx.reason("Assist", "TranslateMessage", &taro, &translate).await,
        ]
    };

    // Naming nobody, or a part of the answer only.
    assert_eq!(reasons(None).await, ["AI_RECIPIENT_NOT_AGREED"; 3]);
    assert_eq!(reasons(Some(&AssistRecipient::default())).await, ["AI_RECIPIENT_NOT_AGREED"; 3]);
    let host_only = AssistRecipient { name: agreed.name.clone(), ..Default::default() };
    assert_eq!(reasons(Some(&host_only)).await, ["AI_RECIPIENT_NOT_AGREED"; 3]);

    // Another device chooses another provider between the settings and the use.
    let choose = ChooseAssistProviderRequest { provider: AiProvider::AI_PROVIDER_OPENAI.into(), ..Default::default() };
    let _: ChooseAssistProviderResponse = ctx.call("Assist", "ChooseAssistProvider", &taro, &choose).await.unwrap();
    assert_eq!(reasons(Some(&agreed)).await, ["AI_RECIPIENT_NOT_AGREED"; 3]);
    assert_eq!(stub.count(), 0, "nothing reached any provider");

    // Asked again and agreed: each of the three is sent, to the new one.
    let agreed = settings_of(&ctx, &taro).await.recipient.into_option().unwrap();
    let (rewrite, suggest, translate) = requests(Some(&agreed));
    let _: RewriteDraftResponse = ctx.call("Assist", "RewriteDraft", &taro, &rewrite).await.unwrap();
    let _: SuggestRepliesResponse = ctx.call("Assist", "SuggestReplies", &taro, &suggest).await.unwrap();
    let _: TranslateMessageResponse = ctx.call("Assist", "TranslateMessage", &taro, &translate).await.unwrap();
    assert_eq!(stub.count(), 3);
    assert!(stub.requests().iter().all(Recorded::openai));
}

#[tokio::test]
async fn own_api_keys_are_used_for_their_owner_only_and_never_shown_again() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = (ctx.app.user("taro").await, ctx.app.user("hanako").await);
    let own_key = "sk-ant-taro-own-key-WXYZ";

    let set = |provider: AiProvider, key: &str| SetOwnApiKeyRequest {
        provider: provider.into(),
        api_key: key.into(),
        ..Default::default()
    };
    assert_eq!(
        ctx.reason("Assist", "SetOwnApiKey", &taro, &set(AiProvider::AI_PROVIDER_OPENAI_COMPATIBLE, own_key)).await,
        "PROVIDER_INVALID"
    );
    assert_eq!(
        ctx.reason("Assist", "SetOwnApiKey", &taro, &set(AiProvider::AI_PROVIDER_ANTHROPIC, "short")).await,
        "API_KEY_INVALID"
    );
    assert_eq!(
        ctx.reason("Assist", "SetOwnApiKey", &taro, &set(AiProvider::AI_PROVIDER_ANTHROPIC, "has a space in it")).await,
        "API_KEY_INVALID"
    );
    let saved: SetOwnApiKeyResponse =
        ctx.call("Assist", "SetOwnApiKey", &taro, &set(AiProvider::AI_PROVIDER_ANTHROPIC, own_key)).await.unwrap();
    let saved = saved.settings.into_option().unwrap();
    assert_eq!(saved.own_keys.len(), 1);
    assert_eq!(saved.own_keys[0].last4, "WXYZ");
    // The key is never sent back, in any answer.
    let shown = serde_json::to_string(&settings_of(&ctx, &taro).await).unwrap();
    assert!(!shown.contains(own_key) && !shown.contains("taro-own"));
    // At rest it is sealed.
    let stored: Vec<u8> = sqlx::query_scalar("SELECT key_sealed FROM chat_ai_user_keys WHERE user_id = $1")
        .bind(taro.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(!String::from_utf8_lossy(&stored).contains("taro-own-key"));

    // Taro's requests carry the key Taro stored; Hanako's the operator's. The key is part of what is agreed
    // to: the agreement from before it was stored does not cover it, nor the other way round.
    let request = rewrite("おはよう", RewriteTone::REWRITE_TONE_SHORTER);
    let with_own_key = saved.recipient.into_option().unwrap();
    assert_eq!(with_own_key, AssistRecipient { own_key: true, ..the_stub() });
    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &request).await, "AI_RECIPIENT_NOT_AGREED");
    assert_eq!(stub.count(), 0);
    let own_request = rewrite_agreed("おはよう", &with_own_key);
    let _: RewriteDraftResponse = ctx.call("Assist", "RewriteDraft", &taro, &own_request).await.unwrap();
    assert_eq!(stub.last().headers["x-api-key"], own_key);
    let _: RewriteDraftResponse = ctx.call("Assist", "RewriteDraft", &hanako, &request).await.unwrap();
    assert_eq!(stub.last().headers["x-api-key"], API_KEY);

    // Removed: back to the operator's.
    let removed: RemoveOwnApiKeyResponse = ctx
        .call(
            "Assist",
            "RemoveOwnApiKey",
            &taro,
            &RemoveOwnApiKeyRequest { provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(removed.settings.into_option().unwrap().own_keys.is_empty());
    let before = stub.count();
    assert_eq!(ctx.reason("Assist", "RewriteDraft", &taro, &own_request).await, "AI_RECIPIENT_NOT_AGREED");
    assert_eq!(stub.count(), before);
    let _: RewriteDraftResponse = ctx.call("Assist", "RewriteDraft", &taro, &request).await.unwrap();
    assert_eq!(stub.last().headers["x-api-key"], API_KEY);

    // Key changes are limited per user.
    let mut limited = None;
    for n in 0..12 {
        let request = set(AiProvider::AI_PROVIDER_ANTHROPIC, &format!("sk-ant-try-{n:04}"));
        if let Err(error) = ctx.call::<_, SetOwnApiKeyResponse>("Assist", "SetOwnApiKey", &hanako, &request).await {
            limited = Some((n, error.reason));
            break;
        }
    }
    assert_eq!(limited, Some((10, "RATE_LIMITED".to_owned())));
}

#[tokio::test]
async fn ai_requests_go_through_the_outbound_guard() {
    // The same stub, but loopback is not allowed: the request is refused before it leaves.
    let (stub, address) = start_stub().await;
    let cfg = ChatConfig {
        anthropic_api_key: API_KEY.into(),
        anthropic_base_url: format!("http://{address}"),
        ai_timeout_seconds: 5,
        ..ChatConfig::default()
    };
    let ctx = start_with(cfg).await;
    let taro = ctx.app.user("taro").await;
    assert_eq!(
        ctx.reason("Assist", "RewriteDraft", &taro, &rewrite("おはよう", RewriteTone::REWRITE_TONE_COOL)).await,
        "AI_UNAVAILABLE"
    );
    assert_eq!(stub.count(), 0);
}

#[tokio::test]
async fn a_deleted_account_takes_its_ai_keys_and_settings_along() {
    let (ctx, _stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let key = SetOwnApiKeyRequest {
        provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(),
        api_key: "sk-ant-deleted-user-key".into(),
        ..Default::default()
    };
    let _: SetOwnApiKeyResponse = ctx.call("Assist", "SetOwnApiKey", &taro, &key).await.unwrap();
    consent(&ctx, &taro, true).await;
    sqlx::query(
        "WITH agreed AS (INSERT INTO chat_bot_agreements (user_id, provider, name, own_key, wording) VALUES ($1, 1, 'Anthropic', true, 1))
         INSERT INTO chat_bot_tool_consents (user_id, tool) VALUES ($1, 1)",
    )
    .bind(taro.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let event = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": taro.id }),
    };
    ctx.chat.handle_event(&event).await.unwrap();
    for table in ["chat_ai_user_keys", "chat_ai_user_settings", "chat_bot_agreements", "chat_bot_tool_consents"] {
        let left: i64 =
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT count(*) FROM {table} WHERE user_id = $1")))
                .bind(taro.id)
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(left, 0, "{table}");
    }
}

#[tokio::test]
async fn settings_saved_at_once_from_one_account_end_up_as_one_row() {
    let (ctx, _stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let keys = (0..6).map(|n| SetOwnApiKeyRequest {
        provider: AiProvider::AI_PROVIDER_ANTHROPIC.into(),
        api_key: format!("sk-ant-concurrent-{n:04}"),
        ..Default::default()
    });
    let consents = (0..6).map(|n| SetAiMessageConsentRequest { allow: n % 2 == 0, wording: 6, ..Default::default() });
    let saved = futures::future::join_all(keys.map(|request| {
        let ctx = &ctx;
        let taro = &taro;
        async move { ctx.call::<_, SetOwnApiKeyResponse>("Assist", "SetOwnApiKey", taro, &request).await }
    }));
    let consented =
        futures::future::join_all(
            consents.map(|request| {
                let ctx = &ctx;
                let taro = &taro;
                async move {
                    ctx.call::<_, SetAiMessageConsentResponse>("Assist", "SetAiMessageConsent", taro, &request).await
                }
            }),
        );
    let (saved, consented) = tokio::join!(saved, consented);
    assert!(saved.iter().all(Result::is_ok) && consented.iter().all(Result::is_ok));
    let settings = settings_of(&ctx, &taro).await;
    assert_eq!(settings.own_keys.len(), 1, "one key per provider, whatever the order");
    assert!(settings.message_use_answered);
}

#[tokio::test]
async fn a_forwarded_message_follows_the_original_authors_consent() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    consent(&ctx, &taro, true).await;
    let source = ctx.direct(&taro, &hanako).await;
    let direct = ctx.direct(&taro, &jiro).await;
    let original = ctx.text(&hanako, &source.id, "転送された秘密").await;
    let forwarded: ForwardMessagesResponse = ctx
        .call(
            "Message",
            "ForwardMessages",
            &taro,
            &ForwardMessagesRequest {
                message_ids: vec![original.id],
                conversation_ids: vec![direct.id.clone()],
                client_id: client_id(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let copy = forwarded.messages.into_iter().next().expect("copy");
    assert!(copy.forwarded);

    consent(&ctx, &hanako, false).await;
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &jiro, &suggest(&direct.id)).await.unwrap();
    assert!(suggested.replies.is_empty());
    assert!(suggested.messages_left_out);
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &jiro, &translate(&copy.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    assert_eq!(stub.count(), 0, "the forwarder's consent is not enough");

    consent(&ctx, &hanako, true).await;
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &jiro, &suggest(&direct.id)).await.unwrap();
    assert!(!suggested.messages_left_out);
    assert_eq!(
        stub.last().prompt(),
        "<conversation>
other: 転送された秘密
</conversation>"
    );
    let translated: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &jiro, &translate(&copy.id, "en")).await.unwrap();
    assert_eq!(translated.text, "Good morning!");
}

#[tokio::test]
async fn a_forward_of_a_forward_whose_author_is_unknown_stays_unknown() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let source = ctx.direct(&taro, &hanako).await;
    let direct = ctx.direct(&taro, &jiro).await;
    let original = ctx.text(&hanako, &source.id, "出どころ不明").await;
    let forward = |message_id: String, to: String| ForwardMessagesRequest {
        message_ids: vec![message_id],
        conversation_ids: vec![to],
        client_id: client_id(),
        ..Default::default()
    };
    let first: ForwardMessagesResponse =
        ctx.call("Message", "ForwardMessages", &taro, &forward(original.id, source.id.clone())).await.unwrap();
    let first = first.messages.into_iter().next().expect("copy");
    // A copy made before original authors were recorded.
    sqlx::query("UPDATE chat_messages SET forwarded_sender_id = NULL WHERE id = $1")
        .bind(first.id.parse::<Uuid>().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let second: ForwardMessagesResponse =
        ctx.call("Message", "ForwardMessages", &taro, &forward(first.id, direct.id.clone())).await.unwrap();
    let second = second.messages.into_iter().next().expect("copy");

    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &jiro, &translate(&second.id, "en")).await,
        "SENDER_DISALLOWS_AI",
        "the forwarder does not become the author of an unknown copy"
    );
    assert_eq!(stub.count(), 0);
}

#[tokio::test]
async fn the_ai_does_not_tell_who_a_persona_is() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (owner, asker) = ctx.friends("owner", "asker").await;
    let made: serde_json::Value = ctx
        .call("Conversation", "CreateGroup", &owner, &serde_json::json!({ "name": "ひみつ", "anonymous": true }))
        .await
        .unwrap();
    let group = made["conversation"]["id"].as_str().unwrap().to_owned();
    let invite: serde_json::Value = ctx
        .call("GroupInvite", "CreateGroupInvite", &owner, &serde_json::json!({ "conversationId": group }))
        .await
        .unwrap();
    let code = serde_json::json!({ "code": invite["invite"]["code"] });
    let _: serde_json::Value = ctx.call("GroupInvite", "JoinGroupByInvite", &asker, &code).await.unwrap();
    let line = ctx.text(&owner, &group, "だれにも言わないで").await;
    let direct = ctx.direct(&asker, &owner).await;
    let copy_of = async |who: &TestUser, message_id: String| {
        let request = ForwardMessagesRequest {
            message_ids: vec![message_id],
            conversation_ids: vec![direct.id.clone()],
            client_id: client_id(),
            ..Default::default()
        };
        let sent: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", who, &request).await.unwrap();
        sent.messages.into_iter().next().expect("copy").id
    };
    let taken = copy_of(&asker, line.id.clone()).await;
    // A copy of the copy, and the author's own, which would otherwise pass for theirs.
    let again = copy_of(&asker, taken.clone()).await;
    let own = copy_of(&owner, line.id).await;

    // The same answer whatever the author's account says, or a block with it.
    for allowed in [true, false] {
        consent(&ctx, &owner, allowed).await;
        for id in [&taken, &again, &own] {
            let answer = ctx.reason("Assist", "TranslateMessage", &asker, &translate(id, "en")).await;
            assert_eq!(answer, "SENDER_DISALLOWS_AI", "with consent {allowed}");
        }
    }
    consent(&ctx, &owner, true).await;
    ctx.block(&asker, &owner).await;
    assert_eq!(ctx.reason("Assist", "TranslateMessage", &asker, &translate(&taken, "en")).await, "SENDER_DISALLOWS_AI");
    assert_eq!(stub.count(), 0);
}

fn event(topic: &str, user: &TestUser, data: serde_json::Value) -> tokuly_core::events::Event {
    tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: topic.into(),
        actor_id: Some(user.id),
        occurred_at: chrono::Utc::now(),
        data,
    }
}

/// Nothing but the person's own answer switches it on: not the account's creation, a birthdate
/// given later, or a birthday.
#[tokio::test]
async fn no_age_says_yes_for_anybody() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, adult) = ctx.friends("taro", "adult").await;
    let chose = ctx.app.user("chose").await;
    consent(&ctx, &chose, true).await;
    for user in [&adult, &chose] {
        let created = serde_json::json!({ "user_id": user.id, "handle": user.handle, "invite_code": "" });
        ctx.chat.handle_event(&event("identity.user.created", user, created)).await.unwrap();
        for minor in [false, true] {
            let given = serde_json::json!({ "user_id": user.id, "minor": minor });
            ctx.chat.handle_event(&event("identity.user.birthdate_given", user, given)).await.unwrap();
        }
    }
    let settings = settings_of(&ctx, &adult).await;
    assert!(!settings.allow_message_use && !settings.message_use_answered);
    assert!(settings_of(&ctx, &chose).await.allow_message_use, "their own answer stays");
    let direct = ctx.direct(&taro, &adult).await;
    let message = ctx.text(&adult, &direct.id, "まだないしょ").await;
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(suggested.replies.is_empty());
    assert!(suggested.messages_left_out, "the asker is told that something was left out");
    assert_eq!(stub.count(), 0);
}

/// What `asker` gets out of the others' words: refused and left out, with nothing sent.
async fn assert_withheld(ctx: &Ctx, stub: &Stub, asker: &TestUser, conversation_id: &str, message_id: &str) {
    let before = stub.count();
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", asker, &translate(message_id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", asker, &suggest(conversation_id)).await.unwrap();
    assert!(suggested.replies.is_empty() && suggested.messages_left_out);
    assert_eq!(stub.count(), before);
}

async fn assert_sent(ctx: &Ctx, asker: &TestUser, conversation_id: &str, message_id: &str) {
    let _: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", asker, &translate(message_id, "en")).await.unwrap();
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", asker, &suggest(conversation_id)).await.unwrap();
    assert!(!suggested.messages_left_out);
}

/// #2174: a yes from somebody found to be too young for an account is not used, they are not
/// asked, and once their age is put right they are asked anew: the old answer never comes back.
#[tokio::test]
async fn a_yes_given_under_a_wrong_age_does_not_count_again() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "ひみつだよ").await;
    consent(&ctx, &hanako, true).await;
    assert_sent(&ctx, &taro, &direct.id, &message.id).await;

    // The translation is in the cache by now: not from there either.
    ctx.correct_age(&hanako, 10).await;
    assert_withheld(&ctx, &stub, &taro, &direct.id, &message.id).await;
    assert!(!ctx.noted_to_ask(&hanako, &direct.id).await, "they could not answer");

    ctx.correct_age(&hanako, 20).await;
    let settings = settings_of(&ctx, &hanako).await;
    assert!(!settings.allow_message_use && !settings.message_use_answered);
    assert_withheld(&ctx, &stub, &taro, &direct.id, &message.id).await;
    assert!(conversation(&ctx, &hanako, &direct.id).await.viewer.ask_ai_message_use, "the ordinary question");
    let stored: bool = sqlx::query_scalar("SELECT allow_message_use FROM chat_ai_user_settings WHERE user_id = $1")
        .bind(hanako.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(stored, "what they had answered is not rewritten");

    // Their new answer counts, whatever is corrected later among the ages that may have an account.
    consent(&ctx, &hanako, true).await;
    ctx.correct_age(&hanako, 14).await;
    assert!(settings_of(&ctx, &hanako).await.allow_message_use);
    assert_sent(&ctx, &taro, &direct.id, &message.id).await;
}

/// The 13th birthday lets the account in, not the answer from before it; nor does a later correction.
#[tokio::test]
async fn a_yes_from_before_the_thirteenth_birthday_does_not_count_after_it() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "ひみつだよ").await;
    consent(&ctx, &hanako, true).await;
    // An account of thirty days that turned 13 ten days ago and had answered before that.
    let birthdate = (chrono::Utc::now() - chrono::Duration::days(10)).date_naive() - chrono::Months::new(12 * 13);
    set_birthdate(&ctx, &hanako, &birthdate.to_string()).await;
    let answered = async |days: Option<i32>| {
        sqlx::query("UPDATE users SET created_at = now() - interval '30 days' WHERE id = $1")
            .bind(hanako.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        sqlx::query(
            "UPDATE chat_ai_user_settings SET message_use_answered_at = now() - make_interval(days => $2)
             WHERE user_id = $1",
        )
        .bind(hanako.id)
        .bind(days)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    };
    // Twenty days ago, and at a time nobody recorded (an answer from before they were).
    for days in [Some(20), None] {
        answered(days).await;
        assert!(!settings_of(&ctx, &hanako).await.message_use_answered, "{days:?}");
        assert_withheld(&ctx, &stub, &taro, &direct.id, &message.id).await;
    }
    assert!(conversation(&ctx, &hanako, &direct.id).await.viewer.ask_ai_message_use);
    answered(Some(5)).await;
    assert!(settings_of(&ctx, &hanako).await.allow_message_use, "answered since the birthday");

    ctx.correct_age(&hanako, 30).await;
    assert!(settings_of(&ctx, &hanako).await.allow_message_use);
    answered(Some(20)).await;
    assert!(!settings_of(&ctx, &hanako).await.message_use_answered, "void for good");
}

/// Nobody's yes is used while they have no say over it; it holds again with the account.
#[tokio::test]
async fn a_yes_rests_while_the_account_is_suspended_or_about_to_be_deleted() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let silent = ctx.app.user("silent").await;
    ctx.befriend(&taro, &silent).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "ひみつだよ").await;
    let other = ctx.direct(&taro, &silent).await;
    let unanswered = ctx.text(&silent, &other.id, "まだないしょ").await;
    consent(&ctx, &hanako, true).await;
    for (held, let_go) in [
        ("banned_at = now()", "banned_at = NULL"),
        ("deletion_scheduled_at = now() + interval '30 days'", "deletion_scheduled_at = NULL"),
    ] {
        let set = async |change: &str| {
            sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET {change} WHERE id = ANY($1)")))
                .bind([hanako.id, silent.id])
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
        };
        set(held).await;
        assert_withheld(&ctx, &stub, &taro, &direct.id, &message.id).await;
        assert_withheld(&ctx, &stub, &taro, &other.id, &unanswered.id).await;
        assert!(!ctx.noted_to_ask(&silent, &other.id).await, "{held}: nobody to ask");
        set(let_go).await;
        assert_sent(&ctx, &taro, &direct.id, &message.id).await;
    }
    assert_withheld(&ctx, &stub, &taro, &other.id, &unanswered.id).await;
    assert!(ctx.noted_to_ask(&silent, &other.id).await);
    // Noted before they asked for the deletion: the question rests as well.
    let asked = async || conversation(&ctx, &silent, &other.id).await.viewer.ask_ai_message_use;
    assert!(asked().await);
    for (scheduled, asks) in [("now() + interval '30 days'", false), ("NULL", true)] {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET deletion_scheduled_at = {scheduled} WHERE id = $1")))
            .bind(silent.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(asked().await, asks, "{scheduled}");
    }
    // Erased: the message is still there, the yes is not, also before chat has heard of it.
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(hanako.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_withheld(&ctx, &stub, &taro, &direct.id, &message.id).await;
}

/// The answer is kept with its time and the wording it was given to; one in a wording that no
/// longer counts is no answer, and a yes to another than today's is not taken.
#[tokio::test]
async fn an_answer_is_kept_with_its_wording_and_a_raised_one_asks_again() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let answer = |allow: bool, wording: i32| SetAiMessageConsentRequest { allow, wording, ..Default::default() };
    // 0: no wording named.
    for wording in [0, 1, 2, 3, 4, 5, 7] {
        assert_eq!(
            ctx.reason("Assist", "SetAiMessageConsent", &hanako, &answer(true, wording)).await,
            "AI_QUESTION_OUTDATED"
        );
    }
    assert!(!settings_of(&ctx, &hanako).await.message_use_answered);

    consent(&ctx, &hanako, true).await;
    let (wording, recent): (i16, bool) = sqlx::query_as(
        "SELECT message_use_wording, message_use_answered_at > now() - interval '1 minute'
         FROM chat_ai_user_settings WHERE user_id = $1",
    )
    .bind(hanako.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!((wording, recent), (6, true));

    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "おはよう").await;
    sqlx::query("UPDATE chat_ai_user_settings SET message_use_wording = 0 WHERE user_id = $1")
        .bind(hanako.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let settings = settings_of(&ctx, &hanako).await;
    assert!(!settings.allow_message_use && !settings.message_use_answered);
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    assert_eq!(stub.count(), 0);
    assert!(conversation(&ctx, &hanako, &direct.id).await.viewer.ask_ai_message_use);

    // A no is taken from any app, however old.
    let _: SetAiMessageConsentResponse =
        ctx.call("Assist", "SetAiMessageConsent", &hanako, &answer(false, 0)).await.unwrap();
    let settings = settings_of(&ctx, &hanako).await;
    assert!(!settings.allow_message_use && settings.message_use_answered);
    let wording: i16 = sqlx::query_scalar("SELECT message_use_wording FROM chat_ai_user_settings WHERE user_id = $1")
        .bind(hanako.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(wording, 1, "kept with the wording that app shows, not today's");
    assert!(!conversation(&ctx, &hanako, &direct.id).await.viewer.ask_ai_message_use);
}

async fn conversation(ctx: &Ctx, user: &TestUser, conversation_id: &str) -> Conversation {
    let request = GetConversationRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
    let response: GetConversationResponse = ctx.call("Conversation", "GetConversation", user, &request).await.unwrap();
    response.conversation.into_option().unwrap()
}

/// A block keeps someone's words out whatever they answered, and reads like any other refusal.
#[tokio::test]
async fn a_block_keeps_words_from_the_assistant_too() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "まえの話").await;
    ctx.block(&hanako, &taro).await;
    // Never asked, and not because of somebody they are in a block with.
    let _: SuggestRepliesResponse = ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(!conversation(&ctx, &hanako, &direct.id).await.viewer.ask_ai_message_use);
    consent(&ctx, &hanako, true).await;
    let suggested: SuggestRepliesResponse =
        ctx.call("Assist", "SuggestReplies", &taro, &suggest(&direct.id)).await.unwrap();
    assert!(suggested.replies.is_empty());
    assert!(suggested.messages_left_out, "as for somebody who never said yes");
    assert_eq!(
        ctx.reason("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await,
        "SENDER_DISALLOWS_AI"
    );
    assert_eq!(stub.count(), 0);
}

#[tokio::test]
async fn a_translation_is_no_longer_than_a_message() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    consent(&ctx, &hanako, true).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&hanako, &direct.id, "LONGANSWER please").await;
    let max = tokuly_chat::content::MAX_TEXT_CHARS;
    let first: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &taro, &translate(&message.id, "en")).await.unwrap();
    assert_eq!(first.text.chars().count(), max);
    // The cache holds the capped text too.
    let again: TranslateMessageResponse =
        ctx.call("Assist", "TranslateMessage", &hanako, &translate(&message.id, "en")).await.unwrap();
    assert_eq!(stub.count(), 1, "answered from the cache");
    assert_eq!(again.text.chars().count(), max);
}
