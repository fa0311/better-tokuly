//! Fixtures for the integration tests of domains that attach media.
//!
//! These insert finished assets straight into the database, without storing
//! or processing any bytes, so a chat or video test does not have to run the
//! upload pipeline to get something it can attach. The URLs they carry are
//! well-formed but point at nothing.
use std::collections::BTreeSet;

use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::{
    common::{Image, ImageVariant, SubjectType},
    media::{AssetKind, AssetPurpose, AssetStatus, Rendition, VideoInfo},
};

use crate::{
    Media,
    assets::{self, AssetRow},
    copies, lifecycle,
    screening::placement,
    store,
};

/// What is wrong with the columns that the domains of `core` registered as copies of addresses.
pub async fn mistakes_in_copies(core: &Core) -> Vec<String> {
    copies::mistakes(core).await.unwrap()
}

fn to_json<T: serde::Serialize>(value: &Option<T>) -> AppResult<Option<serde_json::Value>> {
    value
        .as_ref()
        .map(serde_json::to_value)
        .transpose()
        .map_err(|e| AppError::internal(anyhow::anyhow!("fixture encode: {e}")))
}

fn sample_image(core: &Core, asset_id: Uuid) -> Image {
    let variant = |size: u32| ImageVariant {
        size: size as i32,
        url: core.storage.media_url(&store::image_key(asset_id, size, "0000000000000000")),
        ..Default::default()
    };
    let variants = vec![variant(1024), variant(512), variant(256), variant(96)];
    Image {
        asset_id: asset_id.to_string(),
        url: variants[0].url.clone(),
        width: 1024,
        height: 768,
        thumbhash: "3OcRJYB4d3h/iIeHeEh3eIhw+j3A".to_owned(),
        dominant_color: "#4a90d9".to_owned(),
        variants,
        ..Default::default()
    }
}

fn sample_video(core: &Core, asset_id: Uuid, poster: Image) -> VideoInfo {
    let prefix = store::video_prefix(asset_id, "");
    let url = |path: &str| core.storage.media_url(&format!("{prefix}{path}"));
    VideoInfo {
        duration_seconds: 12.0,
        width: 1280,
        height: 720,
        frame_rate: 30.0,
        hls_url: url("hls/master.m3u8"),
        mp4_url: url("clip.mp4"),
        poster: Some(poster).into(),
        storyboard_url: url("storyboard/storyboard.vtt"),
        renditions: vec![Rendition {
            name: "720p".into(),
            width: 1280,
            height: 720,
            bitrate_kbps: 2500,
            codec: "h264".into(),
            url: url("hls/720p/index.m3u8"),
            ..Default::default()
        }],
        has_audio: true,
        preview_url: url("preview.webp"),
        loudness_lufs: -16.0,
        ..Default::default()
    }
}

/// Inserts a READY asset of `kind` owned by `owner_id`, shaped like the
/// result of real processing: images and animations have an `Image`, videos
/// a `VideoInfo` with poster, audio a waveform, files nothing.
pub async fn ready_asset(core: &Core, owner_id: Uuid, purpose: AssetPurpose, kind: AssetKind) -> AppResult<AssetRow> {
    let asset_id = new_id();
    let image = sample_image(core, asset_id);
    let (content_type, file_name, url, image, video, waveform) = match kind {
        AssetKind::ASSET_KIND_IMAGE => ("image/jpeg", "photo.jpg", image.url.clone(), Some(image), None, None),
        AssetKind::ASSET_KIND_ANIMATION => {
            let url = core.storage.media_url(&store::animation_key(asset_id, "0000000000000000"));
            ("image/gif", "animation.gif", url, Some(image), None, None)
        }
        AssetKind::ASSET_KIND_VIDEO => {
            let video = sample_video(core, asset_id, image.clone());
            ("video/mp4", "video.mp4", video.mp4_url.clone(), Some(image), Some(video), None)
        }
        AssetKind::ASSET_KIND_AUDIO => {
            let url = core.storage.media_url(&format!("{}voice.m4a", store::audio_prefix(asset_id)));
            let video = VideoInfo {
                duration_seconds: 4.0,
                has_audio: true,
                mp4_url: url.clone(),
                loudness_lufs: -20.0,
                ..Default::default()
            };
            let waveform: Vec<u8> = (0..64u32).map(|i| (i * 4) as u8).collect();
            ("audio/m4a", "voice.m4a", url, None, Some(video), Some(waveform))
        }
        _ => ("application/pdf", "document.pdf", String::new(), None, None, None),
    };
    sqlx::query(
        "INSERT INTO media_assets
             (id, owner_id, purpose, kind, status, content_type, size_bytes, file_name, original_key, progress, url, image, video, waveform, ready_at)
         VALUES ($1, $2, $3, $4, $5, $6, 123456, $7, $8, 100, $9, $10, $11, $12, now())",
    )
    .bind(asset_id)
    .bind(owner_id)
    .bind(purpose as i32)
    .bind(kind as i32)
    .bind(AssetStatus::ASSET_STATUS_READY as i32)
    .bind(content_type)
    .bind(file_name)
    .bind(store::original_key(asset_id, ""))
    .bind(url)
    .bind(to_json(&image)?)
    .bind(to_json(&video)?)
    .bind(waveform)
    .execute(&core.db)
    .await?;
    assets::find(core, asset_id).await?.or_not_found("ASSET_NOT_FOUND", "asset not found")
}

