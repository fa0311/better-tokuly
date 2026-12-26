//! The maintenance of the admin domain, when one account fails. A module of its own: the job looks at every account
//! of the database, and here it fails.
use crate::common;

use common::*;

/// The other suspension is lifted all the same, and the job fails, which is what gets it seen.
#[tokio::test]
async fn a_suspension_that_cannot_be_lifted_shows_and_keeps_no_other_from_its_end() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let (fails, other) = (app.user("a").await, app.user("b").await);
    for user in [&fails, &other] {
        suspend_user(&app, &moderator, user, 86_400).await;
    }
    sqlx::query("UPDATE user_suspensions SET expires_at = now() - interval '1 second'")
        .execute(&app.core.db)
        .await
        .unwrap();
    app.refuse_changes("user_suspensions", "user_id", fails.id).await;
    admin.run_maintenance().await.unwrap_err();
    assert!(is_banned(&app, fails.id).await);
    assert!(!is_banned(&app, other.id).await);
}
