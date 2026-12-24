//! What everyone could see and only chosen people see from now on is at none of
//! the addresses it had (`tokuly_media::assets`, "Narrowed assets"). What each
//! domain shows then is tested there, with `testing::Narrowed`.
use std::time::Duration;

use tokuly_core::{
    copies::{Copied, Rows},
    events::Event,
    prelude::*,
    storage::Bucket,
};
use tokuly_media::{
    assets::{self, Audience, Shown},
    events::{ASSET_HOLD_CHANGED, ASSET_PUT_AWAY},
    testing::{Narrowed, keep_taken_down, process_step, put_back, ready_asset, ready_image, ready_video},
};
use tokuly_proto::media::*;
use tokuly_testkit::TestUser;

use crate::support::*;

const OPEN: Shown = Shown::as_admitted(Audience::OPEN);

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

    async fn show(&self, asset_id: Uuid, holder: &str, shown: Shown) {
        assets::attach(&self.core().db, asset_id, holder, shown).await.unwrap();
    }

    /// Everyone sees what `holder` shows, or only chosen people do.
    async fn set(&self, holder: &str, shown: Shown) {
        let mut tx = self.core().db.begin().await.unwrap();
        assets::set_shown(&mut tx, holder, shown).await.unwrap();
        tx.commit().await.unwrap();
    }

    async fn owns(&self, asset_id: Uuid) -> Asset {
        self.h.get_asset(&self.owner, &asset_id.to_string()).await.unwrap()
    }

    async fn events(&self, topic: &str, asset_id: Uuid) -> Vec<Event> {
        let all = self.h.app.events(topic).await;
        all.into_iter().filter(|event| event.data["asset_id"] == asset_id.to_string()).collect()
    }

    async fn sql(&self, statement: &'static str, asset_id: Uuid) {
        sqlx::query(statement).bind(asset_id).execute(&self.core().db).await.unwrap();
    }

    async fn stored(&self, asset_id: Uuid) -> Vec<String> {
        let kinds = ["img", "anim", "video", "audio", "file"];
        let mut keys = Vec::new();
        for kind in kinds {
            for (bucket, held) in [(Bucket::Media, ""), (Bucket::Private, "held/")] {
                let prefix = format!("{held}{kind}/{asset_id}/");
                keys.extend(self.core().storage.list_prefix(bucket, &prefix).await.unwrap());
            }
        }
        keys
    }
}

fn note() -> String {
    format!("notes:note:{}", Uuid::now_v7())
}

#[tokio::test]
async fn every_kind_of_file_gets_new_addresses_and_whoever_caches_the_old_is_told() {
    let s = Shelf::new().await;
    let stranger = s.h.app.user("stranger").await;
    for (purpose, kind, files) in [
        (AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, AssetKind::ASSET_KIND_IMAGE, 4),
        (AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, AssetKind::ASSET_KIND_ANIMATION, 5),
        (AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO, AssetKind::ASSET_KIND_VIDEO, 9),
        (AssetPurpose::ASSET_PURPOSE_CHAT_AUDIO, AssetKind::ASSET_KIND_AUDIO, 1),
    ] {
        let id = ready_asset(s.core(), s.owner.id, purpose, kind).await.unwrap().id;
        let holder = note();
        s.show(id, &holder, OPEN).await;
        let public = Narrowed::new(s.core(), &[id]).await;
        let before = s.owns(id).await;
        assert!(s.h.get_asset(&stranger, &id.to_string()).await.is_ok());

        s.set(&holder, Shown::CHOSEN).await;
        assert!(s.h.get_asset(&stranger, &id.to_string()).await.is_err(), "from that moment on, not when it has moved");
        let told = s.events(ASSET_HOLD_CHANGED, id).await;
        assert!(!told.is_empty(), "{kind:?}");
        for event in told {
            s.h.media.on_hold_event(event).await.unwrap();
        }
        public.moved().await;
        assert_eq!(s.events(ASSET_PUT_AWAY, id).await.len(), 1, "{kind:?}");
        let after = s.owns(id).await;
        assert_eq!(public.is_seen_anew_in(&after).await, files, "{kind:?}");
        assert_eq!(after.url.rsplit_once('/').unwrap().1, before.url.rsplit_once('/').unwrap().1);

        // Everyone may see it again: it stays where it is, and leaves that when it is narrowed once more.
        s.set(&holder, OPEN).await;
        public.work().await;
        assert_eq!(s.owns(id).await.url, after.url);
        assert!(s.h.get_asset(&stranger, &id.to_string()).await.is_ok());
        s.set(&holder, Shown::CHOSEN).await;
        public.moved().await;
        assert!(s.owns(id).await.url != after.url && public.is_seen_anew_in(&s.owns(id).await).await == files);
        assert_eq!(s.stored(id).await.len(), if kind == AssetKind::ASSET_KIND_VIDEO { files + 3 } else { files });
    }
}

