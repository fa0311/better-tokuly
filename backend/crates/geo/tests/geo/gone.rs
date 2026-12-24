//! What leaves somebody's map says so to them (`tokuly_feed::gone`): for every
//! cause a friend who loses it, one who keeps what they have, and somebody who
//! is no friend of its author's.
use crate::common;

use chrono::Utc;
use common::*;
use serde_json::{Value, json};
use tokuly_core::outbound::{self, ActivityAudience, ActivityEntry, Localized};
use tokuly_proto::{
    common::SubjectType,
    feed::{FeedEvent, feed_event::Event as FeedPush},
    geo::*,
    realtime::{Event as Packed, ServerFrame, server_frame::Body},
};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

/// A person with an open app.
struct Reader {
    user: TestUser,
    app: FrameListener,
}

impl Reader {
    /// The "gone" events that came in, each checked to be nothing but the ID.
    /// (One may come more than once: a second time it changes nothing.)
    async fn told(&mut self) -> Vec<FeedPush> {
        let mut told = Vec::new();
        for frame in self.app.drain(QUIET).await {
            let Some(FeedEvent { event: Some(event), .. }) = frame.event::<FeedEvent>() else { continue };
            if matches!(event, FeedPush::Happened(_)) {
                continue;
            }
            let bare = FeedEvent { event: Some(event.clone()), ..Default::default() };
            let bare = ServerFrame { body: Some(Body::Event(Box::new(Packed::pack(&bare)))), ..Default::default() };
            assert_eq!(bytes(&frame), bytes(&bare), "it carries something else");
            if !told.contains(&event) {
                told.push(event);
            }
        }
        told
    }
}

fn bytes(frame: &ServerFrame) -> Vec<u8> {
    use buffa::Message as _;
    frame.encode_to_vec()
}

/// An author with a note on the maps of two friends; somebody else has a note
/// by another person on theirs.
struct Scene {
    author: TestUser,
    note: Uuid,
    where_id: Uuid,
    loses: Reader,
    keeps: Reader,
    elsewhere: Reader,
}

impl Scene {
    async fn set(ctx: &Ctx, relay: &mut Relay) -> Self {
        let author = ctx.app.user("author").await;
        let other = ctx.app.user("other").await;
        let reader = async |name: &str, friend: &TestUser| {
            let user = ctx.app.user(name).await;
            ctx.befriend(friend, &user).await;
            let app = ctx.open_app(&user).await;
            Reader { user, app }
        };
        let (loses, keeps) = (reader("loses", &author).await, reader("keeps", &author).await);
        let elsewhere = reader("elsewhere", &other).await;
        for person in [&author, &other] {
            ctx.at(person, somewhere()).await;
        }
        let note = ctx.note(&author).await;
        ctx.note(&other).await;
        relay.run(ctx).await;
        let seen = ctx.happenings(&loses.user).await;
        assert_eq!(seen.len(), 1);
        let where_id = where_of(&seen[0]);
        assert_eq!(ctx.happenings(&keeps.user).await.len(), 1);
        assert_eq!(ctx.happenings(&elsewhere.user).await.len(), 1);
        let mut scene = Self { author, note, where_id, loses, keeps, elsewhere };
        scene.told("nothing happened yet", &[], &[]).await;
        scene
    }

    fn this(&self) -> FeedPush {
        FeedPush::GoneWhereId(self.where_id.to_string())
    }

    fn all_of_them(&self) -> FeedPush {
        FeedPush::GoneUserId(self.author.id.to_string())
    }

    /// `loses` and `keeps` were told exactly this, and the others nothing.
    async fn told(&mut self, cause: &str, loses: &[FeedPush], keeps: &[FeedPush]) {
        assert_eq!(self.loses.told().await, loses, "{cause}: who loses it");
        assert_eq!(self.keeps.told().await, keeps, "{cause}: the other friend");
        assert_eq!(self.elsewhere.told().await, [], "{cause}: who has something else");
    }
}

