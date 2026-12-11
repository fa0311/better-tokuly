//! Admission rules: event idempotency, self-views, viewer age and the daily cap.
use crate::common::*;
use tokuly_monetization::MonetizationConfig;

#[tokio::test]
async fn duplicate_event_ids_are_admitted_once() {
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;
    let event = viewed(&creator, &viewer, "note");

    monetization.handle_event(event.clone()).await.unwrap();
    monetization.handle_event(event).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 1);
}

#[tokio::test]
async fn self_views_are_not_monetizable() {
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;

    monetization.handle_event(viewed(&creator, &creator, "video")).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 0);
}

#[tokio::test]
async fn viewers_younger_than_the_minimum_age_are_not_monetizable() {
    let (app, monetization) = app_with(MonetizationConfig::default()).await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;

    monetization.handle_event(viewed(&creator, &viewer, "short")).await.unwrap();
    assert_eq!(impression_count(&app, &creator).await, 0);

    backdate(&app, &viewer, 25).await;
    monetization.handle_event(viewed(&creator, &viewer, "short")).await.unwrap();
    assert_eq!(impression_count(&app, &creator).await, 1);
}

#[tokio::test]
async fn the_rolling_daily_viewer_cap_is_enforced() {
    let (app, monetization) = app_with(MonetizationConfig {
        min_viewer_account_age_hours: 0,
        max_viewer_impressions_per_day: 2,
        ..Default::default()
    })
    .await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;

    for _ in 0..4 {
        admit(&monetization, &creator, &viewer, "live").await;
    }

    assert_eq!(impression_count(&app, &creator).await, 2);
}

#[tokio::test]
async fn concurrent_admissions_cannot_pass_the_daily_cap() {
    let (app, monetization) = app_with(MonetizationConfig {
        min_viewer_account_age_hours: 0,
        max_viewer_impressions_per_day: 2,
        ..Default::default()
    })
    .await;
    let creator = app.user("creator").await;
    let viewer = app.user("viewer").await;

    let mut tasks = tokio::task::JoinSet::new();
    for _ in 0..10 {
        let monetization = monetization.clone();
        let event = viewed(&creator, &viewer, "note");
        tasks.spawn(async move { monetization.handle_event(event).await });
    }
    while let Some(result) = tasks.join_next().await {
        result.unwrap().unwrap();
    }

    assert_eq!(impression_count(&app, &creator).await, 2);
}

#[tokio::test]
async fn banned_and_deleted_viewers_are_not_monetizable() {
    let (app, monetization) = app().await;
    let creator = app.user("creator").await;
    let banned = app.user("banned").await;
    let deleted = app.user("deleted").await;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(banned.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(deleted.id)
        .execute(&app.core.db)
        .await
        .unwrap();

    admit(&monetization, &creator, &banned, "note").await;
    admit(&monetization, &creator, &deleted, "note").await;

    assert_eq!(impression_count(&app, &creator).await, 0);
}
