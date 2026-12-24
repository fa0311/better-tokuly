//! Object storage over the S3 API (RustFS in the default stack).
//!
//! Two buckets:
//! - the **media** bucket holds processed files served publicly through the
//!   edge at [`Storage::media_url`];
//! - the **private** bucket holds original uploads and anything that needs a
//!   presigned URL to read.
//!
//! Presigned URLs are created with the *public* endpoint so the signature
//! matches the host the browser actually talks to.
use std::{fmt::Debug, time::Duration};

use aws_sdk_s3::{
    Client,
    config::{BehaviorVersion, Credentials, Region},
    error::SdkError,
    presigning::PresigningConfig,
    primitives::ByteStream,
    types::{CompletedMultipartUpload, CompletedPart, CorsConfiguration, CorsRule},
};
use bytes::Bytes;

use crate::{
    config::Config,
    error::{AppError, AppResult},
};

/// What [`Storage::open`] found.
pub enum OpenObject {
    Found {
        content_type: String,
        /// Of `body`.
        length: i64,
        /// Which part of the object `body` is (a `Content-Range` header); `None` for all of it.
        content_range: Option<String>,
        body: Box<dyn tokio::io::AsyncRead + Send + Unpin>,
    },
    /// The object has nothing at the range asked for.
    OutOfRange,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Bucket {
    Media,
    Private,
}

impl Bucket {
    /// The name the bucket goes by in metrics and statistics.
    pub fn label(self) -> &'static str {
        match self {
            Bucket::Media => "media",
            Bucket::Private => "private",
        }
    }
}

/// What a bucket holds under one first key segment (`originals`, `video`, …).
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct KindUsage {
    pub kind: String,
    pub bytes: u64,
    pub objects: u64,
}

/// The kind of an object: the first segment of its key. Every domain keeps
/// one kind of thing under one prefix (`originals/<asset>/…`).
fn kind_of(key: &str) -> &str {
    match key.split_once('/') {
        Some((kind, _)) if !kind.is_empty() => kind,
        _ => "other",
    }
}

/// Adds a page of objects to the totals per kind.
fn add_usage(totals: &mut std::collections::BTreeMap<String, (u64, u64)>, key: &str, size: u64) {
    let total = totals.entry(kind_of(key).to_owned()).or_default();
    total.0 += size;
    total.1 += 1;
}

#[derive(Clone)]
pub struct Storage {
    internal: Client,
    public: Client,
    media_bucket: String,
    private_bucket: String,
    media_url: String,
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

/// A request the store did not carry out. An outage
/// ([`AppError::is_outage`]) when it did not answer, or answered that it
/// cannot at present; a refusal (no such object, no access) is not.
pub fn request_failed<E: Debug>(op: &str, err: SdkError<E>) -> AppError {
    let outage = match &err {
        SdkError::TimeoutError(_) | SdkError::DispatchFailure(_) | SdkError::ResponseError(_) => true,
        SdkError::ServiceError(e) => matches!(e.raw().status().as_u16(), 408 | 429 | 500..),
        _ => false,
    };
    let source = anyhow::anyhow!("object storage {op} failed: {err:?}");
    if outage { AppError::outage(source) } else { AppError::internal(source) }
}

/// An object whose bytes stopped coming.
pub fn body_failed(op: &str, err: impl Debug) -> AppError {
    AppError::outage(anyhow::anyhow!("object storage {op} failed: {err:?}"))
}

fn s3_err(op: &str, err: impl std::fmt::Display) -> AppError {
    AppError::internal(anyhow::anyhow!("object storage {op} failed: {err}"))
}

impl Storage {
    pub fn new(cfg: &Config) -> Self {
        Self {
            internal: client(&cfg.s3_endpoint, cfg),
            public: client(cfg.s3_public_endpoint(), cfg),
            media_bucket: cfg.s3_media_bucket.clone(),
            private_bucket: cfg.s3_private_bucket.clone(),
            media_url: cfg.media_url(),
        }
    }

    pub fn bucket_name(&self, bucket: Bucket) -> &str {
        match bucket {
            Bucket::Media => &self.media_bucket,
            Bucket::Private => &self.private_bucket,
        }
    }

