//! The stored numbers of other servers against the rows they count.
use crate::common;

use common::*;
use rand::{RngExt, SeedableRng, rngs::StdRng};
use sqlx::PgConnection;
use uuid::Uuid;

type Numbers = (i64, i64, i64, i64);

/// Of `host`: what is stored, and what counting gives (the query the staff's list had).
async fn stored_and_counted(conn: &mut PgConnection, host: &str) -> (Numbers, Numbers) {
    let mut both = Vec::new();
    for sql in [
        "SELECT COALESCE(sum(accounts), 0)::bigint, COALESCE(sum(followers), 0)::bigint,
                COALESCE(sum(following), 0)::bigint, COALESCE(sum(interactions), 0)::bigint
         FROM federation_instance_counts WHERE host = $1",
        "SELECT (SELECT count(*) FROM federation_remote_actors WHERE host = $1),
                (SELECT count(*) FROM federation_followers f JOIN federation_remote_actors a ON a.uri = f.actor_uri
                 WHERE a.host = $1 AND a.moved_at IS NULL),
                (SELECT count(*) FROM federation_following f JOIN federation_remote_actors a ON a.uri = f.actor_uri
                 WHERE a.host = $1),
                (SELECT count(*) FROM federation_interactions x JOIN federation_remote_actors a ON a.uri = x.actor_uri
                 WHERE a.host = $1)",
    ] {
        both.push(sqlx::query_as(sql).bind(host).fetch_one(&mut *conn).await.unwrap());
    }
    (both[0], both[1])
}

/// `$1` an account here, `$2` a server, `$3` an account there.
const CHANGES: [&str; 13] = [
    "INSERT INTO federation_followers (user_id, actor_uri, follow_id)
     SELECT $1, uri, uri FROM federation_remote_actors WHERE uri = $3 AND host = $2
     ON CONFLICT (user_id, actor_uri) DO UPDATE SET follow_id = EXCLUDED.follow_id",
    "INSERT INTO federation_followers (user_id, actor_uri, follow_id)
     SELECT $1, uri, uri FROM federation_remote_actors WHERE host = $2 AND $3 <> '' ORDER BY uri ON CONFLICT DO NOTHING",
    "INSERT INTO federation_following (user_id, actor_uri, follow_id)
     SELECT $1, uri, $1::text || uri FROM federation_remote_actors WHERE uri = $3 AND host = $2 ON CONFLICT DO NOTHING",
    "INSERT INTO federation_interactions (kind, user_id, actor_uri, activity_id)
     SELECT 'mention', $1, uri, gen_random_uuid()::text FROM federation_remote_actors WHERE uri = $3 AND host = $2",
    "INSERT INTO federation_interactions (kind, user_id, actor_uri, activity_id)
     SELECT 'mention', $1, uri, gen_random_uuid()::text FROM federation_remote_actors WHERE host = $2 AND $3 <> '' ORDER BY uri",
    "UPDATE federation_following SET state = 'accepted' WHERE actor_uri = $3 AND $1 IS NOT NULL AND $2 <> ''",
    "DELETE FROM federation_followers WHERE user_id = $1 AND actor_uri = $3 AND $2 <> ''",
    "DELETE FROM federation_following WHERE user_id = $1 AND actor_uri = $3 AND $2 <> ''",
    "DELETE FROM federation_interactions WHERE user_id = $1 AND actor_uri = $3 AND $2 <> ''",
    "UPDATE federation_remote_actors SET moved_at = COALESCE(moved_at, now()) WHERE uri = $3 AND $1 IS NOT NULL AND $2 <> ''",
    "UPDATE federation_remote_actors SET moved_at = NULL WHERE uri = $3 AND $1 IS NOT NULL AND $2 <> ''",
    // Its account is gone, with all that hangs on it.
    "DELETE FROM federation_remote_actors WHERE uri = $3 AND $1 IS NOT NULL AND $2 <> ''",
    "DELETE FROM federation_remote_actors WHERE uri = $3 AND $1 IS NOT NULL AND $2 <> ''",
];

const THERE: &str = "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem)
     SELECT $3, $2, $3, $3, '' WHERE $1::uuid IS NOT NULL ON CONFLICT (uri) DO UPDATE SET fetched_at = now()";

fn host() -> String {
    format!("n{}.example", Uuid::now_v7().simple())
}

