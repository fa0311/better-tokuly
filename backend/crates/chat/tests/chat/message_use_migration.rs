//! Migration 0611: whoever chose whether others may use their messages with an AI
//! keeps that choice as an answer to the first wording, and a value stored by age is nobody's answer. And 0629: an
//! answer nobody recorded the lookups of is not read again. A module of its own: the migrations change the tables of
//! the whole database.
use crate::common::*;
use tokuly_proto::chat::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

async fn stored(ctx: &Ctx, user: &TestUser, allow: Option<bool>, chosen: bool) {
    sqlx::query(
        "INSERT INTO chat_ai_user_settings (user_id, allow_message_use, message_use_chosen) VALUES ($1, $2, $3)",
    )
    .bind(user.id)
    .bind(allow)
    .bind(chosen)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

#[tokio::test]
async fn choices_are_carried_over_and_defaults_by_age_count_for_nothing() {
    let ctx = start().await;
    let users = [
        (ctx.app.user("yes").await, Some(true), true),
        (ctx.app.user("no").await, Some(false), true),
        (ctx.app.user("adult").await, Some(true), false),
        (ctx.app.user("minor").await, Some(false), false),
        (ctx.app.user("unstored").await, None, false),
    ];
    // Answers of the bot in a direct conversation and in a group, with who they were made from.
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await.id;
    let group = ctx.group(&taro, "放課後", &[&hanako]).await.id;
    let mut answers = Vec::new();
    for (conversation, sources) in [(&direct, vec![taro.id]), (&direct, vec![]), (&group, vec![taro.id])] {
        let question: Uuid = ctx.text(&taro, conversation, "ねえ").await.id.parse().unwrap();
        sqlx::query("INSERT INTO chat_bot_replies (message_id, source_user_ids) VALUES ($1, $2)")
            .bind(question)
            .bind(&sources)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        answers.push(question);
    }
    // The tables as they were before.
    sqlx::raw_sql(
        "ALTER TABLE chat_ai_user_settings DROP COLUMN message_use_wording, DROP COLUMN message_use_answered_at;
         ALTER TABLE chat_members DROP COLUMN ai_left_out_at, DROP COLUMN ai_question_put_off_at;
         ALTER TABLE chat_bot_replies DROP COLUMN left_out;",
    )
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    for (user, allow, chosen) in &users {
        stored(&ctx, user, *allow, *chosen).await;
    }
    sqlx::raw_sql(include_str!("../../../../migrations/0611_chat_ai_message_consent.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    let mut sources: Vec<Option<Vec<Uuid>>> = Vec::new();
    for question in &answers {
        let kept = sqlx::query_scalar("SELECT source_user_ids FROM chat_bot_replies WHERE message_id = $1");
        sources.push(kept.bind(question).fetch_one(&ctx.app.core.db).await.unwrap());
    }
    // Only the direct one may repeat a plan nobody recorded the authors of; a fixed text repeats nobody.
    assert_eq!(sources, [None, Some(vec![]), Some(vec![taro.id])]);

    sqlx::raw_sql("ALTER TABLE chat_bot_replies DROP COLUMN looked_up").execute(&ctx.app.core.db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0629_chat_bot_looked_up.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let mut looked_up: Vec<Option<serde_json::Value>> = Vec::new();
    for question in &answers {
        let kept = sqlx::query_scalar("SELECT looked_up FROM chat_bot_replies WHERE message_id = $1");
        looked_up.push(kept.bind(question).fetch_one(&ctx.app.core.db).await.unwrap());
    }
    assert_eq!(looked_up, [None, Some(serde_json::json!([])), Some(serde_json::json!([]))]);

    for (user, allow, chosen) in &users {
        let response: GetAssistSettingsResponse =
            ctx.call("Assist", "GetAssistSettings", user, &GetAssistSettingsRequest::default()).await.unwrap();
        let settings = response.settings.into_option().unwrap();
        // What was chosen answered the first wording: the no goes on counting, and whoever said yes is asked again,
        // since the question names more by now.
        assert_eq!(settings.message_use_answered, *chosen && *allow == Some(false));
        assert!(!settings.allow_message_use);
        let kept: (Option<bool>, Option<i16>) = sqlx::query_as(
            "SELECT allow_message_use, message_use_wording FROM chat_ai_user_settings WHERE user_id = $1",
        )
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
        assert_eq!(kept, (*allow, chosen.then_some(1)), "nothing stored is changed");
    }
}
