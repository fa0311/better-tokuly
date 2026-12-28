//! Who is asking, and what they are to a community.
//!
//! Every RPC starts by loading an [`Access`]: the community, the caller's
//! membership (or ban, or pending request) and whether the caller acts for
//! site moderation. All authorization questions are methods on it, and they
//! all reduce to the table in [`crate::permissions`].
//!
//! Three levels of reading:
//! - **knowing the community exists** — everyone for public and restricted
//!   communities, members only for hidden ones (`COMMUNITY_NOT_FOUND`);
//! - **reading its content** (boards, events) — everyone for public
//!   communities, members only otherwise (`NOT_A_MEMBER`);
//! - **the member directory and anything personal** — members only.
//!
//! Accounts holding the site-wide `moderator` role read everything, so a
//! report about a post in a hidden community can be handled; they hold no
//! community permission through that role except looking up an anonymous
//! author. The role is asked last, only on calls that read
//! ([`Caller::reading_with`]), and what it opens is in the audit log before it
//! is read (`tokuly_core::staff_looks`).
use std::collections::{HashMap, HashSet};

use connectrpc::RequestContext;
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind, OpenedByRole, SiteRole},
};
use tokuly_proto::community::{self as pb, MembershipStatus, Permission};
use tokuly_social::graph;

use crate::{
    Community,
    model::{BanRow, CommunityRow, MemberRow, community_columns, list_from_json, member_columns, state},
    permissions::{self, Role},
};

pub fn community_not_found() -> AppError {
    AppError::not_found("COMMUNITY_NOT_FOUND", "community not found")
}

pub fn not_a_member() -> AppError {
    AppError::denied("NOT_A_MEMBER", "only members of the community can do this")
}

pub fn permission_denied() -> AppError {
    AppError::denied("PERMISSION_DENIED", "your role in the community does not allow this")
}

/// Who is asking.
#[derive(Debug, Clone, Default)]
pub struct Caller {
    /// `None` for anonymous callers.
    pub user_id: Option<Uuid>,
    /// What site moderation may open for them, where this call is one that
    /// reads (see [`Self::reading_with`]).
    role: SiteRole,
}

impl Caller {
    /// The caller of a request that also works anonymously.
    pub fn of(ctx: &RequestContext) -> AppResult<Self> {
        Ok(Self::viewer(ctx.maybe_user_id()?))
    }

    /// The caller of a request that needs a signed-in user.
    pub fn signed_in(ctx: &RequestContext) -> AppResult<(Self, Uuid)> {
        let user_id = ctx.user_id()?;
        Ok((Self::user(user_id), user_id))
    }

    /// A member acting without site-wide powers (background work).
    pub fn user(user_id: Uuid) -> Self {
        Self::viewer(Some(user_id))
    }

    /// A viewer known only by ID (subject resolvers).
    pub fn viewer(user_id: Option<Uuid>) -> Self {
        Self { user_id, role: SiteRole::default() }
    }

    /// The caller of an RPC that reads one community, whom the site-wide role
    /// may let into it. Every other call goes without: who changes something
    /// does so as a member, and a list of one's own shows what is one's own.
    pub fn reading_with(self, role: SiteRole) -> Self {
        Self { role, ..self }
    }
}

/// Why somebody may read what is in a community.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Entry {
    /// Everybody may.
    Public,
    Member,
    /// Site moderation, with the look on record.
    SiteRole(OpenedByRole),
}

/// A community as one caller stands to it.
#[derive(Debug, Clone)]
pub struct Access {
    pub community: CommunityRow,
    pub user_id: Option<Uuid>,
    /// Never asked before every other reason has failed: what it opens is a look.
    role: SiteRole,
    pub member: Option<MemberRow>,
    /// A ban in force. Banned users are never members.
    pub ban: Option<BanRow>,
    /// The caller asked to join and has no answer (declining is silent).
    pub requested: bool,
}

impl Access {
    /// Somebody who has nothing to do with the community and no account.
    #[cfg(test)]
    pub fn outsider(community: CommunityRow) -> Self {
        Self { community, user_id: None, role: SiteRole::default(), member: None, ban: None, requested: false }
    }

