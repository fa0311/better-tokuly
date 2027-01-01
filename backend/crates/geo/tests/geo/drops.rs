//! Drops: who has one, what opens it and what an opening tells.
use crate::common;

use common::*;
use serde_json::{Value, json};
use tokuly_geo::GeoConfig;
use tokuly_media::{assets, testing::ready_image};
use tokuly_proto::{
    common::SubjectType,
    feed::{
        Activity, FeedEvent, ListHappeningsRequest, ListMapStoriesRequest, ListMapStoriesResponse,
        feed_event::Event as FeedPush,
    },
    geo::{GhostMode, LocationSample},
    media::AssetPurpose,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

const DROP: SubjectType = SubjectType::SUBJECT_TYPE_DROP;

pub struct Three {
    pub ctx: Ctx,
    pub aoi: TestUser,
    pub ren: TestUser,
    pub kai: TestUser,
    pub spot: Point,
}

/// Three people who are friends of each other, and a spot none of them is at.
pub async fn three() -> Three {
    three_with(GeoConfig::default()).await
}

pub async fn three_with(cfg: GeoConfig) -> Three {
    let ctx = start_with(cfg).await;
    let (aoi, ren, kai) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("kai").await);
    for (a, b) in [(&aoi, &ren), (&aoi, &kai), (&ren, &kai)] {
        ctx.befriend(a, b).await;
    }
    Three { ctx, aoi, ren, kai, spot: somewhere() }
}

/// The drop of an answer, without which reading gave its place: each has its own.
fn answered(mut response: Value) -> Value {
    let read = response["drop"]["where"].as_object_mut().expect("its place").remove("readNumber");
    assert!(read.is_some_and(|read| read != "0"), "{response}");
    response["drop"].take()
}

impl Three {
    pub async fn call(&self, method: &str, user: &TestUser, request: Value) -> Result<Value, String> {
        self.ctx.rpc::<Value, Value>("DropService", method, user, &request).await.map_err(|e| e.reason)
    }

    /// Aoi leaves a drop at the spot; `with` is the rest of the request.
    pub async fn leave(&self, with: Value) -> Result<String, String> {
        let mut request = json!({ "position": { "lat": self.spot.0, "lng": self.spot.1 }, "text": "ここだよ",
                                  "audience": "DROP_AUDIENCE_FRIENDS" });
        request.as_object_mut().unwrap().extend(with.as_object().unwrap().clone());
        let left = self.call("CreateDrop", &self.aoi, request).await?;
        Ok(left["drop"]["id"].as_str().expect("an ID").to_owned())
    }

    pub async fn dropped(&self) -> String {
        self.leave(json!({})).await.expect("a drop")
    }

    pub async fn get(&self, user: &TestUser, id: &str) -> Result<Value, String> {
        self.call("GetDrop", user, json!({ "dropId": id })).await.map(answered)
    }

    pub async fn open(&self, user: &TestUser, id: &str) -> Result<Value, String> {
        self.call("OpenDrop", user, json!({ "dropId": id })).await.map(answered)
    }

    /// `user` goes there and opens it.
    pub async fn find(&self, user: &TestUser, id: &str) -> Value {
        self.ctx.at(user, self.spot).await;
        self.open(user, id).await.expect("opened")
    }

    /// Who `user` is told opened it, the newest first.
    pub async fn openers(&self, user: &TestUser, id: &str) -> Result<Vec<String>, String> {
        let list = self.call("ListDropOpenings", user, json!({ "dropId": id })).await?;
        let openings = list["openings"].as_array().cloned().unwrap_or_default();
        Ok(openings.iter().map(|opening| opening["user"]["id"].as_str().unwrap().to_owned()).collect())
    }

    /// What `user`'s map has of drops: the kind of each and who it is with.
    pub async fn on_map(&self, user: &TestUser) -> Vec<(String, Vec<String>)> {
        self.ctx.happenings(user).await.iter().map(kind_of).collect()
    }

    /// What the reels of `user`'s friends have of drops: the same of each.
    pub async fn in_reels(&self, user: &TestUser) -> Vec<(String, Vec<String>)> {
        let response: ListMapStoriesResponse = self
            .ctx
            .app
            .call("tokuly.feed.v1.MapStoryService/ListMapStories", Some(user), &ListMapStoriesRequest::default())
            .await
            .expect("the map stories");
        response.reels.iter().flat_map(|reel| &reel.items).map(|item| entry_of(item.activity.as_option())).collect()
    }

