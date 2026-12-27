//! Appeals: who may send one and when, who answers, and what each answer gives
//! back.
use chrono::Utc;
use serde_json::json;
use tokuly_admin::Admin;
use tokuly_core::{
    events::Event,
    takedown::{self, Kept, Restored},
};
use tokuly_proto::{admin::*, common::SubjectType};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::common::*;

const UPHELD: AppealOutcome = AppealOutcome::APPEAL_OUTCOME_UPHELD;
const REVERSED: AppealOutcome = AppealOutcome::APPEAL_OUTCOME_REVERSED;
const CHANGED: AppealOutcome = AppealOutcome::APPEAL_OUTCOME_CHANGED;
const REMOVE: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT;
const WARN: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_WARN;
const SUSPEND: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND;
const HOLD: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_HOLD;
const SHOWN_AGAIN: ContentReturn = ContentReturn::CONTENT_RETURN_SHOWN_AGAIN;
const WAITS: ContentReturn = ContentReturn::CONTENT_RETURN_WAITS;
const NEVER: ContentReturn = ContentReturn::CONTENT_RETURN_NEVER;
const DAY: i64 = 86_400;

struct Scene {
    app: TestApp,
    admin: Admin,
    /// Decides.
    first: TestUser,
    /// Answers.
    second: TestUser,
    user: TestUser,
}

async fn scene() -> Scene {
    let (app, admin) = start().await;
    let first = app.user_with_roles("first", &["moderator"]).await;
    let second = app.user_with_roles("second", &["moderator"]).await;
    let user = app.user("user").await;
    Scene { app, admin, first, second, user }
}

impl Scene {
    /// Appeals against the decision and returns the appeal's ID.
    async fn appealed(&self, decision_id: &str) -> String {
        appeal(&self.app, &self.user, decision_id).await.unwrap();
        appeal_id(&self.app, decision_id).await
    }

    async fn answered(&self, decision_id: &str, outcome: AppealOutcome) -> Appeal {
        let id = self.appealed(decision_id).await;
        answer_appeal(&self.app, &self.second, &answer(&id, outcome)).await.unwrap()
    }

    /// A note of the user's in a table of this test's own, which the notes
    /// domain would have registered.
    async fn note(&self) -> Uuid {
        self.app.core.takedowns.register(&[Kept::content("fake", "test_appeal_notes", NOTE)]);
        let mut tx = self.app.core.db.begin().await.unwrap();
        sqlx::query("SELECT pg_advisory_xact_lock(4242)").execute(&mut *tx).await.unwrap();
        sqlx::query("CREATE TABLE IF NOT EXISTS test_appeal_notes (id uuid PRIMARY KEY, user_id uuid, body text)")
            .execute(&mut *tx)
            .await
            .unwrap();
        tx.commit().await.unwrap();
        let id = Uuid::now_v7();
        sqlx::query("INSERT INTO test_appeal_notes VALUES ($1, $2, '今日のランチ')")
            .bind(id)
            .bind(self.user.id)
            .execute(&self.app.core.db)
            .await
            .unwrap();
        id
    }

    /// Takes the note down through a report, and deletes it as its domain does.
    async fn note_removed(&self, note: Uuid) -> String {
        let reporter = self.app.user("reporter").await;
        self.admin.handle_event(report_event(reporter.id, (NOTE, note), self.user.id, "SPAM", "")).await.unwrap();
        let case = case_of_owner(&self.app, &self.first, self.user.id).await.remove(0);
        let resolved = resolve(&self.app, &self.first, resolution(&case, REMOVE, "規約違反")).await.unwrap();
        sqlx::query("DELETE FROM test_appeal_notes WHERE id = $1").bind(note).execute(&self.app.core.db).await.unwrap();
        resolved.actions[0].id.clone()
    }

    async fn told(&self) -> Vec<String> {
        notifications_for(&self.app, self.user.id).await.into_iter().map(|n| n.kind).collect()
    }

    async fn record(&self) -> UserModerationSummary {
        let request = GetUserRequest { user_id: self.user.id.to_string(), ..Default::default() };
        let response: GetUserResponse =
            self.app.call(&format!("{USERS}/GetUser"), Some(&self.second), &request).await.unwrap();
        response.moderation.unwrap()
    }

