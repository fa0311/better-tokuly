//! Changes staff make: each is in the audit log, in the transaction that makes it.
//!
//! An RPC that changes something for staff asks who calls and writes what they
//! did beside the change:
//!
//! ```text
//! let staff = self.core.staff_changes.by(&ctx, "moderator")?;
//! let mut tx = self.core.db.begin().await?;
//! …
//! staff.record(&mut tx, Change::to(ChangeKind::EmojiDeleted, "emoji", emoji.id)).await?;
//! tx.commit().await?;
//! ```
//!
//! **Forgetting it does not go unnoticed.** Such an RPC is
//! [`Caller::StaffChange`] in [`crate::api_access`]. The interceptor every RPC
//! passes ([`crate::validation::RequestChecks`]) hands the call a mark, which
//! recording sets, and answers with an error where a call succeeded without it.
//! A call that found everything as it was asked to be says
//! [`Changer::nothing_changed`].
//!
//! What a domain keeps besides, to show it on its own pages (the reviews of a
//! stamp pack, the adjustments of a wallet), is that domain's data. The audit log
//! is the one place that has every change of staff.
//!
//! An entry names things by ID and says what was switched, never a secret (that
//! a key was set, not the key) and never what a person wrote.
//!
//! The entries are kept by the admin domain, which plugs its log in
//! ([`StaffChanges::plug_in`]). Without it nothing can be recorded, and so
//! nothing changed.
use std::sync::{
    Arc, OnceLock,
    atomic::{AtomicBool, Ordering},
};

use async_trait::async_trait;
use connectrpc::{ConnectError, RequestContext};
use serde_json::Value;
use sqlx::PgConnection;
use uuid::Uuid;

use crate::{
    api_access::{Caller, caller_for},
    ctx::CtxExt as _,
    error::{AppError, AppResult},
    staff_looks::Looker,
};

macro_rules! kinds {
    ($($name:ident = $action:literal,)*) => {
        /// What a staff member did outside the admin domain, whose own actions are named where they are done.
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum ChangeKind { $($name,)* }

        impl ChangeKind {
            pub const ALL: &[Self] = &[$(Self::$name,)*];

            /// The `action` of the entry in the audit log.
            pub fn action(self) -> &'static str {
                match self { $(Self::$name => $action,)* }
            }
        }
    };
}

kinds! {
    PollQuestionAdded = "ask.poll_question_added",
    PollQuestionSwitched = "ask.poll_question_switched",
    AssistProviderUpdated = "assist.provider_updated",
    AssistDefaultChanged = "assist.default_changed",
    BadgeAwarded = "badge.awarded",
    BadgeRevoked = "badge.revoked",
    EmojiApproved = "emoji.approved",
    EmojiRejected = "emoji.rejected",
    EmojiAdded = "emoji.added",
    EmojiUpdated = "emoji.updated",
    EmojiDisabled = "emoji.disabled",
    EmojiEnabled = "emoji.enabled",
    EmojiDeleted = "emoji.deleted",
    EmojiSubmitterTrust = "emoji.submitter_trust_changed",
    EmojiCategoryCreated = "emoji.category_created",
    EmojiCategoryRenamed = "emoji.category_renamed",
    EmojiCategoriesReordered = "emoji.categories_reordered",
    EmojiCategoryDeleted = "emoji.category_deleted",
    EmojiImportStarted = "emoji.import_started",
    EmojiExportStarted = "emoji.export_started",
    InstancePolicyChanged = "instance.policy_changed",
    MiniAppApproved = "mini_app.approved",
    MiniAppRejected = "mini_app.rejected",
    MiniAppAdultsOnly = "mini_app.adults_only_changed",
    MiniAppTakenDown = "mini_app.taken_down",
    PromptSent = "moment.prompt_sent",
    NewsSourceCreated = "news.source_created",
    NewsSourceUpdated = "news.source_updated",
    NewsSourceDeleted = "news.source_deleted",
    NewsRefreshed = "news.refreshed",
    NewsArticleRemoved = "news.article_removed",
    SearchReindexed = "search.reindexed",
    SearchDocumentDeleted = "search.document_deleted",
    SearchTermBlocked = "search.term_blocked",
    SearchTermUnblocked = "search.term_unblocked",
    SearchSynonymsSaved = "search.synonyms_saved",
    SearchSynonymsDeleted = "search.synonyms_deleted",
    StampPackApproved = "stamp.pack_approved",
    StampPackRejected = "stamp.pack_rejected",
    StampPackFeatured = "stamp.pack_featured_changed",
    StampCreatorTrust = "stamp.creator_trust_changed",
    PayoutApproved = "wallet.payout_approved",
    PayoutRejected = "wallet.payout_rejected",
    PayoutPaid = "wallet.payout_paid",
    BalanceAdjusted = "wallet.balance_adjusted",
    CoinPackageSaved = "wallet.package_saved",
}

/// One change, about to be recorded.
#[derive(Debug, Clone, PartialEq)]
pub struct Change {
    pub kind: ChangeKind,
    /// What was changed, as the audit log names it (`user`, `emoji`, `payout`…).
    pub target_type: &'static str,
    pub target_id: String,
    /// Whose it is, or whom it is about.
    pub person: Option<Uuid>,
    /// What the staff member gave as the reason.
    pub reason: String,
    pub before: Option<Value>,
    pub after: Option<Value>,
}

