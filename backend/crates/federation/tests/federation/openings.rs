//! A note goes to other servers when it becomes everyone's, whenever that is, once.
use std::collections::HashSet;

use rand::{RngExt, SeedableRng, rngs::StdRng};
use serde_json::{Value, json};
use tokuly_core::prelude::*;
use tokuly_federation::delivery::Outcome;
use tokuly_testkit::TestUser;

use crate::common::*;

/// What happens to notes, as this domain hears of it.
const TOPICS: [&str; 5] = [
    "notes.note.created",
    "notes.note.visibility_changed",
    "notes.note.edited",
    "subject.restricted",
    "subject.unrestricted",
];

/// One account with a follower on `remote`, and the events of its notes this domain was told of.
struct Scene {
    ctx: Ctx,
    yui: TestUser,
    remote: Remote,
    notes: Vec<Uuid>,
    heard: HashSet<Uuid>,
}

impl Scene {
    async fn start() -> Self {
        Self::on(start().await).await
    }

    async fn on(ctx: Ctx) -> Self {
        let remote = Remote::start().await;
        let yui = ctx.federating("yui").await;
        follower(&ctx, &yui, &remote, "alice").await;
        Self { ctx, yui, remote, notes: Vec::new(), heard: HashSet::new() }
    }

    async fn write(&mut self, more: Value) -> Uuid {
        let mut note = json!({ "text": "海にいった", "visibility": "VISIBILITY_PUBLIC" });
        note.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let written = self.ctx.notes("CreateNote", &self.yui, note).await;
        let id = written["note"]["id"].as_str().unwrap().parse().unwrap();
        self.notes.push(id);
        id
    }

    async fn show(&self, note: Uuid, visibility: &str) {
        self.ctx.notes("SetNoteVisibility", &self.yui, json!({ "noteId": note, "visibility": visibility })).await;
    }

    async fn mark(&self, note: Uuid, adults_only: bool) {
        let edit = json!({ "noteId": note, "text": "山にいった", "adultsOnly": adults_only });
        self.ctx.notes("EditNote", &self.yui, edit).await;
    }

    async fn lock(&self, locked: bool) {
        let settings = json!({ "settings": { "locked": locked } });
        let method = "tokuly.social.v1.FollowService/UpdateFollowSettings";
        let _: Value = self.ctx.app.call(method, Some(&self.yui), &settings).await.unwrap();
        self.ctx.notes_domain.sync_author(self.yui.id).await.unwrap();
    }

    async fn turn(&self, enabled: bool) {
        self.ctx.rpc("UpdateFederationSettings", Some(&self.yui), json!({ "enabled": enabled })).await.unwrap();
        self.ctx.deliver_all(&self.yui).await;
        if enabled {
            follower(&self.ctx, &self.yui, &self.remote, "alice").await;
        }
    }

    /// The events of its notes nobody told this domain of yet, in their order.
    async fn news(&mut self) -> Vec<tokuly_core::events::Event> {
        let mut news = Vec::new();
        for event in self.ctx.app.events("").await {
            let about = ["note_id", "subject_id"].iter().find_map(|name| event.data[*name].as_str()?.parse().ok());
            let is_ours = about.is_some_and(|note: Uuid| self.notes.contains(&note));
            if TOPICS.contains(&event.topic.as_str()) && is_ours && self.heard.insert(event.id) {
                news.push(event);
            }
        }
        news
    }

    /// Tells this domain what happened, each event twice, and sends what is due; the kinds.
    async fn hear(&mut self) -> Vec<String> {
        for event in self.news().await {
            for _ in 0..2 {
                self.ctx.fed.on_note_event(&event).await.unwrap();
            }
        }
        self.sent().await
    }

    async fn sent(&self) -> Vec<String> {
        let mut kinds = Vec::new();
        while !self.ctx.pending(&self.yui).await.is_empty() {
            self.ctx.time_passes(&self.yui).await;
            kinds.extend(self.ctx.deliver_all(&self.yui).await);
        }
        kinds
    }

    /// What the other server was told of `note`, whichever publication: the kinds.
    fn told(&self, note: Uuid) -> Vec<String> {
        self.told_of(note).into_iter().map(|(_, kind)| kind).collect()
    }

