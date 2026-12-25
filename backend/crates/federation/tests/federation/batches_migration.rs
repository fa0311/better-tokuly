//! Migrations 2627 to 2629: every delivery is of a batch, and what waited in
//! `next_attempt_at` is a job. A module of its own: they touch every delivery of
//! the database.
use serde_json::json;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

const ADDED_BY: &str = include_str!("../../../../migrations/2609_federation_delivery_batches.sql");

/// The table as v0.3.0-rc.11 has it.
async fn before(ctx: &Ctx) {
    let table = "ALTER TABLE federation_deliveries DROP CONSTRAINT federation_deliveries_batch_not_null,
                     ADD COLUMN next_attempt_at timestamptz;
                 CREATE INDEX federation_deliveries_due ON federation_deliveries (next_attempt_at)
                     WHERE next_attempt_at IS NOT NULL;";
    let trigger = &ADDED_BY[ADDED_BY.find("CREATE FUNCTION").unwrap()..];
    sqlx::raw_sql(sqlx::AssertSqlSafe(format!("{table}{trigger}"))).execute(&ctx.app.core.db).await.unwrap();
}

/// Writes past the trigger, which leaves nothing of the kind behind.
async fn write(ctx: &Ctx, sql: &'static str, id: Uuid) {
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SET LOCAL session_replication_role = replica").execute(&mut *tx).await.unwrap();
    sqlx::query(sql).bind(id).execute(&mut *tx).await.unwrap();
    tx.commit().await.unwrap();
}

async fn carry_over(ctx: &Ctx) {
    let migration = include_str!("../../../../migrations/2627_federation_every_delivery_in_a_batch.sql");
    sqlx::raw_sql(migration).execute(&ctx.app.core.db).await.unwrap();
}

/// In how many minutes each job of the batch runs.
async fn jobs_of(ctx: &Ctx, batch: Uuid) -> Vec<i64> {
    sqlx::query_scalar(
        "SELECT round(extract(epoch FROM run_at - now()) / 60)::bigint FROM graphile_worker._private_jobs
         WHERE key = 'federation.deliver:' || $1 AND payload->>'batch' = $1::text",
    )
    .bind(batch)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

/// `count` deliveries of `user`, stored as they are now, which wait: (id, batch).
async fn accepts(ctx: &Ctx, remote: &Remote, user: &TestUser, names: &[&str]) -> Vec<(Uuid, Uuid)> {
    for name in names {
        let follow = remote.follow(name, &ctx.actor_url(user).await);
        assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &follow)).await.status, 202);
    }
    let stored: Vec<(Uuid, Uuid)> = sqlx::query_as(
        "SELECT id, batch FROM federation_deliveries WHERE user_id = $1 AND status = 'pending' ORDER BY id",
    )
    .bind(user.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(stored.len(), names.len());
    stored
}

