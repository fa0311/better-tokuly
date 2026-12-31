//! Assets as other domains use them. This is the whole contract between the
//! media domain and everything that attaches media; other domains never
//! touch the `media_*` tables themselves.
//!
//! # Using an upload
//!
//! A client uploads a file, gets an asset ID, and passes it to some other
//! RPC ("set my avatar", "send this message"). The receiving domain then:
//!
//! 1. **Resolves** the ID with [`require_playable`] (or [`require_image_json`],
//!    [`require_ready`] when it needs the MP4 of a video, or [`require`] when a
//!    still-processing asset is acceptable). That checks that the asset exists,
//!    belongs to the caller, was uploaded for an acceptable purpose and can be
//!    shown. It returns the [`AssetRow`], from which [`AssetRow::image`] and
//!    [`AssetRow::stored_attachment`] produce what is stored.
//! 2. **Has it admitted** to who will see it ([`Audience`]), last before its
//!    transaction: [`admit`], or [`admit_held_by`] when the audience of
//!    something that exists changes. For chosen people (a chat, friends) there
//!    is nothing to ask: `Shown::CHOSEN`.
//! 3. **Attaches** it, in the same transaction that stores the reference:
//!    `assets::attach(&mut *tx, asset_id, "chat:message:<id>", shown)`;
//!    [`set_shown`] when the audience changed, [`replace`] when it shows
//!    something else in its place (a new avatar).
//! 4. **Detaches** it when the reference goes away: [`detach`] when one
//!    reference is removed, [`detach_holder`] when the holding thing itself is
//!    deleted, [`withdraw`] when it is deleted and its row stays for a while,
//!    for reports. All three take the upload off its public address unless
//!    something else shows it ("Withdrawn assets" below).
//!
//! # Pictures are copied, videos are asked for
//!
//! What the database of a domain may repeat of an asset is what never changes
//! once the asset can be shown: its ID, its `Image` (for a video: the poster),
//! its length and size. A video goes on changing after that (renditions, the
//! MP4, the loudness; a new state nobody thought of), so its `VideoInfo` is
//! never stored outside this domain. Whoever shows videos asks for them once
//! per page: [`videos`] by ID, or [`refresh_attachments`] for stored
//! [`Attachment`]s. `tools/ci/domain-boundaries.py` checks it.
//!
//! # Holders: what keeps an asset alive
//!
//! A *holder* is a string naming the thing that uses an asset. The using
//! domain chooses it; the convention is `<domain>:<entity>:<id>`, e.g.
//! `identity:avatar:<user_id>`, `stamp:<stamp_id>`, `chat:message:<id>`. An
//! asset may have any number of holders (a forwarded photo), and a holder may
//! hold any number of assets (a note with four images).
//!
//! The rules that follow from it:
//!
//! - **Held assets cannot be deleted by their owner.** `DeleteAsset` and
//!   [`delete`] with an owner fail with `ASSET_IN_USE` while a holder
//!   exists. An avatar in use does not vanish because its uploader pruned
//!   their uploads.
//! - **Unheld assets are temporary.** A usable asset that has had no holder
//!   for `TOKULY_MEDIA_UNATTACHED_TTL_HOURS` (48 h by default) is deleted by
//!   the janitor, counted from when it became usable or from when its last
//!   holder let go of it. An upload that is never used cleans itself up; one
//!   whose message was deleted does not wait that long. **A domain that stores an asset's
//!   URLs without attaching it will find them dead two days later.**
//! - **Account deletion spares what is still held.** When a user is deleted
//!   their unheld assets go at once; held ones (art in a stamp pack that
//!   outlives its creator) stay until their holders detach.
//! - **A domain may delete regardless**: [`delete`] without an owner removes
//!   the asset whatever holds it (moderation takedowns). Holders learn of it
//!   through the `media.asset.deleted` event.
//!
//! # Held assets
//!
//! An upload that screening held (`crate::screening`) is withheld from everyone
//! but its owner and moderators: its objects leave the public bucket, so the
//! URLs a domain stored stop answering, and answer again once it is released.
//! Domains do nothing for it. An upload that was not READY before stays
//! PROCESSING while it is held (a known hash), and nothing new can use a held one: [`attach`]
//! refuses it with `ASSET_BEING_CHECKED`, whichever domain asks. What only
//! keeps the files, for a moderation case say, calls [`keep`].
//!
//! # Withdrawn assets
//!
//! What a person deleted is not to be fetched by somebody who kept its address,
//! also while a case or the domain itself keeps the files. So letting go of an
//! asset ([`detach`], [`detach_holder`], [`replace`]) says that its content is
//! over, and a domain that keeps deleted content for reports says the same with
//! [`withdraw`]: the holder only keeps the files from then on. Once no other
//! holder shows the asset it is withdrawn. (What is let go of and may be used
//! again, a picture taken out of a draft, is the exception, [`release`].)
//! Its objects are put away like those of a held one, it
//! is not there for anyone, its owner included, and [`attach`] answers
//! `ASSET_NOT_FOUND`. There is no way back. Evidence can still [`keep`] it, and
//! moderators of the case see it ([`view`]). When the last holder lets go it is
//! deleted within seconds, without the lifetime of an unused upload.
//!
//! The uploads of content that a moderator took down are gone for everyone in
//! the same way until the takedown ends, but that has a way back
//! ([`crate::takedown`]).
//!
//! [`attach`], [`detach`] and [`detach_holder`] take a connection, so
//! they join the caller's transaction: a reference and its hold are stored
//! or rolled back together. All three are idempotent.
//!
//! # Narrowed assets
//!
//! What everyone could see and only chosen people see from now on gets new
//! addresses, and the old ones stop answering. It follows from what the
//! holders say (`open`, by [`set_shown`], [`detach`] and the rest): a trigger sees that the last open
//! one is gone while a chosen one stays, so domains do nothing when they
//! narrow an audience (`crate::screening::placement` moves the objects). The
//! copies of addresses that they store are brought up to date for them, in the
//! columns they registered (`tokuly_core::copies`). Opening again changes nothing.
//!
//! # Uploads with an end
//!
//! Content that is shown until some time ([`attach_until`]) takes its uploads
//! with it at that moment, not when a job gets to it. While everything that
//! shows an asset has an end, its objects are put away too, and its stored
//! URLs answer nothing. Whoever shows it hands out addresses that end with the
//! content instead: [`refresh_attachments_until`], [`address_until`]
//! (`crate::timed`). They look at the clock and at the holders each time. What
//! else shows the asset without an end brings its objects back.
//!
//! What shows an asset to one person at a time and for moments
//! ([`attach_addressed`]) hands out such addresses too, each with the end of
//! that one view.
//!
//! # Private files
//!
//! Private files (chat files, subtitles) have no permanent URL: every row
//! returned by this module carries a freshly presigned download URL valid for
//! [`PRIVATE_URL_TTL`]. [`refresh_attachments`] renews those of stored
//! [`Attachment`]s as well.
use std::{collections::HashMap, time::Duration};