/// Shorthand for a READY still image.
pub async fn ready_image(core: &Core, owner_id: Uuid, purpose: AssetPurpose) -> AppResult<AssetRow> {
    ready_asset(core, owner_id, purpose, AssetKind::ASSET_KIND_IMAGE).await
}

/// A READY picture that can be looked at: its renditions are stored, all of one `color`, and screening found `verdict` in it (0 for nothing), or did not look yet (`None`).
pub async fn stored_picture(
    core: &Core,
    owner_id: Uuid,
    purpose: AssetPurpose,
    color: [u8; 3],
    verdict: Option<i16>,
) -> AppResult<AssetRow> {
    let row = ready_image(core, owner_id, purpose).await?;
    let picture = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(1024, 768, image::Rgb(color)));
    let webp = crate::process::image::encode_webp(&picture, 90.0).map_err(crate::ProcessError::into_app_error)?;
    for variant in row.image().into_iter().flat_map(|image| image.variants) {
        if let Some(key) = core.storage.media_key(&variant.url) {
            core.storage.put(Bucket::Media, key, webp.clone(), "image/webp").await?;
        }
    }
    match verdict {
        Some(verdict) => {
            sqlx::query("INSERT INTO media_screenings (asset_id, model, verdict) VALUES ($1, 'fixture', $2)")
                .bind(row.id)
                .bind(verdict)
                .execute(&core.db)
                .await?;
        }
        None => {
            sqlx::query("UPDATE media_assets SET screening_since = now() WHERE id = $1")
                .bind(row.id)
                .execute(&core.db)
                .await?;
        }
    }
    Ok(row)
}

/// Shorthand for a READY video.
pub async fn ready_video(core: &Core, owner_id: Uuid, purpose: AssetPurpose) -> AppResult<AssetRow> {
    ready_asset(core, owner_id, purpose, AssetKind::ASSET_KIND_VIDEO).await
}

