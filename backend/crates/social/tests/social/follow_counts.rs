//! The stored numbers of followers and following against the follows
//! themselves, however accounts were suspended, restored and deleted meanwhile
//! and in whatever order that was told.
use crate::common;

use common::*;
use rand::{RngExt, SeedableRng, rngs::StdRng, seq::SliceRandom};
use sqlx::PgConnection;
use tokuly_core::events::Event;
use tokuly_proto::social::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// Of each of `ids`: what is stored, and what counting the follows of active accounts gives (followers, following).
async fn stored_and_counted(conn: &mut PgConnection, ids: &[Uuid]) -> (Vec<(i64, i64)>, Vec<(i64, i64)>) {
    let rows: Vec<(i64, i64, i64, i64)> = sqlx::query_as(
        "SELECT COALESCE(c.followers, 0), COALESCE(c.following, 0),
                (SELECT count(*) FROM follows f JOIN users u ON u.id = f.follower_id
                 WHERE f.followee_id = o.id AND u.deleted_at IS NULL AND u.banned_at IS NULL),
                (SELECT count(*) FROM follows f JOIN users u ON u.id = f.followee_id
                 WHERE f.follower_id = o.id AND u.deleted_at IS NULL AND u.banned_at IS NULL)
         FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, n) LEFT JOIN follow_counts c ON c.user_id = o.id ORDER BY o.n",
    )
    .bind(ids)
    .fetch_all(conn)
    .await
    .unwrap();
    rows.into_iter().map(|(a, b, c, d)| ((a, b), (c, d))).unzip()
}

async fn assert_exact(ctx: &Ctx, ids: &[Uuid], when: &str) {
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let (stored, counted) = stored_and_counted(&mut conn, ids).await;
    assert_eq!(stored, counted, "{when}");
}

async fn write(ctx: &Ctx, sql: &'static str, user_id: Uuid) {
    sqlx::query(sql).bind(user_id).execute(&ctx.app.core.db).await.unwrap();
}

/// Tells social of `user_id` as the relay would, and does the job that starts.
async fn tell(ctx: &Ctx, topic: &str, user_id: Uuid) {
    let event = Event {
        id: Uuid::now_v7(),
        topic: topic.into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": user_id }),
    };
    ctx.social.handle_event(&event).await.unwrap();
    if topic != "identity.user.deleted" {
        const KIND: tokuly_core::jobs::JobKind = tokuly_core::jobs::JobKind::worker("social.follow_states");
        assert!(ctx.app.job_waits(KIND, user_id).await, "{topic} starts the job");
        ctx.social.settle_follows_of(user_id).await.unwrap();
    }
}

const BAN: &str = "UPDATE users SET banned_at = now() WHERE id = $1 AND deleted_at IS NULL";
const UNBAN: &str = "UPDATE users SET banned_at = NULL WHERE id = $1 AND deleted_at IS NULL";
const DELETE: &str = "UPDATE users SET deleted_at = now() WHERE id = $1";

async fn shown(ctx: &Ctx, viewer: &TestUser, owner: &TestUser) -> (i32, i32) {
    let request = GetFollowSummaryRequest { user_id: owner.id.to_string(), ..Default::default() };
    let response: GetFollowSummaryResponse = ctx.follows("GetFollowSummary", viewer, &request).await.unwrap();
    let summary = response.summary.into_option().unwrap();
    (summary.follower_count, summary.following_count)
}

