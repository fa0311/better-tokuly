//! An answer of Tokuly Bot stands on the notes that were read for it, the question and those above it: whatever changes
//! one of them removes it, and nothing else does. Nothing is asked for that: the asker may. The bot of these tests
//! repeats what it read ([`Ctx::repeats`]).
use tokuly_core::{adults_only, events::Event};
use tokuly_notes::answers::Outcome;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    notes::{NoteAnswerFailure::*, NoteAnswerState::*, notes_event::Event as Push, *},
};
use tokuly_testkit::{RpcError, TestUser};

use crate::{
    answers::{Bot, said},
    common::*,
};

const FOLLOWERS: Visibility = Visibility::VISIBILITY_FOLLOWERS;
const FRIENDS: Visibility = Visibility::VISIBILITY_FRIENDS;
const CLOSE: Visibility = Visibility::VISIBILITY_CLOSE_FRIENDS;
const CIRCLE: Visibility = Visibility::VISIBILITY_CIRCLE;
const PRIVATE: Visibility = Visibility::VISIBILITY_PRIVATE;
const PUBLIC: Visibility = Visibility::VISIBILITY_PUBLIC;

/// Whom a note is for.
#[derive(Clone)]
struct For(Visibility, String, Vec<String>);

fn all(visibility: Visibility) -> For {
    For(visibility, String::new(), Vec::new())
}

fn named(people: &[&TestUser]) -> For {
    For(PRIVATE, String::new(), people.iter().map(|person| person.id.to_string()).collect())
}

impl Ctx {
    async fn post_for(&self, user: &TestUser, text: &str, to: Option<&Note>, whom: &For) -> Note {
        let For(visibility, circle_id, direct_user_ids) = whom.clone();
        self.post_with(user, text, |request| {
            request.reply_to_id = to.map(|note| note.id.clone()).unwrap_or_default();
            request.visibility = visibility.into();
            request.circle_id = circle_id;
            request.direct_user_ids = direct_user_ids;
        })
        .await
    }

    async fn share(&self, user: &TestUser, note: &Note, whom: &For) -> Note {
        let For(visibility, circle_id, direct_user_ids) = whom.clone();
        let request = SetNoteVisibilityRequest {
            note_id: note.id.clone(),
            visibility: visibility.into(),
            circle_id,
            direct_user_ids,
            ..Default::default()
        };
        let response: SetNoteVisibilityResponse = self.note("SetNoteVisibility", Some(user), &request).await.unwrap();
        response.note.as_option().cloned().unwrap()
    }

    /// The bot answers with all it may read. Returns that.
    async fn repeats(&self, note: &Note) -> String {
        let question = self.question(note).await.expect("it waits for its answer");
        let read = |one: tokuly_notes::answers::Above| format!("{} {}", one.text, one.answer.unwrap_or_default().1);
        let text = format!("よんだよ {}", question.above.into_iter().map(read).collect::<Vec<_>>().join(" "));
        assert!(self.answered(note, said(&text)).await);
        text
    }

    pub async fn ask_again(&self, user: &TestUser, note: &Note) -> Result<Note, RpcError> {
        let request = AskBotAgainRequest { note_id: note.id.clone(), ..Default::default() };
        let response: AskBotAgainResponse = self.note("AskBotAgain", Some(user), &request).await?;
        Ok(response.note.as_option().cloned().unwrap())
    }

    /// The answer is gone for `reader`, nothing was asked for that, and `author` alone is offered to. They do.
    async fn is_removed_and_asked_again(&self, reader: &TestUser, author: &TestUser, note: &Note) {
        let before = self.askings(note).await;
        for viewer in [reader, author] {
            let answer = self.answer_for(Some(viewer), note).await.unwrap();
            assert_eq!((answer.state.as_known(), answer.text.as_str()), (Some(NOTE_ANSWER_STATE_REMOVED), ""));
            assert_eq!(answer.can_ask_again, viewer.id == author.id);
        }
        assert!(self.notes.question_of(id(&note.id), *before.last().unwrap()).await.unwrap().is_none());
        let asked = self.ask_again(author, note).await.unwrap().bot_answer;
        assert!(asked.state == NOTE_ANSWER_STATE_ASKED && !asked.can_ask_again);
        let all = self.askings(note).await;
        assert!(all.len() == before.len() + 1 && all.is_sorted_by(|a, b| a < b), "{all:?}");
    }

