//! The integration tests of `tokuly-stamp` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod common;
mod library;
mod moderation;
mod personal;
mod platform;
mod publishing;
mod purchases;
mod store;
mod studio;
mod uploads;
