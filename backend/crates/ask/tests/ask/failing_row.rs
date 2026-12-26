//! The purge, when something cannot be erased. A module of its own: the purge looks at every row of the database, and
//! here it fails.
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::common::*;

/// Of the questions, the responses and the prompts the one that was removed first cannot be erased: the others go,
/// the job fails, and a prompt stays as long as a response to it does.
#[tokio::test]
async fn what_cannot_be_erased_keeps_nothing_else() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let owner = ctx.user("Owner").await;
    let mut questions: Vec<Uuid> = Vec::new();
    let mut prompts: Vec<Uuid> = Vec::new();
    let mut responses: Vec<Uuid> = Vec::new();
    for days in [400, 300] {
        questions.push(
            sqlx::query_scalar(
                "INSERT INTO ask_questions (owner_id, text, removed_at, removed_by)
                 VALUES ($1, 'q', now() - make_interval(days => $2), 1) RETURNING id",
            )
            .bind(owner.id)
            .bind(days)
            .fetch_one(db)
            .await
            .unwrap(),
        );
        let prompt = sqlx::query_scalar(
            "INSERT INTO ask_prompts (owner_id, text, closes_at, removed_at, removed_by)
             VALUES ($1, 'p', now(), now() - make_interval(days => $2), 1) RETURNING id",
        )
        .bind(owner.id)
        .bind(days)
        .fetch_one(db)
        .await
        .unwrap();
        prompts.push(prompt);
        responses.push(
            sqlx::query_scalar(
                "INSERT INTO ask_prompt_responses (prompt_id, owner_id, text) VALUES ($1, $2, 'r') RETURNING id",
            )
            .bind(prompt)
            .bind(owner.id)
            .fetch_one(db)
            .await
            .unwrap(),
        );
    }
    ctx.app.refuse_deletion("ask_questions", "id", questions[0]).await;
    ctx.app.refuse_deletion("ask_prompt_responses", "id", responses[0]).await;

    ctx.ask.purge().await.unwrap_err();
    for (table, ids) in [("ask_questions", &questions), ("ask_prompts", &prompts), ("ask_prompt_responses", &responses)]
    {
        let left: Vec<Uuid> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT id FROM {table}"))).fetch_all(db).await.unwrap();
        assert_eq!(left, [ids[0]], "{table}");
        let kind = SubjectType::SUBJECT_TYPE_QUESTION;
        assert!(ctx.app.subject_deleted(kind, &ids[1].to_string()).await, "{table}");
        assert!(!ctx.app.subject_deleted(kind, &ids[0].to_string()).await, "{table}");
    }
}
