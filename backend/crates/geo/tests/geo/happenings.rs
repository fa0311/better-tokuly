//! Where things happened: what is recorded, who may have it, trips' recaps
//! and what the map lists (`HappeningService`, `WhereService`).
use crate::common;

use chrono::{Duration, Utc};
use common::*;
use serde_json::{Value, json};
use tokuly_core::{outbound::ActivityAudience, time::ts};
use tokuly_proto::{
    common::{BoundingBox, PageRequest, SubjectType, WhereSource},
    feed::{
        Activity, ListHappeningsRequest, ListHappeningsResponse, ListMapStoriesRequest, ListMapStoriesResponse,
        ListUserActivityRequest, ListUserActivityResponse,
    },
    geo::*,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// Aoi with friends Ren and Kai; Aoi's phone just reported a spot.
async fn three() -> (Ctx, TestUser, TestUser, TestUser, Point) {
    let ctx = start().await;
    let (aoi, ren, kai) = (ctx.app.user("aoi").await, ctx.app.user("ren").await, ctx.app.user("kai").await);
    for friend in [&ren, &kai] {
        ctx.befriend(&aoi, friend).await;
    }
    let spot = somewhere();
    ctx.report(&aoi, vec![sample(spot, next_fix_time(aoi.id))]).await;
    (ctx, aoi, ren, kai, spot)
}

/// `user`'s activity log as `viewer` reads it.
async fn log_of(ctx: &Ctx, viewer: &TestUser, user: &TestUser) -> Vec<Activity> {
    let request = ListUserActivityRequest { user_id: user.id.to_string(), ..Default::default() };
    let response: ListUserActivityResponse =
        ctx.app.call("tokuly.feed.v1.ActivityService/ListUserActivity", Some(viewer), &request).await.expect("a log");
    response.activities
}

/// Whether `viewer` is shown where `subject` of `user` happened, in the log.
async fn placed(ctx: &Ctx, viewer: &TestUser, user: &TestUser, subject: Uuid) -> bool {
    let log = log_of(ctx, viewer, user).await;
    let entry = log
        .iter()
        .find(|entry| entry.subject.as_option().is_some_and(|other| other.id == subject.to_string()))
        .expect("the thing itself is always there");
    entry.r#where.is_set()
}

async fn wheres_of(ctx: &Ctx, user: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM geo_wheres WHERE owner_id = $1")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

async fn show_posts(ctx: &Ctx, user: &TestUser, on: bool) {
    ctx.set_privacy(user, |privacy| privacy.share_posts_on_map = Some(on)).await;
}

/// Every kind of thing a person puts on the map, with an audience its domain gives it.
const POSTS: &[(&str, SubjectType)] = &[
    ("note.posted", SubjectType::SUBJECT_TYPE_NOTE),
    ("note.replied", SubjectType::SUBJECT_TYPE_NOTE),
    ("story.posted", SubjectType::SUBJECT_TYPE_STORY),
    ("short.published", SubjectType::SUBJECT_TYPE_SHORT),
    ("video.published", SubjectType::SUBJECT_TYPE_VIDEO),
    ("live.started", SubjectType::SUBJECT_TYPE_LIVE_STREAM),
    ("ask.answered", SubjectType::SUBJECT_TYPE_QUESTION),
];

#[tokio::test]
async fn what_somebody_puts_on_the_map_is_there_for_whoever_may_see_the_thing() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    let stranger = ctx.app.user("stranger").await;
    for (kind, subject_type) in POSTS {
        // As it was posted: seen by both friends, hidden from one, hidden from everybody.
        for hidden_from in [None, Some(vec![&ren]), Some(vec![])] {
            if let Some(viewers) = &hidden_from {
                ctx.ghost(&aoi, viewers, GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
            }
            for audience in [ActivityAudience::Friends, ActivityAudience::Public, ActivityAudience::Private] {
                let thing = ctx.act(&aoi, kind, *subject_type, audience, true).await;
                let why = format!("{kind} for {audience:?}, hidden from {:?}", hidden_from.as_ref().map(Vec::len));
                assert_eq!(ctx.on_map(&aoi).await.first(), Some(&thing), "{why}: one's own");
                for friend in [&ren, &kai] {
                    let on_map = ctx.on_map(friend).await.contains(&thing);
                    assert_eq!(on_map, audience != ActivityAudience::Private, "{why}");
                }
                if audience != ActivityAudience::Private {
                    assert!(placed(&ctx, &ren, &aoi, thing).await, "{why}: in the log");
                }
                assert!(ctx.on_map(&stranger).await.is_empty(), "{why}");
            }
            ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
            ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
        }
    }
    let seen = ctx.happenings(&ren).await;
    assert!(at(spot_of(&seen[0]), spot));
    let place = seen[0].activity.as_option().unwrap().r#where.as_option().unwrap();
    assert_eq!(place.source, WhereSource::WHERE_SOURCE_OWN_POSITION);
    assert!(place.place_name.is_empty() && !place.route.is_set() && place.trip_id.is_empty());

    // Whatever ghost mode is afterwards, too.
    let before = ctx.on_map(&ren).await;
    for mode in [GhostMode::GHOST_MODE_FROZEN, GhostMode::GHOST_MODE_BLURRED] {
        ctx.ghost(&aoi, &[&ren], mode, 0).await.unwrap();
        assert_eq!(ctx.on_map(&ren).await, before);
        ctx.ghost(&aoi, &[], mode, 0).await.unwrap();
        assert_eq!(ctx.on_map(&ren).await, before);
    }
    // A friend no more, and a new one.
    ctx.unfriend(&aoi, &ren).await;
    assert!(ctx.on_map(&ren).await.is_empty());
    ctx.befriend(&aoi, &stranger).await;
    assert_eq!(ctx.on_map(&stranger).await, before);
}

/// How many things "how friends see you" plays for `user`.
async fn own_reel(ctx: &Ctx, user: &TestUser) -> usize {
    let response: ListMapStoriesResponse = ctx
        .app
        .call("tokuly.feed.v1.MapStoryService/ListMapStories", Some(user), &ListMapStoriesRequest::default())
        .await
        .expect("the map stories");
    response.my_reel.as_option().map_or(0, |reel| reel.items.len())
}

#[tokio::test]
async fn the_own_reel_has_what_friends_see_and_nothing_else() {
    let (ctx, aoi, ren, _, _) = three().await;
    ctx.note(&aoi).await;
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.note(&aoi).await;
    ctx.act(&aoi, "note.posted", SubjectType::SUBJECT_TYPE_NOTE, ActivityAudience::Private, true).await;
    assert_eq!((own_reel(&ctx, &aoi).await, ctx.on_map(&ren).await.len()), (2, 2));
    assert_eq!(ctx.on_map(&aoi).await.len(), 3, "one's own map keeps all");
}

#[tokio::test]
async fn a_composer_is_told_whether_its_place_goes_along() {
    let (ctx, aoi, ren, kai, _) = three().await;
    let told = async || ctx.my_location(&aoi).await.posted_place.as_known().expect("a known answer");
    /// Whether a note posted now with "on the map" on is there: only starting off is a default, not a refusal.
    async fn posted(ctx: &Ctx, user: &TestUser) -> bool {
        let before = wheres_of(ctx, user).await;
        ctx.note(user).await;
        wheres_of(ctx, user).await > before
    }
    assert_eq!((told().await, posted(&ctx, &aoi).await), (PostedPlace::POSTED_PLACE_READY, true));
    // Some friend still sees them.
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert_eq!((told().await, posted(&ctx, &aoi).await), (PostedPlace::POSTED_PLACE_READY, true));
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert_eq!((told().await, posted(&ctx, &aoi).await), (PostedPlace::POSTED_PLACE_STARTS_OFF, true));
    show_posts(&ctx, &aoi, false).await;
    assert_eq!((told().await, posted(&ctx, &aoi).await), (PostedPlace::POSTED_PLACE_OFF, false));
    // Another app makes Kai's position up: that is said, and is no place for a note.
    ctx.report(&kai, vec![LocationSample { mocked: true, ..sample(somewhere(), next_fix_time(kai.id)) }]).await;
    let kais = ctx.my_location(&kai).await.posted_place.as_known();
    assert_eq!((kais, posted(&ctx, &kai).await), (Some(PostedPlace::POSTED_PLACE_MOCKED), false));
    // Kai stops sharing: there is a last position, but it is not where they are now.
    ctx.location::<_, StopSharingResponse>("StopSharing", &kai, &StopSharingRequest::default()).await.unwrap();
    let kais = ctx.my_location(&kai).await.posted_place.as_known();
    assert_eq!((kais, posted(&ctx, &kai).await), (Some(PostedPlace::POSTED_PLACE_NO_POSITION), false));
}

#[tokio::test]
async fn a_place_somebody_named_follows_the_thing() {
    let (ctx, aoi, ren, _, _) = three().await;
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    show_posts(&ctx, &aoi, false).await;
    let core = &ctx.app.core;
    let venue = somewhere();
    let place = |lat, lng| tokuly_core::wheres::NamedPlace { place_id: None, name: "喫茶店".into(), lat, lng };
    assert!(core.wheres.named(place(91.0, 0.0)).is_none() && core.wheres.named(place(f64::NAN, 0.0)).is_none());
    let named = async |audience| {
        let note_id = Uuid::now_v7();
        let mut tx = core.db.begin().await.unwrap();
        let subject = (SubjectType::SUBJECT_TYPE_NOTE as i32, note_id);
        let spot = core.wheres.named(place(venue.0, venue.1));
        let where_id = core.wheres.record(&mut tx, aoi.id, Some(subject), spot).await.unwrap();
        let summary = tokuly_core::outbound::Localized::new("投稿したよ", "Posted");
        let entry = tokuly_core::outbound::ActivityEntry::new(
            aoi.id,
            tokuly_core::outbound::ActivityKind::NotePosted,
            audience,
            summary,
        )
        .subject(SubjectType::SUBJECT_TYPE_NOTE, note_id)
        .happened_at(where_id);
        tokuly_core::outbound::activity(&mut *tx, &entry).await.unwrap();
        tx.commit().await.unwrap();
        ctx.deliver_activity(aoi.id).await;
        note_id
    };
    let friends = named(ActivityAudience::Friends).await;
    named(ActivityAudience::Private).await;
    let seen = ctx.happenings(&ren).await;
    assert_eq!(seen.iter().filter_map(subject_of).collect::<Vec<_>>(), [friends], "a private note is on no map");
    let shown = seen[0].activity.as_option().unwrap().r#where.as_option().unwrap();
    assert_eq!((shown.source, shown.place_name.as_str()), (WhereSource::WHERE_SOURCE_NAMED_PLACE.into(), "喫茶店"));
    assert!(at(spot_of(&seen[0]), venue));

    let public = named(ActivityAudience::Public).await;
    assert_eq!(ctx.on_map(&ren).await, [public, friends]);
}

#[tokio::test]
async fn nothing_is_recorded_that_is_switched_off_or_not_known() {
    let (ctx, aoi, ren, _, spot) = three().await;
    let core = &ctx.app.core;
    let here = async |on_map| core.wheres.here(aoi.id, Utc::now(), on_map).await.unwrap().is_some();
    assert!(here(true).await);
    assert!(!here(false).await, "left off for this one thing");
    let late = core.wheres.here(aoi.id, Utc::now() - Duration::minutes(6), true).await.unwrap();
    assert!(late.is_none(), "what is handled late says nothing about where they are now");

    show_posts(&ctx, &aoi, false).await;
    assert!(!here(true).await, "the setting is off");
    let note = ctx.note(&aoi).await;
    assert!(!placed(&ctx, &aoi, &aoi, note).await);
    show_posts(&ctx, &aoi, true).await;
    ctx.ghost(&aoi, &[], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    assert!(here(true).await, "ghost mode is about the pin: what they put on the map is theirs to say");
    assert_eq!(wheres_of(&ctx, &aoi).await, 0);

    // A phone that has not reported for a while.
    let quiet = ctx.app.user("quiet").await;
    ctx.report(&quiet, vec![sample(spot, minutes_ago(6))]).await;
    assert!(core.wheres.here(quiet.id, Utc::now(), true).await.unwrap().is_none());
    assert!(core.wheres.here(ren.id, Utc::now(), true).await.unwrap().is_none(), "never reported");
}

#[tokio::test]
async fn the_owner_takes_a_place_back_and_a_deleted_thing_takes_its_place_along() {
    let (ctx, aoi, ren, _, _) = three().await;
    let (first, second, third) = (ctx.note(&aoi).await, ctx.note(&aoi).await, ctx.note(&aoi).await);
    let remove = async |user: &TestUser, request: Value| {
        ctx.rpc::<_, Value>("WhereService", "RemoveWhere", user, &request).await.map_err(|error| error.reason)
    };
    let of_first = json!({ "subject": { "type": "SUBJECT_TYPE_NOTE", "id": first } });
    remove(&ren, of_first.clone()).await.unwrap();
    assert_eq!(ctx.on_map(&ren).await, [third, second, first], "someone else's stays");
    remove(&aoi, of_first.clone()).await.unwrap();
    remove(&aoi, of_first).await.unwrap();
    assert_eq!(ctx.on_map(&ren).await, [third, second]);
    assert!(!placed(&ctx, &aoi, &aoi, first).await, "the note stays, without its place");
    let own = ctx.happenings(&aoi).await;
    let where_id = &own[0].activity.as_option().unwrap().r#where.as_option().unwrap().id;
    remove(&aoi, json!({ "whereId": where_id })).await.unwrap();
    assert_eq!(ctx.on_map(&ren).await, [second]);
    assert_eq!(remove(&aoi, json!({})).await.unwrap_err(), "MISSING_TARGET");

    // Taken down (or deleted) by its domain.
    ctx.deliver(
        "subject.deleted",
        aoi.id,
        json!({ "subject_type": SubjectType::SUBJECT_TYPE_NOTE as i32, "subject_id": second }),
    )
    .await;
    assert_eq!(wheres_of(&ctx, &aoi).await, 0);

    // Deleting the entry from the log deletes its place too.
    ctx.note(&aoi).await;
    let entry = ctx.happenings(&aoi).await[0].activity.as_option().unwrap().id.clone();
    let _: Value = ctx
        .app
        .call("tokuly.feed.v1.ActivityService/DeleteActivity", Some(&aoi), &json!({ "activityId": entry }))
        .await
        .unwrap();
    assert_eq!(wheres_of(&ctx, &aoi).await, 0);
}

#[tokio::test]
async fn deleted_history_and_the_export_cover_the_places_of_ones_things() {
    let (ctx, aoi, ren, _, spot) = three().await;
    let note = ctx.note(&aoi).await;
    let exporter = ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "geo").unwrap();
    let export = exporter.export(aoi.id).await.unwrap();
    let wheres = export["wheres"].as_array().unwrap();
    assert_eq!(wheres.len(), 1);
    assert!(at((wheres[0]["lat"].as_f64().unwrap(), wheres[0]["lng"].as_f64().unwrap()), spot));
    assert_eq!(wheres[0]["subject_id"], json!(note));

    let before = DeleteHistoryRequest { to: ts(minutes_ago(1)), ..Default::default() };
    let _: DeleteHistoryResponse = ctx.history("DeleteHistory", &aoi, &before).await.unwrap();
    assert_eq!(ctx.on_map(&ren).await, [note], "outside the range");
    let _: DeleteHistoryResponse = ctx.history("DeleteHistory", &aoi, &DeleteHistoryRequest::default()).await.unwrap();
    assert!(ctx.on_map(&ren).await.is_empty());
    assert!(!placed(&ctx, &aoi, &aoi, note).await);
}

#[tokio::test]
async fn a_place_comes_back_with_its_note_unless_its_owner_deleted_it() {
    let (ctx, aoi, ren, _, _) = three().await;
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_NOTE);
    for deletes_history in [false, true] {
        let note = ctx.note(&aoi).await;
        let before = ctx.app.rows_naming(&note.to_string(), &["feed_processed_events"]).await;
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.to_string()).await;
        ctx.deliver("subject.deleted", aoi.id, takedown.removed.clone()).await;
        ctx.deliver_to_feed("admin.content.removed", takedown.removed.clone()).await;
        assert!(ctx.on_map(&ren).await.is_empty());
        if deletes_history {
            let _: DeleteHistoryResponse =
                ctx.history("DeleteHistory", &aoi, &DeleteHistoryRequest::default()).await.unwrap();
        }
        ctx.app.reverse_takedown(&takedown).await;
        ctx.deliver("admin.content.restored", aoi.id, takedown.restored.clone()).await;
        ctx.deliver_to_feed("admin.content.restored", takedown.restored.clone()).await;
        if deletes_history {
            assert_eq!(wheres_of(&ctx, &aoi).await, 0);
            assert!(!placed(&ctx, &aoi, &aoi, note).await, "the note is back without it");
        } else {
            assert_eq!(ctx.app.rows_naming(&note.to_string(), &["feed_processed_events"]).await, before);
            assert_eq!(ctx.on_map(&ren).await, [note]);
            let _: DeleteHistoryResponse =
                ctx.history("DeleteHistory", &aoi, &DeleteHistoryRequest::default()).await.unwrap();
        }
    }
}