    /// The same person, now that their membership is `member`.
    pub fn as_member(&self, member: MemberRow) -> Self {
        Self { member: Some(member), ..self.clone() }
    }

    pub fn status(&self) -> MembershipStatus {
        if self.member.is_some() {
            MembershipStatus::MEMBERSHIP_STATUS_MEMBER
        } else if self.ban.is_some() {
            MembershipStatus::MEMBERSHIP_STATUS_BANNED
        } else if self.requested {
            MembershipStatus::MEMBERSHIP_STATUS_REQUESTED
        } else {
            MembershipStatus::MEMBERSHIP_STATUS_NONE
        }
    }

    pub fn role(&self) -> Option<Role> {
        self.member.as_ref().map(MemberRow::role)
    }

    pub fn is_member(&self) -> bool {
        self.member.is_some()
    }

    pub fn is_staff(&self) -> bool {
        self.role().is_some_and(Role::is_staff)
    }

    /// Whether the caller holds `permission` as a member (the table).
    pub fn has(&self, permission: Permission) -> bool {
        self.role().is_some_and(|role| permissions::allows(role, permission, self.community.grants()))
    }

    pub fn require(&self, permission: Permission) -> AppResult<()> {
        if self.has(permission) { Ok(()) } else { Err(permission_denied()) }
    }

    /// Opens something of this community by the site-wide role; `None` for
    /// everybody who does not hold it.
    async fn open_by_role(&self, kind: LookKind) -> AppResult<Option<OpenedByRole>> {
        self.role.open(Look::at_community(kind, self.community.id)).await
    }

    /// Whether the caller may know that the community exists.
    pub async fn knows_of_it(&self) -> AppResult<bool> {
        Ok(!self.community.is_hidden() || self.is_member() || self.open_by_role(LookKind::Community).await?.is_some())
    }

    /// Why the caller may read boards and events; `None` when they may not.
    pub async fn entry(&self) -> AppResult<Option<Entry>> {
        if self.community.is_public() {
            return Ok(Some(Entry::Public));
        }
        if self.is_member() {
            return Ok(Some(Entry::Member));
        }
        Ok(self.open_by_role(LookKind::Community).await?.map(Entry::SiteRole))
    }

    pub async fn require_read(&self) -> AppResult<Entry> {
        self.entry().await?.ok_or_else(not_a_member)
    }

    /// Why the caller may read who is in the community and who comes to its
    /// events, which is for members also where the rest is public.
    pub async fn require_directory(&self) -> AppResult<Entry> {
        if self.is_member() {
            return Ok(Entry::Member);
        }
        self.open_by_role(LookKind::CommunityMembers).await?.map(Entry::SiteRole).ok_or_else(not_a_member)
    }

    /// Fails for whoever may not read the community's own moderation log: it is
    /// for its staff, and for site moderation following up a report.
    pub async fn require_log(&self) -> AppResult<()> {
        if self.has(Permission::PERMISSION_VIEW_MODERATION_LOG)
            || self.open_by_role(LookKind::CommunityLog).await?.is_some()
        {
            return Ok(());
        }
        Err(permission_denied())
    }

    pub fn require_member(&self) -> AppResult<&MemberRow> {
        self.member.as_ref().ok_or_else(not_a_member)
    }

    /// When the caller's timeout ends, while one is running.
    pub fn timeout(&self) -> Option<Time> {
        self.member.as_ref().and_then(|member| member.timeout(now()))
    }

    /// A member who is not timed out: may post, vote and RSVP.
    pub fn require_active(&self) -> AppResult<&MemberRow> {
        let member = self.require_member()?;
        ensure!(member.timeout(now()).is_none(), denied, "TIMED_OUT", "you are timed out in this community");
        Ok(member)
    }

    /// Whether the caller reviews hidden posts.
    pub fn moderates(&self) -> bool {
        self.has(Permission::PERMISSION_MODERATE_CONTENT)
    }

