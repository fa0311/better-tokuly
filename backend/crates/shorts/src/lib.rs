//! Shorts (ショート): vertical videos of at most 180 seconds on the channels
//! of the video domain, the swipe feeds that play them, hashtag and sound
//! pages, and creator analytics.
//!
//! # For other domains
//!
//! - [`shorts::find`] / [`shorts::ShortRow`] resolve a short by UUID or short ID;
//! - [`access`] holds the visibility rules ([`access::can_watch`] with the
//!   video domain's [`access::Viewer`]);
//! - [`ClipDirectory`] / [`Shorts::set_clip_directory`]: how the server
//!   lends the live domain's clips to "create a short from a clip" (this
//!   crate must not depend on the live crate);
//! - [`events`] has the payloads of `shorts.short.*`.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`access`] | every rule about who may see what, as code and as SQL predicates |
//! | [`text`] | captions: length, hashtags, mentions |
//! | [`shorts`] | rows, creation, editing, deletion, the processing state machine, pins |
//! | [`listing`] | what follows from a short being public: hashtag and sound counts, search, announcements, mention notifications |
//! | [`sounds`], [`hashtags`] | sounds and hashtags: lookups, pages, suggestions |
//! | `counts` | the counts of public shorts behind a sound or a short, per viewer |
//! | [`cover`] | cutting a cover frame out of the video |
//! | [`hydrate`] | rows to API messages for a viewer |
//! | [`library`] | what viewers keep: saves, the copy of their likes, "not interested", shares |
//! | [`signals`] | playback reports: views, the Valkey buffer and its flush, the seen list |
//! | [`ranking`] | the for-you score: formula, candidates, personal ranking, the ranking worker |
//! | [`feeds`] | the three feeds |
//! | [`snapshot`] | paging through lists ordered by a value that moves (top, most viewed) |
//! | [`analytics`] | creator analytics from ClickHouse |
//! | `*_svc` | the four Connect services: handlers over the modules above |
//! | [`workers`] | event consumers, jobs and timers |
//! | [`subjects`] | the subject resolver (comments, likes, reports) and data export |
//! | [`events`] | topics and payloads of the events emitted and consumed, job payloads |
use std::{collections::HashSet, ops::Deref, sync::Arc};

use async_trait::async_trait;
use parking_lot::RwLock;
use sqlx::{Postgres, Transaction};
use tokuly_core::{Core, copies::Copied, prelude::*, takedown::Kept};
use tokuly_identity::Identity;
use tokuly_media::Ffmpeg;
use tokuly_proto::common::SubjectType;
use tokuly_social::{graph::ContentAudience, lock_copies::Standing};

pub mod access;
pub mod analytics;
pub mod config;
mod counts;
pub mod cover;
pub mod events;
pub mod feeds;
pub mod hashtags;
pub mod hydrate;
pub mod library;
pub mod listing;
pub mod locks;
pub mod ranking;
pub mod shorts;
pub mod signals;
pub mod snapshot;
pub mod sounds;
pub mod subjects;
pub mod text;
pub mod workers;

mod analytics_svc;
mod discovery_svc;
mod feed_svc;
mod short_svc;

pub use config::ShortsConfig;

/// A clip as far as "create a short from a clip" needs to know it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ClipMedia {
    pub clip_id: Uuid,
    /// The media asset the clip plays.
    pub asset_id: Uuid,
    /// The live it was cut from, when it was one.
    pub live_id: Option<Uuid>,
}

/// Clips belong to the live domain, which this crate must not depend on.
/// The server implements this with the live domain's API and hands it over
/// with [`Shorts::set_clip_directory`].
#[async_trait]
pub trait ClipDirectory: Send + Sync + 'static {
    /// The clip named `clip_id` (UUID or short ID, as clients send it) if
    /// `user_id` created it; `None` when there is no such clip or it is
    /// someone else's.
    async fn clip_of(&self, user_id: Uuid, clip_id: &str) -> AppResult<Option<ClipMedia>>;

    /// Of `played` (a clip and the media a short posted from it plays),
    /// the media `viewer` may not play today: the clip or its source is for
    /// adults only and they are none, or the clip is gone (the short is about
    /// to go with it, `live.clip.deleted`). Beside its own mark a short
    /// follows its clip's at every read. A clip that plays other media
    /// withholds nothing.
    async fn withheld(&self, viewer: &access::Viewer, played: &[(Uuid, Uuid)]) -> AppResult<HashSet<Uuid>>;

    /// Of `clip_ids`, the clips whose source does not reach `viewer` right
    /// now: made private or narrowed since, its owner locked, suspended or in a block with them. A short that
    /// plays such a clip's media does not exist for them, card included;
    /// whoever cut the clip keeps it. Of a clip the channel's owner cut from
    /// their own channel only whether they are locked counts: they choose the
    /// audience of what they post.
    async fn closed_to(&self, viewer: &access::Viewer, clip_ids: &[Uuid]) -> AppResult<HashSet<Uuid>>;

    /// The clips cut from this source: a video, a stream, or
    /// (`SUBJECT_TYPE_USER`) any footage of that account's.
    async fn cut_from(&self, source_type: SubjectType, source_id: Uuid) -> AppResult<Vec<Uuid>>;

    /// [`Self::closed_to`] and [`Self::withheld`] the other way round, for
    /// telling people about a short: whom the clip reaches, as its source and
    /// that one's owner are in `tx`, which holds that owner in the live domain
    /// from here on. `None` once the clip or its source is gone. Asked by
    /// `Shorts::hold` alone, before `tx` locks a row or an upload.
    async fn reach_in(&self, tx: &mut Transaction<'_, Postgres>, clip_id: Uuid) -> AppResult<Option<ClipReach>>;
}

