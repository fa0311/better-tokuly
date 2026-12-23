//! Impression-based creator monetization.
//!
//! Off unless the operator sets `TOKULY_MONETIZATION_ENABLED`: until then the
//! content domains write no view events, nothing is admitted and settlement
//! does nothing.
//!
//! Notes, videos, shorts and live streams emit signed-in non-owner view
//! events. This domain admits the eligible ones, protects the program against
//! fresh-account and high-volume abuse, and settles them into wallet earnings
//! for creators who are verified when settlement runs. RPM is coins per 1000
//! impressions; fractional amounts are carried exactly in milli-coins.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`config`] | the switch, RPMs, abuse limits and settlement cadence |
//! | [`ingest`] | the durable view-event consumer, takedowns and account-erasure handling |
//! | [`settlement`] | crash-safe batching, carry arithmetic and wallet grants |
//! | [`workers`] | the event consumer and periodic settlement worker |
use std::{ops::Deref, sync::Arc};

use tokuly_core::Core;

pub mod config;
pub mod ingest;
pub mod settlement;
pub mod workers;

pub use config::MonetizationConfig;

pub struct MonetizationInner {
    pub core: Core,
    pub cfg: MonetizationConfig,
}

/// The monetization domain. Cheap to clone.
#[derive(Clone)]
pub struct Monetization(Arc<MonetizationInner>);

impl Deref for Monetization {
    type Target = MonetizationInner;

    fn deref(&self) -> &MonetizationInner {
        &self.0
    }
}

impl Monetization {
    /// `identity` is part of the domain boundary even though lookups go
    /// through identity's exported user functions: monetization must not
    /// reach into any content domain.
    pub fn new(core: Core, _identity: tokuly_identity::Identity, cfg: MonetizationConfig) -> anyhow::Result<Self> {
        cfg.validate()?;
        // The content domains write a view event only while someone wants it.
        core.view_events.set_wanted(cfg.enabled);
        let monetization = Self(Arc::new(MonetizationInner { core, cfg }));
        monetization.register_jobs();
        Ok(monetization)
    }

    fn rpm(&self, content_type: &str) -> i64 {
        match content_type {
            "note" => self.cfg.rpm_note,
            "short" => self.cfg.rpm_short,
            "video" => self.cfg.rpm_video,
            "live" => self.cfg.rpm_live,
            _ => 0,
        }
    }
}
