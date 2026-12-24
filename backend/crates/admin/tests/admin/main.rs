//! The integration tests of `tokuly-admin` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod access_blocks;
mod announcements;
mod appeals;
mod appeals_alone;
mod birthdate;
mod client_errors;
mod common;
mod concurrency;
mod dead_letters;
mod flags;
mod moderation_actions;
mod moderation_queue;
mod reported_profile;
mod screening;
mod settings;
mod system;
mod users;