    async fn says(&self, topic: &str, data: serde_json::Value) {
        let event = Event {
            id: uuid::Uuid::now_v7(),
            topic: topic.into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data,
        };
        self.notes.handle_event(event).await.unwrap();
    }

    async fn staff_mark(&self, note: &Note, adults_only: bool) {
        let kind = SubjectType::SUBJECT_TYPE_NOTE;
        let marks = self.app.core.subjects.marks(kind).unwrap();
        let mut tx = self.app.core.db.begin().await.unwrap();
        assert!(adults_only::mark_by_staff(&mut tx, marks, kind, id(&note.id), adults_only).await.unwrap());
        tx.commit().await.unwrap();
    }
}

#[tokio::test]
async fn the_mark_for_adults_goes_and_with_it_what_was_read_under_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob, young) = (ctx.member("alice").await, ctx.member("bob").await, ctx.member("young").await);
    for grown in [&alice, &bob] {
        ctx.app.aged(grown, Some(30)).await;
    }
    ctx.app.aged(&young, Some(15)).await;
    bot.on_for(&alice);
    let above = ctx.post_with(&bob, "おとなのはなし", |request| request.adults_only = true).await;
    let ask = async || {
        let note = ctx
            .post_with(&alice, &format!("{}どう思う？", bot.at), |request| {
                request.reply_to_id = above.id.clone();
                request.adults_only = true;
            })
            .await;
        assert!(ctx.repeats(&note).await.contains("おとなのはなし"));
        assert!(ctx.get_note(Some(&young), &note.id).await.is_err());
        note
    };

    // By its author, who changes nothing else.
    let note = ask().await;
    ctx.edited(&alice, &note, |request| request.adults_only = Some(false)).await;
    ctx.is_removed_and_asked_again(&young, &alice, &note).await;
    assert!(!ctx.repeats(&note).await.contains("おとなのはなし"));

    // By staff.
    let note = ask().await;
    ctx.staff_mark(&note, true).await;
    assert!(ctx.answer_for(Some(&bob), &note).await.unwrap().text.contains("おとなのはなし"), "it was marked before");
    ctx.staff_mark(&note, false).await;
    ctx.is_removed_and_asked_again(&young, &alice, &note).await;
    assert!(!ctx.repeats(&note).await.contains("おとなのはなし"));
}

#[tokio::test]
async fn one_more_person_named_does_not_read_what_the_others_did() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, fan, bob) = (ctx.member("alice").await, ctx.member("fan").await, ctx.member("bob").await);
    ctx.befriend(&alice, &fan).await;
    ctx.befriend(&alice, &bob).await;
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "ふたりのひみつ", None, &named(&[&fan])).await;
    let note = ctx.post_for(&alice, &format!("{}おぼえてる？", bot.at), Some(&above), &named(&[&fan])).await;
    assert!(ctx.repeats(&note).await.contains("ふたりのひみつ"));

    let shown = ctx.share(&alice, &note, &named(&[&fan, &bob])).await;
    assert_eq!(shown.bot_answer.state.as_known(), Some(NOTE_ANSWER_STATE_REMOVED), "the author is told at once");
    // Whoever is looking at it reads it again.
    let mut watching = ctx.app.listen_topic(&format!("subject:3:{}", note.id)).await;
    let mut removed = ctx.app.events("notes.note.answer_removed").await;
    removed.retain(|event| event.data["note_id"] == note.id);
    assert_eq!(removed.len(), 1);
    ctx.notes.handle_event(removed.remove(0)).await.unwrap();
    let pushed = pushes(&mut watching, std::time::Duration::from_millis(500)).await;
    assert!(matches!(&pushed[..], [Push::BotAnswerChangedId(changed)] if *changed == note.id), "{pushed:?}");
    ctx.is_removed_and_asked_again(&bob, &alice, &note).await;
    assert!(!ctx.repeats(&note).await.contains("ふたりのひみつ"));
}