#[tokio::test]
async fn it_stays_while_anything_is_open_and_for_everything_that_narrows_nothing() {
    let s = Shelf::new().await;
    let (first, second, friends) = (note(), note(), note());
    let photo = s.photo().await;
    for (holder, shown) in [(&first, OPEN), (&second, OPEN), (&friends, Shown::CHOSEN)] {
        s.show(photo, holder, shown).await;
    }
    let public = Narrowed::new(s.core(), &[photo]).await;
    s.set(&first, Shown::CHOSEN).await;
    public.work().await;
    assert!(public.is_public().await, "the other post still shows it to everyone");
    // Changed and changed back before anyone was there.
    s.set(&second, Shown::CHOSEN).await;
    s.set(&second, OPEN).await;
    public.work().await;
    assert!(public.is_public().await);
    // The open post is deleted; what friends see goes on.
    let mut conn = s.core().db.acquire().await.unwrap();
    assets::detach_holder(&mut conn, &second).await.unwrap();
    drop(conn);
    public.moved().await;
    public.is_seen_anew_in(&s.owns(photo).await).await;

    // What was for chosen people all the time has nothing to leave.
    let photo = s.photo().await;
    s.show(photo, &first, Shown::CHOSEN).await;
    s.show(photo, &second, Shown::CHOSEN).await;
    let public = Narrowed::new(s.core(), &[photo]).await;
    let mut conn = s.core().db.acquire().await.unwrap();
    assets::detach_holder(&mut conn, &second).await.unwrap();
    drop(conn);
    s.set(&first, Shown::CHOSEN).await;
    public.work().await;
    assert!(public.is_public().await);
}

/// The process ends at each step of a move; the job of every minute goes on.
#[tokio::test]
async fn an_interrupted_move_is_finished_and_the_files_are_somewhere_all_the_time() {
    let s = Shelf::new().await;
    let holder = note();
    let id = ready_video(s.core(), s.owner.id, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO).await.unwrap().id;
    s.show(id, &holder, OPEN).await;
    let public = Narrowed::new(s.core(), &[id]).await;
    let storage = &s.core().storage;
    let master = format!("video/{id}/hls/master.m3u8");
    let copy_begins = async || {
        let next: String = sqlx::query_scalar("SELECT next_place FROM media_assets WHERE id = $1")
            .bind(id)
            .fetch_one(&s.core().db)
            .await
            .unwrap();
        let to = format!("video/{id}/{next}/hls/master.m3u8");
        storage.copy((Bucket::Media, &master), (Bucket::Media, &to), None).await.unwrap();
        to
    };

    // While it was being copied, and everyone may see it again: what was copied goes, nothing else.
    s.set(&holder, Shown::CHOSEN).await;
    let copied = copy_begins().await;
    s.set(&holder, OPEN).await;
    s.h.media.sweep_screening().await.unwrap();
    assert!(!s.stored(id).await.contains(&copied) && public.is_public().await);

    // While it was being copied.
    s.set(&holder, Shown::CHOSEN).await;
    copy_begins().await;
    assert!(public.is_public().await, "it is where the row says until all of it is copied");
    s.h.media.sweep_screening().await.unwrap();
    public.moved().await;
    assert_eq!(public.is_seen_anew_in(&s.owns(id).await).await, 9);

    // After the row named the new place, before the old one was cleared.
    storage.put(Bucket::Media, &master, "a file", "application/octet-stream").await.unwrap();
    s.sql("UPDATE media_assets SET strays_at = now() WHERE id = $1", id).await;
    s.h.media.sweep_screening().await.unwrap();
    public.moved().await;
    assert_eq!(public.is_seen_anew_in(&s.owns(id).await).await, 9);
}

