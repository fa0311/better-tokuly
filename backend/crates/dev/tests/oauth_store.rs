//! The OAuth store (`oauth_store.rs`) against `oauth-as`'s conformance
//! harness and real PostgreSQL. A test binary of its own, with nothing else
//! in it: the harness wants an empty store for every check and empties the
//! tables to get one. The store's own properties are in `dev/oauth_store.rs`.
use oauth_as::storage_conformance::StorageConformance;
use tokuly_dev::oauth_store::OAuthStore;
use tokuly_testkit::TestApp;

const MIGRATIONS: &[&str] = &["0001", "0100", "0400", "2400"];

async fn app() -> TestApp {
    TestApp::start(MIGRATIONS, |_, _, router| router).await
}

async fn empty(app: &TestApp) {
    sqlx::query(
        "TRUNCATE dev_oauth_clients, dev_oauth_device_grants, dev_oauth_codes, dev_oauth_access_tokens,
                  dev_oauth_refresh_tokens, dev_oauth_revocation_barriers",
    )
    .execute(&app.core.db)
    .await
    .expect("the store tables empty");
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_store_meets_the_storage_contract() {
    let app = app().await;
    let (db, keys) = (app.core.db.clone(), app.core.keys.clone());
    let violations = StorageConformance::new(|| {
        let (app, db, keys) = (&app, db.clone(), keys.clone());
        async move {
            empty(app).await;
            OAuthStore::new(db, keys)
        }
    })
    // Real tasks on a multi-threaded runtime: the atomicity checks race.
    .with_spawn(|task| {
        tokio::spawn(task);
    })
    .run()
    .await;
    assert!(violations.is_empty(), "{violations:#?}");
}
