//! Moments and 2-second vlogs in the list of what happened where: each friend
//! finds one there only while they may see the thing itself (a moment's
//! audience, lock and day; a vlog's audience and 24 hours), whatever ghost mode
//! was or is.
use std::{
    collections::{HashMap, HashSet},
    sync::Arc,
};

use async_trait::async_trait;
use chrono::Utc;
use serde_json::{Value, json};
use tokuly_chat::{Chat, ChatConfig};
use tokuly_core::{
    api_tokens::{ApiToken, ApiTokenKind, ApiTokenVerifier, Ended, RateTier, Scopes, TokenRejection},
    error::AppResult,
    jobs::Kind,
};
use tokuly_feed::{Feed, FeedConfig};
use tokuly_geo::{Geo, GeoConfig};
use tokuly_media::{
    Media, MediaConfig,
    testing::{ready_image, ready_video},
};
use tokuly_moments::{Expire, Moments, MomentsConfig, Sent};
use tokuly_proto::{
    common::SubjectType,
    feed::{FeedEvent, feed_event::Event as FeedPush},
    media::AssetPurpose,
};
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{FrameListener, TestApp, TestUser};
use uuid::Uuid;

const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0300", "0400", "0500", "0600", "1300", "1400", "2500"];
const SPOT: (f64, f64) = (-41.234567, -120.345678);
const MOMENT: SubjectType = SubjectType::SUBJECT_TYPE_MOMENT;
const VLOG: SubjectType = SubjectType::SUBJECT_TYPE_VLOG;
const CAPTION: &str = "放課後🍦";

struct World {
    app: TestApp,
    geo: Geo,
    feed: Feed,
    moments: Moments,
    region: String,
    author: TestUser,
    friend: TestUser,
    /// Also a close friend of the author's.
    close: TestUser,
    /// The author's friend, who sees them frozen.
    far: TestUser,
    stranger: TestUser,
}

