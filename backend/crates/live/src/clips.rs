//! Clips: short cuts (0.1-60 s) of a stream on air or of a video.
//!
//! A clip is cut in the background (`live.clip` job): from the recording
//! segments for a stream on air, from the video's processed renditions
//! otherwise. The cut copies the stream when it starts on a keyframe and
//! re-encodes when it does not. The result is stored as a media asset of
//! the owner of the channel it was cut from; when the media domain has processed it
//! (`media.asset.playable`) the clip is READY.
//!
//! A clip has no visibility of its own: whoever may watch its source may
//! watch the clip. A clip of a stream on air is linked to the stream; once
//! the stream has its archive video the clip is linked to that too and
//! follows the video from then on.
//!
//! # For other domains
//!
//! The shorts domain makes shorts from clips: [`find`] resolves a clip by
//! UUID or short ID, and [`ClipRow`] names its upload (`asset_id`, a READY
//! video asset once `status` is READY). The upload belongs to the owner of
//! the channel the clip was cut from (`owner_id`), not to whoever cut it:
//! the cutter gets a clip, not a file of someone else's broadcast among
//! their own uploads to reuse as they like. Whether a short may be made
//! from a clip is for the shorts domain to decide with [`source_of`].
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use tokuly_core::{
    events as core_events,
    ids::Ref,
    jobs::{self, EnqueueOptions, Turns},
    outbound,
    prelude::*,
    subject::Seen,
};
use tokuly_media::assets;
use tokuly_media::ffmpeg::{self, Args};
use tokuly_media::internal_media_url;
use tokuly_proto::{
    common::{ChannelSummary, Image, SubjectType, UserSummary},
    live::{Clip, ClipStatus, live_event::Event},
    media::AssetPurpose,
};
use tokuly_social::{
    graph::ContentAudience,
    lock_copies::{Hold, Standing},
};
use tokuly_video::{
    access::Viewer,
    channels,
    videos::{self, VideoRow},
};
use unicode_segmentation::UnicodeSegmentation as _;

use crate::{
    Live, access,
    events::{CLIP_DELETED, CLIP_READY, ClipEvent, ClipJob, CutClip},
    lifecycle, recordings, search,
    streams::{self, AssetRemoval, StreamRow, Tx},
};

pub const MAX_TITLE: usize = 64;
pub const MIN_SECONDS: f64 = 0.1;
pub const MAX_SECONDS: f64 = 60.0;

pub const PROCESSING: i32 = ClipStatus::CLIP_STATUS_PROCESSING as i32;
pub const READY: i32 = ClipStatus::CLIP_STATUS_READY as i32;
pub const FAILED: i32 = ClipStatus::CLIP_STATUS_FAILED as i32;

/// A cut that starts within this many seconds of a keyframe is copied
/// from that keyframe instead of being re-encoded.
const KEYFRAME_TOLERANCE: f64 = 0.1;
/// Clips brought in line with their owner's account per transaction.
const CLIPS_PER_BATCH: i64 = 100;
const CUT_TIMEOUT: Duration = Duration::from_secs(600);

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct ClipRow {
    pub id: Uuid,
    pub short_id: String,
    /// Who cut it.
    pub creator_id: Uuid,
    /// The channel it was cut from, and that channel's owner (whose upload
    /// `asset_id` is).
    pub channel_id: Uuid,
    pub owner_id: Uuid,
    /// The source: a stream, a video, or both once a stream has its archive.
    pub stream_id: Option<Uuid>,
    pub video_id: Option<Uuid>,
    pub title: String,
    /// Start in the source (the stream's media timeline, or seconds into
    /// the video) and length.
    pub start_seconds: f64,
    pub duration_seconds: f64,
    /// `tokuly.live.v1.ClipStatus`.
    pub status: i32,
    pub error: String,
    /// The clip's upload once it is cut.
    pub asset_id: Option<Uuid>,
    /// `tokuly.common.v1.Image` as proto JSON.
    pub thumbnail: Option<serde_json::Value>,
    pub like_count: i64,
    /// The creator's own mark (or a moderator's), beside the source's.
    pub adults_only: bool,
    pub created_at: Time,
    pub updated_at: Time,
}

macro_rules! clip_columns {
    () => {
        "c.id, c.short_id, c.creator_id, c.channel_id, c.owner_id, c.stream_id, c.video_id, c.title, c.start_seconds, \
         c.duration_seconds, c.status, c.error, c.asset_id, c.thumbnail, c.like_count, c.adults_only, c.created_at, \
         c.updated_at"
    };
}
pub(crate) use clip_columns;

impl ClipRow {
    pub fn is_ready(&self) -> bool {
        self.status == READY
    }

    /// Whether the channel's owner cut it from their own channel: such a
    /// clip is the channel's, and does not name its creator to others.
    pub fn is_channel_clip(&self) -> bool {
        self.creator_id == self.owner_id
    }

    /// Whether `viewer` is told who cut the clip: everyone is, except that
    /// one the channel's owner cut from their own channel
    /// ([`Self::is_channel_clip`]) speaks as the channel.
    pub fn names_creator_to(&self, viewer: &Viewer) -> bool {
        !self.is_channel_clip() || viewer.is(self.creator_id)
    }

    /// Path of the clip page in the web app.
    pub fn path(&self) -> String {
        tokuly_core::pages::CLIP.path(&self.short_id)
    }

    pub fn thumbnail(&self) -> Option<Image> {
        assets::image_from_json(self.thumbnail.as_ref())
    }

    pub fn thumbnail_url(&self) -> Option<String> {
        self.thumbnail().map(|image| image.url).filter(|url| !url.is_empty())
    }

    fn event(&self, taken_down: bool) -> ClipEvent {
        ClipEvent {
            clip_id: self.id,
            short_id: self.short_id.clone(),
            creator_id: self.creator_id,
            channel_id: self.channel_id,
            stream_id: self.stream_id,
            video_id: self.video_id,
            asset_id: self.asset_id,
            owner_id: Some(self.owner_id),
            taken_down,
        }
    }
}

pub(crate) fn not_found() -> AppError {
    AppError::not_found("CLIP_NOT_FOUND", "clip not found")
}

/// Holder under which a clip keeps its upload alive.
pub fn holder(clip_id: Uuid) -> String {
    format!("live:clip:{clip_id}")
}

/// Who sees a clip whose source everyone may watch, or not.
fn viewers_of(public: bool) -> assets::Audience {
    if public { assets::Audience::OPEN } else { assets::Audience::CHOSEN }
}

/// A clip title: 1 to 64 characters.
pub fn validate_title(input: &str) -> AppResult<String> {
    let title = input.split_whitespace().collect::<Vec<_>>().join(" ");
    ensure!(
        (1..=MAX_TITLE).contains(&title.graphemes(true).count()) && !title.chars().any(char::is_control),
        invalid,
        "CLIP_TITLE_INVALID",
        "a clip title is 1 to {MAX_TITLE} characters"
    );
    Ok(title)
}