/// Aoi sets out to somewhere 5 km away, goes a bent way and posts once.
/// Returns the trip, the points gone through and the note.
async fn go(ctx: &Ctx, aoi: &TestUser, from: Point, destination: Value) -> (String, Vec<Point>, Uuid) {
    let trip: Value = ctx
        .trips("StartTrip", aoi, &json!({ "destination": destination, "mode": "TRAVEL_MODE_DRIVE" }))
        .await
        .expect("a trip");
    let corner = offset(from, 90.0, 800.0);
    let way: Vec<Point> = [0.0, 200.0, 400.0, 600.0, 800.0]
        .map(|meters| offset(from, 90.0, meters))
        .into_iter()
        .chain([200.0, 400.0].map(|meters| offset(corner, 0.0, meters)))
        .collect();
    let mut note = Uuid::nil();
    for (step, spot) in way.iter().enumerate() {
        ctx.report(aoi, vec![sample(*spot, next_fix_time(aoi.id))]).await;
        if step == 4 {
            note = ctx.note(aoi).await;
        }
    }
    (trip["trip"]["id"].as_str().unwrap().to_owned(), way, note)
}

async fn end(ctx: &Ctx, aoi: &TestUser, trip_id: &str) {
    let _: Value = ctx.trips("EndTrip", aoi, &json!({ "tripId": trip_id })).await.expect("ended");
    ctx.deliver_activity(aoi.id).await;
}

