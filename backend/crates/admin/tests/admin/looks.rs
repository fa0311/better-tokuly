//! Looks of staff at one person: every read that is one leaves its entry in
//! the audit log, once an hour, and a refused one leaves none. The reads of
//! other domains are tested there, up to what they tell the log.
use serde_json::{Value, json};
use tokuly_core::{
    api_access::{Caller, caller_for, classified},
    staff_looks::{Look, LookKind},
};
use tokuly_proto::common::SubjectType;
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::common::*;

/// What is on record of `staff`, oldest first: action, target, person.
async fn on_record(app: &TestApp, staff: &TestUser) -> Vec<(String, String, Option<Uuid>)> {
    sqlx::query_as("SELECT action, target_type || ':' || target_id, target_user_id FROM admin_audit_log WHERE actor_id = $1 ORDER BY id")
        .bind(staff.id)
        .fetch_all(&app.core.db)
        .await
        .unwrap()
}

/// The reads of the admin domain that are looks, each with a request that
/// is one at `person` and the entry it leaves.
struct Read {
    procedure: &'static str,
    request: Value,
    action: &'static str,
    target: String,
}

async fn reads(app: &TestApp, admin: &tokuly_admin::Admin, person: &TestUser) -> Vec<Read> {
    let (deciding, reporter) = (app.user_with_roles("deciding", &["moderator"]).await, app.user("rep").await);
    let decision = warn_user(app, &deciding, person).await;
    appeal(app, person, &decision).await.unwrap();
    let appeal = appeal_id(app, &decision).await;
    suspend_user(app, &deciding, person, 86_400).await;
    let about_account = (SubjectType::SUBJECT_TYPE_USER, person.id);
    admin.handle_event(report_event(reporter.id, about_account, person.id, "SPAM", "ひどい")).await.unwrap();
    let case = case_of_owner(app, &deciding, person.id).await.remove(0).id;
    let user = format!("user:{}", person.id);
    let of_case = |procedure, action| Read {
        procedure,
        request: json!({ "caseId": case }),
        action,
        target: format!("case:{case}"),
    };
    let of_user = |procedure, field: &str, action| Read {
        procedure,
        request: json!({ field: person.id }),
        action,
        target: user.clone(),
    };
    vec![
        of_case("tokuly.admin.v1.ModerationService/GetCase", "case.viewed"),
        of_case("tokuly.admin.v1.ModerationService/ListCaseReports", "case.viewed"),
        of_case("tokuly.admin.v1.ModerationService/ListModerationActions", "case.viewed"),
        of_case("tokuly.admin.v1.ModerationService/GetReportedProfile", "case.profile_viewed"),
        of_case("tokuly.admin.v1.ModerationService/GetCaseBirthdate", "case.birthdate_viewed"),
        of_user("tokuly.admin.v1.ModerationService/ListCases", "ownerId", "user.cases_viewed"),
        of_user("tokuly.admin.v1.ModerationService/ListModerationActions", "userId", "user.actions_viewed"),
        of_user("tokuly.admin.v1.UserAdminService/GetUser", "userId", "user.viewed"),
        of_user("tokuly.admin.v1.AccessBlockService/ListSuspendedUserAddresses", "userId", "user.addresses_viewed"),
        of_user("tokuly.admin.v1.SystemService/ListAuditLog", "targetUserId", "user.audit_viewed"),
        Read {
            procedure: "tokuly.admin.v1.SystemService/ListAuditLog",
            request: json!({ "targetType": "user", "targetId": person.id }),
            action: "user.audit_viewed",
            target: user.clone(),
        },
        Read {
            procedure: "tokuly.admin.v1.AppealService/GetAppeal",
            request: json!({ "appealId": appeal }),
            action: "appeal.viewed",
            target: format!("appeal:{appeal}"),
        },
    ]
}

#[tokio::test]
async fn every_read_that_is_a_look_is_on_record_once_and_a_refused_one_is_not() {
    let (app, admin) = start().await;
    let person = app.user("person").await;
    let outsider = app.user("outsider").await;
    let reads = reads(&app, &admin, &person).await;

    // The table of the API says which reads are looks, and this test has them all.
    let tested: Vec<&str> = reads.iter().map(|read| read.procedure).collect();
    for (path, _) in classified() {
        let is_look = caller_for(&path) == Some(Caller::StaffLook);
        let path = path.trim_start_matches('/');
        // An upload of a case needs one: `an_upload_that_screening_holds_is_worked_like_any_case`.
        if path.starts_with("tokuly.admin.") && is_look && !path.ends_with("/ViewCaseUpload") {
            assert!(tested.contains(&path), "{path} is a look: say here which entry it leaves");
        }
    }

    for read in &reads {
        // Somebody of their own each time, so that every entry is this call's.
        let staff = app.user_with_roles("staff", &["admin"]).await;
        for _ in 0..2 {
            app.call::<_, Value>(read.procedure, Some(&staff), &read.request).await.unwrap();
        }
        let expected = (read.action.to_owned(), read.target.clone(), Some(person.id));
        assert_eq!(on_record(&app, &staff).await, [expected], "{}", read.procedure);
        // Who, whose, what and when; nothing of what was seen.
        let (before, after, reason, ip): (Option<Value>, Option<Value>, String, String) =
            sqlx::query_as("SELECT before, after, reason, ip FROM admin_audit_log WHERE actor_id = $1")
                .bind(staff.id)
                .fetch_one(&app.core.db)
                .await
                .unwrap();
        assert!(before.is_none() && after.is_none() && reason.is_empty() && !ip.is_empty(), "{}", read.procedure);

        let refused = app.call::<_, Value>(read.procedure, Some(&outsider), &read.request).await.unwrap_err();
        assert_eq!(refused.reason, "FORBIDDEN", "{}", read.procedure);
    }
    assert!(on_record(&app, &outsider).await.is_empty());
}

