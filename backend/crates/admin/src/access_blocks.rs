//! Access blocks as the staff see them: making and lifting them with their
//! audit entries, the addresses a suspended account signed in from, and
//! forgetting what ended.
//!
//! Identity owns the blocks and asks them (`tokuly_identity::access_blocks`).
//! What this module adds is who made one and why, and a second question before
//! somebody locks themselves out. No block and no entry about one names the
//! account it was made for: an address must not lead to people.
use std::{net::IpAddr, time::Duration};

use chrono::Utc;
use tokuly_core::{prelude::*, proxies};
use tokuly_identity::access_blocks::{self, Block, NewBlock, Target};
use tokuly_proto::admin::{AccessBlock, AccessBlockKind, AccessBlockRisk};

use crate::{
    Admin,
    audit::{ACCESS_BLOCK, Audit},
    sanctions,
    staff::Staff,
};

const MIN_BLOCK_SECONDS: i64 = 3600;
const MAX_BLOCK_SECONDS: i64 = 365 * 24 * 3600;

/// How long a timed block lasts: one hour to 365 days.
pub(crate) fn block_duration(seconds: i64) -> AppResult<chrono::Duration> {
    ensure!(
        (MIN_BLOCK_SECONDS..=MAX_BLOCK_SECONDS).contains(&seconds),
        invalid,
        "BLOCK_DURATION_INVALID",
        "a block lasts between 1 hour and 365 days"
    );
    Ok(chrono::Duration::seconds(seconds))
}

fn state(block: &Block, target: &Target) -> serde_json::Value {
    serde_json::json!({
        "target": target.to_string(),
        "covers_sign_in": block.covers_sign_in,
        "from_suspension": block.from_suspension,
        "expires_at": block.expires_at,
    })
}

/// A block to make, as a moderator asked for it.
pub(crate) struct Wanted {
    pub target: Target,
    pub covers_sign_in: bool,
    pub reason: String,
    pub duration: Option<chrono::Duration>,
}

impl Admin {
    /// Whom `target` would stop besides the person it is meant for.
    pub(crate) async fn block_risks(&self, staff: &Staff, target: &Target) -> AppResult<Vec<AccessBlockRisk>> {
        let mut risks = Vec::new();
        if target.covers(staff.ip.parse::<IpAddr>().ok(), None) {
            risks.push(AccessBlockRisk::ACCESS_BLOCK_RISK_OWN_ADDRESS);
        }
        if let Target::Network(network) = target
            && (proxies::holds_internal(network)
                || self.core.cfg.trusted_proxies().map_err(AppError::internal)?.any_in(network))
        {
            risks.push(AccessBlockRisk::ACCESS_BLOCK_RISK_INTERNAL_ADDRESS);
        }
        if matches!(target, Target::Domain(_)) {
            let own = self.target(staff.id).await?.email;
            if target.covers(None, own.as_deref()) {
                risks.push(AccessBlockRisk::ACCESS_BLOCK_RISK_OWN_MAIL_DOMAIN);
            }
            if self.identity.is_own_domain(target) {
                risks.push(AccessBlockRisk::ACCESS_BLOCK_RISK_SERVER_DOMAIN);
            }
        }
        Ok(risks)
    }

    pub(crate) async fn create_block(&self, staff: &Staff, wanted: &Wanted) -> AppResult<Block> {
        self.limit_sanctions(staff).await?;
        let mut tx = self.core.db.begin().await?;
        let new = NewBlock {
            target: &wanted.target,
            covers_sign_in: wanted.covers_sign_in,
            reason: &wanted.reason,
            from_suspension: false,
            created_by: staff.id,
            expires_at: wanted.duration.map(|length| Utc::now() + length),
        };
        let block = access_blocks::create_on(&mut tx, &new).await?;
        Audit::by(staff, "access_block.created")
            .access_block(block.id)
            .reason(&wanted.reason)
            .after(state(&block, &wanted.target))
            .record(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(block)
    }

    /// Lifts a block for whoever runs the server's command line, who may be
    /// the one it locked out. Returns what it was about.
    pub async fn lift_block_from_server(&self, id: Uuid) -> AppResult<Target> {
        self.lift_block(None, id, "lifted from the server (tokuly access-blocks lift)").await?.target()
    }

    /// Lifts a block for a staff member (`None`: from the command line).
    pub(crate) async fn lift_block(&self, staff: Option<&Staff>, id: Uuid, note: &str) -> AppResult<Block> {
        let mut tx = self.core.db.begin().await?;
        let block = access_blocks::lift_on(&mut tx, id, staff.map(|s| s.id)).await?;
        let entry = match staff {
            Some(staff) => Audit::by(staff, "access_block.lifted"),
            None => Audit::system("access_block.lifted"),
        };
        entry.access_block(id).reason(note).before(state(&block, &block.target()?)).record(&mut *tx).await?;
        tx.commit().await?;
        Ok(block)
    }

    /// The suspended account whose addresses `staff` may see and block. Not where
    /// the suspension does not say who suspended, and when (`logs.rs`): the block
    /// of one of its addresses says both.
    pub(crate) async fn suspended_target(&self, staff: &Staff, user_id: Uuid) -> AppResult<sanctions::Target> {
        let target = self.target(user_id).await?;
        Self::check_may_sanction(staff, &target)?;
        ensure!(target.banned_at.is_some(), precondition, "USER_NOT_SUSPENDED", "this account is not suspended");
        ensure!(
            !self.is_suspension_untold(staff, user_id).await?,
            denied,
            "CONFLICT_OF_INTEREST",
            "you are involved in an anonymous post handled the day this account was suspended; another moderator has to look"
        );
        Ok(target)
    }

    /// Where an account signs in from is nobody's business without a reason: at most
    /// as many looks an hour as at anonymous authors, for admins too.
    pub(crate) async fn limit_address_looks(&self, staff: &Staff) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(
                limits::ADMIN_ADDRESSES,
                staff.id,
                self.cfg.moderator_reveals_per_hour,
                Duration::from_secs(3600),
            )
            .await
    }

