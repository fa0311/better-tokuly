//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common;

use common::*;

/// The account that comes first fails: the one after it is brought in line all the same, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (fails, other) = (ctx.app.user("a").await, ctx.app.user("b").await);
    let mut made = Vec::new();
    for owner in [&fails, &other] {
        made.push(ctx.short(owner, &ctx.channel(owner, "ch").await, "公開").await);
        ctx.set_locked(owner, true).await;
        ctx.app.set_suspended(owner, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("shorts", "owner_id", fails.id).await;
    ctx.shorts.sync_owner_locks().await.unwrap_err();
    ctx.shorts.sync_owner_suspensions().await.unwrap_err();
    for (short, applied) in [(&made[0], false), (&made[1], true)] {
        let row = ctx.row(&short.id).await;
        assert_eq!((row.owner_locked, row.suspended), (applied, applied));
    }
}
