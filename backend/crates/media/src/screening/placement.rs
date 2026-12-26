//! Where the objects of an asset that is put away are (held by screening,
//! withdrawn, or shown only until some time: [`AssetRow::is_put_away`]): under
//! `held/` and their former key in the private bucket, whatever stored their
//! public URLs. Nothing else writes there, and nothing serves it but presigned
//! URLs for the owner and for moderators, and the addresses of an upload with
//! an end (`crate::timed`), which look at the clock.
//!
//! And at which place: an upload that everyone could see and only chosen people
//! see from now on (`media_assets.next_place`) gets addresses nobody was given.
//! Its objects are copied there, the row says so, then every copy of its
//! addresses ([`copies`]), and only then what is at the old place is deleted.
//! Interrupted anywhere, it goes on from there; the objects are complete at the
//! place the row names all the time.
use chrono::{DateTime, Utc};
use futures::{TryStreamExt as _, stream};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*, storage::Bucket};
use tokuly_proto::{common::Image, media::AssetKind};

use crate::{
    assets::{AssetRow, PRIVATE_URL_TTL, STORED_COLUMNS},
    copies,
    events::{ASSET_PUT_AWAY, AssetRef},
    lifecycle, store, timed,
};

const HELD: &str = "held/";

/// Objects of one asset moved at once.
const OBJECTS_AT_ONCE: usize = 16;

/// [`AssetRow::is_put_away`] of a row of `media_assets`, in SQL.
macro_rules! put_away {
    () => {
        "(held_at IS NOT NULL OR withdrawn_at IS NOT NULL OR timed)"
    };
}

/// Whether a move has something to do for a row of `media_assets`: the asset is on the wrong side of
/// the buckets, was narrowed and is not at its new place, or has left something at an old one.
macro_rules! out_of_place {
    () => {
        concat!(
            "(purged_at IS NULL AND (objects_held <> ",
            put_away!(),
            " OR (next_place IS NOT NULL AND held_at IS NULL AND withdrawn_at IS NULL AND deleted_at IS NULL)
              OR (strays_at IS NOT NULL AND strays_at <= now())))"
        )
    };
}

pub(crate) fn held_key(key: &str) -> String {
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
    let taken = take_along_tx(core, &mut tx, asset_id).await?;
    // Work on an upload that only has an end goes on, and another run may have the claim by now. A remake does not.
    sqlx::query(
        "UPDATE media_assets SET heartbeat_at = NULL
         WHERE id = $1 AND (held_at IS NOT NULL OR withdrawn_at IS NOT NULL OR (timed AND status = 3))",
    )
    .bind(asset_id)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    // Given back, or still to be moved as a whole, which takes along what is new.
    if taken { Ok(()) } else { place(core, asset_id).await }
}

/// Has what a job wrote follow the objects of an asset that were moved out of
/// the public bucket meanwhile. A job calls it when everything is written and
/// before it says so: whoever puts the asset away after that finds it all.
pub(crate) async fn take_along(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    take_along_tx(core, &mut tx, asset_id).await?;
    tx.commit().await?;
    Ok(())
}

/// Whether there was anything to follow: the asset is put away, and moved.
async fn take_along_tx(core: &Core, conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    lock(&mut *conn, asset_id).await?;
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {STORED_COLUMNS} FROM media_assets
         WHERE id = $1 AND purged_at IS NULL AND objects_held AND {}",
        put_away!()
    )))
    .bind(asset_id)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(row) = row else { return Ok(false) };
    move_objects(core, &row).await?;
    Ok(true)
}

