//! What the chat domain does when other domains report something: deleted
//! accounts, blocks, new friendships, uploads finishing or disappearing,
//! moderation. Also the subject resolver, the data export and the sweeps.
//!
//! No event relay runs in tests: events are delivered by calling
//! `Chat::handle_event` with a constructed event.
use crate::common;

use common::*;
use tokuly_chat::LinkPreviewJob;
use tokuly_core::{egress::pauses, events::Event};
use tokuly_media::{Looks, testing::set_video_step};
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::SubjectType,
    media::{AssetKind, AssetPurpose, AssetStatus},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn event(topic: &str, data: serde_json::Value) -> Event {
    Event { id: Uuid::now_v7(), topic: topic.to_owned(), actor_id: None, occurred_at: chrono::Utc::now(), data }
}

fn media_request(conversation_id: &str, asset_ids: &[&str], text: &str) -> SendMessageRequest {
    SendMessageRequest {
        conversation_id: conversation_id.to_owned(),
        client_id: client_id(),
        text: text.to_owned(),
        attachment_asset_ids: asset_ids.iter().map(|id| id.to_string()).collect(),
        ..Default::default()
    }
}

async fn set_asset_status(ctx: &Ctx, asset_id: &str, status: AssetStatus) {
    sqlx::query("UPDATE media_assets SET status = $2, ready_at = CASE WHEN $2 = 3 THEN now() END WHERE id = $1::uuid")
        .bind(asset_id)
        .bind(status as i32)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_deleted_account_leaves_its_messages_behind() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let from_taro = ctx.text(&taro, &direct.id, "また明日ね").await;
    let from_hanako = ctx.text(&hanako, &direct.id, "うん、また明日").await;
    let react = AddReactionRequest { message_id: from_hanako.id.clone(), emoji: "👍".into(), ..Default::default() };
    let _: AddReactionResponse = ctx.call("Message", "AddReaction", &taro, &react).await.unwrap();
    let group = ctx.group(&taro, "三人", &[&hanako, &jiro]).await;
    ctx.text(&taro, &group.id, "グループでも").await;

    // What identity does when the grace period is over: anonymise, then announce.
    sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
        .bind(taro.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let deleted = event("identity.user.deleted", serde_json::json!({ "user_id": taro.id }));
    let mut hanako_events = ctx.listen(&hanako).await;
    ctx.chat.handle_event(&deleted).await.unwrap();

    // The direct conversation stays readable but nobody can write in it.
    let view = ctx.conversation(&hanako, &direct.id).await;
    assert!(view.conversation.read_only);
    assert_eq!(view.conversation.member_count, 1);
    assert!(
        view.conversation.members.iter().any(|member| member.account().deleted),
        "the other side shows as a deleted user"
    );
    let messages = ctx.latest(&hanako, &direct.id).await;
    assert_eq!(messages.len(), 2);
    assert_eq!(messages[0].id, from_taro.id);
    assert!(
        messages[0].sender.account().deleted && messages[0].text == "また明日ね",
        "the message stays, its sender is a placeholder"
    );
    assert!(messages[1].reactions.is_empty(), "the account's reactions are gone");
    let send = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "いる？".into(),
        ..Default::default()
    };
    assert_eq!(ctx.send(&hanako, &send).await.unwrap_err().reason, "CONVERSATION_READ_ONLY");
    let events = ctx.events(&mut hanako_events).await;
    assert!(events.iter().any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.id == direct.id && updated.conversation.read_only)));

    // The group lost a member and found a new owner.
    let view = ctx.conversation(&hanako, &group.id).await;
    assert_eq!(view.conversation.member_count, 2);
    assert_eq!(view.conversation.viewer.role, MemberRole::MEMBER_ROLE_OWNER);
    let story: Vec<SystemEventType> = ctx
        .latest(&jiro, &group.id)
        .await
        .iter()
        .filter(|message| message.kind == MessageKind::MESSAGE_KIND_SYSTEM)
        .map(|message| message.system.r#type.as_known().unwrap())
        .collect();
    assert_eq!(
        story,
        vec![
            SystemEventType::SYSTEM_EVENT_TYPE_GROUP_CREATED,
            SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_LEFT,
            SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED
        ]
    );
    let memberships: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_members WHERE user_id = $1")
        .bind(taro.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(memberships, 0);

    // Delivered again (at-least-once): nothing more happens.
    ctx.chat.handle_event(&deleted).await.unwrap();
    assert_eq!(ctx.conversation(&hanako, &group.id).await.conversation.member_count, 2);
    assert_eq!(ctx.latest(&hanako, &direct.id).await.len(), 2);
}

/// What identity does when the grace period is over: anonymise, then announce.
async fn erase(ctx: &Ctx, user: &TestUser) -> Event {
    sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
        .bind(user.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    event("identity.user.deleted", serde_json::json!({ "user_id": user.id }))
}

/// How often each of `ids` was announced by `subject.deleted` as a chat message.
async fn announcements(ctx: &Ctx, ids: &[Uuid]) -> Vec<Uuid> {
    sqlx::query_scalar(
        "SELECT (data->>'subject_id')::uuid FROM outbox WHERE topic = 'subject.deleted' AND data->>'subject_type' = $1
           AND (data->>'subject_id')::uuid = ANY($2)",
    )
    .bind((SubjectType::SUBJECT_TYPE_CHAT_MESSAGE as i32).to_string())
    .bind(ids)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

/// A direct conversation with a history longer than one batch of
/// announcements, a photo and a message unsent before. Returns every message.
async fn long_direct(ctx: &Ctx, taro: &TestUser, hanako: &TestUser) -> (Conversation, Vec<Uuid>, Uuid, String) {
    let direct = ctx.direct(taro, hanako).await;
    let photo = ctx.photo(taro).await;
    ctx.send(taro, &media_request(&direct.id, &[&photo], "")).await.unwrap();
    let unsent = ctx.text(hanako, &direct.id, "やっぱなし").await;
    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            hanako,
            &DeleteMessageRequest { message_id: unsent.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    sqlx::query(
        "INSERT INTO chat_messages (conversation_id, seq, sender_id, kind, text)
         SELECT c.id, c.last_seq + n, $2, 1, 'むかしの話' FROM chat_conversations c, generate_series(1, 1500) AS n
         WHERE c.id = $1::uuid",
    )
    .bind(&direct.id)
    .bind(hanako.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE chat_conversations SET last_seq = last_seq + 1500 WHERE id = $1::uuid")
        .bind(&direct.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let history: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM chat_messages WHERE conversation_id = $1::uuid")
        .bind(&direct.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(history.len() > 1500);
    (direct, history, unsent.id.parse().unwrap(), photo)
}

async fn conversation_exists(ctx: &Ctx, conversation_id: &str) -> bool {
    sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM chat_conversations WHERE id = $1::uuid)")
        .bind(conversation_id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn a_direct_conversation_goes_with_the_second_account_and_its_messages_are_announced_once() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let (direct, history, unsent, photo) = long_direct(&ctx, &taro, &hanako).await;

    // The first side goes: the other keeps the conversation and every message in it.
    let taro_deleted = erase(&ctx, &taro).await;
    ctx.chat.handle_event(&taro_deleted).await.unwrap();
    assert!(ctx.conversation(&hanako, &direct.id).await.conversation.read_only);
    assert_eq!(announcements(&ctx, &history).await, vec![unsent], "only the unsent message, when it was unsent");

    // The second side goes: nobody is left, the conversation goes and so do saves of its messages.
    let hanako_deleted = erase(&ctx, &hanako).await;
    ctx.chat.handle_event(&hanako_deleted).await.unwrap();
    assert!(!conversation_exists(&ctx, &direct.id).await);
    let announced = announcements(&ctx, &history).await;
    assert_eq!(announced.len(), history.len(), "every message once");
    assert_eq!(announced.iter().filter(|id| **id == unsent).count(), 1);
    assert!(
        !tokuly_media::assets::is_attached(&ctx.app.core, photo.parse().unwrap()).await.unwrap(),
        "uploads of its messages are released"
    );

    // Delivered again (at-least-once), in any order: nothing more is announced.
    ctx.chat.handle_event(&hanako_deleted).await.unwrap();
    ctx.chat.handle_event(&taro_deleted).await.unwrap();
    assert_eq!(announcements(&ctx, &history).await.len(), history.len());
}

#[tokio::test]
async fn two_accounts_erased_together_still_delete_their_direct_conversation_once() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let (direct, history, _, _) = long_direct(&ctx, &taro, &hanako).await;

    let (taro_deleted, hanako_deleted) = (erase(&ctx, &taro).await, erase(&ctx, &hanako).await);
    let (a, b, c) = tokio::join!(
        ctx.chat.handle_event(&taro_deleted),
        ctx.chat.handle_event(&hanako_deleted),
        ctx.chat.handle_event(&taro_deleted),
    );
    a.unwrap();
    b.unwrap();
    c.unwrap();

    assert!(!conversation_exists(&ctx, &direct.id).await);
    assert_eq!(announcements(&ctx, &history).await.len(), history.len(), "every message once");
}

/// A takedown locks the message and then moves the other member's unread
/// count; the erasure that empties the conversation removes that member and
/// then the message. Taken in opposite orders the two wait on each other.
#[tokio::test]
async fn a_takedown_during_the_second_erasure_does_not_deadlock_with_it() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let (direct, history, _, _) = long_direct(&ctx, &taro, &hanako).await;
    let moderator = ctx.app.user_with_roles("moderator", &["moderator"]).await;
    let hanako_deleted = erase(&ctx, &hanako).await;
    ctx.chat.handle_event(&hanako_deleted).await.unwrap();

    // Messages of hanako that taro never read, taken down while taro is erased.
    let unread: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM chat_messages WHERE conversation_id = $1::uuid AND sender_id = $2 AND deleted_at IS NULL
         ORDER BY seq DESC LIMIT 4",
    )
    .bind(&direct.id)
    .bind(hanako.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    let takedowns: Vec<Event> = unread
        .iter()
        .map(|message_id| {
            event(
                "admin.content.removed",
                serde_json::json!({
                    "subject_type": SubjectType::SUBJECT_TYPE_CHAT_MESSAGE as i32, "subject_id": message_id,
                    "reason": "暴言", "moderator_id": moderator.id
                }),
            )
        })
        .collect();
    let taro_deleted = erase(&ctx, &taro).await;
    let (erased, taken_down) = tokio::join!(
        ctx.chat.handle_event(&taro_deleted),
        futures::future::join_all(takedowns.iter().map(|takedown| ctx.chat.handle_event(takedown))),
    );
    erased.unwrap();
    for result in taken_down {
        result.unwrap();
    }

    assert!(!conversation_exists(&ctx, &direct.id).await);
    assert_eq!(announcements(&ctx, &history).await.len(), history.len(), "every message once");
}

/// Before direct conversations went with their second account, erasing both
/// sides left the conversation behind with nobody in it. The sweep deletes
/// those the same way the erasure does now.
#[tokio::test]
async fn direct_conversations_left_empty_by_earlier_erasures_are_swept() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let (direct, history, unsent, photo) = long_direct(&ctx, &taro, &hanako).await;
    let kept = ctx.direct(&taro, &jiro).await;
    // What the handler did then: memberships went, the conversation stayed.
    erase(&ctx, &taro).await;
    let hanako_deleted = erase(&ctx, &hanako).await;
    sqlx::query("DELETE FROM chat_members WHERE conversation_id = ANY($1::uuid[]) AND user_id = ANY($2)")
        .bind(vec![direct.id.clone(), kept.id.clone()])
        .bind(vec![taro.id, hanako.id])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE chat_conversations SET member_count = 0 WHERE id = $1::uuid")
        .bind(&direct.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    // Two workers start at once while the erasure is delivered again.
    let (a, b, c) = tokio::join!(
        ctx.chat.sweep_erased_directs(),
        ctx.chat.sweep_erased_directs(),
        ctx.chat.handle_event(&hanako_deleted),
    );
    assert!(a.unwrap() + b.unwrap() >= 1);
    c.unwrap();
    assert!(!conversation_exists(&ctx, &direct.id).await);
    let announced = announcements(&ctx, &history).await;
    assert_eq!(announced.len(), history.len(), "every message once");
    assert_eq!(announced.iter().filter(|id| **id == unsent).count(), 1);
    assert!(
        !tokuly_media::assets::is_attached(&ctx.app.core, photo.parse().unwrap()).await.unwrap(),
        "uploads of its messages are released"
    );
    assert!(conversation_exists(&ctx, &kept.id).await, "jiro is still there to read it");

    // Run again (the next start): nothing more is announced.
    ctx.chat.sweep_erased_directs().await.unwrap();
    assert_eq!(announcements(&ctx, &history).await.len(), history.len());
}

/// A forward holds the original upload under its own message, so two
/// conversations can hold the same uploads, each in its own order. Deleted
/// at the same time, both release them.
#[tokio::test]
async fn two_conversations_sharing_uploads_are_deleted_at_once() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let first = ctx.group(&taro, "写真部", &[&hanako]).await;
    let second = ctx.group(&taro, "写真部2", &[&jiro]).await;
    let mut photos = Vec::new();
    for _ in 0..40 {
        photos.push(ctx.photo(&taro).await);
    }
    for photo in &photos {
        ctx.send(&taro, &media_request(&first.id, &[photo], "")).await.unwrap();
    }
    for photo in photos.iter().rev() {
        ctx.send(&taro, &media_request(&second.id, &[photo], "")).await.unwrap();
    }
    let leave = |user: &TestUser, conversation_id: &str| {
        let request = LeaveConversationRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
        let (ctx, user) = (&ctx, user.clone());
        async move { ctx.call::<_, LeaveConversationResponse>("Conversation", "LeaveConversation", &user, &request).await }
    };
    leave(&hanako, &first.id).await.unwrap();
    leave(&jiro, &second.id).await.unwrap();

    let (a, b) = tokio::join!(leave(&taro, &first.id), leave(&taro, &second.id));
    a.unwrap();
    b.unwrap();

    assert!(!conversation_exists(&ctx, &first.id).await);
    assert!(!conversation_exists(&ctx, &second.id).await);
    for photo in &photos {
        assert!(!tokuly_media::assets::is_attached(&ctx.app.core, photo.parse().unwrap()).await.unwrap());
    }
}

#[tokio::test]
async fn a_block_closes_a_direct_conversation_and_unblocking_reopens_it() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &direct.id, "やあ").await;
    let asked: RequestPovResponse = ctx
        .call(
            "Pov",
            "RequestPov",
            &taro,
            &RequestPovRequest { conversation_id: direct.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();

    ctx.block(&hanako, &taro).await;
    let mut taro_events = ctx.listen(&taro).await;
    let blocked = event("social.user.blocked", serde_json::json!({ "user_id": hanako.id, "blocked_id": taro.id }));
    ctx.chat.handle_event(&blocked).await.unwrap();
    for viewer in [&taro, &hanako] {
        assert!(ctx.conversation(viewer, &direct.id).await.conversation.read_only, "read-only for both");
    }
    let events = ctx.events(&mut taro_events).await;
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.read_only))
    );
    // What was pending between the two is closed.
    assert_eq!(ctx.message(&taro, &asked.message.id).await.pov_request.state, PovState::POV_STATE_CANCELLED);
    assert!(updated_messages(&events).iter().any(|(message, _)| message.id == asked.message.id));
    ctx.chat.handle_event(&blocked).await.unwrap();

    // Conversations with other people are untouched.
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let other = ctx.direct(&taro, &jiro).await;
    assert!(!ctx.conversation(&taro, &other.id).await.conversation.read_only);

    ctx.unblock(&hanako, &taro).await;
    ctx.chat
        .handle_event(&event(
            "social.user.unblocked",
            serde_json::json!({ "user_id": hanako.id, "blocked_id": taro.id }),
        ))
        .await
        .unwrap();
    assert!(!ctx.conversation(&taro, &direct.id).await.conversation.read_only);
    ctx.text(&taro, &direct.id, "また話せるね").await;

    // A block between people who never talked changes nothing.
    let stranger = ctx.app.user("stranger").await;
    ctx.chat
        .handle_event(&event(
            "social.user.blocked",
            serde_json::json!({ "user_id": stranger.id, "blocked_id": taro.id }),
        ))
        .await
        .unwrap();
}

#[tokio::test]
async fn becoming_friends_settles_a_message_request() {
    let ctx = start().await;
    let stranger = ctx.app.user("stranger").await;
    let hanako = ctx.app.user("hanako").await;
    ctx.open_to_everyone(&hanako).await;
    let request = ctx.direct(&stranger, &hanako).await;
    ctx.text(&stranger, &request.id, "はじめまして").await;

    ctx.befriend(&stranger, &hanako).await;
    let mut hanako_events = ctx.listen(&hanako).await;
    let mut stranger_events = ctx.listen(&stranger).await;
    let friends = event(
        "social.friend.accepted",
        serde_json::json!({ "user_id": hanako.id, "friend_id": stranger.id, "source": 0 }),
    );
    ctx.chat.handle_event(&friends).await.unwrap();
    assert_eq!(
        ctx.conversation(&hanako, &request.id).await.conversation.viewer.request_state,
        RequestState::REQUEST_STATE_ACCEPTED
    );
    assert!(ctx
        .events(&mut hanako_events)
        .await
        .iter()
        .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.viewer.request_state == RequestState::REQUEST_STATE_ACCEPTED)));
    assert!(ctx
        .events(&mut stranger_events)
        .await
        .iter()
        .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.viewer.request_messages_left == -1)));
    ctx.chat.handle_event(&friends).await.unwrap();

    // Even before that event arrives, friends are not held to a request's limits.
    let late = ctx.app.user("late").await;
    let request = ctx.direct(&late, &hanako).await;
    ctx.befriend(&late, &hanako).await;
    for index in 0..5 {
        ctx.text(&late, &request.id, &format!("{index}通目")).await;
    }
    assert_eq!(
        ctx.conversation(&hanako, &request.id).await.conversation.viewer.request_state,
        RequestState::REQUEST_STATE_ACCEPTED
    );
}