    /// Public URL of an object in the media bucket.
    pub fn media_url(&self, key: &str) -> String {
        format!("{}/{}", self.media_url, key.trim_start_matches('/'))
    }

    /// Creates both buckets and makes the media bucket world-readable. Idempotent.
    pub async fn ensure_buckets(&self) -> anyhow::Result<()> {
        for name in [&self.media_bucket, &self.private_bucket] {
            if self.internal.head_bucket().bucket(name).send().await.is_err()
                && let Err(e) = self.internal.create_bucket().bucket(name).send().await
            {
                let text = format!("{e:?}");
                if !text.contains("BucketAlreadyOwnedByYou") && !text.contains("BucketAlreadyExists") {
                    anyhow::bail!("cannot create bucket {name}: {text}");
                }
            }
        }
        let policy = serde_json::json!({
            "Version": "2012-10-17",
            "Statement": [{
                "Effect": "Allow",
                "Principal": {"AWS": ["*"]},
                "Action": ["s3:GetObject"],
                "Resource": [format!("arn:aws:s3:::{}/*", self.media_bucket)]
            }]
        });
        self.internal
            .put_bucket_policy()
            .bucket(&self.media_bucket)
            .policy(policy.to_string())
            .send()
            .await
            .map_err(|e| anyhow::anyhow!("cannot set public-read policy on {}: {e:?}", self.media_bucket))?;
        self.allow_browser_uploads().await
    }

    /// Lets browsers upload straight to presigned URLs on the private bucket,
    /// which is a cross-origin request from the web app. The presigned URL is
    /// the credential, so any origin may use it; `ETag` must be readable for
    /// multipart uploads.
    async fn allow_browser_uploads(&self) -> anyhow::Result<()> {
        let rule = CorsRule::builder()
            .allowed_origins("*")
            .allowed_methods("PUT")
            .allowed_methods("GET")
            .allowed_methods("HEAD")
            .allowed_headers("*")
            .expose_headers("ETag")
            .max_age_seconds(3600)
            .build()
            .map_err(|e| anyhow::anyhow!("invalid CORS rule: {e}"))?;
        let cors = CorsConfiguration::builder()
            .cors_rules(rule)
            .build()
            .map_err(|e| anyhow::anyhow!("invalid CORS configuration: {e}"))?;
        let result = self.internal.put_bucket_cors().bucket(&self.private_bucket).cors_configuration(cors).send().await;
        if let Err(e) = result {
            // Some S3-compatible stores configure CORS globally instead; direct
            // browser uploads then depend on that setting.
            tracing::warn!(error = ?e, bucket = %self.private_bucket, "could not set bucket CORS; configure it on the object store");
        }
        Ok(())
    }

    pub async fn put(&self, bucket: Bucket, key: &str, body: impl Into<Bytes>, content_type: &str) -> AppResult<()> {
        self.put_with_cache(bucket, key, body, content_type, None).await
    }

    /// Uploads an object, optionally with a `Cache-Control` header (e.g.
    /// `public, max-age=31536000, immutable` for content-addressed files).
    pub async fn put_with_cache(
        &self,
        bucket: Bucket,
        key: &str,
        body: impl Into<Bytes>,
        content_type: &str,
        cache_control: Option<&str>,
    ) -> AppResult<()> {
        let mut req = self
            .internal
            .put_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .content_type(content_type)
            .body(ByteStream::from(body.into()));
        if let Some(cc) = cache_control {
            req = req.cache_control(cc);
        }
        req.send().await.map_err(|e| request_failed("put", e))?;
        Ok(())
    }

    /// Uploads a local file (streamed, not loaded into memory).
    pub async fn put_file(
        &self,
        bucket: Bucket,
        key: &str,
        path: &std::path::Path,
        content_type: &str,
        cache_control: Option<&str>,
    ) -> AppResult<()> {
        let body = ByteStream::from_path(path).await.map_err(|e| s3_err("read file", e))?;
        let mut req =
            self.internal.put_object().bucket(self.bucket_name(bucket)).key(key).content_type(content_type).body(body);
        if let Some(cc) = cache_control {
            req = req.cache_control(cc);
        }
        req.send().await.map_err(|e| request_failed("put file", e))?;
        Ok(())
    }

