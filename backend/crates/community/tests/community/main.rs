//! The integration tests of `tokuly-community` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod anonymous;
mod boards;
mod common;
mod communities;
mod discovery;
mod events;
mod membership;
mod moderation;
mod platform;
mod replies;
mod restores;
mod retention;
mod revocation;
