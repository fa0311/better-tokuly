//! Migration 1804: who among staff looked up an anonymous sender moves to the
//! audit log. It runs here on temporary tables of the same names, which come
//! first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

const MIGRATION: &str = include_str!("../../../../migrations/1804_ask_looks_in_audit_log.sql");

#[tokio::test]
async fn what_was_recorded_in_ask_is_in_the_audit_log() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    // Numbers say which is meant: 1 and 2 staff, 1x an item, 2x its sender, 3x a look.
    sqlx::raw_sql(
        "CREATE FUNCTION pg_temp.u(n int) RETURNS uuid LANGUAGE sql AS
             $$ SELECT ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
         CREATE TEMP TABLE admin_audit_log (id uuid PRIMARY KEY, actor_id uuid, action text, target_type text,
             target_id text, target_user_id uuid, target_hidden boolean NOT NULL DEFAULT false,
             ip text NOT NULL DEFAULT '', created_at timestamptz);
         CREATE TEMP TABLE ask_inspections (id uuid PRIMARY KEY, staff_id uuid, kind text, target_id uuid, created_at timestamptz);
         CREATE TEMP TABLE ask_questions (id uuid, sender_id uuid);
         CREATE TEMP TABLE ask_prompt_responses (id uuid, sender_id uuid);
         CREATE TEMP TABLE ask_flames (id uuid, sender_id uuid);
         INSERT INTO ask_questions VALUES (pg_temp.u(11), pg_temp.u(21));
         INSERT INTO ask_prompt_responses VALUES (pg_temp.u(12), pg_temp.u(22));
         INSERT INTO ask_flames VALUES (pg_temp.u(13), pg_temp.u(23));
         INSERT INTO ask_inspections VALUES
             (pg_temp.u(31), pg_temp.u(1), 'question', pg_temp.u(11), '2026-10-01Z'),
             (pg_temp.u(32), pg_temp.u(2), 'prompt_response', pg_temp.u(12), '2026-10-02Z'),
             (pg_temp.u(33), NULL, 'flame', pg_temp.u(13), '2026-10-03Z'),
             (pg_temp.u(34), pg_temp.u(1), 'question', pg_temp.u(19), '2026-10-04Z');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    sqlx::raw_sql(MIGRATION).execute(&mut conn).await.unwrap();

    let moved: Vec<String> = sqlx::query_scalar(
        "SELECT concat_ws(' ', right(id::text, 2), COALESCE(right(actor_id::text, 1), '-'), action, target_type,
                          right(target_id, 2), COALESCE(right(target_user_id::text, 2), '-'), target_hidden,
                          to_char(created_at AT TIME ZONE 'UTC', 'MM-DD'))
         FROM admin_audit_log ORDER BY id",
    )
    .fetch_all(&mut conn)
    .await
    .unwrap();
    assert_eq!(
        moved,
        [
            "31 1 ask.sender_revealed question 11 21 t 10-01",
            "32 2 ask.sender_revealed prompt_response 12 22 t 10-02",
            "33 - ask.sender_revealed flame 13 23 t 10-03",
            // Its question was erased since: who asked is gone, that somebody looked is not.
            "34 1 ask.sender_revealed question 19 - t 10-04",
        ]
    );
    let left: bool =
        sqlx::query_scalar("SELECT to_regclass('ask_inspections') IS NULL").fetch_one(&mut conn).await.unwrap();
    assert!(left, "the table is gone");
}
