//! An account whose age turns out to be on the other side of 18: what an unknown adult had begun with a minor ends,
//! silently, whichever of the two the account is, and nobody can tell why.
use crate::common;

use chrono::{Months, Utc};
use common::*;
use tokuly_core::{events::Event, jobs::JobKind};
use tokuly_identity::maintenance::BegunBy;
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
    hear(ctx, user).await;
}

/// This domain hears the newest events about the age of `user`.
async fn hear(ctx: &Ctx, user: &TestUser) {
    for topic in ["identity.user.birthdate_given", "identity.user.reach_narrowed"] {
        if let Some(told) = ctx.app.events_by(topic, user.id).await.pop() {
            ctx.social.handle_event(&told).await.unwrap();
        }
    }
}

/// A moderator finds that `user` is `years` old. Nothing has heard of it yet.
async fn found_to_be(ctx: &Ctx, user: &TestUser, years: u32) {
    let birthdate = Utc::now().date_naive().checked_sub_months(Months::new(12 * years + 1)).unwrap();
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    let stored = ctx.app.identity.correct_birthdate_on(&mut tx, user.id, birthdate, None, "確認した").await.unwrap();
    tx.commit().await.unwrap();
    ctx.app.identity.account_changed(stored.changed).await;
}

async fn seven(ctx: &Ctx, names: [&str; 7]) -> [TestUser; 7] {
    futures::future::join_all(names.map(|name| ctx.app.user(name))).await.try_into().ok().unwrap()
}

/// Everybody `user` follows, or waits to, as this domain stores it.
async fn whom(ctx: &Ctx, user: &TestUser, sql: &'static str) -> Vec<Uuid> {
    let mut ids: Vec<Uuid> = sqlx::query_scalar(sql).bind(user.id).fetch_all(&ctx.app.core.db).await.unwrap();
    ids.sort();
    ids
}

/// Every event that names one of `people`, oldest first (the tests of this binary share an outbox).
async fn told_about(ctx: &Ctx, people: &[&TestUser]) -> Vec<Event> {
    let mut events = ctx.app.events("").await;
    let ids: Vec<String> = people.iter().map(|person| person.id.to_string()).collect();
    events.retain(|event| ids.iter().any(|id| event.data.to_string().contains(id)));
    events
}

const FOLLOWS: &str = "SELECT followee_id FROM follows WHERE follower_id = $1";
const ASKS_TO_FOLLOW: &str = "SELECT followee_id FROM follow_requests WHERE follower_id = $1 AND declined_at IS NULL";
const ASKS: &str = "SELECT to_user_id FROM friend_requests WHERE from_user_id = $1 AND declined_at IS NULL";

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
    says_they_are(&ctx, &user, 15).await;
    let before = told_about(&ctx, &[&user]).await.len();
    assert!(ctx.app.job_waits(JobKind::worker("social.begin_limits"), user.id).await);
    for _ in 0..2 {
        ctx.social.end_what_may_not_stand(user.id, BegunBy::Others).await.unwrap();
    }

    let mut stay = [friend.id, of_friend.id, minor.id];
    stay.sort();
    assert_eq!(followers(&ctx, &user).await, stay, "a friend, a friend's friend and a fellow minor");
    assert_eq!(followers(&ctx, &stranger).await, [user.id], "whom they follow is theirs");
    let sees = follow_state(&ctx, &stranger, &user).await;
    assert!(
        ![FollowState::FOLLOW_STATE_FOLLOWING, FollowState::FOLLOW_STATE_REQUESTED]
            .iter()
            .any(|s| sees.relation.following == *s)
    );
    let told = told_about(&ctx, &[&user]).await.split_off(before);
    assert_eq!(told.iter().map(|event| event.topic.as_str()).collect::<Vec<_>>(), ["social.follow.removed"]);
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
    ctx.social.end_what_may_not_stand(user.id, BegunBy::Others).await.unwrap();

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
    ctx.social.end_what_may_not_stand(user.id, BegunBy::Others).await.unwrap();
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

