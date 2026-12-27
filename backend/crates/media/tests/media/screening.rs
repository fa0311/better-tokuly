//! Screening: what a classifier or the list of known hashes finds holds an
//! upload, asks for a case and gives it back. The classifier is a stand-in
//! that says what the test tells it to; every picture is a generated shape.
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
};

use image::{Rgb, RgbImage};
use parking_lot::Mutex;
use tokuly_core::{error::AppResult, events::Event, jobs::JobKind, storage::Bucket, subject::Authorship};
use tokuly_media::{
    MediaConfig,
    assets::{self, Audience, Shown},
    config::ScreeningDevice,
    events::{ASSET_FLAGGED, ASSET_PLAYABLE, ASSET_READY, AssetFlagged, CONTENT_RELEASED, CONTENT_REMOVED},
    remote::{self, Kind, proxy_url},
    screening::{self, Classifier, Scores, hashes},
    testing::{claim_next_transcode, move_objects, process_step, release_claim, remote_job as remote_job_now},
};
use tokuly_proto::{common::SubjectType, media::*};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    remote::{other_server, swap, this_instance},
    support::*,
};

/// How long a push is waited for.
const HEARD: std::time::Duration = std::time::Duration::from_millis(300);

const NOTHING: AssetCheck = AssetCheck::ASSET_CHECK_UNSPECIFIED;
const WAITING: AssetCheck = AssetCheck::ASSET_CHECK_WAITING;
const WITHHELD: AssetCheck = AssetCheck::ASSET_CHECK_WITHHELD;
const CHOSEN_ONLY: AssetCheck = AssetCheck::ASSET_CHECK_CHOSEN_PEOPLE_ONLY;

/// Gives every picture the scores set last, or fails.
#[derive(Default)]
struct Told {
    scores: Mutex<Scores>,
    broken: AtomicBool,
    asked: Mutex<usize>,
}

#[async_trait::async_trait]
impl Classifier for Told {
    fn version(&self) -> &str {
        "told@1"
    }

    async fn classify(&self, pictures: Vec<RgbImage>) -> anyhow::Result<Vec<Scores>> {
        anyhow::ensure!(!self.broken.load(Ordering::SeqCst), "the model is down");
        *self.asked.lock() += pictures.len();
        Ok(vec![*self.scores.lock(); pictures.len()])
    }
}

/// One test at a time: the list, the sweeps and the backfill are about the
/// whole database, which this module's tests share.
async fn alone(h: &Harness) -> tokio::sync::MutexGuard<'static, ()> {
    static TURN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
    let turn = TURN.lock().await;
    sqlx::query("TRUNCATE media_assets, media_known_hashes, media_known_hash_list, outbox CASCADE")
        .execute(&h.app.core.db)
        .await
        .unwrap();
    turn
}

struct Screened {
    _turn: tokio::sync::MutexGuard<'static, ()>,
    h: Harness,
    told: Arc<Told>,
    owner: TestUser,
    other: TestUser,
}

async fn start_screening() -> Screened {
    // `cpu` only says that screening is on: the stand-in answers.
    screening_with(MediaConfig { screening_device: ScreeningDevice::Cpu, ..MediaConfig::default() }).await
}

async fn screening_with(cfg: MediaConfig) -> Screened {
    let h = start_with(cfg).await;
    let turn = alone(&h).await;
    let told = Arc::new(Told::default());
    h.media.set_classifier(told.clone());
    let (owner, other) = (h.app.user("owner").await, h.app.user("other").await);
    Screened { _turn: turn, h, told, owner, other }
}

/// Rings and stripes, different for each `seed`: enough in it for a hash.
pub(crate) fn shapes(seed: f32) -> RgbImage {
    RgbImage::from_fn(800, 600, |x, y| {
        let (x, y) = (x as f32 / 800.0 - 0.4, y as f32 / 600.0 - 0.6);
        let ring = ((x * x + y * y).sqrt() * seed).sin();
        let stripe = (x * 9.0 + y * 4.0).cos();
        let value = |v: f32| (127.0 + 120.0 * v) as u8;
        Rgb([value(ring), value(stripe), value((ring + stripe) / 2.0)])
    })
}

pub(crate) fn png_of(picture: &RgbImage) -> Vec<u8> {
    let mut out = std::io::Cursor::new(Vec::new());
    picture.write_to(&mut out, image::ImageFormat::Png).unwrap();
    out.into_inner()
}

impl Screened {
    fn say(&self, sexual: f32, violence: f32) {
        *self.told.scores.lock() = Scores { sexual, violence };
    }

    async fn upload(&self, purpose: AssetPurpose, seed: f32) -> Asset {
        self.h.upload_and_process(&self.owner, purpose, "shapes.png", "image/png", png_of(&shapes(seed))).await
    }

    async fn screen(&self, asset: &Asset) -> Asset {
        self.h.media.screen_waiting(asset_id(asset)).await.unwrap();
        self.h.get_asset(&self.owner, &asset.id).await.unwrap()
    }

    async fn attach(&self, asset: &Asset, holder: &str, shown: Shown) {
        assets::attach(&self.h.app.core.db, asset_id(asset), holder, shown).await.unwrap();
    }

    /// What a domain does that shows an upload to everyone: asks first, then
    /// attaches it on the transaction that stores the reference, which is
    /// gone when either is refused.
    async fn show(&self, asset: &Asset, holder: &str) -> AppResult<()> {
        let core = &self.h.app.core;
        let shown = assets::admit(core, &[asset_id(asset)], Audience::OPEN).await?;
        let mut tx = core.db.begin().await?;
        assets::attach(&mut *tx, asset_id(asset), holder, shown).await?;
        tx.commit().await?;
        Ok(())
    }

    /// What it does when the audience of `holder` becomes everyone.
    async fn open_up(&self, holder: &str) -> AppResult<()> {
        let core = &self.h.app.core;
        let shown = assets::admit_held_by(core, holder, &[], Audience::OPEN).await?;
        let mut tx = core.db.begin().await?;
        assets::set_shown(&mut tx, holder, shown).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn check(&self, asset: &Asset) -> AssetCheck {
        self.h.get_asset(&self.owner, &asset.id).await.unwrap().check.as_known().unwrap()
    }

    async fn flagged(&self, asset: &Asset) -> Vec<AssetFlagged> {
        let id = asset_id(asset);
        let events = self.h.app.events(ASSET_FLAGGED).await;
        events.iter().map(|e| e.data::<AssetFlagged>().unwrap()).filter(|f| f.asset_id == id).collect()
    }

    /// A moderator's decision, as the admin domain announces it.
    async fn decide(&self, topic: &str, asset: &Asset) {
        let data = serde_json::json!({
            "subject_type": SubjectType::SUBJECT_TYPE_UPLOAD as i32,
            "subject_id": asset.id,
        });
        let event = Event {
            id: Uuid::now_v7(),
            topic: topic.to_owned(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data,
        };
        self.h.media.on_hold_event(event).await.unwrap();
    }

    /// Whether anyone can fetch the picture under the URL that posts stored.
    async fn served(&self, asset: &Asset) -> bool {
        let url = &asset.image.as_option().expect("a picture").url;
        self.h.media_response(url).await.status().is_success()
    }
}

#[tokio::test]
async fn an_upload_waits_for_its_screening_and_is_then_shown() {
    let s = start_screening().await;
    let waiting = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    assert_eq!(waiting.status, AssetStatus::ASSET_STATUS_PROCESSING);
    assert!(waiting.image.is_unset() && waiting.url.is_empty(), "no URL before it was looked at");
    assert!(s.h.get_asset(&s.other, &waiting.id).await.is_err());
    assert!(s.h.app.events(ASSET_READY).await.is_empty());

    let ready = s.screen(&waiting).await;
    assert_eq!(ready.status, AssetStatus::ASSET_STATUS_READY);
    assert!(ready.check == NOTHING && s.served(&ready).await);
    s.show(&ready, "notes:note:1").await.unwrap();
    assert!(s.flagged(&ready).await.is_empty());
    let (model, hashes): (String, i32) =
        sqlx::query_as("SELECT model, cardinality(hashes) FROM media_screenings WHERE asset_id = $1")
            .bind(asset_id(&ready))
            .fetch_one(&s.h.app.core.db)
            .await
            .unwrap();
    assert_eq!((model.as_str(), hashes), ("told@1", 1));
}

#[tokio::test]
async fn between_the_thresholds_a_public_picture_is_a_case_and_stays_shown() {
    let s = start_screening().await;
    s.say(0.85, 0.0);
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let asset = s.screen(&asset).await;
    assert!(s.flagged(&asset).await.is_empty(), "nobody is shown it yet");
    s.show(&asset, "notes:note:1").await.unwrap();
    s.show(&asset, "notes:note:2").await.unwrap();
    let flagged = s.flagged(&asset).await;
    assert_eq!(flagged.len(), 1, "one case per upload");
    assert!(!flagged[0].held && !flagged[0].matched);
    assert_eq!((flagged[0].owner_id, flagged[0].sexual), (Some(s.owner.id), Some(0.85)));
    assert!(s.served(&asset).await && s.h.get_asset(&s.other, &asset.id).await.is_ok());
}

#[tokio::test]
async fn above_the_second_threshold_it_is_held_and_a_release_gives_it_back() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.0, 0.99);
    // Posted to everyone at once: nobody sees it yet.
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let asset = s.screen(&asset).await;
    let public_url = asset.image.as_option().unwrap().url.clone();
    assert!(s.served(&asset).await && s.flagged(&asset).await.is_empty());
    assert_eq!(s.show(&asset, "notes:note:1").await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    let flagged = s.flagged(&asset).await;
    assert!(flagged.len() == 1 && flagged[0].held && !flagged[0].refused && !flagged[0].matched);

    // The owner sees it, from a URL that only they are given; nobody else does.
    let own = s.h.get_asset(&s.owner, &asset.id).await.unwrap();
    assert_eq!((own.status, own.check), (AssetStatus::ASSET_STATUS_READY.into(), WITHHELD.into()));
    let own_url = &own.image.as_option().unwrap().url;
    assert_ne!(*own_url, public_url);
    assert!(s.h.http.get(own_url).send().await.unwrap().status().is_success());
    assert_eq!(s.h.get_asset(&s.other, &asset.id).await.unwrap_err().reason, "ASSET_NOT_FOUND");
    assert!(!s.h.media_response(&public_url).await.status().is_success(), "the posted URL no longer answers");
    let delete = DeleteAssetRequest { asset_id: asset.id.clone(), ..Default::default() };
    assert!(s.h.rpc::<_, DeleteAssetResponse>("DeleteAsset", Some(&s.owner), &delete).await.is_err());

    let evidence = screening::evidence(core, &["media:review".to_owned()]).await.unwrap();
    assert_eq!((evidence.len(), evidence[0].held), (1, true));
    assert!(evidence[0].used_by.is_empty(), "the post was refused");
    assert_eq!(evidence[0].screening.as_ref().unwrap().violence, Some(0.99));

    // Nothing uses it meanwhile, and a case keeps it.
    let to_friends = assets::attach(&core.db, asset_id(&asset), "notes:note:2", Shown::CHOSEN).await;
    for refused in [to_friends, s.show(&asset, "notes:note:2").await] {
        assert_eq!(refused.unwrap_err().reason, "ASSET_BEING_CHECKED");
    }
    assets::keep(&core.db, asset_id(&asset), "admin:case:1").await.unwrap();

    s.decide(CONTENT_RELEASED, &asset).await;
    let released = s.h.get_asset(&s.other, &asset.id).await.unwrap();
    assert_eq!(released.image.as_option().unwrap().url, public_url);
    assert!(s.served(&released).await, "under the same URL as before");
    // Decided once: used again, or screened again, it is no new case.
    s.show(&asset, "notes:note:2").await.unwrap();
    s.h.media
        .backfill_batch(screening::Backfill { before: None, remaining: None, again: true, run: Uuid::now_v7() })
        .await
        .unwrap();
    assert_eq!(s.flagged(&asset).await.len(), 1);
    assert!(s.served(&released).await);
}

#[tokio::test]
async fn only_the_owner_is_told_that_an_upload_is_checked_or_withheld() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    let mut own_frames = s.h.app.listen_user(s.owner.id).await;
    let png = png_of(&shapes(40.0));
    let uploaded = s.h.upload(&s.owner, AssetPurpose::ASSET_PURPOSE_AVATAR, "a.png", "image/png", png).await;
    let mut topic_frames = s.h.app.listen_topic(&format!("asset:{}", uploaded.id)).await;
    s.h.media.process_now(asset_id(&uploaded)).await.unwrap();

