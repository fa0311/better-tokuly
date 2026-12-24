//! Where media lives in object storage, and the few storage operations the
//! upload path needs beyond `core.storage`.
//!
//! `core.storage` covers plain reads, writes and multipart bookkeeping. Direct
//! browser uploads need more control over what a presigned URL allows:
//!
//! - upload URLs are signed together with the exact `Content-Length`, so a
//!   URL issued for a 2 MB avatar cannot be used to store 50 GB;
//! - download URLs of private files force `Content-Disposition: attachment`,
//!   the detected content type and `Cache-Control: private, no-store`, so an
//!   uploaded HTML file can never render in the storage origin and no shared
//!   cache keeps a copy;
//! - type detection reads only the first bytes of an object, and checksums
//!   are computed on a stream, so neither loads a large upload into memory.
use std::{
    sync::{Mutex, PoisonError},
    time::Duration,
};

use aws_sdk_s3::{
    Client,
    config::{BehaviorVersion, Credentials, Region},
    presigning::PresigningConfig,
    primitives::{ByteStream, Length},
};
use bytes::Bytes;
use percent_encoding::{AsciiSet, NON_ALPHANUMERIC, utf8_percent_encode};
use sha2::{Digest as _, Sha256};
use tokuly_core::{
    config::Config,
    prelude::*,
    storage::{Bucket, body_failed, request_failed},
};

/// `Cache-Control` of everything written to the media bucket, and what the
/// edge sends for it (`infra/caddy/Caddyfile`; a test keeps them equal).
///
/// Keys are content-addressed or written once per asset, but every object can be *removed* (deleted by its owner, taken
/// down by a moderator) and must stop being served at once. So no shared
/// cache may answer without asking the edge (`s-maxage=0`, revalidated: an
/// unchanged object costs a `304` and no body), and browsers keep a copy
/// for five minutes. A CDN that wants to cache longer purges on
/// `media.asset.deleted` and `media.asset.put_away` (`docs/domains/media.md`, "Caches and CDNs").
///
/// The master playlist of a video is the one object that is written twice (it
/// gains the renditions that were not there when the video was first shown):
/// it is [`PLAYLIST_CACHE`].
pub const PUBLIC_CACHE: &str = "public, max-age=300, s-maxage=0, must-revalidate";

/// `Cache-Control` of a video's master playlist ([`MASTER_PLAYLIST`]): kept,
/// and asked about before every use, by browsers too. A playlist of a few
/// hundred bytes costs nothing, and none that lists one rendition stays in use
/// once there are more. What it lists (segments, their playlists) never
/// changes under its name.
pub const PLAYLIST_CACHE: &str = "public, no-cache";

/// File name of a video's master playlist, below `hls/`.
pub const MASTER_PLAYLIST: &str = "master.m3u8";

/// `Cache-Control` of every download of a private file.
pub const PRIVATE_NO_STORE: &str = "private, no-store";

/// Part size for originals the server itself stores in parts.
const SERVER_PART_BYTES: u64 = 64 * 1024 * 1024;

/// Key of an upload's original bytes in the private bucket.
pub fn original_key(asset_id: Uuid, extension: &str) -> String {
    if extension.is_empty() {
        format!("originals/{asset_id}/source")
    } else {
        format!("originals/{asset_id}/source.{extension}")
    }
}

/// Where a single-PUT upload is kept once it is complete. The upload URL
/// stays valid for a while after completion and writes `original_key`
/// only, so the bytes that were checked cannot be replaced through it.
/// `attempt` is unique per completion attempt: two completions at once each
/// check their own copy, and only the winner's is kept.
pub fn stored_key(asset_id: Uuid, attempt: Uuid, extension: &str) -> String {
    let attempt = attempt.simple();
    if extension.is_empty() {
        format!("originals/{asset_id}/stored-{attempt}")
    } else {
        format!("originals/{asset_id}/stored-{attempt}.{extension}")
    }
}

pub fn original_prefix(asset_id: Uuid) -> String {
    format!("originals/{asset_id}/")
}

/// Key of one WebP variant of an image. The content hash makes it immutable.
pub fn image_key(asset_id: Uuid, size: u32, hash: &str) -> String {
    format!("img/{asset_id}/{size}-{hash}.webp")
}

