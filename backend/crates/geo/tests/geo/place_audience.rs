//! A place for friends is shown to its owner's friends and to them only,
//! whatever reads it, and to everyone once it is public. One test per reader.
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

/// Someone with a public place, a friend of theirs, and someone who does not
/// know them.
struct World {
    ctx: Ctx,
    owner: TestUser,
    friend: TestUser,
    stranger: TestUser,
    spot: Point,
    place: Place,
}

async fn world() -> World {
    let ctx = start().await;
    let (owner, friend, stranger) =
        (ctx.app.user("owner").await, ctx.app.user("friend").await, ctx.app.user("stranger").await);
    ctx.befriend(&owner, &friend).await;
    let spot = somewhere();
    let place = create(&ctx, &owner, "たまり場", spot, Visibility::VISIBILITY_PUBLIC).await;
    assert_eq!(place.visibility, Visibility::VISIBILITY_PUBLIC);
    World { ctx, owner, friend, stranger, spot, place }
}

impl World {
    /// The owner changes who may know the place.
    async fn open_to(&self, visibility: Visibility) {
        let request = UpdatePlaceRequest {
            place_id: self.place.id.clone(),
            visibility: Some(visibility.into()),
            ..Default::default()
        };
        let _: UpdatePlaceResponse = self.ctx.places("UpdatePlace", &self.owner, &request).await.expect("update place");
    }
}

