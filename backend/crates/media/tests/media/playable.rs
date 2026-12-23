//! A short video is shown from its first rendition on: what is there when,
//! and what a failure, a deletion or a hold does to the second step.
use std::collections::BTreeMap;

use tokuly_core::storage::Bucket;
use tokuly_media::{
    assets,
    events::{ASSET_PLAYABLE, ASSET_READY},
    testing::process_step,
};
use tokuly_proto::media::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::support::*;

const STORY: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_STORY];

async fn story(h: &Harness, owner: &TestUser, size: &str) -> Uuid {
    let dir = fixture_dir();
    let clip = video(dir.path(), "clip.mp4", VideoSpec { size, seconds: 2, rate: 10, audio: true }).await;
    let bytes = read(&clip).await;
    asset_id(&h.upload(owner, AssetPurpose::ASSET_PURPOSE_STORY, "clip.mp4", "video/mp4", bytes).await)
}

/// Every public object of the asset's video, with its bytes.
async fn stored(h: &Harness, id: Uuid) -> BTreeMap<String, Vec<u8>> {
    let storage = &h.app.core.storage;
    let mut found = BTreeMap::new();
    for key in storage.list_prefix(Bucket::Media, &format!("video/{id}/")).await.unwrap() {
        let bytes = storage.get(Bucket::Media, &key).await.unwrap().to_vec();
        found.insert(key, bytes);
    }
    found
}

/// Everything but the master playlist, which grows.
fn without_master(objects: &BTreeMap<String, Vec<u8>>) -> BTreeMap<String, Vec<u8>> {
    objects.iter().filter(|(key, _)| !key.ends_with("master.m3u8")).map(|(k, v)| (k.clone(), v.clone())).collect()
}

fn names(video: &VideoInfo) -> Vec<&str> {
    video.renditions.iter().map(|rendition| rendition.name.as_str()).collect()
}

async fn told(h: &Harness, topic: &str, id: Uuid) -> usize {
    h.app.events(topic).await.iter().filter(|event| event.data["asset_id"] == id.to_string()).count()
}