    let batch = BatchGetAssetsRequest { asset_ids: vec![uploaded.id.clone()], ..Default::default() };
    let hidden = async || {
        assert_eq!(s.h.get_asset(&s.other, &uploaded.id).await.unwrap_err().reason, "ASSET_NOT_FOUND");
        let seen: BatchGetAssetsResponse = s.h.rpc("BatchGetAssets", Some(&s.other), &batch).await.unwrap();
        assert!(seen.assets.is_empty());
    };
    let require = async || {
        let purposes = [AssetPurpose::ASSET_PURPOSE_AVATAR];
        assets::require_ready(core, asset_id(&uploaded), s.owner.id, &purposes).await.map(|row| row.id)
    };
    let waiting = s.h.get_asset(&s.owner, &uploaded.id).await.unwrap();
    assert_eq!((waiting.status, waiting.check), (AssetStatus::ASSET_STATUS_PROCESSING.into(), WAITING.into()));
    assert_eq!(require().await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    hidden().await;

    // The owner learns that it is not for everyone before they try, and nobody else that it exists.
    let screened = s.screen(&waiting).await;
    assert_eq!((screened.status, screened.check), (AssetStatus::ASSET_STATUS_READY.into(), CHOSEN_ONLY.into()));
    assert!(s.flagged(&screened).await.is_empty() && s.served(&screened).await);
    require().await.unwrap();
    hidden().await;

    // They try: a case, and nothing can use it.
    let used = s.show(&screened, "identity:avatar:1").await;
    assert_eq!(used.unwrap_err().reason, "ASSET_BEING_CHECKED", "the same words as while it waits");
    let withheld = s.h.get_asset(&s.owner, &uploaded.id).await.unwrap();
    assert_eq!((withheld.status, withheld.check), (AssetStatus::ASSET_STATUS_READY.into(), WITHHELD.into()));
    assert!(s.flagged(&withheld).await.len() == 1);
    hidden().await;
    let told: Vec<_> = pushed_assets(own_frames.events(HEARD).await).into_iter().map(|asset| asset.check).collect();
    assert!(
        told.contains(&WAITING.into()) && told.contains(&CHOSEN_ONLY.into()) && told.last() == Some(&WITHHELD.into()),
        "{told:?}"
    );
    assert!(pushed_assets(topic_frames.events(HEARD).await).is_empty(), "nobody else hears that it exists");

    s.decide(CONTENT_RELEASED, &withheld).await;
    let released = s.h.get_asset(&s.owner, &uploaded.id).await.unwrap();
    assert_eq!((released.status, released.check), (AssetStatus::ASSET_STATUS_READY.into(), NOTHING.into()));
    assert_eq!(require().await.unwrap(), asset_id(&uploaded));
    let seen = pushed_assets(topic_frames.events(HEARD).await);
    assert!(seen.len() == 1 && seen[0].status == AssetStatus::ASSET_STATUS_READY && seen[0].check == NOTHING);

    // Picked again after it was let go, by the same person only.
    let again = s.upload(AssetPurpose::ASSET_PURPOSE_AVATAR, 40.0).await;
    assert_eq!(s.screen(&again).await.check, NOTHING);
    let png = png_of(&shapes(40.0));
    let theirs = s.h.upload_and_process(&s.other, AssetPurpose::ASSET_PURPOSE_AVATAR, "a.png", "image/png", png).await;
    s.h.media.screen_waiting(asset_id(&theirs)).await.unwrap();
    assert_eq!(s.h.get_asset(&s.other, &theirs.id).await.unwrap().check, CHOSEN_ONLY);
}

#[tokio::test]
async fn a_removal_deletes_a_held_upload() {
    let s = start_screening().await;
    s.say(0.99, 0.0);
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let asset = s.screen(&asset).await;
    s.show(&asset, "notes:note:1").await.unwrap_err();
    assets::keep(&s.h.app.core.db, asset_id(&asset), "admin:case:1").await.unwrap();
    s.decide(CONTENT_REMOVED, &asset).await;
    assert!(s.h.get_asset(&s.owner, &asset.id).await.is_err());
    assert!(screening::evidence(&s.h.app.core, &["admin:case:1".to_owned()]).await.unwrap().is_empty());
    let left = s.h.app.core.storage.list_prefix(Bucket::Private, "held/").await.unwrap();
    assert!(!left.iter().any(|key| key.contains(&asset.id)), "{left:?}");
}

/// Keeps the uploads of `holders` (and `upload` itself) for a takedown.
async fn take_down(s: &Screened, holders: &[&str], upload: Option<&Asset>) -> Uuid {
    let action_id = Uuid::now_v7();
    let holders: Vec<String> = holders.iter().map(|holder| holder.to_string()).collect();
    let mut tx = s.h.app.core.db.begin().await.unwrap();
    tokuly_media::takedown::keep(&mut tx, action_id, &holders, upload.map(asset_id)).await.unwrap();
    tx.commit().await.unwrap();
    action_id
}

async fn end(s: &Screened, topic: &str, action_id: Uuid, subject: (SubjectType, Uuid)) {
    let data = serde_json::json!({ "action_id": action_id, "subject_type": subject.0 as i32, "subject_id": subject.1 });
    let event =
        Event { id: Uuid::now_v7(), topic: topic.to_owned(), actor_id: None, occurred_at: chrono::Utc::now(), data };
    s.h.media.on_hold_event(event.clone()).await.unwrap();
    s.h.media.on_hold_event(event).await.unwrap();
}

#[tokio::test]
async fn the_pictures_of_a_takedown_are_withheld_until_it_is_reversed_or_final() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let own = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await).await;
    let shared = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 17.0).await).await;
    s.show(&own, "notes:note:1").await.unwrap();
    s.show(&shared, "notes:note:1").await.unwrap();
    s.show(&shared, "notes:note:2").await.unwrap();
    let note = (SubjectType::SUBJECT_TYPE_NOTE, Uuid::now_v7());

    for reversed in [true, false] {
        let action_id = take_down(&s, &["notes:note:1"], None).await;
        assets::detach_holder(&mut core.db.acquire().await.unwrap(), "notes:note:1").await.unwrap();
        for event in s.h.app.events("media.asset.hold_changed").await {
            s.h.media.on_hold_event(event).await.unwrap();
        }
        assert!(!s.served(&own).await, "withheld");
        assert!(s.served(&shared).await, "another note shows it");
        s.h.media.sweep().await.unwrap();
        if reversed {
            end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, note).await;
            assert!(s.served(&own).await && s.served(&shared).await);
            let holders: i64 =
                sqlx::query_scalar("SELECT count(*) FROM media_asset_holders WHERE holder = 'notes:note:1'")
                    .fetch_one(&core.db)
                    .await
                    .unwrap();
            assert_eq!(holders, 2, "the note uses both again");
        } else {
            end(&s, tokuly_core::takedown::EXPUNGED_TOPIC, action_id, note).await;
            assert!(assets::find(core, asset_id(&own)).await.unwrap().is_none(), "gone for good");
            assert!(s.served(&shared).await);
        }
    }
}

#[tokio::test]
async fn a_removed_upload_is_shown_again_when_its_takedown_is_reversed() {
    let s = start_screening().await;
    s.say(0.99, 0.0);
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let asset = s.screen(&asset).await;
    s.show(&asset, "notes:note:1").await.unwrap_err();
    assert_eq!(s.check(&asset).await, WITHHELD);
    let action_id = take_down(&s, &[], Some(&asset)).await;
    s.decide(CONTENT_REMOVED, &asset).await;
    // An approval of the case does not get around the takedown.
    s.decide(CONTENT_RELEASED, &asset).await;
    let shown = async || {
        match s.h.get_asset(&s.owner, &asset.id).await {
            Ok(asset) => asset.check == NOTHING && s.served(&asset).await,
            // Taken down, it is gone for its owner too.
            Err(error) => {
                assert_eq!(error.reason, "ASSET_NOT_FOUND");
                false
            }
        }
    };
    assert!(!shown().await);
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, (SubjectType::SUBJECT_TYPE_UPLOAD, asset_id(&asset)))
        .await;
    assert!(shown().await);
    s.h.media.screen_waiting(asset_id(&asset)).await.unwrap();
    assert!(shown().await, "the classifier is not asked again");
}

/// What showed the upload until some time does so until the same time again,
/// and not at all where that passed while it was taken down.
#[tokio::test]
async fn an_upload_with_an_end_keeps_it_through_a_reversed_takedown() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let ends_at = tokuly_core::time::now() + chrono::Duration::hours(1);
    for over in [false, true] {
        let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, if over { 21.0 } else { 13.0 }).await;
        let message = format!("chat:message:{}", Uuid::now_v7());
        assets::attach_until(&core.db, asset_id(&photo), &message, Shown::CHOSEN, Some(ends_at)).await.unwrap();
        settle_files(core, asset_id(&photo)).await;
        let action_id = take_down(&s, &[&message], None).await;
        // Its domain deletes the message.
        assets::detach_holder(&mut core.db.acquire().await.unwrap(), &message).await.unwrap();
        if over {
            sqlx::query(
                "UPDATE media_asset_holders SET ends_at = now() - interval '1 second' WHERE taken_down_by = $1",
            )
            .bind(action_id)
            .execute(&core.db)
            .await
            .unwrap();
        }
        let content = (SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, Uuid::nil());
        end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, content).await;
        let back: Vec<bool> = sqlx::query_scalar(
            "SELECT ends_at IS NOT NULL AND ends_at > now() FROM media_asset_holders WHERE asset_id = $1",
        )
        .bind(asset_id(&photo))
        .fetch_all(&core.db)
        .await
        .unwrap();
        assert_eq!(back, if over { vec![] } else { vec![true] });
        assert!(s.h.media_object(&photo.image.url).await.is_none(), "not where no clock is asked");
    }
}

