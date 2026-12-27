//! What a moderator's takedown removes from a question box, who is told what,
//! and what comes back when it is reversed.
use crate::common;

use common::*;
use tokuly_core::takedown::{Restored, Return, Reversal};
use tokuly_media::testing::{keep_taken_down, put_back, ready_image};
use tokuly_proto::{ask::*, common::SubjectType, media::AssetPurpose};
use tokuly_testkit::{Takedown, TestUser};
use uuid::Uuid;

const ANSWER: SubjectType = SubjectType::SUBJECT_TYPE_QUESTION;
const QUESTION: SubjectType = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION;
const PUBLIC: AnswerAudience = AnswerAudience::ANSWER_AUDIENCE_PUBLIC;
const INBOX: QuestionFolder = QuestionFolder::QUESTION_FOLDER_INBOX;
const ANSWERED: QuestionFolder = QuestionFolder::QUESTION_FOLDER_ANSWERED;
/// A name no response can contain by accident.
const ASKER: &str = "Zebedee Quillfeather";

struct Scene {
    ctx: Ctx,
    owner: TestUser,
    asker: TestUser,
    reader: TestUser,
}

async fn scene() -> Scene {
    let ctx = start().await;
    let (owner, asker, reader) = (ctx.user("Owner").await, ctx.user(ASKER).await, ctx.user("Reader").await);
    ctx.open_box(&owner, true).await;
    Scene { ctx, owner, asker, reader }
}

impl Scene {
    async fn answered(&self, question: &str, answer: &str) -> String {
        let id = self.ctx.ask(&self.asker, &self.owner, question).await.id;
        self.ctx.answer(&self.owner, &id, answer, PUBLIC).await;
        id
    }

    /// The decision, before any domain hears of it.
    async fn decide(&self, kind: SubjectType, id: &str) -> Takedown {
        let takedown = self.ctx.app.take_down(kind, id).await;
        for taken in std::iter::once(&takedown).chain(&takedown.parts) {
            keep_taken_down(&self.ctx.app.core, taken.action_id, &taken.holders).await.unwrap();
        }
        takedown
    }

    /// Twice, as events may come.
    async fn hear_of(&self, takedown: &Takedown) {
        for _ in 0..2 {
            for taken in std::iter::once(takedown).chain(&takedown.parts) {
                self.ctx.announce("admin.content.removed", taken.removed.clone()).await;
            }
        }
    }

    async fn take_down(&self, kind: SubjectType, id: &str) -> Takedown {
        let takedown = self.decide(kind, id).await;
        self.hear_of(&takedown).await;
        takedown
    }

    /// The appeal is granted, and everybody hears of it, twice.
    async fn reverse(&self, takedown: &Takedown) -> Reversal {
        let core = &self.ctx.app.core;
        let reversal = self.ctx.app.end_takedown(takedown).await;
        let mut tx = core.db.begin().await.unwrap();
        for (from, to) in &reversal.handed_over {
            tokuly_media::takedown::hand_over(&mut tx, *from, *to).await.unwrap();
        }
        tx.commit().await.unwrap();
        for _ in 0..2 {
            for content in &reversal.given_back {
                put_back(core, content.action_id).await.unwrap();
                self.ctx.announce("admin.content.restored", serde_json::to_value(content).unwrap()).await;
            }
        }
        reversal
    }

    /// The takedown is final, and everybody hears of it, twice.
    async fn settle(&self, takedown: &Takedown) -> Vec<Restored> {
        let mut tx = self.ctx.app.core.db.begin().await.unwrap();
        let over = tokuly_core::takedown::forget(&mut tx, takedown.action_id).await.unwrap();
        tx.commit().await.unwrap();
        for content in over.iter().chain(&over) {
            self.ctx.announce("admin.content.expunged", serde_json::to_value(content).unwrap()).await;
        }
        over
    }

    /// Whoever asked takes the question back; the reason when they cannot.
    async fn withdraw(&self, id: &str) -> Result<(), String> {
        let request = WithdrawQuestionRequest { question_id: id.to_owned(), ..Default::default() };
        let done = self.ctx.call::<_, WithdrawQuestionResponse>(BOX, "WithdrawQuestion", &self.asker, &request).await;
        done.map(drop).map_err(|error| error.reason)
    }

