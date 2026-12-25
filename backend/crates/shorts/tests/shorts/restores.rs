//! A takedown that is reversed: the short is back, row for row.
use crate::common;

use common::*;
use tokuly_media::assets;
use tokuly_proto::{common::SubjectType, shorts::*};

/// When a row was written.
const BUT: &[&str] = &["media_asset_holders.created_at"];

#[tokio::test]
async fn a_short_comes_back_with_its_likes_saves_and_figures() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let channel = ctx.channel(&alice, "main").await;
    let tag = unique("restored");
    let short = ctx.short(&alice, &channel, &format!("消されて戻る #{tag}")).await;
    let upload = id(&short.studio.as_option().unwrap().asset_id);
    ctx.like(&bob, &short.id).await;
    ctx.like(&carol, &short.id).await;
    let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
    let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(&bob), &save).await.unwrap();
    ctx.watch(&bob, &short.id).await;
    ctx.flush().await;
    let rows = async || [ctx.app.rows_naming(&short.id, BUT).await, ctx.app.rows_naming(&tag, BUT).await];
    let (before, seen) = (rows().await, ctx.get(Some(&bob), &short.id).await.unwrap());

    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    assert_eq!(ctx.get(Some(&alice), &short.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
    assert!(assets::is_attached(&ctx.app.core, upload).await.unwrap(), "kept");
    assert!(assets::find(&ctx.app.core, upload).await.unwrap().is_none(), "where nobody gets at it");

    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    for _ in 0..2 {
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    }
    assert_eq!(rows().await, before);
    assert_eq!(ctx.get(Some(&bob), &short.id).await.unwrap(), seen);
}

#[tokio::test]
async fn a_short_comes_back_without_what_a_block_ended_meanwhile() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let channel = ctx.channel(&alice, "main").await;
    let short = ctx.short(&alice, &channel, "消されて戻る").await;
    for fan in [&bob, &carol] {
        ctx.like(fan, &short.id).await;
        let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
        let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(fan), &save).await.unwrap();
    }
    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    ctx.block(&alice, &bob).await;
    assert_eq!(ctx.deliver("social.user.blocked", alice.id).await, 1);

    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    for table in ["short_saves", "short_likes"] {
        let fans: Vec<uuid::Uuid> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT user_id FROM {table} WHERE short_id = $1")))
                .bind(id(&short.id))
                .fetch_all(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(fans, [carol.id], "{table}");
    }
    let saves: i64 = sqlx::query_scalar("SELECT save_count FROM shorts WHERE id = $1")
        .bind(id(&short.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(saves, 1);
}

/// Somebody who liked it erased their account: the engagement domain counts its rows again and says
/// by how much the short is too high, before the short is back or after.
#[tokio::test]
async fn a_short_comes_back_without_the_likes_of_who_was_erased_meanwhile() {
    let ctx = start().await;
    let (alice, bob, gone) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("gone").await);
    let channel = ctx.channel(&alice, "main").await;
    for told_first in [true, false] {
        let short = ctx.short(&alice, &channel, "消されて戻る").await;
        for fan in [&bob, &gone] {
            ctx.like(fan, &short.id).await;
            let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
            let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(fan), &save).await.unwrap();
        }
        sqlx::query("UPDATE shorts SET like_count = 2, comment_count = 2 WHERE id = $1")
            .bind(id(&short.id))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
        tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
        ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
        ctx.app.erase_from_takedowns(gone.id).await;
        ctx.app.reverse_takedown(&takedown).await;
        tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
        let tell = async || {
            for counter in ["like_count", "comment_count"] {
                let subjects = &ctx.app.core.subjects;
                subjects.counter_changed(SubjectType::SUBJECT_TYPE_SHORT, id(&short.id), counter, -1).await.unwrap();
            }
        };
        if told_first {
            tell().await;
        }
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
        if !told_first {
            tell().await;
        }
        let numbers: (i64, i64, i64) =
            sqlx::query_as("SELECT like_count, comment_count, save_count FROM shorts WHERE id = $1")
                .bind(id(&short.id))
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(numbers, (1, 1, 1), "told first: {told_first}");
    }
}

/// The account was locked while its short was taken down: the short is back for
/// its followers, and was in no list or search for a moment.
#[tokio::test]
async fn a_short_of_an_account_locked_meanwhile_comes_back_unlisted() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let short = ctx.short(&alice, &ctx.channel(&alice, "main").await, "消されて戻る").await;
    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    ctx.set_locked(&alice, true).await;
    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    let written = ctx.app.events("search.changed").await.len();
    ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    let row = ctx.row(&short.id).await;
    assert_eq!((row.owner_locked, row.listed), (true, false));
    let since = ctx.app.events("search.changed").await.split_off(written);
    assert!(since.iter().all(|event| event.data["doc"].is_null()), "{since:?}");
}