/// What becomes of a photo that opens once (`assets::attach_addressed`) in every way that files are put away and come
/// back: no way ends with it at a public address, which has no end.
#[tokio::test]
async fn a_photo_that_opens_once_is_never_public_however_it_comes_back() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let upload = (SubjectType::SUBJECT_TYPE_UPLOAD, Uuid::nil());
    let message = async |patch: f32| {
        let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, patch).await;
        let holder = format!("chat:message:{}", Uuid::now_v7());
        assets::attach_addressed(&core.db, asset_id(&photo), &holder, Shown::CHOSEN, None).await.unwrap();
        settle_files(core, asset_id(&photo)).await;
        (photo, holder)
    };
    let public = async |photo: &Asset| {
        s.h.media.sweep_screening().await.unwrap();
        s.h.media_object(&photo.image.url).await.is_some()
    };
    let shows = async |holder: &str| -> bool {
        sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM media_asset_holders WHERE holder = $1 AND addressed AND NOT keeps)",
        )
        .bind(holder)
        .fetch_one(&core.db)
        .await
        .unwrap()
    };

    // The content was taken down and is there again.
    let (photo, holder) = message(13.0).await;
    let action_id = take_down(&s, &[&holder], None).await;
    assets::detach_holder(&mut core.db.acquire().await.unwrap(), &holder).await.unwrap();
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, (SubjectType::SUBJECT_TYPE_NOTE, Uuid::nil())).await;
    assert!(shows(&holder).await && !public(&photo).await, "a takedown of the content, reversed");

    // The upload itself was.
    let (photo, holder) = message(17.0).await;
    let action_id = take_down(&s, &[], Some(&photo)).await;
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, (upload.0, asset_id(&photo))).await;
    assert!(shows(&holder).await && !public(&photo).await, "a takedown of the upload, reversed");

    // Its domain put the content away and has it back.
    let (photo, holder) = message(21.0).await;
    let mut conn = core.db.acquire().await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&holder)).await.unwrap();
    assets::keep(&mut *conn, asset_id(&photo), &holder).await.unwrap();
    assets::show_again(&mut conn, std::slice::from_ref(&holder)).await.unwrap();
    drop(conn);
    assert!(shows(&holder).await && !public(&photo).await, "a deletion, undone");

    // Withheld by screening, and let go.
    let (photo, holder) = message(25.0).await;
    let known = hex::encode(hashes::hash(&shapes(25.0)).unwrap());
    hashes::replace(core, &hashes::parse(&known).unwrap()).await.unwrap();
    s.h.media.screen_waiting(asset_id(&photo)).await.unwrap();
    hashes::replace(core, &[]).await.unwrap();
    assert_eq!(s.check(&photo).await, WITHHELD);
    s.decide(CONTENT_RELEASED, &photo).await;
    assert!(shows(&holder).await && !public(&photo).await, "a case, dismissed");

    // Everyone could see it as well, and cannot any more: it moves, and not into the public bucket.
    let (photo, holder) = message(40.0).await;
    s.h.media.screen_waiting(asset_id(&photo)).await.unwrap();
    s.attach(&photo, "notes:note:once", Shown::as_admitted(Audience::OPEN)).await;
    settle_files(core, asset_id(&photo)).await;
    assert!(public(&photo).await);
    assets::detach_holder(&mut core.db.acquire().await.unwrap(), "notes:note:once").await.unwrap();
    assert!(shows(&holder).await && !public(&photo).await, "narrowed");
    let left = core.storage.list_prefix(Bucket::Media, &format!("img/{}/", photo.id)).await.unwrap();
    assert!(left.is_empty(), "nor at its new place: {left:?}");
}

/// What let go of an upload while the upload was taken down (the message was unsent, the note deleted) does not show it
/// again when that is reversed.
#[tokio::test]
async fn content_that_ended_during_the_takedown_of_its_upload_stays_over() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 13.0).await;
    s.attach(&photo, "chat:message:unsent", Shown::CHOSEN).await;
    let action_id = take_down(&s, &[], Some(&photo)).await;
    assets::detach_holder(&mut core.db.acquire().await.unwrap(), "chat:message:unsent").await.unwrap();
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, (SubjectType::SUBJECT_TYPE_UPLOAD, asset_id(&photo)))
        .await;
    s.h.media.sweep_screening().await.unwrap();
    assert!(s.h.media_object(&photo.image.url).await.is_none(), "nobody shows it");
    assert!(!assets::is_attached(core, asset_id(&photo)).await.unwrap());
}

/// A note was taken down, and the picture in it by itself: giving the note back does not give back the picture.
#[tokio::test]
async fn a_removed_upload_stays_away_when_the_content_that_shows_it_comes_back() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    for note_first in [true, false] {
        let photo = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 13.0).await).await;
        let holder = format!("notes:note:{note_first}");
        s.show(&photo, &holder).await.unwrap();
        let of_note = async || {
            let action_id = take_down(&s, &[&holder], None).await;
            assets::detach_holder(&mut core.db.acquire().await.unwrap(), &holder).await.unwrap();
            action_id
        };
        let (note, upload) = if note_first {
            (of_note().await, take_down(&s, &[], Some(&photo)).await)
        } else {
            let upload = take_down(&s, &[], Some(&photo)).await;
            (of_note().await, upload)
        };
        s.h.media.sweep_screening().await.unwrap();
        let topic = tokuly_core::takedown::RESTORED_TOPIC;
        end(&s, topic, note, (SubjectType::SUBJECT_TYPE_NOTE, Uuid::nil())).await;
        s.h.media.sweep_screening().await.unwrap();
        assert!(!s.served(&photo).await, "note first: {note_first}");
        end(&s, topic, upload, (SubjectType::SUBJECT_TYPE_UPLOAD, asset_id(&photo))).await;
        assert!(s.served(&photo).await, "note first: {note_first}");
    }
}

/// Two notes with the same picture were taken down: whichever comes back brings the picture, and the other's end
/// takes nothing from it.
#[tokio::test]
async fn a_picture_comes_back_with_the_first_of_its_notes_and_stays() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let photo = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 13.0).await).await;
    let mut taken = Vec::new();
    for holder in ["notes:note:1", "notes:note:2"] {
        s.show(&photo, holder).await.unwrap();
    }
    for holder in ["notes:note:1", "notes:note:2"] {
        taken.push(take_down(&s, &[holder], None).await);
        assets::detach_holder(&mut core.db.acquire().await.unwrap(), holder).await.unwrap();
    }
    s.h.media.sweep_screening().await.unwrap();
    assert!(!s.served(&photo).await);
    let note = (SubjectType::SUBJECT_TYPE_NOTE, Uuid::nil());
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, taken[0], note).await;
    assert!(s.served(&photo).await, "the first note shows it");
    end(&s, tokuly_core::takedown::EXPUNGED_TOPIC, taken[1], note).await;
    assert!(s.served(&photo).await && assets::is_attached(core, asset_id(&photo)).await.unwrap());
}

/// Once the removal of an upload is final it is gone, also when the note that showed it comes back after that.
#[tokio::test]
async fn an_upload_whose_removal_is_final_does_not_come_back_with_its_note() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let photo = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 13.0).await).await;
    s.show(&photo, "notes:note:1").await.unwrap();
    let upload = take_down(&s, &[], Some(&photo)).await;
    let note = take_down(&s, &["notes:note:1"], None).await;
    assets::detach_holder(&mut core.db.acquire().await.unwrap(), "notes:note:1").await.unwrap();
    let removed = (SubjectType::SUBJECT_TYPE_UPLOAD, asset_id(&photo));
    end(&s, tokuly_core::takedown::EXPUNGED_TOPIC, upload, removed).await;
    end(&s, tokuly_core::takedown::RESTORED_TOPIC, note, (SubjectType::SUBJECT_TYPE_NOTE, Uuid::nil())).await;
    assert!(!s.served(&photo).await);
    assert!(assets::find(core, asset_id(&photo)).await.unwrap().is_none(), "gone for good");
}

/// Reversing a takedown brings back who saw an upload, not less and not more:
/// one that was only refused to everyone is with its friends again, one that
/// waited for a moderator goes on waiting.
#[tokio::test]
async fn an_upload_with_an_open_case_is_as_visible_after_a_reversed_takedown_as_before() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    let refused = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await).await;
    s.attach(&refused, "notes:note:1", Shown::CHOSEN).await;
    s.open_up("notes:note:1").await.unwrap_err();
    let withheld = s.screen(&s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 17.0).await).await;
    s.show(&withheld, "notes:note:2").await.unwrap_err();
    assert!(s.served(&refused).await && !s.served(&withheld).await);
    for (asset, holder) in [(&refused, "notes:note:1"), (&withheld, "notes:note:2")] {
        let action_id = take_down(&s, &[holder], Some(asset)).await;
        assets::detach_holder(&mut core.db.acquire().await.unwrap(), holder).await.unwrap();
        for event in s.h.app.events("media.asset.hold_changed").await {
            s.h.media.on_hold_event(event).await.unwrap();
        }
        assert!(!s.served(asset).await);
        let note = (SubjectType::SUBJECT_TYPE_NOTE, Uuid::now_v7());
        end(&s, tokuly_core::takedown::RESTORED_TOPIC, action_id, note).await;
    }
    assert!(s.served(&refused).await, "its friends have it back");
    assert!(!s.served(&withheld).await, "nobody has decided yet");
    assert_eq!(s.check(&withheld).await, WITHHELD);
    assert_eq!(s.open_up("notes:note:1").await.unwrap_err().reason, "ASSET_BEING_CHECKED", "nor about the other");
}

#[tokio::test]
async fn private_content_opens_no_case_and_is_not_held_until_it_becomes_public() {
    let s = start_screening().await;
    s.say(0.99, 0.0);
    // Sent in a chat: there at once, screened after, or before it is sent.
    let picked = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 25.0).await;
    assert_eq!(s.screen(&picked).await.check, NOTHING);
    s.attach(&picked, "chat:message:2", Shown::CHOSEN).await;
    let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    assert_eq!(sent.status, AssetStatus::ASSET_STATUS_READY);
    s.attach(&sent, "chat:message:1", Shown::CHOSEN).await;
    let sent = s.screen(&sent).await;
    assert!(sent.check == NOTHING && s.served(&sent).await && s.flagged(&sent).await.is_empty());
    // Someone who received it reports it: the moderators see the picture, not how it was scored.
    s.attach(&sent, "admin:case:1", Shown::CHOSEN).await;
    let evidence = screening::evidence(&s.h.app.core, &["admin:case:1".to_owned()]).await.unwrap();
    let found = evidence[0].screening.as_ref().unwrap();
    assert_eq!((found.model.as_str(), found.sexual, found.violence), ("", None, None));

    // A note for friends, which its author then opens to everyone.
    let note = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 17.0).await;
    s.attach(&note, "notes:note:1", Shown::CHOSEN).await;
    let note = s.screen(&note).await;
    assert!(s.check(&note).await == CHOSEN_ONLY && s.flagged(&note).await.is_empty());
    assert!(s.h.get_asset(&s.other, &note.id).await.unwrap().check == NOTHING, "its friends are told nothing");
    assert_eq!(s.open_up("notes:note:1").await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    assert_eq!(s.flagged(&note).await.len(), 1);
}

/// Opening what friends see is refused and is a case; the friends lose nothing
/// by it, until and unless a moderator removes it.
#[tokio::test]
async fn a_refused_change_of_audience_leaves_the_upload_with_those_who_saw_it() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    let picture = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let picture = s.screen(&picture).await;
    s.attach(&picture, "notes:note:1", Shown::CHOSEN).await;
    // Tried twice, and posted anew: one case, about the attempt.
    for _ in 0..2 {
        assert_eq!(s.open_up("notes:note:1").await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    }
    assert_eq!(s.show(&picture, "notes:note:2").await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    let flagged = s.flagged(&picture).await;
    assert!(flagged.len() == 1 && flagged[0].refused && !flagged[0].held);
    let still_there = async || {
        assert!(s.served(&picture).await, "its URL answers its friends as before");
        let theirs = s.h.get_asset(&s.other, &picture.id).await.unwrap();
        assert!(
            theirs.check == NOTHING && theirs.status == AssetStatus::ASSET_STATUS_READY,
            "and they are told nothing"
        );
    };
    s.h.media.sweep_screening().await.unwrap();
    s.h.media
        .backfill_batch(screening::Backfill { before: None, remaining: None, again: true, run: Uuid::now_v7() })
        .await
        .unwrap();
    still_there().await;
    assert_eq!(s.check(&picture).await, CHOSEN_ONLY);
    // To other chosen people the score does nothing, before the decision as after it.
    s.attach(&picture, "chat:message:1", Shown::CHOSEN).await;
    // Nobody gets past the gate meanwhile without asking it.
    let mut conn = core.db.acquire().await.unwrap();
    let unasked = assets::set_shown(&mut conn, "notes:note:1", Shown::as_admitted(Audience::OPEN)).await;
    assert_eq!(unasked.unwrap_err().reason, "ASSET_BEING_CHECKED");
    let evidence = screening::evidence(core, &["media:review".to_owned()]).await.unwrap();
    let found = evidence[0].screening.as_ref().unwrap();
    assert!(!evidence[0].held && found.refused && found.sexual == Some(0.99));

    s.decide(CONTENT_RELEASED, &picture).await;
    assert_eq!(s.check(&picture).await, NOTHING);
    s.open_up("notes:note:1").await.unwrap();
    still_there().await;
    assert_eq!(s.flagged(&picture).await.len(), 1);

    let removed = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 25.0).await;
    let removed = s.screen(&removed).await;
    s.attach(&removed, "notes:note:3", Shown::CHOSEN).await;
    s.open_up("notes:note:3").await.unwrap_err();
    s.decide(CONTENT_REMOVED, &removed).await;
    assert!(!s.served(&removed).await, "removing it is for everybody");
}

