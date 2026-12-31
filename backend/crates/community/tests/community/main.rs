//! The integration tests of `tokuly-community` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod anonymous;
mod boards;
mod common;
mod communities;
mod concurrency;
mod discovery;
mod events_migration;
mod failing_account;
mod invites_migration;
mod membership;
mod mini_app_cards;
mod moderation;
mod plans;
mod platform;
mod reader_counts;
mod replies;
mod restores;
mod retention;
mod revocation;
mod revocation_subjects;
mod site_moderation;