impl World {
    /// Everybody lives in a region of the test's own, whose prompt of today
    /// went out.
    async fn start() -> Self {
        let mut domains = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            let social = Social::new(c(), i(), SocialConfig::default()).expect("social");
            let geo = Geo::new(c(), i(), GeoConfig::default(), &social).expect("geo");
            let feed = Feed::new(c(), i(), geo.clone(), FeedConfig::default()).expect("feed");
            let media = Media::new(c(), MediaConfig::default()).expect("media");
            let moments = Moments::new(c(), i(), MomentsConfig::default(), media).expect("moments");
            let chat = Chat::new(c(), i(), &social, ChatConfig::default()).expect("chat");
            let router = geo.register(social.register(identity.register(router)));
            let router = chat.register(moments.register(feed.register(router)));
            domains = Some((geo, feed, moments));
            router
        })
        .await;
        let (geo, feed, moments) = domains.expect("register ran");
        let region = format!("test/{}", Uuid::now_v7().simple());
        let author = app.user("author").await;
        let friend = app.user("friend").await;
        let (close, far) = (app.user("close").await, app.user("far").await);
        let stranger = app.user("stranger").await;
        let world = Self { app, geo, feed, moments, region, author, friend, close, far, stranger };
        let db = &world.app.core.db;
        for sql in [
            "INSERT INTO moment_regions (region) VALUES ($1)",
            "INSERT INTO moment_zones (time_zone, region) VALUES ($1, $1)",
        ] {
            sqlx::query(sql).bind(&world.region).execute(db).await.expect("region");
        }
        let everyone = [&world.author, &world.friend, &world.close, &world.far, &world.stranger];
        let ids: Vec<Uuid> = everyone.iter().map(|user| user.id).collect();
        sqlx::query("UPDATE users SET time_zone = $2 WHERE id = ANY($1)")
            .bind(ids)
            .bind(&world.region)
            .execute(db)
            .await
            .unwrap();
        for friend in [&world.friend, &world.close, &world.far] {
            for (from, to) in [(&world.author, friend), (friend, &world.author)] {
                world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
            }
        }
        world.circle("AddCircleMembers").await;
        world.report(&world.author).await;
        world.ghost("GHOST_MODE_FROZEN", &world.far).await;
        world.prompt().await;
        world
    }

    async fn call(&self, user: &TestUser, path: &str, request: Value) -> Value {
        self.app
            .call(&format!("tokuly.{path}"), Some(user), &request)
            .await
            .unwrap_or_else(|error| panic!("{path}: {error}"))
    }

    async fn report(&self, user: &TestUser) {
        let sample = json!({
            "position": { "lat": SPOT.0, "lng": SPOT.1 },
            "accuracyMeters": 8.0,
            "recordedAt": Utc::now().to_rfc3339(),
        });
        self.call(user, "geo.v1.LocationService/ReportLocations", json!({ "samples": [sample] })).await;
    }

    /// How `viewer` sees the author from now on.
    async fn ghost(&self, mode: &str, viewer: &TestUser) {
        let request = json!({ "userIds": [viewer.id], "mode": mode });
        self.call(&self.author, "geo.v1.LocationService/SetGhostMode", request).await;
    }

    /// `user` posts a vlog; its ID.
    async fn film(&self, user: &TestUser, audience: Value) -> String {
        let clip = ready_video(&self.app.core, user.id, AssetPurpose::ASSET_PURPOSE_VLOG).await.expect("clip").id;
        let mut request = json!({ "assetId": clip, "caption": CAPTION, "onMap": true });
        request.as_object_mut().unwrap().extend(audience.as_object().cloned().unwrap());
        text(&self.call(user, "moments.v1.VlogService/PostVlog", request).await["vlog"]["id"])
    }

    /// The vlog was posted so many hours before it was.
    async fn age(&self, vlog: &str, hours: i32) {
        sqlx::query("UPDATE moment_vlogs SET posted_at = posted_at - make_interval(hours => $2) WHERE id = $1")
            .bind(id_of(vlog))
            .bind(hours)
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    /// The ID of the `Where` of a thing of the author's.
    async fn place(&self, thing: &str) -> Option<Uuid> {
        for kind in [MOMENT, VLOG] {
            let found = self.app.core.wheres.of_subjects(self.author.id, kind, &[id_of(thing)]).await.unwrap();
            if let Some(place) = found.get(&id_of(thing)) {
                return Some(place.id);
            }
        }
        None
    }

    /// Puts Close among the author's close friends, or takes them out.
    async fn circle(&self, method: &str) {
        let circles = self.call(&self.author, "social.v1.CircleService/ListCircles", json!({})).await;
        let circles = circles["circles"].as_array().cloned().unwrap_or_default();
        let circle = circles.iter().find(|circle| circle["kind"] == "CIRCLE_KIND_CLOSE_FRIENDS").expect("the circle");
        let request = json!({ "circleId": circle["id"], "userIds": [self.close.id] });
        self.call(&self.author, &format!("social.v1.CircleService/{method}"), request).await;
    }

    /// The region's next prompt goes out: a new day, on which nobody has posted.
    async fn prompt(&self) {
        let day: Uuid = sqlx::query_scalar(
            "INSERT INTO moment_days (region, date, prompt_at)
             SELECT $1, coalesce(max(date) + 1, DATE '2026-01-01'), now() - interval '1 second'
             FROM moment_days WHERE region = $1
             RETURNING id",
        )
        .bind(&self.region)
        .fetch_one(&self.app.core.db)
        .await
        .expect("day");
        assert!(matches!(self.moments.send_prompt(day).await.unwrap(), Sent::Told(_)));
    }

    /// `user` posts their moment of today; its ID.
    async fn post(&self, user: &TestUser, audience: &str) -> String {
        let mut pictures = Vec::new();
        for _ in 0..2 {
            let picture = ready_image(&self.app.core, user.id, AssetPurpose::ASSET_PURPOSE_MOMENT).await;
            pictures.push(picture.expect("picture").id);
        }
        let request = json!({
            "backAssetId": pictures[0], "frontAssetId": pictures[1],
            "caption": CAPTION, "onMap": true, "audience": audience,
        });
        text(&self.call(user, "moments.v1.MomentService/PostMoment", request).await["moment"]["id"])
    }

    async fn delete(&self, user: &TestUser, moment: &str) {
        self.call(user, "moments.v1.MomentService/DeleteMoment", json!({ "momentId": moment })).await;
    }

    /// The entries of the author's things on `viewer`'s map.
    async fn map_of(&self, viewer: &TestUser) -> Vec<Value> {
        let listed = self.call(viewer, "feed.v1.HappeningService/ListHappenings", json!({})).await;
        let happenings = listed["happenings"].as_array().cloned().unwrap_or_default();
        happenings.into_iter().map(|item| item["activity"].clone()).collect()
    }

    async fn sees(&self, viewer: &TestUser, thing: &str) -> bool {
        let listed = self.map_of(viewer).await.iter().any(|entry| entry["subject"]["id"] == thing);
        // Asking for that one by its place says the same: knowing the ID gives nothing more.
        if let Some(place) = self.place(thing).await {
            let request = json!({ "whereId": place });
            let one = self.call(viewer, "feed.v1.HappeningService/ListHappenings", request).await;
            assert_eq!(one.to_string().contains(thing), listed, "by its place: {one}");
        }
        listed
    }

    async fn open_app(&self, user: &TestUser) -> FrameListener {
        self.app.open_app(user.id).await
    }

    /// Hands every event so far, and what those lead to, to the domains that
    /// keep the map (again: events may come more than once).
    async fn relay(&self) {
        let mut handled = HashSet::new();
        loop {
            let mut events = self.app.events("").await;
            events.retain(|event| handled.insert(event.id));
            if events.is_empty() {
                return;
            }
            for event in events {
                self.moments.handle_event(&event).await.expect("moments takes it");
                self.geo.handle_event(&event).await.expect("geo takes it");
                self.feed.handle_event(event).await.expect("the feed takes it");
            }
        }
    }
}

