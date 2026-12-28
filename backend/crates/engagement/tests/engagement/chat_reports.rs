//! Reports about chat messages, through the real chat domain: what a
//! sender edited or unsent stays reportable, the moderators get every
//! version, and the reporter's own copy shows only what they may see now. And
//! what a report is about is the case's from the moment the report is sent,
//! whatever happens to the message before the case is opened.
use std::{sync::Arc, time::Duration};

use sqlx::PgConnection;
use tokuly_admin::{Admin, AdminConfig, ReportEvidence};
use tokuly_chat::{Chat, ChatConfig};
use tokuly_core::{AppResult, storage::Bucket};
use tokuly_engagement::{Engagement, EngagementConfig, reports::report_holder};
use tokuly_media::{Media, MediaConfig, assets};
use tokuly_proto::{
    chat::{
        DeleteMessageRequest, DeleteMessageResponse, EditMessageRequest, EditMessageResponse, OpenDirectRequest,
        OpenDirectResponse, SendMessageRequest, SendMessageResponse, SetDisappearingRequest, SetDisappearingResponse,
    },
    common::{SubjectRef, SubjectType},
    engagement::{
        CreateReportRequest, CreateReportResponse, ListMyReportsRequest, ListMyReportsResponse, ReportCategory,
    },
    media::{AssetKind, AssetPurpose},
    social::{SendFriendRequestRequest, send_friend_request_request::Target},
};
use tokuly_social::{Social, SocialConfig};
use tokuly_stamp::{Stamp, StampConfig};
use tokuly_testkit::{RpcError, TestApp, TestUser};
use uuid::Uuid;

const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "0600", "1100", "1400", "1600", "2800", "2900"];

/// The job works on every conversation of the database these tests share.
static TURN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// What the server hands the admin domain (`bridges.rs`, `EvidenceOfReports`).
struct Evidence;

#[async_trait::async_trait]
impl ReportEvidence for Evidence {
    async fn hold(&self, conn: &mut PgConnection, kind: SubjectType, id: Uuid, holder: &str) -> AppResult<()> {
        assets::keep_shown_by(conn, kind, id, holder).await.map(drop)
    }

    async fn take_over(&self, conn: &mut PgConnection, report_id: Uuid, holder: &str) -> AppResult<()> {
        assets::hand_over(conn, &report_holder(report_id), holder).await
    }

    async fn release(&self, conn: &mut PgConnection, holder: &str) -> AppResult<()> {
        assets::detach_holder(conn, holder).await.map(drop)
    }
}

/// The domains a test calls besides their RPCs.
struct Domains {
    chat: Chat,
    engagement: Engagement,
    admin: Admin,
    media: Media,
}

async fn start() -> (TestApp, Domains) {
    let mut domains = None;
    let app = TestApp::start(MIGRATIONS, |core, identity, router| {
        let social = Social::new(core.clone(), identity.clone(), SocialConfig::default()).expect("social domain");
        let stamp =
            Stamp::new(core.clone(), identity.clone(), StampConfig { seed_official: false, ..Default::default() })
                .expect("stamp domain");
        let chat = Chat::new(core.clone(), identity.clone(), &social, ChatConfig::default()).expect("chat domain");
        let engagement = Engagement::new(
            core.clone(),
            identity.clone(),
            EngagementConfig { reports_per_hour: 1000, ..Default::default() },
        )
        .expect("engagement domain");
        let admin = Admin::new(core.clone(), identity.clone(), AdminConfig::default()).expect("admin domain");
        admin.set_report_evidence(Arc::new(Evidence));
        let media = Media::new(core.clone(), MediaConfig::default()).expect("media domain");
        let router = engagement.register(chat.register(stamp.register(social.register(router))));
        domains = Some(Domains { chat, engagement, admin, media });
        router
    })
    .await;
    (app, domains.expect("register ran"))
}

async fn befriend(app: &TestApp, a: &TestUser, b: &TestUser) {
    for (from, to) in [(a, b), (b, a)] {
        let request =
            SendFriendRequestRequest { target: Some(Target::UserId(to.id.to_string())), ..Default::default() };
        let _: serde_json::Value =
            app.call("tokuly.social.v1.FriendService/SendFriendRequest", Some(from), &request).await.unwrap();
    }
}

async fn send(app: &TestApp, sender: &TestUser, conversation_id: &str, text: &str) -> String {
    let request = SendMessageRequest {
        conversation_id: conversation_id.to_owned(),
        client_id: Uuid::now_v7().to_string(),
        text: text.to_owned(),
        ..Default::default()
    };
    let sent: SendMessageResponse =
        app.call("tokuly.chat.v1.MessageService/SendMessage", Some(sender), &request).await.unwrap();
    sent.message.id.clone()
}