    async fn told_back(&self) -> usize {
        self.ctx.notifications_for(self.owner.id, "ask.answer_back").await.len()
    }

    /// The question as `viewer` gets it; `None` where it is not found.
    async fn seen_by(&self, viewer: &TestUser, id: &str) -> Option<Question> {
        let request = GetQuestionRequest { question_id: id.to_owned(), ..Default::default() };
        match self.ctx.call::<_, GetQuestionResponse>(BOX, "GetQuestion", viewer, &request).await {
            Ok(response) => response.question.as_option().cloned(),
            Err(error) => {
                assert_eq!(error.reason, "QUESTION_NOT_FOUND");
                None
            }
        }
    }

    async fn page(&self) -> Vec<(String, String)> {
        let request = ListAnswersRequest { user: self.owner.id.to_string(), ..Default::default() };
        let page: ListAnswersResponse = self.ctx.call(BOX, "ListAnswers", &self.reader, &request).await.unwrap();
        page.questions.iter().map(|question| (question.id.clone(), text_of(question))).collect()
    }

    async fn folder(&self, folder: QuestionFolder) -> Vec<String> {
        self.ctx.inbox(&self.owner, folder).await.into_iter().map(|question| question.id).collect()
    }

    /// What everybody sees of a question with its answer in place.
    async fn assert_stands(&self, id: &str, answer: &str) {
        assert_eq!(self.page().await, [(id.to_owned(), answer.to_owned())]);
        assert_eq!((self.folder(INBOX).await.len(), self.folder(ANSWERED).await), (0, vec![id.to_owned()]));
        for viewer in [&self.owner, &self.asker, &self.reader] {
            assert_eq!(text_of(&self.seen_by(viewer, id).await.unwrap()), answer, "{}", viewer.handle);
        }
        assert_eq!(self.ctx.asked(&self.asker).await[0].sent_state, SentState::SENT_STATE_ANSWERED);
    }

    /// The question waits for an answer, in the inbox and for nobody else.
    async fn assert_waits(&self, id: &str) {
        assert_eq!(self.page().await, []);
        assert_eq!((self.folder(INBOX).await, self.folder(ANSWERED).await.len()), (vec![id.to_owned()], 0));
        assert!(self.seen_by(&self.owner, id).await.unwrap().answer.is_unset());
        assert!(self.seen_by(&self.reader, id).await.is_none());
        let asked = self.ctx.asked(&self.asker).await;
        assert_eq!((asked[0].id.as_str(), asked[0].sent_state.as_known()), (id, Some(SentState::SENT_STATE_WAITING)));
        assert!(asked[0].answer.is_unset());
    }

    async fn assert_gone(&self, id: &str) {
        assert_eq!(self.page().await, []);
        assert_eq!((self.folder(INBOX).await.len(), self.folder(ANSWERED).await.len()), (0, 0));
        for viewer in [&self.owner, &self.asker, &self.reader] {
            assert!(self.seen_by(viewer, id).await.is_none(), "{}", viewer.handle);
        }
        assert_eq!(self.ctx.asked(&self.asker).await, []);
    }

    async fn kinds_for(&self, user: &TestUser) -> Vec<String> {
        let told = self.ctx.all_notifications_for(user.id).await;
        told.iter().map(|event| event.data["kind"].as_str().unwrap().to_owned()).collect()
    }
}

fn text_of(question: &Question) -> String {
    question.answer.as_option().map(|answer| answer.text.clone()).unwrap_or_default()
}

