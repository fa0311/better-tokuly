//! Integration tests of the developer platform against real PostgreSQL,
//! Valkey, NATS and ClickHouse: one test binary, each module with a
//! database of its own. Identity's services are registered next to this domain's, so
//! tokens are exercised against RPCs of another domain through the real
//! auth middleware.
mod access_ends;
mod apps;
mod bot_owner_migration;
mod bots;
mod cleanup;
mod common;
mod concurrency;
mod developer_scripts;
mod hardening;
mod mini_app_and_website;
mod mini_app_authorization;
mod mini_app_consents_migration;
mod mini_app_tokens_migration;
mod mini_apps;
mod oauth;
mod oauth_contract;
mod oauth_store;
mod reference;
mod revoke_every_token;
mod revoke_every_token_meanwhile;
mod secret_rotation;
mod tokens;
mod transfers;
mod webhook_destinations;
mod webhook_destinations_migration;
mod webhook_holders;
mod webhook_holders_migration;
mod webhook_retries_migration;
mod webhook_worker;
mod webhooks;
