//! What becomes of the work of a process that was killed. (On its own: its
//! workers take every job there is.)
#[path = "media/support/mod.rs"]
mod support;

use std::{
    sync::Arc,
    time::{Duration, Instant},
};

use image::RgbImage;
use support::*;
use tokuly_core::{jobs::Kind as _, settings::Process as Role, storage::Bucket};
use tokuly_media::{
    Media, MediaConfig, ProcessJob, TranscodeTurn,
    config::ScreeningDevice,
    events::{ASSET_PLAYABLE, ASSET_READY},
    screening::{Classifier, Scores, ScreenAsset},
};
use tokuly_proto::media::*;
use tokuly_testkit::Process;

/// Finds nothing in any picture.
struct Harmless;

#[async_trait::async_trait]
impl Classifier for Harmless {
    fn version(&self) -> &str {
        "harmless@1"
    }

    async fn classify(&self, pictures: Vec<RgbImage>) -> anyhow::Result<Vec<Scores>> {
        Ok(vec![Scores::default(); pictures.len()])
    }
}

async fn until(what: &str, seconds: u64, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(seconds), "{what}");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

/// `kill -9` in the middle of a transcode, with another worker there.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_transcode_of_a_killed_process_is_done_once_by_another_and_shown_only_after_its_screening() {
    let cfg = MediaConfig { screening_device: ScreeningDevice::Cpu, ..MediaConfig::default() };
    let h = start_with(cfg.clone()).await;
    h.media.set_classifier(Arc::new(Harmless));
    let (core, db) = (&h.app.core, &h.app.core.db);
    let (owner, other) = (h.app.user("owner").await, h.app.user("other").await);
    let dir = fixture_dir();
    let long = video(dir.path(), "v.mp4", VideoSpec { size: "1280x720", seconds: 40, rate: 30, audio: true }).await;
    let asset = h.upload(&owner, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO, "v.mp4", "video/mp4", read(&long).await).await;
    let id = asset_id(&asset);
    let row = async || {
        sqlx::query_as::<_, (i32, i32, bool)>(
            "SELECT status, attempts, COALESCE(heartbeat_at >= now() - interval '90 seconds', false) FROM media_assets WHERE id = $1",
        )
        .bind(id)
        .fetch_one(db)
        .await
        .unwrap()
    };

    let doomed = Process::start(core.cfg.clone(), move |core| {
        // Its jobs hold on to it.
        let media = Media::new(core.clone(), cfg).expect("media domain");
        std::mem::forget(media);
        vec![TranscodeTurn::KIND]
    })
    .await;
    until("the doomed process has it", 60, async || row().await.2).await;
    // The other worker is there all the while, and finds nothing to do.
    core.start_jobs(&[Role::Media]);
    let mut tx = db.begin().await.unwrap();
    let turn = ProcessJob { asset_id: id, turn: Some("test".into()) };
    tokuly_core::jobs::enqueue(&mut tx, TranscodeTurn, &turn, Default::default()).await.unwrap();
    tx.commit().await.unwrap();
    tokio::time::sleep(Duration::from_secs(1)).await;
    assert_eq!((row().await.0, row().await.1), (AssetStatus::ASSET_STATUS_PROCESSING as i32, 1), "one has it");
    assert!(h.app.job_waits(TranscodeTurn::KIND, format!("{id}:claim")).await, "a turn waits for its claim to lapse");
    doomed.kill();

    // Two minutes of silence, without the wait.
    sqlx::query("UPDATE media_assets SET heartbeat_at = now() - interval '91 seconds' WHERE id = $1")
        .bind(id)
        .execute(db)
        .await
        .unwrap();
    sqlx::query(
        "UPDATE graphile_worker._private_workers SET last_heartbeat_at = now() - interval '10 minutes'
         WHERE id IN (SELECT locked_by FROM graphile_worker._private_jobs
                      WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = $1))",
    )
    .bind(TranscodeTurn::KIND.name())
    .execute(db)
    .await
    .unwrap();
    until("another process does it", 240, async || h.app.job_waits(ScreenAsset::KIND, id).await).await;
    assert_eq!(row().await.1, 0, "the second step counts its own tries");

    // Made, and shown to nobody before it was looked at.
    tokio::time::sleep(Duration::from_secs(1)).await;
    let made = h.get_asset(&owner, &asset.id).await.unwrap();
    assert_eq!(made.status, AssetStatus::ASSET_STATUS_PROCESSING);
    assert!(made.url.is_empty() && made.video.is_unset(), "no URL");
    assert!(h.get_asset(&other, &asset.id).await.is_err());
    assert!(h.app.events(ASSET_PLAYABLE).await.is_empty());

    core.start_jobs(&[Role::Models]);
    let ready = async || h.get_asset(&owner, &asset.id).await.unwrap();
    until("it is screened, and its second step done", 240, async || {
        ready().await.status == AssetStatus::ASSET_STATUS_READY
    })
    .await;
    assert_eq!((h.app.events(ASSET_PLAYABLE).await.len(), h.app.events(ASSET_READY).await.len()), (1, 1));

    // One result: every rung is whole, and nothing else is there.
    let ready = ready().await;
    let made = ready.video.as_option().unwrap();
    let objects = core.storage.list_prefix(Bucket::Media, &format!("video/{id}/")).await.unwrap();
    let mut named = 0;
    for rung in &made.renditions {
        let playlist = h.media_key(&rung.url);
        let folder = playlist.rsplit_once('/').unwrap().0;
        let listing = String::from_utf8(core.storage.get(Bucket::Media, &playlist).await.unwrap().to_vec()).unwrap();
        for segment in listing.lines().filter(|line| !line.is_empty() && !line.starts_with('#')) {
            assert!(objects.contains(&format!("{folder}/{segment}")), "{folder}/{segment}");
            named += 1;
        }
    }
    let segments = objects.iter().filter(|key| key.ends_with(".m4s")).count();
    assert_eq!(segments, named, "{objects:?}");
}