#[tokio::test]
async fn an_answer_taken_down_leaves_the_question_waiting_and_comes_back_as_it_was() {
    let s = scene().await;
    let id = s.answered("好きな食べ物は？", "ラーメン https://example.com/ramen").await;
    let count =
        async |sql: &'static str| sqlx::query(sql).bind(id.parse::<Uuid>().unwrap()).execute(&s.ctx.app.core.db);
    count("UPDATE ask_questions SET like_count = 4, comment_count = 2 WHERE id = $1").await.await.unwrap();
    let before = s.seen_by(&s.reader, &id).await.unwrap();
    s.ctx.new_events().await;

    let takedown = s.take_down(ANSWER, &id).await;
    assert!(takedown.parts.is_empty(), "nothing goes with an answer");
    s.assert_waits(&id).await;
    let events = s.ctx.new_events().await;
    let topics: Vec<&str> = events.iter().map(|event| event.topic.as_str()).collect();
    assert_eq!(topics, ["search.changed"], "nobody is told anything here, the asker least");
    assert!(events[0].data["doc"].is_null());

    // Whoever looks at the appeal sees what was taken down.
    let moderator = s.ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    let look = InspectQuestionRequest { question_id: id.clone(), ..Default::default() };
    let seen: InspectQuestionResponse = s.ctx.call(MODERATION, "InspectQuestion", &moderator, &look).await.unwrap();
    assert!(seen.answer.as_option().unwrap().text.starts_with("ラーメン"));
    assert!(seen.removed_at.is_unset());
    assert!(seen.answer_taken_down, "and that it is down");
    s.ctx.new_events().await;

    assert_eq!(s.reverse(&takedown).await.itself(), Return::Now);
    let after = s.seen_by(&s.reader, &id).await.unwrap();
    assert_eq!(after, before);
    assert_eq!((after.like_count, after.comment_count), (4, 2));
    s.assert_stands(&id, "ラーメン https://example.com/ramen").await;
    let events = s.ctx.new_events().await;
    assert!(events.iter().any(|e| e.topic == "search.changed" && e.data["doc"]["id"] == serde_json::json!(id)));
    assert!(!events.iter().any(|e| e.topic == "notify.requested" || e.topic == "ask.answer.published"), "{events:?}");
}

#[tokio::test]
async fn a_question_taken_down_takes_its_answer_along_and_its_recipient_is_told_it_was_not_theirs() {
    let s = scene().await;
    let id = s.answered("ひどい質問", "おちついて").await;
    let asker_was_told = s.kinds_for(&s.asker).await;

    let takedown = s.take_down(QUESTION, &id).await;
    assert_eq!(takedown.parts.len(), 1, "the answer is a part of it");
    s.assert_gone(&id).await;
    let told = s.ctx.notifications_for(s.owner.id, "ask.question_removed").await;
    assert_eq!(told.len(), 1, "once, however often the event comes");
    let notice = &told[0].data;
    assert!(notice["body"]["ja"].as_str().unwrap().contains("あなたの回答ではないよ"), "{notice}");
    assert!(notice["body"]["en"].as_str().unwrap().contains("not your answer"), "{notice}");
    assert_eq!(notice["path"], "/ask/inbox");
    // Nothing of the question, and nothing of who asked.
    let written = told[0].data.to_string();
    for never in ["ひどい質問", &id, ASKER, &s.asker.id.to_string(), &s.asker.handle] {
        assert!(!written.contains(never), "{never} in {written}");
    }
    assert!(notice["actor_id"].is_null() && told[0].actor_id.is_none());
    assert_eq!(s.kinds_for(&s.asker).await, asker_was_told, "the asker hears of it from the moderators");

    assert_eq!(s.reverse(&takedown).await.itself(), Return::Now);
    s.assert_stands(&id, "おちついて").await;
    // Whose answer it is hears that it is there again, once, and of nobody who asked.
    let told = s.ctx.notifications_for(s.owner.id, "ask.answer_back").await;
    assert_eq!((told.len(), told[0].data["path"].clone()), (1, serde_json::json!(format!("/ask/q/{id}"))));
    let written = told[0].data.to_string();
    for never in ["ひどい質問", ASKER, &s.asker.id.to_string(), &s.asker.handle] {
        assert!(!written.contains(never), "{never} in {written}");
    }
    assert_eq!(s.kinds_for(&s.asker).await, asker_was_told);
    assert_eq!(s.ctx.notifications_for(s.owner.id, "ask.question_removed").await.len(), 1);
}