    /// The same, with the object it was told of.
    fn told_of(&self, note: Uuid) -> Vec<(String, String)> {
        let first = format!("{HERE}/ap/notes/{note}");
        let text = |value: &Value| value.as_str().unwrap_or_default().to_owned();
        let told = self.remote.activities().into_iter().map(|a| (text(&a["object"]["id"]), text(&a["type"])));
        told.filter(|(id, _)| id.starts_with(&first)).collect()
    }
}

#[tokio::test]
async fn a_note_made_public_later_goes_out_once_as_it_reads_then() {
    let mut scene = Scene::start().await;
    for before in ["VISIBILITY_FRIENDS", "VISIBILITY_FOLLOWERS", "VISIBILITY_PRIVATE"] {
        let note = scene.write(json!({ "visibility": before })).await;
        assert!(scene.hear().await.is_empty(), "{before}");
        scene.ctx.notes("EditNote", &scene.yui, json!({ "noteId": note, "text": "川にいった" })).await;
        assert!(scene.hear().await.is_empty(), "an edit opens nothing");
        sqlx::query("UPDATE notes SET created_at = created_at - interval '1 minute' WHERE id = $1")
            .bind(note)
            .execute(&scene.ctx.app.core.db)
            .await
            .unwrap();
        sqlx::query("UPDATE federation_accounts SET enabled_since = now() - interval '1 day' WHERE user_id = $1")
            .bind(scene.yui.id)
            .execute(&scene.ctx.app.core.db)
            .await
            .unwrap();
        scene.show(note, "VISIBILITY_PUBLIC").await;
        assert_eq!(scene.hear().await, ["create"]);
        assert_eq!(scene.told(note), ["Create"]);
        let create = scene.remote.last_of("Create");
        assert_eq!(create["object"]["content"], "<p>川にいった</p>");
        // When it was posted, not when it was opened.
        assert_eq!(create["published"], create["object"]["published"]);
        let published: Time = create["published"].as_str().unwrap().parse().unwrap();
        assert!(published < chrono::Utc::now() - chrono::Duration::seconds(55), "{published}");
        // It stands from now on like any other.
        scene.show(note, "VISIBILITY_FRIENDS").await;
        assert_eq!(scene.hear().await, ["delete"]);
        scene.show(note, "VISIBILITY_PUBLIC").await;
        assert_eq!(scene.hear().await, ["create"]);
    }
}