/// The end of what is between two people: the coarse event, whatever it was.
#[tokio::test]
async fn the_end_of_a_friendship_takes_all_they_did_off_the_map() {
    let ctx = start().await;
    let relay = &mut Relay::default();

    // The end of a friendship, by either, and a block, by either.
    for (path, authors) in [
        ("FriendService/RemoveFriend", true),
        ("FriendService/RemoveFriend", false),
        ("FriendService/BlockUser", true),
        ("FriendService/BlockUser", false),
    ] {
        let mut scene = Scene::set(&ctx, relay).await;
        let (by, whom) = if authors { (&scene.author, &scene.loses.user) } else { (&scene.loses.user, &scene.author) };
        let request = json!({ "userId": whom.id });
        let _: Value = ctx.app.call(&format!("tokuly.social.v1.{path}"), Some(by), &request).await.unwrap();
        relay.run(&ctx).await;
        let gone = scene.all_of_them();
        scene.told(path, &[gone], &[]).await;
        assert!(ctx.on_map(&scene.loses.user).await.is_empty());
    }

    // The account is suspended.
    let mut scene = Scene::set(&ctx, relay).await;
    let author = scene.author.id;
    sql(&ctx, "UPDATE users SET banned_at = now() WHERE id = $1", author).await;
    relay.say(&ctx, "identity.user.banned", author, json!({ "user_id": author })).await;
    let gone = scene.all_of_them();
    scene.told("suspended", std::slice::from_ref(&gone), std::slice::from_ref(&gone)).await;

    // The author turns out to be a minor.
    let mut scene = Scene::set(&ctx, relay).await;
    let author = scene.author.id;
    sql(&ctx, "UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1", author).await;
    let corrected = json!({ "user_id": author, "minor": true, "replaces": "adult" });
    relay.say(&ctx, "identity.user.birthdate_given", author, corrected).await;
    let gone = scene.all_of_them();
    // (The places their setting takes back are named one by one besides.)
    for reader in [&mut scene.loses, &mut scene.keeps] {
        assert!(reader.told().await.contains(&gone));
        assert!(ctx.on_map(&reader.user).await.is_empty());
    }
}

