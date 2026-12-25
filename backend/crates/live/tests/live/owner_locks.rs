//! The hourly job for locks and suspensions whose event was missed. A module of its own: the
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

/// The same for a suspension and its end, and for the clips cut from an
/// account's channels: a clip alone is enough to find the account.
#[tokio::test]
async fn the_hourly_job_applies_to_clips_and_for_a_suspension_too() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let channel = ctx.channel(&owner, "ch").await;
    let stream = ctx.on_air(&owner, &channel, "公開配信").await;
    let clip: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO live_clips (short_id, creator_id, channel_id, owner_id, stream_id, title, start_seconds,
                                 duration_seconds, status)
         VALUES ($1, $2, $3, $4, $5, '切り抜き', 0, 5, 2) RETURNING id",
    )
    .bind(unique("c"))
    .bind(fan.id)
    .bind(id(&channel.summary.id))
    .bind(owner.id)
    .bind(sid(&stream))
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.live.reindex_clips_of_stream(sid(&stream)).await.unwrap();
    let found = async |id: String| ctx.search_docs(&id).await.pop().flatten().is_some();
    assert!(found(clip.to_string()).await);
    let only_the_stream = async || {
        // What a pass leaves that reached the stream and broke off before the clip.
        sqlx::query("UPDATE live_streams SET suspended = true WHERE id = $1")
            .bind(sid(&stream))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    for (suspended, broken_off) in [(true, true), (false, false), (true, false), (false, false)] {
        ctx.app.set_suspended(&owner, suspended).await;
        if broken_off {
            only_the_stream().await;
        }
        ctx.live.sync_owner_suspensions().await.unwrap();
        assert_eq!(ctx.row(&stream).await.suspended, suspended);
        assert_eq!(found(clip.to_string()).await, !suspended);
        assert_eq!(ctx.live.sync_owner_suspensions().await.unwrap(), 0, "everything is in line");
    }
    assert!(ctx.row(&stream).await.is_ended(), "it was on air when the account was suspended");

    // A release before this took the streams of a suspended account out of search, and not the clips: the migration has
    // the job look at each once.
    ctx.app.set_suspended(&owner, true).await;
    only_the_stream().await;
    sqlx::raw_sql(include_str!("../../../../migrations/0909_live_clip_standing.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(found(clip.to_string()).await);
    ctx.live.sync_owner_suspensions().await.unwrap();
    assert!(!found(clip.to_string()).await);
}
