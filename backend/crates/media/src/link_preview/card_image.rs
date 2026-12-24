//! The picture of a page's card, at the size other products ask for.
//!
//! A link to a page of this instance, pasted into a messenger, shows a card
//! whose picture (`og:image`) the messenger fetches itself. Crawlers want
//! it large, 1.91:1 and in a format they all read, and the thumbnails this
//! instance stores are none of that (a 480 px WebP, a square cover). So the
//! web server points the card at
//!
//! ```text
//! {public_url}{api_path_prefix}/media/card-image/{target}
//! ```
//!
//! where `target` is, in base64url, the URL of a picture in this instance's
//! own public media (`TOKULY_MEDIA_URL`); the route answers it cropped to
//! fill 1200 × 630, or the smaller size that `?width=&height=` names (oEmbed's
//! thumbnail in the room its asker has), as a JPEG. Only own public media is ever read (the URL
//! must start with the media URL and names the object's key), so the route
//! shows nothing that is not already public by that URL and fetches nothing
//! from elsewhere. Nothing is kept: a picture that was deleted or taken
//! down is gone here with the next request, and caches are told an hour.
//! The decode is bounded like the link previews' (their slots, their pixel
//! limit) and counted per address.
use std::{io::Cursor, time::Duration};

use axum::{
    Extension, Router,
    extract::{Path, Query, State},
    http::{HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use image::{DynamicImage, RgbImage, codecs::jpeg::JpegEncoder, imageops::FilterType};
use tokuly_core::{auth::ClientMeta, keys, prelude::*, storage::Bucket};

use super::image_proxy::{self, MAX_IMAGE_BYTES};
use crate::Media;

/// Where the route is mounted, below the API's own root.
pub const ROUTE: &str = "/media/card-image";

/// What the large crawlers ask for (Open Graph's 1.91:1).
pub const WIDTH: u32 = 1200;
pub const HEIGHT: u32 = 630;
const JPEG_QUALITY: u8 = 85;
/// How long a crawler or a cache may reuse the answer.
const CACHE_SECONDS: u64 = 3600;
/// Card pictures one address may ask for per minute.
const PER_MINUTE_PER_CLIENT: u32 = 60;
const SLOT_WAIT: Duration = Duration::from_secs(5);

/// The size asked for; without one, or past the card's own, that of the card.
#[derive(Debug, Clone, Copy, serde::Deserialize)]
struct Size {
    width: Option<u32>,
    height: Option<u32>,
}

impl Size {
    fn bounded(self) -> (u32, u32) {
        let within = |asked: Option<u32>, most: u32| asked.unwrap_or(most).clamp(1, most);
        (within(self.width, WIDTH), within(self.height, HEIGHT))
    }
}

/// The route; mount it on the API's HTTP router.
pub fn routes(media: Media) -> Router {
    Router::new().route(&format!("{ROUTE}/{{target}}"), get(serve)).with_state(media)
}

/// The key, in the public media bucket, of the object at `url`; `None`
/// unless the URL is one of this instance's public media.
fn object_key(core: &Core, url: &str) -> Option<String> {
    let key = url.strip_prefix(&format!("{}/", core.cfg.media_url()))?;
    let plain = !key.is_empty()
        && key.len() <= 512
        && !key.contains(['?', '#', '\\', '%'])
        && key.split('/').all(|segment| !segment.is_empty() && segment != "." && segment != "..");
    plain.then(|| key.to_owned())
}

async fn serve(
    State(media): State<Media>,
    Path(target): Path<String>,
    Query(size): Query<Size>,
    client: Option<Extension<ClientMeta>>,
) -> Response {
    let client_ip = client.map(|Extension(meta)| meta.ip).unwrap_or_default();
    match picture(&media, &target, size.bounded(), &client_ip).await {
        Ok(jpeg) => {
            let mut response = jpeg.into_response();
            let headers = response.headers_mut();
            headers.insert(header::CONTENT_TYPE, HeaderValue::from_static("image/jpeg"));
            headers.insert(
                header::CACHE_CONTROL,
                HeaderValue::from_str(&format!("public, max-age={CACHE_SECONDS}")).expect("ASCII"),
            );
            headers.insert(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"));
            headers.insert(header::CONTENT_SECURITY_POLICY, HeaderValue::from_static("default-src 'none'; sandbox"));
            response
        }
        Err(status) => {
            let mut response = status.into_response();
            let cache = if status == StatusCode::NOT_FOUND { "public, max-age=300" } else { "no-store" };
            response.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static(cache));
            response
        }
    }
}

async fn picture(
    media: &Media,
    target: &str,
    (width, height): (u32, u32),
    client_ip: &str,
) -> Result<Vec<u8>, StatusCode> {
    let core = &media.core;
    let key = keys::b64url_decode(target)
        .and_then(|bytes| String::from_utf8(bytes).ok())
        .and_then(|url| object_key(core, &url))
        .ok_or(StatusCode::NOT_FOUND)?;
    if let Some(client) = image_proxy::client_key(client_ip)
        && core
            .cache
            .rate_limit(&format!("media:card-image-client:{client}"), PER_MINUTE_PER_CLIENT, Duration::from_secs(60))
            .await
            .is_err()
    {
        return Err(StatusCode::SERVICE_UNAVAILABLE);
    }
    let previews = &media.previews;
    let _slot = tokio::time::timeout(SLOT_WAIT, previews.decode_slots.acquire())
        .await
        .ok()
        .and_then(Result::ok)
        .ok_or(StatusCode::SERVICE_UNAVAILABLE)?;
    let bytes = core.storage.get(Bucket::Media, &key).await.map_err(|_| StatusCode::NOT_FOUND)?;
    if bytes.len() > MAX_IMAGE_BYTES {
        return Err(StatusCode::NOT_FOUND);
    }
    match tokio::task::spawn_blocking(move || render(&bytes, width, height)).await {
        Ok(Some(jpeg)) => Ok(jpeg),
        Ok(None) => Err(StatusCode::NOT_FOUND),
        Err(e) => {
            tracing::warn!(error = %e, "card image renderer failed");
            Err(StatusCode::SERVICE_UNAVAILABLE)
        }
    }
}

/// Decodes a picture, crops it to fill `width` × `height` and encodes it as JPEG, on
/// white where it was transparent. `None` when it is not a picture we decode.
pub(crate) fn render(bytes: &[u8], width: u32, height: u32) -> Option<Vec<u8>> {
    let image = image_proxy::decode(bytes)?.resize_to_fill(width, height, FilterType::Lanczos3).into_rgba8();
    let mut flat = RgbImage::from_pixel(width, height, image::Rgb([255, 255, 255]));
    for (to, from) in flat.pixels_mut().zip(image.pixels()) {
        let alpha = u16::from(from.0[3]);
        for channel in 0..3 {
            to.0[channel] = ((u16::from(from.0[channel]) * alpha + 255 * (255 - alpha)) / 255) as u8;
        }
    }
    let mut jpeg = Vec::new();
    JpegEncoder::new_with_quality(Cursor::new(&mut jpeg), JPEG_QUALITY)
        .encode_image(&DynamicImage::ImageRgb8(flat))
        .ok()?;
    Some(jpeg)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_thumbnail_of_any_shape_fills_the_card() {
        for (width, height) in [(480, 270), (400, 400), (2000, 500)] {
            let mut png = Vec::new();
            DynamicImage::ImageRgba8(image::RgbaImage::from_pixel(width, height, image::Rgba([200, 30, 30, 128])))
                .write_to(&mut Cursor::new(&mut png), image::ImageFormat::Png)
                .unwrap();
            let jpeg = render(&png, WIDTH, HEIGHT).expect("rendered");
            assert_eq!(image::guess_format(&jpeg).unwrap(), image::ImageFormat::Jpeg);
            let card = image::load_from_memory(&jpeg).unwrap();
            assert_eq!((card.width(), card.height()), (WIDTH, HEIGHT), "{width}x{height}");
        }
        assert!(render(b"<svg xmlns='http://www.w3.org/2000/svg'/>", WIDTH, HEIGHT).is_none());
    }

    #[test]
    fn another_size_is_one_within_the_card_s() {
        let size = |width, height| Size { width, height }.bounded();
        assert_eq!(size(None, None), (WIDTH, HEIGHT));
        assert_eq!(size(Some(300), Some(158)), (300, 158));
        assert_eq!(size(Some(9_000), Some(0)), (WIDTH, 1));
    }
}