/// A clip range: starts at or after 0 and is 0.1 to 60 seconds long.
pub fn validate_range(start_seconds: f64, duration_seconds: f64) -> AppResult<()> {
    ensure!(
        start_seconds.is_finite() && start_seconds >= 0.0 && (MIN_SECONDS..=MAX_SECONDS).contains(&duration_seconds),
        invalid,
        "CLIP_RANGE_INVALID",
        "a clip is {MIN_SECONDS} to {MAX_SECONDS} seconds long"
    );
    Ok(())
}

// ───────────────────────────── lookups ─────────────────────────────

/// A clip by UUID or short ID, whatever its state. Callers decide who may
/// see it (its source's visibility: [`source_of`]).
pub async fn find(core: &Core, reference: &Ref) -> AppResult<Option<ClipRow>> {
    Ok(match reference {
        Ref::Id(id) => {
            sqlx::query_as(concat!("SELECT ", clip_columns!(), " FROM live_clips c WHERE c.id = $1"))
                .bind(id)
                .fetch_optional(&core.db)
                .await?
        }
        Ref::Short(short_id) => {
            sqlx::query_as(concat!("SELECT ", clip_columns!(), " FROM live_clips c WHERE c.short_id = $1"))
                .bind(short_id)
                .fetch_optional(&core.db)
                .await?
        }
    })
}

pub async fn find_by_id(core: &Core, clip_id: Uuid) -> AppResult<Option<ClipRow>> {
    find(core, &Ref::Id(clip_id)).await
}

/// A clip by what clients send as `clip_id`.
pub async fn find_ref(core: &Core, reference: &str) -> AppResult<Option<ClipRow>> {
    match Ref::parse(reference.trim()) {
        Ok(reference) => find(core, &reference).await,
        Err(_) => Ok(None),
    }
}

async fn find_by_asset(core: &Core, asset_id: Uuid) -> AppResult<Option<ClipRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", clip_columns!(), " FROM live_clips c WHERE c.asset_id = $1"))
        .bind(asset_id)
        .fetch_optional(&core.db)
        .await?)
}

/// What a clip was cut from, as far as it still exists.
#[derive(Debug, Clone)]
pub struct Source {
    pub title: String,
    pub visibility: i32,
    /// Short IDs for links.
    pub stream_short_id: Option<String>,
    pub video_short_id: Option<String>,
    /// Whether the viewer may watch the source (and with it the clip).
    pub watchable: bool,
    /// Whether the viewer finds the source without having been given its link.
    pub listed: bool,
    /// Whether everyone may find it by what is stored. Says nothing about today
    /// (`watchable` does), nor is it what a search document is written from
    /// ([`public_among_in`] is).
    pub public: bool,
    /// Who owns the source, and whether it is for adults only.
    pub owner_id: Uuid,
    pub adults_only: bool,
    /// Whom it reaches besides its owner by what is stored; nobody while it is
    /// not published or its owner is suspended.
    pub audience: ContentAudience,
}

impl Source {
    /// Whether the marks for adults only, the source's and `clip`'s own, let
    /// `viewer` play it. The owner of the source always may play that, and so
    /// may whoever cut the clip a mark of their own.
    fn plays_for(&self, viewer: &Viewer, clip: &ClipRow) -> bool {
        viewer.may_see_marked(self.owner_id, self.adults_only)
            && (viewer.is(self.owner_id) || viewer.may_see_marked(clip.creator_id, clip.adults_only))
    }
}

/// Looks up the sources of clips for one viewer, remembering what it already
/// resolved. For several clips start with [`Sources::of_all`], which reads the
/// sources and asks about their owners once for all of them.
#[derive(Default)]
pub struct Sources {
    videos: HashMap<Uuid, Option<VideoRow>>,
    streams: HashMap<Uuid, Option<StreamRow>>,
    /// Whether an owner is locked right now (`tokuly_video::access::locked_among`).
    locked: HashMap<Uuid, bool>,
}

impl Sources {
    /// The sources of `clips`, read at once.
    async fn of_all(core: &Core, viewer: &Viewer, clips: &[ClipRow]) -> AppResult<Self> {
        let distinct = |ids: Vec<Uuid>| ids.into_iter().collect::<HashSet<_>>().into_iter().collect::<Vec<_>>();
        let video_ids = distinct(clips.iter().filter_map(|clip| clip.video_id).collect());
        let stream_ids = distinct(clips.iter().filter_map(|clip| clip.stream_id).collect());
        let (mut videos, mut streams) =
            tokio::try_join!(videos::find_many(core, &video_ids), streams::find_many(core, &stream_ids))?;
        let asked: HashSet<Uuid> = videos
            .values()
            .map(VideoRow::lock_facts)
            .chain(streams.values().map(StreamRow::lock_facts))
            .filter(|(owner, open, locked)| viewer.reaches_as_anyone(*owner, *open, *locked))
            .map(|(owner, ..)| owner)
            .collect();
        let locked = tokuly_video::access::locked_among(core, asked.iter().copied()).await?;
        Ok(Self {
            videos: video_ids.into_iter().map(|id| (id, videos.remove(&id))).collect(),
            streams: stream_ids.into_iter().map(|id| (id, streams.remove(&id))).collect(),
            locked: asked.into_iter().map(|owner| (owner, locked.contains(&owner))).collect(),
        })
    }

    /// `Viewer::reaches_now`, asking about each owner once.
    async fn reaches_now(
        &mut self,
        core: &Core,
        viewer: &Viewer,
        (owner, open, locked): (Uuid, bool, bool),
    ) -> AppResult<bool> {
        if !viewer.reaches_as_anyone(owner, open, locked) {
            return Ok(true);
        }
        Ok(!match self.locked.get(&owner) {
            Some(locked) => *locked,
            None => {
                let locked = tokuly_video::access::is_locked_now(core, owner).await?;
                self.locked.insert(owner, locked);
                locked
            }
        })
    }

    async fn video(&mut self, core: &Core, video_id: Uuid) -> AppResult<Option<VideoRow>> {
        if let std::collections::hash_map::Entry::Vacant(e) = self.videos.entry(video_id) {
            e.insert(videos::find_by_id(core, video_id).await?);
        }
        Ok(self.videos.get(&video_id).cloned().flatten())
    }

    async fn stream(&mut self, core: &Core, stream_id: Uuid) -> AppResult<Option<StreamRow>> {
        if let std::collections::hash_map::Entry::Vacant(e) = self.streams.entry(stream_id) {
            e.insert(streams::find_by_id(core, stream_id).await?);
        }
        Ok(self.streams.get(&stream_id).cloned().flatten())
    }

