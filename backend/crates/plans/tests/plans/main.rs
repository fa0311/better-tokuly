//! The integration tests of `tokuly-plans` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod anniversaries;
mod assistant;
mod background;
mod common;
mod concurrency;
mod failing_row;
mod free;
mod milestones;
mod plans;
mod polls;
mod safeguards;
mod split;
mod workers;