/// Makes a video of [`ready_video`] what a real one is after its first step
/// (PLAYABLE), or after its second (READY).
pub async fn set_video_step(core: &Core, asset_id: Uuid, status: AssetStatus) -> AppResult<()> {
    let mut video = sample_video(core, asset_id, sample_image(core, asset_id));
    let first = status == AssetStatus::ASSET_STATUS_PLAYABLE;
    if first {
        (video.mp4_url, video.preview_url, video.loudness_lufs) = Default::default();
    }
    let url = if first { &video.hls_url } else { &video.mp4_url }.clone();
    sqlx::query("UPDATE media_assets SET status = $2, url = $3, video = $4, rest_pending = $5 WHERE id = $1")
        .bind(asset_id)
        .bind(status as i32)
        .bind(url)
        .bind(to_json(&Some(video))?)
        .bind(first)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// Runs the next step of an asset's processing, as one job would: of a short
/// video the first makes it PLAYABLE, the second READY.
pub async fn process_step(media: &Media, asset_id: Uuid) -> AppResult<()> {
    media.process_unclaimed(asset_id).await.map(drop)
}

/// Moves the objects of an upload to where they belong, after whoever else is at it.
pub async fn move_objects(core: &Core, asset_id: Uuid) -> AppResult<()> {
    placement::place_now(core, asset_id).await
}

/// Does a `media.remote_picture` or `media.remote_video` job, which may put the file off.
pub async fn remote_job(media: &Media, asset_id: Uuid) -> AppResult<()> {
    media.run_remote_job(lifecycle::ProcessJob::of(asset_id)).await
}

/// Claims the next video the transcoder would take, the way a
/// `media.transcode` job does, without transcoding it: the claim holds
/// until [`release_claim`] (or until its heartbeat goes stale). Lets tests
/// look at the order of the fair queue and its per-account limit.
pub async fn claim_next_transcode(core: &Core, per_account: i64, long_at_once: i64) -> AppResult<Option<Uuid>> {
    Ok(crate::lifecycle::claim_next_transcode(core, per_account, long_at_once).await?.map(|row| row.id))
}

/// Gives a claim taken with [`claim_next_transcode`] back.
pub async fn release_claim(core: &Core, asset_id: Uuid) -> AppResult<()> {
    match assets::load(core, asset_id).await? {
        Some(claimed) => crate::lifecycle::release(core, &claimed).await,
        None => Ok(()),
    }
}

/// Keeps the uploads of content that a test takes down (`TestApp::take_down`
/// names their holders), like the moderation team's decision does.
pub async fn keep_taken_down(core: &Core, action_id: Uuid, holders: &[String]) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    crate::takedown::keep(&mut tx, action_id, holders, None).await?;
    tx.commit().await?;
    Ok(())
}

/// Has the uploads follow what one takedown handed to another, like the
/// decision that did it does.
pub async fn hand_taken_down_over(core: &Core, handed: &tokuly_core::takedown::HandedOver) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    crate::takedown::hand_over(&mut tx, handed).await?;
    tx.commit().await?;
    Ok(())
}

/// What media does when the takedown is reversed.
pub async fn put_back(core: &Core, action_id: Uuid) -> AppResult<()> {
    crate::takedown::put_back(core, action_id, None).await
}

/// A piece of content that was reported: a case keeps its uploads, and every
/// public address of them answers until the content is deleted. Every domain
/// whose content shows uploads has a test that goes through this:
///
/// ```text
/// let reported = Reported::new(core, SubjectType::SUBJECT_TYPE_NOTE, note_id, &[photo.id]).await;
/// // … its author deletes the note …
/// reported.is_only_the_cases().await;
/// ```
pub struct Reported<'a> {
    core: &'a Core,
    case: String,
    uploads: Vec<Uuid>,
    addresses: Vec<String>,
}