use bytes::Bytes;
use chrono::{DateTime, Utc};
use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::{
    common::Image,
    media::{Asset, AssetCheck, AssetKind, AssetPurpose, AssetStatus, Attachment, Rendition, VideoInfo},
};

pub use crate::gate::{Audience, Shown, admit, admit_held_by, admit_opened};
pub use crate::holders::{
    attach, attach_addressed, attach_until, detach, detach_holder, detach_holders, hand_in, hand_over, is_attached,
    keep, keep_shown_by, move_to, release, replace, set_shown, show_again, withdraw,
};
pub use crate::lifecycle::delete;
pub use crate::screening::{
    Evidence, Screening, authorship_of, cases_keeping, evidence, holders_of, known_handed_in, view,
};
pub use crate::timed::{address_image_until, address_until};
pub use crate::unseal::open_for_report;
use crate::{process::ladder::SEGMENT_SECONDS, store};

/// How long the presigned download URL of a private file stays valid.
pub const PRIVATE_URL_TTL: Duration = Duration::from_secs(3600);

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct AssetRow {
    pub id: Uuid,
    /// Whose it is; `None` for a file of another server (`crate::remote`), which is nobody's here.
    pub owner_id: Option<Uuid>,
    pub purpose: i32,
    pub kind: i32,
    pub status: i32,
    pub content_type: String,
    pub size_bytes: i64,
    pub file_name: String,
    pub sha256: String,
    pub original_key: String,
    pub multipart_id: Option<String>,
    pub part_size: i64,
    pub part_count: i32,
    pub progress: i32,
    pub error: String,
    /// Times a worker started on the step this asset is in.
    pub attempts: i32,
    /// The ladder its renditions were made by (`process::ladder::VERSION`).
    pub(crate) ladder_version: i32,
    /// Main rendition. For private files this is filled in on read with a
    /// presigned URL (the column itself stays empty).
    pub url: String,
    pub image: Option<serde_json::Value>,
    /// Read through [`AssetRow::video`] and [`videos`]: nobody stores it elsewhere.
    pub(crate) video: Option<serde_json::Value>,
    pub waveform: Option<Vec<u8>>,
    /// How many holders use the asset (see the module documentation).
    pub holder_count: i32,
    /// Withheld from everyone but its owner and moderators (`crate::screening`).
    pub held: bool,
    /// Its content is over, or was taken down (`crate::takedown`), and nobody is
    /// shown it, its owner included (module documentation).
    pub(crate) withdrawn: bool,
    /// Everything that shows it has an end (module documentation, "Uploads with an end").
    pub(crate) timed: bool,
    /// The segment all its addresses have ("Narrowed assets"); '' for none.
    pub(crate) place: String,
    /// The place it goes to, because it was narrowed.
    pub(crate) next_place: Option<String>,
    /// It was shown to everyone once, and only chosen people see it now.
    pub(crate) narrowed: bool,
    /// Its files are made and it is not let out yet: only its check is left.
    pub made: bool,
    /// Its score forbids open content (`crate::gate`), whether or not somebody tried.
    pub(crate) chosen_only: bool,
    pub attrs: serde_json::Value,
    pub created_at: DateTime<Utc>,
    pub ready_at: Option<DateTime<Utc>>,
}

