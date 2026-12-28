//! The plans of a community. What a plan is, how it is answered and who is
//! told about it belongs to the plans domain; what is said here is who may
//! see, answer and run the ones of a community, what goes into its log, and
//! what its staff reads of a plan that was edited or removed.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::prelude::*;
use tokuly_plans::{
    RetainedPlan,
    circle::{Asker, Communities, CommunityName, Kept, StaffAct, StaffActKind, Standing},
};
use tokuly_proto::{
    common::Image,
    community::{self as pb, ModerationAction, Permission, get_content_history_response::Current},
};

use crate::{
    Community,
    access::{Access, Caller, Entry, permission_denied},
    model::{CommunityRow, community_columns, level, revised},
    modlog::{self, LogEntry},
    threads::record_revision,
};

pub(crate) fn plan_not_found() -> AppError {
    AppError::not_found("PLAN_NOT_FOUND", "plan not found")
}

fn caller_of(asker: &Asker) -> Caller {
    Caller::viewer(asker.user_id).reading_with(asker.role.clone())
}

fn name_of(community: &CommunityRow) -> CommunityName {
    CommunityName {
        id: community.id,
        handle: community.handle.clone(),
        name: community.name.clone(),
        icon: community.icon(),
    }
}

/// What the table of roles says about the plans of a community.
#[async_trait]
impl Standing for Access {
    fn community(&self) -> CommunityName {
        name_of(&self.community)
    }

    fn is_member(&self) -> bool {
        self.is_member()
    }

    fn moderates(&self) -> bool {
        self.moderates()
    }

    fn require_member(&self) -> AppResult<()> {
        self.require_member().map(drop)
    }

    fn require_active(&self) -> AppResult<()> {
        self.require_active().map(drop)
    }

    fn require_planner(&self) -> AppResult<()> {
        self.require(Permission::PERMISSION_CREATE_EVENT)
    }

    fn refusal(&self) -> AppError {
        permission_denied()
    }

    async fn require_read(&self) -> AppResult<()> {
        self.require_read().await.map(drop)
    }

    async fn require_directory(&self) -> AppResult<bool> {
        Ok(matches!(self.require_directory().await?, Entry::SiteRole(_)))
    }
}

#[async_trait]
impl Communities for Community {
    async fn standing(&self, asker: &Asker, reference: &str) -> AppResult<Arc<dyn Standing>> {
        Ok(Arc::new(self.access(&caller_of(asker), reference).await?))
    }