#[tokio::test]
async fn what_the_author_took_back_is_not_in_the_answer_everybody_comes_to_read() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "フォロワーだけのはなし", None, &all(FOLLOWERS)).await;
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), Some(&above), &all(FOLLOWERS)).await;
    let old = ctx.asking(&note).await;
    assert!(ctx.repeats(&note).await.contains("フォロワーだけ"));

    ctx.delete_note(&alice, &above).await;
    ctx.is_removed_and_asked_again(&alice, &alice, &note).await;
    assert!(!ctx.repeats(&note).await.contains("フォロワーだけ"));
    ctx.share(&alice, &note, &all(PUBLIC)).await;
    assert_eq!(ctx.answer_for(None, &note).await.unwrap().text, "");
    ctx.is_removed_and_asked_again(&alice, &alice, &note).await;
    assert!(!ctx.answered_at(&note, old, said("フォロワーだけのはなし")).await);
}

#[tokio::test]
async fn an_answer_on_its_way_while_the_note_comes_to_reach_more_is_not_kept() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let ask = format!("{}これは？", bot.at);

    let note = ctx.post_for(&alice, &ask, None, &all(FRIENDS)).await;
    let asking = ctx.asking(&note).await;
    ctx.question(&note).await.unwrap();
    ctx.share(&alice, &note, &all(FOLLOWERS)).await;
    assert!(ctx.notes.question_of(id(&note.id), asking).await.unwrap().is_none());
    assert!(!ctx.answered_at(&note, asking, said("まえの人たちへの答え")).await);
    ctx.is_removed_and_asked_again(&alice, &alice, &note).await;

    // The same for one that is read for it and goes meanwhile.
    let above = ctx.post_for(&alice, "けすノート", None, &all(FRIENDS)).await;
    let note = ctx.post_for(&alice, &ask, Some(&above), &all(FRIENDS)).await;
    let asking = ctx.asking(&note).await;
    assert_eq!(ctx.question(&note).await.unwrap().above.len(), 1);
    ctx.delete_note(&alice, &above).await;
    assert!(!ctx.answered_at(&note, asking, said("けすノート")).await);
    ctx.is_removed_and_asked_again(&alice, &alice, &note).await;
}

#[tokio::test]
async fn two_changes_at_once_remove_the_answer_and_two_taps_at_once_ask_once() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    for _ in 0..4 {
        let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), None, &all(PRIVATE)).await;
        let first = ctx.asking(&note).await;
        ctx.repeats(&note).await;
        let (friends, everybody) = (all(FRIENDS), all(PUBLIC));
        let keeps = async {
            ctx.answered_at(&note, first, said("おそい答え")).await;
        };
        tokio::join!(ctx.share(&alice, &note, &friends), ctx.share(&alice, &note, &everybody), keeps);
        let answer = ctx.answer_for(Some(&alice), &note).await.unwrap();
        assert_eq!((answer.state.as_known(), answer.text.as_str()), (Some(NOTE_ANSWER_STATE_REMOVED), ""));
        let (one, other) = tokio::join!(ctx.ask_again(&alice, &note), ctx.ask_again(&alice, &note));
        assert!(one.is_ok() && other.is_ok());
        assert_eq!(ctx.askings(&note).await.len(), 2);
        assert!(!ctx.answered_at(&note, first, said("おそい答え")).await);
        assert!(ctx.answered(&note, said("いまの答え")).await);
        // One that is there is left as it is.
        assert_eq!(ctx.ask_again(&alice, &note).await.unwrap().bot_answer.text, "いまの答え");
        assert_eq!(ctx.askings(&note).await.len(), 2);
    }
}