#[tokio::test]
async fn lists_of_many_and_what_is_not_there_are_no_looks() {
    let (app, _admin) = start().await;
    let staff = app.user_with_roles("staff", &["admin"]).await;
    let nobody = Uuid::now_v7();
    for (procedure, request) in [
        ("tokuly.admin.v1.ModerationService/ListCases", json!({})),
        ("tokuly.admin.v1.ModerationService/ListModerationActions", json!({})),
        ("tokuly.admin.v1.SystemService/ListAuditLog", json!({})),
        ("tokuly.admin.v1.SystemService/ListAuditLog", json!({ "actorId": staff.id })),
        ("tokuly.admin.v1.UserAdminService/SearchUsers", json!({ "query": "staff" })),
    ] {
        app.call::<_, Value>(procedure, Some(&staff), &request).await.unwrap();
    }
    for (procedure, request) in [
        ("tokuly.admin.v1.ModerationService/GetCase", json!({ "caseId": nobody })),
        ("tokuly.admin.v1.UserAdminService/GetUser", json!({ "userId": nobody })),
    ] {
        app.call::<_, Value>(procedure, Some(&staff), &request).await.unwrap_err();
    }
    assert!(on_record(&app, &staff).await.is_empty());
}

#[tokio::test]
async fn one_look_is_one_entry_until_the_hour_is_over() {
    let (app, _admin) = start().await;
    let (staff, colleague) =
        (app.user_with_roles("staff", &["moderator"]).await, app.user_with_roles("colleague", &["moderator"]).await);
    let (person, other) = (app.user("person").await, app.user("other").await);
    let looks = &app.core.staff_looks;
    let at = |person: &TestUser| Look::at_person(LookKind::Wallet, person.id);

    // A screen that asks for several things at once, and its next pages.
    let at_once = (0..8).map(|_| looks.record_for(staff.id, at(&person)));
    for recorded in futures::future::join_all(at_once).await {
        recorded.unwrap();
    }
    looks.record_for(staff.id, at(&person)).await.unwrap();
    assert_eq!(on_record(&app, &staff).await.len(), 1);

    // Another person, another kind and another staff member are other looks.
    looks.record_for(staff.id, at(&other)).await.unwrap();
    looks.record_for(staff.id, Look::at_person(LookKind::User, person.id)).await.unwrap();
    looks.record_for(colleague.id, at(&person)).await.unwrap();
    assert_eq!((on_record(&app, &staff).await.len(), on_record(&app, &colleague).await.len()), (3, 1));

    // Within the hour it stays the same look, after it is a new one. The ID says when.
    for (ago, entries) in [("59 minutes", 1), ("61 minutes", 2)] {
        sqlx::query("UPDATE admin_audit_log SET id = uuidv7(-($2::text::interval)) WHERE actor_id = $1")
            .bind(colleague.id)
            .bind(ago)
            .execute(&app.core.db)
            .await
            .unwrap();
        looks.record_for(colleague.id, at(&person)).await.unwrap();
        assert_eq!(on_record(&app, &colleague).await.len(), entries, "{ago}");
    }
}

#[tokio::test]
async fn a_hidden_person_is_kept_and_named_to_nobody() {
    let (app, _admin) = start().await;
    let (staff, boss) =
        (app.user_with_roles("staff", &["moderator"]).await, app.user_with_roles("boss", &["admin"]).await);
    let sender = app.user("sender").await;
    let question = Uuid::now_v7();
    let look = Look::at(LookKind::AskSender, "question", question, Some(sender.id)).hiding(None);
    app.core.staff_looks.record_for(staff.id, look).await.unwrap();
    assert_eq!(on_record(&app, &staff).await[0].2, Some(sender.id));

    let entry = audit_by(&app, &boss, staff.id).await.remove(0);
    assert_eq!((entry.action.as_str(), entry.target_id), ("ask.sender_revealed", question.to_string()));
    assert!(entry.target_withheld && entry.target_user.is_unset());
    // Nor does the log of the sender's account have it.
    let request = json!({ "targetUserId": sender.id });
    let log: Value = app.call("tokuly.admin.v1.SystemService/ListAuditLog", Some(&boss), &request).await.unwrap();
    assert!(!log.to_string().contains("ask.sender_revealed"), "{log}");
}
