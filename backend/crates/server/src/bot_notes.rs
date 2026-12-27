//! Tokuly Bot asked in a note, with the real domains on both sides of the bridge and a local stand-in for the AI
//! service: whom it answers, what leaves the server for it, and how often.
use std::sync::{Arc, Mutex};

use axum::{Json, Router, extract::State, http::StatusCode, response::IntoResponse, response::Response, routing::post};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::{Value, json};
use tokuly_chat::{BotNoteJob, Chat, ChatConfig};
use tokuly_core::{adults_only, events::Event, limits};
use tokuly_media::testing::stored_picture;
use tokuly_notes::Notes;
use tokuly_proto::{
    chat::*,
    common::{SubjectType, Visibility},
    media::AssetPurpose,
    notes::{NoteAnswerFailure::*, NoteAnswerState::*, *},
    social::{BlockUserRequest, UnblockUserRequest},
};
use tokuly_testkit::{
    TestApp, TestUser,
    messages_api::{answer, text_of},
};
use uuid::Uuid;

use crate::testing::every_domain_with;

type Sent = Arc<Mutex<Vec<Value>>>;

/// Declines what asks to be declined, fails at what asks for it, and answers everything else.
async fn model(State(sent): State<Sent>, Json(body): Json<Value>) -> Response {
    sent.lock().unwrap().push(body.clone());
    let prompt = text_of(&body["messages"][0]["content"]);
    let question = prompt.split("<question>").nth(1).unwrap();
    if question.contains("こわれて") {
        return StatusCode::BAD_REQUEST.into_response();
    }
    let stop = if question.contains("ことわって") { "refusal" } else { "end_turn" };
    answer(&body, json!([{ "type": "text", "text": "カフェがいいよ" }]), stop)
}

struct Asked {
    app: TestApp,
    chat: Chat,
    notes: Notes,
    sent: Sent,
}

impl Asked {
    async fn start(change: impl FnOnce(&mut ChatConfig)) -> Self {
        let sent = Sent::default();
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        let router = Router::new().route("/v1/messages", post(model)).with_state(sent.clone());
        tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
        let (app, domains) = every_domain_with(|cfg| {
            cfg.chat.anthropic_api_key = "sk-ant-test-key".into();
            cfg.chat.anthropic_base_url = format!("http://{address}/");
            cfg.chat.ai_allow_loopback = true;
            change(&mut cfg.chat);
        })
        .await;
        Self { app, chat: domains.chat.clone(), notes: domains.notes.clone(), sent }
    }

    async fn call<Req: Serialize, Resp: DeserializeOwned>(
        &self,
        user: &TestUser,
        procedure: &str,
        request: &Req,
    ) -> Resp {
        self.app
            .call(&format!("tokuly.{procedure}"), Some(user), request)
            .await
            .unwrap_or_else(|error| panic!("{procedure}: {error:?}"))
    }

    async fn member(&self, name: &str) -> TestUser {
        let user = self.app.user(name).await;
        let rules: GetNoteRulesResponse =
            self.call(&user, "notes.v1.NoteService/GetNoteRules", &GetNoteRulesRequest::default()).await;
        let agreed = AgreeToNoteRulesRequest { version: rules.version, ..Default::default() };
        let _: Value = self.call(&user, "notes.v1.NoteService/AgreeToNoteRules", &agreed).await;
        user
    }

    /// Somebody the bot answers.
    async fn asker(&self, name: &str) -> TestUser {
        let user = self.member(name).await;
        self.switch(&user, true).await;
        user
    }

    async fn switch(&self, user: &TestUser, enabled: bool) {
        let settings: Value =
            self.call(user, "chat.v1.AssistService/GetAssistSettings", &GetAssistSettingsRequest::default()).await;
        let request = if enabled {
            json!({ "enabled": true, "agreedRecipient": settings["settings"]["recipient"], "agreedWording": 7 })
        } else {
            json!({ "enabled": false })
        };
        let _: Value = self.call(user, "chat.v1.AssistService/SetBotEnabled", &request).await;
    }

    async fn allows(&self, user: &TestUser, allow: bool) {
        let request = SetAiMessageConsentRequest { allow, wording: 6, ..Default::default() };
        let _: Value = self.call(user, "chat.v1.AssistService/SetAiMessageConsent", &request).await;
    }

