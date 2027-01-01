//! What a community asks of its plans: its calendar, who left it, that it
//! closed, and what of a removed plan is kept for its staff and for how long.
use std::{collections::HashSet, sync::Arc};

use chrono::Duration;
use sqlx::PgConnection;
use tokuly_core::{jobs::Turns, outbound, prelude::*};
use tokuly_media::assets;
use tokuly_proto::{
    common::{PageInfo, SubjectType},
    plans::Plan,
};

use crate::{
    Plans,
    circle::{Asker, Circle, Standing},
    on_map::map_changed,
    plan::{Access, PlanRow, cover_holder, far_future, plan_columns},
};

/// Longest calendar range one request may ask for.
const MAX_RANGE_DAYS: i64 = 92;

/// A community's plan that is there, or was removed and is still kept.
pub struct RetainedPlan(pub(crate) PlanRow);

impl RetainedPlan {
    pub fn id(&self) -> Uuid {
        self.0.id
    }

    pub fn removed_at(&self) -> Option<Time> {
        self.0.removed_at
    }

    /// The community whose plan it is. A plan among friends is never one of these.
    pub fn community_id(&self) -> Uuid {
        self.0.community_id.unwrap_or_default()
    }
}

impl Plans {
    /// The calendar of a community: a time range, or what is coming up (what
    /// has no day yet at the end), or what is over.
    pub(crate) async fn list_community_plans(
        &self,
        asker: &Asker,
        community: &str,
        range: Option<(Time, Time)>,
        past: bool,
        page: &Page,
    ) -> AppResult<(Vec<Plan>, PageInfo)> {
        let standing = self.communities()?.standing(asker, community).await?;
        standing.require_read().await?;
        let community_id = standing.community().id;
        asker.ensure_reaches(&Circle::Community(standing))?;
        let after: Option<(Time, Uuid)> = page.decode()?;
        let (after_at, after_id) = (after.map(|(at, _)| at), after.map(|(_, id)| id));
        let db = &self.core.db;
        let mut rows: Vec<PlanRow> = match (range, past) {
            (Some((from, to)), _) => {
                ensure!(
                    to > from && to - from <= Duration::days(MAX_RANGE_DAYS),
                    invalid,
                    "RANGE_INVALID",
                    "a calendar range covers at most {MAX_RANGE_DAYS} days"
                );
                sqlx::query_as(concat!(
                    "SELECT ",
                    plan_columns!(),
                    " FROM plans p
                      WHERE p.community_id = $1 AND p.removed_at IS NULL AND p.sort_at < $3 AND p.over_at > $2
                        AND ($4::timestamptz IS NULL OR (p.sort_at, p.id) > ($4, $5))
                      ORDER BY p.sort_at, p.id LIMIT $6"
                ))
                .bind(community_id)
                .bind(from)
                .bind(to)
                .bind(after_at)
                .bind(after_id)
                .bind(page.fetch())
                .fetch_all(db)
                .await?
            }
            (None, false) => {
                sqlx::query_as(concat!(
                    "SELECT ",
                    plan_columns!(),
                    " FROM plans p
                      WHERE p.community_id = $1 AND p.removed_at IS NULL AND (p.over_at IS NULL OR p.over_at > now())
                        AND ($2::timestamptz IS NULL OR (COALESCE(p.sort_at, $5), p.id) > ($2, $3))
                      ORDER BY COALESCE(p.sort_at, $5), p.id LIMIT $4"
                ))
                .bind(community_id)
                .bind(after_at)
                .bind(after_id)
                .bind(page.fetch())
                .bind(far_future())
                .fetch_all(db)
                .await?
            }
            (None, true) => {
                sqlx::query_as(concat!(
                    "SELECT ",
                    plan_columns!(),
                    " FROM plans p
                      WHERE p.community_id = $1 AND p.removed_at IS NULL AND p.over_at <= now()
                        AND ($2::timestamptz IS NULL OR (p.over_at, p.id) < ($2, $3))
                      ORDER BY p.over_at DESC, p.id DESC LIMIT $4"
                ))
                .bind(community_id)
                .bind(after_at)
                .bind(after_id)
                .bind(page.fetch())
                .fetch_all(db)
                .await?
            }
        };
        let info = page.finish(&mut rows, |row| {
            let at = if range.is_none() && past { row.over_at } else { row.sort_at };
            (at.unwrap_or_else(far_future), row.id)
        });
        Ok((self.plans_listed(rows, asker).await?, info))
    }

    /// A community's plan by ID, a removed one included for as long as it is kept.
    pub async fn retained_plan(&self, plan_id: Uuid) -> AppResult<Option<RetainedPlan>> {
        let row: Option<PlanRow> = sqlx::query_as(concat!(
            "SELECT ",
            plan_columns!(),
            " FROM plans p WHERE p.id = $1 AND p.community_id IS NOT NULL AND p.purged_at IS NULL"
        ))
        .bind(plan_id)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(row.map(RetainedPlan))
    }

