//! Photos and videos that each person opens once: the message never carries
//! them, one view each, and gone from the server when everyone has had theirs.
use crate::common;

use common::*;
use tokuly_core::{events::Event, storage::Bucket};
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::SubjectType,
    media::{AssetKind, AssetPurpose, AssetStatus},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn once(conversation_id: &str, asset_id: &str) -> SendMessageRequest {
    SendMessageRequest {
        conversation_id: conversation_id.to_owned(),
        client_id: client_id(),
        attachment_asset_ids: vec![asset_id.to_owned()],
        view_once: true,
        ..Default::default()
    }
}

fn view(message_id: &str, view_id: &str) -> OpenViewOnceRequest {
    OpenViewOnceRequest { message_id: message_id.to_owned(), view_id: view_id.to_owned(), ..Default::default() }
}

impl Ctx {
    pub(crate) async fn send_once(&self, sender: &TestUser, conversation_id: &str, asset_id: &str) -> Message {
        let sent = self.send(sender, &once(conversation_id, asset_id)).await.expect("send");
        sent.message.as_option().expect("message").clone()
    }

    pub(crate) async fn open(&self, user: &TestUser, message_id: &str, view_id: &str) -> OpenViewOnceResponse {
        self.call("Message", "OpenViewOnce", user, &view(message_id, view_id)).await.expect("open")
    }

    async fn open_reason(&self, user: &TestUser, message_id: &str) -> String {
        self.reason("Message", "OpenViewOnce", user, &view(message_id, "another")).await
    }

    async fn state(&self, viewer: &TestUser, message_id: &str) -> ViewOnceState {
        self.message(viewer, message_id).await.view_once.state.as_known().unwrap()
    }

    /// The last view of this message is over (the clock moves for it alone).
    pub(crate) async fn views_end(&self, message_id: &str) {
        let changed =
            sqlx::query("UPDATE chat_view_once SET closes_at = now() - interval '1 second' WHERE message_id = $1 AND closes_at IS NOT NULL")
                .bind(message_id.parse::<Uuid>().unwrap())
                .execute(&self.app.core.db)
                .await
                .unwrap();
        assert_eq!(changed.rows_affected(), 1, "nobody is left to open it");
    }

    async fn once_grace_passes(&self, message_id: &str) {
        sqlx::query("UPDATE chat_view_once SET over_at = now() - interval '11 minutes' WHERE message_id = $1 AND over_at IS NOT NULL")
            .bind(message_id.parse::<Uuid>().unwrap())
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    async fn closing(&self, message_id: &str) -> bool {
        sqlx::query_scalar("SELECT closes_at IS NOT NULL FROM chat_view_once WHERE message_id = $1")
            .bind(message_id.parse::<Uuid>().unwrap())
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    async fn holds(&self, asset_id: &str) -> Vec<String> {
        sqlx::query_scalar("SELECT holder FROM media_asset_holders WHERE asset_id = $1 ORDER BY holder")
            .bind(asset_id.parse::<Uuid>().unwrap())
            .fetch_all(&self.app.core.db)
            .await
            .unwrap()
    }
}

#[tokio::test]
async fn it_opens_once_and_is_gone_when_everyone_had_their_view() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let core = &ctx.app.core;
    core.storage.ensure_buckets().await.unwrap();
    let media = tokuly_media::Media::new(core.clone(), Default::default()).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    let routes = media.http_routes();
    tokio::spawn(async move { axum::serve(listener, routes).await });
    let answers = async |address: &str| {
        let at = address.find("/media/until/").unwrap_or_else(|| panic!("{address} has no end"));
        reqwest::get(format!("{origin}{}", &address[at..])).await.unwrap().status().as_u16()
    };
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let photo = ctx.photo(&taro).await;
    let stored = tokuly_media::assets::find(core, photo.parse().unwrap()).await.unwrap().unwrap().image().unwrap();
    let key = core.storage.media_key(&stored.url).unwrap().to_owned();
    core.storage.put(Bucket::Media, &key, "picture", "image/webp").await.unwrap();

    let mut told = ctx.listen(&hanako).await;
    let sent = ctx.send_once(&taro, &direct.id, &photo).await;
    assert_eq!(sent.kind, MessageKind::MESSAGE_KIND_VIEW_ONCE);
    assert!(!sent.view_once.video && sent.view_once.opened_by_ids.is_empty());
    // It leaves the public bucket.
    for event in ctx.app.events("media.asset.hold_changed").await {
        media.on_hold_event(event).await.unwrap();
    }
    assert!(core.storage.head(Bucket::Media, &key).await.unwrap().is_none());

    // Nothing but the opening says where it is, or which upload it was.
    let reply = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "なに？".into(),
        reply_to_message_id: sent.id.clone(),
        ..Default::default()
    };
    let reply = ctx.send(&hanako, &reply).await.unwrap().message.as_option().unwrap().clone();
    assert_eq!(reply.reply_to.kind, MessageKind::MESSAGE_KIND_VIEW_ONCE);
    let shared = ListSharedMediaRequest { conversation_id: direct.id.clone(), ..Default::default() };
    let shared: ListSharedMediaResponse = ctx.call("Message", "ListSharedMedia", &taro, &shared).await.unwrap();
    assert!(shared.items.is_empty());
    let told = ctx.events(&mut told).await;
    let everything = [
        serde_json::to_string(&ctx.latest(&hanako, &direct.id).await).unwrap(),
        serde_json::to_string(&ctx.latest(&taro, &direct.id).await).unwrap(),
        serde_json::to_string(&created_messages(&told)).unwrap(),
        serde_json::to_string(&ctx.notifications(&hanako).await).unwrap(),
        serde_json::to_string(&reply).unwrap(),
    ];
    for text in &everything {
        assert!(text.contains(&sent.id));
        assert!(!text.contains(&photo) && !text.contains(&key), "{text}");
    }

