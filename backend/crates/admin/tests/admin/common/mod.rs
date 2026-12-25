//! Shared setup for the admin integration tests.
#![allow(dead_code)] // each test binary uses a different subset

use chrono::Utc;
use serde_json::json;
use tokuly_admin::{Admin, AdminConfig, events::ContentRemoved};
use tokuly_core::{events::Event, outbound::NotificationRequest};
use tokuly_proto::{
    admin::*,
    common::{PageInfo, PageRequest, SubjectRef, SubjectType},
};
use tokuly_testkit::{RpcError, TestApp, TestUser};
use uuid::Uuid;

pub const MIGRATIONS: &[&str] = &["0001", "0100", "0400", "1600"];

pub const MODERATION: &str = "tokuly.admin.v1.ModerationService";
pub const USERS: &str = "tokuly.admin.v1.UserAdminService";
pub const ACCESS_BLOCKS: &str = "tokuly.admin.v1.AccessBlockService";
pub const FLAGS: &str = "tokuly.admin.v1.FeatureFlagService";
pub const ANNOUNCEMENTS: &str = "tokuly.admin.v1.AnnouncementService";
pub const SYSTEM: &str = "tokuly.admin.v1.SystemService";

/// An app with the admin services registered, plus the domain handle for
/// driving event handlers and workers directly.
pub async fn start() -> (TestApp, Admin) {
    start_with(AdminConfig::default()).await
}

pub async fn start_with(cfg: AdminConfig) -> (TestApp, Admin) {
    start_configured(cfg, |_| {}).await
}

/// [`start_with`] with a changed configuration of the server.
pub async fn start_configured(
    cfg: AdminConfig,
    configure: impl FnOnce(&mut tokuly_core::config::Config),
) -> (TestApp, Admin) {
    let mut slot = None;
    let app = TestApp::start_with(MIGRATIONS, configure, |core, identity, router| {
        let admin = Admin::new(core.clone(), identity.clone(), cfg).expect("admin config");
        let router = admin.register(identity.register(router));
        slot = Some(admin);
        router
    })
    .await;
    (app, slot.expect("register ran"))
}

/// Asserts that an RPC refuses anonymous callers and callers without the role.
pub async fn assert_role_gated(app: &TestApp, procedure: &str, outsiders: &[&TestUser]) {
    let anonymous = app.call::<_, serde_json::Value>(procedure, None, &json!({})).await.unwrap_err();
    assert_eq!(
        (anonymous.code.as_str(), anonymous.reason.as_str()),
        ("unauthenticated", "SIGN_IN_REQUIRED"),
        "{procedure}"
    );
    for outsider in outsiders {
        let denied = app.call::<_, serde_json::Value>(procedure, Some(outsider), &json!({})).await.unwrap_err();
        assert_eq!(
            (denied.code.as_str(), denied.reason.as_str()),
            ("permission_denied", "FORBIDDEN"),
            "{procedure} as {}",
            outsider.handle
        );
    }
}

/// An `engagement.report.created` event as the engagement domain emits it.
pub fn report_event(reporter: Uuid, subject: (SubjectType, Uuid), owner: Uuid, category: &str, text: &str) -> Event {
    Event {
        id: Uuid::now_v7(),
        topic: "engagement.report.created".into(),
        actor_id: Some(reporter),
        occurred_at: Utc::now(),
        data: json!({
            "report_id": Uuid::now_v7(),
            "reporter_id": reporter,
            "subject_type": subject.0 as i32,
            "subject_id": subject.1,
            "subject_owner_id": owner,
            "category": category,
            "text": text,
            "subject_title": "今日のランチ",
            "subject_path": format!("/notes/{}", subject.1),
        }),
    }
}

/// Files a report about a fresh note owned by `owner` and returns the case.
pub async fn open_case(
    app: &TestApp,
    admin: &Admin,
    moderator: &TestUser,
    reporter: &TestUser,
    owner: &TestUser,
) -> ModerationCase {
    let subject = (SubjectType::SUBJECT_TYPE_NOTE, Uuid::now_v7());
    admin.handle_event(report_event(reporter.id, subject, owner.id, "SPAM", "宣伝ばかりです")).await.unwrap();
    case_of_owner(app, moderator, owner.id)
        .await
        .into_iter()
        .find(|c| c.subject.id == subject.1.to_string())
        .expect("case was opened")
}

