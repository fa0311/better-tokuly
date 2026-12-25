//! What this domain needs from the social domain, which it does not depend on (the server bridges it,
//! `crates/server/src/bridges.rs`): who here follows or blocked an account here, and changing that as if the
//! people had done it themselves, for an account that moved ([`crate::leaving`], [`crate::moving`]).
use async_trait::async_trait;
use tokuly_core::prelude::*;

#[async_trait]
pub trait People: Send + Sync + 'static {
    /// Those here who follow `user_id`, by their ID, after `after`.
    async fn followers(&self, user_id: Uuid, after: Option<Uuid>, limit: i64) -> AppResult<Vec<Uuid>>;
    /// `follower` follows `new`, by the rules of every follow but its limits: it takes the place of another.
    /// `false`: the rules refuse it. Following already is no error.
    async fn follow_instead(&self, follower: Uuid, new: Uuid) -> AppResult<bool>;
    async fn unfollow(&self, follower: Uuid, old: Uuid) -> AppResult<()>;
    /// Those here who blocked `user_id`.
    async fn blockers(&self, user_id: Uuid) -> AppResult<Vec<Uuid>>;
    /// Whether one of the two blocked the other.
    async fn in_a_block(&self, one: Uuid, other: Uuid) -> AppResult<bool>;
    /// `blocker` blocks `new`. Blocking it already is no error.
    async fn block(&self, blocker: Uuid, new: Uuid) -> AppResult<()>;
}

/// Until the server connects the social domain: nobody follows anybody.
pub(crate) struct Nobody;

#[async_trait]
impl People for Nobody {
    async fn followers(&self, _: Uuid, _: Option<Uuid>, _: i64) -> AppResult<Vec<Uuid>> {
        Ok(Vec::new())
    }

    async fn follow_instead(&self, _: Uuid, _: Uuid) -> AppResult<bool> {
        Ok(false)
    }

    async fn unfollow(&self, _: Uuid, _: Uuid) -> AppResult<()> {
        Ok(())
    }

    async fn blockers(&self, _: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(Vec::new())
    }

    async fn in_a_block(&self, _: Uuid, _: Uuid) -> AppResult<bool> {
        Ok(false)
    }

    async fn block(&self, _: Uuid, _: Uuid) -> AppResult<()> {
        Ok(())
    }
}
