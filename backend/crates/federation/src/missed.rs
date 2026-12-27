//! What an account had to say to a server while nothing could be sent there.
//!
//! Two things stop everything but what takes something back: staff suspend the server ([`crate::instances`]), or the
//! operator's switch for federation is off. An `Update` of an account's actor that meets one of them is cancelled, not
//! kept waiting, and where it was to go is marked (`federation_known_to.missed_since`) in the transaction that cancels
//! it. So what was queued counts as told unless this mark says otherwise, and `told_suspended`, `told_moved_to` and
//! `announced` of the account need not say it for each server. The mark goes with the next `Update` or farewell queued
//! for the address.
//!
//! As long as it stands, the key that server knows is kept ([`crate::handover`]). The mark of an account that is off
//! means nothing: its farewell goes to every server at once, a suspended one too, and turned on again it tells everyone.
//!
//! Every hour ([`Federation::tell_missed`]) the marked addresses that can be reached again are told how the account
//! stands now, whatever it was that they missed: one `Update` of the actor (the key, the profile, where the account
//! lives, whether it is suspended). Staff letting a server back only writes that down
//! (`federation_instances.let_back_at`); the pass then marks every address of it, because its follows ended with the
//! suspension and nothing of a changed profile was meant for it since.
//!
//! The withdrawal of a note goes to a suspended server at once, but one that does not know the account's key may not
//! believe it. It is owed then ([`Outcome::Owed`](crate::delivery::Outcome::Owed)), and the same pass sends it again, after that `Update`.
//! An edit of a note, or a poll's counts, that a server which holds the note could not be told is owed too, the newest alone.
use std::collections::BTreeMap;

use tokuly_core::{jobs::Turns, prelude::*};

use crate::{
    Federation,
    delivery::host_of,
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
    kind == "update_actor" && matches!(why, SERVER_SUSPENDED | SWITCHED_OFF)
}

impl Federation {
    /// Tells servers that can be reached again what they missed, [`TOLD_AT_A_TIME`] addresses at most, those that
    /// wait longest first. Every hour (`workers`); of two passes at once one tells each address.
    pub async fn tell_missed(&self) -> AppResult<()> {
        if !self.cfg.enabled {
            return Ok(());
        }
        self.mark_let_back().await?;
        let marked: Vec<String> =
            sqlx::query_scalar("SELECT DISTINCT inbox FROM federation_known_to WHERE missed_since IS NOT NULL")
                .fetch_all(&self.core.db)
                .await?;
        let reachable = self.those_not_suspended(marked).await?;
        let due: Vec<(Uuid, String)> = sqlx::query_as(
            "SELECT k.user_id, k.inbox FROM federation_known_to k JOIN federation_accounts a USING (user_id)
             WHERE k.missed_since IS NOT NULL AND k.inbox = ANY($1) AND a.enabled
             ORDER BY k.missed_since, k.user_id, k.inbox LIMIT $2",
        )
        .bind(&reachable)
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
        // After the `Update`s are queued, so that it waits for them.
        let owed_to = self.those_not_suspended(self.owed_to().await?).await?;
        self.send_owed(&owed_to, TOLD_AT_A_TIME).await?;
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
        let is_of = |inbox: &str, servers: &[String]| {
            host_of(inbox).is_some_and(|host| covering_hosts(&host).iter().any(|name| servers.contains(name)))
        };
        let (hosts, times): (Vec<String>, Vec<Time>) = let_back.into_iter().unzip();
        known.retain(|inbox| is_of(inbox, &hosts));
        let mut known = self.those_not_suspended(known).await?;
        let mut tx = self.core.db.begin().await?;
        // Taken before anything is marked, in the order a decision about a server locks the two. Of two passes at once
        // one marks: the other would mark again what the first has told by then. Suspended and let back again meanwhile,
        // a server has another turn.
        let taken: Vec<String> = sqlx::query_scalar(
            "UPDATE federation_instances i SET let_back_at = NULL FROM (
                 SELECT f.host FROM federation_instances f
                 JOIN unnest($1::text[], $2::timestamptz[]) AS t (host, at) ON f.host = t.host AND f.let_back_at = t.at
                 ORDER BY f.host FOR UPDATE OF f) locked
             WHERE i.host = locked.host RETURNING i.host",
        )
        .bind(hosts)
        .bind(times)
        .fetch_all(&mut *tx)
        .await?;
        known.retain(|inbox| is_of(inbox, &taken));
        known_to::missed_at(&mut tx, &known).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Queues for `inboxes`, as far as they are still marked, how the account stands now.
    async fn tell_how_it_stands(&self, user_id: Uuid, inboxes: &[String]) -> AppResult<()> {
        // Turned off or erased since it was looked at: its farewell says all.
        let Some(standing) = self.as_it_stands(user_id).await? else { return Ok(()) };
        let mut tx = standing.tx;
        let inboxes = known_to::still_missed(&mut tx, user_id, inboxes).await?;
        let update = documents::update_actor(&self.urls, standing.account.actor_id, standing.person, new_id());
        handover::tell_again(&mut tx, user_id, &update, &inboxes).await?;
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