fn recap_in(log: &[Activity]) -> Option<&Activity> {
    log.iter().find(|entry| entry.kind == "geo.trip")
}

#[tokio::test]
async fn a_trip_ends_in_a_recap_for_those_who_see_the_traveller_now() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    let target = offset(spot, 45.0, 5000.0);
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let (trip_id, way, note) = go(&ctx, &aoi, spot, json!({ "position": lat_lng(target) })).await;
    let on_the_way = ctx.happenings(&ren).await;
    let place = on_the_way[0].activity.as_option().unwrap().r#where.as_option().unwrap();
    assert_eq!(place.trip_id, trip_id, "linked to the trip");
    assert!(at(point(place.point.as_option()), way[4]));
    end(&ctx, &aoi, &trip_id).await;

    let seen = ctx.happenings(&ren).await;
    assert_eq!(seen.len(), 2);
    let recap = seen[0].activity.as_option().unwrap();
    assert_eq!(recap.kind, "geo.trip");
    let route = recap.r#where.as_option().unwrap().route.as_option().expect("the way");
    let shown: Vec<Point> = route.points.iter().map(|at| (at.lat, at.lng)).collect();
    assert_eq!(shown.len(), 3, "a bent line, simplified: {shown:?}");
    assert!(distance(shown[1], way[4]) < 30.0 && at(shown[2], *way.last().unwrap()));
    assert!(route.started_at.is_set() && route.ended_at.is_set());
    assert_eq!(
        seen[0].along.iter().map(|entry| entry.subject.as_option().unwrap().id.clone()).collect::<Vec<_>>(),
        [note.to_string()]
    );
    assert!(recap_in(&log_of(&ctx, &ren, &aoi).await).is_some());

    // For Kai the note was posted there, and nobody went anywhere.
    let kais = ctx.happenings(&kai).await;
    assert_eq!(kais.iter().filter_map(subject_of).collect::<Vec<_>>(), [note]);
    assert!(kais[0].activity.as_option().unwrap().r#where.as_option().unwrap().trip_id.is_empty());
    let log = log_of(&ctx, &kai, &aoi).await;
    assert!(recap_in(&log).is_none() && log.iter().any(|entry| entry.kind == "note.posted"));
    // ...and for Ren too, as long as Aoi is blurred.
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    assert!(recap_in(&log_of(&ctx, &ren, &aoi).await).is_none());
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    assert!(recap_in(&log_of(&ctx, &ren, &aoi).await).is_some());
    // Nor does it matter that Aoi was hidden from Kai on the way.
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    assert!(recap_in(&log_of(&ctx, &kai, &aoi).await).is_some());

    // The way itself is kept in the recap alone, which goes with the history.
    let points: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_trip_points WHERE trip_id = $1::uuid")
        .bind(&trip_id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(points, 0);
    let _: DeleteHistoryResponse = ctx.history("DeleteHistory", &aoi, &DeleteHistoryRequest::default()).await.unwrap();
    ctx.deliver_activity(aoi.id).await;
    assert!(recap_in(&log_of(&ctx, &aoi, &aoi).await).is_none(), "not even for its owner");
    assert_eq!(wheres_of(&ctx, &aoi).await, 0);
}

/// What the reader may not have on the way takes the place of nothing they may.
#[tokio::test]
async fn a_recap_has_the_first_things_of_the_way_the_reader_may_have() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let (trip_id, _, _) = go(&ctx, &aoi, spot, json!({ "position": lat_lng(offset(spot, 45.0, 5000.0)) })).await;
    let note = async |audience| ctx.act(&aoi, "note.posted", SubjectType::SUBJECT_TYPE_NOTE, audience, true).await;
    // More than a recap shows, and then as many again that friends may see.
    for _ in 0..25 {
        note(ActivityAudience::Private).await;
    }
    for _ in 0..22 {
        note(ActivityAudience::Friends).await;
    }
    end(&ctx, &aoi, &trip_id).await;

    for (viewer, first_is_private) in [(&aoi, true), (&ren, false)] {
        let request = ListHappeningsRequest {
            page: PageRequest { limit: 100, ..Default::default() }.into(),
            ..Default::default()
        };
        let seen = ctx.list_happenings(viewer, &request).await.unwrap().happenings;
        let (recaps, things): (Vec<_>, Vec<_>) =
            seen.iter().partition(|item| item.activity.as_option().unwrap().kind == "geo.trip");
        let along: Vec<Uuid> =
            recaps[0].along.iter().map(|entry| entry.subject.as_option().unwrap().id.parse().unwrap()).collect();
        // The map lists each of them by itself, the newest first, by the same rule.
        let mut on_map: Vec<Uuid> = things.into_iter().filter_map(subject_of).collect();
        on_map.reverse();
        assert_eq!(on_map.len(), if first_is_private { 48 } else { 23 });
        assert_eq!(along, on_map[..20], "the first of the way");
    }
    assert!(ctx.happenings(&kai).await.iter().all(|item| item.along.is_empty()));
}

