//! The integration tests of `tokuly-identity` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod access_blocks;
mod birthdate;
mod challenge;
mod common;
mod connections;
mod device_accounts;
mod handoff;
mod identity;
mod leak;
mod mails;
mod minor_defaults_migration;
mod minors;
mod profile_extras;
mod refresh;
mod registration;
mod secret_rotation;
mod sign_out_cut_off;
mod verified_email;
