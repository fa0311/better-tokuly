//! Migration 2321: what waits in the outbox, or as a push, leads to the pages
//! there are. What the domains say today is the measure of both halves. Left as it is, nothing
//! of it may change, although a channel here has the handle of a community; and
//! said as it was before the pages moved, it has to become the same again.
//! (Alone with its database: it goes over every event in it.)
use std::collections::BTreeSet;

use serde_json::{Value, json};
use sqlx::AssertSqlSafe;
use tokuly_notify::{Notify, NotifyConfig};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::wheres::{World, text};

const PUSH: &str = "notify.push";
const MIGRATION: &str = include_str!("../../../../migrations/2321_community_waiting_events_lead_to_pages.sql");

/// Where each event says its address, and a push.
const ADDRESSES: [(&str, &str); 5] = [
    (PUSH, "/path"),
    ("notify.requested", "/path"),
    ("activity.recorded", "/path"),
    ("search.changed", "/doc/path"),
    ("engagement.report.created", "/subject_path"),
];

async fn waiting(world: &World) -> Vec<(Uuid, String, Value)> {
    world.app.events("").await.into_iter().map(|event| (event.id, event.topic, event.data)).collect()
}

/// The pushes that wait as jobs, by their own ID.
async fn pushes(world: &World) -> Vec<(Uuid, String, Value)> {
    let waiting: Vec<Value> = sqlx::query_scalar(
        "SELECT j.payload::jsonb FROM graphile_worker._private_jobs j
         JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE t.identifier LIKE 'notify.push%' ORDER BY j.id",
    )
    .fetch_all(&world.app.core.db)
    .await
    .unwrap();
    waiting.into_iter().map(|job| (text(&job["id"]).parse().unwrap(), PUSH.to_owned(), job)).collect()
}

/// Notify hears of everything, and queues the pushes of it. Everybody has a
/// phone to push to (no job runs here).
async fn queue_pushes(world: &World) {
    sqlx::query(
        "INSERT INTO push_devices (user_id, session_id, channel, token, token_hash)
         SELECT DISTINCT ON (user_id) user_id, id, 2, 'token', sha256(id::text::bytea) FROM sessions",
    )
    .execute(&world.app.core.db)
    .await
    .unwrap();
    let app = &world.app;
    let notify = Notify::new(app.core.clone(), app.identity.clone(), NotifyConfig::default()).expect("notify");
    for event in app.events("notify.requested").await {
        notify.handle_event(event).await.expect("notify takes it");
    }
}

/// As often as it likes: what it wrote is nothing it would write again.
async fn migrate(world: &World) {
    for _ in 0..2 {
        sqlx::raw_sql(AssertSqlSafe(MIGRATION)).execute(&world.app.core.db).await.unwrap();
    }
}

/// The address `path` had before the pages moved, and which of the moves it is.
fn before(path: &str, handles: &[&str]) -> Option<(String, &'static str)> {
    for handle in handles {
        if let Some(rest) = path.strip_prefix(&format!("/g/{handle}")) {
            let (rest, page) = match rest {
                "" => ("", "community"),
                "/manage/requests" => ("/requests", "requests"),
                "/manage/queue" => ("/review", "review"),
                "/manage/log" => ("/log", "log"),
                thread if thread.starts_with("/t/") => (thread, "thread"),
                _ => continue,
            };
            return Some((format!("/c/{handle}{rest}"), page));
        }
        if let Some(rest) = path.strip_prefix(&format!("/c/{handle}")) {
            return Some((format!("/channel/{handle}{rest}"), "channel"));
        }
    }
    let plan = path.strip_prefix("/plans/")?;
    Some((format!("/c/{}/events/{plan}", handles[0]), "event"))
}

