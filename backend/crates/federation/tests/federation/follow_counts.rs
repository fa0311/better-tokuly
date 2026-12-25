//! The stored numbers of followers elsewhere and of accounts followed there against the follows themselves.
use crate::common;

use common::*;
use rand::{RngExt, SeedableRng, rngs::StdRng};
use sqlx::PgConnection;
use uuid::Uuid;

type Counts = Vec<(i64, i64, i64)>;

/// Of each of `ids`: what is stored, and what counting gives (followers that did not move, followed, asked).
async fn stored_and_counted(conn: &mut PgConnection, ids: &[Uuid]) -> (Counts, Counts) {
    let mut both = Vec::new();
    for sql in [
        "SELECT COALESCE(followers, 0), COALESCE(following, 0), COALESCE(following_pending, 0)
         FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, n) LEFT JOIN federation_follow_counts ON user_id = id ORDER BY n",
        "SELECT (SELECT count(*) FROM federation_followers f JOIN federation_remote_actors a ON a.uri = f.actor_uri
                 WHERE f.user_id = owner AND a.moved_at IS NULL),
                (SELECT count(*) FROM federation_following WHERE user_id = owner AND state = 'accepted'),
                (SELECT count(*) FROM federation_following WHERE user_id = owner AND state = 'pending')
         FROM unnest($1::uuid[]) WITH ORDINALITY AS o(owner, n) ORDER BY n",
    ] {
        both.push(sqlx::query_as(sql).bind(ids).fetch_all(&mut *conn).await.unwrap());
    }
    let counted = both.pop().unwrap();
    (both.pop().unwrap(), counted)
}

/// Accounts elsewhere, none of which moved.
async fn actors(conn: &mut PgConnection, count: i32) -> Vec<String> {
    let host = format!("n{}.example", Uuid::now_v7().simple());
    sqlx::query_scalar(
        "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem)
         SELECT 'https://' || $1 || '/' || n, $1, 'https://' || $1 || '/inbox', 'https://' || $1 || '/' || n || '#key', ''
         FROM generate_series(1, $2) AS n RETURNING uri",
    )
    .bind(host)
    .bind(count)
    .fetch_all(conn)
    .await
    .unwrap()
}

const CHANGES: [&str; 11] = [
    "INSERT INTO federation_followers (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)
     ON CONFLICT (user_id, actor_uri) DO UPDATE SET follow_id = EXCLUDED.follow_id",
    "INSERT INTO federation_followers (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)
     ON CONFLICT (user_id, actor_uri) DO UPDATE SET follow_id = EXCLUDED.follow_id",
    "INSERT INTO federation_following (user_id, actor_uri, follow_id) VALUES ($1, $2, $1::text || $2) ON CONFLICT DO NOTHING",
    "UPDATE federation_following SET state = 'accepted' WHERE actor_uri = $2 AND $1::uuid IS NOT NULL",
    "DELETE FROM federation_followers WHERE user_id = $1 AND actor_uri = $2",
    "DELETE FROM federation_following WHERE user_id = $1 AND actor_uri = $2",
    "UPDATE federation_remote_actors SET moved_at = COALESCE(moved_at, now()) WHERE uri = $2 AND $1::uuid IS NOT NULL",
    "UPDATE federation_remote_actors SET moved_at = NULL WHERE uri = $2 AND $1::uuid IS NOT NULL",
    "UPDATE federation_remote_actors SET suspended_there_at = now() WHERE uri = $2 AND $1::uuid IS NOT NULL",
    "DELETE FROM federation_followers WHERE actor_uri = $2 AND $1::uuid IS NOT NULL",
    // An account elsewhere that is gone, and one that is there again.
    "WITH gone AS (DELETE FROM federation_remote_actors WHERE uri = $2 AND $1::uuid IS NOT NULL RETURNING host)
     SELECT 1 FROM gone",
];

const BACK: &str = "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem, moved_at)
     VALUES ($2, 'back.example', $2, $2, '', CASE WHEN $1::uuid IS NULL THEN now() END) ON CONFLICT DO NOTHING";

/// Several at once change the same follows and accounts: nobody waits for ever, and the numbers are exact.
#[tokio::test]
async fn the_numbers_are_those_of_the_follows_after_changes_at_once() {
    let ctx = start().await;
    let mut ids = Vec::new();
    for n in 0..4 {
        ids.push(ctx.app.user(&format!("fc{n}")).await.id);
    }
    let db = &ctx.app.core.db;
    let uris = actors(&mut db.acquire().await.unwrap(), 6).await;
    let work = async |seed: u64| {
        let mut rng = StdRng::seed_from_u64(seed);
        for _ in 0..150 {
            let (id, uri) = (ids[rng.random_range(0..ids.len())], &uris[rng.random_range(0..uris.len())]);
            let change = CHANGES[rng.random_range(0..CHANGES.len())];
            for sql in [BACK, change] {
                match sqlx::query(sql).bind(id).bind(uri).execute(db).await {
                    // The account was deleted between the two.
                    Err(sqlx::Error::Database(e)) if e.is_foreign_key_violation() => {}
                    done => drop(done.unwrap()),
                }
            }
        }
    };
    tokio::join!(work(1), work(2), work(3), work(4));
    let (stored, counted) = stored_and_counted(&mut db.acquire().await.unwrap(), &ids).await;
    assert_eq!(stored, counted);
}

/// What the migration counts for the follows from before it.
#[tokio::test]
async fn the_migration_counts_what_is_there() {
    let ctx = start().await;
    let yui = ctx.app.user("yui").await.id;
    // Rolled back: the database is other tests' too.
    let mut tx = alone_with(
        &ctx.app.core.db,
        "federation_remote_actors, federation_followers, federation_following, federation_follow_counts",
    )
    .await;
    sqlx::raw_sql(
        "DROP TRIGGER federation_followers_moved ON federation_followers;
         DROP TRIGGER federation_followers_added ON federation_followers;
         DROP TRIGGER federation_followers_changed ON federation_followers;
         DROP TRIGGER federation_followers_gone ON federation_followers;
         DROP TRIGGER federation_following_added ON federation_following;
         DROP TRIGGER federation_following_changed ON federation_following;
         DROP TRIGGER federation_following_gone ON federation_following;
         DROP TRIGGER federation_remote_actors_moved ON federation_remote_actors;
         DROP FUNCTION federation_follower_moved, federation_actor_moved, federation_followers_count,
                       federation_following_count, federation_follow_counts_add;
         DELETE FROM federation_follow_counts; UPDATE federation_followers SET moved = false",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let uris = actors(&mut tx, 5).await;
    for (n, uri) in uris.iter().enumerate() {
        for sql in [
            "INSERT INTO federation_followers (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)",
            "INSERT INTO federation_following (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)",
        ] {
            sqlx::query(sql).bind(yui).bind(uri).execute(&mut *tx).await.unwrap();
        }
        let sql = match n {
            0 => "UPDATE federation_remote_actors SET moved_at = now() WHERE uri = $1",
            1 | 2 => "UPDATE federation_following SET state = 'accepted' WHERE actor_uri = $1",
            _ => continue,
        };
        sqlx::query(sql).bind(uri).execute(&mut *tx).await.unwrap();
    }
    sqlx::raw_sql(include_str!("../../../../migrations/2621_federation_follow_counts_kept.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let (stored, counted) = stored_and_counted(&mut tx, &[yui]).await;
    assert_eq!(stored, counted);
    assert_eq!(stored, [(4, 2, 3)]);
    tx.rollback().await.unwrap();
}