#[tokio::test]
async fn a_note_whose_mark_for_adults_comes_off_goes_out() {
    let mut scene = Scene::start().await;
    let note = scene.write(json!({ "adultsOnly": true })).await;
    assert!(scene.hear().await.is_empty());
    scene.mark(note, false).await;
    // The edit and the mark are two events of two keys: they come in either order.
    let mut news = scene.news().await;
    news.sort_by_key(|event| event.topic != "notes.note.edited");
    assert_eq!(news.len(), 2);
    for event in &news {
        scene.ctx.fed.on_note_event(event).await.unwrap();
    }
    assert_eq!(scene.sent().await, ["create"]);
    assert_eq!(scene.remote.last_of("Create")["object"]["content"], "<p>山にいった</p>");
    // Marked for adults and for friends: the mark alone opens nothing.
    let other = scene.write(json!({ "adultsOnly": true, "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.mark(other, false).await;
    assert!(scene.hear().await.is_empty());
    scene.show(other, "VISIBILITY_PUBLIC").await;
    assert_eq!(scene.hear().await, ["create"]);
}

/// An unlock opens every public note at once. Only what other servers had goes out again.
#[tokio::test]
async fn an_unlock_sends_only_what_was_out_before() {
    let mut scene = Scene::start().await;
    let out = scene.write(json!({})).await;
    assert_eq!(scene.hear().await, ["create"]);
    scene.lock(true).await;
    assert_eq!(scene.hear().await, ["delete"]);
    let quiet = scene.write(json!({})).await;
    let opened_behind_the_lock = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.hear().await;
    scene.show(opened_behind_the_lock, "VISIBILITY_PUBLIC").await;
    assert!(scene.hear().await.is_empty());
    scene.lock(false).await;
    assert_eq!(scene.hear().await, ["create"]);
    assert_eq!(scene.told(out), ["Create", "Delete", "Create"]);
    // An edit is no change of who may see it.
    scene.ctx.notes("EditNote", &scene.yui, json!({ "noteId": quiet, "text": "川にいった" })).await;
    assert!(scene.hear().await.is_empty());
    // Its author touches one of them.
    for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_PUBLIC"] {
        scene.show(quiet, visibility).await;
    }
    assert_eq!(scene.hear().await, ["create"]);
    assert_eq!(scene.told(quiet), ["Create"]);
    assert!(scene.told(opened_behind_the_lock).is_empty());
}

/// An event from before it said what it comes from: as an unlock, which sends nothing new.
#[tokio::test]
async fn an_event_that_does_not_say_what_it_comes_from_sends_nothing_new() {
    let mut scene = Scene::start().await;
    let note = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.hear().await;
    scene.show(note, "VISIBILITY_PUBLIC").await;
    for mut event in scene.news().await {
        event.data.as_object_mut().unwrap().remove("by_lock").expect("it says so");
        scene.ctx.fed.on_note_event(&event).await.unwrap();
    }
    assert!(scene.sent().await.is_empty());
}

#[tokio::test]
async fn a_note_from_before_the_opt_in_is_never_sent() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.member("yui").await;
    let mut scene = Scene { ctx, yui, remote, notes: Vec::new(), heard: HashSet::new() };
    let before = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.turn(true).await;
    scene.sent().await;
    let since = scene.write(json!({})).await;
    let quiet = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.show(before, "VISIBILITY_PUBLIC").await;
    assert_eq!(scene.hear().await, ["create"]);
    assert_eq!((scene.told(before).len(), scene.told(since)), (0, vec!["Create".to_owned()]));
    // Off and on again: what went with the account does not come back, whatever happens to it.
    scene.turn(false).await;
    let while_off = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.turn(true).await;
    scene.sent().await;
    for note in [since, quiet, while_off] {
        for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_PUBLIC"] {
            scene.show(note, visibility).await;
        }
    }
    scene.lock(true).await;
    scene.lock(false).await;
    assert!(scene.hear().await.is_empty());
    // One that waited for its video all the while, as its job does.
    scene.ctx.fed.note_posted(while_off, scene.yui.id).await.unwrap();
    assert!(scene.sent().await.is_empty());
    assert_eq!(scene.told(since), ["Create"]);
    scene.write(json!({})).await;
    assert_eq!(scene.hear().await, ["create"]);
}

#[tokio::test]
async fn a_note_opened_after_the_account_moved_is_not_sent() {
    let mut scene = Scene::start().await;
    let new = Remote::start().await;
    let marked = scene.write(json!({ "adultsOnly": true })).await;
    let out = scene.write(json!({})).await;
    let on_its_way = scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await;
    scene.show(on_its_way, "VISIBILITY_PUBLIC").await;
    let mut news = scene.news().await;
    let last = news.pop().unwrap();
    for event in &news {
        if event.data["note_id"] != json!(on_its_way) {
            scene.ctx.fed.on_note_event(event).await.unwrap();
        }
    }
    assert_eq!(scene.sent().await, ["create"]);
    new.alias("yui", &scene.ctx.actor_url(&scene.yui).await);
    let to = json!({ "account": new.actor("yui") });
    scene.ctx.rpc("MoveAccount", Some(&scene.yui), to).await.unwrap();
    scene.sent().await;
    // Opened before the move, heard of after it: that one goes.
    scene.ctx.fed.on_note_event(&last).await.unwrap();
    assert_eq!(scene.sent().await, ["create"]);
    assert_eq!(scene.told(on_its_way), ["Create"]);
    // One that is there comes back; one that is not stays away.
    scene.mark(out, true).await;
    assert_eq!(scene.hear().await, ["delete"]);
    for note in [out, marked] {
        scene.mark(note, false).await;
    }
    scene.hear().await;
    assert_eq!(scene.told(out)[..3], ["Create", "Delete", "Create"]);
    assert!(scene.told(marked).is_empty());
    // It lives here again.
    scene.ctx.rpc("UndoAccountMove", Some(&scene.yui), json!({})).await.unwrap();
    scene.sent().await;
    for adults_only in [true, false] {
        scene.mark(marked, adults_only).await;
    }
    scene.hear().await;
    assert_eq!(scene.told(marked)[0], "Create");
}

