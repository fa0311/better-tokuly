//! What leaves somebody's map says so to them, and to nobody else
//! (`tokuly_geo::holders`, `tokuly_feed::gone`): for every cause a friend who
//! loses it, one who keeps what they have and one who never had it.
use crate::common;

use std::slice::from_ref;

use chrono::Utc;
use common::*;
use serde_json::{Value, json};
use tokuly_core::outbound::{self, ActivityAudience, ActivityEntry, Localized};
use tokuly_geo::holders::Held;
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
            told.push(event);
        }
        told
    }
}

fn bytes(frame: &ServerFrame) -> Vec<u8> {
    use buffa::Message as _;
    frame.encode_to_vec()
}

/// An author with a note on the maps of two friends; a third friend never saw
/// the author, and somebody else has a note by another person on theirs.
struct Scene {
    author: TestUser,
    note: Uuid,
    where_id: Uuid,
    loses: Reader,
    keeps: Reader,
    never: Reader,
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
        let (never, elsewhere) = (reader("never", &author).await, reader("elsewhere", &other).await);
        for person in [&author, &other] {
            ctx.at(person, somewhere()).await;
        }
        ctx.ghost(&author, &[&never.user], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
        let note = ctx.note(&author).await;
        ctx.note(&other).await;
        relay.run(ctx).await;
        let seen = ctx.happenings(&loses.user).await;
        assert_eq!(seen.len(), 1);
        let where_id = where_of(&seen[0]);
        assert_eq!(ctx.happenings(&keeps.user).await.len(), 1);
        assert_eq!(ctx.happenings(&elsewhere.user).await.len(), 1);
        assert!(ctx.happenings(&never.user).await.is_empty());
        let mut scene = Self { author, note, where_id, loses, keeps, never, elsewhere };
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
        assert_eq!(self.never.told().await, [], "{cause}: who never had it");
        assert_eq!(self.elsewhere.told().await, [], "{cause}: who has something else");
    }
}