    /// Nobody of these has it in any way.
    pub async fn is_gone_for(&self, users: &[&TestUser], id: &str) {
        for user in users {
            assert_eq!(self.get(user, id).await.unwrap_err(), "DROP_GONE", "{}", user.handle);
            assert_eq!(self.open(user, id).await.unwrap_err(), "DROP_GONE", "{}", user.handle);
            assert_eq!(self.openers(user, id).await.unwrap_err(), "DROP_GONE", "{}", user.handle);
            assert!(self.on_map(user).await.is_empty(), "{}", user.handle);
        }
    }

    /// What was said about this drop, by topic.
    pub async fn events(&self, topic: &str, id: &str) -> Vec<tokuly_core::events::Event> {
        let mut events = self.ctx.app.events(topic).await;
        events.retain(|event| event.data["drop_id"] == json!(id));
        events
    }

    /// Hands the feed every opening.
    pub async fn deliver_openings(&self, id: &str) {
        for event in self.events("geo.drop.opened", id).await {
            self.ctx.feed.handle_event(event).await.unwrap();
        }
    }
}

fn kind_of(happening: &tokuly_proto::feed::Happening) -> (String, Vec<String>) {
    entry_of(happening.activity.as_option())
}

fn entry_of(entry: Option<&Activity>) -> (String, Vec<String>) {
    let entry = entry.expect("an entry");
    (entry.kind.clone(), entry.with_users.iter().map(|user| user.id.clone()).collect())
}

fn ids(users: &[&TestUser]) -> Vec<String> {
    users.iter().map(|user| user.id.to_string()).collect()
}

#[tokio::test]
async fn a_drop_is_sealed_until_it_is_opened_where_it_lies() {
    let three = three().await;
    let Three { ctx, aoi, ren, spot, .. } = &three;
    let id = three.dropped().await;

    let sealed = three.get(ren, &id).await.unwrap();
    assert!(sealed.get("content").is_none() && sealed.get("openedAt").is_none(), "{sealed}");
    assert!(sealed.get("audience").is_none(), "nor whom else it is for: {sealed}");
    assert_eq!(sealed["author"]["id"], json!(aoi.id));
    assert_at!(
        (sealed["where"]["point"]["lat"].as_f64().unwrap(), sealed["where"]["point"]["lng"].as_f64().unwrap()),
        *spot
    );
    assert_eq!(three.on_map(ren).await, [("drop.sealed".to_owned(), vec![])]);
    let on_map = serde_json::to_string(&ctx.happenings(ren).await).unwrap();
    assert!(!on_map.contains("ここだよ"), "{on_map}");
    assert_eq!(three.openers(ren, &id).await.unwrap_err(), "DROP_GONE", "nor whether anybody opened it");
    assert_eq!(three.get(aoi, &id).await.unwrap()["content"]["text"], "ここだよ");

    // Not there: no position, elsewhere, an old position, a made-up one.
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_POSITION_STALE");
    ctx.at(ren, offset(*spot, 0.0, 130.0)).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_NOT_HERE");
    ctx.at(ren, *spot).await;
    ctx.fell_silent(ren, chrono::Duration::seconds(125)).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "DROP_POSITION_STALE");
    let mocked = LocationSample { mocked: true, ..sample(*spot, next_fix_time(ren.id)) };
    ctx.report(ren, vec![mocked]).await;
    assert_eq!(three.open(ren, &id).await.unwrap_err(), "LOCATION_MOCKED");
    assert!(three.events("geo.drop.opened", &id).await.is_empty());
    assert!(three.openers(aoi, &id).await.unwrap().is_empty(), "a try tells nobody");

    let opened = three.find(ren, &id).await;
    assert_eq!(opened["content"]["text"], "ここだよ");
    assert!(opened["openedAt"].is_string());
    // It stays open wherever they go, and is opened once.
    ctx.at(ren, offset(*spot, 0.0, 5000.0)).await;
    assert_eq!(three.open(ren, &id).await.unwrap(), opened);
    assert_eq!(three.get(ren, &id).await.unwrap(), opened);
    assert_eq!(three.on_map(ren).await, [("drop.opened".to_owned(), vec![])]);
    assert_eq!(three.events("geo.drop.opened", &id).await.len(), 1);
    // The author opens nothing, and need not be there.
    assert!(three.open(aoi, &id).await.unwrap()["mine"].as_bool().unwrap());
    assert_eq!(three.openers(aoi, &id).await.unwrap(), ids(&[ren]));
}