    /// The source of `clip` as `viewer` sees it; `None` when it is gone.
    /// The video decides once there is one, the stream before that.
    pub async fn of(&mut self, core: &Core, viewer: &Viewer, clip: &ClipRow) -> AppResult<Option<Source>> {
        let stream = match clip.stream_id {
            Some(stream_id) => self.stream(core, stream_id).await?,
            None => None,
        };
        if let Some(video_id) = clip.video_id {
            let Some(video) = self.video(core, video_id).await? else { return Ok(None) };
            return Ok(Some(Source {
                title: video.title.clone(),
                visibility: tokuly_video::access::shown_visibility(video.visibility, viewer.is(video.owner_id)),
                stream_short_id: stream.map(|stream| stream.short_id),
                video_short_id: Some(video.short_id.clone()),
                watchable: viewer.can_watch(&video.facts())
                    && self.reaches_now(core, viewer, video.lock_facts()).await?,
                listed: viewer.sees_listed(&video.facts()),
                public: video.is_public(),
                owner_id: video.owner_id,
                adults_only: video.adults_only,
                audience: if video.is_published() && !video.suspended {
                    video.effective_audience()
                } else {
                    ContentAudience::Private
                },
            }));
        }
        let Some(stream) = stream else { return Ok(None) };
        Ok(Some(Source {
            title: stream.title.clone(),
            visibility: tokuly_video::access::shown_visibility(stream.visibility, viewer.is(stream.owner_id)),
            watchable: access::can_watch(viewer, &stream.facts())
                && self.reaches_now(core, viewer, stream.lock_facts()).await?,
            listed: access::sees_listed(viewer, &stream.facts()),
            public: stream.visibility == access::PUBLIC && !stream.suspended && !stream.owner_locked,
            owner_id: stream.owner_id,
            adults_only: stream.adults_only,
            audience: if stream.suspended { ContentAudience::Private } else { stream.audience(stream.owner_locked) },
            stream_short_id: Some(stream.short_id),
            video_short_id: None,
        }))
    }
}

/// Of `clips`, those everyone may find: their source is public, and so is the
/// account of its owner (`owner`, whom `tx` holds). What a search document is
/// written from. The clips are locked by `tx`, so of two that write one's
/// document the later reads the later source.
pub(crate) async fn public_among_in(tx: &mut Tx<'_>, owner: Standing, clips: &[ClipRow]) -> AppResult<HashSet<Uuid>> {
    if owner.locked || owner.suspended {
        return Ok(HashSet::new());
    }
    // The account was asked: the copies on the rows may be behind it.
    let video_ids: Vec<Uuid> = clips.iter().filter_map(|clip| clip.video_id).collect();
    let stream_ids: Vec<Uuid> =
        clips.iter().filter(|clip| clip.video_id.is_none()).filter_map(|clip| clip.stream_id).collect();
    let videos = videos::find_many_in(tx, &video_ids).await?;
    let streams = streams::find_many_in(tx, &stream_ids).await?;
    Ok(clips
        .iter()
        .filter(|clip| match (clip.video_id, clip.stream_id) {
            (Some(video_id), _) => {
                videos.get(&video_id).is_some_and(|video| video.is_published() && video.visibility == access::PUBLIC)
            }
            (None, Some(stream_id)) => {
                streams.get(&stream_id).is_some_and(|stream| stream.visibility == access::PUBLIC)
            }
            (None, None) => false,
        })
        .map(|clip| clip.id)
        .collect())
}

/// Locks these clips for `tx`, by ID like everybody who locks several.
async fn lock_many_in(tx: &mut Tx<'_>, clip_ids: &[Uuid]) -> AppResult<Vec<ClipRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        clip_columns!(),
        " FROM live_clips c WHERE c.id = ANY($1) ORDER BY c.id FOR UPDATE"
    ))
    .bind(clip_ids)
    .fetch_all(&mut **tx)
    .await?)
}

/// Brings who `clips` are shown to, their search documents and what is kept of
/// their owner's account in line with their sources and with `owner`. `tx`
/// holds the owner and has locked the clips. One that is not READY is closed
/// here, never opened: its upload may still be waiting for its check.
async fn settle_in(tx: &mut Tx<'_>, owner: Standing, mut clips: Vec<ClipRow>) -> AppResult<()> {
    let public = public_among_in(tx, owner, &clips).await?;
    let ids: Vec<Uuid> = clips.iter().map(|clip| clip.id).collect();
    sqlx::query("UPDATE live_clips SET owner_locked = $2, suspended = $3 WHERE id = ANY($1)")
        .bind(ids)
        .bind(owner.locked)
        .bind(owner.suspended)
        .execute(&mut **tx)
        .await?;
    // The order in which assets are locked everywhere.
    clips.sort_unstable_by_key(|clip| clip.asset_id);
    for clip in &clips {
        let public = public.contains(&clip.id);
        if clip.is_ready() || !public {
            assets::set_shown(tx, &holder(clip.id), assets::Shown::as_admitted(viewers_of(public))).await?;
        }
        if clip.is_ready() {
            search::sync_clip(tx, clip, public).await?;
        }
    }
    Ok(())
}

/// The source of one clip as `viewer` sees it.
pub async fn source_of(core: &Core, viewer: &Viewer, clip: &ClipRow) -> AppResult<Option<Source>> {
    Sources::default().of(core, viewer, clip).await
}

/// Whether `viewer` may see `clip` given its source: its creator and the
/// owner of the channel it was cut from always may (they manage it), its
/// media aside ([`Source::plays_for`]).
fn visible(viewer: &Viewer, clip: &ClipRow, source: &Source) -> bool {
    viewer.is(clip.creator_id)
        || viewer.is(clip.owner_id)
        || (source.watchable && !viewer.hides(clip.creator_id) && source.plays_for(viewer, clip))
}

async fn find_many(core: &Core, clip_ids: &[Uuid]) -> AppResult<Vec<ClipRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", clip_columns!(), " FROM live_clips c WHERE c.id = ANY($1)"))
        .bind(clip_ids)
        .fetch_all(&core.db)
        .await?)
}

/// Of `clip_ids`, the clips `viewer` may open right now.
pub async fn open_among(core: &Core, viewer: &Viewer, clip_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let rows = find_many(core, clip_ids).await?;
    let mut sources = Sources::of_all(core, viewer, &rows).await?;
    let mut open = HashSet::new();
    for row in rows.iter().filter(|row| row.is_ready() || viewer.is(row.creator_id)) {
        if sources.of(core, viewer, row).await?.is_some_and(|source| visible(viewer, row, &source)) {
            open.insert(row.id);
        }
    }
    Ok(open)
}

