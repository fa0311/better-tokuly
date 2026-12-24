//! A public place of someone under 18, or without a birthdate, is shown to
//! their friends and to them only, whatever reads it; what is stored stays, so
//! it is public again from 18. One test per reader.
use crate::common;

use chrono::Utc;
use common::*;
use tokuly_proto::{
    common::{PageRequest, SubjectType, Visibility},
    geo::{check_in_request::Where, destination::Target, *},
    social::{BlockUserRequest, BlockUserResponse},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

const PUBLIC: i16 = Visibility::VISIBILITY_PUBLIC as i16;

/// A teen with a public place from when they were old enough, a friend of
/// theirs, and someone who does not know them.
struct World {
    ctx: Ctx,
    teen: TestUser,
    friend: TestUser,
    stranger: TestUser,
    spot: Point,
    place: Place,
}

async fn world() -> World {
    let ctx = start().await;
    let (teen, friend, stranger) =
        (ctx.app.user("teen").await, ctx.app.user("friend").await, ctx.app.user("stranger").await);
    ctx.befriend(&teen, &friend).await;
    let spot = somewhere();
    let place = create(&ctx, &teen, "たまり場", spot, Visibility::VISIBILITY_PUBLIC).await;
    assert_eq!(place.visibility, Visibility::VISIBILITY_PUBLIC);
    World { ctx, teen, friend, stranger, spot, place }
}

impl World {
    /// The teen's birthdate becomes `years` ago (`None`: not given).
    async fn aged(&self, years: Option<i32>) {
        sqlx::query("UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date WHERE id = $1")
            .bind(self.teen.id)
            .bind(years)
            .execute(&self.ctx.app.core.db)
            .await
            .unwrap();
    }

    async fn stored_visibility(&self) -> i16 {
        sqlx::query_scalar("SELECT visibility FROM geo_places WHERE id = $1::uuid")
            .bind(&self.place.id)
            .fetch_one(&self.ctx.app.core.db)
            .await
            .unwrap()
    }
}

async fn create(ctx: &Ctx, owner: &TestUser, name: &str, center: Point, visibility: Visibility) -> Place {
    let request = CreatePlaceRequest {
        name: name.into(),
        center: lat_lng(center).into(),
        visibility: visibility.into(),
        ..Default::default()
    };
    let response: CreatePlaceResponse = ctx.places("CreatePlace", owner, &request).await.expect("create place");
    response.place.into_option().expect("place")
}

/// The visibility on the place's card, or the reason there is none.
async fn card(world: &World, viewer: &TestUser) -> Result<Visibility, String> {
    let request = GetPlaceRequest { place_id: world.place.id.clone(), ..Default::default() };
    let response: Result<GetPlaceResponse, _> = world.ctx.places("GetPlace", viewer, &request).await;
    response.map(|card| card.place.as_option().unwrap().visibility.as_known().unwrap()).map_err(|error| error.reason)
}

fn ids(places: &[Place]) -> Vec<&str> {
    places.iter().map(|place| place.id.as_str()).collect()
}

#[tokio::test]
async fn its_card_opens_for_friends_only_until_eighteen() {
    let world = world().await;
    let ctx = &world.ctx;
    for years in [Some(17), None] {
        world.aged(years).await;
        assert_eq!(card(&world, &world.stranger).await, Err("PLACE_NOT_FOUND".to_owned()), "{years:?}");
        assert_eq!(card(&world, &world.friend).await, Ok(Visibility::VISIBILITY_FRIENDS));
        // The owner is told the audience it has.
        assert_eq!(card(&world, &world.teen).await, Ok(Visibility::VISIBILITY_FRIENDS));
        let mine: ListMyPlacesResponse =
            ctx.places("ListMyPlaces", &world.teen, &ListMyPlacesRequest::default()).await.unwrap();
        assert_eq!(mine.places[0].visibility, Visibility::VISIBILITY_FRIENDS);
        let save = SavePlaceRequest { place_id: world.place.id.clone(), ..Default::default() };
        let refused = ctx.places::<_, SavePlaceResponse>("SavePlace", &world.stranger, &save).await.unwrap_err();
        assert_eq!(refused.reason, "PLACE_NOT_FOUND");
        assert_eq!(world.stored_visibility().await, PUBLIC, "nothing stored changes");
    }
    world.aged(Some(18)).await;
    for viewer in [&world.stranger, &world.friend, &world.teen] {
        assert_eq!(card(&world, viewer).await, Ok(Visibility::VISIBILITY_PUBLIC));
    }
}

/// Comments, reactions and reports, for guests too.
#[tokio::test]
async fn as_a_subject_it_resolves_for_friends_only_until_eighteen() {
    let world = world().await;
    let resolves = async |viewer: Option<&TestUser>| {
        let subjects = &world.ctx.app.core.subjects;
        subjects
            .resolve(SubjectType::SUBJECT_TYPE_PLACE, &world.place.id, viewer.map(|user| user.id))
            .await
            .map(|_| ())
            .map_err(|error| error.reason.to_string())
    };
    let hidden = Err("SUBJECT_NOT_FOUND".to_owned());
    for years in [Some(17), None] {
        world.aged(years).await;
        assert_eq!(resolves(None).await, hidden, "a guest, {years:?}");
        assert_eq!(resolves(Some(&world.stranger)).await, hidden);
        assert_eq!(resolves(Some(&world.friend)).await, Ok(()));
        assert_eq!(resolves(Some(&world.teen)).await, Ok(()));
    }
    world.aged(Some(18)).await;
    assert_eq!(resolves(None).await, Ok(()));
}

#[tokio::test]
async fn place_search_and_saved_places_leave_it_out_before_they_page() {
    let world = world().await;
    let ctx = &world.ctx;
    let owner = ctx.app.user("owner").await;
    let further = create(ctx, &owner, "カフェ", offset(world.spot, 0.0, 300.0), Visibility::VISIBILITY_PUBLIC).await;
    for user in [&world.stranger, &world.friend] {
        for place in [&further, &world.place] {
            let save = SavePlaceRequest { place_id: place.id.clone(), ..Default::default() };
            let _: SavePlaceResponse = ctx.places("SavePlace", user, &save).await.unwrap();
        }
    }
    // One result asked for: the nearest, or the last saved, the viewer may see.
    let nearest = async |viewer: &TestUser| {
        let request = SearchPlacesRequest { near: lat_lng(world.spot).into(), limit: 1, ..Default::default() };
        let found: SearchPlacesResponse = ctx.places("SearchPlaces", viewer, &request).await.unwrap();
        found.results.into_iter().filter_map(|result| result.place.into_option()).collect::<Vec<_>>()
    };
    let last_saved = async |viewer: &TestUser| {
        let page = PageRequest { limit: 1, ..Default::default() };
        let request = ListSavedPlacesRequest { page: page.into(), ..Default::default() };
        let saved: ListSavedPlacesResponse = ctx.places("ListSavedPlaces", viewer, &request).await.unwrap();
        (saved.places, saved.page.as_option().unwrap().has_more)
    };
    for years in [Some(17), None] {
        world.aged(years).await;
        assert_eq!(ids(&nearest(&world.stranger).await), vec![further.id.as_str()], "{years:?}");
        let (saved, more) = last_saved(&world.stranger).await;
        assert_eq!((ids(&saved), more), (vec![further.id.as_str()], false));
        for viewer in [&world.friend, &world.teen] {
            let found = nearest(viewer).await;
            assert_eq!(ids(&found), vec![world.place.id.as_str()]);
            assert_eq!(found[0].visibility, Visibility::VISIBILITY_FRIENDS);
        }
        let (saved, more) = last_saved(&world.friend).await;
        assert_eq!((ids(&saved), more), (vec![world.place.id.as_str()], true));
        assert_eq!(saved[0].visibility, Visibility::VISIBILITY_FRIENDS);
    }
    world.aged(Some(18)).await;
    assert_eq!(ids(&nearest(&world.stranger).await), vec![world.place.id.as_str()]);
    assert_eq!(ids(&last_saved(&world.stranger).await.0), vec![world.place.id.as_str()]);
}

/// A position belongs to the nearest place the person may know.
#[tokio::test]
async fn a_stranger_s_position_matches_the_nearest_place_they_may_know() {
    let world = world().await;
    let ctx = &world.ctx;
    let owner = ctx.app.user("owner").await;
    let cafe = create(ctx, &owner, "カフェ", offset(world.spot, 0.0, 40.0), Visibility::VISIBILITY_PUBLIC).await;
    let matched = async |user: &TestUser| {
        let here = Some(Where::Position(Box::new(lat_lng(world.spot))));
        let request = CheckInRequest { r#where: here, ..Default::default() };
        let response: CheckInResponse = ctx.places("CheckIn", user, &request).await.unwrap();
        response.visit.into_option().unwrap().place.into_option().map(|place| place.id)
    };
    for years in [Some(17), None] {
        world.aged(years).await;
        assert_eq!(matched(&world.stranger).await, Some(cafe.id.clone()), "{years:?}");
        assert_eq!(matched(&world.friend).await, Some(world.place.id.clone()));
        assert_eq!(matched(&world.teen).await, Some(world.place.id.clone()));
    }
    world.aged(Some(18)).await;
    assert_eq!(matched(&world.stranger).await, Some(world.place.id.clone()));
}

/// Who is told of a check-in there reads its name only if they may know it.
#[tokio::test]
async fn a_check_in_names_it_only_to_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    ctx.befriend(&world.friend, &world.stranger).await;
    world.aged(Some(17)).await;
    let check_in = async |user: &TestUser| {
        let there = Some(Where::PlaceId(world.place.id.clone()));
        let _: CheckInResponse =
            ctx.places("CheckIn", user, &CheckInRequest { r#where: there, ..Default::default() }).await.unwrap();
    };
    let last_told = async |user: &TestUser| {
        let told = ctx.notifications_for(user.id, "geo.checkin").await.pop().expect("a notification");
        let named = told.data["title"]["ja"].as_str().unwrap().contains("たまり場");
        // It opens the place only for whom it is named, otherwise the friend.
        let opens = if named { format!("place={}", world.place.id) } else { format!("friend={}", world.friend.id) };
        assert_eq!(told.data["path"], format!("/map?{opens}"));
        named
    };

    check_in(&world.friend).await;
    assert!(!last_told(&world.stranger).await, "a friend of the friend, not of the owner");
    assert!(last_told(&world.teen).await, "the owner");
    let story = ctx.activities_of(world.friend.id, "geo.visit").await.pop().unwrap();
    assert_eq!(story.data["audience"], "friends");
    assert_ne!(story.data["data"]["place_name"], "たまり場");
    assert!(story.data["subject"].is_null());
    assert!(!story.data["summary"].to_string().contains("たまり場"));

    world.aged(Some(18)).await;
    check_in(&world.friend).await;
    assert!(last_told(&world.stranger).await);
    let story = ctx.activities_of(world.friend.id, "geo.visit").await.pop().unwrap();
    assert_eq!(story.data["data"]["place_name"], "たまり場");
}

/// A pin says where its owner stays, also one that got there before the
/// rule closed the place: the name is decided when the pin is shown.
#[tokio::test]
async fn a_pin_there_names_it_only_to_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    ctx.befriend(&world.friend, &world.stranger).await;
    for user in [&world.friend, &world.teen] {
        ctx.stay(user, world.spot, minutes_ago(8), seconds_ago(5)).await;
    }
    let share: CreateLiveShareResponse = ctx
        .location(
            "CreateLiveShare",
            &world.teen,
            &CreateLiveShareRequest { duration_seconds: 600, ..Default::default() },
        )
        .await
        .unwrap();
    let token = share.share.as_option().unwrap().url.rsplit('/').next().unwrap().to_owned();
    let to_guest = async || {
        let request = GetLiveShareRequest { token: token.clone(), ..Default::default() };
        let opened: GetLiveShareResponse =
            ctx.app.call("tokuly.geo.v1.LocationService/GetLiveShare", None, &request).await.unwrap();
        opened.location.as_option().expect("the pin").place_name.clone()
    };
    let seen =
        async |viewer: &TestUser, owner: &TestUser| ctx.seen_by(viewer, owner).await.expect("the pin").place_name;
    let name = "たまり場";
    assert_eq!(seen(&world.stranger, &world.friend).await, name);
    assert_eq!(to_guest().await, name);
    for years in [Some(17), None] {
        world.aged(years).await;
        assert_eq!(seen(&world.stranger, &world.friend).await, "", "{years:?}");
        assert_eq!(seen(&world.teen, &world.friend).await, name, "the owner of the place");
        assert_eq!(seen(&world.friend, &world.teen).await, name, "a friend of its owner");
        assert_eq!(to_guest().await, "", "whoever has the link");
    }
    // A frozen copy is kept for long: it follows the same rule.
    ctx.ghost(&world.friend, &[&world.stranger], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert_eq!(seen(&world.stranger, &world.friend).await, "");
    world.aged(Some(18)).await;
    assert_eq!(seen(&world.stranger, &world.friend).await, name);
    assert_eq!(to_guest().await, name);
}

#[tokio::test]
async fn a_gathering_there_names_it_only_to_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    let (aoi, viewer) = (ctx.app.user("aoi").await, ctx.app.user("viewer").await);
    for (a, b) in [(&aoi, &world.stranger), (&viewer, &aoi), (&viewer, &world.stranger)] {
        ctx.befriend(a, b).await;
    }
    let names = async |viewer: &TestUser| {
        let listed: ListGatheringsResponse =
            ctx.location("ListGatherings", viewer, &ListGatheringsRequest::default()).await.unwrap();
        listed.gatherings.into_iter().map(|gathering| gathering.place_name).collect::<Vec<_>>()
    };
    world.aged(Some(17)).await;
    meet(ctx, &aoi, &world.stranger, world.spot, Utc::now()).await;
    assert_eq!(names(&viewer).await, vec![String::new()]);
    let told = ctx.notifications_for(viewer.id, "geo.gathering").await;
    assert!(!told[0].data["body"].to_string().contains("たまり場"));
    let stored: Vec<String> = sqlx::query_scalar("SELECT place_name FROM geo_gatherings WHERE id IN (SELECT gathering_id FROM geo_gathering_members WHERE user_id = $1)")
        .bind(aoi.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(stored, vec![String::new()]);
    world.aged(None).await;
    assert_eq!(names(&viewer).await, vec![String::new()]);
    world.aged(Some(18)).await;
    assert_eq!(names(&viewer).await, vec!["たまり場".to_owned()]);
}

#[tokio::test]
async fn a_gathering_of_the_owner_there_is_named_to_their_friends() {
    let world = world().await;
    let ctx = &world.ctx;
    let mutual = ctx.app.user("mutual").await;
    ctx.befriend(&mutual, &world.teen).await;
    ctx.befriend(&mutual, &world.friend).await;
    world.aged(Some(17)).await;
    // They chose to share their position.
    ctx.ghost(&world.teen, &[], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    meet(ctx, &world.teen, &world.friend, world.spot, Utc::now()).await;
    let listed: ListGatheringsResponse =
        ctx.location("ListGatherings", &mutual, &ListGatheringsRequest::default()).await.unwrap();
    assert_eq!(listed.gatherings.len(), 1);
    assert_eq!(listed.gatherings[0].place_name, "たまり場");
}

/// A bump is named for both who bumped, so both must be able to know the place.
#[tokio::test]
async fn a_bump_there_is_named_only_between_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    let other = ctx.app.user("other").await;
    let named = async |a: &TestUser, b: &TestUser| {
        let bump_id = Uuid::now_v7();
        let bump = serde_json::json!({ "bump_id": bump_id, "user_ids": [a.id, b.id], "friends": false, "lat": world.spot.0, "lng": world.spot.1 });
        ctx.deliver("social.bump.created", a.id, bump).await;
        let name: String = sqlx::query_scalar("SELECT place_name FROM geo_bumps WHERE bump_id = $1")
            .bind(bump_id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        name == "たまり場"
    };
    for years in [Some(17), None] {
        world.aged(years).await;
        assert!(!named(&world.stranger, &other).await, "two strangers, {years:?}");
        assert!(!named(&world.teen, &world.stranger).await, "the owner and a stranger");
        assert!(named(&world.teen, &world.friend).await, "the owner and a friend");
    }
    world.aged(Some(18)).await;
    assert!(named(&world.stranger, &other).await);
}

/// A friend heading there tells their own friends no more than the area.
#[tokio::test]
async fn a_trip_there_shows_others_neither_its_name_nor_the_spot() {
    let world = world().await;
    let ctx = &world.ctx;
    ctx.befriend(&world.friend, &world.stranger).await;
    ctx.at(&world.friend, offset(world.spot, 90.0, 3000.0)).await;
    let seen = async || {
        // The web sends the place's own name along.
        let target = Some(Target::PlaceId(world.place.id.clone()));
        let destination = Destination { target, name: "たまり場".into(), ..Default::default() };
        let request = StartTripRequest {
            destination: destination.into(),
            share_with_user_ids: vec![world.stranger.id.to_string()],
            notify_on_arrival: true,
            ..Default::default()
        };
        let started: StartTripResponse = ctx.trips("StartTrip", &world.friend, &request).await.unwrap();
        let own = started.trip.as_option().unwrap();
        assert_eq!(own.destination.as_option().unwrap().name, "たまり場", "the traveller's own view");
        let trip_id = own.id.clone();
        let trip: GetTripResponse =
            ctx.trips("GetTrip", &world.stranger, &GetTripRequest { trip_id, ..Default::default() }).await.unwrap();
        trip.trip.into_option().unwrap()
    };
    world.aged(Some(17)).await;
    let trip = seen().await;
    let destination = trip.destination.as_option().unwrap();
    assert_ne!(destination.name, "たまり場");
    assert!(destination.target.is_none() && destination.resolved.as_option().is_none());
    assert!(trip.route_polyline.is_empty());
    ctx.at(&world.friend, world.spot).await;
    for kind in ["geo.trip_started", "geo.trip_arrived"] {
        let told = ctx.notifications_for(world.stranger.id, kind).await.pop().expect(kind);
        assert!(!told.data["title"].to_string().contains("たまり場"), "{kind}");
    }
    ctx.at(&world.friend, offset(world.spot, 90.0, 3000.0)).await;
    world.aged(Some(18)).await;
    let trip = seen().await;
    let destination = trip.destination.as_option().unwrap();
    assert_eq!(destination.name, "たまり場");
    assert!(destination.resolved.as_option().is_some());
}

/// The search index gets a place only while it is shown to everyone.
#[tokio::test]
async fn a_search_reindex_publishes_it_from_eighteen() {
    let world = world().await;
    let ctx = &world.ctx;
    let published = async || {
        let events = ctx.app.events("search.changed").await;
        events.into_iter().filter(|event| event.data["id"] == serde_json::json!(world.place.id)).count()
    };
    let reindex = async || {
        let admin = Uuid::now_v7();
        ctx.deliver("search.reindex.requested", admin, serde_json::json!({ "kind": "place", "requested_by": admin }))
            .await;
    };
    assert_eq!(published().await, 1, "when it was made");
    for years in [Some(17), None] {
        world.aged(years).await;
        reindex().await;
        assert_eq!(published().await, 1, "{years:?}");
    }
    world.aged(Some(18)).await;
    reindex().await;
    assert_eq!(published().await, 2);

    // An edit under 18 stores it for friends and takes it out.
    world.aged(Some(17)).await;
    let rename =
        UpdatePlaceRequest { place_id: world.place.id.clone(), name: Some("部室".into()), ..Default::default() };
    let _: UpdatePlaceResponse = ctx.places("UpdatePlace", &world.teen, &rename).await.unwrap();
    let last = ctx.app.events("search.changed").await.into_iter().rfind(|event| event.data["id"] == world.place.id);
    assert!(last.unwrap().data["doc"].is_null());
}

/// The decision has a form for rows and one for SQL: a card and a search say
/// the same of every kind of owner, stored visibility and viewer.
#[tokio::test]
async fn a_card_and_a_search_agree_on_who_may_know_a_place() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (friend, stranger, blocked) =
        (ctx.app.user("friend").await, ctx.app.user("stranger").await, ctx.app.user("blocked").await);
    let grown = [("adult", Some(18), None), ("minor", Some(17), None), ("ageless", None, None)];
    // A bot goes by its owner's birthdate, whatever its own says.
    let bots =
        [("adults_bot", Some(17), Some(0)), ("minors_bot", Some(18), Some(1)), ("ageless_bot", Some(18), Some(2))];
    let mut owners: Vec<TestUser> = Vec::new();
    for (name, years, bot_of) in grown.into_iter().chain(bots) {
        let owner = ctx.app.user(name).await;
        ctx.befriend(&owner, &friend).await;
        let spot = somewhere();
        let mut places = Vec::new();
        for visibility in
            [Visibility::VISIBILITY_PUBLIC, Visibility::VISIBILITY_FRIENDS, Visibility::VISIBILITY_PRIVATE]
        {
            places.push((visibility, create(&ctx, &owner, "ひろば", spot, visibility).await.id));
        }
        let block = BlockUserRequest { user_id: blocked.id.to_string(), ..Default::default() };
        let _: BlockUserResponse =
            ctx.app.call("tokuly.social.v1.FriendService/BlockUser", Some(&owner), &block).await.unwrap();
        sqlx::query(
            "UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date, bot = $3 IS NOT NULL, bot_owner_id = $3 WHERE id = $1",
        )
        .bind(owner.id)
        .bind(years)
        .bind(bot_of.map(|index: usize| owners[index].id))
        .execute(db)
        .await
        .unwrap();
        let public = matches!(name, "adult" | "adults_bot");
        for (viewer, is_friend, is_stranger) in
            [(&owner, true, false), (&friend, true, false), (&stranger, false, true), (&blocked, false, false)]
        {
            let request = SearchPlacesRequest { near: lat_lng(spot).into(), limit: 20, ..Default::default() };
            let found: SearchPlacesResponse = ctx.places("SearchPlaces", viewer, &request).await.unwrap();
            let found: Vec<Place> = found.results.into_iter().filter_map(|result| result.place.into_option()).collect();
            for (stored, id) in &places {
                let request = GetPlaceRequest { place_id: id.clone(), ..Default::default() };
                let card: Result<GetPlaceResponse, _> = ctx.places("GetPlace", viewer, &request).await;
                let card = card.ok().map(|card| card.place.as_option().unwrap().visibility);
                let hit = found.iter().find(|place| place.id == *id).map(|place| place.visibility);
                assert_eq!(card, hit, "{name}, {stored:?}, seen by {}", viewer.handle);
                let known = match stored {
                    Visibility::VISIBILITY_PUBLIC => is_friend || (is_stranger && public),
                    Visibility::VISIBILITY_FRIENDS => is_friend,
                    _ => viewer.id == owner.id,
                };
                assert_eq!(card.is_some(), known, "{name}, {stored:?}, seen by {}", viewer.handle);
            }
        }
        owners.push(owner);
    }
}