    /// Whether a post that is hidden, or what a post said before, is shown to
    /// the caller, who did not write it. Ask it about something that is there:
    /// for site moderation the answer is a look at it.
    pub async fn sees_hidden_posts(&self) -> AppResult<bool> {
        Ok(self.moderates() || self.open_by_role(LookKind::CommunityHidden).await?.is_some())
    }

    /// What `found` finds of hidden posts, for site moderation only: it does
    /// not run for anybody else, and what is not there is no look.
    pub async fn hidden_by_role<T>(&self, found: impl Future<Output = AppResult<Option<T>>>) -> AppResult<Option<T>> {
        let look = Look::at_community(LookKind::CommunityHidden, self.community.id);
        Ok(self.role.open_found(look, found).await?.map(|(_, found)| found))
    }

    /// Names the author of an anonymous post by the site-wide role, once
    /// `allowed` has said that nothing is against it.
    pub async fn author_by_role(&self, look: Look, allowed: impl Future<Output = AppResult<()>>) -> AppResult<()> {
        let opened = self.role.open_found(look, async { allowed.await.map(Some) }).await?;
        opened.map(drop).ok_or_else(permission_denied)
    }

    /// The caller's relation to the community, without the counters that
    /// cost a query (see [`Community::render_community`]).
    pub fn viewer(&self) -> Option<pb::CommunityViewer> {
        self.user_id?;
        let mut viewer = pb::CommunityViewer { status: self.status().into(), ..Default::default() };
        if let Some(member) = &self.member {
            let role = member.role();
            viewer.role = role.to_proto().into();
            viewer.permissions =
                permissions::permissions_of(role, self.community.grants()).into_iter().map(Into::into).collect();
            viewer.notification_level = member.notification_level.into();
            viewer.show_on_profile = member.show_on_profile && self.community.is_public();
            viewer.joined_at = ts(member.joined_at);
            viewer.timeout_until = opt_ts(member.timeout(now()));
        }
        if let Some(ban) = &self.ban {
            viewer.ban_reason = ban.reason.clone();
            viewer.ban_expires_at = opt_ts(ban.expires_at);
        }
        Some(viewer)
    }
}

/// A community reference as clients send it: the UUID or the handle.
enum CommunityRef {
    Id(Uuid),
    Handle(String),
}

fn parse_ref(reference: &str) -> Option<CommunityRef> {
    let reference = reference.trim();
    if let Ok(id) = Uuid::parse_str(reference) {
        return Some(CommunityRef::Id(id));
    }
    let handle = reference.trim_start_matches(['+', '@']).to_ascii_lowercase();
    let plausible = (3..=64).contains(&handle.len())
        && handle.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_' || b == b'-');
    plausible.then_some(CommunityRef::Handle(handle))
}

impl Community {
    /// The community named by a UUID or a handle; closed ones do not exist.
    pub(crate) async fn find_community(&self, reference: &str) -> AppResult<Option<CommunityRow>> {
        match parse_ref(reference) {
            Some(CommunityRef::Id(id)) => self.community_by_id(id).await,
            Some(CommunityRef::Handle(handle)) => Ok(sqlx::query_as(concat!(
                "SELECT ",
                community_columns!(),
                " FROM communities c WHERE c.handle = $1::citext AND c.deleted_at IS NULL"
            ))
            .bind(handle)
            .fetch_optional(&self.core.db)
            .await?),
            None => Ok(None),
        }
    }