#[tokio::test]
async fn a_recap_towards_a_friend_is_the_travellers_alone_and_none_without_the_setting() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    ctx.report(&kai, vec![sample(offset(spot, 45.0, 5000.0), next_fix_time(kai.id))]).await;
    let (trip_id, _, _) = go(&ctx, &aoi, spot, json!({ "userId": kai.id })).await;
    end(&ctx, &aoi, &trip_id).await;
    assert!(recap_in(&log_of(&ctx, &aoi, &aoi).await).is_some());
    assert!(recap_in(&log_of(&ctx, &ren, &aoi).await).is_none(), "it ends where Kai is");
    assert!(ctx.happenings(&ren).await.iter().all(|item| item.activity.as_option().unwrap().kind != "geo.trip"));

    show_posts(&ctx, &ren, false).await;
    let from = offset(spot, 180.0, 30_000.0);
    ctx.report(&ren, vec![sample(from, next_fix_time(ren.id))]).await;
    let target = offset(from, 45.0, 5000.0);
    let (trip_id, _, _) = go(&ctx, &ren, from, json!({ "position": lat_lng(target) })).await;
    end(&ctx, &ren, &trip_id).await;
    assert!(recap_in(&log_of(&ctx, &ren, &ren).await).is_none());
}

/// A stream is put on the map by its owner; the way gone meanwhile is the trip's record.
#[tokio::test]
async fn the_way_along_a_stream_follows_the_live_position_and_the_stream_does_not() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    let core = &ctx.app.core;
    let target = offset(spot, 90.0, 5000.0);
    let trip: Value =
        ctx.trips("StartTrip", &aoi, &json!({ "destination": { "position": lat_lng(target) } })).await.unwrap();
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let stream = (SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, Uuid::now_v7());
    let here = core.wheres.here(aoi.id, Utc::now(), true).await.unwrap();
    let mut conn = core.db.acquire().await.unwrap();
    core.wheres.record_ongoing(&mut conn, aoi.id, stream, here).await.unwrap().unwrap();
    for meters in [200.0, 400.0, 600.0] {
        ctx.report(&aoi, vec![sample(offset(spot, 90.0, meters), next_fix_time(aoi.id))]).await;
    }
    core.wheres.finish(&mut conn, aoi.id, stream).await.unwrap();
    end(&ctx, &aoi, trip["trip"]["id"].as_str().unwrap()).await;
    let has = async |viewer: &TestUser| {
        let kind = SubjectType::SUBJECT_TYPE_LIVE_STREAM;
        let shown = core.wheres.of_subjects(viewer.id, kind, &[stream.1]).await.unwrap();
        let place = &shown[&stream.1];
        assert_eq!(place.route.is_some(), place.trip_id.is_some());
        (place.route.is_some(), recap_in(&log_of(&ctx, viewer, &aoi).await).is_some())
    };
    assert_eq!((has(&ren).await, has(&kai).await, has(&aoi).await), ((false, false), (true, true), (true, true)));
    ctx.ghost(&aoi, &[&ren], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    assert_eq!((has(&ren).await, has(&kai).await, has(&aoi).await), ((true, true), (false, false), (true, true)));
}

