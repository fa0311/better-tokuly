//! Whose plan it is: the friends its host names, or a community.
//!
//! Who sees a plan, who answers it and who runs it is decided by its circle.
//! Among friends that is this domain's own rule: the people in the plan. A
//! community's plan is the community domain's to say, every time and for the
//! person who asks: membership, roles, timeouts, a closed door. That domain
//! plugs in [`Communities`], and nothing of its rules is written down here.
//!
//! What a community says goes through the connection pool, so [`Circle`] is
//! asked for before a transaction opens and handed into it
//! ([`crate::plan::load_access`]): whose plan it is never changes.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{prelude::*, staff_looks::SiteRole};
use tokuly_proto::{common::Image, plans::PlanCommunity};

use crate::{Plans, plan::plan_not_found};

/// Which plans the credentials of a call reach: a session both, an API token
/// those of its scopes.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Reach {
    pub friends: bool,
    pub communities: bool,
}

impl Reach {
    pub const ALL: Self = Self { friends: true, communities: true };
}

/// Who asks for a plan.
#[derive(Clone)]
pub struct Asker {
    /// `None` without an account.
    pub user_id: Option<Uuid>,
    /// What site moderation may open for them, on a call that reads.
    pub role: SiteRole,
    pub reach: Reach,
}

impl Asker {
    /// Somebody known by ID only: background work, another domain asking.
    pub fn viewer(user_id: Option<Uuid>) -> Self {
        Self { user_id, role: SiteRole::default(), reach: Reach::ALL }
    }

    pub fn reading_with(self, role: SiteRole) -> Self {
        Self { role, ..self }
    }

    /// The caller of an RPC that reads one plan, or a community's.
    pub(crate) fn reading(core: &Core, ctx: &RequestContext) -> AppResult<Self> {
        Ok(Self::with(ctx, "read")?.reading_with(core.staff_looks.role_of(ctx)?))
    }

    /// The caller of an RPC that lists their own plans.
    pub(crate) fn listing(ctx: &RequestContext) -> AppResult<Self> {
        Self::with(ctx, "read")
    }

    /// The caller of an RPC that changes something.
    pub(crate) fn writing(ctx: &RequestContext) -> AppResult<Self> {
        Self::with(ctx, "write")
    }

    fn with(ctx: &RequestContext, verb: &str) -> AppResult<Self> {
        let auth = ctx.maybe_auth()?;
        let allows = |domain: &str| auth.is_none_or(|auth| auth.allows(&format!("{domain}:{verb}")));
        let reach = Reach { friends: allows("plans"), communities: allows("community") };
        Ok(Self { user_id: auth.map(|auth| auth.user_id), role: SiteRole::default(), reach })
    }

    /// The account that asks (`UNAUTHENTICATED` without one).
    pub(crate) fn account(&self) -> AppResult<Uuid> {
        self.user_id.ok_or_else(|| AppError::unauthenticated("SIGN_IN_REQUIRED", "sign in required"))
    }

    /// Fails where the token of the call does not reach plans of this circle.
    pub(crate) fn ensure_reaches(&self, circle: &Circle) -> AppResult<()> {
        let (reaches, domain) = match circle {
            Circle::Friends => (self.reach.friends, "plans"),
            Circle::Community(_) => (self.reach.communities, "community"),
        };
        ensure!(reaches, denied, "INSUFFICIENT_SCOPE", "this plan takes the {domain} scopes");
        Ok(())
    }
}

/// A community as its plans show it.
#[derive(Debug, Clone)]
pub struct CommunityName {
    pub id: Uuid,
    pub handle: String,
    pub name: String,
    pub icon: Option<Image>,
}

impl CommunityName {
    pub(crate) fn to_proto(&self) -> PlanCommunity {
        PlanCommunity {
            id: self.id.to_string(),
            handle: self.handle.clone(),
            name: self.name.clone(),
            icon: self.icon.clone().into(),
            ..Default::default()
        }
    }

    pub(crate) fn icon_url(&self) -> Option<String> {
        self.icon.as_ref().map(|icon| icon.url.clone()).filter(|url| !url.is_empty())
    }
}

/// What one person is to a community, as the community says it.
#[async_trait]
pub trait Standing: Send + Sync {
    fn community(&self) -> CommunityName;
    fn is_member(&self) -> bool;
    /// May edit, call off and delete what other members put on the calendar.
    fn moderates(&self) -> bool;
    fn require_member(&self) -> AppResult<()>;
    /// A member who may take part right now (not timed out).
    fn require_active(&self) -> AppResult<()>;
    /// May put a plan on the calendar.
    fn require_planner(&self) -> AppResult<()>;
    /// The refusal of the community for what a role does not allow.
    fn refusal(&self) -> AppError;
    /// May read what is in the community.
    async fn require_read(&self) -> AppResult<()>;
    /// May read who comes; true when it is a site role that lets them.
    async fn require_directory(&self) -> AppResult<bool>;
}

