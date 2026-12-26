//! Integration tests of the moments domain against the dev infrastructure
//! (one test binary, each module with a database of its own; see `common`).
//!
//! Prompts are sent by calling the job's handler (`Moments::send_prompt`)
//! and events are fed through `Moments::handle_event`, as the workers would.
mod common;
mod day_video;
mod days;
mod failing_row;
mod lifecycle;
mod posting;
mod reactions;
mod staff;
mod viewing;
mod vlog_groups;
mod vlogs;
