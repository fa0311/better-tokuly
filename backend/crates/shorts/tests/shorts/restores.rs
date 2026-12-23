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
