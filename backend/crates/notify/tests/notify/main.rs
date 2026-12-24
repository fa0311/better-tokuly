//! Integration tests of the notify domain against real PostgreSQL, Valkey
//! and NATS (one test binary, each module with a database of its own).
mod blocks;
mod channels;
mod common;
mod concurrency;
mod consumer;
mod consumer_preferences;
mod consumer_urgent;
mod delivery;
mod devices;
mod edits;
mod inbox;
mod inbox_changes;
mod maintenance;
mod mutes;
mod pipeline;
mod preferences;
mod preview;
mod push_preview_migration;
mod quoting;
mod remote;
mod takeover;
mod wheres;
mod withdrawals;