/// Takes `tkl_test,<scopes>` for a token of this account with those scopes.
struct TokensOf(Uuid);

#[async_trait]
impl ApiTokenVerifier for TokensOf {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        let scopes = token.strip_prefix("tkl_test,").ok_or(TokenRejection::Invalid)?;
        Ok(ApiToken {
            kind: ApiTokenKind::Personal,
            id: Uuid::now_v7(),
            name: "test".into(),
            user_id: self.0,
            app_id: None,
            scopes: Scopes::new(scopes.split(',')),
            expires_at: None,
            rate: RateTier { name: "test".into(), per_minute: 0 },
        })
    }

    async fn ended(&self, ids: &[Uuid], _scope: &str) -> AppResult<HashMap<Uuid, Ended>> {
        Ok(ids.iter().map(|id| (*id, Ended::WithoutThem)).collect())
    }
}

fn id_of(moment: &str) -> Uuid {
    moment.parse().expect("an ID")
}

fn text(value: &Value) -> String {
    value.as_str().unwrap_or_else(|| panic!("an ID in {value}")).to_owned()
}

/// What an open app was told: the subjects that happened, and the `Where`s
/// that are gone.
async fn told(app: &mut FrameListener) -> (HashSet<String>, HashSet<String>) {
    let (mut happened, mut gone) = (HashSet::new(), HashSet::new());
    let events: Vec<FeedEvent> = app.events(std::time::Duration::from_millis(400)).await;
    for event in events.into_iter().filter_map(|event| event.event) {
        match event {
            FeedPush::Happened(item) => {
                happened.insert(item.activity.subject.id.clone());
            }
            FeedPush::GoneWhereId(id) => {
                gone.insert(id);
            }
            FeedPush::GoneUserId(id) => {
                gone.insert(format!("everything of {id}"));
            }
            FeedPush::Opened(_) => {}
        }
    }
    (happened, gone)
}

