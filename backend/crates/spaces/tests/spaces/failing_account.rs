//! The timers for rooms, when one room fails. A module of its own: the jobs look at every room of the database, and
//! here they fail.
use crate::common;

use common::*;
use tokuly_proto::spaces::SpaceAudience;
use uuid::Uuid;

#[tokio::test]
async fn a_room_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (a, b) = (ctx.app.user("a").await, ctx.app.user("b").await);
    let mut rooms = Vec::new();
    for host in [&a, &b] {
        let room = ctx.schedule(host, "そろそろ", SpaceAudience::SPACE_AUDIENCE_PUBLIC).await;
        rooms.push(room.id.parse::<Uuid>().unwrap());
    }
    // The one that fails is due first.
    sqlx::query("UPDATE spaces SET scheduled_at = now() - interval '1 minute' - (id = $1)::int * interval '1 hour'")
        .bind(rooms[0])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.app.refuse_changes("spaces", "id", rooms[0]).await;
    ctx.spaces.sweep().await.unwrap_err();
    assert!(ctx.notifications(&a).await.is_empty());
    assert_eq!(ctx.notifications(&b).await.len(), 1);
}
