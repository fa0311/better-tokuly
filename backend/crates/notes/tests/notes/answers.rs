//! What Tokuly Bot answers to a note is a part of the note: who sees it, what it goes with, and what of the notes
//! above a question may be read for it. Who is answered, a stand-in says here ([`Answers`]).
use std::{
    collections::HashSet,
    sync::{Arc, Mutex},
};

use async_trait::async_trait;
use tokuly_core::{error::AppResult, events::Event};
use tokuly_notes::answers::{AskedBot, Outcome, Question};
use tokuly_proto::{
    common::{SubjectType, Visibility},
    notes::{NoteAnswerFailure::*, NoteAnswerState::*, notes_event::Event as Push, *},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// The bot, and who switched it on.
struct Answers {
    bot: Uuid,
    on: Mutex<HashSet<Uuid>>,
}

#[async_trait]
impl AskedBot for Answers {
    async fn asked_by(&self, author: Uuid, mentioned: &[Uuid]) -> AppResult<Option<Uuid>> {
        Ok((mentioned.contains(&self.bot) && self.on.lock().unwrap().contains(&author)).then_some(self.bot))
    }
}

pub struct Bot {
    pub user: TestUser,
    answers: Arc<Answers>,
    /// `@handle` and a space.
    pub at: String,
}

impl Bot {
    pub async fn of(ctx: &Ctx) -> Self {
        let user = ctx.app.user("robot").await;
        sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(user.id).execute(&ctx.app.core.db).await.unwrap();
        let answers = Arc::new(Answers { bot: user.id, on: Mutex::default() });
        ctx.notes.set_bot(answers.clone());
        Self { at: format!("@{} ", user.handle), user, answers }
    }

    pub fn on_for(&self, user: &TestUser) {
        self.answers.on.lock().unwrap().insert(user.id);
    }
}

pub fn said(text: &str) -> Outcome {
    Outcome::Answered { text: text.to_owned(), left_out: false }
}

impl Ctx {
    /// The number of the note's latest asking.
    pub async fn asking(&self, note: &Note) -> i64 {
        *self.askings(note).await.last().expect("it asks")
    }

    pub async fn answered(&self, note: &Note, outcome: Outcome) -> bool {
        self.answered_at(note, self.asking(note).await, outcome).await
    }

    pub async fn answered_at(&self, note: &Note, asking: i64, outcome: Outcome) -> bool {
        self.notes.keep_answer(id(&note.id), asking, outcome).await.unwrap()
    }

    pub async fn question(&self, note: &Note) -> Option<Question> {
        self.notes.question_of(id(&note.id), self.asking(note).await).await.unwrap()
    }

    /// The answer as `viewer` is shown it with the note.
    pub async fn answer_for(&self, viewer: Option<&TestUser>, note: &Note) -> Option<NoteBotAnswer> {
        self.get_note(viewer, &note.id).await.unwrap().bot_answer.as_option().cloned()
    }

    /// Every asking of the note, as chat is told of it.
    pub async fn askings(&self, note: &Note) -> Vec<i64> {
        self.app
            .events("notes.note.asked")
            .await
            .into_iter()
            .filter(|event| event.data["note_id"] == note.id)
            .map(|event| event.data["asking"].as_i64().unwrap())
            .collect()
    }

    pub async fn edited(&self, user: &TestUser, note: &Note, change: impl FnOnce(&mut EditNoteRequest)) -> Note {
        let mut request = EditNoteRequest { note_id: note.id.clone(), text: note.text.clone(), ..Default::default() };
        change(&mut request);
        let response: EditNoteResponse = self.note("EditNote", Some(user), &request).await.unwrap();
        response.note.as_option().cloned().unwrap()
    }
}

#[tokio::test]
async fn a_note_that_asks_is_born_with_the_place_of_its_answer_and_one_that_does_not_is_silent() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);

    let note = ctx.post(&alice, &format!("{}おすすめは？", bot.at)).await;
    let place = note.bot_answer.as_option().expect("it has its place at once");
    assert_eq!((place.state.as_known(), place.text.as_str()), (Some(NOTE_ANSWER_STATE_ASKED), ""));
    assert_eq!(place.bot.id, bot.user.id.to_string());
    assert!(place.bot.bot, "with the mark of a bot");
    assert_eq!(ctx.askings(&note).await.len(), 1);

    // The bot does not answer him: nothing says so to anybody.
    let quiet = ctx.post(&bob, &format!("{}おすすめは？", bot.at)).await;
    assert!(quiet.bot_answer.is_unset());
    assert!(ctx.askings(&quiet).await.is_empty());
    // To quote a question or to pass it on asks nothing.
    let quote = ctx.quote(&alice, &note, "これ気になる").await;
    assert!(quote.bot_answer.is_unset());
    ctx.renote(&alice, &note).await;
    assert_eq!(ctx.app.events_by("notes.note.asked", alice.id).await.len(), 1);

    // Whoever looks at it reads it again, once, and everybody has the answer with the note.
    let mut watching = ctx.app.listen_topic(&format!("subject:3:{}", note.id)).await;
    assert!(ctx.answered(&note, said("カフェがいいよ")).await);
    assert!(!ctx.answered(&note, said("もうひとつ")).await, "a question is answered once");
    let pushed = pushes(&mut watching, QUIET).await;
    assert!(matches!(&pushed[..], [Push::BotAnswerChangedId(changed)] if *changed == note.id), "{pushed:?}");
    for viewer in [None, Some(&alice), Some(&bob)] {
        let answer = ctx.answer_for(viewer, &note).await.unwrap();
        assert_eq!(
            (answer.state.as_known(), answer.text.as_str()),
            (Some(NOTE_ANSWER_STATE_ANSWERED), "カフェがいいよ")
        );
    }
    assert!(ctx.app.events_by("notes.", bot.user.id).await.is_empty(), "nothing is the bot's own doing");
}