/// Friends who posted theirs find it, with what the moment shows them; nobody
/// else learns that there is one.
#[tokio::test]
async fn a_moment_for_friends_is_listed_to_friends_who_posted_theirs() {
    let world = World::start().await;
    let moment = world.post(&world.author, "MOMENT_AUDIENCE_FRIENDS").await;
    assert!(world.sees(&world.author, &moment).await, "the author's own");
    for viewer in [&world.friend, &world.close, &world.far, &world.stranger] {
        assert!(world.map_of(viewer).await.is_empty(), "locked, and not even said to be there");
        world.post(viewer, "MOMENT_AUDIENCE_FRIENDS").await;
    }
    assert!(world.sees(&world.friend, &moment).await && world.sees(&world.close, &moment).await);
    assert!(world.sees(&world.far, &moment).await, "also to whom the author's position is hidden from");
    assert!(!world.sees(&world.stranger, &moment).await, "no friend");

    let map = world.map_of(&world.friend).await;
    let entry = map.iter().find(|entry| entry["subject"]["id"] == moment.as_str()).unwrap();
    assert_eq!((&entry["kind"], &entry["summary"]), (&json!("moment.posted"), &json!(CAPTION)));
    assert_eq!(entry["subject"]["type"], "SUBJECT_TYPE_MOMENT");
    assert_eq!(entry["actor"]["id"], json!(world.author.id));
    assert_eq!(entry["path"], format!("/moments/{moment}"));
    assert!(!text(&entry["imageUrl"]).is_empty());
    assert_eq!(entry["where"]["point"], json!({ "lat": SPOT.0, "lng": SPOT.1 }));

    // Hidden from now on: the moment is theirs to see all the same.
    for mode in ["GHOST_MODE_FROZEN", "GHOST_MODE_BLURRED"] {
        world.ghost(mode, &world.close).await;
        assert!(world.sees(&world.close, &moment).await);
    }

    // It was shown to them there, so they can report it, also once it is gone.
    let was_shown = async |viewer: &TestUser| -> bool {
        sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM moment_deliveries WHERE moment_id = $1::uuid AND user_id = $2)",
        )
        .bind(&moment)
        .bind(viewer.id)
        .fetch_one(&world.app.core.db)
        .await
        .unwrap()
    };
    assert!(was_shown(&world.friend).await);
    assert!(was_shown(&world.far).await && !was_shown(&world.stranger).await);

    // A reel of the author's day does not have it: it would be there without its lock.
    let stories = world.call(&world.friend, "feed.v1.MapStoryService/ListMapStories", json!({})).await;
    assert!(!stories.to_string().contains(&moment), "{stories}");

    // The next prompt: a new day, on which nobody has posted.
    world.prompt().await;
    assert!(!world.sees(&world.friend, &moment).await, "of yesterday");
    world.post(&world.friend, "MOMENT_AUDIENCE_FRIENDS").await;
    assert!(!world.sees(&world.friend, &moment).await, "of yesterday, also to who posted today");
    assert!(world.sees(&world.author, &moment).await);
}

#[tokio::test]
async fn a_moment_for_close_friends_is_listed_to_them_only() {
    let world = World::start().await;
    for viewer in [&world.friend, &world.close] {
        world.post(viewer, "MOMENT_AUDIENCE_FRIENDS").await;
    }
    let moment = world.post(&world.author, "MOMENT_AUDIENCE_CLOSE_FRIENDS").await;
    let mut friends = world.open_app(&world.friend).await;
    let mut closes = world.open_app(&world.close).await;
    world.relay().await;
    assert_eq!(told(&mut closes).await.0, HashSet::from([moment.clone()]));
    assert!(told(&mut friends).await.0.is_empty(), "not for them, so nothing is said");
    assert!(world.sees(&world.close, &moment).await && !world.sees(&world.friend, &moment).await);

    world.circle("RemoveCircleMembers").await;
    assert!(!world.sees(&world.close, &moment).await);
    world.relay().await;
    assert_eq!(told(&mut closes).await.1.len(), 1, "taken off the open map");
    assert!(told(&mut friends).await.1.is_empty());
}

