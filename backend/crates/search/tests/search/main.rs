//! Integration tests of the search domain against the development
//! infrastructure (PostgreSQL, Valkey and a real Meilisearch).
mod admin;
mod common;
mod every_age_migration;
mod history;
mod indexing;
mod library;
mod pipeline;
mod queries;
mod safety;
mod suggest;
mod synonyms;
mod trending;
mod users;
