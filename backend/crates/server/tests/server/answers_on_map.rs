//! An answer is a post of whoever answered: on the map, in their reel and, as
//! `SubjectEngagement.where_id`, beside the answer itself, for their friends who
//! may see it, and for nobody else. (That every post says the same as the map
//! is what [`World::map_of`] asserts at each look.)
use serde_json::{Value, json};
use tokuly_testkit::TestUser;

use crate::wheres::{World, text};

const ENGAGEMENT: &str = "tokuly.engagement.v1.EngagementService/BatchGetEngagement";

impl World {
    /// The ID of the place the answer says it has for `viewer` (`None`: signed
    /// out); `None` when it says none.
    async fn said_by_answer(&self, viewer: Option<&TestUser>, answer: &str) -> Option<String> {
        let request = json!({ "subjects": [{ "type": "SUBJECT_TYPE_QUESTION", "id": answer }] });
        let said: Value = self.app.call(ENGAGEMENT, viewer, &request).await.expect("the engagement");
        said["engagements"][0]["whereId"].as_str().filter(|id| !id.is_empty()).map(str::to_owned)
    }

    /// The map and the reel have the answer for `viewer`, and it says so itself.
    async fn has(&self, viewer: &TestUser, answer: &str) -> bool {
        let place = self.seen_at(viewer, answer).await.map(|place| text(&place["id"]));
        assert_eq!(self.said_by_answer(Some(viewer), answer).await, place);
        place.is_some()
    }

    /// The author's own map has the answer.
    async fn author_has(&self, answer: &str) -> bool {
        let listed = self.map_of(&self.author).await.into_iter().any(|(id, _)| id == answer);
        assert_eq!(self.said_by_answer(Some(&self.author), answer).await.is_some(), listed);
        listed
    }
}

#[tokio::test]
async fn an_answer_is_on_the_map_for_friends_who_may_see_it() {
    let world = World::start().await;
    let world = &world;
    let stranger = world.app.user("stranger").await;

    for audience in ["ANSWER_AUDIENCE_FRIENDS", "ANSWER_AUDIENCE_PUBLIC"] {
        let answer = world.answered(&world.near, audience, true).await;
        assert!(world.author_has(&answer).await, "{audience}: the author's own");
        assert!(world.has(&world.near, &answer).await && world.has(&world.far, &answer).await, "{audience}");
        // Who may read a public answer is not told where it was written.
        assert!(!world.has(&stranger, &answer).await, "{audience}: a stranger");
        assert_eq!(world.said_by_answer(None, &answer).await, None, "{audience}: signed out");

        let hidden = world.answered(&world.near, audience, false).await;
        assert!(!world.author_has(&hidden).await && !world.has(&world.near, &hidden).await, "{audience}: switched off");
    }
}

/// An answer for the two alone was never news to anybody, and one made so later
/// stays with who asked and leaves the others.
#[tokio::test]
async fn an_answer_for_the_two_alone_is_on_nobody_elses_map() {
    let world = World::start().await;
    let world = &world;
    let private = world.answered(&world.near, "ANSWER_AUDIENCE_PRIVATE", true).await;
    for viewer in [&world.near, &world.far] {
        assert!(!world.has(viewer, &private).await);
    }

    let answer = world.answered(&world.near, "ANSWER_AUDIENCE_FRIENDS", true).await;
    assert!(world.has(&world.near, &answer).await && world.has(&world.far, &answer).await);
    let narrowed = json!({ "questionId": answer, "audience": "ANSWER_AUDIENCE_PRIVATE" });
    world.post("ask.v1.QuestionBoxService/UpdateAnswer", narrowed).await;
    assert!(world.has(&world.near, &answer).await, "who asked may still see it");
    assert!(!world.has(&world.far, &answer).await);

    world.post("ask.v1.QuestionBoxService/DeleteAnswer", json!({ "questionId": answer })).await;
    assert!(!world.author_has(&answer).await && !world.has(&world.near, &answer).await);
}
