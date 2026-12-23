//! A takedown that is reversed: the note or the story is back, row for row.
use crate::common;

use common::*;
use tokuly_core::events::Event;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    notes::*,
};
use tokuly_testkit::Takedown;
use uuid::Uuid;

impl Ctx {
    async fn decide(&self, topic: &str, data: &serde_json::Value) {
        let event = Event {
            id: Uuid::now_v7(),
            topic: topic.to_owned(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: data.clone(),
        };
        self.notes.handle_event(event).await.unwrap();
    }

    async fn take_down(&self, kind: SubjectType, id: &str) -> Takedown {
        let takedown = self.app.take_down(kind, id).await;
        tokuly_media::testing::keep_taken_down(&self.app.core, takedown.action_id, &takedown.holders).await.unwrap();
        self.decide("admin.content.removed", &takedown.removed).await;
        takedown
    }

    async fn give_back(&self, takedown: &Takedown) {
        self.app.reverse_takedown(takedown).await;
        tokuly_media::testing::put_back(&self.app.core, takedown.action_id).await.unwrap();
        // Delivered twice, it comes back once.
        for _ in 0..2 {
            self.decide("admin.content.restored", &takedown.restored).await;
        }
    }
}

#[tokio::test]
async fn a_note_comes_back_with_everything_that_was_on_it() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.member("alice").await, ctx.member("bob").await, ctx.member("carol").await);
    let tag = unique("restored");
    let above = ctx.post(&bob, "上のノート").await;
    let quoted = ctx.post(&bob, "引用されるノート").await;
    let image = ctx.note_image(&alice).await;
    let note = ctx
        .post_with(&alice, &format!("消されて戻る #{tag}"), |request| {
            request.reply_to_id = above.id.clone();
            request.quote_of_id = quoted.id.clone();
            request.asset_ids = vec![image];
            request.poll =
                PollInput {
                    choices: vec!["いぬ".into(), "ねこ".into()], duration_seconds: 3600, ..Default::default()
                }
                .into();
        })
        .await;
    let answer = ctx.reply(&bob, &note, "返信").await;
    ctx.like(&bob, &note).await;
    ctx.like(&carol, &note).await;
    ctx.renote(&carol, &note).await;
    let vote = VotePollRequest { note_id: note.id.clone(), choices: vec![1], ..Default::default() };
    let _: VotePollResponse = ctx.note("VotePoll", Some(&bob), &vote).await.unwrap();

    let around = async || {
        let mut rows = ctx.app.rows_naming(&note.id, &["media_asset_holders.created_at"]).await;
        for other in [&above, &quoted, &answer] {
            rows.extend(
                ctx.app
                    .rows_naming(&other.id, &["media_asset_holders.created_at"])
                    .await
                    .into_iter()
                    .map(|(t, r)| (format!("{t} of {}", other.id), r)),
            );
        }
        rows
    };
    let before = around().await;
    let seen = ctx.get_note(Some(&bob), &note.id).await.unwrap();
    assert!(before.len() > 5, "{:?}", before.keys());

    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
    assert_eq!(ctx.get_note(Some(&alice), &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    assert!(!ctx.is_indexed("note", id(&note.id)).await);
    // Not reversed, it stays away whatever is delivered.
    ctx.decide("admin.content.restored", &takedown.restored).await;
    assert!(ctx.get_note(Some(&alice), &note.id).await.is_err());

    let told = ctx.notifications_for(bob.id, "notes.reply").await.len();
    ctx.give_back(&takedown).await;
    let after = around().await;
    for (table, rows) in &before {
        assert_eq!(after.get(table), Some(rows), "{table}");
    }
    assert_eq!(after.len(), before.len());
    assert_eq!(ctx.get_note(Some(&bob), &note.id).await.unwrap(), seen);
    assert!(ctx.is_indexed("note", id(&note.id)).await);
    assert_eq!(ctx.notifications_for(bob.id, "notes.reply").await.len(), told, "nobody is told twice");
}

#[tokio::test]
async fn a_note_comes_back_as_its_author_may_be_seen_now() {
    let ctx = start().await;
    let (alice, bob) = (ctx.member("alice").await, ctx.member("bob").await);
    let note = ctx.post(&alice, "鍵をかけたあと").await;
    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
    ctx.set_locked(&alice, true).await;
    ctx.deliver_lock_change(&alice).await;
    ctx.give_back(&takedown).await;
    assert!(ctx.get_note(Some(&alice), &note.id).await.is_ok());
    assert!(ctx.get_note(Some(&bob), &note.id).await.is_err(), "the account is locked by now");
    assert!(!ctx.is_indexed("note", id(&note.id)).await);

    // For friends only, it was never listed and is not now.
    let private = ctx.post_visible_to(&bob, "ともだちだけ", Visibility::VISIBILITY_FRIENDS).await;
    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &private.id).await;
    ctx.give_back(&takedown).await;
    assert!(ctx.get_note(Some(&bob), &private.id).await.is_ok());
    assert!(ctx.get_note(Some(&alice), &private.id).await.is_err());
    assert!(!ctx.is_indexed("note", id(&private.id)).await);
}

#[tokio::test]
async fn a_story_comes_back_with_its_viewers_and_reactions() {
    let ctx = start().await;
    let (alice, friend) = (ctx.member("alice").await, ctx.member("friend").await);
    ctx.befriend(&alice, &friend).await;
    let story = ctx.post_story(&alice, "海").await;
    ctx.watch(&friend, &story).await;
    let reaction = ReactToStoryRequest { story_id: story.id.clone(), emoji: "🎉".into(), ..Default::default() };
    let _: ReactToStoryResponse = ctx.story("ReactToStory", Some(&friend), &reaction).await.unwrap();
    let before = ctx.app.rows_naming(&story.id, &["media_asset_holders.created_at"]).await;
    let seen = ctx.get_story(&friend, &story.id).await.unwrap();

    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_STORY, &story.id).await;
    assert!(ctx.get_story(&friend, &story.id).await.is_err());
    ctx.give_back(&takedown).await;
    assert_eq!(ctx.app.rows_naming(&story.id, &["media_asset_holders.created_at"]).await, before);
    assert_eq!(ctx.get_story(&friend, &story.id).await.unwrap(), seen);
}
