//! Admission rules: the switch, event idempotency, self-views, who the viewer and the creator are, and the daily caps.
use crate::common::*;
use tokuly_monetization::MonetizationConfig;

#[tokio::test]
async fn duplicate_event_ids_are_admitted_once() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let event = viewed(&creator, &viewer, "note");

    monetization.handle_event(event.clone()).await.unwrap();
    monetization.handle_event(event).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 1);
}

#[tokio::test]
async fn self_views_are_not_monetizable() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;

    monetization.handle_event(viewed(&creator, &creator, "video")).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 0);
}

#[tokio::test]
async fn viewers_younger_than_the_minimum_age_are_not_monetizable() {
    let (app, monetization) = app_with(MonetizationConfig { min_viewer_account_age_hours: 24, ..enabled() }).await;
    let creator = creator(&app).await;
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
        max_viewer_impressions_per_day: 2,
        max_viewer_creator_impressions_per_day: 2,
        ..enabled()
    })
    .await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;

    for _ in 0..4 {
        admit(&monetization, &creator, &viewer, "live").await;
    }

    assert_eq!(impression_count(&app, &creator).await, 2);
}

#[tokio::test]
async fn concurrent_admissions_cannot_pass_the_daily_cap() {
    let (app, monetization) = app_with(MonetizationConfig {
        max_viewer_impressions_per_day: 2,
        max_viewer_creator_impressions_per_day: 2,
        ..enabled()
    })
    .await;
    let creator = creator(&app).await;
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
async fn suspended_and_deleted_viewers_are_not_monetizable() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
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

#[tokio::test]
async fn a_default_configuration_admits_nothing_and_asks_for_no_view_events() {
    let (app, monetization) = app_with(MonetizationConfig::default()).await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    backdate(&app, &viewer, 48).await;

    assert!(!app.core.view_events.wanted(), "the content domains write no view events");
    admit(&monetization, &creator, &viewer, "video").await;
    assert_eq!(impression_count(&app, &creator).await, 0);

    // Switched on, the same view is admitted and the content domains are asked.
    let (on_app, on) = crate::common::app().await;
    assert!(on_app.core.view_events.wanted());
    admit(&on, &creator, &viewer, "video").await;
    assert_eq!(impression_count(&app, &creator).await, 1);
}

#[tokio::test]
async fn bot_accounts_are_not_monetizable_viewers() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let bot = app.user("bot").await;
    sqlx::query("UPDATE users SET bot = true WHERE id = $1").bind(bot.id).execute(&app.core.db).await.unwrap();

    admit(&monetization, &creator, &bot, "note").await;

    assert_eq!(impression_count(&app, &creator).await, 0);
}

#[tokio::test]
async fn one_viewer_gives_one_creator_no_more_than_the_pair_cap() {
    let (app, monetization) =
        app_with(MonetizationConfig { max_viewer_creator_impressions_per_day: 2, ..enabled() }).await;
    let creator = creator(&app).await;
    let other = app.user("other").await;
    verify(&app, &other).await;
    let viewer = app.user("viewer").await;

    for _ in 0..4 {
        admit(&monetization, &creator, &viewer, "note").await;
    }
    admit(&monetization, &other, &viewer, "note").await;

    assert_eq!(impression_count(&app, &creator).await, 2);
    assert_eq!(impression_count(&app, &other).await, 1, "the cap is per creator");
}

#[tokio::test]
async fn views_of_unverified_or_deleted_creators_leave_no_row() {
    let (app, monetization) = app().await;
    let unverified = app.user("unverified").await;
    let deleted = creator(&app).await;
    let viewer = app.user("viewer").await;
    monetization.on_user_deleted(deleted.id).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(deleted.id)
        .execute(&app.core.db)
        .await
        .unwrap();

    admit(&monetization, &unverified, &viewer, "short").await;
    // Arrives after `identity.user.deleted`: no row may name the account.
    admit(&monetization, &deleted, &viewer, "short").await;

    assert_eq!(impression_count(&app, &unverified).await, 0);
    assert_eq!(impression_count(&app, &deleted).await, 0);
}
