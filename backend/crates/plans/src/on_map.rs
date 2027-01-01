//! What a map and a reel have of plans ([`tokuly_core::wheres`]).
//!
//! A plan at a point has a `Where` of whoever made it and, once it is over,
//! one of each who was there. They are places somebody named and say where
//! nobody is. Each is on the maps of its owner's friends who may see the plan,
//! which its circle decides as for the plan's own page: the one who made it
//! while the plan is ahead or going on, those who were there when it is over.
//!
//! The entries in the activity log about the same are their owner's alone and
//! stay so: a map asks here.
use std::collections::HashMap;

use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::Scopes,
    events::{self as bus, Key},
    outbound::{ActivityKind, Localized},
    prelude::*,
    subject::{MapEntry, MapSpot},
    wheres::{NamedPlace, Spot, SubjectKey},
};
use tokuly_media::assets::image_from_json;
use tokuly_proto::common::SubjectType;

use crate::{
    Plans,
    circle::{Asker, Circle, Reach},
    copy,
    events::{MAP_CHANGED, MapChanged},
    plan::{Access, PlanRow, plan_columns, plan_path},
};

fn subject(plan_id: Uuid) -> SubjectKey {
    (SubjectType::SUBJECT_TYPE_PLAN as i32, plan_id)
}

/// Says that maps may have a plan for others now, or show something else of it.
pub(crate) async fn map_changed(conn: &mut PgConnection, plan_id: Uuid) -> AppResult<()> {
    bus::emit(conn, MAP_CHANGED, Key::of("plan", plan_id), None, &MapChanged { plan_id }).await?;
    Ok(())
}

impl Plans {
    /// Where a plan is, when that is a point.
    fn spot_of(&self, plan: &PlanRow) -> Option<Spot> {
        let (lat, lng) = plan.place_lat.zip(plan.place_lng)?;
        let place_id = plan.place_id.parse().ok();
        self.core.wheres.named(NamedPlace { place_id, name: plan.place_name.clone(), lat, lng })
    }

    /// The plan's place as that of something `user_id` did: they made the plan, or were there.
    async fn record_place(&self, conn: &mut PgConnection, plan: &PlanRow, user_id: Uuid) -> AppResult<Option<Uuid>> {
        self.core.wheres.record(conn, user_id, Some(subject(plan.id)), self.spot_of(plan)).await
    }

    /// Puts a plan that was just made on the map, as its host's.
    pub(crate) async fn place_plan(&self, conn: &mut PgConnection, plan: &PlanRow) -> AppResult<Option<Uuid>> {
        let where_id = self.record_place(conn, plan, plan.host_id).await?;
        sqlx::query("UPDATE plans SET where_id = $2 WHERE id = $1").bind(plan.id).bind(where_id).execute(conn).await?;
        Ok(where_id)
    }

    /// `user_id` was at the plan.
    pub(crate) async fn place_attendance(
        &self,
        conn: &mut PgConnection,
        plan: &PlanRow,
        user_id: Uuid,
    ) -> AppResult<Option<Uuid>> {
        let where_id = self.record_place(conn, plan, user_id).await?;
        sqlx::query("UPDATE plan_participants SET attended_where_id = $3 WHERE plan_id = $1 AND user_id = $2")
            .bind(plan.id)
            .bind(user_id)
            .bind(where_id)
            .execute(conn)
            .await?;
        Ok(where_id)
    }

    /// The plan has another place now, or none: so have all who have it on the map.
    pub(crate) async fn follow_place(&self, conn: &mut PgConnection, plan: &PlanRow) -> AppResult<()> {
        let Some(spot) = self.spot_of(plan) else { return self.core.wheres.forget(conn, subject(plan.id)).await };
        let moved = self.core.wheres.rename(conn, subject(plan.id), spot).await?;
        let made: Option<Uuid> =
            sqlx::query_scalar("SELECT where_id FROM plans WHERE id = $1").bind(plan.id).fetch_one(&mut *conn).await?;
        if made.is_none_or(|made| !moved.contains(&made)) {
            self.place_plan(conn, plan).await?;
        }
        Ok(())
    }