impl Change {
    pub fn to(kind: ChangeKind, target_type: &'static str, target_id: impl ToString) -> Self {
        Self {
            kind,
            target_type,
            target_id: target_id.to_string(),
            person: None,
            reason: String::new(),
            before: None,
            after: None,
        }
    }

    /// A change to what an account has or may do.
    pub fn to_person(kind: ChangeKind, person: Uuid) -> Self {
        Self::to(kind, "user", person).of(Some(person))
    }

    /// Whose the target is.
    #[must_use]
    pub fn of(mut self, person: Option<Uuid>) -> Self {
        self.person = person;
        self
    }

    #[must_use]
    pub fn reason(mut self, reason: impl Into<String>) -> Self {
        self.reason = reason.into();
        self
    }

    #[must_use]
    pub fn before(mut self, state: Value) -> Self {
        self.before = Some(state);
        self
    }

    #[must_use]
    pub fn after(mut self, state: Value) -> Self {
        self.after = Some(state);
        self
    }
}

/// Keeps the entries: the admin domain's audit log.
#[async_trait]
pub trait ChangeLog: Send + Sync + 'static {
    /// Writes the entry on the transaction of the change.
    async fn record(&self, tx: &mut PgConnection, by: &Looker, change: Change) -> AppResult<()>;
}

/// The way every change of staff outside the admin domain goes into the audit log.
#[derive(Clone, Default)]
pub struct StaffChanges(Arc<OnceLock<Arc<dyn ChangeLog>>>);

impl StaffChanges {
    /// Hands in the log. A second call is ignored and answers `false`.
    pub fn plug_in(&self, log: Arc<dyn ChangeLog>) -> bool {
        self.0.set(log).is_ok()
    }

    /// The staff member who makes this request, who must have `role`.
    pub fn by(&self, ctx: &RequestContext, role: &str) -> AppResult<Changer> {
        let staff_id = ctx.require_role(role)?.user_id;
        Ok(Changer {
            id: staff_id,
            by: Looker { staff_id, ip: ctx.client().ip },
            mark: Mark::of(ctx),
            log: self.clone(),
        })
    }
}

/// A staff member who is about to change something.
#[derive(Clone)]
pub struct Changer {
    pub id: Uuid,
    by: Looker,
    mark: Mark,
    log: StaffChanges,
}

impl Changer {
    /// The address of the request.
    pub fn ip(&self) -> &str {
        &self.by.ip
    }

    /// Writes the entry. Pass the open transaction of the change.
    pub async fn record(&self, tx: &mut PgConnection, change: Change) -> AppResult<()> {
        let log = self.log.0.get();
        let log = log.ok_or_else(|| AppError::internal(anyhow::anyhow!("no audit log for changes of staff")))?;
        log.record(tx, &self.by, change).await?;
        self.mark.set();
        Ok(())
    }

    /// Says that everything was already as this call wants it.
    pub fn nothing_changed(&self) {
        self.mark.set();
    }
}

/// Set once a request's change is on record or known to be none.
#[derive(Debug, Clone, Default)]
pub struct Mark(Arc<AtomicBool>);

impl Mark {
    /// The mark this request was handed; one nobody looks at where it was handed none.
    pub fn of(ctx: &RequestContext) -> Self {
        ctx.extensions().get::<Self>().cloned().unwrap_or_default()
    }

    /// For the audit log itself; everybody else records.
    pub fn set(&self) {
        self.0.store(true, Ordering::Release);
    }

    /// The mark for a request to `procedure`, put where its handler finds
    /// it; `None` when the RPC changes nothing for staff.
    pub(crate) fn hand_out(procedure: Option<&str>, ctx: &mut RequestContext) -> Option<Self> {
        let changes = procedure.and_then(caller_for) == Some(Caller::StaffChange);
        changes.then(|| {
            let mark = Self::default();
            ctx.extensions_mut().insert(mark.clone());
            mark
        })
    }

    /// Fails for a call that succeeded without its entry.
    pub(crate) fn check(&self, procedure: Option<&str>) -> Result<(), ConnectError> {
        if self.0.load(Ordering::Acquire) {
            return Ok(());
        }
        let procedure = procedure.unwrap_or_default();
        Err(AppError::internal(anyhow::anyhow!(
            "{procedure} changed something for staff and recorded no change (tokuly_core::staff_changes)"
        ))
        .into())
    }
}

#[cfg(test)]
mod tests {
    use std::collections::BTreeSet;

    use super::*;
    use crate::staff_looks::LookKind;

    const CHANGE: Option<&str> = Some("/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji");

    #[test]
    fn a_change_without_its_entry_is_no_success() {
        let mut ctx = RequestContext::default();
        let mark = Mark::hand_out(CHANGE, &mut ctx).expect("a change");
        assert!(mark.check(CHANGE).is_err());
        // The handler has a copy of the context.
        Mark::of(&ctx.clone()).set();
        assert!(mark.check(CHANGE).is_ok());
        assert!(Mark::hand_out(Some("/tokuly.emoji.v1.EmojiAdminService/ListEmoji"), &mut ctx).is_none());
        assert!(Mark::hand_out(None, &mut ctx).is_none());
    }

    #[test]
    fn every_kind_has_an_action_of_its_own() {
        let looks = LookKind::ALL.iter().map(|kind| kind.action());
        let actions: BTreeSet<&str> = ChangeKind::ALL.iter().map(|kind| kind.action()).chain(looks).collect();
        assert_eq!(actions.len(), ChangeKind::ALL.len() + LookKind::ALL.len());
    }
}
