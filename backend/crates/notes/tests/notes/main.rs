//! The integration tests of `tokuly-notes` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod answers;
mod answers_removed;
mod antennas;
mod audiences;
mod channels;
mod clips;
mod common;
mod content;
mod drafts;
mod failing_account;
mod highlights;
mod lists;
mod mutes;
mod note_counts;
mod platform;
mod posting;
mod reactions;
mod reader_counts;
mod remote;
mod remote_polls;
mod restores;
mod stories;
mod story_visibility_migration;
mod timelines;