    /// Of these plans, those `asker` may see and that are not called off.
    async fn plans_shown(&self, ids: &[Uuid], asker: &Asker) -> AppResult<HashMap<Uuid, Access>> {
        let rows: Vec<PlanRow> = sqlx::query_as(concat!(
            "SELECT ",
            plan_columns!(),
            " FROM plans p WHERE p.id = ANY($1) AND p.removed_at IS NULL"
        ))
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?;
        let shown = self.accesses(rows, asker).await?.into_iter().filter(|access| access.plan.is_active());
        Ok(shown.map(|access| (access.plan.id, access)).collect())
    }

    /// What `viewer`'s map has at each of these spots
    /// ([`tokuly_core::subject::SubjectResolver::map_entries_at`]).
    pub(crate) async fn on_map(
        &self,
        spots: &[MapSpot],
        viewer: Uuid,
        scopes: Option<&Scopes>,
    ) -> AppResult<HashMap<Uuid, MapEntry>> {
        let allows = |scope: &str| scopes.is_none_or(|scopes| scopes.allows(scope));
        let reach = Reach { friends: allows("plans:read"), communities: allows("community:read") };
        let plan_ids: Vec<Uuid> = spots.iter().map(|spot| spot.subject_id).collect();
        let shown = self.plans_shown(&plan_ids, &Asker { reach, ..Asker::viewer(Some(viewer)) }).await?;
        // What each `Where` is of: making the plan, by somebody who is still in it, or having been there.
        let roles: Vec<(Uuid, bool)> = sqlx::query_as(
            "SELECT asked.where_id, p.where_id IS NOT DISTINCT FROM asked.where_id
             FROM unnest($1::uuid[], $2::uuid[], $3::uuid[]) AS asked (where_id, plan_id, owner_id)
             JOIN plans p ON p.id = asked.plan_id
             LEFT JOIN plan_participants m ON m.plan_id = p.id AND m.user_id = asked.owner_id
             WHERE (p.where_id = asked.where_id AND (p.host_id = asked.owner_id OR m.user_id IS NOT NULL))
                OR m.attended_where_id = asked.where_id",
        )
        .bind(spots.iter().map(|spot| spot.where_id).collect::<Vec<_>>())
        .bind(&plan_ids)
        .bind(spots.iter().map(|spot| spot.owner_id).collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?;
        let made: HashMap<Uuid, bool> = roles.into_iter().collect();
        let now = now();
        let entry = |spot: &MapSpot| {
            let access = shown.get(&spot.subject_id)?;
            let made = *made.get(&spot.where_id)?;
            let in_turn = made != access.plan.is_over(now);
            (in_turn && (made || access.sees_attendance_of(spot.owner_id))).then(|| entry_of(access, made))
        };
        Ok(spots.iter().filter_map(|spot| Some((spot.where_id, entry(spot)?))).collect())
    }
}

impl Access {
    /// Whether they know who was there. Among friends everybody does; who
    /// checked in to a community's plan is for whoever runs it.
    fn sees_attendance_of(&self, user_id: Uuid) -> bool {
        matches!(self.circle, Circle::Friends) || self.user_id == Some(user_id) || self.is_organizer()
    }
}

fn entry_of(access: &Access, made: bool) -> MapEntry {
    let plan = &access.plan;
    let (kind, summary, data): (ActivityKind, Localized, _) = match (made, plan.community_id) {
        (true, _) => (ActivityKind::PlanCreated, copy::plan_created_summary(&plan.name()), serde_json::json!({})),
        (false, None) => (ActivityKind::PlanAttended, copy::plan_attended_summary(&plan.name()), serde_json::json!({})),
        (false, Some(community_id)) => (
            ActivityKind::CommunityEventAttended,
            copy::event_attended_summary(&plan.name()),
            serde_json::json!({ "community_id": community_id, "plan_id": plan.id }),
        ),
    };
    MapEntry {
        kind: kind.as_str(),
        summary,
        path: plan_path(plan.id),
        image_url: image_from_json(plan.cover.as_ref()).map(|image| image.url).filter(|url| !url.is_empty()),
        // Who is in it says its page.
        with: Vec::new(),
        at: None,
        data,
    }
}
