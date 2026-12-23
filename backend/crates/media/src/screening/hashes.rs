//! Known-bad pictures: the operator's list of PDQ hashes, and whether a
//! picture is on it.
//!
//! PDQ (<https://github.com/facebook/ThreatExchange/tree/main/pdq>) is an open
//! perceptual hash: 256 bits that hardly change when a picture is resized or
//! recompressed. It is what organisations that share such lists exchange. The
//! `pdqhash` crate gives the same bits as Meta's own code.
//!
//! The list is replaced as a whole (`tokuly screening load`). It is never
//! logged and no RPC reads it.
use std::sync::Arc;

use chrono::{DateTime, Utc};
use image::RgbImage;
use parking_lot::Mutex;
use tokuly_core::prelude::*;

/// The most bits two hashes of the same picture differ in (PDQ's own advice).
const MATCH_DISTANCE: u32 = 31;

/// Below this quality (0 to 1) a picture has too little in it to be told
/// from another (a plain colour): PDQ's advice is not to match it.
const LEAST_QUALITY: f32 = 0.5;

/// Hashes stored per statement.
const CHUNK: usize = 10_000;

pub type PdqHash = [u8; 32];

/// The hash of a picture; `None` when it has too little in it for one.
pub fn hash(picture: &RgbImage) -> Option<PdqHash> {
    let (width, height) = picture.dimensions();
    let pixels = pdqhash::image::RgbImage::from_raw(width, height, picture.as_raw().clone())?;
    let (hash, quality) = pdqhash::generate_pdq(&pdqhash::image::DynamicImage::ImageRgb8(pixels))?;
    (quality >= LEAST_QUALITY).then_some(hash)
}

fn distance(a: &PdqHash, b: &PdqHash) -> u32 {
    a.iter().zip(b).map(|(a, b)| (a ^ b).count_ones()).sum()
}

/// Reads a list: one hash per line as 64 hexadecimal digits; what follows it
/// after a comma or a space, empty lines and lines starting with `#` are
/// ignored. An error names the line, never what is in it.
pub fn parse(list: &str) -> AppResult<Vec<PdqHash>> {
    let mut hashes = Vec::new();
    for (index, line) in list.trim_start_matches('\u{feff}').lines().enumerate() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let digits = line.split([',', ' ', '\t']).next().unwrap_or_default();
        let mut hash = [0; 32];
        if hex::decode_to_slice(digits, &mut hash).is_err() {
            bail!(invalid, "HASH_LIST_INVALID", "line {} is not a PDQ hash (64 hexadecimal digits)", index + 1);
        }
        hashes.push(hash);
    }
    hashes.sort_unstable();
    hashes.dedup();
    Ok(hashes)
}

/// What may be said about the list.
#[derive(Debug, Clone, Copy, PartialEq, Eq, sqlx::FromRow)]
pub struct ListInfo {
    pub loaded_at: DateTime<Utc>,
    pub hashes: i64,
}

/// Replaces the list, at once for every process.
pub async fn replace(core: &Core, hashes: &[PdqHash]) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    sqlx::query("LOCK TABLE media_known_hash_list IN EXCLUSIVE MODE").execute(&mut *tx).await?;
    sqlx::query("DELETE FROM media_known_hashes").execute(&mut *tx).await?;
    for chunk in hashes.chunks(CHUNK) {
        let chunk: Vec<&[u8]> = chunk.iter().map(PdqHash::as_slice).collect();
        sqlx::query("INSERT INTO media_known_hashes (hash) SELECT unnest($1::bytea[]) ON CONFLICT DO NOTHING")
            .bind(&chunk)
            .execute(&mut *tx)
            .await?;
    }
    sqlx::query("DELETE FROM media_known_hash_list").execute(&mut *tx).await?;
    if !hashes.is_empty() {
        sqlx::query("INSERT INTO media_known_hash_list (hashes) VALUES ($1)")
            .bind(hashes.len() as i64)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
    Ok(())
}