    async fn standings(&self, asker: &Asker, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Arc<dyn Standing>>> {
        let readable = self.readable(&caller_of(asker), ids).await?;
        Ok(readable.into_iter().map(|(id, access)| (id, Arc::new(access) as Arc<dyn Standing>)).collect())
    }

    async fn joined(&self, user_id: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar(
            "SELECT m.community_id FROM community_members m
             JOIN communities c ON c.id = m.community_id AND c.deleted_at IS NULL WHERE m.user_id = $1",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    async fn kept(&self, asker: &Asker, id: Uuid) -> AppResult<Option<Kept>> {
        let Some(community) = self.community_retained(id).await? else { return Ok(None) };
        let closed = community.deleted_at.is_some();
        let access = self.stance(&caller_of(asker), community).await?;
        let could_read = access.entry().await?.is_some();
        Ok(Some(Kept { standing: Arc::new(access), closed, could_read }))
    }

    async fn name_on(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<Option<CommunityName>> {
        let community: Option<CommunityRow> = sqlx::query_as(concat!(
            "SELECT ",
            community_columns!(),
            " FROM communities c WHERE c.id = $1 AND c.deleted_at IS NULL"
        ))
        .bind(id)
        .fetch_optional(conn)
        .await?;
        Ok(community.as_ref().map(name_of))
    }

    async fn who_hears(&self, conn: &mut PgConnection, id: Uuid, people: &[Uuid]) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar(
            "SELECT user_id FROM community_members
             WHERE community_id = $1 AND user_id = ANY($2) AND notification_level <> $3",
        )
        .bind(id)
        .bind(people)
        .bind(level::NONE)
        .fetch_all(conn)
        .await?)
    }

    async fn reworded(&self, conn: &mut PgConnection, plan_id: Uuid, title: &str, text: &str) -> AppResult<()> {
        record_revision(conn, revised::PLAN, plan_id, title, text).await
    }

    async fn forget_wordings(&self, conn: &mut PgConnection, plan_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM community_revisions WHERE kind = $2 AND content_id = $1")
            .bind(plan_id)
            .bind(revised::PLAN)
            .execute(conn)
            .await?;
        Ok(())
    }

    async fn log(&self, conn: &mut PgConnection, community_id: Uuid, act: &StaffAct<'_>) -> AppResult<()> {
        let (action, by_site) = match act.how {
            StaffActKind::TakenDown => (ModerationAction::MODERATION_ACTION_CONTENT_TAKEN_DOWN, true),
            StaffActKind::GivenBack => (ModerationAction::MODERATION_ACTION_CONTENT_RESTORED, true),
            StaffActKind::Cancelled | StaffActKind::Deleted => {
                (ModerationAction::MODERATION_ACTION_EVENT_REMOVED, false)
            }
        };
        let mut entry = LogEntry::new(community_id, action)
            .site(by_site)
            .plan(act.plan_id)
            .target(act.host_id)
            .reason(act.reason)
            .detail("title", act.title);
        if let Some(by) = act.by {
            entry = entry.by(by);
        }
        let entry = match act.how {
            StaffActKind::Cancelled => entry.detail("how", "cancelled"),
            StaffActKind::Deleted => entry.detail("how", "deleted"),
            StaffActKind::TakenDown | StaffActKind::GivenBack => entry,
        };
        modlog::record(conn, &entry).await
    }

    async fn plan_changed(&self, community_id: Uuid, plan_id: Uuid) {
        let push = pb::CommunityPlanChanged {
            community_id: community_id.to_string(),
            plan_id: plan_id.to_string(),
            ..Default::default()
        };
        self.push_topic(community_id, push).await;
    }
}

impl Community {
    /// A plan as the staff may read it: what it says now (also after its
    /// removal, while it is retained) and what it said before each edit.
    pub(crate) async fn plan_history(
        &self,
        caller: &Caller,
        plan_id: &str,
    ) -> AppResult<pb::GetContentHistoryResponse> {
        let id = Uuid::parse_str(plan_id.trim()).map_err(|_| plan_not_found())?;
        let plan = self.plans.retained_plan(id).await?.ok_or_else(plan_not_found)?;
        let access = self.open_plan_for_staff(caller, &plan).await?;
        if !access.sees_hidden_posts().await? {
            return Err(permission_denied());
        }
        let removed_at = plan.removed_at().or(access.community.deleted_at);
        let mut current = self.plans.retained_for(plan, Arc::new(access), caller.user_id).await?;
        // Pictures of what was removed are for a moderation case only.
        if removed_at.is_some() {
            current.cover = None::<Image>.into();
        }
        Ok(pb::GetContentHistoryResponse {
            current: Some(Current::Plan(Box::new(current))),
            removed_at: opt_ts(removed_at),
            revisions: self.revisions(revised::PLAN, id).await?,
            ..Default::default()
        })
    }

    /// The standing of `caller` towards the community of a plan they may
    /// read, or that was removed and they are staff for.
    async fn open_plan_for_staff(&self, caller: &Caller, plan: &RetainedPlan) -> AppResult<Access> {
        if plan.removed_at().is_none() {
            match self.access_by_id(caller, plan.community_id()).await {
                Ok(access) => {
                    access.require_read().await?;
                    return Ok(access);
                }
                Err(error) if error.is_not_found() => {}
                Err(error) => return Err(error),
            }
        }
        self.staff_access(caller, plan.community_id()).await?.ok_or_else(plan_not_found)
    }
}
