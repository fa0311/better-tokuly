//! Changes of a birthdate that a person asked for: the case, its decision, and who reads the record.
use chrono::{Months, Utc};
use tokuly_admin::Admin;
use tokuly_core::events::Event;
use tokuly_identity::age::{self, AgeBand};
use tokuly_proto::{admin::*, common::SubjectType, identity::*};
use tokuly_testkit::{RpcError, TestApp, TestUser};
use uuid::Uuid;

use crate::common::*;

const ACCOUNT: &str = "tokuly.identity.v1.AccountService";
const CHANGE: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_CHANGE_BIRTHDATE;
const WARN: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_WARN;
const DISMISS: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_DISMISS;

fn aged(years: u32) -> String {
    Utc::now().date_naive().checked_sub_months(Months::new(12 * years + 1)).unwrap().to_string()
}

/// `user` asks for the birthdate of someone aged `years`; the events, as the bus delivers them.
async fn ask(app: &TestApp, admin: &Admin, user: &TestUser, years: u32) -> Event {
    let request = ChangeBirthdateRequest {
        birthdate: aged(years),
        reason: "登録のときにまちがえた".into(),
        ..Default::default()
    };
    let _: ChangeBirthdateResponse =
        app.call(&format!("{ACCOUNT}/ChangeBirthdate"), Some(user), &request).await.unwrap();
    let event = app.events_by("identity.birthdate.asked", user.id).await.pop().unwrap();
    admin.handle_event(event.clone()).await.unwrap();
    event
}

async fn open_case_of(app: &TestApp, moderator: &TestUser, user: &TestUser) -> ModerationCase {
    let mut cases = case_of_owner(app, moderator, user.id).await;
    assert_eq!(cases.len(), 1);
    cases.remove(0)
}

async fn record(app: &TestApp, by: &TestUser, case_id: &str) -> Result<Vec<BirthdateChange>, RpcError> {
    let request = GetCaseBirthdateRequest { case_id: case_id.into(), ..Default::default() };
    let response: GetCaseBirthdateResponse =
        app.call(&format!("{MODERATION}/GetCaseBirthdate"), Some(by), &request).await?;
    Ok(response.changes)
}

/// Kinds of the notices to `user`, none of which holds a date.
async fn notices(app: &TestApp, user: &TestUser, dates: &[String]) -> Vec<String> {
    let events = app.events("notify.requested").await;
    let theirs: Vec<_> = events.into_iter().filter(|event| event.data["user_id"] == user.id.to_string()).collect();
    for notice in &theirs {
        assert!(dates.iter().all(|date| !notice.data.to_string().contains(date)), "{}", notice.data);
    }
    theirs.iter().map(|event| event.data["kind"].as_str().unwrap().to_string()).collect()
}

#[tokio::test]
async fn a_request_becomes_one_case_and_accepting_it_puts_the_date_on_record() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let user = app.user("user").await;
    let event = ask(&app, &admin, &user, 15).await;
    admin.handle_event(event.clone()).await.unwrap();
    let case = open_case_of(&app, &moderator, &user).await;
    assert_eq!(case.id, event.id.to_string());
    assert_eq!(case.subject.r#type, SubjectType::SUBJECT_TYPE_BIRTHDATE_REQUEST);
    assert!(case.automatic);
    let shown = serde_json::to_string(&get_case(&app, &moderator, &case.id).await).unwrap();
    assert!(!shown.contains(&aged(15)) && !shown.contains("2000-01-01"), "{shown}");

    let resolved = resolve(&app, &moderator, resolution(&case, CHANGE, "")).await.unwrap();
    assert_ne!(resolved.moderation_case.status, CaseStatus::CASE_STATUS_OPEN);
    assert_eq!(age::band(&app.core, user.id).await.unwrap(), AgeBand::Child13To15);
    assert_eq!(notices(&app, &user, &[aged(15)]).await, ["system.birthdate_changed"]);
    let audit = audit_by(&app, &boss, moderator.id).await;
    let entry = audit.iter().find(|entry| entry.action == "user.birthdate_changed").unwrap();
    assert!(!entry.before_json.contains("birthdate") && !entry.after_json.contains(&aged(15)), "{entry:?}");

    // It is decided; the event once more opens nothing, and nor does a moderator.
    admin.handle_event(event).await.unwrap();
    let request = ReopenCaseRequest { case_id: case.id.clone(), ..Default::default() };
    let refused = app
        .call::<_, ReopenCaseResponse>(&format!("{MODERATION}/ReopenCase"), Some(&moderator), &request)
        .await
        .unwrap_err();
    assert_eq!(refused.reason, "ACTION_NOT_APPLICABLE");
}

