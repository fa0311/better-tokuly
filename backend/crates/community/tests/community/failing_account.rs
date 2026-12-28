//! The timers for plans and removed content, when one of them fails. A module of its own: the jobs look at the
//! whole database, and here they fail.
use crate::common;

use chrono::Duration;
use common::*;
use uuid::Uuid;

#[tokio::test]
async fn a_plan_that_fails_keeps_no_other_from_its_reminder_or_its_purge() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let community = ctx.public(&owner).await;
    ctx.join(&fan, &community).await;
    let (fails, other) = (ctx.plan(&owner, &community).await, ctx.plan(&owner, &community).await);
    for (plan, starts_in) in [(&fails, 10), (&other, 11)] {
        ctx.answer(&fan, plan, Rsvp::RSVP_GOING).await;
        ctx.move_plan(&plan.id, Duration::hours(starts_in), Duration::hours(2)).await;
    }
    let ids: Vec<Uuid> = [&fails, &other].iter().map(|plan| plan.id.parse().unwrap()).collect();
    let marked = async |column: &str| -> Vec<Uuid> {
        let sql = format!("SELECT id FROM plans WHERE {column} IS NOT NULL");
        sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).fetch_all(&ctx.app.core.db).await.unwrap()
    };
    ctx.app.refuse_changes("plans", "title", Uuid::nil()).await;
    sqlx::query("UPDATE plans SET title = $2 WHERE id = $1")
        .bind(ids[0])
        .bind(Uuid::nil().to_string())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    ctx.plans_of.run_due_work().await.unwrap_err();
    assert_eq!(marked("day_before_sent_for").await, [ids[1]]);
    assert_eq!(ctx.notifications(fan.id, "community.event_reminder").await.len(), 1);

    // Both were deleted long ago; the one that fails cannot even be marked, so it is removed first.
    sqlx::raw_sql("ALTER TABLE plans DISABLE TRIGGER USER").execute(&ctx.app.core.db).await.unwrap();
    sqlx::query("UPDATE plans SET removed_at = now() - interval '10 years' - (id = $1)::int * interval '1 day'")
        .bind(ids[0])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::raw_sql("ALTER TABLE plans ENABLE TRIGGER USER").execute(&ctx.app.core.db).await.unwrap();
    ctx.community.purge_removed().await.unwrap_err();
    assert_eq!(marked("purged_at").await, [ids[1]]);
}
