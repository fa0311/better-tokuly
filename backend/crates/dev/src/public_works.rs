//! What a bot has in public under its own name: asked before it is handed
//! over, because its new owner's age decides about it from then on.
//!
//! Stamp packs and custom emoji belong to domains this crate does not depend
//! on; the server bridges this trait to them (`crates/server/src/bridges.rs`).
use async_trait::async_trait;
use tokuly_core::prelude::*;

#[async_trait]
pub trait PublicWorks: Send + Sync + 'static {
    /// Whether `account` has a stamp pack in the store or an emoji in the
    /// catalogue.
    async fn has_published(&self, account: Uuid) -> AppResult<bool>;
}
