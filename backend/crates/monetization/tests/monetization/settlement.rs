//! Settlement: verification at payout time, exact carry arithmetic and replay safety.
use crate::common::*;

#[tokio::test]
async fn an_unverified_creator_gets_no_payout() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;
    for _ in 0..20 {
        admit(&monetization, &creator, &viewer, "video").await;
    }

    monetization.settle_pending().await.unwrap();

    assert_eq!(earnings(&app, &creator).await, 0);
    assert_eq!(earning_entries(&app, &creator).await, 0);
    assert_eq!(settled_count(&app, &creator).await, 20);
    assert_eq!(carry(&app, &creator, "video").await, 0);

    // Verifying later does not monetize rows already settled without payout.
    verify(&app, &creator).await;
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 0);
}

#[tokio::test]
async fn a_verified_creator_earns_with_carry_over_between_settlements() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;
    verify(&app, &creator).await;

    // Video RPM is 50 coins per 1000 impressions: one impression is 50
    // milli-coins, not yet a coin.
    admit(&monetization, &creator, &viewer, "video").await;
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 0);
    assert_eq!(carry(&app, &creator, "video").await, 50);

    // Nineteen more are 950 milli-coins; with the carried 50 they are exactly
    // one coin and nothing is left over.
    for _ in 0..19 {
        admit(&monetization, &creator, &viewer, "video").await;
    }
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 1);
    assert_eq!(carry(&app, &creator, "video").await, 0);
    assert_eq!(earning_entries(&app, &creator).await, 1);
}

#[tokio::test]
async fn settlement_replay_never_grants_twice() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;
    verify(&app, &creator).await;
    for _ in 0..100 {
        admit(&monetization, &creator, &viewer, "note").await;
    }

    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 1, "100 note impressions at RPM 10");

    // A crash after the wallet grant but before finalization leaves the
    // settlement intent incomplete. Recovery retries the same wallet key,
    // which the ledger answers as a replay, and closes the same rows.
    sqlx::query(
        "UPDATE monetization_impressions SET settled_at = NULL
         WHERE settlement_id IN (SELECT id FROM monetization_settlements WHERE creator_id = $1)",
    )
    .bind(creator.id)
    .execute(&app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE monetization_settlements SET completed_at = NULL WHERE creator_id = $1")
        .bind(creator.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    monetization.settle_pending().await.unwrap();
    monetization.settle_pending().await.unwrap();

    assert_eq!(earnings(&app, &creator).await, 1);
    assert_eq!(earning_entries(&app, &creator).await, 1);
    assert_eq!(settled_count(&app, &creator).await, 100);
}

#[tokio::test]
async fn content_types_use_their_own_rpm_and_carry_rows() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;
    verify(&app, &creator).await;

    // 10 live impressions at RPM 30 are 300 milli-coins; 10 short
    // impressions at RPM 20 are 200. They must not mix.
    for _ in 0..10 {
        admit(&monetization, &creator, &viewer, "live").await;
        admit(&monetization, &creator, &viewer, "short").await;
    }
    monetization.settle_pending().await.unwrap();

    assert_eq!(earnings(&app, &creator).await, 0);
    assert_eq!(carry(&app, &creator, "live").await, 300);
    assert_eq!(carry(&app, &creator, "short").await, 200);
}