    /// `plan` as it is shown to `viewer`, whom its community lets read it.
    pub async fn retained_for(
        &self,
        plan: RetainedPlan,
        standing: Arc<dyn Standing>,
        viewer: Option<Uuid>,
    ) -> AppResult<Plan> {
        self.plan_for(Access { plan: plan.0, circle: Circle::Community(standing), user_id: viewer, me: None }).await
    }

    /// Who hosts a plan, a removed one included: for site moderation.
    pub async fn host_of(&self, plan_id: Uuid) -> AppResult<Option<Uuid>> {
        Ok(sqlx::query_scalar("SELECT host_id FROM plans WHERE id = $1 AND purged_at IS NULL")
            .bind(plan_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// The plans of a closed community leave open maps, and their covers their
    /// public addresses.
    pub async fn withdraw_plans_of(&self, community_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let plans: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM plans WHERE community_id = $1 AND cover_asset_id IS NOT NULL AND purged_at IS NULL",
        )
        .bind(community_id)
        .fetch_all(&mut *tx)
        .await?;
        assets::withdraw(&mut tx, &plans.into_iter().map(cover_holder).collect::<Vec<_>>()).await?;
        let on_maps: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM plans WHERE community_id = $1 AND where_id IS NOT NULL AND removed_at IS NULL ORDER BY id",
        )
        .bind(community_id)
        .fetch_all(&mut *tx)
        .await?;
        for plan_id in on_maps {
            map_changed(&mut tx, plan_id).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// The plans of a community count as removed since it closed.
    pub async fn remove_plans_of(&self, conn: &mut PgConnection, community_id: Uuid, closed_at: Time) -> AppResult<()> {
        sqlx::query(
            "UPDATE plans SET removed_at = $2, day_before_due_at = NULL, before_due_at = NULL, attended_due_at = NULL
             WHERE community_id = $1 AND removed_at IS NULL",
        )
        .bind(community_id)
        .bind(closed_at)
        .execute(conn)
        .await?;
        Ok(())
    }

    /// Empties the plans of communities that were removed more than `days`
    /// ago: what they said, their cover, answers, checklist and split go, and
    /// the row stays until the community does. What fails keeps no other from
    /// its turn. What site moderation took down waits until that can no longer
    /// be reversed. Returns how many it emptied.
    pub async fn purge_removed(&self, days: i32) -> AppResult<u64> {
        let plans: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM plans p WHERE community_id IS NOT NULL AND purged_at IS NULL
                AND removed_at < now() - make_interval(days => $1)
                AND NOT EXISTS (SELECT 1 FROM content_takedowns k WHERE k.subject_type = $2 AND k.subject_id = p.id)
             ORDER BY removed_at",
        )
        .bind(days)
        .bind(SubjectType::SUBJECT_TYPE_PLAN as i32)
        .fetch_all(&self.core.db)
        .await?;
        let mut purged = 0;
        let mut turns = Turns::new("purging removed plans of communities");
        for plan_id in plans {
            purged += u64::from(turns.took(plan_id, self.purge_plan(plan_id).await).is_some());
        }
        turns.end().map(|()| purged)
    }

    async fn purge_plan(&self, plan_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        assets::detach_holder(&mut tx, &cover_holder(plan_id)).await?;
        self.communities()?.forget_wordings(&mut tx, plan_id).await?;
        for statement in [
            "DELETE FROM plan_participants WHERE plan_id = $1",
            "DELETE FROM plan_checklist_items WHERE plan_id = $1",
            "DELETE FROM plan_settlements WHERE plan_id = $1",
            "DELETE FROM plan_expenses WHERE plan_id = $1",
            "UPDATE plans SET title = '', emoji = '', description = '', link_url = NULL, link_preview = NULL,
                    place_name = '', place_address = '', place_lat = NULL, place_lng = NULL, place_id = '',
                    online_url = '', cover = NULL, cover_asset_id = NULL, cancel_reason = '',
                    title_authors = '{}', place_authors = '{}', purged_at = now()
             WHERE id = $1",
        ] {
            sqlx::query(statement).bind(plan_id).execute(&mut *tx).await?;
        }
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_PLAN, plan_id).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Which of these communities still have a plan that was not emptied.
    pub async fn with_kept_plans(&self, communities: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        let kept: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT community_id FROM plans WHERE community_id = ANY($1) AND purged_at IS NULL",
        )
        .bind(communities)
        .fetch_all(&self.core.db)
        .await?;
        Ok(kept.into_iter().collect())
    }

    /// A community is gone for good, and what was left of its plans with it.
    pub async fn forget_community(&self, conn: &mut PgConnection, community_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM plans WHERE community_id = $1").bind(community_id).execute(conn).await?;
        Ok(())
    }
}