/// Opened while its author is suspended (a moderator takes the mark off): it waits like a new one.
#[tokio::test]
async fn a_note_opened_during_a_suspension_goes_out_after_it() {
    let mut scene = Scene::start().await;
    let note = scene.write(json!({ "adultsOnly": true })).await;
    scene.hear().await;
    scene.mark(note, false).await;
    scene.ctx.set_banned(&scene.yui, true).await;
    scene.ctx.account_event(&scene.yui, "banned").await;
    assert_eq!(scene.hear().await, ["update_actor"]);
    scene.ctx.set_banned(&scene.yui, false).await;
    scene.ctx.notes_domain.sync_author(scene.yui.id).await.unwrap();
    scene.ctx.account_event(&scene.yui, "unbanned").await;
    assert_eq!(scene.sent().await, ["update_actor"]);
    let publication: Value = sqlx::query_scalar(
        "SELECT payload -> 'publication' FROM graphile_worker._private_jobs WHERE key = 'federation.publish_note:' || $1::text",
    )
    .bind(note)
    .fetch_one(&scene.ctx.app.core.db)
    .await
    .unwrap();
    assert!(publication["whole"]["changed"]["at"].is_string(), "{publication}");
    // As its job does.
    scene.ctx.fed.note_reach_changed(note, scene.yui.id, changed()).await.unwrap();
    assert_eq!(scene.sent().await, ["create"]);
}

/// What waits is decided from the note as it is when the wait ends, not as it was when it was opened.
#[tokio::test]
async fn what_waited_and_is_not_everyones_any_more_is_not_sent() {
    let mut scene = Scene::start().await;
    let db = scene.ctx.app.core.db.clone();
    let mut opened = Vec::new();
    for _ in 0..4 {
        opened.push(scene.write(json!({ "visibility": "VISIBILITY_FRIENDS" })).await);
    }
    scene.hear().await;
    for &note in &opened {
        scene.show(note, "VISIBILITY_PUBLIC").await;
    }
    scene.ctx.set_banned(&scene.yui, true).await;
    scene.ctx.account_event(&scene.yui, "banned").await;
    assert_eq!(scene.hear().await, ["update_actor"]);
    let held = "SELECT count(*) FROM federation_held_notes WHERE author_id = $1";
    let waiting: i64 = sqlx::query_scalar(held).bind(scene.yui.id).fetch_one(&db).await.unwrap();
    assert_eq!(waiting, 4);
    // Nobody tells this domain of what happens to the first three: the wait alone has to find it.
    let [narrowed, marked, gone, kept] = opened[..] else { panic!("four notes") };
    for (note, sql) in [
        (narrowed, "UPDATE notes SET visibility = 4, listed = false WHERE id = $1"),
        (marked, "UPDATE notes SET adults_only = true WHERE id = $1"),
        (gone, "DELETE FROM notes WHERE id = $1"),
    ] {
        sqlx::query(sql).bind(note).execute(&db).await.unwrap();
    }
    scene.ctx.set_banned(&scene.yui, false).await;
    scene.ctx.notes_domain.sync_author(scene.yui.id).await.unwrap();
    scene.ctx.account_event(&scene.yui, "unbanned").await;
    for &note in &opened {
        scene.ctx.fed.note_reach_changed(note, scene.yui.id, changed()).await.unwrap();
    }
    scene.sent().await;
    for note in [narrowed, marked, gone] {
        assert!(scene.told(note).is_empty());
    }
    assert_eq!(scene.told(kept), ["Create"]);
}

/// Turned off and on again before the farewell was taken: that server still has the notes from before.
#[tokio::test]
async fn a_server_that_missed_the_farewell_hears_what_becomes_of_the_notes_it_has() {
    let mut scene = Scene::start().await;
    let (gone, narrowed) = (scene.write(json!({})).await, scene.write(json!({})).await);
    assert_eq!(scene.hear().await, ["create", "create"]);
    for enabled in [false, true] {
        let settings = json!({ "enabled": enabled });
        scene.ctx.rpc("UpdateFederationSettings", Some(&scene.yui), settings).await.unwrap();
    }
    assert_eq!(scene.sent().await, ["update_actor"]);
    scene.ctx.notes("DeleteNote", &scene.yui, json!({ "noteId": gone })).await;
    scene.ctx.fed.note_deleted(gone, scene.yui.id).await.unwrap();
    scene.show(narrowed, "VISIBILITY_FRIENDS").await;
    scene.hear().await;
    for note in [gone, narrowed] {
        assert_eq!(scene.told(note).last().unwrap(), "Delete");
    }
}