macro_rules! asset_columns {
    ($results:literal) => {
        concat!(
            "id, owner_id, purpose, kind, status, content_type, size_bytes, file_name, sha256, original_key, multipart_id, \
             part_size, part_count, progress, error, attempts, ladder_version, ",
            $results,
            ", holder_count, held_at IS NOT NULL AS held, \
             (withdrawn_at IS NOT NULL OR taken_down_by IS NOT NULL) AS withdrawn, timed, place, next_place, \
             (next_place IS NOT NULL OR (place <> '' AND NOT EXISTS (SELECT 1 FROM media_asset_holders o \
                 WHERE o.asset_id = media_assets.id AND NOT o.keeps AND o.open IS NOT FALSE))) AS narrowed, \
             status = 2 AND processed_at IS NOT NULL AS made, \
             EXISTS (SELECT 1 FROM media_screenings s WHERE s.asset_id = media_assets.id AND ",
            $crate::gate::score_forbids!(),
            ") AS chosen_only, attrs, created_at, ready_at"
        )
    };
}

/// The columns of an [`AssetRow`]. An asset has no results until it is PLAYABLE or READY:
/// one whose results wait for screening shows none, to its owner either, so
/// that nothing copies the URLs of a picture nobody may see yet.
pub const ASSET_COLUMNS: &str = asset_columns!(
    "CASE WHEN status IN (3, 5) THEN url ELSE '' END AS url, CASE WHEN status IN (3, 5) THEN image END AS image, \
     CASE WHEN status IN (3, 5) THEN video END AS video, CASE WHEN status IN (3, 5) THEN waveform END AS waveform"
);

/// [`ASSET_COLUMNS`] with the results as stored, for screening and for moderators.
pub(crate) const STORED_COLUMNS: &str = asset_columns!("url, image, video, waveform");

impl AssetRow {
    /// Whether everything of the asset is there (the MP4 of a clip, all rungs).
    pub fn is_ready(&self) -> bool {
        self.status == AssetStatus::ASSET_STATUS_READY as i32
    }

    /// Whether the asset can be used and shown: READY, or a short video of
    /// which the first rendition is there and the rest is being made.
    pub fn is_playable(&self) -> bool {
        self.is_ready() || self.has_status(AssetStatus::ASSET_STATUS_PLAYABLE)
    }

    /// Whether its objects belong out of everyone's reach (`crate::screening::placement`).
    pub(crate) fn is_put_away(&self) -> bool {
        self.is_withheld() || self.timed
    }

    /// Whether it is there for nobody but its owner and moderators, or for nobody.
    pub(crate) fn is_withheld(&self) -> bool {
        self.held || self.withdrawn
    }

    /// Whether anything holds the asset (as of when the row was read).
    pub fn is_attached(&self) -> bool {
        self.holder_count > 0
    }

    pub fn has_status(&self, status: AssetStatus) -> bool {
        self.status == status as i32
    }

    pub fn has_kind(&self, kind: AssetKind) -> bool {
        self.kind == kind as i32
    }

