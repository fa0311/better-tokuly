//! Live (ライブ配信): live streams, ingest through MediaMTX, live chat,
//! gifts, polls, clips, OBS overlays and analytics for the streamer.
//!
//! # For other domains and the server
//!
//! - [`Live::new`] takes the wallet (gifts move coins); [`Live::register`]
//!   adds the seven Connect services; [`Live::http_routes`] is the hook the
//!   media server calls (mount at `/hooks/live`, not on the public edge);
//!   [`Live::playback_routes`] is HLS playback in several qualities (mount at
//!   `/live/hls`);
//!   [`Live::spawn_workers`] starts the reconciler, the jobs and the event
//!   consumer in worker processes.
//! - [`clips`]: [`clips::find`] and [`clips::ClipRow`] for the shorts domain
//!   ("make a short from a clip").
//! - [`streams`]: [`streams::find`], [`streams::StreamRow`] and
//!   [`streams::current_of_channel`] (is this channel on air?).
//! - [`events`]: topics and payloads of what this domain emits.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`access`] | who may see a stream, as code and as SQL predicates; chat standing |
//! | [`streams`] | stream rows, lookups, create / update / delete, stream keys |
//! | [`stream_keys`] | the keys of a stream, one per access, and who publishes with which |
//! | [`lifecycle`] | going on air, ending, following the media server, viewer samples, the media timeline |
//! | [`media_server`], [`hooks`] | MediaMTX: URLs handed to clients, its control API, the auth hook it calls |
//! | [`ladder`], `hls` | the lower qualities of a stream on air, and the HLS playback that offers them |
//! | [`audience`] | who is watching (Valkey) |
//! | [`chat`], [`polls`], [`gifts`], [`tiers`] | live chat and its moderation, polls, gifts and the gift ladder |
//! | [`recordings`], [`clips`] | recordings on disk, the archive job, clips (ffmpeg through the media domain's wrapper) |
//! | [`overlays`] | OBS widgets, their presets and tokens, topic guards |
//! | [`analytics`] | numbers for the streamer |
//! | [`announce`] | telling subscribers, friends and reminded people that a stream started |
//! | `*_svc` | the Connect services: handlers over the modules above |
//! | [`workers`] | event consumers, jobs and timers |
//! | [`subjects`] | subject resolvers (likes, reports) and data export |
//! | [`events`] | topics, payloads and job names |
use std::{ops::Deref, sync::Arc};

use tokuly_core::{Core, copies::Copied};
use tokuly_identity::Identity;
use tokuly_media::Media;
use tokuly_wallet::Wallet;

pub mod access;
pub mod analytics;
pub mod announce;
pub mod audience;
pub mod chat;
pub mod clips;
pub mod config;
mod dated;
mod dvr;
pub mod events;
pub mod gifts;
mod hls;
mod hls_dates;
pub mod hooks;
pub mod ladder;
pub mod lifecycle;
pub mod media_server;
pub mod overlay_addresses;
pub mod overlays;
mod place;
pub mod polls;
pub mod raids;
pub mod recordings;
pub mod search;
pub mod stream_keys;
pub mod streams;
pub mod subjects;
pub mod tiers;
pub mod workers;

mod analytics_svc;
mod chat_svc;
mod clip_svc;
mod gift_svc;
mod overlay_svc;
mod poll_svc;
mod push;
mod stream_svc;

pub use config::LiveConfig;

/// The columns this domain seals with the server secret (`tokuly rekey`).
pub const SEALED: &[tokuly_core::rekey::Sealed] = &[stream_keys::SEALED, overlay_addresses::SEALED];

pub struct LiveInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: LiveConfig,
    /// Gifts move coins through the wallet.
    pub wallet: Wallet,
    /// For archives and clips: the server's ffmpeg, and what a video is cut from.
    pub(crate) media: Media,
    /// The widgets of the channels that were recently pushed to.
    pub(crate) overlay_widgets: overlay_addresses::WidgetCache,
    /// Passing the media server's HLS on to players.
    pub(crate) hls: hls::Passing,
    /// Where the fragments of the recordings are.
    pub(crate) recorded: dvr::Recorded,
    /// How often this process has looked at the media server.
    pub(crate) reconcile_runs: std::sync::atomic::AtomicU64,
}

/// The live domain. Cheap to clone.
#[derive(Clone)]
pub struct Live(Arc<LiveInner>);

impl Deref for Live {
    type Target = LiveInner;

    fn deref(&self) -> &LiveInner {
        &self.0
    }
}

impl Live {
    /// Builds the domain and plugs it into the shared registries: subject
    /// resolvers for streams, clips and chat messages, the `live` section of
    /// the personal data export, and the guards of the `live:` and
    /// `overlay:` realtime topics (which must be in place in every process,
    /// the gateway's included).
    pub fn new(core: Core, identity: Identity, cfg: LiveConfig, wallet: Wallet, media: Media) -> anyhow::Result<Self> {
        cfg.validate()?;
        subjects::register(&core);
        core.text_tables.register(streams::TEXTS);
        core.copies.register(&[
            Copied::json("live_streams", "live:stream:", &["thumbnail"]),
            Copied::json("live_clips", "live:clip:", &["thumbnail"]),
        ]);
        overlays::register_guards(&core);
        core.api_tokens.when_access_ends(Arc::new(stream_keys::AccessKeys));
        core.api_tokens.when_access_ends(Arc::new(overlay_addresses::AccessAddresses));
        if !cfg.media_server_configured() {
            tracing::info!(
                "no media server configured (TOKULY_MEDIAMTX_API_URL): streams can be managed but not go on air"
            );
        }
        let hls = hls::Passing::new()?;
        let live = Self(Arc::new(LiveInner {
            core,
            identity,
            cfg,
            wallet,
            media,
            overlay_widgets: Default::default(),
            hls,
            recorded: dvr::Recorded::new(),
            reconcile_runs: Default::default(),
        }));
        live.core.dated.register(Arc::new(live.clone()));
        live.register_jobs();
        Ok(live)
    }

    /// Registers the live services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::live::{
            ClipServiceExt, LiveAnalyticsServiceExt, LiveChatServiceExt, LiveGiftServiceExt, LivePollServiceExt,
            LiveStreamServiceExt, OverlayServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = LiveStreamServiceExt::register(me.clone(), router);
        let router = LiveChatServiceExt::register(me.clone(), router);
        let router = LivePollServiceExt::register(me.clone(), router);
        let router = LiveGiftServiceExt::register(me.clone(), router);
        let router = ClipServiceExt::register(me.clone(), router);
        let router = OverlayServiceExt::register(me.clone(), router);
        LiveAnalyticsServiceExt::register(me, router)
    }
}
