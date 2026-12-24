//! The integration tests of `tokuly-server` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod backlog;
mod config_file;
mod event_keys;
mod events_throughput;
mod frozen_migrations;
mod jobs;
mod moments_on_map;
mod outbox_relay;
mod video_poster_migrations;
mod wheres;