    /// The purpose as an enum (`UNSPECIFIED` for values this build does not know).
    pub fn asset_purpose(&self) -> AssetPurpose {
        buffa::EnumValue::<AssetPurpose>::from(self.purpose)
            .as_known()
            .unwrap_or(AssetPurpose::ASSET_PURPOSE_UNSPECIFIED)
    }

    /// The kind as an enum (`UNSPECIFIED` for values this build does not know).
    pub fn asset_kind(&self) -> AssetKind {
        buffa::EnumValue::<AssetKind>::from(self.kind).as_known().unwrap_or(AssetKind::ASSET_KIND_UNSPECIFIED)
    }

    /// Whether the asset is a file served from the private bucket (through
    /// presigned URLs) rather than from the public media bucket.
    pub fn is_private_file(&self) -> bool {
        self.has_kind(AssetKind::ASSET_KIND_FILE) && !crate::recipe::publishes_files(self.asset_purpose())
    }

    /// Whether the asset is ciphertext that only the devices of a secret talk can open.
    pub fn is_sealed(&self) -> bool {
        crate::recipe::is_opaque(self.asset_purpose())
    }

    /// Whether the asset came with a report, for the moderation team alone ([`hand_in`]).
    pub fn is_evidence(&self) -> bool {
        crate::recipe::is_evidence(self.asset_purpose())
    }

    /// Whether the asset is not what the message it came from commits to ([`open_for_report`]).
    pub fn is_not_what_was_sent(&self) -> bool {
        self.has_status(AssetStatus::ASSET_STATUS_FAILED) && self.error == crate::unseal::NOT_WHAT_WAS_SENT
    }

    /// Whether the server produced the asset itself
    /// ([`crate::create_asset_from_file`]) rather than a client uploading it.
    pub fn is_server_made(&self) -> bool {
        self.attrs.get("server_made").and_then(serde_json::Value::as_bool).unwrap_or(false)
    }

    /// The longest video or audio the asset's purpose took when it was
    /// created, in seconds (see `recipe::max_duration_seconds`).
    pub fn max_duration_seconds(&self) -> i32 {
        self.attrs
            .get("max_duration_seconds")
            .and_then(serde_json::Value::as_i64)
            .map_or(0, |s| s.clamp(0, i64::from(i32::MAX)) as i32)
    }

    pub fn image(&self) -> Option<Image> {
        self.image.clone().and_then(|v| serde_json::from_value(v).ok())
    }

    pub fn video(&self) -> Option<VideoInfo> {
        self.video.clone().and_then(|v| serde_json::from_value(v).ok())
    }

    /// What its owner is told about the check of the upload (nobody else is).
    pub fn check(&self) -> AssetCheck {
        if self.held {
            AssetCheck::ASSET_CHECK_WITHHELD
        } else if self.made {
            AssetCheck::ASSET_CHECK_WAITING
        } else if self.chosen_only && self.is_playable() && crate::screening::waits(self.asset_purpose()) {
            AssetCheck::ASSET_CHECK_CHOSEN_PEOPLE_ONLY
        } else {
            AssetCheck::ASSET_CHECK_UNSPECIFIED
        }
    }

    /// Whether anyone but its owner may know of the asset now: once it can be
    /// shown, or from the start where it is shown without waiting for its
    /// check. A held one is not there for them, nor one that may not be shown
    /// openly and that nothing uses yet, nor location history to import, not
    /// even that it exists. One with an end is for what shows it to hand out,
    /// and so is one that was narrowed: its old addresses tell everyone its ID.
    pub(crate) fn is_shown_to_others(&self) -> bool {
        let purpose = self.asset_purpose();
        !self.is_put_away()
            && !self.narrowed
            // Of another server's file only the address in `crate::remote` is handed out.
            && self.owner_id.is_some()
            && (!self.chosen_only || self.is_attached())
            && purpose != AssetPurpose::ASSET_PURPOSE_LOCATION_IMPORT
            // Only the message says it to the two people of the talk.
            && !self.is_sealed()
            && !self.is_evidence()
            && (self.is_playable() || !crate::screening::waits(purpose))
    }

    /// The asset as its owner sees it.
    pub fn to_proto(&self) -> Asset {
        Asset {
            id: self.id.to_string(),
            owner_id: self.owner_id.map(|id| id.to_string()).unwrap_or_default(),
            purpose: self.purpose.into(),
            kind: self.kind.into(),
            status: self.status.into(),
            content_type: self.content_type.clone(),
            size_bytes: self.size_bytes,
            file_name: self.file_name.clone(),
            created_at: ts(self.created_at),
            progress: self.progress,
            error: self.error.clone(),
            url: self.url.clone(),
            image: self.image().into(),
            video: self.video().into(),
            waveform: self.waveform.clone().unwrap_or_default(),
            max_duration_seconds: self.max_duration_seconds(),
            check: self.check().into(),
            ..Default::default()
        }
    }