/// Opened, or posted anew, while it is being screened: never open and there for
/// everyone in the end, whichever comes first.
#[tokio::test]
async fn an_audience_that_changes_during_the_screening_does_not_get_past_it() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    for round in 0..6u8 {
        // One that is there at once, and one that waits for its screening.
        let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
        let posted = s.upload(AssetPurpose::ASSET_PURPOSE_THUMBNAIL, 25.0).await;
        let (question, short) = (format!("ask:question:{round}"), format!("shorts:short:{round}"));
        s.attach(&sent, &question, Shown::CHOSEN).await;
        let (opened, shown, first, second) = tokio::join!(
            s.open_up(&question),
            s.show(&posted, &short),
            s.h.media.screen_waiting(asset_id(&sent)),
            s.h.media.screen_waiting(asset_id(&posted)),
        );
        first.unwrap();
        second.unwrap();
        assert_eq!(opened.unwrap_err().reason, "ASSET_BEING_CHECKED");
        assert!(s.served(&sent).await, "who got it keeps it");
        // Stored before the score was known, or refused after: withheld both ways.
        if let Err(refused) = shown {
            assert_eq!(refused.reason, "ASSET_BEING_CHECKED");
        }
        assert_eq!(s.check(&posted).await, WITHHELD);
        assert_eq!(s.flagged(&posted).await.len(), 1);
        let open: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM media_asset_holders h JOIN media_assets a ON a.id = h.asset_id
             WHERE h.open AND a.held_at IS NULL",
        )
        .fetch_one(&core.db)
        .await
        .unwrap();
        assert_eq!(open, 0);
    }
}

/// A clip follows its stream: when that is public there is nobody to refuse, so
/// what the score forbids is withheld, also after an attempt that left it alone.
#[tokio::test]
async fn what_was_opened_by_something_else_is_withheld() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    for (seed, tried_before) in [(40.0, false), (25.0, true)] {
        let clip = s.upload(AssetPurpose::ASSET_PURPOSE_THUMBNAIL, seed).await;
        let clip = s.screen(&clip).await;
        let holder = format!("live:clip:{}", clip.id);
        s.attach(&clip, &holder, Shown::CHOSEN).await;
        if tried_before {
            s.open_up(&holder).await.unwrap_err();
            assert!(s.served(&clip).await);
        }
        let shown = assets::admit_opened(core, &holder, Audience::OPEN).await.unwrap();
        let mut conn = core.db.acquire().await.unwrap();
        assets::set_shown(&mut conn, &holder, shown).await.unwrap();
        assert!(!s.served(&clip).await && s.check(&clip).await == WITHHELD);
        let flagged = s.flagged(&clip).await;
        assert_eq!(flagged.len(), 1 + usize::from(tried_before), "the case learns that it is held now");
        assert!(flagged.last().unwrap().held);
    }
}

/// Posted to everyone and to friends in the same moment: whichever comes
/// first, everyone does not see it, there is one case, and friends either have
/// it or were refused.
#[tokio::test]
async fn an_open_and_a_chosen_use_at_once_end_in_one_of_two_ways() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    for round in 0..6u8 {
        let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
        let asset = s.screen(&asset).await;
        let (open, friends) = (format!("notes:note:open{round}"), format!("notes:note:friends{round}"));
        let (opened, sent) =
            tokio::join!(s.show(&asset, &open), assets::attach(&core.db, asset_id(&asset), &friends, Shown::CHOSEN),);
        assert_eq!(opened.unwrap_err().reason, "ASSET_BEING_CHECKED");
        let flagged = s.flagged(&asset).await;
        assert_eq!(flagged.len(), 1);
        assert_eq!(sent.is_ok(), flagged[0].refused, "who has it keeps it");
        assert_eq!((s.served(&asset).await, flagged[0].held), (sent.is_ok(), sent.is_err()));
    }
}

#[tokio::test]
async fn a_known_hash_is_held_everywhere_and_kept_through_its_removal() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let known = hex::encode(hashes::hash(&shapes(40.0)).unwrap());
    hashes::replace(core, &hashes::parse(&known).unwrap()).await.unwrap();
    assert_eq!(hashes::info(core).await.unwrap().unwrap().hashes, 1);

    let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    s.attach(&sent, "chat:message:1", Shown::CHOSEN).await;
    assert!(s.served(&sent).await);
    let held = s.screen(&sent).await;
    assert!(held.check == WITHHELD && !s.served(&sent).await, "withdrawn from the conversation");
    let flagged = s.flagged(&sent).await;
    assert!(flagged.len() == 1 && flagged[0].matched && flagged[0].held && flagged[0].sexual.is_none());
    assert_eq!(*s.told.asked.lock(), 0, "matched before the classifier was asked");

    // Removed, it stays with its case until the case lets go.
    assets::keep(&core.db, asset_id(&sent), "admin:case:1").await.unwrap();
    s.decide(CONTENT_REMOVED, &sent).await;
    s.h.media.sweep().await.unwrap();
    let evidence = screening::evidence(core, &["admin:case:1".to_owned()]).await.unwrap();
    assert!(evidence[0].screening.as_ref().unwrap().matched);
    let holders = ["admin:case:1".to_owned()];
    let kept = screening::view(core, &holders, asset_id(&sent)).await.unwrap().unwrap().image().unwrap().url;
    let kept = &kept;
    assert!(screening::view(core, &["admin:case:2".to_owned()], asset_id(&sent)).await.unwrap().is_none());
    assert!(s.h.http.get(kept).send().await.unwrap().status().is_success());
    assets::detach_holder(&mut core.db.acquire().await.unwrap(), "admin:case:1").await.unwrap();
    s.h.media.sweep().await.unwrap();
    assert!(!s.h.http.get(kept).send().await.unwrap().status().is_success());
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM media_screenings").fetch_one(&core.db).await.unwrap();
    assert_eq!(left, 0, "nothing is left of what it looked like");

    // Another picture is not on the list; an emptied list matches nothing.
    let other = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 17.0).await;
    assert_eq!(s.screen(&other).await.check, NOTHING);
    hashes::replace(core, &[]).await.unwrap();
    let again = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    assert_eq!(s.screen(&again).await.check, NOTHING);
}

#[tokio::test]
async fn while_it_cannot_be_screened_a_public_upload_keeps_waiting() {
    let s = start_screening().await;
    s.told.broken.store(true, Ordering::SeqCst);
    let waiting = s.upload(AssetPurpose::ASSET_PURPOSE_AVATAR, 40.0).await;
    let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 17.0).await;
    for asset in [&waiting, &sent] {
        s.screen(asset).await;
    }
    s.h.media.sweep_screening().await.unwrap();
    s.h.media.sweep().await.unwrap();
    let status = async |asset: &Asset| s.h.get_asset(&s.owner, &asset.id).await.unwrap().status;
    assert_eq!(status(&waiting).await, AssetStatus::ASSET_STATUS_PROCESSING, "not shown unscreened, nor failed");
    assert_eq!(status(&sent).await, AssetStatus::ASSET_STATUS_READY);

    s.told.broken.store(false, Ordering::SeqCst);
    assert_eq!(s.screen(&waiting).await.status, AssetStatus::ASSET_STATUS_READY);
}

#[tokio::test]
async fn frames_of_videos_and_animations_are_looked_at() {
    let s = start_screening().await;
    let gif =
        s.h.upload_and_process(&s.owner, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, "a.gif", "image/gif", gif(64, 64, 20))
            .await;
    assert_eq!(s.screen(&gif).await.status, AssetStatus::ASSET_STATUS_READY);
    assert_eq!(std::mem::take(&mut *s.told.asked.lock()), 16);

    let dir = fixture_dir();
    let path = dir.path().join("v.mp4");
    let out = path.to_str().unwrap();
    ffmpeg(&["-f", "lavfi", "-i", "testsrc=size=320x240:rate=10:duration=4", "-pix_fmt", "yuv420p", out]).await;
    let bytes = std::fs::read(&path).unwrap();
    s.say(0.99, 0.0);
    let video =
        s.h.upload_and_process(&s.owner, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO, "v.mp4", "video/mp4", bytes).await;
    assert_eq!(video.status, AssetStatus::ASSET_STATUS_PROCESSING);
    let video = s.screen(&video).await;
    assert!(video.check == CHOSEN_ONLY && s.show(&video, "notes:note:1").await.is_err());
    assert!(*s.told.asked.lock() >= 2, "the poster and at least a frame");
    assert!(s.check(&video).await == WITHHELD, "held before anyone was shown it");
    let hls: String = sqlx::query_scalar("SELECT video ->> 'hlsUrl' FROM media_assets WHERE id = $1")
        .bind(asset_id(&video))
        .fetch_one(&s.h.app.core.db)
        .await
        .unwrap();
    assert!(!s.h.media_response(&hls).await.status().is_success());
}

#[tokio::test]
async fn a_short_video_is_screened_before_it_plays_and_a_later_hold_takes_all_of_it() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let dir = fixture_dir();
    let clip = video(dir.path(), "v.mp4", VideoSpec { size: "640x360", seconds: 2, rate: 10, audio: true }).await;
    let bytes = read(&clip).await;
    let asset = s.h.upload(&s.owner, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO, "v.mp4", "video/mp4", bytes).await;
    let id = asset_id(&asset);
    let status = async || s.h.get_asset(&s.owner, &asset.id).await.unwrap().status;
    let objects =
        async |bucket, prefix: &str| core.storage.list_prefix(bucket, &format!("{prefix}video/{id}/")).await.unwrap();

    // The first rung is made, and shown to nobody; nor does the rest start.
    process_step(&s.h.media, id).await.unwrap();
    process_step(&s.h.media, id).await.unwrap();
    let waiting = s.h.get_asset(&s.owner, &asset.id).await.unwrap();
    assert_eq!(waiting.status, AssetStatus::ASSET_STATUS_PROCESSING);
    assert!(waiting.url.is_empty() && waiting.video.is_unset(), "no URL before it was looked at");
    assert!(s.h.get_asset(&s.other, &asset.id).await.is_err());
    assert!(s.h.app.events(ASSET_PLAYABLE).await.is_empty());
    assert!(!objects(Bucket::Media, "").await.iter().any(|key| key.contains("/240p/")));

    let shown = s.screen(&asset).await;
    assert_eq!(shown.status, AssetStatus::ASSET_STATUS_PLAYABLE);
    assert_eq!(s.h.app.events(ASSET_PLAYABLE).await.len(), 1);
    assert!(s.h.app.events(ASSET_READY).await.is_empty());
    s.show(&asset, "notes:note:1").await.unwrap();

    // A later look finds something while the second step is running.
    s.say(0.99, 0.0);
    let hold = async {
        while !crate::playable::claimed(&s.h, id).await {
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
        s.h.media
            .backfill_batch(screening::Backfill { before: None, remaining: None, again: true, run: Uuid::now_v7() })
            .await
            .unwrap();
    };
    let (step, ()) = tokio::join!(process_step(&s.h.media, id), hold);
    step.unwrap();
    let held = s.h.get_asset(&s.owner, &asset.id).await.unwrap();
    assert!(held.check == WITHHELD);
    assert!(s.h.get_asset(&s.other, &asset.id).await.is_err());
    assert_eq!(objects(Bucket::Media, "").await, Vec::<String>::new(), "every rung is withdrawn");
    assert!(!objects(Bucket::Private, "held/").await.is_empty());
    // Nobody works on it before it is given back.
    let before = status().await;
    process_step(&s.h.media, id).await.unwrap();
    assert_eq!(status().await, before);

    s.decide(CONTENT_RELEASED, &asset).await;
    process_step(&s.h.media, id).await.unwrap();
    let ready = s.h.get_asset(&s.other, &asset.id).await.unwrap();
    assert_eq!(ready.status, AssetStatus::ASSET_STATUS_READY);
    let ready = ready.video.as_option().unwrap();
    assert_eq!(ready.renditions.len(), 3, "360p, 240p and the sound");
    for url in [&ready.hls_url, &ready.mp4_url, &ready.renditions[0].url, &ready.renditions[1].url] {
        assert!(s.h.media_object(url).await.is_some(), "{url}");
    }
}

