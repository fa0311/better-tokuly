//! A ban while a position of the account is being recorded: whichever comes
//! first, nobody is told anything about the account after its removal, and
//! the index of positions forgets it.
use crate::common;

use common::*;
use tokio::task::JoinHandle;
use tokuly_core::{events::Event, geoindex};
use tokuly_geo::math;
use tokuly_proto::{
    common::Visibility,
    geo::{geo_event::Event as Push, *},
};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

/// Bans `user`; the geo domain hears of it beside what the test goes on with.
async fn ban(ctx: &Ctx, user: &TestUser) -> JoinHandle<()> {
    let db = &ctx.app.core.db;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(user.id).execute(db).await.unwrap();
    let event = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.banned".to_owned(),
        actor_id: Some(user.id),
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": user.id }),
    };
    let geo = ctx.geo.clone();
    tokio::spawn(async move { geo.handle_event(&event).await.expect("the ban is handled") })
}

/// Listens to a new live share of `user`.
async fn follow(ctx: &Ctx, user: &TestUser) -> FrameListener {
    let request = CreateLiveShareRequest { duration_seconds: 600, ..Default::default() };
    let created: CreateLiveShareResponse = ctx.location("CreateLiveShare", user, &request).await.unwrap();
    let url = created.share.into_option().expect("share").url;
    ctx.app.listen_topic(&format!("share:{}", url.rsplit('/').next().expect("a token"))).await
}

/// Keeps a position of `user` at `point` from being recorded: whoever uncovers
/// that cell for them waits. Theirs alone, for the tests here share a database.
async fn hold_recording(ctx: &Ctx, user: &TestUser, (lat, lng): Point) -> sqlx::Transaction<'static, sqlx::Postgres> {
    let cell = math::cell_at(lat, lng, math::CELL_RESOLUTION).expect("a cell");
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at) VALUES ($1, 9, $2, $3, $4, now())")
        .bind(user.id)
        .bind(math::cell_to_db(cell))
        .bind(lat)
        .bind(lng)
        .execute(&mut *held)
        .await
        .unwrap();
    held
}

async fn next_removal(listener: &mut FrameListener) -> String {
    loop {
        if let Push::LocationRemovedUserId(id) = next_push(listener).await.expect("a removal") {
            return id;
        }
    }
}

/// The friend's map is rid of the account at once, without waiting for the
/// position; the position leaves nothing once it is recorded.
#[tokio::test]
async fn a_position_being_recorded_when_its_owner_is_banned_is_shown_to_nobody() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let mut rens = ctx.open_app(&ren).await;
    let mut followers = follow(&ctx, &aoi).await;

    let spot = somewhere();
    let held = hold_recording(&ctx, &aoi, spot).await;
    let mut banning = None;
    let banned = async {
        banning = Some(ban(&ctx, &aoi).await);
        assert_eq!(next_removal(&mut rens).await, aoi.id.to_string());
    };
    let report = ctx.report(&aoi, vec![sample(spot, next_fix_time(aoi.id))]);
    ctx.app.once_it_waits(held, report, banned).await;
    banning.expect("banned").await.unwrap();

    let told = pushes(&mut rens, QUIET).await;
    assert!(told.is_empty(), "{told:?}");
    let told = pushes(&mut followers, QUIET).await;
    assert!(
        matches!(&told[..], [Push::LocationRemovedUserId(id)] if *id == aoi.id.to_string()),
        "those who follow the share hear that it is over, and nothing else: {told:?}"
    );
    assert!(geoindex::get(&ctx.app.core.cache, aoi.id).await.unwrap().is_none(), "not put back into the index");
}

/// The rules were read, the position is stored, and the news of it waits: it
/// goes by the rows of the moment it is told.
#[tokio::test]
async fn news_of_a_visit_and_of_a_share_go_by_the_rules_of_their_moment() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let cafe = somewhere();
    let request = CreatePlaceRequest {
        name: "カフェ モカ".into(),
        emoji: "☕".into(),
        center: lat_lng(cafe).into(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let _: CreatePlaceResponse = ctx.places("CreatePlace", &aoi, &request).await.unwrap();
    let mut rens = ctx.open_app(&ren).await;
    let mut followers = follow(&ctx, &aoi).await;
    let is_visit = |push: &Push| matches!(push, Push::Visit(_));

    // As long as nothing happens, both are told.
    ctx.stay(&aoi, cafe, minutes_ago(20), seconds_ago(5)).await;
    assert!(pushes(&mut rens, QUIET).await.iter().any(is_visit), "the arrival");
    assert!(!pins(&mut followers, QUIET).await.is_empty());

    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("geo:sight:{}", aoi.id.simple()))
        .execute(&mut *held)
        .await
        .unwrap();
    let mut banning = None;
    let banned = async { banning = Some(ban(&ctx, &aoi).await) };
    ctx.app.once_it_waits(held, ctx.at(&aoi, offset(cafe, 0.0, 900.0)), banned).await;
    banning.expect("banned").await.unwrap();

    let told = pushes(&mut rens, QUIET).await;
    assert!(!told.iter().any(is_visit), "{told:?}");
    assert!(matches!(told.last(), Some(Push::LocationRemovedUserId(_))), "{told:?}");
    assert!(pins(&mut followers, QUIET).await.is_empty());
    assert!(geoindex::get(&ctx.app.core.cache, aoi.id).await.unwrap().is_none());
}

/// Where the two of them are together goes from a map that is open as soon as
/// the pin does, however long the position takes.
#[tokio::test]
async fn a_gathering_is_rid_of_whoever_is_banned_before_their_position_is_recorded() {
    let ctx = start_with(tokuly_geo::GeoConfig { gathering_seconds: 60, ..Default::default() }).await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let mut rens = ctx.open_app(&ren).await;
    let (spot, t) = (somewhere(), chrono::Utc::now());
    seen_at(&ctx, &aoi, spot, t, &[290, 260, 230]).await;
    seen_at(&ctx, &ren, spot, t, &[290, 260, 230]).await;
    seen_at(&ctx, &aoi, spot, t, &[214]).await;
    seen_at(&ctx, &ren, spot, t, &[155]).await;
    seen_at(&ctx, &aoi, spot, t, &[150]).await;
    let told = pushes(&mut rens, QUIET).await;
    assert!(told.iter().any(|push| matches!(push, Push::GatheringUpdated(_))), "{told:?}");

    let away = offset(spot, 0.0, 900.0);
    let held = hold_recording(&ctx, &aoi, away).await;
    let mut banning = None;
    let banned = async {
        banning = Some(ban(&ctx, &aoi).await);
        let told = pushes(&mut rens, SOON).await;
        assert!(told.iter().any(|push| matches!(push, Push::LocationRemovedUserId(_))), "{told:?}");
        assert!(told.iter().any(|push| matches!(push, Push::GatheringEndedId(_))), "{told:?}");
    };
    ctx.app.once_it_waits(held, ctx.at(&aoi, away), banned).await;
    banning.expect("banned").await.unwrap();
    let told = pushes(&mut rens, QUIET).await;
    assert!(told.is_empty(), "once, and nothing comes back: {told:?}");
}
