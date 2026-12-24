//! The integration tests of `tokuly-identity` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod access_blocks;
mod birthdate;
mod challenge;
mod common;
mod connections;
mod device_accounts;
mod handoff;
mod identity;
mod minors;
mod profile_extras;
mod refresh;
mod registration;
mod secret_rotation;
mod verified_email;
