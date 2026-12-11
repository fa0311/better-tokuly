//! Whether any domain wants to hear about counted views.
//!
//! Notes, shorts, videos and live streams can emit one event per counted
//! view of a signed-in viewer (`*.viewed`). Nothing does by default: that
//! would be an outbox row per view nobody reads, and a viewing history kept
//! for no purpose. The domain that pays creators for impressions switches
//! this on at start-up when, and only when, its operator enabled it
//! (`TOKULY_MONETIZATION_ENABLED`). Producers ask [`ViewEvents::wanted`]
//! before they write anything.
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
};

/// Off until a consumer asks for view events; shared by every clone of `Core`.
#[derive(Clone, Default)]
pub struct ViewEvents(Arc<AtomicBool>);

impl ViewEvents {
    /// Asks the producing domains for view events (or stops asking).
    pub fn set_wanted(&self, wanted: bool) {
        self.0.store(wanted, Ordering::Relaxed);
    }

    /// Whether a producer should emit view events at all.
    pub fn wanted(&self) -> bool {
        self.0.load(Ordering::Relaxed)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn view_events_are_off_until_asked_for() {
        let events = ViewEvents::default();
        assert!(!events.wanted());
        let shared = events.clone();
        shared.set_wanted(true);
        assert!(events.wanted());
    }
}
