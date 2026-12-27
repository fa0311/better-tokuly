//! The integration tests of `tokuly-core` as one test binary. Each module has an environment of its own (database,
//! streams, buckets, indexes), as if it were a binary of its own.
mod api_tokens;
mod bus;
mod dead_letters;
mod event_order;
mod held;
mod livekit;
mod moment;
mod pauses;
mod rate_limit;
mod request_limits;
mod session_state;
mod support;
