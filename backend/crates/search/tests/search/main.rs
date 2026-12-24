//! Integration tests of the search domain against the development
//! infrastructure (PostgreSQL, Valkey and a real Meilisearch).
mod admin;
mod age_migration;
mod common;
mod history;
mod indexing;
mod pipeline;
mod queries;
mod safety;
mod suggest;
mod synonyms;
mod trending;
mod users;
