//! The integration tests of `tokuly-engagement` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod audit;
mod comments;
mod common;
mod custom_reactions;
mod interactions;
mod lifecycle;
mod links;
mod moderation;
mod restores;
mod revocation;
