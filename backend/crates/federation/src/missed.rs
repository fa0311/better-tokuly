//! What an account had to say to a server while nothing could be sent there.
//!
//! Two things stop everything for a server: staff suspend it ([`crate::instances`]), or the operator's switch for
//! federation is off. An `Update` of an account's actor or its farewell that meets one of them is cancelled, not kept
//! waiting, and where it was to go is marked (`federation_known_to.missed_since`) in the transaction that cancels it.
//! So what was queued counts as told unless this mark says otherwise, and `told_suspended` and `told_moved_to` of the
//! account need not say it for each server. The mark goes with the next `Update` or farewell queued for the address.
//!
//! As long as it stands, what telling that server takes is kept: the address, the key it knows
//! ([`crate::handover`]), and the row of an account that is off ([`Federation::purge`]).
//!
//! Every hour ([`Federation::tell_missed`]) the marked addresses that can be reached again are told how the account
//! stands now, whatever it was that they missed: one `Update` of the actor (the key, where the account lives, whether
//! it is suspended), or the farewell of an account that is off. Staff letting a server back only writes that down
//! (`federation_instances.let_back_at`); the pass then marks every address of it, because its follows ended with the
//! suspension and nothing of a changed profile was meant for it since.
use std::collections::BTreeMap;

use tokuly_core::{jobs::Turns, prelude::*};

use crate::{
    Federation,
    delivery::{Outgoing, host_of},
    documents, handover,
    instances::{Policy, covering_hosts},
    known_to,
};

/// Addresses told by one pass, as many as accounts elsewhere are read again by one ([`Federation::reread_followers`]).
const TOLD_AT_A_TIME: i64 = 500;

/// Why a delivery was cancelled that would have gone at another time.
pub(crate) const SERVER_SUSPENDED: &str = "the server is suspended";
pub(crate) const SWITCHED_OFF: &str = "the server does not federate";

/// Whether a delivery of `kind` that was cancelled for this reason leaves its server with something to hear.
pub(crate) fn is_missed(kind: &str, why: &str) -> bool {
    matches!(kind, "update_actor" | "delete_actor") && matches!(why, SERVER_SUSPENDED | SWITCHED_OFF)
}

impl Federation {
    /// Tells servers that can be reached again what they missed, [`TOLD_AT_A_TIME`] addresses at most, those that
    /// wait longest first. Every hour (`workers`); of two passes at once one tells each address.
    pub async fn tell_missed(&self) -> AppResult<()> {
        self.mark_let_back().await?;
        let marked: Vec<String> =
            sqlx::query_scalar("SELECT DISTINCT inbox FROM federation_known_to WHERE missed_since IS NOT NULL")
                .fetch_all(&self.core.db)
                .await?;
        let reachable = self.those_not_suspended(marked).await?;
        let due: Vec<(Uuid, String)> = sqlx::query_as(
            "SELECT k.user_id, k.inbox FROM federation_known_to k LEFT JOIN federation_accounts a USING (user_id)
             WHERE k.missed_since IS NOT NULL AND k.inbox = ANY($1)
               -- With the switch off a farewell goes out all the same, and nothing else.
               AND ($2 OR a.enabled IS NOT TRUE)
             ORDER BY k.missed_since, k.user_id, k.inbox LIMIT $3",
        )
        .bind(&reachable)
        .bind(self.cfg.enabled)
        .bind(TOLD_AT_A_TIME)
        .fetch_all(&self.core.db)
        .await?;
        let mut accounts: BTreeMap<Uuid, Vec<String>> = BTreeMap::new();
        for (user_id, inbox) in due {
            accounts.entry(user_id).or_default().push(inbox);
        }
        let mut turns = Turns::new("telling servers what they missed of an account");
        for (user_id, inboxes) in accounts {
            let told = self.tell_how_it_stands(user_id, &inboxes).await;
            if told.is_err() {
                turns.took(user_id, self.put_last(user_id, &inboxes).await);
            }
            turns.took(user_id, told);
        }
        turns.end()
    }

