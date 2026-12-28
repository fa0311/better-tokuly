//! Migration 1108: what a person saved is in one place, with nothing lost and
//! nothing twice, whichever of the four places it was in. The tables that go
//! are made again as their own migrations made them.
use serde_json::{Value, json};
use sqlx::PgConnection;
use tokuly_core::events::Event;
use tokuly_proto::{common::SubjectType, media::AssetPurpose};
use tokuly_testkit::{Takedown, TestUser};
use uuid::Uuid;

use crate::wheres::{World, text, video};

const MIGRATION: &str = include_str!("../../../../migrations/1108_engagement_one_saved.sql");

/// The statement of a migration that begins with `start`.
fn statement(migration: &'static str, start: &str) -> &'static str {
    let from = migration.find(start).unwrap_or_else(|| panic!("no `{start}`"));
    let length = migration[from..].find("\n);").expect("its end") + 3;
    &migration[from..from + length]
}

/// The database as it was before.
async fn as_before(conn: &mut PgConnection) {
    let shorts = include_str!("../../../../migrations/1000_shorts.sql");
    let geo = include_str!("../../../../migrations/0300_geo.sql");
    let notes = include_str!("../../../../migrations/0700_notes.sql");
    for sql in [
        "ALTER TABLE bookmark_collections DROP COLUMN description, DROP COLUMN public, DROP COLUMN is_favorites,
             ADD COLUMN name_key text;
         UPDATE bookmark_collections SET name_key = name;
         ALTER TABLE bookmark_collections ALTER COLUMN name_key SET NOT NULL, ADD UNIQUE (user_id, name_key);
         ALTER TABLE notes ADD COLUMN clip_count bigint NOT NULL DEFAULT 0",
        statement(shorts, "CREATE TABLE short_saves ("),
        statement(geo, "CREATE TABLE geo_saved_places ("),
        statement(notes, "CREATE TABLE note_clips ("),
        statement(notes, "CREATE TABLE note_clip_items ("),
        include_str!("../../../../migrations/0733_notes_clip_counts_kept.sql"),
    ] {
        sqlx::raw_sql(sql).execute(&mut *conn).await.unwrap();
    }
}

/// `STAYS` are a short, a place and a note; `GONE` a short and a note that are taken down.
const SAVED: &str = "
    -- Saved from the feed, a day after it was saved from the map; and by somebody who saved nothing else.
    INSERT INTO short_saves VALUES (NEAR, STAYS_SHORT, now() + interval '1 day'), (FAR, STAYS_SHORT, now() - interval '2 days');
    INSERT INTO geo_saved_places VALUES (NEAR, STAYS_PLACE, now() - interval '3 days');
    INSERT INTO note_clips (id, owner_id, name, description, public) VALUES
        (CLIP, NEAR, 'いいね', '見てほしい', true), (SAME_NAME, NEAR, 'いいね', '', false), (EMPTY, FAR, 'あとで', '', true);
    INSERT INTO note_clip_items (clip_id, note_id, added_at) VALUES
        (CLIP, STAYS_NOTE, now() - interval '4 days'), (SAME_NAME, STAYS_NOTE, now() - interval '5 days');
    INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data) VALUES
        (GONE_SHORT_ACTION, 'shorts', 1, 'short_saves', '1', false,
         jsonb_build_object('user_id', NEAR, 'short_id', GONE_SHORT, 'created_at', now())),
        (GONE_SHORT_ACTION, 'shorts', 1, 'short_saves', '2', false,
         jsonb_build_object('user_id', FAR, 'short_id', GONE_SHORT, 'created_at', now())),
        (GONE_NOTE_ACTION, 'notes', 1, 'note_clip_items', '1', false,
         jsonb_build_object('clip_id', CLIP, 'note_id', GONE_NOTE, 'added_at', now(), 'id', uuidv7(), 'owner_id', NEAR, 'open', true));
";

const KINDS: [(&str, SubjectType); 3] = [
    ("SHORT", SubjectType::SUBJECT_TYPE_SHORT),
    ("PLACE", SubjectType::SUBJECT_TYPE_PLACE),
    ("NOTE", SubjectType::SUBJECT_TYPE_NOTE),
];

/// Which of [`KINDS`] come back when a takedown is reversed.
const RESTORED: [usize; 2] = [0, 2];

