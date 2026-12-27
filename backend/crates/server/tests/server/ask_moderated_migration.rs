//! Migration 1808: who sent something without their name is the hidden owner of
//! the cases, decisions and log entries that were there. 1809 puts right what
//! was written wrong since, and 1813 makes a subject of its own of what is
//! about them. They run here on temporary tables of the same names, which come
//! first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

const MIGRATION: &str = include_str!("../../../../migrations/1808_ask_moderated.sql");
const PUT_RIGHT: &str = include_str!("../../../../migrations/1809_ask_moderated_put_right.sql");
const RECEIVED: &str = include_str!("../../../../migrations/1813_ask_received_questions.sql");

/// Numbers say which is meant: 1 sent everything, 2 got it, 3 is staff; 1x to 2x are items, 1xx the case and 2xx the
/// decision about item xx.
const BEFORE: &str = "
    INSERT INTO ask_questions (id, owner_id, sender_id, text, delivered_at, folder, answered_at, answer_audience, removed_at, removed_by) VALUES
        (u(11), u(2), u(1), '', now(), 1, NULL, 0, NULL, NULL), -- waits; reported by who was asked
        (u(12), u(2), u(1), '', now(), 2, now(), 1, NULL, NULL), -- on the page; reported by a friend
        (u(13), u(2), u(1), '', now(), 1, NULL, 0, now(), 3),    -- taken down without a case, and appealed
        (u(14), u(2), u(1), '', now(), 2, now(), 1, now(), 3),    -- taken down from the page, twice
        (u(21), u(2), NULL, '', now(), 1, NULL, 0, NULL, NULL); -- who sent it is erased
    INSERT INTO ask_prompts (id, owner_id, text, closes_at) VALUES (u(20), u(2), '', now());
    INSERT INTO ask_prompt_responses (id, prompt_id, owner_id, sender_id, text, delivered_at)
        VALUES (u(15), u(20), u(2), u(1), '', now());
    INSERT INTO ask_flames (id, receiver_id, sender_id, question_id) VALUES (u(16), u(2), u(1), u(9));
    -- 17, 18, 19 and 22 are gone; 22 had a picture.
    INSERT INTO ask_unnamed_uploads (asset_id, item_id, people) VALUES (u(8), u(22), ARRAY[u(1), u(2)]);
    INSERT INTO moderation_cases (id, subject_type, subject_id, subject_owner_id, last_reported_at) VALUES
        (u(111), 18, u(11), NULL, now()), (u(112), 18, u(12), u(2), now()), (u(120), 18, u(20), u(2), now()),
        (u(121), 18, u(21), NULL, now()), (u(119), 18, u(19), u(2), now());
    INSERT INTO media_asset_holders (asset_id, holder) VALUES
        (u(8), 'admin:case:' || u(111)), (u(8), 'admin:case:' || u(112));
    INSERT INTO moderation_actions (id, kind, moderator_id, target_user_id, subject_type, subject_id, case_id) VALUES
        (u(211), 1, u(3), NULL, 18, u(11), u(111)), (u(212), 2, u(3), u(2), 18, u(12), u(112)),
        (u(213), 2, u(3), u(1), 18, u(13), NULL), (u(214), 2, u(3), u(2), 18, u(14), NULL),
        (u(314), 2, u(3), NULL, 18, u(14), NULL), (u(217), 2, u(3), u(1), 18, u(17), NULL),
        (u(219), 2, u(3), u(2), 18, u(19), u(119)), (u(220), 2, u(3), u(2), 18, u(20), u(120)),
        (u(222), 2, u(3), u(1), 18, u(22), NULL);
    INSERT INTO moderation_appeals (id, action_id, appellant_id, text) VALUES (u(5), u(213), u(1), ''), (u(6), u(212), u(2), '');
    INSERT INTO admin_audit_log (action, target_type, target_id, target_user_id, target_hidden) VALUES
        ('case.viewed', 'case', u(111)::text, NULL, false), ('case.viewed', 'case', u(112)::text, u(2), false),
        ('case.viewed', 'case', u(120)::text, u(2), false), ('case.viewed', 'case', u(119)::text, u(2), false),
        ('content.removed', 'subject', '18:' || u(12), u(2), false), ('content.removed', 'subject', '18:' || u(13), u(1), false),
        ('content.removed', 'subject', '18:' || u(14), u(2), false), ('content.removed', 'subject', '18:' || u(17), u(1), false),
        ('content.removed', 'subject', '18:' || u(19), u(2), false), ('content.removed', 'subject', '18:' || u(20), u(2), false),
        ('content.removed', 'subject', '18:' || u(22), u(1), false),
        ('appeal.answered', 'appeal', u(5)::text, u(1), false), ('appeal.answered', 'appeal', u(6)::text, u(2), false),
        ('ask.sender_revealed', 'question', u(11)::text, u(1), true),
        ('ask.sender_revealed', 'question', u(13)::text, u(1), true),
        ('ask.sender_revealed', 'prompt_response', u(15)::text, u(1), true),
        ('ask.sender_revealed', 'flame', u(16)::text, u(1), true),
        ('ask.sender_revealed', 'question', u(17)::text, u(1), true),
        ('ask.sender_revealed', 'question', u(18)::text, NULL, true),
        ('ask.sender_revealed', 'question', u(19)::text, u(1), true),
        ('ask.sender_revealed', 'question', u(22)::text, u(1), true),
        ('ask.viewed', 'question', u(12)::text, u(2), false);
    INSERT INTO admin_audit_log (action, target_type, target_id, target_user_id, created_at)
        VALUES ('user.viewed', 'user', u(1)::text, u(1), now() - interval '1 minute');