/// Each way of losing it takes it off the map at the next look, and off an
/// open one with the event.
#[tokio::test]
async fn a_moment_leaves_the_maps_of_those_who_may_not_have_it() {
    for (what, by_pin) in [("blocked", true), ("unfriended", true), ("deleted", false), ("locked again", false)] {
        let world = World::start().await;
        let own = world.post(&world.friend, "MOMENT_AUDIENCE_FRIENDS").await;
        world.post(&world.close, "MOMENT_AUDIENCE_FRIENDS").await;
        let mut app = world.open_app(&world.friend).await;
        let mut others = world.open_app(&world.close).await;
        let moment = world.post(&world.author, "MOMENT_AUDIENCE_FRIENDS").await;
        world.relay().await;
        assert!(told(&mut app).await.0.contains(&moment), "{what}: said when it was posted");
        assert!(told(&mut others).await.0.contains(&moment), "{what}: said when it was posted");
        let (author, friend) = (&world.author, &world.friend);
        match what {
            "blocked" => {
                world.call(author, "social.v1.FriendService/BlockUser", json!({ "userId": friend.id })).await;
            }
            "unfriended" => {
                world.call(friend, "social.v1.FriendService/RemoveFriend", json!({ "userId": author.id })).await;
            }
            "deleted" => world.delete(author, &moment).await,
            _ => world.delete(friend, &own).await,
        }
        assert!(!world.sees(friend, &moment).await, "{what}: still listed");
        assert_eq!(world.sees(&world.close, &moment).await, what != "deleted", "{what}: another friend");
        world.relay().await;
        let (_, gone) = told(&mut app).await;
        assert_eq!(gone.contains(&format!("everything of {}", author.id)), by_pin, "{what}: {gone:?}");
        assert!(!gone.is_empty(), "{what}: an open map is not told");
        assert_eq!(told(&mut others).await.1.is_empty(), what != "deleted", "{what}: another friend's open map");
    }
}

/// Moments are read with `moments:read` everywhere: a token that may only
/// list what happened does not find them there, nor hears that there are any.
#[tokio::test]
async fn a_token_finds_moments_only_with_the_scope_of_moments() {
    let world = World::start().await;
    world.post(&world.friend, "MOMENT_AUDIENCE_FRIENDS").await;
    let moment = world.post(&world.author, "MOMENT_AUDIENCE_FRIENDS").await;
    world.app.core.api_tokens.register(Arc::new(TokensOf(world.friend.id)));
    let with = |scopes: &str| TestUser { token: format!("tkl_test,{scopes}"), ..world.friend.clone() };

    // (Their own moment too: a token reads that with the scope as well.)
    let without = with("feed:read,geo:read");
    assert!(world.map_of(&without).await.is_empty());
    assert!(!world.sees(&without, &moment).await);
    let shown: i64 = sqlx::query_scalar("SELECT count(*) FROM moment_deliveries WHERE moment_id = $1")
        .bind(id_of(&moment))
        .fetch_one(&world.app.core.db)
        .await
        .unwrap();
    assert_eq!(shown, 0, "nothing was shown, so nothing is noted as shown");

    assert!(world.sees(&with("feed:read,geo:read,moments:read"), &moment).await);
    assert!(world.sees(&with("feed:read,geo:read,moments:write"), &moment).await, "writing includes reading");
    assert!(world.sees(&world.friend, &moment).await, "their own session");
}

/// The owner takes a moment off the map; the moment stays.
#[tokio::test]
async fn a_moment_taken_off_the_map_is_still_a_moment() {
    let world = World::start().await;
    world.post(&world.close, "MOMENT_AUDIENCE_FRIENDS").await;
    let moment = world.post(&world.author, "MOMENT_AUDIENCE_FRIENDS").await;
    assert!(world.sees(&world.close, &moment).await);
    let request = json!({ "whereId": world.place(&moment).await });
    world.call(&world.author, "geo.v1.WhereService/RemoveWhere", request).await;
    assert!(!world.sees(&world.close, &moment).await && !world.sees(&world.author, &moment).await);
    let read = world.call(&world.close, "moments.v1.MomentService/GetMoment", json!({ "momentId": moment })).await;
    assert_eq!(read["moment"]["caption"], CAPTION);
}

