//! Whoever loses sight of a trip or a pin is told at once, whatever took it from them, and nobody else is
//! ("Losing sight is told" in `docs/domains/geo.md`).
use crate::common;

use common::*;
use serde_json::json;
use tokuly_proto::geo::{destination::Target, geo_event::Event as Push, *};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

/// Aoi sets out for a point, or for a friend.
async fn set_out(ctx: &Ctx, aoi: &TestUser, target: Target) -> Trip {
    let destination = Destination { target: Some(target), ..Default::default() };
    let request = StartTripRequest { destination: destination.into(), ..Default::default() };
    let response: StartTripResponse = ctx.trips("StartTrip", aoi, &request).await.unwrap();
    response.trip.into_option().unwrap()
}

fn far(home: Point) -> Target {
    Target::Position(Box::new(lat_lng(offset(home, 90.0, 6_000.0))))
}

/// What was pushed of trips: each ID, its revision, and whether it is gone.
async fn trips_told(listener: &mut FrameListener) -> Vec<(String, i64, bool)> {
    let told = pushes(listener, QUIET).await.into_iter().filter_map(|push| match push {
        Push::TripGone(gone) => Some((gone.trip_id, gone.revision, true)),
        Push::TripUpdated(trip) => Some((trip.id, trip.revision, false)),
        _ => None,
    });
    told.collect()
}

