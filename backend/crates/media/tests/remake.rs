//! Videos are made again while they go on being watched: the AV1 ladder of a
//! large one after it plays, and everything of one from an older ladder when
//! the operator asks. (Its own binary: the transcoding queue is global.)
#[path = "media/support/mod.rs"]
mod support;

use std::time::Duration;

use support::*;
use tokuly_media::{
    MediaConfig,
    assets::{self, Shown, attach, attach_until},
    remake::{self, Replaced, Selection},
    testing::{claim_next_transcode, release_claim},
};
use tokuly_proto::media::*;
use uuid::Uuid;

const SMALL: VideoSpec<'static> = VideoSpec { size: "640x360", seconds: 2, rate: 15, audio: true };

/// The tests share a database, and with it the queue: one at a time, each with an empty one.
async fn alone(config: MediaConfig) -> (tokio::sync::MutexGuard<'static, ()>, Harness) {
    static QUEUE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
    let turn = QUEUE.lock().await;
    let h = start_with(config).await;
    sqlx::query("UPDATE media_assets SET deleted_at = now() WHERE deleted_at IS NULL")
        .execute(&h.app.core.db)
        .await
        .unwrap();
    (turn, h)
}

async fn stored_clip(spec: VideoSpec<'_>) -> Vec<u8> {
    let dir = fixture_dir();
    read(&video(dir.path(), "clip.mp4", spec).await).await
}

async fn upload(h: &Harness, user: &tokuly_testkit::TestUser, purpose: AssetPurpose, clip: &[u8]) -> Uuid {
    asset_id(&h.upload(user, purpose, "clip.mp4", "video/mp4", clip.to_vec()).await)
}

async fn described(h: &Harness, user: &tokuly_testkit::TestUser, id: Uuid) -> VideoInfo {
    let asset = h.get_asset(user, &id.to_string()).await.unwrap();
    assert_eq!(asset.status, AssetStatus::ASSET_STATUS_READY, "{}", asset.error);
    asset.video.into_option().expect("video info")
}

fn names(info: &VideoInfo) -> Vec<&str> {
    info.renditions.iter().map(|rendition| rendition.name.as_str()).collect()
}

/// Every address a client may have been given for the video.
fn addresses(info: &VideoInfo) -> Vec<String> {
    let extras = [&info.hls_url, &info.mp4_url, &info.preview_url, &info.storyboard_url, &info.poster.url];
    extras.into_iter().chain(info.renditions.iter().map(|r| &r.url)).filter(|url| !url.is_empty()).cloned().collect()
}

/// The addresses below the master playlist: its renditions and their first segments.
async fn listed(h: &Harness, info: &VideoInfo) -> Vec<String> {
    let master = String::from_utf8(h.media_object(&info.hls_url).await.expect("the master playlist")).unwrap();
    let base = info.hls_url.rsplit_once('/').unwrap().0;
    let playlists = master.lines().filter(|line| line.ends_with("/index.m3u8"));
    playlists.map(|uri| format!("{base}/{uri}")).collect()
}

async fn has_svt_av1() -> bool {
    let encoders = tokio::process::Command::new("ffmpeg").args(["-hide_banner", "-encoders"]).output().await.unwrap();
    String::from_utf8_lossy(&encoders.stdout).contains("libsvtav1")
}

