//! Settlement of admitted impressions.
//!
//! Settlement is deliberately two-phase. A claim transaction selects a batch,
//! writes a settlement intent and moves the carry in one atomic step. Only
//! then is the wallet asked for the grant, with the intent's deterministic
//! key. A crash anywhere after the claim is recovered from the intent row:
//! the same grant key is retried (the ledger replays it) and the same batch is
//! finalized. The reverse order would make a crash able to lose money.
//!
//! Impression rows are evidence for the caps and the batch, not a history:
//! a settled row is deleted once it is older than the caps' 24-hour window.
//! The settlement rows stay as the record of what was paid and why.
use sqlx::{Postgres, Transaction};
use tokuly_core::{jobs::Turns, prelude::*};
use tokuly_identity::users;
use tokuly_wallet::ledger;
use uuid::Uuid;

use crate::Monetization;

/// Impressions per settlement batch. Even at the maximum accepted RPM this
/// stays far below the wallet's maximum movement amount.
const BATCH_SIZE: i64 = 1000;

#[derive(Debug, Clone, sqlx::FromRow)]
struct Settlement {
    id: Uuid,
    creator_id: Uuid,
    content_type: String,
    impressions: i64,
    rpm_coins: i64,
    carry_before: i64,
    coins: i64,
    carry_after: i64,
    idempotency_key: String,
}

/// Whose impressions, of which kind: what one settlement is about.
#[derive(Debug, Clone, sqlx::FromRow)]
struct Pair {
    creator_id: Uuid,
    content_type: String,
}

const SETTLEMENT_COLUMNS: &str =
    "id, creator_id, content_type, impressions, rpm_coins, carry_before, coins, carry_after, idempotency_key";

impl Monetization {
    /// Settles every batch currently pending: first the intents an earlier
    /// round could not complete, then what is claimed now. Returns how many
    /// settlement intents this call finalized. Safe to call again, and from
    /// two processes at once: completed rows are not selected and wallet
    /// grants are keyed.
    ///
    /// A settlement that fails is passed over: its intent stays, with its
    /// amount and its key, for the next round, and everybody else is paid. The
    /// first failure is returned at the end. Amounts do not depend on who is
    /// paid first: the carry moves when a batch is claimed, not when it is paid.
    pub async fn settle_pending(&self) -> AppResult<u64> {
        let mut turns = Turns::new("settling the impressions of a creator");
        let mut finalized = 0;
        // Off: nothing is claimed or granted; only the forgetting below runs.
        if self.cfg.enabled {
            let settled = self.settle_each(&mut turns, &mut finalized).await;
            turns.took("looking for what is pending", settled);
        }
        turns.took("forgetting what is settled", self.forget_settled().await);
        turns.end().map(|()| finalized)
    }

    /// Gives every pending settlement one turn. Fails only when what is
    /// pending cannot be read.
    async fn settle_each(&self, turns: &mut Turns, finalized: &mut u64) -> AppResult<()> {
        for settlement in self.incomplete().await? {
            let id = settlement.id;
            *finalized += u64::from(turns.took(id, self.finish(settlement).await).is_some());
        }
        let mut passed_over = Vec::new();
        while let Some((pair, claimed)) = self.claim_next(&passed_over).await? {
            let claimed = turns.took(format_args!("{} of {}", pair.content_type, pair.creator_id), claimed);
            match claimed {
                Some(settlement) => {
                    let id = settlement.id;
                    *finalized += u64::from(turns.took(id, self.finish(settlement).await).is_some());
                }
                // Its impressions are the oldest still, and would be next again.
                None => passed_over.push(pair),
            }
        }
        Ok(())
    }

    /// Deletes settled impressions the caps no longer look at, and takedown
    /// records older than any view event still in flight. Runs while the
    /// program is off too: switching it off must not keep who watched what.
    pub async fn forget_settled(&self) -> AppResult<u64> {
        sqlx::query("DELETE FROM monetization_takedowns WHERE taken_down_at < now() - interval '30 days'")
            .execute(&self.core.db)
            .await?;
        Ok(sqlx::query(
            "DELETE FROM monetization_impressions
             WHERE settled_at IS NOT NULL AND occurred_at < now() - interval '24 hours'",
        )
        .execute(&self.core.db)
        .await?
        .rows_affected())
    }

