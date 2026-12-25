//! A thing shared to a story: the story holds its address, and everyone who
//! watches gets the card they may see, whatever happens to the thing later.
use serde_json::{Value, json};
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Result<Value, String> {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.map_err(|error| error.reason)
}

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    ask(app, user, procedure, request).await.unwrap_or_else(|reason| panic!("{procedure}: {reason}"))
}

async fn befriend(app: &TestApp, one: &TestUser, other: &TestUser) {
    for (from, to) in [(one, other), (other, one)] {
        done(app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
}

/// The ID and the address of a note by `author`.
async fn note(app: &TestApp, author: &TestUser, request: Value) -> (String, String) {
    let rules = done(app, author, "notes.v1.NoteService/GetNoteRules", json!({})).await;
    done(app, author, "notes.v1.NoteService/AgreeToNoteRules", json!({ "version": rules["version"] })).await;
    let posted = done(app, author, "notes.v1.NoteService/CreateNote", request).await;
    let id = posted["note"]["id"].as_str().expect("the note").to_owned();
    let address = format!("{}/notes/{id}", app.core.cfg.public_url().trim_end_matches('/'));
    (id, address)
}

/// The ID of a story of `author` with the card of `address` alone.
async fn story_of(app: &TestApp, author: &TestUser, address: &str) -> String {
    let request = json!({ "items": [{ "thingUrl": address }], "audience": "STORY_AUDIENCE_FRIENDS" });
    let posted = done(app, author, "notes.v1.StoryService/CreateStory", request).await;
    posted["story"]["id"].as_str().expect("the story").to_owned()
}

/// What the card of `address` says to `viewer`; `None` when it is not available.
async fn card(app: &TestApp, viewer: &TestUser, address: &str) -> Option<String> {
    let answer =
        done(app, viewer, "engagement.v1.EngagementService/ResolveLinks", json!({ "urls": [address] })).await;
    let subject = &answer["targets"][0]["subject"];
    assert!(subject.is_object(), "a thing: {answer}");
    let title = subject["title"].as_str().map(str::to_owned);
    assert_eq!(subject["available"] == true, title.is_some(), "{answer}");
    title
}

/// Every place `viewer` watches the story at has it, with `address` and nothing of what is there.
async fn watches(app: &TestApp, author: &TestUser, viewer: &TestUser, story: &str, address: &str, words: &str) {
    for (procedure, request) in [
        ("notes.v1.StoryService/GetStory", json!({ "storyId": story })),
        ("notes.v1.StoryService/GetStoryTray", json!({})),
        ("notes.v1.StoryService/ListUserStories", json!({ "userId": author.id })),
    ] {
        let answer = done(app, viewer, procedure, request).await.to_string();
        assert!(answer.contains(story) && answer.contains(address), "{procedure}: {answer}");
        assert!(!answer.contains(words), "{procedure} says what the thing is: {answer}");
    }
}

#[tokio::test]
async fn a_story_shows_everyone_the_card_they_may_see() {
    let (app, _domains) = every_domain().await;
    let nora = app.user("nora").await;
    let (alice, both, only) = (app.user("alice").await, app.user("both").await, app.user("only").await);
    for (one, other) in [(&nora, &alice), (&nora, &both), (&alice, &both), (&alice, &only)] {
        befriend(&app, one, other).await;
    }

    let words = "ともだちだけのひみつ";
    let (id, address) = note(&app, &nora, json!({ "text": words, "visibility": "VISIBILITY_FRIENDS" })).await;
    let story = story_of(&app, &alice, &address).await;
    for viewer in [&alice, &both, &only] {
        watches(&app, &alice, viewer, &story, &address, words).await;
    }
    // The story is no way around the audience of the note.
    assert_eq!(card(&app, &both, &address).await.as_deref(), Some(words));
    assert_eq!(card(&app, &only, &address).await, None);

    // The note is deleted: its card is gone for everyone, the story stays.
    done(&app, &nora, "notes.v1.NoteService/DeleteNote", json!({ "noteId": id })).await;
    for viewer in [&alice, &both] {
        assert_eq!(card(&app, viewer, &address).await, None);
        watches(&app, &alice, viewer, &story, &address, words).await;
    }
}

#[tokio::test]
async fn a_block_after_the_story_takes_the_card_and_leaves_the_story() {
    let (app, _domains) = every_domain().await;
    let (nora, alice, bob) = (app.user("nora").await, app.user("alice").await, app.user("bob").await);
    befriend(&app, &alice, &bob).await;
    let words = "みんなへのノート";
    let (_, address) = note(&app, &nora, json!({ "text": words, "visibility": "VISIBILITY_PUBLIC" })).await;
    let story = story_of(&app, &alice, &address).await;
    assert_eq!(card(&app, &bob, &address).await.as_deref(), Some(words));

    done(&app, &nora, "social.v1.FriendService/BlockUser", json!({ "userId": bob.id })).await;
    assert_eq!(card(&app, &bob, &address).await, None);
    assert_eq!(card(&app, &alice, &address).await.as_deref(), Some(words));
    watches(&app, &alice, &bob, &story, &address, words).await;
}

#[tokio::test]
async fn a_thing_for_adults_keeps_its_own_rule_in_a_story_for_everyone() {
    let (app, _domains) = every_domain().await;
    let alice = app.user_aged("alice", Some(30)).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    for friend in [&adult, &minor] {
        befriend(&app, &alice, friend).await;
    }
    let words = "おとなのノート";
    let request = json!({ "text": words, "visibility": "VISIBILITY_PUBLIC", "adultsOnly": true });
    let (_, address) = note(&app, &alice, request).await;
    let story = story_of(&app, &alice, &address).await;
    for viewer in [&adult, &minor] {
        watches(&app, &alice, viewer, &story, &address, words).await;
    }
    assert_eq!(card(&app, &adult, &address).await.as_deref(), Some(words));
    assert_eq!(card(&app, &minor, &address).await, None);
}

#[tokio::test]
async fn only_things_of_this_instance_go_into_a_story() {
    let (app, _domains) = every_domain().await;
    let (nora, alice) = (app.user("nora").await, app.user("alice").await);
    let request = json!({ "text": "ひみつ", "visibility": "VISIBILITY_PRIVATE" });
    let (_, hidden) = note(&app, &nora, request).await;
    let own = app.core.cfg.public_url().trim_end_matches('/').to_owned();
    for (address, reason) in [
        ("https://elsewhere.example/notes/1".to_owned(), "STORY_LINK_UNSUPPORTED"),
        (format!("{own}/settings"), "STORY_LINK_UNSUPPORTED"),
        (hidden, "STORY_THING_NOT_FOUND"),
        (format!("{own}/notes/{}", uuid::Uuid::now_v7()), "STORY_THING_NOT_FOUND"),
    ] {
        let request = json!({ "items": [{ "thingUrl": address }] });
        let answer = ask(&app, &alice, "notes.v1.StoryService/CreateStory", request).await;
        assert_eq!(answer.expect_err(&address), reason, "{address}");
    }
}