#[tokio::test]
async fn exactly_the_people_who_see_the_note_see_its_answer() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, friend, fan) = (ctx.member("alice").await, ctx.member("friend").await, ctx.member("fan").await);
    ctx.befriend(&alice, &friend).await;
    ctx.follow(&fan, &alice).await;
    // Who follows the bot gets nothing of it.
    let botfan = ctx.member("botfan").await;
    ctx.follow(&botfan, &bot.user).await;
    bot.on_for(&alice);

    let text = format!("{}ひみつのはなし", bot.at);
    let note = ctx.post_visible_to(&alice, &text, Visibility::VISIBILITY_FOLLOWERS).await;
    ctx.answered(&note, said("ひみつだね")).await;
    for viewer in [&alice, &friend, &fan] {
        assert_eq!(ctx.answer_for(Some(viewer), &note).await.unwrap().text, "ひみつだね");
    }
    assert!(ctx.get_note(Some(&botfan), &note.id).await.is_err());
    assert!(ctx.get_note(Some(&bot.user), &note.id).await.is_err(), "not even its own account");

    let narrow = SetNoteVisibilityRequest {
        note_id: note.id.clone(),
        visibility: Visibility::VISIBILITY_FRIENDS.into(),
        ..Default::default()
    };
    let _: SetNoteVisibilityResponse = ctx.note("SetNoteVisibility", Some(&alice), &narrow).await.unwrap();
    assert!(ctx.get_note(Some(&fan), &note.id).await.is_err(), "narrowed with its note");
    let answer = ctx.answer_for(Some(&friend), &note).await.unwrap();
    assert_eq!(answer.state.as_known(), Some(NOTE_ANSWER_STATE_REMOVED), "it is another note now");
}

