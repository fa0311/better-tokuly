//! Takedowns: a moderator's removal or a forced upload deletion closes the
//! content's pending impressions without payout; a creator's own deletion
//! does not, and nothing settled is taken back.
use chrono::Utc;
use tokuly_core::events::Event;
use uuid::Uuid;

use crate::common::*;

fn content_id(event: &Event) -> Uuid {
    let data = &event.data;
    let id = ["note_id", "video_id", "short_id", "stream_id"].iter().find_map(|key| data.get(*key)).unwrap();
    serde_json::from_value(id.clone()).unwrap()
}

/// A view of the same content as `first`, by `viewer`.
fn viewed_again(first: &Event, viewer: &tokuly_testkit::TestUser) -> Event {
    let mut data = first.data.clone();
    data["viewer_id"] = serde_json::json!(viewer.id);
    Event { id: Uuid::now_v7(), topic: first.topic.clone(), actor_id: Some(viewer.id), occurred_at: Utc::now(), data }
}

fn event(topic: &str, data: serde_json::Value) -> Event {
    Event { id: Uuid::now_v7(), topic: topic.into(), actor_id: None, occurred_at: Utc::now(), data }
}

fn content_removed(subject_type: i32, subject_id: Uuid) -> Event {
    event(
        "admin.content.removed",
        serde_json::json!({ "subject_type": subject_type, "subject_id": subject_id, "reason": "spam", "moderator_id": Uuid::now_v7() }),
    )
}

#[tokio::test]
async fn a_moderators_removal_closes_pending_impressions_without_payout() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    // Subject types 3 (note), 5 (video), 6 (short), 7 (live stream).
    for (content_type, subject_type) in [("note", 3), ("video", 5), ("short", 6), ("live", 7)] {
        let creator = creator(&app).await;
        let viewer = app.user("viewer").await;
        let first = admit(&monetization, &creator, &viewer, content_type).await;
        for _ in 0..39 {
            monetization.handle_event(viewed_again(&first, &viewer)).await.unwrap();
        }
        // Another piece of the same creator still pays.
        for _ in 0..40 {
            admit(&monetization, &creator, &viewer, content_type).await;
        }

        monetization.handle_event(content_removed(subject_type, content_id(&first))).await.unwrap();
        assert_eq!(settled_count(&app, &creator).await, 40, "{content_type}");

        monetization.settle_pending().await.unwrap();
        let other_only: i64 = sqlx::query_scalar(
            "SELECT COALESCE(sum(impressions), 0)::bigint FROM monetization_settlements WHERE creator_id = $1",
        )
        .bind(creator.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        assert_eq!(other_only, 40, "{content_type}: only the other content's impressions are settled for pay");
    }
}

#[tokio::test]
async fn a_reversed_takedown_pays_what_it_had_closed_and_nothing_settled_before() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let (viewer, other) = (app.user("viewer").await, app.user("other").await);
    let first = admit(&monetization, &creator, &viewer, "video").await;
    let video = content_id(&first);
    monetization.handle_event(content_removed(5, video)).await.unwrap();
    assert_eq!(settled_count(&app, &creator).await, 1);

    let restored = event(
        "admin.content.restored",
        serde_json::json!({ "action_id": Uuid::now_v7(), "subject_type": 5, "subject_id": video }),
    );
    monetization.handle_event(restored.clone()).await.unwrap();
    monetization.handle_event(restored).await.unwrap();
    assert_eq!(settled_count(&app, &creator).await, 0);
    monetization.handle_event(viewed_again(&first, &other)).await.unwrap();
    assert_eq!(impression_count(&app, &creator).await, 2, "later views are taken again");
}

#[tokio::test]
async fn a_view_read_after_the_takedown_is_not_admitted() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let other = app.user("other").await;
    let first = admit(&monetization, &creator, &viewer, "video").await;

    monetization.handle_event(content_removed(5, content_id(&first))).await.unwrap();
    // Emitted before the takedown, read after it.
    monetization.handle_event(viewed_again(&first, &other)).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 1);
    assert_eq!(settled_count(&app, &creator).await, 1);
}