/// What a moderator takes down, and all of a suspended account, is gone.
#[tokio::test]
async fn a_moment_taken_down_or_of_a_suspended_account_is_not_listed() {
    let world = World::start().await;
    world.post(&world.friend, "MOMENT_AUDIENCE_FRIENDS").await;
    let moment = world.post(&world.author, "MOMENT_AUDIENCE_FRIENDS").await;
    assert!(world.sees(&world.friend, &moment).await);
    let db = &world.app.core.db;
    let banned = async |at: &str| {
        let sql = format!("UPDATE users SET banned_at = {at} WHERE id = $1");
        sqlx::query(sqlx::AssertSqlSafe(sql)).bind(world.author.id).execute(db).await.unwrap();
    };
    banned("now()").await;
    assert!(!world.sees(&world.friend, &moment).await, "suspended");
    banned("NULL").await;
    assert!(world.sees(&world.friend, &moment).await);

    let removed = json!({ "subject_type": MOMENT as i32, "subject_id": moment, "owner_id": world.author.id });
    let mut event = world.app.events("moments.moment.posted").await.pop().expect("an event");
    (event.topic, event.data) = ("admin.content.removed".into(), removed);
    world.moments.handle_event(&event).await.expect("taken down");
    assert!(!world.sees(&world.friend, &moment).await, "taken down");
}

/// A friend's vlog is there for its day, with nothing to post first.
#[tokio::test]
async fn a_vlog_is_listed_to_friends_for_24_hours() {
    let world = World::start().await;
    let mut app = world.open_app(&world.friend).await;
    let mut strangers = world.open_app(&world.stranger).await;
    let vlog = world.film(&world.author, json!({})).await;
    world.relay().await;
    assert_eq!(told(&mut app).await, (HashSet::from([vlog.clone()]), HashSet::new()), "said when it was posted");
    assert!(told(&mut strangers).await.0.is_empty());
    for viewer in [&world.author, &world.friend, &world.close, &world.far] {
        assert!(world.sees(viewer, &vlog).await, "also to whom the author's position is hidden from");
        let on_map = world.app.core.wheres.on_map(viewer.id, &[(VLOG as i32, id_of(&vlog))]).await.unwrap();
        assert_eq!(
            on_map.into_values().next().map(|(id, _)| id),
            world.place(&vlog).await,
            "the vlog itself says so too"
        );
    }
    assert!(!world.sees(&world.stranger, &vlog).await, "no friend");
    let on_map = world.app.core.wheres.on_map(world.stranger.id, &[(VLOG as i32, id_of(&vlog))]).await.unwrap();
    assert!(on_map.is_empty());

    let map = world.map_of(&world.friend).await;
    let entry = map.iter().find(|entry| entry["subject"]["id"] == vlog.as_str()).unwrap();
    assert_eq!((&entry["kind"], &entry["summary"]), (&json!("vlog.posted"), &json!(CAPTION)));
    assert_eq!(entry["subject"]["type"], "SUBJECT_TYPE_VLOG");
    assert_eq!(entry["path"], format!("/vlog/{vlog}"));
    assert!(!text(&entry["imageUrl"]).is_empty());
    assert_eq!(entry["where"]["point"], json!({ "lat": SPOT.0, "lng": SPOT.1 }));
    // It was shown to them there, so they can report it, also once it is gone.
    let shown: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM moment_vlog_deliveries WHERE vlog_id = $1")
        .bind(id_of(&vlog))
        .fetch_all(&world.app.core.db)
        .await
        .unwrap();
    assert!(shown.contains(&world.friend.id) && !shown.contains(&world.author.id), "{shown:?}");
    assert!(!shown.contains(&world.stranger.id));

    // A reel of the author's day does not have it: it would be there after its hours.
    let stories = world.call(&world.friend, "feed.v1.MapStoryService/ListMapStories", json!({})).await;
    assert!(!stories.to_string().contains(&vlog), "{stories}");

    // Its end is on the calendar. Come too early, it says nothing.
    assert!(world.app.job_waits(Expire::KIND, &vlog).await);
    world.age(&vlog, 23).await;
    world.moments.expire_vlog(id_of(&vlog)).await.unwrap();
    assert!(world.app.events("moments.vlog.expired").await.is_empty());
    assert!(world.sees(&world.friend, &vlog).await);
    world.age(&vlog, 1).await;
    assert!(!world.sees(&world.friend, &vlog).await, "its hours are over");
    assert!(world.sees(&world.author, &vlog).await, "the author keeps theirs");
    let mut authors = world.open_app(&world.author).await;
    world.moments.expire_vlog(id_of(&vlog)).await.unwrap();
    world.relay().await;
    let place = world.place(&vlog).await.expect("the author's").to_string();
    assert_eq!(told(&mut app).await.1, HashSet::from([place]), "taken off the open map");
    assert!(told(&mut authors).await.1.is_empty(), "but not off the author's");
}

