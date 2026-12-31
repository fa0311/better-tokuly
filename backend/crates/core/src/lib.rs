//! Shared foundation for every Tokuly backend crate.
//!
//! - [`Core`] bundles the infrastructure clients (database, cache, bus,
//!   storage, tokens, mail, analytics, search).
//! - [`error`] defines [`AppError`], which converts into Connect errors.
//! - [`ctx`] gives RPC handlers the caller identity; [`auth`] and
//!   [`api_tokens`] establish it from a session token or an API token.
//! - [`events`] / [`jobs`] / [`realtime`] are the three ways domains talk to
//!   each other and to clients asynchronously; [`model_calls`] asks a model
//!   while somebody waits.
//! - [`livekit`] mints access tokens for voice and video rooms and talks to
//!   LiveKit's room service.
pub mod activity_kinds;
pub mod adults_only;
pub mod analytics;
pub mod api_access;
pub mod api_tokens;
pub mod auth;
pub mod backlog;
pub mod bus;
pub mod cache;
pub mod calendar;
pub mod color;
pub mod comment_counts;
pub mod config;
pub mod content_tables;
pub mod copies;
mod core;
pub mod ctx;
pub mod dated;
pub mod db;
pub mod dead_letters;
pub mod egress;
pub mod emoji;
pub mod error;
pub mod events;
pub mod export;
pub mod flags;
pub mod geoindex;
pub mod hashtags;
pub mod host;
pub mod html;
pub mod ids;
pub mod job_coverage;
pub mod jobs;
pub mod keys;
pub mod language;
pub mod limits;
pub mod link_names;
pub mod links;
pub mod livekit;
pub mod mail;
pub mod mini_app_card;
pub mod model_calls;
pub mod models;
pub mod names;
mod once_a_minute;
pub mod origins;
pub mod outbound;
pub mod outings;
pub mod page;
pub mod pages;
pub mod presence;
pub mod proxies;
pub mod realtime;
pub mod rekey;
pub mod request_limits;
pub mod rpc;
pub mod saves;
pub mod server_locale;
pub mod session_state;
pub mod settings;
pub mod staff_changes;
pub mod staff_looks;
pub mod storage;
pub mod subject;
pub mod takedown;
pub mod telemetry;
pub mod text;
pub mod text_tables;
pub mod time;
mod to_end;
pub mod together;
pub mod validation;
pub mod view_events;
pub mod wheres;

pub use crate::core::{Core, CoreInner, SESSIONS_CUT_OFF_MARGIN};
pub use crate::error::{AppError, AppResult};
pub use crate::to_end::to_end;

/// The handful of names nearly every domain module needs.
pub mod prelude {
    pub use crate::auth::AuthContext;
    pub use crate::core::Core;
    pub use crate::ctx::CtxExt as _;
    pub use crate::error::{AppError, AppResult, OrNotFound as _};
    pub use crate::events::Key;
    pub use crate::ids::{new_id, parse_id, parse_ids, parse_opt_id};
    pub use crate::limits::{self, Limit};
    pub use crate::page::Page;
    pub use crate::rpc::{handle, ok};
    pub use crate::time::{Time, from_ts, now, opt_ts, ts};
    pub use crate::{bail, ensure};
    pub use uuid::Uuid;
}
