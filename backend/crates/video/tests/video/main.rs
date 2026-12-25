//! The integration tests of `tokuly-video` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod analytics;
mod audiences;
mod captioned;
mod channels;
mod common;
mod drafts;
mod failing_account;
mod feeds;
mod owner_locks;
mod parties;
mod pipeline;
mod playback;
mod playlists;
mod replace;
mod restores;
mod revocation;
mod videos;
mod webvtt_conformance;
mod workers;