/// Of `clip_ids`, the clips that are there for `viewer` right now, each with
/// whoever cut it: those they may open whose source they find too, for a clip
/// of an unlisted video would give it away. Whoever cut it, and the owner of
/// the footage, find it whatever became of the source.
pub(crate) async fn seen_among(core: &Core, viewer: &Viewer, clip_ids: &[Uuid]) -> AppResult<Seen> {
    let rows = find_many(core, clip_ids).await?;
    let mut sources = Sources::of_all(core, viewer, &rows).await?;
    let mut seen = Seen::new();
    for row in rows.iter().filter(|row| row.is_ready() || viewer.is(row.creator_id)) {
        let theirs = viewer.is(row.creator_id) || viewer.is(row.owner_id);
        if sources
            .of(core, viewer, row)
            .await?
            .is_some_and(|source| visible(viewer, row, &source) && (theirs || source.listed))
        {
            seen.insert(row.id, row.creator_id);
        }
    }
    Ok(seen)
}

/// Clips as `viewer` may see them, in order: clips whose source is gone or
/// not theirs to watch are left out, and so are clips that are not READY
/// unless they are the viewer's own. A clip plays for whoever may play its
/// source: from a source for adults only `playback` is withheld from the
/// clip's creator too, if they are none ([`Source::plays_for`]).
pub async fn to_protos(core: &Core, viewer: &Viewer, rows: &[ClipRow]) -> AppResult<Vec<Clip>> {
    let mut sources = Sources::of_all(core, viewer, rows).await?;
    let mut shown: Vec<(&ClipRow, Source, bool)> = Vec::new();
    for row in rows {
        let Some(source) = sources.of(core, viewer, row).await? else { continue };
        if !(visible(viewer, row, &source) && (row.is_ready() || viewer.is(row.creator_id))) {
            continue;
        }
        let plays = row.is_ready() && source.plays_for(viewer, row);
        shown.push((row, source, plays));
    }
    let mut creator_ids: Vec<Uuid> = shown.iter().map(|(row, _, _)| row.creator_id).collect();
    creator_ids.sort_unstable();
    creator_ids.dedup();
    let creators: HashMap<Uuid, UserSummary> = tokuly_identity::summaries(core, &creator_ids).await?;
    let mut channel_ids: Vec<Uuid> = shown.iter().map(|(row, _, _)| row.channel_id).collect();
    channel_ids.sort_unstable();
    channel_ids.dedup();
    let channels: HashMap<Uuid, ChannelSummary> = channels::summaries(core, &channel_ids).await?;
    let played: Vec<Uuid> =
        shown.iter().filter(|(_, _, plays)| *plays).filter_map(|(row, _, _)| row.asset_id).collect();
    let videos = assets::videos(core, &played).await?;
    Ok(shown
        .into_iter()
        .map(|(row, source, plays)| Clip {
            id: row.id.to_string(),
            short_id: row.short_id.clone(),
            title: row.title.clone(),
            creator: row
                .names_creator_to(viewer)
                .then(|| tokuly_identity::users::pick(&creators, row.creator_id))
                .into(),
            channel: channels.get(&row.channel_id).cloned().into(),
            stream_id: source.stream_short_id.unwrap_or_default(),
            video_id: source.video_short_id.unwrap_or_default(),
            source_title: source.title,
            start_seconds: row.start_seconds,
            duration_seconds: row.duration_seconds,
            status: row.status.into(),
            playback: row.asset_id.filter(|_| plays).and_then(|id| videos.get(&id).cloned()).into(),
            adults_only: row.adults_only || source.adults_only,
            thumbnail: row.thumbnail().into(),
            visibility: source.visibility.into(),
            like_count: row.like_count,
            created_at: ts(row.created_at),
            can_delete: viewer.is(row.creator_id) || viewer.is(row.owner_id),
            // What posting it as a short takes; that is the creator's alone.
            asset_id: row
                .asset_id
                .filter(|_| plays && viewer.is(row.creator_id))
                .map(|id| id.to_string())
                .unwrap_or_default(),
            ..Default::default()
        })
        .collect())
}

/// Of `played` (a clip and the media something posted from it plays: a
/// short), the media `viewer` may not play today: the clip or its source is
/// for adults only ([`Source::plays_for`]), or the clip is gone (what
/// was posted from it goes with it, `live.clip.deleted`; until that has
/// happened nobody plays footage whose source can no longer be asked). A
/// clip that plays other media withholds nothing.
pub async fn withheld_media(core: &Core, viewer: &Viewer, played: &[(Uuid, Uuid)]) -> AppResult<HashSet<Uuid>> {
    let clip_ids: Vec<Uuid> = played.iter().map(|(clip_id, _)| *clip_id).collect();
    let rows = find_many(core, &clip_ids).await?;
    let mut sources = Sources::of_all(core, viewer, &rows).await?;
    let mut withheld: HashSet<Uuid> = played
        .iter()
        .filter(|(clip_id, _)| !rows.iter().any(|row| row.id == *clip_id))
        .map(|(_, asset_id)| *asset_id)
        .collect();
    for row in &rows {
        let Some(asset_id) = row.asset_id.filter(|asset_id| played.contains(&(row.id, *asset_id))) else { continue };
        // The clips of a source that is gone are about to go.
        if !sources.of(core, viewer, row).await?.is_some_and(|source| source.plays_for(viewer, row)) {
            withheld.insert(asset_id);
        }
    }
    Ok(withheld)
}

/// Of `clip_ids`, the clips something posted from them must not show to
/// `viewer` right now, because the clip's source does not reach them: it was
/// made private or narrowed since, its owner is locked
/// (`tokuly_video::access::is_locked_now`),
/// suspended or in a block with the viewer, or it is gone. `viewer` is loaded
/// (`Viewer::load`). Whoever cut the clip keeps it, as they keep the clip
/// itself ([`visible`]).
///
/// What the channel's owner posts from their own channel's clip
/// ([`ClipRow::is_channel_clip`]) has the audience they gave it, whatever the
/// source's is: it is their footage. It follows whether they are locked.
pub async fn closed_to(core: &Core, viewer: &Viewer, clip_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let mut rows = find_many(core, clip_ids).await?;
    rows.retain(|row| !viewer.is(row.creator_id));
    let mut sources = Sources::of_all(core, viewer, &rows).await?;
    let mut closed = HashSet::new();
    for row in &rows {
        let reached = if row.is_channel_clip() {
            sources.reaches_now(core, viewer, (row.owner_id, true, false)).await?
        } else {
            sources.of(core, viewer, row).await?.is_some_and(|source| source.watchable)
        };
        if !reached {
            closed.insert(row.id);
        }
    }
    Ok(closed)
}

/// The clips cut from this source: a video, a stream, or (`SUBJECT_TYPE_USER`)
/// any footage of that account's.
pub async fn cut_from(core: &Core, source_type: SubjectType, source_id: Uuid) -> AppResult<Vec<Uuid>> {
    let query = match source_type {
        SubjectType::SUBJECT_TYPE_VIDEO => "SELECT id FROM live_clips WHERE video_id = $1",
        SubjectType::SUBJECT_TYPE_LIVE_STREAM => "SELECT id FROM live_clips WHERE stream_id = $1",
        SubjectType::SUBJECT_TYPE_USER => "SELECT id FROM live_clips WHERE owner_id = $1",
        _ => return Ok(Vec::new()),
    };
    Ok(sqlx::query_scalar(query).bind(source_id).fetch_all(&core.db).await?)
}

