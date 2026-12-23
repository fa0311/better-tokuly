//! The integration tests of `tokuly-shorts` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod audiences;
mod common;
mod concurrency;
mod discovery;
mod feeds;
mod pipeline;
mod restores;
mod shorts;
mod signals;
mod workers;
