//! The integration tests of `tokuly-chat` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod assist;
mod assist_admin;
mod bot;
mod calls;
mod cleanup;
mod common;
mod conversations;
mod disappearing;
mod invites;
mod messages;
mod notices;
mod reach;
mod search;
mod secret;
mod signals_pov;
