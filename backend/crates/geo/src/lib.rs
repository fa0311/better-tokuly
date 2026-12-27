//! Location sharing: the live friend map, ghost mode, places, visit history,
//! footprints, trips, place alerts, SOS and live shares.
//!
//! # How a location sample travels
//!
//! ```text
//! device ──▶ realtime gateway ──▶ LOCATIONS stream ──┐
//! device ──▶ LocationService.ReportLocations ────────┤
//!                                                    ▼
//!                                  pipeline (per user, in order, under a lock)
//!        ┌──────────────┬──────────────┬───────────┴───┬───────────────┬──────────────┐
//!   live state      stays → visits   footprints    raw history     alerts, trip,   pin to each friend
//!   (Valkey) and    places, nights   (PostGIS)     (ClickHouse)    gatherings      through ghost mode
//!   core geoindex   (PostgreSQL)
//! ```
//!
//! # Layout
//!
//! - Pure logic, unit-tested without infrastructure: [`detect`] (stays,
//!   proximity, activity, sleep, nights), [`odometer`], [`visibility`] (what a
//!   viewer sees: precise / blurred / frozen / SOS), [`suggest`], [`math`],
//!   [`geocode`] (offline gazetteer and time zones), [`routing`] estimates.
//! - `pipeline` ties them to storage; `state` and `ctx` are what it reads and
//!   writes per user; `fanout` shows people each other's pins.
//! - One module per feature with its RPC handlers: `location_svc`,
//!   `place_svc` (+ `places`), `history_svc` (+ `history`, `visits`),
//!   `footprints` (+ `regions`), `trips`, `safety`, plus `ghost`, `shares`
//!   and `gatherings`; `drops`: what friends leave for each other at a place;
//!   `wheres` keeps where things happened.
//! - `consumers` reacts to other domains' events, `workers` runs the
//!   background loops, `hooks` plugs into profiles, subjects and exports.
//!
//! # For other domains
//!
//! Positions for rule checks ("are these two within 200 m?") are in
//! `tokuly_core::geoindex`, which this crate keeps up to date. This crate's
//! own public API is small: [`Geo::ingest`] (feed a sample directly),
//! [`Geo::seed_regions`] (load the bundled boundaries; call at startup),
//! [`Geo::handle_event`], the check of positions claimed in the social
//! domain (`claims`, plugged into social by [`Geo::new`]), where things
//! happened ([`wheres`], for every domain through
//! [`tokuly_core::wheres`]), and the
//! maintenance entry points
//! ([`Geo::sweep`], [`Geo::enforce_retention`], [`Geo::flush_history`]).
use std::{ops::Deref, sync::Arc, time::Duration};

use tokuly_core::{
    copies::{Copied, Rows},
    prelude::*,
    takedown::Kept,
};
use tokuly_identity::Identity;
use tokuly_proto::common::SubjectType;
use tokuly_social::Social;

pub mod assistant;
mod claims;
pub mod config;
mod consumers;
mod ctx;
pub mod detect;
pub mod drops;
mod fanout;
mod footprints;
mod gatherings;
pub mod geocode;
mod ghost;
mod history;
mod history_svc;
mod hooks;
pub mod import;
mod import_svc;
mod imports;
mod location_svc;
pub mod math;
pub mod odometer;
mod owed;
mod pipeline;
mod place_svc;
mod places;
mod regions;
pub mod routing;
mod safety;
mod shares;
pub mod sight;
mod state;
pub mod suggest;
mod trail;
mod trips;
pub mod visibility;
mod visits;
mod weather;
pub mod wheres;
mod workers;

pub use config::GeoConfig;
pub use history::CLICKHOUSE_SCHEMA;
pub use regions::WORLD_ID;

/// The columns this domain seals with the server secret (`tokuly rekey`).
pub const SEALED: &[tokuly_core::rekey::Sealed] = &[shares::SEALED];

