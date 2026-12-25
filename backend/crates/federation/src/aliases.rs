//! The other accounts the owner of an account here says are theirs (`alsoKnownAs`), so that one of them can move here.
//! That is all it does: the other account's server sends the `Move`, and each follower's server asks this account's
//! document whether it confirms it.
use std::time::Duration;

use tokuly_core::prelude::*;
use tokuly_proto::federation::AccountAlias;

use crate::Federation;

/// Changes one account may make per hour (each is told to its followers' servers, an added one is looked up).
const CHANGES_PER_HOUR: u32 = 30;

impl Federation {
    async fn limit_alias_changes(&self, user_id: Uuid) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(&format!("federation:aliases:{user_id}"), CHANGES_PER_HOUR, Duration::from_secs(3600))
            .await
    }

    /// The actors of the accounts `user_id` says are theirs too, the first named first.
    pub(crate) async fn aliases_of(&self, user_id: Uuid) -> AppResult<Vec<String>> {
        Ok(sqlx::query_scalar(
            "SELECT actor_uri FROM federation_account_aliases WHERE user_id = $1 ORDER BY created_at, actor_uri",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    pub(crate) async fn alias_views(&self, user_id: Uuid) -> AppResult<Vec<AccountAlias>> {
        let rows: Vec<(String, String)> = sqlx::query_as(
            "SELECT actor_uri, address FROM federation_account_aliases WHERE user_id = $1
             ORDER BY created_at DESC, actor_uri",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|(actor_url, address)| AccountAlias { actor_url, address, ..Default::default() })
            .collect())
    }

    /// `AddAccountAlias`.
    pub(crate) async fn add_alias(&self, user_id: Uuid, typed: &str, requester: Option<&str>) -> AppResult<()> {
        let me = self.require_federating(user_id).await?;
        self.limit_alias_changes(user_id).await?;
        let other = self.successor_named(typed, requester).await?;
        let uri = self.uri_of(&other);
        ensure!(uri != self.urls.actor(me.actor_id), invalid, "ALIAS_IS_SELF", "that is this account");
        let mut tx = self.core.db.begin().await?;
        // Counted and stored one at a time.
        sqlx::query("SELECT 1 FROM federation_accounts WHERE user_id = $1 FOR UPDATE")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        let (named, already): (i64, bool) = sqlx::query_as(
            "SELECT count(*), COALESCE(bool_or(actor_uri = $2), false)
             FROM federation_account_aliases WHERE user_id = $1",
        )
        .bind(user_id)
        .bind(&uri)
        .fetch_one(&mut *tx)
        .await?;
        if already {
            return Ok(());
        }
        ensure!(
            named < i64::from(self.cfg.max_aliases),
            precondition,
            "ALIAS_LIMIT_REACHED",
            "you named as many other accounts as you may"
        );
        sqlx::query("INSERT INTO federation_account_aliases (user_id, actor_uri, address) VALUES ($1, $2, $3)")
            .bind(user_id)
            .bind(&uri)
            .bind(self.address_of(&other))
            .execute(&mut *tx)
            .await?;
        self.announce_soon(&mut tx, user_id).await?;
        tx.commit().await?;
        Ok(())
    }

    /// `RemoveAccountAlias`.
    pub(crate) async fn remove_alias(&self, user_id: Uuid, actor_url: &str) -> AppResult<()> {
        self.limit_alias_changes(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        sqlx::query("DELETE FROM federation_account_aliases WHERE user_id = $1 AND actor_uri = $2")
            .bind(user_id)
            .bind(actor_url)
            .execute(&mut *tx)
            .await?;
        self.announce_soon(&mut tx, user_id).await?;
        tx.commit().await?;
        Ok(())
    }
}