/// Of two servers one took the farewell. The other hears of an edit and of the end of what it has, the first of nothing.
#[tokio::test]
async fn only_who_missed_the_farewell_hears_of_an_edit_of_a_note_from_before_it() {
    let mut scene = Scene::start().await;
    let other = Remote::start().await;
    follower(&scene.ctx, &scene.yui, &other, "carol").await;
    let note = scene.write(json!({})).await;
    let quiet = scene.write(json!({})).await;
    assert_eq!(scene.hear().await.len(), 4);
    let settings = async |enabled: bool| {
        let settings = json!({ "enabled": enabled });
        scene.ctx.rpc("UpdateFederationSettings", Some(&scene.yui), settings).await.unwrap();
    };
    // An edit from before is still to be tried again there.
    scene.ctx.all_is_worked_through(&scene.yui).await;
    scene.remote.away(true);
    edited(&scene.ctx, &scene.yui, note).await;
    settings(false).await;
    for (id, kind, inbox) in scene.ctx.pending(&scene.yui).await {
        if kind == "delete_actor" && inbox.contains(&other.host()) {
            assert_eq!(scene.ctx.fed.deliver(id).await.unwrap(), Some(Outcome::Delivered));
        }
    }
    settings(true).await;
    scene.remote.away(false);
    assert!(!scene.sent().await.contains(&"update".to_owned()));
    let took = other.received().len();
    follower(&scene.ctx, &scene.yui, &other, "carol").await;

    let edit = json!({ "noteId": note, "text": "川にいった" });
    scene.ctx.notes("EditNote", &scene.yui, edit).await;
    assert_eq!(scene.hear().await, ["update"]);
    let update = scene.remote.last_of("Update");
    assert!(update["object"]["content"].as_str().unwrap().contains("川にいった"));
    assert_eq!(scene.told(note), ["Create", "Update"]);
    scene.show(note, "VISIBILITY_FRIENDS").await;
    assert_eq!(scene.hear().await, ["delete"]);
    scene.ctx.notes("EditNote", &scene.yui, json!({ "noteId": note, "text": "海" })).await;
    scene.show(note, "VISIBILITY_PUBLIC").await;
    assert!(scene.hear().await.is_empty(), "gone there, it does not come back");

    // Deleted while federation is off once more, before that farewell was taken either.
    let settings = async |enabled: bool| {
        let settings = json!({ "enabled": enabled });
        scene.ctx.rpc("UpdateFederationSettings", Some(&scene.yui), settings).await.unwrap();
    };
    settings(false).await;
    scene.ctx.notes("DeleteNote", &scene.yui, json!({ "noteId": quiet })).await;
    scene.ctx.fed.note_deleted(quiet, scene.yui.id).await.unwrap();
    settings(true).await;
    scene.sent().await;
    assert_eq!(scene.told(quiet), ["Create", "Delete"]);
    let after: Vec<Value> = other.activities().split_off(took);
    assert!(
        after.iter().all(|activity| activity["object"]["type"] != "Note" && activity["type"] != "Delete"),
        "{after:?}"
    );
}

/// Somebody liked a note on a server it was not sent to, which then missed the farewell.
#[tokio::test]
async fn a_server_that_only_liked_a_note_hears_that_it_is_gone_after_a_farewell_it_missed() {
    let mut scene = Scene::start().await;
    let other = Remote::start().await;
    let note = scene.write(json!({})).await;
    scene.hear().await;
    let mut like = other.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
    like["id"] = json!(format!("{}/likes/{}", other.actor("bob"), Uuid::now_v7()));
    assert_eq!(scene.ctx.send(other.signed("bob", "/ap/inbox", &like)).await.status, 202);
    for enabled in [false, true] {
        let settings = json!({ "enabled": enabled });
        scene.ctx.rpc("UpdateFederationSettings", Some(&scene.yui), settings).await.unwrap();
    }
    scene.sent().await;
    assert_eq!(deleted(&scene.ctx, &scene.yui, note).await, ["delete", "delete"]);
    assert_eq!(other.last_of("Delete")["object"]["id"], format!("{HERE}/ap/notes/{note}"));
}

