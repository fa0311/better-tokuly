//! The hourly job for locks and suspensions, when one account's pass fails. A module of its own: the
//! job looks at every account of the database, and here it fails.
use crate::common;

use common::*;

/// The account that comes first fails: the one after it is brought in line all the same, and the job fails.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_its_turn() {
    let ctx = start().await;
    let (fails, other) = (ctx.member("a").await, ctx.member("b").await);
    for author in [&fails, &other] {
        ctx.post(author, "公開").await;
        ctx.set_locked(author, true).await;
    }
    assert!(fails.id < other.id, "the passes go by ID");
    ctx.app.refuse_changes("notes", "author_id", fails.id).await;
    ctx.notes.sync_standings().await.unwrap_err();
    for (author, listed) in [(&fails, 1), (&other, 0)] {
        let count: i64 = sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1 AND listed")
            .bind(author.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(count, listed);
    }
}