    /// Blocks addresses the account signed in from, each only when it is not
    /// blocked yet; all or none.
    pub(crate) async fn block_addresses(
        &self,
        staff: &Staff,
        mut targets: Vec<Target>,
        covers_sign_in: bool,
        duration: chrono::Duration,
    ) -> AppResult<Vec<Block>> {
        self.limit_sanctions(staff).await?;
        // In one order, so that two moderators who block the same ones wait
        // for each other instead of both.
        targets.sort_by_key(Target::to_string);
        let expires_at = Some(Utc::now() + duration);
        let mut blocks = Vec::new();
        let mut tx = self.core.db.begin().await?;
        for target in &targets {
            let new = NewBlock {
                target,
                covers_sign_in,
                reason: "",
                from_suspension: true,
                created_by: staff.id,
                expires_at,
            };
            match access_blocks::create_on(&mut tx, &new).await {
                Ok(block) => {
                    Audit::by(staff, "access_block.created")
                        .access_block(block.id)
                        .after(state(&block, target))
                        .record(&mut *tx)
                        .await?;
                    blocks.push(block);
                }
                Err(e) if e.is_already_exists() => {}
                Err(e) => return Err(e),
            }
        }
        if blocks.is_empty() {
            staff.change.set();
        }
        tx.commit().await?;
        Ok(blocks)
    }

    /// Deletes the blocks that ended long ago, and their addresses and domains
    /// from the audit log: who blocked and lifted, when and why, stays.
    pub async fn forget_ended_blocks(&self) -> AppResult<u64> {
        let mut tx = self.core.db.begin().await?;
        let forgotten = access_blocks::forget_ended_on(&mut tx).await?;
        if !forgotten.is_empty() {
            sqlx::query(
                "UPDATE admin_audit_log SET before = before - 'target', after = after - 'target'
                 WHERE target_type = $1 AND target_id = ANY($2)",
            )
            .bind(ACCESS_BLOCK)
            .bind(forgotten.iter().map(Uuid::to_string).collect::<Vec<_>>())
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        Ok(forgotten.len() as u64)
    }

    pub(crate) async fn blocks_to_proto(&self, blocks: &[Block]) -> AppResult<Vec<AccessBlock>> {
        let staff: Vec<Uuid> = blocks.iter().flat_map(|b| [b.created_by, b.lifted_by]).flatten().collect();
        let people = tokuly_identity::summaries(&self.core, &staff).await?;
        let person = |id: Option<Uuid>| id.and_then(|id| people.get(&id).cloned());
        blocks
            .iter()
            .map(|block| {
                let target = block.target()?;
                Ok(AccessBlock {
                    id: block.id.to_string(),
                    kind: match target {
                        Target::Network(_) => AccessBlockKind::ACCESS_BLOCK_KIND_NETWORK,
                        Target::Domain(_) => AccessBlockKind::ACCESS_BLOCK_KIND_MAIL_DOMAIN,
                    }
                    .into(),
                    target: target.to_string(),
                    covers_sign_in: block.covers_sign_in,
                    reason: block.reason.clone(),
                    from_suspension: block.from_suspension,
                    created_by: person(block.created_by).into(),
                    created_at: ts(block.created_at),
                    expires_at: opt_ts(block.expires_at),
                    lifted_at: opt_ts(block.lifted_at),
                    lifted_by: person(block.lifted_by).into(),
                    sign_ups_stopped: block.sign_ups_stopped,
                    sign_ins_stopped: block.sign_ins_stopped,
                    mail_changes_stopped: block.mail_changes_stopped,
                    last_stopped_at: opt_ts(block.last_stopped_at),
                    ..Default::default()
                })
            })
            .collect()
    }
}