#[tokio::test]
async fn what_a_failed_second_step_wrote_for_a_held_video_does_not_stay_public() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let dir = fixture_dir();
    let clip = video(dir.path(), "v.mp4", VideoSpec { size: "320x240", seconds: 2, rate: 10, audio: false }).await;
    let bytes = read(&clip).await;
    let asset = s.h.upload(&s.owner, AssetPurpose::ASSET_PURPOSE_STORY, "v.mp4", "video/mp4", bytes).await;
    let id = asset_id(&asset);
    process_step(&s.h.media, id).await.unwrap();
    s.screen(&asset).await;
    s.show(&asset, "notes:story:1").await.unwrap();
    let public = async || core.storage.list_prefix(Bucket::Media, &format!("video/{id}/")).await.unwrap();
    let write = async || {
        let late = format!("video/{id}/hls/1080p/seg_00000.m4s");
        core.storage.put(Bucket::Media, &late, "late", "video/iso.segment").await.unwrap();
    };

    // A worker is on the second step when the video is withheld, and writes on after that.
    assert_eq!(claim_next_transcode(core, 2, 1).await.unwrap(), Some(id));
    s.say(0.99, 0.0);
    s.h.media
        .backfill_batch(screening::Backfill { before: None, remaining: None, again: true, run: Uuid::now_v7() })
        .await
        .unwrap();
    assert!(s.h.get_asset(&s.owner, &asset.id).await.unwrap().check == WITHHELD);
    assert!(public().await.is_empty());
    write().await;

    // Its try fails, and it cannot move what it wrote either: the sweep does.
    release_claim(core, id).await.unwrap();
    sqlx::query("UPDATE media_assets SET heartbeat_at = heartbeat_at - interval '1 hour' WHERE id = $1")
        .bind(id)
        .execute(&core.db)
        .await
        .unwrap();
    s.h.media.sweep_screening().await.unwrap();
    assert!(public().await.is_empty(), "withheld with the rest");
    let held = format!("held/video/{id}/hls/1080p/seg_00000.m4s");
    assert!(core.storage.get(Bucket::Private, &held).await.is_ok());

    // Given back, all of it is, and the second step is done after all.
    s.decide(CONTENT_RELEASED, &asset).await;
    process_step(&s.h.media, id).await.unwrap();
    let ready = s.h.get_asset(&s.other, &asset.id).await.unwrap();
    assert_eq!(ready.status, AssetStatus::ASSET_STATUS_READY);
}

#[tokio::test]
async fn switched_off_nothing_is_screened_and_what_waits_is_let_go() {
    let h = start().await;
    let _turn = alone(&h).await;
    let owner = h.app.user("owner").await;
    let picture = png_of(&shapes(40.0));
    let known = hex::encode(hashes::hash(&shapes(40.0)).unwrap());
    hashes::replace(&h.app.core, &hashes::parse(&known).unwrap()).await.unwrap();
    let upload = async || {
        h.upload_and_process(&owner, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, "a.png", "image/png", picture.clone())
            .await
    };
    let shown = upload().await;
    assert_eq!(shown.status, AssetStatus::ASSET_STATUS_READY);
    // Waiting from when screening was on.
    let id = Uuid::parse_str(&shown.id).unwrap();
    sqlx::query("UPDATE media_assets SET status = $2, screening_since = now() WHERE id = $1")
        .bind(id)
        .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
        .execute(&h.app.core.db)
        .await
        .unwrap();
    h.media.sweep_screening().await.unwrap();
    assert_eq!(h.get_asset(&owner, &shown.id).await.unwrap().status, AssetStatus::ASSET_STATUS_READY);
    let screened: i64 =
        sqlx::query_scalar("SELECT count(*) FROM media_screenings").fetch_one(&h.app.core.db).await.unwrap();
    assert_eq!(screened, 0);
    assert_eq!(h.media.queue_backfill(None, false).await.unwrap_err().reason, "SCREENING_OFF");
}

#[tokio::test]
async fn the_backfill_screens_what_was_stored_before_in_batches() {
    let s = start_screening().await;
    s.say(0.85, 0.0);
    let old = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    s.attach(&old, "notes:note:1", Shown::CHOSEN).await;
    let mut conn = s.h.app.core.db.acquire().await.unwrap();
    // As before screening: not waiting, and shown to everyone.
    sqlx::query("UPDATE media_assets SET screening_since = NULL").execute(&mut *conn).await.unwrap();
    sqlx::query("UPDATE media_asset_holders SET open = true").execute(&mut *conn).await.unwrap();
    s.h.media.queue_backfill(Some(10), false).await.unwrap();
    s.h.media
        .backfill_batch(screening::Backfill { before: None, remaining: Some(10), again: false, run: Uuid::now_v7() })
        .await
        .unwrap();
    assert_eq!(s.flagged(&old).await.len(), 1);
}

#[tokio::test]
async fn private_content_is_not_opened_before_it_was_screened() {
    let s = start_screening().await;
    let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    s.attach(&sent, "ask:question:1", Shown::CHOSEN).await;
    assert_eq!(s.open_up("ask:question:1").await.unwrap_err().reason, "ASSET_BEING_CHECKED");
    s.screen(&sent).await;
    assert!(s.flagged(&sent).await.is_empty(), "waiting is no finding");
    s.open_up("ask:question:1").await.unwrap();
}

/// The score of an upload that nobody meant for everyone is nobody's business:
/// no case, no evidence, no way to look at it, and it goes with the upload.
#[tokio::test]
async fn an_upload_that_was_never_shown_openly_is_no_case_and_its_score_goes_with_it() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.99);
    let unused = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let unused = s.screen(&unused).await;
    let friends = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 25.0).await;
    let friends = s.screen(&friends).await;
    let shown = assets::admit(core, &[asset_id(&friends)], Audience::CHOSEN).await.unwrap();
    s.attach(&friends, "notes:note:1", shown).await;
    // Whatever else runs over them: the sweeps, and a second look.
    s.h.media.sweep_screening().await.unwrap();
    s.h.media
        .backfill_batch(screening::Backfill { before: None, remaining: None, again: true, run: Uuid::now_v7() })
        .await
        .unwrap();
    for asset in [&unused, &friends] {
        assert_eq!(s.check(asset).await, CHOSEN_ONLY);
        assert!(s.flagged(asset).await.is_empty() && s.served(asset).await);
        let holders = ["media:review".to_owned(), format!("admin:case:{}", asset.id)];
        assert!(screening::view(core, &holders, asset_id(asset)).await.unwrap().is_none());
        assert!(screening::evidence(core, &holders).await.unwrap().is_empty());
    }
    let asked: i64 = sqlx::query_scalar("SELECT count(*) FROM media_screenings WHERE case_opened_at IS NOT NULL")
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(asked, 0);
    assert_eq!(s.h.get_asset(&s.other, &unused.id).await.unwrap_err().reason, "ASSET_NOT_FOUND");
    assert!(s.h.get_asset(&s.other, &friends.id).await.is_ok(), "those it was sent to see it");

    sqlx::query("UPDATE media_assets SET ready_at = now() - interval '3 days' WHERE id = $1")
        .bind(asset_id(&unused))
        .execute(&core.db)
        .await
        .unwrap();
    assert_eq!(s.h.media.sweep().await.unwrap().unattached_assets, 1);
    let left: Vec<Uuid> =
        sqlx::query_scalar("SELECT asset_id FROM media_screenings").fetch_all(&core.db).await.unwrap();
    assert_eq!(left, [asset_id(&friends)]);
}

/// Several tries at once are one case, and the hold outlives the rollback of
/// every one of them.
#[tokio::test]
async fn showing_openly_what_the_score_forbids_is_refused_and_one_case() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.say(0.99, 0.0);
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let asset = s.screen(&asset).await;
    let tries = futures::future::join_all((0..6).map(|n| {
        let s = &s;
        let asset = &asset;
        async move { s.show(asset, &format!("notes:note:{n}")).await }
    }));
    assert!(tries.await.into_iter().all(|tried| tried.unwrap_err().reason == "ASSET_BEING_CHECKED"));
    let flagged = s.flagged(&asset).await;
    assert!(flagged.len() == 1 && flagged[0].held && flagged[0].owner_id == Some(s.owner.id));
    assert!(screening::holders_of(core, asset_id(&asset)).await.unwrap().is_empty(), "no try left a reference");
    assert!(!s.served(&asset).await && s.check(&asset).await == WITHHELD);

    // Meant for a place that hides its uploader: so does the case.
    let anonymous = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 25.0).await;
    s.screen(&anonymous).await;
    let readers = Audience::OPEN.unnamed_if(true);
    assert!(assets::admit(core, &[asset_id(&anonymous)], readers).await.is_err());
    assert_eq!(s.flagged(&anonymous).await[0].owner_id, None);
    for (asset, about) in
        [(&anonymous, Authorship::hidden(Some(s.owner.id))), (&asset, Authorship::named(Some(s.owner.id)))]
    {
        assert_eq!(assets::authorship_of(core, asset_id(asset)).await.unwrap(), about);
    }
}

/// The message is unsent, or the group has another picture, before screening looks: what showed the upload hid whose it
/// was, and so does its case.
#[tokio::test]
async fn what_was_shown_without_a_name_is_a_case_without_one_when_what_showed_it_is_gone() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let unnamed = Shown::chosen_unnamed_if(true);
    for (seed, shown, is_replaced) in [(40.0, unnamed, false), (25.0, unnamed, true), (31.0, Shown::CHOSEN, false)] {
        let known = hex::encode(hashes::hash(&shapes(seed)).unwrap());
        hashes::replace(core, &hashes::parse(&known).unwrap()).await.unwrap();
        let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, seed).await;
        let holder = format!("chat:message:{seed}");
        s.attach(&photo, &holder, shown).await;
        let mut conn = core.db.acquire().await.unwrap();
        if is_replaced {
            assets::replace(&mut conn, &holder, &[], shown).await.unwrap();
        } else {
            assets::detach_holder(&mut conn, &holder).await.unwrap();
        }
        drop(conn);
        s.h.media.sweep_screening().await.unwrap();
        s.h.media.screen_waiting(asset_id(&photo)).await.unwrap();
        let flagged = s.flagged(&photo).await;
        let named = (shown == Shown::CHOSEN).then_some(s.owner.id);
        assert_eq!(flagged.iter().map(|flagged| flagged.owner_id).collect::<Vec<_>>(), [named], "{seed}");
    }
}