#[tokio::test]
async fn a_drop_is_for_its_audience_and_nobody_else() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let stranger = ctx.app.user("stranger").await;
    let circle: Value = ctx
        .app
        .call("tokuly.social.v1.CircleService/CreateCircle", Some(aoi), &json!({ "name": "部活" }))
        .await
        .unwrap();
    let circle_id = &circle["circle"]["id"];
    let member = json!({ "circleId": circle_id, "userIds": [ren.id] });
    let _: Value = ctx.app.call("tokuly.social.v1.CircleService/AddCircleMembers", Some(aoi), &member).await.unwrap();
    for whom in [
        json!({ "audience": "DROP_AUDIENCE_PEOPLE", "peopleIds": [ren.id] }),
        json!({ "audience": "DROP_AUDIENCE_CIRCLE", "circleId": circle_id }),
    ] {
        let id = three.leave(whom.clone()).await.unwrap();
        assert!(three.get(ren, &id).await.is_ok(), "{whom}");
        // A friend whom it is not for, a stranger and an ID of nothing get the same answer.
        three.is_gone_for(&[kai, &stranger], &id).await;
        three.is_gone_for(&[kai], &Uuid::now_v7().to_string()).await;
        three.is_gone_for(&[kai], "nothing").await;
        assert!(ctx.notifications_for(kai.id, "geo.drop").await.is_empty());
        assert!(ctx.notifications_for(aoi.id, "geo.drop").await.is_empty());
        let _ = three.call("DeleteDrop", aoi, json!({ "dropId": id })).await.unwrap();
    }
    // Close friends: nobody is one yet, whoever is made one is asked for each time.
    let id = three.leave(json!({ "audience": "DROP_AUDIENCE_CLOSE_FRIENDS" })).await.unwrap();
    three.is_gone_for(&[ren, kai], &id).await;

    // Whom they are told of, and what: who and where, never what.
    let told = ctx.notifications_for(ren.id, "geo.drop").await;
    assert_eq!(told.len(), 2);
    let text = told[0].data.to_string();
    assert!(!text.contains("ここだよ") && text.contains("/map?drop="), "{text}");
    assert!(told[0].data["tells_where"]["where_id"].is_string());
    // The log has none of it.
    assert!(ctx.app.events_by("activity.recorded", aoi.id).await.iter().all(|e| !e.data.to_string().contains("drop")));
}

#[tokio::test]
async fn a_block_an_ended_friendship_and_a_suspension_take_it_away_opened_or_not() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, spot } = &three;
    let id = three.dropped().await;
    three.find(ren, &id).await;
    three.find(kai, &id).await;
    // Ren unfriends Aoi: opened, and gone. Nor does she see any more that he opened it.
    ctx.unfriend(ren, aoi).await;
    three.is_gone_for(&[ren], &id).await;
    assert_eq!(three.openers(aoi, &id).await.unwrap(), ids(&[kai]));
    assert_eq!(three.on_map(aoi).await, [("drop.opened".to_owned(), vec![])], "they found it together no more");

    // A block made after it was placed, by either of the two.
    let sealed = three.dropped().await;
    for (blocker, blocked) in [(aoi, kai), (kai, aoi)] {
        let block = json!({ "userId": blocked.id });
        let _: Value = ctx.app.call("tokuly.social.v1.FriendService/BlockUser", Some(blocker), &block).await.unwrap();
        ctx.at(kai, *spot).await;
        for drop in [&id, &sealed] {
            three.is_gone_for(&[kai], drop).await;
        }
        let _: Value = ctx.app.call("tokuly.social.v1.FriendService/UnblockUser", Some(blocker), &block).await.unwrap();
        ctx.befriend(blocker, blocked).await;
        assert!(three.get(kai, &sealed).await.unwrap().get("content").is_none());
    }

    sql(ctx, "UPDATE users SET banned_at = now() WHERE id = $1", aoi.id).await;
    ctx.app.core.cache.del(&format!("identity:user:{}", aoi.id)).await.unwrap();
    three.is_gone_for(&[kai], &sealed).await;
}

