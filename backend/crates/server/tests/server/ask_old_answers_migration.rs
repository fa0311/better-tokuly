//! Migration 1816: a question that was answered again, or waits for another
//! answer, loses what was given to the answer before; one answered once keeps
//! everything.
use serde_json::{Value, json};
use tokuly_testkit::TestApp;

const MIGRATION: &str = include_str!("../../../../migrations/1816_ask_old_answers_gone.sql");

/// `u(1x)` are questions: 11 answered again an hour ago, 12 waits, 13 answered once.
/// Two hours ago each got a like, an emoji, a comment with a picture (`u(2x)`), a reply below it and a save; a minute
/// ago a like and a reply below the old comment, and the answered ones a comment (`u(4x)`).
const BEFORE: &str = "
    CREATE FUNCTION pg_temp.u(n integer) RETURNS uuid LANGUAGE sql AS
        $$ SELECT ('0190a1b2-0000-7000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
    INSERT INTO ask_questions (id, owner_id, text, delivered_at, folder, answered_at, answer_audience, like_count, comment_count)
    VALUES (pg_temp.u(11), OWNER, '', now(), 2, now() - interval '1 hour', 1, 2, 4),
           (pg_temp.u(12), OWNER, '', now(), 1, NULL, 0, 2, 3),
           (pg_temp.u(13), OWNER, '', now(), 2, now() - interval '3 hours', 1, 2, 4);
    INSERT INTO bookmark_collections (id, user_id, name, name_key, is_default, item_count)
        VALUES (pg_temp.u(1), OLD, 'saved', 'saved', true, 3);
    INSERT INTO media_assets (id, owner_id, kind, purpose, status, original_key, holder_count)
        SELECT pg_temp.u(30 + n), OLD, 1, 1, 3, 'x', 1 FROM generate_series(1, 3) n;
    INSERT INTO media_asset_holders (asset_id, holder)
        SELECT pg_temp.u(30 + n), 'engagement:comment:' || pg_temp.u(20 + n) FROM generate_series(1, 3) n;
    INSERT INTO comments (id, subject_type, subject_id, subject_owner_id, parent_id, author_id, text, image_asset_id, created_at)
        SELECT pg_temp.u(20 + n), 18, pg_temp.u(10 + n), OWNER, NULL::uuid, OLD, '', pg_temp.u(30 + n), now() - interval '2 hours'
        FROM generate_series(1, 3) n
        UNION ALL
        SELECT pg_temp.u(50 + n), 18, pg_temp.u(10 + n), OWNER, pg_temp.u(20 + n), NEW, 'reply', NULL, now() - interval '2 hours'
        FROM generate_series(1, 3) n
        UNION ALL
        SELECT pg_temp.u(60 + n), 18, pg_temp.u(10 + n), OWNER, pg_temp.u(20 + n), NEW, 'late', NULL, now() - interval '1 minute'
        FROM generate_series(1, 3) n
        UNION ALL
        SELECT pg_temp.u(40 + n), 18, pg_temp.u(10 + n), OWNER, NULL, NEW, 'new', NULL, now() - interval '1 minute'
        FROM unnest(ARRAY[1, 3]) n;
    INSERT INTO reactions (user_id, subject_type, subject_id, kind, emoji, created_at)
        SELECT OLD, 18, pg_temp.u(10 + n), 1, '', now() - interval '2 hours' FROM generate_series(1, 3) n
        UNION ALL
        SELECT OLD, 18, pg_temp.u(10 + n), 3, '🎉', now() - interval '2 hours' FROM generate_series(1, 3) n
        UNION ALL
        SELECT NEW, 18, pg_temp.u(10 + n), 1, '', now() - interval '1 minute' FROM generate_series(1, 3) n
        UNION ALL
        SELECT NEW, 10, pg_temp.u(20 + n), 1, '', now() - interval '1 minute' FROM generate_series(1, 3) n;
    INSERT INTO reaction_emoji_counts SELECT 18, pg_temp.u(10 + n), '🎉', 1 FROM generate_series(1, 3) n;
    INSERT INTO bookmarks SELECT pg_temp.u(1), OLD, 18, pg_temp.u(10 + n), now() - interval '2 hours' FROM generate_series(1, 3) n;
    INSERT INTO share_counts SELECT 18, pg_temp.u(10 + n), 1, 5 FROM generate_series(1, 3) n;
    INSERT INTO subject_stats (subject_type, subject_id, owner_id, like_count, emoji_count, comment_count, bookmark_count, share_count)
        SELECT 18, pg_temp.u(10 + n), OWNER, 2, 1, CASE n WHEN 2 THEN 3 ELSE 4 END, 1, 5 FROM generate_series(1, 3) n
        UNION ALL
        SELECT 10, pg_temp.u(20 + n), OLD, 1, 0, 0, 0, 0 FROM generate_series(1, 3) n;
";

const AFTER: &str = "
    SELECT jsonb_agg(jsonb_build_object(
        'ask', jsonb_build_array(q.like_count, q.comment_count),
        'stats', jsonb_build_array(s.like_count, s.emoji_count, s.comment_count, s.bookmark_count, s.share_count),
        'comments', (SELECT count(*) FROM comments c WHERE c.subject_id = q.id),
        'reactions', (SELECT count(*) FROM reactions r WHERE r.subject_id = q.id),
        'emoji', (SELECT count(*) FROM reaction_emoji_counts e WHERE e.subject_id = q.id),
        'reportable', (SELECT count(*) FROM comment_removed_texts t WHERE t.subject_id = q.id AND t.was_public),
        'comment_likes', (SELECT count(*) FROM reactions r WHERE r.subject_type = 10 AND right(r.subject_id::text, 1) = right(q.id::text, 1)),
        'picture_held', (SELECT a.holder_count FROM media_assets a WHERE right(a.id::text, 2) = '3' || right(q.id::text, 1)
                                                                    AND a.id::text LIKE '0190a1b2-0000-7000-8000-%')
    ) ORDER BY q.id)
    FROM ask_questions q JOIN subject_stats s ON s.subject_type = 18 AND s.subject_id = q.id";

#[tokio::test]
async fn what_an_answer_taken_back_was_given_goes_and_the_rest_stays() {
    let app = TestApp::start(&["0001", "0100", "0200", "0300", "0400", "1100", "1600", "1800"], |_, _, r| r).await;
    let (owner, old, new) = (app.user("owner").await, app.user("old").await, app.user("new").await);
    let named = |id: uuid::Uuid| format!("'{id}'::uuid");
    let before =
        BEFORE.replace("OWNER", &named(owner.id)).replace("OLD", &named(old.id)).replace("NEW", &named(new.id));
    let mut conn = app.core.db.acquire().await.unwrap();
    sqlx::raw_sql(sqlx::AssertSqlSafe(before)).execute(&mut *conn).await.unwrap();
    // The second time there is nothing left to take.
    for _ in 0..2 {
        sqlx::raw_sql(MIGRATION).execute(&mut *conn).await.unwrap();
        let after: Value = sqlx::query_scalar(AFTER).fetch_one(&mut *conn).await.unwrap();
        assert_eq!(
            after,
            json!([
                { "ask": [1, 1], "stats": [1, 0, 1, 0, 0], "comments": 1, "reactions": 1, "emoji": 0, "reportable": 3,
                  "comment_likes": 0, "picture_held": 0 },
                { "ask": [0, 0], "stats": [0, 0, 0, 0, 0], "comments": 0, "reactions": 0, "emoji": 0, "reportable": 3,
                  "comment_likes": 0, "picture_held": 0 },
                { "ask": [2, 4], "stats": [2, 1, 4, 1, 5], "comments": 4, "reactions": 3, "emoji": 1, "reportable": 0,
                  "comment_likes": 1, "picture_held": 1 },
            ])
        );
        let saved: i32 = sqlx::query_scalar("SELECT item_count FROM bookmark_collections WHERE user_id = $1")
            .bind(old.id)
            .fetch_one(&mut *conn)
            .await
            .unwrap();
        assert_eq!(saved, 1);
    }
}
