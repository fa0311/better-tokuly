//! Tokuly Bot asked in a note, with the real domains on both sides of the bridge and a local stand-in for the AI
//! service: whom it answers, what leaves the server for it, and how often.
use std::sync::{Arc, Mutex};

use axum::{Json, Router, extract::State, http::StatusCode, response::IntoResponse, response::Response, routing::post};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::{Value, json};
use tokuly_chat::{BotNoteJob, Chat, ChatConfig};
use tokuly_core::{adults_only, events::Event};
use tokuly_notes::Notes;
use tokuly_proto::{
    chat::*,
    common::{SubjectType, Visibility},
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

    // An edit asks anew; deleted, the note takes along what the bot kept about it.
    let edit =
        EditNoteRequest {
            note_id: note.id.clone(), text: "@tokuly_bot 雨だったら？".into(), ..Default::default()
        };
    let _: Value = bot.call(&aoi, "notes.v1.NoteService/EditNote", &edit).await;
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

    async fn mark(&self, adults_only: bool) {
        let edit = EditNoteRequest {
            note_id: self.note.id.clone(),
            text: self.note.text.clone(),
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

    /// The bot answers the latest of `askings`.
    async fn is_answered(&self, askings: usize) {
        assert_eq!(self.bot.questions(&self.note).await.len(), askings);
        let (answer, _) = self.bot.answered(self.aoi, &self.note).await;
        assert_eq!((failed(&answer), answer.text.as_str()), (None, "カフェがいいよ"));
    }

    async fn is_over_the_limit(&self, askings: usize) {
        assert_eq!(self.bot.questions(&self.note).await.len(), askings);
        let (answer, prompt) = self.bot.answered(self.aoi, &self.note).await;
        assert_eq!((failed(&answer), prompt.as_str()), (Some(NOTE_ANSWER_FAILURE_LIMITED), ""));
    }
}

#[tokio::test]
async fn a_note_its_author_shows_to_more_people_is_asked_again_and_that_counts() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 1).await;
    let aoi = bot.asker("aoi").await;
    let thread = Thread::of(&bot, &aoi, false).await;
    thread.is_answered(1).await;
    thread.share(&thread.note, Visibility::VISIBILITY_FRIENDS).await;
    thread.share(&thread.note, Visibility::VISIBILITY_FOLLOWERS).await;
    thread.is_over_the_limit(2).await;
}

#[tokio::test]
async fn an_asking_its_author_did_not_choose_does_not_count() {
    // One question for each thread, and none more.
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 6).await;
    let aoi = bot.asker("aoi").await;
    bot.app.aged(&aoi, Some(30)).await;

    let deleted = Thread::of(&bot, &aoi, false).await;
    deleted.is_answered(1).await;
    deleted.delete_above().await;
    deleted.is_answered(2).await;

    let taken_down = Thread::of(&bot, &aoi, false).await;
    taken_down.is_answered(1).await;
    let takedown = bot.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &taken_down.above.id).await;
    let event = Event {
        id: Uuid::now_v7(),
        topic: "admin.content.removed".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: takedown.removed,
    };
    bot.notes.handle_event(event).await.unwrap();
    taken_down.is_answered(2).await;

    let narrowed = Thread::of(&bot, &aoi, false).await;
    narrowed.is_answered(1).await;
    narrowed.share(&narrowed.above, Visibility::VISIBILITY_PRIVATE).await;
    narrowed.is_answered(2).await;

    let marked_above = Thread::of(&bot, &aoi, false).await;
    marked_above.is_answered(1).await;
    marked_above.staff(&marked_above.above, true).await;
    marked_above.is_answered(2).await;

    // The mark of the note itself, by staff and then by its author, one after the other.
    let marked = Thread::of(&bot, &aoi, false).await;
    marked.is_answered(1).await;
    marked.staff(&marked.note, true).await;
    marked.staff(&marked.note, false).await;
    marked.is_answered(2).await;
    marked.mark(true).await;
    marked.mark(false).await;
    marked.is_answered(3).await;

    // One that was not taken up yet counts once with what repeats it, and is not had for nothing.
    let waiting = Thread::of(&bot, &aoi, true).await;
    waiting.mark(false).await;
    waiting.is_answered(2).await;
    let next = Thread::of(&bot, &aoi, true).await;
    next.mark(false).await;
    next.is_over_the_limit(2).await;

    // After the hour is used up, too, and what the author chooses then counts again.
    deleted.staff(&deleted.note, true).await;
    deleted.staff(&deleted.note, false).await;
    deleted.is_answered(3).await;
    deleted.share(&deleted.note, Visibility::VISIBILITY_PUBLIC).await;
    deleted.is_over_the_limit(4).await;
}

#[tokio::test]
#[ignore = "fails: two notes above a question, shown to fewer in turns, have it answered without end (#2838)"]
async fn notes_shown_to_fewer_in_turns_do_not_have_the_bot_answer_without_end() {
    // One question an hour, and it is used up by the first answer.
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 1).await;
    let aoi = bot.asker("aoi").await;
    let post = async |text: &str, to: &str| {
        bot.post(&aoi, text, |request| {
            request.visibility = Visibility::VISIBILITY_FOLLOWERS.into();
            request.reply_to_id = to.into();
        })
        .await
    };
    let first = post("ひとつめ", "").await;
    let second = post("ふたつめ", &first.id).await;
    let note = post("@tokuly_bot これは？", &second.id).await;
    let thread = Thread { bot: &bot, aoi: &aoi, above: second.clone(), note };
    thread.is_answered(1).await;

    // Each turn hides the one that was read and shows the other again, which the next answer then reads.
    let mut answered = 0;
    for turn in 0..12 {
        let (hidden, shown) = if turn % 2 == 0 { (&first, &second) } else { (&second, &first) };
        thread.share(shown, Visibility::VISIBILITY_FOLLOWERS).await;
        thread.share(hidden, Visibility::VISIBILITY_PRIVATE).await;
        let (answer, _) = bot.answered(&aoi, &thread.note).await;
        answered += usize::from(failed(&answer).is_none() && bot.questions(&thread.note).await.len() == turn + 2);
    }
    // Ten: one for each note a question can be read from. The bound itself is for whoever fixes this to choose.
    assert!(answered <= 10, "one question that counted was answered {answered} times more, and there is no end to it");
}

#[tokio::test]
#[ignore = "fails: a takedown that is reversed has the question counted twice (#2838)"]
async fn a_question_back_from_a_takedown_does_not_count_again() {
    let bot = Asked::start(|cfg| cfg.bot_hourly_limit = 1).await;
    let aoi = bot.asker("aoi").await;
    let thread = Thread::of(&bot, &aoi, false).await;
    thread.is_answered(1).await;
    let event = |topic: &str, data: Value| Event {
        id: Uuid::now_v7(),
        topic: topic.into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data,
    };
    let takedown = bot.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &thread.note.id).await;
    bot.notes.handle_event(event("admin.content.removed", takedown.removed.clone())).await.unwrap();
    // The chat domain forgets that it took the question up, and with it that it was counted.
    for gone in bot.app.events("notes.note.deleted").await {
        bot.chat.handle_event(&gone).await.unwrap();
    }
    thread.delete_above().await;
    bot.app.reverse_takedown(&takedown).await;
    bot.notes.handle_event(event("admin.content.restored", takedown.restored.clone())).await.unwrap();
    thread.is_answered(2).await;
}
