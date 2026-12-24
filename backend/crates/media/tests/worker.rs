//! The real asynchronous path: `CompleteUpload` queues a job
//! and the processes of the media role pick it up, never those of the worker role. (The other test
//! files run jobs in place so that they do not depend on worker timing;
//! this file is on its own so its workers only ever see its own jobs.)
#[path = "media/support/mod.rs"]
mod support;

use std::time::Duration;

use support::*;
use tokuly_core::{job_coverage, jobs::Kind as _, settings::Process};
use tokuly_media::{ProcessAsset, TranscodeTurn};
use tokuly_proto::media::*;

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn queued_jobs_are_processed_by_the_media_role_and_left_alone_by_the_worker_role() {
    let h = start().await;
    // A worker process: everything it runs of this domain.
    h.media.spawn_workers();
    h.app.core.start_jobs(&[Process::Worker]);
    let alice = h.app.user("alice").await;
    let dir = fixture_dir();

    // One job for each queue: an image (media.process) and a video (media.transcode).
    let image = h.upload(&alice, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, "p.png", "image/png", png(640, 480)).await;
    let clip = video(dir.path(), "clip.mp4", VideoSpec { size: "320x180", seconds: 1, rate: 10, audio: true }).await;
    let clip =
        h.upload(&alice, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, "clip.mp4", "video/mp4", read(&clip).await).await;
    assert_eq!(
        (image.status, clip.status),
        (AssetStatus::ASSET_STATUS_PROCESSING.into(), AssetStatus::ASSET_STATUS_PROCESSING.into())
    );

    // With only a worker nobody does them, and the kinds are named.
    tokio::time::sleep(Duration::from_secs(3)).await;
    for asset in [&image, &clip] {
        let now = h.get_asset(&alice, &asset.id).await.unwrap();
        assert_eq!(now.status, AssetStatus::ASSET_STATUS_PROCESSING, "{} waits", asset.file_name);
    }
    let missing = job_coverage::unserved(&h.app.core).await.unwrap();
    for kind in [ProcessAsset::KIND, TranscodeTurn::KIND] {
        let unserved = missing.iter().find(|u| u.job == kind.name()).expect("a kind nobody does is found");
        assert_eq!((unserved.role, unserved.waiting), (Some("media"), 1), "{}", kind.name());
    }

    // The media process of the deployment starts, and takes what was queued before it.
    h.app.core.start_jobs(&[Process::Media]);
    for asset in [&image, &clip] {
        let request = WatchAssetRequest { asset_id: asset.id.clone(), ..Default::default() };
        let updates = h
            .app
            .stream::<_, WatchAssetResponse>(
                "tokuly.media.v1.MediaService/WatchAsset",
                Some(&alice),
                &request,
                100,
                Duration::from_secs(60),
            )
            .await
            .unwrap();
        let last = updates.last().expect("at least the current state").asset.as_option().unwrap();
        assert_eq!(
            last.status,
            AssetStatus::ASSET_STATUS_READY,
            "{} ended as {:?} ({})",
            asset.file_name,
            last.status,
            last.error
        );
    }
    let ready = h.get_asset(&alice, &clip.id).await.unwrap();
    assert!(ready.video.as_option().is_some_and(|v| !v.hls_url.is_empty() && !v.mp4_url.is_empty()));

    // Once it has said what it does, only the screening is missing, which the models role does.
    job_coverage::announce(&h.app.core).await.unwrap();
    let missing = job_coverage::unserved(&h.app.core).await.unwrap();
    assert!(!missing.is_empty() && missing.iter().all(|u| u.role == Some("models")), "{missing:?}");
    h.app.core.start_jobs(&[Process::Models]);
    // It announces its jobs once it is connected to their queues.
    for _ in 0..100 {
        job_coverage::announce(&h.app.core).await.unwrap();
        if job_coverage::unserved(&h.app.core).await.unwrap().is_empty() {
            return;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    panic!("the models role does not take its jobs");
}
