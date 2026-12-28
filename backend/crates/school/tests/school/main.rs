//! The integration tests of `tokuly-school` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod assistant;
mod common;
mod concurrency;
mod hooks;
mod links;
mod planner;
mod revocation;
mod rooms;
mod sharing;
mod study;
mod sweep;
mod timetable;