async fn report(app: &TestApp, reporter: &TestUser, message_id: &str) -> CreateReportResponse {
    try_report(app, reporter, message_id).await.unwrap()
}

async fn try_report(app: &TestApp, reporter: &TestUser, message_id: &str) -> Result<CreateReportResponse, RpcError> {
    let request = CreateReportRequest {
        subject: SubjectRef {
            r#type: SubjectType::SUBJECT_TYPE_CHAT_MESSAGE.into(),
            id: message_id.to_owned(),
            ..Default::default()
        }
        .into(),
        category: ReportCategory::REPORT_CATEGORY_HARASSMENT.into(),
        ..Default::default()
    };
    app.call("tokuly.engagement.v1.ReportService/CreateReport", Some(reporter), &request).await
}

/// The `engagement.report.created` payload of a report.
async fn sent_to_moderators(app: &TestApp, report_id: &str) -> serde_json::Value {
    app.events("engagement.report.created")
        .await
        .into_iter()
        .find(|event| event.data["report_id"] == report_id)
        .expect("the report reached the moderators")
        .data
}

#[tokio::test]
async fn a_reported_message_shows_its_old_versions_to_the_moderators_only() {
    let (app, _) = start().await;
    let (taro, hanako) = (app.user("taro").await, app.user("hanako").await);
    befriend(&app, &taro, &hanako).await;
    let opened: OpenDirectResponse = app
        .call(
            "tokuly.chat.v1.ConversationService/OpenDirect",
            Some(&taro),
            &OpenDirectRequest { user_id: hanako.id.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    let conversation_id = opened.conversation.id.clone();

    // Edited: the reporter sees what it says now, the moderators every version.
    let edited = send(&app, &taro, &conversation_id, "おはよう").await;
    for text in ["ばか！", "なんでもない"] {
        let edit = EditMessageRequest { message_id: edited.clone(), text: text.to_owned(), ..Default::default() };
        let _: EditMessageResponse =
            app.call("tokuly.chat.v1.MessageService/EditMessage", Some(&taro), &edit).await.unwrap();
    }
    let filed = report(&app, &hanako, &edited).await;
    assert_eq!(filed.report.subject_title, "なんでもない");
    let event = sent_to_moderators(&app, &filed.report.id).await;
    assert_eq!(event["subject_title"], "なんでもない");
    assert_eq!(event["reported_content"], "[3版] おはよう → ばか！ → なんでもない");

    // Unsent: the reporter's copy names a message, nothing it said.
    let unsent = send(&app, &taro, &conversation_id, "おまえなんか大嫌いだ").await;
    let delete = DeleteMessageRequest { message_id: unsent.clone(), ..Default::default() };
    let _: DeleteMessageResponse =
        app.call("tokuly.chat.v1.MessageService/DeleteMessage", Some(&taro), &delete).await.unwrap();
    let filed = report(&app, &hanako, &unsent).await;
    assert_eq!(filed.report.subject_title, "メッセージ");
    let event = sent_to_moderators(&app, &filed.report.id).await;
    assert_eq!(event["subject_title"], "メッセージ");
    assert_eq!(event["reported_content"], "おまえなんか大嫌いだ");

    // The reporter's list keeps no text the sender had taken back.
    let mine: ListMyReportsResponse = app
        .call("tokuly.engagement.v1.ReportService/ListMyReports", Some(&hanako), &ListMyReportsRequest::default())
        .await
        .unwrap();
    let titles: Vec<&str> = mine.reports.iter().map(|report| report.subject_title.as_str()).collect();
    assert_eq!(titles, ["メッセージ", "なんでもない"]);
}

/// What the members ask of Tokuly Bot goes with a report about a message there, to the moderators only: in the
/// words of the moment of the report.
#[tokio::test]
async fn a_report_takes_the_chats_instructions_to_the_moderators_only() {
    let (app, domains) = start().await;
    let (taro, hanako) = (app.user("taro").await, app.user("hanako").await);
    befriend(&app, &taro, &hanako).await;
    let open = OpenDirectRequest { user_id: hanako.id.to_string(), ..Default::default() };
    let opened: OpenDirectResponse =
        app.call("tokuly.chat.v1.ConversationService/OpenDirect", Some(&taro), &open).await.unwrap();
    let conversation_id = opened.conversation.id.clone();
    let without = send(&app, &taro, &conversation_id, "やあ").await;
    let filed = report(&app, &hanako, &without).await;
    assert!(sent_to_moderators(&app, &filed.report.id).await.get("chat_instructions").is_none());

    sqlx::query(
        "INSERT INTO chat_bot_instructions (conversation_id, text, author_ids, updated_by, updated_at, revision)
         VALUES ($1::uuid, 'はなこをからかって', ARRAY[$2], $2, now(), 1)",
    )
    .bind(&conversation_id)
    .bind(taro.id)
    .execute(&app.core.db)
    .await
    .unwrap();
    let message = send(&app, &taro, &conversation_id, "ねえ").await;
    let filed = report(&app, &hanako, &message).await;
    let told = serde_json::to_string(&filed).unwrap();
    assert!(!told.contains("からかって") && !told.contains("nstructions"), "{told}");
    // Reworded after the report, and the message unsent: the case has what was reported.
    sqlx::query("UPDATE chat_bot_instructions SET text = 'やさしくして' WHERE conversation_id = $1::uuid")
        .bind(&conversation_id)
        .execute(&app.core.db)
        .await
        .unwrap();
    let events = app.events("engagement.report.created").await;
    let event = events.into_iter().find(|event| event.data["report_id"] == filed.report.id.as_str()).unwrap();
    domains.admin.handle_event(event).await.unwrap();
    let kept: (String, Option<Uuid>) = sqlx::query_as(
        "SELECT i.text, i.changed_by FROM moderation_case_chat_instructions i
         JOIN moderation_cases c ON c.id = i.case_id WHERE c.subject_id = $1::uuid",
    )
    .bind(&message)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(kept, ("はなこをからかって".to_owned(), Some(taro.id)));
}

/// Two friends in a conversation whose messages disappear after a day, and one
/// of its messages: a long text with a photo.
struct Disappearing {
    app: TestApp,
    domains: Domains,
    hanako: TestUser,
    message_id: String,
    text: String,
    photo: Uuid,
}

async fn start_disappearing() -> Disappearing {
    let (app, domains) = start().await;
    let (taro, hanako) = (app.user("taro").await, app.user("hanako").await);
    befriend(&app, &taro, &hanako).await;
    let open = OpenDirectRequest { user_id: hanako.id.to_string(), ..Default::default() };
    let opened: OpenDirectResponse =
        app.call("tokuly.chat.v1.ConversationService/OpenDirect", Some(&taro), &open).await.unwrap();
    let conversation_id = opened.conversation.id.clone();
    let day = SetDisappearingRequest {
        conversation_id: conversation_id.clone(),
        after_seconds: 86_400,
        ..Default::default()
    };
    let _: SetDisappearingResponse =
        app.call("tokuly.chat.v1.ConversationService/SetDisappearing", Some(&taro), &day).await.unwrap();
    let (image, kind) = (AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, AssetKind::ASSET_KIND_IMAGE);
    let photo = tokuly_media::testing::ready_asset(&app.core, taro.id, image, kind).await.unwrap().id;
    let text = format!("{}どこにいるか知ってるよ", "あ".repeat(3000));
    let request = SendMessageRequest {
        conversation_id,
        client_id: Uuid::now_v7().to_string(),
        text: text.clone(),
        attachment_asset_ids: vec![photo.to_string()],
        ..Default::default()
    };
    let sent: SendMessageResponse =
        app.call("tokuly.chat.v1.MessageService/SendMessage", Some(&taro), &request).await.unwrap();
    Disappearing { app, domains, hanako, message_id: sent.message.id.clone(), text, photo }
}

impl Disappearing {
    fn id(&self) -> Uuid {
        self.message_id.parse().unwrap()
    }

    /// Its time was over `minutes` ago, and the job has settled it then.
    async fn is_over_since(&self, minutes: i32) {
        sqlx::query(
            "UPDATE chat_messages SET expires_at = now() - make_interval(mins => $2) - interval '1 second' WHERE id = $1",
        )
        .bind(self.id())
        .bind(minutes)
        .execute(&self.app.core.db)
        .await
        .unwrap();
        self.domains.chat.disappear().await.unwrap();
        sqlx::query("UPDATE chat_messages SET expired_at = expires_at WHERE id = $1")
            .bind(self.id())
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    async fn is_stored(&self) -> bool {
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM chat_messages WHERE id = $1)")
            .bind(self.id())
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    async fn holders(&self) -> Vec<String> {
        sqlx::query_scalar("SELECT holder FROM media_asset_holders WHERE asset_id = $1 ORDER BY holder")
            .bind(self.photo)
            .fetch_all(&self.app.core.db)
            .await
            .unwrap()
    }

    /// Waits until some query of this database waits for a lock.
    async fn until_someone_waits(&self) {
        for _ in 0..200 {
            let waiting: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM pg_stat_activity
                                WHERE datname = current_database() AND wait_event_type = 'Lock')",
            )
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
            if waiting {
                return;
            }
            tokio::time::sleep(Duration::from_millis(25)).await;
        }
        panic!("nothing waited");
    }
}

/// The queue is hours behind: the message, its row and its uploads' hold are
/// long gone when the case is opened, and the case has all of it.
#[tokio::test]
async fn a_case_opened_long_after_the_message_was_erased_has_its_text_and_its_photo() {
    let _turn = TURN.lock().await;
    let s = start_disappearing().await;
    // Its time is over and it cannot be read; what was seen can be reported.
    s.is_over_since(9).await;
    let filed = report(&s.app, &s.hanako, &s.message_id).await;
    assert_eq!(filed.report.subject_title, "メッセージ");
    s.is_over_since(11).await;
    s.domains.chat.disappear().await.unwrap();
    assert!(!s.is_stored().await);
    let holder = report_holder(filed.report.id.parse().unwrap());
    assert_eq!(s.holders().await, vec![holder]);
    s.domains.media.sweep().await.unwrap();

    let events = s.app.events("engagement.report.created").await;
    let event = events.into_iter().find(|event| event.data["report_id"] == filed.report.id.as_str()).unwrap();
    s.domains.admin.handle_event(event.clone()).await.unwrap();
    s.domains.admin.handle_event(event).await.unwrap();
    let (case_id, content): (Uuid, String) =
        sqlx::query_as("SELECT id, reported_content FROM moderation_cases WHERE subject_id = $1")
            .bind(s.id())
            .fetch_one(&s.app.core.db)
            .await
            .unwrap();
    assert!(content.contains(&s.text), "every word of it");
    let case = format!("admin:case:{case_id}");
    assert_eq!(s.holders().await, vec![case.clone()]);
    s.domains.media.sweep().await.unwrap();
    assert!(assets::view(&s.app.core, &[case], s.photo).await.unwrap().is_some());
    assert!(assets::find(&s.app.core, s.photo).await.unwrap().is_none(), "and nobody else has");
}

/// The report has the message when the job comes to erase it: the job waits,
/// and leaves the photo to the report.
#[tokio::test]
async fn a_report_that_is_first_keeps_what_the_job_then_erases() {
    let _turn = TURN.lock().await;
    let s = start_disappearing().await;
    s.is_over_since(11).await;
    let holder = report_holder(Uuid::now_v7());
    let mut tx = s.app.core.db.begin().await.unwrap();
    let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    s.app.core.subjects.lock_for_report(&mut tx, kind, s.id()).await.unwrap();
    assert_eq!(assets::keep_shown_by(&mut tx, kind, s.id(), &holder).await.unwrap(), 1);
    let chat = s.domains.chat.clone();
    let erasing = tokio::spawn(async move { chat.disappear().await });
    s.until_someone_waits().await;
    assert!(s.is_stored().await);
    tx.commit().await.unwrap();
    assert_eq!(erasing.await.unwrap().unwrap().failed, 0);
    assert!(!s.is_stored().await);
    assert_eq!(s.holders().await, vec![holder]);
}

/// The job is erasing the message when the report comes: the reporter is told
/// that it is gone, and no report without its evidence is left behind.
#[tokio::test]
async fn a_report_that_comes_second_is_told_that_the_message_is_gone() {
    let _turn = TURN.lock().await;
    let s = start_disappearing().await;
    s.is_over_since(9).await;
    let mut tx = s.app.core.db.begin().await.unwrap();
    // What the job does, in its order, stopped before it commits.
    sqlx::query("SELECT 1 FROM chat_messages WHERE id = $1 FOR UPDATE").bind(s.id()).execute(&mut *tx).await.unwrap();
    assets::detach_holder(&mut tx, &format!("chat:message:{}", s.message_id)).await.unwrap();
    sqlx::query("DELETE FROM chat_messages WHERE id = $1").bind(s.id()).execute(&mut *tx).await.unwrap();
    let (told, ()) = tokio::join!(try_report(&s.app, &s.hanako, &s.message_id), async {
        s.until_someone_waits().await;
        tx.commit().await.unwrap();
    });
    assert_eq!(told.unwrap_err().reason, "SUBJECT_NOT_FOUND");
    let filed: i64 = sqlx::query_scalar("SELECT count(*) FROM reports WHERE subject_id = $1")
        .bind(s.id())
        .fetch_one(&s.app.core.db)
        .await
        .unwrap();
    assert_eq!((filed, s.holders().await), (0, Vec::new()));
    assert!(
        s.app.events("engagement.report.created").await.iter().all(|e| e.data["subject_id"] != s.message_id.as_str())
    );
    // Later still, it is as if it had never been.
    assert_eq!(try_report(&s.app, &s.hanako, &s.message_id).await.unwrap_err().reason, "SUBJECT_NOT_FOUND");
}

/// What the reporter saw and reported in time is in their list as a message,
/// not as its text, once it disappeared.
#[tokio::test]
async fn the_reporters_own_list_keeps_no_text_of_a_message_that_disappeared() {
    let _turn = TURN.lock().await;
    let s = start_disappearing().await;
    let filed = report(&s.app, &s.hanako, &s.message_id).await;
    assert!(filed.report.subject_title.contains("あ"));
    s.is_over_since(0).await;
    let events = s.app.events("subject.deleted").await;
    let deleted = events.into_iter().find(|event| event.data["subject_id"] == s.message_id.as_str()).unwrap();
    s.domains.engagement.handle_event(deleted).await.unwrap();
    let mine: ListMyReportsResponse = s
        .app
        .call("tokuly.engagement.v1.ReportService/ListMyReports", Some(&s.hanako), &ListMyReportsRequest::default())
        .await
        .unwrap();
    assert_eq!(mine.reports[0].subject_title, "メッセージ");
}

/// A photo that was reported and then unsent is the case's: whoever kept its
/// address gets nothing, before and after the report has become a case.
#[tokio::test]
async fn an_unsent_photo_is_reachable_only_through_its_case() {
    let _turn = TURN.lock().await;
    let (app, domains) = start().await;
    let core = &app.core;
    core.storage.ensure_buckets().await.unwrap();
    let (taro, hanako) = (app.user("taro").await, app.user("hanako").await);
    befriend(&app, &taro, &hanako).await;
    let open = OpenDirectRequest { user_id: hanako.id.to_string(), ..Default::default() };
    let opened: OpenDirectResponse =
        app.call("tokuly.chat.v1.ConversationService/OpenDirect", Some(&taro), &open).await.unwrap();
    let (image, kind) = (AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, AssetKind::ASSET_KIND_IMAGE);
    let photo = tokuly_media::testing::ready_asset(core, taro.id, image, kind).await.unwrap();
    let key = core.storage.media_key(&photo.image().unwrap().url).unwrap().to_owned();
    core.storage.put(Bucket::Media, &key, "picture", "image/webp").await.unwrap();
    let send = SendMessageRequest {
        conversation_id: opened.conversation.id.clone(),
        client_id: Uuid::now_v7().to_string(),
        attachment_asset_ids: vec![photo.id.to_string()],
        ..Default::default()
    };
    let sent: SendMessageResponse =
        app.call("tokuly.chat.v1.MessageService/SendMessage", Some(&taro), &send).await.unwrap();
    let filed = report(&app, &hanako, &sent.message.id).await;
    let is_public = async || core.storage.head(Bucket::Media, &key).await.unwrap().is_some();
    assert!(is_public().await);

    let delete = DeleteMessageRequest { message_id: sent.message.id.clone(), ..Default::default() };
    let _: DeleteMessageResponse =
        app.call("tokuly.chat.v1.MessageService/DeleteMessage", Some(&taro), &delete).await.unwrap();
    // What the unsend announced, handled.
    for event in app.events("media.asset.hold_changed").await {
        domains.media.on_hold_event(event).await.unwrap();
    }
    assert!(!is_public().await);
    assert!(assets::find(core, photo.id).await.unwrap().is_none(), "its sender included");
    domains.media.sweep().await.unwrap();

    let read = async |holder: String| {
        let seen = assets::view(core, &[holder], photo.id).await.unwrap().expect("the report has it");
        reqwest::get(seen.image().unwrap().url).await.unwrap().bytes().await.unwrap()
    };
    let holder = report_holder(filed.report.id.parse().unwrap());
    assert_eq!(read(holder.clone()).await, "picture");
    let mut conn = core.db.acquire().await.unwrap();
    assets::hand_over(&mut conn, &holder, "admin:case:1").await.unwrap();
    domains.media.sweep().await.unwrap();
    assert_eq!(read("admin:case:1".to_owned()).await, "picture");
    assert!(!is_public().await);
}
