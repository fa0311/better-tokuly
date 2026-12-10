//! The integration tests of `tokuly-emoji` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod catalog;
mod common;
mod concurrency;
mod moderation;
mod packs;
mod personal;
mod platform;
mod submissions;
mod workers;
