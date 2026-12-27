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
//! [`Caller::Staff`], [`Caller::StaffLook`] or [`Caller::StaffChange`] in [`crate::api_access`];
//! `require_role` fails in any other. The interceptor every RPC passes
//! ([`crate::validation::RequestChecks`]) hands a `StaffLook` call a mark,
//! which recording sets, and refuses to give out an answer whose mark is not
//! set. A list that is a look only when it is narrowed to one person says
//! [`at_nobody`] otherwise.
//!
//! **On an ordinary call the role opens nothing by itself.** Where a domain
//! lets site moderation into what others may not read (a closed community, a
//! withdrawn short), it asks [`StaffLooks::role_of`] for the caller's
//! [`SiteRole`], which does not say whether they hold it. [`SiteRole::open`]
//! is the only way to find out, and it writes the entry first: whoever has an
//! [`OpenedByRole`] in hand has a look on record. Ask it only after every
//! other reason to let them in has failed, so that a member reads as a member
//! and what is public is no look.
//!
//! **A look is one entry**, however many pages and requests it takes: the
//! same staff member, kind and thing looked at from the same address within
//! one hour of the clock, unless only one of them is at somebody hidden
//! ([`Look::hiding`]). An entry says who looked, at whom, at what, when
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
use tokio::sync::Mutex;
use tokuly_proto::common::SubjectType;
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
    /// An answer or a prompt that is for the friends of whoever wrote it.
    AskItem = "ask.viewed",
    /// A community that is for its members, read without being one.
    Community = "community.viewed",
    /// Posts of a community that are hidden or were removed, and what they said before.
    CommunityHidden = "community.hidden_viewed",
    /// Who is in a community or comes to its events, with timeouts and check-ins.
    CommunityMembers = "community.members_viewed",
    /// What the staff of a community did there.
    CommunityLog = "community.log_viewed",
    /// The author of an anonymous post, named by its community.
    CommunityAuthor = "community.author_revealed",
    /// A short that was reported or withdrawn.
    Short = "short.viewed",
    /// A stamp pack that is not (or no longer) in the store.
    StampPack = "stamp.pack_viewed",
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

    /// A look at a piece of content of `person`'s, by its subject.
    pub fn at_subject(kind: LookKind, subject: SubjectType, id: Uuid, person: Option<Uuid>) -> Self {
        let target_id = format!("{}:{id}", subject as i32);
        Self { target_id, ..Self::at(kind, "subject", id, person) }
    }

    /// A look at a community: what is in it belongs to many.
    pub fn at_community(kind: LookKind, community: Uuid) -> Self {
        Self::at(kind, "community", community, None)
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

    /// What the site role of whoever makes this ordinary call could open.
    /// Fails only where the call's token does.
    pub fn role_of(&self, ctx: &RequestContext) -> AppResult<SiteRole> {
        Ok(match ctx.maybe_auth()? {
            Some(auth) if auth.has_role("moderator") => {
                self.role_of_staff(Looker { staff_id: auth.user_id, ip: ctx.client().ip })
            }
            _ => SiteRole::default(),
        })
    }

    /// The site role of `by`, whom an RPC for staff already let in: for what it
    /// asks of another domain on their behalf.
    pub fn role_of_staff(&self, by: Looker) -> SiteRole {
        SiteRole(Some(Arc::new(Held { looks: self.clone(), by, on_record: Mutex::default() })))
    }

    async fn write(&self, by: &Looker, looks: &[Look]) -> AppResult<()> {
        let log = self.0.get().ok_or_else(|| AppError::internal(anyhow::anyhow!("no audit log for looks of staff")))?;
        log.record(by, looks).await
    }
}

/// The site-wide role of whoever makes a call, as far as a domain may know of
/// it: what it opens, and only with the entry written. The default opens
/// nothing (guests, members, everything that runs without a person asking).
#[derive(Clone, Default)]
pub struct SiteRole(Option<Arc<Held>>);

struct Held {
    looks: StaffLooks,
    by: Looker,
    /// What this call has recorded: one call counts once, however often the
    /// domain asks on its way to the answer.
    on_record: Mutex<Vec<Look>>,
}

/// Something was opened by the site role, and the look is on record. Only
/// [`SiteRole::open`] makes one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpenedByRole(());

impl SiteRole {
    /// Opens what `look` names: `None` for everybody without the role. Call it
    /// with no transaction open.
    pub async fn open(&self, look: Look) -> AppResult<Option<OpenedByRole>> {
        Ok(self.open_found(look, async { Ok(Some(())) }).await?.map(|(opened, ())| opened))
    }

    /// As [`Self::open`], where it takes a query to know whether the role opens
    /// anything (hidden posts among those of a page): `found` runs only for
    /// whoever holds the role, and what it found is handed out once the look is
    /// on record. Nothing found is no look.
    pub async fn open_found<T>(
        &self,
        look: Look,
        found: impl Future<Output = AppResult<Option<T>>>,
    ) -> AppResult<Option<(OpenedByRole, T)>> {
        let Some(held) = &self.0 else { return Ok(None) };
        let Some(found) = found.await? else { return Ok(None) };
        let mut on_record = held.on_record.lock().await;
        if !on_record.contains(&look) {
            held.looks.write(&held.by, std::slice::from_ref(&look)).await?;
            on_record.push(look);
        }
        Ok(Some((OpenedByRole(()), found)))
    }
}

/// Never says who holds it, nor whether anybody does.
impl std::fmt::Debug for SiteRole {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str("SiteRole")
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
        let look = || Look::at_community(LookKind::Community, Uuid::now_v7());
        let role = StaffLooks::default().role_of_staff(Looker { staff_id: Uuid::now_v7(), ip: String::new() });
        assert_eq!(role.open(look()).await.unwrap_err().reason, "INTERNAL");
        assert_eq!(SiteRole::default().open(look()).await.unwrap(), None);
    }

    #[derive(Default)]
    struct Counting(std::sync::atomic::AtomicUsize);

    #[async_trait]
    impl LookLog for Arc<Counting> {
        async fn record(&self, _by: &Looker, looks: &[Look]) -> AppResult<()> {
            self.0.fetch_add(looks.len(), Ordering::Relaxed);
            Ok(())
        }
    }

    #[tokio::test]
    async fn one_call_counts_a_look_once_and_nothing_found_is_none() {
        let (looks, log) = (StaffLooks::default(), Arc::new(Counting::default()));
        looks.plug_in(Arc::new(log.clone()));
        let role = looks.role_of_staff(Looker { staff_id: Uuid::now_v7(), ip: String::new() });
        let look = Look::at_community(LookKind::CommunityHidden, Uuid::now_v7());
        assert!(role.open_found(look.clone(), async { Ok(None::<()>) }).await.unwrap().is_none());
        assert_eq!(log.0.load(Ordering::Relaxed), 0);
        for _ in 0..2 {
            assert!(role.clone().open(look.clone()).await.unwrap().is_some());
        }
        assert_eq!(log.0.load(Ordering::Relaxed), 1);
    }

    #[test]
    fn every_kind_has_an_action_of_its_own() {
        let actions: BTreeSet<&str> = LookKind::ALL.iter().map(|kind| kind.action()).collect();
        assert_eq!(actions.len(), LookKind::ALL.len());
    }
}
