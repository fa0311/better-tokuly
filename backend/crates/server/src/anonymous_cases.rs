//! Moderation cases about anonymous groups, with the whole server behind them:
//! who is shown the account behind a persona, and that this outlives the
//! message and the group.
use serde_json::{Value, json};
use tokuly_core::events::Event;
use tokuly_media::testing::ready_asset;
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::{app::Domains, testing::every_domain};

const MODERATION: &str = "admin.v1.ModerationService";

/// Held by a test that stores cases as they were before a migration and applies it: it carries over the cases of every
/// test in the database.
static CARRYING_OVER: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Result<Value, String> {
    app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await.map_err(|error| error.reason)
}

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    ask(app, user, procedure, request).await.unwrap_or_else(|reason| panic!("{procedure}: {reason}"))
}

/// An anonymous group, what its author wrote there, and staff with every tie
/// to it there is.
struct Scene {
    app: TestApp,
    domains: Domains,
    group: String,
    message: String,
    photo: Uuid,
    author: TestUser,
    author_name: String,
    reporter: TestUser,
    /// Nothing to do with the group.
    outside: TestUser,
    /// A member, somebody who left, somebody who asked to come in.
    inside: [TestUser; 3],
}

async fn scene() -> Scene {
    let (app, domains) = every_domain().await;
    // The scenes share a database, and a list has the cases of all.
    let author_name = format!("Zz {}", &Uuid::new_v4().simple().to_string()[..12]);
    let author = app.user(&author_name).await;
    let reporter = app.user("reporter").await;
    let outside = app.user_with_roles("outside", &["moderator"]).await;
    let mut inside = Vec::new();
    for name in ["member", "former", "asker"] {
        inside.push(app.user_with_roles(name, &["moderator"]).await);
    }
    let inside: [TestUser; 3] = inside.try_into().unwrap_or_else(|_| unreachable!("three of them"));

    let made = json!({ "name": "よるの相談", "anonymous": true });
    let made = done(&app, &author, "chat.v1.ConversationService/CreateGroup", made).await;
    let group = made["conversation"]["id"].as_str().unwrap().to_owned();
    let of_group = json!({ "conversationId": group });
    let invite = done(&app, &author, "chat.v1.GroupInviteService/CreateGroupInvite", of_group.clone()).await;
    let code = json!({ "code": invite["invite"]["code"] });
    for user in [&reporter, &inside[0], &inside[1]] {
        done(&app, user, "chat.v1.GroupInviteService/JoinGroupByInvite", code.clone()).await;
    }
    done(&app, &inside[1], "chat.v1.ConversationService/LeaveConversation", of_group).await;
    let approve = json!({ "conversationId": group, "joinApproval": true });
    done(&app, &author, "chat.v1.ConversationService/UpdateGroup", approve).await;
    done(&app, &inside[2], "chat.v1.GroupInviteService/JoinGroupByInvite", code).await;

    let photo = ready_asset(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, AssetKind::ASSET_KIND_IMAGE);
    let photo = photo.await.unwrap().id;
    let words = json!({
        "conversationId": group, "clientId": Uuid::new_v4(), "text": "ひどいこと", "attachmentAssetIds": [photo],
    });
    let sent = done(&app, &author, "chat.v1.MessageService/SendMessage", words).await;
    let message = sent["message"]["id"].as_str().unwrap().to_owned();
    Scene { app, domains, group, message, photo, author, author_name, reporter, outside, inside }
}