impl<'a> Reported<'a> {
    /// `uploads` is everything the content shows now. Each gets a file at every
    /// address a real one has: originals, variants, segments, playlists.
    pub async fn new(core: &'a Core, kind: SubjectType, id: Uuid, uploads: &[Uuid]) -> Reported<'a> {
        let mut reported =
            Self { core, case: format!("admin:case:{}", new_id()), uploads: uploads.to_vec(), addresses: Vec::new() };
        for asset_id in uploads {
            reported.addresses.extend(store_files(core, *asset_id).await);
        }
        let mut tx = core.db.begin().await.unwrap();
        let kept = assets::keep_shown_by(&mut tx, kind, id, &reported.case).await.unwrap();
        tx.commit().await.unwrap();
        assert_eq!(kept, uploads.len(), "a case about a {kind:?} keeps all it shows (`tokuly_media::shown`)");
        for address in &reported.addresses {
            assert!(answers(address).await, "{address} is public while the content is there");
        }
        reported
    }

    /// The holder of the case.
    pub fn case(&self) -> &str {
        &self.case
    }

    /// Does what the workers do once the transaction that deleted the content is
    /// committed, and says whether any file is still at a public address.
    pub async fn is_public(&self) -> bool {
        for asset_id in &self.uploads {
            if !lifecycle::delete_if_over(self.core, *asset_id).await.unwrap() {
                move_objects(self.core, *asset_id).await.unwrap();
            }
        }
        for address in &self.addresses {
            if answers(address).await {
                return true;
            }
        }
        false
    }

    /// The content was deleted: its files answer as files that never were, only
    /// the case opens them, and they are deleted when it lets go. (Whoever else
    /// still keeps them for a while, like the domain of the content, lets go
    /// first here.)
    pub async fn is_only_the_cases(self) {
        assert!(!self.is_public().await, "deleted content is at none of its public addresses");
        let nowhere = public_address(self.core, &store::image_key(new_id(), 512, "0000000000000000"));
        let never_was = status(&nowhere).await;
        for address in &self.addresses {
            assert_eq!(status(address).await, never_was, "{address} is told from a file that never was");
        }
        let case = std::slice::from_ref(&self.case);
        for asset_id in &self.uploads {
            assert!(assets::find(self.core, *asset_id).await.unwrap().is_none(), "nobody can use it or look it up");
            let seen = assets::view(self.core, case, *asset_id).await.unwrap().expect("the case has it");
            let picture = seen.image().map(|image| image.url).unwrap_or_default();
            for url in [seen.url, picture].iter().filter(|url| !url.is_empty()) {
                assert!(answers(url).await, "whoever works the case opens it");
            }
        }
        let mut conn = self.core.db.acquire().await.unwrap();
        sqlx::query("DELETE FROM media_asset_holders WHERE asset_id = ANY($1) AND keeps AND holder <> $2")
            .bind(&self.uploads)
            .bind(&self.case)
            .execute(&mut *conn)
            .await
            .unwrap();
        sqlx::query("UPDATE media_assets SET holder_count = 1 WHERE id = ANY($1)")
            .bind(&self.uploads)
            .execute(&mut *conn)
            .await
            .unwrap();
        assets::detach_holder(&mut conn, &self.case).await.unwrap();
        drop(conn);
        for asset_id in &self.uploads {
            assert!(lifecycle::delete_if_over(self.core, *asset_id).await.unwrap(), "nothing keeps it any more");
            let shown = store::public_prefixes(*asset_id).map(|prefix| (Bucket::Media, prefix));
            let kept = placement::held_prefixes(*asset_id).chain([store::original_prefix(*asset_id)]);
            for (bucket, prefix) in shown.into_iter().chain(kept.map(|prefix| (Bucket::Private, prefix))) {
                let left = self.core.storage.list_prefix(bucket, &prefix).await.unwrap();
                assert!(left.is_empty(), "left behind: {left:?}");
            }
        }
    }
}

/// Gives an upload a file at every address a real one has, and returns those addresses.
async fn store_files(core: &Core, asset_id: Uuid) -> Vec<String> {
    let row = assets::load(core, asset_id).await.unwrap().expect("an upload");
    let mut keys = keys_in(core, &(&row.url, &row.image, &row.video));
    if row.video().is_some_and(|video| !video.hls_url.is_empty()) {
        let prefix = store::video_prefix(asset_id, &row.place);
        let more = ["hls/720p/init.mp4", "hls/720p/seg_00000.m4s", "storyboard/storyboard_000.webp"];
        keys.extend(more.map(|name| format!("{prefix}{name}")));
    }
    for key in &keys {
        core.storage.put(Bucket::Media, key, "a file", "application/octet-stream").await.unwrap();
    }
    core.storage.put(Bucket::Private, &row.original_key, "the original", "image/jpeg").await.unwrap();
    keys.iter().map(|key| public_address(core, key)).collect()
}

/// The keys of the public files whose addresses are anywhere in `shown`.
fn keys_in(core: &Core, shown: &impl serde::Serialize) -> BTreeSet<String> {
    fn collect(core: &Core, value: &serde_json::Value, keys: &mut BTreeSet<String>) {
        match value {
            serde_json::Value::String(text) => keys.extend(core.storage.media_key(text).map(str::to_owned)),
            serde_json::Value::Array(values) => values.iter().for_each(|value| collect(core, value, keys)),
            serde_json::Value::Object(fields) => fields.values().for_each(|value| collect(core, value, keys)),
            _ => {}
        }
    }
    let mut keys = BTreeSet::new();
    collect(core, &serde_json::to_value(shown).expect("a response"), &mut keys);
    keys
}

/// Uploads that everyone can see, whose content is about to be narrowed. Every
/// domain that lets people do that has a test that goes through this:
///
/// ```text
/// let public = Narrowed::new(core, &[photo.id]).await;
/// // … its author makes the note one for friends …
/// public.moved().await;
/// public.is_seen_anew_in(&note_as_a_friend_gets_it).await;
/// ```
pub struct Narrowed<'a> {
    core: &'a Core,
    uploads: Vec<Uuid>,
    addresses: Vec<String>,
}

