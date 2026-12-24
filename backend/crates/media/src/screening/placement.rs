//! Where the objects of an asset that is put away are (held by screening, or
//! withdrawn: [`AssetRow::is_put_away`]): under `held/` and their former key
//! in the private bucket, whatever stored their public URLs. Nothing else
//! writes there, and nothing serves it but presigned URLs for the owner and
//! for moderators.
use sqlx::PgConnection;
use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::common::Image;

use crate::{
    assets::{AssetRow, PRIVATE_URL_TTL, STORED_COLUMNS},
    lifecycle, store,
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

/// Where the object of `key` (or what is under that prefix) is now. A move that
/// is not finished yet makes the reader miss it; it tries again.
pub(crate) fn place_of(row: &AssetRow, bucket: Bucket, key: &str) -> (Bucket, String) {
    if row.is_put_away() { (Bucket::Private, held_key(key)) } else { (bucket, key.to_owned()) }
}

/// Waits until nobody moves the objects of the asset, and lets nobody start
/// before the transaction ends.
pub(crate) async fn lock(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('media:place:' || $1::text, 0))")
        .bind(asset_id)
        .execute(conn)
        .await?;
    Ok(())
}

/// Moves what a job wrote for an asset that was put away after its objects had been moved,
/// and ends the job's claim: a video that is put away while its second step is
/// running, a recipe that ran twice. Does nothing for an asset that is not
/// put away (any more).
pub(crate) async fn place_again(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    lock(&mut tx, asset_id).await?;
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {STORED_COLUMNS} FROM media_assets
         WHERE id = $1 AND purged_at IS NULL AND (held_at IS NOT NULL OR withdrawn_at IS NOT NULL) AND objects_held"
    )))
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    // Without a row the asset was given back, or is still to be moved as a
    // whole, which takes along what is new.
    if let Some(row) = &row {
        move_objects(core, row).await?;
    }
    sqlx::query("UPDATE media_assets SET heartbeat_at = NULL WHERE id = $1 AND (held_at IS NOT NULL OR withdrawn_at IS NOT NULL)")
        .bind(asset_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    if row.is_none() { place(core, asset_id).await } else { Ok(()) }
}

/// Assets that were put away while a job was writing for them, which stopped
/// without a word or could not move what it wrote.
pub(crate) async fn left_behind(core: &Core, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE status IN (2, 5) AND deleted_at IS NULL AND (held_at IS NOT NULL OR withdrawn_at IS NOT NULL)
           AND heartbeat_at < now() - make_interval(secs => $1)
         ORDER BY id LIMIT $2",
    )
    .bind(lifecycle::CLAIM_SECONDS as f64)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Moves the objects of `row` to where its hold says they belong. The caller
/// has the [`lock`].
async fn move_objects(core: &Core, row: &AssetRow) -> AppResult<()> {
    for (bucket, prefix) in shown_prefixes(row) {
        if row.is_put_away() {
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
    Ok(())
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
             WHERE id = $1 AND purged_at IS NULL AND objects_held <> (held_at IS NOT NULL OR withdrawn_at IS NOT NULL)"
        )))
        .bind(asset_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(row) = row else { return Ok(()) };
        move_objects(core, &row).await?;
        // Not purged meanwhile: that waits for the lock.
        sqlx::query("UPDATE media_assets SET objects_held = $2 WHERE id = $1 AND purged_at IS NULL")
            .bind(asset_id)
            .bind(row.is_put_away())
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        // Once more: it may have been decided the other way meanwhile.
    }
}

/// Assets whose objects are not where they belong (an interrupted move).
pub(crate) async fn misplaced(core: &Core, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE objects_held <> (held_at IS NOT NULL OR withdrawn_at IS NOT NULL) AND purged_at IS NULL ORDER BY id LIMIT $1",
    )
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// `row` with URLs that work for whoever is given them, put away or not: for its
/// owner and for moderators, never for anyone else. A held video keeps only
/// what plays from one URL (its MP4 and pictures, not the HLS playlists); a
/// long one, which has no MP4, plays from the file that was uploaded.
pub(crate) async fn viewable(core: &Core, mut row: AssetRow) -> AppResult<AssetRow> {
    if !row.is_put_away() {
        row.sign_private_url(core).await?;
        return Ok(row);
    }
    if row.is_private_file() {
        row.url = store::presigner(core)
            .presign_download(&held_key(&row.original_key), &row.file_name, &row.content_type, PRIVATE_URL_TTL)
            .await?;
        return Ok(row);
    }
    let url = std::mem::take(&mut row.url);
    row.url = if url.ends_with(".m3u8") {
        core.storage.presign_get(Bucket::Private, &row.original_key, PRIVATE_URL_TTL).await?
    } else {
        presigned(core, url).await?
    };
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