    async fn post(&self, user: &TestUser, text: &str, fill: impl FnOnce(&mut CreateNoteRequest)) -> Note {
        let visibility = Visibility::VISIBILITY_PUBLIC.into();
        let mut request = CreateNoteRequest { text: text.to_owned(), visibility, ..Default::default() };
        fill(&mut request);
        let response: CreateNoteResponse = self.call(user, "notes.v1.NoteService/CreateNote", &request).await;
        response.note.as_option().cloned().unwrap()
    }

    async fn reply(&self, user: &TestUser, to: &Note, text: &str) -> Note {
        self.post(user, text, |request| request.reply_to_id = to.id.clone()).await
    }

    async fn note(&self, viewer: &TestUser, note: &Note) -> Note {
        let request = GetNoteRequest { note_id: note.id.clone(), ..Default::default() };
        let response: GetNoteResponse = self.call(viewer, "notes.v1.NoteService/GetNote", &request).await;
        response.note.as_option().cloned().unwrap()
    }

    async fn ask_again(&self, user: &TestUser, note: &Note) {
        let request = AskBotAgainRequest { note_id: note.id.clone(), ..Default::default() };
        let _: Value = self.call(user, "notes.v1.NoteService/AskBotAgain", &request).await;
    }

    /// What is asked of the bot by `note`, as the event says it: by the events, once for each time it asked.
    async fn questions(&self, note: &Note) -> Vec<BotNoteJob> {
        let events = self.app.events("notes.note.asked").await;
        let of = |event: &Event| event.data["note_id"] == note.id;
        events.iter().filter(|event| of(event)).map(|event| event.data().unwrap()).collect()
    }

    /// Answers `note` as the job does, and says all that left the server for it.
    async fn answered(&self, asker: &TestUser, note: &Note) -> (NoteBotAnswer, String) {
        self.sent.lock().unwrap().clear();
        let question = *self.questions(note).await.last().expect("it asks");
        self.chat.answer_note(question).await.unwrap();
        let answer = self.note(asker, note).await.bot_answer.as_option().cloned().expect("its answer");
        let sent = std::mem::take(&mut *self.sent.lock().unwrap());
        assert!(sent.len() <= 1, "asked once: {}", sent.len());
        let prompt = sent.first().map(|body| text_of(&body["messages"][0]["content"])).unwrap_or_default();
        (answer, prompt)
    }

    async fn blocks(&self, blocker: &TestUser, blocked: &TestUser, blocks: bool) {
        let user_id = blocked.id.to_string();
        let _: Value = if blocks {
            let request = BlockUserRequest { user_id, ..Default::default() };
            self.call(blocker, "social.v1.FriendService/BlockUser", &request).await
        } else {
            let request = UnblockUserRequest { user_id, ..Default::default() };
            self.call(blocker, "social.v1.FriendService/UnblockUser", &request).await
        };
    }
}

fn failed(answer: &NoteBotAnswer) -> Option<NoteAnswerFailure> {
    (answer.state.as_known() == Some(NOTE_ANSWER_STATE_FAILED)).then(|| answer.failure.as_known().unwrap())
}