/// Narrowed, widened, marked, locked and edited in any order, heard of late and out of order: what the other server
/// has in the end is what is everyone's, and no note reaches it that only an unlock opened.
#[tokio::test]
async fn whatever_happens_to_notes_the_other_server_has_what_is_everyones() {
    let mut ctx = start().await;
    for seed in 0..4 {
        let mut rng = StdRng::seed_from_u64(seed);
        let mut scene = Scene::on(ctx).await;
        // Which notes other servers have, or would again after an unlock.
        let mut known: HashSet<Uuid> = HashSet::new();
        for n in 0..3 {
            let visibility = if n == 0 { "VISIBILITY_PUBLIC" } else { "VISIBILITY_FRIENDS" };
            scene.write(json!({ "visibility": visibility, "adultsOnly": n == 2 })).await;
        }
        let mut locked = false;
        for step in 0..24 {
            let note = scene.notes[rng.random_range(0..scene.notes.len())];
            match rng.random_range(0..10) {
                0..3 => scene.show(note, "VISIBILITY_PUBLIC").await,
                3..5 => scene.show(note, "VISIBILITY_FRIENDS").await,
                5..8 => scene.mark(note, rng.random_bool(0.4)).await,
                _ => {
                    locked = !locked;
                    scene.lock(locked).await;
                }
            }
            if rng.random_bool(0.4) && step < 23 {
                continue; // heard of later
            }
            let mut news = scene.news().await;
            if rng.random_bool(0.5) {
                news.reverse();
            }
            for event in &news {
                scene.ctx.fed.on_note_event(event).await.unwrap();
                let about = event.data["note_id"].as_str().or(event.data["subject_id"].as_str()).unwrap();
                let about: Uuid = about.parse().unwrap();
                let opens = event.topic != "notes.note.edited" && event.data["by_lock"] != true;
                if opens && scene.ctx.notes_domain.listed_note(about).await.unwrap().is_some() {
                    known.insert(about);
                }
            }
            if rng.random_bool(0.6) {
                scene.sent().await;
            }
        }
        scene.sent().await;
        for &note in &scene.notes {
            let is_everyones = scene.ctx.notes_domain.listed_note(note).await.unwrap().is_some();
            let told = scene.told_of(note);
            // Every publication is another object, created once and gone for good once it was withdrawn.
            let of_kind = |wanted: &str| -> Vec<&String> {
                told.iter().filter(|(_, kind)| kind == wanted).map(|(id, _)| id).collect()
            };
            let (created, gone) = (of_kind("Create"), of_kind("Delete"));
            assert_eq!(created.iter().collect::<HashSet<_>>().len(), created.len(), "seed {seed}: {told:?}");
            let has = created.iter().filter(|id| !gone.contains(*id)).count();
            assert_eq!(has, usize::from(is_everyones && known.contains(&note)), "seed {seed}, {note}: {told:?}");
        }
        ctx = scene.ctx;
    }
}

