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