/// What somebody of the staff did to a member's plan, for the community's log.
#[derive(Debug, Clone)]
pub struct StaffAct<'a> {
    pub plan_id: Uuid,
    pub host_id: Uuid,
    pub title: &'a str,
    pub reason: &'a str,
    pub how: StaffActKind,
    pub by: Option<Uuid>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StaffActKind {
    Cancelled,
    Deleted,
    /// By site moderation.
    TakenDown,
    /// The takedown was reversed.
    GivenBack,
}

/// A community that is there, or was closed and is still kept.
pub struct Kept {
    pub standing: Arc<dyn Standing>,
    pub closed: bool,
    /// Whether they could read it when it was there.
    pub could_read: bool,
}

/// The domain that keeps communities, as far as their plans need it.
#[async_trait]
pub trait Communities: Send + Sync + 'static {
    /// The community named by an ID or a handle; `COMMUNITY_NOT_FOUND` for
    /// whoever may not know of it.
    async fn standing(&self, asker: &Asker, reference: &str) -> AppResult<Arc<dyn Standing>>;

    /// [`Self::standing`] in many, without those they may not know of.
    async fn standings(&self, asker: &Asker, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Arc<dyn Standing>>>;

    /// The communities `user_id` is a member of.
    async fn joined(&self, user_id: Uuid) -> AppResult<Vec<Uuid>>;

    /// Also one that was closed, for as long as it is kept.
    async fn kept(&self, asker: &Asker, id: Uuid) -> AppResult<Option<Kept>>;

    /// What it is called, on the caller's transaction; `None` once it is closed.
    async fn name_on(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<Option<CommunityName>>;

    /// Those of `people` who are members and did not turn its notices off.
    async fn who_hears(&self, conn: &mut PgConnection, id: Uuid, people: &[Uuid]) -> AppResult<Vec<Uuid>>;

    /// Keeps what a plan said before it was reworded, for the staff.
    async fn reworded(&self, conn: &mut PgConnection, plan_id: Uuid, title: &str, text: &str) -> AppResult<()>;

    /// A plan is emptied: so is what [`Self::reworded`] kept of it.
    async fn forget_wordings(&self, conn: &mut PgConnection, plan_id: Uuid) -> AppResult<()>;

    /// Writes a line in the community's log.
    async fn log(&self, conn: &mut PgConnection, community_id: Uuid, act: &StaffAct<'_>) -> AppResult<()>;

    /// Tells whoever has the community open that one of its plans changed.
    async fn plan_changed(&self, community_id: Uuid, plan_id: Uuid);
}

/// Whose plan it is, and what the asker is to them.
#[derive(Clone)]
pub(crate) enum Circle {
    /// The people in the plan.
    Friends,
    Community(Arc<dyn Standing>),
}

impl Circle {
    pub(crate) fn community(&self) -> Option<CommunityName> {
        match self {
            Self::Friends => None,
            Self::Community(standing) => Some(standing.community()),
        }
    }

    /// Nobody writes in a community who may not take part in it right now.
    /// Among friends being in the plan is enough.
    pub(crate) fn ensure_takes_part(&self) -> AppResult<()> {
        match self {
            Self::Friends => Ok(()),
            Self::Community(standing) => standing.require_active(),
        }
    }

    /// What only friends have: invitations, co-hosts, leaving for good.
    pub(crate) fn ensure_friends(&self) -> AppResult<()> {
        ensure!(
            matches!(self, Self::Friends),
            precondition,
            "OF_A_COMMUNITY",
            "nobody is invited to a community's plan: its members answer it"
        );
        Ok(())
    }
}

impl Plans {
    /// Plugs in the domain that keeps communities. Once, as it is built.
    pub fn plug_in_communities(&self, communities: Arc<dyn Communities>) {
        let _ = self.communities.set(communities);
    }

    pub(crate) fn communities(&self) -> AppResult<&Arc<dyn Communities>> {
        self.communities.get().ok_or_else(|| AppError::internal(anyhow::anyhow!("no domain keeps communities here")))
    }

    /// The communities `user_id` is in; none where no domain keeps any.
    pub(crate) async fn joined(&self, user_id: Uuid) -> AppResult<Vec<Uuid>> {
        match self.communities.get() {
            Some(communities) => communities.joined(user_id).await,
            None => Ok(Vec::new()),
        }
    }

    /// Whose plan `plan_id` is, for somebody who may read it: among friends
    /// that is still to be seen (they are in it or not), a community has said.
    pub(crate) async fn circle_of(&self, asker: &Asker, plan_id: Uuid) -> AppResult<Circle> {
        let community: Option<Option<Uuid>> =
            sqlx::query_scalar("SELECT community_id FROM plans WHERE id = $1 AND removed_at IS NULL")
                .bind(plan_id)
                .fetch_optional(&self.core.db)
                .await?;
        let Some(id) = community.ok_or_else(plan_not_found)? else { return Ok(Circle::Friends) };
        let standing = match self.communities()?.standing(asker, &id.to_string()).await {
            Err(error) if error.is_not_found() => return Err(plan_not_found()),
            other => other?,
        };
        standing.require_read().await?;
        Ok(Circle::Community(standing))
    }
}