#[tokio::test]
async fn a_route_does_not_lead_to_the_door() {
    let (ctx, aoi, ren, _, spot) = three().await;
    let target = offset(spot, 90.0, 2000.0);
    for (name, label, center) in [("いえ", "PLACE_LABEL_HOME", spot), ("ひみつ", "PLACE_LABEL_CUSTOM", target)] {
        let place = json!({ "name": name, "label": label, "center": lat_lng(center), "radiusMeters": 100.0,
                            "visibility": "VISIBILITY_PRIVATE" });
        let _: Value = ctx.rpc("PlaceService", "CreatePlace", &aoi, &place).await.unwrap();
    }
    // Close to the private place, but not to it by name.
    let destination = json!({ "position": lat_lng(offset(target, 0.0, 1000.0)) });
    let trip: Value = ctx.trips("StartTrip", &aoi, &json!({ "destination": destination })).await.unwrap();
    for step in 0..=20 {
        let at = offset(spot, 90.0, 100.0 * f64::from(step));
        ctx.report(&aoi, vec![sample(at, next_fix_time(aoi.id))]).await;
    }
    end(&ctx, &aoi, trip["trip"]["id"].as_str().unwrap()).await;
    let log = log_of(&ctx, &ren, &aoi).await;
    let place = recap_in(&log).expect("a recap").r#where.as_option().unwrap();
    let shown: Vec<Point> = place
        .route
        .as_option()
        .unwrap()
        .points
        .iter()
        .map(|at| (at.lat, at.lng))
        .chain([point(place.point.as_option())])
        .collect();
    for at in shown {
        assert!(distance(at, spot) > 300.0 && distance(at, target) > 300.0, "{at:?}");
    }
    // Nor does the list by viewport tell that something is there.
    let around = |center: Point| BoundingBox {
        south_west: lat_lng((center.0 - 0.002, center.1 - 0.002)).into(),
        north_east: lat_lng((center.0 + 0.002, center.1 + 0.002)).into(),
        ..Default::default()
    };
    for center in [spot, target] {
        let request = ListHappeningsRequest { bounds: around(center).into(), ..Default::default() };
        assert!(ctx.list_happenings(&ren, &request).await.unwrap().happenings.is_empty());
    }
}