impl Scene {
    async fn case_about(&self, subject_id: &str) -> String {
        let id: Uuid = sqlx::query_scalar("SELECT id FROM moderation_cases WHERE subject_id = $1::uuid")
            .bind(subject_id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        id.to_string()
    }

    async fn report(&self) {
        let report = json!({
            "subject": { "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": self.message },
            "category": "REPORT_CATEGORY_HARASSMENT",
        });
        let own = ask(&self.app, &self.author, "engagement.v1.ReportService/CreateReport", report.clone()).await;
        assert_eq!(own.unwrap_err(), "CANNOT_REPORT_OWN");
        done(&self.app, &self.reporter, "engagement.v1.ReportService/CreateReport", report).await;
    }

    /// The case of the report, once admin hears of it.
    async fn case(&self) -> String {
        self.case_events().await;
        self.case_about(&self.message).await
    }

    async fn case_events(&self) {
        for event in self.app.events("engagement.report.created").await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
    }

    fn names_author(&self, answer: &Value) -> bool {
        let text = answer.to_string();
        [self.author.id.to_string(), self.author.handle.clone(), self.author_name.clone()]
            .iter()
            .any(|known| text.contains(known))
    }

    /// The moderator outside is shown the account; the others are not, and can do nothing about the case.
    async fn assert_shown_outside_only(&self, case: &str) {
        for moderator in &self.inside {
            let who = &moderator.handle;
            let opened = done(&self.app, moderator, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
            let seen = &opened["moderationCase"];
            assert_eq!((&seen["ownerWithheld"], &seen["conflictOfInterest"]), (&json!(true), &json!(true)), "{who}");
            assert!(!self.names_author(&opened), "{who} is shown the author: {opened}");
            // Who reported it is in the group too.
            let of_case = json!({ "caseId": case });
            let reports = done(&self.app, moderator, &format!("{MODERATION}/ListCaseReports"), of_case).await;
            for answer in [&opened, &reports] {
                assert!(!answer.to_string().contains(&self.reporter.id.to_string()), "{who}: {answer}");
            }
            let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
            let refused = ask(&self.app, moderator, &format!("{MODERATION}/ResolveCase"), decide).await;
            assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST", "{who}");
        }
        let opened = done(&self.app, &self.outside, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
        assert_eq!(opened["moderationCase"]["subjectOwner"]["id"], json!(self.author.id.to_string()));
        let listed = done(&self.app, &self.outside, &format!("{MODERATION}/ListCases"), json!({})).await;
        assert!(!self.names_author(&listed), "a list names the author: {listed}");
    }

    /// The author unsends the message, and everybody leaves: the group is gone.
    async fn everything_goes(&self) {
        let unsend = json!({ "messageId": self.message });
        done(&self.app, &self.author, "chat.v1.MessageService/DeleteMessage", unsend).await;
        for user in [&self.inside[0], &self.reporter, &self.author] {
            let of_group = json!({ "conversationId": self.group });
            done(&self.app, user, "chat.v1.ConversationService/LeaveConversation", of_group).await;
        }
        let left: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_personas WHERE conversation_id = $1::uuid")
            .bind(&self.group)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        assert_eq!(left, 0, "the group is gone with its personas");
    }
}

#[tokio::test]
async fn a_moderator_of_the_group_is_not_shown_who_wrote_there() {
    let scene = scene().await;
    scene.report().await;
    let case = scene.case().await;
    scene.assert_shown_outside_only(&case).await;
    let revealed: Vec<Uuid> = sqlx::query_scalar(
        "SELECT actor_id FROM admin_audit_log WHERE action = 'case.author_revealed' AND target_id = $1",
    )
    .bind(&case)
    .fetch_all(&scene.app.core.db)
    .await
    .unwrap();
    assert_eq!(revealed, [scene.outside.id], "every reveal is in the audit log");
    // The one who handles it sees who reported it and what was noted; the others do not.
    let note = json!({ "caseId": case, "body": format!("@{} は前にも", scene.author.handle) });
    done(&scene.app, &scene.outside, &format!("{MODERATION}/AddCaseNote"), note).await;
    let of_case = json!({ "caseId": case });
    let handled = done(&scene.app, &scene.outside, &format!("{MODERATION}/GetCase"), of_case.clone()).await;
    assert_eq!(handled["reports"][0]["reporter"]["id"], json!(scene.reporter.id.to_string()));
    assert_eq!(handled["notes"].as_array().map(Vec::len), Some(1));
    let involved = done(&scene.app, &scene.inside[0], &format!("{MODERATION}/GetCase"), of_case).await;
    assert_eq!((&involved["reports"], &involved["notes"]), (&Value::Null, &Value::Null));
    // Nor by taking the message down without its case.
    let subject = json!({ "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": scene.message });
    let takedown = json!({ "subject": subject, "reason": "なし" });
    let refused = ask(&scene.app, &scene.inside[0], &format!("{MODERATION}/TakedownContent"), takedown).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");

    scene.everything_goes().await;
    scene.assert_shown_outside_only(&case).await;

    // The decision acts on the account.
    let warn = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_WARN", "reason": "いやがらせ" });
    done(&scene.app, &scene.outside, &format!("{MODERATION}/ResolveCase"), warn).await;
    let warned: Uuid = sqlx::query_scalar("SELECT target_user_id FROM moderation_actions WHERE case_id = $1::uuid")
        .bind(&case)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
    assert_eq!(warned, scene.author.id);
}

#[tokio::test]
async fn a_message_that_disappeared_before_its_case_was_opened_is_no_way_around() {
    let scene = scene().await;
    scene.report().await;
    sqlx::query(
        "UPDATE chat_messages SET expires_at = now() - interval '11 minutes', expired_at = now() - interval '11 minutes'
         WHERE id = $1::uuid",
    )
    .bind(&scene.message)
    .execute(&scene.app.core.db)
    .await
    .unwrap();
    assert_eq!(scene.domains.chat.disappear().await.unwrap().erased, 1);
    let case = scene.case().await;
    scene.assert_shown_outside_only(&case).await;
}

#[tokio::test]
async fn a_picture_screening_asks_about_names_nobody_to_them_either() {
    let scene = scene().await;
    let unnamed: Vec<bool> = sqlx::query_scalar("SELECT unnamed FROM media_asset_holders WHERE asset_id = $1")
        .bind(scene.photo)
        .fetch_all(&scene.app.core.db)
        .await
        .unwrap();
    assert_eq!(unnamed, [true], "media asks for a case without its owner");
    let flagged = json!({ "asset_id": scene.photo, "kind": 1, "matched": true, "held": true, "refused": false });
    let flagged = Event {
        id: Uuid::now_v7(),
        topic: "media.asset.flagged".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: flagged,
    };
    scene.domains.admin.handle_event(flagged).await.unwrap();
    let case = scene.case_about(&scene.photo.to_string()).await;
    scene.assert_shown_outside_only(&case).await;
    scene.everything_goes().await;
    scene.assert_shown_outside_only(&case).await;
}

/// Screening asked for a case, and the message goes before the case is opened.
#[tokio::test]
async fn a_picture_unsent_before_its_case_is_opened_is_no_way_around() {
    let scene = scene().await;
    sqlx::query(
        "INSERT INTO media_screenings (asset_id, matched, verdict, model, case_opened_at) VALUES ($1, true, 2, '', now())
         ON CONFLICT (asset_id) DO UPDATE SET matched = true, verdict = 2, case_opened_at = now()",
    )
    .bind(scene.photo)
    .execute(&scene.app.core.db)
    .await
    .unwrap();
    scene.everything_goes().await;
    let flagged = json!({ "asset_id": scene.photo, "kind": 1, "matched": true, "held": true, "refused": false });
    let flagged = Event {
        id: Uuid::now_v7(),
        topic: "media.asset.flagged".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: flagged,
    };
    scene.domains.admin.handle_event(flagged).await.unwrap();
    let case = scene.case_about(&scene.photo.to_string()).await;
    scene.assert_shown_outside_only(&case).await;
}

/// A stamp of the author's own making, sent there: its case would name the persona that uses it.
#[tokio::test]
async fn a_stamp_made_by_who_sent_it_there_names_nobody_to_them_either() {
    let scene = scene().await;
    let picture =
        ready_asset(&scene.app.core, scene.author.id, AssetPurpose::ASSET_PURPOSE_STAMP, AssetKind::ASSET_KIND_IMAGE);
    let picture = picture.await.unwrap().id;
    let made = json!({ "assetId": picture, "name": "ひどい絵" });
    let made = done(&scene.app, &scene.author, "stamp.v1.StampLibraryService/CreatePersonalStamp", made).await;
    let stamp = made["stamp"]["stampRef"]["id"].as_str().unwrap().to_owned();
    let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "stampId": stamp });
    let sent = done(&scene.app, &scene.author, "chat.v1.MessageService/SendMessage", words).await;
    let subject = json!({ "type": "SUBJECT_TYPE_STAMP", "id": stamp });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(&scene.app, &scene.reporter, "engagement.v1.ReportService/CreateReport", report).await;
    scene.case_events().await;
    let case = scene.case_about(&stamp).await;
    scene.assert_shown_outside_only(&case).await;

    let carrying_over = CARRYING_OVER.lock().await;
    // As a case about it was stored before.
    let as_before = format!(
        "UPDATE moderation_cases SET owner_hidden = false WHERE id = '{case}';
         DELETE FROM chat_moderated WHERE subject_id = '{stamp}';"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&scene.app.core.db).await.unwrap();
    let carry_over = include_str!("../../../migrations/1612_admin_anonymous_group_cases.sql");
    for _ in 0..2 {
        sqlx::raw_sql(carry_over).execute(&scene.app.core.db).await.unwrap();
    }
    drop(carrying_over);
    scene.assert_shown_outside_only(&case).await;

    let unsend = json!({ "messageId": sent["message"]["id"] });
    done(&scene.app, &scene.author, "chat.v1.MessageService/DeleteMessage", unsend).await;
    scene.everything_goes().await;
    scene.assert_shown_outside_only(&case).await;
}

/// Taking down what they wrote themselves would put them in the log, under the message.
#[tokio::test]
async fn a_moderator_does_not_take_down_what_they_wrote_there() {
    let scene = scene().await;
    let member = &scene.inside[0];
    let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "text": "わたしのひとこと" });
    let sent = done(&scene.app, member, "chat.v1.MessageService/SendMessage", words).await;
    let subject = json!({ "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": sent["message"]["id"] });
    let takedown = json!({ "subject": subject, "reason": "なし" });
    let refused = ask(&scene.app, member, &format!("{MODERATION}/TakedownContent"), takedown).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
}

