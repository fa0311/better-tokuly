//! A site takedown that is reversed: the thread or the reply is in its
//! channel again, row for row.
use crate::common;

use common::*;
use tokuly_proto::common::SubjectType;

#[tokio::test]
async fn threads_and_replies_come_back_unless_they_were_deleted_before() {
    let ctx = start().await;
    let (owner, author) = (ctx.app.user("Owner").await, ctx.app.user("Author").await);
    let community = ctx.public(&owner).await;
    ctx.join(&author, &community).await;
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&author, &general, "戻るスレッド", "本文").await;
    let reply = ctx.reply(&author, &thread, "戻る返信").await;
    ctx.reply(&owner, &thread, "べつの返信").await;
    // The log is what a takedown and its reversal add to; when a row was
    // written last, and how hot a thread is by the clock, may differ.
    let but = [
        "community_moderation_log",
        "communities.updated_at",
        "community_channels.updated_at",
        "community_threads.updated_at",
        "community_threads.hot_score",
        "community_replies.updated_at",
    ];
    let rows = async || ctx.app.rows_naming(&community.id, &but).await;
    let before = rows().await;

    for (kind, id) in [
        (SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY, &reply.id),
        (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, &thread.id),
    ] {
        let takedown = ctx.app.take_down(kind, id).await;
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        assert_ne!(rows().await, before);
        ctx.app.reverse_takedown(&takedown).await;
        for _ in 0..2 {
            ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
        }
        assert_eq!(rows().await, before);
    }
    assert_eq!(ctx.get_thread(Some(&owner), &thread.id).await.unwrap().title, "戻るスレッド");
    assert_eq!(ctx.replies(Some(&owner), &thread.id).await.len(), 2);
    let log = ctx.moderation_log(&owner, &community).await;
    let restored = tokuly_proto::community::ModerationAction::MODERATION_ACTION_CONTENT_RESTORED;
    assert_eq!(log.iter().filter(|entry| entry.action == restored).count(), 2);
}

/// The engagement domain may count the thread's likes again before the thread itself is back.
#[tokio::test]
async fn a_thread_on_its_way_back_takes_the_numbers_counted_again() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&owner, &general, "戻るスレッド", "本文").await;
    let kind = SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD;
    let count = async |delta: i64| {
        let id = thread.id.parse().unwrap();
        ctx.app.core.subjects.counter_changed(kind, id, "like_count", delta).await.unwrap();
    };
    count(2).await;
    let takedown = ctx.app.take_down(kind, &thread.id).await;
    ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
    ctx.app.reverse_takedown(&takedown).await;
    count(-1).await;
    ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    let likes: i64 = sqlx::query_scalar("SELECT like_count FROM community_threads WHERE id = $1::uuid")
        .bind(&thread.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(likes, 1);
}