#[tokio::test]
async fn what_waits_has_one_job_and_is_delivered_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let db = &ctx.app.core.db;
    let stored = accepts(&ctx, &remote, &yui, &["a", "b", "c", "d", "e", "f", "g", "h", "i"]).await;
    let [first, retry, sent, soon, late, done, held, lost, as_now] = stored[..] else { panic!("{stored:?}") };
    before(&ctx).await;
    // All but the last had no job: only a time in the column, or not even that.
    sqlx::query("DELETE FROM graphile_worker._private_jobs WHERE key LIKE 'federation.deliver:%' AND key <> 'federation.deliver:' || $1")
        .bind(as_now.1)
        .execute(db)
        .await
        .unwrap();
    let set = async |sql, (id, _): (Uuid, Uuid)| write(&ctx, sql, id).await;
    set(
        "UPDATE federation_deliveries SET batch = NULL, next_attempt_at = now() + interval '2 minutes' WHERE id = $1",
        first,
    )
    .await;
    set("UPDATE federation_deliveries SET batch = NULL, status = 'retrying', attempt_count = 3, next_attempt_at = now() + interval '16 minutes' WHERE id = $1", retry).await;
    // A batch in the middle: one is there, two are tried again at times of their own.
    let batch = sent.0;
    set("UPDATE federation_deliveries SET batch = id, status = 'delivered', completed_at = now() WHERE id = $1", sent)
        .await;
    for (delivery, minutes) in [(soon, 10), (late, 40)] {
        sqlx::query(
            "UPDATE federation_deliveries SET batch = $2, status = 'retrying', attempt_count = 1 WHERE id = $1",
        )
        .bind(delivery.0)
        .bind(batch)
        .execute(db)
        .await
        .unwrap();
        match minutes {
            10 => {
                set("UPDATE federation_deliveries SET retry_at = now() + interval '10 minutes' WHERE id = $1", delivery)
                    .await
            }
            _ => {
                set(
                    "UPDATE federation_deliveries SET next_attempt_at = now() + interval '40 minutes' WHERE id = $1",
                    delivery,
                )
                .await
            }
        }
    }
    set(
        "UPDATE federation_deliveries SET batch = NULL, status = 'delivered', completed_at = now() WHERE id = $1",
        done,
    )
    .await;
    set("UPDATE federation_deliveries SET batch = NULL, status = 'held' WHERE id = $1", held).await;
    set("UPDATE federation_deliveries SET batch = NULL WHERE id = $1", lost).await;

    // Stopped in the middle, it is run again.
    for _ in 0..2 {
        carry_over(&ctx).await;
        assert_eq!(jobs_of(&ctx, first.0).await, [2]);
        assert_eq!(jobs_of(&ctx, retry.0).await, [16]);
        assert_eq!(jobs_of(&ctx, batch).await, [10], "one for the batch, when the first of it is due");
        assert_eq!(jobs_of(&ctx, lost.0).await, [0]);
        assert_eq!(jobs_of(&ctx, as_now.1).await, [0], "as it was");
        let without: (Vec<i64>, Vec<i64>) = (jobs_of(&ctx, done.0).await, jobs_of(&ctx, held.0).await);
        assert_eq!(without, (vec![], vec![]), "nothing to do yet, or any more");
    }
    let queued: i64 =
        sqlx::query_scalar("SELECT count(*) FROM graphile_worker._private_jobs WHERE key LIKE 'federation.deliver:%'")
            .fetch_one(db)
            .await
            .unwrap();
    assert_eq!(queued, 5);
    for migration in [
        include_str!("../../../../migrations/2628_federation_deliveries_only_jobs.sql"),
        include_str!("../../../../migrations/2629_federation_deliveries_batch_checked.sql"),
    ] {
        sqlx::raw_sql(migration).execute(db).await.unwrap();
    }
    let batches: Vec<(Uuid, Uuid, Option<i32>)> = sqlx::query_as(
        "SELECT id, batch, round(extract(epoch FROM retry_at - now()) / 60)::int FROM federation_deliveries WHERE user_id = $1 ORDER BY id",
    )
    .bind(yui.id)
    .fetch_all(db)
    .await
    .unwrap();
    let own = |(id, _): (Uuid, Uuid), retry| (id, id, retry);
    assert_eq!(
        batches,
        [
            own(first, None),
            own(retry, Some(16)),
            own(sent, None),
            (soon.0, batch, Some(10)),
            (late.0, batch, Some(40)),
            own(done, None),
            own(held, None),
            own(lost, None),
            (as_now.0, as_now.1, None),
        ]
    );
    let checked: (bool, bool) = sqlx::query_as(
        "SELECT a.attnotnull, c.convalidated FROM pg_attribute a, pg_constraint c
         WHERE a.attrelid = 'federation_deliveries'::regclass AND a.attname = 'batch'
           AND c.conname = 'federation_deliveries_batch_not_null'",
    )
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!(checked, (true, true));

    // Their time comes: every one that waited is sent, and once.
    sqlx::query("UPDATE federation_deliveries SET retry_at = NULL WHERE user_id = $1")
        .bind(yui.id)
        .execute(db)
        .await
        .unwrap();
    for _ in 0..2 {
        for batch in [first.0, retry.0, batch, lost.0, as_now.1] {
            ctx.fed.deliver_batch(batch).await.unwrap();
        }
    }
    let accepted = remote.activities().iter().filter(|activity| activity["type"] == json!("Accept")).count();
    assert_eq!(accepted, 6);
    let left: Vec<(Uuid, String)> =
        sqlx::query_as("SELECT id, status FROM federation_deliveries WHERE user_id = $1 AND status <> 'delivered'")
            .bind(yui.id)
            .fetch_all(db)
            .await
            .unwrap();
    assert_eq!(left, [(held.0, "held".to_owned())]);

    // Many of them, over several steps.
    before(&ctx).await;
    let mut tx = db.begin().await.unwrap();
    sqlx::query("SET LOCAL session_replication_role = replica").execute(&mut *tx).await.unwrap();
    sqlx::query(
        "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, next_attempt_at)
         SELECT $1, 'accept', format('https://old.example/%s', n), 'https://old.example/inbox', '{}',
                CASE WHEN n > 450 THEN 'delivered' ELSE 'pending' END, CASE WHEN n <= 450 THEN now() + interval '1 hour' END
         FROM generate_series(1, 900) n",
    )
    .bind(yui.id)
    .execute(&mut *tx)
    .await
    .unwrap();
    tx.commit().await.unwrap();
    carry_over(&ctx).await;
    let (own, jobs): (i64, i64) = sqlx::query_as(
        "SELECT count(*) FILTER (WHERE batch = id AND next_attempt_at IS NULL),
                (SELECT count(*) FROM graphile_worker._private_jobs WHERE run_at > now() + interval '59 minutes'
                 AND key IN (SELECT 'federation.deliver:' || id FROM federation_deliveries WHERE inbox = 'https://old.example/inbox'))
         FROM federation_deliveries WHERE inbox = 'https://old.example/inbox'",
    )
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!((own, jobs), (900, 450));
}