/// Attaching looks again: whoever did not ask, or asked before the score or
/// the audience changed, gets nothing past the gate.
#[tokio::test]
async fn attaching_refuses_what_the_gate_was_not_asked_about() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let early = assets::admit(core, &[asset_id(&asset)], Audience::OPEN).await.unwrap();
    s.say(0.99, 0.0);
    let asset = s.screen(&asset).await;
    for shown in [early, Shown::as_admitted(Audience::OPEN)] {
        let refused = assets::attach(&core.db, asset_id(&asset), "notes:note:1", shown).await.unwrap_err();
        assert_eq!(refused.reason, "ASSET_BEING_CHECKED");
    }
    s.attach(&asset, "notes:note:1", Shown::CHOSEN).await;
    let mut conn = core.db.acquire().await.unwrap();
    let opened = assets::set_shown(&mut conn, "notes:note:1", Shown::as_admitted(Audience::OPEN)).await;
    assert_eq!(opened.unwrap_err().reason, "ASSET_BEING_CHECKED");
    assert!(s.served(&asset).await && s.flagged(&asset).await.is_empty(), "nothing was recorded");
    // Taken away by the change that opens the rest, it does not stand in its way.
    assets::admit_held_by(core, "notes:note:1", &[asset_id(&asset)], Audience::OPEN).await.unwrap();
}

/// Posted while its files are still made (a short, a video): there is nothing
/// to refuse, so what the score forbids is withheld when it is known.
#[tokio::test]
async fn what_was_posted_before_it_was_screened_is_withheld_when_it_is() {
    let s = start_screening().await;
    s.say(0.99, 0.0);
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_THUMBNAIL, 40.0).await;
    s.show(&asset, "shorts:short:1").await.unwrap();
    let asset = s.screen(&asset).await;
    assert_eq!((asset.status, asset.check), (AssetStatus::ASSET_STATUS_PROCESSING.into(), WITHHELD.into()));
    assert_eq!(s.flagged(&asset).await.len(), 1);
}

#[tokio::test]
async fn what_cannot_be_read_is_given_up_on() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let waiting = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    let sent = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 17.0).await;
    let killer = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 25.0).await;
    for asset in [&waiting, &sent] {
        for key in core.storage.list_prefix(Bucket::Media, &format!("img/{}/", asset.id)).await.unwrap() {
            core.storage.put(Bucket::Media, &key, "not a picture", "image/webp").await.unwrap();
        }
    }
    // As if three readings had ended the process.
    sqlx::query("UPDATE media_assets SET screening_attempts = 3 WHERE id = $1")
        .bind(asset_id(&killer))
        .execute(&core.db)
        .await
        .unwrap();
    let failed = s.screen(&waiting).await;
    assert_eq!((failed.status, failed.error.as_str()), (AssetStatus::ASSET_STATUS_FAILED.into(), "PROCESSING_FAILED"));
    assert_eq!(s.screen(&killer).await.status, AssetStatus::ASSET_STATUS_FAILED);
    assert_eq!(s.screen(&sent).await.status, AssetStatus::ASSET_STATUS_READY, "it was shown at once and stays");
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM media_assets WHERE screening_since IS NOT NULL")
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(left, 0, "nothing holds up the others");
}

#[tokio::test]
async fn an_upload_let_out_is_published_after_a_crash() {
    let s = start_screening().await;
    let asset = s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    s.screen(&asset).await;
    // The process that screened it ended before it announced it.
    sqlx::query("UPDATE media_assets SET status = $2, ready_at = NULL WHERE id = $1")
        .bind(asset_id(&asset))
        .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
        .execute(&s.h.app.core.db)
        .await
        .unwrap();
    s.h.media.sweep_screening().await.unwrap();
    assert_eq!(s.h.get_asset(&s.owner, &asset.id).await.unwrap().status, AssetStatus::ASSET_STATUS_READY);
}

#[tokio::test]
async fn the_backfill_stops_while_the_server_cannot_screen() {
    let s = start_screening().await;
    let old = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    sqlx::query("UPDATE media_assets SET screening_since = NULL").execute(&s.h.app.core.db).await.unwrap();
    s.told.broken.store(true, Ordering::SeqCst);
    let batch = screening::Backfill { before: None, remaining: None, again: false, run: Uuid::now_v7() };
    assert!(s.h.media.backfill_batch(batch.clone()).await.is_err(), "the job is tried again");
    s.told.broken.store(false, Ordering::SeqCst);
    s.h.media.backfill_batch(batch).await.unwrap();
    let screened: i64 = sqlx::query_scalar("SELECT count(*) FROM media_screenings WHERE asset_id = $1")
        .bind(asset_id(&old))
        .fetch_one(&s.h.app.core.db)
        .await
        .unwrap();
    assert_eq!(screened, 1);
}

#[tokio::test]
async fn how_long_uploads_wait_is_told_after_ten_minutes() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 40.0).await;
    assert!(screening::stalled_since(core).await.unwrap().is_none());
    sqlx::query("UPDATE media_assets SET screening_since = now() - interval '11 minutes'")
        .execute(&core.db)
        .await
        .unwrap();
    assert!(screening::stalled_since(core).await.unwrap().is_some());
}

/// What a message that disappears does to its uploads (`assets::withdraw`).
#[tokio::test]
async fn a_withdrawn_upload_is_there_for_nobody_and_goes_once_no_evidence_keeps_it() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    let photo = s.screen(&photo).await;
    let id = asset_id(&photo);
    let (first, second) = ("chat:message:1".to_owned(), "chat:message:2".to_owned());
    let (report, case) = ("engagement:report:1", "admin:case:1");
    for holder in [&first, &second] {
        s.attach(&photo, holder, Shown::CHOSEN).await;
    }
    let mut conn = core.db.acquire().await.unwrap();

    // A forward is a message of its own, and shows it on.
    assets::withdraw(&mut conn, std::slice::from_ref(&first)).await.unwrap();
    s.h.media.sweep_screening().await.unwrap();
    assert!(s.served(&photo).await);
    assets::keep(&core.db, id, report).await.unwrap();

    assets::withdraw(&mut conn, std::slice::from_ref(&second)).await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&second)).await.unwrap();
    s.h.media.sweep_screening().await.unwrap();
    assert!(!s.served(&photo).await, "whoever kept the address gets nothing");
    assert!(s.h.get_asset(&s.owner, &photo.id).await.is_err(), "its owner included");
    assert!(assets::find_many(core, &[id]).await.unwrap().is_empty());
    let exporter = core.exporters.all().into_iter().find(|exporter| exporter.name() == "media").unwrap();
    assert!(!exporter.export(s.owner.id).await.unwrap().to_string().contains(&photo.id));
    let again = assets::attach(&core.db, id, "chat:message:3", Shown::CHOSEN).await;
    assert_eq!(again.unwrap_err().reason, "ASSET_NOT_FOUND", "there is no way back");

    // The messages are erased, the report becomes a case.
    assert_eq!(assets::detach_holders(&mut conn, &[first, second]).await.unwrap(), 2);
    assets::hand_over(&mut conn, report, case).await.unwrap();
    assets::hand_over(&mut conn, report, case).await.unwrap();
    s.h.media.sweep().await.unwrap();
    let holders = [case.to_owned()];
    let evidence = assets::view(core, &holders, id).await.unwrap().expect("the case still has it");
    assert!(s.h.http.get(evidence.image().unwrap().url).send().await.unwrap().status().is_success());

    // Nothing keeps it any more: gone at the next sweep.
    assert_eq!(assets::detach_holder(&mut conn, case).await.unwrap(), 1);
    drop(conn);
    s.h.media.sweep().await.unwrap();
    assert!(
        core.storage.list_prefix(Bucket::Private, "held/").await.unwrap().iter().all(|key| !key.contains(&photo.id))
    );
    let deleted: bool = sqlx::query_scalar("SELECT purged_at IS NOT NULL FROM media_assets WHERE id = $1")
        .bind(id)
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert!(deleted);
}

#[tokio::test]
async fn what_is_withdrawn_before_it_was_screened_is_screened_before_it_goes() {
    let s = start_screening().await;
    let known = hex::encode(hashes::hash(&shapes(40.0)).unwrap());
    hashes::replace(&s.h.app.core, &hashes::parse(&known).unwrap()).await.unwrap();
    let photo = s.upload(AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, 40.0).await;
    let message = "chat:message:1".to_owned();
    s.attach(&photo, &message, Shown::CHOSEN).await;
    let mut conn = s.h.app.core.db.acquire().await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&message)).await.unwrap();
    assets::detach_holder(&mut conn, &message).await.unwrap();
    drop(conn);
    s.h.media.sweep_screening().await.unwrap();
    s.h.media.sweep().await.unwrap();

    s.h.media.screen_waiting(asset_id(&photo)).await.unwrap();
    let flagged = s.flagged(&photo).await;
    assert!(flagged.len() == 1 && flagged[0].matched, "a short time does not get it past the list");
    s.h.media.sweep().await.unwrap();
    assert!(assets::is_attached(&s.h.app.core, asset_id(&photo)).await.unwrap(), "kept for its case");
    // Let go by a moderator, it does not come back.
    s.decide(CONTENT_RELEASED, &photo).await;
    assert!(!s.served(&photo).await);
}

#[tokio::test]
async fn what_a_second_step_wrote_for_a_withdrawn_video_does_not_stay_public() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let dir = fixture_dir();
    let clip = video(dir.path(), "v.mp4", VideoSpec { size: "320x240", seconds: 2, rate: 10, audio: false }).await;
    let asset =
        s.h.upload(&s.owner, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, "v.mp4", "video/mp4", read(&clip).await).await;
    let id = asset_id(&asset);
    process_step(&s.h.media, id).await.unwrap();
    let message = "chat:message:1".to_owned();
    s.attach(&asset, &message, Shown::CHOSEN).await;
    assert_eq!(claim_next_transcode(core, 2, 1).await.unwrap(), Some(id));
    let mut conn = core.db.acquire().await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&message)).await.unwrap();
    drop(conn);
    s.h.media.sweep_screening().await.unwrap();
    let late = format!("video/{id}/hls/1080p/seg_00000.m4s");
    core.storage.put(Bucket::Media, &late, "late", "video/iso.segment").await.unwrap();
    release_claim(core, id).await.unwrap();
    sqlx::query("UPDATE media_assets SET heartbeat_at = heartbeat_at - interval '1 hour' WHERE id = $1")
        .bind(id)
        .execute(&core.db)
        .await
        .unwrap();
    s.h.media.sweep_screening().await.unwrap();
    assert!(core.storage.list_prefix(Bucket::Media, &format!("video/{id}/")).await.unwrap().is_empty());
    assert_eq!(claim_next_transcode(core, 2, 1).await.unwrap(), None, "nothing more is made of it");
}

/// Files of other servers go the way of uploads. They are nobody's here, and
/// whoever follows their author may see them: open from the start.
struct Elsewhere {
    s: Screened,
    site: String,
    local: Box<dyn Fn(&str) -> String>,
}

async fn elsewhere() -> Elsewhere {
    let cfg = MediaConfig {
        screening_device: ScreeningDevice::Cpu,
        link_preview_allow_loopback: true,
        ..MediaConfig::default()
    };
    let s = screening_with(cfg).await;
    let local = Box::new(this_instance(&s.h).await);
    Elsewhere { site: other_server().await, local, s }
}

impl Elsewhere {
    fn address(&self, kind: Kind, name: &str) -> String {
        (self.local)(&proxy_url(&self.s.h.app.core, kind, &format!("{}/{name}", self.site)))
    }

    async fn get(&self, kind: Kind, name: &str) -> reqwest::Response {
        self.s.h.http.get(self.address(kind, name)).send().await.unwrap()
    }

    /// How it stands with a file, without waiting; asks for it when nobody has.
    async fn stands(&self, kind: Kind, name: &str) -> u16 {
        self.s.h.http.head(self.address(kind, name)).send().await.unwrap().status().as_u16()
    }

    async fn asset(&self, name: &str) -> Uuid {
        sqlx::query_scalar("SELECT asset_id FROM media_remote_files WHERE url = $1")
            .bind(format!("{}/{name}", self.site))
            .fetch_one(&self.s.h.app.core.db)
            .await
            .unwrap()
    }