    pub async fn get(&self, bucket: Bucket, key: &str) -> AppResult<Bytes> {
        let out = self
            .internal
            .get_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .send()
            .await
            .map_err(|e| request_failed("get", e))?;
        let data = out.body.collect().await.map_err(|e| body_failed("read", e))?;
        Ok(data.into_bytes())
    }

    /// An object as it is served to a client: its bytes as they arrive, or the
    /// part of them that `range` (a `Range` header of one range) names. `None`
    /// when it does not exist.
    pub async fn open(&self, bucket: Bucket, key: &str, range: Option<String>) -> AppResult<Option<OpenObject>> {
        let request = self.internal.get_object().bucket(self.bucket_name(bucket)).key(key).set_range(range);
        let out = match request.send().await {
            Ok(out) => out,
            Err(e) if e.as_service_error().is_some_and(|s| s.is_no_such_key()) => return Ok(None),
            Err(e) if e.raw_response().is_some_and(|r| r.status().as_u16() == 416) => {
                return Ok(Some(OpenObject::OutOfRange));
            }
            Err(e) => return Err(request_failed("open", e)),
        };
        Ok(Some(OpenObject::Found {
            content_type: out.content_type.unwrap_or_default(),
            length: out.content_length.unwrap_or_default(),
            content_range: out.content_range,
            body: Box::new(out.body.into_async_read()),
        }))
    }

    /// Downloads an object to a local file (streamed).
    pub async fn download(&self, bucket: Bucket, key: &str, path: &std::path::Path) -> AppResult<u64> {
        use tokio::io::AsyncWriteExt as _;
        let out = self
            .internal
            .get_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .send()
            .await
            .map_err(|e| request_failed("get", e))?;
        let mut body = out.body;
        let mut file = tokio::fs::File::create(path).await.map_err(|e| s3_err("create file", e))?;
        let mut total = 0u64;
        while let Some(chunk) = body.try_next().await.map_err(|e| body_failed("read", e))? {
            total += chunk.len() as u64;
            file.write_all(&chunk).await.map_err(|e| s3_err("write file", e))?;
        }
        file.flush().await.map_err(|e| s3_err("flush file", e))?;
        Ok(total)
    }

    /// Size in bytes, or `None` when the object does not exist.
    pub async fn head(&self, bucket: Bucket, key: &str) -> AppResult<Option<i64>> {
        match self.internal.head_object().bucket(self.bucket_name(bucket)).key(key).send().await {
            Ok(out) => Ok(Some(out.content_length().unwrap_or(0))),
            Err(e) => {
                if e.as_service_error().is_some_and(|s| s.is_not_found()) {
                    Ok(None)
                } else {
                    Err(request_failed("head", e))
                }
            }
        }
    }

    pub async fn delete(&self, bucket: Bucket, key: &str) -> AppResult<()> {
        self.internal
            .delete_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .send()
            .await
            .map_err(|e| request_failed("delete", e))?;
        Ok(())
    }

    /// What the bucket holds, by kind (the first segment of the key), largest
    /// first. Lists the whole bucket, a thousand objects per request: for a
    /// periodic measurement, never inside a request.
    pub async fn usage_by_kind(&self, bucket: Bucket) -> AppResult<Vec<KindUsage>> {
        let name = self.bucket_name(bucket);
        let mut totals = std::collections::BTreeMap::new();
        let mut token: Option<String> = None;
        loop {
            let page = self
                .internal
                .list_objects_v2()
                .bucket(name)
                .set_continuation_token(token.clone())
                .send()
                .await
                .map_err(|e| request_failed("list", e))?;
            for object in page.contents() {
                if let Some(key) = object.key() {
                    add_usage(&mut totals, key, object.size().unwrap_or_default().max(0) as u64);
                }
            }
            token = page.next_continuation_token().map(str::to_owned);
            if token.is_none() {
                break;
            }
        }
        let mut usage: Vec<KindUsage> =
            totals.into_iter().map(|(kind, (bytes, objects))| KindUsage { kind, bytes, objects }).collect();
        usage.sort_by(|a, b| b.bytes.cmp(&a.bytes).then_with(|| a.kind.cmp(&b.kind)));
        Ok(usage)
    }