/// Everything between two people: the coarse event, the same whatever it was.
#[tokio::test]
async fn losing_sight_of_a_person_takes_all_they_did_off_the_map() {
    let ctx = start().await;
    let relay = &mut Relay::default();

    // Blurred, for one friend or for all.
    let blurred = GhostMode::GHOST_MODE_BLURRED;
    let mut scene = Scene::set(&ctx, relay).await;
    ctx.ghost(&scene.author, &[&scene.loses.user], blurred, 0).await.unwrap();
    let gone = scene.all_of_them();
    scene.told("a ghost rule for one", from_ref(&gone), &[]).await;
    ctx.ghost(&scene.author, &[], blurred, 0).await.unwrap();
    scene.told("and then for everyone", &[], &[gone]).await;
    // Lifted: nothing is said, and what is seen again is read again.
    for viewers in [vec![&scene.loses.user], vec![]] {
        ctx.ghost(&scene.author, &viewers, GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    }
    relay.run(&ctx).await;
    scene.told("lifted", &[], &[]).await;
    assert_eq!(ctx.on_map(&scene.loses.user).await, [scene.note]);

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
    scene.told("suspended", from_ref(&gone), from_ref(&gone)).await;

    // The author turns out to be a minor.
    let mut scene = Scene::set(&ctx, relay).await;
    let author = scene.author.id;
    sql(&ctx, "UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1", author).await;
    let corrected = json!({ "user_id": author, "minor": true, "replaces": "adult" });
    relay.say(&ctx, "identity.user.birthdate_given", author, corrected).await;
    let gone = scene.all_of_them();
    scene.told("a minor", from_ref(&gone), from_ref(&gone)).await;
}

/// Rules that end by themselves.
#[tokio::test]
async fn sight_that_was_lent_for_a_while_ends_without_a_word_in_a_freeze() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let author = ctx.app.user("author").await;
    let mut readers = Vec::new();
    for name in ["alerted", "lent", "frozen"] {
        let user = ctx.app.user(name).await;
        ctx.befriend(&author, &user).await;
        let app = ctx.open_app(&user).await;
        readers.push(Reader { user, app });
    }
    ctx.at(&author, somewhere()).await;
    ctx.ghost(&author, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.ghost(&author, &[&readers[1].user], GhostMode::GHOST_MODE_PRECISE, 3600).await.unwrap();
    let request = TriggerSosRequest { notify_user_ids: vec![readers[0].user.id.to_string()], ..Default::default() };
    let sos: TriggerSosResponse = ctx.safety("TriggerSos", &author, &request).await.unwrap();
    let note = ctx.note(&author).await;
    relay.run(&ctx).await;
    for (reader, seen) in readers.iter().zip([1, 1, 0]) {
        assert_eq!(ctx.on_map(&reader.user).await, vec![note; seen]);
    }
    let gone = FeedPush::GoneUserId(author.id.to_string());
    let told = async |readers: &mut [Reader], cause: &str, expected: [usize; 3]| {
        for (reader, times) in readers.iter_mut().zip(expected) {
            assert_eq!(reader.told().await, vec![gone.clone(); times], "{cause}: {}", reader.user.handle);
        }
    };
    told(&mut readers, "all as before", [0, 0, 0]).await;

    let resolve = ResolveSosRequest { sos_id: sos.sos.as_option().unwrap().id.clone(), ..Default::default() };
    let _: ResolveSosResponse = ctx.safety("ResolveSos", &author, &resolve).await.unwrap();
    // Frozen from here on, with what they last saw.
    told(&mut readers, "the SOS is over", [0, 0, 0]).await;
    assert_eq!(ctx.on_map(&readers[0].user).await, [note]);

    sql(&ctx, "UPDATE geo_ghost_rules SET until = now() WHERE owner_id = $1 AND until IS NOT NULL", author.id).await;
    // (The context of a minute ago still has the rule's old end.)
    ctx.set_privacy(&author, |privacy| privacy.share_battery = Some(false)).await;
    assert!(ctx.geo.expire_ghost_rules().await.unwrap() >= 1);
    // Back under the freeze, which takes nothing.
    told(&mut readers, "the exception is over", [0, 0, 0]).await;
    assert_eq!(ctx.on_map(&readers[1].user).await, [note]);
    // With a blurred default it would have been told, as at any blur.
    ctx.ghost(&author, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    told(&mut readers, "blurred for everyone", [0, 1, 0]).await;
}

/// Everything about one thing: that thing's event, the same whatever it was.
#[tokio::test]
async fn one_thing_that_is_withdrawn_is_named_to_those_who_have_it() {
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
        let gone = [scene.this()];
        scene.told(cause, &gone, &gone).await;
        assert!(ctx.on_map(&scene.keeps.user).await.is_empty());
        // The author's other devices follow; what is only hidden stays theirs.
        let own: Vec<FeedPush> = authors
            .events::<FeedEvent>(QUIET)
            .await
            .into_iter()
            .filter_map(|event| event.event.filter(|event| !matches!(event, FeedPush::Happened(_))))
            .collect();
        let stays = ["narrowed", "kind hidden"].contains(&cause);
        assert_eq!(own, if stays { vec![] } else { gone.to_vec() }, "{cause}: the author");
    }
}

/// The account is deleted: whichever domain hears of it first, who had
/// something is told, and nobody else is.
#[tokio::test]
async fn a_deleted_account_leaves_the_maps_it_was_on() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    let author = scene.author.id;
    sql(&ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", author).await;
    relay.say(&ctx, "identity.user.deleted", author, json!({ "user_id": author })).await;
    let (this, all) = (scene.this(), scene.all_of_them());
    for reader in [&mut scene.loses, &mut scene.keeps] {
        let told = reader.told().await;
        assert!(told == [this.clone()] || told == [all.clone()], "{told:?}");
    }
    assert_eq!(scene.never.told().await, []);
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

/// Much at once is one event, and looks like losing sight of the person.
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

/// A place somebody named is for whoever may see the thing: it stays when the
/// position goes, and goes with the friendship.
#[tokio::test]
async fn a_named_place_does_not_go_with_the_sight_of_a_person() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    ctx.at(&aoi, somewhere()).await;
    let mut app = Reader { app: ctx.open_app(&ren).await, user: ren };
    let held = Held { owner: aoi.id, where_id: Uuid::now_v7(), named: true };
    let since = ctx.geo.withdrawals(&[aoi.id]).await.unwrap();
    assert!(ctx.geo.hold(app.user.id, &[held], Some(&since)).await.unwrap());
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    assert_eq!(app.told().await, []);
    ctx.unfriend(&aoi, &app.user).await;
    assert_eq!(app.told().await, [FeedPush::GoneUserId(aoi.id.to_string())]);
}

/// A page that was being read while something was withdrawn is not
/// remembered as handed out: the list reads it again.
#[tokio::test]
async fn a_read_that_a_withdrawal_overtook_is_read_again() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    ctx.befriend(&aoi, &ren).await;
    let held = [Held { owner: aoi.id, where_id: Uuid::now_v7(), named: false }];
    let since = ctx.geo.withdrawals(&[aoi.id, ren.id]).await.unwrap();
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert!(!ctx.geo.hold(ren.id, &held, Some(&since)).await.unwrap());
    assert!(!ctx.geo.holds(aoi.id, ren.id, held[0].where_id).await.unwrap());
    let since = ctx.geo.withdrawals(&[aoi.id, ren.id]).await.unwrap();
    assert!(ctx.geo.hold(ren.id, &held, Some(&since)).await.unwrap());
    assert!(ctx.geo.holds(aoi.id, ren.id, held[0].where_id).await.unwrap());
}

