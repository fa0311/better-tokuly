//! An end is stored once and found by nobody again. Whoever stored it may be gone before anybody was told: that is owed
//! from the same transaction ("Losing sight is told" in `docs/domains/geo.md`).
use crate::common;

use common::*;
use tokio::sync::Mutex;
use tokuly_core::jobs::JobKind;
use tokuly_proto::geo::{destination::Target, geo_event::Event as Push, *};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

/// The tests here share a database: one that tells would tell for the other, which looks at what is not told yet.
static ALONE: Mutex<()> = Mutex::const_new(());

async fn stop(ctx: Ctx) {
    ctx.app.core.shutdown.cancel();
    ctx.app.core.jobs.stopped(std::time::Duration::from_secs(10)).await;
}

/// Sets out for a point this far to the east.
async fn set_out(ctx: &Ctx, user: &TestUser, home: Point, meters: f64) -> Trip {
    let target = Target::Position(Box::new(lat_lng(offset(home, 90.0, meters))));
    let destination = Destination { target: Some(target), ..Default::default() };
    let request = StartTripRequest { destination: destination.into(), ..Default::default() };
    let response: StartTripResponse = ctx.trips("StartTrip", user, &request).await.unwrap();
    response.trip.into_option().unwrap()
}

/// How often each of these trips was pushed as one that is over.
async fn ends(listener: &mut FrameListener, trips: &[Trip]) -> Vec<usize> {
    let told = pushes(listener, QUIET).await;
    let of = |id: &str| {
        let over = |push: &&Push| matches!(push, Push::TripUpdated(trip) if trip.id == id && trip.status != TripStatus::TRIP_STATUS_ACTIVE);
        told.iter().filter(over).count()
    };
    trips.iter().map(|trip| of(&trip.id)).collect()
}

#[tokio::test]
async fn the_end_of_a_trip_is_told_when_whoever_stored_it_is_gone() {
    let _alone = ALONE.lock().await;
    let ctx = start_untold(Default::default()).await;
    let (ren, kai) = (ctx.app.user("ren").await, ctx.app.user("kai").await);
    // One ends it, one is on the way for too long, one sets out again.
    let travellers = [ctx.app.user("aoi").await, ctx.app.user("sora").await, ctx.app.user("yui").await];
    let (home, mut trips) = (somewhere(), Vec::new());
    for traveller in &travellers {
        ctx.befriend(traveller, &ren).await;
        ctx.befriend(traveller, &kai).await;
        ctx.ghost(traveller, &[&kai], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
        ctx.at(traveller, home).await;
        trips.push(set_out(&ctx, traveller, home, 6_000.0).await);
    }
    let (mut rens, mut kais) = (ctx.open_app(&ren).await, ctx.open_app(&kai).await);

    let request = EndTripRequest { trip_id: trips[0].id.clone(), ..Default::default() };
    let _: EndTripResponse = ctx.trips("EndTrip", &travellers[0], &request).await.unwrap();
    sqlx::query("UPDATE geo_trips SET started_at = now() - interval '25 hours' WHERE user_id = $1")
        .bind(travellers[1].id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.geo.expire_trips().await.unwrap();
    set_out(&ctx, &travellers[2], home, 9_000.0).await;

    assert_eq!(ends(&mut rens, &trips).await, [0, 0, 0], "nobody is there to tell");
    for trip in &trips {
        assert!(ctx.app.job_waits(JobKind::worker("geo.tell"), &trip.id).await, "it is owed");
    }
    // Sees the travellers from now on, and never had the trips that are over.
    for traveller in &travellers {
        ctx.ghost(traveller, &[&kai], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    }

    ctx.tell();
    for trip in &trips {
        ctx.told_about(&trip.id).await;
    }
    let told = ends(&mut rens, &trips).await;
    assert!(told.iter().all(|times| *times >= 1), "{told:?}");
    assert_eq!(ends(&mut kais, &trips).await, [0, 0, 0], "no news for whoever did not have them");
    let on_maps: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_trips WHERE id = ANY($1) AND seen_by <> '{}'")
        .bind(trips.iter().map(|trip| Uuid::parse_str(&trip.id).unwrap()).collect::<Vec<_>>())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(on_maps, 0);
    stop(ctx).await;
}

/// The same of a ghost rule whose time is up: no later run finds it.
#[tokio::test]
async fn the_end_of_a_timed_rule_is_told_also_when_whoever_stored_it_is_gone() {
    let _alone = ALONE.lock().await;
    let ctx = start_untold(Default::default()).await;
    let (aoi, ren, kai) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("kai").await);
    ctx.befriend(&aoi, &ren).await;
    ctx.befriend(&aoi, &kai).await;
    // Friends see nothing, except Ren for an hour.
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_PRECISE, 3600).await.unwrap();
    let home = somewhere();
    ctx.at(&aoi, home).await;
    let trip = set_out(&ctx, &aoi, home, 6_000.0).await;
    let (mut rens, mut kais) = (ctx.open_app(&ren).await, ctx.open_app(&kai).await);
    sql(
        &ctx,
        "UPDATE geo_ghost_rules SET until = now() - interval '1 second' WHERE owner_id = $1 AND until IS NOT NULL",
        aoi.id,
    )
    .await;
    ctx.app.core.cache.del(&format!("geo:ctx:{}", aoi.id.simple())).await.unwrap();
    assert_eq!(ctx.geo.expire_ghost_rules().await.unwrap(), 1);
    assert_eq!(ctx.geo.expire_ghost_rules().await.unwrap(), 0, "found once");
    assert!(pushes(&mut rens, QUIET).await.is_empty(), "nobody is there to tell");

    ctx.tell();
    ctx.told_about(aoi.id).await;
    let told = pushes(&mut rens, QUIET).await;
    let removed = |push: &Push| matches!(push, Push::LocationRemovedUserId(id) if *id == aoi.id.to_string());
    assert_eq!(told.iter().filter(|push| removed(push)).count(), 1, "{told:?}");
    assert!(told.iter().any(|push| matches!(push, Push::TripGone(gone) if gone.trip_id == trip.id)), "{told:?}");
    assert!(pushes(&mut kais, QUIET).await.is_empty(), "who saw nothing hears nothing");
    stop(ctx).await;
}
