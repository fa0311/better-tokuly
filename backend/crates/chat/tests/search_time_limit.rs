//! A search that cannot finish gives its connection back. A test binary of its own: it keeps the
//! messages of the whole database locked for as long as the search waits.
#[path = "chat/common/mod.rs"]
mod common;

use common::*;
use tokuly_proto::chat::*;

#[tokio::test]
async fn a_search_that_takes_too_long_is_ended() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &conversation.id, "渋滞").await;
    let all = SearchAllMessagesRequest { query: "渋滞".into(), ..Default::default() };
    let one =
        SearchMessagesRequest {
            conversation_id: conversation.id.clone(), query: "渋滞".into(), ..Default::default()
        };

    let mut lock = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("LOCK TABLE chat_messages IN ACCESS EXCLUSIVE MODE").execute(&mut *lock).await.unwrap();
    let (all_ended, one_ended) = tokio::join!(
        ctx.reason("Message", "SearchAllMessages", &hanako, &all),
        ctx.reason("Message", "SearchMessages", &hanako, &one),
    );
    assert_eq!((all_ended.as_str(), one_ended.as_str()), ("SEARCH_TIMED_OUT", "SEARCH_TIMED_OUT"));
    lock.rollback().await.unwrap();

    let found: SearchAllMessagesResponse = ctx.call("Message", "SearchAllMessages", &hanako, &all).await.unwrap();
    assert_eq!(found.conversations.len(), 1);
}