pub struct GeoInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: GeoConfig,
    /// Keyed hash behind blurred positions (derived from the server secret).
    blur_mac: Box<dyn Fn(&[u8]) -> [u8; 32] + Send + Sync>,
    /// Raw history rows waiting to be written to ClickHouse.
    history: history::Buffer,
    regions: regions::Regions,
    /// Whether an account's language is Japanese, cached briefly.
    locales: moka::sync::Cache<Uuid, bool>,
}

/// The geo domain. Cheap to clone.
#[derive(Clone)]
pub struct Geo(Arc<GeoInner>);

impl Deref for Geo {
    type Target = GeoInner;

    fn deref(&self) -> &GeoInner {
        &self.0
    }
}

impl Geo {
    /// Builds the domain and plugs it into the others: profiles gain the
    /// distance to a friend and footprint numbers, places become subjects
    /// (comments, reactions, reports), the personal data export gains a
    /// `geo` section, and the social domain checks the positions clients
    /// claim for nearby discovery and bumps against this domain's fixes.
    pub fn new(core: Core, identity: Identity, cfg: GeoConfig, social: &Social) -> anyhow::Result<Self> {
        cfg.validate()?;
        let geo = Self(Arc::new(GeoInner {
            blur_mac: Geo::make_blur_mac(&core),
            history: history::Buffer::default(),
            regions: regions::Regions::default(),
            locales: moka::sync::Cache::builder().max_capacity(200_000).time_to_live(Duration::from_secs(300)).build(),
            core: core.clone(),
            identity: identity.clone(),
            cfg,
        }));
        identity.add_profile_extension(Arc::new(geo.clone()));
        // A share link's token is the capability: its viewers have no account, on servers that keep guests
        // out too (as `GetLiveShare` and `WatchLiveShare` are `Anyone`).
        core.topic_guards.open_to_anyone("share");
        core.subjects.register(SubjectType::SUBJECT_TYPE_PLACE, Arc::new(hooks::PlaceSubjects(geo.clone())));
        core.subjects.register(SubjectType::SUBJECT_TYPE_DROP, Arc::new(drops::DropSubjects(geo.clone())));
        core.content_tables.register(&[("places", "geo_places"), ("visits", "geo_visits"), ("drops", "geo_drops")]);
        core.takedowns.register(&[Kept::hanging("geo", "geo_wheres")]);
        // A takedown ends a drop and keeps the row (`Geo::restore_drop`).
        core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_DROP);
        core.copies.register(&[
            Copied::json("geo_places", "geo:place:", &["photo"]),
            Copied::json("geo_drops", drops::HOLDER, &["pictures"]),
            Copied {
                table: "geo_day_memos",
                rows: Rows::HeldAsPart {
                    prefix: "geo:day-memo:",
                    condition: "user_id = split_part($1, ':', 1)::uuid AND day = split_part($1, ':', 2)::date",
                },
                json: &["photos"],
                text: &[],
            },
        ]);
        core.exporters.register(Arc::new(hooks::GeoExporter(geo.clone())));
        social.set_position_check(Arc::new(geo.clone()));
        core.wheres.plug_in(Arc::new(geo.clone()));
        // The gazetteer takes a moment to load: do it before the first request needs it.
        if let Ok(runtime) = tokio::runtime::Handle::try_current() {
            runtime.spawn_blocking(|| {
                geocode::Gazetteer::shared();
            });
        }
        geo.register_jobs();
        Ok(geo)
    }

    /// Registers this domain's RPC services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::geo::{
            DropServiceExt, FootprintServiceExt, HistoryServiceExt, ImportServiceExt, LocationServiceExt,
            PlaceServiceExt, SafetyServiceExt, TripServiceExt, WhereServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = LocationServiceExt::register(me.clone(), router);
        let router = PlaceServiceExt::register(me.clone(), router);
        let router = HistoryServiceExt::register(me.clone(), router);
        let router = FootprintServiceExt::register(me.clone(), router);
        let router = TripServiceExt::register(me.clone(), router);
        let router = ImportServiceExt::register(me.clone(), router);
        let router = WhereServiceExt::register(me.clone(), router);
        let router = DropServiceExt::register(me.clone(), router);
        SafetyServiceExt::register(me, router)
    }
}