/// Assets that were put away while a job was writing for them, which stopped
/// without a word or could not move what it wrote.
pub(crate) async fn left_behind(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(concat!(
        "SELECT id FROM media_assets
         WHERE status IN (2, 3, 5) AND deleted_at IS NULL AND ",
        put_away!(),
        " AND heartbeat_at < now() - make_interval(secs => $1)
           AND id > $2 ORDER BY id LIMIT $3",
    ))
    .bind(lifecycle::CLAIM_SECONDS as f64)
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Moves the objects of `row` to where its hold says they belong. The caller
/// has the [`lock`].
async fn move_objects(core: &Core, row: &AssetRow) -> AppResult<()> {
    for (bucket, prefix) in shown_prefixes(row) {
        let away = row.is_put_away();
        let (from, listed) = if away { (bucket, prefix) } else { (Bucket::Private, held_key(&prefix)) };
        let mut keys = core.storage.list_prefix(from, &listed).await?;
        // What is left at an old place is not brought back to it.
        if from == Bucket::Private && bucket == Bucket::Media {
            keys.retain(|key| store::is_at_place(key, &listed, &row.place));
        }
        // A long video is thousands of segments.
        stream::iter(keys.into_iter().map(Ok))
            .try_for_each_concurrent(OBJECTS_AT_ONCE, |key| async move {
                let to = match key.strip_prefix(HELD) {
                    Some(shown) if !away => (bucket, shown.to_owned()),
                    _ => (Bucket::Private, held_key(&key)),
                };
                core.storage.copy((from, &key), (to.0, &to.1), None).await?;
                core.storage.delete(from, &key).await
            })
            .await?;
    }
    Ok(())
}

/// Moves the objects of an asset to where they belong: out of the public bucket or back, and to its
/// new place after it was narrowed. Does
/// nothing when they are there; safe to repeat after it was interrupted, and
/// for several processes at once (one moves, the others leave it to it and to
/// the janitor).
pub(crate) async fn place(core: &Core, asset_id: Uuid) -> AppResult<()> {
    settle(core, asset_id, false).await
}

/// [`place`] for whoever is about to say where the objects are: a move that
/// somebody else has begun, maybe the other way, is waited for.
pub(crate) async fn place_now(core: &Core, asset_id: Uuid) -> AppResult<()> {
    settle(core, asset_id, true).await
}

async fn settle(core: &Core, asset_id: Uuid, wait: bool) -> AppResult<()> {
    loop {
        // Before the lock is taken, which holds a connection. What is told here is looked at again below.
        let told = match strays_since(core, asset_id).await? {
            Some(since) => Some(Told { since, place: copies::follow(core, asset_id).await? }),
            None => None,
        };
        let mut tx = core.db.begin().await?;
        if wait {
            lock(&mut tx, asset_id).await?;
        } else {
            let mine: bool =
                sqlx::query_scalar("SELECT pg_try_advisory_xact_lock(hashtextextended('media:place:' || $1::text, 0))")
                    .bind(asset_id)
                    .fetch_one(&mut *tx)
                    .await?;
            if !mine {
                return Ok(());
            }
        }
        if !place_tx(core, &mut tx, asset_id, told.as_ref()).await? {
            return Ok(());
        }
        tx.commit().await?;
        // Once more: it may have been decided the other way meanwhile, and what was narrowed has left something.
    }
}

/// What the copies of an asset's addresses were told before what is at old places is deleted.
struct Told {
    /// The mark (`strays_at`) as it was before.
    since: DateTime<Utc>,
    place: String,
}

/// The next step of a move, and whether there was one. The caller has the [`lock`], and has told the
/// copies of its addresses what `told` says.
async fn place_tx(core: &Core, conn: &mut PgConnection, asset_id: Uuid, told: Option<&Told>) -> AppResult<bool> {
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {STORED_COLUMNS} FROM media_assets WHERE id = $1 AND {}",
        out_of_place!()
    )))
    .bind(asset_id)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(row) = row else { return Ok(false) };
    if let Some(next) = row.next_place.as_deref().filter(|_| !row.is_withheld()) {
        copy_to(core, &row, next).await?;
        change_place(conn, &row, next).await?;
        return Ok(true);
    }
    let objects_held: bool = sqlx::query_scalar("SELECT objects_held FROM media_assets WHERE id = $1")
        .bind(asset_id)
        .fetch_one(&mut *conn)
        .await?;
    if objects_held != row.is_put_away() {
        move_objects(core, &row).await?;
        // Not purged meanwhile: that waits for the lock.
        sqlx::query("UPDATE media_assets SET objects_held = $2 WHERE id = $1 AND purged_at IS NULL")
            .bind(asset_id)
            .bind(row.is_put_away())
            .execute(&mut *conn)
            .await?;
        if row.is_put_away() {
            put_away(conn, asset_id).await?;
        }
        return Ok(true);
    }
    // Something may still say an address that is about to end.
    if let Some(told) = told.filter(|told| told.place == row.place) {
        delete_strays(core, &row).await?;
        // A job that was writing at the old place stops within seconds and clears up itself, unless it dies.
        // Whoever set the mark again meanwhile wrote something that was not there yet: then once more.
        sqlx::query(
            "UPDATE media_assets SET strays_at =
                 CASE WHEN heartbeat_at > now() - make_interval(secs => $2) THEN now() + make_interval(secs => 2 * $2) END
             WHERE id = $1 AND strays_at = $3",
        )
        .bind(asset_id)
        .bind(lifecycle::CLAIM_SECONDS as f64)
        .bind(told.since)
        .execute(&mut *conn)
        .await?;
        put_away(conn, asset_id).await?;
    }
    Ok(true)
}