/// Hiding the position takes what Tokuly recorded by itself, by ID, and leaves
/// what its author put on the map; shown again, nothing is said and all is there.
#[tokio::test]
async fn hiding_takes_the_records_and_leaves_what_was_said() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    let from = somewhere();
    ctx.at(&scene.author, from).await;
    let trip = json!({ "destination": { "position": lat_lng(offset(from, 0.0, 9000.0)) } });
    let trip: Value = ctx.trips("StartTrip", &scene.author, &trip).await.unwrap();
    for meters in [100.0, 300.0, 500.0] {
        ctx.at(&scene.author, offset(from, 0.0, meters)).await;
    }
    let _: Value = ctx.trips("EndTrip", &scene.author, &json!({ "tripId": trip["trip"]["id"] })).await.unwrap();
    relay.run(&ctx).await;
    let seen = ctx.happenings(&scene.loses.user).await;
    assert_eq!(seen.len(), 2);
    let recap = FeedPush::GoneWhereId(where_of(&seen[0]).to_string());
    scene.told("a trip ended", &[], &[]).await;

    let loses = scene.loses.user.clone();
    for mode in [GhostMode::GHOST_MODE_BLURRED, GhostMode::GHOST_MODE_FROZEN] {
        ctx.ghost(&scene.author, &[&loses], mode, 0).await.unwrap();
        relay.run(&ctx).await;
        assert_eq!(scene.loses.told().await, std::slice::from_ref(&recap), "{mode:?}");
        assert_eq!(scene.keeps.told().await, []);
        assert_eq!(ctx.on_map(&scene.loses.user).await, [scene.note]);
        assert_eq!(ctx.happenings(&scene.loses.user).await.len(), 1);
        ctx.ghost(&scene.author, &[&loses], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
        relay.run(&ctx).await;
        assert_eq!(scene.loses.told().await, []);
        assert_eq!(ctx.happenings(&scene.loses.user).await.len(), 2);
    }

    // A rule that ends by itself back in a default that hides.
    ctx.ghost(&scene.author, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let hidden = std::slice::from_ref(&recap);
    scene.told("hidden from everybody", hidden, hidden).await;
    ctx.ghost(&scene.author, &[&loses], GhostMode::GHOST_MODE_PRECISE, 3600).await.unwrap();
    assert_eq!(ctx.happenings(&loses).await.len(), 2);
    let author = scene.author.id;
    sql(&ctx, "UPDATE geo_ghost_rules SET until = now() WHERE owner_id = $1 AND until IS NOT NULL", author).await;
    // (The context of a minute ago still has the rule's old end.)
    ctx.set_privacy(&scene.author, |privacy| privacy.share_battery = Some(false)).await;
    scene.loses.told().await;
    assert!(ctx.geo.expire_ghost_rules().await.unwrap() >= 1);
    assert_eq!(scene.loses.told().await, [recap]);
    for reader in [&scene.loses, &scene.keeps] {
        assert_eq!(ctx.on_map(&reader.user).await, [scene.note]);
    }
}

/// Everything about one thing: that thing's event, the same whatever it was.
#[tokio::test]
async fn one_thing_that_is_withdrawn_is_named_to_friends() {
    let ctx = start().await;
    let relay = &mut Relay::default();

    let removed = json!({ "subject_type": SubjectType::SUBJECT_TYPE_NOTE as i32 });
    for cause in ["remove", "deleted", "note deleted", "taken down", "entry deleted", "narrowed", "kind hidden"] {
        let mut scene = Scene::set(&ctx, relay).await;
        let mut authors = ctx.open_app(&scene.author).await;
        assert_eq!(ctx.on_map(&scene.author).await, [scene.note]);
        let (author, note) = (scene.author.id, scene.note);
        let mut subject = removed.clone();
        subject["subject_id"] = json!(note);
        match cause {
            "remove" => {
                let request = json!({ "whereId": scene.where_id });
                let _: Value = ctx.rpc("WhereService", "RemoveWhere", &scene.author, &request).await.unwrap();
            }
            "deleted" => relay.say(&ctx, "subject.deleted", author, subject).await,
            "note deleted" => {
                let deleted = json!({ "note_id": note, "author_id": author });
                relay.say(&ctx, "notes.note.deleted", author, deleted).await;
            }
            "taken down" => relay.say(&ctx, "admin.content.removed", author, subject).await,
            "entry deleted" => {
                let entry = ctx.happenings(&scene.author).await[0].activity.as_option().unwrap().id.clone();
                let request = json!({ "activityId": entry });
                let path = "tokuly.feed.v1.ActivityService/DeleteActivity";
                let _: Value = ctx.app.call(path, Some(&scene.author), &request).await.unwrap();
            }
            "narrowed" => {
                let narrowed = json!({ "note_id": note, "author_id": author, "visibility": 5 });
                relay.say(&ctx, "notes.note.visibility_changed", author, narrowed).await;
            }
            _ => {
                let request = json!({ "kind": "note", "visibleToOthers": false });
                let path = "tokuly.feed.v1.ActivityService/SetActivityKindVisibility";
                let _: Value = ctx.app.call(path, Some(&scene.author), &request).await.unwrap();
            }
        }
        relay.run(&ctx).await;
        // Of a kind there may be any number: the coarse event.
        let gone = [if cause == "kind hidden" { scene.all_of_them() } else { scene.this() }];
        scene.told(cause, &gone, &gone).await;
        assert!(ctx.on_map(&scene.keeps.user).await.is_empty());
        // The author's other devices follow; what is only hidden stays theirs.
        let mut own: Vec<FeedPush> = authors
            .events::<FeedEvent>(QUIET)
            .await
            .into_iter()
            .filter_map(|event| event.event.filter(|event| !matches!(event, FeedPush::Happened(_))))
            .collect();
        own.dedup();
        let stays = ["narrowed", "kind hidden"].contains(&cause);
        assert_eq!(own, if stays { vec![] } else { gone.to_vec() }, "{cause}: the author");
    }
}

/// The account is deleted: whichever domain hears of it first, friends are
/// told, and nobody else is.
#[tokio::test]
async fn a_deleted_account_leaves_the_maps_it_was_on() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    let author = scene.author.id;
    sql(&ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", author).await;
    relay.say(&ctx, "identity.user.deleted", author, json!({ "user_id": author })).await;
    let all = scene.all_of_them();
    for reader in [&mut scene.loses, &mut scene.keeps] {
        assert!(reader.told().await.contains(&all));
        assert!(ctx.on_map(&reader.user).await.is_empty());
    }
    assert_eq!(scene.elsewhere.told().await, []);
}

/// Turning the setting off is about what is posted from then on.
#[tokio::test]
async fn what_stays_on_the_map_is_not_said_to_be_gone() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    ctx.set_privacy(&scene.author, |privacy| privacy.share_posts_on_map = Some(false)).await;
    // Nor does a wider audience, or a new fix, take anything away.
    let wider = json!({ "note_id": scene.note, "author_id": scene.author.id, "visibility": 1 });
    relay.say(&ctx, "notes.note.visibility_changed", scene.author.id, wider).await;
    ctx.at(&scene.author, somewhere()).await;
    relay.run(&ctx).await;
    scene.told("nothing left the map", &[], &[]).await;
    assert_eq!(ctx.on_map(&scene.loses.user).await, [scene.note]);
}

