//! The hourly job for locks whose event was missed. A module of its own: the
//! job looks at every account of the database.
use crate::common;

use common::*;

/// Nobody delivers the event of a lock: the hourly job finds the account by
/// its streams, those deleted aside. Passes at once change a stream once.
#[tokio::test]
async fn the_hourly_job_applies_a_lock_whose_event_was_missed() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let channel = ctx.channel(&owner, "ch").await;
    let stream = ctx.on_air(&owner, &channel, "公開配信").await;
    let document = async || ctx.search_docs(&card(&stream).id).await.last().unwrap().is_some();
    assert!(document().await);
    for (locked, found) in [(true, false), (false, true)] {
        ctx.set_locked(&owner, locked).await;
        assert_eq!(ctx.live.sync_owner_locks().await.unwrap(), 1);
        assert_eq!((ctx.row(&stream).await.owner_locked, document().await), (locked, found));
        assert_eq!(ctx.live.sync_owner_locks().await.unwrap(), 0, "everything is in line");
    }
    ctx.set_locked(&owner, true).await;
    let passes = futures::future::join_all((0..4).map(|_| ctx.live.sync_owner_lock(owner.id))).await;
    assert_eq!(passes.into_iter().map(|pass| pass.expect("a pass")).sum::<u64>(), 1);

    ctx.set_locked(&owner, false).await;
    sqlx::query("UPDATE live_streams SET deleted_at = now() WHERE id = $1")
        .bind(sid(&stream))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.live.sync_owner_locks().await.unwrap(), 0, "a deleted stream needs nothing");
}
