//! A site takedown that is reversed: the thread or the reply is in its
//! channel again, row for row.
use crate::common;

use common::*;
use tokuly_media::testing::Reported;
use tokuly_proto::{common::SubjectType, community::*, media::AssetPurpose, plans};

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

/// The pictures come back with what shows them, and only with that.
#[tokio::test]
async fn the_pictures_of_a_thread_and_its_replies_come_back_with_it() {
    let ctx = start().await;
    let (owner, author) = (ctx.app.user("Owner").await, ctx.app.user("Author").await);
    let community = ctx.public(&owner).await;
    ctx.join(&author, &community).await;
    let general = ctx.general(&owner, &community).await;
    let picture = async || ctx.image(&author, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let (on_thread, on_reply, on_removed) = (picture().await, picture().await, picture().await);
    let request = CreateThreadRequest {
        channel_id: general.id.clone(),
        title: "写真".into(),
        asset_ids: vec![on_thread.clone()],
        ..Default::default()
    };
    let thread = ctx.try_thread(&author, &request).await.unwrap();
    let reply = async |asset: &str| {
        let request = CreateReplyRequest {
            thread_id: thread.id.clone(),
            asset_ids: vec![asset.to_owned()],
            ..Default::default()
        };
        ctx.try_reply(&author, &request).await.unwrap()
    };
    let (staying, removed) = (reply(&on_reply).await, reply(&on_removed).await);
    let parse = |id: &str| id.parse::<uuid::Uuid>().unwrap();
    let reported = async |kind: SubjectType, id: &str, asset: &str| {
        Reported::new(&ctx.app.core, kind, parse(id), &[parse(asset)]).await
    };
    let (threads, replies) = (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY);
    let of_thread = reported(threads, &thread.id, &on_thread).await;
    let of_staying = reported(replies, &staying.id, &on_reply).await;
    let of_removed = reported(replies, &removed.id, &on_removed).await;
    let delete = DeleteReplyRequest { reply_id: removed.id.clone(), ..Default::default() };
    let _: DeleteReplyResponse =
        ctx.call("CommunityBoardService", "DeleteReply", Some(&author), &delete).await.unwrap();

    for (kind, id) in [(threads, &thread.id), (replies, &staying.id)] {
        let takedown = ctx.app.take_down(kind, id).await;
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        assert_eq!(of_thread.is_public().await, kind == replies);
        assert!(!of_staying.is_public().await);
        ctx.app.reverse_takedown(&takedown).await;
        ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
        assert!(of_thread.is_public().await && of_staying.is_public().await);
        assert!(!of_removed.is_public().await, "its author had deleted it");
    }

    // The reply is given back after its thread went: nobody sees it there.
    let takedown = ctx.app.take_down(replies, &staying.id).await;
    ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
    let delete = DeleteThreadRequest { thread_id: thread.id.clone(), ..Default::default() };
    let _: DeleteThreadResponse =
        ctx.call("CommunityBoardService", "DeleteThread", Some(&author), &delete).await.unwrap();
    ctx.app.reverse_takedown(&takedown).await;
    ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    of_staying.is_only_the_cases().await;
    of_thread.is_only_the_cases().await;
}

/// A reply that was taken down by itself has a mark of its own: the thread brings back the others, and a reply that is
/// given back while the thread is down is seen with the thread.
#[tokio::test]
async fn a_reply_taken_down_by_itself_does_not_come_back_with_its_thread() {
    let ctx = start().await;
    let (owner, author) = (ctx.app.user("Owner").await, ctx.app.user("Author").await);
    let community = ctx.public(&owner).await;
    ctx.join(&author, &community).await;
    let general = ctx.general(&owner, &community).await;
    let (threads, replies) = (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY);
    let take = async |kind: SubjectType, id: &str| {
        let takedown = ctx.app.take_down(kind, id).await;
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        takedown
    };
    let give = async |takedown: &tokuly_testkit::Takedown| {
        ctx.app.reverse_takedown(takedown).await;
        ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    };
    for (reply_first, thread_back_first) in [(true, true), (true, false), (false, true), (false, false)] {
        let thread = ctx.thread(&author, &general, "スレッド", "本文").await;
        let reply = ctx.reply(&author, &thread, "ひどいこと").await;
        ctx.reply(&owner, &thread, "ふつうのこと").await;
        let (of_reply, of_thread) = if reply_first {
            let of_reply = take(replies, &reply.id).await;
            (of_reply, take(threads, &thread.id).await)
        } else {
            let of_thread = take(threads, &thread.id).await;
            (take(replies, &reply.id).await, of_thread)
        };
        if thread_back_first {
            give(&of_thread).await;
            let texts: Vec<_> = ctx.replies(Some(&owner), &thread.id).await.into_iter().map(|r| r.body).collect();
            assert_eq!(texts, ["ふつうのこと"], "reply first: {reply_first}");
            give(&of_reply).await;
        } else {
            give(&of_reply).await;
            assert!(ctx.get_thread(Some(&owner), &thread.id).await.is_err(), "reply first: {reply_first}");
            give(&of_thread).await;
        }
        assert_eq!(ctx.replies(Some(&owner), &thread.id).await.len(), 2);
        assert_eq!(ctx.get_thread(Some(&owner), &thread.id).await.unwrap().reply_count, 2);
    }
}

/// Every order in which a thread and a reply are each taken down and given back, heard at once or when all of it is
/// decided, each thing in its order but either of the two first, and twice.
#[tokio::test]
async fn a_thread_and_its_reply_are_as_decided_in_every_order_however_late_it_is_heard() {
    const THREAD: usize = 0;
    const REPLY: usize = 1;
    let ctx = start().await;
    let (owner, author) = (ctx.app.user("Owner").await, ctx.app.user("Author").await);
    let community = ctx.public(&owner).await;
    ctx.join(&author, &community).await;
    let general = ctx.general(&owner, &community).await;
    let kinds = [SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY];
    for order in [
        [THREAD, THREAD, REPLY, REPLY],
        [THREAD, REPLY, THREAD, REPLY],
        [THREAD, REPLY, REPLY, THREAD],
        [REPLY, REPLY, THREAD, THREAD],
        [REPLY, THREAD, REPLY, THREAD],
        [REPLY, THREAD, THREAD, REPLY],
    ] {
        for heard_first in [None, Some(THREAD), Some(REPLY)] {
            let case = format!("{order:?}, late: {heard_first:?}");
            let thread = ctx.thread(&author, &general, "スレッド", "本文").await;
            let reply = ctx.reply(&author, &thread, "ひどいこと").await;
            ctx.reply(&owner, &thread, "ふつうのこと").await;
            let ids = [&thread.id, &reply.id];
            let mut taken = [None, None];
            let mut late = [Vec::new(), Vec::new()];
            for what in order {
                let event = match taken[what].take() {
                    None => {
                        let takedown = ctx.app.take_down(kinds[what], ids[what]).await;
                        let removed = takedown.removed.clone();
                        taken[what] = Some(takedown);
                        ("admin.content.removed", removed)
                    }
                    Some(takedown) => {
                        ctx.app.reverse_takedown(&takedown).await;
                        ("admin.content.restored", takedown.restored)
                    }
                };
                if heard_first.is_some() {
                    late[what].push(event);
                    continue;
                }
                for _ in 0..2 {
                    ctx.deliver(event.0, None, event.1.clone()).await;
                }
                let found = ctx.get_thread(Some(&owner), &thread.id).await;
                assert_eq!(found.is_ok(), taken[THREAD].is_none(), "{case}");
                if let Ok(found) = found {
                    let up = 1 + usize::from(taken[REPLY].is_none());
                    assert_eq!(ctx.replies(Some(&owner), &thread.id).await.len(), up, "{case}");
                    assert_eq!(found.reply_count as usize, up, "{case}");
                }
            }
            for what in heard_first.into_iter().flat_map(|first| [first, 1 - first]) {
                for (topic, data) in &late[what] {
                    for _ in 0..2 {
                        ctx.deliver(topic, None, data.clone()).await;
                    }
                }
            }
            assert_eq!(ctx.replies(Some(&owner), &thread.id).await.len(), 2, "{case}");
            assert_eq!(ctx.get_thread(Some(&owner), &thread.id).await.unwrap().reply_count, 2, "{case}");
        }
    }
}

/// A community's plan is on its calendar again with all it had: who answered, the cover, the checklist, the bill, and
/// the reminders that are still ahead.
#[tokio::test]
async fn a_community_s_plan_comes_back_whole_unless_it_was_deleted_before() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let (host, guest) = (ctx.moderator(&owner, &community).await, ctx.member(&owner, &community, "Guest").await);
    let cover = ctx.image(&host, AssetPurpose::ASSET_PURPOSE_BANNER).await;
    let new = plans::CreatePlanRequest { cover_asset_id: cover.clone(), capacity: 2, ..ctx.new_plan(&community) };
    let plan = ctx.try_plan(&host, &new).await.unwrap();
    ctx.answer(&guest, &plan, plans::Rsvp::RSVP_GOING).await;
    ctx.answer(&owner, &plan, plans::Rsvp::RSVP_GOING).await;
    let item = plans::AddChecklistItemRequest { plan_id: plan.id.clone(), text: "お茶".into(), ..Default::default() };
    let _: serde_json::Value = ctx.plans("AddChecklistItem", Some(&guest), &item).await.unwrap();
    let expense = serde_json::json!({ "planId": plan.id, "expense": {
        "title": "場所代", "amount": "900", "method": "SPLIT_METHOD_EQUAL", "shares": [{ "userId": guest.id }, { "userId": host.id }],
    } });
    let _: serde_json::Value = ctx.plans("AddExpense", Some(&guest), &expense).await.unwrap();
    let kind = SubjectType::SUBJECT_TYPE_PLAN;
    let id: uuid::Uuid = plan.id.parse().unwrap();
    let shown = Reported::new(&ctx.app.core, kind, id, &[cover.parse().unwrap()]).await;
    let rows = async || ctx.app.rows_naming(&plan.id, &["community_moderation_log", "plans.updated_at"]).await;
    let before = rows().await;

    let takedown = ctx.app.take_down(kind, &plan.id).await;
    ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
    assert_eq!(ctx.get_plan(Some(&guest), &plan.id).await.unwrap_err().reason, "PLAN_NOT_FOUND");
    assert!(!shown.is_public().await);
    // It is kept for as long as that can be reversed, whatever the community's retention.
    sqlx::query("UPDATE plans SET removed_at = now() - interval '900 days' WHERE id = $1")
        .bind(id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.community.purge_removed().await.unwrap();
    ctx.app.reverse_takedown(&takedown).await;
    for _ in 0..2 {
        ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    }
    assert_eq!(rows().await, before);
    assert!(shown.is_public().await);
    let back = ctx.get_plan(Some(&guest), &plan.id).await.unwrap();
    assert_eq!((back.counts.going, back.counts.waitlisted, back.expense_count), (2, 1, 1));
    assert_eq!(back.my_rsvp, plans::Rsvp::RSVP_GOING);
    let actions = async || -> Vec<ModerationAction> {
        let log = ctx.moderation_log(&owner, &community).await;
        log.iter().filter_map(|entry| entry.action.as_known()).collect()
    };
    let restored = ModerationAction::MODERATION_ACTION_CONTENT_RESTORED;
    assert_eq!(actions().await.iter().filter(|action| **action == restored).count(), 1);

    // A reminder whose moment passed while it was away is not sent late.
    let takedown = ctx.app.take_down(kind, &plan.id).await;
    ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
    sqlx::query(
        "UPDATE content_takedown_rows SET data = data || jsonb_build_object('day_before_due_at', now() - interval '1 hour')
         WHERE action_id = $1",
    )
    .bind(takedown.action_id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.app.reverse_takedown(&takedown).await;
    ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    let due: (bool, bool) =
        sqlx::query_as("SELECT day_before_due_at IS NOT NULL, before_due_at IS NOT NULL FROM plans WHERE id = $1")
            .bind(id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(due, (false, true));

    // Deleted by its host before the takedown, or of a community that closed since: it stays away.
    let own = ctx.plan(&host, &community).await;
    let delete = plans::DeletePlanRequest { plan_id: own.id.clone(), ..Default::default() };
    let _: plans::DeletePlanResponse = ctx.plans("DeletePlan", Some(&host), &delete).await.unwrap();
    let late = ctx.app.take_down(kind, &own.id).await;
    let last = ctx.app.take_down(kind, &plan.id).await;
    for takedown in [&late, &last] {
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
    }
    ctx.app.reverse_takedown(&late).await;
    ctx.deliver("admin.content.restored", None, late.restored.clone()).await;
    assert_eq!(ctx.get_plan(Some(&host), &own.id).await.unwrap_err().reason, "PLAN_NOT_FOUND");
    let close = DeleteCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: DeleteCommunityResponse =
        ctx.call("CommunityService", "DeleteCommunity", Some(&owner), &close).await.unwrap();
    ctx.app.reverse_takedown(&last).await;
    ctx.deliver("admin.content.restored", None, last.restored.clone()).await;
    assert_eq!(ctx.get_plan(Some(&host), &plan.id).await.unwrap_err().reason, "PLAN_NOT_FOUND");
    let away: bool = sqlx::query_scalar("SELECT removed_at IS NOT NULL FROM plans WHERE id = $1")
        .bind(id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(away, "it goes with its community");
}

/// A community that was closed and purged while a takedown in it could still be reversed: what comes back then stays
/// removed, and goes with the community once the takedown is forgotten.
#[tokio::test]
async fn nothing_comes_back_into_a_purged_community() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let general = ctx.general(&owner, &community).await;
    let (taken, open) =
        (ctx.thread(&owner, &general, "消された", "本文").await, ctx.thread(&owner, &general, "ふつう", "本文").await);
    let reply = ctx.reply(&owner, &open, "消された返信").await;
    let mut takedowns = Vec::new();
    for (kind, id) in [
        (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, &taken.id),
        (SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY, &reply.id),
    ] {
        let takedown = ctx.app.take_down(kind, id).await;
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        takedowns.push(takedown);
    }
    let close = DeleteCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: DeleteCommunityResponse =
        ctx.call("CommunityService", "DeleteCommunity", Some(&owner), &close).await.unwrap();
    let db = &ctx.app.core.db;
    let age = async || {
        for (table, column) in
            [("communities", "id"), ("community_threads", "community_id"), ("community_replies", "community_id")]
        {
            sqlx::query(sqlx::AssertSqlSafe(format!(
                "UPDATE {table} SET deleted_at = now() - interval '900 days'
                 WHERE {column} = $1::uuid AND deleted_at IS NOT NULL"
            )))
            .bind(&community.id)
            .execute(db)
            .await
            .unwrap();
        }
    };
    let left = async || -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM communities WHERE id = $1::uuid")
            .bind(&community.id)
            .fetch_one(db)
            .await
            .unwrap()
    };
    age().await;
    ctx.community.purge_removed().await.unwrap();
    assert_eq!(left().await, 1, "it waits for what can still be reversed");

    for takedown in &takedowns {
        ctx.app.reverse_takedown(takedown).await;
        ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    }
    age().await;
    // Only this test's: the others of this file still reverse theirs.
    let reversed: Vec<_> = takedowns.iter().map(|takedown| takedown.action_id).collect();
    sqlx::query("UPDATE content_takedowns SET restored_at = now() - interval '900 days' WHERE action_id = ANY($1)")
        .bind(&reversed)
        .execute(db)
        .await
        .unwrap();
    tokuly_core::takedown::forget_restored(db, 30).await.unwrap();
    ctx.community.purge_removed().await.unwrap();
    assert_eq!(left().await, 0);
}