#[tokio::test]
async fn a_note_is_answered_once_with_nothing_but_its_words_and_labels() {
    let bot = Asked::start(|_| {}).await;
    let (aoi, ren) = (bot.asker("aoiaoi").await, bot.member("renren").await);
    bot.allows(&ren, true).await;
    let above = bot.post(&ren, "駅前であそぼう", |_| {}).await;
    let note = bot.reply(&aoi, &above, "@tokuly_bot どこがいい？").await;
    assert_eq!(note.bot_answer.state.as_known(), Some(NOTE_ANSWER_STATE_ASKED));

    let (answer, prompt) = bot.answered(&aoi, &note).await;
    assert_eq!((answer.state.as_known(), answer.text.as_str()), (Some(NOTE_ANSWER_STATE_ANSWERED), "カフェがいいよ"));
    assert!(!answer.notes_left_out);
    assert_eq!(answer.bot.handle, "tokuly_bot");
    assert!(prompt.contains("member1: 駅前であそぼう"), "{prompt}");
    assert!(prompt.contains("<question>\n@tokuly_bot どこがいい？\n</question>"), "{prompt}");
    let ids = [aoi.id.to_string(), ren.id.to_string(), note.id.clone(), above.id.clone()];
    let names = [aoi.handle.clone(), ren.handle.clone(), "aoiaoi".into(), "renren".into()];
    for secret in ids.iter().chain(&names) {
        assert!(!prompt.contains(secret), "{secret} in {prompt}");
    }

    // The event and the job may come again.
    let question = bot.questions(&note).await[0];
    let asked = Event {
        id: Uuid::now_v7(),
        topic: "notes.note.asked".into(),
        actor_id: Some(aoi.id),
        occurred_at: chrono::Utc::now(),
        data: serde_json::to_value(question).unwrap(),
    };
    for _ in 0..2 {
        bot.chat.handle_event(&asked).await.unwrap();
        bot.chat.answer_note(question).await.unwrap();
    }
    assert!(bot.sent.lock().unwrap().is_empty(), "answered once");
    // The bot itself wrote nothing.
    let wrote = "SELECT count(*) FROM notes n JOIN users u ON u.id = n.author_id WHERE u.handle = 'tokuly_bot'";
    assert_eq!(sqlx::query_scalar::<_, i64>(wrote).fetch_one(&bot.app.core.db).await.unwrap(), 0);

    // Edited, it is asked again when its author says so; deleted, the note takes along what the bot kept about it.
    let edit =
        EditNoteRequest {
            note_id: note.id.clone(), text: "@tokuly_bot 雨だったら？".into(), ..Default::default()
        };
    let _: Value = bot.call(&aoi, "notes.v1.NoteService/EditNote", &edit).await;
    assert_eq!(bot.questions(&note).await.len(), 1);
    bot.ask_again(&aoi, &note).await;
    let (_, prompt) = bot.answered(&aoi, &note).await;
    assert!(prompt.contains("雨だったら？") && !prompt.contains("カフェ"), "{prompt}");
    let kept = async || {
        let rows = "SELECT count(*) FROM chat_bot_replies WHERE note_id = $1::uuid";
        sqlx::query_scalar::<_, i64>(rows).bind(&note.id).fetch_one(&bot.app.core.db).await.unwrap()
    };
    assert_eq!(kept().await, 2);
    let delete = DeleteNoteRequest { note_id: note.id.clone(), ..Default::default() };
    let _: Value = bot.call(&aoi, "notes.v1.NoteService/DeleteNote", &delete).await;
    let deleted = bot.app.events_by("notes.note.deleted", aoi.id).await.pop().unwrap();
    bot.chat.handle_event(&deleted).await.unwrap();
    assert_eq!(kept().await, 0);
}

#[tokio::test]
async fn a_mention_asks_only_for_whom_the_bot_answers_and_says_nothing_otherwise() {
    let bot = Asked::start(|_| {}).await;
    let aoi = bot.asker("aoi").await;
    let silent = async |user: &TestUser, why: &str| {
        let note = bot.post(user, "@tokuly_bot ねえ", |_| {}).await;
        assert!(note.bot_answer.is_unset(), "{why}");
        assert!(bot.questions(&note).await.is_empty(), "{why}");
    };
    let asks = async || {
        let note = bot.post(&aoi, "@tokuly_bot ねえ", |_| {}).await;
        assert!(note.bot_answer.is_set());
        note
    };

    silent(&bot.member("never").await, "agreed to nothing").await;
    asks().await;
    assert!(bot.post(&aoi, "tokuly_bot ってなに？", |_| {}).await.bot_answer.is_unset(), "no mention");

    bot.switch(&aoi, false).await;
    silent(&aoi, "switched off").await;
    bot.switch(&aoi, true).await;
    sqlx::query("UPDATE chat_bot_agreements SET wording = 6 WHERE user_id = $1")
        .bind(aoi.id)
        .execute(&bot.app.core.db)
        .await
        .unwrap();
    silent(&aoi, "agreed before notes were asked about").await;
    bot.switch(&aoi, true).await;

    let robot = bot.post(&aoi, "@tokuly_bot ねえ", |_| {}).await.bot_answer.bot.id.parse().unwrap();
    let robot = TestUser { id: robot, ..aoi.clone() };
    bot.blocks(&aoi, &robot, true).await;
    silent(&aoi, "in a block").await;
    bot.blocks(&aoi, &robot, false).await;
    // What is asked of it by another bot goes nowhere.
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(aoi.id).execute(&bot.app.core.db).await.unwrap();
    silent(&aoi, "a bot").await;
    sqlx::query("UPDATE users SET bot = false WHERE id = $1").bind(aoi.id).execute(&bot.app.core.db).await.unwrap();

    // What held as it was posted is asked again before anything leaves.
    let note = asks().await;
    bot.switch(&aoi, false).await;
    let (answer, prompt) = bot.answered(&aoi, &note).await;
    assert_eq!((failed(&answer), prompt.as_str()), (Some(NOTE_ANSWER_FAILURE_NOT_ALLOWED), ""));
}

