//! Whether an account still exists, asked by whoever writes down an ID that was stored before.
//!
//! Messages and posts outlive the account of their author and go on holding its ID. A moderation case, a report or a log
//! entry made from one of them is new, and must not name an erased person. In SQL that is `existing_account(id)` and
//! `existing_accounts(ids)`, called in the statement that writes; this is the same question for code that needs the
//! answer. Either way it holds until the transaction ends: an erasure waits for it, and the domains are told to take the
//! account out after what was written.
use sqlx::PgExecutor;
use tokuly_core::prelude::*;

/// `account`, unless it was erased or never was.
pub async fn account<'e, E: PgExecutor<'e>>(executor: E, account: Uuid) -> AppResult<Option<Uuid>> {
    Ok(sqlx::query_scalar("SELECT existing_account($1)").bind(account).fetch_one(executor).await?)
}
