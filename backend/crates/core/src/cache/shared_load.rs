//! One load at a time for a value many ask for at once.
//!
//! While a value is being loaded, whoever else asks for it waits, and all of
//! them share the *next* load: one that began after they asked. (The one
//! under way may have read what was true before a change they must see.)
//! However many ask, a key costs one load at a time, and nobody waits for
//! more than two.
use std::{
    any::Any,
    sync::{
        Arc,
        atomic::{AtomicU64, Ordering},
    },
};

use dashmap::DashMap;

/// The loads under way in this process, by key.
#[derive(Default)]
pub(super) struct SharedLoads(DashMap<String, Arc<Turns>>);

#[derive(Default)]
struct Turns {
    /// Orders arrivals and loads.
    clock: AtomicU64,
    /// When the last load began, and what it came to.
    last: tokio::sync::Mutex<Option<(u64, Arc<dyn Any + Send + Sync>)>>,
}

impl SharedLoads {
    /// What `load` comes to, or what another caller's load that began after
    /// this call did.
    pub(super) async fn load<V, F>(&self, key: &str, load: impl FnOnce() -> F) -> V
    where
        V: Clone + Send + Sync + 'static,
        F: Future<Output = V>,
    {
        let place = Place { loads: self, key, turns: Some(self.0.entry(key.to_owned()).or_default().clone()) };
        let turns = place.turns.as_ref().expect("held until it is dropped");
        let arrived = turns.clock.fetch_add(1, Ordering::SeqCst);
        // Tokio's mutex is fair: the next in line loads for those behind it.
        let mut last = turns.last.lock().await;
        if let Some((began, value)) = &*last
            && *began > arrived
            && let Some(value) = value.downcast_ref::<V>()
        {
            return value.clone();
        }
        let began = turns.clock.fetch_add(1, Ordering::SeqCst);
        let value = load().await;
        *last = Some((began, Arc::new(value.clone())));
        value
    }
}

/// A caller's place at a key. The last one to leave (a cancelled one too) clears the key.
struct Place<'a> {
    loads: &'a SharedLoads,
    key: &'a str,
    turns: Option<Arc<Turns>>,
}

impl Drop for Place<'_> {
    fn drop(&mut self) {
        // Given back first, so that of two leaving at once the later one finds only the map's.
        self.turns = None;
        self.loads.0.remove_if(self.key, |_, turns| Arc::strong_count(turns) == 1);
    }
}

#[cfg(test)]
mod tests {
    use std::{sync::atomic::AtomicUsize, time::Duration};

    use super::*;

    #[tokio::test]
    async fn whoever_asks_during_a_load_shares_the_next_one() {
        let (loads, truth, begun) = (SharedLoads::default(), AtomicUsize::new(1), AtomicUsize::new(0));
        let ask = || {
            loads.load("key", || async {
                begun.fetch_add(1, Ordering::SeqCst);
                let read = truth.load(Ordering::SeqCst);
                tokio::time::sleep(Duration::from_millis(50)).await;
                read
            })
        };
        let later = async {
            tokio::time::sleep(Duration::from_millis(10)).await;
            truth.store(2, Ordering::SeqCst);
            futures::future::join_all((0..50).map(|_| ask())).await
        };
        let (first, later) = tokio::join!(ask(), later);
        assert_eq!(first, 1);
        assert!(later.iter().all(|read| *read == 2), "never what was read before they asked: {later:?}");
        assert_eq!(begun.load(Ordering::SeqCst), 2);
        assert!(loads.0.is_empty());
    }

    #[tokio::test]
    async fn a_load_that_is_given_up_leaves_the_turn_to_the_next() {
        let loads = SharedLoads::default();
        let stuck = tokio::time::timeout(Duration::from_millis(20), loads.load("key", std::future::pending::<u32>));
        let next = async {
            tokio::time::sleep(Duration::from_millis(5)).await;
            loads.load("key", || async { 7 }).await
        };
        let (stuck, next) = tokio::join!(stuck, next);
        assert!(stuck.is_err());
        assert_eq!(next, 7);
        assert!(loads.0.is_empty());
    }
}
