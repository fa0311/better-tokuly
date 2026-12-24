//! Migration 0422: what a takedown remembered about who shows an upload moves to the holders themselves, and what a
//! reversed one left wrong is put right. A module of its own: the migration changes the tables of the whole database.
use tokuly_core::{storage::Bucket, takedown::RESTORED_TOPIC};
use tokuly_media::{
    assets::{self, Audience, Shown},
    testing::ready_image,
};
use tokuly_proto::{common::SubjectType, media::AssetPurpose};
use uuid::Uuid;

use crate::support::*;

const OPEN: Shown = Shown::as_admitted(Audience::OPEN);

struct Old {
    h: Harness,
    owner: Uuid,
}

impl Old {
    async fn sql(&self, statement: &'static str, id: Uuid, text: &str) {
        sqlx::query(statement).bind(id).bind(text).execute(&self.h.app.core.db).await.unwrap();
    }

    /// A picture with a file at its public address.
    async fn photo(&self) -> (Uuid, String) {
        let core = &self.h.app.core;
        let photo = ready_image(core, self.owner, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE).await.unwrap();
        let key = core.storage.media_key(&photo.image().unwrap().url).unwrap().to_owned();
        core.storage.put(Bucket::Media, &key, "a picture", "image/webp").await.unwrap();
        (photo.id, key)
    }

    async fn show(&self, asset_id: Uuid, holder: &str, shown: Shown) {
        assets::attach(&self.h.app.core.db, asset_id, holder, shown).await.unwrap();
    }

    /// A takedown as the version before wrote it down.
    async fn taken_down(
        &self,
        kind: SubjectType,
        subject_id: Uuid,
        asset_id: Uuid,
        holder: &str,
        reversed: bool,
    ) -> Uuid {
        let action_id = Uuid::now_v7();
        let db = &self.h.app.core.db;
        sqlx::query(
            "INSERT INTO content_takedowns (action_id, subject_type, subject_id, restored_at)
             VALUES ($1, $2, $3, CASE WHEN $4 THEN now() END)",
        )
        .bind(action_id)
        .bind(kind as i32)
        .bind(subject_id)
        .bind(reversed)
        .execute(db)
        .await
        .unwrap();
        if !reversed {
            assets::keep(db, asset_id, &format!("admin:takedown:{action_id}")).await.unwrap();
            sqlx::query("INSERT INTO media_takedown_holders (action_id, asset_id, holder, open, unnamed) VALUES ($1, $2, $3, true, false)")
                .bind(action_id)
                .bind(asset_id)
                .bind(holder)
                .execute(db)
                .await
                .unwrap();
        }
        action_id
    }

    async fn withheld_by(&self, asset_id: Uuid, action_id: Uuid) {
        let sql = "UPDATE media_assets SET taken_down_by = $2::uuid, held_at = now() WHERE id = $1";
        self.sql(sql, asset_id, &action_id.to_string()).await;
    }

    async fn holders(&self, asset_id: Uuid) -> Vec<(String, bool, bool)> {
        sqlx::query_as(
            "SELECT holder, keeps, taken_down_by IS NOT NULL FROM media_asset_holders WHERE asset_id = $1 ORDER BY holder DESC",
        )
        .bind(asset_id)
        .fetch_all(&self.h.app.core.db)
        .await
        .unwrap()
    }

    async fn restored(&self, action_id: Uuid, kind: SubjectType, subject_id: Uuid) {
        let data = serde_json::json!({ "action_id": action_id, "subject_type": kind as i32, "subject_id": subject_id });
        let event = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: RESTORED_TOPIC.to_owned(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data,
        };
        self.h.media.on_hold_event(event).await.unwrap();
    }

    async fn is_public(&self, key: &str) -> bool {
        self.h.app.core.storage.head(Bucket::Media, key).await.unwrap().is_some()
    }
}