#[tokio::test]
async fn only_notes_of_those_who_allow_it_go_along_and_the_asker_alone_is_told() {
    let bot = Asked::start(|_| {}).await;
    let (aoi, yes, no) = (bot.asker("aoi").await, bot.member("yes").await, bot.member("no").await);
    bot.allows(&yes, true).await;
    let first = bot.post(&yes, "いいよって言った人", |_| {}).await;
    let second = bot.reply(&no, &first, "なにも言ってない人").await;
    let third = bot.reply(&aoi, &second, "@tokuly_bot だれが来る？").await;
    let (answer, prompt) = bot.answered(&aoi, &third).await;
    assert!(prompt.contains("member1: いいよって言った人") && !prompt.contains("なにも言ってない人"), "{prompt}");
    assert!(answer.notes_left_out);
    assert!(!bot.note(&yes, &third).await.bot_answer.notes_left_out);

    // What the bot answered goes along with its note, while all whose words it may repeat still allow that.
    let next = bot.reply(&aoi, &third, "@tokuly_bot もっとくわしく").await;
    let (_, prompt) = bot.answered(&aoi, &next).await;
    assert!(prompt.contains("asker: @tokuly_bot だれが来る？\ntokuly_bot: カフェがいいよ"), "{prompt}");
    bot.allows(&yes, false).await;
    let next = bot.reply(&aoi, &third, "@tokuly_bot やっぱりどう？").await;
    let (answer, prompt) = bot.answered(&aoi, &next).await;
    assert!(!prompt.contains("いいよって言った人") && !prompt.contains("カフェがいいよ"), "{prompt}");
    assert!(prompt.contains("asker: @tokuly_bot だれが来る？") && answer.notes_left_out, "{prompt}");

    // Allowed again, neither goes across a block.
    bot.allows(&yes, true).await;
    bot.blocks(&yes, &aoi, true).await;
    let next = bot.reply(&aoi, &third, "@tokuly_bot ほんとに？").await;
    let (_, prompt) = bot.answered(&aoi, &next).await;
    assert!(!prompt.contains("いいよって言った人") && !prompt.contains("カフェがいいよ"), "{prompt}");
}

#[tokio::test]
async fn a_question_that_fails_says_so_and_all_of_ones_questions_count_together() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 3).await;
    let aoi = bot.asker("aoi").await;
    for (words, why) in [("ことわって", NOTE_ANSWER_FAILURE_REFUSED), ("こわれて", NOTE_ANSWER_FAILURE_UNAVAILABLE)]
    {
        let note = bot.post(&aoi, &format!("@tokuly_bot {words}"), |_| {}).await;
        let (answer, _) = bot.answered(&aoi, &note).await;
        assert_eq!((failed(&answer), answer.text.as_str()), (Some(why), ""), "{words}");
    }

    // The third of the hour is asked in their conversation with the bot.
    let opened: OpenBotConversationResponse =
        bot.call(&aoi, "chat.v1.AssistService/OpenBotConversation", &OpenBotConversationRequest::default()).await;
    let message = SendMessageRequest {
        conversation_id: opened.conversation.id.clone(),
        client_id: Uuid::now_v7().to_string(),
        text: "ねえ".into(),
        ..Default::default()
    };
    let sent: SendMessageResponse = bot.call(&aoi, "chat.v1.MessageService/SendMessage", &message).await;
    bot.chat.answer_as_bot(sent.message.id.parse().unwrap()).await.unwrap();
    let note = bot.post(&aoi, "@tokuly_bot よっつめ", |_| {}).await;
    let (answer, prompt) = bot.answered(&aoi, &note).await;
    assert_eq!((failed(&answer), prompt.as_str()), (Some(NOTE_ANSWER_FAILURE_LIMITED), ""));
}