    /// The intents that are not completed, oldest first. All of them: those
    /// that keep failing would take the places of a limit.
    async fn incomplete(&self) -> AppResult<Vec<Settlement>> {
        let sql =
            format!("SELECT {SETTLEMENT_COLUMNS} FROM monetization_settlements WHERE completed_at IS NULL ORDER BY id");
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql)).fetch_all(&self.core.db).await?)
    }

    /// Claims a batch of the creator/type pair of the oldest pending
    /// impression whose pair is not among `passed_over`; the pair, and how
    /// claiming went. `None` when nothing is pending. That impression is found
    /// on its own index and locked with `SKIP LOCKED`, so a round neither scans
    /// every pending row nor stops early because another worker holds one
    /// pair: it moves on to the next.
    async fn claim_next(&self, passed_over: &[Pair]) -> AppResult<Option<(Pair, AppResult<Settlement>)>> {
        let (creators, types): (Vec<Uuid>, Vec<&str>) =
            passed_over.iter().map(|pair| (pair.creator_id, pair.content_type.as_str())).unzip();
        let mut tx = self.core.db.begin().await?;
        let candidate: Option<Pair> = sqlx::query_as(
            "SELECT creator_id, content_type
             FROM monetization_impressions
             WHERE settled_at IS NULL AND settlement_id IS NULL
               AND (creator_id, content_type) NOT IN (SELECT * FROM unnest($1::uuid[], $2::text[]))
             ORDER BY id
             LIMIT 1
             FOR UPDATE SKIP LOCKED",
        )
        .bind(creators)
        .bind(types)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(pair) = candidate else { return Ok(None) };
        let claimed = self.claim(tx, &pair).await;
        Ok(Some((pair, claimed)))
    }

    /// Claims at most [`BATCH_SIZE`] unlinked impressions of `pair`, of which
    /// `tx` holds the oldest, and commits. The carry row is locked before the
    /// rest of the batch in every worker, so concurrent workers cannot reorder
    /// carry arithmetic.
    async fn claim(&self, mut tx: Transaction<'_, Postgres>, pair: &Pair) -> AppResult<Settlement> {
        let Pair { creator_id, content_type } = pair;
        let creator_id = *creator_id;
        sqlx::query("INSERT INTO monetization_carry (creator_id, content_type) VALUES ($1, $2) ON CONFLICT DO NOTHING")
            .bind(creator_id)
            .bind(content_type)
            .execute(&mut *tx)
            .await?;
        let carry_before: i64 = sqlx::query_scalar(
            "SELECT remainder FROM monetization_carry WHERE creator_id = $1 AND content_type = $2 FOR UPDATE",
        )
        .bind(creator_id)
        .bind(content_type)
        .fetch_one(&mut *tx)
        .await?;

        let ids: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM monetization_impressions
             WHERE creator_id = $1 AND content_type = $2 AND settled_at IS NULL AND settlement_id IS NULL
             ORDER BY id
             LIMIT $3
             FOR UPDATE SKIP LOCKED",
        )
        .bind(creator_id)
        .bind(content_type)
        .bind(BATCH_SIZE)
        .fetch_all(&mut *tx)
        .await?;

        // Read again at settlement, by the rule of admission: losing the
        // verification or being suspended stops what is not settled yet, and
        // getting either back later does not pay what was closed meanwhile.
        let payable = users::verified_among(&mut *tx, &[creator_id]).await?.contains(&creator_id);
        let rpm = self.rpm(content_type);
        let impressions = ids.len() as i64;
        let (coins, carry_after) = if payable {
            let scaled = impressions * rpm + carry_before;
            (scaled / 1000, scaled % 1000)
        } else {
            // These impressions never become payable later. Carry already
            // earned by earlier batches is not erased by one that pays
            // nothing; it sleeps until the creator can be paid again.
            (0, carry_before)
        };

        // The batch's bucket is its first impression: stable before the claim
        // is written, unlike a random settlement ID, and unique even when one
        // settlement round takes several batches of one creator/type pair.
        let bucket = ids.first().copied().expect("the oldest impression of the pair is held");
        let settlement_id = Uuid::now_v7();
        let key = format!("{}:{creator_id}:{}", ledger_reason(content_type), bucket.simple());
        let insert = format!(
            "INSERT INTO monetization_settlements
                 (id, creator_id, content_type, impressions, rpm_coins, carry_before, coins, carry_after, idempotency_key)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING {SETTLEMENT_COLUMNS}"
        );
        let settlement: Settlement = sqlx::query_as(sqlx::AssertSqlSafe(insert))
            .bind(settlement_id)
            .bind(creator_id)
            .bind(content_type)
            .bind(impressions)
            .bind(rpm)
            .bind(carry_before)
            .bind(coins)
            .bind(carry_after)
            .bind(&key)
            .fetch_one(&mut *tx)
            .await?;

        sqlx::query("UPDATE monetization_impressions SET settlement_id = $2 WHERE id = ANY($1)")
            .bind(&ids)
            .bind(settlement_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE monetization_carry SET remainder = $3 WHERE creator_id = $1 AND content_type = $2")
            .bind(creator_id)
            .bind(content_type)
            .bind(carry_after)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(settlement)
    }

    /// Grants and finalizes one claimed settlement. A deleted creator and a
    /// bot are permanent no-payout cases; after a database or wallet failure the
    /// intent stays incomplete and the next settlement round tries again.
    async fn finish(&self, settlement: Settlement) -> AppResult<()> {
        let mut granted_entry = None;
        if settlement.coins > 0 {
            let memo = serde_json::json!({
                "settlement_id": settlement.id,
                "content_type": settlement.content_type,
                "impressions": settlement.impressions,
                "rpm_coins": settlement.rpm_coins,
                "carry_before": settlement.carry_before,
                "carry_after": settlement.carry_after,
            });
            match ledger::grant_earnings(
                &self.core,
                settlement.creator_id,
                settlement.coins,
                &ledger_reason(&settlement.content_type),
                &settlement.idempotency_key,
                memo,
            )
            .await
            {
                Ok((entry_id, _)) => granted_entry = Some(entry_id),
                Err(e) if e.reason == ledger::ACCOUNT_CLOSED || e.reason == ledger::NOT_FOR_BOTS => {}
                Err(e) => return Err(e),
            }
        }

        let mut tx = self.core.db.begin().await?;
        sqlx::query(
            "UPDATE monetization_settlements
             SET completed_at = now(), granted_entry_id = COALESCE($2, granted_entry_id)
             WHERE id = $1",
        )
        .bind(settlement.id)
        .bind(granted_entry)
        .execute(&mut *tx)
        .await?;
        sqlx::query(
            "UPDATE monetization_impressions SET settled_at = COALESCE(settled_at, now()) WHERE settlement_id = $1",
        )
        .bind(settlement.id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }
}

/// The wallet reason of a grant: `monetization.impressions.<type>`, by the
/// wallet's `<domain>.<thing>[.<detail>]` rule. Permanent once written.
pub fn ledger_reason(content_type: &str) -> String {
    format!("monetization.impressions.{content_type}")
}

#[cfg(test)]
mod tests {
    #[test]
    fn grants_name_the_domain_first() {
        assert_eq!(super::ledger_reason("video"), "monetization.impressions.video");
    }

    #[test]
    fn rpm_carry_arithmetic_is_exact() {
        // 1 impression at 10 coins/1000 is 10 milli-coins. After 99 more,
        // the accumulated 1000 milli-coins become exactly one coin.
        let mut carry = 0;
        let mut coins = 0;
        for _ in 0..100 {
            let scaled = 10 + carry;
            coins += scaled / 1000;
            carry = scaled % 1000;
        }
        assert_eq!((coins, carry), (1, 0));
    }
}
