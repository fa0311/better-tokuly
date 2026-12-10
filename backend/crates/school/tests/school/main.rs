//! The integration tests of `tokuly-school` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod common;
mod concurrency;
mod hooks;
mod planner;
mod revocation;
mod rooms;
mod sharing;
mod study;
mod sweep;
mod timetable;
