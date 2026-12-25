//! Looks of staff at one person: each is on record before anything is shown.
//!
//! A call that answers a staff member with what one person keeps to
//! themselves (their wallet, their address, the reports about them, who sent
//! an anonymous question) says so in one line, between the checks that may
//! refuse it and the read:
//!
//! ```text
//! let staff = ctx.require_role("moderator")?;
//! self.ensure_staff_may_look_into(staff.user_id, user_id).await?;
//! self.core.staff_looks.record(&ctx, Look::at_person(LookKind::Wallet, user_id)).await?;
//! ```
//!
//! **Forgetting it does not go unnoticed.** Every RPC of staff is
//! [`Caller::Staff`] or [`Caller::StaffLook`] in [`crate::api_access`];
//! `require_role` fails in any other. The interceptor every RPC passes
//! ([`crate::validation::RequestChecks`]) hands a `StaffLook` call a mark,
//! which recording sets, and refuses to give out an answer whose mark is not
//! set. A list that is a look only when it is narrowed to one person says
//! [`at_nobody`] otherwise.
//!
//! **A look is one entry**, however many pages and requests it takes: the
//! same staff member, kind and thing looked at from the same address within
//! one hour of the clock. An entry says who looked, at whom, at what, when
//! first and last and in how many calls, never what was seen.
//!
//! The admin domain keeps the audit log and plugs itself in
//! ([`StaffLooks::plug_in`]). Without it nothing can be recorded, and so
//! nothing is shown.
use std::sync::{
    Arc, OnceLock,
    atomic::{AtomicBool, Ordering},
};

use async_trait::async_trait;
use connectrpc::{ConnectError, RequestContext};
use uuid::Uuid;

use crate::{
    api_access::{Caller, caller_for},
    ctx::CtxExt as _,
    error::{AppError, AppResult},
};

