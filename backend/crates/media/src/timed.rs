//! Uploads with an end: what everything that shows it shows only until some
//! time (`crate::assets`, "Uploads with an end").
//!
//! The media bucket is served by the edge without asking anybody, so nothing
//! in it can end by the clock. While every holder that shows an asset has an
//! end, its objects are kept in the private bucket instead
//! (`crate::screening::placement`) and are read through this instance,
//!
//! ```text
//! {public_url}{api_path_prefix}/media/until/{end}/{signature}/{key}
//! ```
//!
//! `end` is when the content is over (milliseconds since 1970), `key` the
//! object's key in the media bucket, `signature` a MAC of the end and the asset under the
//! instance secret. It covers the asset and not the single object, so that
//! what a playlist lists beside itself is under a good address too.
//!
//! An address answers while its end is ahead and something still shows the
//! asset, both asked of the database each time: content that is over takes its
//! uploads with it whether or not a job has run, and so does content that is
//! removed before. The files of private files are not served here: their
//! presigned URLs run out by themselves.
use axum::{
    Extension, Router,
    extract::{Path, State},
    http::{HeaderMap, HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use chrono::{DateTime, Utc};
use headers::HeaderMapExt as _;
use tokuly_core::{
    auth::ClientMeta,
    keys,
    prelude::*,
    storage::{Bucket, OpenObject},
};
use tokuly_proto::{
    common::Image,
    media::{Attachment, VideoInfo},
};

use crate::{
    Media, assets::AssetRow, link_preview::image_proxy::client_key, remote::single_range,
    screening::placement::held_key, store,
};

/// Where the route is mounted, below the API's own root.
const ROUTE: &str = "/media/until";

const SIGNATURE_LABEL: &str = "media/until";

/// Bytes of the MAC that are in an address.
const SIGNATURE_BYTES: usize = 18;

/// How long a browser may keep what it got, at most, as for every other upload
/// ([`store::PUBLIC_CACHE`]); never past the end.
const KEPT_SECONDS: i64 = 300;

fn signed_text(asset_id: Uuid, end_ms: i64) -> String {
    format!("{asset_id}\n{end_ms}")
}

/// The asset a key of the media bucket belongs to.
fn asset_of(key: &str) -> Option<Uuid> {
    // Nothing that a storage server could read as another key.
    if key.split('/').any(|segment| matches!(segment, "" | "." | "..")) {
        return None;
    }
    let id = Uuid::parse_str(key.split('/').nth(1)?).ok()?;
    store::public_prefixes(id).iter().any(|prefix| key.starts_with(prefix)).then_some(id)
}

/// The address of an upload that content which is over at `end` hands out, for
/// `url` as stored. Without an end it is `url` itself, and so is one that is no upload's.
pub fn address_until(core: &Core, url: String, end: Option<DateTime<Utc>>) -> String {
    let Some(end) = end else { return url };
    let Some((key, asset_id)) = core.storage.media_key(&url).and_then(|key| Some((key, asset_of(key)?))) else {
        return url;
    };
    let end_ms = end.timestamp_millis();
    let tag = core.keys.mac(SIGNATURE_LABEL, signed_text(asset_id, end_ms).as_bytes());
    format!(
        "{}{}{ROUTE}/{end_ms}/{}/{key}",
        core.cfg.public_url(),
        core.cfg.api_path_prefix(),
        keys::b64url(&tag[..SIGNATURE_BYTES])
    )
}

/// [`address_until`] for everything in `attachment`.
pub(crate) fn address_attachment(core: &Core, attachment: &mut Attachment, end: DateTime<Utc>) {
    let address = |url: &mut String| *url = address_until(core, std::mem::take(url), Some(end));
    address(&mut attachment.url);
    if let Some(image) = attachment.image.as_option_mut() {
        address_image(image, address);
    }
    if let Some(video) = attachment.video.as_option_mut() {
        address_video(video, address);
    }
}

/// [`address_until`] for every rendition of `image`.
pub fn address_image_until(core: &Core, image: &mut Image, end: DateTime<Utc>) {
    address_image(image, |url| *url = address_until(core, std::mem::take(url), Some(end)));
}

fn address_image(image: &mut Image, address: impl Fn(&mut String)) {
    address(&mut image.url);
    image.variants.iter_mut().for_each(|variant| address(&mut variant.url));
}

fn address_video(video: &mut VideoInfo, address: impl Fn(&mut String)) {
    address(&mut video.hls_url);
    address(&mut video.mp4_url);
    address(&mut video.storyboard_url);
    address(&mut video.preview_url);
    video.renditions.iter_mut().for_each(|rendition| address(&mut rendition.url));
    if let Some(poster) = video.poster.as_option_mut() {
        address_image(poster, address);
    }
}

/// `row`, whose objects are put away because of its end, with addresses that
/// work until the last of what shows it is over.
pub(crate) async fn address_row(core: &Core, row: &mut AssetRow) -> AppResult<()> {
    let end: Option<DateTime<Utc>> = sqlx::query_scalar(
        "SELECT max(ends_at) FROM media_asset_holders WHERE asset_id = $1 AND NOT keeps AND NOT addressed",
    )
    .bind(row.id)
    .fetch_one(&core.db)
    .await?;
    // Nothing shows it any more: no address works.
    let end = end.unwrap_or_default();
    let address = |url: &mut String| *url = address_until(core, std::mem::take(url), Some(end));
    address(&mut row.url);
    if let Some(mut image) = row.image() {
        address_image(&mut image, address);
        row.image = Some(json(&image)?);
    }
    if let Some(mut video) = row.video() {
        address_video(&mut video, address);
        row.video = Some(json(&video)?);
    }
    Ok(())
}

fn json<T: serde::Serialize>(value: &T) -> AppResult<serde_json::Value> {
    serde_json::to_value(value).map_err(|e| AppError::internal(anyhow::anyhow!("asset encode: {e}")))
}

/// The route; mount it on the API's HTTP router.
pub(crate) fn routes(media: Media) -> Router {
    Router::new().route(&format!("{ROUTE}/{{end}}/{{signature}}/{{*key}}"), get(serve)).with_state(media)
}

async fn serve(
    State(media): State<Media>,
    Path((end_ms, signed, key)): Path<(i64, String, String)>,
    client: Option<Extension<ClientMeta>>,
    request: HeaderMap,
) -> Response {
    let client = client.and_then(|Extension(meta)| client_key(&meta.ip));
    match media.open_until(end_ms, &signed, &key, client, &request).await {
        Ok(Some(response)) => response,
        Ok(None) => (StatusCode::NOT_FOUND, [(header::CACHE_CONTROL, "no-store")]).into_response(),
        Err(error) => {
            tracing::error!(error = %error, "an upload with an end could not be served");
            (StatusCode::BAD_GATEWAY, [(header::CACHE_CONTROL, "no-store")]).into_response()
        }
    }
}

impl Media {
    /// `None` when there is nothing (any more) at that address.
    async fn open_until(
        &self,
        end_ms: i64,
        signed: &str,
        key: &str,
        client: Option<String>,
        request: &HeaderMap,
    ) -> AppResult<Option<Response>> {
        let core = &self.core;
        let Some(asset_id) = asset_of(key) else { return Ok(None) };
        let ours = keys::b64url_decode(signed).is_some_and(|tag| {
            tag.len() == SIGNATURE_BYTES
                && core.keys.verify_mac(SIGNATURE_LABEL, signed_text(asset_id, end_ms).as_bytes(), &tag)
        });
        if !ours {
            return Ok(None);
        }
        // Before the clock is asked: there may be a wait.
        let Some(room) = self.paced.room(client).await else {
            let busy = [(header::CACHE_CONTROL, "no-store"), (header::RETRY_AFTER, "10")];
            return Ok(Some((StatusCode::SERVICE_UNAVAILABLE, busy).into_response()));
        };
        // The seconds left, by the clock that says when content is over.
        let shown: Option<(f64, bool)> = sqlx::query_as(
            "SELECT extract(epoch FROM to_timestamp($2::float8 / 1000) - now())::float8,
                    EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND h.addressed)
             FROM media_assets a
             WHERE id = $1 AND deleted_at IS NULL AND withdrawn_at IS NULL AND held_at IS NULL
               AND to_timestamp($2::float8 / 1000) > now()
               AND EXISTS (SELECT 1 FROM media_asset_holders h
                           WHERE h.asset_id = a.id AND NOT h.keeps AND (h.ends_at IS NULL OR h.ends_at > now()))",
        )
        .bind(asset_id)
        .bind(end_ms as f64)
        .fetch_optional(&core.db)
        .await?;
        let Some((left, once)) = shown else { return Ok(None) };

        let range = single_range(request).and_then(|range| {
            let mut headers = HeaderMap::new();
            headers.typed_insert(range);
            headers.get(header::RANGE)?.to_str().ok().map(str::to_owned)
        });
        // Not moved yet, or shown without an end as well: it is where everyone's uploads are. One that
        // is in neither place left the second one just now, after it had been copied to the first.
        let held = held_key(key);
        let mut found = None;
        for (bucket, key) in [(Bucket::Private, &*held), (Bucket::Media, key), (Bucket::Private, &*held)] {
            found = core.storage.open(bucket, key, range.clone()).await?;
            if found.is_some() {
                break;
            }
        }
        let (content_type, length, content_range, body) = match found {
            None => return Ok(None),
            Some(OpenObject::OutOfRange) => return Ok(Some(StatusCode::RANGE_NOT_SATISFIABLE.into_response())),
            Some(OpenObject::Found { content_type, length, content_range, body }) => {
                (content_type, length, content_range, body)
            }
        };
        let kept = if once {
            // Whoever was handed it looks at it now: no copy stays in a browser (`assets::attach_addressed`).
            "private, no-store".to_owned()
        } else if key.ends_with(store::MASTER_PLAYLIST) {
            // It gains the renditions that were not there yet (`store::PLAYLIST_CACHE`).
            "private, no-cache".to_owned()
        } else {
            format!("private, max-age={}, must-revalidate", (left as i64).min(KEPT_SECONDS))
        };
        let mut response = Response::builder()
            .status(if content_range.is_some() { StatusCode::PARTIAL_CONTENT } else { StatusCode::OK })
            .header(header::CONTENT_TYPE, content_type)
            .header(header::CONTENT_LENGTH, length)
            .header(header::ACCEPT_RANGES, "bytes")
            .header(header::CACHE_CONTROL, kept)
            .header(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"))
            .header(header::CONTENT_SECURITY_POLICY, HeaderValue::from_static("default-src 'none'; sandbox"));
        if let Some(content_range) = content_range {
            response = response.header(header::CONTENT_RANGE, content_range);
        }
        let response = response.body(room.body(body));
        response.map(Some).map_err(|e| AppError::internal(anyhow::anyhow!("response headers: {e}")))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_key_names_its_asset_or_none() {
        let id = Uuid::now_v7();
        assert_eq!(asset_of(&store::image_key(id, 512, "abc")), Some(id));
        assert_eq!(asset_of(&format!("video/{id}/hls/720p/1.m4s")), Some(id));
        for other in [
            format!("stamps/{id}/a.webp"),
            format!("originals/{id}/source"),
            format!("img/{id}/../../originals/{id}/source"),
            "img".into(),
            String::new(),
        ] {
            assert_eq!(asset_of(&other), None, "{other}");
        }
        assert_eq!(asset_of(&format!("img/{}/a.webp", id.simple())), None, "only as it is written");
    }
}
