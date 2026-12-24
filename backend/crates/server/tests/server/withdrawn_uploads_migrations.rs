//! Migrations 0415, 1006, 1803, 2305 and 2510 tell media what was deleted
//! before deleting took it off its public address. They run here on temporary
//! tables of the same names, which come first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

#[tokio::test]
async fn only_what_is_deleted_and_still_kept_is_marked() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    // Of each kind, 1 is there and what is above it is gone in some way.
    sqlx::raw_sql(
        "CREATE TEMP TABLE media_asset_holders (holder text PRIMARY KEY, keeps boolean NOT NULL DEFAULT false,
                                                 asset_id uuid DEFAULT gen_random_uuid());
         CREATE TEMP TABLE shorts (id int, status int);
         INSERT INTO shorts VALUES (1, 3), (2, 4);
         CREATE TEMP TABLE ask_questions (id int, removed_by smallint);
         INSERT INTO ask_questions VALUES (1, NULL), (2, 2), (3, 1);
         CREATE TEMP TABLE communities (id int, deleted_at timestamptz, purged_at timestamptz);
         INSERT INTO communities VALUES (1, NULL, NULL), (2, now(), NULL);
         CREATE TEMP TABLE community_threads (id int, community_id int, deleted_at timestamptz, purged_at timestamptz,
                                              asset_ids uuid[] DEFAULT ARRAY[gen_random_uuid()]);
         INSERT INTO community_threads VALUES (1, 1, NULL), (2, 1, now()), (3, 2, NULL);
         CREATE TEMP TABLE community_replies (id int, thread_id int, community_id int, deleted_at timestamptz,
                                              purged_at timestamptz, asset_ids uuid[] DEFAULT ARRAY[gen_random_uuid()]);
         INSERT INTO community_replies VALUES (1, 1, 1, NULL), (2, 1, 1, now()), (3, 2, 1, NULL), (4, 3, 2, NULL);
         CREATE TEMP TABLE community_events (id int, community_id int, deleted_at timestamptz, purged_at timestamptz,
                                             cover_asset_id uuid DEFAULT gen_random_uuid());
         INSERT INTO community_events VALUES (1, 1, NULL), (2, 1, now()), (3, 2, NULL);
         CREATE TEMP TABLE moments (id int, deleted_at timestamptz);
         INSERT INTO moments VALUES (1, NULL), (2, now());
         CREATE TEMP TABLE moment_reactions (id int, moment_id int, removed_at timestamptz,
                                             asset_id uuid DEFAULT gen_random_uuid());
         INSERT INTO moment_reactions VALUES (1, 1, NULL), (2, 1, now()), (3, 2, NULL);
         CREATE TEMP TABLE moment_vlogs (id int, deleted_at timestamptz);
         INSERT INTO moment_vlogs VALUES (1, NULL), (2, now());
         INSERT INTO media_asset_holders
             SELECT kind || n, kind = 'video:retired:'
             FROM generate_series(1, 4) AS n,
                  unnest(ARRAY['shorts:short:', 'ask:question:', 'community:icon:', 'community:banner:',
                               'community:thread:', 'community:reply:', 'community:event:', 'moments:moment:',
                               'moments:reaction:', 'moments:vlog:', 'video:retired:', 'notes:note:']) AS kind;",
    )
    .execute(&mut conn)
    .await
    .unwrap();

    for migration in [
        include_str!("../../../../migrations/0415_media_withdraw_kept.sql"),
        include_str!("../../../../migrations/1006_shorts_withdrawn_uploads.sql"),
        include_str!("../../../../migrations/1803_ask_withdrawn_uploads.sql"),
        include_str!("../../../../migrations/2305_community_withdrawn_uploads.sql"),
        include_str!("../../../../migrations/2510_moments_withdrawn_uploads.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&mut conn).await.unwrap();
    }

    let marked: Vec<String> =
        sqlx::query_scalar(r#"SELECT holder FROM media_asset_holders WHERE keeps ORDER BY holder COLLATE "C""#)
            .fetch_all(&mut conn)
            .await
            .unwrap();
    // `ask:question:3` is not: its asker still sees it, and is not told that the box owner removed it.
    let expected = [
        "ask:question:2",
        "community:banner:2",
        "community:event:2",
        "community:event:3",
        "community:icon:2",
        "community:reply:2",
        "community:reply:3",
        "community:reply:4",
        "community:thread:2",
        "community:thread:3",
        "moments:moment:2",
        "moments:reaction:2",
        "moments:reaction:3",
        "moments:vlog:2",
        "shorts:short:2",
    ];
    assert_eq!(marked, expected);
    let queued: i64 =
        sqlx::query_scalar("SELECT count(*) FROM graphile_worker._private_jobs WHERE key = 'media.withdraw_kept:pass'")
            .fetch_one(&mut conn)
            .await
            .unwrap();
    assert_eq!(queued, 1, "the pass that takes them off their addresses");
}