macro_rules! kinds {
    ($($(#[$doc:meta])* $name:ident = $action:literal,)*) => {
        /// What a staff member looked at.
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum LookKind { $($(#[$doc])* $name,)* }

        impl LookKind {
            pub const ALL: &[Self] = &[$(Self::$name,)*];

            /// The `action` of the entry in the audit log.
            pub fn action(self) -> &'static str {
                match self { $(Self::$name => $action,)* }
            }
        }
    };
}

kinds! {
    /// A case: its reports, notes and what was reported.
    Case = "case.viewed",
    /// The author of an anonymous post, named in its case.
    CaseAuthor = "case.author_revealed",
    /// What the profile of a reported account shows nobody else.
    CaseProfile = "case.profile_viewed",
    /// The record of a birthdate.
    CaseBirthdate = "case.birthdate_viewed",
    /// An upload of a case.
    CaseUpload = "case.upload_viewed",
    /// An appeal: what the person wrote.
    Appeal = "appeal.viewed",
    /// The author of an anonymous post, named in an appeal.
    AppealAuthor = "appeal.author_revealed",
    /// An account: its mail address, birthdate, devices and record.
    User = "user.viewed",
    /// The cases about one account.
    UserCases = "user.cases_viewed",
    /// What moderators did about one account.
    UserActions = "user.actions_viewed",
    /// The audit log of one account.
    UserAudit = "user.audit_viewed",
    /// An account found by its mail address: whose address it is.
    UserByMail = "user.found_by_mail",
    /// The addresses an account signed in from.
    UserAddresses = "user.addresses_viewed",
    /// Balance and history of a wallet.
    Wallet = "wallet.viewed",
    /// A request to be paid out, with where the money goes.
    Payout = "wallet.payout_viewed",
    /// What staff added to and took from one wallet.
    WalletAdjustments = "wallet.adjustments_viewed",
    /// The badges staff gave to and took from one account.
    BadgeActions = "badge.actions_viewed",
    /// Who sent something anonymous (a question, an answer to a prompt, a vote).
    AskSender = "ask.sender_revealed",
}

/// One look, about to be recorded.
#[derive(Debug, Clone, PartialEq)]
pub struct Look {
    pub kind: LookKind,
    /// What was opened, as the audit log names it (`user`, `case`, `payout`…).
    pub target_type: &'static str,
    pub target_id: String,
    /// Whose it is. `None` when nobody is known to own it.
    pub person: Option<Uuid>,
    /// The person is the author of something anonymous: the audit log keeps
    /// who it is and names them to nobody.
    pub hidden: bool,
    /// The content that hides them, as `(SubjectType as i32, id)`, where it has a type.
    pub subject: Option<(i32, Uuid)>,
    /// Which part of the target it was, by ID; never what it says.
    pub part: Option<serde_json::Value>,
}

impl Look {
    /// A look at an account.
    pub fn at_person(kind: LookKind, person: Uuid) -> Self {
        Self::at(kind, "user", person, Some(person))
    }

    /// A look at something of `person`'s.
    pub fn at(kind: LookKind, target_type: &'static str, target_id: Uuid, person: Option<Uuid>) -> Self {
        Self { kind, target_type, target_id: target_id.to_string(), person, hidden: false, subject: None, part: None }
    }

    /// The person is the hidden author of what was opened.
    #[must_use]
    pub fn hiding(mut self, subject: Option<(i32, Uuid)>) -> Self {
        self.hidden = true;
        self.subject = subject;
        self
    }

    #[must_use]
    pub fn part(mut self, part: serde_json::Value) -> Self {
        self.part = Some(part);
        self
    }
}

/// Who looks.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Looker {
    pub staff_id: Uuid,
    /// The address of the request; empty where no request is at hand.
    pub ip: String,
}

/// Keeps the entries: the admin domain's audit log.
#[async_trait]
pub trait LookLog: Send + Sync + 'static {
    /// Writes an entry for each, or counts the call in the entry of the same
    /// look. Committed when this returns.
    async fn record(&self, by: &Looker, looks: &[Look]) -> AppResult<()>;
}

/// The way every look goes into the audit log.
#[derive(Clone, Default)]
pub struct StaffLooks(Arc<OnceLock<Arc<dyn LookLog>>>);

impl StaffLooks {
    /// Hands in the log. A second call is ignored and answers `false`.
    pub fn plug_in(&self, log: Arc<dyn LookLog>) -> bool {
        self.0.set(log).is_ok()
    }

    /// Records the look of the staff member who makes this request. Call it
    /// after what may refuse the request and before what it shows, with no
    /// transaction open: it takes a connection of its own.
    pub async fn record(&self, ctx: &RequestContext, look: Look) -> AppResult<()> {
        self.record_each(ctx, &[look]).await
    }

    /// As [`Self::record`], for an answer that is a look at each of several people.
    pub async fn record_each(&self, ctx: &RequestContext, looks: &[Look]) -> AppResult<()> {
        let by = Looker { staff_id: ctx.require_role("moderator")?.user_id, ip: ctx.client().ip };
        self.write(&by, looks).await?;
        settle(ctx);
        Ok(())
    }

    /// Records a look of `staff_id` where there is no request to go by: a
    /// `SubjectResolver` is told who asks, not how.
    pub async fn record_for(&self, staff_id: Uuid, look: Look) -> AppResult<()> {
        self.write(&Looker { staff_id, ip: String::new() }, &[look]).await
    }

    async fn write(&self, by: &Looker, looks: &[Look]) -> AppResult<()> {
        let log = self.0.get().ok_or_else(|| AppError::internal(anyhow::anyhow!("no audit log for looks of staff")))?;
        log.record(by, looks).await
    }
}

/// Says that this answer of a [`Caller::StaffLook`] RPC is a look at nobody:
/// a list that was not narrowed to one person, a case about the caller that
/// shows them no more than that it exists.
pub fn at_nobody(ctx: &RequestContext) {
    settle(ctx);
}

/// Set once a request's look is on record or known to be none.
#[derive(Clone, Default)]
pub(crate) struct Mark(Arc<AtomicBool>);

fn settle(ctx: &RequestContext) {
    if let Some(mark) = ctx.extensions().get::<Mark>() {
        mark.0.store(true, Ordering::Release);
    }
}

impl Mark {
    /// The mark for a request to `procedure`, put where its handler finds
    /// it; `None` when the RPC records no look.
    pub(crate) fn hand_out(procedure: Option<&str>, ctx: &mut RequestContext) -> Option<Self> {
        let looks = procedure.and_then(caller_for) == Some(Caller::StaffLook);
        looks.then(|| {
            let mark = Self::default();
            ctx.extensions_mut().insert(mark.clone());
            mark
        })
    }

    /// Fails for an answer that is about to go out without its entry.
    pub(crate) fn check(&self, procedure: Option<&str>) -> Result<(), ConnectError> {
        if self.0.load(Ordering::Acquire) {
            return Ok(());
        }
        let procedure = procedure.unwrap_or_default();
        Err(AppError::internal(anyhow::anyhow!(
            "{procedure} shows staff somebody's data and recorded no look (tokuly_core::staff_looks)"
        ))
        .into())
    }
}

#[cfg(test)]
mod tests {
    use std::collections::BTreeSet;

    use super::*;

    const LOOK: Option<&str> = Some("/tokuly.wallet.v1.WalletAdminService/GetUserWallet");

    #[test]
    fn an_answer_without_its_entry_does_not_go_out() {
        let mut ctx = RequestContext::default();
        let mark = Mark::hand_out(LOOK, &mut ctx).expect("a look");
        assert!(mark.check(LOOK).is_err());
        // The handler has a copy of the context.
        at_nobody(&ctx.clone());
        assert!(mark.check(LOOK).is_ok());
        assert!(Mark::hand_out(Some("/tokuly.admin.v1.ModerationService/AssignCase"), &mut ctx).is_none());
        assert!(Mark::hand_out(None, &mut ctx).is_none());
    }

    #[tokio::test]
    async fn without_a_log_nothing_is_recorded_and_so_nothing_shown() {
        let looks = StaffLooks::default();
        let look = Look::at_person(LookKind::User, Uuid::now_v7());
        assert_eq!(looks.record_for(Uuid::now_v7(), look).await.unwrap_err().reason, "INTERNAL");
    }

    #[test]
    fn every_kind_has_an_action_of_its_own() {
        let actions: BTreeSet<&str> = LookKind::ALL.iter().map(|kind| kind.action()).collect();
        assert_eq!(actions.len(), LookKind::ALL.len());
    }
}
