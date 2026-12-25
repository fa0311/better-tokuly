//! The hourly erasure of deleted accounts, when some of them cannot be erased. A module of its own: the job looks
//! at every account of the database, and here it fails.
use tokuly_testkit::TestApp;
use uuid::Uuid;

use crate::common::MIGRATIONS;

/// More accounts that fail than one run used to look at, all due before the one that works: it is erased all the
/// same, and the job fails, which is what gets it seen.
#[tokio::test]
async fn accounts_that_cannot_be_erased_keep_no_other_from_it() {
    let app = TestApp::start(MIGRATIONS, |_core, identity, router| identity.register(router)).await;
    let (marker, leaving) = (Uuid::now_v7(), app.user("leaving").await);
    sqlx::query(
        "INSERT INTO users (handle, display_name, school_name, deletion_scheduled_at)
         SELECT ('stuck_' || n)::citext, 'Stuck', $1, now() - interval '1 day' FROM generate_series(1, 101) AS n",
    )
    .bind(marker.to_string())
    .execute(&app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE users SET deletion_scheduled_at = now() - interval '1 minute' WHERE id = $1")
        .bind(leaving.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    app.refuse_changes("users", "school_name", marker).await;

    app.identity.purge_deleted_accounts().await.unwrap_err();
    let erased: Vec<Uuid> =
        sqlx::query_scalar("SELECT id FROM users WHERE deleted_at IS NOT NULL").fetch_all(&app.core.db).await.unwrap();
    assert_eq!(erased, [leaving.id]);
}
