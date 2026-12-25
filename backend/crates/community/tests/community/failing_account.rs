//! The timers for events and removed content, when one of them fails. A module of its own: the jobs look at the
//! whole database, and here they fail.
use crate::common;

use chrono::Duration;
use common::*;
use tokuly_proto::community::RsvpAnswer;
use uuid::Uuid;

#[tokio::test]
async fn an_event_that_fails_keeps_no_other_from_its_reminder_or_its_purge() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let community = ctx.public(&owner).await;
    ctx.join(&fan, &community).await;
    let (fails, other) = (ctx.event(&owner, &community).await, ctx.event(&owner, &community).await);
    for (event, starts_in) in [(&fails, 10), (&other, 11)] {
        ctx.rsvp(&fan, event, RsvpAnswer::RSVP_ANSWER_GOING).await;
        ctx.move_event(&event.id, Duration::hours(starts_in), Duration::hours(2)).await;
    }
    let ids: Vec<Uuid> = [&fails, &other].iter().map(|event| event.id.parse().unwrap()).collect();
    let marked = async |column: &str| -> Vec<Uuid> {
        let sql = format!("SELECT id FROM community_events WHERE {column} IS NOT NULL");
        sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).fetch_all(&ctx.app.core.db).await.unwrap()
    };
    ctx.app.refuse_changes("community_events", "title", Uuid::nil()).await;
    sqlx::query("UPDATE community_events SET title = $2 WHERE id = $1")
        .bind(ids[0])
        .bind(Uuid::nil().to_string())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    ctx.community.send_due_reminders().await.unwrap_err();
    assert_eq!(marked("reminded_day_at").await, [ids[1]]);
    assert_eq!(ctx.notifications(fan.id, "community.event_reminder").await.len(), 1);

    // Both were deleted long ago; the one that fails cannot even be marked, so it is removed first.
    sqlx::raw_sql("ALTER TABLE community_events DISABLE TRIGGER USER").execute(&ctx.app.core.db).await.unwrap();
    sqlx::query(
        "UPDATE community_events SET deleted_at = now() - interval '10 years' - (id = $1)::int * interval '1 day'",
    )
    .bind(ids[0])
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::raw_sql("ALTER TABLE community_events ENABLE TRIGGER USER").execute(&ctx.app.core.db).await.unwrap();
    ctx.community.purge_removed().await.unwrap_err();
    assert_eq!(marked("purged_at").await, [ids[1]]);
}
