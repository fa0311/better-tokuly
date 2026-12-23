//! The integration tests of `tokuly-feed` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod activity;
mod common;
mod home;
mod maintenance;
mod news_articles;
mod news_fetch;
mod news_read;
mod news_training;
mod recap;
mod sources;
mod stories;
mod withdrawals;