#[tokio::test]
async fn something_that_lasts_gets_the_way_gone_meanwhile() {
    let (ctx, aoi, ren, _, spot) = three().await;
    let core = &ctx.app.core;
    let target = offset(spot, 45.0, 5000.0);
    let trip: Value =
        ctx.trips("StartTrip", &aoi, &json!({ "destination": { "position": lat_lng(target) } })).await.unwrap();
    let stream = (SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, Uuid::now_v7());
    let spot_now = core.wheres.here(aoi.id, Utc::now(), true).await.unwrap();
    let mut conn = core.db.acquire().await.unwrap();
    core.wheres.record_ongoing(&mut conn, aoi.id, stream, spot_now).await.unwrap().unwrap();
    for meters in [100.0, 300.0, 500.0] {
        ctx.report(&aoi, vec![sample(offset(spot, 90.0, meters), next_fix_time(aoi.id))]).await;
    }
    core.wheres.finish(&mut conn, aoi.id, stream).await.unwrap();
    ctx.report(&aoi, vec![sample(offset(spot, 90.0, 900.0), next_fix_time(aoi.id))]).await;
    end(&ctx, &aoi, trip["trip"]["id"].as_str().unwrap()).await;
    let kind = SubjectType::SUBJECT_TYPE_LIVE_STREAM;
    let shown = core.wheres.of_subjects(ren.id, kind, &[stream.1]).await.unwrap();
    let route = shown[&stream.1].route.as_ref().expect("the way");
    assert!(at(*route.points.last().unwrap(), offset(spot, 90.0, 500.0)), "until it was over: {route:?}");
}

