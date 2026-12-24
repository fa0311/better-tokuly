//! The integration tests of `tokuly-video` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod analytics;
mod audiences;
mod channels;
mod common;
mod feeds;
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
