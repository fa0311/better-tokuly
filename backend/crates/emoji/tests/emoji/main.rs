//! The integration tests of `tokuly-emoji` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod catalog;
mod categories;
mod common;
mod concurrency;
mod moderation;
mod packs;
mod personal;
mod platform;
mod submissions;
mod workers;
