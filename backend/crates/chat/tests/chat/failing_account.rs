//! The timer for photos seen once, when one message fails. A module of its own: the job looks at every message of
//! the database, and here it fails.
use crate::common;

use common::*;
use uuid::Uuid;

#[tokio::test]
async fn a_message_that_fails_keeps_no_other_photo_from_being_taken_away() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let mut messages = Vec::new();
    for _ in 0..2 {
        let sent = ctx.send_once(&taro, &direct.id, &ctx.photo(&taro).await).await;
        ctx.open(&hanako, &sent.id, "a").await;
        ctx.views_end(&sent.id).await;
        messages.push(sent.id.parse::<Uuid>().unwrap());
    }
    assert!(messages[0] < messages[1], "the messages go by ID");
    ctx.app.refuse_changes("chat_view_once", "message_id", messages[0]).await;
    ctx.chat.sweep_view_once().await.unwrap_err();
    let over: Vec<Uuid> = sqlx::query_scalar("SELECT message_id FROM chat_view_once WHERE over_at IS NOT NULL")
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(over, [messages[1]]);
}