impl World {
    /// A short, a place and a note of the author's, in the order of [`KINDS`].
    async fn three(&self) -> [String; 3] {
        let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let channel =
            self.post("video.v1.ChannelService/CreateChannel", json!({ "handle": handle, "name": "散歩" })).await;
        let short = json!({
            "channelId": channel["channel"]["summary"]["id"],
            "assetId": video(self, AssetPurpose::ASSET_PURPOSE_SHORT).await,
            "visibility": "VISIBILITY_PUBLIC",
        });
        let short = self.post("shorts.v1.ShortService/CreateShort", short).await;
        let place = json!({
            "name": "公園", "label": "PLACE_LABEL_CUSTOM", "center": { "lat": 35.0, "lng": 139.0 },
            "radiusMeters": 80, "visibility": "VISIBILITY_PUBLIC",
        });
        let place = self.post("geo.v1.PlaceService/CreatePlace", place).await;
        let note = self.post("notes.v1.NoteService/CreateNote", json!({ "text": "いい天気" })).await;
        [text(&short["short"]["id"]), text(&place["place"]["id"]), text(&note["note"]["id"])]
    }

    /// `user`'s collections in their order: the kind, the name, what it says it holds, and what it holds.
    async fn kept(&self, user: &TestUser) -> Vec<(String, String, i64, Vec<String>)> {
        let listed = self.call(user, "engagement.v1.BookmarkService/ListCollections", json!({})).await;
        let mut kept = Vec::new();
        for collection in listed["collections"].as_array().unwrap() {
            let request = json!({ "collectionId": collection["id"] });
            let held = self.call(user, "engagement.v1.BookmarkService/ListBookmarks", request).await;
            let held = held["bookmarks"].as_array().cloned().unwrap_or_default();
            assert!(held.iter().all(|one| one["subject"]["available"] == true), "{held:?}");
            let kind = text(&collection["kind"]).replace("COLLECTION_KIND_", "");
            let count = collection["itemCount"].as_i64().unwrap_or_default();
            let ids = held.iter().map(|one| text(&one["subject"]["subject"]["id"])).collect();
            kept.push((kind, text(&collection["name"]), count, ids));
        }
        kept
    }

    async fn saves_of(&self, user: &TestUser, kind: SubjectType, id: &str) -> i64 {
        use tokuly_proto::buffa::Enumeration as _;
        let request = json!({ "subjects": [{ "type": kind.proto_name(), "id": id }] });
        let told = self.call(user, "engagement.v1.EngagementService/BatchGetEngagement", request).await;
        let count = &told["engagements"][0]["bookmarkCount"];
        count.as_str().map_or_else(|| count.as_i64().unwrap_or_default(), |count| count.parse().unwrap())
    }

