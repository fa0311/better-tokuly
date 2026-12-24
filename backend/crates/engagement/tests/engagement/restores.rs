//! A takedown that is reversed: comments, and what hung on content of
//! another domain, are back row for row.
use crate::common;

use common::*;
use tokuly_proto::{common::SubjectType, engagement::*};
use tokuly_testkit::Takedown;

/// When a row was written last.
const BUT: &[&str] = &["comments.updated_at", "subject_stats.updated_at"];

impl Ctx {
    async fn take_down(&self, kind: SubjectType, id: &str) -> Takedown {
        let takedown = self.app.take_down(kind, id).await;
        self.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        takedown
    }

    async fn give_back(&self, takedown: &Takedown) {
        self.app.reverse_takedown(takedown).await;
        for _ in 0..2 {
            self.deliver("admin.content.restored", None, takedown.restored.clone()).await;
        }
    }
}

#[tokio::test]
async fn a_comment_comes_back_into_its_thread_and_the_counts() {
    let ctx = start().await;
    let (owner, bob, carol) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await, ctx.app.user("Carol").await);
    let video = ctx.video(&owner, "動画");
    let top = ctx.comment(&bob, &video, "スレッド").await;
    let reply = ctx.reply(&carol, &top.id, "返信").await;
    ctx.comment(&carol, &video, "べつのコメント").await;
    ctx.react(&carol, comment_ref(&top.id), like()).await;
    ctx.react(&bob, comment_ref(&reply.id), like()).await;
    let before = [ctx.app.rows_naming(&top.id, BUT).await, ctx.app.rows_naming(&video.id.to_string(), BUT).await];

    for taken in [&reply, &top] {
        let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_COMMENT, &taken.id).await;
        assert_eq!(ctx.get_comment(Some(&bob), &taken.id).await.unwrap_err().reason, "COMMENT_NOT_FOUND");
        assert!(ctx.videos.counter(video.id, "comment_count") < 3);
        ctx.give_back(&takedown).await;
        assert_eq!(
            [ctx.app.rows_naming(&top.id, BUT).await, ctx.app.rows_naming(&video.id.to_string(), BUT).await],
            before
        );
        assert_eq!(ctx.videos.counter(video.id, "comment_count"), 3);
        assert_eq!(ctx.get_comment(Some(&bob), &taken.id).await.unwrap().comment.text, taken.text);
    }
}

#[tokio::test]
async fn what_hung_on_other_content_comes_back_with_it() {
    let ctx = start().await;
    let (owner, bob, carol) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await, ctx.app.user("Carol").await);
    let video = ctx.video(&owner, "戻る動画");
    // The video domain keeps the video itself; it is not here.
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_VIDEO);
    let top = ctx.comment(&bob, &video, "スレッド").await;
    ctx.reply(&carol, &top.id, "返信").await;
    ctx.react(&carol, comment_ref(&top.id), like()).await;
    ctx.react(&bob, video.subject_ref(), like()).await;
    ctx.react(&carol, video.subject_ref(), emoji("🎉")).await;
    let save = AddBookmarkRequest { subject: video.subject_ref().into(), ..Default::default() };
    let _: AddBookmarkResponse = ctx.call("BookmarkService", "AddBookmark", Some(&bob), &save).await.unwrap();
    let (video_id, removed_at) = (video.id.to_string(), chrono::Utc::now());
    let rows = async || [ctx.app.rows_naming(&video_id, BUT).await, ctx.app.rows_naming(&top.id, BUT).await];
    let collections = async || -> ListCollectionsResponse {
        ctx.call("BookmarkService", "ListCollections", Some(&bob), &ListCollectionsRequest::default()).await.unwrap()
    };
    let (before, saved) = (rows().await, collections().await);

    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_VIDEO, &video_id).await;
    assert_eq!(collections().await.collections[0].item_count, 0);
    // What the video domain says of its own deletion, read before and after.
    let deleted = serde_json::json!({ "subject_type": 5, "subject_id": video.id });
    ctx.deliver("subject.deleted", None, deleted.clone()).await;
    let deleted_at = chrono::Utc::now();
    assert!(deleted_at > removed_at);
    // `event_id_at` is right to the millisecond only, so the reversal is not in the same one.
    tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    ctx.give_back(&takedown).await;
    ctx.deliver_at("subject.deleted", deleted.clone(), deleted_at).await;
    assert_eq!(rows().await, before);
    assert_eq!(collections().await.collections[0].item_count, saved.collections[0].item_count);

    // Deleted by its owner after it came back, it goes like any other.
    ctx.deliver("subject.deleted", None, deleted).await;
    assert_eq!(ctx.get_comment(Some(&bob), &top.id).await.unwrap_err().reason, "COMMENT_NOT_FOUND");
}