#[tokio::test]
async fn every_other_decision_leaves_the_date_and_lifts_what_applied_meanwhile() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let user = app.user("user").await;
    ask(&app, &admin, &user, 15).await;
    assert!(age::is_minor(&app.core, user.id).await.unwrap());
    let case = open_case_of(&app, &moderator, &user).await;
    let takedown = ResolveCaseRequest { remove_content: true, ..resolution(&case, WARN, "x") };
    assert_eq!(resolve(&app, &moderator, takedown).await.unwrap_err().reason, "ACTION_NOT_APPLICABLE");
    assert!(age::is_minor(&app.core, user.id).await.unwrap(), "nothing is decided by a refused call");

    resolve(&app, &moderator, resolution(&case, DISMISS, "確認できませんでした")).await.unwrap();
    assert_eq!(age::band(&app.core, user.id).await.unwrap(), AgeBand::Adult);
    assert_eq!(notices(&app, &user, &[aged(15), "2000-01-01".into()]).await, ["system.birthdate_kept"]);
    let told = notifications_for(&app, user.id).await;
    assert!(serde_json::to_string(&told[0]).unwrap().contains("確認できませんでした"), "why, in the moderator's words");
}

/// CHANGE_BIRTHDATE is for a request and nothing else.
#[tokio::test]
async fn a_case_about_something_else_changes_no_birthdate() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let (reporter, user) = (app.user("reporter").await, app.user("user").await);
    let case = open_case(&app, &admin, &moderator, &reporter, &user).await;
    let refused = resolve(&app, &moderator, resolution(&case, CHANGE, "")).await.unwrap_err();
    assert_eq!(refused.reason, "ACTION_NOT_APPLICABLE");
    assert_eq!(record(&app, &moderator, &case.id).await.unwrap_err().reason, "NOT_AN_ACCOUNT");
}

#[tokio::test]
async fn nobody_decides_their_own_and_only_admins_that_of_staff() {
    let (app, admin) = start().await;
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let colleague = app.user_with_roles("colleague", &["moderator"]).await;
    ask(&app, &admin, &colleague, 17).await;
    let case = open_case_of(&app, &moderator, &colleague).await;
    for (by, reason) in [(&colleague, "CONFLICT_OF_INTEREST"), (&moderator, "TARGET_IS_STAFF")] {
        for action in [CHANGE, DISMISS] {
            assert_eq!(resolve(&app, by, resolution(&case, action, "")).await.unwrap_err().reason, reason);
        }
    }
    assert_eq!(record(&app, &colleague, &case.id).await.unwrap_err().reason, "CONFLICT_OF_INTEREST");
    resolve(&app, &boss, resolution(&case, CHANGE, "")).await.unwrap();
    assert_eq!(age::band(&app.core, colleague.id).await.unwrap(), AgeBand::Teen16To17);
}

/// The dates are read for an open case about the person, and that they were read is on record.
#[tokio::test]
async fn the_record_is_read_for_an_open_case_about_the_person() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let (user, reporter) = (app.user("user").await, app.user("reporter").await);
    ask(&app, &admin, &user, 15).await;
    let case = open_case_of(&app, &moderator, &user).await;
    assert_role_gated(&app, &format!("{MODERATION}/GetCaseBirthdate"), &[&user]).await;

    let changes = record(&app, &moderator, &case.id).await.unwrap();
    assert_eq!(changes.len(), 1);
    assert_eq!((changes[0].previous.as_str(), changes[0].birthdate.clone()), ("2000-01-01", aged(15)));
    assert_eq!(changes[0].state, BirthdateChangeState::BIRTHDATE_CHANGE_STATE_WAITING);
    assert_eq!(changes[0].reason, "登録のときにまちがえた");
    let viewed = async || {
        let audit = audit_by(&app, &boss, moderator.id).await;
        audit.iter().filter(|entry| entry.action == "case.birthdate_viewed").count()
    };
    assert_eq!(viewed().await, 1);
    resolve(&app, &moderator, resolution(&case, DISMISS, "")).await.unwrap();
    assert_eq!(record(&app, &moderator, &case.id).await.unwrap_err().reason, "CASE_CLOSED");

    // A report about the account opens it too, but not to who reported.
    let subject = (SubjectType::SUBJECT_TYPE_USER, user.id);
    for by in [reporter.id, boss.id] {
        admin.handle_event(report_event(by, subject, user.id, "OTHER", "年齢がちがう")).await.unwrap();
    }
    let about = case_of_owner(&app, &moderator, user.id).await;
    let about = about.iter().find(|case| case.subject.r#type == SubjectType::SUBJECT_TYPE_USER).unwrap();
    let changes = record(&app, &moderator, &about.id).await.unwrap();
    assert_eq!(changes[0].state, BirthdateChangeState::BIRTHDATE_CHANGE_STATE_REFUSED);
    assert_eq!(changes[0].decided_by.id, moderator.id.to_string());
    assert_eq!(viewed().await, 2);
    assert_eq!(record(&app, &boss, &about.id).await.unwrap_err().reason, "CONFLICT_OF_INTEREST");
}

/// A request that waits no more when its event arrives, and one of an erased account, leave nothing to decide.
#[tokio::test]
async fn a_late_event_opens_no_case() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let user = app.user("user").await;
    let event = Event {
        id: Uuid::now_v7(),
        topic: "identity.birthdate.asked".into(),
        actor_id: Some(user.id),
        occurred_at: Utc::now(),
        data: serde_json::json!({ "request_id": Uuid::now_v7(), "user_id": user.id }),
    };
    admin.handle_event(event).await.unwrap();
    assert!(case_of_owner(&app, &moderator, user.id).await.is_empty());
}