/// What waited when the server was brought up to date.
#[tokio::test]
async fn what_waits_is_carried_over() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let sql = include_str!("../../../../migrations/2642_federation_note_openings.sql");
    let remote = Remote::start().await;
    follower(&ctx, &yui, &remote, "alice").await;
    let db = &ctx.app.core.db;
    let (left, _) = published(&ctx, &yui).await;
    let (narrowed, _) = published(&ctx, &yui).await;
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": narrowed, "visibility": "VISIBILITY_FRIENDS" })).await;
    ctx.fed.note_reach_changed(narrowed, yui.id, changed()).await.unwrap();
    let mut like = remote.activity("alice", "Like", &json!(format!("{HERE}/ap/notes/{left}")));
    like["id"] = json!(format!("{}/likes/{}", remote.actor("alice"), Uuid::now_v7()));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &like)).await.status, 202);
    // Sent a third time under its one address; the second `Delete` was still to be given up.
    let (back, _) = published(&ctx, &yui).await;
    let mut tx = alone_with(
        db,
        "federation_notes, federation_note_inboxes, federation_interactions, federation_accounts, \
         federation_held_notes, federation_deliveries, federation_remote_actors, graphile_worker._private_jobs",
    )
    .await;
    sqlx::raw_sql(
        "ALTER TABLE federation_note_inboxes DROP COLUMN generation;
         ALTER TABLE federation_interactions DROP COLUMN generation",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::query("UPDATE federation_notes SET generation = 3 WHERE note_id = $1")
        .bind(back)
        .execute(&mut *tx)
        .await
        .unwrap();
    for (kind, generation, status) in
        [("create", 2, "delivered"), ("delete", 2, "retrying"), ("create", 3, "pending"), ("update", 3, "pending")]
    {
        sqlx::query(
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, note_id, generation, inbox, activity, status, batch)
             VALUES ($1, $2, $2 || $3::text, $4, $3, 'https://xn--y8j6b9ett.xn--w8j2f.com/inbox', '{}', $5, $4)",
        )
        .bind(yui.id)
        .bind(kind)
        .bind(generation)
        .bind(back)
        .bind(status)
        .execute(&mut *tx)
        .await
        .unwrap();
    }
    // As a farewell nobody took left it, and one whose own withdrawal is on its way.
    sqlx::query("UPDATE federation_notes SET state = 'withdrawn' WHERE note_id = $1")
        .bind(left)
        .execute(&mut *tx)
        .await
        .unwrap();
    let mut notes = Vec::new();
    for before in ["\"first\"", "\"again\"", "{\"edit\": {\"version\": 3}}"] {
        let note = Uuid::now_v7();
        sqlx::query("INSERT INTO federation_held_notes (note_id, author_id, publication) VALUES ($1, $2, $3::jsonb)")
            .bind(note)
            .bind(yui.id)
            .bind(before)
            .execute(&mut *tx)
            .await
            .unwrap();
        sqlx::query(
            "SELECT enqueue_jobs('federation.publish_note',
                 ARRAY[jsonb_build_object('note_id', $1::uuid, 'publication', $2::jsonb)],
                 ARRAY['federation.publish_note:' || $1::text], now() + interval '1 day', 12)",
        )
        .bind(note)
        .bind(before)
        .execute(&mut *tx)
        .await
        .unwrap();
        notes.push(note);
    }
    let kept = &sql[sql.find("UPDATE federation_held_notes").unwrap()..];
    sqlx::raw_sql(kept).execute(&mut *tx).await.unwrap();
    let states =
        [left, narrowed, back].map(|note| (note, "SELECT state, generation FROM federation_notes WHERE note_id = $1"));
    let mut found: Vec<(String, i32)> = Vec::new();
    for (note, sql) in states {
        found.push(sqlx::query_as(sql).bind(note).fetch_one(&mut *tx).await.unwrap());
    }
    assert_eq!(found, [("left".to_owned(), 1), ("withdrawn".to_owned(), 1), ("published".to_owned(), 1)]);
    let said: Vec<(String, i32, String)> = sqlx::query_as(
        "SELECT kind, generation, status FROM federation_deliveries WHERE note_id = $1 ORDER BY id OFFSET 1",
    )
    .bind(back)
    .fetch_all(&mut *tx)
    .await
    .unwrap();
    let said: Vec<_> =
        said.iter().map(|(kind, generation, status)| (kind.as_str(), *generation, status.as_str())).collect();
    assert_eq!(
        said,
        [("create", 0, "delivered"), ("delete", 1, "cancelled"), ("create", 1, "pending"), ("update", 1, "pending")]
    );
    for (note, after) in notes.iter().zip([
        json!({ "whole": "posted" }),
        json!({ "whole": "unlocked" }),
        json!({ "edit": { "version": 3 } }),
    ]) {
        let (held, queued): (Value, Value) = sqlx::query_as(
            "SELECT publication, (SELECT payload::jsonb -> 'publication' FROM graphile_worker._private_jobs
                                  WHERE key = 'federation.publish_note:' || $1::text)
             FROM federation_held_notes WHERE note_id = $1",
        )
        .bind(note)
        .fetch_one(&mut *tx)
        .await
        .unwrap();
        assert_eq!((held, queued), (after.clone(), after));
    }
}
