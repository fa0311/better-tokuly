//! The hourly job for locks whose event was missed. A module of its own: the
//! job looks at every account of the database.
use crate::common;

use common::*;

/// Search documents written for `id`, oldest first (`None` = removed).
async fn search_docs(ctx: &Ctx, id: &str) -> Vec<Option<serde_json::Value>> {
    ctx.app
        .events("search.changed")
        .await
        .into_iter()
        .filter(|event| event.data["id"] == id)
        .map(|event| Some(event.data["doc"].clone()).filter(|doc| !doc.is_null()))
        .collect()
}

/// Nobody delivers the event of a lock: the hourly job finds the account.
#[tokio::test]
async fn the_hourly_job_applies_a_lock_whose_event_was_missed() {
    let ctx = start().await;
    let (owner, open) = (ctx.app.user("owner").await, ctx.app.user("open").await);
    let short = ctx.short(&owner, &ctx.channel(&owner, "ch").await, "公開").await;
    let other = ctx.short(&open, &ctx.channel(&open, "ch").await, "公開").await;
    for (locked, listed) in [(true, false), (false, true)] {
        ctx.set_locked(&owner, locked).await;
        assert_eq!(ctx.shorts.sync_owner_locks().await.unwrap(), 1);
        assert_eq!(ctx.row(&short.id).await.listed, listed);
        assert_eq!(search_docs(&ctx, &short.id).await.last().unwrap().is_some(), listed);
        assert_eq!(ctx.shorts.sync_owner_locks().await.unwrap(), 0, "everything is in line");
    }
    assert!(ctx.row(&other.id).await.listed);
    assert_eq!(ctx.app.events_by("shorts.short.visibility_changed", owner.id).await.len(), 2);
}