#[tokio::test]
async fn forced_upload_deletions_close_notes_and_shorts() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let note = admit(&monetization, &creator, &viewer, "note").await;
    let short = admit(&monetization, &creator, &viewer, "short").await;

    monetization
        .handle_event(event(
            "notes.note.deleted",
            serde_json::json!({ "note_id": content_id(&note), "author_id": creator.id, "reason": "media_deleted" }),
        ))
        .await
        .unwrap();
    monetization
        .handle_event(event(
            "shorts.short.deleted",
            serde_json::json!({ "id": content_id(&short), "short_id": "abcdefghijk", "owner_id": creator.id, "reason": "asset_deleted" }),
        ))
        .await
        .unwrap();

    assert_eq!(settled_count(&app, &creator).await, 2);
}

#[tokio::test]
async fn a_video_and_a_stream_taken_down_with_their_channel_close() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let video = admit(&monetization, &creator, &viewer, "video").await;
    let live = admit(&monetization, &creator, &viewer, "live").await;

    // The admin event named the channel; these are what follows from it.
    monetization
        .handle_event(event(
            "video.video.deleted",
            serde_json::json!({ "video_id": content_id(&video), "owner_id": creator.id, "taken_down": true }),
        ))
        .await
        .unwrap();
    monetization
        .handle_event(event(
            "live.stream.deleted",
            serde_json::json!({ "stream_id": content_id(&live), "owner_id": creator.id, "taken_down": true }),
        ))
        .await
        .unwrap();

    assert_eq!(settled_count(&app, &creator).await, 2);
}

#[tokio::test]
async fn a_creators_own_deletion_keeps_the_impressions() {
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let note = admit(&monetization, &creator, &viewer, "note").await;
    let short = admit(&monetization, &creator, &viewer, "short").await;
    let video = admit(&monetization, &creator, &viewer, "video").await;

    monetization
        .handle_event(event(
            "notes.note.deleted",
            serde_json::json!({ "note_id": content_id(&note), "author_id": creator.id, "reason": "author" }),
        ))
        .await
        .unwrap();
    monetization
        .handle_event(event(
            "shorts.short.deleted",
            serde_json::json!({ "id": content_id(&short), "short_id": "abcdefghijk", "owner_id": creator.id, "reason": "owner" }),
        ))
        .await
        .unwrap();
    // A video or stream deleted by its owner is no takedown.
    monetization
        .handle_event(event(
            "video.video.deleted",
            serde_json::json!({ "video_id": content_id(&video), "owner_id": creator.id }),
        ))
        .await
        .unwrap();
    // Views of the deleted content read afterwards are still admitted.
    monetization.handle_event(viewed_again(&note, &viewer)).await.unwrap();

    assert_eq!(impression_count(&app, &creator).await, 4);
    assert_eq!(settled_count(&app, &creator).await, 0);
}

#[tokio::test]
async fn a_takedown_after_settlement_takes_nothing_back() {
    let _settlement_tests = settlement_test_lock().await;
    let (app, monetization) = app().await;
    let creator = creator(&app).await;
    let viewer = app.user("viewer").await;
    let first = admit(&monetization, &creator, &viewer, "video").await;
    for _ in 0..19 {
        monetization.handle_event(viewed_again(&first, &viewer)).await.unwrap();
    }
    monetization.settle_pending().await.unwrap();
    assert_eq!(earnings(&app, &creator).await, 1);

    monetization.handle_event(content_removed(5, content_id(&first))).await.unwrap();
    monetization.settle_pending().await.unwrap();

    assert_eq!(earnings(&app, &creator).await, 1);
    assert_eq!(earning_entries(&app, &creator).await, 1);
}
