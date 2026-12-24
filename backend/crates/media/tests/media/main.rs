//! The integration tests of `tokuly-media` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod cutout;
mod limits;
mod link_preview;
mod playable;
mod remote_av;
mod screening;
mod support;
mod timed;
mod uploads;
mod video;