#[tokio::test]
async fn a_note_deleted_while_it_is_read_for_an_answer_is_in_none() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    for _ in 0..12 {
        let above = ctx.post_for(&alice, "けすノート", None, &all(FRIENDS)).await;
        let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), Some(&above), &all(FRIENDS)).await;
        let asking = ctx.asking(&note).await;
        let answers = async {
            let Some(question) = ctx.notes.question_of(id(&note.id), asking).await.unwrap() else { return };
            let read: Vec<_> = question.above.into_iter().map(|one| one.text).collect();
            ctx.answered_at(&note, asking, said(&format!("よんだよ {}", read.join(" ")))).await;
        };
        tokio::join!(answers, ctx.delete_note(&alice, &above));
        let says = ctx.answer_for(Some(&alice), &note).await.unwrap().text;
        assert!(!says.contains("けすノート"), "{says}");
    }
}

#[tokio::test]
async fn another_audience_removes_the_answer_and_the_same_again_leaves_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, friend, other) = (ctx.member("alice").await, ctx.member("friend").await, ctx.member("other").await);
    ctx.befriend(&alice, &friend).await;
    ctx.befriend(&alice, &other).await;
    bot.on_for(&alice);
    let class = For(CIRCLE, ctx.circle(&alice, "クラス", &[&friend]).await, Vec::new());
    let club = For(CIRCLE, ctx.circle(&alice, "ぶかつ", &[&friend]).await, Vec::new());
    let cases = [
        (all(PUBLIC), all(PUBLIC), false),
        (class.clone(), class.clone(), false),
        (named(&[&friend, &other]), named(&[&other, &friend]), false),
        (all(PUBLIC), all(FOLLOWERS), true),
        (all(FOLLOWERS), all(PUBLIC), true),
        (all(FRIENDS), all(CLOSE), true),
        (class, club, true),
        (named(&[&friend, &other]), named(&[&friend]), true),
        (named(&[&friend]), named(&[&friend, &other]), true),
        (named(&[&friend]), all(PRIVATE), true),
    ];
    for (n, (before, after, removed)) in cases.into_iter().enumerate() {
        let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), None, &before).await;
        ctx.answered(&note, said("これだよ")).await;
        ctx.share(&alice, &note, &after).await;
        let says = ctx.answer_for(Some(&alice), &note).await.unwrap().text;
        assert_eq!(says.is_empty(), removed, "case {n}: {:?} to {:?}", before.0, after.0);
    }

    // One that failed has nothing to take back.
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), None, &all(PRIVATE)).await;
    ctx.answered(&note, Outcome::Failed(NOTE_ANSWER_FAILURE_REFUSED)).await;
    ctx.share(&alice, &note, &all(PUBLIC)).await;
    let answer = ctx.answer_for(None, &note).await.unwrap();
    assert_eq!(answer.state.as_known(), Some(NOTE_ANSWER_STATE_FAILED));
}

#[tokio::test]
async fn an_audience_that_grows_by_itself_sees_all_the_answer_was_read_from() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, friend, late) = (ctx.member("alice").await, ctx.member("friend").await, ctx.member("late").await);
    ctx.befriend(&alice, &friend).await;
    ctx.befriend(&alice, &late).await;
    bot.on_for(&alice);
    let ask = format!("{}これは？", bot.at);
    let circle = ctx.circle(&alice, "クラス", &[&friend]).await;
    let class = For(CIRCLE, circle.clone(), Vec::new());
    let thread = async |words: &str, whom: &For| {
        let above = ctx.post_for(&alice, words, None, whom).await;
        let first = ctx.post_for(&alice, &ask, Some(&above), whom).await;
        ctx.repeats(&first).await;
        // Reads the answer of the first with it, and so what that was read from.
        let second = ctx.post_for(&alice, &format!("{}つづきは？", bot.at), Some(&first), whom).await;
        assert!(ctx.repeats(&second).await.contains(words));
        (above, first, second)
    };

    // Somebody comes into the circle: both are there for them, and nothing was asked again.
    let (above, first, second) = thread("クラスのはなし", &class).await;
    ctx.add_to_circle(&alice, &circle, &[&late]).await;
    assert!(ctx.get_note(Some(&late), &above.id).await.is_ok());
    assert!(ctx.answer_for(Some(&late), &second).await.unwrap().text.contains("クラスのはなし"));
    assert_eq!(ctx.askings(&first).await.len(), 1);

    // What is for fewer by now, or is gone, is not read out by the answers to anybody who comes later.
    ctx.share(&alice, &above, &named(&[&friend])).await;
    for note in [&first, &second] {
        ctx.is_removed_and_asked_again(&late, &alice, note).await;
        assert!(!ctx.repeats(note).await.contains("クラスのはなし"));
    }
    let (above, first, second) = thread("おとなになった", &class).await;
    ctx.staff_mark(&above, true).await;
    ctx.is_removed_and_asked_again(&late, &alice, &first).await;
    ctx.is_removed_and_asked_again(&late, &alice, &second).await;
}

