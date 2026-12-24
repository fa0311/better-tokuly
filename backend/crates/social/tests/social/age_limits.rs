//! An adult's account that turns out to be a minor's: what unknown adults had begun with it ends, silently, and
//! nobody can tell why.
use crate::common;

use chrono::{Months, Utc};
use common::*;
use tokuly_core::jobs::JobKind;
use tokuly_proto::{
    identity::{ChangeBirthdateRequest, ChangeBirthdateResponse},
    social::*,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// `user` says they are `years` old, and this domain hears it as the bus tells it.
async fn says_they_are(ctx: &Ctx, user: &TestUser, years: u32) {
    let birthdate = Utc::now().date_naive().checked_sub_months(Months::new(12 * years + 1)).unwrap().to_string();
    let request = ChangeBirthdateRequest { birthdate, reason: "まちがえた".into(), ..Default::default() };
    let _: ChangeBirthdateResponse =
        ctx.app.call("tokuly.identity.v1.AccountService/ChangeBirthdate", Some(user), &request).await.unwrap();
    let told = ctx.app.events_by("identity.user.birthdate_given", user.id).await.pop().unwrap();
    ctx.social.handle_event(&told).await.unwrap();
}

async fn follow_state(ctx: &Ctx, viewer: &TestUser, owner: &TestUser) -> FollowSummary {
    let request = GetFollowSummaryRequest { user_id: owner.id.to_string(), ..Default::default() };
    let response: GetFollowSummaryResponse = ctx.follows("GetFollowSummary", viewer, &request).await.unwrap();
    response.summary.into_option().unwrap()
}

async fn followers(ctx: &Ctx, user: &TestUser) -> Vec<Uuid> {
    let mut ids: Vec<Uuid> = sqlx::query_scalar("SELECT follower_id FROM follows WHERE followee_id = $1")
        .bind(user.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    ids.sort();
    ids
}

#[tokio::test]
async fn unknown_adults_follow_no_longer_and_everyone_else_does() {
    let ctx = start().await;
    let [user, stranger, friend, between, of_friend, minor] = futures::future::join_all(
        ["user", "stranger", "friend", "between", "of_friend", "minor"].map(|n| ctx.app.user(n)),
    )
    .await
    .try_into()
    .ok()
    .unwrap();
    ctx.befriend(&user, &friend).await;
    ctx.befriend(&user, &between).await;
    ctx.befriend(&between, &of_friend).await;
    for follower in [&stranger, &friend, &of_friend, &minor] {
        ctx.follow(follower, &user).await;
    }
    ctx.follow(&user, &stranger).await;
    ctx.make_minor(&minor).await;
    let before = ctx.app.events("notify.requested").await.len();
    says_they_are(&ctx, &user, 15).await;
    assert!(ctx.app.job_waits(JobKind::worker("social.begin_limits"), user.id).await);
    for _ in 0..2 {
        ctx.social.end_what_unknown_adults_began(user.id).await.unwrap();
    }

    let mut stay = [friend.id, of_friend.id, minor.id];
    stay.sort();
    // A fellow minor stays: while it waits they are treated as one who might be fifteen, by whom nothing was begun
    // that has to end.
    let left = followers(&ctx, &user).await;
    assert!([friend.id, of_friend.id].iter().all(|id| left.contains(id)), "{left:?}");
    assert!(!left.contains(&stranger.id));
    assert_eq!(followers(&ctx, &stranger).await, [user.id], "whom they follow is theirs");
    let sees = follow_state(&ctx, &stranger, &user).await;
    assert!(
        ![FollowState::FOLLOW_STATE_FOLLOWING, FollowState::FOLLOW_STATE_REQUESTED]
            .iter()
            .any(|s| sees.relation.following == *s)
    );
    assert_eq!(ctx.app.events("notify.requested").await.len(), before, "nobody is told");
    assert!(follow_state(&ctx, &friend, &user).await.locked, "the account of the youngest is locked");
}

/// To the one who asked, a request that ended goes on looking like one that waits.
#[tokio::test]
async fn requests_of_unknown_adults_end_as_if_declined() {
    let ctx = start().await;
    let [user, asks, met, classmate] =
        futures::future::join_all(["user", "asks", "met", "classmate"].map(|n| ctx.app.user(n)))
            .await
            .try_into()
            .ok()
            .unwrap();
    ctx.set_locked(&user, true).await;
    for from in [&asks, &met] {
        assert_eq!(ctx.follow(from, &user).await.state, FollowState::FOLLOW_STATE_REQUESTED);
        ctx.request(from, &user).await;
    }
    ctx.request(&classmate, &user).await;
    // (Met in person: the code was scanned.)
    sqlx::query("UPDATE friend_requests SET source = $2 WHERE from_user_id = $1")
        .bind(met.id)
        .bind(FriendSource::FRIEND_SOURCE_QR as i32)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let outgoing =
        async || list_requests(&ctx, &asks, FriendRequestDirection::FRIEND_REQUEST_DIRECTION_OUTGOING).await.requests;
    let (before, follow_before) = (outgoing().await, follow_state(&ctx, &asks, &user).await);

    says_they_are(&ctx, &user, 17).await;
    ctx.social.end_what_unknown_adults_began(user.id).await.unwrap();

    let waiting = list_requests(&ctx, &user, FriendRequestDirection::FRIEND_REQUEST_DIRECTION_INCOMING).await;
    let from: Vec<Uuid> = waiting.requests.iter().map(|request| id_of(&request.from)).collect();
    assert_eq!(from, [met.id], "who met them in person still asks");
    let follows: i64 =
        sqlx::query_scalar("SELECT count(*) FROM follow_requests WHERE followee_id = $1 AND declined_at IS NULL")
            .bind(user.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(follows, 0);
    assert_eq!(outgoing().await, before);
    assert_eq!(follow_state(&ctx, &asks, &user).await, follow_before);
}

/// Refused before the work was done: the account is an adult's again, and nothing ends.
#[tokio::test]
async fn an_adult_again_loses_nobody() {
    let ctx = start().await;
    let (user, stranger) = (ctx.app.user("user").await, ctx.app.user("stranger").await);
    ctx.follow(&stranger, &user).await;
    says_they_are(&ctx, &user, 15).await;
    let request: Uuid = sqlx::query_scalar("SELECT id FROM birthdate_changes WHERE user_id = $1 AND state = 'waiting'")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    let changed = ctx.app.identity.decide_birthdate_on(&mut tx, request, stranger.id, false).await.unwrap().unwrap();
    tx.commit().await.unwrap();
    ctx.app.identity.account_changed(changed).await;
    ctx.social.end_what_unknown_adults_began(user.id).await.unwrap();
    assert_eq!(followers(&ctx, &user).await, [stranger.id]);
}

/// While a change waits, neither age's advantage is theirs: no adult stranger reaches the possible minor, and the
/// possible adult reaches no minor.
#[tokio::test]
async fn while_it_waits_neither_age_opens_anything() {
    let ctx = start().await;
    let [user, adult, minor] =
        futures::future::join_all(["user", "adult", "minor"].map(|n| ctx.app.user(n))).await.try_into().ok().unwrap();
    ctx.make_minor(&minor).await;
    let refusal = async |from: &TestUser, to: &TestUser| {
        ctx.friends::<_, SendFriendRequestResponse>("SendFriendRequest", from, &request_to(to.id))
            .await
            .err()
            .map(|refused| (refused.status, refused.code, refused.reason, refused.message))
    };
    let to_a_minor = refusal(&adult, &minor).await.expect("an adult stranger does not ask a minor");
    // An adult who says they are fifteen, and a minor who says they are twenty.
    for (from, to) in [(30, 15), (15, 20)] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2, days => 9) WHERE id = $1")
            .bind(user.id)
            .bind(from)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        says_they_are(&ctx, &user, to).await;
        assert_eq!(refusal(&adult, &user).await.as_ref(), Some(&to_a_minor), "{from} -> {to}");
        assert_eq!(refusal(&user, &minor).await.as_ref(), Some(&to_a_minor), "{from} -> {to}");
        for sql in [
            "DELETE FROM birthdate_changes WHERE user_id = $1",
            "UPDATE users SET birthdate_on_record = NULL, birthdate_asked = NULL WHERE id = $1",
        ] {
            sqlx::query(sql).bind(user.id).execute(&ctx.app.core.db).await.unwrap();
        }
    }
}