/// A friend's entry that names somebody: blocking that person hides it from
/// the one who blocked and the one who was blocked.
#[tokio::test]
async fn a_block_takes_what_names_the_other_off_the_map() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    let named = ctx.app.user("named").await;
    let core = &ctx.app.core;
    let mut tx = core.db.begin().await.unwrap();
    let spot = core.wheres.here(scene.author.id, Utc::now(), true).await.unwrap();
    let where_id = core.wheres.record(&mut tx, scene.author.id, None, spot).await.unwrap();
    let summary = Localized::new("いっしょ", "Together");
    let entry = ActivityEntry::new(scene.author.id, "test.together", ActivityAudience::Friends, summary)
        .with([named.id])
        .path("/map")
        .happened_at(where_id);
    outbound::activity(&mut *tx, &entry).await.unwrap();
    tx.commit().await.unwrap();
    relay.run(&ctx).await;
    for reader in [&scene.loses, &scene.keeps] {
        assert_eq!(ctx.happenings(&reader.user).await.len(), 2);
    }
    scene.told("it is there", &[], &[]).await;
    let request = json!({ "userId": named.id });
    let path = "tokuly.social.v1.FriendService/BlockUser";
    let _: Value = ctx.app.call(path, Some(&scene.loses.user), &request).await.unwrap();
    relay.run(&ctx).await;
    let gone = FeedPush::GoneWhereId(where_id.unwrap().to_string());
    scene.told("a block", &[gone], &[]).await;
    assert_eq!(ctx.on_map(&scene.loses.user).await, [scene.note]);
}

/// Much at once is one event.
#[tokio::test]
async fn deleted_history_is_one_event() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    for _ in 0..25 {
        ctx.note(&scene.author).await;
    }
    relay.run(&ctx).await;
    scene.told("posted", &[], &[]).await;
    let _: DeleteHistoryResponse =
        ctx.history("DeleteHistory", &scene.author, &DeleteHistoryRequest::default()).await.unwrap();
    relay.run(&ctx).await;
    let gone = [scene.all_of_them()];
    scene.told("the history is deleted", &gone, &gone).await;
}