    assert_eq!(ctx.open_reason(&taro, &sent.id).await, "VIEW_ONCE_OVER", "not even who sent it");
    let mut events = ctx.listen(&taro).await;
    let opened = ctx.open(&hanako, &sent.id, "a").await;
    let address = opened.attachment.image.url.clone();
    assert_eq!(answers(&address).await, 200);
    assert_eq!(opened.message.view_once.opened_by_ids, vec![hanako.id.to_string()]);
    assert!(updated_messages(&ctx.events(&mut events).await).iter().any(|(message, reason)| {
        message.view_once.opened_by_ids == [hanako.id.to_string()]
            && *reason == MessageUpdateReason::MESSAGE_UPDATE_REASON_VIEW_ONCE
    }));
    // A retry is the same view; another view is refused.
    assert_eq!(ctx.open(&hanako, &sent.id, "a").await.attachment.image.url, address);
    assert_eq!(ctx.open_reason(&hanako, &sent.id).await, "VIEW_ONCE_OPENED");

    ctx.chat.sweep_view_once().await.unwrap();
    assert_eq!(answers(&address).await, 200, "not while it is watched");
    ctx.views_end(&sent.id).await;
    assert_eq!(ctx.state(&taro, &sent.id).await, ViewOnceState::VIEW_ONCE_STATE_OVER, "by the clock");
    ctx.chat.sweep_view_once().await.unwrap();
    assert_eq!(answers(&address).await, 404);
    // The file is there for a report, for ten minutes.
    assert_eq!(ctx.holds(&photo).await, vec![format!("chat:message:{}", sent.id)]);
    ctx.once_grace_passes(&sent.id).await;
    ctx.chat.sweep_view_once().await.unwrap();
    assert!(ctx.holds(&photo).await.is_empty());
    let after = ctx.message(&hanako, &sent.id).await;
    assert_eq!(after.view_once.state, ViewOnceState::VIEW_ONCE_STATE_OVER);
    assert_eq!(after.view_once.opened_by_ids, vec![hanako.id.to_string()], "the message stays and says who opened it");
}

#[tokio::test]
async fn a_view_that_is_over_is_not_retried() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let sent = ctx.send_once(&taro, &direct.id, &ctx.photo(&taro).await).await;
    ctx.open(&hanako, &sent.id, "a").await;
    sqlx::query("UPDATE chat_view_once_recipients SET ends_at = now() - interval '1 second' WHERE message_id = $1 AND opened_at IS NOT NULL")
        .bind(sent.id.parse::<Uuid>().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.reason("Message", "OpenViewOnce", &hanako, &view(&sent.id, "a")).await, "VIEW_ONCE_OPENED");
}