    /// Asks for a file and has it fetched and looked at.
    async fn look(&self, kind: Kind, name: &str) -> Asset {
        assert_eq!(self.stands(kind, name).await, 503, "not shown before it was looked at");
        let id = self.asset(name).await;
        self.s.h.media.process_now(id).await.unwrap();
        assert_eq!(self.stands(kind, name).await, 503, "fetched, and still not looked at");
        self.s.h.media.screen_waiting(id).await.unwrap();
        Asset { id: id.to_string(), ..Default::default() }
    }

    async fn expire(&self, days: i32) {
        let core = &self.s.h.app.core;
        sqlx::query("UPDATE media_remote_files SET taken_at = taken_at - make_interval(days => $1)")
            .bind(days)
            .execute(&core.db)
            .await
            .unwrap();
        sqlx::query("UPDATE media_assets SET created_at = created_at - make_interval(days => $1)")
            .bind(days)
            .execute(&core.db)
            .await
            .unwrap();
        self.s.h.media.sweep().await.unwrap();
    }

    async fn original_exists(&self, asset: &Asset) -> bool {
        self.s.h.original_exists(asset_id(asset)).await
    }
}

#[tokio::test]
async fn a_picture_elsewhere_is_served_once_it_was_looked_at() {
    let e = elsewhere().await;
    let picture = e.look(Kind::Image, "shapes.png").await;
    let answer = e.get(Kind::Image, "shapes.png").await;
    assert_eq!(answer.status(), 200);
    assert_eq!(answer.headers()["content-type"], "image/webp");
    let shown = image::load_from_memory(&answer.bytes().await.unwrap()).unwrap();
    assert_eq!((shown.width(), shown.height()), (800, 600));
    assert!(e.s.flagged(&picture).await.is_empty());
    // Nobody is told of it, and nobody gets it as an upload.
    assert!(e.s.h.app.events(ASSET_READY).await.is_empty());
    assert!(e.s.h.get_asset(&e.s.owner, &picture.id).await.is_err());
    // Its smaller self is another file.
    e.look(Kind::Icon, "shapes.png?icon").await;
    let icon = image::load_from_memory(&e.get(Kind::Icon, "shapes.png?icon").await.bytes().await.unwrap()).unwrap();
    assert_eq!((icon.width(), icon.height()), (128, 96));

    // Somebody who looks a little early waits with it.
    let (early, ()) = tokio::join!(e.get(Kind::Image, "shapes.png?early"), async {
        tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        let id = e.asset("shapes.png?early").await;
        e.s.h.media.process_now(id).await.unwrap();
        e.s.h.media.screen_waiting(id).await.unwrap();
    });
    assert_eq!(early.status(), 200);

    // After a day it is asked for anew, and nothing of the old one stays.
    e.expire(1).await;
    let rows: i64 =
        sqlx::query_scalar("SELECT count(*) FROM media_assets").fetch_one(&e.s.h.app.core.db).await.unwrap();
    assert_eq!(rows, 0);
    let objects = e.s.h.app.core.storage.list_prefix(Bucket::Media, &format!("img/{}/", picture.id)).await.unwrap();
    assert!(objects.is_empty());
    e.look(Kind::Image, "shapes.png").await;
}

#[tokio::test]
async fn a_picture_elsewhere_that_scores_is_a_case_and_withheld_until_it_is_decided() {
    let e = elsewhere().await;
    // Between the thresholds: shown, and a case.
    e.s.say(0.85, 0.0);
    let odd = e.look(Kind::Image, "shapes.png?odd").await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?odd").await, 200);
    let flagged = e.s.flagged(&odd).await;
    assert!(flagged.len() == 1 && !flagged[0].held && flagged[0].owner_id.is_none());

    // Above the second one: not there for anybody, for longer than any other.
    e.s.say(0.95, 0.0);
    let bad = e.look(Kind::Image, "shapes.png").await;
    assert_eq!(e.stands(Kind::Image, "shapes.png").await, 404);
    assert!(e.s.flagged(&bad).await[0].held);
    e.expire(100).await;
    let answer = e.get(Kind::Image, "shapes.png").await;
    assert_eq!((answer.status().as_u16(), answer.headers()["cache-control"].to_str().unwrap()), (404, "no-store"));
    // The moderators see it, and where it is from.
    let core = &e.s.h.app.core;
    let case = "admin:case:remote";
    assets::keep(&core.db, asset_id(&bad), case).await.unwrap();
    let evidence = assets::evidence(core, &[case.to_owned()]).await.unwrap().pop().unwrap();
    assert_eq!(evidence.remote_url, Some(format!("{}/shapes.png", e.site)));
    let seen = assets::view(core, &[case.to_owned()], asset_id(&bad)).await.unwrap().unwrap();
    assert!(e.s.h.http.get(&seen.image().unwrap().url).send().await.unwrap().status().is_success());

    // Given back, it is shown, and the same picture elsewhere is no case again.
    e.s.decide(CONTENT_RELEASED, &bad).await;
    assert_eq!(e.stands(Kind::Image, "shapes.png").await, 200);
    let same = e.look(Kind::Image, "shapes.png?copy").await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?copy").await, 200);
    assert!(e.s.flagged(&same).await.is_empty());

    // Removed, its address shows nothing for good, and is not asked for again.
    e.s.decide(CONTENT_REMOVED, &odd).await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?odd").await, 404);
    e.expire(100).await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?odd").await, 404);
}

#[tokio::test]
async fn a_known_picture_elsewhere_is_held_and_urgent() {
    let e = elsewhere().await;
    let known = hex::encode(hashes::hash(&shapes(40.0)).unwrap());
    hashes::replace(&e.s.h.app.core, &hashes::parse(&known).unwrap()).await.unwrap();
    let bad = e.look(Kind::Image, "shapes.png").await;
    assert_eq!(e.stands(Kind::Image, "shapes.png").await, 404);
    let flagged = e.s.flagged(&bad).await;
    assert!(flagged[0].matched && flagged[0].held);
    assert_eq!(*e.s.told.asked.lock(), 0, "the classifier is not asked");
}

#[tokio::test]
async fn a_video_elsewhere_is_streamed_once_its_frames_were_looked_at() {
    let e = elsewhere().await;
    let core = &e.s.h.app.core;
    let clip = e.look(Kind::Video, "clip.mp4").await;
    assert!(*e.s.told.asked.lock() >= 2, "the poster and at least one frame");
    let answer = e.get(Kind::Video, "clip.mp4").await;
    assert_eq!((answer.status().as_u16(), answer.headers()["content-type"].to_str().unwrap()), (200, "video/mp4"));
    assert!(!e.original_exists(&clip).await, "nothing of it is kept but the frames");
    e.expire(2).await;
    assert_eq!(e.stands(Kind::Video, "clip.mp4").await, 200, "it is not read again every day");

    // Only sound: nothing to look at.
    assert_eq!(e.stands(Kind::Video, "song.mp3").await, 503);
    e.s.h.media.process_now(e.asset("song.mp3").await).await.unwrap();
    assert_eq!(e.get(Kind::Video, "song.mp3").await.status(), 200);

    // Withheld, its file is there for the moderators until they decide.
    e.s.say(0.0, 0.95);
    let bad = e.look(Kind::Video, "clip.mp4?bad").await;
    assert_eq!(e.stands(Kind::Video, "clip.mp4?bad").await, 404);
    let case = "admin:case:remote-video";
    assets::keep(&core.db, asset_id(&bad), case).await.unwrap();
    let seen = assets::view(core, &[case.to_owned()], asset_id(&bad)).await.unwrap().unwrap();
    assert!(e.s.h.http.get(&seen.url).send().await.unwrap().status().is_success());
    e.s.decide(CONTENT_RELEASED, &bad).await;
    assert!(!e.original_exists(&bad).await);
    assert_eq!(e.get(Kind::Video, "clip.mp4?bad").await.status(), 200);
}

#[tokio::test]
async fn a_video_elsewhere_that_was_replaced_is_looked_at_again() {
    let e = elsewhere().await;
    let first = e.look(Kind::Video, "swapped.mp4").await;
    assert_eq!(e.get(Kind::Video, "swapped.mp4").await.status(), 200);
    swap();
    assert_eq!(e.get(Kind::Video, "swapped.mp4").await.status(), 503, "not the one that was looked at");
    let second = e.look(Kind::Video, "swapped.mp4").await;
    assert_ne!(first.id, second.id);
    assert_eq!(e.get(Kind::Video, "swapped.mp4").await.status(), 200);
}

impl Elsewhere {
    /// What deleting the post that showed these files does, up to the janitor.
    async fn over(&self, files: &[(Kind, &str)]) {
        let files: Vec<_> = files.iter().map(|(kind, name)| (*kind, format!("{}/{name}", self.site))).collect();
        let mut tx = self.s.h.app.core.db.begin().await.unwrap();
        remote::let_go(&mut tx, &files).await.unwrap();
        tx.commit().await.unwrap();
        self.s.h.media.sweep().await.unwrap();
    }

    async fn left_of(&self, asset: &Asset) -> Vec<String> {
        let storage = &self.s.h.app.core.storage;
        let mut left = Vec::new();
        for prefix in [format!("img/{}/", asset.id), format!("video/{}/", asset.id)] {
            left.extend(storage.list_prefix(Bucket::Media, &prefix).await.unwrap());
            left.extend(storage.list_prefix(Bucket::Private, &format!("held/{prefix}")).await.unwrap());
        }
        left
    }
}

#[tokio::test]
async fn files_elsewhere_go_with_the_post_that_showed_them() {
    let e = elsewhere().await;
    let picture = e.look(Kind::Image, "shapes.png").await;
    let clip = e.look(Kind::Video, "clip.mp4").await;
    let other = e.look(Kind::Image, "shapes.png?other").await;
    assert!(!e.left_of(&picture).await.is_empty() && !e.left_of(&clip).await.is_empty());
    e.over(&[(Kind::Image, "shapes.png"), (Kind::Video, "clip.mp4"), (Kind::Image, "never.png")]).await;
    assert!(e.left_of(&picture).await.is_empty() && e.left_of(&clip).await.is_empty(), "at once, not after a month");
    assert!(!e.left_of(&other).await.is_empty(), "another post's stays");

    // Something else that shows the address asks for it anew.
    e.look(Kind::Image, "shapes.png").await;

    // Withheld, a moderator still has it, and its address stays closed until they decided.
    e.s.say(0.95, 0.0);
    let odd = e.look(Kind::Image, "shapes.png?odd").await;
    let bad = e.look(Kind::Image, "shapes.png?bad").await;
    e.over(&[(Kind::Image, "shapes.png?odd"), (Kind::Image, "shapes.png?bad")]).await;
    assert!(!e.left_of(&odd).await.is_empty() && !e.left_of(&bad).await.is_empty(), "evidence");
    assert_eq!(e.stands(Kind::Image, "shapes.png?odd").await, 404);
    e.s.decide(CONTENT_RELEASED, &odd).await;
    e.s.h.media.sweep().await.unwrap();
    assert!(e.left_of(&odd).await.is_empty());
    assert_eq!(e.stands(Kind::Image, "shapes.png?odd").await, 503, "asked for anew");
    e.s.decide(CONTENT_REMOVED, &bad).await;
    e.over(&[(Kind::Image, "shapes.png?bad")]).await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?bad").await, 404, "a removal stands");
}

