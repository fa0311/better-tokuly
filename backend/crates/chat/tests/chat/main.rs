//! The integration tests of `tokuly-chat` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod anonymous;
mod assist;
mod assist_admin;
mod bot;
mod bot_instructions;
mod bot_writing;
mod calls;
mod cleanup;
mod common;
mod conversations;
mod disappearing;
mod evidence;
mod invites;
mod jobs;
mod looked_up_unsent_migration;
mod message_use_migration;
mod messages;
mod notices;
mod reach;
mod search;
mod search_time_limit;
mod secret;
mod secret_keys_migration;
mod signals_pov;
mod view_once;
mod workers;
