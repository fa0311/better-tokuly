//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common;

use common::*;

/// The account that comes first fails: the one after it is brought in line all the same, and the job fails, which is
/// what gets it seen.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (fails, other) = (ctx.app.user("a").await, ctx.app.user("b").await);
    let mut streams = Vec::new();
    for owner in [&fails, &other] {
        streams.push(ctx.stream(owner, &ctx.channel(owner, "ch").await, "公開配信").await);
        ctx.set_locked(owner, true).await;
        ctx.app.set_suspended(owner, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("live_streams", "owner_id", fails.id).await;
    ctx.live.sync_owner_locks().await.unwrap_err();
    ctx.live.sync_owner_suspensions().await.unwrap_err();
    for (stream, applied) in [(&streams[0], false), (&streams[1], true)] {
        let row = ctx.row(stream).await;
        assert_eq!((row.owner_locked, row.suspended), (applied, applied));
    }
}