    /// The asset as anyone else sees it: no owner, no file name, and no URL
    /// when the file is private. Who uploaded a file is for the content
    /// around it to say (the sender of a message, the author of a note);
    /// where that content is anonymous, the file must not give its author
    /// away.
    pub fn to_public_proto(&self) -> Asset {
        let mut asset = self.to_proto();
        asset.owner_id.clear();
        asset.file_name.clear();
        asset.check = AssetCheck::ASSET_CHECK_UNSPECIFIED.into();
        if self.is_private_file() {
            asset.url.clear();
        }
        asset
    }

    /// The asset as what embeds it stores it (messages, notes, stories). Of a
    /// video that is only what never changes; the rest is asked for when it is
    /// shown ([`refresh_attachments`]).
    pub fn stored_attachment(&self) -> Attachment {
        let attachment = self.to_attachment();
        if !self.has_kind(AssetKind::ASSET_KIND_VIDEO) {
            return attachment;
        }
        Attachment { url: String::new(), video: None.into(), status: Default::default(), ..attachment }
    }

    /// The asset as an attachment as it is now, to be shown at once.
    pub fn to_attachment(&self) -> Attachment {
        Attachment {
            asset_id: self.id.to_string(),
            kind: self.kind.into(),
            url: self.url.clone(),
            content_type: self.content_type.clone(),
            size_bytes: self.size_bytes,
            file_name: self.file_name.clone(),
            image: self.image().into(),
            video: self.video().into(),
            waveform: self.waveform.clone().unwrap_or_default(),
            status: self.status.into(),
            ..Default::default()
        }
    }

    /// Gives a ready private file its temporary download URL. One that is withheld gets none, and
    /// neither does what is for the moderation team ([`Self::is_evidence`]).
    pub(crate) async fn sign_private_url(&mut self, core: &Core) -> AppResult<()> {
        self.sign_private_url_for(core, PRIVATE_URL_TTL).await
    }

    async fn sign_private_url_for(&mut self, core: &Core, valid: Duration) -> AppResult<()> {
        if self.is_ready() && self.is_private_file() && !self.is_withheld() && !self.is_evidence() {
            self.url = store::presigner(core)
                .presign_download(&self.original_key, &self.file_name, &self.content_type, valid)
                .await?;
        }
        Ok(())
    }
}

/// The row as stored, without a presigned URL, also of a withdrawn asset. `None` for deleted ones.
pub(crate) async fn load(core: &Core, asset_id: Uuid) -> AppResult<Option<AssetRow>> {
    let row = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE id = $1 AND deleted_at IS NULL"
    )))
    .bind(asset_id)
    .fetch_optional(&core.db)
    .await?;
    Ok(row)
}

pub async fn find(core: &Core, asset_id: Uuid) -> AppResult<Option<AssetRow>> {
    let Some(mut row) = load(core, asset_id).await?.filter(|row| !row.withdrawn) else { return Ok(None) };
    row.sign_private_url(core).await?;
    Ok(Some(row))
}

pub async fn find_many(core: &Core, asset_ids: &[Uuid]) -> AppResult<Vec<AssetRow>> {
    if asset_ids.is_empty() {
        return Ok(Vec::new());
    }
    let mut rows: Vec<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {ASSET_COLUMNS} FROM media_assets WHERE id = ANY($1) AND deleted_at IS NULL AND withdrawn_at IS NULL
           AND taken_down_by IS NULL"
    )))
    .bind(asset_ids)
    .fetch_all(&core.db)
    .await?;
    // Preserve the caller's order.
    rows.sort_by_key(|r| asset_ids.iter().position(|id| *id == r.id).unwrap_or(usize::MAX));
    for row in &mut rows {
        row.sign_private_url(core).await?;
    }
    Ok(rows)
}

