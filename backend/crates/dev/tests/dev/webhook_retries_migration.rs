//! Migration 2413: a retry that waited in `next_attempt_at` is a job. A module
//! of its own: the migration touches every delivery of the database.
use uuid::Uuid;

use crate::common::*;

const ADDED_BY: &str = include_str!("../../../../migrations/2407_dev_webhook_jobs.sql");

#[tokio::test]
async fn what_waits_has_one_job_and_is_delivered_once() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::start().await;
    let (webhook, _) = create_webhook(&ctx, &alice, &receiver.url, &["friend.request_received"]).await;
    let db = &ctx.app.core.db;
    // The table as v0.3.0-rc.11 has it.
    let trigger = &ADDED_BY[ADDED_BY.find("CREATE FUNCTION").unwrap()..ADDED_BY.find("-- What waits now").unwrap()];
    let before = format!(
        "ALTER TABLE dev_webhook_deliveries ADD COLUMN next_attempt_at timestamptz;
         CREATE INDEX dev_webhook_deliveries_due ON dev_webhook_deliveries (next_attempt_at)
             WHERE next_attempt_at IS NOT NULL;
         {trigger}"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(before)).execute(db).await.unwrap();
    let mut tx = db.begin().await.unwrap();
    // Past the trigger, which leaves nothing of the kind behind.
    sqlx::query("SET LOCAL session_replication_role = replica").execute(&mut *tx).await.unwrap();
    let mut stored = Vec::new();
    for (status, attempts, minutes) in
        [("pending", 0, Some(2)), ("retrying", 3, Some(16)), ("succeeded", 1, None), ("failed", 12, Some(1))]
    {
        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO dev_webhook_deliveries (webhook_id, event_id, event_type, payload, status, attempt_count, next_attempt_at)
             VALUES ($1, uuidv7(), 'friend.request_received', '{}', $2, $3, now() + make_interval(mins => $4)) RETURNING id",
        )
        .bind(Uuid::parse_str(&webhook.id).unwrap())
        .bind(status)
        .bind(attempts)
        .bind(minutes)
        .fetch_one(&mut *tx)
        .await
        .unwrap();
        stored.push(id);
    }
    tx.commit().await.unwrap();

    sqlx::raw_sql(include_str!("../../../../migrations/2413_dev_webhook_retries.sql")).execute(db).await.unwrap();
    let [first, retry, sent, failed] = stored[..] else { panic!("{stored:?}") };
    for (id, seconds) in [(first, Some(120)), (retry, Some(960)), (sent, None), (failed, None)] {
        let queued = jobs_of(&ctx, id).await;
        assert_eq!(queued.len(), usize::from(seconds.is_some()), "{queued:?}");
        assert!(queued.iter().zip(seconds).all(|(due, at)| (at - 30..=at).contains(due)), "{queued:?}");
    }
    let shown: Vec<bool> =
        sqlx::query_scalar("SELECT retry_at > now() IS TRUE FROM dev_webhook_deliveries ORDER BY id")
            .fetch_all(db)
            .await
            .unwrap();
    assert_eq!(shown, [false, true, false, false], "the log says when it is tried again");
    let payload: serde_json::Value =
        sqlx::query_scalar("SELECT payload FROM graphile_worker._private_jobs WHERE key = $1")
            .bind(format!("dev.webhook.deliver:{first}"))
            .fetch_one(db)
            .await
            .unwrap();
    assert_eq!(payload, serde_json::json!({ "delivery_id": first }));

    for id in stored.iter().chain(&stored) {
        ctx.dev.deliver(*id).await.unwrap();
    }
    assert_eq!(receiver.hits().len(), 2, "the two that waited, once each");
}
