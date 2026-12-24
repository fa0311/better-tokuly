//! Check-ins: a person says where they are, so their friends have it on every
//! surface that shows or counts one, whatever ghost mode was or is; for
//! anybody else it does not exist.
use std::collections::BTreeMap;

use serde_json::{Value, json};
use tokuly_proto::{
    common::Visibility,
    geo::{check_in_request::Where, geo_event::Event as Push, *},
};
use tokuly_testkit::TestUser;

use crate::common::{self, *};

struct World {
    ctx: Ctx,
    aoi: TestUser,
    /// A friend of Aoi's before the check-ins.
    ren: TestUser,
    /// Another one.
    mio: TestUser,
    /// No friend yet.
    kai: TestUser,
    cafe: Place,
    /// A word only the café's name has.
    word: String,
    spot: Point,
}

async fn world() -> World {
    let ctx = start().await;
    let (aoi, ren, mio, kai) =
        (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("mio").await, ctx.app.user("kai").await);
    ctx.befriend(&aoi, &ren).await;
    ctx.befriend(&aoi, &mio).await;
    let (spot, word) = (somewhere(), format!("ぽよ{}", &uuid::Uuid::now_v7().simple().to_string()[20..]));
    let owner = ctx.app.user("owner").await;
    let request = CreatePlaceRequest {
        name: format!("カフェ{word}"),
        center: lat_lng(spot).into(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let cafe: CreatePlaceResponse = ctx.places("CreatePlace", &owner, &request).await.unwrap();
    ctx.at(&aoi, spot).await;
    World { ctx, aoi, ren, mio, kai, cafe: cafe.place.into_option().unwrap(), word, spot }
}

impl World {
    async fn check_in(&self, with: &[&TestUser]) -> Visit {
        let request = CheckInRequest {
            r#where: Some(Where::PlaceId(self.cafe.id.clone())),
            message: "来たよ".into(),
            with_user_ids: with.iter().map(|user| user.id.to_string()).collect(),
            ..Default::default()
        };
        let response: CheckInResponse = self.ctx.places("CheckIn", &self.aoi, &request).await.unwrap();
        self.ctx.deliver_activity(self.aoi.id).await;
        response.visit.into_option().unwrap()
    }

    /// How many of Aoi's check-ins each surface gives `reader`, in entries or
    /// in numbers.
    async fn told(&self, reader: &TestUser) -> BTreeMap<&'static str, i64> {
        let read = async |path: &str, request: Value| -> Value {
            self.ctx.app.call(&format!("tokuly.{path}"), Some(reader), &request).await.unwrap_or_else(|error| {
                // (Whose map it is, a stranger is not even told.)
                assert_eq!(error.reason, "USER_NOT_FOUND", "{path}");
                Value::Null
            })
        };
        let of_aoi = json!({ "userId": self.aoi.id });
        let visits = |entries: &Value| {
            entries.as_array().map_or(0, |all| all.iter().filter(|entry| entry["kind"] == "geo.visit").count() as i64)
        };
        let cards = |list: &Value| -> i64 {
            let all = list["cards"].as_array().cloned().unwrap_or_default();
            all.iter()
                .filter(|card| card["activity"]["kind"] == "geo.visit")
                .map(|card| card["count"].as_i64().unwrap_or(0))
                .sum()
        };
        let len = |value: &Value| value.as_array().map_or(0, |all| all.len() as i64);
        let pins = |list: &Value| len(&list["happenings"]);

        let log = read("feed.v1.ActivityService/ListUserActivity", of_aoi.clone()).await;
        let friends = read("feed.v1.ActivityService/ListFriendsActivity", json!({})).await;
        let home = read("feed.v1.HomeFeedService/ListHomeFeed", json!({})).await;
        let map = read("feed.v1.HappeningService/ListHappenings", json!({})).await;
        let map_of_aoi = read("feed.v1.HappeningService/ListHappenings", of_aoi).await;
        let stories = read("feed.v1.MapStoryService/ListMapStories", json!({})).await;
        let tray = read("feed.v1.MapStoryService/GetMapStoryTray", json!({})).await;
        let card = read("geo.v1.PlaceService/GetPlace", json!({ "placeId": self.cafe.id })).await;
        let search = read("geo.v1.PlaceService/SearchPlaces", json!({ "query": self.word })).await;
        let regular = &card["regulars"][0]["visitCount"];
        BTreeMap::from([
            ("log", visits(&log["activities"])),
            ("friends' activity", cards(&friends)),
            ("home", cards(&home)),
            ("map", pins(&map)),
            ("map of one person", pins(&map_of_aoi)),
            ("map stories", len(&stories["reels"])),
            ("story tray", i64::from(tray.to_string().contains(&self.aoi.id.to_string()))),
            ("place card: number", card["totalVisitCount"].as_i64().unwrap_or(0)),
            ("place card: regular", regular.as_i64().unwrap_or(0)),
            ("place card: badges", len(&card["badges"])),
            ("place card: friends", len(&card["friendsVisited"])),
            ("place search", len(&search["results"][0]["friendsVisited"])),
        ])
    }

    async fn hears_nothing(&self, reader: &TestUser, why: &str) {
        for (surface, told) in self.told(reader).await {
            assert_eq!(told, 0, "{why}: {surface}");
        }
    }

    /// `reader` is given `entries` of the log and `visits` on the café's card.
    async fn hears(&self, reader: &TestUser, entries: i64, visits: i64, why: &str) {
        for (surface, told) in self.told(reader).await {
            let expected = match surface {
                "place card: number" | "place card: regular" => visits,
                "map stories" | "story tray" | "place card: friends" | "place search" => 1,
                "place card: badges" => continue,
                _ => entries,
            };
            assert_eq!(told, expected, "{why}: {surface}");
        }
    }
}

#[tokio::test]
async fn every_friend_has_it_whatever_ghost_mode_was_or_is() {
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    world.check_in(&[]).await;
    world.hears(ren, 1, 1, "a friend who sees them").await;
    world.hears(mio, 1, 1, "frozen for them all along").await;
    world.hears_nothing(kai, "no friend").await;
    ctx.befriend(aoi, kai).await;
    world.hears(kai, 1, 1, "a friend since after").await;

    for mode in [GhostMode::GHOST_MODE_BLURRED, GhostMode::GHOST_MODE_FROZEN] {
        ctx.ghost(aoi, &[], mode, 0).await.unwrap();
        ctx.fell_silent(aoi, chrono::Duration::hours(3)).await;
        for friend in [ren, mio, kai] {
            world.hears(friend, 1, 1, "hidden from everybody").await;
        }
    }
    // Also one said while hiding from everybody.
    world.check_in(&[]).await;
    for friend in [ren, mio, kai] {
        world.hears(friend, 2, 2, "said while hiding").await;
    }

    ctx.unfriend(aoi, mio).await;
    world.hears_nothing(mio, "no friend any more").await;
    ctx.befriend(aoi, mio).await;
    world.hears(mio, 2, 2, "a friend anew").await;
    let own = world.told(aoi).await;
    assert_eq!((own["log"], own["map"], own["place card: number"]), (2, 2, 2));
}

#[tokio::test]
async fn taking_the_position_or_the_entry_back_takes_it_off_every_surface() {
    let world = world().await;
    let World { ctx, aoi, ren, .. } = &world;
    for by_entry in [false, true] {
        world.check_in(&[]).await;
        world.hears(ren, 1, 1, "before").await;
        let log: Value = ctx
            .app
            .call("tokuly.feed.v1.ActivityService/ListMyActivity", Some(aoi), &json!({ "kindPrefix": "geo.visit" }))
            .await
            .unwrap();
        let entry = &log["activities"][0];
        let (path, request) = if by_entry {
            ("feed.v1.ActivityService/DeleteActivity", json!({ "activityId": entry["id"] }))
        } else {
            ("geo.v1.WhereService/RemoveWhere", json!({ "whereId": entry["where"]["id"] }))
        };
        let _: Value = ctx.app.call(&format!("tokuly.{path}"), Some(aoi), &request).await.unwrap();
        world.hears_nothing(ren, path).await;
    }
    assert_eq!(world.told(aoi).await["place card: number"], 2, "one's own history keeps both visits");
}

#[tokio::test]
async fn it_is_told_to_friends_also_to_those_the_position_is_hidden_from() {
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let (mut rens, mut mios, mut kais) = (ctx.open_app(ren).await, ctx.open_app(mio).await, ctx.open_app(kai).await);
    world.check_in(&[ren, mio]).await;
    let arrived = async |listener| {
        pushes(listener, common::QUIET).await.iter().filter(|push| matches!(push, Push::Visit(_))).count()
    };
    assert_eq!((arrived(&mut rens).await, arrived(&mut mios).await, arrived(&mut kais).await), (1, 1, 0));
    for (reader, times) in [(ren, 1), (mio, 1), (kai, 0)] {
        let told = ctx.notifications_for(reader.id, "geo.checkin_tagged").await;
        assert_eq!(told.len(), times);
        assert!(ctx.notifications_for(reader.id, "geo.checkin").await.is_empty());
        for request in told {
            assert!(request.data["title"].to_string().contains(&world.word));
            // What is left of it for somebody who may no longer know.
            let tells = &request.data["tells_where"];
            assert!(tells["where_id"].is_string());
            assert!(!tells.to_string().contains(&world.word) && !tells.to_string().contains(&world.cafe.id));
        }
    }

    // Somebody whose phone has said nothing says it themselves.
    let silent = ctx.app.user("silent").await;
    ctx.befriend(&silent, ren).await;
    let request =
        CheckInRequest { r#where: Some(Where::Position(Box::new(lat_lng(world.spot)))), ..Default::default() };
    let _: CheckInResponse = ctx.places("CheckIn", &silent, &request).await.unwrap();
    assert_eq!(ctx.notifications_for(ren.id, "geo.checkin").await.len(), 1);
}

/// A stay is recorded by itself and follows the live position; the check-in
/// said in it is there for every friend.
#[tokio::test]
async fn a_stay_counts_for_who_sees_them_and_a_check_in_in_it_for_every_friend() {
    let ctx = start().await;
    let (aoi, ren, mio) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("mio").await);
    for friend in [&ren, &mio] {
        ctx.befriend(&aoi, friend).await;
    }
    let spot = somewhere();
    let owner = ctx.app.user("owner").await;
    let request = CreatePlaceRequest {
        name: "となりのカフェ".into(),
        center: lat_lng(spot).into(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let cafe: CreatePlaceResponse = ctx.places("CreatePlace", &owner, &request).await.unwrap();
    let cafe = cafe.place.into_option().unwrap().id;
    ctx.stay(&aoi, spot, minutes_ago(40), chrono::Utc::now()).await;
    let number = async |reader| {
        let request = GetPlaceRequest { place_id: cafe.clone(), ..Default::default() };
        let card: GetPlaceResponse = ctx.places("GetPlace", reader, &request).await.unwrap();
        card.total_visit_count
    };
    let numbers = async || (number(&aoi).await, number(&mio).await, number(&ren).await);
    assert_eq!(numbers().await, (1, 1, 1));
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert_eq!(numbers().await, (1, 1, 0), "hidden from Ren now");
    let request = CheckInRequest { r#where: Some(Where::PlaceId(cafe.clone())), ..Default::default() };
    let _: CheckInResponse = ctx.places("CheckIn", &aoi, &request).await.unwrap();
    assert_eq!(numbers().await, (1, 1, 1), "the check-in belongs to the stay");
}

#[tokio::test]
async fn the_friend_tagged_in_one_is_named_to_who_may_know_it_of_them() {
    let world = world().await;
    let World { ctx, ren, mio, .. } = &world;
    ctx.befriend(ren, mio).await;
    ctx.at(ren, world.spot).await;
    world.check_in(&[ren]).await;
    let named = async || {
        let log: Value = ctx
            .app
            .call("tokuly.feed.v1.ActivityService/ListUserActivity", Some(mio), &json!({ "userId": world.aoi.id }))
            .await
            .unwrap();
        assert_eq!(log["activities"][0]["kind"], "geo.visit", "Aoi's own part stays");
        log["activities"][0].to_string().contains(&ren.id.to_string())
    };
    assert!(named().await);
    ctx.ghost(ren, &[mio], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert!(!named().await, "Ren did not say it, and hides from Mio now");
    ctx.ghost(ren, &[mio], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    assert!(named().await);
    ctx.unfriend(ren, mio).await;
    assert!(!named().await, "no friend");
    ctx.befriend(ren, mio).await;
    assert!(named().await, "friends again");
}

/// The condition for lists ([`tokuly_geo::wheres::Sighted::push_may_have`]) against the rule written down plainly: the
/// same rows on random ones, for a reader with many friends, one with a single friend and one with none.
#[tokio::test]
async fn the_condition_for_lists_gives_the_rows_of_the_rule() {
    const PLAINLY: &str = "SELECT w.id FROM geo_wheres w
         WHERE w.id = ANY($3) AND NOT w.own_only
           AND (w.source = 2 OR (w.owner_id = ANY($1) AND (NOT w.automatic OR w.owner_id = ANY($2)) AND NOT w.recap))
           AND (NOT w.recap OR w.at > now() - interval '30 days')
         ORDER BY w.id";
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let [many, single, none] = [ctx.app.user("many").await, ctx.app.user("single").await, ctx.app.user("none").await];
    // 60 people; two thirds are friends of `many`, one of `single`.
    let people: Vec<uuid::Uuid> = sqlx::query_scalar(
        "INSERT INTO users (handle, display_name, birthdate)
         SELECT ('r' || i || '_' || left(md5($1::text), 8))::citext, 'r', '2000-01-01' FROM generate_series(1, 60) i RETURNING id",
    )
    .bind(many.id)
    .fetch_all(db)
    .await
    .unwrap();
    for (reader, friends) in [(&many, &people[..40]), (&single, &people[39..40])] {
        sqlx::query(
            "WITH theirs AS (INSERT INTO friendships (user_id, friend_id) SELECT id, $1 FROM unnest($2::uuid[]) AS id)
             INSERT INTO friendships (user_id, friend_id) SELECT $1, id FROM unnest($2::uuid[]) AS id",
        )
        .bind(reader.id)
        .bind(friends)
        .execute(db)
        .await
        .unwrap();
    }
    // Some of them hide from everybody, the others share.
    let hiding: Vec<uuid::Uuid> = people[..40].iter().step_by(9).copied().collect();
    sqlx::query(
        "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode)
         SELECT id, '00000000-0000-0000-0000-000000000000', CASE WHEN id = ANY($2) THEN 3 ELSE 1 END
         FROM unnest($1::uuid[]) AS id ON CONFLICT DO NOTHING",
    )
    .bind(&people)
    .bind(&hiding)
    .execute(db)
    .await
    .unwrap();
    // Every kind of `Where`, of friends, of strangers and of the readers themselves.
    let everybody: Vec<uuid::Uuid> = people.iter().copied().chain([many.id, single.id, none.id]).collect();
    let wheres: Vec<uuid::Uuid> = sqlx::query_scalar(
        "INSERT INTO geo_wheres (owner_id, source, lat, lng, south, west, north, east, at, recap, automatic, own_only)
         SELECT owner, 1 + (random() < 0.1)::int, 35, 139, 35, 139, 35, 139, now() - random() * interval '400 days',
                kind < 0.2, kind < 0.5, random() < 0.1
         FROM (SELECT owner, random() AS kind FROM unnest($1::uuid[]) AS owner, generate_series(1, 80)) made
         RETURNING id",
    )
    .bind(&everybody)
    .fetch_all(db)
    .await
    .unwrap();

    let mut told = Vec::new();
    for reader in [&many, &single, &none] {
        let sighted = ctx.geo.sighted(reader.id, &people).await.unwrap();
        let friends: Vec<uuid::Uuid> = sqlx::query_scalar("SELECT friend_id FROM friendships WHERE user_id = $1")
            .bind(reader.id)
            .fetch_all(db)
            .await
            .unwrap();
        let live: Vec<uuid::Uuid> = friends.iter().copied().filter(|friend| !hiding.contains(friend)).collect();
        assert!(friends.iter().all(|friend| sighted.sees(*friend) == live.contains(friend)));
        let expected: Vec<uuid::Uuid> =
            sqlx::query_scalar(PLAINLY).bind(friends).bind(live).bind(&wheres).fetch_all(db).await.unwrap();
        let mut query = sqlx::QueryBuilder::new("SELECT x.id FROM geo_wheres x WHERE x.id = ANY(");
        query.push_bind(&wheres).push(") AND ");
        sighted.push_may_have(&mut query, "x.id");
        query.push(" ORDER BY x.id");
        let given: Vec<uuid::Uuid> = query.build_query_scalar().fetch_all(db).await.unwrap();
        assert_eq!(given, expected);
        told.push(given.len());
    }
    assert!(told[0] > told[1] && told[1] > told[2] && told[2] > 0, "named places alone are for everybody: {told:?}");
}