pub fn animation_key(asset_id: Uuid, hash: &str) -> String {
    format!("anim/{asset_id}/{hash}.webp")
}

/// Where the renditions of a video are at `place` (`AssetRow::place`). The other
/// kinds are written once, before anyone can have narrowed them, and need none.
pub fn video_prefix(asset_id: Uuid, place: &str) -> String {
    at_place(format!("video/{asset_id}/"), place)
}

/// The prefix of an asset, down to what is at `place`; '' is the asset's own.
pub fn at_place(prefix: String, place: &str) -> String {
    if place.is_empty() { prefix } else { format!("{prefix}{place}/") }
}

/// Whether `key`, which is somewhere below `prefix` (one of an asset's), is at `place`.
pub fn is_at_place(key: &str, prefix: &str, place: &str) -> bool {
    let Some(rest) = key.strip_prefix(prefix) else { return false };
    let first = rest.split_once('/').map_or("", |(first, _)| first);
    if place.is_empty() { !first.starts_with(PLACE) } else { first == place }
}

/// What a place starts with (`media_asset_shown` in the migrations), and no name below an asset does.
const PLACE: &str = "p-";

pub fn audio_prefix(asset_id: Uuid) -> String {
    format!("audio/{asset_id}/")
}

pub fn public_file_key(asset_id: Uuid, hash: &str, extension: &str) -> String {
    format!("file/{asset_id}/{hash}.{extension}")
}

/// Every media-bucket prefix an asset may have written to, whatever its place.
pub fn public_prefixes(asset_id: Uuid) -> [String; 5] {
    [
        format!("img/{asset_id}/"),
        format!("anim/{asset_id}/"),
        video_prefix(asset_id, ""),
        audio_prefix(asset_id),
        format!("file/{asset_id}/"),
    ]
}

/// First 16 hex characters of the SHA-256 of `bytes`: the content address
/// used in object names.
pub fn content_hash(bytes: &[u8]) -> String {
    hex::encode(&Sha256::digest(bytes)[..8])
}

/// Lowercase hex SHA-256 of `bytes`.
pub fn sha256_hex(bytes: &[u8]) -> String {
    hex::encode(Sha256::digest(bytes))
}

/// Signs URLs for the private bucket. Signing is pure computation — no
/// connection is ever opened — so one instance per bucket ([`presigner`])
/// serves every caller, including the ones that only have a `Core`.
pub struct Presigner {
    client: Client,
    bucket: String,
}

/// Reads and writes originals in the private bucket, for the operations
/// `core.storage` does not offer. Owns network connections, so it belongs to
/// whoever uses it (the `Media` instance, or one server-side ingest).
pub struct OriginalStore {
    client: Client,
    bucket: String,
}

fn client(endpoint: &str, cfg: &Config) -> Client {
    let credentials = Credentials::new(&cfg.s3_access_key, &cfg.s3_secret_key, None, None, "tokuly");
    let conf = aws_sdk_s3::Config::builder()
        .behavior_version(BehaviorVersion::latest())
        .region(Region::new(cfg.s3_region.clone()))
        .endpoint_url(endpoint)
        .credentials_provider(credentials)
        .force_path_style(true)
        .build();
    Client::from_conf(conf)
}

fn s3_err(op: &str, err: impl std::fmt::Debug) -> AppError {
    AppError::internal(anyhow::anyhow!("object storage {op} failed: {err:?}"))
}

fn presigning(ttl: Duration) -> AppResult<PresigningConfig> {
    PresigningConfig::expires_in(ttl).map_err(|e| s3_err("presign", e))
}

/// The address where a file a domain keeps in the private bucket under `key`
/// ([`crate::Media::join_videos`]) is downloaded as `file_name`, for `ttl`.
pub async fn download_url(
    core: &Core,
    key: &str,
    file_name: &str,
    content_type: &str,
    ttl: Duration,
) -> AppResult<String> {
    presigner(core).presign_download(key, file_name, content_type, ttl).await
}