/// The way of a stream is for who saw all of it: whoever lost sight of its
/// owner on the way has none of it from then on.
#[tokio::test]
async fn a_route_that_narrows_a_thing_takes_it_from_who_is_shut_out_on_the_way() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let mut scene = Scene::set(&ctx, relay).await;
    let core = &ctx.app.core;
    let start_at = somewhere();
    ctx.at(&scene.author, start_at).await;
    let target =
        json!({ "destination": { "position": lat_lng(offset(start_at, 0.0, 9000.0)) }, "mode": "TRAVEL_MODE_DRIVE" });
    let _: Value = ctx.trips("StartTrip", &scene.author, &target).await.unwrap();
    ctx.at(&scene.author, offset(start_at, 0.0, 100.0)).await;
    let stream = Uuid::now_v7();
    let subject = (SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, stream);
    let mut tx = core.db.begin().await.unwrap();
    let spot = core.wheres.here(scene.author.id, Utc::now(), true).await.unwrap();
    let where_id = core.wheres.record_ongoing(&mut tx, scene.author.id, subject, spot).await.unwrap();
    let entry =
        ActivityEntry::new(scene.author.id, "live.started", ActivityAudience::Friends, Localized::new("配信", "Live"))
            .subject(SubjectType::SUBJECT_TYPE_LIVE_STREAM, stream)
            .path("/live")
            .happened_at(where_id);
    outbound::activity(&mut *tx, &entry).await.unwrap();
    tx.commit().await.unwrap();
    relay.run(&ctx).await;
    assert!(ctx.on_map(&scene.loses.user).await.contains(&stream));
    for (mode, meters) in [
        (GhostMode::GHOST_MODE_PRECISE, 300.0),
        (GhostMode::GHOST_MODE_FROZEN, 600.0),
        (GhostMode::GHOST_MODE_PRECISE, 900.0),
    ] {
        ctx.ghost(&scene.author, &[&scene.loses.user], mode, 0).await.unwrap();
        ctx.at(&scene.author, offset(start_at, 0.0, meters)).await;
    }
    relay.run(&ctx).await;
    // Known at the freeze already: at the end it would tell whether the
    // author moved in between.
    scene.told("frozen on the way", &[FeedPush::GoneWhereId(where_id.unwrap().to_string())], &[]).await;
    assert!(!ctx.on_map(&scene.loses.user).await.contains(&stream));
    assert!(ctx.on_map(&scene.keeps.user).await.contains(&stream));
    let mut tx = core.db.begin().await.unwrap();
    core.wheres.finish(&mut tx, scene.author.id, subject).await.unwrap();
    tx.commit().await.unwrap();
    relay.run(&ctx).await;
    scene.told("the stream ended", &[], &[]).await;
}