    pub(crate) async fn community_by_id(&self, id: Uuid) -> AppResult<Option<CommunityRow>> {
        Ok(sqlx::query_as(concat!(
            "SELECT ",
            community_columns!(),
            " FROM communities c WHERE c.id = $1 AND c.deleted_at IS NULL"
        ))
        .bind(id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// The community with this ID, a closed one included for as long as
    /// its content is retained: what was posted there stays reportable.
    pub(crate) async fn community_retained(&self, id: Uuid) -> AppResult<Option<CommunityRow>> {
        Ok(sqlx::query_as(concat!(
            "SELECT ",
            community_columns!(),
            " FROM communities c WHERE c.id = $1 AND c.purged_at IS NULL"
        ))
        .bind(id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// What these communities are called, the hidden and the closed ones too:
    /// for the audit log of site moderation.
    pub async fn names(&self, ids: &[Uuid]) -> AppResult<HashMap<Uuid, String>> {
        let names: Vec<(Uuid, String)> = sqlx::query_as("SELECT id, name FROM communities WHERE id = ANY($1)")
            .bind(ids)
            .fetch_all(&self.core.db)
            .await?;
        Ok(names.into_iter().collect())
    }

    /// [`Self::community_retained`] by UUID. A closed community has given
    /// up its handle, so only its ID still names it.
    pub(crate) async fn find_retained_community(&self, reference: &str) -> AppResult<Option<CommunityRow>> {
        match Uuid::parse_str(reference.trim()) {
            Ok(id) => self.community_retained(id).await,
            Err(_) => Ok(None),
        }
    }

    pub(crate) async fn member(&self, community_id: Uuid, user_id: Uuid) -> AppResult<Option<MemberRow>> {
        Ok(sqlx::query_as(concat!(
            "SELECT ",
            member_columns!(),
            " FROM community_members m WHERE m.community_id = $1 AND m.user_id = $2"
        ))
        .bind(community_id)
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// The ban of `user_id` in force, if any.
    pub(crate) async fn ban(&self, community_id: Uuid, user_id: Uuid) -> AppResult<Option<BanRow>> {
        Ok(sqlx::query_as(
            "SELECT community_id, user_id, reason, banned_by, expires_at, created_at FROM community_bans
             WHERE community_id = $1 AND user_id = $2 AND (expires_at IS NULL OR expires_at > now())",
        )
        .bind(community_id)
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// What `caller` is to `community`, without judging whether they may
    /// know it exists (invites lead into hidden communities).
    pub(crate) async fn stance(&self, caller: &Caller, community: CommunityRow) -> AppResult<Access> {
        let mut access = Access {
            community,
            user_id: caller.user_id,
            role: caller.role.clone(),
            member: None,
            ban: None,
            requested: false,
        };
        if let Some(user_id) = caller.user_id {
            access.member = self.member(access.community.id, user_id).await?;
            if access.member.is_none() {
                access.ban = self.ban(access.community.id, user_id).await?;
                access.requested = sqlx::query_scalar(
                    "SELECT EXISTS(SELECT 1 FROM community_join_requests WHERE community_id = $1 AND user_id = $2)",
                )
                .bind(access.community.id)
                .bind(user_id)
                .fetch_one(&self.core.db)
                .await?;
            }
        }
        Ok(access)
    }

    /// [`Self::stance`] for a community the caller may know about: a hidden
    /// community does not exist for outsiders.
    pub(crate) async fn access_to(&self, caller: &Caller, community: CommunityRow) -> AppResult<Access> {
        let access = self.stance(caller, community).await?;
        if !access.knows_of_it().await? {
            return Err(community_not_found());
        }
        Ok(access)
    }

    /// The community named by `reference` as `caller` stands to it.
    pub(crate) async fn access(&self, caller: &Caller, reference: &str) -> AppResult<Access> {
        let community = self.find_community(reference).await?.ok_or_else(community_not_found)?;
        self.access_to(caller, community).await
    }

    pub(crate) async fn access_by_id(&self, caller: &Caller, community_id: Uuid) -> AppResult<Access> {
        let community = self.community_by_id(community_id).await?.ok_or_else(community_not_found)?;
        self.access_to(caller, community).await
    }

    /// What `caller` is to each of the communities `ids` that they may know
    /// about ([`Self::access_by_id`] for many), as far as reading goes: a ban
    /// or a pending request is left out, neither decides who reads.
    pub(crate) async fn readable(&self, caller: &Caller, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Access>> {
        let mut readable = HashMap::new();
        for (id, access) in self.standing_in(caller, ids).await? {
            if access.knows_of_it().await? {
                readable.insert(id, access);
            }
        }
        Ok(readable)
    }

    /// What the caller is in each of these communities, whether or not they may
    /// know of it. Nothing is opened by the site-wide role.
    pub(crate) async fn standing_in(&self, caller: &Caller, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Access>> {
        let communities: Vec<CommunityRow> = sqlx::query_as(concat!(
            "SELECT ",
            community_columns!(),
            " FROM communities c WHERE c.id = ANY($1) AND c.deleted_at IS NULL"
        ))
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?;
        let members: Vec<MemberRow> = sqlx::query_as(concat!(
            "SELECT ",
            member_columns!(),
            " FROM community_members m WHERE m.community_id = ANY($1) AND m.user_id = $2"
        ))
        .bind(ids)
        .bind(caller.user_id)
        .fetch_all(&self.core.db)
        .await?;
        let mut members: HashMap<Uuid, MemberRow> =
            members.into_iter().map(|member| (member.community_id, member)).collect();
        Ok(communities
            .into_iter()
            .map(|community| {
                let access = Access {
                    member: members.remove(&community.id),
                    community,
                    user_id: caller.user_id,
                    role: caller.role.clone(),
                    ban: None,
                    requested: false,
                };
                (access.community.id, access)
            })
            .collect())
    }

    /// Everyone hidden from `user_id` by a block, in either direction.
    pub(crate) async fn blocked(&self, user_id: Option<Uuid>) -> AppResult<Vec<Uuid>> {
        match user_id {
            Some(user_id) => graph::blocked_ids_either(&self.core, user_id).await,
            None => Ok(Vec::new()),
        }
    }

    /// The members holding a staff role (moderators and up).
    pub(crate) async fn staff_ids(&self, community_id: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar("SELECT user_id FROM community_members WHERE community_id = $1 AND role >= 2")
            .bind(community_id)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Join requests waiting for a decision.
    pub(crate) async fn pending_request_count(&self, community_id: Uuid) -> AppResult<i32> {
        let count: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM community_join_requests WHERE community_id = $1 AND declined_at IS NULL",
        )
        .bind(community_id)
        .fetch_one(&self.core.db)
        .await?;
        Ok(count as i32)
    }

    /// Hidden posts waiting for review.
    pub(crate) async fn review_queue_count(&self, community_id: Uuid) -> AppResult<i32> {
        let count: i64 = sqlx::query_scalar(
            "SELECT (SELECT count(*) FROM community_threads WHERE community_id = $1 AND state = $2 AND deleted_at IS NULL)
                  + (SELECT count(*) FROM community_replies r JOIN community_threads t ON t.id = r.thread_id
                     WHERE r.community_id = $1 AND r.state = $2 AND r.deleted_at IS NULL AND t.deleted_at IS NULL)",
        )
        .bind(community_id)
        .bind(state::HIDDEN)
        .fetch_one(&self.core.db)
        .await?;
        Ok(count as i32)
    }

    /// The communities among `community_ids` in which `user_id` has unread threads.
    async fn unread_communities(&self, user_id: Uuid, community_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        if community_ids.is_empty() {
            return Ok(HashSet::new());
        }
        let unread: Vec<Uuid> = sqlx::query_scalar(
            "SELECT m.community_id FROM community_members m
             WHERE m.user_id = $1 AND m.community_id = ANY($2) AND EXISTS (
                 SELECT 1 FROM community_threads t
                 LEFT JOIN community_thread_reads tr ON tr.thread_id = t.id AND tr.user_id = m.user_id
                 LEFT JOIN community_channel_reads cr ON cr.channel_id = t.channel_id AND cr.user_id = m.user_id
                 WHERE t.community_id = m.community_id AND t.deleted_at IS NULL AND t.state = 1
                   AND t.last_activity_at > greatest(m.joined_at, coalesce(m.read_all_at, m.joined_at))
                   AND (tr.read_at IS NULL OR t.last_activity_at > tr.read_at)
                   AND (cr.read_at IS NULL OR t.last_activity_at > cr.read_at))",
        )
        .bind(user_id)
        .bind(community_ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(unread.into_iter().collect())
    }

    fn community_proto(
        &self,
        community: &CommunityRow,
        owner: tokuly_proto::common::UserSummary,
        viewer: Option<pb::CommunityViewer>,
        threads_apart: i32,
    ) -> pb::Community {
        pb::Community {
            id: community.id.to_string(),
            handle: community.handle.clone(),
            name: community.name.clone(),
            description: community.description.clone(),
            link_preview: community.link.shown(&self.core).into(),
            icon: community.icon().into(),
            banner: tokuly_media::assets::image_from_json(community.banner.as_ref()).into(),
            rules: list_from_json(&community.rules),
            tags: community.tags.clone(),
            category: community.category.into(),
            language: community.language.clone(),
            visibility: community.visibility.into(),
            school_name: community.school_name.clone(),
            member_count: community.member_count,
            thread_count: (community.thread_count + threads_apart).max(0),
            owner: owner.into(),
            join_questions: community.join_questions.clone(),
            settings: pb::CommunitySettings {
                members_can_invite: community.members_can_invite,
                members_can_create_events: community.members_can_create_events,
                ..Default::default()
            }
            .into(),
            created_at: ts(community.created_at),
            last_activity_at: ts(community.last_activity_at),
            max_members: self.cfg.max_members as i32,
            viewer: viewer.into(),
            ..Default::default()
        }
    }

    /// One community with everything its page shows, including the unread
    /// marker and (for the staff) the queues waiting for them.
    pub(crate) async fn render_community(&self, access: &Access) -> AppResult<pb::Community> {
        let community = &access.community;
        let owner = tokuly_identity::summary(&self.core, community.owner_id).await?;
        let mut viewer = access.viewer();
        if let (Some(viewer), Some(member)) = (viewer.as_mut(), &access.member) {
            viewer.has_unread = self.unread_communities(member.user_id, &[community.id]).await?.contains(&community.id);
            if access.has(Permission::PERMISSION_MANAGE_MEMBERS) {
                viewer.pending_request_count = self.pending_request_count(community.id).await?;
            }
            if access.moderates() {
                viewer.review_queue_count = self.review_queue_count(community.id).await?;
            }
        }
        let blocked = self.blocked(access.user_id).await?;
        let threads = self.threads_apart(access.user_id, &blocked, &[community.id]).await?;
        Ok(self.community_proto(community, owner, viewer, threads.in_community(community.id)))
    }

    /// Communities for a list, each with the caller's relation to it. The
    /// rows must be communities the caller may know about.
    pub(crate) async fn render_communities(
        &self,
        caller: &Caller,
        rows: &[CommunityRow],
    ) -> AppResult<Vec<pb::Community>> {
        if rows.is_empty() {
            return Ok(Vec::new());
        }
        let core = &self.core;
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        let owner_ids: Vec<Uuid> = rows.iter().map(|row| row.owner_id).collect();
        let owners = tokuly_identity::summaries(core, &owner_ids).await?;

        let blocked = self.blocked(caller.user_id).await?;
        let threads = self.threads_apart(caller.user_id, &blocked, &ids).await?;

        let mut members: HashMap<Uuid, MemberRow> = HashMap::new();
        let mut bans: HashMap<Uuid, BanRow> = HashMap::new();
        let mut requested: HashSet<Uuid> = HashSet::new();
        let mut unread: HashSet<Uuid> = HashSet::new();
        if let Some(user_id) = caller.user_id {
            let rows: Vec<MemberRow> = sqlx::query_as(concat!(
                "SELECT ",
                member_columns!(),
                " FROM community_members m WHERE m.user_id = $1 AND m.community_id = ANY($2)"
            ))
            .bind(user_id)
            .bind(&ids)
            .fetch_all(&core.db)
            .await?;
            members = rows.into_iter().map(|row| (row.community_id, row)).collect();
            let rows: Vec<BanRow> = sqlx::query_as(
                "SELECT community_id, user_id, reason, banned_by, expires_at, created_at FROM community_bans
                 WHERE user_id = $1 AND community_id = ANY($2) AND (expires_at IS NULL OR expires_at > now())",
            )
            .bind(user_id)
            .bind(&ids)
            .fetch_all(&core.db)
            .await?;
            bans = rows.into_iter().map(|row| (row.community_id, row)).collect();
            let rows: Vec<Uuid> = sqlx::query_scalar(
                "SELECT community_id FROM community_join_requests WHERE user_id = $1 AND community_id = ANY($2)",
            )
            .bind(user_id)
            .bind(&ids)
            .fetch_all(&core.db)
            .await?;
            requested = rows.into_iter().collect();
            let member_of: Vec<Uuid> = members.keys().copied().collect();
            unread = self.unread_communities(user_id, &member_of).await?;
        }

        Ok(rows
            .iter()
            .map(|row| {
                let access = Access {
                    community: row.clone(),
                    user_id: caller.user_id,
                    role: SiteRole::default(),
                    member: members.get(&row.id).cloned(),
                    ban: bans.get(&row.id).cloned(),
                    requested: requested.contains(&row.id),
                };
                let mut viewer = access.viewer();
                if let Some(viewer) = viewer.as_mut() {
                    viewer.has_unread = unread.contains(&row.id);
                }
                let owner = tokuly_identity::users::pick(&owners, row.owner_id);
                self.community_proto(row, owner, viewer, threads.in_community(row.id))
            })
            .collect())
    }
}

#[cfg(test)]
mod tests {
    use std::sync::Arc;

    use tokuly_core::staff_looks::{LookLog, Looker, StaffLooks};

    use super::*;
    use crate::model::{level, visibility};

    fn community(visibility: i32) -> CommunityRow {
        CommunityRow {
            id: Uuid::now_v7(),
            handle: "club".into(),
            name: "Club".into(),
            description: String::new(),
            link: Default::default(),
            icon: None,
            icon_asset_id: None,
            banner: None,
            banner_asset_id: None,
            rules: serde_json::json!([]),
            tags: Vec::new(),
            category: 2,
            language: "ja".into(),
            visibility,
            school_name: String::new(),
            join_questions: Vec::new(),
            members_can_invite: false,
            members_can_create_events: false,
            muted_words: Vec::new(),
            auto_hide_reports: 0,
            owner_id: Uuid::now_v7(),
            member_count: 1,
            thread_count: 0,
            last_activity_at: now(),
            deleted_at: None,
            created_at: now(),
        }
    }

    fn access(visibility: i32, role: Option<i32>) -> Access {
        let community = community(visibility);
        let user_id = Uuid::now_v7();
        Access {
            member: role.map(|role| MemberRow {
                community_id: community.id,
                user_id,
                role,
                notification_level: level::ALL,
                show_on_profile: true,
                timeout_until: None,
                timeout_reason: String::new(),
                read_all_at: None,
                joined_at: now(),
            }),
            community,
            user_id: Some(user_id),
            role: SiteRole::default(),
            ban: None,
            requested: false,
        }
    }

    #[tokio::test]
    async fn outsiders_read_public_communities_only() {
        assert_eq!(access(visibility::PUBLIC, None).entry().await.unwrap(), Some(Entry::Public));
        assert_eq!(access(visibility::RESTRICTED, None).entry().await.unwrap(), None);
        assert_eq!(access(visibility::HIDDEN, None).entry().await.unwrap(), None);
        assert_eq!(access(visibility::RESTRICTED, Some(1)).entry().await.unwrap(), Some(Entry::Member));
        let refused = access(visibility::RESTRICTED, None).require_read().await.unwrap_err();
        assert_eq!(refused.reason, "NOT_A_MEMBER");
    }

    struct Kept(parking_lot::Mutex<Vec<LookKind>>);

    #[async_trait::async_trait]
    impl LookLog for Kept {
        async fn record(&self, _by: &Looker, looks: &[Look]) -> AppResult<()> {
            self.0.lock().extend(looks.iter().map(|look| look.kind));
            Ok(())
        }
    }

    #[tokio::test]
    async fn site_moderators_read_everything_on_record_but_hold_no_community_permission() {
        let (looks, log) = (StaffLooks::default(), Arc::new(Kept(Default::default())));
        looks.plug_in(log.clone());
        let by_role = |visibility, role| Access {
            role: looks.role_of_staff(Looker { staff_id: Uuid::now_v7(), ip: String::new() }),
            ..access(visibility, role)
        };
        let recorded = || std::mem::take(&mut *log.0.lock());

        // As everybody, and as a member: no look.
        assert_eq!(by_role(visibility::PUBLIC, None).entry().await.unwrap(), Some(Entry::Public));
        let member = by_role(visibility::HIDDEN, Some(1));
        assert_eq!(member.entry().await.unwrap(), Some(Entry::Member));
        assert_eq!(member.require_directory().await.unwrap(), Entry::Member);
        assert!(member.knows_of_it().await.unwrap());
        assert!(by_role(visibility::PUBLIC, Some(2)).sees_hidden_posts().await.unwrap());
        assert_eq!(recorded(), []);

        let outsider = by_role(visibility::HIDDEN, None);
        assert!(outsider.knows_of_it().await.unwrap());
        assert!(matches!(outsider.entry().await.unwrap(), Some(Entry::SiteRole(_))));
        assert_eq!(recorded(), [LookKind::Community]);
        assert!(matches!(outsider.require_directory().await.unwrap(), Entry::SiteRole(_)));
        assert!(outsider.sees_hidden_posts().await.unwrap());
        outsider.require_log().await.unwrap();
        assert_eq!(recorded(), [LookKind::CommunityMembers, LookKind::CommunityHidden, LookKind::CommunityLog]);
        assert!(!outsider.has(Permission::PERMISSION_MODERATE_CONTENT));
        assert!(!outsider.has(Permission::PERMISSION_POST));
        assert_eq!(outsider.require_member().unwrap_err().reason, "NOT_A_MEMBER");
    }

    #[test]
    fn permissions_follow_the_role() {
        let member = access(visibility::PUBLIC, Some(1));
        assert!(member.has(Permission::PERMISSION_POST) && !member.moderates());
        assert_eq!(member.require(Permission::PERMISSION_MANAGE_MEMBERS).unwrap_err().reason, "PERMISSION_DENIED");
        let moderator = access(visibility::PUBLIC, Some(2));
        assert!(moderator.moderates() && moderator.is_staff());
        assert!(moderator.require(Permission::PERMISSION_MANAGE_CHANNELS).is_err());
        assert!(access(visibility::PUBLIC, Some(3)).require(Permission::PERMISSION_MANAGE_CHANNELS).is_ok());
    }

    #[test]
    fn a_timeout_stops_posting_but_not_membership() {
        let mut member = access(visibility::PUBLIC, Some(1));
        assert!(member.require_active().is_ok());
        member.member.as_mut().unwrap().timeout_until = Some(now() + chrono::Duration::hours(1));
        assert_eq!(member.require_active().unwrap_err().reason, "TIMED_OUT");
        assert!(member.require_member().is_ok());
        assert!(member.viewer().unwrap().timeout_until.as_option().is_some());
    }

    #[test]
    fn the_viewer_block_tells_status_and_permissions() {
        let outsider = access(visibility::PUBLIC, None);
        let viewer = outsider.viewer().unwrap();
        assert_eq!(viewer.status, MembershipStatus::MEMBERSHIP_STATUS_NONE);
        assert!(viewer.permissions.is_empty());

        let owner = access(visibility::PUBLIC, Some(4)).viewer().unwrap();
        assert_eq!(owner.status, MembershipStatus::MEMBERSHIP_STATUS_MEMBER);
        assert_eq!(owner.permissions.len(), permissions::ALL.len());
        assert!(owner.show_on_profile);

        // A membership in a community that is not public never shows on a profile.
        assert!(!access(visibility::RESTRICTED, Some(1)).viewer().unwrap().show_on_profile);

        let mut anonymous = access(visibility::PUBLIC, None);
        anonymous.user_id = None;
        assert!(anonymous.viewer().is_none());
    }

    #[test]
    fn references_are_uuids_or_handles() {
        assert!(matches!(parse_ref(&Uuid::now_v7().to_string()), Some(CommunityRef::Id(_))));
        assert!(matches!(parse_ref("+Apex_Club"), Some(CommunityRef::Handle(handle)) if handle == "apex_club"));
        assert!(parse_ref("no spaces").is_none());
        assert!(parse_ref("").is_none());
    }
}