/// The presigner of `core`'s private bucket, built once per bucket and kept
/// for the life of the process. A server has one; a test binary has one per
/// module, each with a bucket of its own.
pub fn presigner(core: &Core) -> &'static Presigner {
    static PRESIGNERS: Mutex<Vec<&'static Presigner>> = Mutex::new(Vec::new());
    let mut presigners = PRESIGNERS.lock().unwrap_or_else(PoisonError::into_inner);
    if let Some(presigner) = presigners.iter().find(|presigner| presigner.bucket == core.cfg.s3_private_bucket) {
        return presigner;
    }
    let presigner: &'static Presigner = Box::leak(Box::new(Presigner {
        // Signatures cover the host, so URLs handed to clients are signed
        // for the endpoint clients use.
        client: client(core.cfg.s3_public_endpoint(), &core.cfg),
        bucket: core.cfg.s3_private_bucket.clone(),
    }));
    presigners.push(presigner);
    presigner
}

impl Presigner {
    /// URL for uploading exactly `content_length` bytes of `content_type` in one PUT.
    pub async fn presign_put(
        &self,
        key: &str,
        content_type: &str,
        content_length: i64,
        ttl: Duration,
    ) -> AppResult<String> {
        let request = self
            .client
            .put_object()
            .bucket(&self.bucket)
            .key(key)
            .content_type(content_type)
            .content_length(content_length)
            .presigned(presigning(ttl)?)
            .await
            .map_err(|e| request_failed("presign put", e))?;
        Ok(request.uri().to_owned())
    }

    /// URL for uploading one part of exactly `content_length` bytes.
    pub async fn presign_part(
        &self,
        key: &str,
        upload_id: &str,
        part_number: i32,
        content_length: i64,
        ttl: Duration,
    ) -> AppResult<String> {
        let request = self
            .client
            .upload_part()
            .bucket(&self.bucket)
            .key(key)
            .upload_id(upload_id)
            .part_number(part_number)
            .content_length(content_length)
            .presigned(presigning(ttl)?)
            .await
            .map_err(|e| request_failed("presign part", e))?;
        Ok(request.uri().to_owned())
    }

    /// URL that downloads a private file under its original name. The
    /// response is always an attachment of the given (detected) type.
    pub async fn presign_download(
        &self,
        key: &str,
        file_name: &str,
        content_type: &str,
        ttl: Duration,
    ) -> AppResult<String> {
        let request = self
            .client
            .get_object()
            .bucket(&self.bucket)
            .key(key)
            .response_content_disposition(attachment_disposition(file_name))
            .response_content_type(content_type)
            // Whatever the uploader sent along with the PUT, a private file
            // is never kept by a shared cache (or by the browser).
            .response_cache_control(PRIVATE_NO_STORE)
            // The bytes are served as stored: never unpacked by the browser
            // (they were checked packed), and in no language the uploader picked.
            .response_content_encoding("identity")
            .response_content_language("und")
            .presigned(presigning(ttl)?)
            .await
            .map_err(|e| request_failed("presign get", e))?;
        Ok(request.uri().to_owned())
    }
}

impl OriginalStore {
    pub fn new(cfg: &Config) -> Self {
        Self { client: client(&cfg.s3_endpoint, cfg), bucket: cfg.s3_private_bucket.clone() }
    }

    /// The first `max_bytes` of an object (all of it when it is shorter).
    pub async fn read_prefix(&self, key: &str, max_bytes: usize) -> AppResult<Bytes> {
        let out = self
            .client
            .get_object()
            .bucket(&self.bucket)
            .key(key)
            .range(format!("bytes=0-{}", max_bytes.saturating_sub(1)))
            .send()
            .await
            .map_err(|e| request_failed("ranged get", e))?;
        let data = out.body.collect().await.map_err(|e| body_failed("read", e))?;
        Ok(data.into_bytes())
    }