/// Follows, their ends, suspensions, restorations and deletions at random, told shuffled, late and repeated.
#[tokio::test]
async fn the_numbers_are_those_of_the_follows_whatever_order_things_are_told_in() {
    let ctx = start().await;
    for seed in 0..6_u64 {
        let mut rng = StdRng::seed_from_u64(seed);
        let mut people = Vec::new();
        for n in 0..8 {
            people.push(ctx.app.user(&format!("p{n}")).await);
        }
        let ids: Vec<Uuid> = people.iter().map(|person| person.id).collect();
        let mut gone = vec![false; people.len()];
        let mut untold: Vec<(&str, Uuid)> = Vec::new();
        let mut told: Vec<(&str, Uuid)> = Vec::new();
        for _ in 0..90 {
            let (a, b) = (rng.random_range(0..people.len()), rng.random_range(0..people.len()));
            let (one, other) = (&people[a], &people[b]);
            match rng.random_range(0..100) {
                0..45 if a != b => {
                    // Written as an accepted follow is, also for accounts that may not follow just now: the moment
                    // between the check and the write.
                    sqlx::query(
                        "INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
                    )
                    .bind(one.id)
                    .bind(other.id)
                    .execute(&ctx.app.core.db)
                    .await
                    .unwrap();
                }
                45..55 if a != b => {
                    sqlx::query("DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2")
                        .bind(one.id)
                        .bind(other.id)
                        .execute(&ctx.app.core.db)
                        .await
                        .unwrap();
                }
                55..67 => {
                    write(&ctx, BAN, one.id).await;
                    untold.push(("identity.user.banned", one.id));
                }
                67..77 => {
                    write(&ctx, UNBAN, one.id).await;
                    untold.push(("identity.user.unbanned", one.id));
                }
                77..79 if !gone[a] => {
                    gone[a] = true;
                    write(&ctx, DELETE, one.id).await;
                    untold.push(("identity.user.deleted", one.id));
                }
                79..100 => {
                    untold.shuffle(&mut rng);
                    if let Some((topic, id)) = untold.pop() {
                        tell(&ctx, topic, id).await;
                        told.push((topic, id));
                    }
                }
                _ => {}
            }
        }
        // The rest, with what was told before once more.
        untold.extend(told);
        untold.shuffle(&mut rng);
        for (topic, id) in untold {
            tell(&ctx, topic, id).await;
        }
        assert_exact(&ctx, &ids, &format!("seed {seed}")).await;
    }
}

/// Everything that writes a follow through the API, at once with suspensions that are told while it runs.
#[tokio::test]
async fn follows_blocks_and_suspensions_at_once_leave_exact_numbers() {
    let ctx = start().await;
    let mut people = Vec::new();
    for n in 0..8 {
        people.push(ctx.app.user(&format!("q{n}")).await);
    }
    let ids: Vec<Uuid> = people.iter().map(|person| person.id).collect();
    let follow_all = async |person: &TestUser| {
        for other in &people {
            let request = FollowRequest {
                target: Some(follow_request::Target::UserId(other.id.to_string())),
                ..Default::default()
            };
            let _: Result<FollowResponse, _> = ctx.follows("Follow", person, &request).await;
        }
    };
    let leave = async |person: &TestUser, other: &TestUser| {
        let request = UnfollowRequest { user_id: other.id.to_string(), ..Default::default() };
        let _: Result<UnfollowResponse, _> = ctx.follows("Unfollow", person, &request).await;
        let request = RemoveFollowerRequest { user_id: other.id.to_string(), ..Default::default() };
        let _: Result<RemoveFollowerResponse, _> = ctx.follows("RemoveFollower", person, &request).await;
    };
    let suspend = async |person: &TestUser| {
        for sql in [BAN, UNBAN, BAN] {
            write(&ctx, sql, person.id).await;
            // Told twice at once, as when a second worker takes over.
            let (one, two) =
                tokio::join!(ctx.social.settle_follows_of(person.id), ctx.social.settle_follows_of(person.id));
            one.and(two).unwrap();
        }
    };
    tokio::join!(
        futures::future::join_all(people.iter().map(follow_all)),
        futures::future::join_all((0..8).map(|n| leave(&people[n], &people[(n + 1) % 8]))),
        ctx.block(&people[2], &people[3]),
        suspend(&people[0]),
        suspend(&people[1]),
    );
    assert_exact(&ctx, &ids, "at once").await;

    // What is seen: people[5] blocked two of the followers of people[4], who hears nothing of it.
    for follower in [2, 3, 5, 6, 7] {
        ctx.follow(&people[follower], &people[4]).await;
        ctx.follow(&people[4], &people[follower]).await;
    }
    assert_eq!(shown(&ctx, &people[4], &people[4]).await, (5, 5));
    ctx.block(&people[5], &people[2]).await;
    ctx.block(&people[7], &people[5]).await;
    assert_eq!(shown(&ctx, &people[5], &people[4]).await, (3, 3), "without who is in a block with the viewer");
    assert_eq!(shown(&ctx, &people[6], &people[4]).await, (5, 5));
    for list in [FollowList::FOLLOW_LIST_FOLLOWERS, FollowList::FOLLOW_LIST_FOLLOWING] {
        let listed = follow_list(&ctx, &people[5], people[4].id, list).await.unwrap();
        assert_eq!((listed.total, listed.entries.len()), (3, 3), "{list:?}");
    }
    // One of those is suspended: not taken off twice.
    write(&ctx, BAN, people[2].id).await;
    tell(&ctx, "identity.user.banned", people[2].id).await;
    assert_eq!(shown(&ctx, &people[5], &people[4]).await, (3, 3));
    assert_eq!(shown(&ctx, &people[6], &people[4]).await, (4, 4));
}