/// As if an older release had made it.
async fn make_old(h: &Harness, id: Uuid) {
    sqlx::query("UPDATE media_assets SET ladder_version = 0 WHERE id = $1")
        .bind(id)
        .execute(&h.app.core.db)
        .await
        .unwrap();
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_large_video_plays_first_and_gets_av1_when_no_upload_waits() {
    if !has_svt_av1().await {
        eprintln!("skipped: this ffmpeg build has no libsvtav1");
        return;
    }
    let (_turn, h) = alone(MediaConfig { av1_above: 300, ..Default::default() }).await;
    let core = &h.app.core;
    let (alice, bob) = (h.app.user("alice").await, h.app.user("bob").await);
    let clip = stored_clip(SMALL).await;
    let large = upload(&h, &alice, AssetPurpose::ASSET_PURPOSE_VIDEO, &clip).await;
    assert_eq!(h.media.transcode_next().await.unwrap(), Some(large));
    let first = described(&h, &alice, large).await;
    assert_eq!(names(&first), ["360p", "240p", "audio"]);
    let before = listed(&h, &first).await;

    // Whoever uploads now goes first, also with the second step of a short video.
    let small = stored_clip(VideoSpec { size: "160x90", ..SMALL }).await;
    let bobs = upload(&h, &bob, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, &small).await;
    let mut order = Vec::new();
    while let Some(id) = h.media.transcode_next().await.unwrap() {
        order.push(id);
    }
    assert_eq!(order, [bobs, bobs, large], "and nothing more for a video that is not large");

    let info = described(&h, &alice, large).await;
    assert_eq!(names(&info), ["360p", "240p", "360p-av1", "240p-av1", "audio"]);
    assert_eq!(info.hls_url, first.hls_url);
    let after = listed(&h, &info).await;
    assert_eq!(after[..2], before[..2], "a player that takes no AV1 finds what it found before");
    assert_eq!(after.len(), 4, "{after:?}");
    let master = String::from_utf8(h.media_object(&info.hls_url).await.unwrap()).unwrap();
    assert_eq!(master.matches("CODECS=\"av01.0.").count(), 2, "{master}");
    assert_eq!(master.matches("AUDIO=\"audio\"").count(), 4, "{master}");
    for url in addresses(&info).iter().chain(&after) {
        assert!(h.media_object(url).await.is_some(), "{url}");
    }
    let ready = h.app.events_by("media.asset.ready", alice.id).await;
    assert_eq!(ready.len(), 1, "it was ready once");
    assert_eq!(remake::status(core).await.unwrap().av1, 0);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn an_older_video_is_made_again_and_every_address_goes_on_answering() {
    let (_turn, h) = alone(MediaConfig { av1: false, ..Default::default() }).await;
    let core = &h.app.core;
    let alice = h.app.user("alice").await;
    let clip = stored_clip(SMALL).await;
    let id = upload(&h, &alice, AssetPurpose::ASSET_PURPOSE_VIDEO, &clip).await;
    h.media.process_now(id).await.unwrap();
    assert_eq!(remake::start(core, &Selection::default()).await.unwrap(), 0, "it is of this ladder");
    make_old(&h, id).await;
    let old = described(&h, &alice, id).await;
    let was = async || -> (Option<String>, i32, f64, i64) {
        sqlx::query_as(
            "SELECT image::text, holder_count, (SELECT sum(seconds) FROM media_transcode_usage)::float8, size_bytes
             FROM media_assets WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&core.db)
        .await
        .unwrap()
    };
    let before = was().await;

    // What is asked for can be narrowed, counted and taken back.
    let hour = chrono::Duration::hours(1);
    let earlier = Selection { before: Some(chrono::Utc::now() - hour), above: None };
    assert_eq!(remake::start(core, &earlier).await.unwrap(), 0);
    assert_eq!(remake::start(core, &Selection { before: None, above: Some(360) }).await.unwrap(), 0);
    let selected = Selection { before: Some(chrono::Utc::now() + hour), above: Some(359) };
    assert_eq!(remake::start(core, &selected).await.unwrap(), 1);
    assert_eq!(remake::start(core, &selected).await.unwrap(), 0, "it waits already");
    let status = remake::status(core).await.unwrap();
    assert_eq!((status.waiting, status.older, status.running), (1, 0, 0));
    assert_eq!(remake::stop(core).await.unwrap(), 1);
    assert_eq!(h.media.transcode_next().await.unwrap(), None);
    assert_eq!(remake::status(core).await.unwrap().older, 1);

    remake::start(core, &selected).await.unwrap();
    let mut held = addresses(&old);
    held.extend(listed(&h, &old).await);
    let turn = {
        let media = h.media.clone();
        tokio::spawn(async move { media.transcode_next().await })
    };
    let mut rounds = 0;
    while !turn.is_finished() || rounds == 0 {
        for url in &held {
            assert!(h.media_object(url).await.is_some(), "{url} did not answer");
        }
        rounds += 1;
    }
    assert_eq!(turn.await.unwrap().unwrap(), Some(id));

    let new = described(&h, &alice, id).await;
    assert_eq!(names(&new), names(&old));
    assert!(new.renditions.iter().zip(&old.renditions).all(|(new, old)| new.url != old.url), "made again");
    assert_eq!((&new.hls_url, &new.mp4_url, &new.poster), (&old.hls_url, &old.mp4_url, &old.poster));
    assert_eq!(was().await, before, "the poster, the holders, the budget and the quota");
    assert_eq!(h.app.events_by("media.asset.ready", alice.id).await.len(), 1);
    let status = remake::status(core).await.unwrap();
    assert_eq!((status.waiting, status.older), (0, 0));
    for url in &held {
        assert!(h.media_object(url).await.is_some(), "{url} is kept for a day");
    }

    // A day later.
    let dirs = ["240p", "360p", "audio"].map(str::to_owned).to_vec();
    let queued: serde_json::Value = sqlx::query_scalar(
        "SELECT to_jsonb(payload) FROM graphile_worker._private_jobs j
         JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE t.identifier LIKE '%media.old_renditions' AND run_at > now() + interval '23 hours'",
    )
    .fetch_one(&core.db)
    .await
    .unwrap();
    assert!(queued.to_string().contains("\"240p\"") && queued.to_string().contains("\"audio\""), "{queued}");
    h.media.remove_replaced(Replaced { asset_id: id, dirs }).await.unwrap();
    for rendition in &old.renditions {
        assert!(h.media_object(&rendition.url).await.is_none(), "{} is gone", rendition.url);
    }
    let named = listed(&h, &new).await;
    for url in addresses(&new).iter().chain(&named) {
        assert!(h.media_object(url).await.is_some(), "{url}");
    }
    assert!(h.original_exists(id).await);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_remake_makes_room_for_an_upload_and_stops_when_its_video_is_withheld() {
    let (_turn, h) = alone(MediaConfig { av1: false, ffmpeg_threads: 1, ..Default::default() }).await;
    let core = &h.app.core;
    let (alice, bob) = (h.app.user("alice").await, h.app.user("bob").await);
    // Long enough that it is still being encoded when something happens.
    let clip = stored_clip(VideoSpec { size: "1280x720", seconds: 40, rate: 30, audio: false }).await;
    let film = upload(&h, &alice, AssetPurpose::ASSET_PURPOSE_VIDEO, &clip).await;
    h.media.process_now(film).await.unwrap();
    make_old(&h, film).await;
    let old = described(&h, &alice, film).await;
    remake::start(core, &Selection::default()).await.unwrap();
    let turn = || {
        let media = h.media.clone();
        tokio::spawn(async move { media.transcode_next().await })
    };
    let running = async || {
        tokio::time::timeout(Duration::from_secs(30), async {
            while remake::status(core).await.unwrap().running == 0 {
                tokio::time::sleep(Duration::from_millis(20)).await;
            }
        })
        .await
        .expect("the remake begins")
    };

    let first = turn();
    running().await;
    let small = stored_clip(VideoSpec { size: "160x90", seconds: 1, rate: 5, audio: false }).await;
    let bobs = upload(&h, &bob, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, &small).await;
    // It has waited for longer than a free transcoder would have let it.
    let mut tx = core.db.begin().await.unwrap();
    sqlx::query("SET LOCAL session_replication_role = replica").execute(&mut *tx).await.unwrap();
    sqlx::query("UPDATE media_assets SET updated_at = now() - interval '1 minute' WHERE id = $1")
        .bind(bobs)
        .execute(&mut *tx)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    let ended = tokio::time::timeout(Duration::from_secs(60), first).await.expect("it stops before it is done");
    assert_eq!(ended.unwrap().unwrap(), Some(film));
    let attempts: i32 =
        sqlx::query_scalar("SELECT attempts FROM media_assets WHERE id = $1 AND remake_since IS NOT NULL")
            .bind(film)
            .fetch_one(&core.db)
            .await
            .unwrap();
    assert_eq!(attempts, 0, "that costs no try");
    assert_eq!(claim_next_transcode(core, 2, 1).await.unwrap(), Some(bobs));
    release_claim(core, bobs).await.unwrap();
    h.media.process_now(bobs).await.unwrap();

    // Withheld while it is made again: nothing new stays where everyone can fetch it.
    let second = turn();
    running().await;
    sqlx::query("UPDATE media_assets SET held_at = now() WHERE id = $1").bind(film).execute(&core.db).await.unwrap();
    let ended = tokio::time::timeout(Duration::from_secs(60), second).await.expect("it stops before it is done");
    ended.unwrap().unwrap();
    for url in addresses(&old) {
        if !old.poster.url.contains(&url) {
            assert!(h.media_object(&url).await.is_none(), "{url} is public");
        }
    }
    assert_eq!(h.media.transcode_next().await.unwrap(), None, "not while it is withheld");
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_video_shown_only_until_some_time_is_left_alone() {
    let (_turn, h) = alone(MediaConfig { av1: false, ..Default::default() }).await;
    let core = &h.app.core;
    let alice = h.app.user("alice").await;
    let id = upload(&h, &alice, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, &stored_clip(SMALL).await).await;
    while h.media.transcode_next().await.unwrap().is_some() {}
    make_old(&h, id).await;
    remake::start(core, &Selection::default()).await.unwrap();
    let end = chrono::Utc::now() + chrono::Duration::hours(1);
    attach_until(&core.db, id, "chat.message:1", Shown::CHOSEN, Some(end)).await.unwrap();

    assert_eq!(h.media.transcode_next().await.unwrap(), None, "its files are not in public, and gone soon");
    let status = remake::status(core).await.unwrap();
    assert_eq!((status.waiting, status.older, status.running), (0, 0, 0));
    // Shown for good after all (forwarded), it has its turn.
    attach(&core.db, id, "chat.message:2", Shown::CHOSEN).await.unwrap();
    assets::settle_files(core, &[id]).await;
    assert_eq!(h.media.transcode_next().await.unwrap(), Some(id));
    let info = described(&h, &alice, id).await;
    for url in addresses(&info) {
        assert!(h.media_object(&url).await.is_some(), "{url}");
    }
}
