//! Where the objects of a held asset are: under `held/` and their former key
//! in the private bucket, whatever stored their public URLs. Nothing else
//! writes there, and nothing serves it but presigned URLs for the owner and
//! for moderators.
use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::common::Image;

use crate::{
    assets::{AssetRow, PRIVATE_URL_TTL, STORED_COLUMNS},
    store,
};

const HELD: &str = "held/";

fn held_key(key: &str) -> String {
    format!("{HELD}{key}")
}

/// The prefixes of an asset under `held/`.
pub(crate) fn held_prefixes(asset_id: Uuid) -> impl Iterator<Item = String> {
    store::public_prefixes(asset_id).into_iter().chain([store::original_prefix(asset_id)]).map(|p| held_key(&p))
}

/// Where the objects others can fetch are while the asset is not held: the
/// renditions, and the file itself of a private file.
fn shown_prefixes(row: &AssetRow) -> Vec<(Bucket, String)> {
    let mut prefixes: Vec<_> = store::public_prefixes(row.id).into_iter().map(|p| (Bucket::Media, p)).collect();
    if row.is_private_file() {
        prefixes.push((Bucket::Private, store::original_prefix(row.id)));
    }
    prefixes
}

/// Moves the objects of an asset to where its hold says they belong. Does
/// nothing when they are there; safe to repeat after it was interrupted, and
/// for several processes at once (one moves, the others leave it to it and to
/// the janitor).
pub(crate) async fn place(core: &Core, asset_id: Uuid) -> AppResult<()> {
    loop {
        let mut tx = core.db.begin().await?;
        let mine: bool =
            sqlx::query_scalar("SELECT pg_try_advisory_xact_lock(hashtextextended('media:place:' || $1::text, 0))")
                .bind(asset_id)
                .fetch_one(&mut *tx)
                .await?;
        if !mine {
            return Ok(());
        }
        let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {STORED_COLUMNS} FROM media_assets
             WHERE id = $1 AND purged_at IS NULL AND objects_held <> (held_at IS NOT NULL)"
        )))
        .bind(asset_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(row) = row else { return Ok(()) };
        for (bucket, prefix) in shown_prefixes(&row) {
            if row.held {
                for key in core.storage.list_prefix(bucket, &prefix).await? {
                    core.storage.copy((bucket, &key), (Bucket::Private, &held_key(&key)), None).await?;
                    core.storage.delete(bucket, &key).await?;
                }
            } else {
                for held in core.storage.list_prefix(Bucket::Private, &held_key(&prefix)).await? {
                    let Some(key) = held.strip_prefix(HELD) else { continue };
                    core.storage.copy((Bucket::Private, &held), (bucket, key), None).await?;
                    core.storage.delete(Bucket::Private, &held).await?;
                }
            }
        }
        let there = sqlx::query("UPDATE media_assets SET objects_held = $2 WHERE id = $1 AND purged_at IS NULL")
            .bind(asset_id)
            .bind(row.held)
            .execute(&mut *tx)
            .await?
            .rows_affected()
            == 1;
        tx.commit().await?;
        if !there {
            // Deleted while we were copying: what we wrote goes too.
            return crate::lifecycle::remove_objects(core, &row).await;
        }
        // Once more: it may have been decided the other way meanwhile.
    }
}

/// Assets whose objects are not where they belong (an interrupted move).
pub(crate) async fn misplaced(core: &Core, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM media_assets WHERE objects_held <> (held_at IS NOT NULL) AND purged_at IS NULL ORDER BY id LIMIT $1",
    )
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// `row` with URLs that work for whoever is given them, held or not: for its
/// owner and for moderators, never for anyone else. A held video keeps only
/// what plays from one URL (its MP4 and pictures, not the HLS playlists).
pub(crate) async fn viewable(core: &Core, mut row: AssetRow) -> AppResult<AssetRow> {
    if !row.held {
        row.sign_private_url(core).await?;
        return Ok(row);
    }
    if row.is_private_file() {
        row.url = store::presigner(core)
            .presign_download(&held_key(&row.original_key), &row.file_name, &row.content_type, PRIVATE_URL_TTL)
            .await?;
        return Ok(row);
    }
    let mut url = std::mem::take(&mut row.url);
    if url.ends_with(".m3u8") {
        url.clear();
    }
    row.url = presigned(core, url).await?;
    if let Some(mut image) = row.image() {
        sign_image(core, &mut image).await?;
        row.image = Some(json(&image)?);
    }
    if let Some(mut video) = row.video() {
        video.hls_url.clear();
        video.storyboard_url.clear();
        video.renditions.clear();
        video.mp4_url = presigned(core, std::mem::take(&mut video.mp4_url)).await?;
        video.preview_url = presigned(core, std::mem::take(&mut video.preview_url)).await?;
        if let Some(poster) = video.poster.as_option_mut() {
            sign_image(core, poster).await?;
        }
        row.video = Some(json(&video)?);
    }
    Ok(row)
}

async fn sign_image(core: &Core, image: &mut Image) -> AppResult<()> {
    image.url = presigned(core, std::mem::take(&mut image.url)).await?;
    for variant in &mut image.variants {
        variant.url = presigned(core, std::mem::take(&mut variant.url)).await?;
    }
    Ok(())
}

async fn presigned(core: &Core, url: String) -> AppResult<String> {
    match core.storage.media_key(&url) {
        Some(key) => core.storage.presign_get(Bucket::Private, &held_key(key), PRIVATE_URL_TTL).await,
        None => Ok(String::new()),
    }
}

fn json<T: serde::Serialize>(value: &T) -> AppResult<serde_json::Value> {
    serde_json::to_value(value).map_err(|e| AppError::internal(anyhow::anyhow!("asset encode: {e}")))
}
