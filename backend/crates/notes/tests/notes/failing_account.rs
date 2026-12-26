//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common;

use common::*;
use tokuly_proto::notes::{DraftContent, SaveDraftRequest, SaveDraftResponse};
use uuid::Uuid;

/// The account that comes first fails: the one after it is brought in line all the same, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (fails, other) = (ctx.member("a").await, ctx.member("b").await);
    for author in [&fails, &other] {
        ctx.post(author, "公開").await;
        ctx.set_locked(author, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("notes", "author_id", fails.id).await;
    ctx.notes.sync_standings().await.unwrap_err();
    for (author, listed) in [(&fails, 1), (&other, 0)] {
        let count: i64 = sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1 AND listed")
            .bind(author.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(count, listed);
    }
}

/// A pass takes every scheduled note that is due off the schedule before it posts the first: one it did not get to
/// would never be posted.
#[tokio::test]
async fn a_scheduled_note_that_fails_keeps_no_other_from_being_posted() {
    let ctx = start().await;
    let author = ctx.member("a").await;
    let mut drafts = Vec::new();
    for text in ["先に", "あとで"] {
        let request = SaveDraftRequest {
            content: DraftContent { text: text.into(), ..Default::default() }.into(),
            scheduled_at: tokuly_core::time::ts(chrono::Utc::now() + chrono::Duration::seconds(600)),
            ..Default::default()
        };
        let saved: SaveDraftResponse =
            ctx.app.call("tokuly.notes.v1.NoteDraftService/SaveDraft", Some(&author), &request).await.unwrap();
        drafts.push(saved.draft.id.parse::<Uuid>().unwrap());
    }
    sqlx::query("UPDATE note_drafts SET scheduled_at = now()").execute(&ctx.app.core.db).await.unwrap();
    // The first is posted, and then its draft cannot be removed.
    sqlx::raw_sql(sqlx::AssertSqlSafe(format!(
        "CREATE FUNCTION refuse_draft() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'refused'; END $$;
         CREATE TRIGGER refuse_draft BEFORE DELETE ON note_drafts
             FOR EACH ROW WHEN (OLD.id = '{}') EXECUTE FUNCTION refuse_draft()",
        drafts[0]
    )))
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.notes.publish_due_drafts().await.unwrap_err();
    let posted: i64 = sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1")
        .bind(author.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(posted, 2);
}

/// The story that was over first cannot be archived: the next one is, and only it is announced.
#[tokio::test]
async fn a_story_that_fails_keeps_no_other_from_being_archived() {
    let ctx = start().await;
    let (fails, other) = (ctx.member("a").await, ctx.member("b").await);
    for (owner, hours) in [(&fails, 26), (&other, 25)] {
        let story = ctx.post_story(owner, "きのう").await;
        ctx.age_story(&story, hours).await;
    }
    ctx.app.refuse_changes("stories", "owner_id", fails.id).await;
    ctx.notes.expire_stories().await.unwrap_err();
    let announced = ctx.app.events("notes.story.expired").await;
    let owners: Vec<&str> = announced.iter().filter_map(|event| event.data["owner_id"].as_str()).collect();
    assert_eq!(owners, [other.id.to_string()]);
}