#[tokio::test]
async fn takedowns_go_on_and_what_a_reversed_one_made_public_is_put_away() {
    let h = start().await;
    let owner = h.app.user("owner").await.id;
    let s = Old { h, owner };
    let db = &s.h.app.core.db;
    let (note, upload) = (SubjectType::SUBJECT_TYPE_NOTE, SubjectType::SUBJECT_TYPE_UPLOAD);
    // The tables as they were.
    sqlx::raw_sql(
        "CREATE TABLE media_takedown_holders (
             action_id uuid NOT NULL, asset_id uuid NOT NULL REFERENCES media_assets (id) ON DELETE CASCADE,
             holder text NOT NULL, open boolean, unnamed boolean NOT NULL, ends_at timestamptz,
             PRIMARY KEY (action_id, asset_id, holder));",
    )
    .execute(db)
    .await
    .unwrap();

    // A note that is taken down, deleted by its domain.
    let (of_note, note_key) = s.photo().await;
    let note_id = Uuid::now_v7();
    let note_action = s.taken_down(note, note_id, of_note, &format!("notes:note:{note_id}"), false).await;
    s.withheld_by(of_note, note_action).await;
    // An upload that is, and the message that shows it.
    let (of_upload, upload_key) = s.photo().await;
    let message = format!("chat:message:{}", Uuid::now_v7());
    s.show(of_upload, &message, Shown::CHOSEN).await;
    let upload_action = s.taken_down(upload, of_upload, of_upload, &message, false).await;
    s.withheld_by(of_upload, upload_action).await;
    // One that a note brought back while it was still taken down itself.
    let (released, released_key) = s.photo().await;
    let back = format!("notes:note:{}", Uuid::now_v7());
    s.show(released, &back, OPEN).await;
    s.taken_down(upload, released, released, &back, false).await;
    // Unsent while its picture was taken down, and shown again when that was reversed.
    let (unsent, unsent_key) = s.photo().await;
    let gone = format!("chat:message:{}", Uuid::now_v7());
    // In use since, by a message that is newer than the takedown.
    let (reused, reused_key) = s.photo().await;
    let gone_too = format!("chat:message:{}", Uuid::now_v7());
    // Put into an older note again by its author, some time after the reversal.
    let (added, added_key) = s.photo().await;
    let older = format!("notes:note:{}", Uuid::now_v7());
    // Older than the takedown by more than the clock's resolution.
    tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    for asset_id in [unsent, reused, added] {
        s.taken_down(upload, asset_id, asset_id, "", true).await;
    }
    // An ID holds whole milliseconds: made in the takedown's own, it would read as older.
    tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    let newer = format!("chat:message:{}", Uuid::now_v7());
    s.show(unsent, &gone, Shown::CHOSEN).await;
    s.show(reused, &gone_too, Shown::CHOSEN).await;
    s.show(reused, &newer, Shown::CHOSEN).await;
    s.show(added, &older, OPEN).await;
    let later =
        "UPDATE media_asset_holders SET created_at = now() + interval '5 minutes' WHERE asset_id = $1 AND holder = $2";
    s.sql(later, added, &older).await;

    sqlx::raw_sql("ALTER TABLE media_asset_holders DROP COLUMN taken_down_by").execute(db).await.unwrap();
    let mut tx = db.begin().await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0422_media_taken_down_holders.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    s.h.media.sweep_screening().await.unwrap();

    for key in [&note_key, &upload_key, &released_key, &unsent_key] {
        assert!(!s.is_public(key).await, "{key}");
    }
    assert!(s.is_public(&reused_key).await);
    assert!(s.is_public(&added_key).await);
    assert_eq!(s.holders(added).await, vec![(older, false, false)]);
    assert_eq!(s.holders(reused).await, vec![(newer, false, false)]);
    assert_eq!(s.holders(of_upload).await[0], (message, false, false));
    assert!(s.holders(of_upload).await[1].2, "the upload itself is taken down");
    assert_eq!(s.holders(of_note).await[0], (format!("notes:note:{note_id}"), true, true));
    let counted: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM media_assets a
         WHERE holder_count <> (SELECT count(*) FROM media_asset_holders h WHERE h.asset_id = a.id)",
    )
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!(counted, 0);

    // Both can still be reversed.
    s.restored(note_action, note, note_id).await;
    s.restored(upload_action, upload, of_upload).await;
    assert!(s.is_public(&note_key).await && s.is_public(&upload_key).await);
    // What nobody shows any more is deleted.
    s.h.media.sweep().await.unwrap();
    assert!(assets::find(&s.h.app.core, unsent).await.unwrap().is_none());
}
