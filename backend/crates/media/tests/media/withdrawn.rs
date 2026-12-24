//! What was deleted is off its public address, whoever still keeps its files
//! (`tokuly_media::assets`, "Withdrawn assets"). What each domain does about it
//! is tested there, with `testing::Reported`.
use sqlx::PgConnection;
use tokuly_core::{events::Event, prelude::*, storage::Bucket};
use tokuly_media::{
    KeptPage,
    assets::{self, Shown},
    events::{ASSET_DELETED, ASSET_HOLD_CHANGED, ASSET_PUT_AWAY},
    testing::{Reported, keep_taken_down, put_back, ready_asset, ready_image, ready_video},
};
use tokuly_proto::{
    common::SubjectType,
    media::{AssetKind, AssetPurpose},
};
use tokuly_testkit::TestUser;

use crate::support::*;

const NOTE: SubjectType = SubjectType::SUBJECT_TYPE_NOTE;

struct Shelf {
    h: Harness,
    owner: TestUser,
}

impl Shelf {
    async fn new() -> Self {
        let h = start().await;
        let owner = h.app.user("owner").await;
        Self { h, owner }
    }

    fn core(&self) -> &Core {
        &self.h.app.core
    }

    async fn photo(&self) -> Uuid {
        ready_image(self.core(), self.owner.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await.unwrap().id
    }

    async fn conn(&self) -> sqlx::pool::PoolConnection<sqlx::Postgres> {
        self.core().db.acquire().await.unwrap()
    }

    async fn show(&self, asset_id: Uuid, holder: &str) {
        assets::attach(&self.core().db, asset_id, holder, Shown::CHOSEN).await.unwrap();
    }

    /// Whether a new piece of content could show it.
    async fn usable(&self, asset_id: Uuid) -> bool {
        assets::find(self.core(), asset_id).await.unwrap().is_some()
    }

    /// What the workers do with the events about this upload.
    async fn work(&self, asset_id: Uuid) {
        for event in self.events(ASSET_HOLD_CHANGED, asset_id).await {
            self.h.media.on_hold_event(event).await.unwrap();
        }
    }

    async fn events(&self, topic: &str, asset_id: Uuid) -> Vec<Event> {
        let all = self.h.app.events(topic).await;
        all.into_iter().filter(|event| event.data["asset_id"] == asset_id.to_string()).collect()
    }
}

fn note(id: Uuid) -> String {
    format!("notes:note:{id}")
}

#[tokio::test]
async fn every_kind_of_file_leaves_its_address_and_goes_with_the_case() {
    let s = Shelf::new().await;
    for kind in [
        AssetKind::ASSET_KIND_IMAGE,
        AssetKind::ASSET_KIND_ANIMATION,
        AssetKind::ASSET_KIND_VIDEO,
        AssetKind::ASSET_KIND_AUDIO,
    ] {
        let id = Uuid::now_v7();
        let asset = ready_asset(s.core(), s.owner.id, AssetPurpose::ASSET_PURPOSE_CHAT_FILE, kind).await.unwrap().id;
        s.show(asset, &note(id)).await;
        let reported = Reported::new(s.core(), NOTE, id, &[asset]).await;
        assert!(reported.is_public().await, "a report alone takes nothing away");
        assets::detach_holder(&mut *s.conn().await, &note(id)).await.unwrap();
        reported.is_only_the_cases().await;
    }
}

#[tokio::test]
async fn the_event_moves_the_files_and_says_so_to_whoever_caches_them() {
    let s = Shelf::new().await;
    let (id, kept, unkept) = (Uuid::now_v7(), s.photo().await, s.photo().await);
    s.show(kept, &note(id)).await;
    let reported = Reported::new(s.core(), NOTE, id, &[kept]).await;
    s.show(unkept, &note(id)).await;
    assets::detach_holder(&mut *s.conn().await, &note(id)).await.unwrap();

    s.work(kept).await;
    assert!(!s.usable(kept).await);
    assert_eq!(s.events(ASSET_PUT_AWAY, kept).await.len(), 1);
    s.work(kept).await;
    assert_eq!(s.events(ASSET_PUT_AWAY, kept).await.len(), 1, "delivered again, it finds nothing to do");
    assert!(s.events(ASSET_DELETED, kept).await.is_empty());

    s.work(unkept).await;
    assert_eq!(s.events(ASSET_DELETED, unkept).await.len(), 1, "kept by nobody, it is deleted right away");
    reported.is_only_the_cases().await;
}

#[tokio::test]
async fn an_upload_shown_in_two_places_stays_until_the_last_of_them_goes() {
    let s = Shelf::new().await;
    let (first, second, photo) = (Uuid::now_v7(), Uuid::now_v7(), s.photo().await);
    s.show(photo, &note(first)).await;
    s.show(photo, &note(second)).await;
    let reported = Reported::new(s.core(), NOTE, first, &[photo]).await;

    assets::detach_holder(&mut *s.conn().await, &note(first)).await.unwrap();
    assert!(reported.is_public().await && s.usable(photo).await, "the other still shows it");
    // Kept for reports by its own domain is not shown.
    assets::withdraw(&mut *s.conn().await, &[note(second)]).await.unwrap();
    reported.is_only_the_cases().await;
}

/// Content that a takedown removed and an answer to an appeal gave back.
#[tokio::test]
async fn what_comes_back_is_at_its_address_again() {
    let s = Shelf::new().await;
    let (kept, removed) = (s.photo().await, s.photo().await);
    let (marked, deleted) = (Uuid::now_v7(), Uuid::now_v7());
    s.show(kept, &note(marked)).await;
    s.show(removed, &note(deleted)).await;
    let of_marked = Reported::new(s.core(), NOTE, marked, &[kept]).await;
    let of_deleted = Reported::new(s.core(), NOTE, deleted, &[removed]).await;

    // Its domain keeps the row and says itself what is back.
    assets::withdraw(&mut *s.conn().await, &[note(marked)]).await.unwrap();
    assert!(!of_marked.is_public().await);
    assets::show_again(&mut *s.conn().await, &[note(marked)]).await.unwrap();
    assert!(of_marked.is_public().await && s.usable(kept).await);
    // Nothing shows it, so it does not come back.
    assets::detach_holder(&mut *s.conn().await, &note(marked)).await.unwrap();
    assets::show_again(&mut *s.conn().await, &[note(marked)]).await.unwrap();
    of_marked.is_only_the_cases().await;

    // Its domain deletes the row, and media remembers who showed what.
    let action_id = Uuid::now_v7();
    keep_taken_down(s.core(), action_id, &[note(deleted)]).await.unwrap();
    assets::detach_holder(&mut *s.conn().await, &note(deleted)).await.unwrap();
    assert!(!of_deleted.is_public().await);
    put_back(s.core(), action_id).await.unwrap();
    assert!(of_deleted.is_public().await && s.usable(removed).await);
    assets::detach_holder(&mut *s.conn().await, &note(deleted)).await.unwrap();
    of_deleted.is_only_the_cases().await;
}

#[tokio::test]
async fn only_what_was_shown_is_over_when_it_is_let_go() {
    let s = Shelf::new().await;
    let photo = s.photo().await;
    // A review that comes to nothing does not take an upload from its owner.
    assets::keep(&s.core().db, photo, "media:review").await.unwrap();
    assets::detach(&mut *s.conn().await, photo, "media:review").await.unwrap();
    assert!(s.usable(photo).await);
    // Neither does taking it out of a draft.
    s.show(photo, "notes:draft:1").await;
    assets::release(&mut *s.conn().await, photo, "notes:draft:1").await.unwrap();
    assert!(s.usable(photo).await);
    // Letting go of what one does not hold does nothing.
    assets::detach(&mut *s.conn().await, photo, "notes:note:1").await.unwrap();
    assert!(s.usable(photo).await);
    s.show(photo, "notes:note:1").await;
    assets::detach(&mut *s.conn().await, photo, "notes:note:1").await.unwrap();
    assert!(!s.usable(photo).await);
}

#[tokio::test]
async fn a_slot_shows_the_new_picture_and_lets_go_of_the_old() {
    let s = Shelf::new().await;
    let (old, new) = (s.photo().await, s.photo().await);
    let avatar = format!("identity:avatar:{}", s.owner.id);
    let set = async |pictures: &[Uuid]| {
        let mut tx = s.core().db.begin().await.unwrap();
        assets::replace(&mut tx, &avatar, pictures, Shown::CHOSEN).await.unwrap();
        tx.commit().await.unwrap();
    };
    set(&[old]).await;
    set(&[old]).await;
    assert!(s.usable(old).await, "the same again");
    set(&[new]).await;
    assert!(s.usable(new).await && !s.usable(old).await);
    let mut conn = s.conn().await;
    let gone = assets::replace(&mut conn, &avatar, &[old], Shown::CHOSEN).await;
    assert_eq!(gone.unwrap_err().reason, "ASSET_NOT_FOUND", "a deleted picture has to be uploaded again");
    drop(conn);
    set(&[]).await;
    assert!(!s.usable(new).await);
}

#[tokio::test]
async fn what_moves_to_another_holder_is_shown_all_along() {
    let s = Shelf::new().await;
    let file = ready_video(s.core(), s.owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap().id;
    s.show(file, "video:video:1").await;
    let mut conn = s.conn().await;
    assets::move_to(&mut conn, file, "video:video:1", "video:retired:1").await.unwrap();
    assets::detach(&mut conn, file, "video:video:1").await.unwrap();
    assert!(s.usable(file).await && assets::is_attached(s.core(), file).await.unwrap());
    assets::detach(&mut conn, file, "video:retired:1").await.unwrap();
    assert!(!s.usable(file).await);
}

/// The process ends after some of the files have moved, one of them only copied.
#[tokio::test]
async fn an_interrupted_move_is_finished() {
    let s = Shelf::new().await;
    let (id, photo) = (Uuid::now_v7(), s.photo().await);
    s.show(photo, &note(id)).await;
    let reported = Reported::new(s.core(), NOTE, id, &[photo]).await;
    assets::detach_holder(&mut *s.conn().await, &note(id)).await.unwrap();
    let storage = &s.core().storage;
    let keys = storage.list_prefix(Bucket::Media, &format!("img/{photo}/")).await.unwrap();
    for (n, key) in keys.iter().take(2).enumerate() {
        storage.copy((Bucket::Media, key), (Bucket::Private, &format!("held/{key}")), None).await.unwrap();
        if n == 0 {
            storage.delete(Bucket::Media, key).await.unwrap();
        }
    }
    reported.is_only_the_cases().await;
}

/// As the migrations leave what was deleted before deleting withdrew it: its
/// holders only keep it, and it is where it was.
async fn deleted_before(conn: &mut PgConnection, holder: &str) {
    sqlx::query("UPDATE media_asset_holders SET keeps = true WHERE holder = $1")
        .bind(holder)
        .execute(conn)
        .await
        .unwrap();
}

#[tokio::test]
async fn the_pass_takes_what_was_deleted_before_off_its_address() {
    let s = Shelf::new().await;
    let photos = [s.photo().await, s.photo().await, s.photo().await, s.photo().await];
    let [gone, shown, reviewed, half] = photos;
    let ids = photos.map(|_| Uuid::now_v7());
    for (photo, id) in photos.iter().zip(ids) {
        s.show(*photo, &note(id)).await;
    }
    s.show(shown, "notes:note:another").await;
    let of_gone = Reported::new(s.core(), NOTE, ids[0], &[gone]).await;
    let of_shown = Reported::new(s.core(), NOTE, ids[1], &[shown]).await;
    let of_half = Reported::new(s.core(), NOTE, ids[3], &[half]).await;
    let mut conn = s.conn().await;
    for id in [ids[0], ids[1], ids[3]] {
        deleted_before(&mut conn, &note(id)).await;
    }
    // Under review and used by nothing yet: it may still be.
    assets::keep(&mut *conn, reviewed, "media:review").await.unwrap();
    assets::release(&mut conn, reviewed, &note(ids[2])).await.unwrap();
    // The pass was stopped after it had withdrawn this one and before it moved it.
    sqlx::query("UPDATE media_assets SET withdrawn_at = now() WHERE id = $1")
        .bind(half)
        .execute(&mut *conn)
        .await
        .unwrap();
    drop(conn);

    // Other tests share the database: the page begins where these do.
    let before = Uuid::from_u128(photos.iter().min().unwrap().as_u128() - 1);
    for _ in 0..2 {
        s.h.media.withdraw_kept(KeptPage { after: Some(before) }).await.unwrap();
    }
    for photo in [gone, half] {
        let left = s.core().storage.list_prefix(Bucket::Media, &format!("img/{photo}/")).await.unwrap();
        assert!(left.is_empty(), "the pass itself has moved it");
    }
    of_gone.is_only_the_cases().await;
    of_half.is_only_the_cases().await;
    assert!(of_shown.is_public().await && s.usable(shown).await);
    assert!(s.usable(reviewed).await);
    let next: serde_json::Value = sqlx::query_scalar(
        "SELECT payload::jsonb FROM graphile_worker._private_jobs WHERE key = 'media.withdraw_kept:pass'",
    )
    .fetch_one(&s.core().db)
    .await
    .unwrap();
    assert!(next["after"].is_string(), "the next page is queued: {next}");
}