    /// Stores a local file of any size as an original. `core.storage.put_file`
    /// sends one request, which object stores cap at 5 GB; recordings of long
    /// live streams are larger, so big files go up in parts.
    pub async fn put_file(&self, core: &Core, key: &str, path: &std::path::Path, content_type: &str) -> AppResult<()> {
        let size = tokio::fs::metadata(path).await.map_err(|e| s3_err("read file", e))?.len();
        if size <= SERVER_PART_BYTES {
            return core.storage.put_file(Bucket::Private, key, path, content_type, None).await;
        }
        let upload_id = core.storage.create_multipart(Bucket::Private, key, content_type).await?;
        let upload = async {
            let mut parts = Vec::new();
            let mut offset = 0u64;
            while offset < size {
                let length = SERVER_PART_BYTES.min(size - offset);
                let number = parts.len() as i32 + 1;
                let body = ByteStream::read_from()
                    .path(path)
                    .offset(offset)
                    .length(Length::Exact(length))
                    .build()
                    .await
                    .map_err(|e| s3_err("read file", e))?;
                let part = self
                    .client
                    .upload_part()
                    .bucket(&self.bucket)
                    .key(key)
                    .upload_id(&upload_id)
                    .part_number(number)
                    .body(body)
                    .send()
                    .await
                    .map_err(|e| request_failed("upload part", e))?;
                parts.push((number, part.e_tag().unwrap_or_default().to_owned()));
                offset += length;
            }
            core.storage.complete_multipart(Bucket::Private, key, &upload_id, parts).await
        };
        let result = upload.await;
        if result.is_err() {
            // Do not leave the parts behind; they are invisible but billed.
            let _ = core.storage.abort_multipart(Bucket::Private, key, &upload_id).await;
        }
        result
    }

    /// Lowercase hex SHA-256 of an object, computed while streaming it.
    pub async fn sha256(&self, key: &str) -> AppResult<String> {
        let out = self
            .client
            .get_object()
            .bucket(&self.bucket)
            .key(key)
            .send()
            .await
            .map_err(|e| request_failed("get", e))?;
        let mut body = out.body;
        let mut hasher = Sha256::new();
        while let Some(chunk) = body.try_next().await.map_err(|e| body_failed("read", e))? {
            hasher.update(&chunk);
        }
        Ok(hex::encode(hasher.finalize()))
    }
}

/// `Content-Disposition` value that downloads under `file_name`: an ASCII
/// fallback plus the exact name in RFC 5987 form for everything else.
pub fn attachment_disposition(file_name: &str) -> String {
    let fallback: String = file_name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_' | ' ' | '(' | ')') { c } else { '_' })
        .collect();
    // RFC 5987 `attr-char`s that need no escaping, kept to the safest few.
    const ESCAPED: &AsciiSet = &NON_ALPHANUMERIC.remove(b'.').remove(b'-').remove(b'_').remove(b'~');
    let encoded = utf8_percent_encode(file_name, ESCAPED);
    format!("attachment; filename=\"{fallback}\"; filename*=UTF-8''{encoded}")
}