#[tokio::test]
async fn a_note_that_was_not_read_changes_nothing_though_the_thread_breaks_at_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    ctx.befriend(&alice, &bob).await;
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "ともだちだけのはなし", None, &all(FRIENDS)).await;
    let between = ctx.post_for(&bob, "そうなの？", Some(&above), &all(FRIENDS)).await;
    let note = ctx.post_for(&alice, &format!("{}どう？", bot.at), Some(&between), &all(FRIENDS)).await;
    let read = ctx.question(&note).await.unwrap();
    assert_eq!(read.above.iter().map(|one| one.text.as_str()).collect::<Vec<_>>(), ["ともだちだけのはなし"]);

    // While the AI service is at it, Bob takes back what stands between them; the bot then asks whether it is still
    // waited for, as it does before it hands the answer over.
    ctx.delete_note(&bob, &between).await;
    assert!(ctx.question(&note).await.unwrap().above.is_empty());
    assert!(ctx.answered(&note, said("ともだちだけのはなし")).await);
    ctx.delete_note(&alice, &above).await;
    ctx.is_removed_and_asked_again(&alice, &alice, &note).await;
}

#[tokio::test]
async fn only_the_author_asks_again_and_so_does_nothing_but_them() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "フォロワーのはなし", None, &all(FOLLOWERS)).await;
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), Some(&above), &all(FOLLOWERS)).await;
    ctx.repeats(&note).await;
    ctx.delete_note(&alice, &above).await;
    ctx.follow(&bob, &alice).await;
    assert_eq!(ctx.ask_again(&bob, &note).await.unwrap_err().reason, "NOT_NOTE_AUTHOR");
    assert_eq!(ctx.askings(&note).await.len(), 1);

    // Also one that failed, and that keeps why until then.
    ctx.is_removed_and_asked_again(&bob, &alice, &note).await;
    ctx.answered(&note, Outcome::Failed(NOTE_ANSWER_FAILURE_LIMITED)).await;
    assert!(ctx.answer_for(Some(&alice), &note).await.unwrap().can_ask_again);
    assert!(!ctx.answer_for(Some(&bob), &note).await.unwrap().can_ask_again);
    let asked = ctx.ask_again(&alice, &note).await.unwrap().bot_answer;
    assert!(asked.state == NOTE_ANSWER_STATE_ASKED && asked.failure == NOTE_ANSWER_FAILURE_UNSPECIFIED);

    // A note that asks nothing has nothing to ask again.
    assert!(ctx.ask_again(&alice, &ctx.post(&alice, "ひとりごと").await).await.unwrap().bot_answer.is_unset());
}

/// What becomes of the note above.
#[derive(Debug, Clone, Copy)]
enum Above {
    Edited,
    Warned,
    Described,
    Deleted,
    Narrowed,
    Widened,
    Marked,
    MarkedByStaff,
    TakenDown,
    PictureGone,
    AuthorLocked,
    AuthorSuspended,
    AuthorErased,
}

