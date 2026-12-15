//! What this crate needs from the social graph: the friends a person hands
//! to a mini app, and the blocks a bot carries from its owner.
//!
//! The graph belongs to the social domain, which this crate does not depend
//! on; the server bridges this trait to `tokuly_social::graph`
//! (`crates/server/src/bridges.rs`).
use std::collections::HashSet;

use async_trait::async_trait;
use tokuly_core::prelude::*;

#[async_trait]
pub trait SocialGraph: Send + Sync + 'static {
    /// The members of `candidates` who are friends of `user_id`.
    async fn friends_among(&self, user_id: Uuid, candidates: &[Uuid]) -> AppResult<HashSet<Uuid>>;

    /// A bot was made for, or handed between, `owners`: a block of its owner
    /// stands between the bot and the other side, so what the social domain
    /// cached about the bot's blocks is stale. Called after the commit.
    async fn bot_owner_changed(&self, bot_id: Uuid, owners: &[Uuid]) -> AppResult<()>;
}
