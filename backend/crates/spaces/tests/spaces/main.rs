//! The integration tests of `tokuly-spaces` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod cleanup;
mod common;
mod concurrency;
mod discovery;
mod hangouts;
mod hidden_listeners;
mod livekit_webhook;
mod no_audio;
mod presence;
mod revocation;
mod rooms;
mod stage;