impl<'a> Narrowed<'a> {
    /// Each of `uploads` gets a file at every address a real one has.
    pub async fn new(core: &'a Core, uploads: &[Uuid]) -> Narrowed<'a> {
        let mut addresses = Vec::new();
        for asset_id in uploads {
            addresses.extend(store_files(core, *asset_id).await);
        }
        for address in &addresses {
            assert!(answers(address).await, "{address} is public while everyone may see it");
        }
        Self { core, uploads: uploads.to_vec(), addresses }
    }

    /// Does what the workers do once the content was narrowed.
    pub async fn work(&self) {
        for asset_id in &self.uploads {
            move_objects(self.core, *asset_id).await.unwrap();
        }
    }

    /// Whether all the addresses everyone had still answer; they do so all, or none.
    pub async fn is_public(&self) -> bool {
        let mut answered = 0;
        for address in &self.addresses {
            answered += usize::from(answers(address).await);
        }
        assert!(answered == 0 || answered == self.addresses.len(), "{answered} of {}", self.addresses.len());
        answered > 0
    }

    /// The content was narrowed: after the workers were there, every address everyone had answers as one
    /// of a file that never was, and whoever knows the uploads by their ID learns nothing from it.
    pub async fn moved(&self) {
        self.work().await;
        let nowhere = public_address(self.core, &store::image_key(new_id(), 512, "0000000000000000"));
        let never_was = status(&nowhere).await;
        for address in &self.addresses {
            assert_eq!(status(address).await, never_was, "{address} is told from a file that never was");
        }
        for asset_id in &self.uploads {
            let row = assets::load(self.core, *asset_id).await.unwrap().expect("an upload");
            assert!(!row.is_shown_to_others(), "`GetAsset` does not say the new addresses to a stranger");
            for prefix in store::public_prefixes(*asset_id) {
                let keys = self.core.storage.list_prefix(Bucket::Media, &prefix).await.unwrap();
                for key in keys {
                    assert!(store::is_at_place(&key, &prefix, &row.place), "left behind: {key}");
                }
            }
        }
    }

    /// Someone who may see the content gets `shown`: there are addresses of uploads in it, everyone had
    /// none of them, and all of them answer. Returns how many.
    pub async fn is_seen_anew_in(&self, shown: &impl serde::Serialize) -> usize {
        let keys = keys_in(self.core, shown);
        assert!(!keys.is_empty(), "the content shows no upload");
        for key in &keys {
            let address = public_address(self.core, key);
            assert!(!self.addresses.contains(&address), "{address} is one everyone had");
            assert!(answers(&address).await, "{address} does not work");
        }
        keys.len()
    }
}

/// Where the object store itself answers for a public file: the site's own
/// address is served by the edge, which tests do without.
fn public_address(core: &Core, key: &str) -> String {
    format!("{}/{}/{key}", core.cfg.s3_endpoint.trim_end_matches('/'), core.cfg.s3_media_bucket)
}

async fn status(address: &str) -> reqwest::StatusCode {
    reqwest::get(address).await.expect("the object store answers").status()
}

async fn answers(address: &str) -> bool {
    status(address).await.is_success()
}

/// Does the `media.unseal` job of this upload. Not by its queue, which the tests of a program share.
pub async fn unseal(media: &Media, asset_id: Uuid) -> AppResult<()> {
    let job: serde_json::Value = sqlx::query_scalar(
        "SELECT payload::jsonb FROM graphile_worker._private_jobs WHERE key = 'media.unseal:' || $1",
    )
    .bind(asset_id.to_string())
    .fetch_one(&media.core.db)
    .await?;
    media.unseal(serde_json::from_value(job).map_err(AppError::internal)?).await
}