#[tokio::test]
async fn what_is_withheld_meanwhile_comes_back_where_it_belongs() {
    let s = Shelf::new().await;
    // Narrowed while it is withheld: it never is at its old address again.
    let (holder, photo) = (note(), s.photo().await);
    s.show(photo, &holder, OPEN).await;
    let public = Narrowed::new(s.core(), &[photo]).await;
    s.sql("UPDATE media_assets SET held_at = now() WHERE id = $1", photo).await;
    public.work().await;
    s.set(&holder, Shown::CHOSEN).await;
    public.work().await;
    assert!(!public.is_public().await);
    assert!(s.stored(photo).await.iter().all(|key| key.starts_with("held/") && !key.contains("/p-")));
    s.sql("UPDATE media_assets SET held_at = NULL WHERE id = $1", photo).await;
    public.moved().await;
    public.is_seen_anew_in(&s.owns(photo).await).await;

    // Deleted and brought back, for everyone as before: nothing was narrowed.
    let (marked, deleted) = (note(), note());
    let (kept, removed) = (s.photo().await, s.photo().await);
    s.show(kept, &marked, OPEN).await;
    s.show(removed, &deleted, OPEN).await;
    let public = Narrowed::new(s.core(), &[kept, removed]).await;
    let action_id = Uuid::now_v7();
    keep_taken_down(s.core(), action_id, std::slice::from_ref(&deleted)).await.unwrap();
    let mut conn = s.core().db.acquire().await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&marked)).await.unwrap();
    assets::detach_holder(&mut conn, &deleted).await.unwrap();
    public.work().await;
    assert!(!public.is_public().await);
    assets::show_again(&mut conn, &[marked]).await.unwrap();
    drop(conn);
    put_back(s.core(), action_id).await.unwrap();
    public.work().await;
    assert!(public.is_public().await);
}