/// A popular account is suspended in several transactions, and restored while that goes on.
#[tokio::test]
async fn many_followers_are_settled_in_batches() {
    let ctx = start().await;
    let star = ctx.app.user("star").await;
    let crowd = ctx.crowd(2500).await;
    sqlx::query("INSERT INTO follows (follower_id, followee_id) SELECT id, $2 FROM unnest($1::uuid[]) AS id")
        .bind(&crowd)
        .bind(star.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let following = async |id: Uuid| {
        let mut conn = ctx.app.core.db.acquire().await.unwrap();
        stored_and_counted(&mut conn, &[id]).await.0[0]
    };
    assert_eq!(following(star.id).await, (2500, 0));
    write(&ctx, BAN, star.id).await;
    let restored = async {
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        write(&ctx, UNBAN, star.id).await;
        ctx.social.settle_follows_of(star.id).await
    };
    let (suspended, restored) = tokio::join!(ctx.social.settle_follows_of(star.id), restored);
    suspended.and(restored).unwrap();
    assert_exact(&ctx, &crowd, "restored meanwhile").await;
    write(&ctx, BAN, star.id).await;
    // Nobody was told: what goes through all accounts finds it.
    ctx.social.settle_all_follows().await.unwrap();
    assert_eq!(following(crowd[1700]).await, (0, 0));
    assert_exact(&ctx, &crowd, "suspended").await;
}

/// What the migration counts for the follows from before it.
#[tokio::test]
async fn the_migration_counts_what_is_there() {
    let ctx = start().await;
    let ids = ctx.crowd(6).await;
    // Rolled back: the database is other tests' too.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::raw_sql(
        "DROP TRIGGER follows_added ON follows; DROP TRIGGER follows_changed ON follows;
         DROP TRIGGER follows_gone ON follows; DROP FUNCTION follows_count(); DELETE FROM follow_counts;
         UPDATE follows SET follower_active = true, followee_active = true",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    for (n, sql) in [(0, BAN), (1, DELETE)] {
        sqlx::query(sql).bind(ids[n]).execute(&mut *tx).await.unwrap();
    }
    sqlx::query(
        "INSERT INTO follows (follower_id, followee_id)
         SELECT a, b FROM unnest($1::uuid[]) AS a, unnest($1::uuid[]) AS b WHERE a <> b AND NOT (a = $2 AND b = $3)",
    )
    .bind(&ids)
    .bind(ids[4])
    .bind(ids[5])
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0204_social_follow_counts_kept.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let (stored, counted) = stored_and_counted(&mut tx, &ids).await;
    assert_eq!(stored, counted);
    assert_eq!(stored, [(4, 4), (4, 4), (3, 3), (3, 3), (3, 2), (2, 3)]);
    // The rows say it too: restored, the first counts again.
    sqlx::query("UPDATE follows SET follower_active = true WHERE follower_id = $1 AND NOT follower_active")
        .bind(ids[0])
        .execute(&mut *tx)
        .await
        .unwrap();
    let followers: i64 = sqlx::query_scalar("SELECT followers FROM follow_counts WHERE user_id = $1")
        .bind(ids[2])
        .fetch_one(&mut *tx)
        .await
        .unwrap();
    assert_eq!(followers, 4);
    tx.rollback().await.unwrap();
}
