//! The integration tests of `tokuly-media` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod cutout;
mod failing_move;
mod failing_upload;
mod fair_queue;
mod fair_queue_returning;
mod limits;
mod link_preview;
mod measure;
mod narrowed;
mod playable;
mod remake;
mod remote;
mod screening;
mod support;
mod taken_down_migration;
mod takeover;
mod timed;
mod upload_jobs;
mod uploads;
mod video;
mod withdrawn;
mod worker;