";

#[tokio::test]
async fn what_was_about_the_sender_hides_them_and_what_was_about_the_recipient_stays() {
    let app =
        TestApp::start(&["0001", "0100", "0200", "0300", "0400", "1100", "1400", "1600", "1800"], |_, _, router| {
            router
        })
        .await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    let tables = [
        "ask_questions",
        "ask_prompts",
        "ask_prompt_responses",
        "ask_flames",
        "ask_unnamed_uploads",
        "ask_moderated",
        "moderation_cases",
        "moderation_actions",
        "moderation_appeals",
        "admin_audit_log",
        "media_asset_holders",
        "content_takedowns",
        "reports",
        "outbox",
    ]
    .map(|table| format!("CREATE TEMP TABLE {table} (LIKE public.{table} INCLUDING ALL);"))
    .concat();
    // As they were before 1813, which took the column away; and nobody but who the rows name.
    let before_1813 = "
        ALTER TABLE ask_moderated ADD COLUMN asked boolean NOT NULL DEFAULT false;
        CREATE TEMP TABLE users (id uuid, deleted_at timestamptz);";
    let triggers = "
        CREATE FUNCTION pg_temp.u(n int) RETURNS uuid LANGUAGE sql IMMUTABLE AS
            $$ SELECT ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
        CREATE TRIGGER t BEFORE INSERT OR UPDATE OF target_hidden ON moderation_actions
            FOR EACH ROW EXECUTE FUNCTION moderation_actions_untimed();
        CREATE TRIGGER t BEFORE INSERT OR UPDATE OF target_hidden ON admin_audit_log
            FOR EACH ROW EXECUTE FUNCTION admin_audit_log_untimed();";
    let before = BEFORE.replace("u(", "pg_temp.u(");
    let carry_over = &MIGRATION[MIGRATION.find("DO $$").unwrap()..];
    for sql in [tables, before_1813.into(), triggers.into()] {
        sqlx::raw_sql(sqlx::AssertSqlSafe(sql)).execute(&mut conn).await.unwrap();
    }
    // A database without any of it is left as it is.
    sqlx::raw_sql(carry_over).execute(&mut conn).await.unwrap();
    sqlx::raw_sql(sqlx::AssertSqlSafe(before)).execute(&mut conn).await.unwrap();
    sqlx::raw_sql(carry_over).execute(&mut conn).await.unwrap();

    let short = "CREATE FUNCTION pg_temp.n(id uuid) RETURNS text LANGUAGE sql AS
        $$ SELECT COALESCE(ltrim(right(id::text, 4), '0'), '-') $$";
    sqlx::raw_sql(short).execute(&mut conn).await.unwrap();
    let mut read =
        async |sql: &'static str| -> Vec<String> { sqlx::query_scalar(sql).fetch_all(&mut conn).await.unwrap() };
    let kept = read(
        "SELECT concat_ws(' ', pg_temp.n(item_id), pg_temp.n(sender_id), pg_temp.n(recipient_id), asked, vote)
         FROM ask_moderated ORDER BY item_id",
    )
    .await;
    assert_eq!(
        kept,
        [
            "11 1 2 t f",
            "13 1 2 t f",
            "15 1 2 f f",
            "16 1 2 f t",
            // Who got it is not known any more; that it was taken down as its sender's is.
            "17 1 - t f",
            "19 1 - f f",
            "21 - 2 t f",
            "22 1 2 t f",
        ]
    );
    let cases = read(
        "SELECT concat_ws(' ', pg_temp.n(id), pg_temp.n(subject_owner_id), owner_hidden) FROM moderation_cases ORDER BY id",
    )
    .await;
    assert_eq!(cases, ["111 1 t", "112 2 f", "119 2 f", "120 2 f", "121 - f"]);
    let held = read("SELECT concat_ws(' ', right(holder, 3), unnamed) FROM media_asset_holders ORDER BY holder").await;
    assert_eq!(held, ["111 t", "112 f"]);
    let actions = read(
        "SELECT concat_ws(' ', pg_temp.n(id), pg_temp.n(target_user_id), target_hidden, pg_temp.n(subject_id))
         FROM moderation_actions ORDER BY id",
    )
    .await;
    assert_eq!(
        actions,
        [
            "211 - t 11",
            "212 2 f 12",
            "213 1 t 13",
            "214 2 f 14",
            "217 1 t 17",
            "219 2 f 19",
            "220 2 f 20",
            "222 1 t 22",
            "314 - f 14",
        ]
    );
    let log = read(
        "SELECT concat_ws(' ', action, ltrim(right(target_id, 4), '0'), pg_temp.n(target_user_id), target_hidden,
                          subject_type, pg_temp.n(subject_id))
         FROM admin_audit_log ORDER BY action, target_id, target_type",
    )
    .await;
    assert_eq!(
        log,
        [
            "appeal.answered 5 1 t 18 13",
            "appeal.answered 6 2 f -",
            "ask.sender_revealed 11 1 t 18 11",
            "ask.sender_revealed 13 1 t 18 13",
            "ask.sender_revealed 15 1 t 18 15",
            "ask.sender_revealed 16 1 t 18 16",
            "ask.sender_revealed 17 1 t 18 17",
            // Nobody knows any more between whom it was.
            "ask.sender_revealed 18 - t -",
            "ask.sender_revealed 19 1 t 18 19",
            "ask.sender_revealed 22 1 t 18 22",
            "ask.viewed 12 2 f -",
            "case.viewed 111 - t 18 11",
            "case.viewed 112 2 f -",
            "case.viewed 119 2 f -",
            "case.viewed 120 2 f -",
            "content.removed 12 2 f -",
            "content.removed 13 1 t 18 13",
            "content.removed 14 2 f -",
            "content.removed 17 1 t 18 17",
            "content.removed 19 2 f -",
            "content.removed 20 2 f -",
            "content.removed 22 1 t 18 22",
            "user.viewed 1 1 f -",
        ]
    );

    // Since then a case turned from who sent it to who got it while it went on hiding its owner, one that was decided
    // did too, and an account was erased during a look. The recipient, and a friend of theirs, reported.
    let since = "
        INSERT INTO users VALUES (u(1), NULL), (u(2), NULL), (u(3), NULL), (u(4), now());
        INSERT INTO ask_moderated (item_id, sender_id, recipient_id, asked) VALUES
            (u(23), u(4), u(2), false), (u(24), u(1), u(2), true);
        UPDATE moderation_cases SET subject_owner_id = u(2) WHERE id = u(111);
        INSERT INTO moderation_cases (id, subject_type, subject_id, subject_owner_id, owner_hidden, status, resolved_at, last_reported_at)
            VALUES (u(124), 18, u(24), u(2), true, 'resolved', now(), now()), (u(130), 6, u(30), u(1), true, 'open', NULL, now());
        INSERT INTO content_takedowns (action_id, subject_type, subject_id) VALUES (u(212), 18, u(12)), (u(213), 18, u(13));
        INSERT INTO reports (id, reporter_id, subject_type, subject_id, subject_owner_id, category) VALUES
            (u(1), u(2), 18, u(11), NULL, 1), (u(2), u(9), 18, u(12), u(2), 1), (u(3), u(2), 18, u(15), NULL, 1),
            (u(4), u(8), 18, u(12), NULL, 1), (u(5), u(2), 18, u(19), NULL, 1), (u(6), u(2), 6, u(11), NULL, 1);
        -- The case of these is not opened yet; and an event that is no report.
        INSERT INTO outbox (topic, key, data)
            SELECT 'engagement.report.created', id, jsonb_build_object('report_id', id, 'subject_type', subject_type)
            FROM reports WHERE id IN (u(1), u(2), u(6));
        INSERT INTO outbox (topic, key, data)
            VALUES ('admin.content.removed', u(11), jsonb_build_object('subject_type', 18, 'subject_id', u(11)));";
    let since = since.replace("u(", "pg_temp.u(");
    sqlx::raw_sql(sqlx::AssertSqlSafe(since)).execute(&mut conn).await.unwrap();
    for sql in [PUT_RIGHT, RECEIVED] {
        sqlx::raw_sql(sql).execute(&mut conn).await.unwrap();
    }
    let mut read =
        async |sql: &'static str| -> Vec<String> { sqlx::query_scalar(sql).fetch_all(&mut conn).await.unwrap() };

    let erased = read("SELECT concat_ws(' ', pg_temp.n(sender_id), pg_temp.n(recipient_id)) FROM ask_moderated WHERE item_id = pg_temp.u(23)").await;
    assert_eq!(erased, ["- 2"]);
    let cases = read(
        "SELECT concat_ws(' ', pg_temp.n(id), subject_type, pg_temp.n(subject_owner_id), owner_hidden)
         FROM moderation_cases ORDER BY id",
    )
    .await;
    assert_eq!(
        cases,
        [
            "111 35 1 t",
            "112 18 2 f",
            "119 18 2 f",
            "120 18 2 f",
            // Who sent it is erased.
            "121 35 - f",
            // Decided as it was.
            "124 35 2 t",
            // Something else that hides its author.
            "130 6 1 t",
        ]
    );
    let actions = read("SELECT concat_ws(' ', pg_temp.n(id), subject_type) FROM moderation_actions ORDER BY id").await;
    assert_eq!(actions, ["211 35", "212 18", "213 35", "214 18", "217 35", "219 18", "220 18", "222 35", "314 18"]);
    let log = read(
        "SELECT DISTINCT concat_ws(' ', target_type, split_part(target_id, ':', 1), target_hidden, subject_type)
         FROM admin_audit_log WHERE target_type = 'subject' OR (target_hidden AND subject_id IS NOT NULL AND subject_type <> 35)",
    )
    .await;
    assert_eq!(
        log.iter().collect::<std::collections::BTreeSet<_>>(),
        [&"subject 18 f".to_owned(), &"subject 35 t 35".to_owned()].into()
    );
    let takedowns =
        read("SELECT concat_ws(' ', pg_temp.n(action_id), subject_type) FROM content_takedowns ORDER BY action_id")
            .await;
    assert_eq!(takedowns, ["212 18", "213 35"]);
    let reports = read("SELECT concat_ws(' ', pg_temp.n(id), subject_type) FROM reports ORDER BY id").await;
    // The fourth is somebody else's of an answer whose author is erased.
    assert_eq!(reports, ["1 35", "2 18", "3 35", "4 18", "5 18", "6 6"]);
    let waiting =
        read("SELECT concat_ws(' ', topic, pg_temp.n(key), data ->> 'subject_type') FROM outbox ORDER BY 1").await;
    assert_eq!(
        waiting,
        [
            "admin.content.removed 11 18",
            "engagement.report.created 1 35",
            "engagement.report.created 2 18",
            "engagement.report.created 6 6",
        ]
    );
}
