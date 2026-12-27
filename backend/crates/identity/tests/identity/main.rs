//! The integration tests of `tokuly-identity` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod access_blocks;
mod birthdate;
mod challenge;
mod common;
mod connections;
mod device_accounts;
mod existing;
mod failing_account;
mod handoff;
mod identity;
mod leak;
mod mails;
mod minors;
mod one_set_of_defaults_migration;
mod profile_extras;
mod refresh;
mod registration;
mod secret_rotation;
mod sign_out_cut_off;
mod summary_version;
mod verified_email;