/// When the list was loaded and how long it is; `None` without one.
pub async fn info(core: &Core) -> AppResult<Option<ListInfo>> {
    Ok(sqlx::query_as("SELECT loaded_at, hashes FROM media_known_hash_list").fetch_optional(&core.db).await?)
}

/// The list as the models role compares with it: in memory (32 bytes a hash),
/// read again when it was replaced.
#[derive(Default)]
pub(crate) struct KnownHashes(Mutex<Option<(ListInfo, Arc<Vec<PdqHash>>)>>);

impl KnownHashes {
    async fn current(&self, core: &Core) -> AppResult<Arc<Vec<PdqHash>>> {
        let Some(info) = info(core).await? else {
            *self.0.lock() = None;
            return Ok(Arc::default());
        };
        if let Some((known, hashes)) = &*self.0.lock()
            && *known == info
        {
            return Ok(hashes.clone());
        }
        let rows: Vec<Vec<u8>> = sqlx::query_scalar("SELECT hash FROM media_known_hashes").fetch_all(&core.db).await?;
        let hashes: Arc<Vec<PdqHash>> =
            Arc::new(rows.into_iter().filter_map(|row| PdqHash::try_from(row).ok()).collect());
        *self.0.lock() = Some((info, hashes.clone()));
        Ok(hashes)
    }

    /// Whether any of `hashes` is one of the known ones, as far as PDQ tells.
    pub async fn contain(&self, core: &Core, hashes: &[PdqHash]) -> AppResult<bool> {
        let known = self.current(core).await?;
        if known.is_empty() || hashes.is_empty() {
            return Ok(false);
        }
        let hashes = hashes.to_vec();
        tokio::task::spawn_blocking(move || {
            known.iter().any(|known| hashes.iter().any(|hash| distance(known, hash) <= MATCH_DISTANCE))
        })
        .await
        .map_err(|e| AppError::internal(anyhow::anyhow!("hash comparison: {e}")))
    }
}

#[cfg(test)]
mod tests {
    use image::imageops::{FilterType, resize};

    use super::*;

    /// Rings and stripes: enough in it for a hash.
    fn shapes(width: u32, height: u32, turns: f32) -> RgbImage {
        RgbImage::from_fn(width, height, |x, y| {
            let (x, y) = (x as f32 / width as f32 - 0.4, y as f32 / height as f32 - 0.6);
            let ring = ((x * x + y * y).sqrt() * turns).sin();
            let stripe = (x * 9.0 + y * 4.0).cos();
            let value = |v: f32| (127.0 + 120.0 * v) as u8;
            image::Rgb([value(ring), value(stripe), value((ring + stripe) / 2.0)])
        })
    }

    #[test]
    fn a_resized_picture_keeps_its_hash_and_another_has_its_own() {
        let original = shapes(900, 700, 40.0);
        let small = resize(&original, 300, 233, FilterType::Triangle);
        let (a, b) = (hash(&original).unwrap(), hash(&small).unwrap());
        assert!(distance(&a, &b) <= MATCH_DISTANCE, "{}", distance(&a, &b));
        let other = hash(&shapes(900, 700, 17.0)).unwrap();
        assert!(distance(&a, &other) > MATCH_DISTANCE * 2, "{}", distance(&a, &other));
    }

    #[test]
    fn a_plain_picture_has_no_hash() {
        assert!(hash(&RgbImage::from_pixel(400, 400, image::Rgb([30, 60, 90]))).is_none());
        assert!(hash(&RgbImage::new(2, 2)).is_none());
    }

    #[test]
    fn a_list_is_one_hash_a_line_and_an_error_does_not_quote_it() {
        let (a, b) = ("0f".repeat(32), "A1".repeat(32));
        let list = format!("\u{feff}# a comment\n{a}\n\n  {b},100,source\r\n{a}\n");
        assert_eq!(parse(&list).unwrap(), [[0x0f; 32], [0xa1; 32]]);
        let error = parse(&format!("{a}\nnot-a-hash\n")).unwrap_err();
        assert_eq!(error.reason, "HASH_LIST_INVALID");
        assert!(error.to_string().contains("line 2") && !error.to_string().contains("not-a-hash"), "{error}");
    }
}