    /// When the suspension in force ends; `None` when the account is free.
    async fn suspended_until(&self) -> Option<Option<chrono::DateTime<Utc>>> {
        assert_eq!(
            is_banned(&self.app, self.user.id).await,
            sqlx::query_scalar::<_, bool>(
                "SELECT EXISTS(SELECT 1 FROM user_suspensions WHERE user_id = $1 AND ended_at IS NULL)"
            )
            .bind(self.user.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap(),
            "the lock and the suspension agree"
        );
        sqlx::query_scalar("SELECT expires_at FROM user_suspensions WHERE user_id = $1 AND ended_at IS NULL")
            .bind(self.user.id)
            .fetch_optional(&self.app.core.db)
            .await
            .unwrap()
    }
}

async fn ended(app: &TestApp, topic: &str, decision_id: &str) -> usize {
    let events = app.events(topic).await;
    events.iter().filter(|e| e.data::<Restored>().unwrap().action_id.to_string() == decision_id).count()
}

#[tokio::test]
async fn an_appeal_is_sent_once_in_time_and_only_by_the_person_it_is_about() {
    let s = scene().await;
    let warning = warn_user(&s.app, &s.first, &s.user).await;
    // The notice leads to the decision.
    let notice = notifications_for(&s.app, s.user.id).await.remove(0);
    assert_eq!(notice.path, format!("/decisions/{warning}"));
    let seen = decision(&s.app, &s.user, &warning).await;
    assert_eq!((seen.kind.as_known(), seen.reason.as_str()), (Some(WARN), "スパム行為"));
    assert!(seen.can_appeal && seen.appeal.is_unset());
    let told = serde_json::to_string(&seen).unwrap();
    assert!(!told.contains(&s.first.id.to_string()), "never who decided: {told}");

    // Somebody else's, a moderator's included, does not even exist.
    let other = s.app.user("other").await;
    for stranger in [&other, &s.first] {
        assert_eq!(appeal(&s.app, stranger, &warning).await.unwrap_err().reason, "DECISION_NOT_FOUND");
    }
    let anonymous = s
        .app
        .call::<_, serde_json::Value>(&format!("{DECISIONS}/ListMyDecisions"), None, &json!({}))
        .await
        .unwrap_err();
    assert_eq!(anonymous.reason, "SIGN_IN_REQUIRED");
    for text in ["  ".to_owned(), "あ".repeat(2001)] {
        let request = AppealDecisionRequest { decision_id: warning.clone(), text, ..Default::default() };
        let refused = s
            .app
            .call::<_, AppealDecisionResponse>(&format!("{DECISIONS}/AppealDecision"), Some(&s.user), &request)
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "APPEAL_TEXT_INVALID");
    }

    // Two taps at once are one appeal.
    let (one, two) = tokio::join!(appeal(&s.app, &s.user, &warning), appeal(&s.app, &s.user, &warning));
    assert_eq!(usize::from(one.is_ok()) + usize::from(two.is_ok()), 1);
    assert_eq!(one.err().or(two.err()).unwrap().reason, "APPEAL_ALREADY_SENT");
    let seen = decision(&s.app, &s.user, &warning).await;
    assert!(!seen.can_appeal);
    assert_eq!(seen.appeal.state, AppealState::APPEAL_STATE_SENT);
    assert_eq!(seen.appeal.text, "誤解だと思います");

    let late = warn_user(&s.app, &s.first, &s.user).await;
    sqlx::query("UPDATE moderation_actions SET created_at = now() - interval '31 days' WHERE id = $1::uuid")
        .bind(&late)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    assert!(!decision(&s.app, &s.user, &late).await.can_appeal);
    assert_eq!(appeal(&s.app, &s.user, &late).await.unwrap_err().reason, "APPEAL_TOO_LATE");
    assert_eq!(decisions(&s.app, &s.user).await.len(), 2);
}

#[tokio::test]
async fn an_account_appeals_only_so_often_a_day() {
    let s = scene().await;
    for _ in 0..10 {
        let warning = warn_user(&s.app, &s.first, &s.user).await;
        appeal(&s.app, &s.user, &warning).await.unwrap();
    }
    let warning = warn_user(&s.app, &s.first, &s.user).await;
    assert_eq!(appeal(&s.app, &s.user, &warning).await.unwrap_err().reason, "RATE_LIMITED");
}

