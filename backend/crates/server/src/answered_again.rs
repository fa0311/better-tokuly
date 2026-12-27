//! Somebody takes their answer to a question back and answers again: the two
//! answers have one ID, and nothing of the first is on the second. With the
//! whole server, every event at the domain that handles it.
use serde_json::{Value, json};
use tokuly_testkit::{TestApp, TestUser};

use crate::{app::Domains, testing::every_domain};

struct Scene {
    app: TestApp,
    domains: Domains,
    handled: usize,
}

impl Scene {
    async fn call(&self, user: &TestUser, path: &str, request: Value) -> Value {
        let answer = self.app.call(&format!("tokuly.{path}"), Some(user), &request).await;
        answer.unwrap_or_else(|error| panic!("{path}: {error}"))
    }

    /// Everything that was said since the last time, in the order it was said.
    async fn deliver(&mut self) {
        loop {
            let events = self.app.events("").await;
            if events.len() == self.handled {
                return;
            }
            for event in &events[self.handled..] {
                self.domains.ask.handle_event(event.clone()).await.unwrap();
                self.domains.engagement.handle_event(event.clone()).await.unwrap();
                self.domains.feed.handle_event(event.clone()).await.unwrap();
                self.domains.notify.handle_event(event.clone()).await.unwrap();
            }
            self.handled = events.len();
        }
    }

    async fn kinds(&self, user: &TestUser) -> Vec<String> {
        sqlx::query_scalar("SELECT kind FROM notifications WHERE user_id = $1 ORDER BY kind")
            .bind(user.id)
            .fetch_all(&self.app.core.db)
            .await
            .unwrap()
    }
}

#[tokio::test]
async fn another_answer_starts_with_nothing_of_the_one_taken_back() {
    let (app, domains) = every_domain().await;
    let (owner, asker, reader) = (app.user("owner").await, app.user("asker").await, app.user("reader").await);
    let mut scene = Scene { app, domains, handled: 0 };
    let settings = json!({ "boxOpen": true, "audience": "ASKER_AUDIENCE_SIGNED_IN", "allowSigned": true });
    scene.call(&owner, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let question = json!({ "user": owner.id, "text": "すきなものは？", "signed": true });
    scene.call(&asker, "ask.v1.QuestionBoxService/AskQuestion", question).await;
    scene.deliver().await;
    let asked = scene.call(&asker, "ask.v1.QuestionBoxService/ListAskedQuestions", json!({})).await;
    let question = asked["questions"][0]["id"].as_str().unwrap().to_owned();
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": question });
    let answer = |text: &str| json!({ "questionId": question, "text": text, "audience": "ANSWER_AUDIENCE_PUBLIC" });
    let comments = json!({ "subject": subject });

    scene.call(&owner, "ask.v1.QuestionBoxService/AnswerQuestion", answer("ねこ")).await;
    scene.deliver().await;
    let like = json!({ "subject": subject, "reaction": { "kind": "REACTION_KIND_LIKE" } });
    scene.call(&reader, "engagement.v1.ReactionService/SetReaction", like.clone()).await;
    let comment = json!({ "subject": subject, "text": "わかる" });
    scene.call(&reader, "engagement.v1.CommentService/CreateComment", comment).await;
    scene.call(&reader, "engagement.v1.BookmarkService/AddBookmark", json!({ "subject": subject })).await;
    scene.deliver().await;
    assert_eq!(scene.kinds(&owner).await, ["ask.question", "engagement.comment", "engagement.like"]);
    assert_eq!(scene.kinds(&asker).await, ["ask.answered"]);

    scene.call(&owner, "ask.v1.QuestionBoxService/DeleteAnswer", json!({ "questionId": question })).await;
    // Answered again, and liked again, before anybody heard that the first answer went.
    scene.call(&owner, "ask.v1.QuestionBoxService/AnswerQuestion", answer("いぬ")).await;
    scene.call(&asker, "engagement.v1.ReactionService/SetReaction", like).await;
    scene.deliver().await;

    let seen = scene.call(&reader, "ask.v1.QuestionBoxService/GetQuestion", json!({ "questionId": question })).await;
    assert_eq!(seen["question"]["answer"]["text"], "いぬ");
    assert_eq!(seen["question"]["likeCount"], 1, "{seen}");
    assert!(seen["question"]["commentCount"].is_null(), "{seen}");
    let listed = scene.call(&reader, "engagement.v1.CommentService/ListComments", comments).await;
    assert!(listed["comments"].is_null(), "{listed}");
    let given =
        scene.call(&reader, "engagement.v1.EngagementService/GetEngagement", json!({ "subject": subject })).await;
    let given = &given["engagement"];
    assert_eq!(given["reactions"]["likeCount"], "1", "{given}");
    assert!(given["bookmarked"].is_null() && given["bookmarkCount"].is_null(), "{given}");
    // The owner is told of what the new answer got; the asker, that there is one.
    assert_eq!(scene.kinds(&owner).await, ["ask.question", "engagement.like"]);
    assert_eq!(scene.kinds(&asker).await, ["ask.answered"]);
    let entries: Vec<Value> = sqlx::query_scalar(
        "SELECT to_jsonb(a) FROM activities a WHERE kind = 'ask.answered' AND subject_id = $1::uuid",
    )
    .bind(&question)
    .fetch_all(&scene.app.core.db)
    .await
    .unwrap();
    assert_eq!(entries.len(), 1, "{entries:?}");
}