/// A thread for followers whose last note asks the bot, and what can happen to it.
struct Thread<'a> {
    bot: &'a Asked,
    aoi: &'a TestUser,
    above: Note,
    note: Note,
}

impl<'a> Thread<'a> {
    async fn of(bot: &'a Asked, aoi: &'a TestUser, adults_only: bool) -> Self {
        let post = async |text: &str, to: &str| {
            bot.post(aoi, text, |request| {
                request.visibility = Visibility::VISIBILITY_FOLLOWERS.into();
                request.reply_to_id = to.into();
                request.adults_only = adults_only;
            })
            .await
        };
        let above = post("フォロワーだけのはなし", "").await;
        let note = post("@tokuly_bot これは？", &above.id).await;
        Self { bot, aoi, above, note }
    }

    async fn delete_above(&self) {
        let delete = DeleteNoteRequest { note_id: self.above.id.clone(), ..Default::default() };
        let _: Value = self.bot.call(self.aoi, "notes.v1.NoteService/DeleteNote", &delete).await;
    }

    async fn share(&self, note: &Note, visibility: Visibility) {
        let share =
            SetNoteVisibilityRequest { note_id: note.id.clone(), visibility: visibility.into(), ..Default::default() };
        let _: Value = self.bot.call(self.aoi, "notes.v1.NoteService/SetNoteVisibility", &share).await;
    }

    /// The asker shows the question to fewer, and to more.
    async fn share_wider(&self) {
        self.share(&self.note, Visibility::VISIBILITY_FRIENDS).await;
        self.share(&self.note, Visibility::VISIBILITY_FOLLOWERS).await;
    }

    async fn edit(&mut self) {
        self.note.text.push_str("ねえ");
        self.mark(&self.note, self.note.adults_only).await;
    }

    async fn mark(&self, note: &Note, adults_only: bool) {
        let edit = EditNoteRequest {
            note_id: note.id.clone(),
            text: note.text.clone(),
            adults_only: Some(adults_only),
            ..Default::default()
        };
        let _: Value = self.bot.call(self.aoi, "notes.v1.NoteService/EditNote", &edit).await;
    }

    async fn staff(&self, note: &Note, adults_only: bool) {
        let (core, kind) = (&self.bot.app.core, SubjectType::SUBJECT_TYPE_NOTE);
        let marks = core.subjects.marks(kind).unwrap();
        let mut tx = core.db.begin().await.unwrap();
        let id = note.id.parse().unwrap();
        assert!(adults_only::mark_by_staff(&mut tx, marks, kind, id, adults_only).await.unwrap());
        tx.commit().await.unwrap();
    }

    async fn is_answered(&self) {
        let (answer, _) = self.bot.answered(self.aoi, &self.note).await;
        assert_eq!((failed(&answer), answer.text.as_str()), (None, "カフェがいいよ"));
    }

    /// The answer is gone, and nothing was asked for that beyond the first `askings`.
    async fn is_removed(&self, askings: usize) {
        self.bot.sent.lock().unwrap().clear();
        for asking in self.bot.questions(&self.note).await {
            self.bot.chat.answer_note(asking).await.unwrap();
        }
        let answer = self.bot.note(self.aoi, &self.note).await.bot_answer;
        let says = (answer.state.as_known(), answer.text.as_str(), answer.can_ask_again);
        assert_eq!(says, (Some(NOTE_ANSWER_STATE_REMOVED), "", true), "{}", self.aoi.handle);
        assert_eq!(self.bot.questions(&self.note).await.len(), askings);
        assert!(self.bot.sent.lock().unwrap().is_empty());
    }

    async fn ask_again(&self) {
        self.bot.ask_again(self.aoi, &self.note).await;
    }

    /// Asked again, the limit is used up, and nothing leaves for it.
    async fn is_over_the_limit(&self) {
        self.ask_again().await;
        let (answer, prompt) = self.bot.answered(self.aoi, &self.note).await;
        assert_eq!((failed(&answer), prompt.as_str()), (Some(NOTE_ANSWER_FAILURE_LIMITED), ""));
        assert!(answer.can_ask_again);
    }

    async fn staff_mark_and_unmark(&self) {
        self.staff(&self.note, true).await;
        self.staff(&self.note, false).await;
    }

    async fn take_down_above(&self) {
        let takedown = self.bot.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &self.above.id).await;
        self.bot.notes.handle_event(said_by_staff("admin.content.removed", takedown.removed)).await.unwrap();
    }
}