#[tokio::test]
async fn another_moderator_answers_and_the_person_sees_how_it_goes() {
    let s = scene().await;
    for rpc in ["ListAppeals", "GetAppeal", "TakeAppeal", "AnswerAppeal"] {
        assert_role_gated(&s.app, &format!("{APPEALS}/{rpc}"), &[&s.user]).await;
    }
    let warning = warn_user(&s.app, &s.first, &s.user).await;
    let id = s.appealed(&warning).await;

    let own = get_appeal(&s.app, &s.first, &id).await;
    assert_eq!(own.block, AppealBlock::APPEAL_BLOCK_OTHER_MODERATOR_REQUIRED);
    let request = answer(&id, UPHELD);
    assert_eq!(answer_appeal(&s.app, &s.first, &request).await.unwrap_err().reason, "OTHER_MODERATOR_REQUIRED");

    let take = TakeAppealRequest { appeal_id: id.clone(), ..Default::default() };
    let take =
        |staff| s.app.call::<_, TakeAppealResponse>("tokuly.admin.v1.AppealService/TakeAppeal", Some(staff), &take);
    assert_eq!(take(&s.first).await.unwrap_err().reason, "OTHER_MODERATOR_REQUIRED");
    assert_eq!(take(&s.second).await.unwrap().appeal.taken_by.id, s.second.id.to_string());
    let seen = decision(&s.app, &s.user, &warning).await;
    assert_eq!(seen.appeal.state, AppealState::APPEAL_STATE_IN_REVIEW);

    // Listed without what was written, opened with it.
    let listed = appeal_in_list(&s.app, &s.second, &id).await.expect("listed");
    assert!(listed.text.is_empty() && listed.appellant.id == s.user.id.to_string());
    assert_eq!(get_appeal(&s.app, &s.second, &id).await.text, "誤解だと思います");

    assert!(answer_appeal(&s.app, &s.second, &request).await.is_ok());
    assert_eq!(answer_appeal(&s.app, &s.second, &request).await.unwrap_err().reason, "APPEAL_ALREADY_ANSWERED");
    assert_eq!(take(&s.second).await.unwrap_err().reason, "APPEAL_ALREADY_ANSWERED");
    let seen = decision(&s.app, &s.user, &warning).await;
    assert_eq!(seen.appeal.state, AppealState::APPEAL_STATE_ANSWERED);
    assert_eq!((seen.appeal.outcome.as_known(), seen.undone), (Some(UPHELD), false));
    assert_eq!(seen.appeal.answer, "もう一度確認しました");
    let told = serde_json::to_string(&seen).unwrap();
    assert!(!told.contains("社内メモ") && !told.contains(&s.second.id.to_string()), "{told}");
    assert_eq!(s.told().await, ["system.warning", "system.appeal_answered"]);
    assert_eq!(s.record().await.warnings, 1, "upheld, it still counts");
}

#[tokio::test]
async fn two_answers_at_once_are_one() {
    let s = scene().await;
    let third = s.app.user_with_roles("third", &["moderator"]).await;
    let ban = suspend_user(&s.app, &s.first, &s.user, 0).await;
    // (A suspended account appeals with its token; the row is the same.)
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, 'x') RETURNING id",
    )
    .bind(&ban)
    .bind(s.user.id)
    .fetch_one(&s.app.core.db)
    .await
    .unwrap();
    let id = id.to_string();
    let (up, back) = (answer(&id, UPHELD), answer(&id, REVERSED));
    let (one, two) = tokio::join!(answer_appeal(&s.app, &s.second, &up), answer_appeal(&s.app, &third, &back));
    let reversed = two.is_ok();
    assert_ne!(one.is_ok(), reversed, "exactly one of them wins");
    assert_eq!(one.err().or(two.err()).unwrap().reason, "APPEAL_ALREADY_ANSWERED");
    assert_eq!(is_banned(&s.app, s.user.id).await, !reversed, "and only what it says happened");
    let told = s.told().await;
    assert_eq!(told.iter().filter(|kind| *kind == "system.appeal_answered").count(), 1);
}

