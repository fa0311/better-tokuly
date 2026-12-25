//! What an upload needs is a job that is there with the upload. (On its own: its
//! workers take every job there is.)
use std::{
    sync::Arc,
    time::{Duration, Instant},
};

use crate::support::*;
use image::RgbImage;
use tokuly_core::{
    jobs::{self, EnqueueOptions, Kind as _},
    settings::Process as Role,
};
use tokuly_media::{
    MediaConfig, ProcessAsset, ProcessJob,
    config::ScreeningDevice,
    events::ASSET_READY,
    screening::{Classifier, Scores, ScreenAsset},
};
use tokuly_proto::media::*;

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

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_work_of_an_upload_is_never_lost_and_never_done_twice() {
    // `cpu` only says that screening is on: the stand-in answers.
    let cfg = MediaConfig { screening_device: ScreeningDevice::Cpu, ..MediaConfig::default() };
    let h = start_with(cfg).await;
    h.media.set_classifier(Arc::new(Harmless));
    let (core, db) = (&h.app.core, &h.app.core.db);
    let owner = h.app.user("owner").await;
    let status = async |asset: &Asset| h.get_asset(&owner, &asset.id).await.unwrap().status;

    // ── an upload is not complete without its job ──
    let picture = png(640, 480);
    let upload = h.create_upload(&owner, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, "p.png", "image/png", &picture).await;
    assert!(h.put(&upload, picture).await.status().is_success());
    let rename = |from: &str, to: &str| format!("ALTER FUNCTION {from} RENAME TO {to}");
    sqlx::raw_sql(sqlx::AssertSqlSafe(rename("enqueue_jobs", "enqueue_jobs_away"))).execute(db).await.unwrap();
    assert!(h.complete(&owner, &upload.upload_id).await.is_err());
    sqlx::raw_sql(sqlx::AssertSqlSafe(rename("enqueue_jobs_away", "enqueue_jobs"))).execute(db).await.unwrap();
    let uploading: bool = sqlx::query_scalar("SELECT status = $1 FROM media_assets WHERE owner_id = $2")
        .bind(AssetStatus::ASSET_STATUS_UPLOADING as i32)
        .bind(owner.id)
        .fetch_one(db)
        .await
        .unwrap();
    assert!(uploading, "both or neither");
    let image = h.complete(&owner, &upload.upload_id).await.unwrap();
    assert!(h.app.job_waits(ProcessAsset::KIND, &image.id).await);

    // ── its jobs make it and look at it, and one that comes again changes nothing ──
    core.start_jobs(&[Role::Media]);
    until("the picture is made", 60, async || h.app.job_waits(ScreenAsset::KIND, &image.id).await).await;
    assert_eq!(status(&image).await, AssetStatus::ASSET_STATUS_PROCESSING, "nobody has looked at it");
    let mut again = db.begin().await.unwrap();
    let job = ProcessJob::of(asset_id(&image));
    jobs::enqueue(&mut again, ProcessAsset, &job, EnqueueOptions::default()).await.unwrap();
    again.commit().await.unwrap();
    core.start_jobs(&[Role::Models]);
    until("it is screened", 60, async || status(&image).await == AssetStatus::ASSET_STATUS_READY).await;
    until("the second is done", 60, async || !h.app.job_waits(ProcessAsset::KIND, &image.id).await).await;
    assert_eq!(h.app.events(ASSET_READY).await.len(), 1);
}
