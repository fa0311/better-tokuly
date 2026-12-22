//! Settlement: verification at payout time, exact carry arithmetic and replay safety.
use crate::common::*;

#[tokio::test]
async fn an_unverified_creator_gets_no_payout() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    for _ in 0..20 {
        admit(&monetization, &creator, &viewer, "video").await;
    }
    // Verification is read again at settlement: lost since, nothing is paid.
    unverify(&app, &creator).await;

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
async fn a_creator_suspended_since_the_views_gets_no_payout_not_even_later() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let suspended = async |sql: &'static str| {
        sqlx::query(sql).bind(creator.id).execute(&app.core.db).await.unwrap();
    };
    // 50 milli-coins from before the suspension.
    admit(&monetization, &creator, &viewer, "video").await;
    monetization.settle_pending().await.unwrap();
    for _ in 0..20 {
        admit(&monetization, &creator, &viewer, "video").await;
    }
    suspended("UPDATE users SET banned_at = now() WHERE id = $1").await;

    monetization.settle_pending().await.unwrap();

    assert_eq!(earnings(&app, &creator).await, 0);
    assert_eq!(earning_entries(&app, &creator).await, 0);
    assert_eq!(settled_count(&app, &creator).await, 21);
    assert_eq!(carry(&app, &creator, "video").await, 50, "what was earned before stays");

    suspended("UPDATE users SET banned_at = NULL WHERE id = $1").await;
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 0);

    // A suspension lifted before the round comes changes nothing, and the carry counts again.
    for _ in 0..19 {
        admit(&monetization, &creator, &viewer, "video").await;
    }
    suspended("UPDATE users SET banned_at = now() WHERE id = $1").await;
    suspended("UPDATE users SET banned_at = NULL WHERE id = $1").await;
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 1);
    assert_eq!(carry(&app, &creator, "video").await, 0);
}

#[tokio::test]
async fn a_verified_creator_earns_with_carry_over_between_settlements() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;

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
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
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
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;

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

#[tokio::test]
async fn a_default_configuration_grants_nothing() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, on) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    for _ in 0..100 {
        admit(&on, &creator, &viewer, "video").await;
    }

    // Rows admitted while it was on wait, unpaid, while it is off.
    let (_, off) = app_with(tokuly_monetization::MonetizationConfig::default()).await;
    assert_eq!(off.settle_pending().await.unwrap(), 0);
    assert_eq!(earnings(&app, &creator).await, 0);
    assert_eq!(earning_entries(&app, &creator).await, 0);
    assert_eq!(settled_count(&app, &creator).await, 0);

    on.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 5, "100 video impressions at RPM 50");
}

#[tokio::test]
async fn grants_carry_the_monetization_reason() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    for _ in 0..20 {
        admit(&monetization, &creator, &viewer, "video").await;
    }

    monetization.settle_pending().await.unwrap();

    let reasons: Vec<String> = sqlx::query_scalar("SELECT reason FROM wallet_entries WHERE to_user_id = $1")
        .bind(creator.id)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert_eq!(reasons, ["monetization.impressions.video"]);
}

#[tokio::test]
async fn settled_impressions_are_forgotten_after_the_cap_window() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    for _ in 0..20 {
        admit(&monetization, &creator, &viewer, "video").await;
    }
    monetization.settle_pending().await.unwrap();
    // Still inside the caps' window: kept, so the caps keep counting them.
    assert_eq!(impression_count(&app, &creator).await, 20);

    sqlx::query("UPDATE monetization_impressions SET occurred_at = now() - interval '25 hours' WHERE creator_id = $1")
        .bind(creator.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    // A pending row of the same age is not settled yet and stays.
    admit(&monetization, &creator, &viewer, "note").await;
    sqlx::query(
        "UPDATE monetization_impressions SET occurred_at = now() - interval '25 hours'
         WHERE creator_id = $1 AND settled_at IS NULL",
    )
    .bind(creator.id)
    .execute(&app.core.db)
    .await
    .unwrap();
    monetization.forget_settled().await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 1);
    let settlements: (i64, i64) = sqlx::query_as(
        "SELECT count(*), COALESCE(sum(impressions), 0)::bigint FROM monetization_settlements WHERE creator_id = $1",
    )
    .bind(creator.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(settlements, (1, 20), "the settlement row keeps the totals");
    assert_eq!(earnings(&app, &creator).await, 1);
}

#[tokio::test]
async fn a_round_settles_every_creator_with_pending_rows() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let first = creator(&app).await;
    let second = app.user("second").await;
    verify(&app, &second).await;
    let viewer = app.user("viewer").await;
    for _ in 0..20 {
        admit(&monetization, &first, &viewer, "video").await;
        admit(&monetization, &second, &viewer, "video").await;
    }

    // Another worker holds the oldest pending row; the round moves past it.
    let mut held = app.core.db.begin().await.unwrap();
    sqlx::query(
        "SELECT id FROM monetization_impressions WHERE creator_id = $1 AND settled_at IS NULL ORDER BY id LIMIT 1 FOR UPDATE",
    )
    .bind(first.id)
    .execute(&mut *held)
    .await
    .unwrap();
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &second).await, 1);
    held.rollback().await.unwrap();

    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &first).await, 1);
}
