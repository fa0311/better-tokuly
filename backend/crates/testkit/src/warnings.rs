//! What a piece of work logs as going wrong.
use std::sync::{Arc, Mutex};

use tracing::Level;
use tracing_subscriber::{Layer, layer::Context, prelude::*};

struct Listener(Arc<Mutex<Vec<String>>>);

impl<S: tracing::Subscriber> Layer<S> for Listener {
    fn on_event(&self, event: &tracing::Event<'_>, _: Context<'_, S>) {
        if *event.metadata().level() <= Level::WARN {
            let mut text = format!("{}:", event.metadata().target());
            event.record(&mut |field: &tracing::field::Field, value: &dyn std::fmt::Debug| {
                text += &format!(" {field}={value:?}");
            });
            self.0.lock().unwrap().push(text);
        }
    }
}

/// Runs `work` and returns the warnings and errors it logged. Only what runs
/// on this thread is seen, as with [`crate::count_queries`].
pub async fn warnings<T>(work: impl Future<Output = T>) -> (T, Vec<String>) {
    let heard = Arc::new(Mutex::new(Vec::new()));
    // Why there is a second listener: see `count_queries`.
    let _second = tracing::Dispatch::new(tracing_subscriber::registry());
    let _guard = tracing::subscriber::set_default(tracing_subscriber::registry().with(Listener(heard.clone())));
    tracing::callsite::rebuild_interest_cache();
    let out = work.await;
    let heard = std::mem::take(&mut *heard.lock().unwrap());
    (out, heard)
}