    /// What the account could not tell has its next turn behind the others, whose turns it would take every hour.
    async fn put_last(&self, user_id: Uuid, inboxes: &[String]) -> AppResult<()> {
        sqlx::query(
            "UPDATE federation_known_to SET missed_since = now()
             WHERE user_id = $1 AND inbox = ANY($2) AND missed_since IS NOT NULL",
        )
        .bind(user_id)
        .bind(inboxes)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Marks every address of the servers that were let back since the last pass, and of the names that were suspended
    /// with them. One that a decision of its own still suspends has its turn when that ends.
    async fn mark_let_back(&self) -> AppResult<()> {
        let let_back: Vec<(String, Time)> = sqlx::query_as(
            "SELECT host, let_back_at FROM federation_instances WHERE let_back_at IS NOT NULL AND policy <> 'suspend'",
        )
        .fetch_all(&self.core.db)
        .await?;
        if let_back.is_empty() {
            return Ok(());
        }
        let mut known: Vec<String> =
            sqlx::query_scalar("SELECT DISTINCT inbox FROM federation_known_to").fetch_all(&self.core.db).await?;
        known.retain(|inbox| {
            let covering = host_of(inbox).map(|host| covering_hosts(&host)).unwrap_or_default();
            let_back.iter().any(|(host, _)| covering.contains(host))
        });
        let known = self.those_not_suspended(known).await?;
        let (hosts, times): (Vec<String>, Vec<Time>) = let_back.into_iter().unzip();
        let mut tx = self.core.db.begin().await?;
        known_to::missed_at(&mut tx, &known).await?;
        // Suspended and let back again meanwhile, it has another turn.
        sqlx::query(
            "UPDATE federation_instances i SET let_back_at = NULL
             FROM unnest($1::text[], $2::timestamptz[]) AS t (host, at) WHERE i.host = t.host AND i.let_back_at = t.at",
        )
        .bind(hosts)
        .bind(times)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Queues for `inboxes`, as far as they are still marked, how the account stands now.
    async fn tell_how_it_stands(&self, user_id: Uuid, inboxes: &[String]) -> AppResult<()> {
        if let Some(standing) = self.as_it_stands(user_id).await? {
            let mut tx = standing.tx;
            let inboxes = known_to::still_missed(&mut tx, user_id, inboxes).await?;
            let update = documents::update_actor(&self.urls, standing.account.actor_id, standing.person, new_id());
            let out = Outgoing { user_id, kind: "update_actor", activity: &update, note: None };
            handover::tell_again(&mut tx, &out, &inboxes).await?;
            tx.commit().await?;
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let off: Option<(bool, Uuid)> =
            sqlx::query_as("SELECT enabled, actor_id FROM federation_accounts WHERE user_id = $1 FOR NO KEY UPDATE")
                .bind(user_id)
                .fetch_optional(&mut *tx)
                .await?;
        let actor_id = match off {
            Some((false, actor_id)) => actor_id,
            // Turned on since it was looked at: the next pass.
            Some((true, _)) => return Ok(()),
            // Its key is gone, and nobody would believe a word.
            None => {
                known_to::telling(&mut tx, user_id, inboxes).await?;
                tx.commit().await?;
                return Ok(());
            }
        };
        let inboxes = known_to::still_missed(&mut tx, user_id, inboxes).await?;
        let farewell = documents::delete_actor(&self.urls, actor_id, new_id());
        let out = Outgoing { user_id, kind: "delete_actor", activity: &farewell, note: None };
        handover::tell_again(&mut tx, &out, &inboxes).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Those of `inboxes` whose server is not suspended here.
    async fn those_not_suspended(&self, mut inboxes: Vec<String>) -> AppResult<Vec<String>> {
        let hosts: Vec<Option<String>> = inboxes.iter().map(|inbox| host_of(inbox)).collect();
        let policies = self.policies_of(hosts.iter().flatten().map(String::as_str)).await?;
        let mut hosts = hosts.into_iter();
        inboxes.retain(|_| {
            hosts
                .next()
                .flatten()
                .is_some_and(|host| policies.get(&host).is_none_or(|policy| *policy != Policy::Suspend))
        });
        Ok(inboxes)
    }
}
