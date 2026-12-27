//! Looks of staff at one person: every read that is one leaves its entry in
//! the audit log, once an hour, and a refused one leaves none. The reads of
//! other domains are tested there, up to what they tell the log.
use std::collections::HashMap;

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
    sqlx::query_as("SELECT action, target_type || ':' || target_id, target_user_id FROM admin_audit_log WHERE actor_id = $1 ORDER BY created_at")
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
        Read {
            procedure: "tokuly.admin.v1.UserAdminService/PreviewUserBirthdate",
            request: json!({ "userId": person.id, "birthdate": "2001-02-03" }),
            action: "user.viewed",
            target: user.clone(),
        },
        of_user("tokuly.admin.v1.AccessBlockService/ListSuspendedUserAddresses", "userId", "user.addresses_viewed"),
        of_user("tokuly.admin.v1.SystemService/ListAuditLog", "targetUserId", "user.audit_viewed"),
        Read {
            procedure: "tokuly.admin.v1.SystemService/ListAuditLog",
            request: json!({ "targetType": "user", "targetId": person.id }),
            action: "user.audit_viewed",
            target: user.clone(),
        },
        Read {
            procedure: "tokuly.admin.v1.UserAdminService/SearchUsers",
            request: json!({ "query": format!("{}@test.tokuly.localhost", person.handle) }),
            action: "user.found_by_mail",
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

/// What another domain records when the site role opens something in a call of `staff`'s.
async fn record(app: &TestApp, staff: &TestUser, look: Look) -> tokuly_core::AppResult<()> {
    app.site_role(staff).open(look).await.map(|opened| assert!(opened.is_some()))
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

/// The calls each entry of `staff` stands for, oldest entry first.
async fn calls(app: &TestApp, staff: &TestUser) -> Vec<i32> {
    sqlx::query_scalar("SELECT times FROM admin_audit_log WHERE actor_id = $1 ORDER BY created_at, look_hour")
        .bind(staff.id)
        .fetch_all(&app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn one_look_is_one_entry_an_hour_that_counts_its_calls() {
    let (app, _admin) = start().await;
    let (staff, colleague) =
        (app.user_with_roles("staff", &["moderator"]).await, app.user_with_roles("colleague", &["moderator"]).await);
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let (person, other) = (app.user("person").await, app.user("other").await);
    let at = |person: &TestUser| Look::at_person(LookKind::Wallet, person.id);

    // A screen that asks for several things at once, and its next page: none of the calls is lost.
    // The hour may turn while they come.
    let at_once = (0..8).map(|_| record(&app, &staff, at(&person)));
    for recorded in futures::future::join_all(at_once).await {
        recorded.unwrap();
    }
    record(&app, &staff, at(&person)).await.unwrap();
    let counted = calls(&app, &staff).await;
    assert_eq!(counted.iter().sum::<i32>(), 9);
    assert!(counted.len() <= 2, "{counted:?}");

    // The log says how often, and when first and last.
    let entry = audit_by(&app, &boss, staff.id).await.remove(0);
    if counted.len() == 1 {
        assert_eq!(entry.times, 9);
        let (first, last) = (entry.created_at.as_option().unwrap(), entry.last_at.as_option().expect("the last"));
        assert!((first.seconds, first.nanos) < (last.seconds, last.nanos), "{first:?} {last:?}");
    }

    // Another person, another kind and another staff member are other looks.
    record(&app, &staff, at(&other)).await.unwrap();
    record(&app, &staff, Look::at_person(LookKind::User, person.id)).await.unwrap();
    record(&app, &colleague, at(&person)).await.unwrap();
    assert_eq!(calls(&app, &staff).await.len(), counted.len() + 2);
    assert_eq!(calls(&app, &colleague).await, [1]);
    let once = audit_by(&app, &boss, colleague.id).await.remove(0);
    assert!(once.times == 1 && once.last_at.is_unset());

    // In another hour it is another one.
    sqlx::query("UPDATE admin_audit_log SET look_hour = look_hour - interval '2 hours' WHERE actor_id = $1")
        .bind(colleague.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    record(&app, &colleague, at(&person)).await.unwrap();
    assert_eq!(calls(&app, &colleague).await, [1, 1]);
}

#[tokio::test]
async fn a_look_from_another_address_is_an_entry_of_its_own() {
    let (mut app, _admin) = start().await;
    let staff = app.user_with_roles("staff", &["moderator"]).await;
    let person = app.user("person").await;
    let request = json!({ "userId": person.id });
    for ip in ["198.51.100.7", "203.0.113.8"] {
        app.ip = ip.parse().unwrap();
        app.call::<_, Value>("tokuly.admin.v1.UserAdminService/GetUser", Some(&staff), &request).await.unwrap();
    }
    let from: Vec<String> = sqlx::query_scalar("SELECT ip FROM admin_audit_log WHERE actor_id = $1 ORDER BY id")
        .bind(staff.id)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert_eq!(from, ["198.51.100.7", "203.0.113.8"]);
}

/// The entries lose whom they were about, and are then alike.
#[tokio::test]
async fn people_seen_in_the_same_hour_can_all_be_erased() {
    let (app, admin) = start().await;
    let staff = app.user_with_roles("staff", &["moderator"]).await;
    for name in ["one", "two"] {
        let person = app.user(name).await;
        record(&app, &staff, Look::at_person(LookKind::User, person.id)).await.unwrap();
        let erased = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": person.id }),
        };
        admin.handle_event(erased).await.unwrap();
    }
    let gone = ("user.viewed".to_owned(), "user:".to_owned(), None);
    assert_eq!(on_record(&app, &staff).await, [gone.clone(), gone]);
}

#[tokio::test]
async fn a_list_shows_nothing_that_is_a_look_and_a_mail_address_names_its_owner_on_record() {
    let (app, _admin) = start().await;
    let staff = app.user_with_roles("staff", &["moderator"]).await;
    let person = app.user("person").await;
    let mail = format!("{}@test.tokuly.localhost", person.handle);
    let search = async |query: &str| -> Value {
        let request = json!({ "query": query });
        app.call("tokuly.admin.v1.UserAdminService/SearchUsers", Some(&staff), &request).await.unwrap()
    };
    let listed = search(&person.handle).await;
    let row = listed["users"][0].as_object().unwrap();
    for private in ["email", "emailVerified", "birthdate", "lastActiveAt", "activeSessionCount", "locale"] {
        assert!(!row.contains_key(private), "{private}: {row:?}");
    }
    assert!(on_record(&app, &staff).await.is_empty());

    assert_eq!(search(&mail).await["users"][0]["user"]["id"], json!(person.id.to_string()));
    assert!(search("nobody-has-this@test.tokuly.localhost").await["users"].is_null());
    let found = ("user.found_by_mail".to_owned(), format!("user:{}", person.id), Some(person.id));
    assert_eq!(on_record(&app, &staff).await, [found]);
}

#[tokio::test]
async fn a_hidden_person_is_kept_and_named_to_nobody() {
    let (app, _admin) = start().await;
    let (staff, boss) =
        (app.user_with_roles("staff", &["moderator"]).await, app.user_with_roles("boss", &["admin"]).await);
    let sender = app.user("sender").await;
    let question = Uuid::now_v7();
    let look = Look::at(LookKind::AskSender, "question", question, Some(sender.id)).hiding(None);
    record(&app, &staff, look).await.unwrap();
    assert_eq!(on_record(&app, &staff).await[0].2, Some(sender.id));

    let entry = audit_by(&app, &boss, staff.id).await.remove(0);
    assert_eq!((entry.action.as_str(), entry.target_id), ("ask.sender_revealed", question.to_string()));
    assert!(entry.target_withheld && entry.target_user.is_unset());
    // The same thing, looked at when it named somebody: neither is counted in the other's entry, whichever was first.
    let named = Look::at(LookKind::AskSender, "question", question, Some(boss.id));
    for look in [named.clone(), named.clone().hiding(None), named] {
        record(&app, &staff, look).await.unwrap();
    }
    let hidden: Vec<(bool, i64)> = sqlx::query_as(
        "SELECT target_hidden, sum(times) FROM admin_audit_log WHERE actor_id = $1 GROUP BY 1 ORDER BY 1",
    )
    .bind(staff.id)
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    assert_eq!(hidden, [(false, 2), (true, 2)]);
    // Nor does the log of the sender's account have it.
    let request = json!({ "targetUserId": sender.id });
    let log: Value = app.call("tokuly.admin.v1.SystemService/ListAuditLog", Some(&boss), &request).await.unwrap();
    assert!(!log.to_string().contains("ask.sender_revealed"), "{log}");
}

/// The community domain's part, which the server hands in.
struct Named(Uuid);

#[async_trait::async_trait]
impl tokuly_admin::CommunityNames for Named {
    async fn names(&self, ids: &[Uuid]) -> tokuly_core::AppResult<HashMap<Uuid, String>> {
        Ok(ids.iter().filter(|id| **id == self.0).map(|id| (*id, "ひみつの部屋".to_owned())).collect())
    }
}

#[tokio::test]
async fn looks_at_a_community_fold_like_others_and_the_log_names_it() {
    let (app, admin) = start().await;
    let staff = app.user_with_roles("staff", &["moderator"]).await;
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let (community, gone) = (Uuid::now_v7(), Uuid::now_v7());
    admin.set_community_names(std::sync::Arc::new(Named(community)));
    for _ in 0..3 {
        record(&app, &staff, Look::at_community(LookKind::Community, community)).await.unwrap();
    }
    // Members and hidden posts are kinds of their own, and so is another community.
    record(&app, &staff, Look::at_community(LookKind::CommunityMembers, community)).await.unwrap();
    record(&app, &staff, Look::at_community(LookKind::CommunityHidden, community)).await.unwrap();
    record(&app, &staff, Look::at_community(LookKind::Community, gone)).await.unwrap();

    let entries = audit_by(&app, &boss, staff.id).await;
    let times = |action: &str, target: Uuid| -> i32 {
        let of =
            |entry: &&tokuly_proto::admin::AuditEntry| entry.action == action && entry.target_id == target.to_string();
        entries.iter().filter(of).map(|entry| entry.times).sum()
    };
    assert_eq!(times("community.viewed", community), 3);
    // The hour may turn while they come.
    assert!((4..=5).contains(&entries.len()), "{entries:?}");
    for (action, target) in
        [("community.members_viewed", community), ("community.hidden_viewed", community), ("community.viewed", gone)]
    {
        assert_eq!(times(action, target), 1, "{action}");
    }
    for entry in &entries {
        let name = if entry.target_id == gone.to_string() { "" } else { "ひみつの部屋" };
        assert_eq!((entry.target_type.as_str(), entry.target_name.as_str()), ("community", name));
        assert!(entry.target_user.is_unset() && !entry.target_withheld);
    }
    // Moderators do not read the log.
    let log = app.call::<_, Value>("tokuly.admin.v1.SystemService/ListAuditLog", Some(&staff), &json!({})).await;
    assert_eq!(log.unwrap_err().reason, "FORBIDDEN");
}

/// The log does not take back the ID the erasure took out of it: it says that an erased account's page was opened, for
/// each time, and not whose it was.
#[tokio::test]
async fn the_page_of_an_erased_account_is_on_record_without_its_id() {
    let (app, _admin) = start().await;
    let staff = app.user_with_roles("staff", &["admin"]).await;
    let mut erased = Vec::new();
    for name in ["one", "two"] {
        let person = app.user(name).await.id;
        sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
            .bind(person)
            .execute(&app.core.db)
            .await
            .unwrap();
        let of_user = json!({ "userId": person });
        app.call::<_, Value>("tokuly.admin.v1.UserAdminService/GetUser", Some(&staff), &of_user).await.unwrap();
        let of_owner = json!({ "ownerId": person });
        app.call::<_, Value>("tokuly.admin.v1.ModerationService/ListCases", Some(&staff), &of_owner).await.unwrap();
        erased.push(person.to_string());
    }
    let look = |action: &str| (action.to_owned(), "user:".to_owned(), None);
    let mut seen = on_record(&app, &staff).await;
    seen.sort();
    let cases = look("user.cases_viewed");
    assert_eq!(seen, [cases.clone(), cases, look("user.viewed"), look("user.viewed")]);
    let entries: Vec<String> =
        sqlx::query_scalar("SELECT to_jsonb(l)::text FROM admin_audit_log l WHERE actor_id = $1")
            .bind(staff.id)
            .fetch_all(&app.core.db)
            .await
            .unwrap();
    assert!(entries.iter().all(|entry| erased.iter().all(|id| !entry.contains(id))), "{entries:?}");
}