/// Rows of other domains repeat the addresses of pictures (`tokuly_core::copies`).
#[tokio::test]
async fn whoever_wrote_an_address_down_has_the_new_one() {
    let s = Shelf::new().await;
    let db = &s.core().db;
    sqlx::raw_sql(
        "CREATE TABLE narrowed_posts (id uuid PRIMARY KEY, pictures jsonb NOT NULL, icon text);
         CREATE TABLE narrowed_notices (subject_type integer, subject_id uuid, image_url text);",
    )
    .execute(db)
    .await
    .unwrap();
    s.core().copies.register(&[
        Copied::json("narrowed_posts", "notes:note:", &["pictures"]).and_text(&["icon"]),
        Copied {
            table: "narrowed_notices",
            rows: Rows::About { condition: "subject_type = $3 AND subject_id = $1::uuid" },
            json: &[],
            text: &["image_url"],
        },
    ]);
    let (photo, other) = (s.photo().await, s.photo().await);
    let (post, late) = (Uuid::now_v7(), Uuid::now_v7());
    let written = async |id: Uuid, subject_type: i32| {
        let pictures = serde_json::json!([s.owns(photo).await.image, s.owns(other).await.image]);
        let url = s.owns(photo).await.url;
        sqlx::query("INSERT INTO narrowed_posts VALUES ($1, $2, $3)")
            .bind(id)
            .bind(&pictures)
            .bind(&url)
            .execute(db)
            .await
            .unwrap();
        sqlx::query("INSERT INTO narrowed_notices VALUES ($1, $2, $3)")
            .bind(subject_type)
            .bind(id)
            .bind(&url)
            .execute(db)
            .await
            .unwrap();
    };
    let read = async |id: Uuid| -> (serde_json::Value, String, String) {
        sqlx::query_as(
            "SELECT pictures, icon, (SELECT image_url FROM narrowed_notices WHERE subject_id = id) FROM narrowed_posts WHERE id = $1",
        )
        .bind(id)
        .fetch_one(db)
        .await
        .unwrap()
    };
    written(post, 3).await;
    // Read before the move, and attached after it.
    written(late, 3).await;
    // About something else that has the same ID.
    let elsewhere = Uuid::now_v7();
    written(elsewhere, 1).await;
    s.show(photo, &format!("notes:note:{post}"), OPEN).await;
    let public = Narrowed::new(s.core(), &[photo]).await;
    let before = read(post).await;
    s.set(&format!("notes:note:{post}"), Shown::CHOSEN).await;
    public.moved().await;

    let now = s.owns(photo).await;
    let (pictures, icon, notice) = read(post).await;
    assert_eq!((&icon, &notice), (&now.url, &now.url));
    assert_eq!(pictures[0], serde_json::to_value(&now.image).unwrap());
    assert_eq!(pictures[1], before.0[1], "another upload is left alone");
    assert_eq!(read(elsewhere).await.2, before.1);

    assert_eq!(read(late).await.1, before.1);
    s.show(photo, &format!("notes:note:{late}"), Shown::CHOSEN).await;
    public.moved().await;
    let right = (pictures, now.url.clone(), now.url);
    assert_eq!(read(late).await, right);

    // The same for content that showed it all the time and is saved again.
    sqlx::query("UPDATE narrowed_posts SET pictures = $2, icon = $3 WHERE id = $1")
        .bind(late)
        .bind(&before.0)
        .bind(&before.1)
        .execute(db)
        .await
        .unwrap();
    s.show(photo, &format!("notes:note:{late}"), Shown::CHOSEN).await;
    public.moved().await;
    assert_eq!(read(late).await, right);
}

/// A job wrote one more file, or a domain an old address, while the old place was being cleared.
#[tokio::test]
async fn what_comes_to_the_old_place_while_it_is_cleared_goes_too() {
    let s = Shelf::new().await;
    let (holder, photo) = (note(), s.photo().await);
    s.show(photo, &holder, OPEN).await;
    let public = Narrowed::new(s.core(), &[photo]).await;
    s.set(&holder, Shown::CHOSEN).await;
    public.moved().await;

    let storage = &s.core().storage;
    let (early, late) = (format!("img/{photo}/early.webp"), format!("img/{photo}/late.webp"));
    let put = async |key: &str| storage.put(Bucket::Media, key, "a file", "image/webp").await.unwrap();
    put(&early).await;
    s.sql("UPDATE media_assets SET strays_at = now() - interval '1 second' WHERE id = $1", photo).await;
    let mut tx = s.core().db.begin().await.unwrap();
    sqlx::query("UPDATE media_assets SET strays_at = now() WHERE id = $1").bind(photo).execute(&mut *tx).await.unwrap();
    let meanwhile = async {
        while s.stored(photo).await.contains(&early) {
            tokio::time::sleep(Duration::from_millis(10)).await;
        }
        put(&late).await;
        tx.commit().await.unwrap();
    };
    tokio::join!(public.work(), meanwhile);
    public.moved().await;
}

