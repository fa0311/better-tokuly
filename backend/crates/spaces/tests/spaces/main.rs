//! The integration tests of `tokuly-spaces` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod cleanup;
mod common;
mod concurrency;
mod discovery;
mod failing_account;
mod group_rooms;
mod groups_migration;
mod hidden_listeners;
mod links;
mod livekit_webhook;
mod no_audio;
mod presence;
mod revocation;
mod rooms;
mod stage;