#[tokio::test]
async fn two_devices_at_once_get_one_view() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let sent = ctx.send_once(&taro, &direct.id, &ctx.photo(&taro).await).await;
    let (a, b) = (view(&sent.id, "a"), view(&sent.id, "b"));
    let (a, b) = tokio::join!(
        ctx.call::<_, OpenViewOnceResponse>("Message", "OpenViewOnce", &hanako, &a),
        ctx.call::<_, OpenViewOnceResponse>("Message", "OpenViewOnce", &hanako, &b),
    );
    assert_eq!(usize::from(a.is_ok()) + usize::from(b.is_ok()), 1);
}

#[tokio::test]
async fn in_a_group_each_member_has_a_view_and_who_leaves_gives_theirs_up() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 3).await;
    let sent = ctx.send_once(&owner, &group.id, &ctx.photo(&owner).await).await;
    // Whoever joins later was not sent it.
    let late = ctx.app.user("late").await;
    ctx.befriend(&owner, &late).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![late.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();
    assert_eq!(ctx.open_reason(&late, &sent.id).await, "MESSAGE_NOT_FOUND");

    ctx.open(&members[0], &sent.id, "a").await;
    assert!(!ctx.closing(&sent.id).await, "two may still open it");
    let clear =
        HideConversationRequest { conversation_id: group.id.clone(), clear_history: true, ..Default::default() };
    let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", &members[1], &clear).await.unwrap();
    assert!(!ctx.closing(&sent.id).await);
    let leave = LeaveConversationRequest { conversation_id: group.id.clone(), ..Default::default() };
    let _: LeaveConversationResponse =
        ctx.call("Conversation", "LeaveConversation", &members[2], &leave).await.unwrap();
    assert!(ctx.closing(&sent.id).await, "nobody is left to open it");
}

#[tokio::test]
async fn it_is_one_photo_or_video_and_goes_nowhere_else() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let photo = ctx.photo(&taro).await;
    let mut wrong = once(&direct.id, &photo);
    wrong.text = "見て".into();
    assert_eq!(ctx.reason("Message", "SendMessage", &taro, &wrong).await, "VIEW_ONCE_CONTENT");
    let mut wrong = once(&direct.id, &photo);
    wrong.attachment_asset_ids.push(ctx.photo(&taro).await);
    assert_eq!(ctx.reason("Message", "SendMessage", &taro, &wrong).await, "VIEW_ONCE_CONTENT");
    let voice = ctx.upload(&taro, AssetPurpose::ASSET_PURPOSE_CHAT_AUDIO, AssetKind::ASSET_KIND_AUDIO).await;
    assert_eq!(ctx.reason("Message", "SendMessage", &taro, &once(&direct.id, &voice)).await, "ASSET_WRONG_PURPOSE");

    let sent = ctx.send_once(&taro, &direct.id, &photo).await;
    let forward = ForwardMessagesRequest {
        message_ids: vec![sent.id.clone()],
        conversation_ids: vec![direct.id.clone()],
        client_id: client_id(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Message", "ForwardMessages", &hanako, &forward).await, "MESSAGE_NOT_FORWARDABLE");
    let edit = EditMessageRequest { message_id: sent.id.clone(), text: "やっぱり".into(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "EditMessage", &taro, &edit).await, "MESSAGE_NOT_EDITABLE");
    let pin = PinMessageRequest { message_id: sent.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "PinMessage", &hanako, &pin).await, "MESSAGE_NOT_PINNABLE");
    // Unsent before it was opened, nobody gets it.
    let delete = DeleteMessageRequest { message_id: sent.id.clone(), ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &delete).await.unwrap();
    assert_eq!(ctx.open_reason(&hanako, &sent.id).await, "MESSAGE_NOT_FOUND");
    assert!(ctx.holds(&photo).await.is_empty());
}