/// What plays of each video in `asset_ids`, as it is now: for content that
/// shows videos, once per page. Those that cannot be played (yet) are left out.
pub async fn videos(core: &Core, asset_ids: &[Uuid]) -> AppResult<HashMap<Uuid, VideoInfo>> {
    if asset_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<(Uuid, serde_json::Value)> = sqlx::query_as(
        "SELECT id, video FROM media_assets
         WHERE id = ANY($1) AND status IN (3, 5) AND video IS NOT NULL AND deleted_at IS NULL AND withdrawn_at IS NULL
           AND taken_down_by IS NULL",
    )
    .bind(asset_ids)
    .fetch_all(&core.db)
    .await?;
    rows.into_iter()
        .map(|(id, video)| match serde_json::from_value(video) {
            Ok(video) => Ok((id, video)),
            Err(e) => Err(AppError::internal(anyhow::anyhow!("asset video decode: {e}"))),
        })
        .collect()
}

/// [`videos`] for a single one.
pub async fn video(core: &Core, asset_id: Uuid) -> AppResult<Option<VideoInfo>> {
    Ok(videos(core, &[asset_id]).await?.remove(&asset_id))
}

/// The renditions of a stored video that a short cut out of it is made from
/// ([`crate::Media::cut_source`]): the addresses of two playlists.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CutSource {
    pub video: String,
    /// The sound, which every rung shares; `None` for a silent video.
    pub audio: Option<String>,
}

impl CutSource {
    /// Where to have ffmpeg seek in these playlists so that it has decoded the
    /// frame at `position`: just before the start of its segment. Not every
    /// version of ffmpeg goes back to the keyframe before the place it is sent
    /// to in a playlist of fMP4 segments; some go on to the next one, and the
    /// picture between is missing.
    pub fn seek_before(position: f64) -> f64 {
        let segment = f64::from(SEGMENT_SECONDS);
        ((position / segment).floor() * segment - 0.02).max(0.0)
    }

    /// The best H.264 rung of `info` up to a short side of `max_short_side`;
    /// the smallest there is when all are larger.
    pub(crate) fn of(info: &VideoInfo, max_short_side: u32) -> Option<Self> {
        let short_side = |rung: &&Rendition| rung.width.min(rung.height);
        let rungs = || info.renditions.iter().filter(|r| r.codec == "h264" && !r.url.is_empty());
        let rung = rungs()
            .filter(|rung| short_side(rung) <= max_short_side as i32)
            .max_by_key(short_side)
            .or_else(|| rungs().min_by_key(short_side))?;
        let audio = info.renditions.iter().find(|r| r.codec == "aac" && !r.url.is_empty());
        Some(Self { video: rung.url.clone(), audio: audio.map(|r| r.url.clone()) })
    }
}

/// Resolves an asset a client wants to attach to something.
///
/// Fails unless the asset exists, belongs to `owner_id`, was uploaded for one
/// of `purposes`, and (when `must_be_playable`) can be shown
/// ([`AssetRow::is_playable`]). Whether it is withheld is for [`attach`] to
/// say, which knows what uses it already.
pub async fn require(
    core: &Core,
    asset_id: Uuid,
    owner_id: Uuid,
    purposes: &[AssetPurpose],
    must_be_playable: bool,
) -> AppResult<AssetRow> {
    let row = find(core, asset_id).await?.or_not_found("ASSET_NOT_FOUND", "asset not found")?;
    ensure!(row.owner_id == Some(owner_id), not_found, "ASSET_NOT_FOUND", "asset not found");
    ensure!(
        purposes.is_empty() || purposes.iter().any(|p| *p as i32 == row.purpose),
        invalid,
        "ASSET_WRONG_PURPOSE",
        "this upload cannot be used here"
    );
    if row.has_status(AssetStatus::ASSET_STATUS_FAILED) {
        bail!(precondition, "ASSET_FAILED", "the upload could not be processed");
    }
    if must_be_playable && !row.is_playable() {
        if row.held || row.made {
            return Err(crate::gate::being_checked());
        }
        bail!(precondition, "ASSET_NOT_READY", "the upload is still being processed");
    }
    Ok(row)
}

/// Shorthand for [`require`] with `must_be_playable = true`.
pub async fn require_playable(
    core: &Core,
    asset_id: Uuid,
    owner_id: Uuid,
    purposes: &[AssetPurpose],
) -> AppResult<AssetRow> {
    require(core, asset_id, owner_id, purposes, true).await
}

/// [`require_playable`] for what needs the whole asset: a file of its own that
/// is made last (the MP4 of a video). Everything but a short video is
/// complete as soon as it can be shown.
pub async fn require_ready(
    core: &Core,
    asset_id: Uuid,
    owner_id: Uuid,
    purposes: &[AssetPurpose],
) -> AppResult<AssetRow> {
    let row = require_playable(core, asset_id, owner_id, purposes).await?;
    ensure!(row.is_ready(), precondition, "ASSET_NOT_READY", "the upload is still being processed");
    Ok(row)
}

