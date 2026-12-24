//! The integration tests of `tokuly-notes` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod antennas;
mod audiences;
mod channels;
mod clips;
mod common;
mod content;
mod drafts;
mod highlights;
mod lists;
mod mutes;
mod platform;
mod posting;
mod reactions;
mod remote;
mod restores;
mod stories;
mod timelines;