#[tokio::test]
async fn a_video_that_is_not_ready_does_not_use_up_the_view() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let video = ctx.upload(&taro, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, AssetKind::ASSET_KIND_VIDEO).await;
    let status = async |status: AssetStatus| {
        sqlx::query("UPDATE media_assets SET status = $2 WHERE id = $1")
            .bind(video.parse::<Uuid>().unwrap())
            .bind(status as i32 as i16)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    status(AssetStatus::ASSET_STATUS_PROCESSING).await;
    let sent = ctx.send_once(&taro, &direct.id, &video).await;
    assert!(sent.view_once.video);
    assert_eq!(sent.view_once.state, ViewOnceState::VIEW_ONCE_STATE_PROCESSING);
    assert_eq!(ctx.open_reason(&hanako, &sent.id).await, "ASSET_NOT_READY");
    status(AssetStatus::ASSET_STATUS_READY).await;
    let mut events = ctx.listen(&hanako).await;
    let ready = Event {
        id: Uuid::now_v7(),
        topic: "media.asset.ready".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "asset_id": video }),
    };
    ctx.chat.handle_event(&ready).await.unwrap();
    assert!(ctx.events(&mut events).await.iter().any(|event| matches!(
        event, Push::MessageUpdated(updated)
            if updated.message.view_once.state == ViewOnceState::VIEW_ONCE_STATE_READY
    )));
    ctx.open(&hanako, &sent.id, "a").await;
}

#[tokio::test]
async fn it_never_outlives_the_time_of_the_conversation() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let set = SetDisappearingRequest { conversation_id: direct.id.clone(), after_seconds: 60, ..Default::default() };
    let _: SetDisappearingResponse = ctx.call("Conversation", "SetDisappearing", &taro, &set).await.unwrap();
    let sent = ctx.send_once(&taro, &direct.id, &ctx.photo(&taro).await).await;
    let opened = ctx.open(&hanako, &sent.id, "a").await;
    assert_eq!(opened.ends_at.seconds, sent.expires_at.seconds);
}

#[tokio::test]
async fn a_report_keeps_the_photo_that_was_opened() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let photo = ctx.photo(&taro).await;
    let sent = ctx.send_once(&taro, &direct.id, &photo).await;
    ctx.open(&hanako, &sent.id, "a").await;
    ctx.views_end(&sent.id).await;
    ctx.chat.sweep_view_once().await.unwrap();
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let kept = tokuly_media::assets::keep_shown_by(
        &mut conn,
        SubjectType::SUBJECT_TYPE_CHAT_MESSAGE,
        sent.id.parse().unwrap(),
        "engagement:report:1",
    )
    .await
    .unwrap();
    assert_eq!(kept, 1);
    ctx.once_grace_passes(&sent.id).await;
    ctx.chat.sweep_view_once().await.unwrap();
    assert_eq!(ctx.holds(&photo).await, vec!["engagement:report:1"]);
}

#[tokio::test]
async fn a_screenshot_of_what_was_opened_is_told_once() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let sent = ctx.send_once(&taro, &direct.id, &ctx.photo(&taro).await).await;
    let shot = ReportScreenshotRequest { message_id: sent.id.clone(), ..Default::default() };
    // Nobody can say so of what they did not open, whoever sent it included.
    assert_eq!(ctx.reason("Message", "ReportScreenshot", &hanako, &shot).await, "VIEW_ONCE_OVER");
    assert_eq!(ctx.reason("Message", "ReportScreenshot", &taro, &shot).await, "VIEW_ONCE_OVER");
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.reason("Message", "ReportScreenshot", &stranger, &shot).await, "MESSAGE_NOT_FOUND");

    ctx.open(&hanako, &sent.id, "a").await;
    let mut events = ctx.listen(&taro).await;
    for _ in 0..2 {
        let _: ReportScreenshotResponse = ctx.call("Message", "ReportScreenshot", &hanako, &shot).await.unwrap();
    }
    let told = created_messages(&ctx.events(&mut events).await);
    let [line] = told.as_slice() else { panic!("one line, not {}", told.len()) };
    assert_eq!(line.kind, MessageKind::MESSAGE_KIND_SYSTEM);
    assert_eq!(line.system.r#type, SystemEventType::SYSTEM_EVENT_TYPE_SCREENSHOT_TAKEN);
    assert_eq!((line.system.actor.id(), &line.system.message_id), (hanako.id.to_string().as_str(), &sent.id));
}