#[tokio::test]
async fn a_question_nobody_answered_goes_and_comes_back_alone() {
    let s = scene().await;
    let id = s.ctx.ask(&s.asker, &s.owner, "まだ答えていない").await.id;
    let takedown = s.take_down(QUESTION, &id).await;
    assert!(takedown.parts.is_empty());
    s.assert_gone(&id).await;
    let told = s.ctx.notifications_for(s.owner.id, "ask.question_removed").await;
    assert!(told[0].data["body"]["ja"].as_str().unwrap().starts_with("届いていた質問"), "{:?}", told[0].data);
    s.reverse(&takedown).await;
    s.assert_waits(&id).await;

    // One its recipient deleted is not theirs to hear about, and stays deleted.
    let request = DeleteQuestionRequest { question_id: id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = s.ctx.call(BOX, "DeleteQuestion", &s.owner, &request).await.unwrap();
    let takedown = s.take_down(QUESTION, &id).await;
    s.reverse(&takedown).await;
    assert_eq!(s.ctx.notifications_for(s.owner.id, "ask.question_removed").await.len(), 1);
    assert_eq!(s.folder(INBOX).await.len(), 0);
    assert_eq!(s.ctx.asked(&s.asker).await[0].id, id, "its sender still does not know");
}

/// Two moderators, one for the answer and one for the question: each removes
/// its own part and gives back its own part, whatever comes first.
#[tokio::test]
async fn an_answer_and_its_question_taken_down_by_two_people_come_back_one_by_one() {
    let s = scene().await;
    let id = s.answered("二人が見た質問", "二人が見た回答").await;
    for case in 0..12 {
        let (answer, question);
        match case % 3 {
            // Decided at the same moment, before anybody hears of either.
            0 => {
                (answer, question) = (s.decide(ANSWER, &id).await, s.decide(QUESTION, &id).await);
                let order = if case % 2 == 0 { [&answer, &question] } else { [&question, &answer] };
                for takedown in order {
                    s.hear_of(takedown).await;
                }
            }
            1 => (answer, question) = (s.take_down(ANSWER, &id).await, s.take_down(QUESTION, &id).await),
            // A case about the answer that was still open.
            _ => {
                question = s.take_down(QUESTION, &id).await;
                answer = s.take_down(ANSWER, &id).await;
            }
        }
        s.assert_gone(&id).await;
        if case < 6 {
            let first = s.reverse(&answer).await;
            let Return::Waits(waits) = first.itself() else { panic!("case {case}: {first:?}") };
            assert_eq!(waits.stands_on, Some(QUESTION as i32), "case {case}: its question is still down");
            s.assert_gone(&id).await;
            assert_eq!(s.reverse(&question).await.itself(), Return::Now, "case {case}");
        } else {
            assert_eq!(s.reverse(&question).await.itself(), Return::Now, "case {case}");
            s.assert_waits(&id).await;
            assert_eq!(s.reverse(&answer).await.itself(), Return::Now, "case {case}");
        }
        s.assert_stands(&id, "二人が見た回答").await;
        // By this domain only when it comes with the question: of their own appeal its author has the answer.
        assert_eq!(s.told_back().await, (case + 1).min(6), "case {case}");
    }
    let left: i64 =
        sqlx::query_scalar("SELECT count(*) FROM content_takedown_rows").fetch_one(&s.ctx.app.core.db).await.unwrap();
    assert_eq!(left, 0, "every copy was used");
}

#[tokio::test]
async fn an_answer_whose_place_is_taken_stays_away() {
    let s = scene().await;
    let id = s.answered("もう一回答えていい？", "一つめ").await;
    let first = s.take_down(ANSWER, &id).await;
    // It is their inbox: they may answer again, and the asker hears of it.
    s.ctx.answer(&s.owner, &id, "二つめ", PUBLIC).await;
    assert_eq!(s.ctx.notifications_for(s.asker.id, "ask.answered").await.len(), 2);
    let reversal = s.reverse(&first).await;
    assert_eq!((reversal.given_back.len(), reversal.lost.len()), (0, 1));
    s.assert_stands(&id, "二つめ").await;

    // The second one goes and comes back by itself, with the question too.
    let first = s.take_down(ANSWER, &id).await;
    s.ctx.answer(&s.owner, &id, "三つめ", PUBLIC).await;
    let question = s.take_down(QUESTION, &id).await;
    s.assert_gone(&id).await;
    assert_eq!(s.reverse(&first).await.itself(), Return::Never);
    s.assert_gone(&id).await;
    s.reverse(&question).await;
    s.assert_stands(&id, "三つめ").await;

    // Nor does one come back to a question its recipient has deleted since.
    let third = s.take_down(ANSWER, &id).await;
    let request = DeleteQuestionRequest { question_id: id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = s.ctx.call(BOX, "DeleteQuestion", &s.owner, &request).await.unwrap();
    assert_eq!(s.reverse(&third).await.lost.len(), 1);
    assert_eq!((s.page().await.len(), s.folder(ANSWERED).await.len()), (0, 0));
}

#[tokio::test]
async fn what_is_final_for_one_does_not_come_back_with_the_other() {
    let s = scene().await;
    let id = s.answered("質問", "消えたままの回答").await;
    let answer = s.take_down(ANSWER, &id).await;
    let question = s.take_down(QUESTION, &id).await;
    let over = s.settle(&answer).await;
    assert_eq!(over.len(), 2, "and what the question's takedown had of it");
    s.reverse(&question).await;
    s.assert_waits(&id).await;
}

/// Down is not gone: what holds for an answered question holds while its answer may still be given back.
#[tokio::test]
async fn a_question_counts_as_answered_until_the_takedown_of_its_answer_is_final() {
    let s = scene().await;
    let id = s.ctx.try_ask(&s.asker, &s.owner, "名前つきの質問", true).await.unwrap().id;
    s.ctx.deliver().await;
    s.ctx.answer(&s.owner, &id, "回答", PUBLIC).await;
    let answered = Err("QUESTION_ALREADY_ANSWERED".to_owned());
    assert_eq!(s.withdraw(&id).await, answered);
    let takedown = s.take_down(ANSWER, &id).await;
    assert_eq!(s.withdraw(&id).await, answered, "down is not gone");
    // It does not leave the list of who asked with its age, in which an answered one stays.
    sqlx::query("UPDATE ask_questions SET created_at = now() - interval '2 years' WHERE id = $1::uuid")
        .bind(&id)
        .execute(&s.ctx.app.core.db)
        .await
        .unwrap();
    s.assert_waits(&id).await;
    // A block leaves an answered one where it is.
    s.ctx.social_block(&s.owner, &s.asker).await;
    assert_eq!(s.folder(INBOX).await, std::slice::from_ref(&id));
    assert_eq!(s.reverse(&takedown).await.itself(), Return::Now);
    assert_eq!(s.folder(ANSWERED).await, std::slice::from_ref(&id), "the block took nothing from it");

    // Final: it was never answered, and waits past a block no longer.
    let takedown = s.take_down(ANSWER, &id).await;
    assert_eq!(s.folder(INBOX).await, std::slice::from_ref(&id));
    s.settle(&takedown).await;
    assert_eq!((s.folder(INBOX).await.len(), s.folder(ANSWERED).await.len()), (0, 0));
}

#[tokio::test]
async fn a_question_whose_answer_is_gone_for_good_can_be_withdrawn() {
    let s = scene().await;
    let id = s.answered("質問", "回答").await;
    let takedown = s.take_down(ANSWER, &id).await;
    s.settle(&takedown).await;
    s.assert_waits(&id).await;
    assert_eq!(s.withdraw(&id).await, Ok(()));
    assert_eq!(s.folder(INBOX).await.len(), 0);

    // While the answer is down the inbox is still its recipient's: they deleted the question, and nobody holds it.
    let id = s.answered("もう一つ", "回答").await;
    let takedown = s.take_down(ANSWER, &id).await;
    let request = DeleteQuestionRequest { question_id: id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = s.ctx.call(BOX, "DeleteQuestion", &s.owner, &request).await.unwrap();
    assert_eq!(s.withdraw(&id).await, Ok(()));
    assert_eq!(s.reverse(&takedown).await.itself(), Return::Never);
}

/// The recipient deleted the question while its answer was down, and then the question was taken down as well: the
/// answer has nothing to come back to, and nobody is told that it waits, or that it is back.
#[tokio::test]
async fn an_answer_does_not_wait_for_a_question_its_recipient_deleted() {
    let s = scene().await;
    let id = s.answered("質問", "回答").await;
    let answer = s.take_down(ANSWER, &id).await;
    let request = DeleteQuestionRequest { question_id: id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = s.ctx.call(BOX, "DeleteQuestion", &s.owner, &request).await.unwrap();
    let question = s.take_down(QUESTION, &id).await;
    assert_eq!(s.reverse(&answer).await.itself(), Return::Never);
    s.reverse(&question).await;
    assert_eq!((s.folder(INBOX).await.len(), s.folder(ANSWERED).await.len(), s.told_back().await), (0, 0, 0));
}

#[tokio::test]
async fn an_answer_comes_back_although_whoever_asked_is_gone() {
    let s = scene().await;
    let id = s.answered("匿名の質問", "のこる回答").await;
    let takedown = s.take_down(ANSWER, &id).await;
    let copies: Vec<serde_json::Value> =
        sqlx::query_scalar("SELECT data FROM content_takedown_rows").fetch_all(&s.ctx.app.core.db).await.unwrap();
    assert!(!format!("{copies:?}").contains(&s.asker.id.to_string()), "a copy says who asked");

    s.ctx.app.erase_from_takedowns(s.asker.id).await;
    s.ctx.announce("identity.user.deleted", serde_json::json!({ "user_id": s.asker.id })).await;
    s.reverse(&takedown).await;
    assert_eq!(s.page().await, [(id.clone(), "のこる回答".to_owned())]);

    // The recipient's own account takes what a question's takedown keeps of theirs.
    let id = s.ctx.ask(&s.reader, &s.owner, "もう一つ").await.id;
    s.ctx.answer(&s.owner, &id, "回答", PUBLIC).await;
    let takedown = s.take_down(QUESTION, &id).await;
    s.ctx.app.erase_from_takedowns(s.owner.id).await;
    s.ctx.announce("identity.user.deleted", serde_json::json!({ "user_id": s.owner.id })).await;
    let reversal = s.reverse(&takedown).await;
    assert!(reversal.given_back.iter().all(|content| content.subject_type == QUESTION as i32), "{reversal:?}");
}

#[tokio::test]
async fn a_signed_question_does_not_come_back_past_a_block() {
    let s = scene().await;
    let id = s.ctx.try_ask(&s.asker, &s.owner, "名前つき", true).await.unwrap().id;
    s.ctx.deliver().await;
    let takedown = s.take_down(QUESTION, &id).await;
    s.ctx.social_block(&s.owner, &s.asker).await;
    s.reverse(&takedown).await;
    assert_eq!(s.folder(INBOX).await.len(), 0);
}

#[tokio::test]
async fn pictures_go_and_come_back_with_what_shows_them() {
    let s = scene().await;
    let core = &s.ctx.app.core;
    let change = UpdateSettingsRequest { allow_images: Some(true), ..Default::default() };
    s.ctx.update_settings(&s.owner, change).await;
    let asked = ready_image(core, s.asker.id, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE).await.unwrap().id;
    let shown = ready_image(core, s.owner.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await.unwrap().id;
    let request = AskQuestionRequest {
        user: s.owner.id.to_string(),
        text: "これなに".to_owned(),
        image_asset_id: asked.to_string(),
        ..Default::default()
    };
    let _: AskQuestionResponse = s.ctx.call(BOX, "AskQuestion", &s.asker, &request).await.unwrap();
    s.ctx.deliver().await;
    let id = s.folder(INBOX).await.remove(0);
    let request = AnswerQuestionRequest {
        question_id: id.clone(),
        image_asset_id: shown.to_string(),
        audience: PUBLIC.into(),
        ..Default::default()
    };
    let _: AnswerQuestionResponse = s.ctx.call(BOX, "AnswerQuestion", &s.owner, &request).await.unwrap();
    // (withheld, shown to everyone) of the asker's picture and of the recipient's.
    let state = async || -> Vec<(bool, Option<bool>)> {
        let mut states = Vec::new();
        for asset in [asked, shown] {
            states.push(
                sqlx::query_as(
                    "SELECT a.taken_down_by IS NOT NULL, bool_or(h.open) FILTER (WHERE NOT h.keeps)
                     FROM media_assets a LEFT JOIN media_asset_holders h ON h.asset_id = a.id WHERE a.id = $1 GROUP BY a.id",
                )
                .bind(asset)
                .fetch_one(&core.db)
                .await
                .unwrap(),
            );
        }
        states
    };
    let (open, narrow, down) = ((false, Some(true)), (false, Some(false)), (true, None));
    assert_eq!(state().await, [open, open]);
    let answer = s.take_down(ANSWER, &id).await;
    assert_eq!(state().await, [narrow, down], "the question's picture is its recipient's alone again");
    let question = s.take_down(QUESTION, &id).await;
    assert_eq!(state().await, [down, down]);
    s.reverse(&answer).await;
    assert_eq!(state().await, [down, down]);
    s.reverse(&question).await;
    assert_eq!(state().await, [open, open]);
    let seen = s.seen_by(&s.reader, &id).await.unwrap();
    assert!(seen.image.is_set() && seen.answer.as_option().unwrap().image.is_set());
}

#[tokio::test]
async fn a_response_off_the_page_stays_with_who_asked_for_it() {
    let s = scene().await;
    s.ctx.befriend(&s.owner, &s.asker).await;
    let request = CreatePromptRequest { text: "第一印象は？".to_owned(), ..Default::default() };
    let made: CreatePromptResponse = s.ctx.call(PROMPTS, "CreatePrompt", &s.owner, &request).await.unwrap();
    s.ctx.deliver().await;
    let prompt = made.prompt.as_option().unwrap().id.clone();
    let request =
        RespondToPromptRequest { prompt_id: prompt.clone(), text: "こわい".to_owned(), ..Default::default() };
    let _: RespondToPromptResponse = s.ctx.call(PROMPTS, "RespondToPrompt", &s.asker, &request).await.unwrap();
    s.ctx.deliver().await;
    let response = s.ctx.my_response(&s.asker, &prompt).await.id;
    let publish = SetResponsePublishedRequest { response_id: response.clone(), published: true, ..Default::default() };
    let put_up = async || {
        s.ctx
            .call::<_, SetResponsePublishedResponse>(PROMPTS, "SetResponsePublished", &s.owner, &publish)
            .await
            .map(drop)
    };
    // (with the owner, on the page)
    let place = async || {
        let list = ListPromptResponsesRequest { prompt_id: prompt.clone(), ..Default::default() };
        let theirs: ListPromptResponsesResponse =
            s.ctx.call(PROMPTS, "ListPromptResponses", &s.owner, &list).await.unwrap();
        let page = GetPromptRequest { prompt_id: prompt.clone(), ..Default::default() };
        let page: GetPromptResponse = s.ctx.call(PROMPTS, "GetPrompt", &s.owner, &page).await.unwrap();
        (theirs.responses.len(), page.prompt.as_option().unwrap().published_count)
    };
    // (to the prompt's owner, to who wrote it)
    let kept_off = async || {
        let list = ListPromptResponsesRequest { prompt_id: prompt.clone(), ..Default::default() };
        let theirs: ListPromptResponsesResponse =
            s.ctx.call(PROMPTS, "ListPromptResponses", &s.owner, &list).await.unwrap();
        (theirs.responses[0].kept_off_page, s.ctx.my_response(&s.asker, &prompt).await.kept_off_page)
    };
    put_up().await.unwrap();
    assert_eq!(place().await, (1, 1));
    assert_eq!(kept_off().await, (false, false));

    let shown = s.take_down(ANSWER, &response).await;
    assert_eq!(place().await, (1, 0));
    assert_eq!(kept_off().await, (true, false), "its owner reads why, whoever wrote it does not");
    assert_eq!(put_up().await.unwrap_err().reason, "RESPONSE_KEPT_OFF_PAGE", "the same words again");
    // What was sent goes too now, and each comes back by itself.
    let sent = s.take_down(QUESTION, &response).await;
    assert_eq!(place().await, (0, 0));
    let told = s.ctx.notifications_for(s.owner.id, "ask.response_removed").await;
    assert_eq!((told.len(), told[0].data["path"].clone()), (1, serde_json::json!(format!("/ask/prompts/{prompt}"))));
    assert!(!told[0].data.to_string().contains(&s.asker.id.to_string()));
    s.reverse(&sent).await;
    assert_eq!(place().await, (1, 0));
    let told_back = async || s.ctx.notifications_for(s.owner.id, "ask.response_back").await.len();
    s.reverse(&shown).await;
    assert_eq!((place().await, kept_off().await, told_back().await), ((1, 1), (false, false), 0));
    let sent = s.take_down(QUESTION, &response).await;
    assert_eq!(place().await, (0, 0));
    s.reverse(&sent).await;
    assert_eq!(place().await, (1, 1), "with its place on the page");
    assert_eq!(told_back().await, 1, "which the prompt's owner hears of");

    let whole = s.take_down(ANSWER, &prompt).await;
    let page = GetPromptRequest { prompt_id: prompt.clone(), ..Default::default() };
    let gone = s.ctx.call::<_, GetPromptResponse>(PROMPTS, "GetPrompt", &s.owner, &page).await;
    assert_eq!(gone.unwrap_err().reason, "PROMPT_NOT_FOUND");
    s.reverse(&whole).await;
    assert_eq!(place().await, (1, 1));
}

#[tokio::test]
async fn the_purge_waits_for_whoever_may_appeal() {
    let s = scene().await;
    let id = s.answered("古い質問", "古い回答").await;
    let takedown = s.take_down(QUESTION, &id).await;
    let key = id.parse::<Uuid>().unwrap();
    sqlx::query("UPDATE ask_questions SET removed_at = now() - interval '2 years' WHERE id = $1")
        .bind(key)
        .execute(&s.ctx.app.core.db)
        .await
        .unwrap();
    s.ctx.ask.purge().await.unwrap();
    s.reverse(&takedown).await;
    s.assert_stands(&id, "古い回答").await;
}

/// An event that comes after the appeal was granted takes nothing any more.
#[tokio::test]
async fn a_removal_heard_of_too_late_takes_nothing() {
    let s = scene().await;
    let id = s.answered("質問", "回答").await;
    for kind in [ANSWER, QUESTION] {
        let takedown = s.decide(kind, &id).await;
        let at = Uuid::now_v7();
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        s.reverse(&takedown).await;
        for taken in std::iter::once(&takedown).chain(&takedown.parts) {
            let late = tokuly_core::events::Event {
                id: at,
                topic: "admin.content.removed".to_owned(),
                actor_id: None,
                occurred_at: chrono::Utc::now(),
                data: taken.removed.clone(),
            };
            s.ctx.ask.handle_event(late).await.unwrap();
        }
        s.assert_stands(&id, "回答").await;
    }
}

/// The same where two takedowns took the answer: the one reversed first handed what it kept to the other, and its own
/// removal is as much undone as that of the other.
#[tokio::test]
async fn a_removal_heard_of_too_late_takes_nothing_that_two_takedowns_took() {
    let s = scene().await;
    let id = s.answered("質問", "回答").await;
    for answer_first in [true, false] {
        let answer = s.take_down(ANSWER, &id).await;
        let at = Uuid::now_v7();
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        let question = s.take_down(QUESTION, &id).await;
        let order = if answer_first { [&answer, &question] } else { [&question, &answer] };
        for takedown in order {
            s.reverse(takedown).await;
        }
        let late = tokuly_core::events::Event {
            id: at,
            topic: "admin.content.removed".to_owned(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: answer.removed.clone(),
        };
        s.ctx.ask.handle_event(late).await.unwrap();
        s.assert_stands(&id, "回答").await;
    }
}
