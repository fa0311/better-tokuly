//! What an account elsewhere took back stays away when it arrives after that.
//!
//! Servers send several activities at once and try again for days what they could not deliver, so an `Undo` or a
//! `Delete` can come before what it takes back, and what was taken here can come again when the answer to it was lost.
//! ActivityPub says nothing about either. As Mastodon does (`delete_upon_arrival`, `Tombstone`), the ID is remembered
//! ([`Federation::remember_taken_back`]) and refused ([`was_taken_back`]). Both, and what stores or removes the thing
//! itself, happen under [`hold`]: two at the same moment go one after the other.
//!
//! A follow is not known by its ID: Misskey up to 13.11.2 gives every follow of one account by another the same one, and
//! from 13.11.3 to 2026.11, as Sharkey does, its `Undo` names one that no `Follow` has. So that it was taken back is
//! remembered of the two accounts ([`Federation::remember_follow_taken_back`]), for as long as the two activities can
//! change places, and a `Follow` that comes meanwhile is answered with `Reject`: its server then knows that it does not
//! follow, whichever follow it meant.
use std::time::Duration;

use serde_json::Value;
use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{Federation, remote::RemoteActor};

/// How long an ID is remembered: longer than other servers try. Mastodon gives up after 16 retries, some three days,
/// Misskey after 12 attempts, a day and a half.
const REMEMBERED: &str = "4 days";
/// How long a follow is refused after an `Undo` that found none: what is sent at the same moment, tried again a few times
/// (Mastodon and Misskey do within the first minutes), arrives by then. Longer would only refuse who wants to follow again.
const FOLLOW_REFUSED: &str = "10 minutes";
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

/// What the memory calls the follow of `user_id` by the account it is kept for.
fn follow_of(user_id: Uuid) -> String {
    format!("follow of {user_id}")
}

/// Whether `actor_uri` took back its follow of `user_id`, or just this one (`follow_id`, by an `Undo` that names nothing
/// else), so lately that the `Follow` may only be late. The caller holds both ([`hold`],
/// [`hold_followers`](crate::follow_requests::hold_followers)).
pub(crate) async fn follow_was_taken_back(
    tx: &mut PgConnection,
    actor_uri: &str,
    user_id: Uuid,
    follow_id: &str,
) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM federation_taken_back, unnest($2::text[]) AS said
                        WHERE digest = sha256(convert_to($1 || E'\\n' || said, 'UTF8'))
                          AND taken_back_at > now() - $3::interval)",
    )
    .bind(actor_uri)
    .bind([follow_of(user_id).as_str(), follow_id].as_slice())
    .bind(FOLLOW_REFUSED)
    .fetch_one(tx)
    .await?)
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

    /// `signer` took back its follow of `user_id`, and there was none: one that arrives now is refused for a while
    /// ([`follow_was_taken_back`]). The caller holds the followers.
    pub(crate) async fn remember_follow_taken_back(
        &self,
        tx: &mut PgConnection,
        signer: &RemoteActor,
        user_id: Uuid,
    ) -> AppResult<()> {
        self.remember_taken_back(tx, signer, &follow_of(user_id)).await
    }

    /// Whether `undo`, of what it calls `follow_id`, was done here before and only comes again; from now on it was. Before
    /// 2026.12 Misskey names every follow of two accounts the same in its `Undo`, and the `Undo` too: only `published` tells
    /// one from the next, and one without is taken for new.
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