async fn set_original_away(h: &Harness, id: Uuid, away: bool) {
    let key = if away { "original_key || '-away'" } else { "replace(original_key, '-away', '')" };
    sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE media_assets SET original_key = {key} WHERE id = $1")))
        .bind(id)
        .execute(&h.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_short_video_plays_from_its_first_rung_on_and_the_rest_joins() {
    let h = start().await;
    let core = &h.app.core;
    let (alice, bob) = (h.app.user("alice").await, h.app.user("bob").await);
    let id = story(&h, &alice, "1920x1080").await;
    let of = &id.to_string();
    assert_eq!(assets::require_playable(core, id, alice.id, STORY).await.unwrap_err().reason, "ASSET_NOT_READY");

    process_step(&h.media, id).await.unwrap();
    // To others as well as to its owner.
    let first = h.get_asset(&bob, of).await.unwrap();
    assert_eq!(first.status, AssetStatus::ASSET_STATUS_PLAYABLE, "{}", first.error);
    let video = first.video.as_option().unwrap();
    assert_eq!(names(video), ["720p", "audio"]);
    assert_eq!((video.width, video.height), (1920, 1080), "the size it will have");
    assert!(video.mp4_url.is_empty() && video.preview_url.is_empty());
    assert_eq!(first.url, video.hls_url);
    let poster = video.poster.as_option().unwrap();
    assert_eq!((poster.width, poster.height), (1920, 1080), "the poster is not made again");
    assert!(h.media_object(&poster.url).await.is_some());
    assert!(assets::require_playable(core, id, alice.id, STORY).await.is_ok());
    assert_eq!(assets::require_ready(core, id, alice.id, STORY).await.unwrap_err().reason, "ASSET_NOT_READY");
    assert_eq!((told(&h, ASSET_PLAYABLE, id).await, told(&h, ASSET_READY, id).await), (1, 0));
    let before = stored(&h, id).await;

    process_step(&h.media, id).await.unwrap();
    let ready = h.get_asset(&bob, of).await.unwrap();
    assert_eq!(ready.status, AssetStatus::ASSET_STATUS_READY);
    let video = ready.video.as_option().unwrap();
    assert_eq!(&names(video)[..3], ["1080p", "720p", "480p"]);
    assert_eq!(video.hls_url, first.video.hls_url, "the address stays");
    assert_eq!(video.poster, first.video.poster);
    assert!(h.media_object(&video.mp4_url).await.is_some() && h.media_object(&video.preview_url).await.is_some());
    assert_eq!((told(&h, ASSET_PLAYABLE, id).await, told(&h, ASSET_READY, id).await), (1, 1));
    // What somebody may be playing was not touched; only the list of it grew.
    let after = stored(&h, id).await;
    for (key, bytes) in without_master(&before) {
        assert_eq!(after.get(&key), Some(&bytes), "{key}");
    }
    let master = |objects: &BTreeMap<String, Vec<u8>>| {
        String::from_utf8(objects[&format!("video/{id}/hls/master.m3u8")].clone()).unwrap()
    };
    assert_eq!(master(&before).matches("#EXT-X-STREAM-INF").count(), 1);
    assert_eq!(master(&after).matches("#EXT-X-STREAM-INF").count(), names(video).len() - 1);
    // Asked about before every use, unlike what it lists.
    let cache = async |url: &str| h.media_response(url).await.headers()["cache-control"].to_str().unwrap().to_owned();
    assert_eq!(cache(&video.hls_url).await, "public, no-cache");
    assert!(cache(&video.renditions[0].url).await.contains("max-age=300"));

    // Nothing is left to do.
    process_step(&h.media, id).await.unwrap();
    assert_eq!(told(&h, ASSET_READY, id).await, 1);
}

#[tokio::test]
async fn a_failed_second_step_leaves_what_plays_and_is_tried_again() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let (retried, given_up) = (story(&h, &alice, "640x360").await, story(&h, &alice, "640x360").await);
    let status = async |id: Uuid| h.get_asset(&alice, &id.to_string()).await.unwrap().status;
    let mut playing = Vec::new();
    for id in [retried, given_up] {
        process_step(&h.media, id).await.unwrap();
        set_original_away(&h, id, true).await;
        playing.push(stored(&h, id).await);
        assert!(process_step(&h.media, id).await.is_err(), "the job is tried again");
        assert_eq!(status(id).await, AssetStatus::ASSET_STATUS_PLAYABLE);
        assert_eq!(stored(&h, id).await, playing[playing.len() - 1], "nothing is cleared for the retry");
    }

    // A worker that died in the middle: its claim lapsed, half of its work is there.
    let half = format!("video/{retried}/hls/240p/seg_00000.m4s");
    h.app.core.storage.put(Bucket::Media, &half, "half", "video/iso.segment").await.unwrap();
    sqlx::query("UPDATE media_assets SET heartbeat_at = now() - interval '1 hour' WHERE id = $1")
        .bind(retried)
        .execute(&h.app.core.db)
        .await
        .unwrap();
    set_original_away(&h, retried, false).await;
    process_step(&h.media, retried).await.unwrap();
    let asset = h.get_asset(&alice, &retried.to_string()).await.unwrap();
    assert_eq!(asset.status, AssetStatus::ASSET_STATUS_READY);
    assert_eq!(names(asset.video.as_option().unwrap()), ["360p", "240p", "audio"]);
    let after = stored(&h, retried).await;
    assert_ne!(after[&half], b"half");
    for (key, bytes) in without_master(&playing[0]) {
        assert_eq!(after.get(&key), Some(&bytes), "{key}");
    }

    // The third failure is the last: it is complete with what it has.
    assert!(process_step(&h.media, given_up).await.is_err());
    process_step(&h.media, given_up).await.unwrap();
    let asset = h.get_asset(&alice, &given_up.to_string()).await.unwrap();
    assert_eq!((asset.status, asset.error.as_str()), (AssetStatus::ASSET_STATUS_READY.into(), ""));
    assert_eq!(names(asset.video.as_option().unwrap()), ["360p", "audio"]);
    assert_eq!(stored(&h, given_up).await, playing[1]);
    assert_eq!(told(&h, ASSET_READY, given_up).await, 1);
}

#[tokio::test]
async fn a_deletion_during_the_second_step_removes_everything() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let id = story(&h, &alice, "1280x720").await;
    process_step(&h.media, id).await.unwrap();
    let delete = async {
        while !claimed(&h, id).await {
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
        assert!(assets::delete(&h.app.core, id, None).await.unwrap(), "a takedown");
    };
    let (step, ()) = tokio::join!(process_step(&h.media, id), delete);
    step.unwrap();
    assert!(stored(&h, id).await.is_empty());
    assert!(!h.original_exists(id).await);
    assert!(h.get_asset(&alice, &id.to_string()).await.is_err());
    assert_eq!(told(&h, ASSET_READY, id).await, 0);
}

/// Whether a worker is on the asset.
pub async fn claimed(h: &Harness, id: Uuid) -> bool {
    sqlx::query_scalar("SELECT heartbeat_at IS NOT NULL FROM media_assets WHERE id = $1")
        .bind(id)
        .fetch_one(&h.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn long_videos_and_avatars_are_done_in_one_step() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let dir = fixture_dir();
    let clip = read(&video(dir.path(), "clip.mp4", VideoSpec { size: "320x240", ..Default::default() }).await).await;
    for purpose in [AssetPurpose::ASSET_PURPOSE_VIDEO, AssetPurpose::ASSET_PURPOSE_AVATAR_VIDEO] {
        let id = asset_id(&h.upload(&alice, purpose, "clip.mp4", "video/mp4", clip.clone()).await);
        process_step(&h.media, id).await.unwrap();
        let asset = h.get_asset(&alice, &id.to_string()).await.unwrap();
        assert_eq!(asset.status, AssetStatus::ASSET_STATUS_READY, "{purpose:?}: {}", asset.error);
        assert!(!asset.video.mp4_url.is_empty());
    }
}