/// Resolves an image asset and returns its `Image` as stored JSON, ready to
/// be copied into another table's `jsonb` column. An animation qualifies
/// too: its `Image` is the still poster.
pub async fn require_image_json(
    core: &Core,
    asset_id: Uuid,
    owner_id: Uuid,
    purposes: &[AssetPurpose],
) -> AppResult<serde_json::Value> {
    let row = require_playable(core, asset_id, owner_id, purposes).await?;
    ensure!(
        row.has_kind(AssetKind::ASSET_KIND_IMAGE) || row.has_kind(AssetKind::ASSET_KIND_ANIMATION),
        invalid,
        "ASSET_NOT_IMAGE",
        "an image is required"
    );
    row.image.or_not_found("ASSET_NOT_READY", "the image has not been processed")
}

/// Parses an `Image` stored as proto JSON in a `jsonb` column.
pub fn image_from_json(value: Option<&serde_json::Value>) -> Option<Image> {
    value.and_then(|v| serde_json::from_value(v.clone()).ok())
}

/// Edge of the rendition [`preview_url`] picks.
const PREVIEW_EDGE: i32 = 1024;

/// The address of `image` where one address must do and it stands small: a
/// notification, a search result, a report. `Image.url` is the largest
/// rendition, for looking at full screen. `None` without a picture.
pub fn preview_url(image: &Image) -> Option<String> {
    let fitting = image.variants.iter().filter(|v| v.size >= PREVIEW_EDGE && !v.url.is_empty()).min_by_key(|v| v.size);
    Some(fitting.map_or(&image.url, |v| &v.url)).filter(|url| !url.is_empty()).cloned()
}

/// Brings stored attachments up to date: videos as they are now, and fresh
/// download URLs for private files. Call it once for all the attachments of a
/// response, read back from your own tables, before returning them; pictures
/// and voice messages (and what was deleted) are left untouched.
pub async fn refresh_attachments<'a>(
    core: &Core,
    attachments: impl IntoIterator<Item = &'a mut Attachment>,
) -> AppResult<()> {
    let attachments = attachments.into_iter().map(|attachment| (attachment, None)).collect();
    refresh_attachments_until(core, attachments).await
}

/// [`refresh_attachments`] for content with an end: each attachment with when
/// what shows it is over (as in [`attach_until`]; `None`: never). Every address in it, those of
/// pictures and voice messages too, stops answering then.
pub async fn refresh_attachments_until(
    core: &Core,
    attachments: Vec<(&mut Attachment, Option<DateTime<Utc>>)>,
) -> AppResult<()> {
    let mut changing: Vec<(Uuid, &mut Attachment, Option<DateTime<Utc>>)> = Vec::with_capacity(attachments.len());
    for (attachment, end) in attachments {
        if attachment.kind == AssetKind::ASSET_KIND_FILE || attachment.kind == AssetKind::ASSET_KIND_VIDEO {
            if let Ok(id) = Uuid::parse_str(&attachment.asset_id) {
                changing.push((id, attachment, end));
            }
        } else if let Some(end) = end {
            crate::timed::address_attachment(core, attachment, end);
        }
    }
    let mut ids: Vec<Uuid> = changing.iter().map(|(id, ..)| *id).collect();
    ids.sort_unstable();
    ids.dedup();
    let now: HashMap<Uuid, AssetRow> = find_many(core, &ids).await?.into_iter().map(|row| (row.id, row)).collect();
    for (id, attachment, end) in &mut changing {
        let row = now.get(id);
        match row {
            Some(row) if row.has_kind(AssetKind::ASSET_KIND_VIDEO) => **attachment = row.to_attachment(),
            Some(row) if row.is_private_file() => match end {
                None => attachment.url.clone_from(&row.url),
                Some(end) => {
                    let left = (*end - Utc::now()).to_std().unwrap_or_default().min(PRIVATE_URL_TTL);
                    let mut row = row.clone();
                    row.url.clear();
                    // The storage counts whole seconds, and takes no zero.
                    if left.as_secs() > 0 {
                        row.sign_private_url_for(core, Duration::from_secs(left.as_secs())).await?;
                    }
                    attachment.url = row.url;
                }
            },
            _ => {}
        }
        if let Some(end) = end {
            crate::timed::address_attachment(core, attachment, *end);
        }
    }
    Ok(())
}

