//! Migration 1614: what the logs said before of when a suspension began is
//! taken out of the entries already there, and nothing else of them changes. It
//! runs on tables of a schema of its own, which comes first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

const MIGRATION: &str = include_str!("../../../../migrations/1614_admin_logs_one_rule.sql");

#[tokio::test]
async fn entries_from_before_stop_telling_when_a_suspension_began() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    let mut before = conn.begin().await.unwrap();
    // Numbers say which is meant: 1 a moderator, 2 an account, 3x a suspension, 4x an entry.
    sqlx::raw_sql(
        "CREATE SCHEMA logs_before;
         SET LOCAL search_path = logs_before, public;
         CREATE FUNCTION u(n int) RETURNS uuid LANGUAGE sql AS
             $$ SELECT ('00000000-0000-7000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
         CREATE TABLE user_suspensions (id uuid PRIMARY KEY DEFAULT uuidv7(), user_id uuid);
         CREATE TABLE admin_audit_log (id uuid PRIMARY KEY, actor_id uuid, action text, target_hidden boolean,
             before jsonb, after jsonb, created_at timestamptz,
             shown_at timestamptz NOT NULL GENERATED ALWAYS AS (created_at) STORED);
         CREATE FUNCTION admin_audit_log_untimed_id() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RETURN NEW; END';
         CREATE TRIGGER admin_audit_log_untimed_id BEFORE INSERT ON admin_audit_log
             FOR EACH ROW EXECUTE FUNCTION admin_audit_log_untimed_id();
         CREATE TABLE moderation_actions (id uuid PRIMARY KEY, kind integer, moderator_id uuid, target_user_id uuid,
             target_hidden boolean, case_id uuid, note text, created_at timestamptz);
         CREATE INDEX moderation_actions_target ON moderation_actions (id);
         CREATE INDEX moderation_actions_moderator ON moderation_actions (id);
         CREATE INDEX moderation_actions_case ON moderation_actions (id);
         CREATE INDEX moderation_actions_kind ON moderation_actions (id);
         INSERT INTO user_suspensions VALUES (u(31), u(2)), (u(32), u(2));
         INSERT INTO moderation_actions VALUES
             (u(41), 3, u(1), u(2), false, NULL, '', '2026-10-01 10:11Z'),
             (u(42), 6, NULL, u(2), false, NULL, 'suspension expired', '2026-10-04 10:11Z'),
             (u(43), 6, NULL, u(2), false, NULL, 'lifted by an account that is erased', '2026-10-05 10:11Z'),
             (u(44), 3, u(1), u(2), true, NULL, '', '2026-10-06 10:11Z');
         INSERT INTO admin_audit_log VALUES
             (u(41), u(1), 'user.suspended', false, jsonb_build_object('replaced_suspension_id', u(31)),
              jsonb_build_object('suspension_id', u(32), 'note', 'x'), '2026-10-01 10:11Z'),
             (u(42), NULL, 'user.suspension_expired', false, jsonb_build_object('suspension_id', u(32)), NULL, '2026-10-04 10:11Z'),
             (u(43), u(1), 'user.unsuspended', false, jsonb_build_object('suspension_id', u(39)), '{\"note\": \"\"}', '2026-10-05 10:11Z'),
             (u(44), u(1), 'user.viewed', false, NULL, NULL, '2026-10-06 10:11Z');",
    )
    .execute(&mut *before)
    .await
    .unwrap();
    sqlx::raw_sql(MIGRATION).execute(&mut *before).await.unwrap();

    let actions: Vec<String> = sqlx::query_scalar(
        "SELECT concat_ws(' ', right(id::text, 2), untimed, shown_id = id, to_char(shown_at AT TIME ZONE 'UTC', 'DD HH24:MI'))
         FROM moderation_actions ORDER BY id",
    )
    .fetch_all(&mut *before)
    .await
    .unwrap();
    assert_eq!(actions, ["41 f t 01 10:11", "42 t f 04 00:00", "43 f t 05 10:11", "44 t f 06 00:00"]);
    let entries: Vec<String> = sqlx::query_scalar(
        "SELECT concat_ws(' ', action, untimed, uuid_extract_version(id), to_char(shown_at AT TIME ZONE 'UTC', 'DD HH24:MI'))
         FROM admin_audit_log ORDER BY created_at",
    )
    .fetch_all(&mut *before)
    .await
    .unwrap();
    assert_eq!(
        entries,
        [
            "user.suspended f 7 01 10:11",
            "user.suspension_expired t 4 04 00:00",
            "user.unsuspended f 7 05 10:11",
            "user.viewed f 7 06 10:11",
        ]
    );
    // The entries still say which suspension they are about; one that is not there any more stays as it was written.
    let linked: Vec<bool> = sqlx::query_scalar(
        "WITH entry AS (SELECT * FROM admin_audit_log), one AS (SELECT array_agg(id::text) AS ids FROM user_suspensions)
         SELECT unnest(ARRAY[
             (SELECT bool_and(uuid_extract_version(id) = 4) FROM user_suspensions),
             (SELECT after ->> 'suspension_id' = ANY (ids) AND before ->> 'replaced_suspension_id' = ANY (ids)
                     AND after ->> 'suspension_id' <> before ->> 'replaced_suspension_id' AND after ->> 'note' = 'x'
              FROM entry, one WHERE action = 'user.suspended'),
             (SELECT e.before = jsonb_build_object('suspension_id', s.after -> 'suspension_id') AND e.after IS NULL
              FROM entry e, entry s WHERE e.action = 'user.suspension_expired' AND s.action = 'user.suspended'),
             (SELECT before = jsonb_build_object('suspension_id', u(39)) FROM entry WHERE action = 'user.unsuspended')
         ])",
    )
    .fetch_all(&mut *before)
    .await
    .unwrap();
    assert_eq!(linked, [true; 4]);
    before.rollback().await.unwrap();
}
