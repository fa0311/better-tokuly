//! The integration tests of `tokuly-core` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes); a file that needs the whole process to itself stays next to this directory and says why.
mod api_tokens;
mod bus;
mod dead_letters;
mod event_order;
mod livekit;
mod rate_limit;
mod request_limits;
mod session_state;
mod support;
