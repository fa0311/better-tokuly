//! Migration 0740: whom a story is for is said by the shared `Visibility`. A module of its own: the migration changes
//! the table of the whole database.
use serde_json::Value;
use tokuly_core::prelude::Uuid;
use tokuly_proto::common::{SubjectType, Visibility};
use tokuly_testkit::TestUser;

use crate::common::*;

/// Which of `things` (stories and notes) each of `people` may open.
async fn who_reads(ctx: &Ctx, people: &[&TestUser], stories: &[&str], notes: &[&str]) -> Vec<Vec<bool>> {
    let mut all = Vec::new();
    for person in people {
        let mut one = Vec::new();
        for story in stories {
            one.push(ctx.get_story(person, story).await.is_ok());
        }
        for note in notes {
            one.push(ctx.get_note(Some(person), note).await.is_ok());
        }
        all.push(one);
    }
    all
}

#[tokio::test]
async fn whoever_could_read_a_story_still_can_and_nobody_else() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let owner = ctx.member("owner").await;
    // Chosen for a story and not on the list; on the list and not chosen; a friend who is neither; a stranger who was
    // chosen while they were a friend; a stranger.
    let (chosen, listed, friend) =
        (ctx.app.user("chosen").await, ctx.app.user("listed").await, ctx.app.user("friend").await);
    let (once, stranger) = (ctx.app.user("once").await, ctx.app.user("stranger").await);
    for person in [&chosen, &listed, &friend, &once] {
        ctx.befriend(&owner, person).await;
    }
    let list = ctx.close_friends_circle(&owner).await;
    ctx.add_to_circle(&owner, &list, &[&listed]).await;

    let for_chosen = async |title: &str, people: &[&TestUser]| {
        ctx.story_with(&owner, title, 1, |request| {
            request.visibility = Visibility::VISIBILITY_CHOSEN.into();
            request.chosen_user_ids = people.iter().map(|person| person.id.to_string()).collect();
        })
        .await
    };
    let named = for_chosen("えらんだ", &[&chosen, &once]).await;
    // The list, ticked by hand.
    let same_as_list = for_chosen("リストとおなじ", &[&listed]).await;
    let old = for_chosen("きのう", &[&chosen]).await;
    let taken_down = for_chosen("かくされた", &[&chosen]).await;
    let open = ctx.post_story(&owner, "みんな").await;
    let open_taken_down = ctx.post_story(&owner, "かくされたみんな").await;
    ctx.age_story(&old, 25).await;
    ctx.block(&once, &owner).await;
    // What the list and everybody can read beside them.
    let to_list = ctx.post_visible_to(&owner, "リストへ", Visibility::VISIBILITY_CLOSE_FRIENDS).await;
    let public = ctx.post(&owner, "公開").await;

    let people = [&owner, &chosen, &listed, &friend, &once, &stranger];
    let stories = [&*named.id, &same_as_list.id, &old.id, &open.id];
    let hidden = [&*taken_down.id, &open_taken_down.id];
    let notes = [&*to_list.id, &public.id];
    let before = who_reads(&ctx, &people, &stories, &notes).await;
    let hidden_before = who_reads(&ctx, &people, &hidden, &[]).await;
    assert_eq!(
        before,
        [
            [true, true, true, true, true, true],
            [true, false, false, true, false, true],
            [false, true, false, true, true, true],
            [false, false, false, true, false, true],
            [false, false, false, false, false, false],
            [false, false, false, false, false, true],
        ]
    );
    let first = ctx.take_down(SubjectType::SUBJECT_TYPE_STORY, &taken_down.id).await;
    let second = ctx.take_down(SubjectType::SUBJECT_TYPE_STORY, &open_taken_down.id).await;

    // The tables as they were before: 1 friends, 2 "close friends", who were those chosen.
    let to_old = "CASE WHEN data ->> 'visibility' = '4' THEN 1 ELSE 2 END";
    let back = format!(
        "ALTER TABLE stories DROP CONSTRAINT stories_visibility_check;
         ALTER TABLE stories RENAME COLUMN visibility TO audience;
         UPDATE stories SET audience = CASE audience WHEN 4 THEN 1 ELSE 2 END;
         ALTER TABLE stories ALTER COLUMN audience SET DEFAULT 1;
         ALTER TABLE stories ADD CONSTRAINT stories_audience_check CHECK (audience IN (1, 2));
         UPDATE content_takedown_rows SET data = (data - 'visibility') || jsonb_build_object('audience', {to_old})
         WHERE table_name = 'stories' AND NOT is_link;
         UPDATE outbox SET data = (data - 'visibility') || jsonb_build_object('audience', {to_old})
         WHERE topic = 'notes.story.created';"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(back)).execute(db).await.unwrap();
    let chosen_rows = "SELECT story_id, user_id FROM story_audience ORDER BY 1, 2";
    let rows_before: Vec<(Uuid, Uuid)> = sqlx::query_as(chosen_rows).fetch_all(db).await.unwrap();

    sqlx::raw_sql(include_str!("../../../../migrations/0740_notes_story_visibility.sql")).execute(db).await.unwrap();

    ctx.give_back(&first).await;
    ctx.give_back(&second).await;
    assert_eq!(who_reads(&ctx, &people, &stories, &notes).await, before);
    assert_eq!(who_reads(&ctx, &people, &hidden, &[]).await, hidden_before);
    let mut rows_after: Vec<(Uuid, Uuid)> = sqlx::query_as(chosen_rows).fetch_all(db).await.unwrap();
    rows_after.retain(|(story, _)| *story != id(&taken_down.id));
    assert_eq!(rows_after, rows_before);
    for (story, visibility) in [
        (&named, Visibility::VISIBILITY_CHOSEN),
        (&same_as_list, Visibility::VISIBILITY_CHOSEN),
        (&old, Visibility::VISIBILITY_CHOSEN),
        (&taken_down, Visibility::VISIBILITY_CHOSEN),
        (&open, Visibility::VISIBILITY_FRIENDS),
        (&open_taken_down, Visibility::VISIBILITY_FRIENDS),
    ] {
        assert_eq!(ctx.get_story(&owner, &story.id).await.unwrap().visibility, visibility, "{}", story.title);
        let told: Vec<Value> = sqlx::query_scalar(
            "SELECT data -> 'visibility' FROM outbox WHERE topic = 'notes.story.created' AND key = $1",
        )
        .bind(id(&story.id))
        .fetch_all(db)
        .await
        .unwrap();
        assert_eq!(told, [Value::from(visibility as i32)], "{}", story.title);
    }
    // The list goes on without the stories: whoever joins it now sees none that named others.
    ctx.add_to_circle(&owner, &list, &[&friend]).await;
    assert!(ctx.get_story(&friend, &same_as_list.id).await.is_err());
}
