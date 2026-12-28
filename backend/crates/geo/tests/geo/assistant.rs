//! What a person's assistant is told from the map: what their own map shows, no more, and no coordinates.
use crate::common;

use chrono::{Duration, Utc};
use common::*;
use tokuly_geo::assistant::{AssistantFriend, AssistantPlace};
use tokuly_proto::{common::Visibility, geo::*};
use tokuly_testkit::TestUser;

async fn place(
    ctx: &Ctx,
    owner: &TestUser,
    name: &str,
    center: Point,
    visibility: Visibility,
    label: PlaceLabel,
) -> Place {
    let request = CreatePlaceRequest {
        name: name.into(),
        center: lat_lng(center).into(),
        radius_meters: 80.0,
        visibility: visibility.into(),
        label: label.into(),
        ..Default::default()
    };
    let response: CreatePlaceResponse = ctx.places("CreatePlace", owner, &request).await.expect("create place");
    response.place.into_option().unwrap()
}

async fn told(ctx: &Ctx, asker: &TestUser, friend: &TestUser) -> Option<AssistantFriend> {
    let friends = ctx.geo.friends_for_assistant(asker.id).await.unwrap();
    friends.into_iter().find(|one| one.user_id == friend.id)
}

fn names(places: &[AssistantPlace]) -> Vec<&str> {
    places.iter().map(|place| place.name.as_str()).collect()
}

/// Precise, approximate and frozen friends are told as the asker's map has them.
#[tokio::test]
async fn friends_are_told_as_the_askers_own_map_shows_them() {
    let ctx = start().await;
    let (aoi, ren, stranger) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("stranger").await);
    ctx.befriend(&aoi, &ren).await;
    let spot = somewhere();
    ctx.at(&aoi, spot).await;
    ctx.at(&stranger, offset(spot, 0.0, 300.0)).await;
    ctx.at(&ren, offset(spot, 90.0, 1_240.0)).await;

    let friends = ctx.geo.friends_for_assistant(aoi.id).await.unwrap();
    assert_eq!(friends.iter().map(|one| one.user_id).collect::<Vec<_>>(), [ren.id], "friends only");
    let seen = ctx.seen_by(&aoi, &ren).await.unwrap();
    assert_eq!((friends[0].area.as_str(), friends[0].approximate), (seen.locality.ja.as_str(), false));
    assert_eq!(friends[0].distance_meters, Some(1_200), "rounded");

    ctx.ghost(&ren, &[&aoi], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    let blurred = told(&ctx, &aoi, &ren).await.unwrap();
    assert!(blurred.approximate && blurred.there_since.is_none() && blurred.place.is_none());
    assert_eq!(blurred.distance_meters.unwrap() % 1_000, 0);
    assert_eq!(blurred.area, ctx.seen_by(&aoi, &ren).await.unwrap().locality.ja);

    // Frozen: where the map has them, however far they went; nothing says that it is frozen.
    ctx.ghost(&ren, &[&aoi], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    let before = told(&ctx, &aoi, &ren).await.unwrap();
    ctx.ghost(&ren, &[&aoi], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.at(&ren, offset(spot, 180.0, 30_000.0)).await;
    assert_eq!(told(&ctx, &aoi, &ren).await.unwrap(), before);

    ctx.unfriend(&aoi, &ren).await;
    assert_eq!(told(&ctx, &aoi, &ren).await, None);
}

/// Home is a badge; a place is named with whoever made it, and only to who may know it.
#[tokio::test]
async fn a_place_beside_a_friend_comes_with_who_named_it() {
    let ctx = start().await;
    let (aoi, ren, owner) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("owner").await);
    ctx.befriend(&aoi, &ren).await;
    let (cafe, home) = (somewhere(), somewhere());
    place(&ctx, &owner, "まどか珈琲", cafe, Visibility::VISIBILITY_PUBLIC, PlaceLabel::PLACE_LABEL_CUSTOM).await;
    place(&ctx, &ren, "れんの家", home, Visibility::VISIBILITY_PRIVATE, PlaceLabel::PLACE_LABEL_HOME).await;

    let now = Utc::now();
    ctx.stay(&ren, cafe, now - Duration::minutes(50), now - Duration::minutes(30)).await;
    let at_cafe = told(&ctx, &aoi, &ren).await.unwrap();
    assert_eq!(at_cafe.place, Some(("まどか珈琲".to_owned(), owner.id)));
    assert_eq!(at_cafe.distance_meters, None, "the asker's own position is not known");

    ctx.stay(&ren, home, now - Duration::minutes(20), now).await;
    let at_home = told(&ctx, &aoi, &ren).await.unwrap();
    assert_eq!((at_home.badge, at_home.place), (PlaceLabel::PLACE_LABEL_HOME, None));
}

/// The asker's places are those of their lists and their search, each with its owner.
#[tokio::test]
async fn places_are_those_the_asker_can_open() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let spot = somewhere();
    let custom = PlaceLabel::PLACE_LABEL_CUSTOM;
    let friends = Visibility::VISIBILITY_FRIENDS;
    place(&ctx, &aoi, "うち", spot, Visibility::VISIBILITY_PRIVATE, PlaceLabel::PLACE_LABEL_HOME).await;
    let shared = place(&ctx, &ren, "ひみつきち北", offset(spot, 0.0, 900.0), friends, custom).await;
    place(&ctx, &ren, "ひみつきち南", offset(spot, 180.0, 900.0), Visibility::VISIBILITY_PRIVATE, custom).await;
    let request = SavePlaceRequest { place_id: shared.id.clone(), ..Default::default() };
    let _: SavePlaceResponse = ctx.places("SavePlace", &aoi, &request).await.unwrap();

    let lists = ctx.geo.places_for_assistant(aoi.id).await.unwrap();
    assert_eq!((names(&lists.own), names(&lists.saved)), (vec!["うち"], vec!["ひみつきち北"]));
    assert_eq!((lists.own[0].badge, lists.own[0].address.as_str()), (PlaceLabel::PLACE_LABEL_HOME, ""));
    assert_eq!(lists.saved[0].owner, Some(ren.id));

    let search = async || {
        let found = ctx.geo.place_search_for_assistant(aoi.id, "ひみつきち").await.unwrap();
        found.into_iter().filter(|place| place.owner.is_some()).collect::<Vec<_>>()
    };
    assert_eq!(names(&search().await), ["ひみつきち北"], "a private place is not found");

    ctx.unfriend(&aoi, &ren).await;
    assert!(search().await.is_empty());
    assert!(ctx.geo.places_for_assistant(aoi.id).await.unwrap().saved.is_empty());
}
