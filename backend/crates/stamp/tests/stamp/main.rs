//! The integration tests of `tokuly-stamp` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod common;
mod failing_order;
mod library;
mod moderation;
mod personal;
mod platform;
mod publishing;
mod purchases;
mod store;
mod studio;
mod uploads;