/// A person who freezes looks like one whose phone went silent: what a friend
/// has of them stays, however long it lasts and without a word, on the map and
/// on place cards, and nothing the person does meanwhile shows, then or later.
#[tokio::test]
async fn a_freeze_and_a_silent_phone_take_nothing_and_look_the_same() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let ren = ctx.app.user("ren").await;
    let mut app = Reader { app: ctx.open_app(&ren).await, user: ren };
    let (silent, still, roams) =
        (ctx.app.user("silent").await, ctx.app.user("still").await, ctx.app.user("roams").await);
    let authors = [&silent, &still, &roams];
    let since = Utc::now() - chrono::Duration::minutes(8);
    let mut places = Vec::new();
    let mut spots = Vec::new();
    for author in authors {
        let spot = somewhere();
        let place = CreatePlaceRequest {
            name: "カフェ".into(),
            center: lat_lng(spot).into(),
            visibility: tokuly_proto::common::Visibility::VISIBILITY_FRIENDS.into(),
            ..Default::default()
        };
        ctx.befriend(author, &app.user).await;
        ctx.friends_since(author, &app.user, since - chrono::Duration::hours(1)).await;
        let created: CreatePlaceResponse = ctx.places("CreatePlace", author, &place).await.unwrap();
        places.push(created.place.as_option().unwrap().id.clone());
        ctx.stay(author, spot, since, Utc::now()).await;
        ctx.note(author).await;
        spots.push(spot);
    }
    relay.run(&ctx).await;
    let seen = async |app: &Reader| {
        let mut stays = Vec::new();
        for place_id in &places {
            let request = GetPlaceRequest { place_id: place_id.clone(), ..Default::default() };
            let card: GetPlaceResponse = ctx.places("GetPlace", &app.user, &request).await.unwrap();
            stays.push((card.total_visit_count, card.friends_visited.len()));
        }
        (ctx.on_map(&app.user).await, stays)
    };
    let before = seen(&app).await;
    assert_eq!((before.0.len(), &before.1), (3, &vec![(1, 1); 3]));
    app.app.drain(QUIET).await;

    for author in [&still, &roams] {
        ctx.ghost(author, &[&app.user], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    }
    ctx.fell_silent(&silent, chrono::Duration::days(1)).await;
    ctx.fell_silent(&still, chrono::Duration::days(1)).await;
    // One goes elsewhere, posts there, comes back, pauses, changes a setting.
    ctx.at(&roams, offset(spots[2], 0.0, 3000.0)).await;
    ctx.note(&roams).await;
    ctx.set_privacy(&roams, |privacy| privacy.share_battery = Some(false)).await;
    ctx.at(&roams, spots[2]).await;
    ctx.note(&roams).await;
    let _: StopSharingResponse = ctx.location("StopSharing", &roams, &StopSharingRequest::default()).await.unwrap();
    // Nor does it matter whether the others' phones say that they stop.
    let _: StopSharingResponse = ctx.location("StopSharing", &silent, &StopSharingRequest::default()).await.unwrap();
    relay.run(&ctx).await;
    assert_eq!(seen(&app).await, before, "all three as before");
    assert!(app.app.drain(QUIET).await.iter().all(|frame| frame.event::<FeedEvent>().is_none()), "not a word");

    // Lifted: still nothing of what happened meanwhile.
    ctx.ghost(&roams, &[&app.user], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    relay.run(&ctx).await;
    assert_eq!(seen(&app).await, before);
    // Hiding is another matter, and takes the stays along.
    for author in authors {
        ctx.ghost(author, &[&app.user], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    }
    assert_eq!(seen(&app).await, (vec![], vec![(0, 0); 3]));
    let mut gone = app.told().await;
    gone.sort_by_key(|event| format!("{event:?}"));
    let mut expected = authors.map(|author| FeedPush::GoneUserId(author.id.to_string()));
    expected.sort_by_key(|event| format!("{event:?}"));
    assert_eq!(gone, expected);
}

/// What is remembered of who was shown what goes with the thing, also of
/// those who are away, and with either account.
#[tokio::test]
async fn nothing_is_remembered_of_what_is_deleted() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let keys = async |user: Uuid| -> Vec<String> {
        let mut conn = ctx.app.core.cache.conn();
        let keys: Vec<String> =
            redis::cmd("KEYS").arg(format!("*geo:h*{}*", user.simple())).query_async(&mut conn).await.unwrap();
        // (How often something of theirs was withdrawn names nobody else.)
        let who = |key: &String| {
            (key.contains("geo:held:") || key.contains("geo:holding:")) && !key.ends_with(":withdrawals")
        };
        keys.into_iter().filter(who).collect()
    };
    let scene = Scene::set(&ctx, relay).await;
    let away = ctx.app.user("away").await;
    ctx.befriend(&scene.author, &away).await;
    let note = ctx.note(&scene.author).await;
    relay.run(&ctx).await;
    assert_eq!(ctx.on_map(&away).await, [note]);
    let where_id = where_of(&ctx.happenings(&away).await[0]);
    assert!(ctx.geo.holds(scene.author.id, away.id, where_id).await.unwrap());
    for key in keys(away.id).await {
        let mut conn = ctx.app.core.cache.conn();
        let ttl: i64 = redis::cmd("TTL").arg(&key).query_async(&mut conn).await.unwrap();
        assert!((1..=3 * 24 * 3600).contains(&ttl), "{key}: {ttl}");
    }
    let _: DeleteHistoryResponse =
        ctx.history("DeleteHistory", &scene.author, &DeleteHistoryRequest::default()).await.unwrap();
    relay.run(&ctx).await;
    assert!(!ctx.geo.holds(scene.author.id, away.id, where_id).await.unwrap());

    // The viewer's account, then the author's.
    ctx.note(&scene.author).await;
    relay.run(&ctx).await;
    for reader in [&away, &scene.keeps.user] {
        assert_eq!(ctx.on_map(reader).await.len(), 1);
    }
    for user in [away.id, scene.author.id] {
        assert!(!keys(user).await.is_empty());
        sql(&ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", user).await;
        relay.say(&ctx, "identity.user.deleted", user, json!({ "user_id": user })).await;
        assert_eq!(keys(user).await, Vec::<String>::new());
    }
}

/// What a freeze and a blur cost (`cargo test ... -- --ignored`): a person whose 1,000
/// friends each hold 500 of their positions.
#[tokio::test]
#[ignore = "a measurement"]
async fn a_ghost_rule_before_a_thousand_friends() {
    let ctx = start().await;
    let aoi = ctx.app.user("aoi").await;
    ctx.at(&aoi, somewhere()).await;
    let friends: Vec<Uuid> = sqlx::query_scalar(
        "WITH new AS (INSERT INTO users (handle, display_name)
             SELECT ('m' || i || '_' || left(md5($1::text), 8))::citext, 'm' FROM generate_series(1, 1000) i RETURNING id),
         a AS (INSERT INTO friendships (user_id, friend_id) SELECT id, $1 FROM new),
         b AS (INSERT INTO friendships (user_id, friend_id) SELECT $1, id FROM new)
         SELECT id FROM new",
    )
    .bind(aoi.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    let held: Vec<Held> = (0..500).map(|_| Held { owner: aoi.id, where_id: Uuid::now_v7(), named: false }).collect();
    let set = std::time::Instant::now();
    for friend in &friends {
        assert!(ctx.geo.hold(*friend, &held, None).await.unwrap());
    }
    println!("held: {:?} per page of 500", set.elapsed() / 1000);
    let mut one = ctx.app.listen_user(friends[999]).await;
    for (what, mode) in [("freeze", GhostMode::GHOST_MODE_FROZEN), ("blur", GhostMode::GHOST_MODE_BLURRED)] {
        let begun = std::time::Instant::now();
        ctx.ghost(&aoi, &[], mode, 0).await.unwrap();
        println!("{what}: {:?}", begun.elapsed());
    }
    assert_eq!(one.events::<FeedEvent>(SOON).await.len(), 1);
}

/// What looking again at one thing costs (`cargo test ... -- --ignored`):
/// 5,000 friends with an open map hold it, more than an account may have.
#[tokio::test]
#[ignore = "a measurement"]
async fn a_thing_that_five_thousand_hold() {
    let ctx = start().await;
    let relay = &mut Relay::default();
    let aoi = ctx.app.user("aoi").await;
    ctx.at(&aoi, somewhere()).await;
    let friends: Vec<Uuid> = sqlx::query_scalar(
        "WITH new AS (INSERT INTO users (handle, display_name)
             SELECT ('m' || i || '_' || left(md5($1::text), 8))::citext, 'm' FROM generate_series(1, 5000) i RETURNING id),
         a AS (INSERT INTO friendships (user_id, friend_id) SELECT id, $1 FROM new),
         b AS (INSERT INTO friendships (user_id, friend_id) SELECT $1, id FROM new)
         SELECT id FROM new",
    )
    .bind(aoi.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    for cause in ["it stays", "narrowed", "deleted"] {
        let note = ctx.note(&aoi).await;
        relay.run(&ctx).await;
        let where_id = where_of(&ctx.happenings(&aoi).await[0]);
        for friend in &friends {
            tokuly_core::presence::mark_online(&ctx.app.core.cache, *friend).await.unwrap();
            let held = [Held { owner: aoi.id, where_id, named: false }];
            assert!(ctx.geo.hold(*friend, &held, None).await.unwrap());
        }
        let mut one = ctx.app.listen_user(friends[4999]).await;
        let withdrawn = json!({ "owner_id": aoi.id, "where_ids": [where_id] });
        match cause {
            "narrowed" => {
                let narrow = "UPDATE activities SET audience = 1 WHERE subject_id = $1";
                sql(&ctx, narrow, note).await;
            }
            "deleted" => sql(&ctx, "DELETE FROM geo_wheres WHERE id = $1", where_id).await,
            _ => {}
        }
        let begun = std::time::Instant::now();
        relay.say(&ctx, "geo.where.withdrawn", aoi.id, withdrawn).await;
        println!("{cause}: {:?}", begun.elapsed());
        let told = one.events::<FeedEvent>(SOON).await.len();
        assert_eq!(told, usize::from(cause != "it stays"), "{cause}");
    }
}
