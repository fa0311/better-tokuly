//! Migrations 2008 and 2320 put the plans there were on the map: where each is
//! now, for whoever made it and for those who were there.
//! (Alone with its database: they go over every plan in it.)
use serde_json::json;
use sqlx::AssertSqlSafe;

use crate::{
    plans_on_map::{CHECKED_IN, HALL, MADE, PARK, WAS_THERE, at, mark},
    wheres::World,
};

#[tokio::test]
async fn plans_made_before_are_on_the_map() {
    let world = World::start().await;
    let world = &world;
    let db = &world.app.core.db;
    let run = async |sql: String| {
        sqlx::raw_sql(AssertSqlSafe(sql)).execute(db).await.unwrap();
    };
    let club = world.community("COMMUNITY_VISIBILITY_PUBLIC").await;

    let moved = world.plan(&[&world.near], json!({})).await;
    let placed_later = world.plan(&[&world.near], json!({ "place": null })).await;
    let in_words = world.plan(&[&world.near], json!({})).await;
    let taken_off = world.plan(&[&world.near], json!({})).await;
    let over = world.plan(&[&world.near], json!({})).await;
    world.is_over(&over).await;
    let of_the_club = world.plan(&[], json!({ "communityId": club })).await;
    let event = world.plan(&[], json!({ "communityId": club })).await;
    world.checks_in(&world.author, &event).await;
    world.is_over(&event).await;
    world.relay().await; // Their entries are stored.

    // As it was: a place changed in the plan alone, one of a community had none, and who was there did not say of what.
    let (lat, lng) = HALL;
    for plan in [&moved, &placed_later] {
        run(format!(
            "UPDATE plans SET place_name = '体育館', place_lat = {lat}, place_lng = {lng} WHERE id = '{plan}'"
        ))
        .await;
    }
    run(format!("UPDATE plans SET place_lat = NULL, place_lng = NULL WHERE id = '{in_words}'")).await;
    run(format!("DELETE FROM geo_wheres WHERE subject_id IN ('{taken_off}', '{of_the_club}')")).await;
    run(format!("DELETE FROM geo_wheres WHERE id = (SELECT where_id FROM plans WHERE id = '{event}')")).await;
    run("UPDATE geo_wheres SET subject_type = NULL, subject_id = NULL WHERE id IN (SELECT attended_where_id FROM plan_participants)".into()).await;
    run("ALTER TABLE plans DROP COLUMN where_id; ALTER TABLE plan_participants DROP COLUMN attended_where_id".into())
        .await;

    for file in [
        include_str!("../../../../migrations/2008_plans_on_maps.sql"),
        include_str!("../../../../migrations/2320_community_plans_on_maps.sql"),
    ] {
        run(file.to_owned()).await;
    }
    let made = [&moved, &placed_later, &of_the_club].map(|plan| mark(&world.author, MADE, plan));
    let was_there = [(WAS_THERE, &over), (CHECKED_IN, &event)].map(|(kind, plan)| mark(&world.author, kind, plan));
    world.check("those in them", &world.author, &[&made[..], &was_there[..]].concat()).await;
    world.check("invited to all", &world.near, &[&made[..], &was_there[..1]].concat()).await;
    world.check("invited to none", &world.far, &made[2..]).await;
    for (plan, (lat, lng), name) in [(&moved, HALL, "体育館"), (&placed_later, HALL, "体育館"), (&over, PARK, "公園")]
    {
        let place = &world.places_of(&world.near, plan).await[0];
        assert_eq!((&place["point"], &place["placeName"]), (&json!({ "lat": lat, "lng": lng }), &json!(name)));
    }
    assert_eq!(world.wheres_of(&in_words).await, 0);

    // And they follow their plan from then on.
    world.edit(&over, json!({ "place": at(HALL, "体育館") })).await;
    assert_eq!(world.places_of(&world.near, &over).await[0]["placeName"], "体育館");
}
