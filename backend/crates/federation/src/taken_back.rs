//! What an account elsewhere took back stays away when it arrives after that.
//!
//! Servers send several activities at once and try again for days what they could not deliver, so an `Undo` or a
//! `Delete` can come before what it takes back, and what was taken here can come again when the answer to it was lost.
//! ActivityPub says nothing about either. As Mastodon does (`delete_upon_arrival`, `Tombstone`), the ID is remembered
//! ([`Federation::remember_taken_back`]) and refused ([`was_taken_back`]). Both, and what stores or removes the thing
//! itself, happen under [`hold`]: two at the same moment go one after the other.
use std::time::Duration;

use serde_json::Value;
use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{Federation, remote::RemoteActor};

/// How long an ID is remembered: longer than other servers try. Mastodon gives up after 16 retries, some three days,
/// Misskey after 12 attempts, a day and a half.
const REMEMBERED: &str = "4 days";
/// The most IDs one account, and one server, has remembered a day. Beyond that what is taken back still goes; only
/// what would arrive after it is taken.
const PER_ACCOUNT_PER_DAY: u32 = 1_000;
const PER_HOST_PER_DAY: u32 = 20_000;
/// The longest ID kept or looked for.
const MAX_ID_BYTES: usize = 2048;

/// The ID of an activity or object, if it has a usable one.
pub(crate) fn usable_id(id: Option<&str>) -> Option<&str> {
    id.filter(|id| !id.is_empty() && id.len() <= MAX_ID_BYTES)
}

/// Holds what `actor_uri` calls `id` for the rest of `tx`. Before every other lock.
pub(crate) async fn hold(tx: &mut PgConnection, actor_uri: &str, id: &str) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('federation-said:' || $1 || E'\\n' || $2, 0))")
        .bind(actor_uri)
        .bind(id)
        .execute(tx)
        .await?;
    Ok(())
}

/// Whether `actor_uri` took `id` back already. Held from here on ([`hold`]).
pub(crate) async fn was_taken_back(tx: &mut PgConnection, actor_uri: &str, id: &str) -> AppResult<bool> {
    hold(&mut *tx, actor_uri, id).await?;
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM federation_taken_back WHERE digest = sha256(convert_to($1 || E'\\n' || $2, 'UTF8')))",
    )
    .bind(actor_uri)
    .bind(id)
    .fetch_one(tx)
    .await?)
}

/// [`was_taken_back`], for the one time it is said: Misskey gives every follow of one account by another the same ID, so
/// the next one is a new follow.
pub(crate) async fn was_taken_back_once(tx: &mut PgConnection, actor_uri: &str, id: &str) -> AppResult<bool> {
    hold(&mut *tx, actor_uri, id).await?;
    let known =
        sqlx::query("DELETE FROM federation_taken_back WHERE digest = sha256(convert_to($1 || E'\\n' || $2, 'UTF8'))")
            .bind(actor_uri)
            .bind(id)
            .execute(tx)
            .await?;
    Ok(known.rows_affected() > 0)
}

impl Federation {
    /// `signer` took `id` back: it is refused if it arrives (again). The caller holds it ([`hold`]).
    pub(crate) async fn remember_taken_back(
        &self,
        tx: &mut PgConnection,
        signer: &RemoteActor,
        id: &str,
    ) -> AppResult<()> {
        let day = Duration::from_secs(24 * 3600);
        for (whose, most) in [(&signer.uri, PER_ACCOUNT_PER_DAY), (&signer.host, PER_HOST_PER_DAY)] {
            if self.core.cache.allowance(&format!("federation:taken-back:{whose}"), most, day).await?.is_some() {
                tracing::debug!(actor = %signer.uri, "federation: too much taken back to remember all of it");
                return Ok(());
            }
        }
        sqlx::query(
            "INSERT INTO federation_taken_back (digest) VALUES (sha256(convert_to($1 || E'\\n' || $2, 'UTF8')))
             ON CONFLICT (digest) DO UPDATE SET taken_back_at = now()",
        )
        .bind(&signer.uri)
        .bind(id)
        .execute(tx)
        .await?;
        Ok(())
    }

    /// Whether `undo`, of the follow `follow_id`, was done here before and only comes again; from now on it was. Misskey
    /// gives the next follow the same ID, and its `Undo` too: only `published` tells one `Undo` from the next, and one
    /// without is taken for new.
    pub(crate) async fn undone_before(
        &self,
        tx: &mut PgConnection,
        signer: &RemoteActor,
        undo: &Value,
        follow_id: &str,
    ) -> AppResult<bool> {
        let Some(published) = undo["published"].as_str() else { return Ok(false) };
        let this = format!("{follow_id}\n{published}");
        if was_taken_back(&mut *tx, &signer.uri, &this).await? {
            return Ok(true);
        }
        self.remember_taken_back(tx, signer, &this).await?;
        Ok(false)
    }

    /// Forgets what no server sends any more. The hourly housekeeping (`workers`).
    pub async fn forget_taken_back(&self) -> AppResult<()> {
        sqlx::query("DELETE FROM federation_taken_back WHERE taken_back_at < now() - $1::interval")
            .bind(REMEMBERED)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }
}
