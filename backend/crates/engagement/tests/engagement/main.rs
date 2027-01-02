//! The integration tests of `tokuly-engagement` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod audit;
mod chat_reports;
mod comments;
mod common;
mod custom_reactions;
mod interactions;
mod lifecycle;
mod links;
mod many_takedowns;
mod moderation;
mod reader_counts;
mod restores;
mod revocation;
mod site_moderation;
mod taken_down_apart;