#[tokio::test]
async fn why_it_failed_and_what_was_left_out_the_asker_alone_is_told() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);

    let failed = ctx.post(&alice, &format!("{}ひとつめ", bot.at)).await;
    ctx.answered(&failed, Outcome::Failed(NOTE_ANSWER_FAILURE_LIMITED)).await;
    let partial = ctx.post(&alice, &format!("{}ふたつめ", bot.at)).await;
    ctx.answered(&partial, Outcome::Answered { text: "うん".into(), left_out: true }).await;

    let mine = ctx.answer_for(Some(&alice), &failed).await.unwrap();
    assert_eq!(
        (mine.state.as_known(), mine.failure.as_known()),
        (Some(NOTE_ANSWER_STATE_FAILED), Some(NOTE_ANSWER_FAILURE_LIMITED))
    );
    assert!(ctx.answer_for(Some(&alice), &partial).await.unwrap().notes_left_out);
    for viewer in [None, Some(&bob)] {
        let theirs = ctx.answer_for(viewer, &failed).await.unwrap();
        assert_eq!(
            (theirs.state.as_known(), theirs.failure.as_known()),
            (Some(NOTE_ANSWER_STATE_FAILED), Some(NOTE_ANSWER_FAILURE_UNSPECIFIED))
        );
        assert!(!ctx.answer_for(viewer, &partial).await.unwrap().notes_left_out);
    }

    // One nobody answered in time says that it failed.
    let lost = ctx.post(&alice, &format!("{}みっつめ", bot.at)).await;
    ctx.notes.close_answers().await.unwrap();
    assert_eq!(ctx.answer_for(None, &lost).await.unwrap().state.as_known(), Some(NOTE_ANSWER_STATE_ASKED));
    sqlx::query("UPDATE note_answers SET asked_at = now() - interval '11 minutes' WHERE note_id = $1")
        .bind(id(&lost.id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.notes.close_answers().await.unwrap();
    assert_eq!(ctx.answer_for(None, &lost).await.unwrap().state.as_known(), Some(NOTE_ANSWER_STATE_FAILED));
    assert!(!ctx.answered(&lost, said("おそかった")).await);
}

#[tokio::test]
async fn an_edit_removes_the_answer_and_one_that_changes_nothing_leaves_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let note = ctx
        .post_with(&alice, &format!("{}ネタバレ", bot.at), |request| {
            request.content_warning = true;
            request.content_warning_text = "映画のはなし".into();
        })
        .await;
    ctx.answered(&note, said("最初の答え")).await;

    let note = ctx
        .edited(&alice, &note, |request| {
            request.content_warning = true;
            request.content_warning_text = "映画のはなし".into();
        })
        .await;
    assert_eq!(note.bot_answer.text, "最初の答え", "it says the same");
    let note = ctx
        .edited(&alice, &note, |request| {
            request.content_warning = true;
            request.content_warning_text = "アニメのはなし".into();
        })
        .await;
    assert_eq!(note.bot_answer.state.as_known(), Some(NOTE_ANSWER_STATE_REMOVED));
    ctx.ask_again(&alice, &note).await.unwrap();
    ctx.answered(&note, said("アニメの答え")).await;

    let note = ctx.edited(&alice, &note, |request| request.text = format!("{}べつのこと", bot.at)).await;
    assert_eq!(
        (note.bot_answer.state.as_known(), note.bot_answer.text.as_str()),
        (Some(NOTE_ANSWER_STATE_REMOVED), "")
    );
    assert_eq!(ctx.askings(&note).await.len(), 2, "nothing is asked by itself");
    ctx.ask_again(&alice, &note).await.unwrap();
    let askings = ctx.askings(&note).await;
    assert!(askings.len() == 3 && askings.is_sorted_by(|a, b| a < b), "{askings:?}");
    assert!(ctx.notes.question_of(id(&note.id), askings[1]).await.unwrap().is_none());
    assert_eq!(ctx.question(&note).await.unwrap().text, note.text);
    assert!(
        !ctx.answered_at(&note, askings[1], said("まえの言葉への答え")).await,
        "a late one is to words that are gone"
    );
    ctx.answered(&note, said("つぎの答え")).await;

    let note = ctx.edited(&alice, &note, |request| request.text = "ひとりごと".into()).await;
    assert!(note.bot_answer.is_unset(), "it asks nobody any more");
    let note = ctx.edited(&alice, &note, |request| request.text = format!("{}やっぱり聞く", bot.at)).await;
    assert_eq!(note.bot_answer.state.as_known(), Some(NOTE_ANSWER_STATE_ASKED), "it asks for the first time");
}