#[tokio::test]
async fn an_erased_account_leaves_the_records_of_cases() {
    let scene = scene().await;
    scene.report().await;
    let case = scene.case().await;
    let erased = [&scene.author, &scene.inside[0]];
    for user in erased {
        let event = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": user.id }),
        };
        scene.domains.chat.handle_event(&event).await.unwrap();
    }
    let (author, there): (Option<Uuid>, Vec<Uuid>) =
        sqlx::query_as("SELECT author_id, there FROM chat_moderated WHERE subject_id = $1::uuid")
            .bind(&scene.message)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(author, None);
    assert!(!there.is_empty() && erased.iter().all(|user| !there.contains(&user.id)), "{there:?}");
    // The others are kept out all the same.
    let opened = json!({ "caseId": case });
    let opened = done(&scene.app, &scene.inside[1], &format!("{MODERATION}/GetCase"), opened).await;
    assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true));
}

/// A case from before its author was hidden, as it was stored then, with a decision about it (open again here, so that
/// deciding can be refused).
#[tokio::test]
async fn cases_from_before_are_carried_over() {
    let scene = scene().await;
    scene.report().await;
    let case = scene.case().await;
    let warn = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_WARN", "reason": "いやがらせ" });
    done(&scene.app, &scene.outside, &format!("{MODERATION}/ResolveCase"), warn).await;
    let (author, message, photo) = (scene.author.id, &scene.message, scene.photo);
    let as_before = format!(
        "UPDATE moderation_cases SET owner_hidden = false, status = 'open' WHERE id = '{case}';
         UPDATE moderation_actions SET target_hidden = false WHERE target_user_id = '{author}';
         UPDATE admin_audit_log SET target_hidden = false, subject_type = NULL, subject_id = NULL
            WHERE target_user_id = '{author}';
         UPDATE media_asset_holders SET unnamed = false WHERE asset_id = '{photo}';
         DELETE FROM chat_moderated WHERE subject_id = '{message}';"
    );
    let carry_over = concat!(
        include_str!("../../../migrations/0635_chat_anonymous_uploads_unnamed.sql"),
        include_str!("../../../migrations/1612_admin_anonymous_group_cases.sql"),
    );
    let _carrying_over = CARRYING_OVER.lock().await;
    // With the message there; then without it, found by the path of its case.
    for gone in [
        String::new(),
        format!(
            "DELETE FROM media_asset_holders WHERE holder = 'chat:message:{message}';
         DELETE FROM chat_messages WHERE id = '{message}';"
        ),
    ] {
        for change in [&as_before, &gone] {
            sqlx::raw_sql(sqlx::AssertSqlSafe(change.clone())).execute(&scene.app.core.db).await.unwrap();
        }
        let opened = json!({ "caseId": case });
        let opened = done(&scene.app, &scene.inside[0], &format!("{MODERATION}/GetCase"), opened).await;
        assert!(scene.names_author(&opened), "a case of before names the author: {opened}");
        sqlx::raw_sql(carry_over).execute(&scene.app.core.db).await.unwrap();
        scene.assert_shown_outside_only(&case).await;
        let named: i64 = sqlx::query_scalar(
            "SELECT (SELECT count(*) FROM moderation_actions WHERE target_user_id = $1 AND NOT target_hidden)
                  + (SELECT count(*) FROM admin_audit_log WHERE target_user_id = $1 AND NOT target_hidden)",
        )
        .bind(scene.author.id)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
        assert_eq!(named, 0, "nor do the decision and the log");
        let unnamed: bool = sqlx::query_scalar("SELECT bool_and(unnamed) FROM media_asset_holders WHERE asset_id = $1")
            .bind(scene.photo)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
        assert!(unnamed, "of the message and of the case alike");
    }
}