/// Several at once change what two servers have, while their rows are folded and an account here is erased.
#[tokio::test]
async fn the_numbers_of_a_server_are_those_of_its_rows_after_changes_at_once() {
    let ctx = start().await;
    let hosts = [host(), host()];
    let mut ids = Vec::new();
    for n in 0..4 {
        ids.push(ctx.app.user(&format!("ic{n}")).await.id);
    }
    let db = &ctx.app.core.db;
    let work = async |seed: u64| {
        let mut rng = StdRng::seed_from_u64(seed);
        for _ in 0..150 {
            let id = ids[rng.random_range(0..ids.len())];
            let host = &hosts[rng.random_range(0..2)];
            let uri = format!("https://{host}/{}", rng.random_range(0..4));
            for sql in [THERE, CHANGES[rng.random_range(0..CHANGES.len())]] {
                match sqlx::query(sql).bind(id).bind(host).bind(&uri).execute(db).await {
                    // Deleted between the two, or two changes that take the same accounts in another order.
                    Err(sqlx::Error::Database(e))
                        if e.is_foreign_key_violation() || e.code().as_deref() == Some("40P01") => {}
                    done => drop(done.unwrap()),
                }
            }
        }
    };
    let fold = async || {
        for _ in 0..40 {
            ctx.fed.fold_counts().await.unwrap();
            tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        }
    };
    tokio::join!(work(1), work(2), work(3), work(4), fold(), fold());
    let mut conn = db.acquire().await.unwrap();
    for host in &hosts {
        let (stored, counted) = stored_and_counted(&mut conn, host).await;
        assert_eq!(stored, counted);
        assert!(counted.0 > 0 && counted.3 > 0, "{counted:?}");
    }
    sqlx::query("DELETE FROM users WHERE id = $1").bind(ids[0]).execute(&mut *conn).await.unwrap();
    ctx.fed.fold_counts().await.unwrap();
    for host in &hosts {
        let (stored, counted) = stored_and_counted(&mut conn, host).await;
        assert_eq!(stored, counted);
        let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_instance_counts WHERE host = $1")
            .bind(host)
            .fetch_one(&mut *conn)
            .await
            .unwrap();
        assert_eq!(rows, 1);
        // All of its accounts go in one statement.
        sqlx::query("DELETE FROM federation_remote_actors WHERE host = $1")
            .bind(host)
            .execute(&mut *conn)
            .await
            .unwrap();
        assert_eq!(stored_and_counted(&mut conn, host).await, ((0, 0, 0, 0), (0, 0, 0, 0)));
    }
}

/// What the migration counts for the rows from before it.
#[tokio::test]
async fn the_migration_counts_what_a_server_has() {
    let ctx = start().await;
    let yui = ctx.app.user("yui").await.id;
    // Rolled back: the database is other tests' too.
    let mut tx = alone_with(
        &ctx.app.core.db,
        "federation_remote_actors, federation_followers, federation_following, federation_interactions, \
                  federation_follow_counts, federation_instance_counts",
    )
    .await;
    sqlx::raw_sql(
        "DROP FUNCTION federation_instance_accounts_count, federation_actor_going, federation_instance_followers_count,
                       federation_instance_following_count, federation_instance_interactions_count CASCADE;
         DELETE FROM federation_instance_counts",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let (busy, quiet) = (host(), host());
    for (host, n) in [(&busy, 0), (&busy, 1), (&busy, 2), (&quiet, 0)] {
        let uri = format!("https://{host}/{n}");
        let changes: &[usize] = match (host == &busy, n) {
            (true, 0) => &[0, 2, 3, 3],
            (true, 1) => &[0, 3, 9],
            _ => &[],
        };
        for sql in std::iter::once(THERE).chain(changes.iter().map(|at| CHANGES[*at])) {
            sqlx::query(sql).bind(yui).bind(host).bind(&uri).execute(&mut *tx).await.unwrap();
        }
    }
    sqlx::raw_sql(include_str!("../../../../migrations/2623_federation_instance_counts_kept.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    for (host, expected) in [(&busy, (3, 1, 1, 3)), (&quiet, (1, 0, 0, 0))] {
        assert_eq!(stored_and_counted(&mut tx, host).await, (expected, expected));
    }
    tx.rollback().await.unwrap();
}
