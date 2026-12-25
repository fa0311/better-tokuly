//! The integration tests of `tokuly-shorts` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod audiences;
mod common;
mod concurrency;
mod discovery;
mod failing_account;
mod feeds;
mod owner_locks;
mod pipeline;
mod ranking;
mod restores;
mod shorts;
mod signals;
mod workers;