/// The ways of a moderator into a community they are not in, with every domain
/// plugged in: the audit log has each, under the community's name.
#[tokio::test]
async fn the_audit_log_names_the_community_a_moderator_looked_into() {
    let (app, _domains) = every_domain().await;
    let (owner, staff) = (app.user("owner").await, app.user_with_roles("staff", &["moderator"]).await);
    let boss = app.user_with_roles("boss", &["admin"]).await;
    let handle = format!("c{}", &Uuid::new_v4().simple().to_string()[..12]);
    let made = json!({
        "handle": handle, "name": "ひみつの部屋", "visibility": "COMMUNITY_VISIBILITY_HIDDEN",
        "category": "COMMUNITY_CATEGORY_OTHER",
    });
    let made = done(&app, &owner, "community.v1.CommunityService/CreateCommunity", made).await;
    let community = json!({ "communityId": made["community"]["id"] });
    done(&app, &staff, "community.v1.CommunityBoardService/ListThreads", community.clone()).await;
    done(&app, &staff, "community.v1.CommunityBoardService/ListThreads", community.clone()).await;
    done(&app, &staff, "community.v1.CommunityService/ListMembers", community).await;
    let log = json!({ "actorId": staff.id });
    let log = done(&app, &boss, "admin.v1.SystemService/ListAuditLog", log).await;
    let entries = log["entries"].as_array().unwrap();
    for (action, times) in [("community.viewed", 3), ("community.members_viewed", 1)] {
        let of: Vec<_> = entries.iter().filter(|entry| entry["action"] == action).collect();
        assert!(of.iter().all(|entry| entry["targetName"] == "ひみつの部屋"), "{log}");
        assert_eq!(of.iter().map(|entry| entry["times"].as_i64().unwrap()).sum::<i64>(), times, "{action}: {log}");
    }
}