#[tokio::test]
async fn what_waits_leads_to_the_pages_there_are() {
    let world = World::start().await;
    let world = &world;
    let say = async |user: &TestUser, path: &str, request: Value| world.call(user, path, request).await;
    let (author, near, far) = (&world.author, &world.near, &world.far);

    // A community and a channel of one handle, and a community one asks to join.
    let handle = format!("one_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
    let asked = format!("{handle}_r");
    let mut communities = Vec::new();
    for (handle, visibility) in [(&handle, "COMMUNITY_VISIBILITY_PUBLIC"), (&asked, "COMMUNITY_VISIBILITY_RESTRICTED")]
    {
        let new = json!({
            "handle": handle, "name": "写真部", "category": "COMMUNITY_CATEGORY_CLUB", "visibility": visibility,
        });
        let made = say(author, "community.v1.CommunityService/CreateCommunity", new).await;
        communities.push(text(&made["community"]["id"]));
        let join = json!({ "communityId": communities.last() });
        say(near, "community.v1.CommunityService/JoinCommunity", join).await;
    }
    let forum = json!({ "communityId": communities[0], "name": "forum" });
    let forum = say(author, "community.v1.CommunityBoardService/CreateChannel", forum).await;
    let thread = json!({ "channelId": forum["channel"]["id"], "title": "写真", "body": "見て" });
    let thread = say(author, "community.v1.CommunityBoardService/CreateThread", thread).await;
    let thread = text(&thread["thread"]["id"]);
    let reply = json!({ "threadId": thread, "body": "いいね" });
    say(near, "community.v1.CommunityBoardService/CreateReply", reply).await;
    let channel = json!({ "handle": handle, "name": "散歩" });
    let channel = say(author, "video.v1.ChannelService/CreateChannel", channel).await;
    let channel = text(&channel["channel"]["summary"]["id"]);
    say(near, "video.v1.ChannelService/Subscribe", json!({ "channelId": channel })).await;
    let plan = world.plan(&[], json!({ "communityId": communities[0] })).await;
    let like = json!({
        "subject": { "type": "SUBJECT_TYPE_PLAN", "id": plan }, "reaction": { "kind": "REACTION_KIND_LIKE" },
    });
    say(near, "engagement.v1.ReactionService/SetReaction", like).await;
    let comment = json!({ "subject": { "type": "SUBJECT_TYPE_PLAN", "id": plan }, "text": "行きたい" });
    say(near, "engagement.v1.CommentService/CreateComment", comment).await;
    world.checks_in(near, &plan).await;
    for (kind, id) in
        [("COMMUNITY", &communities[0]), ("COMMUNITY_THREAD", &thread), ("CHANNEL", &channel), ("PLAN", &plan)]
    {
        let report = json!({
            "subject": { "type": format!("SUBJECT_TYPE_{kind}"), "id": id }, "category": "REPORT_CATEGORY_SPAM",
        });
        say(far, "engagement.v1.ReportService/CreateReport", report).await;
    }

    queue_pushes(world).await;

    let everything = async || [waiting(world).await, pushes(world).await].concat();
    let today = everything().await;
    migrate(world).await;
    assert_eq!(everything().await, today, "what is said today stays");

    let mut shapes = BTreeSet::new();
    for (id, topic, data) in &today {
        let Some((_, field)) = ADDRESSES.iter().find(|(of, _)| of == topic) else { continue };
        let Some(path) = data.pointer(field).and_then(Value::as_str) else { continue };
        let Some((old, page)) = before(path, &[&asked, &handle]) else { continue };
        let mut data = data.clone();
        *data.pointer_mut(field).unwrap() = json!(old);
        if page == "event" {
            // An event was a kind of thing of its own, and its ID was said as one.
            if let Some(kind) = data.pointer_mut("/subject/0") {
                *kind = json!(24);
            }
            if data.get("subject_type").is_some() {
                // (2318 did this one.)
                assert_eq!(data["subject_type"], 19);
            }
            if let Some(said) = data.get_mut("data").and_then(Value::as_object_mut)
                && let Some(plan) = said.remove("plan_id")
            {
                said.insert("event_id".into(), plan);
            }
            if let Some(key) = data["collapse_key"].as_str().map(|key| key.replace(":19:", ":24:")) {
                data["collapse_key"] = json!(key);
            }
        }
        let say_it = if topic == PUSH {
            "UPDATE graphile_worker._private_jobs SET payload = $2::jsonb::json WHERE payload ->> 'id' = $1::text"
        } else {
            "UPDATE outbox SET data = $2 WHERE id = $1"
        };
        sqlx::query(say_it).bind(id).bind(data).execute(&world.app.core.db).await.unwrap();
        shapes.insert(format!("{topic} {page}"));
    }
    let expected = [
        "activity.recorded community",
        "activity.recorded event",
        "engagement.report.created channel",
        "engagement.report.created community",
        "engagement.report.created event",
        "engagement.report.created thread",
        "notify.push channel",
        "notify.push event",
        "notify.push requests",
        "notify.push thread",
        "notify.requested channel",
        "notify.requested event",
        "notify.requested requests",
        "notify.requested thread",
        "search.changed channel",
        "search.changed community",
        "search.changed thread",
    ];
    assert_eq!(shapes.iter().map(String::as_str).collect::<Vec<_>>(), expected);

    migrate(world).await;
    assert_eq!(everything().await, today, "what was said before the pages moved says the same as today");
}