#[tokio::test]
async fn a_video_gets_its_final_shape_when_processing_ends() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let video = ctx.upload(&taro, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, AssetKind::ASSET_KIND_VIDEO).await;
    set_asset_status(&ctx, &video, AssetStatus::ASSET_STATUS_PROCESSING).await;
    let message = ctx.send(&taro, &media_request(&direct.id, &[&video], "")).await.unwrap();
    let message_id = message.message.id.clone();
    assert_eq!(message.message.attachments[0].status, AssetStatus::ASSET_STATUS_PROCESSING);

    // It plays before all of it is there.
    let mut hanako_events = ctx.listen(&hanako).await;
    let asset_id = video.parse().unwrap();
    let about = serde_json::json!({ "asset_id": video, "owner_id": taro.id, "purpose": 5, "kind": 2 });
    set_video_step(&ctx.app.core, asset_id, AssetStatus::ASSET_STATUS_PLAYABLE).await.unwrap();
    ctx.chat.handle_event(&event("media.asset.playable", about.clone())).await.unwrap();
    let updates = updated_messages(&ctx.events(&mut hanako_events).await);
    assert_eq!(updates.len(), 1);
    let first = updates[0].0.attachments[0].clone();
    assert_eq!(first.status, AssetStatus::ASSET_STATUS_PLAYABLE);
    assert!(!first.video.hls_url.is_empty() && first.video.mp4_url.is_empty());

    set_video_step(&ctx.app.core, asset_id, AssetStatus::ASSET_STATUS_READY).await.unwrap();
    let ready = event("media.asset.ready", about);
    ctx.chat.handle_event(&ready).await.unwrap();
    let updates = updated_messages(&ctx.events(&mut hanako_events).await);
    assert_eq!(updates.len(), 1);
    assert_eq!(updates[0].1, MessageUpdateReason::MESSAGE_UPDATE_REASON_ATTACHMENT);
    let complete = &updates[0].0.attachments[0];
    assert_eq!(complete.status, AssetStatus::ASSET_STATUS_READY);
    assert!(!complete.video.mp4_url.is_empty() && complete.video.hls_url == first.video.hls_url);
    assert_eq!(&ctx.message(&hanako, &message_id).await.attachments[0], complete);
    // Nothing of what plays is in the message.
    let stored: serde_json::Value =
        sqlx::query_scalar("SELECT attachments -> 0 FROM chat_messages WHERE id = $1::uuid")
            .bind(&message_id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(!stored.to_string().contains(".m3u8") && !stored.to_string().contains("clip.mp4"), "{stored}");

    // A failed upload shows as failed.
    let broken = ctx.upload(&taro, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, AssetKind::ASSET_KIND_VIDEO).await;
    set_asset_status(&ctx, &broken, AssetStatus::ASSET_STATUS_PROCESSING).await;
    let message = ctx.send(&taro, &media_request(&direct.id, &[&broken], "")).await.unwrap();
    set_asset_status(&ctx, &broken, AssetStatus::ASSET_STATUS_FAILED).await;
    ctx.chat.handle_event(&event("media.asset.failed", serde_json::json!({ "asset_id": broken, "owner_id": taro.id, "purpose": 5, "kind": 2, "error": "CORRUPT_MEDIA" }))).await.unwrap();
    assert_eq!(ctx.message(&hanako, &message.message.id).await.attachments[0].status, AssetStatus::ASSET_STATUS_FAILED);

    // Uploads no message shows are none of chat's business.
    ctx.chat
        .handle_event(&event("media.asset.ready", serde_json::json!({ "asset_id": Uuid::now_v7() })))
        .await
        .unwrap();
}