/// Whom the owner blocked while the video was away does not speak under it again.
#[tokio::test]
async fn the_comments_of_somebody_blocked_meanwhile_come_back_hidden() {
    let ctx = start().await;
    let (owner, bob, carol) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await, ctx.app.user("Carol").await);
    let video = ctx.video(&owner, "戻る動画");
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_VIDEO);
    let theirs = ctx.comment(&bob, &video, "ブロックされる人").await;
    let other = ctx.comment(&carol, &video, "べつの人").await;
    let takedown = ctx.take_down(SubjectType::SUBJECT_TYPE_VIDEO, &video.id.to_string()).await;
    ctx.block(&owner, &bob).await;
    ctx.give_back(&takedown).await;
    assert!(ctx.get_comment(Some(&carol), &other.id).await.is_ok());
    assert_eq!(ctx.get_comment(Some(&carol), &theirs.id).await.unwrap_err().reason, "COMMENT_NOT_FOUND");
}

/// Somebody whose account was erased while the content was away is in no number any more.
#[tokio::test]
async fn numbers_come_back_without_who_was_erased_meanwhile() {
    let ctx = start().await;
    let (owner, bob, gone) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await, ctx.app.user("Gone").await);
    let erase = async |user: &tokuly_testkit::TestUser| {
        ctx.app.erase_from_takedowns(user.id).await;
        ctx.deliver("identity.user.deleted", None, serde_json::json!({ "user_id": user.id })).await;
    };
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_VIDEO);
    let video = ctx.video(&owner, "戻る動画");
    let stays = ctx.comment(&bob, &video, "のこる").await;
    ctx.reply(&gone, &stays.id, "消える返信").await;
    ctx.reply(&bob, &stays.id, "のこる返信").await;
    let goes = ctx.comment(&gone, &video, "消える").await;
    let below = ctx.reply(&bob, &goes.id, "いっしょに消える").await;
    for user in [&bob, &gone] {
        ctx.react(user, video.subject_ref(), like()).await;
        ctx.react(user, comment_ref(&stays.id), like()).await;
        let save = AddBookmarkRequest { subject: video.subject_ref().into(), ..Default::default() };
        let _: AddBookmarkResponse = ctx.call("BookmarkService", "AddBookmark", Some(user), &save).await.unwrap();
    }
    ctx.react(&bob, comment_ref(&below.id), like()).await;
    let party = ctx.note(&owner, "絵文字");
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_NOTE);
    ctx.react(&bob, party.subject_ref(), emoji("🎉")).await;
    ctx.react(&gone, party.subject_ref(), emoji("🎉")).await;
    // Alone, a comment loses its likes and replies the same way.
    let other = ctx.video(&owner, "のこる動画");
    let alone = ctx.comment(&bob, &other, "戻るコメント").await;
    ctx.reply(&gone, &alone.id, "消える返信").await;
    ctx.react(&gone, comment_ref(&alone.id), like()).await;

    let taken = [
        ctx.take_down(SubjectType::SUBJECT_TYPE_VIDEO, &video.id.to_string()).await,
        ctx.take_down(SubjectType::SUBJECT_TYPE_NOTE, &party.id.to_string()).await,
        ctx.take_down(SubjectType::SUBJECT_TYPE_COMMENT, &alone.id).await,
    ];
    erase(&gone).await;
    for takedown in &taken {
        ctx.give_back(takedown).await;
    }

    let numbers = ctx.engagement_of(Some(&bob), &video).await;
    let reactions = numbers.reactions.as_option().unwrap();
    assert_eq!((reactions.like_count, numbers.comment_count, numbers.bookmark_count), (1, 2, 1));
    // The video's own domain hears what its copies are too high by: 5 comments were told, 3 are gone.
    assert_eq!((ctx.videos.counter(video.id, "like_count"), ctx.videos.counter(video.id, "comment_count")), (1, 2));
    let comment = ctx.get_comment(Some(&bob), &stays.id).await.unwrap().comment.into_option().unwrap();
    assert_eq!((comment.like_count, comment.reply_count), (1, 1));
    let orphans = ctx.app.rows_naming(&below.id, &[]).await;
    assert!(orphans.is_empty(), "{orphans:?}");

    let numbers = ctx.engagement_of(Some(&bob), &party).await;
    let reactions = numbers.reactions.as_option().unwrap();
    assert_eq!((reactions.emoji_total, reactions.emoji_counts[0].count), (1, 1));

    let comment = ctx.get_comment(Some(&bob), &alone.id).await.unwrap().comment.into_option().unwrap();
    assert_eq!((comment.like_count, comment.reply_count), (0, 0));
    assert_eq!(ctx.engagement_of(Some(&bob), &other).await.comment_count, 1);
    assert_eq!(ctx.videos.counter(other.id, "comment_count"), 1);
}
