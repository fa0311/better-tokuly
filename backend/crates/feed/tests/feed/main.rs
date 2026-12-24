//! The integration tests of `tokuly-feed` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod activity;
mod check_ins_migration;
mod common;
mod home;
mod maintenance;
mod map_looks;
mod news_articles;
mod news_fetch;
mod news_jobs;
mod news_read;
mod news_training;
mod recap;
mod sources;
mod stories;
mod wheres_migration;
mod withdrawals;