/// Assets of other servers, as many as a hostile one would like.
async fn crowd(db: &sqlx::PgPool, count: i64, waiting: bool) {
    let set = "INSERT INTO media_assets (id, purpose, kind, status, original_key, holder_count, screening_since, ready_at)
               SELECT gen_random_uuid(), 29, 1, CASE WHEN $2 THEN 2 ELSE 3 END, '', 1, CASE WHEN $2 THEN now() END, now()
               FROM generate_series(1, $1)";
    sqlx::query(set).bind(count).bind(waiting).execute(db).await.unwrap();
    sqlx::query(
        "INSERT INTO media_remote_files (key, asset_id, kind, url)
         SELECT 'image/' || id, id, 'image', 'https://crowd.example/' || id FROM media_assets WHERE original_key = ''",
    )
    .execute(db)
    .await
    .unwrap();
}

#[tokio::test]
async fn files_elsewhere_do_not_crowd_the_screening() {
    let e = elsewhere().await;
    let core = &e.s.h.app.core;
    let remote_job = JobKind::models("media.screen_remote");
    let upload_job = JobKind::models("media.screen");
    // They wait in a line of their own, apart from the uploads.
    assert_eq!(e.stands(Kind::Image, "shapes.png").await, 503);
    let id = e.asset("shapes.png").await;
    e.s.h.media.process_now(id).await.unwrap();
    assert!(e.s.h.app.job_waits(remote_job, id).await && !e.s.h.app.job_waits(upload_job, id).await);
    let upload = e.s.upload(AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, 17.0).await;
    assert!(e.s.h.app.job_waits(upload_job, &upload.id).await);

    // While many wait, no more is fetched; that is not a try, however long it takes.
    crowd(&core.db, 200, true).await;
    assert_eq!(e.stands(Kind::Image, "shapes.png?late").await, 503);
    let late = e.asset("shapes.png?late").await;
    for _ in 0..6 {
        remote_job_now(&e.s.h.media, late).await.unwrap();
    }
    assert!(e.s.h.app.job_waits(JobKind::media("media.remote_picture"), late).await);
    let of_late = "SELECT attempts, processed_at IS NOT NULL FROM media_assets WHERE id = $1";
    let (attempts, fetched): (i32, bool) = sqlx::query_as(of_late).bind(late).fetch_one(&core.db).await.unwrap();
    assert_eq!((attempts, fetched), (0, false));
    assert_eq!(e.stands(Kind::Image, "shapes.png?late").await, 503, "late, not gone");
    sqlx::query("UPDATE media_assets SET screening_since = NULL WHERE original_key = ''")
        .execute(&core.db)
        .await
        .unwrap();
    remote_job_now(&e.s.h.media, late).await.unwrap();
    e.s.h.media.screen_waiting(late).await.unwrap();
    assert_eq!(e.stands(Kind::Image, "shapes.png?late").await, 200);
}

#[tokio::test]
async fn files_elsewhere_do_not_fill_the_disk() {
    let e = elsewhere().await;
    let core = &e.s.h.app.core;
    // Of a video that is a case, the moderators have the file while there is room.
    e.s.say(0.0, 0.95);
    let first = e.look(Kind::Video, "clip.mp4?first").await;
    assert!(e.original_exists(&first).await);
    sqlx::query("UPDATE media_remote_files SET total_bytes = 10737418240 WHERE file_kept")
        .execute(&core.db)
        .await
        .unwrap();
    let second = e.look(Kind::Video, "clip.mp4?second").await;
    assert!(!e.original_exists(&second).await);
    let case = "admin:case:remote-video";
    assets::keep(&core.db, asset_id(&second), case).await.unwrap();
    let seen = assets::view(core, &[case.to_owned()], asset_id(&second)).await.unwrap().unwrap();
    assert_eq!(seen.url, "", "no address that does not work");
    assert!(e.s.h.http.get(&seen.image().unwrap().url).send().await.unwrap().status().is_success());

    // What is kept has an end: the oldest go before their day is over.
    e.s.say(0.0, 0.0);
    let old = e.look(Kind::Image, "shapes.png").await;
    crowd(&core.db, 50_000, false).await;
    e.s.h.media.sweep().await.unwrap();
    assert!(e.left_of(&old).await.is_empty());
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM media_remote_files WHERE url LIKE 'https://crowd%'")
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(kept, 50_000);
    assert_eq!(e.stands(Kind::Video, "clip.mp4?second").await, 404, "cases stay");
}

/// What Tokuly Bot shows an AI service (`crate::outside`).
#[tokio::test]
async fn a_picture_leaves_the_server_without_its_metadata_and_only_when_nothing_was_found_in_it() {
    let s = start_screening().await;
    let photo = async |orientation| {
        let jpeg = jpeg_with_exif(1200, 800, orientation);
        assert!(contains(&jpeg, b"Exif") && contains(&jpeg, GPS_MARKER));
        let chat = AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE;
        s.h.upload_and_process(&s.owner, chat, "photo.jpg", "image/jpeg", jpeg).await
    };
    let outside = async |asset: &Asset| s.h.media.picture_for_outside(asset_id(asset), 600).await.unwrap();

    let sent = photo(6).await;
    assert_eq!(sent.status, AssetStatus::ASSET_STATUS_READY, "a chat shows it at once");
    assert!(outside(&sent).await.is_none(), "nobody looked at it yet");
    let waited = std::time::Instant::now();
    s.h.media.wait_screened(&[asset_id(&sent)], std::time::Duration::from_millis(300)).await.unwrap();
    assert!(waited.elapsed().as_millis() >= 300);
    s.screen(&sent).await;
    s.h.media.wait_screened(&[asset_id(&sent)], std::time::Duration::from_secs(60)).await.unwrap();
    let jpeg = outside(&sent).await.expect("nothing was found");
    assert!(jpeg.starts_with(&[0xff, 0xd8]), "a JPEG");
    assert!(!contains(&jpeg, b"Exif") && !contains(&jpeg, GPS_MARKER), "no place in it");
    let seen = image::load_from_memory(&jpeg).unwrap();
    assert_eq!((seen.width(), seen.height()), (400, 600), "upright, and no larger than asked for");

    // What a score speaks against stays, though the chat goes on showing it, and also once somebody let it go.
    for (sexual, violence) in [(0.85, 0.0), (0.95, 0.0), (0.0, 0.7)] {
        s.say(sexual, violence);
        let doubted = s.screen(&photo(1).await).await;
        assert_eq!((doubted.check.as_known(), s.flagged(&doubted).await.len()), (Some(NOTHING), 0));
        assert!(outside(&doubted).await.is_none(), "{sexual} {violence}");
        sqlx::query("UPDATE media_screenings SET decided_at = now() WHERE asset_id = $1")
            .bind(asset_id(&doubted))
            .execute(&s.h.app.core.db)
            .await
            .unwrap();
        assert!(outside(&doubted).await.is_none());
    }

    // Held, taken away, or no picture at all.
    s.say(0.0, 0.0);
    sqlx::query("UPDATE media_assets SET held_at = now() WHERE id = $1")
        .bind(asset_id(&sent))
        .execute(&s.h.app.core.db)
        .await
        .unwrap();
    assert!(outside(&sent).await.is_none(), "held");
    assert!(s.h.media.picture_for_outside(Uuid::now_v7(), 600).await.unwrap().is_none());
}

#[tokio::test]
async fn without_screening_a_picture_waits_for_nothing() {
    let h = start_with(MediaConfig { screening_device: ScreeningDevice::Off, ..MediaConfig::default() }).await;
    let _turn = alone(&h).await;
    let owner = h.app.user("owner").await;
    let chat = AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE;
    let sent = h.upload_and_process(&owner, chat, "photo.png", "image/png", png_with_alpha(300, 200)).await;
    let jpeg = h.media.picture_for_outside(asset_id(&sent), 1000).await.unwrap().expect("shown like everywhere");
    let seen = image::load_from_memory(&jpeg).unwrap();
    assert_eq!((seen.width(), seen.height()), (300, 200), "never made larger");
}

/// What a reporter hands in is looked at like any upload, but who handed it in is not who a finding is about.
#[tokio::test]
async fn a_known_hash_in_what_came_with_a_report_is_told_to_its_case_and_holds_nothing() {
    let s = start_screening().await;
    let core = &s.h.app.core;
    let known = hex::encode(hashes::hash(&shapes(40.0)).unwrap());
    hashes::replace(core, &hashes::parse(&known).unwrap()).await.unwrap();
    s.say(0.99, 0.99);
    for (seed, matched) in [(40.0, true), (13.0, false)] {
        let file = s.upload(AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE, seed).await;
        assert_eq!(file.status, AssetStatus::ASSET_STATUS_READY, "the report does not wait for its screening");
        let mut tx = core.db.begin().await.unwrap();
        assets::hand_in(&mut tx, asset_id(&file), "admin:case:0197a000-0000-7000-8000-000000000001").await.unwrap();
        tx.commit().await.unwrap();
        move_objects(core, asset_id(&file)).await.unwrap();
        s.h.media.screen_waiting(asset_id(&file)).await.unwrap();

        let flagged = s.flagged(&file).await;
        assert_eq!(
            flagged.iter().map(|f| (f.matched, f.evidence, f.held)).collect::<Vec<_>>(),
            if matched { vec![(true, true, false)] } else { vec![] }
        );
        let mut conn = core.db.acquire().await.unwrap();
        let holder = "admin:case:0197a000-0000-7000-8000-000000000001";
        assert_eq!(assets::known_handed_in(&mut conn, holder).await.unwrap(), matched);
        let keeping = assets::cases_keeping(&mut conn, asset_id(&file)).await.unwrap();
        assert_eq!(keeping, [Uuid::parse_str("0197a000-0000-7000-8000-000000000001").unwrap()]);
        let held: bool = sqlx::query_scalar("SELECT held_at IS NOT NULL FROM media_assets WHERE id = $1")
            .bind(asset_id(&file))
            .fetch_one(&core.db)
            .await
            .unwrap();
        assert!(!held);
        assets::detach_holder(&mut conn, holder).await.unwrap();
    }
}

/// It may be as large as a video: one that only says it is a picture is not read into memory.
#[tokio::test]
async fn a_picture_as_large_as_a_video_that_came_with_a_report_is_not_read() {
    let s = start_screening().await;
    for (size, looked_at) in [(128 * 1024 * 1024_i64, true), (1024 * 1024 * 1024, false)] {
        *s.told.asked.lock() = 0;
        let file = s.upload(AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE, 40.0).await;
        sqlx::query("UPDATE media_assets SET size_bytes = $2 WHERE id = $1")
            .bind(asset_id(&file))
            .bind(size)
            .execute(&s.h.app.core.db)
            .await
            .unwrap();
        s.h.media.screen_waiting(asset_id(&file)).await.unwrap();
        assert_eq!(*s.told.asked.lock() > 0, looked_at, "{size} bytes");
    }
}

/// A video of a secret talk comes as the file it is: its frames are looked at all the same.
#[tokio::test]
async fn frames_of_a_video_that_came_with_a_report_are_looked_at() {
    let s = start_screening().await;
    let dir = tempfile::tempdir().unwrap();
    let clip = video(dir.path(), "clip.mp4", VideoSpec::default()).await;
    let bytes = std::fs::read(clip).unwrap();
    for (purpose, looked_at) in
        [(AssetPurpose::ASSET_PURPOSE_CHAT_FILE, false), (AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE, true)]
    {
        *s.told.asked.lock() = 0;
        let file = s.h.upload_and_process(&s.owner, purpose, "clip.mp4", "video/mp4", bytes.clone()).await;
        s.h.media.screen_waiting(asset_id(&file)).await.unwrap();
        assert_eq!(*s.told.asked.lock() > 1, looked_at, "{purpose:?}");
    }
    // Broken, it stops nothing.
    let broken = [&bytes[..200], &[0; 4000]].concat();
    let evidence = AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE;
    let file = s.h.upload_and_process(&s.owner, evidence, "clip.mp4", "video/mp4", broken).await;
    s.h.media.screen_waiting(asset_id(&file)).await.unwrap();
    assert_eq!(file.status, AssetStatus::ASSET_STATUS_READY);
}
