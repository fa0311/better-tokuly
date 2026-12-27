//! Whom a notification about where somebody is reaches is decided where it is
//! written: whoever stops seeing them before that is not told, though every
//! cache still says that they do (`tokuly_geo::sight`).
use crate::common::*;

use std::time::Instant;

use chrono::Utc;
use tokuly_geo::sight;
use tokuly_proto::{
    common::Visibility,
    geo::{
        check_in_request::Where as CheckInWhere, create_place_alert_request::Where, destination::Target,
        geo_event::Event as Push, *,
    },
};
use tokuly_testkit::TestUser;

/// What comes between somebody and a friend who saw them.
#[derive(Debug, Clone, Copy, PartialEq)]
enum Change {
    Hidden,
    FriendshipEnded,
    Block,
}
use Change::{Block, FriendshipEnded, Hidden};

const EVERY_CHANGE: [Change; 3] = [Hidden, FriendshipEnded, Block];

/// The rows as `change` leaves them, before a cache or an event follows. (The
/// API would wait for the telling that these tests hold up.)
async fn comes_between(ctx: &Ctx, change: Change, person: &TestUser, friend: &TestUser) {
    let statements: &[&'static str] = match change {
        Hidden => &["INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since) VALUES ($1, $2, 3, now())"],
        FriendshipEnded => &["DELETE FROM friendships WHERE (user_id, friend_id) IN (($1, $2), ($2, $1))"],
        Block => &[
            "DELETE FROM friendships WHERE (user_id, friend_id) IN (($1, $2), ($2, $1))",
            "INSERT INTO user_blocks (blocker_id, blocked_id) VALUES ($1, $2)",
        ],
    };
    for statement in statements {
        sqlx::query(*statement).bind(person.id).bind(friend.id).execute(&ctx.app.core.db).await.unwrap();
    }
}

/// Runs `work`, which tells of `person`, and lets `change` come between them
/// and `friend` while it waits to hold them.
async fn told_after<T>(
    ctx: &Ctx,
    work: impl Future<Output = T>,
    change: Change,
    person: &TestUser,
    friend: &TestUser,
) -> T {
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sight::hold_alone(&mut held, person.id).await.unwrap();
    ctx.app.once_it_waits(held, work, comes_between(ctx, change, person, friend)).await
}

/// Nothing of `kind` went to `lost`, who stopped seeing somebody, one to `still`.
async fn assert_told(ctx: &Ctx, kind: &str, change: Change, lost: &TestUser, still: &TestUser) {
    let told = async |user: &TestUser| ctx.notifications_for(user.id, kind).await.len();
    assert_eq!((told(lost).await, told(still).await), (0, 1), "{kind} after {change:?}");
}

async fn people<const N: usize>(ctx: &Ctx, names: [&str; N]) -> [TestUser; N] {
    let mut people = Vec::new();
    for name in names {
        people.push(ctx.app.user(name).await);
    }
    people.try_into().unwrap_or_else(|_| unreachable!())
}

fn trip_to(target: Target, with: &[&TestUser]) -> StartTripRequest {
    StartTripRequest {
        destination: Destination { target: Some(target), name: "駅".into(), ..Default::default() }.into(),
        mode: TravelMode::TRAVEL_MODE_WALK.into(),
        share_with_user_ids: with.iter().map(|user| user.id.to_string()).collect(),
        notify_on_arrival: true,
        ..Default::default()
    }
}

async fn start_trip(ctx: &Ctx, user: &TestUser, request: StartTripRequest) {
    let _: StartTripResponse = ctx.trips("StartTrip", user, &request).await.unwrap();
}

#[tokio::test]
async fn nobody_is_told_of_a_gathering_they_stopped_seeing() {
    for change in EVERY_CHANGE {
        let ctx = start().await;
        let [aoi, kai, ren, mio] = people(&ctx, ["aoi", "kai", "ren", "mio"]).await;
        for (a, b) in [(&aoi, &kai), (&ren, &aoi), (&ren, &kai), (&mio, &aoi), (&mio, &kai)] {
            ctx.befriend(a, b).await;
        }
        let (spot, t) = (somewhere(), Utc::now());
        let beside = offset(spot, 90.0, 8.0);
        seen_at(&ctx, &aoi, spot, t, &[300, 270, 240]).await;
        seen_at(&ctx, &kai, beside, t, &[300, 270, 240]).await;
        seen_at(&ctx, &aoi, spot, t, &[200]).await;
        // The gathering forms with this one.
        told_after(&ctx, seen_at(&ctx, &kai, beside, t, &[110]), change, &aoi, &ren).await;
        assert_told(&ctx, "geo.gathering", change, &ren, &mio).await;
    }
}

