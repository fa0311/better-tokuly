//! The background workers end to end: signals arriving over the bus, the
//! link preview job, a call nobody answers, and the durable consumer of other
//! domains' events.
//!
//! This file holds a single test on purpose: it starts the periodic sweeps,
//! which would do the work other tests set up for themselves.
use std::time::Duration;

use crate::common::*;
use tokuly_chat::ChatConfig;
use tokuly_core::{
    events::Event,
    presence::{CONVERSATION_PRESENCE_SUBJECT, ConversationPresenceSignal, TYPING_SUBJECT, TypingSignal},
};
use tokuly_proto::chat::{chat_event::Event as Push, *};
use tokuly_testkit::FrameListener;
use uuid::Uuid;

/// Waits for a chat event matching `wanted` (the workers run on their own
/// time), failing after ten seconds.
async fn wait_for(listener: &mut FrameListener, what: &str, wanted: impl Fn(&Push) -> bool) -> Push {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(10);
    while tokio::time::Instant::now() < deadline {
        let Some(frame) = listener.next(Duration::from_millis(250)).await else { continue };
        if let Some(event) = chat_events(vec![frame]).into_iter().find(|event| wanted(event)) {
            return event;
        }
    }
    panic!("no {what} arrived within ten seconds");
}

#[tokio::test]
async fn the_workers_pick_up_signals_jobs_and_events() {
    // Calls need LiveKit: `tools/dev/infra.sh env`.
    let cfg = ChatConfig { anthropic_api_key: String::new(), ring_seconds: 5, ..ChatConfig::from_env() };
    assert!(cfg.calls_enabled(), "eval \"$(tools/dev/infra.sh env)\"");
    let ctx = start_with(cfg).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let conversation_id: Uuid = direct.id.parse().unwrap();
    ctx.chat.spawn_workers();
    // The look-up of a link is a job of the media domain.
    let _media = tokuly_media::Media::new(ctx.app.core.clone(), tokuly_media::MediaConfig::default()).unwrap();
    ctx.app.core.start_jobs(tokuly_core::jobs::JOB_ROLES);
    // What the gateway publishes is not kept for who comes later. Jobs and events are.
    for subject in [TYPING_SUBJECT, CONVERSATION_PRESENCE_SUBJECT] {
        ctx.app.subscribed(subject).await;
    }
    let bus = &ctx.app.core.bus;
    let mut hanako_events = ctx.listen(&hanako).await;

    // What the realtime gateway publishes when a client types or opens a conversation.
    let typing = TypingSignal { user_id: taro.id, conversation_id, typing: true };
    bus.publish(TYPING_SUBJECT, serde_json::to_vec(&typing).unwrap()).await.unwrap();
    wait_for(
        &mut hanako_events,
        "typing indicator",
        |event| matches!(event, Push::Typing(typing) if typing.user_id == taro.id.to_string()),
    )
    .await;
    let present = ConversationPresenceSignal { user_id: taro.id, conversation_id, present: true };
    bus.publish(CONVERSATION_PRESENCE_SUBJECT, serde_json::to_vec(&present).unwrap()).await.unwrap();
    wait_for(
        &mut hanako_events,
        "presence",
        |event| matches!(event, Push::Presence(presence) if presence.present_user_ids == vec![taro.id.to_string()]),
    )
    .await;

    // Sending a message with a link queues the preview job.
    let message = ctx.text(&taro, &direct.id, "http://localhost:8080/watch/dQw4w9WgXcQ").await;
    let updated = wait_for(&mut hanako_events, "link preview", |event| {
        matches!(event, Push::MessageUpdated(updated) if updated.reason == MessageUpdateReason::MESSAGE_UPDATE_REASON_LINK_PREVIEW)
    })
    .await;
    let Push::MessageUpdated(updated) = updated else { unreachable!() };
    assert_eq!(updated.message.id, message.id);
    assert_eq!(updated.message.link_preview.embed_id, "video/dQw4w9WgXcQ");

    // Nobody answers: the call ends as missed when its ringing time is up, not at a timer's next time.
    let request = StartCallRequest { conversation_id: direct.id.clone(), ..Default::default() };
    let started: StartCallResponse = ctx.call("Call", "StartCall", &taro, &request).await.unwrap();
    let ended = wait_for(
        &mut hanako_events,
        "end of the ringing",
        |event| matches!(event, Push::Call(changed) if changed.call.state == CallState::CALL_STATE_ENDED),
    )
    .await;
    let Push::Call(ended) = ended else { unreachable!() };
    assert_eq!(ended.call.id, started.call.id);
    assert_eq!(ended.call.end_reason, CallEndReason::CALL_END_REASON_MISSED);
    let late = chrono::Utc::now().timestamp() - started.call.ring_expires_at.seconds;
    assert!(late <= 3, "{late} s late");

    // A call the release before started has no such job: `chat.calls` ends it.
    let started: StartCallResponse = ctx.call("Call", "StartCall", &taro, &request).await.unwrap();
    sqlx::query("DELETE FROM graphile_worker._private_jobs WHERE key = 'chat.ringing:' || $1")
        .bind(&started.call.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE chat_calls SET ring_expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&started.call.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.app.tick("chat.calls").await;
    wait_for(&mut hanako_events, "end of the ringing without its job", |event| {
        matches!(event, Push::Call(changed) if changed.call.id == started.call.id
            && changed.call.end_reason == CallEndReason::CALL_END_REASON_MISSED)
    })
    .await;

    // An event of another domain, as the outbox relay publishes it.
    ctx.block(&hanako, &taro).await;
    let blocked = Event {
        id: Uuid::now_v7(),
        topic: "social.user.blocked".into(),
        actor_id: Some(hanako.id),
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": hanako.id, "blocked_id": taro.id }),
    };
    tokuly_core::events::publish(bus, tokuly_core::events::Key::pair(hanako.id, taro.id), &blocked).await.unwrap();
    wait_for(
        &mut hanako_events,
        "read-only conversation",
        |event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.read_only),
    )
    .await;
    assert!(ctx.conversation(&taro, &direct.id).await.conversation.read_only);
}