    /// The keys under a prefix (e.g. all renditions of an asset).
    pub async fn list_prefix(&self, bucket: Bucket, prefix: &str) -> AppResult<Vec<String>> {
        let mut keys = Vec::new();
        let mut token: Option<String> = None;
        loop {
            let page = self
                .internal
                .list_objects_v2()
                .bucket(self.bucket_name(bucket))
                .prefix(prefix)
                .set_continuation_token(token.clone())
                .send()
                .await
                .map_err(|e| request_failed("list", e))?;
            keys.extend(page.contents().iter().filter_map(|object| object.key().map(str::to_owned)));
            token = page.next_continuation_token().map(str::to_owned);
            if token.is_none() {
                return Ok(keys);
            }
        }
    }

    /// Deletes every object under a key prefix (e.g. all renditions of an asset).
    pub async fn delete_prefix(&self, bucket: Bucket, prefix: &str) -> AppResult<u64> {
        let name = self.bucket_name(bucket);
        let mut deleted = 0;
        let mut token: Option<String> = None;
        loop {
            let page = self
                .internal
                .list_objects_v2()
                .bucket(name)
                .prefix(prefix)
                .set_continuation_token(token.clone())
                .send()
                .await
                .map_err(|e| request_failed("list", e))?;
            for object in page.contents() {
                if let Some(key) = object.key() {
                    self.internal
                        .delete_object()
                        .bucket(name)
                        .key(key)
                        .send()
                        .await
                        .map_err(|e| request_failed("delete", e))?;
                    deleted += 1;
                }
            }
            token = page.next_continuation_token().map(str::to_owned);
            if token.is_none() {
                break;
            }
        }
        Ok(deleted)
    }