async fn put_away(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    events::emit(conn, ASSET_PUT_AWAY, Key::of("asset", asset_id), None, &AssetRef { asset_id }).await
}

/// The mark that something is to be deleted at an old place by now.
async fn strays_since(core: &Core, asset_id: Uuid) -> AppResult<Option<DateTime<Utc>>> {
    Ok(sqlx::query_scalar(
        "SELECT strays_at FROM media_assets WHERE id = $1 AND strays_at <= now() AND purged_at IS NULL",
    )
    .bind(asset_id)
    .fetch_optional(&core.db)
    .await?)
}

/// Copies the objects of `row` to the place `next`, on the side of the buckets where they belong now.
/// They are read wherever a move that was interrupted has left them; those of an upload that comes back
/// go straight to their new place, without having been at the old one.
async fn copy_to(core: &Core, row: &AssetRow, next: &str) -> AppResult<()> {
    // A job may be adding renditions and then the playlist that names them. So the playlist is copied first: what
    // it names is there by then.
    let master = format!("{}hls/{}", store::video_prefix(row.id, &row.place), store::MASTER_PLAYLIST);
    for only in [Some(master.as_str()), None] {
        for prefix in store::public_prefixes(row.id) {
            let from = store::at_place(prefix.clone(), &row.place);
            let to = store::at_place(prefix.clone(), next);
            if only.is_some_and(|only| !only.starts_with(&from)) {
                continue;
            }
            for (bucket, side) in [(Bucket::Media, ""), (Bucket::Private, HELD)] {
                let listed = format!("{side}{}", only.unwrap_or(&from));
                let keys = core.storage.list_prefix(bucket, &listed).await?;
                let keys = keys.into_iter().filter_map(|key| {
                    let shown = key.strip_prefix(side)?;
                    let wanted = store::is_at_place(shown, &prefix, &row.place) && (only.is_some() || shown != master);
                    let to = format!("{to}{}", shown.strip_prefix(&from)?);
                    wanted.then_some(Ok((key, to)))
                });
                stream::iter(keys)
                    .try_for_each_concurrent(OBJECTS_AT_ONCE, |(key, to)| async move {
                        let (to_bucket, to) = place_of(row, Bucket::Media, &to);
                        core.storage.copy((bucket, &key), (to_bucket, &to), None).await
                    })
                    .await?;
            }
        }
    }
    Ok(())
}

/// The asset is at `next` from now on, unless something about it changed since `row` was read: then
/// it is looked at once more.
async fn change_place(conn: &mut PgConnection, row: &AssetRow, next: &str) -> AppResult<()> {
    sqlx::query(concat!(
        "UPDATE media_assets SET place = $2, next_place = NULL, strays_at = now(), objects_held = $3,
                url = media_at_place(url, id, $2), image = media_at_place(image::text, id, $2)::jsonb,
                video = media_at_place(video::text, id, $2)::jsonb
         WHERE id = $1 AND next_place = $2 AND held_at IS NULL AND withdrawn_at IS NULL AND deleted_at IS NULL
           AND status = $4 AND url = $5 AND video IS NOT DISTINCT FROM $6 AND $3 = ",
        put_away!(),
    ))
    .bind(row.id)
    .bind(next)
    .bind(row.is_put_away())
    .bind(row.status)
    .bind(&row.url)
    .bind(&row.video)
    .execute(conn)
    .await?;
    Ok(())
}