#[tokio::test]
async fn an_upload_taken_down_leaves_the_messages_showing_it() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    let member = &members[0];
    let (kept, removed) = (ctx.photo(&owner).await, ctx.photo(&owner).await);
    let both = ctx.send(&owner, &media_request(&group.id, &[&kept, &removed], "二枚")).await.unwrap();
    let alone = ctx.send(&owner, &media_request(&group.id, &[&removed], "")).await.unwrap();
    let captioned = ctx.send(&owner, &media_request(&group.id, &[&removed], "説明つき")).await.unwrap();
    // The same upload is also the group's icon.
    let icon = ctx.upload(&owner, AssetPurpose::ASSET_PURPOSE_AVATAR, AssetKind::ASSET_KIND_IMAGE).await;
    let with_icon = UpdateGroupRequest {
        conversation_id: group.id.clone(),
        icon_asset_id: Some(icon.clone()),
        ..Default::default()
    };
    let _: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &with_icon).await.unwrap();

    // A takedown: media deletes the upload whatever holds it, then announces it.
    for asset in [&removed, &icon] {
        assert!(tokuly_media::assets::delete(&ctx.app.core, asset.parse().unwrap(), None).await.unwrap());
    }
    let mut member_events = ctx.listen(member).await;
    ctx.chat.handle_event(&event("media.asset.deleted", serde_json::json!({ "asset_id": removed }))).await.unwrap();
    ctx.chat.handle_event(&event("media.asset.deleted", serde_json::json!({ "asset_id": icon }))).await.unwrap();
    let events = ctx.events(&mut member_events).await;

    let after = ctx.message(member, &both.message.id).await;
    assert_eq!(
        after.attachments.iter().map(|attachment| attachment.asset_id.as_str()).collect::<Vec<_>>(),
        vec![kept.as_str()]
    );
    let emptied = ctx.message(member, &alone.message.id).await;
    assert!(emptied.deleted, "a media message with nothing left is a tombstone");
    let caption_only = ctx.message(member, &captioned.message.id).await;
    assert!(!caption_only.deleted && caption_only.attachments.is_empty() && caption_only.text == "説明つき");
    let reasons: Vec<MessageUpdateReason> = updated_messages(&events).into_iter().map(|(_, reason)| reason).collect();
    assert_eq!(
        reasons,
        vec![
            MessageUpdateReason::MESSAGE_UPDATE_REASON_ATTACHMENT,
            MessageUpdateReason::MESSAGE_UPDATE_REASON_DELETED,
            MessageUpdateReason::MESSAGE_UPDATE_REASON_ATTACHMENT
        ]
    );
    assert!(ctx.conversation(member, &group.id).await.conversation.icon.is_unset());
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.icon.is_unset()))
    );
    let media: ListSharedMediaResponse = ctx
        .call(
            "Message",
            "ListSharedMedia",
            member,
            &ListSharedMediaRequest { conversation_id: group.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(media.items.len(), 1);
}

#[tokio::test]
async fn moderation_takes_a_message_down() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.text(&taro, &direct.id, "規約違反の内容").await;
    let moderator = ctx.app.user_with_roles("moderator", &["moderator"]).await;
    let removal = |subject_type: SubjectType, subject_id: &str| {
        event(
            "admin.content.removed",
            serde_json::json!({ "subject_type": subject_type as i32, "subject_id": subject_id, "reason": "ハラスメント", "moderator_id": moderator.id }),
        )
    };

    // Other kinds of content, and messages that do not exist, are ignored.
    ctx.chat.handle_event(&removal(SubjectType::SUBJECT_TYPE_NOTE, &message.id)).await.unwrap();
    ctx.chat.handle_event(&removal(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &Uuid::now_v7().to_string())).await.unwrap();
    assert!(!ctx.message(&hanako, &message.id).await.deleted);

    let mut hanako_events = ctx.listen(&hanako).await;
    ctx.chat.handle_event(&removal(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &message.id)).await.unwrap();
    let after = ctx.message(&hanako, &message.id).await;
    assert!(after.deleted && after.text.is_empty());
    let updates = updated_messages(&ctx.events(&mut hanako_events).await);
    assert_eq!(updates[0].1, MessageUpdateReason::MESSAGE_UPDATE_REASON_DELETED);
    let events = ctx.app.events_by("chat.message.deleted", moderator.id).await;
    assert_eq!(events.len(), 1);
    assert_eq!(events[0].data["moderated"], true);
    assert_eq!(ctx.unread(&hanako).await.badge, 0, "a removed message is nothing to read");
    ctx.chat.handle_event(&removal(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &message.id)).await.unwrap();
}

