//! Check-ins: every surface that shows or counts one asks the same rule as
//! any other `Where`. A friend who saw the person there, and from whom they do
//! not hide now, has it; for anybody else it does not exist.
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
async fn only_who_saw_them_there_and_is_not_hidden_from_now_has_it_anywhere() {
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    world.check_in(&[]).await;
    ctx.befriend(aoi, kai).await;

    world.hears(ren, 1, 1, "a friend since before").await;
    world.hears(mio, 1, 1, "another one").await;
    world.hears_nothing(kai, "a friend since after").await;

    // A freeze and a silent phone take nothing back, and look the same.
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.fell_silent(aoi, chrono::Duration::hours(20)).await;
    for friend in [mio, ren] {
        world.hears(friend, 1, 1, "frozen for Mio, silent for Ren").await;
    }
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    world.hears_nothing(mio, "hidden from later").await;
    world.hears(ren, 1, 1, "who is not concerned").await;
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    world.hears(mio, 1, 1, "seeing them again").await;

    // A friend no more, and then one since after.
    ctx.unfriend(aoi, mio).await;
    world.hears_nothing(mio, "no friend").await;
    ctx.befriend(aoi, mio).await;
    world.hears_nothing(mio, "a friend anew").await;

    // The author has it all along.
    ctx.ghost(aoi, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    world.hears_nothing(ren, "hidden from everybody").await;
    let own = world.told(aoi).await;
    assert_eq!((own["log"], own["map"], own["place card: number"]), (1, 1, 1));
}

#[tokio::test]
async fn numbers_leave_out_what_the_reader_may_not_know() {
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    world.check_in(&[]).await;
    world.check_in(&[]).await;
    // Hidden from Ren: its entry stays with Aoi, Mio has it on the card.
    ctx.ghost(aoi, &[ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    world.check_in(&[]).await;
    ctx.ghost(aoi, &[ren], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    ctx.befriend(aoi, kai).await;
    world.check_in(&[]).await;

    world.hears(ren, 3, 3, "without the one they were kept from").await;
    world.hears(mio, 3, 4, "who saw all four").await;
    world.hears(kai, 1, 1, "since they are friends").await;
    assert_eq!(world.told(aoi).await["place card: number"], 4);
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
async fn it_is_told_only_to_who_has_it_at_that_moment() {
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    ctx.ghost(aoi, &[mio], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let (mut rens, mut mios, mut kais) = (ctx.open_app(ren).await, ctx.open_app(mio).await, ctx.open_app(kai).await);
    world.check_in(&[ren, mio]).await;
    let arrived = async |listener| {
        pushes(listener, common::QUIET).await.iter().filter(|push| matches!(push, Push::Visit(_))).count()
    };
    assert_eq!((arrived(&mut rens).await, arrived(&mut mios).await, arrived(&mut kais).await), (1, 0, 0));
    for (reader, times) in [(ren, 1), (mio, 0), (kai, 0)] {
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

/// Whoever saw a stay begin and is frozen out by the time of the check-in in
/// it sees the same as if the phone had stopped then.
#[tokio::test]
async fn a_check_in_during_a_freeze_does_not_put_the_stay_on_the_card() {
    let ctx = start().await;
    let (aoi, ren, mio) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("mio").await);
    for friend in [&ren, &mio] {
        ctx.befriend(&aoi, friend).await;
        ctx.friends_since(&aoi, friend, minutes_ago(600)).await;
    }
    let spot = somewhere();
    ctx.stay(&aoi, spot, minutes_ago(40), chrono::Utc::now()).await;
    // A place of somebody else a few steps from the stay: only the check-in says Aoi is at it.
    let owner = ctx.app.user("owner").await;
    let request = CreatePlaceRequest {
        name: "となりのカフェ".into(),
        center: lat_lng(spot).into(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let cafe: CreatePlaceResponse = ctx.places("CreatePlace", &owner, &request).await.unwrap();
    let cafe = cafe.place.into_option().unwrap().id;
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let request = CheckInRequest { r#where: Some(Where::PlaceId(cafe.clone())), ..Default::default() };
    let _: CheckInResponse = ctx.places("CheckIn", &aoi, &request).await.unwrap();
    let visits: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_visits WHERE user_id = $1")
        .bind(aoi.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(visits, 1, "the check-in belongs to the stay");
    let number = async |reader| {
        let card: GetPlaceResponse = ctx
            .places("GetPlace", reader, &GetPlaceRequest { place_id: cafe.clone(), ..Default::default() })
            .await
            .unwrap();
        card.total_visit_count
    };
    assert_eq!((number(&aoi).await, number(&mio).await, number(&ren).await), (1, 1, 0));
}

/// The rule written down a second time, against every surface: whatever
/// happens between them, a reader has a check-in when they saw Aoi precisely
/// at that moment, as a friend they are still since, and Aoi is not blurred
/// for them now.
#[tokio::test]
async fn every_surface_follows_the_rule_whatever_happens() {
    use rand::{RngExt as _, SeedableRng as _, rngs::StdRng};
    let world = world().await;
    let World { ctx, aoi, ren, mio, kai, .. } = &world;
    let readers = [ren, mio, kai];
    let mut rng = StdRng::seed_from_u64(7);
    // Whether each is a friend, sees Aoi, and what a freeze began on.
    let (mut friends, mut mode, mut base) = ([true, true, false], ["precise"; 3], ["precise"; 3]);
    // Of each reader: check-ins they saw since they are a friend, and those in the log.
    let (mut saw, mut listed) = ([0; 3], [0; 3]);
    let mut done = Vec::new();
    for _ in 0..24 {
        let whom = rng.random_range(0..3);
        let step = match rng.random_range(0..10) {
            0..=3 => {
                world.check_in(&[]).await;
                let open = (0..3).all(|i| !friends[i] || mode[i] == "precise");
                for i in (0..3).filter(|i| friends[*i] && mode[*i] == "precise") {
                    saw[i] += 1;
                    listed[i] += i64::from(open);
                }
                "check-in".to_owned()
            }
            4..=6 if friends[whom] => {
                let (name, ghost) = [
                    ("precise", GhostMode::GHOST_MODE_PRECISE),
                    ("blurred", GhostMode::GHOST_MODE_BLURRED),
                    ("frozen", GhostMode::GHOST_MODE_FROZEN),
                ][rng.random_range(0..3)];
                ctx.ghost(aoi, &[readers[whom]], ghost, 0).await.unwrap();
                if name == "frozen" && mode[whom] != "frozen" {
                    base[whom] = mode[whom];
                }
                mode[whom] = name;
                format!("{name} for {whom}")
            }
            7 | 8 if friends[whom] => {
                ctx.unfriend(aoi, readers[whom]).await;
                (friends[whom], mode[whom], saw[whom], listed[whom]) = (false, "precise", 0, 0);
                format!("unfriended {whom}")
            }
            4..=8 => {
                ctx.befriend(aoi, readers[whom]).await;
                friends[whom] = true;
                format!("befriended {whom}")
            }
            _ => {
                ctx.fell_silent(aoi, chrono::Duration::hours(3)).await;
                "silent".to_owned()
            }
        };
        done.push(step);
        for (i, reader) in readers.iter().enumerate() {
            let kept = friends[i] && (mode[i] == "precise" || mode[i] == "frozen" && base[i] == "precise");
            let told = world.told(reader).await;
            let (entries, visits) = if kept { (listed[i], saw[i]) } else { (0, 0) };
            for surface in ["log", "friends' activity", "home", "map", "map of one person"] {
                assert_eq!(told[surface], entries, "{surface} of {i} after {done:?}");
            }
            for surface in ["map stories", "story tray"] {
                assert_eq!(told[surface], entries.min(1), "{surface} of {i} after {done:?}");
            }
            for surface in ["place card: number", "place card: regular"] {
                assert_eq!(told[surface], visits, "{surface} of {i} after {done:?}");
            }
            for surface in ["place card: friends", "place search"] {
                assert_eq!(told[surface], visits.min(1), "{surface} of {i} after {done:?}");
            }
        }
    }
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
    assert!(named().await, "what Mio saw before the freeze stays");
    ctx.ghost(ren, &[mio], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    assert!(!named().await, "Ren hides from Mio now");
    ctx.ghost(ren, &[mio], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    assert!(named().await);
    ctx.unfriend(ren, mio).await;
    ctx.befriend(ren, mio).await;
    assert!(!named().await, "friends again only since after");
}

/// The condition for lists ([`tokuly_geo::wheres::Sighted::push_may_have`]) against the rule as it was first written,
/// which looks each owner up from one end of the list to the other: the same rows on random ones, for a reader with
/// many friends, one with a single friend and one with none.
#[tokio::test]
async fn the_condition_for_lists_gives_the_rows_of_the_rule_as_first_written() {
    const AS_FIRST_WRITTEN: &str = "SELECT w.id FROM geo_wheres w
         WHERE w.id = ANY($4) AND (w.source = 2
                OR ((w.audience = 0 OR (w.audience = 1 AND NOT ($1 = ANY(w.audience_ids)))
                     OR (w.audience = 2 AND $1 = ANY(w.audience_ids)))
                    AND ($3::timestamptz[])[array_position($2::uuid[], w.owner_id)] <= LEAST(w.at, w.route_started_at)))
           AND (NOT w.recap OR w.at > now() - interval '30 days')
         ORDER BY w.id";
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let [many, single, none] = [ctx.app.user("many").await, ctx.app.user("single").await, ctx.app.user("none").await];
    // 60 people; two thirds are friends of `many`, one of `single`, all since some day of the last year.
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
            "WITH new AS (SELECT id, now() - random() * interval '365 days' AS since FROM unnest($2::uuid[]) AS id),
                  theirs AS (INSERT INTO friendships (user_id, friend_id, created_at) SELECT id, $1, since FROM new)
             INSERT INTO friendships (user_id, friend_id, created_at) SELECT $1, id, since FROM new",
        )
        .bind(reader.id)
        .bind(friends)
        .execute(db)
        .await
        .unwrap();
    }
    // Some of them hide: what they did is nobody's then.
    let hiding: Vec<&uuid::Uuid> = people[..40].iter().step_by(9).collect();
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = ANY($1)").bind(&hiding).execute(db).await.unwrap();
    // Every kind of `Where`, of friends, of strangers and of the readers themselves.
    let everybody: Vec<uuid::Uuid> = people.iter().copied().chain([many.id, single.id, none.id]).collect();
    let wheres: Vec<uuid::Uuid> = sqlx::query_scalar(
        "INSERT INTO geo_wheres (owner_id, source, lat, lng, south, west, north, east, at, recap, audience, audience_ids,
                                 route, route_started_at, route_ended_at)
         SELECT owner, 1 + (random() < 0.1)::int, 35, 139, 35, 139, 35, 139, at, random() < 0.2, floor(random() * 3)::int,
                CASE WHEN random() < 0.6 THEN ARRAY[$2, $3, $4]::uuid[] ELSE ARRAY[owner] END,
                CASE WHEN way THEN '[[35, 139], [35.1, 139.1]]'::jsonb END, CASE WHEN way THEN at - interval '20 days' END,
                CASE WHEN way THEN at END
         FROM (SELECT owner, now() - random() * interval '400 days' AS at, random() < 0.2 AS way
               FROM unnest($1::uuid[]) AS owner, generate_series(1, 80)) made
         RETURNING id",
    )
    .bind(&everybody)
    .bind(many.id)
    .bind(single.id)
    .bind(none.id)
    .fetch_all(db)
    .await
    .unwrap();

    let mut told = Vec::new();
    for reader in [&many, &single, &none] {
        let sighted = ctx.geo.sighted(reader.id, &people).await.unwrap();
        let since: Vec<(uuid::Uuid, chrono::DateTime<chrono::Utc>)> = sqlx::query_as(
            "SELECT friend_id, created_at FROM friendships WHERE user_id = $1 AND friend_id <> ALL($2) ORDER BY random()",
        )
        .bind(reader.id)
        .bind(&hiding)
        .fetch_all(db)
        .await
        .unwrap();
        let (owners, since): (Vec<_>, Vec<_>) = since.into_iter().unzip();
        let expected: Vec<uuid::Uuid> = sqlx::query_scalar(AS_FIRST_WRITTEN)
            .bind(reader.id)
            .bind(owners)
            .bind(since)
            .bind(&wheres)
            .fetch_all(db)
            .await
            .unwrap();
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
