//! The integration tests of `tokuly-plans` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod anniversaries;
mod assistant;
mod background;
mod common;
mod concurrency;
mod free;
mod milestones;
mod plans;
mod polls;
mod safeguards;
mod split;
mod workers;