#[tokio::test]
async fn the_map_is_listed_by_viewport_and_time_in_bounded_pages() {
    let (ctx, aoi, ren, _, spot) = three().await;
    let near = [ctx.note(&aoi).await, ctx.note(&aoi).await, ctx.note(&aoi).await];
    let far = offset(spot, 0.0, 300_000.0);
    let fix = LocationSample { ..sample(far, next_fix_time(aoi.id)) };
    ctx.report(&aoi, vec![fix]).await;
    let abroad = ctx.note(&aoi).await;
    let around = |center: Point| BoundingBox {
        south_west: lat_lng((center.0 - 0.1, center.1 - 0.1)).into(),
        north_east: lat_lng((center.0 + 0.1, center.1 + 0.1)).into(),
        ..Default::default()
    };
    let subjects =
        |response: &ListHappeningsResponse| response.happenings.iter().filter_map(subject_of).collect::<Vec<_>>();
    let list = async |request: ListHappeningsRequest| ctx.list_happenings(&ren, &request).await;

    let in_view = list(ListHappeningsRequest { bounds: around(spot).into(), ..Default::default() }).await.unwrap();
    assert_eq!(subjects(&in_view), [near[2], near[1], near[0]]);
    let first = list(ListHappeningsRequest { page: page(3, "").into(), ..Default::default() }).await.unwrap();
    assert_eq!(subjects(&first), [abroad, near[2], near[1]]);
    let info = first.page.as_option().unwrap();
    assert!(info.has_more);
    let second =
        list(ListHappeningsRequest { page: page(3, &info.next_cursor).into(), ..Default::default() }).await.unwrap();
    assert_eq!(subjects(&second), [near[0]]);
    assert!(!second.page.as_option().unwrap().has_more);
    let many = list(ListHappeningsRequest { page: page(100_000, "").into(), ..Default::default() }).await.unwrap();
    assert_eq!(many.happenings.len(), 4);

    // The span.
    let now = Utc::now();
    let span = |from, to| ListHappeningsRequest { from: ts(from), to: ts(to), ..Default::default() };
    assert!(list(span(now - Duration::days(2), now - Duration::hours(1))).await.unwrap().happenings.is_empty());
    assert_eq!(list(span(now - Duration::days(40), now)).await.unwrap_err().reason, "INVALID_RANGE");
    assert_eq!(list(span(now, now - Duration::hours(1))).await.unwrap_err().reason, "INVALID_RANGE");
    let upside_down = BoundingBox {
        south_west: lat_lng((10.0, 0.0)).into(),
        north_east: lat_lng((-10.0, 1.0)).into(),
        ..Default::default()
    };
    let refused = list(ListHappeningsRequest { bounds: upside_down.into(), ..Default::default() }).await.unwrap_err();
    assert_eq!(refused.reason, "INVALID_BOUNDS");

    // One person's.
    let of = |user_id: Uuid| ListHappeningsRequest { user_id: user_id.to_string(), ..Default::default() };
    assert_eq!(list(of(aoi.id)).await.unwrap().happenings.len(), 4);
    assert!(list(of(ren.id)).await.unwrap().happenings.is_empty());
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(list(of(stranger.id)).await.unwrap_err().reason, "USER_NOT_FOUND");
}