async fn lists(ctx: &Ctx, viewer: &TestUser) -> Vec<Trip> {
    let response: ListActiveTripsResponse =
        ctx.trips("ListActiveTrips", viewer, &ListActiveTripsRequest::default()).await.unwrap();
    response.trips
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Cause {
    Frozen,
    Blurred,
    SosOver,
    Unfriended,
    Blocked,
    Banned,
    Deleted,
}

/// Makes `aoi` out of `ren`'s sight.
async fn lose(ctx: &Ctx, cause: Cause, aoi: &TestUser, ren: &TestUser) {
    let db = &ctx.app.core.db;
    let user = json!({ "user_id": aoi.id });
    match cause {
        Cause::Frozen => {
            ctx.ghost(aoi, &[ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
        }
        Cause::Blurred => {
            ctx.ghost(aoi, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
        }
        Cause::SosOver => {
            let running: GetActiveSosResponse =
                ctx.safety("GetActiveSos", aoi, &GetActiveSosRequest::default()).await.unwrap();
            let request = ResolveSosRequest { sos_id: running.mine.id.clone(), ..Default::default() };
            let _: ResolveSosResponse = ctx.safety("ResolveSos", aoi, &request).await.unwrap();
        }
        Cause::Unfriended => ctx.unfriend(aoi, ren).await,
        Cause::Blocked => {
            let request = tokuly_proto::social::BlockUserRequest { user_id: ren.id.to_string(), ..Default::default() };
            let _: tokuly_proto::social::BlockUserResponse =
                ctx.app.call("tokuly.social.v1.FriendService/BlockUser", Some(aoi), &request).await.unwrap();
            ctx.deliver("social.user.blocked", aoi.id, json!({ "user_id": aoi.id, "blocked_id": ren.id })).await;
            let removed = json!({ "user_id": aoi.id, "friend_id": ren.id, "blocked": true });
            ctx.deliver("social.friend.removed", aoi.id, removed).await;
        }
        Cause::Banned => {
            sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(aoi.id).execute(db).await.unwrap();
            ctx.deliver("identity.user.banned", aoi.id, user).await;
        }
        Cause::Deleted => ctx.deliver("identity.user.deleted", aoi.id, user).await,
    }
}

/// Every way there is to lose sight of somebody who is on their way, for one who saw the trip.
#[tokio::test]
async fn whoever_loses_sight_of_a_traveller_is_told_that_the_trip_is_gone() {
    let ctx = start().await;
    use Cause::*;
    let each = [Frozen, Blurred, SosOver, Unfriended, Blocked, Banned, Deleted].map(async |cause| {
        let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
        ctx.befriend(&aoi, &ren).await;
        let home = somewhere();
        ctx.at(&aoi, home).await;
        if cause == SosOver {
            // Ren sees them for as long as the SOS runs.
            ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
        }
        let trip = set_out(&ctx, &aoi, far(home)).await;
        if cause == SosOver {
            assert!(lists(&ctx, &ren).await.is_empty());
            let _: TriggerSosResponse = ctx.safety("TriggerSos", &aoi, &TriggerSosRequest::default()).await.unwrap();
        }
        let seen = lists(&ctx, &ren).await;
        assert_eq!(seen.len(), 1, "{cause:?}");
        let mut rens = ctx.open_app(&ren).await;
        lose(&ctx, cause, &aoi, &ren).await;
        let told = trips_told(&mut rens).await;
        let gone: Vec<_> = told.iter().filter(|(.., gone)| *gone).collect();
        assert!(
            matches!(gone[..], [(id, revision, _)] if *id == trip.id && *revision >= seen[0].revision),
            "{cause:?}: {told:?}"
        );
        assert_eq!(told.last().map(|(.., gone)| *gone), Some(true), "{cause:?}: nothing brings it back: {told:?}");
    });
    futures::future::join_all(each).await;
}

/// The trip towards a friend says where that friend is: who loses sight of them loses it too.
#[tokio::test]
async fn a_trip_towards_somebody_out_of_sight_is_gone_too() {
    let ctx = start().await;
    let (aoi, ren, kai) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("kai").await);
    for (a, b) in [(&aoi, &ren), (&aoi, &kai), (&ren, &kai)] {
        ctx.befriend(a, b).await;
    }
    let home = somewhere();
    ctx.at(&aoi, home).await;
    ctx.at(&kai, offset(home, 0.0, 4_000.0)).await;
    let trip = set_out(&ctx, &aoi, Target::UserId(kai.id.to_string())).await;
    let (mut rens, mut kais) = (ctx.open_app(&ren).await, ctx.open_app(&kai).await);

    ctx.ghost(&kai, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let told = trips_told(&mut rens).await;
    assert!(matches!(&told[..], [(id, _, true)] if *id == trip.id), "{told:?}");
    assert!(trips_told(&mut kais).await.is_empty(), "nothing changed for Kai");
    // Back in sight, the trip is there again, and no push of it can be taken for a late one.
    ctx.ghost(&kai, &[&ren], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    let back = trips_told(&mut rens).await;
    assert!(matches!(&back[..], [(id, revision, false)] if *id == trip.id && *revision > told[0].1), "{back:?}");

    // Kai's account goes, and the trip with it: from its traveller's own map as well.
    let mut aois = ctx.open_app(&aoi).await;
    ctx.deliver("identity.user.deleted", kai.id, json!({ "user_id": kai.id })).await;
    for listener in [&mut rens, &mut aois] {
        let told = trips_told(listener).await;
        assert!(matches!(&told[..], [(id, _, true)] if *id == trip.id), "{told:?}");
    }
}

/// Being told that a trip is gone says that there was one.
#[tokio::test]
async fn whoever_never_saw_the_trip_is_told_nothing() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let home = somewhere();
    ctx.at(&aoi, home).await;
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let mut rens = ctx.open_app(&ren).await;
    set_out(&ctx, &aoi, far(home)).await;
    ctx.at(&aoi, offset(home, 90.0, 500.0)).await;
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    ctx.unfriend(&aoi, &ren).await;
    assert_eq!(trips_told(&mut rens).await, []);
}

/// An arrival time on its way when a friendship ends: what is delivered goes by the rules of its delivery.
#[tokio::test]
async fn an_arrival_time_that_crosses_the_end_of_a_friendship_does_not_bring_the_trip_back() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let home = somewhere();
    ctx.at(&aoi, home).await;
    let trip = set_out(&ctx, &aoi, far(home)).await;
    let mut rens = ctx.open_app(&ren).await;

    // The new arrival time waits for the trip's row, and the friendship ends meanwhile.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    let row = Uuid::parse_str(&trip.id).unwrap();
    sqlx::query("SELECT 1 FROM geo_trips WHERE id = $1 FOR UPDATE").bind(row).execute(&mut *held).await.unwrap();
    let ends = async {
        // Its event is handled after the arrival time was: until then nothing else took the trip away.
        let request = tokuly_proto::social::RemoveFriendRequest { user_id: ren.id.to_string(), ..Default::default() };
        let _: tokuly_proto::social::RemoveFriendResponse =
            ctx.app.call("tokuly.social.v1.FriendService/RemoveFriend", Some(&aoi), &request).await.unwrap();
    };
    ctx.app.once_it_waits(held, ctx.at(&aoi, offset(home, 90.0, 3_000.0)), ends).await;
    let told = trips_told(&mut rens).await;
    assert!(matches!(&told[..], [(id, _, true)] if *id == trip.id), "{told:?}");
}

/// Back under a default that never showed them anything.
#[tokio::test]
async fn a_timed_rule_that_ends_with_nothing_to_show_takes_the_pin_away() {
    let ctx = start().await;
    let (aoi, ren, kai) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("kai").await);
    ctx.befriend(&aoi, &ren).await;
    ctx.befriend(&aoi, &kai).await;
    // Friends see nothing, except Ren for an hour.
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_PRECISE, 3600).await.unwrap();
    ctx.at(&aoi, somewhere()).await;
    assert!(ctx.seen_by(&ren, &aoi).await.is_some() && ctx.seen_by(&kai, &aoi).await.is_none());
    let (mut rens, mut kais) = (ctx.open_app(&ren).await, ctx.open_app(&kai).await);

    sqlx::query(
        "UPDATE geo_ghost_rules SET until = now() - interval '1 second' WHERE owner_id = $1 AND viewer_id = $2",
    )
    .bind(aoi.id)
    .bind(ren.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.app.core.cache.del(&format!("geo:ctx:{}", aoi.id.simple())).await.unwrap();
    assert!(ctx.geo.expire_ghost_rules().await.unwrap() >= 1);
    assert!(ctx.seen_by(&ren, &aoi).await.is_none());
    let removed = |told: Vec<Push>| told.iter().filter(|push| matches!(push, Push::LocationRemovedUserId(_))).count();
    assert_eq!(removed(pushes(&mut rens, QUIET).await), 1);
    assert!(pushes(&mut kais, QUIET).await.is_empty(), "who saw nothing hears nothing");
}
