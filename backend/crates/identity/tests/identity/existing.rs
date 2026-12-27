//! Whether an account still exists, asked while it is being erased.
use std::time::Duration;

use tokuly_identity::existing;
use tokuly_testkit::TestApp;
use uuid::Uuid;

use crate::common::MIGRATIONS;

/// Whichever comes first, the other waits for its end: an ID that was given out is written down before the erasure is
/// told of, and once an erasure has begun the ID is not given out.
#[tokio::test]
async fn an_account_exists_until_its_erasure_and_not_after() {
    let app = TestApp::start(MIGRATIONS, |_core, identity, router| identity.register(router)).await;
    let db = &app.core.db;
    let (leaving, staying) = (app.user("leaving").await, app.user("staying").await);
    sqlx::query("UPDATE users SET deletion_scheduled_at = now() - interval '1 minute' WHERE id = $1")
        .bind(leaving.id)
        .execute(db)
        .await
        .unwrap();
    let moment = || tokio::time::sleep(Duration::from_millis(300));

    // Written down first: the erasure waits.
    let mut writing = db.begin().await.unwrap();
    assert_eq!(existing::account(&mut *writing, leaving.id).await.unwrap(), Some(leaving.id));
    let erasure = tokio::spawn({
        let identity = app.identity.clone();
        async move { identity.purge_deleted_accounts().await.unwrap() }
    });
    moment().await;
    assert!(!erasure.is_finished());
    // Nothing else about an account waits.
    sqlx::query("UPDATE users SET display_name = 'Renamed' WHERE id = $1").bind(leaving.id).execute(db).await.unwrap();
    writing.commit().await.unwrap();
    assert_eq!(erasure.await.unwrap(), 1);
    assert_eq!(existing::account(db, leaving.id).await.unwrap(), None);

    // The erasure first: whoever asks waits for how it ends.
    let mut erasing = db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE").bind(staying.id).execute(&mut *erasing).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(staying.id)
        .execute(&mut *erasing)
        .await
        .unwrap();
    let asked = tokio::spawn({
        let (db, id) = (db.clone(), staying.id);
        async move { existing::account(&db, id).await.unwrap() }
    });
    moment().await;
    assert!(!asked.is_finished());
    erasing.commit().await.unwrap();
    assert_eq!(asked.await.unwrap(), None);
}

#[tokio::test]
async fn of_several_accounts_those_that_exist_are_given_once() {
    let app = TestApp::start(MIGRATIONS, |_core, identity, router| identity.register(router)).await;
    let (here, gone) = (app.user("here").await, app.user("gone").await);
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(gone.id).execute(&app.core.db).await.unwrap();
    let asked = [Some(here.id), None, Some(gone.id), Some(here.id), Some(Uuid::now_v7())];
    let existing = |ids: Vec<Option<Uuid>>| {
        sqlx::query_scalar::<_, Vec<Uuid>>("SELECT existing_accounts($1)").bind(ids).fetch_one(&app.core.db)
    };
    assert_eq!(existing(asked.to_vec()).await.unwrap(), [here.id]);
    assert_eq!(existing(vec![None]).await.unwrap(), Vec::<Uuid>::new());
}
