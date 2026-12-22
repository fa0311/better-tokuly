# media — アップロード・画像・動画

Crate `tokuly-media`, migration `0400_media.sql`, API `tokuly.media.v1`
(`MediaService`, realtime `MediaEvent`). Depends on `identity`.

Resumable uploads to object storage; image variants with thumbhash; video
transcoding to HLS (CMAF) with poster, storyboard and preview; audio
waveforms; link previews and the image proxy. Every other domain keeps
pictures and videos as media assets.

## Behaviour

- An upload is a presigned PUT (or multipart) straight to the private bucket.
  Completing it copies the object aside before its bytes are checked, so the
  upload URL cannot replace a finished file. Quotas per account bound the bytes
  nothing holds yet and the bytes uploaded per day
  (`UNUSED_QUOTA_EXCEEDED`, `DAILY_UPLOAD_LIMIT_EXCEEDED`).
- **Images** become WebP variants of several sizes (never upscaled); a purpose
  that is only shown small gets no variant above that size, and animations are
  kept only where wanted (`crates/media/src/recipe.rs` holds the table by
  purpose).
- **Files** (`ASSET_KIND_FILE`: chat files, subtitles, dotLottie stamps) are
  stored byte for byte, **metadata included**: a photo sent as a file keeps
  its location. Everything else is decoded and re-encoded, so EXIF, GPS and
  device names are gone. Clients therefore send photos as images and convert
  formats the pipeline does not decode (HEIC, HEIF, AVIF, BMP) to JPEG first.