#[tokio::test]
async fn messages_are_subjects_for_the_members_who_can_see_them() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    let member = &members[0];
    let message = ctx.text(&owner, &group.id, "これは通報されるかもしれないメッセージ").await;
    let subjects = &ctx.app.core.subjects;
    let chat_message = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;

    // What a report about the message is filed with.
    let info = subjects.resolve(chat_message, &message.id, Some(member.id)).await.unwrap();
    assert_eq!(info.id.to_string(), message.id);
    assert_eq!(info.owner_id, owner.id);
    assert_eq!(info.title, "これは通報されるかもしれないメッセージ");
    assert_eq!(info.path, format!("/chat/{}?message={}", group.id, message.id));
    assert!(!info.interactions_enabled, "messages are reported, not liked or commented on");

    // Nobody else can even tell that it exists.
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        subjects.resolve(chat_message, &message.id, Some(outsider.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND"
    );
    assert_eq!(subjects.resolve(chat_message, &message.id, None).await.unwrap_err().reason, "SUBJECT_NOT_FOUND");
    assert_eq!(
        subjects.resolve(chat_message, "not-an-id", Some(member.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND"
    );
    let newcomer = ctx.app.user("newcomer").await;
    ctx.befriend(&owner, &newcomer).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![newcomer.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();
    assert_eq!(
        subjects.resolve(chat_message, &message.id, Some(newcomer.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND",
        "from before they joined"
    );

    // A photo message is described and illustrated; a deleted one is gone.
    let photo = ctx.photo(&owner).await;
    let with_photo = ctx.send(&owner, &media_request(&group.id, &[&photo], "")).await.unwrap();
    let info = subjects.resolve(chat_message, &with_photo.message.id, Some(member.id)).await.unwrap();
    assert_eq!(info.title, "📷 写真を送信したよ");
    assert!(info.image_url.is_some());
    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            &owner,
            &DeleteMessageRequest { message_id: with_photo.message.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let info = subjects.resolve_for_report(chat_message, &with_photo.message.id, Some(member.id)).await.unwrap();
    assert_eq!(info.title, "📷 写真を送信したよ");
    assert!(info.image_url.is_none(), "the upload itself is released");
    assert_eq!(
        subjects.resolve(chat_message, &with_photo.message.id, Some(member.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND",
        "gone for everything but a report"
    );
}

#[tokio::test]
async fn what_was_unsent_or_edited_can_still_be_reported() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let subjects = &ctx.app.core.subjects;
    let chat_message = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    let delete = |message_id: &str| DeleteMessageRequest { message_id: message_id.to_owned(), ..Default::default() };
    let edit = |message_id: &str, text: &str| EditMessageRequest {
        message_id: message_id.to_owned(),
        text: text.to_owned(),
        ..Default::default()
    };

    // Unsending does not take away the recipient's way to report what they received…
    let insult = ctx.text(&taro, &direct.id, "おまえなんか大嫌いだ").await;
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &delete(&insult.id)).await.unwrap();
    assert!(ctx.message(&hanako, &insult.id).await.text.is_empty(), "gone from the conversation");
    let info = subjects.resolve_for_report(chat_message, &insult.id, Some(hanako.id)).await.unwrap();
    assert_eq!((info.owner_id, info.title.as_str()), (taro.id, "おまえなんか大嫌いだ"));
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(
        subjects.resolve_for_report(chat_message, &insult.id, Some(outsider.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND",
        "only for the people it reached"
    );
    // …and for anything but a report (bookmarks, previews) it is gone.
    assert_eq!(
        subjects.resolve(chat_message, &insult.id, Some(hanako.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND"
    );

    // Every version an edit replaced is in the report, the middle ones too;
    // anything else sees only what the message says now.
    let edited = ctx.text(&taro, &direct.id, "おはよう").await;
    let _: EditMessageResponse =
        ctx.call("Message", "EditMessage", &taro, &edit(&edited.id, "ばか！死ね")).await.unwrap();
    let _: EditMessageResponse =
        ctx.call("Message", "EditMessage", &taro, &edit(&edited.id, "なんでもない")).await.unwrap();
    let info = subjects.resolve_for_report(chat_message, &edited.id, Some(hanako.id)).await.unwrap();
    assert_eq!(info.title, "[3版] おはよう → ばか！死ね → なんでもない");
    assert_eq!(subjects.resolve(chat_message, &edited.id, Some(hanako.id)).await.unwrap().title, "なんでもない");

    // Only so many versions are kept per message.
    let busy = ctx.text(&taro, &direct.id, "版0").await;
    for index in 1..=25 {
        let _: EditMessageResponse =
            ctx.call("Message", "EditMessage", &taro, &edit(&busy.id, &format!("版{index}"))).await.unwrap();
    }
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_removed_texts WHERE message_id = $1::uuid")
        .bind(&busy.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 20);
    let title = subjects.resolve_for_report(chat_message, &busy.id, Some(hanako.id)).await.unwrap().title;
    assert!(title.starts_with("[21版] 版0 → 版1 →") && title.ends_with("記録なし） → 版25"), "{title}");

    // A takedown forgets every kept version.
    let moderator = ctx.app.user_with_roles("moderator", &["moderator"]).await;
    let removal = event(
        "admin.content.removed",
        serde_json::json!({ "subject_type": chat_message as i32, "subject_id": edited.id, "reason": "暴言", "moderator_id": moderator.id }),
    );
    ctx.chat.handle_event(&removal).await.unwrap();
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_removed_texts WHERE message_id = $1::uuid")
        .bind(&edited.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);

    // What was kept for reports is not kept forever, counted from the removal.
    sqlx::query("UPDATE chat_messages SET created_at = now() - interval '90 days' WHERE id = $1::uuid")
        .bind(&insult.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(subjects.resolve_for_report(chat_message, &insult.id, Some(hanako.id)).await.is_ok(), "removed just now");
    sqlx::query("UPDATE chat_removed_texts SET removed_at = now() - interval '31 days' WHERE message_id = $1::uuid")
        .bind(&insult.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(
        subjects.resolve_for_report(chat_message, &insult.id, Some(hanako.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND"
    );
    ctx.chat.purge_removed_texts().await.unwrap();
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_removed_texts WHERE message_id = $1::uuid")
        .bind(&insult.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);
}

#[tokio::test]
async fn the_data_export_has_a_chat_section() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &direct.id, "自分のメッセージ").await;
    let theirs = ctx.text(&hanako, &direct.id, "相手のメッセージ").await;
    let react = AddReactionRequest { message_id: theirs.id.clone(), emoji: "❤️".into(), ..Default::default() };
    let _: AddReactionResponse = ctx.call("Message", "AddReaction", &taro, &react).await.unwrap();
    let _: RequestPovResponse = ctx
        .call(
            "Pov",
            "RequestPov",
            &taro,
            &RequestPovRequest { conversation_id: direct.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();

    let exporter =
        ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "chat").expect("a chat exporter");
    let export = exporter.export(taro.id).await.unwrap();
    assert_eq!(export["conversations"].as_array().unwrap().len(), 1);
    assert_eq!(export["conversations"][0]["id"], direct.id);
    let messages = export["messages"].as_array().unwrap();
    let texts: Vec<&str> =
        messages.iter().filter_map(|message| message["text"].as_str()).filter(|text| !text.is_empty()).collect();
    assert_eq!(texts, vec!["自分のメッセージ"], "only what the user wrote themselves");
    assert_eq!(export["reactions"][0]["emoji"], "❤️");
    assert_eq!(export["pov_requests"][0]["requested_by_me"], true);
    assert_eq!(export["calls"], serde_json::json!([]));

    // What the user's own messages said before an edit or an unsend, while it is kept.
    let mine = ctx.text(&taro, &direct.id, "書き直す前").await;
    let edit = EditMessageRequest { message_id: mine.id.clone(), text: "書き直した".into(), ..Default::default() };
    let _: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit).await.unwrap();
    let export = exporter.export(taro.id).await.unwrap();
    assert_eq!(export["removed_texts"][0]["text"], "書き直す前");
    assert_eq!(export["removed_texts"][0]["reason"], "edited");
    assert_eq!(exporter.export(hanako.id).await.unwrap()["removed_texts"], serde_json::json!([]));
}

#[tokio::test]
async fn link_previews_whose_job_was_lost_are_queued_again() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let recent = ctx.text(&taro, &direct.id, "http://localhost:8080/watch/aaaaaaaaaaa").await;
    let waiting = ctx.text(&taro, &direct.id, "http://localhost:8080/watch/bbbbbbbbbbb").await;
    let ancient = ctx.text(&taro, &direct.id, "http://localhost:8080/watch/ccccccccccc").await;
    let age = |message_id: String, interval: &'static str| {
        let db = ctx.app.core.db.clone();
        async move {
            sqlx::query(sqlx::AssertSqlSafe(format!(
                "UPDATE chat_messages SET created_at = now() - interval '{interval}' WHERE id = $1::uuid"
            )))
            .bind(message_id)
            .execute(&db)
            .await
            .unwrap();
        }
    };
    age(waiting.id.clone(), "5 minutes").await;
    age(ancient.id.clone(), "2 days").await;

    // Other tests share the database: at least the one waiting here is queued.
    assert!(ctx.chat.sweep_link_previews().await.unwrap() >= 1);
    let checked = |message_id: String| {
        let db = ctx.app.core.db.clone();
        async move {
            sqlx::query_scalar::<_, bool>("SELECT link_checked_at IS NOT NULL FROM chat_messages WHERE id = $1::uuid")
                .bind(message_id)
                .fetch_one(&db)
                .await
                .unwrap()
        }
    };
    assert!(checked(ancient.id.clone()).await, "links nobody looked up for a day are given up on");
    assert!(!checked(waiting.id.clone()).await && !checked(recent.id.clone()).await, "the job does the looking up");
    ctx.chat
        .resolve_link_preview(LinkPreviewJob { message_id: waiting.id.parse().unwrap(), before: Looks::default() })
        .await
        .unwrap();
    assert!(checked(waiting.id.clone()).await);
    assert_eq!(ctx.message(&hanako, &waiting.id).await.link_preview.embed_id, "video/bbbbbbbbbbb");
    // A message without a link, or one that does not exist, is nothing to do.
    let plain = ctx.text(&taro, &direct.id, "リンクなし").await;
    ctx.chat
        .resolve_link_preview(LinkPreviewJob { message_id: plain.id.parse().unwrap(), before: Looks::default() })
        .await
        .unwrap();
    ctx.chat
        .resolve_link_preview(LinkPreviewJob { message_id: Uuid::now_v7(), before: Looks::default() })
        .await
        .unwrap();
}

/// A site nobody was allowed to ask this minute: the link is plain for now, is looked at again, and
/// what the later look finds is told to who has it on the screen.
#[tokio::test]
async fn a_link_that_could_not_be_looked_up_is_looked_at_again() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let host = format!("{}.example", Uuid::now_v7().simple());
    let url = format!("https://{host}/article");
    for _ in 0..30 {
        let (key, minute) = (format!("media:preview-host:{host}:443"), std::time::Duration::from_secs(60));
        ctx.app.core.cache.rate_limit(&key, 30, minute).await.unwrap();
    }
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let item = ctx.text(&taro, &direct.id, &url).await;
    let message_id: Uuid = item.id.parse().unwrap();
    let queued = async || {
        sqlx::query_as::<_, (i32, i32, f64)>(
            "SELECT (payload ->> 'looks')::int, (payload ->> 'waits')::int, extract(epoch FROM run_at - now())::float8 / 60
             FROM graphile_worker._private_jobs WHERE key = $1",
        )
        .bind(format!("chat.link_preview:{}", item.id))
        .fetch_optional(db)
        .await
        .unwrap()
        .map(|(looks, waits, minutes)| (looks, waits, minutes.ceil() as i64))
    };
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks::default() }).await.unwrap();
    let plain = ctx.message(&hanako, &item.id).await.link_preview.as_option().cloned().expect("a preview");
    assert_eq!((plain.site_name.as_str(), plain.title.as_str()), (host.as_str(), ""));
    // The next minute has a place for it, and waiting costs no look.
    assert!(matches!(queued().await, Some((0, 1, 1 | 2))), "{:?}", queued().await);

    // Still none, twice; then its site could not be asked: once more, much later.
    let mut events = ctx.listen(&hanako).await;
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks { looks: 0, waits: 1 } }).await.unwrap();
    assert!(matches!(queued().await, Some((0, 2, 1 | 2))), "{:?}", queued().await);
    let site = url.parse().unwrap();
    let failure = pauses::Failure { asked: &site, site: Some(&site), retry_after: None };
    pauses::failed(&ctx.app.core.cache, failure).await;
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks { looks: 1, waits: 2 } }).await.unwrap();
    assert_eq!(queued().await, Some((2, 2, 30)));

    // The site has been read meanwhile.
    sqlx::query("INSERT INTO link_previews (url_hash, url, preview) VALUES (encode(sha256($1::bytea), 'hex'), $1, $2)")
        .bind(&url)
        .bind(serde_json::json!({ "url": url, "title": "Read at last", "siteName": "Example" }))
        .execute(db)
        .await
        .unwrap();
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks { looks: 2, waits: 0 } }).await.unwrap();
    assert_eq!(
        ctx.message(&hanako, &item.id).await.link_preview.as_option().cloned().expect("a preview").title,
        "Read at last"
    );
    let told = updated_messages(&ctx.events(&mut events).await);
    assert_eq!(told.len(), 1, "only the look that found something");
    assert_eq!(told[0].0.link_preview.title, "Read at last");
    // Queued by the release before, which did not count its looks.
    let job: LinkPreviewJob = serde_json::from_value(serde_json::json!({ "message_id": item.id })).unwrap();
    assert_eq!(job.before, Looks::default());
}

/// A later look fills what the first one left open. One that brings nothing leaves the title that
/// was found.
#[tokio::test]
async fn a_later_look_that_fails_keeps_what_was_found() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let host = format!("{}.example", Uuid::now_v7().simple());
    let url = format!("https://{host}/article");
    for _ in 0..30 {
        let (key, minute) = (format!("media:preview-host:{host}:443"), std::time::Duration::from_secs(60));
        ctx.app.core.cache.rate_limit(&key, 30, minute).await.unwrap();
    }
    // Read but for its picture, whose server gave no answer in time.
    let found = async |preview: serde_json::Value, passing: bool| {
        sqlx::query(
            "INSERT INTO link_previews (url_hash, url, preview, passing) VALUES (encode(sha256($1::bytea), 'hex'), $1, $2, $3)
             ON CONFLICT (url_hash) DO UPDATE SET preview = EXCLUDED.preview, passing = EXCLUDED.passing",
        )
        .bind(&url)
        .bind(preview)
        .bind(passing)
        .execute(db)
        .await
        .unwrap();
    };
    found(serde_json::json!({ "url": url, "title": "Half" }), true).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let item = ctx.text(&taro, &direct.id, &url).await;
    let message_id: Uuid = item.id.parse().unwrap();
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks::default() }).await.unwrap();
    assert_eq!(
        ctx.message(&hanako, &item.id).await.link_preview.as_option().cloned().expect("a preview").title,
        "Half"
    );

    // Now the page cannot be asked either.
    sqlx::query("DELETE FROM link_previews WHERE url = $1").bind(&url).execute(db).await.unwrap();
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks { looks: 1, waits: 0 } }).await.unwrap();
    assert_eq!(
        ctx.message(&hanako, &item.id).await.link_preview.as_option().cloned().expect("a preview").title,
        "Half"
    );

    found(serde_json::json!({ "url": url, "title": "Whole" }), false).await;
    ctx.chat.resolve_link_preview(LinkPreviewJob { message_id, before: Looks { looks: 2, waits: 0 } }).await.unwrap();
    assert_eq!(
        ctx.message(&hanako, &item.id).await.link_preview.as_option().cloned().expect("a preview").title,
        "Whole"
    );
}