/// Lowercase hex SHA-256 of a local file (blocking; run on the blocking pool).
pub fn sha256_file(path: &std::path::Path) -> std::io::Result<String> {
    use std::io::Read as _;
    let mut file = std::fs::File::open(path)?;
    let mut hasher = Sha256::new();
    let mut buffer = vec![0u8; 1024 * 1024];
    loop {
        let read = file.read(&mut buffer)?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    Ok(hex::encode(hasher.finalize()))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The edge serves the media bucket with the same `Cache-Control` the
    /// objects are stored with, whatever an object was stored with earlier:
    /// nothing removable may be cached as immutable.
    #[test]
    fn the_edge_never_lets_caches_keep_removed_media() {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../infra/caddy/Caddyfile");
        let caddyfile = std::fs::read_to_string(path).expect("infra/caddy/Caddyfile");
        let start = caddyfile.find("handle_path /media/* {").expect("the /media/* block");
        let block = &caddyfile[start..start + caddyfile[start..].find("\n\t}").expect("end of the block")];
        assert!(block.contains("header_down Cache-Control {media_cache}"), "{block}");
        assert!(block.contains(&format!("default \"{PUBLIC_CACHE}\"")), "{block}");
        let master = MASTER_PLAYLIST.replace('.', "\\.");
        assert!(block.contains(&format!("~/hls/{master}$ \"{PLAYLIST_CACHE}\"")), "{block}");
        assert!(!block.contains("immutable") && !block.contains("max-age=31536000"), "{block}");
        assert!(PUBLIC_CACHE.contains("s-maxage=0") && PUBLIC_CACHE.contains("must-revalidate"));
    }

    #[test]
    fn dispositions_survive_hostile_file_names() {
        assert_eq!(
            attachment_disposition("report.pdf"),
            "attachment; filename=\"report.pdf\"; filename*=UTF-8''report.pdf"
        );
        let value = attachment_disposition("写真 \"1\".png\r\nX-Evil: 1");
        assert!(value.starts_with("attachment; filename=\"__ _1_.png__X-Evil_ 1\"; filename*=UTF-8''%E5%86%99"));
        assert!(!value.contains('\r') && !value.contains('\n'));
    }

    /// The file names of Julian Reschke's tc2231 cases (greenbytes.de/tech/tc2231):
    /// every one must come back unchanged from an independent parser, and the
    /// plain `filename` fallback must hold nothing a browser could misread.
    /// (No crate builds this header, so the builder is ours; this holds it to the cases.)
    #[test]
    fn dispositions_pass_the_tc2231_cases() {
        for name in [
            "foo.html",
            "foo-ä.html",
            "foo-Ã¤.html",
            "€ rates",
            "foo\"bar.html",
            "\\foo.html",
            "foo%20bar.html",
            "foo%41.html",
            "Ä-%41.html",
            "foo bar.html",
            "foo;bar.html",
            "foo,bar.html",
            "foo'bar.html",
            "attachment",
            "файл.txt",
            "写真.png",
            "a\r\nb.txt",
        ] {
            let header = attachment_disposition(name);
            // The whole header parses, with the fallback as `filename`.
            let parsed = content_disposition::parse_content_disposition(&header);
            assert_eq!(parsed.disposition, content_disposition::DispositionType::Attachment, "{header}");
            let fallback = parsed.filename_full().unwrap();
            assert!(fallback.chars().all(|c| c.is_ascii_alphanumeric() || " ._-()".contains(c)), "{header}");
            // `filename*` (which browsers prefer, RFC 6266 §4.3) decodes to the exact name. The parser
            // is RFC 2231's and keeps the plain `filename` when both are there, so it reads this one alone.
            let extended = header.split("; ").find(|part| part.starts_with("filename*=")).unwrap();
            let parsed = content_disposition::parse_content_disposition(&format!("attachment; {extended}"));
            assert_eq!(parsed.filename_full().as_deref(), Some(name), "{header}");
        }
    }

    #[test]
    fn keys_are_scoped_to_the_asset() {
        let id = Uuid::nil();
        assert_eq!(original_key(id, "mp4"), format!("originals/{id}/source.mp4"));
        assert_eq!(original_key(id, ""), format!("originals/{id}/source"));
        assert!(original_key(id, "mp4").starts_with(&original_prefix(id)));
        assert!(stored_key(id, Uuid::max(), "mp4").starts_with(&original_prefix(id)));
        assert_ne!(stored_key(id, Uuid::nil(), "mp4"), original_key(id, "mp4"));
        assert_ne!(stored_key(id, Uuid::nil(), "mp4"), stored_key(id, Uuid::max(), "mp4"));
        assert_eq!(image_key(id, 512, "abcd"), format!("img/{id}/512-abcd.webp"));
        for prefix in public_prefixes(id) {
            assert!(prefix.ends_with(&format!("{id}/")), "{prefix}");
        }
        let place = "p-0123456789abcdef0123456789abcdef";
        let (first, second) = (video_prefix(id, ""), video_prefix(id, place));
        assert_eq!(second, format!("video/{id}/{place}/"));
        for (key, at_first, at_second) in [
            (format!("{first}hls/master.m3u8"), true, false),
            (format!("{first}clip.mp4"), true, false),
            (format!("{second}hls/master.m3u8"), false, true),
            (format!("{second}clip.mp4"), false, true),
            (format!("video/{id}/p-00000000000000000000000000000000/clip.mp4"), false, false),
        ] {
            assert_eq!(
                (is_at_place(&key, &first, ""), is_at_place(&key, &first, place)),
                (at_first, at_second),
                "{key}"
            );
        }
        assert_eq!(content_hash(b"hello").len(), 16);
        assert_ne!(content_hash(b"hello"), content_hash(b"hellp"));
    }
}