- **The cut-out** (「背景を消す」, `CutOutSubject`) finds the subject of a
  picture of at most 1024 pixels on a side with a segmentation model
  (BiRefNet on ONNX Runtime: the GPU through CUDA, or a lighter model on the
  CPU) and returns its mask; every editor applies it (the stamp maker, the
  editor after taking or choosing a picture). Nothing is stored. Where the
  model cannot run it answers `CUTOUT_UNAVAILABLE` and the editors cut by
  colour; 20 a minute per account, shared with the deprecated stamp RPC. The
  model runs in the [models role](../develop/backend/cross-domain.md#models),
  is loaded on use and released when idle
  ([hardware](../operate/hardware.md#what-stays-in-gpu-memory)).
- **Recordings** longer than their purpose allows fail with `MEDIA_TOO_LONG`
  before anything is transcoded. The length is measured from the packets, not
  the container header, so a file cannot understate it; the limit is told to
  clients in `max_duration_seconds` of the upload and the asset.
- **Fair transcoding.** Owners take turns: a `media.transcode` job transcodes
  the waiting video that is fairest to go next (each owner's oldest, owners
  with fewer running first), and an owner past the per-account concurrency
  gets no more until one ends, so one backlog never holds up anyone's first
  video. On top, an account has a daily budget of transcoded minutes
  (`DAILY_TRANSCODE_LIMIT_EXCEEDED`); media the server makes itself (live
  archives, clips) is not booked.
- **Video encoding** is decided in one module (`crates/media/src/process/encode.rs`) for every video the
  server encodes: the ladder of an upload, its AV1 rendition, the cut of a live clip. At its start the media
  role (`tokuly media`) tries the hardware encoders its ffmpeg lists with a trial encode (NVENC, then Quick Sync, then VAAPI) and
  uses the first that works; without one, or with `TOKULY_MEDIA_VIDEO_ENCODER=cpu`, libx264 encodes. The
  output is the same either way: the same rungs, H.264 High, a keyframe on every segment boundary.
  **Where a hardware encoder works, an encode waits for the GPU and never moves to the CPU because the GPU is
  busy**: encodes take the card's encode sessions (`TOKULY_MEDIA_GPU_ENCODE_SESSIONS`, one per rung) in the
  order the media role hands out jobs, and the asset stays `PROCESSING` meanwhile; a session that does not open
  because the card is at its limit or out of memory is waited for and tried again; an encode that fails in the
  middle is tried again on the GPU as long as the trial encode still works. Only when the trial fails too has
  the encoder stopped working: the process then encodes with libx264 until it is restarted and says so once,
  as an error in the log and in `tokuly.media.video_encoder`. The CPU otherwise encodes only what the card
  cannot: AV1 on a card without an AV1 encoder (libsvtav1), and frames wider than 4096 or smaller than
  146 × 50. ([Hardware](../operate/hardware.md#video-encoding) has the setup and the metrics.)
- Processing failures are retried a few times for infrastructure errors, then
  the asset fails with `PROCESSING_FAILED`; a rejected input fails at once.

### Holders

What keeps an asset alive is being *held*. A domain that stores a reference
to an asset records a holder in the same transaction and releases it when the
reference goes away:

```rust
tokuly_media::assets::attach(&mut *tx, asset_id, "chat:message:<id>")      // idempotent
tokuly_media::assets::detach(&mut *tx, asset_id, "identity:avatar:<user_id>")
tokuly_media::assets::detach_holder(&mut *tx, "notes:note:<id>")           // everything that holder held
tokuly_media::assets::is_attached(core, asset_id)
```

A holder is a free-form string, by convention `<domain>:<entity>:<id>`.

- An owner cannot delete a held asset: `DeleteAsset`, `AbortUpload` and
  `assets::delete(core, id, Some(owner))` fail with `ASSET_IN_USE`.
- `assets::delete(core, id, None)` (a domain on its own authority, such as a
  takedown) deletes regardless and drops the holds; holders learn of it
  through `media.asset.deleted`.
- A ready asset nothing has held for the configured time is deleted by the
  janitor; the clock starts when it became ready or when its last holder
  detached. Account deletion removes only the account's unheld assets.
- **Every domain that keeps an asset's URLs must attach it**, or those URLs
  die when the janitor collects the asset.

### Link previews

- This instance's own pages are never fetched. A preview is stored once and
  shown to everyone in the conversation, so it holds nothing of them
  (`embed_provider = "tokuly"`); the client asks
  `EngagementService.ResolveLinks` with the viewer's own permissions and
  draws the card of the thing, or says that it cannot be shown
  ([engagement](engagement.md#links-to-things)).
- A page of another site is asked for as a link-preview crawler, named as
  the bots of other messengers are (`TokulyBot … facebookexternalhit
  Twitterbot`): many sites hand their Open Graph tags only to crawlers they
  know. When that brings nothing a second look could change (a timeout, a
  refusal, a page without metadata) it is asked once more as a browser.
  Five seconds and one megabyte per try, five redirects, every hop through
  the egress guard. A link without a preview is logged with its reason and
  its host (`no link preview`), never its path, and remembered for half an
  hour; clients then show the plain link.
- Pictures and site icons never point at the other site, so viewing a preview
  tells that site nothing: every preview points them at
  `{TOKULY_PUBLIC_URL}{TOKULY_API_PATH_PREFIX}/media/link-image/{image|icon}/…`,
  and the API fetches them on the viewer's behalf. The route answers only URLs
  the server signed (HMAC under `TOKULY_SECRET`), fetches through
  `tokuly_core::egress`, serves only raster images (never SVG) re-encoded as
  small WebP, caches the result and bounds misses per client, per site and per
  process (`503` with `Retry-After` beyond that).
- The card a page of this instance shows in other products (`og:image`,
  `apps/web/src/lib/page-card.ts`) takes its picture from
  `{TOKULY_PUBLIC_URL}{TOKULY_API_PATH_PREFIX}/media/card-image/{target}`,
  where `target` is the base64url address of a picture in this instance's
  public media: the stored one cropped to fill 1200 × 630, as a JPEG (white
  where it was transparent), the size and format the large crawlers read.
  Any other address answers 404. Nothing is kept (a picture taken down is
  gone with the next request; caches may reuse it for an hour); the decode
  takes the link previews' slots and pixel limit, 60 a minute per address.
- A picture on this instance's media origin is not proxied; any other URL of
  this instance is dropped. Clients show a preview picture only when it is a
  proxy URL or one of this instance's `/media/` files.

### Videos and recordings of other servers

Posts from the fediverse (`tokuly_notes::remote`) carry their videos and
recordings as `…/media/remote-av/{video|audio}/…` URLs
(`remote_av::proxy_url`). The route streams the file instead of copying it:
only signed URLs, fetched through the egress guard with the viewer's one byte
range passed on, served only when the first bytes are a video or audio
container of the kind the URL names, with `nosniff` and a sandboxing CSP, and
bounded per client, per site and per process.

## For other domains

- Attach and detach holders as above, in the transaction that stores or drops
  the reference. Domains that hold a not-yet-ready asset (a video being
  published, a message whose attachment is still transcoding) consume
  `media.asset.ready` and `media.asset.failed` to move their state forward.
- `tokuly_media::create_asset_from_file` creates an asset from a server-made
  file (the shorts cover frame); `Media::process_now(asset_id)` and
  `Media::transcode_next()` run one job in place (tests and tools).
- `Media::ffmpeg()` is the server's ffmpeg (`tokuly_media::Ffmpeg`), the one way to run it: probes, frame
  grabs, stream copies, and `encode_cut` for a span that must be re-encoded (live clips). What a video is
  encoded with is decided in `process/encode.rs` and nowhere else: a domain that needs a video encoded asks
  for it there and never names an encoder or starts ffmpeg itself (`tools/ci/domain-boundaries.py` fails on it).
- `Media::cut_out(user_id, picture)` is the cut-out under its per-account
  limit, for a domain that answers it itself (the stamp domain's deprecated
  `CutOutSubject`).

## Events

Payload `tokuly_media::events::AssetEvent`
(`asset_id`, `owner_id`, `purpose`, `kind`, and `error` on failure); the
actor is the asset's owner.

Emitted:

- `media.asset.ready` — processing finished, in the transaction that makes
  the asset ready.
- `media.asset.failed` — the upload was rejected or could not be processed;
  `error` is a reason such as `UNSUPPORTED_CONTENT`, `CORRUPT_MEDIA`,
  `NOT_A_VIDEO`, `NO_AUDIO`, `IMAGE_TOO_LARGE`, `ANIMATION_TOO_LARGE`,
  `VIDEO_TOO_LARGE`, `MEDIA_TOO_LONG`, `DAILY_TRANSCODE_LIMIT_EXCEEDED`,
  `SIZE_MISMATCH`, `CHECKSUM_MISMATCH` or `PROCESSING_FAILED`.
- `media.asset.deleted` — the owner, another domain or the janitor removed a
  completed asset. Not for uploads aborted before completion (unless something
  held them) nor for the bulk removal of a deleted account's unheld assets.

Consumed:

- `identity.user.deleted` (durable `media-user-deleted`) — the user's unheld
  assets are deleted at once; held ones stay until their holders detach and
  the janitor collects them.

## Realtime

`MediaEvent.asset_updated` carries the whole `Asset` on every progress step
and state change: to the owner (all devices) in the owner's view, and to the
topic `asset:{asset_id}` in the public view (no file name, no URL of private
files). Anyone who knows the ID may subscribe, such as the recipient of a
message whose attachment is still processing. `MediaService.WatchAsset` is
the same for the owner as a server stream.

## Notifications

None. The domains that own the content notify about it.

## Background work

- Both jobs are done by the media role (`tokuly media`); the worker does the rest.
- `media.process` — images, animations, voice messages and deferred file
  checks, with a concurrency setting.
- `media.transcode` — video, on the fair queue above.
- Both claim the asset (`media_assets.heartbeat_at`), so duplicates are no-ops.
- Scratch sweep (every few minutes, media role) — removes the working files in `TOKULY_MEDIA_WORK_DIR` that a killed
  process left: those of assets without a heartbeat for ten minutes.
- Janitor (every few minutes, worker processes) — aborts stale uploads, removes
  unheld failed assets, deletes unheld ready assets, purges objects of deleted
  assets, re-queues assets whose process died and drops expired budget rows,
  link-preview cache rows and cached preview pictures.

## Registrations

- Object layout. Private bucket (presigned access only):
  `originals/{asset_id}/…`. Public media bucket: `img/`, `anim/`, `video/`
  (HLS ladder, storyboard, preview, clip), `audio/`, `file/` under
  `{asset_id}/`; other domains write a few objects of their own (subtitles
  under `subtitles/<video_id>/`, official stamp art under `stamps/official/`)
  and announce their removal themselves.
- Browser uploads PUT straight to the private bucket, so it needs a CORS rule
  for the web origin(s): `PUT` (and `GET`/`HEAD`), the `Content-Type` header
  and `ExposeHeaders: ETag`. Presigned URLs are signed for
  `TOKULY_S3_PUBLIC_ENDPOINT`, which must be the host clients reach; the
  media bucket is served through the edge at `TOKULY_MEDIA_URL` and needs
  CORS `GET` there when app and media origins differ.

### Caches and CDNs

Keys in the media bucket never change their content, but any can be
**removed**, and a removed object must stop being served at once, so nothing
is cached as immutable:

- `assets::delete` commits the deletion, then purges the objects (the janitor
  retries if the object store fails).
- The edge (`infra/caddy/Caddyfile`) serves `/media/*` with
  `Cache-Control: public, max-age=300, s-maxage=0, must-revalidate` and tags
  every object of an asset with `Cache-Tag` and `Surrogate-Key`
  `asset-<asset_id>`.

A CDN that honours these headers needs nothing else. One that caches
`/media/*` for longer, or pulls straight from the bucket, keeps serving
removed media and **must purge on deletion**: consume `media.asset.deleted`
(JetStream subject `evt.media.asset.deleted`, prefixed with
`TOKULY_NATS_PREFIX.` when set) with a durable consumer of its own, purge by
tag `asset-<asset_id>` or by the prefixes under the media URL, and
acknowledge only after the CDN confirmed (events arrive at least once;
purging twice is harmless).

## Settings

`TOKULY_MEDIA_*`: size limits by kind of upload, multipart thresholds, upload
and unattached lifetimes (`TOKULY_MEDIA_UNATTACHED_TTL_HOURS=0` switches
collection off), per-account quotas, job concurrency, per-account transcode
concurrency and daily minutes, the video encoder (`TOKULY_MEDIA_VIDEO_ENCODER`: `auto` or `cpu`), the GPU's
encode sessions and the VAAPI device, the x264 preset, AV1, the longest long-form
video, ffmpeg paths and scratch space, and where the cut-out runs
(`TOKULY_MEDIA_CUTOUT_DEVICE`: `gpu`, `cpu` or `off`), its ONNX Runtime library
and the directory of its weights. Defaults are in `tokuly.example.toml`.
