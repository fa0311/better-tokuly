//! The integration tests of `tokuly-social` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod background;
mod birthdate_changes;
mod circles;
mod common;
mod discovery;
mod follows;
mod friends;
mod graph;
mod interactions;
mod requests;
mod workers;