/// Two readings of one gathering cross: the older one, held up before it tells, is the last to.
#[tokio::test]
async fn an_older_reading_does_not_show_a_gathering_a_later_one_found_closed() {
    let ctx = start().await;
    let [aoi, kai, ren, mio] = people(&ctx, ["aoi", "kai", "ren", "mio"]).await;
    for (a, b) in [(&aoi, &kai), (&ren, &aoi), (&ren, &kai), (&mio, &aoi), (&mio, &kai)] {
        ctx.befriend(a, b).await;
    }
    let (mut rens, mut mios) = (ctx.open_app(&ren).await, ctx.open_app(&mio).await);
    let (spot, t) = (somewhere(), Utc::now());
    let beside = offset(spot, 90.0, 8.0);
    seen_at(&ctx, &aoi, spot, t, &[300, 270, 240]).await;
    seen_at(&ctx, &kai, beside, t, &[300, 270, 240]).await;
    seen_at(&ctx, &aoi, spot, t, &[200]).await;
    // It forms with this one, which has read who sees it when it waits.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sight::hold_alone(&mut held, aoi.id).await.unwrap();
    let forms = seen_at(&ctx, &kai, beside, t, &[110]);
    ctx.app.once_it_waits(held, forms, ctx.unfriend(&aoi, &ren)).await;
    let shown = async |app| pushes(app, QUIET).await.iter().any(|push| matches!(push, Push::GatheringUpdated(_)));
    assert!(!shown(&mut rens).await, "shown to somebody who is no friend any more");
    assert!(shown(&mut mios).await, "who still sees it is shown it");
}

