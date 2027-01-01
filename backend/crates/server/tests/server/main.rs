//! The integration tests of `tokuly-server` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod answers_on_map;
mod ask_looks_migration;
mod ask_moderated_migration;
mod ask_old_answers_migration;
mod backlog;
mod config_file;
mod corrected_paths_migrations;
mod events_throughput;
mod frozen_migrations;
mod host_spelling_migrations;
mod jobs;
mod jobs_left_on_nats;
mod live_manage;
mod made_from_a_live;
mod mini_app_spending;
mod moments_on_map;
mod one_saved_migration;
mod outbox_relay;
mod parties_on_map;
mod recordings_where_migration;
mod short_of_a_clip_on_map;
mod stamp_sales_migrations;
mod stream_keys;
mod video_poster_migrations;
mod wheres;
mod withdrawn_uploads_migrations;
