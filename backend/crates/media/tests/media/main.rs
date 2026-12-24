//! The integration tests of `tokuly-media` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod cutout;
mod fair_queue;
mod fair_queue_returning;
mod limits;
mod link_preview;
mod measure;
mod moved_jobs;
mod narrowed;
mod playable;
mod remake;
mod remote_av;
mod screening;
mod support;
mod taken_down_migration;
mod takeover;
mod timed;
mod uploads;
mod video;
mod withdrawn;
mod worker;
