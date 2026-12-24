//! The integration tests of `tokuly-realtime` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod answers;
mod revocation;
mod session;
mod signals;
mod support;
mod webtransport;