fn said_by_staff(topic: &str, data: Value) -> Event {
    Event { id: Uuid::now_v7(), topic: topic.into(), actor_id: None, occurred_at: chrono::Utc::now(), data }
}

#[tokio::test]
async fn whoever_changes_what_an_answer_was_read_from_removes_it_and_asks_and_charges_nothing() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 2).await;
    let acts = [
        "wider",
        "edit",
        "unmark",
        "delete above",
        "narrow above",
        "mark above",
        "staff take down above",
        "staff mark above",
        "staff unmark",
    ];
    for (n, act) in acts.into_iter().enumerate() {
        let aoi = bot.asker(&format!("aoi{n}")).await;
        bot.app.aged(&aoi, Some(30)).await;
        let mut thread = Thread::of(&bot, &aoi, act == "unmark").await;
        thread.is_answered().await;
        match act {
            "wider" => thread.share_wider().await,
            "edit" => thread.edit().await,
            "unmark" => thread.mark(&thread.note, false).await,
            "delete above" => thread.delete_above().await,
            "narrow above" => thread.share(&thread.above, Visibility::VISIBILITY_PRIVATE).await,
            "mark above" => thread.mark(&thread.above, true).await,
            "staff take down above" => thread.take_down_above().await,
            "staff mark above" => thread.staff(&thread.above, true).await,
            _ => thread.staff_mark_and_unmark().await,
        }
        thread.is_removed(1).await;
        // Somebody else sees no answer, and neither why nor the offer.
        let fan = bot.member(&format!("fan{n}")).await;
        bot.app.aged(&fan, Some(30)).await;
        let follow = json!({ "userId": aoi.id.to_string() });
        let _: Value = bot.call(&fan, "social.v1.FollowService/Follow", &follow).await;
        let theirs = bot.note(&fan, &thread.note).await.bot_answer;
        assert!(theirs.state == NOTE_ANSWER_STATE_REMOVED && theirs.text.is_empty() && !theirs.can_ask_again, "{act}");
        // The second of the hour is the one the asker asks for, and then there is none.
        thread.ask_again().await;
        thread.is_answered().await;
        thread.edit().await;
        thread.is_removed(2).await;
        thread.is_over_the_limit().await;
    }
}

#[tokio::test]
async fn a_note_above_that_was_not_sent_changes_nothing() {
    let bot = Asked::start(|_| ()).await;
    let (aoi, ren, yui) = (bot.asker("aoi").await, bot.member("ren").await, bot.member("yui").await);
    bot.allows(&ren, false).await;
    bot.allows(&yui, true).await;
    let quiet = bot.post(&ren, "ひみつにして", |_| {}).await;
    let open = bot.reply(&yui, &quiet, "いいよ").await;
    let note = bot.reply(&aoi, &open, "@tokuly_bot どう思う？").await;
    let (answer, prompt) = bot.answered(&aoi, &note).await;
    assert!(answer.notes_left_out && prompt.contains("いいよ") && !prompt.contains("ひみつにして"));
    let edit = async |user: &TestUser, note: &Note| {
        let edit = EditNoteRequest { note_id: note.id.clone(), text: "なおした".into(), ..Default::default() };
        let _: Value = bot.call(user, "notes.v1.NoteService/EditNote", &edit).await;
    };
    edit(&ren, &quiet).await;
    assert_eq!(bot.note(&aoi, &note).await.bot_answer.text, answer.text);
    edit(&yui, &open).await;
    let removed = bot.note(&aoi, &note).await.bot_answer;
    assert!(removed.state == NOTE_ANSWER_STATE_REMOVED && removed.can_ask_again);
}

#[tokio::test]
async fn twenty_questions_under_a_note_that_goes_ask_and_charge_nothing() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 21).await;
    let aoi = bot.asker("aoi").await;
    let first = Thread::of(&bot, &aoi, false).await;
    first.is_answered().await;
    let mut asked = vec![first.note.clone()];
    for _ in 1..20 {
        let note = bot
            .post(&aoi, "@tokuly_bot これは？", |request| {
                request.visibility = Visibility::VISIBILITY_FOLLOWERS.into();
                request.reply_to_id = first.above.id.clone();
            })
            .await;
        assert_eq!(failed(&bot.answered(&aoi, &note).await.0), None);
        asked.push(note);
    }
    first.delete_above().await;
    for note in asked {
        Thread { bot: &bot, aoi: &aoi, above: first.above.clone(), note }.is_removed(1).await;
    }
    first.ask_again().await;
    first.is_answered().await;
    let note = bot.post(&aoi, "@tokuly_bot べつのこと", |_| {}).await;
    assert_eq!(failed(&bot.answered(&aoi, &note).await.0), Some(NOTE_ANSWER_FAILURE_LIMITED), "the 22nd");
}