#[tokio::test]
async fn an_opening_is_told_to_the_author_and_to_friends_who_opened_it_too() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let (mio, sora) = (ctx.app.user("mio").await, ctx.app.user("sora").await);
    for friend in [&mio, &sora] {
        ctx.befriend(aoi, friend).await;
    }
    let id = three.dropped().await;
    // Opening is telling: ghost mode does not hide it.
    ctx.ghost(ren, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let mut aois = ctx.open_app(aoi).await;
    let mut rens = ctx.open_app(ren).await;
    let mut soras = ctx.open_app(&sora).await;

    three.find(ren, &id).await;
    three.deliver_openings(&id).await;
    assert_eq!(three.openers(aoi, &id).await.unwrap(), ids(&[ren]));
    assert_eq!(
        told(&mut rens, QUIET).await.iter().map(kind_of).collect::<Vec<_>>(),
        [("drop.opened".to_owned(), vec![])]
    );
    // Which language the open app is in is not known here: it is said in both, and is one thing.
    let pushed: Vec<FeedEvent> = aois.events(QUIET).await;
    let [FeedEvent { event: Some(FeedPush::Happened(happened)), .. }] = &pushed[..] else { panic!("{pushed:?}") };
    let (ja, en) = (&happened.ja.activity, &happened.en.activity);
    assert_eq!((&ja.id, &ja.subject, &ja.r#where), (&en.id, &en.subject, &en.r#where));
    assert!(!ja.kind_label.is_ascii() && en.kind_label.is_ascii(), "{} / {}", ja.kind_label, en.kind_label);

    three.find(kai, &id).await;
    three.deliver_openings(&id).await;
    let found = [("drop.found".to_owned(), ids(&[ren, kai]))];
    for user in [aoi, ren, kai] {
        assert_eq!(three.on_map(user).await, found, "{}", user.handle);
    }
    let at_once = told(&mut rens, QUIET).await;
    assert!(at_once.iter().map(kind_of).any(|told| told == found[0]));
    // When it is dated, it is dated by the second one.
    let entry = at_once.last().unwrap().activity.as_option().unwrap().clone();
    let time = |at: Option<&tokuly_proto::Timestamp>| tokuly_core::time::from_ts(at.expect("a time"));
    let placed = time(entry.r#where.as_option().unwrap().at.as_option());
    assert!(time(entry.occurred_at.as_option()) > placed);

    // Mio is no friend of the two: each learns nothing of the other.
    three.find(&mio, &id).await;
    three.deliver_openings(&id).await;
    assert_eq!(three.openers(&mio, &id).await.unwrap(), Vec::<String>::new());
    assert_eq!(three.on_map(&mio).await, [("drop.opened".to_owned(), vec![])]);
    assert_eq!(three.openers(ren, &id).await.unwrap(), ids(&[kai]));
    assert_eq!(three.openers(aoi, &id).await.unwrap(), ids(&[&mio, kai, ren]));
    // Who has not opened it hears of none of this.
    assert!(told(&mut soras, QUIET).await.is_empty());
    assert_eq!(three.on_map(&sora).await, [("drop.sealed".to_owned(), vec![])]);
}

#[tokio::test]
async fn openings_at_once_are_one_each_and_the_first_two_are_two() {
    let three = three().await;
    let Three { ctx, ren, kai, spot, .. } = &three;
    let id = three.dropped().await;
    ctx.at(ren, *spot).await;
    ctx.at(kai, *spot).await;
    let (a, b, c, d) =
        tokio::join!(three.open(ren, &id), three.open(kai, &id), three.open(ren, &id), three.open(kai, &id));
    for opened in [a, b, c, d] {
        assert_eq!(opened.unwrap()["content"]["text"], "ここだよ");
    }
    let events = three.events("geo.drop.opened", &id).await;
    assert_eq!(events.len(), 2);
    assert_eq!(events.iter().filter(|event| event.data["found_by"].as_array().unwrap().len() == 2).count(), 1);
}

#[tokio::test]
async fn walking_past_leaves_no_trace() {
    let three = three().await;
    let Three { ctx, aoi, ren, spot, .. } = &three;
    let id = three.dropped().await;
    let mut aois = ctx.open_app(aoi).await;
    let mut rens = ctx.open_app(ren).await;
    let before = ctx.app.rows_naming(&id, &[]).await;
    let events = three.events("geo.drop", &id).await.len();
    for meters in [300.0, 100.0, 0.0, 200.0] {
        ctx.at(ren, offset(*spot, 90.0, meters)).await;
    }
    assert!(told(&mut aois, QUIET).await.is_empty() && told(&mut rens, QUIET).await.is_empty());
    assert_eq!(ctx.app.rows_naming(&id, &[]).await, before);
    assert_eq!(three.events("geo.drop", &id).await.len(), events);
    assert_eq!(ctx.notifications_for(ren.id, "geo.drop").await.len(), 1, "only that it was left");
    assert!(ctx.notifications_for(aoi.id, "geo.drop").await.is_empty());
}

#[tokio::test]
async fn what_cannot_be_left_is_refused_with_its_reason() {
    let cfg = GeoConfig { drops_at_once: 2, drops_per_day: 3, ..Default::default() };
    let three = three_with(cfg).await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let stranger = ctx.app.user("stranger").await;
    let others = ready_image(&ctx.app.core, ren.id, AssetPurpose::ASSET_PURPOSE_DROP).await.unwrap().id;
    let note = ready_image(&ctx.app.core, aoi.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await.unwrap().id;
    let five: Vec<Uuid> = (0..5).map(|_| Uuid::now_v7()).collect();
    for (with, reason) in [
        (json!({ "text": "  " }), "DROP_EMPTY"),
        (json!({ "text": "あ".repeat(501) }), "TEXT_TOO_LONG"),
        (json!({ "pictureAssetIds": five }), "TOO_MANY_IMAGES"),
        (json!({ "pictureAssetIds": [others] }), "ASSET_NOT_FOUND"),
        (json!({ "pictureAssetIds": [note] }), "ASSET_WRONG_PURPOSE"),
        (json!({ "stampId": Uuid::now_v7() }), "STAMP_NOT_USABLE"),
        (json!({ "position": null }), "MISSING_TARGET"),
        (json!({ "position": { "lat": 91.0, "lng": 0.0 } }), "INVALID_LOCATION"),
        (json!({ "position": null, "placeId": Uuid::now_v7() }), "PLACE_NOT_FOUND"),
        (json!({ "audience": "DROP_AUDIENCE_UNSPECIFIED" }), "INVALID_AUDIENCE"),
        (json!({ "audience": "DROP_AUDIENCE_CIRCLE" }), "INVALID_AUDIENCE"),
        (json!({ "audience": "DROP_AUDIENCE_PEOPLE" }), "INVALID_AUDIENCE"),
        (json!({ "audience": "DROP_AUDIENCE_CIRCLE", "circleId": Uuid::now_v7() }), "CIRCLE_NOT_FOUND"),
        (json!({ "audience": "DROP_AUDIENCE_PEOPLE", "peopleIds": [ren.id, stranger.id] }), "NOT_FRIENDS"),
        (json!({ "audience": "DROP_AUDIENCE_PEOPLE", "peopleIds": ["x"] }), "INVALID_ID"),
    ] {
        assert_eq!(three.leave(with.clone()).await.unwrap_err(), reason, "{with}");
    }
    let (first, second) = tokio::join!(three.leave(json!({})), three.leave(json!({})));
    let first = first.unwrap();
    second.unwrap();
    assert_eq!(three.leave(json!({})).await.unwrap_err(), "TOO_MANY_DROPS");
    // Somebody else's is not theirs to delete, whoever asks.
    for user in [ren, kai, &stranger] {
        assert_eq!(three.call("DeleteDrop", user, json!({ "dropId": first })).await.unwrap_err(), "DROP_GONE");
    }
    for _ in 0..2 {
        three.call("DeleteDrop", aoi, json!({ "dropId": first })).await.expect("also when it is gone");
    }
    three.dropped().await;
    let last = three.ctx.happenings(aoi).await[0].activity.as_option().unwrap().id.clone();
    three.call("DeleteDrop", aoi, json!({ "dropId": last })).await.unwrap();
    assert_eq!(three.leave(json!({})).await.unwrap_err(), "DROPS_PER_DAY", "deleting makes no room in the day");
}

#[tokio::test]
async fn a_drop_is_nothing_without_its_place() {
    let three = three().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let id = three.dropped().await;
    let where_id = where_of(&ctx.happenings(aoi).await[0]);
    for target in [json!({ "whereId": where_id }), json!({ "subject": { "type": "SUBJECT_TYPE_DROP", "id": id } })] {
        let refused = ctx.rpc::<Value, Value>("WhereService", "RemoveWhere", aoi, &target).await.unwrap_err();
        assert_eq!(refused.reason, "DROP_IS_ITS_PLACE");
    }
    assert!(three.get(ren, &id).await.is_ok());
    // Deleting one's location history leaves it: it never said where they were.
    let _: Value = ctx.history("DeleteHistory", aoi, &json!({})).await.unwrap();
    assert!(three.get(ren, &id).await.unwrap()["where"].is_object());
}

#[tokio::test]
async fn a_place_is_named_only_as_far_as_the_map_names_it() {
    let three = three().await;
    let Three { ctx, aoi, ren, spot, .. } = &three;
    for (label, visibility, named) in [
        ("PLACE_LABEL_HOME", "VISIBILITY_PRIVATE", false),
        ("PLACE_LABEL_CUSTOM", "VISIBILITY_PRIVATE", false),
        ("PLACE_LABEL_CUSTOM", "VISIBILITY_FRIENDS", true),
    ] {
        let request = json!({ "name": "ひみつきち", "label": label, "center": { "lat": spot.0, "lng": spot.1 }, "visibility": visibility });
        let place: Value = ctx.places("CreatePlace", aoi, &request).await.unwrap();
        let id = three.leave(json!({ "position": null, "placeId": place["place"]["id"] })).await.unwrap();
        let seen = three.get(ren, &id).await.unwrap().to_string();
        assert_eq!(seen.contains("ひみつきち"), named, "{seen}");
        let told = ctx.notifications_for(ren.id, "geo.drop").await.pop().unwrap().data.to_string();
        assert_eq!(told.contains("ひみつきち"), named, "{told}");
    }
}

#[tokio::test]
async fn it_ends_for_everybody_with_its_pictures_and_is_purged() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let core = &ctx.app.core;
    let picture = ready_image(core, aoi.id, AssetPurpose::ASSET_PURPOSE_DROP).await.unwrap().id;
    let id = three.leave(json!({ "text": "", "pictureAssetIds": [picture] })).await.unwrap();
    assert_eq!(three.leave(json!({ "pictureAssetIds": [picture] })).await.unwrap_err(), "ASSET_IN_USE");
    assert!(!three.get(ren, &id).await.unwrap().to_string().contains(&picture.to_string()), "nor that it has pictures");
    let opened = three.find(ren, &id).await;
    let url = opened["content"]["pictures"][0]["url"].as_str().unwrap();
    assert!(url.contains("/media/until/"), "an address that ends with the drop: {url}");
    let withdrawn = || async {
        sqlx::query_scalar::<_, bool>("SELECT withdrawn_at IS NOT NULL FROM media_assets WHERE id = $1")
            .bind(picture)
            .fetch_one(&core.db)
            .await
            .unwrap()
    };
    assert!(!withdrawn().await);

    // Its time is up: no read waits for the job.
    sql(ctx, "UPDATE geo_drops SET ends_at = now() - interval '1 second' WHERE id = $1", id.parse().unwrap()).await;
    three.is_gone_for(&[aoi, ren, kai], &id).await;
    let mut rens = ctx.open_app(ren).await;
    ctx.geo.sweep().await.unwrap();
    assert!(withdrawn().await);
    for event in ctx.app.events("geo.where.withdrawn").await {
        if event.data["owner_id"] != json!(aoi.id) {
            continue;
        }
        ctx.feed.handle_event(event).await.unwrap();
    }
    let told: Vec<tokuly_proto::feed::FeedEvent> = rens.events(SOON).await;
    assert!(format!("{told:?}").contains("GoneWhereId"), "open maps drop it: {told:?}");

    // Who opened it can still report it, and nobody else.
    let subject = &core.subjects;
    assert!(subject.resolve_for_report(DROP, &id, Some(ren.id)).await.is_ok());
    assert!(subject.resolve_for_report(DROP, &id, Some(kai.id)).await.is_err());
    assert_eq!(ctx.geo.purge_drops().await.unwrap(), 0, "within the evidence period");
    sql(ctx, "UPDATE geo_drops SET ended_at = now() - interval '31 days' WHERE id = $1", id.parse().unwrap()).await;
    assert_eq!(ctx.geo.purge_drops().await.unwrap(), 1);
    assert!(subject.resolve_for_report(DROP, &id, Some(ren.id)).await.is_err());
    let held: i64 = sqlx::query_scalar("SELECT count(*) FROM media_asset_holders WHERE asset_id = $1")
        .bind(picture)
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(held, 0);
}

#[tokio::test]
async fn a_reel_has_a_drop_for_whoever_has_it_on_the_map() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let stranger = ctx.app.user("stranger").await;
    let id = three.leave(json!({ "audience": "DROP_AUDIENCE_PEOPLE", "peopleIds": [ren.id] })).await.unwrap();

    let sealed = [("drop.sealed".to_owned(), vec![])];
    assert_eq!(three.on_map(ren).await, sealed);
    assert_eq!(three.in_reels(ren).await, sealed);
    three.find(ren, &id).await;
    let opened = [("drop.opened".to_owned(), vec![])];
    assert_eq!(three.on_map(ren).await, opened);
    assert_eq!(three.in_reels(ren).await, opened);
    // A friend whom it is not for, and a stranger.
    for other in [kai, &stranger] {
        assert!(three.on_map(other).await.is_empty(), "{}", other.handle);
        assert!(three.in_reels(other).await.is_empty(), "{}", other.handle);
    }

    // It keeps no entry, and what was watched is known all the same: to them alone.
    let stories = async |method: &str, request: Value| -> Value {
        ctx.app.call(&format!("tokuly.feed.v1.MapStoryService/{method}"), Some(ren), &request).await.unwrap()
    };
    let reel = stories("ListMapStories", json!({})).await["reels"][0].clone();
    assert_eq!(reel["unseenCount"], 1, "{reel}");
    let marked = stories("MarkMapStorySeen", json!({ "activityIds": [reel["items"][0]["activity"]["id"]] })).await;
    assert_eq!(marked["markedCount"], 1, "{marked}");
    let reel = stories("ListMapStories", json!({})).await["reels"][0].clone();
    assert_eq!((&reel["items"][0]["seen"], &reel["unseenCount"]), (&json!(true), &Value::Null), "{reel}");

    let _ = three.call("DeleteDrop", aoi, json!({ "dropId": id })).await.unwrap();
    assert!(three.in_reels(ren).await.is_empty());
}

#[tokio::test]
async fn an_old_drop_still_stands_on_the_map() {
    let three = three().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let id: Uuid = three.dropped().await.parse().unwrap();
    ctx.at(aoi, three.spot).await;
    ctx.note(aoi).await;
    sql(ctx, "UPDATE geo_wheres SET at = now() - interval '20 days' WHERE subject_id = $1", id).await;
    assert!(!ctx.on_map(ren).await.contains(&id));
    let standing = ListHappeningsRequest { standing: true, ..Default::default() };
    let found = ctx.list_happenings(ren, &standing).await.unwrap().happenings;
    assert_eq!(found.iter().filter_map(subject_of).collect::<Vec<_>>(), [id], "and nothing but drops");
}

#[tokio::test]
async fn a_takedown_takes_it_from_every_map_and_its_reversal_brings_it_back() {
    let three = three().await;
    let Three { ctx, aoi, ren, .. } = &three;
    let core = &ctx.app.core;
    let picture = ready_image(core, aoi.id, AssetPurpose::ASSET_PURPOSE_DROP).await.unwrap().id;
    let id = three.leave(json!({ "pictureAssetIds": [picture] })).await.unwrap();
    three.find(ren, &id).await;
    // A case about it keeps what it shows.
    let mut tx = core.db.begin().await.unwrap();
    let kept = assets::keep_shown_by(&mut tx, DROP, id.parse().unwrap(), "admin:case:drop").await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(kept, 1);
    for over in [false, true] {
        let takedown = ctx.app.take_down(DROP, &id).await;
        ctx.deliver("admin.content.removed", aoi.id, takedown.removed.clone()).await;
        three.is_gone_for(&[aoi, ren], &id).await;
        if over {
            sql(ctx, "UPDATE geo_drops SET ends_at = now() WHERE id = $1", id.parse().unwrap()).await;
        }
        ctx.app.reverse_takedown(&takedown).await;
        for _ in 0..2 {
            ctx.deliver("admin.content.restored", aoi.id, takedown.restored.clone()).await;
        }
        if over {
            three.is_gone_for(&[aoi, ren], &id).await;
            let places: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_wheres WHERE subject_id = $1::uuid")
                .bind(&id)
                .fetch_one(&core.db)
                .await
                .unwrap();
            assert_eq!(places, 0, "nor does its place come back alone");
        } else {
            assert_eq!(three.get(ren, &id).await.unwrap()["content"]["pictures"].as_array().unwrap().len(), 1);
            assert_eq!(three.on_map(ren).await, [("drop.opened".to_owned(), vec![])]);
        }
    }
    let case = ["admin:case:drop".to_owned()];
    assert!(assets::view(core, &case, picture).await.unwrap().is_some(), "the case has it still");
}

#[tokio::test]
async fn a_deleted_picture_leaves_the_drop_and_ends_one_that_held_nothing_else() {
    let three = three().await;
    let Three { ctx, aoi, .. } = &three;
    let mut pictures = Vec::new();
    for _ in 0..3 {
        let asset = ready_image(&ctx.app.core, aoi.id, AssetPurpose::ASSET_PURPOSE_DROP).await.unwrap();
        pictures.push(asset.id);
    }
    let with_text = three.leave(json!({ "pictureAssetIds": &pictures[..2] })).await.unwrap();
    let alone = three.leave(json!({ "text": "", "pictureAssetIds": &pictures[2..] })).await.unwrap();
    for id in [pictures[0], pictures[2]] {
        let purpose = AssetPurpose::ASSET_PURPOSE_DROP as i32;
        ctx.deliver("media.asset.deleted", aoi.id, json!({ "asset_id": id, "purpose": purpose })).await;
    }
    let left = three.get(aoi, &with_text).await.unwrap()["content"]["pictures"].clone();
    assert_eq!(left.as_array().unwrap().len(), 1);
    assert!(left.to_string().contains(&pictures[1].to_string()));
    three.is_gone_for(&[], &alone).await;
    assert_eq!(three.get(aoi, &alone).await.unwrap_err(), "DROP_GONE");
}

#[tokio::test]
async fn the_export_has_them_and_a_deleted_account_takes_its_own() {
    let three = three().await;
    let Three { ctx, aoi, ren, kai, .. } = &three;
    let id = three.dropped().await;
    let kais = {
        let request = json!({ "position": { "lat": three.spot.0, "lng": three.spot.1 }, "text": "k",
                              "audience": "DROP_AUDIENCE_PEOPLE", "peopleIds": [aoi.id] });
        three.call("CreateDrop", kai, request).await.unwrap()["drop"]["id"].as_str().unwrap().to_owned()
    };
    three.find(ren, &id).await;
    three.find(aoi, &kais).await;
    let exporter = ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "geo").unwrap();
    let (aois, rens) = (exporter.export(aoi.id).await.unwrap(), exporter.export(ren.id).await.unwrap());
    assert_eq!(
        (aois["drops"][0]["id"].as_str(), aois["drops"][0]["text"].as_str()),
        (Some(id.as_str()), Some("ここだよ"))
    );
    assert_eq!(aois["drops_opened"][0]["drop_id"], json!(kais));
    assert_eq!(rens["drops_opened"][0]["drop_id"], json!(id));
    assert!(rens["drops"].as_array().unwrap().is_empty());

    ctx.deliver("identity.user.deleted", aoi.id, json!({ "user_id": aoi.id })).await;
    three.is_gone_for(&[ren], &id).await;
    assert_eq!(three.get(kai, &id).await.unwrap_err(), "DROP_GONE");
    assert!(three.openers(kai, &kais).await.unwrap().is_empty());
    for table in ["geo_drops", "geo_drop_openings"] {
        let left = ctx.app.rows_naming(&aoi.id.to_string(), &[]).await;
        assert!(!format!("{left:?}").contains(table), "{left:?}");
    }
}
