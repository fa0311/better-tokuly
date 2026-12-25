//! A picture of a private place on its way to a service outside this server: Tokuly Bot shows the
//! AI service its asker chose what the asker shows it (docs/domains/chat.md).
//!
//! What goes is a picture of our own making: a rendition, which has no metadata, decoded and
//! encoded once more at the size it is wanted. Never the original, which has the place it was taken
//! at, and never an address.
//!
//! And only what screening looked at and found nothing in. Elsewhere in private content a score alone
//! does nothing (`crate::screening`); here the picture leaves for people nobody in the conversation chose,
//! so what a moderator would be asked to look at stays here, whatever became of the case: one who let it
//! go may have marked it as for adults. Why one does not go is not said: whoever asks learns the same of
//! a score, of a picture that is still being looked at and of one that is gone.
use std::{io::Cursor, time::Duration};

use image::{DynamicImage, Rgba, RgbaImage, codecs::jpeg::JpegEncoder};
use tokuly_core::prelude::*;
use tokuly_proto::media::AssetKind;

use crate::{
    Media,
    assets::{ASSET_COLUMNS, AssetRow},
    process::{
        ProcessError,
        image::{decode, resize, scaled_dimensions},
    },
};

/// JPEG quality: text on a screenshot stays readable.
const QUALITY: u8 = 85;
/// How often a picture is looked at while it waits for its screening.
const LOOK_EVERY: Duration = Duration::from_millis(250);

impl Media {
    /// Waits until none of `asset_ids` is waiting for its screening any more, for at most `longest`:
    /// a picture of a chat is sent at once and screened a moment later.
    pub async fn wait_screened(&self, asset_ids: &[Uuid], longest: Duration) -> AppResult<()> {
        let screened = async {
            loop {
                let waiting: bool = sqlx::query_scalar(
                    "SELECT EXISTS (SELECT 1 FROM media_assets
                     WHERE id = ANY($1) AND deleted_at IS NULL AND screening_since IS NOT NULL)",
                )
                .bind(asset_ids)
                .fetch_one(&self.core.db)
                .await?;
                if !waiting {
                    return Ok(());
                }
                tokio::time::sleep(LOOK_EVERY).await;
            }
        };
        tokio::time::timeout(longest, screened).await.unwrap_or(Ok(()))
    }

    /// The picture `asset_id` as a JPEG of at most `edge` pixels on its longer side, for a service
    /// outside; of an animation, a still. `None` when it may not go there (module documentation) or is no picture.
    pub async fn picture_for_outside(&self, asset_id: Uuid, edge: u32) -> AppResult<Option<Vec<u8>>> {
        let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {ASSET_COLUMNS} FROM media_assets
             WHERE id = $1 AND deleted_at IS NULL AND withdrawn_at IS NULL AND taken_down_by IS NULL AND held_at IS NULL
               AND kind = ANY($2) AND screening_since IS NULL
               AND (EXISTS (SELECT 1 FROM media_screenings s WHERE s.asset_id = media_assets.id AND s.verdict = 0 AND NOT s.matched)
                    OR ($3 AND NOT EXISTS (SELECT 1 FROM media_screenings s WHERE s.asset_id = media_assets.id)))"
        )))
        .bind(asset_id)
        .bind([AssetKind::ASSET_KIND_IMAGE as i32, AssetKind::ASSET_KIND_ANIMATION as i32].as_slice())
        // Where the operator switched screening off, nothing waits for it anywhere.
        .bind(!self.screening_on())
        .fetch_optional(&self.core.db)
        .await?;
        let Some((row, image)) = row.and_then(|row| row.image().map(|image| (row, image))) else { return Ok(None) };
        let edge_of = |size: i32| u32::try_from(size).unwrap_or_default();
        let enough = image.variants.iter().filter(|v| edge_of(v.size) >= edge).min_by_key(|v| v.size);
        let largest = image.variants.iter().max_by_key(|v| v.size);
        let url = enough.or(largest).map_or(&image.url, |variant| &variant.url);
        let bytes = self.rendition(&row, url).await?;
        let jpeg = tokio::task::spawn_blocking(move || jpeg_within(&bytes, edge)).await.map_err(AppError::internal)?;
        jpeg.map(Some)
    }
}

fn jpeg_within(rendition: &[u8], edge: u32) -> AppResult<Vec<u8>> {
    let picture = decode(rendition).map_err(ProcessError::into_app_error)?;
    let (width, height) = scaled_dimensions(picture.width(), picture.height(), edge);
    let picture = on_white(resize(&picture, width, height));
    let mut jpeg = Cursor::new(Vec::new());
    picture.write_with_encoder(JpegEncoder::new_with_quality(&mut jpeg, QUALITY)).map_err(AppError::internal)?;
    Ok(jpeg.into_inner())
}

/// JPEG has no transparency: what is behind a cut-out is white, not whatever colour hid there.
fn on_white(picture: DynamicImage) -> DynamicImage {
    if !picture.color().has_alpha() {
        return DynamicImage::ImageRgb8(picture.into_rgb8());
    }
    let mut paper = RgbaImage::from_pixel(picture.width(), picture.height(), Rgba([255; 4]));
    image::imageops::overlay(&mut paper, &picture.into_rgba8(), 0, 0);
    DynamicImage::ImageRgb8(DynamicImage::ImageRgba8(paper).into_rgb8())
}
