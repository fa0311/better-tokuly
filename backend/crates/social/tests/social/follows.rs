//! Follows: following, locked accounts and follow requests, lists, counts,
//! preferences, blocks, suggestions and the limits.
use crate::common;

use common::*;
use tokuly_proto::{
    identity::Audience,
    social::{social_event::Event as Push, *},
};
use tokuly_social::{SocialConfig, graph};
use tokuly_testkit::TestUser;
use uuid::Uuid;

async fn summary(ctx: &Ctx, viewer: &TestUser, owner: &TestUser) -> FollowSummary {
    let response: GetFollowSummaryResponse = ctx
        .follows(
            "GetFollowSummary",
            viewer,
            &GetFollowSummaryRequest { user_id: owner.id.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    response.summary.into_option().unwrap()
}

async fn requests(ctx: &Ctx, user: &TestUser, direction: FollowRequestDirection) -> ListFollowRequestsResponse {
    ctx.follows(
        "ListFollowRequests",
        user,
        &ListFollowRequestsRequest { direction: direction.into(), ..Default::default() },
    )
    .await
    .unwrap()
}

async fn respond(
    ctx: &Ctx,
    user: &TestUser,
    request_id: &str,
    approve: bool,
) -> Result<RespondFollowRequestResponse, tokuly_testkit::RpcError> {
    ctx.follows(
        "RespondFollowRequest",
        user,
        &RespondFollowRequestRequest { request_id: request_id.into(), approve, ..Default::default() },
    )
    .await
}

async fn unfollow(ctx: &Ctx, follower: &TestUser, followee: &TestUser) {
    let _: UnfollowResponse = ctx
        .follows("Unfollow", follower, &UnfollowRequest { user_id: followee.id.to_string(), ..Default::default() })
        .await
        .unwrap();
}

fn state(response: &FollowResponse) -> FollowState {
    response.state.as_known().unwrap()
}

#[tokio::test]
async fn following_an_open_account_is_immediate_and_one_way() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let mut bob_devices = ctx.app.listen_user(bob.id).await;

    let followed = ctx.follow(&alice, &bob).await;
    assert_eq!(state(&followed), FollowState::FOLLOW_STATE_FOLLOWING);
    assert!(
        matches!(next_push(&mut bob_devices).await, Some(Push::NewFollower(entry)) if id_of(entry.user.as_option().unwrap()) == alice.id)
    );
    assert_eq!(ctx.notifications_for(bob.id, "social.new_follower").await.len(), 1);
    assert_eq!(ctx.app.events_by("social.follow.created", alice.id).await.len(), 1);

    // Following again changes nothing and notifies nobody.
    assert_eq!(state(&ctx.follow(&alice, &bob).await), FollowState::FOLLOW_STATE_FOLLOWING);
    assert_eq!(ctx.notifications_for(bob.id, "social.new_follower").await.len(), 1);

    assert!(
        graph::follows(core, alice.id, bob.id).await.unwrap() && !graph::follows(core, bob.id, alice.id).await.unwrap()
    );
    assert_eq!(graph::follower_ids(core, bob.id).await.unwrap(), vec![alice.id]);
    assert_eq!(graph::following_ids(core, alice.id).await.unwrap(), vec![bob.id]);
    assert!(!graph::are_friends(core, alice.id, bob.id).await.unwrap(), "a follow is not a friendship");

    let bobs = summary(&ctx, &alice, &bob).await;
    assert_eq!((bobs.follower_count, bobs.following_count), (1, 0));
    assert_eq!(bobs.relation.as_option().unwrap().following.as_known(), Some(FollowState::FOLLOW_STATE_FOLLOWING));
    let alices = summary(&ctx, &bob, &alice).await;
    assert!(alices.relation.as_option().unwrap().follows_you, "bob sees that alice follows him");

    unfollow(&ctx, &alice, &bob).await;
    unfollow(&ctx, &alice, &bob).await; // nothing left to undo: still fine
    assert!(graph::follower_ids(core, bob.id).await.unwrap().is_empty(), "the cached list follows the unfollow");
    assert_eq!(summary(&ctx, &alice, &bob).await.follower_count, 0);
}

#[tokio::test]
async fn follows_are_refused_for_oneself_blocks_and_missing_accounts() {
    let ctx = start().await;
    let (alice, bob, carol, gone) = (
        ctx.app.user("alice").await,
        ctx.app.user("bob").await,
        ctx.app.user("carol").await,
        ctx.app.user("gone").await,
    );
    let reason = |r: Result<FollowResponse, tokuly_testkit::RpcError>| r.unwrap_err().reason;

    assert_eq!(reason(ctx.follows("Follow", &alice, &follow_request(alice.id)).await), "CANNOT_FOLLOW_SELF");
    assert_eq!(reason(ctx.follows("Follow", &alice, &FollowRequest::default()).await), "MISSING_TARGET");
    assert_eq!(reason(ctx.follows("Follow", &alice, &follow_request(Uuid::now_v7())).await), "USER_NOT_FOUND");
    ctx.block(&bob, &alice).await;
    assert_eq!(
        reason(ctx.follows("Follow", &alice, &follow_request(bob.id)).await),
        "USER_NOT_FOUND",
        "a blocker looks like nobody"
    );
    assert_eq!(reason(ctx.follows("Follow", &bob, &follow_request(alice.id)).await), "USER_BLOCKED");
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(gone.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(reason(ctx.follows("Follow", &alice, &follow_request(gone.id)).await), "USER_NOT_FOUND");
    let by_handle = FollowRequest {
        target: Some(follow_request::Target::Handle(format!("@{}", carol.handle))),
        ..Default::default()
    };
    let followed: FollowResponse = ctx.follows("Follow", &alice, &by_handle).await.unwrap();
    assert_eq!(state(&followed), FollowState::FOLLOW_STATE_FOLLOWING);
}

#[tokio::test]
async fn an_unknown_adult_neither_follows_a_minor_nor_asks_to() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (teen, child, classmate, adult, bridge, fof, old_request) = (
        ctx.app.user("teen").await,
        ctx.app.user("child").await,
        ctx.app.user("classmate").await,
        ctx.app.user("adult").await,
        ctx.app.user("bridge").await,
        ctx.app.user("fof").await,
        ctx.app.user("oldrequest").await,
    );
    for (user, years) in [(&teen, 16), (&child, 14), (&classmate, 15)] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(user.id)
            .bind(years)
            .execute(&core.db)
            .await
            .unwrap();
    }
    ctx.set_locked(&child, true).await;
    ctx.befriend(&teen, &bridge).await;
    ctx.befriend(&bridge, &fof).await;

    // An adult stranger: an unlocked 16-year-old takes no follow. A locked
    // 14-year-old's page says what every locked page says, and the request
    // never reaches them, whatever they do next.
    let refused = ctx.follows::<_, FollowResponse>("Follow", &adult, &follow_request(teen.id)).await;
    assert_eq!(refused.unwrap_err().reason, "FOLLOW_NOT_ALLOWED");
    assert_eq!(state(&ctx.follow(&adult, &child).await), FollowState::FOLLOW_STATE_REQUESTED);
    let received = requests(&ctx, &child, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await;
    assert!(received.requests.is_empty() && received.incoming_count == 0);
    assert!(ctx.notifications_for(child.id, "social.follow_request").await.is_empty());
    assert!(ctx.notifications_for(teen.id, "social.new_follower").await.is_empty());
    assert!(!graph::follows(core, adult.id, teen.id).await.unwrap());

    // A minor follows a minor; an adult friend of a friend follows too.
    assert_eq!(state(&ctx.follow(&classmate, &teen).await), FollowState::FOLLOW_STATE_FOLLOWING);
    assert_eq!(state(&ctx.follow(&classmate, &child).await), FollowState::FOLLOW_STATE_REQUESTED);
    assert_eq!(state(&ctx.follow(&fof, &teen).await), FollowState::FOLLOW_STATE_FOLLOWING);
    // Adults follow adults as before.
    assert_eq!(state(&ctx.follow(&teen, &adult).await), FollowState::FOLLOW_STATE_FOLLOWING);

    // A request waiting from before the policy is not approved by unlocking:
    // it stays for the minor to decide.
    sqlx::query("INSERT INTO follow_requests (follower_id, followee_id) VALUES ($1, $2)")
        .bind(old_request.id)
        .bind(child.id)
        .execute(&core.db)
        .await
        .unwrap();
    assert_eq!(ctx.unlock(&child).await, 1, "the classmate's");
    assert!(graph::follows(core, classmate.id, child.id).await.unwrap());
    assert!(!graph::follows(core, old_request.id, child.id).await.unwrap());
    let waiting = requests(&ctx, &child, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await;
    assert_eq!(waiting.requests.len(), 1);
    respond(&ctx, &child, &waiting.requests[0].id, true).await.unwrap();
    assert!(graph::follows(core, old_request.id, child.id).await.unwrap(), "the minor's own choice");
}

/// Everything the server tells `viewer` about `owner` around a follow and a
/// friend request, errors included, with what names the owner taken out.
async fn told_about(ctx: &Ctx, viewer: &TestUser, owner: &TestUser, host: &TestUser) -> Vec<String> {
    let id = owner.id.to_string();
    let by_id = serde_json::json!({ "userId": id });
    let calls = [
        ("tokuly.social.v1.FollowService/Follow", by_id.clone()),
        ("tokuly.social.v1.FollowService/Follow", serde_json::json!({ "handle": owner.handle })),
        ("tokuly.social.v1.FriendService/SendFriendRequest", by_id.clone()),
        // After the refusals: what they left behind.
        ("tokuly.social.v1.FollowService/GetFollowSummary", by_id.clone()),
        ("tokuly.identity.v1.ProfileService/GetProfile", by_id.clone()),
        // A list the owner is in.
        (
            "tokuly.social.v1.FollowService/ListFollows",
            serde_json::json!({ "userId": host.id.to_string(), "list": "FOLLOW_LIST_FOLLOWERS", "query": owner.handle }),
        ),
        ("tokuly.identity.v1.ProfileService/SearchUsers", serde_json::json!({ "query": owner.handle })),
        ("tokuly.social.v1.FollowService/ListFollowSuggestions", serde_json::json!({})),
        ("tokuly.social.v1.FriendService/ListSuggestions", serde_json::json!({})),
        (
            "tokuly.social.v1.FollowService/ListFollowRequests",
            serde_json::json!({ "direction": "FOLLOW_REQUEST_DIRECTION_OUTGOING" }),
        ),
        (
            "tokuly.social.v1.FriendService/ListFriendRequests",
            serde_json::json!({ "direction": "FRIEND_REQUEST_DIRECTION_OUTGOING" }),
        ),
    ];
    let mut told = Vec::new();
    for (procedure, request) in calls {
        told.push(ctx.app.told(procedure, Some(viewer), &request, &[&owner.handle, &viewer.handle]).await);
    }
    told
}

/// The answer to "who is a minor?" is nowhere: a minor and an adult who takes
/// no follow and no friend request read the same to an unknown adult; and a
/// locked minor reads as a locked adult who takes follow requests and has not
/// answered this one.
#[tokio::test]
async fn an_unknown_adult_is_told_the_same_of_a_minor_and_of_an_adult_who_refuses() {
    let ctx = start().await;
    let host = ctx.app.user("host").await;
    for (years, locked) in [(14, true), (17, false)] {
        // The same name, so that nothing but the age and the settings differs.
        let (minor, closed, waiting) =
            (ctx.app.user("aoi").await, ctx.app.user("aoi").await, ctx.app.user("aoi").await);
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(minor.id)
            .bind(years)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        for (person, follows_from) in [(&closed, Audience::AUDIENCE_NOBODY), (&waiting, Audience::AUDIENCE_EVERYONE)] {
            ctx.set_privacy(person, |p| {
                p.follows_from = Some(follows_from.into());
                p.friend_requests_from = Some(Audience::AUDIENCE_NOBODY.into());
                p.discoverable_to = Some(Audience::AUDIENCE_NOBODY.into());
            })
            .await;
        }
        for person in [&minor, &closed, &waiting] {
            ctx.set_locked(person, locked).await;
            ctx.follow(person, &host).await;
        }
        // Two viewers, so that what the first saw changes nothing for the second.
        let (one, other) = (ctx.app.user("adult").await, ctx.app.user("adult").await);
        let of_minor = told_about(&ctx, &one, &minor, &host).await;
        let of_closed = told_about(&ctx, &other, &closed, &host).await;
        assert_eq!(of_minor, of_closed);
        if locked {
            let third = ctx.app.user("adult").await;
            assert_eq!(of_minor, told_about(&ctx, &third, &waiting, &host).await);
            assert!(of_minor[0].contains("FOLLOW_STATE_REQUESTED"), "{}", of_minor[0]);
        } else {
            assert!(of_minor[0].contains("403") && of_minor[0].contains("FOLLOW_NOT_ALLOWED"), "{}", of_minor[0]);
        }
        assert!(of_minor[2].contains("FRIEND_REQUESTS_RESTRICTED"), "{}", of_minor[2]);
        assert!(of_minor[5].contains("<name>"), "the list has them: {}", of_minor[5]);
        // Nobody is told that someone tried.
        for person in [&minor, &closed] {
            let told: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM outbox WHERE actor_id = ANY($1) AND data::text LIKE '%' || $2 || '%'",
            )
            .bind(vec![one.id, other.id])
            .bind(person.id.to_string())
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
            assert_eq!(told, 0, "no event and no notification");
        }
    }
}

#[tokio::test]
async fn a_person_chooses_who_may_follow_them() {
    let ctx = start().await;
    let (picky, friend, fof, fan, stranger) = (
        ctx.app.user("picky").await,
        ctx.app.user("friend").await,
        ctx.app.user("fof").await,
        ctx.app.user("fan").await,
        ctx.app.user("stranger").await,
    );
    ctx.befriend(&picky, &friend).await;
    ctx.befriend(&friend, &fof).await;
    ctx.follow(&fan, &picky).await;
    let refused = async |follower: &TestUser| {
        ctx.follows::<_, FollowResponse>("Follow", follower, &follow_request(picky.id)).await.unwrap_err().reason
    };

    ctx.set_privacy(&picky, |p| p.follows_from = Some(Audience::AUDIENCE_FRIENDS_OF_FRIENDS.into())).await;
    assert_eq!(refused(&stranger).await, "FOLLOW_NOT_ALLOWED");
    assert_eq!(state(&ctx.follow(&fof, &picky).await), FollowState::FOLLOW_STATE_FOLLOWING);
    ctx.set_privacy(&picky, |p| p.follows_from = Some(Audience::AUDIENCE_NOBODY.into())).await;
    assert_eq!(refused(&friend).await, "FOLLOW_NOT_ALLOWED");
    // A locked account does not say so: the request waits, unseen.
    ctx.set_locked(&picky, true).await;
    assert_eq!(state(&ctx.follow(&friend, &picky).await), FollowState::FOLLOW_STATE_REQUESTED);
    assert_eq!(waiting(&ctx, picky.id).await, 0);
    assert!(ctx.notifications_for(picky.id, "social.follow_request").await.is_empty());
    // Unlocking lets nobody in who was refused.
    ctx.unlock(&picky).await;
    assert!(!graph::follows(&ctx.app.core, friend.id, picky.id).await.unwrap());
    // Who followed before stays.
    assert!(graph::follows(&ctx.app.core, fan.id, picky.id).await.unwrap());
    assert_eq!(state(&ctx.follow(&fan, &picky).await), FollowState::FOLLOW_STATE_FOLLOWING);
}

#[tokio::test]
async fn refused_attempts_count_toward_the_limits() {
    let ctx = start().await;
    let (minor, adult) = (ctx.app.user("minor").await, ctx.app.user("adult").await);
    ctx.make_minor(&minor).await;
    for (attempts, method) in [(10, "Follow"), (5, "SendFriendRequest")] {
        let service = if method == "Follow" { "FollowService" } else { "FriendService" };
        let procedure = format!("tokuly.social.v1.{service}/{method}");
        let request = serde_json::json!({ "userId": minor.id.to_string() });
        for attempt in 0..=attempts {
            let answer: Result<serde_json::Value, _> = ctx.app.call(&procedure, Some(&adult), &request).await;
            let limited = answer.unwrap_err().reason == "RATE_LIMITED";
            assert_eq!(limited, attempt == attempts, "{method} {attempt}");
        }
    }
}

/// Stores a waiting request of each of `followers` to `followee`, whatever
/// the policy says (as requests from before it).
async fn store_requests(ctx: &Ctx, followers: &[Uuid], followee: Uuid) {
    sqlx::query("INSERT INTO follow_requests (follower_id, followee_id) SELECT f, $2 FROM unnest($1::uuid[]) AS f")
        .bind(followers)
        .bind(followee)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn an_unlock_goes_through_many_waiting_requests_and_keeps_what_the_policy_refuses() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let child = ctx.app.user("child").await;
    ctx.make_minor(&child).await;
    ctx.set_locked(&child, true).await;
    // More than two batches of each: adults the policy refuses (first in
    // line, so whole batches of them are passed over), then schoolmates.
    let (adults, minors) = (ctx.crowd(230).await, ctx.crowd(230).await);
    for (group, years) in [(&adults, 30), (&minors, 15)] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = ANY($1)")
            .bind(group)
            .bind(years)
            .execute(&core.db)
            .await
            .unwrap();
        store_requests(&ctx, group, child.id).await;
    }

    ctx.set_locked(&child, false).await;
    assert_eq!(waiting(&ctx, child.id).await, 460, "the request itself approves nothing");
    assert_eq!(ctx.social.approve_waiting(child.id).await.unwrap(), 230);
    let mut followers: Vec<Uuid> = sqlx::query_scalar("SELECT follower_id FROM follows WHERE followee_id = $1")
        .bind(child.id)
        .fetch_all(&core.db)
        .await
        .unwrap();
    let mut expected = minors.clone();
    followers.sort_unstable();
    expected.sort_unstable();
    assert_eq!(followers, expected, "no unknown adult became a follower");
    assert_eq!(waiting(&ctx, child.id).await, 230, "theirs wait for the minor to decide");
    // The job delivered twice changes nothing and tells nobody again.
    assert_eq!(ctx.social.approve_waiting(child.id).await.unwrap(), 0);
    assert_eq!(ctx.notifications_for(minors[0], "social.follow_approved").await.len(), 1);
    assert!(ctx.notifications_for(adults[0], "social.follow_approved").await.is_empty());
}