#[tokio::test]
async fn a_question_back_from_a_takedown_is_not_asked() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 1).await;
    let aoi = bot.asker("aoi").await;
    let thread = Thread::of(&bot, &aoi, false).await;
    thread.is_answered().await;
    let takedown = bot.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &thread.note.id).await;
    bot.notes.handle_event(said_by_staff("admin.content.removed", takedown.removed.clone())).await.unwrap();
    for gone in bot.app.events("notes.note.deleted").await {
        bot.chat.handle_event(&gone).await.unwrap();
    }
    bot.app.reverse_takedown(&takedown).await;
    bot.notes.handle_event(said_by_staff("admin.content.restored", takedown.restored.clone())).await.unwrap();
    thread.is_removed(1).await;
}

/// Shares a note of `user`'s own.
async fn shares(bot: &Asked, user: &TestUser, note: &Note, visibility: Visibility) {
    let share =
        SetNoteVisibilityRequest { note_id: note.id.clone(), visibility: visibility.into(), ..Default::default() };
    let _: Value = bot.call(user, "notes.v1.NoteService/SetNoteVisibility", &share).await;
}

async fn locks(bot: &Asked, user: &TestUser, locked: bool) {
    let settings = json!({ "settings": { "locked": locked } });
    let _: Value = bot.call(user, "social.v1.FollowService/UpdateFollowSettings", &settings).await;
    let changed = bot.app.events_by("social.follow.settings_changed", user.id).await.pop().unwrap();
    bot.notes.handle_event(changed).await.unwrap();
}

/// Ren, whom Aoi asked the bot below, takes the answers away again and again by what Ren does to notes of their own,
/// which Aoi has back by asking: they were read by the bot while Ren's account was locked, and Ren's answer above Aoi's questions names them.
#[tokio::test]
async fn somebody_else_does_not_use_up_the_hour_of_the_asker() {
    let limit = 16;
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = limit).await;
    let (aoi, ren) = (bot.asker("aoi").await, bot.asker("ren").await);
    let (public, followers) = (Visibility::VISIBILITY_PUBLIC, Visibility::VISIBILITY_FOLLOWERS);
    let (friends, private) = (Visibility::VISIBILITY_FRIENDS, Visibility::VISIBILITY_PRIVATE);
    bot.allows(&ren, true).await;
    locks(&bot, &ren, true).await;
    let first = bot.post(&ren, "ひとつめ", |_| {}).await;
    let second = bot.reply(&ren, &first, "ふたつめ").await;
    // A reply is for no more people than what it answers.
    let between = bot.reply(&ren, &second, "みっつめ").await;
    let above = bot.reply(&ren, &between, "@tokuly_bot これは？").await;
    bot.answered(&ren, &above).await;
    locks(&bot, &ren, false).await;
    let mut asked = Vec::new();
    for _ in 0..4 {
        let note = bot.reply(&aoi, &above, "@tokuly_bot どう思う？").await;
        let (answer, prompt) = bot.answered(&aoi, &note).await;
        assert!(failed(&answer).is_none() && prompt.contains("みっつめ"), "it is read from Ren's notes");
        asked.push(note);
    }

    // Less than Ren may ask themselves in the hour.
    for turn in 0..14 {
        let (goes, stays) = if turn % 2 == 0 { (&first, &second) } else { (&second, &first) };
        // Ren takes their time: thirty changes of an audience are allowed in a minute, and a turn has five.
        bot.app.core.cache.del(&limits::NOTES_VISIBILITY.key(ren.id)).await.unwrap();
        locks(&bot, &ren, true).await;
        shares(&bot, &ren, stays, public).await;
        shares(&bot, &ren, goes, followers).await;
        shares(&bot, &ren, &above, friends).await;
        shares(&bot, &ren, &above, public).await;
        bot.ask_again(&ren, &above).await;
        assert_eq!(failed(&bot.answered(&ren, &above).await.0), None);
        locks(&bot, &ren, false).await;
        shares(&bot, &ren, goes, private).await;
    }
    for note in &asked {
        let answer = bot.note(&aoi, note).await.bot_answer;
        assert_eq!(
            (answer.state.as_known(), bot.questions(note).await.len()),
            (Some(NOTE_ANSWER_STATE_REMOVED), 1),
            "{answer:?}"
        );
    }
    let note = bot.post(&aoi, "@tokuly_bot べつのこと", |_| {}).await;
    let (answer, _) = bot.answered(&aoi, &note).await;
    assert_eq!(failed(&answer), None, "Aoi asked five times of {limit}");
}