/// Whom something posted from a clip reaches ([`reach_in`]).
#[derive(Debug, Clone)]
pub struct ClipReach {
    /// The source's owner, and how their account is.
    pub owner_id: Uuid,
    pub owner: Standing,
    /// What the source's row says of that account: until a pass has rewritten
    /// it, [`closed_to`] goes by it.
    pub copy: Standing,
    /// The audience the source has.
    pub audience: ContentAudience,
    /// Whoever cut the clip: it reaches them whatever became of the source.
    pub creator_id: Uuid,
    /// Only adults: it or its source is marked so.
    pub adults_only: bool,
}

/// [`closed_to`] and [`withheld_media`] the other way round, for telling
/// people about something posted from a clip: the audience of its source and how
/// its owner's account is, in `tx` and by the source's row (both decide,
/// `graph::reached_among_in`). `tx` holds the owner from here on
/// ([`streams::hold_owner`]), so call it before `tx` locks any row or upload; it
/// may hold owners in other domains. `None` once the clip or its source is gone.
///
/// What the channel's owner cut from their own channel has the audience they
/// choose for it, whatever the source's row says.
pub async fn reach_in(tx: &mut Tx<'_>, clip_id: Uuid) -> AppResult<Option<ClipReach>> {
    // The owner of a clip's source never changes; everything else is read under the hold.
    let owner_id: Option<Uuid> = sqlx::query_scalar("SELECT owner_id FROM live_clips WHERE id = $1")
        .bind(clip_id)
        .fetch_optional(&mut **tx)
        .await?;
    let Some(owner_id) = owner_id else { return Ok(None) };
    let owner = streams::hold_owner(tx, owner_id, Hold::Row).await?;
    let clip: Option<ClipRow> =
        sqlx::query_as(concat!("SELECT ", clip_columns!(), " FROM live_clips c WHERE c.id = $1"))
            .bind(clip_id)
            .fetch_optional(&mut **tx)
            .await?;
    let Some(clip) = clip else { return Ok(None) };
    // The video decides once there is one, the stream before that.
    let (audience, copy, adults_only) = if let Some(video_id) = clip.video_id {
        let Some(video) = videos::find_many_in(tx, &[video_id]).await?.remove(&video_id) else { return Ok(None) };
        let audience = if video.is_published() { video.audience(false) } else { ContentAudience::Private };
        (audience, video.owner_copy(), video.adults_only)
    } else if let Some(stream_id) = clip.stream_id {
        let Some(stream) = streams::find_many_in(tx, &[stream_id]).await?.remove(&stream_id) else { return Ok(None) };
        (stream.audience(false), stream.owner_copy(), stream.adults_only)
    } else {
        return Ok(None);
    };
    let (audience, copy) =
        if clip.is_channel_clip() { (ContentAudience::Public, Standing::default()) } else { (audience, copy) };
    Ok(Some(ClipReach {
        owner_id,
        owner,
        copy,
        audience,
        creator_id: clip.creator_id,
        adults_only: clip.adults_only || adults_only,
    }))
}

/// One clip as `viewer` sees it (`CLIP_NOT_FOUND` when they may not).
pub async fn to_proto(core: &Core, viewer: &Viewer, row: &ClipRow) -> AppResult<Clip> {
    to_protos(core, viewer, std::slice::from_ref(row)).await?.pop().ok_or_else(not_found)
}

/// Whether only a mark for adults only keeps `clip` from `viewer`.
pub(crate) async fn kept_by_age(core: &Core, viewer: &Viewer, clip: &ClipRow) -> AppResult<bool> {
    Ok(!viewer.adult && open_among(core, &viewer.of_age(), &[clip.id]).await?.contains(&clip.id))
}

/// Which clips a listing is about.
#[derive(Debug, Clone, Copy)]
pub enum Filter {
    Stream(Uuid),
    Video(Uuid),
    Channel(Uuid),
    /// The clips someone cut. Those they cut from their own channel
    /// ([`ClipRow::is_channel_clip`]) only with `with_channel_clips` (the
    /// creator asking): to everyone else they are the channel's, and listing
    /// them by person would name the channel's owner.
    Creator {
        id: Uuid,
        with_channel_clips: bool,
    },
}

/// Clips matching `filter` before `before`, newest first.
pub async fn list(core: &Core, filter: Filter, before: Option<Uuid>, limit: i64) -> AppResult<Vec<ClipRow>> {
    let (column, id, channel_clips) = match filter {
        Filter::Stream(id) => ("c.stream_id", id, true),
        Filter::Video(id) => ("c.video_id", id, true),
        Filter::Channel(id) => ("c.channel_id", id, true),
        Filter::Creator { id, with_channel_clips } => ("c.creator_id", id, with_channel_clips),
    };
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {} FROM live_clips c WHERE {column} = $1 AND ($2::uuid IS NULL OR c.id < $2)
           AND ($4 OR c.creator_id <> c.owner_id)
         ORDER BY c.id DESC LIMIT $3",
        clip_columns!()
    )))
    .bind(id)
    .bind(before)
    .bind(limit)
    .bind(channel_clips)
    .fetch_all(&core.db)
    .await?)
}

// ───────────────────────────── create / delete ─────────────────────────────

/// What a new clip is cut from.
pub enum NewSource {
    /// A stream on air: cut from its recording.
    Stream(StreamRow),
    /// A video (optionally the archive of `stream`).
    Video { video: VideoRow, stream_id: Option<Uuid> },
}

/// Deletes a clip inside `tx`. Returns the upload to remove once the
/// transaction committed (`force`: remove it whatever else holds it).
pub async fn delete_in(
    tx: &mut Tx<'_>,
    clip: &ClipRow,
    actor: Option<Uuid>,
    force: bool,
) -> AppResult<Option<AssetRemoval>> {
    assets::detach_holder(tx, &holder(clip.id)).await?;
    sqlx::query("DELETE FROM live_clips WHERE id = $1").bind(clip.id).execute(&mut **tx).await?;
    outbound::unindex(&mut **tx, "clip", clip.id).await?;
    core_events::emit(&mut **tx, CLIP_DELETED, Key::of("clip", clip.id), actor, &clip.event(force)).await?;
    outbound::subject_deleted(&mut **tx, SubjectType::SUBJECT_TYPE_CLIP, clip.id).await?;
    Ok(clip
        .asset_id
        .map(|asset_id| AssetRemoval { asset_id, owner_id: if force { None } else { Some(clip.owner_id) } }))
}