async fn waiting(ctx: &Ctx, followee: Uuid) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM follow_requests WHERE followee_id = $1 AND declined_at IS NULL")
        .bind(followee)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn an_account_locked_again_before_the_job_ran_keeps_its_requests_waiting() {
    let ctx = start().await;
    let (lock, fan) = (ctx.app.user("lock").await, ctx.app.user("fan").await);
    ctx.set_locked(&lock, true).await;
    ctx.follow(&fan, &lock).await;
    ctx.set_locked(&lock, false).await;
    ctx.set_locked(&lock, true).await;
    assert_eq!(ctx.social.approve_waiting(lock.id).await.unwrap(), 0);
    assert!(!graph::follows(&ctx.app.core, fan.id, lock.id).await.unwrap());
    assert_eq!(waiting(&ctx, lock.id).await, 1);
}

/// `actors_who_may` is `may` for many actors: the same answer for every tie,
/// age, block and account state.
#[tokio::test]
async fn the_policy_answers_for_many_actors_as_for_each() {
    use tokuly_social::reach::{self, Action};
    let ctx = start().await;
    let core = &ctx.app.core;
    let mut people = Vec::new();
    for name in ["friend", "fof", "follower", "stranger", "minor", "ageless", "blocked", "blocker", "banned"] {
        people.push(ctx.app.user(name).await);
    }
    let [friend, fof, follower, _, minor, ageless, blocked, blocker, banned] = people.as_slice() else {
        unreachable!()
    };
    let (teen, adult, gone) = (ctx.app.user("teen").await, ctx.app.user("adult").await, ctx.app.user("gone").await);
    for target in [&teen, &adult, &gone] {
        ctx.befriend(target, friend).await;
        ctx.follow(follower, target).await;
        ctx.block(target, blocked).await;
        ctx.block(blocker, target).await;
    }
    ctx.befriend(friend, fof).await;
    ctx.make_minor(minor).await;
    ctx.make_minor(&teen).await;
    sqlx::query("UPDATE users SET birthdate = NULL WHERE id = $1").bind(ageless.id).execute(&core.db).await.unwrap();
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = ANY($1)")
        .bind(vec![banned.id, gone.id])
        .execute(&core.db)
        .await
        .unwrap();

    let mut actors: Vec<Uuid> = people.iter().map(|person| person.id).collect();
    for target in [teen.id, adult.id, gone.id] {
        actors.push(target);
        for action in Action::ALL {
            let mut each = std::collections::HashSet::new();
            for actor in &actors {
                if reach::may(core, Some(*actor), target, action).await.unwrap() {
                    each.insert(*actor);
                }
            }
            assert_eq!(reach::actors_who_may(core, &actors, target, action).await.unwrap(), each, "{action:?}");
        }
    }
    let to_teen = reach::actors_who_may(core, &actors, teen.id, Action::Follow).await.unwrap();
    assert!(to_teen.contains(&minor.id) && to_teen.contains(&fof.id));
    assert!([follower, ageless, blocked, blocker].iter().all(|person| !to_teen.contains(&person.id)));
    assert!(reach::actors_who_may(core, &actors, gone.id, Action::Follow).await.unwrap().is_empty());
}