/// An adult who counted as a minor: whom they followed and asked as one of them ends as if the minor had removed or
/// declined them; who knows them stays, and so does all that others began with them.
#[tokio::test]
async fn a_minor_found_to_be_an_adult_keeps_no_minor_they_do_not_know() {
    let ctx = start().await;
    let [user, stranger, friend, between, of_friend, locked, adult] =
        seven(&ctx, ["user", "stranger", "friend", "between", "of_friend", "locked", "adult"]).await;
    let [met, bumped, claimed] =
        futures::future::join_all(["met", "bumped", "claimed"].map(|n| ctx.app.user(n))).await.try_into().ok().unwrap();
    for minor in [&user, &stranger, &friend, &between, &of_friend, &locked, &met, &bumped, &claimed] {
        ctx.make_minor(minor).await;
    }
    ctx.set_locked(&locked, true).await;
    ctx.befriend(&user, &friend).await;
    ctx.befriend(&user, &between).await;
    ctx.befriend(&between, &of_friend).await;
    for followee in [&stranger, &friend, &of_friend, &locked, &adult] {
        ctx.follow(&user, followee).await;
    }
    for asked in [&stranger, &of_friend, &adult] {
        ctx.request(&user, asked).await;
    }
    let invite: GetMyInviteResponse = ctx.friends("GetMyInvite", &met, &GetMyInviteRequest::default()).await.unwrap();
    // One who showed their code, one who is only said to have, and one met by a bump, which brings minors together.
    for (asked, invite_code) in [(&met, invite.invite.as_option().unwrap().code.clone()), (&claimed, String::new())] {
        let request = SendFriendRequestRequest {
            source: FriendSource::FRIEND_SOURCE_QR.into(),
            invite_code,
            ..request_to(asked.id)
        };
        let _: SendFriendRequestResponse = ctx.friends("SendFriendRequest", &user, &request).await.unwrap();
    }
    ctx.request(&user, &bumped).await;
    sqlx::query("UPDATE friend_requests SET source = $2 WHERE to_user_id = $1")
        .bind(bumped.id)
        .bind(FriendSource::FRIEND_SOURCE_BUMP as i32)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.follow(&stranger, &user).await;
    assert_eq!(whom(&ctx, &user, ASKS_TO_FOLLOW).await, [locked.id]);
    let outgoing =
        async || list_requests(&ctx, &user, FriendRequestDirection::FRIEND_REQUEST_DIRECTION_OUTGOING).await.requests;
    let (asked_before, waits_before) = (outgoing().await, follow_state(&ctx, &user, &locked).await);

    found_to_be(&ctx, &user, 30).await;
    hear(&ctx, &user).await;
    assert!(ctx.app.job_waits(JobKind::worker("social.begin_limits"), format!("{}:account", user.id)).await);
    let before = told_about(&ctx, &[&user]).await.len();
    for _ in 0..2 {
        ctx.social.end_what_may_not_stand(user.id, BegunBy::Account).await.unwrap();
    }

    let sorted = |mut ids: Vec<Uuid>| {
        ids.sort();
        ids
    };
    assert_eq!(whom(&ctx, &user, FOLLOWS).await, sorted(vec![friend.id, of_friend.id, adult.id]));
    assert!(whom(&ctx, &user, ASKS_TO_FOLLOW).await.is_empty());
    assert_eq!(whom(&ctx, &user, ASKS).await, sorted(vec![of_friend.id, met.id, adult.id]));
    assert_eq!(followers(&ctx, &user).await, [stranger.id], "what a minor began is theirs");

    // The one who asked sees both requests wait.
    assert_eq!(outgoing().await, asked_before);
    assert_eq!(follow_state(&ctx, &user, &locked).await, waits_before);

    // All that was told anybody is a follower removed, word for word as when the owner does it.
    let told = told_about(&ctx, &[&user]).await.split_off(before);
    assert_eq!(told.iter().map(|event| event.topic.as_str()).collect::<Vec<_>>(), ["social.follow.removed"]);
    let request = RemoveFollowerRequest { user_id: user.id.to_string(), ..Default::default() };
    let _: RemoveFollowerResponse = ctx.follows("RemoveFollower", &friend, &request).await.unwrap();
    let everyday = ctx.app.events_by("social.follow.removed", friend.id).await.pop().unwrap();
    let mut expected = everyday.data.clone();
    expected["followee_id"] = serde_json::json!(stranger.id);
    assert_eq!((told[0].actor_id, &told[0].data), (Some(stranger.id), &expected));
}

/// The ages are the ones of the moment the work is done: an event that arrives when the account is a minor's again,
/// or when the other one has turned 18, ends nothing.
#[tokio::test]
async fn a_late_event_goes_by_the_ages_as_they_are_then() {
    let ctx = start().await;
    let (user, minor, grown) = (ctx.app.user("user").await, ctx.app.user("minor").await, ctx.app.user("grown").await);
    for young in [&user, &minor, &grown] {
        ctx.make_minor(young).await;
    }
    for followee in [&minor, &grown] {
        ctx.follow(&user, followee).await;
    }
    let both = whom(&ctx, &user, FOLLOWS).await;
    found_to_be(&ctx, &user, 30).await;
    let late = ctx.app.events_by("identity.user.reach_narrowed", user.id).await.pop().unwrap();
    found_to_be(&ctx, &user, 15).await;
    ctx.social.handle_event(&late).await.unwrap();
    ctx.social.end_what_may_not_stand(user.id, BegunBy::Account).await.unwrap();
    assert_eq!(whom(&ctx, &user, FOLLOWS).await, both);

    found_to_be(&ctx, &user, 30).await;
    sqlx::query("UPDATE users SET birthdate = current_date - interval '18 years' WHERE id = $1")
        .bind(grown.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.social.end_what_may_not_stand(user.id, BegunBy::Account).await.unwrap();
    assert_eq!(whom(&ctx, &user, FOLLOWS).await, [grown.id]);
    // Again, much later: it brings nothing back, and takes nothing that may stand.
    ctx.social.handle_event(&late).await.unwrap();
    ctx.social.end_what_may_not_stand(user.id, BegunBy::Account).await.unwrap();
    assert_eq!(whom(&ctx, &user, FOLLOWS).await, [grown.id]);
}
