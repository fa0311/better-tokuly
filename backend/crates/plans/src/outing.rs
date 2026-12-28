//! Plans among friends as somewhere to set out for ([`tokuly_core::outings`]):
//! whoever sets out shows where they are to the people in the plan, which a
//! community is not.
use async_trait::async_trait;
use tokuly_core::{
    events::{self as bus, Key},
    outings::{Outing, OutingSource, PEOPLE_CHANGED, PeopleChanged},
    prelude::*,
    time::now,
};
use tokuly_proto::plans::Rsvp;

use crate::{
    Plans,
    plan::{PlanRow, plan_columns},
};

#[async_trait]
impl OutingSource for Plans {
    async fn outing(&self, plan_id: Uuid) -> AppResult<Option<Outing>> {
        let plan: Option<PlanRow> = sqlx::query_as(concat!(
            "SELECT ",
            plan_columns!(),
            " FROM plans p WHERE p.id = $1 AND p.removed_at IS NULL AND p.community_id IS NULL"
        ))
        .bind(plan_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(plan) = plan else { return Ok(None) };
        let people = sqlx::query_scalar("SELECT user_id FROM plan_participants WHERE plan_id = $1 AND rsvp <> $2")
            .bind(plan_id)
            .bind(Rsvp::RSVP_DECLINED as i32 as i16)
            .fetch_all(&self.core.db)
            .await?;
        Ok(Some(Outing {
            place: plan.place_lat.zip(plan.place_lng).map(|at| (at, plan.place_name.clone())),
            ahead: plan.is_active() && !plan.is_over(now()),
            people,
        }))
    }
}

/// Says that who is in a plan changed, on the transaction that changes it.
pub(crate) async fn people_changed(conn: &mut sqlx::PgConnection, plan_id: Uuid) -> AppResult<()> {
    bus::emit(conn, PEOPLE_CHANGED, Key::of("plan", plan_id), None, &PeopleChanged { plan_id }).await?;
    Ok(())
}