/// Moves of files that requests of this process wait for at once. Each has a
/// database connection to itself while the storage copies, and the pool is everybody's.
static SETTLING: tokio::sync::Semaphore = tokio::sync::Semaphore::const_new(3);

/// How long a request waits for its files; a long video is thousands of objects.
const SETTLE_LIMIT: Duration = Duration::from_secs(5);

/// What [`settle_files`] can say about the files it was asked for. Whatever it is not done with, a
/// worker finishes, by the event of the hold.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[must_use = "public addresses of files that are not in place answer nothing yet"]
pub enum Settled {
    /// All of them are where they belong.
    InPlace,
    /// It takes longer than a request waits.
    Moving,
    /// The move of one at least failed. The others were tried all the same.
    Failed,
}

/// Has the files of `asset_ids` be where they belong now: call it after the
/// commit that attached without an end what was only shown until one
/// ([`attach_until`]), before its public addresses are handed out. They are there when
/// this says [`Settled::InPlace`]; it waits a few seconds for that.
pub async fn settle_files(core: &Core, asset_ids: &[Uuid]) -> Settled {
    if asset_ids.is_empty() {
        return Settled::InPlace;
    }
    let mut failed = false;
    let settle = async {
        let _turn = SETTLING.acquire().await;
        for asset_id in asset_ids {
            if let Err(error) = crate::screening::placement::place_now(core, *asset_id).await {
                tracing::warn!(%asset_id, %error, "the files of an upload are moved a little later");
                failed = true;
            }
        }
    };
    let in_time = tokio::time::timeout(SETTLE_LIMIT, settle).await.is_ok();
    if !in_time {
        tracing::info!(?asset_ids, "the files of an upload take long to move; a worker finishes it");
    }
    match (failed, in_time) {
        (true, _) => Settled::Failed,
        (false, true) => Settled::InPlace,
        (false, false) => Settled::Moving,
    }
}

/// The uploaded bytes of an asset, for domains that parse small uploads
/// themselves (e.g. subtitle files). Refuses anything larger than `max_bytes`.
pub async fn read_original(core: &Core, row: &AssetRow, max_bytes: i64) -> AppResult<Bytes> {
    ensure!(row.size_bytes <= max_bytes, invalid, "FILE_TOO_LARGE", "the file is too large to read");
    core.storage.get(Bucket::Private, &row.original_key).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_cut_is_made_from_the_best_rung_it_can_use() {
        let rendition = |name: &str, width, height, codec: &str| Rendition {
            name: name.into(),
            width,
            height,
            codec: codec.into(),
            url: format!("/{name}"),
            ..Default::default()
        };
        let mut info = VideoInfo {
            renditions: vec![
                rendition("2160p-av1", 2160, 3840, "av1"),
                rendition("2160p", 2160, 3840, "h264"),
                rendition("1080p", 1080, 1920, "h264"),
                rendition("240p", 240, 426, "h264"),
                rendition("audio", 0, 0, "aac"),
            ],
            ..Default::default()
        };
        let cut = |info: &VideoInfo, up_to| CutSource::of(info, up_to).map(|cut| (cut.video, cut.audio));
        let sound = Some("/audio".to_owned());
        assert_eq!(cut(&info, 1080), Some(("/1080p".into(), sound.clone())));
        assert_eq!(cut(&info, 2160), Some(("/2160p".into(), sound.clone())));
        assert_eq!(cut(&info, 144), Some(("/240p".into(), sound)));
        info.renditions.truncate(3);
        assert_eq!(cut(&info, 720), Some(("/1080p".into(), None)), "a silent video");
        info.renditions.truncate(1);
        assert_eq!(cut(&info, 1080), None);
        assert_eq!([0.0, 3.9, 4.0, 9.5].map(CutSource::seek_before), [0.0, 0.0, 3.98, 7.98]);
    }

    #[test]
    fn a_preview_is_the_smallest_rendition_that_covers_it() {
        let variant =
            |size: i32| tokuly_proto::common::ImageVariant { size, url: format!("/{size}.webp"), ..Default::default() };
        let image = |sizes: &[i32]| Image {
            url: "/full.webp".into(),
            variants: sizes.iter().map(|size| variant(*size)).collect(),
            ..Default::default()
        };
        assert_eq!(preview_url(&image(&[3072, 2048, 1024, 512])).as_deref(), Some("/1024.webp"));
        assert_eq!(preview_url(&image(&[800, 512])).as_deref(), Some("/full.webp"));
        assert_eq!(preview_url(&Image::default()), None);
    }
}
