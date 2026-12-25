//! Migration 0630: what the bot looked up for a question goes with one that was unsent before 0630, and stays with
//! the others. A module of its own: the migration changes the tables of the whole database.
use crate::common::*;
use serde_json::{Value, json};
use tokuly_proto::chat::*;
use uuid::Uuid;

#[tokio::test]
async fn a_question_unsent_before_takes_along_what_was_looked_up_for_it() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await.id;
    let looked_up = json!([{ "tool": "search", "arguments": { "words": "ひみつ" }, "shown": {} }]);
    let mut questions = Vec::new();
    // Unsent and still there, each with a lookup, with none, and with nothing known.
    for (unsent, kept) in [
        (true, Some(looked_up.clone())),
        (false, Some(looked_up.clone())),
        (true, Some(json!([]))),
        (false, Some(json!([]))),
        (true, None),
    ] {
        let sent = ctx.text(&taro, &direct, "ねえ").await;
        let question: Uuid = sent.id.parse().unwrap();
        if unsent {
            let request = DeleteMessageRequest { message_id: sent.id.clone(), ..Default::default() };
            let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &request).await.expect("unsent");
        }
        // Stored after the unsending, which left it before.
        sqlx::query("INSERT INTO chat_bot_replies (message_id, source_user_ids, looked_up) VALUES ($1, '{}', $2)")
            .bind(question)
            .bind(kept)
            .execute(db)
            .await
            .unwrap();
        questions.push(question);
    }
    // Twice: the second time there is nothing to do.
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../../migrations/0630_chat_bot_looked_up_unsent.sql"))
            .execute(db)
            .await
            .unwrap();
        let mut left: Vec<Option<Value>> = Vec::new();
        for question in &questions {
            let of = sqlx::query_scalar("SELECT looked_up FROM chat_bot_replies WHERE message_id = $1").bind(question);
            left.push(of.fetch_one(db).await.unwrap());
        }
        assert_eq!(left, [None, Some(looked_up.clone()), Some(json!([])), Some(json!([])), None]);
    }
}
