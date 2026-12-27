//! The hourly job for suspensions and moves, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use serde_json::json;

use crate::common::*;

/// The account that comes first fails: those after it are told of all the same, one whose suspension and one whose
/// move's end nobody heard of, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (fails, other) = (ctx.federating("a").await, ctx.federating("b").await);
    for user in [&fails, &other] {
        follower(&ctx, user, &remote, "alice").await;
        ctx.set_banned(user, true).await;
    }
    let back = ctx.federating("c").await;
    follower(&ctx, &back, &remote, "alice").await;
    remote.alias("c", &ctx.actor_url(&back).await);
    ctx.rpc("MoveAccount", Some(&back), json!({ "account": remote.actor("c") })).await.unwrap();
    ctx.deliver_all(&back).await;
    sqlx::query("UPDATE account_moves SET undone_at = now() WHERE user_id = $1")
        .bind(back.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("federation_accounts", "user_id", fails.id).await;
    ctx.fed.sync_standings().await.unwrap_err();
    assert!(ctx.pending(&fails).await.is_empty());
    assert_eq!(ctx.deliver_all(&other).await, ["update_actor"]);
    assert_eq!(ctx.deliver_all(&back).await, ["update_actor"]);
    assert!(remote.last_of("Update")["object"].get("movedTo").is_none());
}
