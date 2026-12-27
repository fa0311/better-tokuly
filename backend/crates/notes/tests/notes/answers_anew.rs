//! Nobody reads in an answer of Tokuly Bot what they may not see: when a note comes to reach somebody it did not, or a
//! note its answer was read from is gone or for fewer, the answer goes and the note asks anew. The bot of these tests
//! repeats what it read ([`Ctx::repeats`]).
use tokuly_core::adults_only;
use tokuly_notes::answers::Outcome;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    notes::{NoteAnswerFailure::*, NoteAnswerState::*, notes_event::Event as Push, *},
};
use tokuly_testkit::TestUser;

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

    /// The note says that it was asked again, to everybody who sees it, and has this many askings.
    async fn asks_anew(&self, author: &TestUser, note: &Note, askings: usize) {
        let answer = self.answer_for(Some(author), note).await.unwrap();
        assert_eq!((answer.state.as_known(), answer.text.as_str()), (Some(NOTE_ANSWER_STATE_ASKED), ""));
        let all = self.askings(note).await;
        assert!(all.len() == askings && all.is_sorted_by(|a, b| a < b), "{all:?}");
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
    ctx.asks_anew(&young, &note, 2).await;
    assert!(!ctx.repeats(&note).await.contains("おとなのはなし"));
    // Marked again it reaches fewer.
    ctx.edited(&alice, &note, |request| request.adults_only = Some(true)).await;
    assert!(ctx.answer_for(Some(&bob), &note).await.unwrap().text.starts_with("よんだよ"));

    // By staff.
    let note = ask().await;
    ctx.staff_mark(&note, true).await;
    assert!(ctx.answer_for(Some(&bob), &note).await.unwrap().text.contains("おとなのはなし"), "as before");
    ctx.staff_mark(&note, false).await;
    ctx.asks_anew(&young, &note, 2).await;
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
    assert_eq!(shown.bot_answer.state.as_known(), Some(NOTE_ANSWER_STATE_ASKED), "the author is told at once");
    ctx.asks_anew(&bob, &note, 2).await;
    // Whoever is looking at it reads it again.
    let mut watching = ctx.app.listen_topic(&format!("subject:3:{}", note.id)).await;
    let asked = ctx.app.events("notes.note.asked").await.into_iter().rfind(|event| event.data["note_id"] == note.id);
    ctx.notes.handle_event(asked.unwrap()).await.unwrap();
    let pushed = pushes(&mut watching, std::time::Duration::from_millis(500)).await;
    assert!(matches!(&pushed[..], [Push::BotAnswerChangedId(changed)] if *changed == note.id), "{pushed:?}");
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
    ctx.asks_anew(&alice, &note, 2).await;
    assert!(!ctx.repeats(&note).await.contains("フォロワーだけ"));
    ctx.share(&alice, &note, &all(PUBLIC)).await;
    assert_eq!(ctx.answer_for(None, &note).await.unwrap().text, "");
    ctx.asks_anew(&alice, &note, 3).await;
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
    ctx.asks_anew(&alice, &note, 2).await;

    // The same for one that is read for it and goes meanwhile.
    let above = ctx.post_for(&alice, "けすノート", None, &all(FRIENDS)).await;
    let note = ctx.post_for(&alice, &ask, Some(&above), &all(FRIENDS)).await;
    let asking = ctx.asking(&note).await;
    assert_eq!(ctx.question(&note).await.unwrap().above.len(), 1);
    ctx.delete_note(&alice, &above).await;
    assert!(!ctx.answered_at(&note, asking, said("けすノート")).await);
    ctx.asks_anew(&alice, &note, 2).await;
}