#[tokio::test]
async fn an_edit_of_a_note_above_removes_the_answer_that_was_read_from_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);
    for (author, whom) in [(&alice, all(FOLLOWERS)), (&alice, all(PUBLIC)), (&bob, all(PUBLIC))] {
        let above = ctx.post_for(author, "5時にあつまる", None, &whom).await;
        let note = ctx.post_for(&alice, &format!("{}なんじ？", bot.at), Some(&above), &whom).await;
        let says = ctx.repeats(&note).await;
        assert!(says.contains("5時"));
        ctx.edited(author, &above, |_| ()).await;
        assert_eq!(ctx.answer_for(Some(&alice), &note).await.unwrap().text, says, "it says the same");
        ctx.edited(author, &above, |request| request.text = "6時にあつまる".into()).await;
        ctx.is_removed_and_asked_again(&alice, &alice, &note).await;
        assert!(ctx.repeats(&note).await.contains("6時"));
    }
}

#[tokio::test]
async fn every_change_of_a_note_above_removes_the_answers_read_from_it_and_no_other() {
    use Above::*;
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let ask = format!("{}どう？", bot.at);
    let kinds = [
        Edited,
        Warned,
        Described,
        Deleted,
        Narrowed,
        Widened,
        Marked,
        MarkedByStaff,
        TakenDown,
        PictureGone,
        AuthorLocked,
        AuthorSuspended,
        AuthorErased,
    ];
    for (n, kind) in kinds.into_iter().enumerate() {
        let (alice, bob) = (ctx.member(&format!("alice{n}")).await, ctx.member(&format!("bob{n}")).await);
        for grown in [&alice, &bob] {
            ctx.app.aged(grown, Some(30)).await;
        }
        bot.on_for(&alice);
        // Of what is for fewer than everybody, the bot reads the asker's own alone.
        let (writer, whom) = if matches!(kind, Widened) { (&alice, FOLLOWERS) } else { (&bob, PUBLIC) };
        let picture = ctx.note_image(writer).await;
        let root = ctx.post_for(&alice, "はじめ", None, &all(whom)).await;
        let above = ctx
            .post_with(writer, "上のノート", |request| {
                request.reply_to_id = root.id.clone();
                request.visibility = whom.into();
                request.asset_ids = vec![picture.clone()];
            })
            .await;
        let note = ctx.post_for(&alice, &ask, Some(&above), &all(whom)).await;
        assert!(ctx.repeats(&note).await.contains("上のノート"));
        // Read from that answer and so from the note; and one in another branch.
        let next = ctx.post_for(&alice, &ask, Some(&note), &all(whom)).await;
        ctx.repeats(&next).await;
        let beside = ctx.post_for(&alice, &ask, Some(&root), &all(whom)).await;
        let says = ctx.repeats(&beside).await;

        match kind {
            Edited => drop(ctx.edited(&bob, &above, |request| request.text = "なおした".into()).await),
            Warned => drop(ctx.edited(&bob, &above, |request| request.content_warning = true).await),
            Described => {
                let details =
                    AttachmentDetailsInput { asset_id: picture, alt_text: "ねこ".into(), ..Default::default() };
                ctx.edited(&bob, &above, |request| request.attachment_details = vec![details]).await;
            }
            Deleted => ctx.delete_note(&bob, &above).await,
            Narrowed => drop(ctx.share(&bob, &above, &all(FOLLOWERS)).await),
            Widened => {
                ctx.share(&alice, &root, &all(PUBLIC)).await;
                // The answer beside is read from that one.
                ctx.ask_again(&alice, &beside).await.unwrap();
                assert_eq!(ctx.repeats(&beside).await, says);
                ctx.share(&alice, &above, &all(PUBLIC)).await;
            }
            Marked => drop(ctx.edited(&bob, &above, |request| request.adults_only = Some(true)).await),
            MarkedByStaff => ctx.staff_mark(&above, true).await,
            TakenDown => drop(ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &above.id).await),
            PictureGone => ctx.says("media.asset.deleted", serde_json::json!({ "asset_id": picture })).await,
            AuthorLocked => {
                ctx.set_locked(&bob, true).await;
                ctx.deliver_lock_change(&bob).await;
            }
            AuthorSuspended => {
                let ban = "UPDATE users SET banned_at = now() WHERE id = $1";
                sqlx::query(ban).bind(bob.id).execute(&ctx.app.core.db).await.unwrap();
                ctx.says("identity.user.banned", serde_json::json!({ "user_id": bob.id })).await;
            }
            AuthorErased => ctx.says("identity.user.deleted", serde_json::json!({ "user_id": bob.id })).await,
        }
        for note in [&note, &next] {
            let answer = ctx.answer_for(Some(&alice), note).await.unwrap();
            let is = (answer.state.as_known(), answer.text.as_str(), answer.can_ask_again);
            assert_eq!(is, (Some(NOTE_ANSWER_STATE_REMOVED), "", true), "{kind:?}");
            assert_eq!(ctx.askings(note).await.len(), 1, "{kind:?}: nothing is asked by itself");
        }
        assert_eq!(ctx.answer_for(Some(&alice), &beside).await.unwrap().text, says, "{kind:?}: another branch");
    }
}

