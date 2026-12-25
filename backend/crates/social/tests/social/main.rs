//! The integration tests of `tokuly-social` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod background;
mod birthdate_changes;
mod circles;
mod common;
mod discovery;
mod follow_counts;
mod follows;
mod friends;
mod graph;
mod interactions;
mod playing;
mod requests;
mod workers;