#[tokio::test]
async fn the_bot_reads_of_the_notes_above_what_everybody_who_sees_the_question_sees() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, friend, locked) = (ctx.member("alice").await, ctx.member("friend").await, ctx.member("locked").await);
    ctx.befriend(&alice, &friend).await;
    ctx.follow(&alice, &locked).await;
    bot.on_for(&alice);
    let ask = format!("{}どう思う？", bot.at);
    let friends = Visibility::VISIBILITY_FRIENDS;
    let read = async |note: &Note| {
        let question = ctx.question(note).await.unwrap();
        (question.above.into_iter().map(|one| one.text).collect::<Vec<_>>(), question.left_out)
    };

    // Everyone's notes go with any question, with the pictures only named; the answer above goes with its note.
    let first = ctx.post(&friend, "みんなのノート").await;
    let image = ctx.note_image(&alice).await;
    let second = ctx
        .post_with(&alice, &format!("{}さっきのは？", bot.at), |request| {
            request.reply_to_id = first.id.clone();
            request.asset_ids = vec![image.clone()];
        })
        .await;
    assert_eq!(ctx.question(&second).await.unwrap().pictures, [id(&image)]);
    ctx.answered(&second, said("さっきの答え")).await;
    let third = ctx.reply(&alice, &second, &ask).await;
    let question = ctx.question(&third).await.unwrap();
    assert_eq!(question.author_id, alice.id);
    assert!(!question.left_out && question.pictures.is_empty());
    let above: Vec<_> = question.above.iter().map(|one| (one.author_id, one.pictured, one.answer.clone())).collect();
    assert_eq!(
        above,
        [(friend.id, false, None), (alice.id, true, Some((ctx.asking(&second).await, "さっきの答え".into())))]
    );

    // A note for fewer than see the question stays out, and the asker is told that something did.
    let narrow = ctx.post_visible_to(&friend, "ともだちだけのノート", friends).await;
    let under = ctx
        .post_with(&alice, &ask, |request| {
            request.reply_to_id = narrow.id.clone();
            request.visibility = friends.into();
        })
        .await;
    assert_eq!(read(&under).await, (vec![], true), "her friends are not theirs");
    // One's own for the same people goes along.
    let own = ctx.post_visible_to(&alice, "わたしのノート", friends).await;
    let after = ctx
        .post_with(&alice, &ask, |request| {
            request.reply_to_id = own.id.clone();
            request.visibility = friends.into();
        })
        .await;
    assert_eq!(read(&after).await, (vec!["わたしのノート".into()], false));
    // For others of one's people it does not.
    let circle = ctx.circle(&alice, "クラス", &[&friend]).await;
    let to_circle = ctx
        .post_with(&alice, &ask, |request| {
            request.reply_to_id = own.id.clone();
            request.visibility = Visibility::VISIBILITY_CIRCLE.into();
            request.circle_id = circle.clone();
        })
        .await;
    assert_eq!(read(&to_circle).await, (vec![], true));

    // Of a locked account's, only its followers see the note above; from the moment it is locked.
    let above = ctx.post(&locked, "鍵アカのノート").await;
    let note = ctx.reply(&alice, &above, &ask).await;
    assert_eq!(read(&note).await, (vec!["鍵アカのノート".into()], false));
    ctx.set_locked(&locked, true).await;
    assert_eq!(read(&note).await, (vec![], true));

    // A note the asker is not shown any more is none they are told of.
    let above = ctx.post(&friend, "ブロックされる").await;
    let note = ctx.reply(&alice, &above, &ask).await;
    ctx.block(&friend, &alice).await;
    assert_eq!(read(&note).await, (vec![], false));
}

#[tokio::test]
async fn the_answer_goes_with_its_note_and_does_not_come_back_with_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);
    let ask = format!("{}これは？", bot.at);
    let rows = async || {
        let hers = "SELECT count(*) FROM note_answers WHERE bot_id = $1";
        sqlx::query_scalar::<_, i64>(hers).bind(bot.user.id).fetch_one(&ctx.app.core.db).await.unwrap()
    };
    let note = ctx.post(&alice, &ask).await;
    ctx.answered(&note, Outcome::Answered { text: format!("長い答え{}", "あ".repeat(300)), left_out: true }).await;

    // A report says all of what stands there.
    let subjects = &ctx.app.core.subjects;
    let reported =
        subjects.resolve_for_report(SubjectType::SUBJECT_TYPE_NOTE, &note.id, Some(bob.id)).await.unwrap().title;
    assert!(reported.contains(&"あ".repeat(300)) && reported.contains("Tokuly Bot"), "{reported}");
    // Taken down with it; back, the note has the place of it.
    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
    assert_eq!(rows().await, 0);
    ctx.give_back(&takedown).await;
    let back = ctx.answer_for(Some(&alice), &note).await.unwrap();
    assert!(back.state == NOTE_ANSWER_STATE_REMOVED && back.text.is_empty() && back.can_ask_again);
    ctx.ask_again(&alice, &note).await.unwrap();
    ctx.answered(&note, said("長い答え")).await;

    // It is among what one takes along.
    let exporters = ctx.app.core.exporters.all();
    let exporter = exporters.into_iter().find(|exporter| exporter.name() == "notes").unwrap();
    let export = exporter.export(alice.id).await.unwrap();
    assert!(export["notes"][0]["bot_answer"]["text"].as_str().unwrap().starts_with("長い答え"));
    // Deleted, it takes it along; so does its account.
    ctx.delete_note(&alice, &note).await;
    assert_eq!(rows().await, 0);
    let last = ctx.post(&alice, &ask).await;
    ctx.answered(&last, said("さいごの答え")).await;
    let erased = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": alice.id }),
    };
    ctx.notes.handle_event(erased).await.unwrap();
    assert_eq!(rows().await, 0);
}