#[tokio::test]
async fn what_changes_no_note_that_was_read_leaves_the_answer() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    bot.on_for(&alice);
    let above = ctx.post(&bob, "上のノート").await;
    let note = ctx.reply(&alice, &above, &format!("{}どう？", bot.at)).await;
    let says = ctx.repeats(&note).await;
    let (below, beside) = (ctx.reply(&bob, &note, "下").await, ctx.reply(&bob, &above, "となり").await);
    for other in [&below, &beside] {
        ctx.edited(&bob, other, |request| request.text = "なおした".into()).await;
        ctx.share(&bob, other, &all(FOLLOWERS)).await;
        ctx.delete_note(&bob, other).await;
    }
    // Numbers, a pin, and an edit and an audience that are as they were.
    ctx.renote(&bob, &note).await;
    ctx.renote(&alice, &above).await;
    ctx.reply(&bob, &above, "もうひとつ").await;
    let pin = PinNoteRequest { note_id: above.id.clone(), ..Default::default() };
    let _: PinNoteResponse = ctx.note("PinNote", Some(&bob), &pin).await.unwrap();
    ctx.edited(&bob, &above, |_| ()).await;
    ctx.share(&bob, &above, &all(PUBLIC)).await;
    assert_eq!(ctx.answer_for(None, &note).await.unwrap().text, says);
}

#[tokio::test]
async fn changes_of_two_notes_above_at_once_do_not_wait_for_each_other() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, bob, carol) = (ctx.member("alice").await, ctx.member("bob").await, ctx.member("carol").await);
    bot.on_for(&alice);
    for _ in 0..3 {
        let mut asked = Vec::new();
        for _ in 0..3 {
            let bobs = ctx.post(&bob, "ボブ").await;
            let carols = ctx.reply(&carol, &bobs, "キャロル").await;
            let note = ctx.reply(&alice, &carols, &format!("{}どう？", bot.at)).await;
            ctx.repeats(&note).await;
            asked.push(note);
        }
        for locked in [true, false] {
            tokio::join!(ctx.set_locked(&bob, locked), ctx.set_locked(&carol, locked));
            let (one, other) = tokio::join!(ctx.notes.sync_author(bob.id), ctx.notes.sync_author(carol.id));
            assert!(one.is_ok() && other.is_ok(), "{one:?} {other:?}");
        }
        for note in &asked {
            assert_eq!(ctx.answer_for(Some(&alice), note).await.unwrap().text, "");
        }
    }
}

#[tokio::test]
async fn an_answer_asked_for_again_is_kept_track_of_by_what_it_was_read_from_alone() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "けすノート", None, &all(FOLLOWERS)).await;
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), Some(&above), &all(FOLLOWERS)).await;
    ctx.question(&note).await.unwrap();
    ctx.answered(&note, Outcome::Failed(NOTE_ANSWER_FAILURE_UNAVAILABLE)).await;
    ctx.delete_note(&alice, &above).await;
    ctx.ask_again(&alice, &note).await.unwrap();
    ctx.answered(&note, said("あたらしい答え")).await;
    // The bot reads it below the next question, though a note is gone that an earlier asking read.
    let next = ctx.post_for(&alice, &format!("{}つづきは？", bot.at), Some(&note), &all(FOLLOWERS)).await;
    assert!(ctx.repeats(&next).await.ends_with("あたらしい答え"));
}
