//! The integration tests of `tokuly-admin` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod access_blocks;
mod announcements;
mod appeals;
mod appeals_alone;
mod birthdate;
mod client_errors;
mod common;
mod concurrency;
mod dead_letters;
mod failing_account;
mod flags;
mod logs_migration;
mod looks;
mod mails;
mod moderation_actions;
mod moderation_queue;
mod reported_profile;
mod screening;
mod screening_unused_migration;
mod settings;
mod system;
mod users;
mod workers;