#[tokio::test]
async fn locked_accounts_approve_followers_and_declining_is_silent() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (lock, fan, other) = (ctx.app.user("lock").await, ctx.app.user("fan").await, ctx.app.user("other").await);
    ctx.set_locked(&lock, true).await;
    let mut lock_devices = ctx.app.listen_user(lock.id).await;

    let asked = ctx.follow(&fan, &lock).await;
    assert_eq!(state(&asked), FollowState::FOLLOW_STATE_REQUESTED);
    let request = asked.request.into_option().unwrap();
    assert!(matches!(next_push(&mut lock_devices).await, Some(Push::FollowRequestReceived(r)) if r.id == request.id));
    assert_eq!(ctx.notifications_for(lock.id, "social.follow_request").await.len(), 1);
    assert!(!graph::follows(core, fan.id, lock.id).await.unwrap());
    assert_eq!(
        state(&ctx.follow(&fan, &lock).await),
        FollowState::FOLLOW_STATE_REQUESTED,
        "asking again returns the request"
    );
    let incoming = requests(&ctx, &lock, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await;
    assert_eq!((incoming.requests.len(), incoming.incoming_count), (1, 1));
    assert_eq!(
        respond(&ctx, &other, &request.id, true).await.unwrap_err().reason,
        "REQUEST_NOT_FOUND",
        "only the recipient answers"
    );

    let mut fan_devices = ctx.app.listen_user(fan.id).await;
    let approved = respond(&ctx, &lock, &request.id, true).await.unwrap();
    assert_eq!(id_of(approved.follower.as_option().unwrap().user.as_option().unwrap()), fan.id);
    assert!(graph::follows(core, fan.id, lock.id).await.unwrap());
    assert!(
        matches!(next_push(&mut fan_devices).await, Some(Push::FollowRequestApproved(e)) if id_of(e.user.as_option().unwrap()) == lock.id)
    );
    assert_eq!(ctx.notifications_for(fan.id, "social.follow_approved").await.len(), 1);
    assert_eq!(respond(&ctx, &lock, &request.id, true).await.unwrap_err().reason, "REQUEST_NOT_FOUND", "answered once");

    // Declining: the requester keeps seeing a pending request.
    let declined = ctx.follow(&other, &lock).await.request.into_option().unwrap();
    assert!(respond(&ctx, &lock, &declined.id, false).await.unwrap().follower.as_option().is_none());
    assert_eq!(
        requests(&ctx, &lock, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await.incoming_count,
        0
    );
    assert_eq!(
        requests(&ctx, &other, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_OUTGOING).await.requests.len(),
        1
    );
    assert_eq!(state(&ctx.follow(&other, &lock).await), FollowState::FOLLOW_STATE_REQUESTED);
    assert_eq!(
        summary(&ctx, &other, &lock).await.relation.as_option().unwrap().following.as_known(),
        Some(FollowState::FOLLOW_STATE_REQUESTED)
    );
}

#[tokio::test]
async fn requests_can_be_withdrawn_and_unlocking_approves_the_waiting_ones() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (lock, waiting, declined, withdrawn) = (
        ctx.app.user("lock").await,
        ctx.app.user("waiting").await,
        ctx.app.user("declined").await,
        ctx.app.user("withdrawn").await,
    );
    ctx.set_locked(&lock, true).await;
    ctx.follow(&waiting, &lock).await;
    let no = ctx.follow(&declined, &lock).await.request.into_option().unwrap();
    respond(&ctx, &lock, &no.id, false).await.unwrap();
    let gone = ctx.follow(&withdrawn, &lock).await.request.into_option().unwrap();

    let mut lock_devices = ctx.app.listen_user(lock.id).await;
    let _: CancelFollowRequestResponse = ctx
        .follows(
            "CancelFollowRequest",
            &withdrawn,
            &CancelFollowRequestRequest { request_id: gone.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(matches!(next_push(&mut lock_devices).await, Some(Push::FollowRequestCancelledId(id)) if id == gone.id));
    assert_eq!(ctx.app.events_by("social.follow.request_withdrawn", withdrawn.id).await.len(), 1);
    let again: Result<CancelFollowRequestResponse, _> = ctx
        .follows(
            "CancelFollowRequest",
            &withdrawn,
            &CancelFollowRequestRequest { request_id: gone.id.clone(), ..Default::default() },
        )
        .await;
    assert_eq!(again.unwrap_err().reason, "REQUEST_NOT_FOUND");

    assert_eq!(ctx.unlock(&lock).await, 1);
    assert!(matches!(next_push(&mut lock_devices).await, Some(Push::FollowRequestsApprovedCount(1))));
    assert!(graph::follows(core, waiting.id, lock.id).await.unwrap());
    assert!(!graph::follows(core, declined.id, lock.id).await.unwrap(), "a declined request is not approved");
    // ...but it is dropped: its sender sees an open account they do not follow.
    assert!(
        requests(&ctx, &declined, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_OUTGOING).await.requests.is_empty()
    );
    assert_eq!(
        summary(&ctx, &declined, &lock).await.relation.as_option().unwrap().following.as_known(),
        Some(FollowState::FOLLOW_STATE_NONE)
    );
    assert_eq!(ctx.notifications_for(waiting.id, "social.follow_approved").await.len(), 1);
    assert_eq!(state(&ctx.follow(&withdrawn, &lock).await), FollowState::FOLLOW_STATE_FOLLOWING, "open now");
    assert_eq!(ctx.app.events_by("social.follow.settings_changed", lock.id).await.len(), 2);
}

/// Delivers an identity event about `user` (no relay runs in tests).
async fn deliver(ctx: &Ctx, user: &TestUser, topic: &str, data: serde_json::Value) {
    let event = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: topic.into(),
        actor_id: Some(user.id),
        occurred_at: chrono::Utc::now(),
        data,
    };
    ctx.social.handle_event(&event).await.unwrap();
}

/// Delivers `identity.user.created` for `user`, signed up as a minor or not.
async fn created(ctx: &Ctx, user: &TestUser, minor: bool) {
    let data = serde_json::json!({ "user_id": user.id, "handle": user.handle, "invite_code": "", "minor": minor });
    deliver(ctx, user, "identity.user.created", data).await;
}

async fn locked(ctx: &Ctx, user: &TestUser) -> bool {
    let settings: GetFollowSettingsResponse =
        ctx.follows("GetFollowSettings", user, &GetFollowSettingsRequest::default()).await.unwrap();
    settings.settings.as_option().unwrap().locked
}

#[tokio::test]
async fn minors_start_locked_and_birthdays_change_nothing() {
    let ctx = start().await;
    let (teen, adult, late) = (ctx.app.user("teen").await, ctx.app.user("adult").await, ctx.app.user("late").await);
    ctx.make_minor(&teen).await;
    created(&ctx, &teen, true).await;
    created(&ctx, &adult, false).await;
    assert!(locked(&ctx, &teen).await);
    assert!(!locked(&ctx, &adult).await);
    // (A fellow minor: an adult stranger may not ask, the reach policy says.)
    let peer = ctx.app.user("peer").await;
    ctx.make_minor(&peer).await;
    assert_eq!(state(&ctx.follow(&peer, &teen).await), FollowState::FOLLOW_STATE_REQUESTED);

    // The 18th birthday passes: nothing anyone can see changes.
    sqlx::query("UPDATE users SET birthdate = current_date - interval '18 years 1 day' WHERE id = $1")
        .bind(teen.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(locked(&ctx, &teen).await, "the lock does not lift itself");
    assert!(summary(&ctx, &adult, &teen).await.locked);
    // Nor does a birthdate alone lock an account after it was created.
    ctx.make_minor(&late).await;
    assert!(!locked(&ctx, &late).await);
    // A redelivered sign-up event does not undo the owner's own choice.
    ctx.set_locked(&teen, false).await;
    ctx.make_minor(&teen).await;
    created(&ctx, &teen, true).await;
    assert!(!locked(&ctx, &teen).await);
}

#[tokio::test]
async fn an_older_account_giving_a_minors_birthdate_is_locked_then() {
    let ctx = start().await;
    let (teen, adult, chose) = (ctx.app.user("teen").await, ctx.app.user("adult").await, ctx.app.user("chose").await);
    let given = |user: &TestUser, minor: bool| serde_json::json!({ "user_id": user.id, "minor": minor });
    deliver(&ctx, &teen, "identity.user.birthdate_given", given(&teen, true)).await;
    deliver(&ctx, &teen, "identity.user.birthdate_given", given(&teen, true)).await;
    // What lists the account's posts is told, once.
    let told = ctx.app.events("social.follow.settings_changed").await;
    let told: Vec<_> = told.iter().filter(|e| e.data["user_id"] == teen.id.to_string()).collect();
    assert_eq!(told.len(), 1);
    assert_eq!(told[0].data["locked"], true);
    deliver(&ctx, &adult, "identity.user.birthdate_given", given(&adult, false)).await;
    assert!(locked(&ctx, &teen).await);
    assert!(!locked(&ctx, &adult).await);
    // A setting the account chose before stays, and so does a later choice
    // when the event comes again.
    ctx.set_locked(&chose, false).await;
    deliver(&ctx, &chose, "identity.user.birthdate_given", given(&chose, true)).await;
    assert!(!locked(&ctx, &chose).await);
    ctx.set_locked(&teen, false).await;
    deliver(&ctx, &teen, "identity.user.birthdate_given", given(&teen, true)).await;
    assert!(!locked(&ctx, &teen).await);
}

#[tokio::test]
async fn lists_show_followers_following_mutuals_and_known_followers() {
    let ctx = start().await;
    let (star, a, b, c, viewer) = (
        ctx.app.user("star").await,
        ctx.app.user("a").await,
        ctx.app.user("b").await,
        ctx.app.user("c").await,
        ctx.app.user("viewer").await,
    );
    for fan in [&a, &b, &c] {
        ctx.follow(fan, &star).await;
    }
    ctx.follow(&star, &a).await;
    ctx.follow(&viewer, &b).await;

    let mut followers = follow_list_ids(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_FOLLOWERS).await;
    followers.sort();
    let mut expected = vec![a.id, b.id, c.id];
    expected.sort();
    assert_eq!(followers, expected);
    assert_eq!(follow_list_ids(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_FOLLOWING).await, vec![a.id]);
    assert_eq!(follow_list_ids(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_MUTUALS).await, vec![a.id]);
    assert_eq!(follow_list_ids(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_KNOWN_FOLLOWERS).await, vec![b.id]);
    let s = summary(&ctx, &viewer, &star).await;
    assert_eq!((s.follower_count, s.known_follower_count, s.known_followers.len()), (3, 1, 1));

    // Each row carries the viewer's relationship to that person.
    let list = follow_list(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.unwrap();
    let row_b = list.entries.iter().find(|e| id_of(e.user.as_option().unwrap()) == b.id).unwrap();
    assert_eq!(row_b.relation.as_option().unwrap().following.as_known(), Some(FollowState::FOLLOW_STATE_FOLLOWING));
    assert_eq!(list.total, 3);

    // Paging and the name filter.
    let first: ListFollowsResponse = ctx
        .follows(
            "ListFollows",
            &viewer,
            &ListFollowsRequest {
                user_id: star.id.to_string(),
                page: tokuly_proto::common::PageRequest { limit: 2, ..Default::default() }.into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(first.entries.len(), 2);
    let cursor = first.page.as_option().unwrap().next_cursor.clone();
    assert!(!cursor.is_empty());
    let second: ListFollowsResponse = ctx
        .follows(
            "ListFollows",
            &viewer,
            &ListFollowsRequest {
                user_id: star.id.to_string(),
                page: tokuly_proto::common::PageRequest { limit: 2, cursor, ..Default::default() }.into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(second.entries.len(), 1);
    let filtered: ListFollowsResponse = ctx
        .follows(
            "ListFollows",
            &viewer,
            &ListFollowsRequest { user_id: star.id.to_string(), query: c.handle.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!((filtered.entries.len(), filtered.total), (1, 1));

    // Someone in a block with the viewer is left out of list and count alike.
    ctx.block(&c, &viewer).await;
    assert_eq!(follow_list(&ctx, &viewer, star.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.unwrap().total, 2);
    assert_eq!(summary(&ctx, &viewer, &star).await.follower_count, 2);
    assert_eq!(summary(&ctx, &star, &star).await.follower_count, 3, "the owner's own count is whole");
    // Suspended accounts drop out for everyone.
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(a.id).execute(&ctx.app.core.db).await.unwrap();
    assert_eq!(summary(&ctx, &star, &star).await.follower_count, 2);
}

#[tokio::test]
async fn a_locked_accounts_lists_are_for_its_followers_and_friends() {
    let ctx = start().await;
    let (lock, follower, friend, stranger) = (
        ctx.app.user("lock").await,
        ctx.app.user("follower").await,
        ctx.app.user("friend").await,
        ctx.app.user("stranger").await,
    );
    ctx.follow(&follower, &lock).await;
    ctx.befriend(&friend, &lock).await;
    ctx.set_locked(&lock, true).await;
    assert_eq!(
        follow_list(&ctx, &stranger, lock.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.unwrap_err().reason,
        "FOLLOW_LIST_PRIVATE"
    );
    assert!(follow_list(&ctx, &follower, lock.id, FollowList::FOLLOW_LIST_FOLLOWING).await.is_ok());
    assert!(follow_list(&ctx, &friend, lock.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.is_ok());
    assert!(follow_list(&ctx, &lock, lock.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.is_ok());
    let s = summary(&ctx, &stranger, &lock).await;
    assert!(s.locked && s.known_followers.is_empty());
    assert_eq!(s.follower_count, 1, "counts stay visible");
    ctx.block(&lock, &stranger).await;
    assert_eq!(
        follow_list(&ctx, &stranger, lock.id, FollowList::FOLLOW_LIST_FOLLOWERS).await.unwrap_err().reason,
        "USER_NOT_FOUND"
    );
}

#[tokio::test]
async fn removing_a_follower_and_blocking_end_follows_silently() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (owner, fan, rival, asker) = (
        ctx.app.user("owner").await,
        ctx.app.user("fan").await,
        ctx.app.user("rival").await,
        ctx.app.user("asker").await,
    );
    ctx.follow(&fan, &owner).await;
    ctx.follow(&rival, &owner).await;
    ctx.follow(&owner, &rival).await;
    let mut fan_devices = ctx.app.listen_user(fan.id).await;
    let _: RemoveFollowerResponse = ctx
        .follows("RemoveFollower", &owner, &RemoveFollowerRequest { user_id: fan.id.to_string(), ..Default::default() })
        .await
        .unwrap();
    assert!(!graph::follows(core, fan.id, owner.id).await.unwrap());
    assert!(pushes(&mut fan_devices, QUIET).await.is_empty(), "the removed follower is not told");
    assert_eq!(state(&ctx.follow(&fan, &owner).await), FollowState::FOLLOW_STATE_FOLLOWING, "they may follow again");

    // A block ends follows in both directions and requests too.
    ctx.set_locked(&rival, true).await;
    ctx.follow(&asker, &rival).await;
    ctx.follow(&rival, &asker).await;
    ctx.block(&owner, &rival).await;
    assert!(
        !graph::follows(core, rival.id, owner.id).await.unwrap()
            && !graph::follows(core, owner.id, rival.id).await.unwrap()
    );
    assert!(graph::following_ids(core, owner.id).await.unwrap().is_empty());
    let removed = ctx.app.events_by("social.follow.removed", owner.id).await;
    assert_eq!(removed.iter().filter(|e| e.data["reason"] == "blocked").count(), 2);
    ctx.block(&rival, &asker).await;
    assert!(
        requests(&ctx, &rival, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await.requests.is_empty()
    );
    assert!(
        requests(&ctx, &asker, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_OUTGOING).await.requests.is_empty()
    );
}

#[tokio::test]
async fn followers_mute_and_choose_notifications_privately() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let (fan, star, quiet) = (ctx.app.user("fan").await, ctx.app.user("star").await, ctx.app.user("quiet").await);
    let prefs = |user_id: Uuid, muted: Option<bool>, mute_seconds: i64, notify: Option<FollowNotifyLevel>| {
        UpdateFollowPrefsRequest {
            user_id: user_id.to_string(),
            muted,
            mute_seconds,
            notify_level: notify.map(Into::into),
            ..Default::default()
        }
    };
    let not_following: Result<UpdateFollowPrefsResponse, _> =
        ctx.follows("UpdateFollowPrefs", &fan, &prefs(star.id, Some(true), 0, None)).await;
    assert_eq!(not_following.unwrap_err().reason, "NOT_FOLLOWING");
    ctx.follow(&fan, &star).await;
    ctx.follow(&quiet, &star).await;

    let bad: Result<UpdateFollowPrefsResponse, _> =
        ctx.follows("UpdateFollowPrefs", &fan, &prefs(star.id, Some(true), 60, None)).await;
    assert_eq!(bad.unwrap_err().reason, "INVALID_MUTE_DURATION");
    let timed: UpdateFollowPrefsResponse =
        ctx.follows("UpdateFollowPrefs", &fan, &prefs(star.id, Some(true), 3600, None)).await.unwrap();
    let timed = timed.prefs.into_option().unwrap();
    assert!(timed.muted && timed.muted_until.as_option().is_some());
    assert_eq!(graph::muted_followee_ids(core, fan.id).await.unwrap(), vec![star.id]);
    sqlx::query("UPDATE follows SET muted_until = now() - interval '1 minute' WHERE follower_id = $1")
        .bind(fan.id)
        .execute(&core.db)
        .await
        .unwrap();
    assert!(graph::muted_followee_ids(core, fan.id).await.unwrap().is_empty(), "a timed mute runs out by itself");

    let _: UpdateFollowPrefsResponse = ctx
        .follows("UpdateFollowPrefs", &fan, &prefs(star.id, None, 0, Some(FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_ALL)))
        .await
        .unwrap();
    let _: UpdateFollowPrefsResponse = ctx
        .follows(
            "UpdateFollowPrefs",
            &quiet,
            &prefs(star.id, Some(true), 0, Some(FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_ALL)),
        )
        .await
        .unwrap();
    assert_eq!(
        graph::post_notification_recipients(core, star.id).await.unwrap(),
        vec![fan.id],
        "a muted follower gets no post notifications"
    );
    let own = summary(&ctx, &fan, &star).await.prefs.into_option().unwrap();
    assert_eq!(own.notify_level.as_known(), Some(FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_ALL));
    assert!(summary(&ctx, &star, &fan).await.prefs.as_option().is_none(), "the followee learns nothing");
    // The follower's own following list carries the preferences.
    let mine = follow_list(&ctx, &fan, fan.id, FollowList::FOLLOW_LIST_FOLLOWING).await.unwrap();
    assert!(mine.entries[0].prefs.as_option().is_some());
    assert_eq!(
        ctx.app.events_by("social.follow.prefs_changed", fan.id).await.len()
            + ctx.app.events_by("social.follow.prefs_changed", quiet.id).await.len(),
        3
    );
}

#[tokio::test]
async fn the_follow_limit_holds_under_concurrent_follows() {
    let ctx = start_with(SocialConfig { max_following: 3, ..SocialConfig::default() }).await;
    let fan = ctx.app.user("fan").await;
    let mut stars = Vec::new();
    for i in 0..6 {
        stars.push(ctx.app.user(&format!("star{i}")).await);
    }
    // Half of them locked: requests count towards the limit too.
    for star in &stars[..3] {
        ctx.set_locked(star, true).await;
    }
    let results = futures::future::join_all(
        stars
            .iter()
            .map(|star| async { ctx.follows::<_, FollowResponse>("Follow", &fan, &follow_request(star.id)).await }),
    )
    .await;
    let succeeded = results.iter().filter(|r| r.is_ok()).count();
    assert_eq!(succeeded, 3, "{results:?}");
    assert!(results.iter().filter_map(|r| r.as_ref().err()).all(|e| e.reason == "FOLLOW_LIMIT_REACHED"));
}

#[tokio::test]
async fn one_account_following_many_at_once_does_not_starve_the_pool() {
    let ctx = start().await;
    let fan = ctx.app.user("fan").await;
    let mut stars = Vec::new();
    for i in 0..12 {
        let star = ctx.app.user(&format!("star{i}")).await;
        if i % 2 == 0 {
            ctx.set_locked(&star, true).await;
        }
        stars.push(star);
    }
    // More concurrent calls than the test pool has connections, each taking locks.
    let started = std::time::Instant::now();
    let results = futures::future::join_all(
        stars
            .iter()
            .map(|star| async { ctx.follows::<_, FollowResponse>("Follow", &fan, &follow_request(star.id)).await }),
    )
    .await;
    assert!(results.iter().all(|r| r.is_ok()), "{results:?}");
    assert!(started.elapsed() < std::time::Duration::from_secs(20));
    // Unlocking while requests arrive: none is left waiting on an open account.
    let lock = &stars[0];
    let late = ctx.app.user("late").await;
    let (_, _) = tokio::join!(ctx.unlock(lock), async {
        ctx.follows::<_, FollowResponse>("Follow", &late, &follow_request(lock.id)).await
    });
    let left = requests(&ctx, lock, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await;
    assert_eq!(left.incoming_count, 0, "a request stored during the unlock was approved by it");
}

#[tokio::test]
async fn suggestions_come_from_several_signals_and_respect_boundaries() {
    let ctx = start().await;
    let (me, friend, fan, fof, teen, dismissed) = (
        ctx.app.user("me").await,
        ctx.app.user("friend").await,
        ctx.app.user("fan").await,
        ctx.app.user("fof").await,
        ctx.app.user("teen").await,
        ctx.app.user("dismissed").await,
    );
    ctx.befriend(&me, &friend).await;
    ctx.befriend(&friend, &fof).await;
    ctx.befriend(&friend, &teen).await;
    ctx.befriend(&friend, &dismissed).await;
    ctx.make_minor(&teen).await;
    ctx.follow(&fan, &me).await;
    let _: DismissFollowSuggestionResponse = ctx
        .follows(
            "DismissFollowSuggestion",
            &me,
            &DismissFollowSuggestionRequest { user_id: dismissed.id.to_string(), ..Default::default() },
        )
        .await
        .unwrap();

    let list: ListFollowSuggestionsResponse =
        ctx.follows("ListFollowSuggestions", &me, &ListFollowSuggestionsRequest::default()).await.unwrap();
    let by_id: std::collections::HashMap<Uuid, &FollowSuggestion> =
        list.suggestions.iter().map(|s| (id_of(s.user.as_option().unwrap()), s)).collect();
    assert_eq!(by_id[&fan.id].reasons, vec!["FOLLOWS_YOU"]);
    assert_eq!(by_id[&fof.id].reasons, vec!["FRIEND_OF_FRIEND"]);
    assert!(!by_id.contains_key(&friend.id), "friends are not suggested");
    assert!(!by_id.contains_key(&teen.id), "an adult is not shown minors they do not know");
    assert!(!by_id.contains_key(&dismissed.id));
    assert!(!by_id.contains_key(&me.id));
    ctx.follow(&me, &fan).await;
    let list: ListFollowSuggestionsResponse =
        ctx.follows("ListFollowSuggestions", &me, &ListFollowSuggestionsRequest::default()).await.unwrap();
    assert!(
        list.suggestions.iter().all(|s| id_of(s.user.as_option().unwrap()) != fan.id),
        "followed accounts drop out"
    );
}

#[tokio::test]
async fn profiles_carry_a_follow_card() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    ctx.follow(&alice, &bob).await;
    let response: tokuly_proto::identity::GetProfileResponse = ctx
        .app
        .call(
            "tokuly.identity.v1.ProfileService/GetProfile",
            Some(&alice),
            &tokuly_proto::identity::GetProfileRequest {
                by: Some(tokuly_proto::identity::get_profile_request::By::UserId(bob.id.to_string())),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let profile = response.profile.into_option().unwrap();
    let card = profile.cards.iter().find(|c| c.kind == "social.follow").expect("follow card");
    assert_eq!(card.data["follower_count"], "1");
    let stats = profile.stats.as_option().unwrap();
    assert_eq!((stats.follower_count, stats.following_count), (1, 0));
    assert_eq!(card.data["following"], "FOLLOWING");
    assert_eq!(card.path, format!("/u/{}/followers", bob.handle));
    // A suspended account's profile still loads (as far as identity shows it), without the card.
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(bob.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let after: Result<tokuly_proto::identity::GetProfileResponse, _> = ctx
        .app
        .call(
            "tokuly.identity.v1.ProfileService/GetProfile",
            Some(&alice),
            &tokuly_proto::identity::GetProfileRequest {
                by: Some(tokuly_proto::identity::get_profile_request::By::UserId(bob.id.to_string())),
                ..Default::default()
            },
        )
        .await;
    if let Ok(after) = after {
        assert!(after.profile.as_option().unwrap().cards.iter().all(|c| c.kind != "social.follow"));
    }
}

#[tokio::test]
async fn a_block_during_an_unlock_leaves_no_follow_behind() {
    let ctx = start().await;
    let core = &ctx.app.core;
    for round in 0..8 {
        let (lock, fan) = (ctx.app.user(&format!("lock{round}")).await, ctx.app.user(&format!("fan{round}")).await);
        ctx.set_locked(&lock, true).await;
        ctx.follow(&fan, &lock).await;
        // The blocker is either side, in turn.
        let (blocker, blocked) = if round % 2 == 0 { (&lock, &fan) } else { (&fan, &lock) };
        tokio::join!(ctx.unlock(&lock), ctx.block(blocker, blocked));
        assert!(
            !graph::follows(core, fan.id, lock.id).await.unwrap()
                && !graph::follows(core, lock.id, fan.id).await.unwrap(),
            "round {round}: a follow outlived the block"
        );
        assert!(
            requests(&ctx, &lock, FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING).await.requests.is_empty()
        );
    }
}
