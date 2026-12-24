//! The integration tests of `tokuly-live` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod audiences;
mod chat;
mod common;
mod features;
mod gifts;
mod lifecycle;
mod mediamtx;
mod reconciler;
mod revocation;
mod streams;