async fn create(ctx: &Ctx, owner: &TestUser, name: &str, center: Point, visibility: Visibility) -> Place {
    let request = CreatePlaceRequest {
        name: name.into(),
        emoji: "🌳".into(),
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
async fn its_card_opens_for_friends_only() {
    let world = world().await;
    let ctx = &world.ctx;
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    assert_eq!(card(&world, &world.stranger).await, Err("PLACE_NOT_FOUND".to_owned()));
    assert_eq!(card(&world, &world.friend).await, Ok(Visibility::VISIBILITY_FRIENDS));
    // The owner is told the audience it has.
    assert_eq!(card(&world, &world.owner).await, Ok(Visibility::VISIBILITY_FRIENDS));
    let mine: ListMyPlacesResponse =
        ctx.places("ListMyPlaces", &world.owner, &ListMyPlacesRequest::default()).await.unwrap();
    assert_eq!(mine.places[0].visibility, Visibility::VISIBILITY_FRIENDS);
    let refused = ctx.favor(&world.stranger, &world.place.id).await.unwrap_err();
    assert_eq!(refused.reason, "SUBJECT_NOT_FOUND");
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    for viewer in [&world.stranger, &world.friend, &world.owner] {
        assert_eq!(card(&world, viewer).await, Ok(Visibility::VISIBILITY_PUBLIC));
    }
}

/// Comments, reactions and reports, for guests too.
#[tokio::test]
async fn as_a_subject_it_resolves_for_friends_only() {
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
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    assert_eq!(resolves(None).await, hidden, "a guest");
    assert_eq!(resolves(Some(&world.stranger)).await, hidden);
    assert_eq!(resolves(Some(&world.friend)).await, Ok(()));
    assert_eq!(resolves(Some(&world.owner)).await, Ok(()));
    // Its emoji, which lists and cards draw it with, goes to the same people.
    let id: uuid::Uuid = world.place.id.parse().unwrap();
    let marked = async |viewer: Option<&TestUser>| {
        let subjects = &world.ctx.app.core.subjects;
        let kind = SubjectType::SUBJECT_TYPE_PLACE;
        subjects.emojis_now(kind, &[id], viewer.map(|user| user.id)).await.unwrap().remove(&id)
    };
    assert_eq!((marked(None).await, marked(Some(&world.stranger)).await), (None, None));
    assert_eq!(marked(Some(&world.friend)).await, Some(world.place.emoji.clone()));
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    assert_eq!(resolves(None).await, Ok(()));
    assert_eq!(marked(None).await, Some(world.place.emoji.clone()));
}

#[tokio::test]
async fn place_search_and_favorites_leave_it_out_before_they_page() {
    let world = world().await;
    let ctx = &world.ctx;
    let owner = ctx.app.user("owner").await;
    let further = create(ctx, &owner, "カフェ", offset(world.spot, 0.0, 300.0), Visibility::VISIBILITY_PUBLIC).await;
    for user in [&world.stranger, &world.friend] {
        for place in [&further, &world.place] {
            ctx.favor(user, &place.id).await.unwrap();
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
        let request = ListFavoritePlacesRequest { page: page.into(), ..Default::default() };
        let saved: ListFavoritePlacesResponse = ctx.places("ListFavoritePlaces", viewer, &request).await.unwrap();
        (saved.places, saved.page.as_option().unwrap().has_more)
    };
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    assert_eq!(ids(&nearest(&world.stranger).await), vec![further.id.as_str()]);
    let (saved, more) = last_saved(&world.stranger).await;
    assert_eq!((ids(&saved), more), (vec![further.id.as_str()], false));
    for viewer in [&world.friend, &world.owner] {
        let found = nearest(viewer).await;
        assert_eq!(ids(&found), vec![world.place.id.as_str()]);
        assert_eq!(found[0].visibility, Visibility::VISIBILITY_FRIENDS);
    }
    let (saved, more) = last_saved(&world.friend).await;
    assert_eq!((ids(&saved), more), (vec![world.place.id.as_str()], true));
    assert_eq!(saved[0].visibility, Visibility::VISIBILITY_FRIENDS);
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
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
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    assert_eq!(matched(&world.stranger).await, Some(cafe.id.clone()));
    assert_eq!(matched(&world.friend).await, Some(world.place.id.clone()));
    assert_eq!(matched(&world.owner).await, Some(world.place.id.clone()));
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    assert_eq!(matched(&world.stranger).await, Some(world.place.id.clone()));
}

/// Who is told of a check-in there reads its name only if they may know it.
#[tokio::test]
async fn a_check_in_names_it_only_to_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    ctx.befriend(&world.friend, &world.stranger).await;
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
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
    assert!(last_told(&world.owner).await, "the owner");
    let story = ctx.activities_of(world.friend.id, "geo.visit").await.pop().unwrap();
    assert_eq!(story.data["audience"], "friends");
    assert_ne!(story.data["data"]["place_name"], "たまり場");
    assert!(story.data["subject"].is_null());
    assert!(!story.data["summary"].to_string().contains("たまり場"));

    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    check_in(&world.friend).await;
    assert!(last_told(&world.stranger).await);
    let story = ctx.activities_of(world.friend.id, "geo.visit").await.pop().unwrap();
    assert_eq!(story.data["data"]["place_name"], "たまり場");
}

/// A pin says where its owner stays, by name only to who may know the place.
#[tokio::test]
async fn a_pin_there_names_it_only_to_who_may_know_it() {
    let world = world().await;
    let ctx = &world.ctx;
    ctx.befriend(&world.friend, &world.stranger).await;
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    for user in [&world.friend, &world.owner] {
        ctx.stay(user, world.spot, minutes_ago(8), seconds_ago(5)).await;
    }
    let share: CreateLiveShareResponse = ctx
        .location(
            "CreateLiveShare",
            &world.owner,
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
    assert_eq!(seen(&world.stranger, &world.friend).await, "");
    assert_eq!(seen(&world.owner, &world.friend).await, name, "the owner of the place");
    assert_eq!(seen(&world.friend, &world.owner).await, name, "a friend of its owner");
    assert_eq!(to_guest().await, "", "whoever has the link");
    // A frozen copy is kept for long: it follows the same rule.
    ctx.ghost(&world.friend, &[&world.stranger], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert_eq!(seen(&world.stranger, &world.friend).await, "");
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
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
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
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
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    assert_eq!(names(&viewer).await, vec!["たまり場".to_owned()]);
}

#[tokio::test]
async fn a_gathering_of_the_owner_there_is_named_to_their_friends() {
    let world = world().await;
    let ctx = &world.ctx;
    let mutual = ctx.app.user("mutual").await;
    ctx.befriend(&mutual, &world.owner).await;
    ctx.befriend(&mutual, &world.friend).await;
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    // They chose to share their position.
    ctx.ghost(&world.owner, &[], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    meet(ctx, &world.owner, &world.friend, world.spot, Utc::now()).await;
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
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    assert!(!named(&world.stranger, &other).await, "two strangers");
    assert!(!named(&world.owner, &world.stranger).await, "the owner and a stranger");
    assert!(named(&world.owner, &world.friend).await, "the owner and a friend");
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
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
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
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
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    let trip = seen().await;
    let destination = trip.destination.as_option().unwrap();
    assert_eq!(destination.name, "たまり場");
    assert!(destination.resolved.as_option().is_some());
}

/// The search index gets a place only while it is shown to everyone.
#[tokio::test]
async fn a_search_reindex_publishes_it_while_it_is_public() {
    let world = world().await;
    let ctx = &world.ctx;
    // Whether the index has it, and how many times that was said.
    let published = async || {
        let events = ctx.app.events("search.changed").await;
        let about: Vec<_> = events.into_iter().filter(|event| event.data["id"] == world.place.id).collect();
        (about.last().is_some_and(|event| !event.data["doc"].is_null()), about.len())
    };
    let reindex = async || {
        let admin = Uuid::now_v7();
        ctx.deliver("search.reindex.requested", admin, serde_json::json!({ "kind": "place", "requested_by": admin }))
            .await;
    };
    assert_eq!(published().await, (true, 1), "when it was made");
    world.open_to(Visibility::VISIBILITY_FRIENDS).await;
    reindex().await;
    assert_eq!(published().await, (false, 2), "taken out once, not put back by the reindex");
    world.open_to(Visibility::VISIBILITY_PUBLIC).await;
    reindex().await;
    assert_eq!(published().await, (true, 4));
}

/// The decision has a form for rows and one for SQL: a card and a search say
/// the same of every visibility and viewer, whatever the owner's age.
#[tokio::test]
async fn a_card_and_a_search_agree_on_who_may_know_a_place() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let (friend, stranger, blocked) =
        (ctx.app.user("friend").await, ctx.app.user("stranger").await, ctx.app.user("blocked").await);
    for (name, years) in [("adult", Some(18)), ("teen", Some(13)), ("ageless", None)] {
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
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(owner.id)
            .bind(years)
            .execute(db)
            .await
            .unwrap();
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
                    Visibility::VISIBILITY_PUBLIC => is_friend || is_stranger,
                    Visibility::VISIBILITY_FRIENDS => is_friend,
                    _ => viewer.id == owner.id,
                };
                assert_eq!(card.is_some(), known, "{name}, {stored:?}, seen by {}", viewer.handle);
            }
        }
    }
}
