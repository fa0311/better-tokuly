//! A birthdate that changes ends nothing: what other people have with the account stays on the request, the decision
//! and a refusal, and new contact begins as before.
use crate::common;

use chrono::{Months, NaiveDate, Utc};
use common::*;
use tokuly_proto::{
    identity::{ChangeBirthdateRequest, ChangeBirthdateResponse},
    social::*,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn born(years: u32) -> NaiveDate {
    Utc::now().date_naive().checked_sub_months(Months::new(12 * years + 1)).unwrap()
}

/// This domain hears every event about `user`'s account so far, twice, as the bus may tell them. It leaves nothing for
/// a job to do either (no worker runs here).
async fn hear(ctx: &Ctx, user: &TestUser) {
    for _ in 0..2 {
        for told in ctx.app.events_by("identity.user.", user.id).await {
            ctx.social.handle_event(&told).await.unwrap();
        }
    }
    let queued: Vec<String> = sqlx::query_scalar(
        "SELECT key FROM graphile_worker._private_jobs WHERE payload::text LIKE '%' || $1 || '%' AND key LIKE 'social.%'",
    )
    .bind(user.id.to_string())
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(queued.is_empty(), "{queued:?}");
}

/// `user` says they are `years` old, and this domain hears it.
async fn says_they_are(ctx: &Ctx, user: &TestUser, years: u32) {
    let request = ChangeBirthdateRequest {
        birthdate: born(years).to_string(),
        reason: "まちがえた".into(),
        ..Default::default()
    };
    let _: ChangeBirthdateResponse =
        ctx.app.call("tokuly.identity.v1.AccountService/ChangeBirthdate", Some(user), &request).await.unwrap();
    hear(ctx, user).await;
}

/// A moderator decides the change that waits for `user`, and this domain hears it.
async fn decide(ctx: &Ctx, user: &TestUser, accept: bool) {
    let request: Uuid = sqlx::query_scalar("SELECT id FROM birthdate_changes WHERE user_id = $1 AND state = 'waiting'")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    let changed = ctx.app.identity.decide_birthdate_on(&mut tx, request, user.id, accept).await.unwrap().unwrap();
    tx.commit().await.unwrap();
    ctx.app.identity.account_changed(changed).await;
    hear(ctx, user).await;
}

/// Every follow and request to or from `user`, as stored, declined or not.
async fn begun(ctx: &Ctx, user: &TestUser) -> Vec<(String, Uuid, Uuid, bool)> {
    sqlx::query_as(
        "SELECT 'follow', follower_id, followee_id, false FROM follows WHERE $1 IN (follower_id, followee_id)
         UNION ALL SELECT 'follow request', follower_id, followee_id, declined_at IS NOT NULL
                   FROM follow_requests WHERE $1 IN (follower_id, followee_id)
         UNION ALL SELECT 'friend request', from_user_id, to_user_id, declined_at IS NOT NULL
                   FROM friend_requests WHERE $1 IN (from_user_id, to_user_id)
         ORDER BY 1, 2, 3",
    )
    .bind(user.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

/// An adult who asks to be a minor sees the same followers and requests before and after, granted or refused.
#[tokio::test]
async fn an_adult_who_asks_to_be_a_minor_keeps_what_is_there() {
    let ctx = start().await;
    for accept in [false, true] {
        let [user, adult, minor, asks, young_asks, newcomer] = futures::future::join_all(
            ["user", "adult", "minor", "asks", "young_asks", "newcomer"].map(|n| ctx.app.user(n)),
        )
        .await
        .try_into()
        .ok()
        .unwrap();
        for young in [&minor, &young_asks] {
            ctx.make_minor(young).await;
        }
        for follower in [&adult, &minor] {
            ctx.follow(follower, &user).await;
        }
        ctx.follow(&user, &adult).await;
        ctx.set_locked(&user, true).await;
        for asking in [&asks, &young_asks] {
            assert_eq!(ctx.follow(asking, &user).await.state, FollowState::FOLLOW_STATE_REQUESTED);
            ctx.request(asking, &user).await;
        }
        let before = begun(&ctx, &user).await;
        assert_eq!(before.len(), 7);
        let incoming = async || {
            list_requests(&ctx, &user, FriendRequestDirection::FRIEND_REQUEST_DIRECTION_INCOMING).await.requests.len()
        };

        says_they_are(&ctx, &user, 15).await;
        assert_eq!((begun(&ctx, &user).await, incoming().await), (before.clone(), 2), "on the request");

        // What is new arrives too.
        ctx.request(&newcomer, &user).await;
        assert_eq!(ctx.follow(&newcomer, &user).await.state, FollowState::FOLLOW_STATE_REQUESTED);
        let before = begun(&ctx, &user).await;
        assert_eq!((before.len(), incoming().await), (9, 3));

        decide(&ctx, &user, accept).await;
        assert_eq!((begun(&ctx, &user).await, incoming().await), (before, 3), "granted: {accept}");

        // They remove whom they like themselves.
        let request = RemoveFollowerRequest { user_id: adult.id.to_string(), ..Default::default() };
        let _: RemoveFollowerResponse = ctx.follows("RemoveFollower", &user, &request).await.unwrap();
        assert!(!begun(&ctx, &user).await.contains(&("follow".to_owned(), adult.id, user.id, false)));
    }
}

/// The other way: somebody found to be an adult keeps what they began as a minor, and goes on beginning.
#[tokio::test]
async fn a_minor_found_to_be_an_adult_keeps_what_is_there() {
    let ctx = start().await;
    let [user, minor, locked, adult, other] =
        futures::future::join_all(["user", "minor", "locked", "adult", "other"].map(|n| ctx.app.user(n)))
            .await
            .try_into()
            .ok()
            .unwrap();
    for young in [&user, &minor, &locked, &other] {
        ctx.make_minor(young).await;
    }
    ctx.set_locked(&locked, true).await;
    for followee in [&minor, &locked, &adult] {
        ctx.follow(&user, followee).await;
        ctx.request(&user, followee).await;
    }
    let before = begun(&ctx, &user).await;
    says_they_are(&ctx, &user, 30).await;
    assert_eq!(begun(&ctx, &user).await, before);
    decide(&ctx, &user, true).await;
    assert_eq!(begun(&ctx, &user).await, before);
    assert_eq!(ctx.follow(&user, &other).await.state, FollowState::FOLLOW_STATE_FOLLOWING);
}
