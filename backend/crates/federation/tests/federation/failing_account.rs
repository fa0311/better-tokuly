//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common::*;

/// The account that comes first fails: the one after it is told of all the same, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (fails, other) = (ctx.federating("a").await, ctx.federating("b").await);
    for user in [&fails, &other] {
        follower(&ctx, user, &remote, "alice").await;
        ctx.set_banned(user, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("federation_accounts", "user_id", fails.id).await;
    ctx.fed.sync_standings().await.unwrap_err();
    assert!(ctx.pending(&fails).await.is_empty());
    assert_eq!(ctx.deliver_all(&other).await, ["update_actor"]);
}