#[tokio::test]
async fn a_vlog_for_a_circle_is_listed_to_the_friends_in_it() {
    let world = World::start().await;
    let circle = world.call(&world.author, "social.v1.CircleService/CreateCircle", json!({ "name": "部活" })).await;
    let circle = text(&circle["circle"]["id"]);
    let members = json!({ "circleId": circle, "userIds": [world.far.id, world.friend.id] });
    world.call(&world.author, "social.v1.CircleService/AddCircleMembers", members).await;
    let close = world.film(&world.author, json!({ "audience": "VLOG_AUDIENCE_CLOSE_FRIENDS" })).await;
    let ours = world.film(&world.author, json!({ "audience": "VLOG_AUDIENCE_CIRCLE", "circleId": circle })).await;
    let mut friends = world.open_app(&world.friend).await;
    let mut closes = world.open_app(&world.close).await;
    let mut fars = world.open_app(&world.far).await;
    world.relay().await;
    assert_eq!(told(&mut closes).await.0, HashSet::from([close.clone()]));
    assert_eq!(told(&mut friends).await.0, HashSet::from([ours.clone()]));
    assert_eq!(told(&mut fars).await.0, HashSet::from([ours.clone()]));
    assert!(world.sees(&world.close, &close).await && !world.sees(&world.close, &ours).await);
    assert!(world.sees(&world.friend, &ours).await && !world.sees(&world.friend, &close).await);

    // Out of the circle: off their map, and nobody else's.
    let member = json!({ "circleId": circle, "userIds": [world.friend.id] });
    world.call(&world.author, "social.v1.CircleService/RemoveCircleMembers", member).await;
    world.circle("RemoveCircleMembers").await;
    assert!(!world.sees(&world.friend, &ours).await && !world.sees(&world.close, &close).await);
    assert!(world.sees(&world.far, &ours).await);
    world.relay().await;
    assert_eq!(told(&mut friends).await.1.len(), 1, "taken off the open map");
    assert_eq!(told(&mut closes).await.1.len(), 1, "taken off the open map");
    assert!(told(&mut fars).await.1.is_empty());

    // The circle itself is gone.
    world.call(&world.author, "social.v1.CircleService/DeleteCircle", json!({ "circleId": circle })).await;
    assert!(!world.sees(&world.far, &ours).await);
    world.relay().await;
    assert_eq!(told(&mut fars).await.1.len(), 1, "taken off the open map");
}