    /// The key of an object of the media bucket from its public URL; `None`
    /// for any other URL.
    pub fn media_key<'a>(&self, url: &'a str) -> Option<&'a str> {
        url.strip_prefix(&self.media_url)?.strip_prefix('/')
    }

    /// Server-side copy between buckets/keys. With `content_type` the copy
    /// gets fresh metadata (that type and nothing else: no encoding,
    /// language, cache or user headers of the source); without, it keeps
    /// the source's.
    pub async fn copy(&self, from: (Bucket, &str), to: (Bucket, &str), content_type: Option<&str>) -> AppResult<()> {
        let mut request = self
            .internal
            .copy_object()
            .copy_source(format!("{}/{}", self.bucket_name(from.0), from.1))
            .bucket(self.bucket_name(to.0))
            .key(to.1);
        if let Some(content_type) = content_type {
            request =
                request.metadata_directive(aws_sdk_s3::types::MetadataDirective::Replace).content_type(content_type);
        }
        request.send().await.map_err(|e| request_failed("copy", e))?;
        Ok(())
    }

    fn presign_config(ttl: Duration) -> AppResult<PresigningConfig> {
        PresigningConfig::expires_in(ttl).map_err(|e| s3_err("presign", e))
    }

    /// Browser-usable URL for a single-request upload.
    pub async fn presign_put(&self, bucket: Bucket, key: &str, content_type: &str, ttl: Duration) -> AppResult<String> {
        let req = self
            .public
            .put_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .content_type(content_type)
            .presigned(Self::presign_config(ttl)?)
            .await
            .map_err(|e| request_failed("presign put", e))?;
        Ok(req.uri().to_string())
    }

    /// Browser-usable URL for a time-limited download.
    pub async fn presign_get(&self, bucket: Bucket, key: &str, ttl: Duration) -> AppResult<String> {
        let req = self
            .public
            .get_object()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .presigned(Self::presign_config(ttl)?)
            .await
            .map_err(|e| request_failed("presign get", e))?;
        Ok(req.uri().to_string())
    }

    // ── multipart uploads ──

    /// Starts a multipart upload and returns its storage upload ID.
    pub async fn create_multipart(&self, bucket: Bucket, key: &str, content_type: &str) -> AppResult<String> {
        let out = self
            .internal
            .create_multipart_upload()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .content_type(content_type)
            .send()
            .await
            .map_err(|e| request_failed("create multipart", e))?;
        out.upload_id().map(str::to_owned).ok_or_else(|| s3_err("create multipart", "no upload id returned"))
    }

    pub async fn presign_part(
        &self,
        bucket: Bucket,
        key: &str,
        upload_id: &str,
        part_number: i32,
        ttl: Duration,
    ) -> AppResult<String> {
        let req = self
            .public
            .upload_part()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .upload_id(upload_id)
            .part_number(part_number)
            .presigned(Self::presign_config(ttl)?)
            .await
            .map_err(|e| request_failed("presign part", e))?;
        Ok(req.uri().to_string())
    }

    /// Part numbers (with ETags) the store already holds for an upload.
    pub async fn list_parts(&self, bucket: Bucket, key: &str, upload_id: &str) -> AppResult<Vec<(i32, String)>> {
        let mut parts = Vec::new();
        let mut marker: Option<String> = None;
        loop {
            let out = self
                .internal
                .list_parts()
                .bucket(self.bucket_name(bucket))
                .key(key)
                .upload_id(upload_id)
                .set_part_number_marker(marker.clone())
                .send()
                .await
                .map_err(|e| request_failed("list parts", e))?;
            for part in out.parts() {
                if let (Some(n), Some(etag)) = (part.part_number(), part.e_tag()) {
                    parts.push((n, etag.to_owned()));
                }
            }
            if out.is_truncated().unwrap_or(false) {
                marker = out.next_part_number_marker().map(str::to_owned);
            } else {
                break;
            }
        }
        Ok(parts)
    }

    pub async fn complete_multipart(
        &self,
        bucket: Bucket,
        key: &str,
        upload_id: &str,
        mut parts: Vec<(i32, String)>,
    ) -> AppResult<()> {
        parts.sort_by_key(|(n, _)| *n);
        let completed = CompletedMultipartUpload::builder()
            .set_parts(Some(
                parts
                    .into_iter()
                    .map(|(n, etag)| CompletedPart::builder().part_number(n).e_tag(etag).build())
                    .collect(),
            ))
            .build();
        self.internal
            .complete_multipart_upload()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .upload_id(upload_id)
            .multipart_upload(completed)
            .send()
            .await
            .map_err(|e| request_failed("complete multipart", e))?;
        Ok(())
    }

    pub async fn abort_multipart(&self, bucket: Bucket, key: &str, upload_id: &str) -> AppResult<()> {
        self.internal
            .abort_multipart_upload()
            .bucket(self.bucket_name(bucket))
            .key(key)
            .upload_id(upload_id)
            .send()
            .await
            .map_err(|e| request_failed("abort multipart", e))?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_store_that_is_away_is_an_outage_and_a_refusal_is_not() {
        use aws_sdk_s3::{config::http::HttpResponse, primitives::SdkBody};
        let answered = |status: u16| {
            SdkError::service_error("said", HttpResponse::new(status.try_into().unwrap(), SdkBody::empty()))
        };
        for status in [429, 500, 503] {
            assert!(request_failed("get", answered(status)).is_outage(), "{status}");
        }
        for status in [403, 404] {
            assert!(!request_failed("get", answered(status)).is_outage(), "{status}");
        }
        assert!(request_failed::<&str>("get", SdkError::timeout_error("no answer")).is_outage());
        assert!(!request_failed::<&str>("get", SdkError::construction_failure("no such region")).is_outage());
        assert!(body_failed("read", "cut off").is_outage());
    }

    #[test]
    fn objects_are_counted_under_the_first_segment_of_their_key() {
        let mut totals = std::collections::BTreeMap::new();
        for (key, size) in [
            ("originals/a/source.mp4", 1000),
            ("originals/b/source", 24),
            ("video/a/720p/segment-1.m4s", 300),
            ("loose-file", 7),
            ("/odd", 1),
        ] {
            add_usage(&mut totals, key, size);
        }
        assert_eq!(totals["originals"], (1024, 2));
        assert_eq!(totals["video"], (300, 1));
        assert_eq!(totals["other"], (8, 2));
        assert_eq!(totals.len(), 3);
    }
}
