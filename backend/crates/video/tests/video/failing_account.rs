//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common;

use common::*;

/// The account that comes first fails: the one after it is brought in line all the same, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (fails, other) = (ctx.app.user("a").await, ctx.app.user("b").await);
    let mut made = Vec::new();
    for owner in [&fails, &other] {
        let channel = ctx.channel(owner, "ch").await;
        made.push(id(&card(&ctx.public_video(owner, &channel, "公開").await).id));
        ctx.set_locked(owner, true).await;
        ctx.app.set_suspended(owner, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("videos", "owner_id", fails.id).await;
    tokuly_video::locks::sync_owners(&ctx.app.core).await.unwrap_err();
    ctx.video.sync_owner_suspensions().await.unwrap_err();
    for (video, applied) in [(made[0], false), (made[1], true)] {
        let row = tokuly_video::videos::find_by_id(&ctx.app.core, video).await.unwrap().unwrap();
        assert_eq!((row.owner_locked, row.suspended), (applied, applied));
    }
}

/// The scheduled video that is due first fails: the one after it goes live all the same.
#[tokio::test]
async fn a_scheduled_video_that_fails_keeps_no_other_from_going_live() {
    let ctx = start().await;
    let (fails, other) = (ctx.app.user("c").await, ctx.app.user("d").await);
    let mut videos = Vec::new();
    for owner in [&fails, &other] {
        let channel = ctx.channel(owner, "ch").await;
        videos.push(id(&card(&ctx.public_video(owner, &channel, "予約").await).id));
    }
    sqlx::query(
        "UPDATE videos SET status = 2, published_at = NULL, scheduled_at = now() - (id = $1)::int * interval '1 hour'
         WHERE id = ANY($2)",
    )
    .bind(videos[0])
    .bind(&videos)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.app.refuse_changes("videos", "owner_id", fails.id).await;
    tokuly_video::videos::publish_due(&ctx.app.core).await.unwrap_err();
    for (video, live) in [(videos[0], false), (videos[1], true)] {
        let row = tokuly_video::videos::find_by_id(&ctx.app.core, video).await.unwrap().unwrap();
        assert_eq!(row.published_at.is_some(), live);
    }
}