#[tokio::test]
async fn two_changes_at_once_leave_one_question_for_whom_the_note_is_for_now() {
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
        let askings = ctx.askings(&note).await;
        // To friends and then to everybody it reaches more twice, the other way round once.
        assert!((2..=3).contains(&askings.len()), "{askings:?}");
        ctx.asks_anew(&alice, &note, askings.len()).await;
        for old in &askings[..askings.len() - 1] {
            assert!(!ctx.answered_at(&note, *old, said("おそい答え")).await);
        }
        assert!(ctx.answered(&note, said("いまの答え")).await);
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
async fn an_audience_asks_anew_only_when_somebody_comes_into_it() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let (alice, friend, fan) = (ctx.member("alice").await, ctx.member("friend").await, ctx.member("fan").await);
    ctx.befriend(&alice, &friend).await;
    ctx.follow(&fan, &alice).await;
    bot.on_for(&alice);
    let one = For(CIRCLE, ctx.circle(&alice, "クラス", &[&friend]).await, Vec::new());
    let other = For(CIRCLE, ctx.circle(&alice, "ぶかつ", &[&friend]).await, Vec::new());
    let friend_alone = named(&[&friend]);
    let cases = [
        (all(PUBLIC), all(FOLLOWERS), false),
        (all(PUBLIC), friend_alone.clone(), false),
        (all(FOLLOWERS), all(FRIENDS), false),
        (all(FOLLOWERS), all(CLOSE), false),
        (all(FOLLOWERS), one.clone(), false),
        (all(FRIENDS), friend_alone.clone(), false),
        (one.clone(), friend_alone.clone(), false),
        (friend_alone.clone(), all(PRIVATE), false),
        (all(PRIVATE), friend_alone.clone(), true),
        (friend_alone.clone(), all(FRIENDS), true),
        // Followers may be among them.
        (all(FRIENDS), all(CLOSE), true),
        (one.clone(), other, true),
        (one, all(FRIENDS), true),
        (all(CLOSE), all(FOLLOWERS), true),
        (all(CLOSE), friend_alone, true),
        (all(FRIENDS), all(FOLLOWERS), true),
        (all(FOLLOWERS), all(PUBLIC), true),
    ];
    for (n, (before, after, anew)) in cases.into_iter().enumerate() {
        let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), None, &before).await;
        ctx.answered(&note, said("これだよ")).await;
        ctx.share(&alice, &note, &after).await;
        let says = ctx.answer_for(Some(&alice), &note).await.unwrap().text;
        assert_eq!(says.is_empty(), anew, "case {n}: {:?} to {:?}", before.0, after.0);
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
        ctx.asks_anew(&late, note, 2).await;
        assert!(!ctx.repeats(note).await.contains("クラスのはなし"));
    }
    let (above, first, second) = thread("おとなになった", &class).await;
    ctx.staff_mark(&above, true).await;
    ctx.asks_anew(&late, &first, 2).await;
    ctx.asks_anew(&late, &second, 2).await;

    // A locked account's notes are its followers', and everybody's once it is unlocked: with what was read for them.
    ctx.set_locked(&alice, true).await;
    ctx.deliver_lock_change(&alice).await;
    let (_, _, second) = thread("鍵のなかのはなし", &all(PUBLIC)).await;
    assert!(ctx.get_note(None, &second.id).await.is_err());
    let (gone, _, last) = thread("けしたはなし", &all(PUBLIC)).await;
    ctx.delete_note(&alice, &gone).await;
    ctx.set_locked(&alice, false).await;
    ctx.deliver_lock_change(&alice).await;
    assert!(ctx.answer_for(None, &second).await.unwrap().text.contains("鍵のなかのはなし"));
    ctx.asks_anew(&alice, &last, 2).await;
}

#[tokio::test]
async fn a_note_back_from_a_takedown_has_its_answer_unless_that_was_read_from_what_is_gone() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let above = ctx.post_for(&alice, "フォロワーのはなし", None, &all(FOLLOWERS)).await;
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), Some(&above), &all(FOLLOWERS)).await;
    let text = ctx.repeats(&note).await;

    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
    ctx.give_back(&takedown).await;
    assert_eq!(ctx.answer_for(Some(&alice), &note).await.unwrap().text, text);
    assert_eq!(ctx.askings(&note).await.len(), 1);

    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
    ctx.delete_note(&alice, &above).await;
    ctx.give_back(&takedown).await;
    ctx.asks_anew(&alice, &note, 2).await;
}

#[tokio::test]
async fn what_was_read_is_kept_track_of_though_the_thread_breaks_before_the_answer_is_there() {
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
    ctx.asks_anew(&alice, &note, 2).await;
}

#[tokio::test]
async fn a_question_is_charged_for_what_it_was_not_charged_yet_and_only_while_it_waits() {
    let ctx = start().await;
    let bot = Bot::of(&ctx).await;
    let alice = ctx.member("alice").await;
    bot.on_for(&alice);
    let counted = std::sync::Mutex::new(Vec::new());
    let charge = async |note: &Note, asking: i64, total: u32, there_is: bool| {
        let counted = &counted;
        let count = Box::new(move |hits| -> futures::future::BoxFuture<'_, _> {
            Box::pin(async move {
                counted.lock().unwrap().push(hits);
                Ok(there_is)
            })
        });
        ctx.notes.charge(id(&note.id), asking, total, count).await.unwrap()
    };
    let note = ctx.post_for(&alice, &format!("{}これは？", bot.at), None, &all(FOLLOWERS)).await;
    let first = ctx.asking(&note).await;

    // What was refused was not charged.
    assert_eq!(charge(&note, first, 1, false).await, Some(false));
    // The same asking twice at once.
    assert_eq!(tokio::join!(charge(&note, first, 1, true), charge(&note, first, 1, true)), (Some(true), Some(true)));
    assert_eq!(std::mem::take(&mut *counted.lock().unwrap()), [1, 1], "refused, and once");
    // Its pictures count too, and what repeats it for nothing is not charged for them again.
    assert_eq!(charge(&note, first, 4, true).await, Some(true));
    ctx.staff_mark(&note, true).await;
    ctx.staff_mark(&note, false).await;
    let free = ctx.asking(&note).await;
    assert_eq!(charge(&note, first, 4, true).await, None, "it asked anew");
    assert_eq!(charge(&note, free, 4, true).await, Some(true));
    assert_eq!(std::mem::take(&mut *counted.lock().unwrap()), [3]);
    // What its author chooses is charged from the start.
    ctx.share(&alice, &note, &all(PUBLIC)).await;
    assert_eq!(charge(&note, ctx.asking(&note).await, 1, true).await, Some(true));
    assert_eq!(std::mem::take(&mut *counted.lock().unwrap()), [1]);
}