/// Whom a clip reaches ([`ClipDirectory::reach_in`]).
#[derive(Debug, Clone)]
pub struct ClipReach {
    /// The owner of its source, how their account is, and what the source's
    /// row says of it.
    pub owner_id: Uuid,
    pub owner: Standing,
    pub copy: Standing,
    /// The audience its source has.
    pub audience: ContentAudience<'static>,
    /// Whoever cut it: it reaches them whatever became of the source.
    pub creator_id: Uuid,
    /// Only adults: it or its source is marked so.
    pub adults_only: bool,
}

impl ClipReach {
    /// Whether it reaches everyone (blocks aside).
    pub fn is_open(&self) -> bool {
        self.audience == ContentAudience::Public && self.owner.or(self.copy).is_open() && !self.adults_only
    }
}

/// The [`ClipDirectory`] once the server has handed it over, shared with the
/// subject resolver.
type Clips = Arc<RwLock<Option<Arc<dyn ClipDirectory>>>>;

pub struct ShortsInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: ShortsConfig,
    pub(crate) signal_buffer_prefix: String,
    /// The server's ffmpeg (the media domain's), for cover frames.
    pub(crate) ffmpeg: Arc<Ffmpeg>,
    clips: Clips,
}

/// The shorts domain. Cheap to clone.
#[derive(Clone)]
pub struct Shorts(Arc<ShortsInner>);

impl Deref for Shorts {
    type Target = ShortsInner;

    fn deref(&self) -> &ShortsInner {
        &self.0
    }
}

impl Shorts {
    /// Builds the domain and plugs it into the shared registries: the
    /// subject resolver for shorts and the `shorts` section of the personal
    /// data export.
    pub fn new(core: Core, identity: Identity, cfg: ShortsConfig, ffmpeg: Arc<Ffmpeg>) -> anyhow::Result<Self> {
        Self::new_with_signal_buffer_prefix(core, identity, cfg, ffmpeg, "")
    }

    /// Builds the domain with a prefix for buffered playback counters in
    /// Valkey. Every instance that reads and writes the same counter buffer
    /// must use the same prefix. This is useful for isolated test runs that
    /// share a Valkey database; production instances should use [`Self::new`]
    /// so their workers share the same buffer.
    pub fn new_with_signal_buffer_prefix(
        core: Core,
        identity: Identity,
        cfg: ShortsConfig,
        ffmpeg: Arc<Ffmpeg>,
        prefix: impl Into<String>,
    ) -> anyhow::Result<Self> {
        cfg.validate()?;
        let clips = Clips::default();
        subjects::register(&core, clips.clone());
        core.content_tables.register(&[("shorts", "shorts")]);
        core.copies.register(&[Copied::json("shorts", "shorts:short:", &["cover", "poster"])]);
        core.takedowns.register(&[Kept {
            holders: &["shorts:short:"],
            // Its own sound goes with it when nobody else used it.
            needs: &[("short_sounds", "sound_id")],
            ..Kept::content("shorts", "shorts", SubjectType::SUBJECT_TYPE_SHORT)
        }]);
        let shorts =
            Self(Arc::new(ShortsInner { core, identity, cfg, signal_buffer_prefix: prefix.into(), ffmpeg, clips }));
        shorts.register_jobs();
        Ok(shorts)
    }

    /// Registers the four shorts services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::shorts::{
            ShortAnalyticsServiceExt, ShortDiscoveryServiceExt, ShortFeedServiceExt, ShortServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = ShortServiceExt::register(me.clone(), router);
        let router = ShortFeedServiceExt::register(me.clone(), router);
        let router = ShortDiscoveryServiceExt::register(me.clone(), router);
        ShortAnalyticsServiceExt::register(me, router)
    }

    /// Lets shorts be made from clips that are not the caller's own upload
    /// (see [`ClipDirectory`]). Call once at startup; until then only the
    /// caller's own media is accepted.
    pub fn set_clip_directory(&self, clips: Arc<dyn ClipDirectory>) {
        *self.clips.write() = Some(clips);
    }

    pub(crate) fn clip_directory(&self) -> Option<Arc<dyn ClipDirectory>> {
        self.clips.read().clone()
    }
}