#[tokio::test]
async fn a_gathering_is_announced_without_a_place_whose_owner_has_just_blocked_the_reader() {
    let ctx = start().await;
    let [aoi, kai, mio, ren, owner] = people(&ctx, ["aoi", "kai", "mio", "ren", "owner"]).await;
    for (a, b) in [(&aoi, &kai), (&mio, &aoi), (&mio, &kai), (&ren, &aoi), (&ren, &kai)] {
        ctx.befriend(a, b).await;
    }
    let (spot, t) = (somewhere(), Utc::now());
    let place = CreatePlaceRequest {
        name: "ひろば".into(),
        center: lat_lng(spot).into(),
        radius_meters: 100.0,
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let _: CreatePlaceResponse = ctx.places("CreatePlace", &owner, &place).await.unwrap();
    let beside = offset(spot, 90.0, 8.0);
    seen_at(&ctx, &aoi, spot, t, &[300, 270, 240]).await;
    seen_at(&ctx, &kai, beside, t, &[300, 270, 240]).await;
    seen_at(&ctx, &aoi, spot, t, &[200]).await;
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sight::hold_alone(&mut held, aoi.id).await.unwrap();
    let forms = seen_at(&ctx, &kai, beside, t, &[110]);
    ctx.app.once_it_waits(held, forms, comes_between(&ctx, Block, &owner, &mio)).await;
    let body = async |user: &TestUser| {
        ctx.notifications_for(user.id, "geo.gathering").await[0].data["body"]["ja"].as_str().unwrap().to_owned()
    };
    assert_eq!(body(&ren).await, "📍ひろば");
    assert!(!body(&mio).await.contains("ひろば"));
}

#[tokio::test]
async fn nobody_is_told_of_a_trip_of_somebody_they_stopped_seeing() {
    for change in EVERY_CHANGE {
        let ctx = start().await;
        let [aoi, ren, mio] = people(&ctx, ["aoi", "ren", "mio"]).await;
        ctx.befriend(&aoi, &ren).await;
        ctx.befriend(&aoi, &mio).await;
        let home = somewhere();
        let there = offset(home, 90.0, 2000.0);
        ctx.at(&aoi, home).await;
        let request = trip_to(Target::Position(Box::new(lat_lng(there))), &[&ren, &mio]);
        told_after(&ctx, start_trip(&ctx, &aoi, request), change, &aoi, &ren).await;
        assert_told(&ctx, "geo.trip_started", change, &ren, &mio).await;
    }
}

#[tokio::test]
async fn nobody_is_told_of_the_arrival_of_somebody_they_stopped_seeing() {
    for change in EVERY_CHANGE {
        let ctx = start().await;
        let [aoi, ren, mio] = people(&ctx, ["aoi", "ren", "mio"]).await;
        ctx.befriend(&aoi, &ren).await;
        ctx.befriend(&aoi, &mio).await;
        let home = somewhere();
        let there = offset(home, 90.0, 2000.0);
        ctx.at(&aoi, home).await;
        start_trip(&ctx, &aoi, trip_to(Target::Position(Box::new(lat_lng(there))), &[&ren, &mio])).await;
        assert_eq!(ctx.notifications_for(ren.id, "geo.trip_started").await.len(), 1);
        told_after(&ctx, ctx.at(&aoi, there), change, &aoi, &ren).await;
        assert_told(&ctx, "geo.trip_arrived", change, &ren, &mio).await;
    }
}

#[tokio::test]
async fn a_trip_to_a_friend_is_told_to_nobody_who_stopped_seeing_that_friend() {
    for change in EVERY_CHANGE {
        let ctx = start().await;
        let [aoi, kai, ren, mio] = people(&ctx, ["aoi", "kai", "ren", "mio"]).await;
        for (a, b) in [(&aoi, &kai), (&ren, &aoi), (&ren, &kai), (&mio, &aoi), (&mio, &kai)] {
            ctx.befriend(a, b).await;
        }
        let home = somewhere();
        let there = offset(home, 90.0, 2000.0);
        ctx.at(&aoi, home).await;
        ctx.at(&kai, there).await;
        let request = trip_to(Target::UserId(kai.id.to_string()), &[&ren, &mio]);
        told_after(&ctx, start_trip(&ctx, &aoi, request), change, &kai, &ren).await;
        assert_told(&ctx, "geo.trip_started", change, &ren, &mio).await;

        // The other way round for the arrival: Mio stops seeing Kai too.
        told_after(&ctx, ctx.at(&aoi, there), change, &kai, &mio).await;
        for user in [&ren, &mio] {
            assert!(ctx.notifications_for(user.id, "geo.trip_arrived").await.is_empty(), "{change:?}");
        }
    }
}

#[tokio::test]
async fn a_place_alert_does_not_go_off_for_somebody_who_stopped_seeing_the_friend() {
    for change in EVERY_CHANGE {
        let ctx = start().await;
        let [aoi, ren, mio] = people(&ctx, ["aoi", "ren", "mio"]).await;
        ctx.befriend(&aoi, &ren).await;
        ctx.befriend(&mio, &ren).await;
        let station = somewhere();
        for owner in [&aoi, &mio] {
            let request = CreatePlaceAlertRequest {
                subject_user_id: ren.id.to_string(),
                r#where: Some(Where::Center(Box::new(lat_lng(station)))),
                place_name: "駅".into(),
                trigger: AlertTrigger::ALERT_TRIGGER_ARRIVE.into(),
                ..Default::default()
            };
            let _: CreatePlaceAlertResponse = ctx.safety("CreatePlaceAlert", owner, &request).await.unwrap();
        }
        ctx.at(&ren, offset(station, 0.0, 2000.0)).await;
        told_after(&ctx, ctx.at(&ren, station), change, &ren, &aoi).await;
        assert_told(&ctx, "geo.place_alert", change, &aoi, &mio).await;
        // It waits on, without knowing on which side the friend is.
        let (status, inside): (i16, Option<bool>) =
            sqlx::query_as("SELECT status, inside FROM geo_place_alerts WHERE owner_id = $1")
                .bind(aoi.id)
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!((status, inside), (AlertStatus::ALERT_STATUS_ACTIVE as i16, None), "{change:?}");
    }
}

/// Ghost mode does not matter here: a check-in says itself where somebody is.
/// (A block ends the friendship in the same transaction.)
#[tokio::test]
async fn a_check_in_is_told_to_those_who_are_friends_still() {
    let ctx = start().await;
    let [aoi, ren, mio, kai, yui] = people(&ctx, ["aoi", "ren", "mio", "kai", "yui"]).await;
    for friend in [&ren, &mio, &kai, &yui] {
        ctx.befriend(&aoi, friend).await;
    }
    let request = CheckInRequest {
        r#where: Some(CheckInWhere::Position(Box::new(lat_lng(somewhere())))),
        with_user_ids: vec![kai.id.to_string(), yui.id.to_string()],
        ..Default::default()
    };
    // The visit, which is stored first, waits for its owner's account.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT id FROM users WHERE id = $1 FOR UPDATE").bind(aoi.id).execute(&mut *held).await.unwrap();
    let checks_in = ctx.places::<_, CheckInResponse>("CheckIn", &aoi, &request);
    let meanwhile = async {
        comes_between(&ctx, FriendshipEnded, &aoi, &ren).await;
        comes_between(&ctx, FriendshipEnded, &aoi, &kai).await;
    };
    ctx.app.once_it_waits(held, checks_in, meanwhile).await.unwrap();
    assert_told(&ctx, "geo.checkin", FriendshipEnded, &ren, &mio).await;
    assert_told(&ctx, "geo.checkin_tagged", FriendshipEnded, &kai, &yui).await;
    let entry = ctx.activities_of(aoi.id, "geo.visit").await.pop().unwrap();
    assert!(!entry.data.to_string().contains(&kai.id.to_string()), "{}", entry.data);
}

#[tokio::test]
async fn an_sos_goes_to_those_who_are_friends_still() {
    for change in [FriendshipEnded, Block] {
        let ctx = start().await;
        let [aoi, ren, mio] = people(&ctx, ["aoi", "ren", "mio"]).await;
        ctx.befriend(&aoi, &ren).await;
        ctx.befriend(&aoi, &mio).await;
        let request = TriggerSosRequest::default();
        let sos: TriggerSosResponse =
            told_after(&ctx, ctx.safety("TriggerSos", &aoi, &request), change, &aoi, &ren).await.unwrap();
        assert_eq!(sos.sos.into_option().unwrap().notified_user_ids, [mio.id.to_string()]);
        assert_told(&ctx, "geo.sos", change, &ren, &mio).await;
    }
}

#[tokio::test]
async fn whoever_changes_who_sees_them_waits_for_what_is_being_told() {
    let ctx = start().await;
    let [aoi, ren] = people(&ctx, ["aoi", "ren"]).await;
    ctx.befriend(&aoi, &ren).await;
    ctx.at(&aoi, somewhere()).await;
    let telling = async || {
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        sight::hold(&mut tx, &[ren.id, aoi.id]).await.unwrap();
        tx
    };
    // One telling does not wait for another.
    let (first, second) = (telling().await, telling().await);
    first.rollback().await.unwrap();
    second.rollback().await.unwrap();

    // (`once_it_waits` panics when the work does not wait.)
    let hides = ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 60);
    ctx.app.once_it_waits(telling().await, hides, async {}).await.unwrap();

    sqlx::query("UPDATE geo_ghost_rules SET until = now() WHERE owner_id = $1")
        .bind(aoi.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.app.once_it_waits(telling().await, ctx.geo.expire_ghost_rules(), async {}).await.unwrap();

    let sos: TriggerSosResponse = ctx.safety("TriggerSos", &aoi, &TriggerSosRequest::default()).await.unwrap();
    let request = ResolveSosRequest { sos_id: sos.sos.into_option().unwrap().id, ..Default::default() };
    let ends = ctx.safety::<_, ResolveSosResponse>("ResolveSos", &aoi, &request);
    ctx.app.once_it_waits(telling().await, ends, async {}).await.unwrap();
}

/// Whoever holds somebody asks for no second connection: those who wait for
/// the hold have one each, and could have all the others.
#[tokio::test]
async fn whoever_holds_somebody_gets_along_with_one_connection() {
    let ctx = start().await;
    let [aoi, kai, ren] = people(&ctx, ["aoi", "kai", "ren"]).await;
    for (a, b) in [(&aoi, &kai), (&ren, &aoi), (&ren, &kai)] {
        ctx.befriend(a, b).await;
    }
    let home = somewhere();
    let there = offset(home, 90.0, 2000.0);
    let alert = CreatePlaceAlertRequest {
        subject_user_id: aoi.id.to_string(),
        r#where: Some(Where::Center(Box::new(lat_lng(there)))),
        place_name: "駅".into(),
        trigger: AlertTrigger::ALERT_TRIGGER_ARRIVE.into(),
        ..Default::default()
    };
    let _: CreatePlaceAlertResponse = ctx.safety("CreatePlaceAlert", &ren, &alert).await.unwrap();
    ctx.at(&aoi, home).await;

    let pool = &ctx.app.core.db;
    let mut taken = Vec::new();
    for _ in 1..pool.options().get_max_connections() {
        taken.push(pool.acquire().await.unwrap());
    }
    // A second connection is waited for until the pool gives up, and some who
    // do go on without it: only the time tells.
    let waited = pool.options().get_acquire_timeout();
    let started = Instant::now();
    start_trip(&ctx, &aoi, trip_to(Target::Position(Box::new(lat_lng(there))), &[&ren])).await;
    assert!(started.elapsed() < waited, "a trip that starts");

    let started = Instant::now();
    let sos: TriggerSosResponse = ctx.safety("TriggerSos", &aoi, &TriggerSosRequest::default()).await.unwrap();
    assert!(started.elapsed() < waited, "an SOS");
    let started = Instant::now();
    let request = ResolveSosRequest { sos_id: sos.sos.into_option().unwrap().id, ..Default::default() };
    let _: ResolveSosResponse = ctx.safety("ResolveSos", &aoi, &request).await.unwrap();
    assert!(started.elapsed() < waited, "an SOS that ends");

    let started = Instant::now();
    ctx.at(&aoi, there).await;
    assert!(started.elapsed() < waited, "an arrival");
    let started = Instant::now();
    meet(&ctx, &kai, &ren, offset(home, 180.0, 5000.0), Utc::now()).await;
    assert!(started.elapsed() < waited, "a gathering");
    drop(taken);

    for (user, kind) in
        [(&ren, "geo.trip_started"), (&ren, "geo.trip_arrived"), (&ren, "geo.place_alert"), (&aoi, "geo.gathering")]
    {
        assert_eq!(ctx.notifications_for(user.id, kind).await.len(), 1, "{kind}");
    }
}
