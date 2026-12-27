//! The whole path with the real workers: another domain's transaction →
//! outbox → event stream → notify consumer → push job → push service.
//!
//! A module of its own (so its own NATS namespace): the workers started here
//! must not pick up jobs that other tests only queue.
use std::time::{Duration, Instant};

use tokuly_core::{events::Key, outbound};
use tokuly_notify::events::{FRIEND_PREFS_CHANGED_TOPIC, FriendPrefsChanged};
use tokuly_proto::notify::*;

use crate::common::*;

/// Polls until `check` holds, failing the test after 30 seconds.
async fn eventually(what: &str, mut check: impl AsyncFnMut() -> bool) {
    let deadline = Instant::now() + Duration::from_secs(30);
    while !check().await {
        assert!(Instant::now() < deadline, "timed out waiting for {what}");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

#[tokio::test]
async fn a_notification_requested_by_another_domain_reaches_the_inbox_and_the_browser() {
    let ctx = start_insecure().await;
    let core = &ctx.app.core;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let push_service = Stub::accepting().await;
    let subscription = Subscription::new(&format!("{}/push/alice", push_service.url));
    ctx.register(&alice, &subscription.request()).await;
    let mut frames = ctx.app.listen_user(alice.id).await;

    // What a worker process runs.
    ctx.notify.spawn_workers();
    core.start_jobs(tokuly_core::jobs::JOB_ROLES);
    tokio::spawn(tokuly_core::events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));

    // Another domain, inside its own transaction.
    let mut tx = core.db.begin().await.unwrap();
    outbound::notify(&mut *tx, &chat_message(&alice, &bob).collapse("chat:42")).await.unwrap();
    tx.commit().await.unwrap();

    eventually("the push to reach the push service", async || !push_service.requests_to("/push/alice").is_empty())
        .await;
    let message = subscription.decrypt(&push_service.requests_to("/push/alice")[0].body);
    assert_eq!(message["notification"]["title"], "新着メッセージ");
    assert_eq!(message["app_badge"], 1);

    let inbox = ctx.inbox(&alice).await;
    assert_eq!((inbox.notifications.len(), unread_of(&inbox)), (1, 1));
    assert_eq!(message["notification"]["data"]["id"], inbox.notifications[0].id);
    let Some(event) = frames.next(Duration::from_secs(5)).await.expect("a realtime frame").event::<NotifyEvent>()
    else {
        panic!("expected a notify frame")
    };
    assert!(matches!(event.event, Some(notify_event::Event::Received(_))));

    // The consumer also follows the social domain's friend preferences.
    core.emit(
        FRIEND_PREFS_CHANGED_TOPIC,
        Key::pair(alice.id, carol.id),
        Some(alice.id),
        &FriendPrefsChanged { user_id: alice.id, friend_id: carol.id, muted: true },
    )
    .await
    .unwrap();
    eventually("the friend mute to be mirrored", async || {
        let muted: ListMutedUsersResponse = ctx
            .app
            .call("tokuly.notify.v1.PreferencesService/ListMutedUsers", Some(&alice), &ListMutedUsersRequest::default())
            .await
            .unwrap();
        muted.users.len() == 1
    })
    .await;

    // Nothing was pushed twice along the way.
    assert_eq!(push_service.requests().len(), 1);
    core.shutdown.cancel();
}

/// How fast a fan-out about one subject is delivered, with the recipient as
/// the key and, to compare, with the subject. Measured by hand:
///
/// ```text
/// cargo test -p tokuly-notify --test notify -- --ignored --nocapture fan_out_throughput
/// ```
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
#[ignore = "a measurement, run by hand"]
async fn fan_out_throughput() {
    use tokuly_core::outbound::{Localized, NotificationRequest};
    use tokuly_proto::common::SubjectType;
    use uuid::Uuid;

    const REQUESTS: usize = 2_000;
    let ctx = start().await;
    let core = &ctx.app.core;
    let mut followers = Vec::new();
    for n in 0..64 {
        followers.push(ctx.app.user(&format!("follower{n}")).await.id);
    }
    ctx.notify.spawn_workers();
    tokio::time::sleep(Duration::from_secs(3)).await;
    for by_subject in [false, true] {
        let stream = Uuid::now_v7();
        let mut tx = core.db.begin().await.unwrap();
        for n in 0..REQUESTS {
            let text = Localized::same("Live");
            let request = NotificationRequest::new(
                followers[n % 64],
                "live.started",
                text.clone(),
                text,
                tokuly_core::pages::LIVE_STREAM.path(stream),
            )
            .subject(SubjectType::SUBJECT_TYPE_LIVE_STREAM, stream);
            outbound::notify(&mut *tx, &request).await.unwrap();
        }
        if by_subject {
            sqlx::query("UPDATE outbox SET key = $1 WHERE topic = 'notify.requested'")
                .bind(stream)
                .execute(&mut *tx)
                .await
                .unwrap();
        }
        tx.commit().await.unwrap();
        let stop = core.shutdown.child_token();
        let started = Instant::now();
        let relay =
            tokio::spawn(tokuly_core::events::run_outbox_relay(core.db.clone(), core.bus.clone(), stop.clone()));
        loop {
            let stored: i64 = sqlx::query_scalar("SELECT count(*) FROM notifications WHERE subject_id = $1")
                .bind(stream)
                .fetch_one(&core.db)
                .await
                .unwrap();
            if stored as usize >= REQUESTS {
                break;
            }
            assert!(started.elapsed() < Duration::from_secs(300), "only {stored} were delivered");
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        println!(
            "key {}: {REQUESTS} notifications about one subject, {:.0}/s",
            if by_subject { "subject" } else { "recipient" },
            REQUESTS as f64 / started.elapsed().as_secs_f64()
        );
        stop.cancel();
        relay.await.unwrap();
    }
}
