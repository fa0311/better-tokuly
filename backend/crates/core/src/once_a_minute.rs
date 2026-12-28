//! Saying once a minute what would otherwise fill the log during an outage.
use std::sync::LazyLock;

use chrono::Utc;
use dashmap::DashMap;

/// When each thing was last said, by this process.
pub(crate) struct OnceAMinute(LazyLock<DashMap<&'static str, i64>>);

impl OnceAMinute {
    pub(crate) const fn new() -> Self {
        Self(LazyLock::new(DashMap::new))
    }

    /// Whether nothing was said about `what` in the last minute; it counts as said now.
    pub(crate) fn is_due(&self, what: &'static str) -> bool {
        let now = Utc::now().timestamp();
        let mut last = self.0.entry(what).or_insert(0);
        let due = now - *last >= 60;
        if due {
            *last = now;
        }
        due
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_thing_is_said_once() {
        let said = OnceAMinute::new();
        assert!(said.is_due("a"));
        assert!(!said.is_due("a"));
        assert!(said.is_due("b"));
    }
}