/// Its addresses are those of this instance, and name the same files.
#[tokio::test]
async fn an_upload_with_an_end_leaves_its_addresses_too() {
    let s = Shelf::new().await;
    let (holder, photo) = (note(), s.photo().await);
    let end = Some(tokuly_core::time::now() + chrono::Duration::hours(1));
    assets::attach_until(&s.core().db, photo, &holder, OPEN, end).await.unwrap();
    let public = Narrowed::new(s.core(), &[photo]).await;
    public.work().await;
    let old = s.stored(photo).await;
    s.set(&holder, Shown::CHOSEN).await;
    public.moved().await;
    let new = s.stored(photo).await;
    assert_eq!((old.len(), new.len()), (4, 4));
    assert!(new.iter().all(|key| key.starts_with("held/") && !old.contains(key)), "{new:?}");
    let shown = s.owns(photo).await.url;
    assert!(shown.contains("/media/until/") && new.iter().any(|key| shown.ends_with(&key["held/".len()..])), "{shown}");
}

/// A job that makes renditions stops writing where everyone could look, and
/// what it was to make is made at the new place.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn renditions_being_made_follow() {
    let s = Shelf::new().await;
    let dir = fixture_dir();
    let spec = VideoSpec { size: "1280x720", seconds: 4, rate: 30, audio: true };
    let clip = read(&video(dir.path(), "clip.mp4", spec).await).await;
    let holder = note();
    let purpose = AssetPurpose::ASSET_PURPOSE_STORY;
    let id = asset_id(&s.h.upload(&s.owner, purpose, "clip.mp4", "video/mp4", clip).await);
    process_step(&s.h.media, id).await.unwrap();
    s.show(id, &holder, OPEN).await;
    let first = s.owns(id).await;
    assert_eq!(first.status, AssetStatus::ASSET_STATUS_PLAYABLE);

    let narrow_while = async |old: &Asset, ready: AssetStatus| {
        let step = {
            let media = s.h.media.clone();
            tokio::spawn(async move { process_step(&media, id).await })
        };
        // It has claimed the video and is encoding.
        let working = "SELECT heartbeat_at IS NOT NULL FROM media_assets WHERE id = $1";
        while !sqlx::query_scalar::<_, bool>(working).bind(id).fetch_one(&s.core().db).await.unwrap() {
            tokio::time::sleep(Duration::from_millis(10)).await;
        }
        s.set(&holder, Shown::CHOSEN).await;
        s.h.media.sweep_screening().await.unwrap();
        assert!(s.h.media_object(&old.video.hls_url).await.is_none(), "it does not wait for the job");
        let playing = s.owns(id).await;
        assert!(s.h.media_object(&playing.video.hls_url).await.is_some(), "and plays on at the new one");
        step.await.unwrap().unwrap();
        process_step(&s.h.media, id).await.unwrap();
        let done = s.owns(id).await;
        assert_eq!(done.status, ready);
        assert_eq!(done.video.hls_url, playing.video.hls_url);
        let video = done.video.as_option().unwrap();
        for url in [&video.hls_url, &video.mp4_url, &video.preview_url, &video.poster.url]
            .into_iter()
            .chain(video.renditions.iter().map(|rendition| &rendition.url))
        {
            assert!(s.h.media_object(url).await.is_some(), "{url}");
        }
        let place = s.h.media_key(&video.hls_url).split('/').nth(2).unwrap().to_owned();
        assert!(place.starts_with("p-"));
        let stored = s.stored(id).await;
        assert!(stored.iter().all(|key| key.split('/').nth(2) == Some(place.as_str())), "{place}: {stored:?}");
        done
    };
    let ready = narrow_while(&first, AssetStatus::ASSET_STATUS_READY).await;
    assert!(ready.video.renditions.len() > first.video.renditions.len(), "the second step");

    s.set(&holder, OPEN).await;
    // Asked for by hand: `remake::start` would take the videos of the other tests, too.
    s.sql("UPDATE media_assets SET ladder_version = 0, attempts = 0, remake_since = now() WHERE id = $1", id).await;
    let remade = narrow_while(&ready, AssetStatus::ASSET_STATUS_READY).await;
    let urls = |asset: &Asset| asset.video.renditions.iter().map(|r| r.url.clone()).collect::<Vec<_>>();
    assert!(urls(&remade).iter().all(|url| !urls(&ready).contains(url)), "made again, at the new place");
}
