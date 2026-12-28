//! The integration tests of `tokuly-live` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod audiences;
mod chat;
mod common;
mod failing_account;
mod failing_gift;
mod features;
mod gifts;
mod lifecycle;
mod mediamtx;
mod overlay_addresses_migration;
mod owner_locks;
mod reconciler;
mod revocation;
mod rewinding;
mod standing;
mod stream_keys_migration;
mod streams;