#[tokio::test]
async fn who_reported_it_neither_reads_nor_answers_the_appeal() {
    let s = scene().await;
    let note = Uuid::now_v7();
    s.admin.handle_event(report_event(s.second.id, (NOTE, note), s.user.id, "SPAM", "")).await.unwrap();
    let case = case_of_owner(&s.app, &s.first, s.user.id).await.remove(0);
    let resolved = resolve(&s.app, &s.first, resolution(&case, WARN, "規約違反")).await.unwrap();
    let before = notifications_for(&s.app, s.second.id).await.len();
    let id = s.appealed(&resolved.actions[0].id).await;
    let seen = get_appeal(&s.app, &s.second, &id).await;
    assert_eq!(seen.block, AppealBlock::APPEAL_BLOCK_CONFLICT_OF_INTEREST);
    assert!(seen.text.is_empty());
    let request = answer(&id, UPHELD);
    assert_eq!(answer_appeal(&s.app, &s.second, &request).await.unwrap_err().reason, "CONFLICT_OF_INTEREST");

    let third = s.app.user_with_roles("third", &["moderator"]).await;
    answer_appeal(&s.app, &third, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(notifications_for(&s.app, s.second.id).await.len(), before, "the reporter hears nothing of it");
    assert!(get_appeal(&s.app, &s.second, &id).await.answer.is_empty());
}

#[tokio::test]
async fn staff_do_not_answer_their_own_appeal() {
    let s = scene().await;
    let (chief, staff) =
        (s.app.user_with_roles("chief", &["admin"]).await, s.app.user_with_roles("staff", &["admin"]).await);
    let warning = warn_user(&s.app, &chief, &staff).await;
    appeal(&s.app, &staff, &warning).await.unwrap();
    let id = appeal_id(&s.app, &warning).await;
    assert_eq!(answer_appeal(&s.app, &staff, &answer(&id, REVERSED)).await.unwrap_err().reason, "CONFLICT_OF_INTEREST");
    assert_eq!(answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap_err().reason, "TARGET_IS_STAFF");
}

#[tokio::test]
async fn reversing_a_warning_takes_the_mark_off() {
    let s = scene().await;
    let kept = warn_user(&s.app, &s.first, &s.user).await;
    let wrong = warn_user(&s.app, &s.first, &s.user).await;
    assert_eq!(s.record().await.warnings, 2);
    let answered = s.answered(&wrong, REVERSED).await;
    assert!(answered.action.undone_at.is_set());
    assert_eq!(s.record().await.warnings, 1);
    assert!(decision(&s.app, &s.user, &wrong).await.undone && !decision(&s.app, &s.user, &kept).await.undone);
    let audit = audit_by(&s.app, &s.app.user_with_roles("admin", &["admin"]).await, s.second.id).await;
    let entry = audit.iter().find(|entry| entry.action == "appeal.answered").unwrap();
    assert!(entry.after_json.contains("reversed") && entry.before_json.contains("warn"), "{entry:?}");
}

#[tokio::test]
async fn reversing_a_removal_gives_the_content_back() {
    let s = scene().await;
    let note = s.note().await;
    let removal = s.note_removed(note).await;
    assert_eq!(s.record().await.content_removals, 1);
    let id = s.appealed(&removal).await;
    assert_eq!(get_appeal(&s.app, &s.second, &id).await.content_return, SHOWN_AGAIN);
    let answered = answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(answered.content_return, SHOWN_AGAIN);
    assert_eq!(ended(&s.app, takedown::RESTORED_TOPIC, &removal).await, 1);
    assert_eq!(s.record().await.content_removals, 0);
    let seen = decision(&s.app, &s.user, &removal).await;
    assert!(seen.undone);
    assert_eq!(seen.appeal.content_return, SHOWN_AGAIN);

    // What its domain does at the event.
    let mut conn = s.app.core.db.acquire().await.unwrap();
    let action_id = removal.parse().unwrap();
    assert_eq!(takedown::put_back(&mut conn, action_id, "fake", &[]).await.unwrap(), 1);
    assert_eq!(takedown::put_back(&mut conn, action_id, "fake", &[]).await.unwrap(), 0, "once");
    let back: (Uuid, String) = sqlx::query_as("SELECT user_id, body FROM test_appeal_notes WHERE id = $1")
        .bind(note)
        .fetch_one(&mut *conn)
        .await
        .unwrap();
    assert_eq!(back, (s.user.id, "今日のランチ".to_owned()));
}

#[tokio::test]
async fn an_upheld_removal_is_final_and_what_was_kept_goes() {
    let s = scene().await;
    let note = s.note().await;
    let removal = s.note_removed(note).await;
    assert_eq!(s.admin.let_go_of_final_takedowns().await.map(|_| ()).unwrap(), ());
    assert_eq!(ended(&s.app, takedown::EXPUNGED_TOPIC, &removal).await, 0, "kept while there is time to appeal");
    s.answered(&removal, UPHELD).await;
    assert_eq!(ended(&s.app, takedown::EXPUNGED_TOPIC, &removal).await, 1);
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM content_takedown_rows WHERE action_id = $1::uuid")
        .bind(&removal)
        .fetch_one(&s.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);
}

#[tokio::test]
async fn what_was_removed_is_kept_until_the_time_is_over_and_no_appeal_is_open() {
    let s = scene().await;
    let (silent, appealed) = (s.note().await, s.note().await);
    let silent = s.note_removed(silent).await;
    let appealed = s.note_removed(appealed).await;
    let id = s.appealed(&appealed).await;
    sqlx::query("UPDATE moderation_actions SET created_at = now() - interval '31 days' WHERE target_user_id = $1")
        .bind(s.user.id)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    s.admin.let_go_of_final_takedowns().await.unwrap();
    assert_eq!(ended(&s.app, takedown::EXPUNGED_TOPIC, &silent).await, 1);
    assert_eq!(ended(&s.app, takedown::EXPUNGED_TOPIC, &appealed).await, 0, "the appeal still waits");
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(ended(&s.app, takedown::RESTORED_TOPIC, &appealed).await, 1);
}

#[tokio::test]
async fn content_that_cannot_come_back_is_said_to_be_lost_and_the_mark_goes_all_the_same() {
    let s = scene().await;
    // Nobody registered chat messages here.
    let subject = (SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, Uuid::now_v7());
    s.admin.handle_event(report_event(s.first.id, subject, s.user.id, "SPAM", "")).await.unwrap();
    let third = s.app.user_with_roles("third", &["moderator"]).await;
    let case = case_of_owner(&s.app, &third, s.user.id).await.remove(0);
    let removal = resolve(&s.app, &third, resolution(&case, REMOVE, "規約違反")).await.unwrap().actions[0].id.clone();
    let id = s.appealed(&removal).await;
    assert_eq!(get_appeal(&s.app, &s.second, &id).await.content_return, NEVER, "the moderator knows beforehand");
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    let seen = decision(&s.app, &s.user, &removal).await;
    assert!(seen.undone);
    assert_eq!(seen.appeal.content_return, NEVER);
    assert_eq!(ended(&s.app, takedown::RESTORED_TOPIC, &removal).await, 0);
    assert_eq!(s.record().await.content_removals, 0);
    let notice = notifications_for(&s.app, s.user.id).await.pop().unwrap();
    assert!(notice.body.ja.contains("戻すことはできません"), "{}", notice.body.ja);
}

/// Two moderators removed the same note, each in a case of its own.
#[tokio::test]
async fn content_that_two_decisions_removed_waits_for_the_second() {
    for second_stands in [false, true] {
        let s = scene().await;
        let note = s.note().await;
        let removal = s.note_removed(note).await;
        let again = s.note_removed(note).await;
        let id = s.appealed(&removal).await;
        assert_eq!(get_appeal(&s.app, &s.second, &id).await.content_return, WAITS);
        let answered = answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
        assert_eq!(answered.content_return, WAITS);
        assert_eq!(answered.content_stands_on, SubjectType::SUBJECT_TYPE_UNSPECIFIED);
        assert_eq!(decision(&s.app, &s.user, &removal).await.appeal.content_return, WAITS);
        assert_eq!(ended(&s.app, takedown::RESTORED_TOPIC, &removal).await, 0);
        let notice = notifications_for(&s.app, s.user.id).await.pop().unwrap();
        assert!(notice.body.ja.contains("別の判断"), "{}", notice.body.ja);
        assert!(!notice.body.ja.contains("戻すことはできません"), "{}", notice.body.ja);

        // As it is now, whenever they look.
        let last = s.answered(&again, if second_stands { UPHELD } else { REVERSED }).await;
        let (now, of_the_second) =
            if second_stands { (NEVER, ContentReturn::CONTENT_RETURN_UNSPECIFIED) } else { (SHOWN_AGAIN, SHOWN_AGAIN) };
        assert_eq!(last.content_return, of_the_second);
        assert_eq!(decision(&s.app, &s.user, &removal).await.appeal.content_return, now);
        assert_eq!(get_appeal(&s.app, &s.second, &id).await.content_return, now);
        assert_eq!(ended(&s.app, takedown::RESTORED_TOPIC, &again).await, usize::from(!second_stands));
    }
}

/// What was answered before there were three outcomes: the yes or no is carried over.
#[tokio::test]
async fn what_was_said_about_content_before_is_carried_over() {
    let s = scene().await;
    let mut tx = s.app.core.db.begin().await.unwrap();
    // Tables of this session alone, which stand in front of the real ones.
    sqlx::raw_sql(
        "CREATE TEMP TABLE content_takedowns (action_id uuid PRIMARY KEY) ON COMMIT DROP;
         CREATE TEMP TABLE moderation_actions (id uuid PRIMARY KEY, kind integer) ON COMMIT DROP;
         CREATE TEMP TABLE moderation_appeals (id integer PRIMARY KEY, action_id uuid, answered_at timestamptz,
             outcome integer, content_lost boolean NOT NULL DEFAULT false) ON COMMIT DROP;
         INSERT INTO moderation_actions VALUES (lpad('2', 32, '0')::uuid, 2), (lpad('1', 32, '0')::uuid, 1);
         INSERT INTO moderation_appeals VALUES
             (1, lpad('2', 32, '0')::uuid, now(), 2, true), (2, lpad('2', 32, '0')::uuid, now(), 2, false),
             (3, lpad('2', 32, '0')::uuid, now(), 3, false), (4, lpad('2', 32, '0')::uuid, now(), 1, false),
             (5, lpad('2', 32, '0')::uuid, NULL, NULL, false), (6, lpad('1', 32, '0')::uuid, now(), 2, false);",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/1624_admin_content_return.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let carried: Vec<(i32, Option<i32>)> =
        sqlx::query_as("SELECT id, content_return FROM moderation_appeals ORDER BY id")
            .fetch_all(&mut *tx)
            .await
            .unwrap();
    assert_eq!(carried, [(1, Some(3)), (2, Some(1)), (3, Some(1)), (4, None), (5, None), (6, None)]);
    tx.rollback().await.unwrap();
}

/// Signs in with the right password; the appeal token of the refusal.
async fn refused_sign_in(s: &Scene) -> String {
    let hash = tokuly_identity::password::hash_new("correct horse battery", Default::default()).await.unwrap();
    sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1")
        .bind(s.user.id)
        .bind(hash)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    let sign_in = |password: &str| json!({ "identifier": s.user.handle, "password": password });
    let path = "tokuly.identity.v1.AuthService/SignIn";
    let (_, _, body) = s.app.raw(path, None, &sign_in("wrong password!")).await;
    assert!(!body.contains("AccountSuspended") && !body.contains("suspended"), "{body}");
    let (status, headers, body) = s.app.raw(path, None, &sign_in("correct horse battery")).await;
    assert_eq!((status, headers["x-tokuly-error"].to_str().unwrap()), (403, "ACCOUNT_BANNED"));
    let body: serde_json::Value = serde_json::from_str(&body).unwrap();
    let detail = &body["details"][0];
    assert_eq!(detail["type"], "tokuly.identity.v1.AccountSuspended");
    use base64::Engine as _;
    let bytes = base64::engine::general_purpose::STANDARD_NO_PAD.decode(detail["value"].as_str().unwrap()).unwrap();
    // The only field: its tag, its length, the token.
    let start = if bytes[1] & 0x80 == 0 { 2 } else { 3 };
    String::from_utf8(bytes[start..].to_vec()).unwrap()
}

#[tokio::test]
async fn a_suspended_account_appeals_without_a_session_and_does_nothing_else() {
    let s = scene().await;
    let ban = suspend_user(&s.app, &s.first, &s.user, 0).await;
    let token = refused_sign_in(&s).await;

    let list = ListMyDecisionsRequest { appeal_token: token.clone(), ..Default::default() };
    let list =
        || s.app.call::<_, ListMyDecisionsResponse>("tokuly.admin.v1.DecisionService/ListMyDecisions", None, &list);
    let seen = list().await.unwrap().decisions;
    assert_eq!(seen.iter().map(|d| d.id.as_str()).collect::<Vec<_>>(), [ban.as_str()]);
    // It is not a session, and not somebody else's either.
    let posing = TestUser { token: token.clone(), id: s.user.id, handle: String::new(), session_id: Uuid::nil() };
    let refused = s
        .app
        .call::<_, serde_json::Value>("tokuly.identity.v1.AccountService/GetMe", Some(&posing), &json!({}))
        .await
        .unwrap_err();
    assert_eq!(refused.code, "unauthenticated");
    let others = warn_user(&s.app, &s.first, &s.app.user("other").await).await;
    let send = |decision_id: String, appeal_token: String| {
        let request =
            AppealDecisionRequest { decision_id, text: "人違いです".into(), appeal_token, ..Default::default() };
        let app = &s.app;
        async move {
            app.call::<_, AppealDecisionResponse>("tokuly.admin.v1.DecisionService/AppealDecision", None, &request)
                .await
        }
    };
    assert_eq!(send(others, token.clone()).await.unwrap_err().reason, "DECISION_NOT_FOUND");
    assert_eq!(send(ban.clone(), format!("{token}x")).await.unwrap_err().reason, "APPEAL_TOKEN_INVALID");
    assert!(send(ban.clone(), token.clone()).await.unwrap().decision.appeal.is_set());

    // Reversed, the account is free and the token over.
    let id = appeal_id(&s.app, &ban).await;
    assert!(get_appeal(&s.app, &s.second, &id).await.suspension_in_force);
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(s.suspended_until().await, None);
    assert_eq!(s.record().await.suspensions, 0);
    assert_eq!(list().await.unwrap_err().reason, "APPEAL_TOKEN_INVALID");
}

#[tokio::test]
async fn reversing_a_suspension_brings_back_the_one_it_had_replaced() {
    let s = scene().await;
    let short = suspend_user(&s.app, &s.first, &s.user, 7 * DAY).await;
    let until = s.suspended_until().await.unwrap();
    let ban = suspend_user(&s.app, &s.first, &s.user, 0).await;
    assert_eq!(s.suspended_until().await, Some(None));
    let file = async |decision_id: &str| {
        sqlx::query("INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, 'x')")
            .bind(decision_id)
            .bind(s.user.id)
            .execute(&s.app.core.db)
            .await
            .unwrap();
        appeal_id(&s.app, decision_id).await
    };
    let id = file(&ban).await;
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(s.suspended_until().await, Some(until), "exactly what the ban had taken the place of");

    // An earlier decision that is reversed while a later one is in force: only its mark goes.
    let longer = suspend_user(&s.app, &s.first, &s.user, 30 * DAY).await;
    let longer_until = s.suspended_until().await;
    let id = file(&short).await;
    assert!(!get_appeal(&s.app, &s.second, &id).await.suspension_in_force);
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(s.suspended_until().await, longer_until);
    // And when that one goes too, the reversed one does not come back.
    let id = file(&longer).await;
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(s.suspended_until().await, None);
    assert_eq!(s.record().await.suspensions, 0);
}

#[tokio::test]
async fn reversing_a_suspension_frees_whoever_was_not_suspended_before_it() {
    // A ban, a week in its place that ran out while a third was in force: the
    // week had replaced the ban for good.
    let s = scene().await;
    suspend_user(&s.app, &s.first, &s.user, 0).await;
    suspend_user(&s.app, &s.first, &s.user, 7 * DAY).await;
    sqlx::query(
        "UPDATE user_suspensions SET expires_at = now() - interval '1 minute' WHERE user_id = $1 AND ended_at IS NULL",
    )
    .bind(s.user.id)
    .execute(&s.app.core.db)
    .await
    .unwrap();
    let last = suspend_user(&s.app, &s.first, &s.user, 30 * DAY).await;
    let answer_reversed = async |decision_id: &str| {
        sqlx::query("INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, 'x')")
            .bind(decision_id)
            .bind(s.user.id)
            .execute(&s.app.core.db)
            .await
            .unwrap();
        let id = appeal_id(&s.app, decision_id).await;
        answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    };
    answer_reversed(&last).await;
    assert_eq!(s.suspended_until().await, None);

    // One that was lifted by hand does not come back either.
    let s = scene().await;
    suspend_user(&s.app, &s.first, &s.user, 0).await;
    let _: UnsuspendUserResponse = s
        .app
        .call(
            "tokuly.admin.v1.UserAdminService/UnsuspendUser",
            Some(&s.second),
            &UnsuspendUserRequest { user_id: s.user.id.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    let again = suspend_user(&s.app, &s.first, &s.user, 7 * DAY).await;
    sqlx::query("INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, 'x')")
        .bind(&again)
        .bind(s.user.id)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    let id = appeal_id(&s.app, &again).await;
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(s.suspended_until().await, None);
}

#[tokio::test]
async fn a_decision_is_changed_to_a_milder_one_for_good() {
    let s = scene().await;
    let ban = suspend_user(&s.app, &s.first, &s.user, 0).await;
    sqlx::query("INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, 'x')")
        .bind(&ban)
        .bind(s.user.id)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    let id = appeal_id(&s.app, &ban).await;
    let shorter =
        AnswerAppealRequest { change_to: SUSPEND.into(), suspension_seconds: 3 * DAY, ..answer(&id, CHANGED) };
    let answered = answer_appeal(&s.app, &s.second, &shorter).await.unwrap();
    assert_eq!(answered.replacement.kind, SUSPEND);
    let began: chrono::DateTime<Utc> =
        sqlx::query_scalar("SELECT created_at FROM moderation_actions WHERE id = $1::uuid")
            .bind(&ban)
            .fetch_one(&s.app.core.db)
            .await
            .unwrap();
    assert_eq!(s.suspended_until().await, Some(Some(began + chrono::Duration::days(3))));
    let record = s.record().await;
    assert_eq!(record.suspensions, 1, "the shorter one counts, the ban does not");
    // The replacement has no appeal of its own and is no decision apart.
    let final_: (Option<i32>, Option<Uuid>) =
        sqlx::query_as("SELECT appeal_days, replaces FROM moderation_actions WHERE id = $1::uuid")
            .bind(&answered.replacement.id)
            .fetch_one(&s.app.core.db)
            .await
            .unwrap();
    assert_eq!(final_, (None, Some(ban.parse().unwrap())));

    // A removal becomes a warning: the content comes back, and one notice says it all.
    let other = scene().await;
    let note = other.note().await;
    let removal = other.note_removed(note).await;
    let id = other.appealed(&removal).await;
    let too_much = AnswerAppealRequest { change_to: SUSPEND.into(), suspension_seconds: DAY, ..answer(&id, CHANGED) };
    assert_eq!(answer_appeal(&other.app, &other.second, &too_much).await.unwrap_err().reason, "CHANGE_INVALID");
    let warned = AnswerAppealRequest { change_to: WARN.into(), ..answer(&id, CHANGED) };
    answer_appeal(&other.app, &other.second, &warned).await.unwrap();
    assert_eq!(ended(&other.app, takedown::RESTORED_TOPIC, &removal).await, 1);
    let record = other.record().await;
    assert_eq!((record.content_removals, record.warnings), (0, 1));
    let seen = decisions(&other.app, &other.user).await;
    assert_eq!(seen.len(), 1);
    assert_eq!(seen[0].appeal.changed_to, WARN);
    assert_eq!(other.told().await, ["system.content_removed", "system.appeal_answered"]);
}

async fn held(s: &Scene, matched: bool) -> (Uuid, String) {
    let asset = Uuid::now_v7();
    let event = Event {
        id: Uuid::now_v7(),
        topic: "media.asset.flagged".into(),
        actor_id: None,
        occurred_at: Utc::now(),
        data: json!({ "asset_id": asset, "owner_id": s.user.id, "matched": matched, "held": true, "sexual": 0.9, "violence": 0.1 }),
    };
    s.admin.handle_event(event.clone()).await.unwrap();
    s.admin.handle_event(event).await.unwrap();
    let mine = decisions(&s.app, &s.user).await;
    let holds: Vec<_> = mine.iter().filter(|d| d.kind == HOLD && d.subject.id == asset.to_string()).collect();
    assert_eq!(holds.len(), 1, "once, however often the event comes");
    (asset, holds[0].id.clone())
}

async fn released(app: &TestApp, asset: Uuid) -> usize {
    let events = app.events("admin.content.released").await;
    events.iter().filter(|e| e.data["subject_id"] == asset.to_string()).count()
}

#[tokio::test]
async fn an_automatic_hold_goes_to_a_person_who_releases_or_removes_it() {
    let s = scene().await;
    let (asset, hold) = held(&s, true).await;
    assert_eq!(notifications_for(&s.app, s.user.id).await[0].path, format!("/decisions/{hold}"));
    let words = serde_json::to_string(&decision(&s.app, &s.user, &hold).await).unwrap();
    for never in ["ILLEGAL", "SEXUAL", "0.9", "hash", "match"] {
        assert!(!names(&words, never), "{never} in {words}");
    }
    let id = s.appealed(&hold).await;
    let warned = AnswerAppealRequest { change_to: WARN.into(), ..answer(&id, CHANGED) };
    assert_eq!(answer_appeal(&s.app, &s.second, &warned).await.unwrap_err().reason, "CHANGE_INVALID");
    answer_appeal(&s.app, &s.second, &answer(&id, REVERSED)).await.unwrap();
    assert_eq!(released(&s.app, asset).await, 1);
    assert!(decision(&s.app, &s.user, &hold).await.undone);
    assert!(case_of_owner(&s.app, &s.second, s.user.id).await.is_empty(), "the case is decided with it");
    assert_eq!(s.told().await, ["system.content_held", "system.appeal_answered"], "told once");

    // Upheld, it is removed, which is a person's decision and can be appealed itself.
    let (asset, hold) = held(&s, false).await;
    s.answered(&hold, UPHELD).await;
    assert_eq!(removals(&s.app, &s.second, &asset.to_string()).await.len(), 1);
    let mine = decisions(&s.app, &s.user).await;
    let removal = mine.iter().find(|d| d.kind == REMOVE).unwrap();
    assert!(removal.can_appeal && removal.reason == "もう一度確認しました");
    assert_eq!(released(&s.app, asset).await, 0);

    // Decided as a case, an open appeal is answered by that; without one there is nothing left to appeal.
    let (_, hold) = held(&s, false).await;
    s.appealed(&hold).await;
    let case = case_of_owner(&s.app, &s.second, s.user.id).await.remove(0);
    let dismiss = ModerationActionKind::MODERATION_ACTION_KIND_DISMISS;
    resolve(&s.app, &s.second, resolution(&case, dismiss, "")).await.unwrap();
    assert_eq!(decision(&s.app, &s.user, &hold).await.appeal.outcome, REVERSED);
    let (_, hold) = held(&s, false).await;
    let case = case_of_owner(&s.app, &s.second, s.user.id).await.remove(0);
    resolve(&s.app, &s.second, resolution(&case, REMOVE, "規約違反")).await.unwrap();
    assert_eq!(appeal(&s.app, &s.user, &hold).await.unwrap_err().reason, "DECISION_FINAL");
}

#[tokio::test]
async fn an_erased_account_takes_its_appeals_and_what_was_kept_with_it() {
    let s = scene().await;
    let note = s.note().await;
    let removal = s.note_removed(note).await;
    s.appealed(&removal).await;
    let event = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: Utc::now(),
        data: json!({ "user_id": s.user.id }),
    };
    s.admin.handle_event(event.clone()).await.unwrap();
    s.admin.handle_event(event).await.unwrap();
    assert_eq!(ended(&s.app, takedown::EXPUNGED_TOPIC, &removal).await, 1);
    let left: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM moderation_appeals WHERE action_id = $1::uuid)
              + (SELECT count(*) FROM content_takedowns WHERE action_id = $1::uuid)",
    )
    .bind(&removal)
    .fetch_one(&s.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}
