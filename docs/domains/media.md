# media — アップロード・画像・動画

Crate `tokuly-media`, migrations `0400_media.sql` to `0426_media_refused_unnamed.sql`, API `tokuly.media.v1`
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
- **Files of secret talks** (`ASSET_PURPOSE_CHAT_SECRET`) arrive encrypted
  ([chat](chat.md#secret-talk)): kept as they are, never looked at, processed or
  made public, and served as `application/octet-stream` by a presigned address.
- **Evidence** (`ASSET_PURPOSE_REPORT_EVIDENCE`): the files of a reported message that the server cannot read. The server
  decrypts its own copy with the key a report brought, from disk to disk (job `media.unseal`, which has the key encrypted
  under the server's own; `aes128gcm` of RFC 8188), checks it against the hash that was sent, and screens it as any upload; one that does not
  open is `FAILED` with `SEALED_MISMATCH`. Files of older messages the reporter's device decrypts and uploads
  ([chat](chat.md#secret-talk)). A file of any type, kept as it is, up to `max_secret_file_mb`. It has no address for anybody, its
  uploader included. The report takes it with `assets::hand_in`: from then on it is
  [withdrawn](#withdrawn-assets), only the case opens it, and it goes with the case's evidence. The moderation logs do not
  name its owner (`authorship_of`): that would say who reported. One that no report took goes like every unused upload.
- **The cut-out** (「背景を消す」, `CutOutSubject`) finds the subject of a
  picture of at most 1024 pixels on a side with a segmentation model
  (BiRefNet on ONNX Runtime: the GPU through CUDA, or a lighter model on the
  CPU) and returns its mask; every editor applies it (the stamp maker, the
  editor after taking or choosing a picture). Nothing is stored. Where the
  model cannot run it answers `CUTOUT_UNAVAILABLE` and the editors cut by
  colour; 20 a minute per account. The
  model runs in the [models role](../develop/backend/cross-domain.md#models),
  is loaded on use and released when idle
  ([hardware](../operate/hardware.md#what-stays-in-gpu-memory)).
- **Recordings** longer than their purpose allows fail with `MEDIA_TOO_LONG`
  before anything is transcoded. The length is measured from the timestamps of
  the packets, not the container header, so a file cannot understate it, and is
  that of the longer of picture and sound; the limit is told to
  clients in `max_duration_seconds` of the upload and the asset.
- **The look of a video** (`CreateUploadRequest.look`: a colour matrix and strokes) becomes part of everything made from
  the upload: ffmpeg's `colorchannelmixer`, then the drawing, rendered once by resvg as a transparent picture the size
  of a frame and laid over every frame (`crates/media/src/process/look.rs`). It is kept in `media_looks`, so that the
  second step and later remakes have it too; the original stays as it was uploaded. Clients show the same numbers as an
  SVG filter and SVG paths until then (`packages/core/src/moments/look.ts`). Videos only (`LOOK_NOT_ALLOWED`). A
  message is taken up to 1,000 strokes of 2,000 points; clients cut a longer line into parts that touch.
- **A short video plays before it is complete.** Stories, shorts, vlogs and the videos of notes and chats are made in two
  steps (`recipe::plays_early`), each a turn of its own on the transcoder:

  | Step | Makes | Then |
  |---|---|---|
  | first | one rung (720p, or the source's own size if that is smaller), the sound, the poster in its final size, the storyboard, whose frames screening looks at, a master playlist with that rung | screening where it comes first, then `PLAYABLE` |
  | second | the other rungs, the preview, the MP4, the loudness, and last the master playlist with everything | `READY` |

  `PLAYABLE` is shown and used like `READY`; `READY` says that nothing more comes. The second step only adds: it writes
  no object of the first again but the master playlist. A failure clears nothing and is tried again; after the last try
  (three, counted anew) the asset becomes `READY` with what it has, `rest_pending` stays set on its row and the log has
  an error. Only a failure in the first step fails the upload. When the asset is deleted or held meanwhile, the step
  stops within about a second and what it wrote goes where the rest went: away, or to `held/`, and it is made after a
  release. A step that fails while its asset is held keeps its claim until it lapses, so that the janitor comes back for
  what it wrote. Long-form
  videos and live archives, whose wait is expected, avatar videos (15 seconds, played from their MP4) and everything that
  is not a video go from `PROCESSING` to `READY`.
- **Fair transcoding.** Owners take turns: a `media.transcode` job transcodes
  the waiting video that is fairest to go next (each owner's oldest, owners
  with fewer running first), and an owner past the per-account concurrency
  gets no more until one ends, so one backlog never holds up anyone's first
  video. The second step of a short video comes after everything of its owner that nobody can watch yet, and after
  what others uploaded up to five minutes later; it counts as one of the owner's running transcodes. Long-form uploads and live archives, which can take hours, use at most
  `TOKULY_MEDIA_LONG_TRANSCODES` of the transcoders, so a story never waits behind
  a film. On top, an account has a daily budget of transcoded minutes, in which a minute
  counts by the size of its top rung (four at 2160p); a video that fits only up to
  1080p is encoded up to 1080p, one that does not fit at all fails
  (`DAILY_TRANSCODE_LIMIT_EXCEEDED`); media the server makes itself (live
  archives, clips) is not booked.
- **Video encoding** is decided in one module (`crates/media/src/process/encode.rs`) for every video the
  server encodes: the ladder of an upload, its AV1 ladder, the cut of a live clip, several videos joined into one. At its start the media
  role (`tokuly media`) tries the hardware encoders its ffmpeg lists with a trial encode (NVENC, then Quick Sync, then VAAPI) and
  uses the first that works; without one, or with `TOKULY_MEDIA_VIDEO_ENCODER=cpu`, libx264 encodes. The
  output is the same either way: the same rungs, H.264 High, a keyframe on every segment boundary.
  **Where a hardware encoder works, an encode waits for the GPU and never moves to the CPU because the GPU is
  busy**: encodes take the card's encode sessions (`TOKULY_MEDIA_GPU_ENCODE_SESSIONS`, one per rung) in the
  order the media role hands out jobs, and the asset stays `PROCESSING` meanwhile; a session that does not open
  because the card is at its limit or out of memory is waited for and tried again; an encode that fails in the
  middle is tried again on the GPU as long as the trial encode still works. Only when the trial fails too has
  the encoder stopped working: the process then encodes with libx264, and the ladder of a CPU, until it is restarted and says so once,
  as an error in the log and in `tokuly.media.video_encoder`. The CPU otherwise encodes only what the card
  cannot: AV1 on a card without an AV1 encoder (libsvtav1), and frames smaller than 146 × 50. One job holds
  at most its share of the sessions (all of them divided by `TOKULY_MEDIA_VIDEO_CONCURRENCY`), so jobs side by
  side never wait for each other; a ladder with more rungs is encoded in passes. ([Hardware](../operate/hardware.md#video-encoding) has the setup and the metrics.)
- **AV1 for large videos.** A video whose best rendition is above 1080p (`TOKULY_MEDIA_AV1_ABOVE`) also gets every
  rung in AV1, for about 60% of the bytes (`TOKULY_MEDIA_AV1`, on by default). H.264 stays, first in the master playlist: a player picks by the
  `CODECS` of each variant, and nothing asks what device it is. Every rung, not only the large ones, because players
  choose a codec when they start and keep to it: hls.js never leaves the codec it began with, so AV1 above 1080p alone would never
  be played, or would leave nothing smaller to fall back to. The web's quality menu lists a size once, in the codec
  that plays. The AV1 ladder never holds up a video: it is made after `READY`, as a remake.
- **Remaking a video** (`crates/media/src/remake.rs`): its AV1 ladder, or all its renditions when an operator asks
  (`tokuly reprocess`) and they are of an older ladder (`media_assets.ladder_version`; raise
  `process::ladder::VERSION` when the ladder changes). What waits is on the row (`remake_since`), and takes its turn
  behind every upload, at most `TOKULY_MEDIA_LONG_TRANSCODES` at once. One that runs stops, and starts over later, when an
  upload has waited for a transcoder for ten seconds; that costs none of its three tries. The asset stays `READY`, no event
  is sent, and the original, the poster, the storyboard, the screening, the holders, the quota and the budget of minutes
  are not touched. New renditions lie in a directory of their own (`hls/<remake>/…`); then the master playlist, the MP4
  and the preview are replaced at their addresses, each with one write. The renditions they replace go on answering for a day
  (`media.old_renditions`). When it cannot be done the video keeps what it has, with an error in the log.
- **The ladder** has the source's own size at the top, never more, and 1440p, 1080p, 720p, 480p, 360p and
  240p below it. Stories, shorts and the videos of notes, chats and moments go up to 1080p, long-form videos and
  live archives up to 2160p (1080p where the CPU encodes), avatar videos up to 480p; no rung is longer than 4096
  pixels, which is what decoders take. 60 frames a second are kept from 720p up, 2160p included: a player that cannot
  decode that rung skips it by its codec string. Quality is constant (`TOKULY_MEDIA_VIDEO_CRF`) under a ceiling
  (`TOKULY_MEDIA_VIDEO_MAX_KBPS` at 1080p). Settings apply to what is uploaded after them: existing videos keep
  their renditions until they are remade.
- **Where playback starts.** hls.js (the web) and the app's players choose the first segment by the screen and
  the connection, by one rule (`packages/core/src/media/playback.ts`): the web gives hls.js the throughput it
  measured last, or what the browser estimates; the app limits its player to what the screen shows, and to 1080p on
  mobile data. A player that takes the first rung listed gets the best one up to 1080p whose measured average is at
  most 5 Mbit/s.
- **A video that is over ends**, also when its clock got there before a picture was shown (a busy machine, a jump to
  the end of a video just opened). hls.js is patched for it (`patches/hls.js@*.patch`): it did not end a stream
  before a piece of the sound had played, so the video loaded for ever. Nor did it in Chrome 159 and later for a
  video of fewer than ten pictures a second, as a busy device films: its first picture and its sound come a little
  after the start, which hls.js took for a hole and loaded again without end.
- **Photos** (chats, notes, stories, moments, places, day memos) get renditions of up to 3072 pixels, enough to
  fill a 3x phone at twice the size; avatars, banners, thumbnails and posters up to 2048. `Image.url` is the largest:
  clients take a variant that fits for everything smaller than the screen (`imageUrl` in `@tokuly/core/media`).
- **Clients send what they have.** Pickers and uploaders do not compress or scale a photo or a video; only a
  format the pipeline cannot decode, or a photo it would refuse for its size, is converted first
  (`apps/mobile/src/features/media/prepare.ts`). Where a photo was taken is removed here: the renditions have no
  metadata. The original, metadata included, stays in the private bucket; no reader of the content gets it.
- Processing failures (of the first step, where there are two) are retried a few times for infrastructure errors, then
  the asset fails with `PROCESSING_FAILED`; a rejected input fails at once. An ffmpeg that gets no further for ten
  minutes is ended and counts as such a failure: in a container that is just too small it is not killed, it reads its
  own code from the disk again and again.

### Pictures are copied, videos are asked for

What a domain keeps of an asset, for every domain that shows one:

- **Pictures** (`Image`: the variants, a poster included) never change once the asset can be shown, but for their
  addresses when the [audience is narrowed](#narrowed-assets). A domain copies them into its rows, and says once which
  columns those are (`core.copies.register`): media brings them up to date.
- **What a video plays** (`VideoInfo`: the addresses, the renditions, the size, the MP4, the loudness) grows while the
  video is already being watched. A domain keeps the asset's ID and the poster, and asks media when it shows the video:
  `assets::videos(core, &ids)` for a page of rows, one query (`assets::video` for one row).
- **An `Attachment`** (notes, chats) is stored as `AssetRow::stored_attachment()`, which leaves out of a video what
  grows, and passed through `assets::refresh_attachments` when it is read, a page at a time. That also signs the
  URLs of private files anew.
- `AssetRow::is_playable` (`assets::require_playable` for a client's ID) says whether something can be shown. Only who
  needs what the second step makes asks for `is_ready` (`assets::require_ready`).

So nothing goes stale and no domain has to bring a copy up to date. `media.asset.ready` after `media.asset.playable` is
for who has something on a screen: chat pushes the message again. The column is private to the crate (`AssetRow::video`), so the
asset's description cannot be stored elsewhere by the way.

### Holders

What keeps an asset alive is being *held*. A domain that stores a reference
to an asset records a holder in the same transaction and releases it when the
reference goes away:

```rust
// the gate, before the transaction: who will see it
let shown = tokuly_media::assets::admit(core, &[asset_id], Audience::with_visibility(v)).await?;
let shown = tokuly_media::assets::admit_held_by(core, "notes:note:<id>", &[], audience).await?; // its audience changes

tokuly_media::assets::attach(&mut *tx, asset_id, "notes:note:<id>", shown)  // idempotent
tokuly_media::assets::attach(&mut *tx, asset_id, "chat:message:<id>", Shown::CHOSEN) // chosen people: no gate
tokuly_media::assets::attach_until(&mut *tx, asset_id, "chat:message:<id>", Shown::CHOSEN, ends_at) // over at a moment
tokuly_media::assets::set_shown(&mut tx, "notes:note:<id>", shown)          // its new audience
tokuly_media::assets::replace(&mut tx, "identity:avatar:<user_id>", &[asset_id], shown) // this in the place of what it showed
tokuly_media::assets::detach(&mut tx, asset_id, "geo:day-memo:<user_id>:<day>")         // what it showed is over
tokuly_media::assets::detach_holder(&mut tx, "notes:note:<id>")            // everything that holder held
tokuly_media::assets::withdraw(&mut tx, &["shorts:short:<id>".into()])      // deleted, and its domain keeps it for reports
tokuly_media::assets::release(&mut tx, asset_id, "notes:draft:<id>")        // not over: its owner may use it again
tokuly_media::assets::keep(&mut *tx, asset_id, "admin:case:<id>")           // kept for the record, shown to nobody
tokuly_media::assets::keep_shown_by(&mut tx, subject_type, subject_id, "admin:case:<id>") // all that this content shows
tokuly_media::assets::move_to(&mut tx, asset_id, "video:video:<id>", "video:retired:<id>") // shown by another holder now
tokuly_media::assets::hand_over(&mut tx, "engagement:report:<id>", "admin:case:<id>")
tokuly_media::assets::is_attached(core, asset_id)
```

A holder is a free-form string, by convention `<domain>:<entity>:<id>`.

- An owner cannot delete a held asset: `DeleteAsset`, `AbortUpload` and
  `assets::delete(core, id, Some(owner))` fail with `ASSET_IN_USE`.
- `assets::delete(core, id, None)` (a domain on its own authority, such as a
  takedown) deletes regardless and drops the holds; holders learn of it
  through `media.asset.deleted`.
- An asset that can be shown and that nothing has held for the configured time is deleted by the
  janitor; the clock starts when it became so or when it was released. One whose content is over goes
  [at once](#withdrawn-assets). Account deletion removes only the account's unheld assets.
- **Every domain that keeps an asset's URLs must attach it**, or those URLs
  die when the janitor collects the asset.

- `Audience` says who sees the asset through this holder: `OPEN` for people who did not choose to see this person's
  content (anyone may find, follow or join: public and unlisted posts, followers' posts, profile pictures,
  communities, comments), `CHOSEN` for people the uploader picked (chats, friends, circles) or nobody (drafts,
  evidence). `unnamed_if(true)` where the uploader's name is not shown; an upload that was
  ever held so, or refused on its way there, stays marked (`media_assets.shown_unnamed`), and a case screening opens about it hides the owner also
  when that holder is gone.
- **One gate for everything that opens an upload** (`crates/media/src/gate.rs`). `attach` and `set_shown` take a
  `Shown`, and one for an open audience comes from `admit` (new uploads) or `admit_held_by` (what a holder has, for a
  new audience; it also takes the uploads that leave with the same change). They refuse with `ASSET_BEING_CHECKED`
  what was not screened yet and what the [classifier's score](#screening) stops. Called before the domain's
  transaction, since a refusal opens a case, which must outlive the rollback. `attach` and `set_shown` look once more
  under their lock. `Shown::as_admitted` is for an audience read again under the domain's own lock; it is refused like
  any other. What follows the audience of something else (a clip its stream) asks `admit_opened` once that has
  changed: it refuses nothing for a score, and withholds.
- **A withheld upload gets no new holder**: `attach` refuses it with `ASSET_BEING_CHECKED`, whoever is to see it, so
  it cannot be posted, sent, forwarded or set anywhere until it is decided. Every use of an upload goes through
  `attach`, so no domain asks for itself. What held it before keeps it. `keep` is for what shows it to nobody
  (evidence, a file that was replaced) and takes withheld ones too.

**Where its files are** follows from the row of the asset alone, whatever put them away or gave them back (a hold, a
takedown, a deletion, an end, a narrowing): in the private bucket while it is held, withdrawn or
[timed](#uploads-with-an-end), otherwise in the public one, and at its [place](#narrowed-assets)
(`put_away!` in `crates/media/src/screening/placement.rs`). The holders decide whether it is timed and at which place,
through a trigger. So whatever gives an upload back changes these and calls no move of its own.

### Withdrawn assets

What a public URL serves is served to whoever has it. **What a person deleted is not to be fetched by somebody who kept
its address**, also while a moderation case or the domain itself still keeps the files. So letting go of an asset means
that what it showed is over, whichever domain does it, and nobody has to remember a second call:

| The domain | calls | |
|---|---|---|
| deletes the content, or shows something else in its place | `detach`, `detach_holder`, `replace` | as it has to anyway |
| deletes the content and keeps its row for reports | `withdraw` with its holders | they only *keep* the files from then on (`media_asset_holders.keeps`), as a case does, until `detach_holder` |
| has the content back, because a takedown was reversed | `show_again` with its holders (media does it itself for those that a domain registered with `core.takedowns`) | they show the files again, at the same addresses |
| lets go of something its owner may use again (a picture taken out of a draft) | `release` | the one exception, by name |

An asset that no other holder shows is then withdrawn (`media_assets.withdrawn_at`). One that is shown somewhere else
(a forwarded photo, a saved stamp, a reaction's face that is still in the library) stays where it is until the last of
them goes.

- Its objects are put away under `held/` like those of a [held](#screening) asset, so every URL (pictures, MP4,
  playlists, segments, sprites) stops answering, like one that never was; the worker does it within seconds, the job
  `media.screening` within a minute if that failed. A move that was interrupted goes on where it stopped. While it runs,
  a long video of thousands of segments is off its address piece by piece.
- It is not there for anyone, its owner and their export included (`ASSET_NOT_FOUND`), nothing can `attach` it, and it
  never comes back: a picture that was replaced or removed has to be uploaded again. Processing that was under way stops
  and leaves nothing public.
- A report takes hold of everything the content shows in its own transaction, and its case after it (`keep_shown_by`).
  Which holder shows what is one table, `crates/media/src/shown.rs`: **new content that shows uploads and can be reported
  has its line there**, and a test that deletes it goes through `tokuly_media::testing::Reported`. The moderators of the
  case open the files as they open held ones; nobody else does.
- When its last holder lets go it is deleted within seconds, without the lifetime of an unused upload; one that waits
  for its screening gets that first.
- What was deleted before deleting did this is seen to once after the update, by the job `media.withdraw_kept`.

What this is not about: content that is still there and not for everyone. Friends-only posts and chat pictures are in
the public bucket, at addresses nobody can guess and that answer whoever has them.

### Narrowed assets

**When something everyone could see is only for chosen people from now on, its media gets new addresses**, and the old
ones answer like a file that never was. Those who may still see it get the new ones with the content. That is the only
change of audience that moves anything:

| What happens | The addresses |
|---|---|
| the last holder that was `OPEN` becomes `CHOSEN`, or goes while a `CHOSEN` one stays | new ones |
| another holder still shows the asset to everyone | stay until that one is narrowed or gone, too |
| from chosen people to everyone, or from some chosen people to others | stay |
| the account is suspended, a friendship ends, somebody blocks or leaves a group | stay |
| from everyone to followers | stay: followers count as [`OPEN`](#holders), since anyone may follow |
| [for adults only](../develop/backend/cross-domain.md#content-for-adults-only) from now on | stay: anyone of 18 may still see it, so it is `OPEN`, too |

- **No domain does anything for it.** Every use of an upload says who sees it, and a trigger on the holders
  (`media_asset_shown`) sees the change, whichever call made it. It writes down the address the asset goes to
  (`media_assets.next_place`) in the same transaction.
- **The place.** An address is `…/{asset_id}/{place}/…`, where the place is a random segment (`p-` and 32 hexadecimal
  digits) that is new with each narrowing. An upload that was never narrowed has none: `…/{asset_id}/…`. Everything of
  an asset is still under one prefix per kind and has one cache tag.
- **The order** (`crates/media/src/screening/placement.rs`): every object is copied to the new place; one statement has the
  asset say it is there; the copies of its addresses in the rows of the domains follow; then the old objects are deleted
  and `media.asset.put_away` is sent. The worker begins within seconds, by the event of the hold, and the job
  `media.screening` goes on within a minute where a move was interrupted. The files are complete at the place the asset
  names at every moment. The old addresses answer until everything is copied, which depends on the number of objects:
  about a second for a video of one minute with all its renditions, eleven for ten minutes. The playlists, the MP4 and
  the pictures go next, the segments last (3 and 32 seconds after the change, on a development machine).
- **What is being made meanwhile** (the second step of a video, a remake, AV1) notices, stops and starts over at the new
  place; that costs no try. It waits for the requests it has sent, so nothing lands behind the clean-up. What it wrote at the old one is deleted.
- **Where addresses are copied.** Each domain registers the columns that hold an `Image` or an address
  (`core.copies.register(&[Copied::json("notes", "notes:note:", &["attachments"])])`, `crates/core/src/copies.rs`): by the
  holder that shows the asset, or by the content that shows it (notifications, reports). **A new column that stores an
  address needs its line there**, or it goes on naming the old one; the server's test `copied_addresses` finds a `jsonb` or
  `…url` column that nobody said anything about. Rows that nobody registers (a page already open,
  a push that was delivered) show nothing until they are loaded again.
- An upload that is withheld or deleted meanwhile is moved when it is given back, straight to its new place. One
  [with an end](#uploads-with-an-end) moves under `held/`. Private files have no permanent address, and theirs run out.
- What was narrowed before the update that brought this keeps its addresses: nothing recorded that it had been open.
- Files a domain writes itself follow the event: the [subtitles](video.md#registrations) of a video do.

### Uploads with an end

Content that is shown until some time ([messages that disappear](chat.md#behaviour)) takes its uploads with it at that
moment, whether or not a job has run. Nothing in the public bucket can end by the clock: the edge serves it without
asking anybody. So:

- The holder says until when it shows the asset (`attach_until`, `media_asset_holders.ends_at`). While everything that
  shows an asset has an end, the asset is *timed* (`media_assets.timed`, kept by a trigger on the holders) and its
  objects are put away under `held/`. A worker moves them within seconds, by the event of the hold, and the job
  `media.screening` if that failed; until then the route finds them in the public bucket. A move copies, then deletes,
  and only then writes down that it is done: one that is cut off is begun again, and no file is ever in neither place.
  Something else that shows the asset without an end brings its objects back. Whoever hands out their public addresses
  then calls `settle_files`, which waits for that move, five seconds at most and three at a time in a process, and says
  whether the files are in place, still moving, or could not be moved (a worker finishes the last two).
- What shows it hands out addresses that carry the end, `…/media/until/{end}/{signature}/{key}`
  (`crates/media/src/timed.rs`), instead of the stored URLs: `refresh_attachments_until` for attachments,
  `address_until` for a single picture. The route asks the database each time whether the end is ahead and something
  still shows the asset, so a withdrawn or held one answers nothing either. The signature covers the asset and the end;
  a player finds what a playlist lists beside it. Browsers keep a file for five minutes at most and never past the end;
  shared caches keep nothing.
- An address is given only to who may read the message, and then works for whoever has it, a member who left included,
  until the end or until the message is unsent. That is the rule of every upload in a chat (a public URL has no end at
  all, a file's presigned one an hour), and never more than it. Whatever is wrong with an address, and whatever was there
  before, the answer is the same 404.
- The bytes pass through the API process, one short database query per request and no connection while they stream. A process
  has 40 of them open at once, 12 for one address (`crate::paced`); who finds no room waits up to 10 seconds, then gets
  `503`. A reader that takes nothing for 30 seconds is cut off, and a player goes on with a range. The storage has to serve
  more reads than all API processes open together: RustFS refuses the ones beyond its limit.
- What is shown to one person at a time ([photos and videos that open once](chat.md#behaviour)) is held with
  `attach_addressed`: the objects are put away as if there were an end, and only the addresses it hands out, each with an end
  of its own, show them. The uploader gets none, and browsers are told to keep no copy (`no-store`).
- The uploader is given such addresses too. Whoever else asks for the asset by its ID gets nothing.
- Files (`ASSET_KIND_FILE`) are never public. Their presigned addresses are signed for no longer than the content has
  left.
- Processing goes on: what the second step of a video writes follows the rest before the video is READY.

### Screening

Every stored picture, and frames of every stored video, are looked at before a person has to report them
(`crates/media/src/screening`; for the operator: [moderation](../operate/moderation.md)). It runs as the job
`media.screen` of the [models role](../develop/backend/cross-domain.md#models), on our own renditions; nothing is
sent anywhere.

1. **Known hashes.** The [PDQ](https://github.com/facebook/ThreatExchange/tree/main/pdq) hash of each picture is
   compared with the operator's list (at most 31 of 256 bits apart, the distance PDQ's authors recommend; pictures
   too plain to hash are left out). A match is held at once, whoever it is shown to, and is an urgent case. The
   classifier is not asked.
2. **The classifier** gives each picture a score from 0 to 1 for *sexual* and for *violence*; an asset has the highest
   of its pictures (a video's or animation's score is the second highest where it has ten frames or more, so one odd
   frame decides nothing). Two thresholds per category (`TOKULY_MEDIA_SCREENING_*`): from the first on showing it
   openly makes it a case, from the second on it cannot be shown openly, and trying to is a case. The score is
   stored with the asset and nobody reads it before that. **It does not estimate anyone's age**: a picture of a minor
   is found by the hash list or by a report, never by this score.

| What is uploaded for | Before it is screened | Classifier hit |
|---|---|---|
| Profile, channel and community pictures, custom emoji, stamps, note pictures and videos, shorts, videos, thumbnails, comments, places' photos and everything else others may come across | waits like processing (`PROCESSING`) | nothing until it is used for something open: then a case, and above the second threshold refused |
| Pictures, avatars, emoji and videos of [other servers](#pictures-and-videos-of-other-servers) | waits | open from the start: a case, and above the second threshold held |
| Chat, stories, moments, vlogs, drops and what else only goes to chosen people | shown at once | nothing, unless the same upload is later used for something open |

- **What waits is decided by the purpose of the upload; what a hit means, by who is shown it** (`Audience` of its
  holders), and when: at the [gate](#holders), once somebody uses it.

  | Used for | Above the first threshold | Above the second |
  |---|---|---|
  | nothing (never posted, a draft) | nothing | nothing |
  | chosen people | nothing | nothing |
  | something open, new | shown, and a case | refused (`ASSET_BEING_CHECKED`), held, and a case |
  | chosen people (or a draft), then something open | shown, and a case | refused (`ASSET_BEING_CHECKED`), and a case; **not held**: who saw it still does |

  The last row is the rule for private content: what is refused is the wider audience, and the case is about that
  attempt. Until it is decided the upload can still be shown to chosen people, and to nobody else.

  A note's picture waits for its screening even when the note then goes to friends, since the upload does not know
  yet. Something stored while its upload is still processed (a short, a video) passes the gate before there is a
  score: the score then settles it, before it is shown.
- **An upload nobody showed openly is seen by no moderator**, unless it matched the hash list: there is no case and no
  list of such uploads. Its score is deleted with it when the janitor collects it.
- **The owner may know early.** `Asset.check` is `CHOSEN_PEOPLE_ONLY` for a ready upload of the first row above that
  the gate would refuse, or refused without holding it. The note composers say so on the picture while the note is for
  everyone; friends can be
  chosen instead, and then it is posted. Nothing is recorded by reading it, and only the owner gets it.
- **Leaving the server.** A picture that Tokuly Bot shows the AI service of whoever asks goes through
  `Media::picture_for_outside` (`crates/media/src/outside.rs`) and nothing else: a JPEG made anew from a rendition, so
  without metadata, as bytes and at the size asked for. It goes only once it was screened, matched no hash, scored below
  every first threshold and is neither held nor withdrawn; a moderator who let it go changes nothing, since they may
  have marked it as for adults. The caller learns that it does not go, not why. A chat's picture is shown before it is
  screened: `Media::wait_screened` waits for it. Where screening is off nothing waits for it here either.
- **Private content.** Compared with the hash list like everything else. It is scored too, and the score does nothing but keep it on the server (above):
  nobody reads a private conversation because a model was unsure. A report of the private content shows moderators the
  picture without a score. Opening it later passes the gate like new content; refused, it stays with the people who
  saw it before.
- **What came with a report** ([evidence](#behaviour)) is looked at like the rest, a video through frames taken from the
  file itself. A match is told to the case that has it and withholds nothing, since nobody else sees it; a score does nothing.
- **Not screened in time** (the `models` container is missing, the model does not load): what waits keeps waiting,
  is queued again every five minutes and never published unscreened; `ScreeningStalled` tells the operator. What was
  shown at once stays shown. The owner reads that it is being checked, and the console says since when.
- **Not readable.** One asset is read at a time, decoded in at most 256 MiB. One whose stored pictures cannot be read,
  or that ended the process three times, is given up on: what waits fails like any other broken file
  (`PROCESSING_FAILED`), what was shown at once stays, unscreened. A picture sent as a file that does not decode within
  that size, or is itself over 128 MiB, is not looked at.
- **Held.** The one mechanism: the objects move from the public bucket to `held/` in the private one,
  so every URL any domain stored stops answering at once, for everybody. Domains do nothing for it and have no flag
  of their own. The owner gets presigned URLs, and so does a moderator who opens it from its case
  ([audited](admin.md#behaviour)). A decision that does not remove the upload moves the
  objects back, and everything shows it again; removing it is `assets::delete`, the ordinary takedown.
  **The uploads of content that was taken down** are held the same way (`takedown.rs`, `taken_down_by`) as long as the
  takedown can be [appealed](admin.md#behaviour), unless something else still shows them, and are absent for
  their owner too. The holders of that content stay on record, marked with the takedown
  (`media_asset_holders.taken_down_by`), and only keep the files; what their domain lets go of when it deletes the
  content are not these. Reversed, they show the upload as they did: to the same people, until the same end, at
  addresses with an end if that was all they gave out. One that waited for a moderator goes on waiting. An upload that was
  itself taken down stays away when a note that shows it comes back, and is deleted once that is final, whatever becomes
  of the note. Content that ended meanwhile (an unsent message) does not show it again. Where the rows of something go from
  one takedown to [another](admin.md#behaviour), its marks go along (`hand_over`). Until it is decided a
  held picture appears as one that does not load. One withheld before it was let out (a match, a
  short or a video) stays `PROCESSING`; one the gate withheld stays `READY`.
- **What the owner is told** of a withheld upload: that it is being checked, then that it is shown again or was
  removed ([admin](admin.md#notifications)); of one that was only refused, that it cannot be shown to everyone until it
  was reviewed, then that it can; never a score, a category or that a hash matched. A minor reads the same.
  `Asset.check` says it: `WAITING` once the files are made and only the screening is left, `WITHHELD` until it is
  decided. It is in the owner's view only, and beside `status`, not one of its values, since an upload may be withheld
  before or after it was ready. For anyone else such an upload is absent (`ASSET_NOT_FOUND`). On the screen these two
  are one state, `beingChecked` of `@tokuly/core/media`; a screen that does not show it is refused a withheld upload
  (`waitForAsset`), so it does not wait for a moderator without a word.
- **How the owner's screens show it**, on both clients. A form that takes a picture sends it with `usePictureUpload`
  (`#/components/picture-upload` on the web, `#/features/media/picture-upload` in the app; `usePictureUploads` for
  several, on the web) and draws its `veil`, an `UploadVeil`, over the picture's box; the form is not saved while it
  is `busy`. The pictures and videos of a note, a story and "I'm here" on the web are `useUploads` and `UploadTile`
  (`#/features/notes/uploads`): one whose upload failed keeps its tile, which sends it again, and the form waits until
  it did or the person takes the file out. A picture in use whose owner may be looking is an `OwnPicture`, a face or an icon an `OwnFace`, on the web
  a background an `OwnBackdrop` (`#/components/being-checked`): `BeingChecked` stands in its box while the server
  withholds it. Where none of them fits, `useOwnPicture` (`#/lib/withheld`) tells. In the app a post on its way is a
  pill over the foot of the screen (`PostsPill`), which says it too, and says when it is done. A picture that can go
  to chosen people only says so on itself while the note is for everyone (`NotForEveryone`); the post button stays
  usable.
- **The same picture let go once.** Someone who uploads again exactly what a moderator gave back to them is not
  stopped again by the score.
- **Once decided**, screening does not bring the same upload up again, unless a hash is known later that was not
  known then.
- **Existing uploads** are not looked at by themselves: `tokuly screening backfill` does, in batches behind new
  uploads.
- **Kept per asset** (`media_screenings`): when, the model's name and version, the scores, the PDQ hashes, whether
  one matched. It is deleted with the files. An upload that matched a known hash keeps its files, withheld, for as
  long as its case keeps its evidence, even after it was removed.
- **Not covered**: everything in a secret talk, which reaches the server encrypted
  ([chat](chat.md#secret-talk)), until a report brings it; files sent as files other than pictures (videos, archives, dotLottie stamps), live streams while
  they are live (their archive is), pictures of link previews, sound (recordings of other servers included) and text. A video is looked at
  through its poster and storyboard (at most 120 frames of 160 pixels), so something small or shorter than the
  distance between two frames is missed. A mirrored or rotated copy has another hash. While a waiting upload is not
  shown anywhere, its files are already in the public bucket under names nobody was told.

### Links in texts

The card of the first link in a text people write is looked up in one place, `text_links`, whatever the text is: a
message, a note, a comment, a bio or a long bio, an answer in the question box, the description of a plan, a date
poll, a video, a channel, a stream or a community, a community's thread, reply or event. The domain keeps the
link and its preview on the text's own row, says so once at start (`core.text_tables.register`, with the key and
the columns `TextTable` names) and calls `text_links::posted` or `edited` in the transaction that stores the text; `Link::shown` is
what goes out. A domain that writes the columns itself (chat, notes) calls `queue`.

- **The job `media.text_link`** looks the link up a second later and stores the preview, if the link is still the
  text's. One person has 30 links looked up a minute, over all their texts; those beyond that have the plain link and
  are looked at again.
- **Who is told**: chat and notes push the change (`TextTable::changed`). For the others nothing is pushed: a client that shows
  a `PENDING` card asks `GetLinkPreview` once, which shares the answer with the job.
- **What was given up on** (a job that failed three times) is queued again every five minutes, for a day from when the
  link was written (`media.text_links`).
- **Texts from before their table had cards** (`TextTable::walked`) are gone through once, by the job
  `media.text_links_before`, a minute's worth at a time: at most 10,000 texts read and 120 links looked up, 15 of them on one
  server, which is half of what a server is asked a minute. Where it is stands in `media_text_walks`, so a restart
  goes on from there, and a table seen to its end is not read again. Until its turn an old text shows no card. A million
  texts take 100 minutes to read; the links decide the rest: 7 hours when one text in twenty has one, 6 days when each has one,
  and longer where most lead to the same server.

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
  Five seconds for the first try and ten for the second (some shops let an
  unknown client wait for just over five), one megabyte and five redirects
  per try, every hop through the egress guard. A link without a preview is logged with its reason and
  its host (`no link preview`), never its path. That a page has none is
  remembered for half an hour, a card for a week. The preview is then the plain link: the address and its host
  (`site_name`), and the player of a YouTube or Spotify address, nothing else. It is the same
  whatever the reason, a refused address included.
- A preview says how far it is (`LinkPreview.state`), so that a client draws the link's card from the first
  frame, in the size it keeps: `PENDING` (nobody has looked yet), `NONE` (looked, and nothing to show; a
  later look may still find something) or `CARD`. The state is worked out when a text goes out
  (`link_preview::shown`) and is not stored. The size comes from the address alone: a card, or the frame of a player.
  Which address has a player is `embed::recognise` here and `siteCard` in
  `@tokuly/core/link-cards`; the cases of `packages/core/src/link-cards/embeds.json` hold the two
  to the same answers ([how it looks](../develop/ui.md#links-to-other-sites)).
- What a page has may be not known yet (`Looked::later`). That is no answer
  about the page and is not remembered as one; `Looked::again` tells whoever
  keeps the preview when to look again, and the job `media.text_link` queues
  itself for then.
  - The site [could not be asked](#sites-that-cannot-be-asked): two more looks,
    after 2 and then 30 minutes, or when the site is no longer left alone if
    that is later. A site that answers with `Retry-After` is not asked as a
    browser either. After the last look the link stays plain, and the next
    person who posts it asks again.
  - A limit of ours is used up: 30 requests a minute to one server from everyone
    together (nobody's site is to be flooded through us), or 30 links a minute
    in [one person's texts](#links-in-texts). The link waits for the next minute with a free
    place, which costs it no look; after 60 such waits each counts as a look.
- One caller at a time asks for an address, whichever process it is in; the
  others wait and take what it found.
- What each look finds, a later one's too, fills the card that is already there and moves nothing.
- What is read of a page, in this order: its Open Graph tags, its Twitter card
  tags, then `<title>`, `<meta name="description">` and `application-name`.
  Only when that leaves no title or no picture, the page's own
  [oEmbed](https://oembed.com/#section4) endpoint is asked: the first
  `<link rel="alternate" type="application/json+oembed">` in the page, else
  the `Link` header (RFC 8288) of that kind. Its `title`, `thumbnail_url` (with
  its size), `author_name` (as the description) and `provider_name` (as the
  site's name) fill what is missing; what the page said stays.
  - The address is a stranger's to write. It is asked under the page's own
    rules (the egress guard at every hop, the size limit, the server's
    allowance per minute), in what is left of the page's time, once
    per preview, and not when it is the page itself or this instance.
  - An endpoint that cannot be asked or does not answer with an oEmbed
    document leaves the gap. When the reason may pass, the preview is looked
    at again as above, and what was found is remembered for a minute; otherwise it stands without it. A later look that brings
    nothing leaves the preview that was found.
  - Never taken: `html` (which player is embedded is `embed::recognise`'s
    list), any other field, the XML form, and the registry of endpoints
    (`providers.json`).
- A YouTube or Spotify link has its endpoint asked without the page being
  fetched: the link alone says which one it is.
- Pictures and site icons never point at the other site, so viewing a preview
  tells that site nothing: every preview points them at
  `{TOKULY_PUBLIC_URL}{TOKULY_API_PATH_PREFIX}/media/link-image/{image|icon}/…`,
  and the API fetches them on the viewer's behalf. The route answers only URLs
  the server signed (HMAC under `TOKULY_SECRET`), fetches through
  `tokuly_core::egress`, serves only raster images (never SVG) re-encoded as
  small WebP, caches the result and bounds misses per client, per site and per
  process (`503` with `Retry-After` beyond that). That there is no picture is
  remembered for half an hour, but only when the site said so: one that
  [could not be asked](#sites-that-cannot-be-asked) gives a `504`.
- The card a page of this instance shows in other products (`og:image`,
  `apps/web/src/lib/page-card.ts`) takes its picture from
  `{TOKULY_PUBLIC_URL}{TOKULY_API_PATH_PREFIX}/media/card-image/{target}`,
  where `target` is the base64url address of a picture in this instance's
  public media: the stored one cropped to fill 1200 × 630, as a JPEG (white
  where it was transparent), the size and format the large crawlers read.
  `?width=&height=` asks for a smaller one: oEmbed's thumbnail, which has to
  fit the asker's `maxwidth` and `maxheight`.
  Any other address answers 404. Nothing is kept (a picture taken down is
  gone with the next request; caches may reuse it for an hour); the decode
  takes the link previews' slots and pixel limit, 60 a minute per address.
- A picture on this instance's media origin is not proxied; any other URL of
  this instance is dropped. Clients show a preview picture only when it is a
  proxy URL or one of this instance's `/media/` files.

### Pictures and videos of other servers

Posts and accounts from the fediverse carry their files as `…/media/remote/{image|icon|video|audio}/…` URLs
(`remote::proxy_url`): only signed ones are answered, everything is fetched through the egress guard and bounded per
client, per site and per process, and clients never load anything from the other server.

**They are assets, and are [screened](#screening) as such.** An address stands for a `media_assets` row without an
owner (`owner_id` is NULL, purpose `ASSET_PURPOSE_REMOTE`, which no client can upload for), linked by
`media_remote_files` and held by `media:remote:<asset>` with an open audience. So the hash list, the classifier and its
thresholds, holding, the case and the removal are those of an upload for a public note. What differs is that nobody
here is its owner: nobody is told, no domain gets an event about it, and the case names no account but shows the
file's address (`CaseUpload.remote_url`).

- **When.** `remote::take`, in the transaction that stores a post, asks for its pictures and videos; avatars, headers and
  emoji are asked for by the first look. An address is asked for once, whoever looks.
- **A picture** is re-encoded (at most 1200 pixels, 128 for an icon), stored, and served from there: what was looked at is
  what is shown.
- **A video** is not stored or transcoded. It is read once (at most 256 MB and 4 hours) for its poster and storyboard, which are
  what screening looks at, and is streamed from its server from then on, the viewer's byte range passed on, `nosniff`
  and a sandboxing CSP set, only while its first bytes are a video or audio container. Its file stays in the private
  bucket while a case about it is open, for the moderators, as long as there is room (below). A stream whose length is not that of the file looked at is
  refused and the video looked at again; one replaced by another of the same length is not noticed.
- **A recording** is streamed without a look: sound is not screened. What an address turned out to be is remembered for a
  day, that it is no recording for half an hour.

| The file | The address answers | A person sees |
|---|---|---|
| is fetched or waits for screening | waits up to 8 seconds, then `503` with `Retry-After` | the box of the picture or video with "being checked" and its description; it appears by itself |
| was looked at | the picture, the stream | it |
| is withheld until a moderator decided | `404`, not cached | its description, as for one that does not load; never why |
| was removed, is not there, is not a picture or video | `404` | the same |
| is on a server that [cannot be asked](#sites-that-cannot-be-asked) | `504` with `Retry-After`, not cached | the same, until it can: clients ask again every minute |

`HEAD` says at once how it stands with a file and asks the other server nothing; clients use it after a file failed to load
(`remoteFileQuery` of `@tokuly/core/media`). An avatar or emoji that waits is missing until the next time it is
drawn. A picture may stay in a browser's cache for an hour after it was withheld, a video for a day.

What came of an address is forgotten after a day (pictures, whose file goes too), 30 days (videos) or half an hour (failures),
and asked for again at the next look. It goes at once with what showed it: `remote::let_go`, in the transaction that deletes a
post or drops a file from it (its author, a moderator, the retention, nobody reading its author any more), that replaces an
account's avatar or header, or that removes or suspends the account. A file that something else shows too is asked for again there. What there is or was a case about is not forgotten: a removed file stays away, and one given back is not
judged twice, also when the same picture comes under another address, until what showed it is gone. A file whose case is still open
when its post goes stays as evidence, and its address stays closed until the decision. While `models` is down, new files of
other servers wait like public uploads; with screening off they are shown once fetched.

**What another server can take up here** has an end that does not depend on it, and no person is refused anything over it:

| | At most | Beyond it |
|---|---|---|
| Fetches from one site a minute | 120 pictures, 10 videos | later, without counting as a try |
| Fetched files that wait for screening | 200 | no more is fetched until fewer wait |
| Screening | one at a time, in a line of its own (`media.screen_remote`) | an upload waits behind one such file at most |
| Files kept | 50,000 | the oldest go early (`media.janitor`) and are asked for again |
| Videos kept for moderators | 10 GB | the case has the poster and the address, not the file |

How many posts of an account are taken at all is [federation's](federation-security.md) to bound.

Pictures of [link previews](#link-previews) do not go this way: they also stand in private chats, where a score opens no case.

### Sites that cannot be asked

A cached answer is what the other site said. When it could not be asked (not reached, no answer in time, a dropped
connection, 408, 425, 429, 5xx), nothing is known of the file, and nothing is remembered of it. What is remembered is
that asking again at once is of no use, in `tokuly_core::egress::pauses`: a minute, twice as long after each further
failure, at most an hour, longer when `Retry-After` asks for it (within the hour). It is the site that is left alone when
it was not reached or answers 429 or 503, and only the one address after any other failure, so that a file its server
stumbles over does not keep the others away. Any answer ends it. Pictures and videos of other servers, link
previews and their pictures, and the check of profile links share it.

## For other domains

- Attach and detach holders as above, in the transaction that stores or drops the reference, after `admit` where the
  content is or becomes open. Domains that hold an asset that cannot be shown yet (a short being published, a message
  whose attachment is still transcoding) consume `media.asset.playable`, `media.asset.ready` (an asset of one step has
  only this one) and `media.asset.failed` to move their state forward.
- `tokuly_media::create_asset_from_file` creates an asset from a server-made
  file (the shorts cover frame); `Media::process_now(asset_id)` and
  `Media::transcode_next()` run one job in place (tests and tools).
- `Media::ffmpeg()` is the server's ffmpeg (`tokuly_media::Ffmpeg`), the one way to run it: probes, frame
  grabs, stream copies, and `encode_cut` for a span that must be re-encoded (live clips). What a video is
  encoded with is decided in `process/encode.rs` and nowhere else: a domain that needs a video encoded asks
  for it there and never names an encoder or starts ffmpeg itself (`tools/ci/domain-boundaries.py` fails on it).
- `Media::join_videos(asset_ids, frame, key)` puts stored videos of any shape one after the other into one MP4 in the
  private bucket, for a domain that hands it to its owner (`tokuly_media::download_url`, an address that saves the file
  and runs out). Each is brought to one frame, rate and sound first, one at a time, so that memory does not grow with
  their number; ffmpeg's `concat` demuxer then reads them as one input, encoded once more, since pieces of different
  encoders share no parameter sets and cannot be copied behind each other. The domain removes the file.

## Events

Payload `tokuly_media::events::AssetEvent`
(`asset_id`, `owner_id`, `purpose`, `kind`, and `error` on failure); the
actor is the asset's owner.

Emitted:

- `media.asset.playable` — a short video can be shown; the rest of it follows. In the transaction that makes it so.
- `media.asset.ready` — everything of the asset is there, in the transaction that makes
  the asset ready. Ordered after `playable` (both are keyed by the asset).
- `media.asset.failed` — the upload was rejected or could not be processed;
  `error` is a reason such as `UNSUPPORTED_CONTENT`, `CORRUPT_MEDIA`,
  `NOT_A_VIDEO`, `NO_AUDIO`, `IMAGE_TOO_LARGE`, `ANIMATION_TOO_LARGE`,
  `VIDEO_TOO_LARGE`, `MEDIA_TOO_LONG`, `DAILY_TRANSCODE_LIMIT_EXCEEDED`,
  `SIZE_MISMATCH`, `CHECKSUM_MISMATCH` or `PROCESSING_FAILED`.
- `media.asset.flagged` — screening asks for a case: a match, or a score once the upload is used openly; payload
  `AssetFlagged` (the scores or the match, whether it is held). For admin only: it says what the owner is never told.
- `media.asset.deleted` — the owner, another domain or the janitor removed a
  completed asset. Not for uploads aborted before completion (unless something
  held them) nor for the bulk removal of a deleted account's unheld assets.
- `media.asset.put_away` — the files of an asset that still exists have left their public addresses: withdrawn, withheld,
  shown only until some time from now on, or [narrowed](#narrowed-assets) and at new ones. For whoever caches them; payload
  `AssetRef` (`asset_id`). It may come more than once, and also when nothing was public.

Consumed:

- `identity.user.deleted` (durable `media-user-deleted`) — the user's unheld
  assets are deleted at once; held ones stay until their holders detach and
  the janitor collects them.
- `admin.content.released`, `admin.content.removed` for `SUBJECT_TYPE_UPLOAD` (durable `media-holds`) — the
  decision about a flagged upload: shown again, or removed.
- `admin.content.restored`, `admin.content.expunged` (`media-holds`) — a takedown was reversed: its uploads are shown
  again, held by whoever held them; or it is final: they are deleted.

## Realtime

`MediaEvent.asset_updated` carries the whole `Asset` on every progress step
and state change: to the owner (all devices) in the owner's view, and to the
topic `asset:{asset_id}` in the public view (no file name, no URL of private
files). Anyone who knows the ID may subscribe, such as the recipient of a
message whose attachment is still processing. The topic hears nothing of an
upload that waits for its [screening](#screening) or is withheld: that is
pushed to the owner alone. `MediaService.WatchAsset` is the same for the
owner as a server stream.

## Notifications

None. The domains that own the content notify about it.

## Background work

- `media.process`, `media.transcode` and `media.unseal` are done by the media role (`tokuly media`), `media.screen`,
  `media.screen_remote` and `media.screen_backfill` by the models role (`tokuly models`); the worker does the rest.
- `media.process` — images, animations, voice messages and deferred file
  checks, with a concurrency setting.
- `media.transcode` — video, on the fair queue above; a short video takes two.
- `media.unseal` — decrypts a file of a secret talk that a report brought the key of, then checks and withdraws it.
- `media.remote_picture` (four at once) and `media.remote_video` (one at a time) — fetch a
  [file of another server](#pictures-and-videos-of-other-servers) and make what screening looks at; media role, apart
  from the uploads so that neither holds up the other. One that cannot be fetched now comes back a minute later.
- `media.process` and `media.transcode` are queued with the change that asks for them: the end of the upload, the end of the first step (or of its
  screening), a release. They claim the asset (`media_assets.heartbeat_at`), so a job too many does nothing; it comes
  back when the claim lapses (90 seconds without a sign of life), in case the process that has it died; one that is told to stop gives the claim back.
- Scratch sweep (every few minutes, media role) — removes the working files in `TOKULY_MEDIA_WORK_DIR` that a killed
  process left: those of assets without a heartbeat for ten minutes.
- `media.screen` — one asset's [screening](#screening), queued as its processing ends; `media.screen_remote` — the same for a file of another
  server, one at a time beside them; `media.screen_backfill` — a batch
  of older ones, which queues the next: its job says how far the backfill got.
- `media.screening` (every minute, worker) — queues again what waited too long and moves objects a stopped process left in
  the wrong bucket or at an old place. Every worker also exports the age of the oldest waiting upload once a minute
  (`tokuly.media.screening.waiting_age`).
- `media.withdraw_kept` — queued once by migration `0415`: goes over the holders, withdraws what is only kept and moves
  its files, four assets at a time, and queues the next page; its job says how far it got.
- `media.text_link` — the look at one text's link; `media.text_links` (every five minutes) and `media.text_links_before`
  (every minute until all is seen) queue and do [the rest](#links-in-texts).
- `media.janitor` (every five minutes, worker) — aborts stale uploads, removes
  unheld failed assets, deletes unheld ready assets (withdrawn ones at once), purges objects of deleted
  assets, re-queues assets whose process died and drops expired budget rows,
  link-preview cache rows, cached preview pictures and old files of other servers.

## Registrations

- Object layout. Private bucket (presigned access only):
  `originals/{asset_id}/…`, and `held/` with the renditions of held, withdrawn and timed assets. Public media bucket: `img/`, `anim/`, `video/`
  (HLS ladder, storyboard, preview, clip), `audio/`, `file/` under
  `{asset_id}/`, and `{asset_id}/{place}/` once it was [narrowed](#narrowed-assets); other domains
  write a few objects of their own (subtitles
  under `subtitles/<video_id>/`, official stamp art under `stamps/official/`)
  and announce their removal themselves.
- Browser uploads PUT straight to the private bucket, so it needs a CORS rule
  for the web origin(s): `PUT` (and `GET`/`HEAD`), the `Content-Type` header
  and `ExposeHeaders: ETag`. Presigned URLs are signed for
  `TOKULY_S3_PUBLIC_ENDPOINT`, which must be the host clients reach; the
  media bucket is served through the edge at `TOKULY_MEDIA_URL`, which lets every
  origin read it (`Access-Control-Allow-Origin: *`; a CDN or bucket of your own in its place has to do the same):
  the desktop studio and a second address of the server are other origins. Script reads the HLS
  playlists and segments, and the web's player asks for its files, subtitles
  and seek previews with `crossorigin="anonymous"` (no cookies).

### Caches and CDNs

Keys in the media bucket never change their content, but for the master playlist and what a remake replaces, but any can be
**removed**, and a removed object must stop being served at once, so nothing
is cached as immutable:

| File | `Cache-Control` | Why |
|---|---|---|
| `hls/master.m3u8` | `public, no-cache` | it gains rungs once, and changes with a remake. Kept, but asked about before every use (an `ETag`, a 304), so nobody starts a video with the one-rung list after the others are there. Its address changes only when the audience is narrowed |
| everything else: a rung's own playlist, segments, the MP4, sprites, pictures | `public, max-age=300, s-maxage=0, must-revalidate` | written once (a remake also replaces the MP4 and the preview, whole); five minutes in a browser, asked about by a CDN, so that a removal counts |

A player that fetched the short list goes on playing its rung and finds the others the next time it loads the video.

- `assets::delete` commits the deletion, then purges the objects (the janitor
  retries if the object store fails).
- The edge (`infra/caddy/Caddyfile`) serves `/media/*` with these headers and tags
  every object of an asset with `Cache-Tag` and `Surrogate-Key`
  `asset-<asset_id>`.

Uploads [with an end](#uploads-with-an-end) are under `/api/media/until/`, and playlists
[with subtitles](video.md#subtitles-in-the-playlist) under `/api/video/captioned/`, both `private`: no CDN may keep them,
so a rule that caches by file extension (`.m3u8`, `.vtt`) or ignores `Cache-Control` has to leave `/api/` out.

A CDN that honours these headers needs nothing else. One that caches
`/media/*` for longer, or pulls straight from the bucket, keeps serving
removed media and **must purge on deletion**: consume `media.asset.deleted`
and `media.asset.put_away` (deleted, and its files kept for a moderation case; or
narrowed to fewer people, and its files at new addresses, which have the same tag)
(JetStream subjects `evt.media.asset.…`, prefixed with
`TOKULY_NATS_PREFIX.` when set) with a durable consumer of its own, purge by
tag `asset-<asset_id>` or by the prefixes under the media URL, and
acknowledge only after the CDN confirmed (events arrive at least once;
purging twice is harmless).

## Settings

`TOKULY_MEDIA_*`: size limits by kind of upload, multipart thresholds, upload
and unattached lifetimes (`TOKULY_MEDIA_UNATTACHED_TTL_HOURS=0` switches
collection off), per-account quotas, job concurrency, per-account transcode
concurrency and daily minutes, the video encoder (`TOKULY_MEDIA_VIDEO_ENCODER`: `auto` or `cpu`), the GPU's
encode sessions and the VAAPI device, the best resolutions, quality and bitrate ceiling of videos, the x264
preset, AV1 and the videos that get it, the size and quality of photos, the longest long-form video, ffmpeg paths and scratch space, and where the cut-out runs
(`TOKULY_MEDIA_CUTOUT_DEVICE`: `gpu`, `cpu` or `off`), its ONNX Runtime library
and the directory of its weights. Screening has the same three (`TOKULY_MEDIA_SCREENING_DEVICE`: `auto`, `gpu`, `cpu` or
`off`, which switches all of it off) and its four thresholds, which the console can change. Defaults are in `tokuly.example.toml`.
