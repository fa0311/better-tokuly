//! The integration tests of `tokuly-testkit` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod at_exit;
mod job_silence;