#[tokio::test]
async fn a_question_that_failed_is_not_asked_again_for_nothing() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 2).await;
    let aoi = bot.asker("aoi").await;
    bot.app.aged(&aoi, Some(30)).await;
    for words in ["こわれて", "ことわって"] {
        let mut thread = Thread::of(&bot, &aoi, false).await;
        let followers = Visibility::VISIBILITY_FOLLOWERS.into();
        thread.note = bot
            .post(&aoi, &format!("@tokuly_bot {words}"), |request| {
                request.visibility = followers;
                request.reply_to_id = thread.above.id.clone();
            })
            .await;
        let (answer, prompt) = bot.answered(&aoi, &thread.note).await;
        assert!(failed(&answer).is_some() && !prompt.is_empty(), "{words}");
        thread.staff_mark_and_unmark().await;
        thread.share_wider().await;
        thread.delete_above().await;
        assert_eq!(bot.questions(&thread.note).await.len(), 1, "{words}");
        assert_eq!(bot.answered(&aoi, &thread.note).await.1, "", "{words}: the job again");
    }
    // Both counted.
    let note = bot.post(&aoi, "@tokuly_bot もうひとつ", |_| {}).await;
    assert_eq!(failed(&bot.answered(&aoi, &note).await.0), Some(NOTE_ANSWER_FAILURE_LIMITED));
}

#[tokio::test]
async fn the_same_tap_and_the_same_job_twice_at_once_are_one_answer_for_one_charge() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 2).await;
    let aoi = bot.asker("aoi").await;
    let thread = Thread::of(&bot, &aoi, false).await;
    thread.is_answered().await;
    thread.delete_above().await;
    tokio::join!(thread.ask_again(), thread.ask_again());
    let askings = bot.questions(&thread.note).await;
    assert_eq!(askings.len(), 2);
    bot.sent.lock().unwrap().clear();
    let jobs = askings.iter().chain(&askings).map(|asking| bot.chat.answer_note(*asking));
    for done in futures::future::join_all(jobs).await {
        done.unwrap();
    }
    assert_eq!(bot.sent.lock().unwrap().len(), 1);
    // The second of two was counted, and once.
    let next = bot.post(&aoi, "@tokuly_bot もうひとつ", |_| {}).await;
    assert_eq!(failed(&bot.answered(&aoi, &next).await.0), Some(NOTE_ANSWER_FAILURE_LIMITED));
}

#[tokio::test]
async fn a_question_refused_before_the_ai_service_is_asked_counts_for_nothing() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 3).await;
    let aoi = bot.asker("aoi").await;
    let words = async |answered: bool| {
        let note = bot.post(&aoi, "@tokuly_bot おすすめは？", |_| {}).await;
        let (answer, prompt) = bot.answered(&aoi, &note).await;
        assert_eq!((failed(&answer).is_none(), prompt.is_empty()), (answered, !answered));
    };
    words(true).await;
    // With its picture it counts for three, of which two are left.
    let purpose = AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE;
    let picture = stored_picture(&bot.app.core, aoi.id, purpose, [220, 30, 30], Some(0)).await.unwrap().id.to_string();
    let note = bot.post(&aoi, "@tokuly_bot これなに？", |request| request.asset_ids = vec![picture]).await;
    for _ in 0..2 {
        let (answer, prompt) = bot.answered(&aoi, &note).await;
        assert_eq!((failed(&answer), prompt.as_str()), (Some(NOTE_ANSWER_FAILURE_LIMITED), ""));
        bot.ask_again(&aoi, &note).await;
    }
    words(true).await;
    words(true).await;
    words(false).await;
}
