//! The integration tests of `tokuly-realtime` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod answers;
mod revocation;
mod session;
mod signals;
mod support;
mod webtransport;