/// Open cases about content owned by `owner`.
pub async fn case_of_owner(app: &TestApp, moderator: &TestUser, owner: Uuid) -> Vec<ModerationCase> {
    let response: ListCasesResponse = app
        .call(
            &format!("{MODERATION}/ListCases"),
            Some(moderator),
            &ListCasesRequest { owner_id: owner.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    response.cases
}

pub async fn resolve(
    app: &TestApp,
    moderator: &TestUser,
    request: ResolveCaseRequest,
) -> Result<ResolveCaseResponse, RpcError> {
    app.call(&format!("{MODERATION}/ResolveCase"), Some(moderator), &request).await
}

/// Whether `text` names `word`. A number is matched from its first digit: the
/// `30.97` of a time of day is not the score `0.97`.
pub fn names(text: &str, word: &str) -> bool {
    let number = word.starts_with(|c: char| c.is_ascii_digit());
    text.match_indices(word).any(|(at, _)| !number || !text[..at].ends_with(|c: char| c.is_ascii_digit()))
}

/// The item of a list that is `wanted`, on whichever page it is: all tests of the binary share the lists, and what
/// they add moves it down.
pub async fn in_list<T>(
    list: impl AsyncFn(PageRequest) -> (Vec<T>, PageInfo),
    wanted: impl Fn(&T) -> bool,
) -> Option<T> {
    let mut cursor = String::new();
    loop {
        let (items, page) = list(PageRequest { limit: 100, cursor, ..Default::default() }).await;
        if let Some(found) = items.into_iter().find(&wanted) {
            return Some(found);
        }
        cursor = page.next_cursor;
        if cursor.is_empty() {
            return None;
        }
    }
}

/// The case as `staff` finds it among all those with `status`.
pub async fn case_in_list(
    app: &TestApp,
    staff: &TestUser,
    status: CaseStatus,
    case_id: &str,
) -> Option<ModerationCase> {
    let list = async |page: PageRequest| {
        let request = ListCasesRequest { status: status.into(), page: page.into(), ..Default::default() };
        let listed: ListCasesResponse =
            app.call(&format!("{MODERATION}/ListCases"), Some(staff), &request).await.unwrap();
        (listed.cases, listed.page.into_option().unwrap_or_default())
    };
    in_list(list, |case| case.id == case_id).await
}

/// The appeal as `staff` finds it among all those that wait.
pub async fn appeal_in_list(app: &TestApp, staff: &TestUser, appeal_id: &str) -> Option<Appeal> {
    let list = async |page: PageRequest| {
        let request = ListAppealsRequest { page: page.into(), ..Default::default() };
        let listed: ListAppealsResponse =
            app.call("tokuly.admin.v1.AppealService/ListAppeals", Some(staff), &request).await.unwrap();
        (listed.appeals, listed.page.into_option().unwrap_or_default())
    };
    in_list(list, |appeal| appeal.id == appeal_id).await
}

/// Notification requests currently in the outbox for `user_id`.
pub async fn notifications_for(app: &TestApp, user_id: Uuid) -> Vec<NotificationRequest> {
    app.events("notify.requested")
        .await
        .into_iter()
        .filter_map(|event| event.data::<NotificationRequest>().ok())
        .filter(|request| request.user_id == user_id)
        .collect()
}

/// Audit entries written by `actor`, newest first.
pub async fn audit_by(app: &TestApp, admin_user: &TestUser, actor: Uuid) -> Vec<AuditEntry> {
    let response: ListAuditLogResponse = app
        .call(
            &format!("{SYSTEM}/ListAuditLog"),
            Some(admin_user),
            &ListAuditLogRequest { actor_id: actor.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    response.entries
}

/// Whether the account is currently locked by identity.
pub async fn is_banned(app: &TestApp, user_id: Uuid) -> bool {
    sqlx::query_scalar("SELECT banned_at IS NOT NULL FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

pub const NOTE: SubjectType = SubjectType::SUBJECT_TYPE_NOTE;

pub fn subject_ref(subject_type: SubjectType, id: impl ToString) -> SubjectRef {
    SubjectRef { r#type: subject_type.into(), id: id.to_string(), ..Default::default() }
}

/// A `ResolveCase` request with just the action and the reason.
pub fn resolution(case: &ModerationCase, action: ModerationActionKind, reason: &str) -> ResolveCaseRequest {
    ResolveCaseRequest { case_id: case.id.clone(), action: action.into(), reason: reason.into(), ..Default::default() }
}

pub async fn get_case(app: &TestApp, moderator: &TestUser, case_id: &str) -> GetCaseResponse {
    app.call(
        &format!("{MODERATION}/GetCase"),
        Some(moderator),
        &GetCaseRequest { case_id: case_id.into(), ..Default::default() },
    )
    .await
    .unwrap()
}

/// `admin.content.removed` events emitted by `moderator` about `subject_id`.
pub async fn removals(app: &TestApp, moderator: &TestUser, subject_id: &str) -> Vec<ContentRemoved> {
    app.events_by("admin.content.removed", moderator.id)
        .await
        .iter()
        .map(|event| event.data::<ContentRemoved>().unwrap())
        .filter(|removed| removed.subject_id.to_string() == subject_id)
        .collect()
}

pub const DECISIONS: &str = "tokuly.admin.v1.DecisionService";
pub const APPEALS: &str = "tokuly.admin.v1.AppealService";

/// The decisions about `user`, newest first.
pub async fn decisions(app: &TestApp, user: &TestUser) -> Vec<Decision> {
    let response: ListMyDecisionsResponse = app
        .call(&format!("{DECISIONS}/ListMyDecisions"), Some(user), &ListMyDecisionsRequest::default())
        .await
        .unwrap();
    response.decisions
}

pub async fn decision(app: &TestApp, user: &TestUser, id: &str) -> Decision {
    let request = GetMyDecisionRequest { decision_id: id.into(), ..Default::default() };
    let response: GetMyDecisionResponse =
        app.call(&format!("{DECISIONS}/GetMyDecision"), Some(user), &request).await.unwrap();
    response.decision.unwrap()
}

pub async fn appeal(app: &TestApp, user: &TestUser, decision_id: &str) -> Result<Decision, RpcError> {
    let request = AppealDecisionRequest {
        decision_id: decision_id.into(),
        text: "誤解だと思います".into(),
        ..Default::default()
    };
    let response: AppealDecisionResponse =
        app.call(&format!("{DECISIONS}/AppealDecision"), Some(user), &request).await?;
    Ok(response.decision.unwrap())
}

/// The ID of the appeal against a decision.
pub async fn appeal_id(app: &TestApp, decision_id: &str) -> String {
    let id: Uuid = sqlx::query_scalar("SELECT id FROM moderation_appeals WHERE action_id = $1::uuid")
        .bind(decision_id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    id.to_string()
}

pub async fn get_appeal(app: &TestApp, staff: &TestUser, appeal_id: &str) -> Appeal {
    let request = GetAppealRequest { appeal_id: appeal_id.into(), ..Default::default() };
    let response: GetAppealResponse = app.call(&format!("{APPEALS}/GetAppeal"), Some(staff), &request).await.unwrap();
    response.appeal.unwrap()
}

pub fn answer(appeal_id: &str, outcome: AppealOutcome) -> AnswerAppealRequest {
    AnswerAppealRequest {
        appeal_id: appeal_id.into(),
        outcome: outcome.into(),
        answer: "もう一度確認しました".into(),
        note: "社内メモ".into(),
        ..Default::default()
    }
}

pub async fn answer_appeal(app: &TestApp, staff: &TestUser, request: &AnswerAppealRequest) -> Result<Appeal, RpcError> {
    let response: AnswerAppealResponse = app.call(&format!("{APPEALS}/AnswerAppeal"), Some(staff), request).await?;
    Ok(response.appeal.unwrap())
}

/// Warns `user` from their account's page.
pub async fn warn_user(app: &TestApp, staff: &TestUser, user: &TestUser) -> String {
    let request =
        WarnUserRequest { user_id: user.id.to_string(), reason: "スパム行為".into(), ..Default::default() };
    let response: WarnUserResponse = app.call(&format!("{USERS}/WarnUser"), Some(staff), &request).await.unwrap();
    response.action.id.clone()
}

/// Suspends `user` for so many seconds, or for good with 0.
pub async fn suspend_user(app: &TestApp, staff: &TestUser, user: &TestUser, seconds: i64) -> String {
    let request = SuspendUserRequest {
        user_id: user.id.to_string(),
        reason: "スパム行為".into(),
        suspension_seconds: seconds,
        permanent: seconds == 0,
        ..Default::default()
    };
    let response: SuspendUserResponse = app.call(&format!("{USERS}/SuspendUser"), Some(staff), &request).await.unwrap();
    response.action.id.clone()
}
