//! Integration tests of the monetization domain against real PostgreSQL,
//! Valkey and NATS (one test binary, so the modules share a database).
//!
//! Events are fed through `Monetization::handle_event` the way the durable
//! consumer would, and `settle_pending` does the settlement worker's round.
mod common;
mod ingest;
mod settlement;
mod takedowns;