#[tokio::test]
async fn an_open_map_is_told_of_what_its_viewer_may_see() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    let stranger = ctx.app.user("stranger").await;
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    let mut apps = Vec::new();
    for user in [&aoi, &ren, &kai, &stranger] {
        apps.push(ctx.open_app(user).await);
    }
    for (audience, expected) in [(ActivityAudience::Friends, [1, 1, 1, 0]), (ActivityAudience::Private, [1, 0, 0, 0])] {
        let note = ctx.act(&aoi, "note.posted", SubjectType::SUBJECT_TYPE_NOTE, audience, true).await;
        for (app, times) in apps.iter_mut().zip(expected) {
            let heard = told(app, QUIET).await;
            assert_eq!(heard.iter().filter_map(subject_of).collect::<Vec<_>>(), vec![note; times]);
            assert!(heard.iter().all(|item| at(spot_of(item), spot)));
        }
    }
}

#[tokio::test]
async fn map_stories_are_a_reading_of_the_same() {
    let (ctx, aoi, ren, kai, spot) = three().await;
    let stranger = ctx.app.user("stranger").await;
    ctx.ghost(&aoi, &[&kai], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.note(&aoi).await;
    let reels = async |viewer: &TestUser| {
        let response: ListMapStoriesResponse = ctx
            .app
            .call("tokuly.feed.v1.MapStoryService/ListMapStories", Some(viewer), &ListMapStoriesRequest::default())
            .await
            .unwrap();
        response.reels
    };
    for friend in [&ren, &kai] {
        let seen = reels(friend).await;
        assert_eq!(seen.len(), 1);
        assert!(at(point(seen[0].latest_location.as_option()), spot));
    }
    assert!(reels(&stranger).await.is_empty());
}