/// Deletes what is at another place than the asset is, in either bucket: what everyone can fetch first, and of
/// that the pictures and whatever a player starts from. The segments of a long video, thousands, are found
/// through its playlists only.
async fn delete_strays(core: &Core, row: &AssetRow) -> AppResult<()> {
    for (bucket, side) in [(Bucket::Media, ""), (Bucket::Private, HELD)] {
        let mut strays = Vec::new();
        for prefix in store::public_prefixes(row.id) {
            let prefix = format!("{side}{prefix}");
            let keys = core.storage.list_prefix(bucket, &prefix).await?;
            strays.extend(keys.into_iter().filter(|key| !store::is_at_place(key, &prefix, &row.place)));
        }
        let (segments, first): (Vec<_>, Vec<_>) = strays.into_iter().partition(|key| key.ends_with(".m4s"));
        for keys in [first, segments] {
            stream::iter(keys.into_iter().map(Ok))
                .try_for_each_concurrent(OBJECTS_AT_ONCE, |key| async move { core.storage.delete(bucket, &key).await })
                .await?;
        }
    }
    Ok(())
}

/// Ends the work of a job that wrote at the place of `mine` when the asset has left it: that is deleted.
pub(crate) async fn leave_old_place(core: &Core, mine: &AssetRow) -> AppResult<()> {
    let left =
        sqlx::query("UPDATE media_assets SET strays_at = now() WHERE id = $1 AND place <> $2 AND purged_at IS NULL")
            .bind(mine.id)
            .bind(&mine.place)
            .execute(&core.db)
            .await?;
    // Another move may have looked at the old place before the last file was there: it is waited for.
    if left.rows_affected() == 0 { Ok(()) } else { place_now(core, mine.id).await }
}

/// Assets whose objects are not where they belong (an interrupted move).
pub(crate) async fn misplaced(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<Uuid>> {
    // Two scans, each of an index of its own.
    Ok(sqlx::query_scalar(concat!(
        "(SELECT id FROM media_assets WHERE objects_held <> ",
        put_away!(),
        " AND purged_at IS NULL AND id > $1 ORDER BY id LIMIT $2)
         UNION
         (SELECT id FROM media_assets
          WHERE ((next_place IS NOT NULL AND held_at IS NULL AND withdrawn_at IS NULL) OR strays_at IS NOT NULL)
            AND purged_at IS NULL AND ",
        out_of_place!(),
        " AND id > $1 ORDER BY id LIMIT $2)
         ORDER BY id LIMIT $2",
    ))
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Has the objects of those of `asset_ids` that are not where they belong
/// follow, after what was just decided on this transaction ([`place`], through the event).
pub(crate) async fn follow(conn: &mut PgConnection, asset_ids: &[Uuid]) -> AppResult<()> {
    let misplaced: Vec<Uuid> =
        sqlx::query_scalar(concat!("SELECT id FROM media_assets WHERE id = ANY($1) AND ", out_of_place!()))
            .bind(asset_ids)
            .fetch_all(&mut *conn)
            .await?;
    for asset_id in misplaced {
        super::hold_changed(&mut *conn, asset_id).await?;
    }
    Ok(())
}

/// `row` with URLs that work for whoever is given them, put away or not: for
/// moderators, and for its owner ([`for_owner`]), never for anyone else. A held video keeps only
/// what plays from one URL (its MP4 and pictures, not the HLS playlists); a
/// long one, which has no MP4, plays from the file that was uploaded.
pub(crate) async fn viewable(core: &Core, mut row: AssetRow) -> AppResult<AssetRow> {
    // Of a video of another server there are no renditions: its file is kept while a case is open (`crate::remote`).
    let remote_video = row.owner_id.is_none() && row.has_kind(AssetKind::ASSET_KIND_VIDEO);
    // Without it, its pictures are what there is.
    let has_file = !remote_video || crate::remote::file_kept(core, row.id).await?;
    if !row.is_put_away() {
        row.sign_private_url(core).await?;
        if remote_video && has_file {
            row.url = core.storage.presign_get(Bucket::Private, &row.original_key, PRIVATE_URL_TTL).await?;
        }
        return Ok(row);
    }
    if row.is_private_file() {
        row.url = store::presigner(core)
            .presign_download(&held_key(&row.original_key), &row.file_name, &row.content_type, PRIVATE_URL_TTL)
            .await?;
        return Ok(row);
    }
    let url = std::mem::take(&mut row.url);
    row.url = if !has_file {
        String::new()
    } else if remote_video || url.ends_with(".m3u8") {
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

/// `row` as its owner sees it: with URLs that work also while it is held, and
/// that end with what shows it.
pub(crate) async fn for_owner(core: &Core, mut row: AssetRow) -> AppResult<AssetRow> {
    if row.is_put_away() && !row.is_withheld() {
        timed::address_row(core, &mut row).await?;
        return Ok(row);
    }
    viewable(core, row).await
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