/// A path as an ffmpeg argument.
fn path_arg(path: &std::path::Path) -> String {
    path.to_string_lossy().into_owned()
}

/// What ffmpeg reads to cut a clip, and where the cut starts in it.
struct CutInput {
    /// One input, or the picture and then the sound.
    inputs: Vec<Vec<String>>,
    position: f64,
    /// Where the inputs are read from, at or before `position`; what is before it is decoded and left out.
    seek: f64,
    /// A single file that can be probed for keyframes, and copied from one on.
    probe: Option<String>,
}

/// Whether a clip is still to be cut from the recording of this stream.
pub(crate) async fn waiting_for_recording(core: &Core, stream_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM live_clips
                        WHERE stream_id = $1 AND video_id IS NULL AND asset_id IS NULL AND status = $2)",
    )
    .bind(stream_id)
    .bind(PROCESSING)
    .fetch_one(&core.db)
    .await?)
}

impl Live {
    /// Creates a clip (PROCESSING) and queues its cut.
    pub async fn start_clip(
        &self,
        creator_id: Uuid,
        source: NewSource,
        title: &str,
        start_seconds: f64,
        duration_seconds: f64,
        adults_only: bool,
    ) -> AppResult<ClipRow> {
        let core = &self.core;
        let title = validate_title(title)?;
        validate_range(start_seconds, duration_seconds)?;
        let out_of_range = || AppError::invalid("CLIP_RANGE_INVALID", "the clip lies outside what can be cut");
        // A clip is a copy that outlives the moment: only what anyone with
        // the link may watch can be clipped. Friends-only and private
        // streams and videos stay with their audience, and so do those of
        // an owner who is locked right now.
        let (source_visibility, source_owner) = match &source {
            NewSource::Stream(stream) => (stream.visibility, stream.owner_id),
            NewSource::Video { video, .. } => (video.visibility, video.owner_id),
        };
        let not_public = || {
            AppError::precondition(
                "CLIP_SOURCE_NOT_PUBLIC",
                "friends-only and private streams and videos cannot be clipped",
            )
        };
        let source_locked = tokuly_video::access::is_locked_now(core, source_owner).await?;
        if !access::open_to_everyone(source_visibility, source_locked) {
            return Err(not_public());
        }
        let (channel_id, owner_id, stream_id, video_id) = match &source {
            NewSource::Stream(stream) => {
                ensure!(
                    stream.is_live(),
                    precondition,
                    "CLIP_SOURCE_NOT_READY",
                    "this stream cannot be clipped right now"
                );
                ensure!(
                    stream.dvr_enabled,
                    precondition,
                    "DVR_DISABLED",
                    "the streamer turned rewinding off, so the stream cannot be clipped"
                );
                let position = lifecycle::offset_ms_now(&core.db, stream.id).await? as f64 / 1000.0;
                // Half a second of slack for a player slightly ahead of us.
                let end = start_seconds + duration_seconds;
                if end > position + 0.5 || start_seconds < position - self.cfg.dvr_window_seconds as f64 {
                    return Err(out_of_range());
                }
                (stream.channel_id, stream.owner_id, Some(stream.id), None)
            }
            NewSource::Video { video, stream_id } => {
                ensure!(video.is_ready(), precondition, "CLIP_SOURCE_NOT_READY", "this video is still being processed");
                if start_seconds + duration_seconds > video.duration_seconds + 0.05 {
                    return Err(out_of_range());
                }
                (video.channel_id, video.owner_id, *stream_id, Some(video.id))
            }
        };
        core.cache.rate_limit(&format!("live-clip:{creator_id}"), 20, Duration::from_secs(600)).await?;

        let clip_id = new_id();
        let mut tx = core.db.begin().await?;
        // Asked again where nobody can lock the account in between.
        let owner = streams::hold_owner(&mut tx, owner_id, Hold::Row).await?;
        if owner.locked || owner.suspended {
            return Err(not_public());
        }
        sqlx::query(
            "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, stream_id, video_id, title, start_seconds,
                                     duration_seconds, adults_only)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)",
        )
        .bind(clip_id)
        .bind(tokuly_core::ids::new_short_id())
        .bind(creator_id)
        .bind(channel_id)
        .bind(owner_id)
        .bind(stream_id)
        .bind(video_id)
        .bind(&title)
        .bind(start_seconds)
        .bind(duration_seconds)
        .bind(adults_only)
        .execute(&mut *tx)
        .await?;
        jobs::enqueue(&mut tx, CutClip, &ClipJob { clip_id }, EnqueueOptions::default()).await?;
        tx.commit().await?;
        find_by_id(core, clip_id).await?.ok_or_else(not_found)
    }

    /// Handles one `live.clip` job: cuts the clip and stores it as an
    /// asset. A clip that cannot be cut becomes FAILED (the job is not
    /// retried: the creator sees the failure and can cut again).
    pub async fn cut_clip(&self, job: ClipJob) -> AppResult<()> {
        let core = &self.core;
        let Some(clip) = find_by_id(core, job.clip_id).await? else { return Ok(()) };
        if clip.status != PROCESSING || clip.asset_id.is_some() {
            return Ok(());
        }
        match self.produce_clip(&clip).await {
            Ok(asset_id) => self.sync_clip_asset(asset_id).await,
            Err(error) => {
                tracing::warn!(clip_id = %clip.id, %error, "cutting a clip failed");
                self.fail_clip(&clip, &error.to_string()).await
            }
        }
    }

    async fn fail_clip(&self, clip: &ClipRow, error: &str) -> AppResult<()> {
        let message: String = error.chars().take(300).collect();
        let failed: Option<ClipRow> = sqlx::query_as(concat!(
            "UPDATE live_clips c SET status = 3, error = $2 WHERE c.id = $1 AND c.status = 1 RETURNING ",
            clip_columns!()
        ))
        .bind(clip.id)
        .bind(message)
        .fetch_optional(&self.core.db)
        .await?;
        if let Some(failed) = failed {
            self.push_clip(&failed).await;
        }
        Ok(())
    }

    /// Marks clips that have been PROCESSING for too long as FAILED.
    pub(crate) async fn fail_stuck_clips(&self, minutes: i32) -> AppResult<u64> {
        let stuck: Vec<ClipRow> = sqlx::query_as(concat!(
            "SELECT ",
            clip_columns!(),
            " FROM live_clips c WHERE c.status = 1 AND c.created_at < now() - make_interval(mins => $1)"
        ))
        .bind(minutes)
        .fetch_all(&self.core.db)
        .await?;
        let mut turns = Turns::new("failing a clip that is stuck");
        for clip in &stuck {
            turns.took(clip.id, self.fail_clip(clip, "the clip could not be produced in time").await);
        }
        turns.end().map(|()| stuck.len() as u64)
    }

    async fn push_clip(&self, clip: &ClipRow) {
        let viewer = Viewer { user_id: Some(clip.creator_id), ..Default::default() };
        match to_proto(&self.core, &viewer, clip).await {
            Ok(proto) => self.push_to_user(clip.creator_id, Event::ClipUpdated(Box::new(proto))).await,
            Err(error) => tracing::warn!(clip_id = %clip.id, %error, "could not push a clip update"),
        }
    }

    /// Where the clip's material comes from.
    async fn cut_input(&self, clip: &ClipRow, work: &std::path::Path) -> AppResult<CutInput> {
        let core = &self.core;
        let gone = || AppError::precondition("CLIP_SOURCE_NOT_READY", "the clip's source is no longer available");
        if let Some(video_id) = clip.video_id {
            let video = videos::find_by_id(core, video_id).await?.ok_or_else(gone)?;
            let asset = assets::find(core, video.asset_id).await?.ok_or_else(gone)?;
            let info = asset.video().ok_or_else(gone)?;
            let Some(source) = self.media.cut_source(&info) else {
                bail!(precondition, "CLIP_SOURCE_NOT_READY", "the video has no playable rendition");
            };
            return Ok(CutInput {
                inputs: [Some(source.video), source.audio]
                    .into_iter()
                    .flatten()
                    .map(|url| vec!["-i".to_owned(), internal_media_url(core, &url)])
                    .collect(),
                position: clip.start_seconds,
                seek: assets::CutSource::seek_before(clip.start_seconds),
                // Never copied: ffmpeg does not start a copy of an HLS stream at the frame it is sought to.
                probe: None,
            });
        }
        let stream = match clip.stream_id {
            Some(stream_id) => streams::find_by_id(core, stream_id).await?.ok_or_else(gone)?,
            None => return Err(gone()),
        };
        let from = lifecycle::time_at_offset(core, &stream, clip.start_seconds).await?.ok_or_else(gone)?;
        // The end of the cut must have reached the disk.
        let settle = (from + chrono::Duration::milliseconds((clip.duration_seconds * 1000.0) as i64 + 2500) - now())
            .num_milliseconds();
        if settle > 0 {
            tokio::time::sleep(Duration::from_millis(settle.min(10_000) as u64)).await;
        }
        let segments = recordings::segments(&self.cfg, &stream.short_id).await;
        let index = segments.iter().rposition(|segment| segment.start <= from).ok_or_else(gone)?;
        let position = (from - segments[index].start).num_milliseconds() as f64 / 1000.0;
        match segments.get(index + 1) {
            // The cut may run into the next segment: read both as one.
            Some(next) => {
                let list = work.join("segments.txt");
                let lines = [
                    "ffconcat version 1.0".to_owned(),
                    ffmpeg::concat_entry(&segments[index].path),
                    ffmpeg::concat_entry(&next.path),
                ];
                tokio::fs::write(&list, lines.join("\n") + "\n")
                    .await
                    .map_err(|e| AppError::internal(anyhow::anyhow!("cannot write the segment list: {e}")))?;
                let args =
                    ["-f", "concat", "-safe", "0", "-i", &path_arg(&list)].iter().map(|s| (*s).to_owned()).collect();
                Ok(CutInput { inputs: vec![args], position, seek: position, probe: None })
            }
            None => {
                let file = path_arg(&segments[index].path);
                let inputs = vec![vec!["-i".to_owned(), file.clone()]];
                Ok(CutInput { inputs, position, seek: position, probe: Some(file) })
            }
        }
    }

    /// Cuts the clip and stores it as an asset of the channel's owner.
    /// Returns the asset's ID.
    async fn produce_clip(&self, clip: &ClipRow) -> AppResult<Uuid> {
        let core = &self.core;
        let work = tempfile::tempdir()
            .map_err(|e| AppError::internal(anyhow::anyhow!("cannot create a work directory: {e}")))?;
        let input = self.cut_input(clip, work.path()).await?;
        let out = work.path().join("clip.mp4");
        let keyframe = match &input.probe {
            Some(probe) => {
                self.media.ffmpeg().keyframe_at(probe, input.position, KEYFRAME_TOLERANCE).await.unwrap_or(None)
            }
            None => None,
        };
        let from = keyframe.unwrap_or(input.seek);
        let mut cut = input.inputs.into_iter().fold(Args::new(), |args, input| {
            // From the start there is nothing to seek, and ffmpeg reads nothing at all of a playlist of one
            // segment (a video of a few seconds) that it is sent to the start of.
            let args = if from > 0.0 { args.arg("-ss").arg(format!("{from:.3}")) } else { args };
            args.args(input)
        });
        if input.position > input.seek {
            cut = cut.arg("-ss").arg(format!("{:.3}", input.position - input.seek));
        }
        let cut = cut.arg("-t").arg(format!("{:.3}", clip.duration_seconds));
        match keyframe {
            // The cut starts on a keyframe: copy the stream as it is.
            Some(_) => {
                let copy = cut.args(["-c", "copy", "-avoid_negative_ts", "make_zero", "-movflags", "+faststart"]);
                self.media.ffmpeg().run_plain(copy.arg(&out), CUT_TIMEOUT).await?;
            }
            None => self.media.ffmpeg().encode_cut(cut, "", &out, CUT_TIMEOUT).await?,
        }

        let asset = tokuly_media::create_asset_from_file(
            core,
            // The channel's owner, not the cutter: see the module documentation.
            clip.owner_id,
            AssetPurpose::ASSET_PURPOSE_SHORT,
            &out,
            &format!("clip-{}.mp4", clip.short_id),
        )
        .await?;
        // A clip is for whoever may watch its source.
        let source = source_of(core, &Viewer::default(), clip).await?;
        let admitted = assets::admit(core, &[asset.id], viewers_of(source.is_some_and(|s| s.public))).await?;
        let mut tx = core.db.begin().await?;
        let owner = streams::hold_owner(&mut tx, clip.owner_id, Hold::Row).await?;
        let stored =
            sqlx::query("UPDATE live_clips SET asset_id = $2 WHERE id = $1 AND status = 1 AND asset_id IS NULL")
                .bind(clip.id)
                .bind(asset.id)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                == 1;
        if stored {
            // Closed since, or opened only since: then it is shown once it is READY.
            let public = public_among_in(&mut tx, owner, std::slice::from_ref(clip)).await?;
            let shown = if public.contains(&clip.id) { admitted } else { assets::Shown::CHOSEN };
            assets::attach(&mut *tx, asset.id, &holder(clip.id), shown).await?;
            tx.commit().await?;
        } else {
            // The clip was deleted (or failed) while it was being cut.
            drop(tx);
            assets::delete(core, asset.id, None).await?;
        }
        Ok(asset.id)
    }

    /// Brings a clip in line with its upload: READY once the upload can
    /// be played, FAILED when it could not be. Called for `media.asset.*`
    /// events and after a cut.
    pub async fn sync_clip_asset(&self, asset_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let Some(clip) = find_by_asset(core, asset_id).await? else { return Ok(()) };
        if clip.status != PROCESSING {
            return Ok(());
        }
        let Some(asset) = assets::find(core, asset_id).await? else {
            return self.fail_clip(&clip, "the clip's upload was deleted").await;
        };
        if asset.has_status(tokuly_proto::media::AssetStatus::ASSET_STATUS_FAILED) {
            return self.fail_clip(&clip, "the clip could not be processed").await;
        }
        if !asset.is_playable() {
            return Ok(());
        }
        self.admit_opened(std::slice::from_ref(&clip)).await?;
        let mut tx = core.db.begin().await?;
        let owner = streams::hold_owner(&mut tx, clip.owner_id, Hold::Row).await?;
        // Only one caller makes a clip READY (and announces it).
        let ready: Option<ClipRow> = sqlx::query_as(concat!(
            "UPDATE live_clips c SET status = 2, error = '', thumbnail = $2 WHERE c.id = $1 AND c.status = 1 RETURNING ",
            clip_columns!()
        ))
        .bind(clip.id)
        .bind(&asset.image)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(ready) = ready else { return Ok(()) };
        core_events::emit(&mut *tx, CLIP_READY, Key::of("clip", ready.id), Some(ready.creator_id), &ready.event(false))
            .await?;
        settle_in(&mut tx, owner, vec![ready.clone()]).await?;
        tx.commit().await?;
        self.push_clip(&ready).await;
        Ok(())
    }

    /// Passes the media gate for those of `clips` everyone may see by what is
    /// stored: before the transaction that shows them ([`settle_in`]), which
    /// asks again whether they are.
    async fn admit_opened(&self, clips: &[ClipRow]) -> AppResult<()> {
        let core = &self.core;
        if clips.is_empty() {
            return Ok(());
        }
        let mut sources = Sources::of_all(core, &Viewer::anonymous(), clips).await?;
        for clip in clips {
            if sources.of(core, &Viewer::anonymous(), clip).await?.is_some_and(|source| source.public) {
                assets::admit_opened(core, &holder(clip.id), viewers_of(true)).await?;
            }
        }
        Ok(())
    }

    /// Applies whether `owner_id` is locked or suspended to the clips cut from
    /// their channels, whoever cut them: who their media is shown to and their
    /// search documents, in batches, as [`tokuly_social::lock_copies`] describes.
    /// Idempotent; returns how many clips changed.
    pub(crate) async fn sync_clips_of(&self, owner_id: Uuid) -> AppResult<u64> {
        let core = &self.core;
        let mut changed = 0;
        loop {
            // Its turn first: whoever writes a clip holds the owner while they do,
            // so each clip is there to be found or read the account as it is now.
            let mut tx = core.db.begin().await?;
            let owner = streams::hold_owner(&mut tx, owner_id, Hold::Pass).await?;
            tx.commit().await?;
            let behind: Vec<ClipRow> = sqlx::query_as(concat!(
                "SELECT ",
                clip_columns!(),
                " FROM live_clips c WHERE c.owner_id = $1 AND (c.owner_locked <> $2 OR c.suspended <> $3)
                  ORDER BY c.id LIMIT $4"
            ))
            .bind(owner_id)
            .bind(owner.locked)
            .bind(owner.suspended)
            .bind(CLIPS_PER_BATCH)
            .fetch_all(&core.db)
            .await?;
            if behind.is_empty() {
                return Ok(changed);
            }
            changed += self.settle_clips(owner_id, &behind).await?;
        }
    }

    /// Brings `clips`, all cut from channels of `owner_id`, in line with their
    /// sources and that account. Returns how many are still there.
    async fn settle_clips(&self, owner_id: Uuid, clips: &[ClipRow]) -> AppResult<u64> {
        let core = &self.core;
        let ready: Vec<ClipRow> = clips.iter().filter(|clip| clip.is_ready()).cloned().collect();
        self.admit_opened(&ready).await?;
        let ids: Vec<Uuid> = clips.iter().map(|clip| clip.id).collect();
        let mut tx = core.db.begin().await?;
        let owner = streams::hold_owner(&mut tx, owner_id, Hold::Pass).await?;
        let locked = lock_many_in(&mut tx, &ids).await?;
        let settled = locked.len() as u64;
        settle_in(&mut tx, owner, locked).await?;
        tx.commit().await?;
        Ok(settled)
    }

    /// Rewrites who the clips of a video are shown to, and their search
    /// documents, after its visibility changed.
    pub async fn reindex_clips_of_video(&self, video_id: Uuid) -> AppResult<()> {
        let clips: Vec<ClipRow> = sqlx::query_as(concat!(
            "SELECT ",
            clip_columns!(),
            " FROM live_clips c WHERE c.video_id = $1 ORDER BY c.id"
        ))
        .bind(video_id)
        .fetch_all(&self.core.db)
        .await?;
        self.reindex_clips(clips).await
    }

    /// The same for the clips cut from a stream.
    pub async fn reindex_clips_of_stream(&self, stream_id: Uuid) -> AppResult<()> {
        let clips: Vec<ClipRow> = sqlx::query_as(concat!(
            "SELECT ",
            clip_columns!(),
            " FROM live_clips c WHERE c.stream_id = $1 ORDER BY c.id"
        ))
        .bind(stream_id)
        .fetch_all(&self.core.db)
        .await?;
        self.reindex_clips(clips).await
    }

    /// `clips` in any state: one that becomes READY at this moment read its
    /// source before this did.
    async fn reindex_clips(&self, clips: Vec<ClipRow>) -> AppResult<()> {
        // The clips of one source are cut from one channel.
        let Some(owner_id) = clips.first().map(|clip| clip.owner_id) else { return Ok(()) };
        for batch in clips.chunks(CLIPS_PER_BATCH as usize) {
            self.settle_clips(owner_id, batch).await?;
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clip_titles_and_ranges_are_checked() {
        assert_eq!(validate_title("  神回   まとめ ").unwrap(), "神回 まとめ");
        assert_eq!(validate_title("").unwrap_err().reason, "CLIP_TITLE_INVALID");
        assert_eq!(validate_title(&"あ".repeat(65)).unwrap_err().reason, "CLIP_TITLE_INVALID");
        assert!(validate_title(&"あ".repeat(64)).is_ok());
        assert!(validate_range(0.0, 0.1).is_ok() && validate_range(12.5, 60.0).is_ok());
        for (start, duration) in [(0.0, 0.05), (0.0, 60.1), (-1.0, 10.0), (f64::NAN, 10.0), (0.0, f64::INFINITY)] {
            assert_eq!(validate_range(start, duration).unwrap_err().reason, "CLIP_RANGE_INVALID", "{start} {duration}");
        }
    }
}