/// A group chat's vlog is on the maps of the author's friends in the group;
/// a member who is no friend of theirs sees it in the group, not on the map.
#[tokio::test]
async fn a_vlog_for_a_group_chat_is_listed_to_the_friends_in_it() {
    let world = World::start().await;
    for (from, to) in [(&world.friend, &world.stranger), (&world.stranger, &world.friend)] {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let group = json!({ "name": "放課後", "memberIds": [world.friend.id, world.far.id] });
    let group = world.call(&world.author, "chat.v1.ConversationService/CreateGroup", group).await;
    let group = text(&group["conversation"]["id"]);
    let added = json!({ "conversationId": group, "userIds": [world.stranger.id] });
    world.call(&world.friend, "chat.v1.ConversationService/AddMembers", added).await;
    let ours = json!({ "audience": "VLOG_AUDIENCE_GROUP", "conversationId": group });
    let ours = world.film(&world.author, ours).await;
    for (viewer, sees) in [(&world.friend, true), (&world.far, true), (&world.close, false), (&world.stranger, false)] {
        assert_eq!(world.sees(viewer, &ours).await, sees, "{}", viewer.handle);
    }

    let mut app = world.open_app(&world.friend).await;
    let mut others = world.open_app(&world.far).await;
    world.relay().await;
    told(&mut app).await;
    told(&mut others).await;
    let left = json!({ "conversationId": group });
    world.call(&world.friend, "chat.v1.ConversationService/LeaveConversation", left).await;
    assert!(!world.sees(&world.friend, &ours).await && world.sees(&world.far, &ours).await);
    world.relay().await;
    assert!(!told(&mut app).await.1.is_empty(), "taken off the open map");
    assert!(told(&mut others).await.1.is_empty());
}

#[tokio::test]
async fn a_vlog_leaves_the_maps_of_those_who_may_not_have_it() {
    for (what, by_pin) in [("blocked", true), ("unfriended", true), ("deleted", false)] {
        let world = World::start().await;
        let vlog = world.film(&world.author, json!({})).await;
        let place = world.place(&vlog).await.expect("a place").to_string();
        let mut app = world.open_app(&world.friend).await;
        let mut others = world.open_app(&world.close).await;
        world.relay().await;
        assert!(told(&mut app).await.0.contains(&vlog) && told(&mut others).await.0.contains(&vlog));
        let (author, friend) = (&world.author, &world.friend);
        match what {
            "blocked" => {
                world.call(author, "social.v1.FriendService/BlockUser", json!({ "userId": friend.id })).await;
            }
            "unfriended" => {
                world.call(friend, "social.v1.FriendService/RemoveFriend", json!({ "userId": author.id })).await;
            }
            _ => {
                world.call(author, "moments.v1.VlogService/DeleteVlog", json!({ "vlogId": vlog })).await;
                // What waited for its end finds nothing to say.
                world.age(&vlog, 24).await;
                world.moments.expire_vlog(id_of(&vlog)).await.unwrap();
                let said = world.app.events("moments.vlog.expired").await;
                assert!(said.iter().all(|event| event.data["vlog_id"] != vlog.as_str()), "said to have ended");
            }
        }
        assert!(!world.sees(friend, &vlog).await, "{what}: still listed");
        assert_eq!(world.sees(&world.close, &vlog).await, !what.starts_with("deleted"), "{what}: another friend");
        world.relay().await;
        let (_, gone) = told(&mut app).await;
        let expected = if by_pin { format!("everything of {}", author.id) } else { place };
        assert!(gone.contains(&expected), "{what}: {gone:?}");
        assert_eq!(told(&mut others).await.1.is_empty(), by_pin, "{what}: another friend's open map");
    }
}

#[tokio::test]
async fn a_token_finds_vlogs_only_with_the_scope_of_moments() {
    let world = World::start().await;
    let vlog = world.film(&world.author, json!({})).await;
    world.app.core.api_tokens.register(Arc::new(TokensOf(world.friend.id)));
    let with = |scopes: &str| TestUser { token: format!("tkl_test,{scopes}"), ..world.friend.clone() };
    assert!(!world.sees(&with("feed:read,geo:read"), &vlog).await);
    assert!(world.sees(&with("feed:read,geo:read,moments:read"), &vlog).await);
}