    async fn tell(&self, topic: &str, data: &Value) {
        let event = Event {
            id: Uuid::now_v7(),
            topic: topic.to_owned(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: data.clone(),
        };
        self.shorts.handle_event(event.clone()).await.unwrap();
        self.geo.handle_event(&event).await.unwrap();
        self.notes.handle_event(event.clone()).await.unwrap();
        self.engagement.handle_event(event).await.unwrap();
    }
}

#[tokio::test]
async fn what_was_saved_anywhere_is_in_one_place() {
    let world = World::start().await;
    let (near, far) = (&world.near, &world.far);
    let (stays, gone) = (world.three().await, world.three().await);
    // What was in the bookmarks: the short that is in the other list as well, one collection, and what is taken down.
    let save = "engagement.v1.BookmarkService/AddBookmark";
    let mine = json!({ "name": "いいね" });
    let mine = world.call(near, "engagement.v1.BookmarkService/CreateCollection", mine).await;
    let short = json!({ "type": "SUBJECT_TYPE_SHORT", "id": stays[0] });
    world.call(near, save, json!({ "subject": short, "collectionId": mine["collection"]["id"] })).await;
    world.call(near, save, json!({ "subject": { "type": "SUBJECT_TYPE_SHORT", "id": gone[0] } })).await;
    let mut takedowns: Vec<Takedown> = Vec::new();
    for at in RESTORED {
        takedowns.push(world.app.take_down(KINDS[at].1, &gone[at]).await);
        world.tell("admin.content.removed", &takedowns.last().unwrap().removed).await;
    }

    let mut conn = world.app.core.db.acquire().await.unwrap();
    as_before(&mut conn).await;
    let (clip, same_name, empty) = (Uuid::now_v7(), Uuid::now_v7(), Uuid::now_v7());
    let mut saved = SAVED.to_owned();
    for (at, (kind, _)) in KINDS.iter().enumerate() {
        if let Some(taken) = RESTORED.iter().position(|restored| *restored == at) {
            let action = format!("'{}'::uuid", takedowns[taken].action_id);
            saved = saved.replace(&format!("GONE_{kind}_ACTION"), &action);
        }
        saved = saved
            .replace(&format!("GONE_{kind}"), &format!("'{}'::uuid", gone[at]))
            .replace(&format!("STAYS_{kind}"), &format!("'{}'::uuid", stays[at]));
    }
    for (name, id) in [("NEAR", near.id), ("FAR", far.id), ("SAME_NAME", same_name), ("CLIP", clip), ("EMPTY", empty)] {
        saved = saved.replace(&format!("{name},"), &format!("'{id}'::uuid,"));
    }
    sqlx::raw_sql(sqlx::AssertSqlSafe(saved)).execute(&mut *conn).await.unwrap();
    // As `tokuly migrate` runs it: in one transaction.
    let mut tx = sqlx::Connection::begin(&mut *conn).await.unwrap();
    sqlx::raw_sql(MIGRATION).execute(&mut *tx).await.unwrap();
    tx.commit().await.unwrap();

    let [short, place, note] = &stays;
    let named = |kind: &str, name: &str, held: &[&String]| {
        (kind.to_owned(), name.to_owned(), held.len() as i64, held.iter().map(|id| (*id).clone()).collect::<Vec<_>>())
    };
    let own = |collections: Vec<(String, String, i64, Vec<String>)>| {
        let (mut shelves, mut own): (Vec<_>, Vec<_>) = collections.into_iter().partition(|one| one.0 != "OWN");
        own.sort();
        shelves.append(&mut own);
        shelves
    };
    let sorted = |mut collections: Vec<(String, String, i64, Vec<String>)>| {
        collections[2..].sort();
        collections
    };
    // The short is there once, as of the later time: before the place and the note.
    assert_eq!(
        own(world.kept(near).await),
        sorted(vec![
            named("SAVED", "saved", &[short, place, note]),
            named("FAVORITES", "favorites", &[place]),
            named("OWN", "いいね", &[short]),
            named("OWN", "いいね", &[note]),
            named("OWN", "いいね", &[note]),
        ])
    );
    assert_eq!(
        own(world.kept(far).await),
        [named("SAVED", "saved", &[short]), named("FAVORITES", "favorites", &[]), named("OWN", "あとで", &[])]
    );
    for ((_, kind), (id, saves)) in KINDS.iter().zip(stays.iter().zip([2, 1, 1])) {
        assert_eq!(world.saves_of(near, *kind, id).await, saves, "{kind:?}");
    }
    let save_count = async |id: &str| {
        sqlx::query_scalar::<_, i64>("SELECT save_count::bigint FROM shorts WHERE id = $1::uuid")
            .bind(id)
            .fetch_one(&world.app.core.db)
            .await
            .unwrap()
    };
    assert_eq!(save_count(short).await, 2);

    // A clip keeps its address, and is there for whoever it was there for.
    let of = |id: Uuid| json!({ "collectionId": id });
    let get = "engagement.v1.BookmarkService/GetCollection";
    let shown = world.call(far, get, of(clip)).await;
    assert_eq!(
        (&shown["collection"]["description"], &shown["collection"]["itemCount"]),
        (&json!("見てほしい"), &json!(1))
    );
    let refused = world.app.call::<_, Value>(&format!("tokuly.{get}"), Some(far), &of(same_name)).await.unwrap_err();
    assert_eq!(refused.reason, "COLLECTION_NOT_FOUND");

    // What is taken down comes back with who had saved it, and where.
    for takedown in &takedowns {
        world.app.reverse_takedown(takedown).await;
        world.tell("admin.content.restored", &takedown.restored).await;
    }
    let [gone_short, _, gone_note] = &gone;
    let held = |kept: &[(String, String, i64, Vec<String>)], at: usize| {
        let mut held = kept[at].3.clone();
        assert_eq!(kept[at].2, held.len() as i64);
        held.sort();
        held
    };
    let all = |ids: &[&String]| {
        let mut ids: Vec<String> = ids.iter().map(|id| (*id).clone()).collect();
        ids.sort();
        ids
    };
    let (nears, fars) = (world.kept(near).await, world.kept(far).await);
    assert_eq!(held(&nears, 0), all(&[short, place, note, gone_short, gone_note]));
    assert_eq!(held(&nears, 1), all(&[place]));
    assert_eq!(world.call(near, get, of(clip)).await["collection"]["itemCount"], 2);
    assert_eq!(held(&fars, 0), all(&[short, gone_short]));
    for (at, saves) in RESTORED.into_iter().zip([2, 1]) {
        assert_eq!(world.saves_of(near, KINDS[at].1, &gone[at]).await, saves, "{:?} that came back", KINDS[at].1);
    }
    assert_eq!(save_count(gone_short).await, 2);

    let left: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM pg_class WHERE relname IN ('short_saves', 'geo_saved_places', 'note_clips', 'note_clip_items')",
    )
    .fetch_one(&world.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}
