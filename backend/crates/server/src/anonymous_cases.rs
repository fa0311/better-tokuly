//! Moderation cases about anonymous groups, anonymous posts and questions asked
//! without a name, with the whole server behind them: who is shown the account,
//! and that this outlives the message, the post and where it stood.
use serde_json::{Value, json};
use sqlx::Connection as _;
use tokuly_core::events::Event;
use tokuly_media::testing::ready_asset;
use tokuly_proto::{
    common::SubjectType,
    media::{AssetKind, AssetPurpose},
};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::{
    app::Domains,
    testing::{every_domain, every_domain_with},
};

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
        self.report_by_reporter().await;
    }

    async fn report_by_reporter(&self) {
        let report = json!({
            "subject": { "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": self.message },
            "category": "REPORT_CATEGORY_HARASSMENT",
        });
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
    let _alone = CARRYING_OVER.lock().await;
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
        assert!(scene.names_author(&opened), "a case of before names the author");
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

/// Media found something in an upload and asks for a case. Media itself is asked in its own tests whether the case may
/// name the owner; here it did not.
async fn flag(app: &TestApp, domains: &Domains, upload: Uuid) -> String {
    let flagged = Event {
        id: Uuid::now_v7(),
        topic: "media.asset.flagged".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "asset_id": upload, "kind": 1, "matched": true, "held": true, "refused": false }),
    };
    domains.admin.handle_event(flagged).await.unwrap();
    case_of(app, upload).await
}

async fn case_of(app: &TestApp, subject: Uuid) -> String {
    let id: Uuid = sqlx::query_scalar("SELECT id FROM moderation_cases WHERE subject_id = $1")
        .bind(subject)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    id.to_string()
}

/// `outside` is shown that `author` is behind the case; none of `involved` is.
async fn assert_author_shown(app: &TestApp, case: &str, author: &TestUser, outside: &TestUser, involved: &[&TestUser]) {
    let open =
        async |staff: &TestUser| done(app, staff, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
    for staff in involved {
        let opened = open(staff).await;
        assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{}: {opened}", staff.handle);
        assert!(!opened.to_string().contains(&author.id.to_string()), "{}: {opened}", staff.handle);
    }
    assert_eq!(open(outside).await["moderationCase"]["subjectOwner"]["id"], json!(author.id.to_string()));
}

async fn picture(app: &TestApp, owner: &TestUser, purpose: AssetPurpose) -> Uuid {
    ready_asset(&app.core, owner.id, purpose, AssetKind::ASSET_KIND_IMAGE).await.unwrap().id
}

/// The message goes, and the group with everybody who was in it, before screening has looked at its picture.
#[tokio::test]
async fn a_picture_unsent_before_screening_looks_is_no_way_around() {
    let scene = scene().await;
    scene.everything_goes().await;
    let case = flag(&scene.app, &scene.domains, scene.photo).await;
    scene.assert_shown_outside_only(&case).await;
}

/// The group's picture, another in its place before screening has looked at it; the one it was made with too.
#[tokio::test]
async fn a_picture_the_group_had_before_is_no_way_around() {
    let scene = scene().await;
    let first = picture(&scene.app, &scene.author, AssetPurpose::ASSET_PURPOSE_AVATAR).await;
    let made = json!({ "name": "よるの相談", "anonymous": true, "iconAssetId": first });
    let made = done(&scene.app, &scene.author, "chat.v1.ConversationService/CreateGroup", made).await;
    let group = made["conversation"]["id"].as_str().unwrap();
    let of_group = json!({ "conversationId": group });
    let invite = done(&scene.app, &scene.author, "chat.v1.GroupInviteService/CreateGroupInvite", of_group).await;
    let code = json!({ "code": invite["invite"]["code"] });
    done(&scene.app, &scene.inside[0], "chat.v1.GroupInviteService/JoinGroupByInvite", code).await;
    let change = json!({ "conversationId": group, "iconAssetId": "" });
    done(&scene.app, &scene.author, "chat.v1.ConversationService/UpdateGroup", change).await;
    let case = flag(&scene.app, &scene.domains, first).await;
    assert_author_shown(&scene.app, &case, &scene.author, &scene.outside, &[&scene.inside[0]]).await;

    let icon = picture(&scene.app, &scene.author, AssetPurpose::ASSET_PURPOSE_AVATAR).await;
    for icon in [json!(icon), json!("")] {
        let change = json!({ "conversationId": scene.group, "iconAssetId": icon });
        done(&scene.app, &scene.author, "chat.v1.ConversationService/UpdateGroup", change).await;
    }
    let case = flag(&scene.app, &scene.domains, icon).await;
    scene.assert_shown_outside_only(&case).await;
}

/// A stamp of the author's own making, whose message is unsent before the stamp is reported and before screening looks
/// at the picture it is made of.
#[tokio::test]
async fn a_stamp_unsent_before_its_case_is_opened_is_no_way_around() {
    let scene = scene().await;
    let picture = picture(&scene.app, &scene.author, AssetPurpose::ASSET_PURPOSE_STAMP).await;
    let made = json!({ "assetId": picture, "name": "ひどい絵" });
    let made = done(&scene.app, &scene.author, "stamp.v1.StampLibraryService/CreatePersonalStamp", made).await;
    let unnamed: bool = sqlx::query_scalar("SELECT shown_unnamed FROM media_assets WHERE id = $1")
        .bind(picture)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
    assert!(unnamed, "media asks for a case about it without its owner");
    let stamp = made["stamp"]["stampRef"]["id"].as_str().unwrap().to_owned();
    let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "stampId": stamp });
    let sent = done(&scene.app, &scene.author, "chat.v1.MessageService/SendMessage", words).await;
    let unsend = json!({ "messageId": sent["message"]["id"] });
    done(&scene.app, &scene.author, "chat.v1.MessageService/DeleteMessage", unsend).await;

    let subject = json!({ "type": "SUBJECT_TYPE_STAMP", "id": stamp });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(&scene.app, &scene.reporter, "engagement.v1.ReportService/CreateReport", report).await;
    scene.case_events().await;
    let about_stamp = scene.case_about(&stamp).await;
    let about_picture = flag(&scene.app, &scene.domains, picture).await;
    for case in [&about_stamp, &about_picture] {
        scene.assert_shown_outside_only(case).await;
    }
    scene.everything_goes().await;
    for case in [&about_stamp, &about_picture] {
        scene.assert_shown_outside_only(case).await;
    }
}

/// A case about a stamp stays when the stamp goes, and may be older than what was sent: the group it reached later is
/// involved all the same.
#[tokio::test]
async fn a_stamp_sent_after_its_case_was_opened_is_no_way_around() {
    let scene = scene().await;
    let app = &scene.app;
    let made = json!({
        "assetId": picture(app, &scene.author, AssetPurpose::ASSET_PURPOSE_STAMP).await, "name": "ひどい絵",
    });
    let made = done(app, &scene.author, "stamp.v1.StampLibraryService/CreatePersonalStamp", made).await;
    let stamp = made["stamp"]["stampRef"]["id"].as_str().unwrap().to_owned();
    let subject = json!({ "type": "SUBJECT_TYPE_STAMP", "id": stamp });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(app, &scene.reporter, "engagement.v1.ReportService/CreateReport", report).await;
    scene.case_events().await;
    let case = scene.case_about(&stamp).await;

    let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "stampId": stamp });
    done(app, &scene.author, "chat.v1.MessageService/SendMessage", words).await;
    scene.assert_shown_outside_only(&case).await;
    done(app, &scene.author, "stamp.v1.StampLibraryService/DeletePersonalStamp", json!({ "stampId": stamp })).await;
    scene.domains.chat.forget_gone_stamps().await.unwrap();
    scene.assert_shown_outside_only(&case).await;
}

/// What no case was asked about is forgotten with the upload and the stamp; what one was asked about is not.
#[tokio::test]
async fn where_something_was_sent_is_kept_for_a_case_only() {
    let scene = scene().await;
    let app = &scene.app;
    let mut stamps = Vec::new();
    for name in ["うち", "そと"] {
        let made = json!({
            "assetId": picture(app, &scene.author, AssetPurpose::ASSET_PURPOSE_STAMP).await, "name": name,
        });
        let made = done(app, &scene.author, "stamp.v1.StampLibraryService/CreatePersonalStamp", made).await;
        let stamp = made["stamp"]["stampRef"]["id"].as_str().unwrap().to_owned();
        let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "stampId": stamp });
        done(app, &scene.author, "chat.v1.MessageService/SendMessage", words).await;
        stamps.push(stamp.parse::<Uuid>().unwrap());
    }
    let other = picture(app, &scene.author, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE).await;
    let words = json!({ "conversationId": scene.group, "clientId": Uuid::new_v4(), "attachmentAssetIds": [other] });
    done(app, &scene.author, "chat.v1.MessageService/SendMessage", words).await;
    let kept = async |subject: Uuid| -> bool {
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM chat_moderated WHERE subject_id = $1)")
            .bind(subject)
            .fetch_one(&app.core.db)
            .await
            .unwrap()
    };
    let report = json!({
        "subject": { "type": "SUBJECT_TYPE_STAMP", "id": stamps[0] }, "category": "REPORT_CATEGORY_HARASSMENT",
    });
    done(app, &scene.reporter, "engagement.v1.ReportService/CreateReport", report).await;
    scene.case_events().await;
    flag(app, &scene.domains, scene.photo).await;

    // Carrying over writes down again what is still in a message.
    let _alone = CARRYING_OVER.lock().await;
    scene.domains.chat.forget_gone_stamps().await.unwrap();
    assert!(kept(stamps[0]).await && kept(stamps[1]).await, "both stamps are still there");
    for stamp in &stamps {
        done(app, &scene.author, "stamp.v1.StampLibraryService/DeletePersonalStamp", json!({ "stampId": stamp })).await;
    }
    scene.domains.chat.forget_gone_stamps().await.unwrap();
    for upload in [scene.photo, other] {
        let deleted = Event {
            id: Uuid::now_v7(),
            topic: "media.asset.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "asset_id": upload }),
        };
        scene.domains.chat.handle_event(&deleted).await.unwrap();
    }
    assert!(kept(stamps[0]).await && kept(scene.photo).await, "a case asked about them");
    assert!(!kept(stamps[1]).await && !kept(other).await);
}

/// An anonymous thread and an answer in it, both with a picture, in a community of which everybody is a member.
struct Board {
    app: TestApp,
    domains: Domains,
    author: TestUser,
    outside: TestUser,
    /// Somebody who wrote in the thread and somebody who reported it to the community's staff.
    involved: [TestUser; 2],
    owner: TestUser,
    community: String,
    thread: Uuid,
    reply: Uuid,
    pictures: [Uuid; 2],
}

async fn board() -> Board {
    let (app, domains) = every_domain_with(|cfg| cfg.community.anonymous_min_members = 2).await;
    let (author, owner) = (app.user("author").await, app.user("owner").await);
    let outside = app.user_with_roles("outside", &["moderator"]).await;
    let involved =
        [app.user_with_roles("wrote", &["moderator"]).await, app.user_with_roles("reported", &["moderator"]).await];
    let made = json!({
        "name": "なやみ相談", "handle": format!("nayami_{}", &Uuid::new_v4().simple().to_string()[..12]),
        "category": "COMMUNITY_CATEGORY_GAME", "visibility": "COMMUNITY_VISIBILITY_PUBLIC", "language": "ja",
    });
    let made = done(&app, &owner, "community.v1.CommunityService/CreateCommunity", made).await;
    let community = made["community"]["id"].as_str().unwrap().to_owned();
    for user in [&author, &involved[0], &involved[1]] {
        let join = json!({ "communityId": community });
        done(&app, user, "community.v1.CommunityService/JoinCommunity", join).await;
    }
    let channel = json!({ "communityId": community, "name": "匿名", "anonymous": true });
    let channel = done(&app, &owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
    let mut pictures = Vec::new();
    for _ in 0..2 {
        pictures.push(picture(&app, &author, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await);
    }
    let thread = json!({
        "channelId": channel["channel"]["id"], "title": "ひどい話", "body": "きいて", "assetIds": [pictures[0]],
    });
    let thread = done(&app, &author, "community.v1.CommunityBoardService/CreateThread", thread).await;
    let thread: Uuid = thread["thread"]["id"].as_str().unwrap().parse().unwrap();
    let reply = json!({ "threadId": thread, "body": "つづき", "assetIds": [pictures[1]] });
    let reply = done(&app, &author, "community.v1.CommunityBoardService/CreateReply", reply).await;
    let reply: Uuid = reply["reply"]["id"].as_str().unwrap().parse().unwrap();
    let answer = json!({ "threadId": thread, "body": "やめて" });
    done(&app, &involved[0], "community.v1.CommunityBoardService/CreateReply", answer).await;
    // As the community counts a report; site moderation has none from them.
    sqlx::query(
        "INSERT INTO community_reports (subject_type, subject_id, reporter_id, community_id, report_id)
         VALUES (22, $1, $2, $3::uuid, uuidv7())",
    )
    .bind(thread)
    .bind(involved[1].id)
    .bind(&community)
    .execute(&app.core.db)
    .await
    .unwrap();
    let pictures = [pictures[0], pictures[1]];
    Board { app, domains, author, outside, involved, owner, community, thread, reply, pictures }
}

impl Board {
    async fn assert_shown(&self, case: &str) {
        assert_author_shown(&self.app, case, &self.author, &self.outside, &[&self.involved[0], &self.involved[1]])
            .await;
    }

    async fn delete_thread(&self) {
        let delete = json!({ "threadId": self.thread });
        done(&self.app, &self.author, "community.v1.CommunityBoardService/DeleteThread", delete).await;
    }

    /// The retention of what was deleted is over.
    async fn purge(&self) {
        for table in ["community_threads", "community_replies", "communities"] {
            let key = if table == "communities" { "id" } else { "community_id" };
            let past = format!(
                "UPDATE {table} SET deleted_at = now() - interval '400 days' WHERE {key} = $1::uuid AND deleted_at IS NOT NULL"
            );
            sqlx::query(sqlx::AssertSqlSafe(past)).bind(&self.community).execute(&self.app.core.db).await.unwrap();
        }
        self.domains.community.purge_removed().await.unwrap();
    }
}

/// The case about an anonymous post outlives the post, its content and the community.
#[tokio::test]
async fn an_anonymous_post_that_is_gone_is_no_way_around() {
    let board = board().await;
    let reporter = board.app.user("reporter").await;
    let mut cases = Vec::new();
    for (kind, id) in [("SUBJECT_TYPE_COMMUNITY_THREAD", board.thread), ("SUBJECT_TYPE_COMMUNITY_REPLY", board.reply)] {
        let report = json!({ "subject": { "type": kind, "id": id }, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&board.app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
        for event in board.app.events("engagement.report.created").await {
            board.domains.admin.handle_event(event).await.unwrap();
        }
        cases.push(case_of(&board.app, id).await);
    }
    for case in &cases {
        board.assert_shown(case).await;
    }
    board.delete_thread().await;
    for case in &cases {
        board.assert_shown(case).await;
    }
    board.purge().await;
    for case in &cases {
        board.assert_shown(case).await;
    }
    let close = json!({ "communityId": board.community });
    done(&board.app, &board.owner, "community.v1.CommunityService/DeleteCommunity", close).await;
    board.purge().await;
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM community_threads WHERE id = $1")
        .bind(board.thread)
        .fetch_one(&board.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0, "the community is gone with its threads");
    for case in &cases {
        board.assert_shown(case).await;
    }
}

/// A reply deleted on its own takes with it who reported it to the community's staff.
#[tokio::test]
async fn an_anonymous_reply_that_is_gone_from_its_thread_is_no_way_around() {
    let board = board().await;
    let reporter = board.app.user("reporter").await;
    sqlx::query("UPDATE community_reports SET subject_type = 23, subject_id = $1 WHERE reporter_id = $2")
        .bind(board.reply)
        .bind(board.involved[1].id)
        .execute(&board.app.core.db)
        .await
        .unwrap();
    let subject = json!({ "type": "SUBJECT_TYPE_COMMUNITY_REPLY", "id": board.reply });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(&board.app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
    for event in board.app.events("engagement.report.created").await {
        board.domains.admin.handle_event(event).await.unwrap();
    }
    let case = case_of(&board.app, board.reply).await;
    board.assert_shown(&case).await;
    let delete = json!({ "replyId": board.reply });
    done(&board.app, &board.author, "community.v1.CommunityBoardService/DeleteReply", delete).await;
    board.purge().await;
    board.assert_shown(&case).await;
}

/// Screening looks at the pictures of an anonymous post when the post is gone.
#[tokio::test]
async fn a_picture_of_an_anonymous_post_that_is_gone_is_no_way_around() {
    let board = board().await;
    board.delete_thread().await;
    let first = flag(&board.app, &board.domains, board.pictures[0]).await;
    board.assert_shown(&first).await;
    board.purge().await;
    board.assert_shown(&first).await;
    let second = flag(&board.app, &board.domains, board.pictures[1]).await;
    board.assert_shown(&second).await;

    // An erased account is in none of it.
    let erased = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": board.involved[0].id }),
    };
    board.domains.community.handle_event(erased).await.unwrap();
    let there: Vec<Uuid> = sqlx::query_scalar("SELECT unnest(there) FROM community_moderated WHERE thread_id = $1")
        .bind(board.thread)
        .fetch_all(&board.app.core.db)
        .await
        .unwrap();
    assert!(there.contains(&board.involved[1].id) && !there.contains(&board.involved[0].id), "{there:?}");
}

/// A picture sent with a question or a response to a prompt that does not say who sent it, gone before screening looks.
#[tokio::test]
async fn a_picture_of_a_question_that_is_gone_names_its_sender_to_nobody_who_got_it() {
    let (app, domains) = every_domain().await;
    let asker = app.user("asker").await;
    let asked = app.user_with_roles("asked", &["moderator"]).await;
    let outside = app.user_with_roles("outside", &["moderator"]).await;
    let settings = json!({ "boxOpen": true, "allowImages": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(&app, &asked, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let photo = picture(&app, &asker, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let question = json!({ "user": asked.id, "text": "これなに", "imageAssetId": photo });
    done(&app, &asker, "ask.v1.QuestionBoxService/AskQuestion", question).await;
    sqlx::query("DELETE FROM ask_questions WHERE image_asset_id = $1").bind(photo).execute(&app.core.db).await.unwrap();
    sqlx::query("DELETE FROM media_asset_holders WHERE asset_id = $1").bind(photo).execute(&app.core.db).await.unwrap();
    // Prompts are for friends.
    for (from, to) in [(&asker, &asked), (&asked, &asker)] {
        done(&app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let prompt = done(&app, &asked, "ask.v1.PromptService/CreatePrompt", json!({ "text": "なにみた？" })).await;
    let answer = picture(&app, &asker, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let response = json!({ "promptId": prompt["prompt"]["id"], "text": "これ", "imageAssetId": answer });
    done(&app, &asker, "ask.v1.PromptService/RespondToPrompt", response).await;
    let delete = json!({ "promptId": prompt["prompt"]["id"] });
    done(&app, &asked, "ask.v1.PromptService/DeletePrompt", delete).await;
    for upload in [photo, answer] {
        let case = flag(&app, &domains, upload).await;
        assert_author_shown(&app, &case, &asker, &outside, &[&asked]).await;
    }

    // An erased account is in none of it.
    let erased = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": asker.id }),
    };
    domains.ask.handle_event(erased).await.unwrap();
    let people: Vec<Vec<Uuid>> = sqlx::query_scalar("SELECT people FROM ask_unnamed_uploads WHERE asset_id = ANY($1)")
        .bind(vec![photo, answer])
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert_eq!(people, [[asked.id], [asked.id]]);
}

/// What an item is to a report or a takedown: as its recipient got it, and what they answered or show.
const RECEIVED: SubjectType = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION;
const SHOWN: SubjectType = SubjectType::SUBJECT_TYPE_QUESTION;

/// Somebody asked a member of the staff a question without their name: the three ways of site moderation to it.
struct Asked {
    app: TestApp,
    domains: Domains,
    asker: TestUser,
    /// Was asked, and is a moderator and an admin.
    asked: TestUser,
    outside: TestUser,
    /// Has nothing to do with any of it.
    bystander: TestUser,
}

async fn asked() -> Asked {
    let (app, domains) = every_domain().await;
    let asker = app.user("asker").await;
    let asked = app.user_with_roles("asked", &["moderator", "admin"]).await;
    let outside = app.user_with_roles("outside", &["moderator"]).await;
    let settings = json!({ "boxOpen": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(&app, &asked, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let bystander = app.user("bystander").await;
    Asked { app, domains, asker, asked, outside, bystander }
}

impl Asked {
    /// A question in the box of who was asked.
    async fn question(&self) -> String {
        let question = json!({ "user": self.asked.id, "text": "きらい" });
        done(&self.app, &self.asker, "ask.v1.QuestionBoxService/AskQuestion", question).await;
        // The delivery worker lets it through.
        for event in self.app.events("ask.question.stored").await {
            self.domains.ask.handle_event(event).await.unwrap();
        }
        let id: Uuid = sqlx::query_scalar(
            "SELECT id FROM ask_questions WHERE sender_id = $1 AND delivered_at IS NOT NULL ORDER BY id DESC LIMIT 1",
        )
        .bind(self.asker.id)
        .fetch_one(&self.app.core.db)
        .await
        .unwrap();
        id.to_string()
    }

    /// A response to a prompt of who was asked.
    async fn response(&self) -> String {
        // Prompts are for friends.
        befriend(&self.app, &self.asker, &self.asked).await;
        let prompt = json!({ "text": "わたしの印象は？" });
        let prompt = done(&self.app, &self.asked, "ask.v1.PromptService/CreatePrompt", prompt).await;
        let response = json!({ "promptId": prompt["prompt"]["id"], "text": "きらい" });
        done(&self.app, &self.asker, "ask.v1.PromptService/RespondToPrompt", response).await;
        let id: Uuid = sqlx::query_scalar(
            "UPDATE ask_prompt_responses SET delivered_at = COALESCE(delivered_at, now())
             WHERE prompt_id = $1::uuid RETURNING id",
        )
        .bind(prompt["prompt"]["id"].as_str().unwrap())
        .fetch_one(&self.app.core.db)
        .await
        .unwrap();
        id.to_string()
    }

    async fn prompt_of(&self, response: &str) -> String {
        let prompt: Uuid = sqlx::query_scalar("SELECT prompt_id FROM ask_prompt_responses WHERE id = $1::uuid")
            .bind(response)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        prompt.to_string()
    }

    /// A 🔥 from the asker for who was asked.
    async fn flame(&self) -> String {
        let flame: Uuid = sqlx::query_scalar(
            "WITH poll AS (INSERT INTO ask_poll_questions (text_ja, text_en) VALUES ('やさしい', 'Kind') RETURNING id)
         INSERT INTO ask_flames (receiver_id, sender_id, question_id, delivered_at)
         SELECT $1, $2, id, now() FROM poll RETURNING id",
        )
        .bind(self.asked.id)
        .bind(self.asker.id)
        .fetch_one(&self.app.core.db)
        .await
        .unwrap();
        flame.to_string()
    }

    /// `by` reports the item, and admin hears of it: its open case.
    async fn reported(&self, by: &TestUser, kind: SubjectType, item: &str) -> String {
        let subject = json!({ "type": kind as i32, "id": item });
        let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&self.app, by, "engagement.v1.ReportService/CreateReport", report).await;
        for event in self.app.events("engagement.report.created").await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
        let case: Uuid = sqlx::query_scalar(
            "SELECT id FROM moderation_cases WHERE subject_type = $1 AND subject_id = $2::uuid AND status = 'open'",
        )
        .bind(kind as i32)
        .bind(item)
        .fetch_one(&self.app.core.db)
        .await
        .unwrap();
        case.to_string()
    }

    async fn take_down(&self, by: &TestUser, kind: SubjectType, item: &str) -> Result<Value, String> {
        let takedown = json!({ "subject": { "type": kind as i32, "id": item }, "reason": "いやがらせ" });
        ask(&self.app, by, &format!("{MODERATION}/TakedownContent"), takedown).await
    }

    /// Whom the decisions about the item are about, and whether that is hidden, in order.
    async fn decided(&self, item: &str) -> Vec<(Option<Uuid>, bool)> {
        sqlx::query_as(
            "SELECT target_user_id, target_hidden FROM moderation_actions
             WHERE subject_id = $1::uuid ORDER BY target_hidden, target_user_id",
        )
        .bind(item)
        .fetch_all(&self.app.core.db)
        .await
        .unwrap()
    }

    async fn answer(&self, question: &str, audience: &str) {
        let answer = json!({ "questionId": question, "text": "ばか", "audience": audience });
        done(&self.app, &self.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    }

    async fn publish(&self, response: &str) {
        let publish = json!({ "responseId": response, "published": true });
        done(&self.app, &self.asked, "ask.v1.PromptService/SetResponsePublished", publish).await;
    }

    /// What the audit log and the moderation log tell who was asked of what the colleague did (all of it: the tests
    /// share the logs, and a page of everybody's need not have it).
    async fn logs_of_outside(&self) -> (Value, Value) {
        let by = json!({ "actorId": self.outside.id });
        let log = done(&self.app, &self.asked, "admin.v1.SystemService/ListAuditLog", by).await;
        let by = json!({ "moderatorId": self.outside.id });
        (log, done(&self.app, &self.asked, &format!("{MODERATION}/ListModerationActions"), by).await)
    }

    /// What the two logs tell who was asked: nothing names the asker, and what was done about the question stands
    /// under its day alone, on which they are told about no one person: not whose account the same colleague opened.
    async fn assert_logs_tell_nothing(&self, question: &str, actions: &[&str]) {
        let other = json!({ "userId": self.bystander.id });
        done(&self.app, &self.outside, "admin.v1.UserAdminService/GetUser", other).await;
        let (log, decided) = self.logs_of_outside().await;
        for answer in [&log, &decided] {
            assert!(!answer.to_string().contains(&self.asker.id.to_string()), "{answer}");
        }
        let hidden: Vec<(String, bool, Option<i32>, Option<Uuid>)> = sqlx::query_as(
            "SELECT action, target_hidden, subject_type, subject_id FROM admin_audit_log
             WHERE actor_id = $1 AND action = ANY($2) ORDER BY action",
        )
        .bind(self.outside.id)
        .bind(actions)
        .fetch_all(&self.app.core.db)
        .await
        .unwrap();
        assert_eq!(hidden.len(), actions.len(), "{hidden:?}");
        let question: Uuid = question.parse().unwrap();
        for entry in &hidden {
            assert_eq!((entry.1, entry.2, entry.3), (true, Some(RECEIVED as i32), Some(question)), "{entry:?}");
        }
        let of_outside = log["entries"].as_array().unwrap();
        for entry in of_outside {
            if entry["action"] == "user.viewed" {
                assert_eq!((&entry["dayWithheld"], &entry["targetUser"]), (&json!(true), &Value::Null), "{entry}");
            } else {
                assert_eq!((&entry["targetWithheld"], &entry["dayOnly"]), (&json!(true), &json!(true)), "{entry}");
            }
        }
        assert!(of_outside.iter().any(|entry| entry["action"] == "user.viewed"), "{of_outside:?}");
        assert!(!log.to_string().contains(&self.bystander.id.to_string()), "{log}");
    }
}

async fn befriend(app: &TestApp, one: &TestUser, other: &TestUser) {
    for (from, to) in [(one, other), (other, one)] {
        // The second time they are.
        let request = json!({ "userId": to.id });
        let _ = ask(app, from, "social.v1.FriendService/SendFriendRequest", request).await;
    }
}

/// Reported by who was asked: the case has the asker for its hidden owner, and who was asked decides nothing.
#[tokio::test]
async fn a_case_about_a_question_names_its_sender_to_nobody_who_was_asked() {
    let scene = asked().await;
    let question = scene.question().await;
    let subject = json!({ "type": RECEIVED as i32, "id": question });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(&scene.app, &scene.asked, "engagement.v1.ReportService/CreateReport", report).await;
    for event in scene.app.events("engagement.report.created").await {
        scene.domains.admin.handle_event(event).await.unwrap();
    }
    let case = case_of(&scene.app, question.parse().unwrap()).await;
    assert_author_shown(&scene.app, &case, &scene.asker, &scene.outside, &[&scene.asked]).await;
    let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
    let refused = ask(&scene.app, &scene.asked, &format!("{MODERATION}/ResolveCase"), decide).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");

    // The decision acts on the account, and outlives the question.
    let warn = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_WARN", "reason": "いやがらせ" });
    done(&scene.app, &scene.outside, &format!("{MODERATION}/ResolveCase"), warn).await;
    let warned: (Uuid, bool) =
        sqlx::query_as("SELECT target_user_id, target_hidden FROM moderation_actions WHERE case_id = $1::uuid")
            .bind(&case)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(warned, (scene.asker.id, true));
    sqlx::query("DELETE FROM ask_questions WHERE id = $1::uuid")
        .bind(&question)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    assert_author_shown(&scene.app, &case, &scene.asker, &scene.outside, &[&scene.asked]).await;
    let (log, decided) = scene.logs_of_outside().await;
    for answer in [&log, &decided] {
        assert!(!answer.to_string().contains(&scene.asker.id.to_string()), "{answer}");
    }

    // An erased account is in none of it.
    let erased = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": scene.asker.id }),
    };
    scene.domains.ask.handle_event(erased).await.unwrap();
    let kept: (Option<Uuid>, Option<Uuid>) =
        sqlx::query_as("SELECT sender_id, recipient_id FROM ask_moderated WHERE item_id = $1::uuid")
            .bind(&question)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, (None, Some(scene.asked.id)));
}

/// Taken down without a case: who was asked cannot, and reads nothing of it when a colleague does.
#[tokio::test]
async fn a_question_taken_down_without_a_case_names_its_sender_to_nobody_who_was_asked() {
    let scene = asked().await;
    let question = scene.question().await;
    let subject = json!({ "type": RECEIVED as i32, "id": question });
    let takedown = json!({ "subject": subject, "reason": "いやがらせ" });
    let refused = ask(&scene.app, &scene.asked, &format!("{MODERATION}/TakedownContent"), takedown.clone()).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    done(&scene.app, &scene.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
    let decided: (Uuid, bool) =
        sqlx::query_as("SELECT target_user_id, target_hidden FROM moderation_actions WHERE subject_id = $1::uuid")
            .bind(&question)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(decided, (scene.asker.id, true), "it is about the asker, whom the log names to nobody");
    let named: i64 =
        sqlx::query_scalar("SELECT count(*) FROM admin_audit_log WHERE target_user_id = $1 AND NOT target_hidden")
            .bind(scene.asker.id)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(named, 0);
    scene.assert_logs_tell_nothing(&question, &["ask.viewed"]).await;
}

/// A colleague looks up who sent it: the entry is on a day who was asked is not told, also once the question is gone.
#[tokio::test]
async fn a_look_at_who_sent_a_question_is_on_no_day_for_who_was_asked() {
    let scene = asked().await;
    let question = scene.question().await;
    let look = json!({ "questionId": question });
    let own = ask(&scene.app, &scene.asked, "ask.v1.AskModerationService/InspectQuestion", look.clone()).await;
    assert_eq!(own.unwrap_err(), "CONFLICT_OF_INTEREST");
    let seen = done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectQuestion", look).await;
    assert_eq!(seen["record"]["sender"]["id"], json!(scene.asker.id.to_string()));
    scene.assert_logs_tell_nothing(&question, &["ask.sender_revealed"]).await;
    sqlx::query("DELETE FROM ask_questions WHERE id = $1::uuid")
        .bind(&question)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    scene.assert_logs_tell_nothing(&question, &["ask.sender_revealed"]).await;
}

/// The asker is on the staff too: they take their question down no more than who was asked, and decide nothing.
#[tokio::test]
async fn a_moderator_who_asked_without_their_name_does_not_handle_their_question() {
    let scene = asked().await;
    sqlx::query("UPDATE users SET roles = '{moderator}' WHERE id = $1")
        .bind(scene.asker.id)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    let asker = scene.app.sign_in(scene.asker.id).await;
    let question = scene.question().await;
    let subject = json!({ "type": RECEIVED as i32, "id": question });
    let takedown = json!({ "subject": subject, "reason": "なし" });
    let refused = ask(&scene.app, &asker, &format!("{MODERATION}/TakedownContent"), takedown).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    let look = json!({ "questionId": question });
    let refused = ask(&scene.app, &asker, "ask.v1.AskModerationService/InspectQuestion", look).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    let case = scene.reported(&scene.asked, RECEIVED, &question).await;
    let opened = done(&scene.app, &asker, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
    assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{opened}");
    assert!(!opened.to_string().contains(&scene.asked.id.to_string()), "nor who reported it: {opened}");
    let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
    let refused = ask(&scene.app, &asker, &format!("{MODERATION}/ResolveCase"), decide).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
}

/// What stood on the page of who was asked was theirs when it was taken down. There is nothing left to take down a
/// second time: it is about nobody, and does not become the asker's.
#[tokio::test]
async fn what_was_taken_down_from_a_page_does_not_become_its_senders() {
    let scene = asked().await;
    let (question, response) = (scene.question().await, scene.response().await);
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.publish(&response).await;
    for item in [&question, &response] {
        scene.take_down(&scene.outside, SHOWN, item).await.unwrap();
        for event in scene.app.events("admin.content.removed").await {
            scene.domains.ask.handle_event(event).await.unwrap();
        }
        assert_eq!(scene.take_down(&scene.outside, SHOWN, item).await.unwrap_err(), "SUBJECT_NOT_FOUND");
        assert_eq!(scene.decided(item).await, [(Some(scene.asked.id), false)]);
    }
}

/// A private answer has two authors as every other: taken down as the answer it is of who answered, by name, whoever
/// of the staff does it, and as the question of who asked, whom it hides.
#[tokio::test]
async fn whose_a_private_answer_is_does_not_depend_on_who_takes_it_down() {
    let scene = asked().await;
    sqlx::query("UPDATE users SET roles = '{moderator}' WHERE id = $1")
        .bind(scene.asker.id)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    let asker = scene.app.sign_in(scene.asker.id).await;
    for by in [&scene.outside, &asker] {
        let question = scene.question().await;
        scene.answer(&question, "ANSWER_AUDIENCE_PRIVATE").await;
        scene.take_down(by, SHOWN, &question).await.unwrap();
        assert_eq!(scene.decided(&question).await, [(Some(scene.asked.id), false)], "{}", by.handle);
    }
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PRIVATE").await;
    for party in [&asker, &scene.asked] {
        assert_eq!(scene.take_down(party, RECEIVED, &question).await.unwrap_err(), "CONFLICT_OF_INTEREST");
    }
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    assert_eq!(scene.decided(&question).await, [(Some(scene.asker.id), true)]);
}

/// Without an answer there is none to take down: a decision would be about nobody, and the question would go.
#[tokio::test]
async fn an_answer_that_is_not_there_is_not_taken_down() {
    let scene = asked().await;
    let (question, response) = (scene.question().await, scene.response().await);
    for item in [&question, &response, &Uuid::now_v7().to_string()] {
        for by in [&scene.outside, &scene.asked] {
            assert_eq!(scene.take_down(by, SHOWN, item).await.unwrap_err(), "SUBJECT_NOT_FOUND", "{}", by.handle);
        }
        assert_eq!(scene.decided(item).await, []);
    }
    // Nor is a prompt anything its owner was sent.
    let prompt: Uuid = sqlx::query_scalar("SELECT prompt_id FROM ask_prompt_responses WHERE id = $1::uuid")
        .bind(&response)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
    let refused = scene.take_down(&scene.outside, RECEIVED, &prompt.to_string()).await;
    assert_eq!(refused.unwrap_err(), "SUBJECT_NOT_FOUND");
}

/// Who was asked reports what they got, and somebody else what they made of it, before or after: two cases. The one
/// about who sent it tells neither of the two who the other is or that somebody reported the answer, and a decision
/// about the one is none about the other.
#[tokio::test]
async fn what_was_asked_and_what_was_answered_are_two_cases() {
    let scene = asked().await;
    sqlx::query("UPDATE users SET roles = '{moderator}' WHERE id = $1")
        .bind(scene.asker.id)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    let asker = scene.app.sign_in(scene.asker.id).await;
    let friend = scene.app.user("friend").await;
    let (question, response) = (scene.question().await, scene.response().await);
    befriend(&scene.app, &friend, &scene.asked).await;
    // The response is reported while it waits, the question once it is on the page.
    let of_response = scene.reported(&scene.asked, RECEIVED, &response).await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.publish(&response).await;
    let of_answer = scene.reported(&friend, SHOWN, &question).await;
    let of_question = scene.reported(&scene.asked, RECEIVED, &question).await;
    let on_page = scene.reported(&friend, SHOWN, &response).await;

    for (item, hidden, named) in [(&question, &of_question, &of_answer), (&response, &of_response, &on_page)] {
        let about = async |case: &str| -> (Option<Uuid>, bool, i32, String) {
            sqlx::query_as(
                "SELECT subject_owner_id, owner_hidden, report_count, status FROM moderation_cases WHERE id = $1::uuid",
            )
            .bind(case)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap()
        };
        assert_eq!(about(hidden).await, (Some(asker.id), true, 1, "open".into()));
        assert_eq!(about(named).await, (Some(scene.asked.id), false, 1, "open".into()));
        assert_author_shown(&scene.app, hidden, &scene.asker, &scene.outside, &[&scene.asked]).await;
        let of_case = json!({ "caseId": hidden });
        for (party, other) in [(&scene.asked, &asker), (&asker, &scene.asked)] {
            let opened = done(&scene.app, party, &format!("{MODERATION}/GetCase"), of_case.clone()).await;
            assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{opened}");
            for id in [other.id, friend.id] {
                assert!(!opened.to_string().contains(&id.to_string()), "{opened}");
            }
            let decide = json!({ "caseId": hidden, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
            let refused = ask(&scene.app, party, &format!("{MODERATION}/ResolveCase"), decide).await;
            assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
        }

        // Taken down by its ID, what is on the page resolves the case about that alone.
        let taken = scene.take_down(&scene.outside, SHOWN, item).await.unwrap();
        assert_eq!(taken["resolvedCase"]["id"], json!(named), "{taken}");
        assert_eq!(scene.decided(item).await, [(Some(scene.asked.id), false)]);
        assert_eq!(about(hidden).await.3, "open");
        for event in scene.app.events("admin.content.removed").await {
            scene.domains.ask.handle_event(event).await.unwrap();
        }
        // The other is decided on its own, though the item is gone.
        let taken = scene.take_down(&scene.outside, RECEIVED, item).await.unwrap();
        assert_eq!(taken["resolvedCase"]["id"], json!(hidden), "{taken}");
        assert_eq!(scene.decided(item).await, [(Some(scene.asked.id), false), (Some(asker.id), true)]);
    }
}

/// A colleague reads an answer on the page and, within the hour, the question it was taken back from: two looks, and
/// the second is about somebody hidden.
#[tokio::test]
async fn a_look_at_a_question_is_not_counted_with_one_at_its_answer() {
    let scene = asked().await;
    let question = scene.question().await;
    let answer = json!({ "questionId": question, "text": "ばか", "audience": "ANSWER_AUDIENCE_FRIENDS" });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    let read = |kind: SubjectType| json!({ "subject": { "type": kind as i32, "id": question } });
    done(&scene.app, &scene.outside, "engagement.v1.CommentService/ListComments", read(SHOWN)).await;
    let back = json!({ "questionId": question });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/DeleteAnswer", back).await;
    let gone = ask(&scene.app, &scene.outside, "engagement.v1.CommentService/ListComments", read(SHOWN)).await;
    assert_eq!(gone.unwrap_err(), "SUBJECT_NOT_FOUND");
    done(&scene.app, &scene.outside, "engagement.v1.CommentService/ListComments", read(RECEIVED)).await;

    let (log, _) = scene.logs_of_outside().await;
    let looks = log["entries"].as_array().unwrap();
    assert!(looks.iter().all(|look| look["action"] == "ask.viewed" && look["times"] == 1), "{log}");
    let of = |mark: &str| looks.iter().filter(|look| look[mark] == json!(true)).count();
    // The one at the answer named who was asked, on a day they are told nothing about anybody.
    assert_eq!((looks.len(), of("targetWithheld"), of("dayOnly"), of("dayWithheld")), (2, 1, 1, 1), "{log}");
    assert!(looks.iter().all(|look| look["targetUser"].is_null()), "{log}");
}

/// The people of an item, as they are written down for the cases and looks about it.
async fn written_down(app: &TestApp, items: &[Uuid]) -> Vec<Uuid> {
    sqlx::query_scalar(
        "SELECT person FROM ask_moderated, unnest(ARRAY[sender_id, recipient_id]) AS person
         WHERE item_id = ANY($1) AND person IS NOT NULL",
    )
    .bind(items)
    .fetch_all(&app.core.db)
    .await
    .unwrap()
}

/// An account is erased while a colleague looks up who sent something: whichever comes first, nothing of the account
/// stays written down. Another connection holds back the one that is ahead between its two steps.
#[tokio::test]
async fn an_account_erased_during_a_look_is_not_written_down() {
    let mut wrong = Vec::new();
    for (sender_goes, look_first) in [(true, true), (true, false), (false, true), (false, false)] {
        let scene = asked().await;
        let gone = if sender_goes { &scene.asker } else { &scene.asked };
        let (question, response) = (scene.question().await, scene.response().await);
        let flame = scene.flame().await;
        let items: Vec<Uuid> = [&question, &response, &flame].map(|id| id.parse().unwrap()).to_vec();
        let mut other = sqlx::PgConnection::connect(&scene.app.core.cfg.database_url).await.unwrap();
        // The erasure comes to this row after the items; a look ends on the rows of `ask_moderated`.
        sqlx::query("INSERT INTO ask_poll_questions (text_ja, text_en, created_by) VALUES ('', '', $1)")
            .bind(gone.id)
            .execute(&mut other)
            .await
            .unwrap();
        sqlx::raw_sql("BEGIN").execute(&mut other).await.unwrap();
        let hold = if look_first {
            sqlx::query("INSERT INTO ask_moderated (item_id) SELECT unnest($1::uuid[])").bind(&items)
        } else {
            sqlx::query("SELECT 1 FROM ask_poll_questions WHERE created_by = $1 FOR UPDATE").bind(gone.id)
        };
        hold.execute(&mut other).await.unwrap();

        let looks = async {
            let looks = [
                ("InspectQuestion", json!({ "questionId": question })),
                ("InspectPromptResponse", json!({ "responseId": response })),
                ("InspectFlame", json!({ "flameId": flame })),
            ];
            let answers = futures::future::join_all(looks.map(async |(rpc, id)| {
                ask(&scene.app, &scene.outside, &format!("ask.v1.AskModerationService/{rpc}"), id).await
            }))
            .await;
            // Read before the erasure ends, the item is shown once more.
            assert!(answers.iter().all(Result::is_ok), "{answers:?}");
        };
        let erased = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": gone.id }),
        };
        let erasure = async { scene.domains.ask.handle_event(erased).await.unwrap() };
        // The first waits for `other`, the second for the first; then `other` lets go.
        let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut other).await.unwrap();
        let (app, all) = (&scene.app, items.len());
        if look_first {
            let then = async {
                let looking = app.once_blocked(&[holder], all).await;
                let release = async {
                    app.once_blocked(&looking, 1).await;
                    sqlx::raw_sql("ROLLBACK").execute(&mut other).await.unwrap();
                };
                tokio::join!(erasure, release)
            };
            tokio::join!(looks, then);
        } else {
            let then = async {
                let erasing = app.once_blocked(&[holder], 1).await;
                let release = async {
                    app.once_blocked(&erasing, all).await;
                    sqlx::raw_sql("ROLLBACK").execute(&mut other).await.unwrap();
                };
                tokio::join!(looks, release)
            };
            tokio::join!(erasure, then);
        }
        let people = written_down(&scene.app, &items).await;
        // The other of the two is, where there was something to look at.
        let kept = if sender_goes || look_first { items.len() } else { 0 };
        if people.contains(&gone.id) || people.len() != kept {
            wrong.push((sender_goes, look_first, people));
        }
    }
    assert!(wrong.is_empty(), "sender goes, look first, who is written down: {wrong:?}");
}

/// A response to a prompt: as a question. On the prompt's page it is also of who put it there.
#[tokio::test]
async fn a_response_to_a_prompt_names_its_sender_to_nobody_who_got_it() {
    let scene = asked().await;
    let (reported, taken, published) = (scene.response().await, scene.response().await, scene.response().await);
    let case = scene.reported(&scene.asked, RECEIVED, &reported).await;
    assert_author_shown(&scene.app, &case, &scene.asker, &scene.outside, &[&scene.asked]).await;
    assert_eq!(scene.take_down(&scene.asked, RECEIVED, &taken).await.unwrap_err(), "CONFLICT_OF_INTEREST");
    scene.take_down(&scene.outside, RECEIVED, &taken).await.unwrap();
    let look = json!({ "responseId": taken });
    done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectPromptResponse", look).await;
    assert_eq!(scene.decided(&taken).await, [(Some(scene.asker.id), true)]);
    scene.assert_logs_tell_nothing(&taken, &["ask.sender_revealed"]).await;

    scene.publish(&published).await;
    scene.take_down(&scene.outside, SHOWN, &published).await.unwrap();
    assert_eq!(scene.decided(&published).await, [(Some(scene.asked.id), false)], "it was on their page");
}

/// No case is about a 🔥, and a look at who gave it is on no day for who got it.
#[tokio::test]
async fn a_look_at_who_gave_a_flame_is_on_no_day_for_who_got_it() {
    let scene = asked().await;
    let flame = scene.flame().await;
    let look = json!({ "flameId": flame });
    let own = ask(&scene.app, &scene.asked, "ask.v1.AskModerationService/InspectFlame", look.clone()).await;
    assert_eq!(own.unwrap_err(), "CONFLICT_OF_INTEREST");
    done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectFlame", look).await;
    scene.assert_logs_tell_nothing(&flame, &["ask.sender_revealed"]).await;
}

/// Two moderators look and take down at once: both are answered, and all of it is about the asker, whom it hides.
#[tokio::test]
async fn two_moderators_at_one_question_at_once_hide_who_sent_it() {
    let scene = asked().await;
    let other = scene.app.user_with_roles("other", &["moderator"]).await;
    let question = scene.question().await;
    let subject = json!({ "type": RECEIVED as i32, "id": question });
    let takedown = json!({ "subject": subject, "reason": "いやがらせ" });
    let look = json!({ "questionId": question });
    let takedowns = format!("{MODERATION}/TakedownContent");
    tokio::join!(
        done(&scene.app, &scene.outside, &takedowns, takedown.clone()),
        done(&scene.app, &other, &takedowns, takedown),
        done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectQuestion", look.clone()),
        done(&scene.app, &other, "ask.v1.AskModerationService/InspectQuestion", look),
    );
    assert_eq!(scene.decided(&question).await, [(Some(scene.asker.id), true); 2]);
    let kept: (Option<Uuid>, Option<Uuid>) =
        sqlx::query_as("SELECT sender_id, recipient_id FROM ask_moderated WHERE item_id = $1::uuid")
            .bind(&question)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, (Some(scene.asker.id), Some(scene.asked.id)));
}

/// One takes down the answer while the other takes down the question: each decision is about its author.
#[tokio::test]
async fn an_answer_and_its_question_taken_down_at_once_are_two_decisions() {
    let scene = asked().await;
    let other = scene.app.user_with_roles("other", &["moderator"]).await;
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    let (shown, received) =
        tokio::join!(scene.take_down(&scene.outside, SHOWN, &question), scene.take_down(&other, RECEIVED, &question),);
    shown.and(received).unwrap();
    assert_eq!(scene.decided(&question).await, [(Some(scene.asked.id), false), (Some(scene.asker.id), true)]);
    // Both events are done with, in whichever order.
    for event in scene.app.events("admin.content.removed").await {
        scene.domains.ask.handle_event(event).await.unwrap();
    }
    let gone: bool = sqlx::query_scalar("SELECT removed_at IS NOT NULL FROM ask_questions WHERE id = $1::uuid")
        .bind(&question)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
    assert!(gone);
}

impl Asked {
    /// Hands what was written since about these people or the item to every domain that keeps something about it, in
    /// order, and twice, as events may come.
    async fn hear(&self, item: &str, heard: &mut Vec<Uuid>) {
        let ours: Vec<String> = [&self.asker, &self.asked, &self.bystander]
            .iter()
            .map(|user| user.id.to_string())
            .chain([item.to_owned()])
            .collect();
        loop {
            let mut fresh = self.app.events("").await;
            // The tests share the outbox.
            fresh.retain(|event| {
                let told = format!("{:?} {}", event.actor_id, event.data);
                !heard.contains(&event.id) && ours.iter().any(|id| told.contains(id))
            });
            if fresh.is_empty() {
                return;
            }
            for event in fresh {
                heard.push(event.id);
                for _ in 0..2 {
                    self.domains.ask.handle_event(event.clone()).await.unwrap();
                    self.domains.engagement.handle_event(event.clone()).await.unwrap();
                    self.domains.feed.handle_event(event.clone()).await.unwrap();
                    self.domains.notify.handle_event(event.clone()).await.unwrap();
                }
            }
        }
    }

    /// The likes and the comments under the answer as a reader gets them; `None` when they find no answer.
    async fn liked(&self, question: &str) -> Option<(i64, usize)> {
        let of = json!({ "questionId": question });
        let found = ask(&self.app, &self.bystander, "ask.v1.QuestionBoxService/GetQuestion", of).await.ok()?;
        let subject = json!({ "subject": { "type": SHOWN as i32, "id": question } });
        let comments =
            done(&self.app, &self.bystander, "engagement.v1.CommentService/ListComments", subject).await["comments"]
                .as_array()
                .map_or(0, Vec::len);
        Some((found["question"]["likeCount"].as_i64().unwrap_or(0), comments))
    }

    /// The entries about answers in what a reader sees of the one who was asked.
    async fn in_feed(&self) -> usize {
        let theirs = json!({ "userId": self.asked.id, "kindPrefix": "ask" });
        let page = done(&self.app, &self.bystander, "feed.v1.ActivityService/ListUserActivity", theirs).await;
        page["activities"].as_array().map_or(0, Vec::len)
    }

    /// The kinds of what is in the inbox of notifications, and all of it as text.
    async fn told(&self, user: &TestUser) -> (Vec<String>, String) {
        let inbox = done(&self.app, user, "notify.v1.InboxService/ListNotifications", json!({})).await;
        let mut kinds: Vec<String> = inbox["notifications"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|entry| entry["kind"].as_str().unwrap().to_owned())
            .collect();
        kinds.sort();
        (kinds, inbox.to_string())
    }

    /// Whom the decision was about appeals, and a colleague of who decided finds they are right.
    async fn appealed(&self, by: &TestUser, decision: &str) -> Value {
        self.appeal_answered(by, decision, "APPEAL_OUTCOME_REVERSED").await
    }

    async fn appeal_answered(&self, by: &TestUser, decision: &str, outcome: &str) -> Value {
        let appeal = json!({ "decisionId": decision, "text": "これはちがうよ" });
        done(&self.app, by, "admin.v1.DecisionService/AppealDecision", appeal).await;
        let appeal: Uuid = sqlx::query_scalar("SELECT id FROM moderation_appeals WHERE action_id = $1::uuid")
            .bind(decision)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        let second = self.app.user_with_roles("second", &["moderator", "admin"]).await;
        let take = json!({ "appealId": appeal });
        let taken = done(&self.app, &second, "admin.v1.AppealService/TakeAppeal", take).await;
        let answer = json!({ "appealId": appeal, "outcome": outcome, "answer": "まちがいだったよ" });
        done(&self.app, &second, "admin.v1.AppealService/AnswerAppeal", answer).await;
        taken
    }

    /// The newest decision about them, by the ID they have for it: staff have another for one about a hidden author.
    async fn decision_about(&self, user: &TestUser) -> String {
        let theirs = done(&self.app, user, "admin.v1.DecisionService/ListMyDecisions", json!({})).await;
        theirs["decisions"][0]["id"].as_str().unwrap().to_owned()
    }

    /// Whether they are told that what was given back to them could not come back.
    async fn lost(&self, by: &TestUser, decision: &str) -> bool {
        self.came_to(by, decision).await.0 == "CONTENT_RETURN_NEVER"
    }

    /// What their decision page says became of the content, and what it comes back with.
    async fn came_to(&self, by: &TestUser, decision: &str) -> (String, Option<String>) {
        let of = json!({ "decisionId": decision });
        let seen = done(&self.app, by, "admin.v1.DecisionService/GetMyDecision", of).await;
        let appeal = &seen["decision"]["appeal"];
        let named = |field: &str| appeal[field].as_str().map(str::to_owned);
        (named("contentReturn").unwrap_or_default(), named("contentStandsOn"))
    }

    /// How often they were told of something of this kind.
    async fn times_told(&self, user: &TestUser, kind: &str) -> usize {
        self.told(user).await.0.iter().filter(|told| *told == kind).count()
    }
}

/// An answer in public with a like, a comment and an entry in the feed: a takedown of either subject takes all of it,
/// is about the one who wrote that subject alone, and an appeal gives all of it back. Whoever was asked is told of a
/// question that it was not theirs, and never whose.
#[tokio::test]
async fn a_takedown_takes_what_was_decided_about_and_an_appeal_gives_it_back() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    let subject = json!({ "type": SHOWN as i32, "id": question });
    let like = json!({ "subject": subject, "reaction": { "kind": "REACTION_KIND_LIKE" } });
    done(&scene.app, &scene.bystander, "engagement.v1.ReactionService/SetReaction", like).await;
    let comment = json!({ "subject": subject, "text": "わかる" });
    done(&scene.app, &scene.bystander, "engagement.v1.CommentService/CreateComment", comment).await;
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (Some((1, 1)), 1));
    let (before, _) = scene.told(&scene.asked).await;
    let (asker_before, _) = scene.told(&scene.asker).await;
    assert!(before.contains(&"ask.question".to_owned()) && asker_before == ["ask.answered"], "{before:?}");

    // The answer. The question waits in the inbox again, and the entry about it is still right.
    scene.take_down(&scene.outside, SHOWN, &question).await.unwrap();
    let answer = scene.decision_about(&scene.asked).await;
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (None, 0));
    let waiting = done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/ListInbox", json!({})).await;
    assert_eq!(waiting["questions"][0]["id"], json!(question), "{waiting}");
    let (kinds, _) = scene.told(&scene.asked).await;
    assert!(kinds.contains(&"ask.question".to_owned()), "{kinds:?}");
    assert!(kinds.contains(&"system.content_removed".to_owned()), "its author is told: {kinds:?}");
    let (kinds, _) = scene.told(&scene.asker).await;
    assert!(!kinds.iter().any(|kind| kind.starts_with("system.")), "the asker is told nothing: {kinds:?}");
    assert_eq!(scene.decided(&question).await, [(Some(scene.asked.id), false)]);

    let taken = scene.appealed(&scene.asked, &answer).await;
    assert_eq!(taken["appeal"]["contentReturn"], json!("CONTENT_RETURN_SHOWN_AGAIN"), "{taken}");
    assert!(!scene.lost(&scene.asked, &answer).await);
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (Some((1, 1)), 1));

    // The question, and the answer with it.
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    let removal = scene.decision_about(&scene.asker).await;
    // The hourly run finds nothing final in it.
    scene.domains.admin.let_go_of_final_takedowns().await.unwrap();
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (None, 0));
    let decided = [(Some(scene.asked.id), false), (Some(scene.asker.id), true)];
    assert_eq!(scene.decided(&question).await, decided, "none of it is about who was asked");
    let (kinds, said) = scene.told(&scene.asked).await;
    assert_eq!(kinds.iter().filter(|kind| *kind == "ask.question_removed").count(), 1, "{kinds:?}");
    assert_eq!(kinds.iter().filter(|kind| *kind == "system.content_removed").count(), 1, "of their answer: {kinds:?}");
    assert!(!kinds.contains(&"ask.question".to_owned()), "there is none to answer: {kinds:?}");
    let decisions = done(&scene.app, &scene.asked, "admin.v1.DecisionService/ListMyDecisions", json!({})).await;
    assert_eq!(decisions["decisions"].as_array().map(Vec::len), Some(1), "{decisions}");
    let (log, listed) = scene.logs_of_outside().await;
    for told in [said, decisions.to_string(), log.to_string(), listed.to_string()] {
        for name in [scene.asker.id.to_string(), scene.asker.handle.clone()] {
            assert!(!told.contains(&name), "{told}");
        }
    }

    scene.appealed(&scene.asker, &removal).await;
    assert!(!scene.lost(&scene.asker, &removal).await);
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (Some((1, 1)), 1));
    // What is told to who was asked is not told to who asked.
    let (kinds, _) = scene.told(&scene.asker).await;
    assert!(!kinds.iter().any(|kind| kind.starts_with("ask.question")), "{kinds:?}");
}

/// Both are down, and each is appealed by its author: what one of them asks for comes back with the last of the two.
#[tokio::test]
async fn an_answer_and_its_question_come_back_in_either_order() {
    let scene = asked().await;
    for answer_first in [true, false] {
        let mut heard = Vec::new();
        let question = scene.question().await;
        scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
        let subject = json!({ "type": SHOWN as i32, "id": question });
        let like = json!({ "subject": subject, "reaction": { "kind": "REACTION_KIND_LIKE" } });
        done(&scene.app, &scene.bystander, "engagement.v1.ReactionService/SetReaction", like).await;
        scene.hear(&question, &mut heard).await;
        let other = scene.app.user_with_roles("other", &["moderator"]).await;
        let (answer, removal) = tokio::join!(
            scene.take_down(&scene.outside, SHOWN, &question),
            scene.take_down(&other, RECEIVED, &question),
        );
        answer.and(removal).unwrap();
        let (answer, removal) = (scene.decision_about(&scene.asked).await, scene.decision_about(&scene.asker).await);
        scene.hear(&question, &mut heard).await;
        assert_eq!(scene.liked(&question).await, None);

        let order = [(&scene.asked, &answer), (&scene.asker, &removal)];
        let (first, last) = if answer_first { (order[0], order[1]) } else { (order[1], order[0]) };
        let shown_again = ("CONTENT_RETURN_SHOWN_AGAIN".to_owned(), None);
        let taken = scene.appealed(first.0, first.1).await;
        // Whoever answers reads what it comes to, and the person the same.
        let waits = ("CONTENT_RETURN_WAITS".to_owned(), Some("SUBJECT_TYPE_RECEIVED_QUESTION".to_owned()));
        let came_to = if answer_first { waits } else { shown_again.clone() };
        assert_eq!(taken["appeal"]["contentReturn"], json!(came_to.0), "{taken}");
        assert_eq!(taken["appeal"]["contentStandsOn"].as_str(), came_to.1.as_deref(), "{taken}");
        assert_eq!(scene.came_to(first.0, first.1).await, came_to);
        scene.hear(&question, &mut heard).await;
        assert_eq!(scene.liked(&question).await, None, "answer first: {answer_first}");
        scene.appealed(last.0, last.1).await;
        scene.hear(&question, &mut heard).await;
        assert_eq!(scene.liked(&question).await, Some((1, 0)), "answer first: {answer_first}");
        for (by, decision) in order {
            assert_eq!(scene.came_to(by, decision).await, shown_again, "answer first: {answer_first}");
        }
        // Of an answer that waited, its author hears when it is there again, once. The other way round the answer to
        // their appeal has said so.
        let told = scene.times_told(&scene.asked, "ask.answer_back").await;
        assert_eq!(told, 1, "answer first: {answer_first}");
        assert_eq!(scene.times_told(&scene.asker, "ask.answer_back").await, 0);
    }
}

/// A decision about the question is none about the answer: whoever reported the answer still waits for theirs.
#[tokio::test]
async fn a_report_of_the_answer_is_not_answered_by_a_takedown_of_the_question() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.reported(&scene.bystander, SHOWN, &question).await;
    let state = async || {
        done(&scene.app, &scene.bystander, "engagement.v1.ReportService/ListMyReports", json!({})).await["reports"][0]
            ["status"]
            .clone()
    };
    let before = state().await;
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    scene.hear(&question, &mut heard).await;
    assert_eq!(state().await, before);
    // Its own case is decided by itself.
    scene.take_down(&scene.outside, SHOWN, &question).await.unwrap();
    scene.hear(&question, &mut heard).await;
    assert_ne!(state().await, before);
}

/// An answer written between the decision about its question and its handling is gone for good, and so is what others
/// wrote down about it.
#[tokio::test]
async fn an_answer_written_after_the_decision_leaves_nothing_behind() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.hear(&question, &mut heard).await;
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.hear(&question, &mut heard).await;
    assert_eq!((scene.liked(&question).await, scene.in_feed().await), (None, 0));
    let (kinds, _) = scene.told(&scene.asker).await;
    assert!(!kinds.contains(&"ask.answered".to_owned()), "{kinds:?}");
}

/// The answer was given back, and waits for its question. That is down for good, or goes with the account of whoever
/// asked: only then does its author read that it cannot be brought back.
#[tokio::test]
async fn an_answer_that_waited_is_lost_with_its_question() {
    for erased in [false, true] {
        let scene = asked().await;
        let mut heard = Vec::new();
        let question = scene.question().await;
        scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
        scene.hear(&question, &mut heard).await;
        scene.take_down(&scene.outside, SHOWN, &question).await.unwrap();
        scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
        let (answer, removal) = (scene.decision_about(&scene.asked).await, scene.decision_about(&scene.asker).await);
        scene.hear(&question, &mut heard).await;
        scene.appealed(&scene.asked, &answer).await;
        assert_eq!(scene.came_to(&scene.asked, &answer).await.0, "CONTENT_RETURN_WAITS");
        if erased {
            scene.app.erase_from_takedowns(scene.asker.id).await;
        } else {
            scene.appeal_answered(&scene.asker, &removal, "APPEAL_OUTCOME_UPHELD").await;
        }
        scene.hear(&question, &mut heard).await;
        assert_eq!(scene.came_to(&scene.asked, &answer).await, ("CONTENT_RETURN_NEVER".to_owned(), None));
        assert_eq!(scene.liked(&question).await, None);
        assert_eq!(scene.times_told(&scene.asked, "ask.answer_back").await, 0);
    }
}

/// Whose answer was given back while its question is down is not told that it is lost: it comes back with the question.
#[tokio::test]
async fn who_is_told_that_their_answer_is_lost_does_not_find_it_back() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.hear(&question, &mut heard).await;
    scene.take_down(&scene.outside, SHOWN, &question).await.unwrap();
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    let (answer, removal) = (scene.decision_about(&scene.asked).await, scene.decision_about(&scene.asker).await);
    scene.hear(&question, &mut heard).await;
    scene.appealed(&scene.asked, &answer).await;
    scene.appealed(&scene.asker, &removal).await;
    scene.hear(&question, &mut heard).await;
    assert!(scene.liked(&question).await.is_some(), "it is on the page again");
    assert!(!scene.lost(&scene.asked, &answer).await, "and its author was told that it cannot be");
}

/// An answered question cannot be taken back, also while the answer is down: it would be lost although its author was
/// right.
#[tokio::test]
async fn who_asked_cannot_undo_an_appeal_that_was_granted() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    scene.hear(&question, &mut heard).await;
    let take_back = async || {
        let of = json!({ "questionId": question });
        ask(&scene.app, &scene.asker, "ask.v1.QuestionBoxService/WithdrawQuestion", of).await
    };
    assert_eq!(take_back().await.unwrap_err(), "QUESTION_ALREADY_ANSWERED");
    scene.take_down(&scene.outside, SHOWN, &question).await.unwrap();
    let answer = scene.decision_about(&scene.asked).await;
    scene.hear(&question, &mut heard).await;
    let _ = take_back().await;
    scene.appealed(&scene.asked, &answer).await;
    scene.hear(&question, &mut heard).await;
    assert!(!scene.lost(&scene.asked, &answer).await);
    assert!(scene.liked(&question).await.is_some());
}

/// A comment hangs on the answer, which has the ID of its question: given back while the question is down, it waits for
/// the answer that went with it.
#[tokio::test]
async fn a_comment_under_an_answer_waits_for_the_answer() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let question = scene.question().await;
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    let comment = json!({ "subject": { "type": SHOWN as i32, "id": question }, "text": "わかる" });
    let comment = done(&scene.app, &scene.bystander, "engagement.v1.CommentService/CreateComment", comment).await;
    let comment = comment["comment"]["id"].as_str().unwrap().to_owned();
    scene.hear(&question, &mut heard).await;
    assert_eq!(scene.liked(&question).await, Some((0, 1)));

    scene.take_down(&scene.outside, SubjectType::SUBJECT_TYPE_COMMENT, &comment).await.unwrap();
    let of_comment = scene.decision_about(&scene.bystander).await;
    scene.hear(&comment, &mut heard).await;
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    let of_question = scene.decision_about(&scene.asker).await;
    scene.hear(&question, &mut heard).await;

    scene.appealed(&scene.bystander, &of_comment).await;
    let waits = ("CONTENT_RETURN_WAITS".to_owned(), Some("SUBJECT_TYPE_QUESTION".to_owned()));
    assert_eq!(scene.came_to(&scene.bystander, &of_comment).await, waits);
    scene.appealed(&scene.asker, &of_question).await;
    scene.hear(&question, &mut heard).await;
    let shown_again = ("CONTENT_RETURN_SHOWN_AGAIN".to_owned(), None);
    assert_eq!(scene.came_to(&scene.bystander, &of_comment).await, shown_again);
    assert_eq!(scene.liked(&question).await, Some((0, 1)));
}

/// A response stands on its prompt, which has a decision of its own: given back while the prompt is down, whoever
/// wrote it and whoever showed it read that it waits, and both read that it is shown once the prompt is.
#[tokio::test]
async fn a_response_waits_for_its_prompt() {
    let waits = ("CONTENT_RETURN_WAITS".to_owned(), Some("SUBJECT_TYPE_QUESTION".to_owned()));
    let shown_again = ("CONTENT_RETURN_SHOWN_AGAIN".to_owned(), None);
    let never = ("CONTENT_RETURN_NEVER".to_owned(), None);
    for comes_back in [true, false] {
        let scene = asked().await;
        let mut heard = Vec::new();
        let response = scene.response().await;
        scene.publish(&response).await;
        let prompt = scene.prompt_of(&response).await;
        scene.hear(&response, &mut heard).await;
        // Its place on the page, the response itself, and the prompt.
        scene.take_down(&scene.outside, SHOWN, &response).await.unwrap();
        let place = scene.decision_about(&scene.asked).await;
        scene.take_down(&scene.outside, RECEIVED, &response).await.unwrap();
        let sent = scene.decision_about(&scene.asker).await;
        scene.take_down(&scene.outside, SHOWN, &prompt).await.unwrap();
        let whole = scene.decision_about(&scene.asked).await;
        scene.hear(&response, &mut heard).await;
        scene.hear(&prompt, &mut heard).await;

        // First for the response it is the page of, then for the prompt both are of.
        scene.appealed(&scene.asked, &place).await;
        let for_response = ("CONTENT_RETURN_WAITS".to_owned(), Some("SUBJECT_TYPE_RECEIVED_QUESTION".to_owned()));
        assert_eq!(scene.came_to(&scene.asked, &place).await, for_response);
        let taken = scene.appealed(&scene.asker, &sent).await;
        assert_eq!(taken["appeal"]["contentReturn"], json!(waits.0), "{taken}");
        assert_eq!(taken["appeal"]["contentStandsOn"].as_str(), waits.1.as_deref(), "{taken}");
        scene.hear(&response, &mut heard).await;
        for (by, decision) in [(&scene.asker, &sent), (&scene.asked, &place)] {
            assert_eq!(scene.came_to(by, decision).await, waits);
        }

        let outcome = if comes_back { "APPEAL_OUTCOME_REVERSED" } else { "APPEAL_OUTCOME_UPHELD" };
        scene.appeal_answered(&scene.asked, &whole, outcome).await;
        scene.hear(&response, &mut heard).await;
        scene.hear(&prompt, &mut heard).await;
        let came_to = if comes_back { &shown_again } else { &never };
        for (by, decision) in [(&scene.asker, &sent), (&scene.asked, &place)] {
            assert_eq!(scene.came_to(by, decision).await, *came_to, "the prompt comes back: {comes_back}");
        }
        let page = json!({ "promptId": prompt });
        let page = ask(&scene.app, &scene.asked, "ask.v1.PromptService/ListPublishedResponses", page).await;
        assert_eq!(page.is_ok_and(|page| page["responses"][0]["id"] == json!(response)), comes_back);
    }
}

/// Nothing comes back to a prompt that its owner deleted, or to a box that went with its owner's account.
#[tokio::test]
async fn what_was_sent_does_not_come_back_to_what_is_gone() {
    let scene = asked().await;
    let mut heard = Vec::new();
    let response = scene.response().await;
    let prompt = scene.prompt_of(&response).await;
    scene.hear(&response, &mut heard).await;
    scene.take_down(&scene.outside, RECEIVED, &response).await.unwrap();
    let sent = scene.decision_about(&scene.asker).await;
    scene.hear(&response, &mut heard).await;
    done(&scene.app, &scene.asked, "ask.v1.PromptService/DeletePrompt", json!({ "promptId": prompt })).await;
    scene.appealed(&scene.asker, &sent).await;
    assert!(scene.lost(&scene.asker, &sent).await, "its prompt is deleted");

    let question = scene.question().await;
    scene.take_down(&scene.outside, RECEIVED, &question).await.unwrap();
    let sent = scene.decision_about(&scene.asker).await;
    scene.hear(&question, &mut heard).await;
    scene.app.erase_from_takedowns(scene.asked.id).await;
    scene.appealed(&scene.asker, &sent).await;
    assert!(scene.lost(&scene.asker, &sent).await, "the box is gone with the account");
}

/// What a migration does to the rows that were there, from its first statement of the kind on.
fn carried(migration: &'static str, first: &str) -> &'static str {
    &migration[migration.find(first).expect("the statement")..]
}

/// Uploads and stamps sent before they were written down as they are sent: the migrations write the same.
#[tokio::test]
async fn what_was_sent_before_is_carried_over() {
    let board = board().await;
    let app = &board.app;
    let (sender, asked) = (&board.author, &board.involved[0]);
    let made = json!({ "name": "よるの相談", "anonymous": true });
    let group = done(app, sender, "chat.v1.ConversationService/CreateGroup", made).await;
    let group = group["conversation"]["id"].as_str().unwrap().to_owned();
    let icon = picture(app, sender, AssetPurpose::ASSET_PURPOSE_AVATAR).await;
    let change = json!({ "conversationId": group, "iconAssetId": icon });
    done(app, sender, "chat.v1.ConversationService/UpdateGroup", change).await;
    let photo = picture(app, sender, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE).await;
    let drawn = picture(app, sender, AssetPurpose::ASSET_PURPOSE_STAMP).await;
    let stamp = json!({ "assetId": drawn, "name": "絵" });
    let stamp = done(app, sender, "stamp.v1.StampLibraryService/CreatePersonalStamp", stamp).await;
    let stamp: Uuid = stamp["stamp"]["stampRef"]["id"].as_str().unwrap().parse().unwrap();
    for words in [json!({ "attachmentAssetIds": [photo] }), json!({ "stampId": stamp })] {
        let mut words = words;
        words["conversationId"] = json!(group);
        words["clientId"] = json!(Uuid::new_v4());
        done(app, sender, "chat.v1.MessageService/SendMessage", words).await;
    }
    let settings = json!({ "boxOpen": true, "allowImages": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(app, asked, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let shown = picture(app, sender, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let question = json!({ "user": asked.id, "text": "これなに", "imageAssetId": shown });
    done(app, sender, "ask.v1.QuestionBoxService/AskQuestion", question).await;
    for upload in [photo, board.pictures[1], shown] {
        flag(app, &board.domains, upload).await;
    }

    let _alone = CARRYING_OVER.lock().await;
    let uploads = vec![icon, photo, drawn, shown, board.pictures[0], board.pictures[1]];
    let written = async || -> Vec<Value> {
        sqlx::query_scalar(
            "SELECT to_jsonb(k) - 'created_at' FROM chat_moderated k WHERE conversation_id = $1::uuid
             UNION ALL SELECT to_jsonb(a) FROM chat_moderated_asked a WHERE subject_id = ANY($4)
             UNION ALL SELECT to_jsonb(k) - 'created_at' FROM community_moderated k WHERE thread_id = $2
             UNION ALL SELECT to_jsonb(k) - 'created_at' FROM ask_unnamed_uploads k WHERE asset_id = $3
             UNION ALL SELECT jsonb_build_object('id', id, 'unnamed', shown_unnamed) FROM media_assets WHERE id = ANY($4)
             UNION ALL SELECT to_jsonb(h) - 'created_at' FROM media_asset_holders h WHERE asset_id = ANY($4) AND holder LIKE 'stamp:%'
             ORDER BY 1",
        )
        .bind(&group)
        .bind(board.thread)
        .bind(shown)
        .bind(&uploads)
        .fetch_all(&app.core.db)
        .await
        .unwrap()
    };
    let when_sent = written().await;
    assert_eq!(when_sent.len(), 4 + 3 + 2 + 1 + 6 + 1, "{when_sent:?}");
    let as_before = format!(
        "DELETE FROM chat_moderated WHERE conversation_id = '{group}';
         DELETE FROM chat_moderated_asked WHERE subject_id IN ('{photo}', '{shown}', '{}');
         DELETE FROM community_moderated WHERE thread_id = '{}';
         DELETE FROM ask_unnamed_uploads WHERE asset_id = '{shown}';
         UPDATE media_asset_holders SET unnamed = false WHERE holder = 'stamp:{stamp}';
         UPDATE media_assets SET shown_unnamed = false WHERE owner_id = '{}';",
        board.pictures[1], board.thread, sender.id
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&app.core.db).await.unwrap();
    for (migration, first) in [
        (include_str!("../../../migrations/0424_media_shown_unnamed.sql"), "UPDATE"),
        (include_str!("../../../migrations/0502_stamp_personal_unnamed.sql"), "UPDATE"),
        (include_str!("../../../migrations/0641_chat_moderated_when_sent.sql"), "DO $$"),
        (include_str!("../../../migrations/1807_ask_unnamed_uploads.sql"), "INSERT"),
        (include_str!("../../../migrations/2307_community_moderated.sql"), "INSERT"),
    ] {
        // Of the scenes of the other tests, which share the database, it finds the rows written.
        let again = carried(migration, first).replacen(
            "WHERE r.image_asset_id IS NOT NULL AND NOT r.signed;",
            "WHERE r.image_asset_id IS NOT NULL AND NOT r.signed ON CONFLICT DO NOTHING;",
            1,
        );
        let again = again.replacen("WHERE p.anonymous;", "WHERE p.anonymous ON CONFLICT DO NOTHING;", 1);
        sqlx::raw_sql(sqlx::AssertSqlSafe(again)).execute(&app.core.db).await.unwrap();
    }
    assert_eq!(written().await, when_sent);
}

/// The account is erased, and every domain that keeps moderation records has heard of it.
async fn erase(app: &TestApp, domains: &Domains, user: &TestUser) {
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(user.id).execute(&app.core.db).await.unwrap();
    let erased = || Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": user.id }),
    };
    domains.chat.handle_event(&erased()).await.unwrap();
    domains.community.handle_event(erased()).await.unwrap();
    domains.ask.handle_event(erased()).await.unwrap();
    domains.engagement.handle_event(erased()).await.unwrap();
    domains.admin.handle_event(erased()).await.unwrap();
}

/// The records of moderation that name the account, in whatever column.
async fn named_in(app: &TestApp, user: &TestUser) -> Vec<&'static str> {
    let mut named = Vec::new();
    for records in [
        "chat_moderated",
        "chat_moderated_asked",
        "community_moderated",
        // An entry about an anonymous post keeps the key of its pseudonym, as the post does.
        "(SELECT * FROM community_moderation_log WHERE NOT target_anonymous)",
        "ask_moderated",
        "reports",
        "moderation_cases",
        "moderation_reports",
        "moderation_actions",
        "admin_audit_log",
        "content_takedowns",
    ] {
        let there = format!("SELECT EXISTS (SELECT 1 FROM {records} k WHERE to_jsonb(k)::text LIKE '%{}%')", user.id);
        if sqlx::query_scalar(sqlx::AssertSqlSafe(there)).fetch_one(&app.core.db).await.unwrap() {
            named.push(records);
        }
    }
    named
}

const NOWHERE: [&str; 0] = [];

/// A message outlives the accounts of its group. Reported after its author and a member were erased, it has a case,
/// about nobody, that names neither, whatever is decided and whatever becomes of the group.
#[tokio::test]
async fn a_message_reported_after_its_author_was_erased_names_nobody() {
    let scene = scene().await;
    let (app, member) = (&scene.app, &scene.inside[0]);
    for user in [&scene.author, member] {
        erase(app, &scene.domains, user).await;
    }
    scene.report_by_reporter().await;
    let case = scene.case().await;
    let case_is: (Option<Uuid>, bool) =
        sqlx::query_as("SELECT subject_owner_id, status = 'open' FROM moderation_cases WHERE id = $1::uuid")
            .bind(&case)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    assert_eq!(case_is, (None, true), "it is there to be decided");
    for user in [&scene.author, member] {
        assert_eq!(named_in(app, user).await, NOWHERE, "opened");
    }

    let resolve = format!("{MODERATION}/ResolveCase");
    let warn = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_WARN", "reason": "いやがらせ" });
    assert_eq!(ask(app, &scene.outside, &resolve, warn).await.unwrap_err(), "ACTION_NOT_APPLICABLE");
    let remove = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_REMOVE_CONTENT", "reason": "いやがらせ" });
    done(app, &scene.outside, &resolve, remove).await;
    for event in app.events("admin.content.removed").await {
        scene.domains.chat.handle_event(&event).await.unwrap();
    }
    let of_group = json!({ "conversationId": scene.group });
    done(app, &scene.reporter, "chat.v1.ConversationService/LeaveConversation", of_group).await;
    let there: Vec<Uuid> = sqlx::query_scalar("SELECT unnest(there) FROM chat_moderated WHERE subject_id = $1::uuid")
        .bind(&scene.message)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert!(there.contains(&scene.inside[1].id), "the others are kept out all the same: {there:?}");
    for user in [&scene.author, member] {
        assert_eq!(named_in(app, user).await, NOWHERE, "decided, and the group is gone");
    }
}

/// `case` is about nobody and hides them all the same: none of `involved` learns who else reported it.
async fn assert_not_told(app: &TestApp, case: &str, reporter: &TestUser, involved: &[&TestUser]) {
    let hides: (Option<Uuid>, bool) =
        sqlx::query_as("SELECT subject_owner_id, owner_hidden FROM moderation_cases WHERE id = $1::uuid")
            .bind(case)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
    assert_eq!(hides, (None, true));
    for moderator in involved {
        let who = &moderator.handle;
        let of_case = json!({ "caseId": case });
        let opened = done(app, moderator, &format!("{MODERATION}/GetCase"), of_case.clone()).await;
        let reports = done(app, moderator, &format!("{MODERATION}/ListCaseReports"), of_case).await;
        for answer in [&opened, &reports] {
            assert!(!answer.to_string().contains(&reporter.id.to_string()), "{who} is shown who reported: {answer}");
        }
        assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{who}");
    }
}

/// The same of an open case, and none of `involved` decides it.
async fn assert_kept_out(app: &TestApp, case: &str, reporter: &TestUser, involved: &[&TestUser]) {
    assert_not_told(app, case, reporter, involved).await;
    for moderator in involved {
        let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
        let refused = ask(app, moderator, &format!("{MODERATION}/ResolveCase"), decide).await;
        assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST", "{}", moderator.handle);
    }
}

/// Whoever is in an anonymous group is kept out of the case about it, also when the author was erased before the report:
/// who reported it is in the group too.
#[tokio::test]
async fn a_moderator_of_the_group_is_kept_out_of_a_case_reported_after_its_author_was_erased() {
    let scene = scene().await;
    erase(&scene.app, &scene.domains, &scene.author).await;
    scene.report_by_reporter().await;
    let case = scene.case().await;
    assert_kept_out(&scene.app, &case, &scene.reporter, &scene.inside.each_ref()).await;
    // Another moderator is shown who reported it, and that nobody answers for it.
    let of_case = json!({ "caseId": case });
    let handled = done(&scene.app, &scene.outside, &format!("{MODERATION}/GetCase"), of_case).await;
    assert_eq!(handled["reports"][0]["reporter"]["id"], json!(scene.reporter.id.to_string()));
    assert_eq!(handled["moderationCase"]["subjectOwner"], Value::Null);
}

/// Reported, its author erased, and reported again: the second case hides them as the first does.
#[tokio::test]
async fn a_second_case_about_a_message_whose_author_was_erased_hides_them_too() {
    let scene = scene().await;
    let app = &scene.app;
    scene.report().await;
    scene.case().await;
    erase(app, &scene.domains, &scene.author).await;
    // The erasure closed the first.
    let again = json!({
        "subject": { "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": scene.message }, "category": "REPORT_CATEGORY_HATE",
    });
    done(app, &scene.inside[0], "engagement.v1.ReportService/CreateReport", again).await;
    scene.case_events().await;
    let cases: Vec<Uuid> =
        sqlx::query_scalar("SELECT id FROM moderation_cases WHERE subject_id = $1::uuid ORDER BY status = 'open'")
            .bind(&scene.message)
            .fetch_all(&app.core.db)
            .await
            .unwrap();
    assert_eq!(cases.len(), 2);
    let hide: Vec<(Option<Uuid>, bool)> =
        sqlx::query_as("SELECT subject_owner_id, owner_hidden FROM moderation_cases WHERE id = ANY($1)")
            .bind(&cases)
            .fetch_all(&app.core.db)
            .await
            .unwrap();
    assert_eq!(hide, [(None, true), (None, true)]);
    assert_kept_out(app, &cases[1].to_string(), &scene.inside[0], &[&scene.inside[1], &scene.inside[2]]).await;
}

/// Taken down without a case, a message, a post and a question each: whoever is involved cannot, and the decision
/// says that it hides somebody.
#[tokio::test]
async fn what_an_erased_account_wrote_is_not_taken_down_by_whoever_is_involved() {
    let (scene, board, asked) = (scene().await, board().await, asked().await);
    let question = asked.question().await;
    erase(&scene.app, &scene.domains, &scene.author).await;
    erase(&board.app, &board.domains, &board.author).await;
    erase(&asked.app, &asked.domains, &asked.asker).await;
    let (thread, reply) = (board.thread.to_string(), board.reply.to_string());
    for (app, kind, id, involved, outside) in [
        (&scene.app, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &scene.message, &scene.inside[0], &scene.outside),
        (&board.app, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY, &reply, &board.involved[0], &board.outside),
        (&board.app, SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, &thread, &board.involved[1], &board.outside),
        (&asked.app, RECEIVED, &question, &asked.asked, &asked.outside),
    ] {
        let takedown = json!({ "subject": { "type": kind as i32, "id": id }, "reason": "いやがらせ" });
        let takedown_content = format!("{MODERATION}/TakedownContent");
        let refused = ask(app, involved, &takedown_content, takedown.clone()).await;
        assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST", "{kind:?}");
        done(app, outside, &takedown_content, takedown).await;
        let decided: Vec<(Option<Uuid>, bool)> =
            sqlx::query_as("SELECT target_user_id, target_hidden FROM moderation_actions WHERE subject_id = $1::uuid")
                .bind(id)
                .fetch_all(&app.core.db)
                .await
                .unwrap();
        assert_eq!(decided, [(None, true)], "{kind:?}");
    }
}

/// Screening asks about a picture of an anonymous group, and about one of an anonymous post, whose owners were erased.
#[tokio::test]
async fn a_picture_screening_asks_about_after_its_owner_was_erased_hides_them() {
    let (scene, board) = (scene().await, board().await);
    erase(&scene.app, &scene.domains, &scene.author).await;
    erase(&board.app, &board.domains, &board.author).await;
    let case = flag(&scene.app, &scene.domains, scene.photo).await;
    assert_kept_out(&scene.app, &case, &scene.reporter, &scene.inside.each_ref()).await;
    let case = flag(&board.app, &board.domains, board.pictures[0]).await;
    assert_kept_out(&board.app, &case, &board.author, &board.involved.each_ref()).await;
}

/// A question and a response whose sender was erased, reported by who got them: they do not decide about it, and it is
/// known that somebody is hidden. What they answered is theirs by name.
#[tokio::test]
async fn what_an_erased_account_sent_is_a_case_for_nobody_who_got_it() {
    let scene = asked().await;
    let (question, response) = (scene.question().await, scene.response().await);
    scene.answer(&question, "ANSWER_AUDIENCE_PUBLIC").await;
    erase(&scene.app, &scene.domains, &scene.asker).await;
    for item in [&question, &response] {
        let case = scene.reported(&scene.asked, RECEIVED, item).await;
        assert_kept_out(&scene.app, &case, &scene.asker, &[&scene.asked]).await;
    }
    scene.reported(&scene.bystander, SHOWN, &question).await;
    let shown: (Option<Uuid>, bool) = sqlx::query_as(
        "SELECT subject_owner_id, owner_hidden FROM moderation_cases WHERE subject_type = $1 AND subject_id = $2::uuid",
    )
    .bind(SHOWN as i32)
    .bind(&question)
    .fetch_one(&scene.app.core.db)
    .await
    .unwrap();
    assert_eq!(shown, (Some(scene.asked.id), false));
}

/// The case is there first, and its author is erased then, which closes it: about a message, a post, a reply and a
/// question, whoever is involved is told no more than before.
#[tokio::test]
async fn a_case_goes_on_keeping_out_whoever_is_involved_when_its_author_is_erased() {
    let (scene, board, asked) = (scene().await, board().await, asked().await);
    scene.report().await;
    let about_message = scene.case().await;
    let reporter = board.app.user("reporter").await;
    let mut about_posts = Vec::new();
    for (kind, id) in [("SUBJECT_TYPE_COMMUNITY_THREAD", board.thread), ("SUBJECT_TYPE_COMMUNITY_REPLY", board.reply)] {
        let report = json!({ "subject": { "type": kind, "id": id }, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&board.app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
        for event in board.app.events("engagement.report.created").await {
            board.domains.admin.handle_event(event).await.unwrap();
        }
        about_posts.push(case_of(&board.app, id).await);
    }
    let about_question = asked.reported(&asked.asked, RECEIVED, &asked.question().await).await;
    erase(&scene.app, &scene.domains, &scene.author).await;
    erase(&board.app, &board.domains, &board.author).await;
    erase(&asked.app, &asked.domains, &asked.asker).await;
    assert_not_told(&scene.app, &about_message, &scene.reporter, &scene.inside.each_ref()).await;
    for case in &about_posts {
        assert_not_told(&board.app, case, &reporter, &board.involved.each_ref()).await;
    }
    assert_not_told(&asked.app, &about_question, &asked.asker, &[&asked.asked]).await;
}

/// Screening asks about the picture of a question whose sender was erased: who got it is kept out.
#[tokio::test]
async fn a_picture_of_a_question_keeps_out_who_got_it_after_its_sender_was_erased() {
    let scene = asked().await;
    let app = &scene.app;
    let settings = json!({ "boxOpen": true, "allowImages": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(app, &scene.asked, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let photo = picture(app, &scene.asker, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let question = json!({ "user": scene.asked.id, "text": "これなに", "imageAssetId": photo });
    done(app, &scene.asker, "ask.v1.QuestionBoxService/AskQuestion", question).await;
    erase(app, &scene.domains, &scene.asker).await;
    let case = flag(app, &scene.domains, photo).await;
    assert_kept_out(app, &case, &scene.asker, &[&scene.asked]).await;
}

/// A post that named its author hides nobody once they are erased: a moderator who answered it handles it as before,
/// with its case and without one.
#[tokio::test]
async fn whoever_answered_a_post_with_a_name_handles_it_after_its_author_was_erased() {
    let board = board().await;
    let (app, wrote) = (&board.app, &board.involved[0]);
    let channel = json!({ "communityId": board.community, "name": "名前つき" });
    let channel = done(app, &board.owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
    let mut threads = Vec::new();
    for title in ["ひとつめ", "ふたつめ"] {
        let thread = json!({ "channelId": channel["channel"]["id"], "title": title, "body": "きいて" });
        let thread = done(app, &board.author, "community.v1.CommunityBoardService/CreateThread", thread).await;
        let thread = thread["thread"]["id"].as_str().unwrap().to_owned();
        let answer = json!({ "threadId": thread, "body": "うん" });
        done(app, wrote, "community.v1.CommunityBoardService/CreateReply", answer).await;
        threads.push(thread);
    }
    erase(app, &board.domains, &board.author).await;
    let reporter = app.user("reporter").await;
    let subject = |id: &str| json!({ "type": "SUBJECT_TYPE_COMMUNITY_THREAD", "id": id });
    let report = json!({ "subject": subject(&threads[0]), "category": "REPORT_CATEGORY_HARASSMENT" });
    done(app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
    for event in app.events("engagement.report.created").await {
        board.domains.admin.handle_event(event).await.unwrap();
    }
    let case = case_of(app, threads[0].parse().unwrap()).await;
    let opened = done(app, wrote, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
    assert_eq!(opened["reports"][0]["reporter"]["id"], json!(reporter.id.to_string()), "{opened}");
    assert_ne!(opened["moderationCase"]["ownerWithheld"], json!(true), "{opened}");
    let dismiss = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
    done(app, wrote, &format!("{MODERATION}/ResolveCase"), dismiss).await;
    let takedown = json!({ "subject": subject(&threads[1]), "reason": "なし" });
    done(app, wrote, &format!("{MODERATION}/TakedownContent"), takedown).await;
    let decided: Vec<(Option<Uuid>, bool)> = sqlx::query_as(
        "SELECT target_user_id, target_hidden FROM moderation_actions WHERE subject_id = ANY($1::uuid[])",
    )
    .bind(&threads)
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    assert_eq!(decided, [(None, false), (None, false)]);
}

/// A moderator the author mentioned in the thread, and did nothing in it themselves: who that was is read from the
/// post, which goes with the purge, after the author's account did.
#[tokio::test]
async fn who_was_mentioned_by_an_erased_account_is_kept_out_after_the_purge() {
    let board = board().await;
    let app = &board.app;
    let mentioned = app.user_with_roles("mentioned", &["moderator"]).await;
    let join = json!({ "communityId": board.community });
    done(app, &mentioned, "community.v1.CommunityService/JoinCommunity", join).await;
    let words = json!({ "threadId": board.thread, "body": format!("@{} だよ", mentioned.handle) });
    done(app, &board.author, "community.v1.CommunityBoardService/CreateReply", words).await;
    let reporter = app.user("reporter").await;
    let report = json!({
        "subject": { "type": "SUBJECT_TYPE_COMMUNITY_THREAD", "id": board.thread },
        "category": "REPORT_CATEGORY_HARASSMENT",
    });
    erase(app, &board.domains, &board.author).await;
    done(app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
    for event in app.events("engagement.report.created").await {
        board.domains.admin.handle_event(event).await.unwrap();
    }
    let case = case_of(app, board.thread).await;
    let involved = [&mentioned, &board.involved[0], &board.involved[1]];
    assert_kept_out(app, &case, &reporter, &involved).await;
    let close = json!({ "communityId": board.community });
    done(app, &board.owner, "community.v1.CommunityService/DeleteCommunity", close).await;
    board.purge().await;
    board.purge().await;
    let left: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM community_threads WHERE id = $1)")
        .bind(board.thread)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert!(!left, "the thread is gone");
    assert_kept_out(app, &case, &reporter, &involved).await;
}

/// The same for posts, anonymous and named: reported, taken down without a case, removed by the community's staff, and
/// purged.
#[tokio::test]
async fn a_post_reported_after_its_author_was_erased_names_nobody() {
    let board = board().await;
    let (app, wrote) = (&board.app, &board.involved[0]);
    let channel = json!({ "communityId": board.community, "name": "名前つき" });
    let channel = done(app, &board.owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
    let mut named = Vec::new();
    for title in ["ひとつめ", "ふたつめ"] {
        let thread = json!({ "channelId": channel["channel"]["id"], "title": title, "body": "きいて" });
        let thread = done(app, &board.author, "community.v1.CommunityBoardService/CreateThread", thread).await;
        named.push(thread["thread"]["id"].as_str().unwrap().parse::<Uuid>().unwrap());
    }
    for user in [&board.author, wrote] {
        erase(app, &board.domains, user).await;
    }

    let reporter = app.user("reporter").await;
    for (kind, id) in [
        ("SUBJECT_TYPE_COMMUNITY_THREAD", board.thread),
        ("SUBJECT_TYPE_COMMUNITY_REPLY", board.reply),
        ("SUBJECT_TYPE_COMMUNITY_THREAD", named[0]),
    ] {
        let report = json!({ "subject": { "type": kind, "id": id }, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
        for event in app.events("engagement.report.created").await {
            board.domains.admin.handle_event(event).await.unwrap();
        }
        let about: (Option<Uuid>, bool) =
            sqlx::query_as("SELECT subject_owner_id, owner_hidden FROM moderation_cases WHERE subject_id = $1")
                .bind(id)
                .fetch_one(&app.core.db)
                .await
                .unwrap();
        assert_eq!(about, (None, id != named[0]), "a post that named its author hides nobody");
    }
    let delete = json!({ "threadId": named[0], "reason": "なし" });
    done(app, &board.owner, "community.v1.CommunityBoardService/DeleteThread", delete).await;
    let subject = json!({ "type": "SUBJECT_TYPE_COMMUNITY_THREAD", "id": named[1] });
    let takedown = json!({ "subject": subject, "reason": "なし" });
    done(app, &board.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
    for event in app.events("admin.content.removed").await {
        board.domains.community.handle_event(event).await.unwrap();
    }
    let close = json!({ "communityId": board.community });
    done(app, &board.owner, "community.v1.CommunityService/DeleteCommunity", close).await;
    let logged: i64 = sqlx::query_scalar("SELECT count(*) FROM community_moderation_log WHERE thread_id = ANY($1)")
        .bind(&named)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert_eq!(logged, 2, "the entries are there");
    board.purge().await;
    let there: Vec<Uuid> = sqlx::query_scalar("SELECT unnest(there) FROM community_moderated WHERE thread_id = $1")
        .bind(board.thread)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert!(there.contains(&board.involved[1].id), "the others are kept out all the same: {there:?}");
    for user in [&board.author, wrote] {
        assert_eq!(named_in(app, user).await, NOWHERE);
    }
}

/// What was written about erased accounts before: the migrations take it out, and nobody else with it.
#[tokio::test]
async fn erased_accounts_written_down_before_are_taken_out() {
    let _alone = CARRYING_OVER.lock().await;
    let scene = scene().await;
    let board = board().await;
    let app = &scene.app;
    let (gone, stays) = (app.user("gone").await, &scene.inside[1]);
    let both = format!("'{}', '{}'", gone.id, stays.id);
    let as_before = format!(
        "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, author_id, there)
             SELECT 1, uuidv7(), '{group}', author, ARRAY[{both}]::uuid[] FROM unnest(ARRAY[{both}]::uuid[]) AS author;
         INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, there, asked)
             SELECT 22, uuidv7(), uuidv7(), '{thread}', author, ARRAY[{both}]::uuid[], true
             FROM unnest(ARRAY[{both}]::uuid[]) AS author;
         INSERT INTO community_moderation_log (community_id, action, target_user_id, target_anonymous)
             SELECT '{community}', 1, target, false FROM unnest(ARRAY[{both}]::uuid[]) AS target;
         INSERT INTO reports (reporter_id, subject_type, subject_id, subject_owner_id, category)
             SELECT '{reporter}', 1, uuidv7(), owner, 1 FROM unnest(ARRAY[{both}]::uuid[]) AS owner;
         INSERT INTO moderation_cases (subject_type, subject_id, subject_owner_id, last_reported_at)
             SELECT 1, uuidv7(), owner, now() FROM unnest(ARRAY[{both}]::uuid[]) AS owner;
         INSERT INTO moderation_actions (kind, target_user_id) SELECT 1, target FROM unnest(ARRAY[{both}]::uuid[]) AS target;
         INSERT INTO admin_audit_log (action, target_type, target_id, target_user_id)
             SELECT 'user.suspended', 'user', target::text, target FROM unnest(ARRAY[{both}]::uuid[]) AS target;
         UPDATE users SET deleted_at = now() WHERE id = '{gone}';",
        group = scene.group,
        thread = board.thread,
        community = board.community,
        reporter = scene.reporter.id,
        gone = gone.id,
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&app.core.db).await.unwrap();
    let everywhere = named_in(app, stays).await;
    assert_eq!(named_in(app, &gone).await, everywhere);
    assert_eq!(everywhere.len(), 7);
    for migration in [
        include_str!("../../../migrations/0647_chat_moderated_without_erased.sql"),
        include_str!("../../../migrations/1106_engagement_reports_without_erased.sql"),
        include_str!("../../../migrations/1620_admin_without_erased.sql"),
        include_str!("../../../migrations/2316_community_moderated_without_erased.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&app.core.db).await.unwrap();
    }
    assert_eq!(named_in(app, &gone).await, NOWHERE);
    assert_eq!(named_in(app, stays).await, everywhere);
}

/// A case about somebody erased that was opened as if it hid nobody, with what was decided and looked at: carried over,
/// it hides them.
#[tokio::test]
async fn cases_about_erased_accounts_that_hid_nobody_are_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let (scene, asked) = (scene().await, asked().await);
    let app = &scene.app;
    let question = asked.question().await;
    erase(app, &scene.domains, &scene.author).await;
    erase(&asked.app, &asked.domains, &asked.asker).await;
    scene.report_by_reporter().await;
    let cases = [scene.case().await, asked.reported(&asked.asked, RECEIVED, &question).await];
    for (scene_app, outside, case) in [(app, &scene.outside, &cases[0]), (&asked.app, &asked.outside, &cases[1])] {
        done(scene_app, outside, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
        let dismiss = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
        done(scene_app, outside, &format!("{MODERATION}/ResolveCase"), dismiss).await;
    }
    let hiding = async || -> Vec<(String, bool)> {
        sqlx::query_as(
            "SELECT 'case ' || id, owner_hidden FROM moderation_cases WHERE id = ANY($1::uuid[])
             UNION ALL SELECT 'action ' || case_id, target_hidden FROM moderation_actions WHERE case_id = ANY($1::uuid[])
             UNION ALL SELECT action || ' ' || target_id, target_hidden AND subject_id IS NOT NULL FROM admin_audit_log
                       WHERE target_type = 'case' AND target_id = ANY($1::text[])
             ORDER BY 1",
        )
        .bind(&cases[..])
        .fetch_all(&app.core.db)
        .await
        .unwrap()
    };
    let now = hiding().await;
    assert!(now.len() >= 8 && now.iter().all(|(_, hidden)| *hidden), "{now:?}");
    let as_before = format!(
        "UPDATE moderation_cases SET owner_hidden = false WHERE id IN ('{0}', '{1}');
         UPDATE moderation_actions SET target_hidden = false WHERE case_id IN ('{0}', '{1}');
         UPDATE admin_audit_log SET target_hidden = false, subject_type = NULL, subject_id = NULL
         WHERE target_id IN ('{0}', '{1}');",
        cases[0], cases[1],
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&app.core.db).await.unwrap();
    assert!(hiding().await.iter().all(|(_, hidden)| !hidden));
    for migration in [
        include_str!("../../../migrations/1620_admin_without_erased.sql"),
        include_str!("../../../migrations/1815_ask_erased_senders_hidden.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&app.core.db).await.unwrap();
    }
    assert_eq!(hiding().await, now);
}

/// Until #2886 a post that names its author, taken down without a case after they were erased, was put on record as one
/// that hides them. Carried over, the decision and the log's entry about it hide nobody, as new ones do.
#[tokio::test]
async fn takedowns_of_named_posts_that_were_stored_as_hiding_somebody_are_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let board = board().await;
    let app = &board.app;
    let channel = json!({ "communityId": board.community, "name": "名前つき" });
    let channel = done(app, &board.owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
    let thread = json!({ "channelId": channel["channel"]["id"], "title": "ひとつめ", "body": "きいて" });
    let thread = done(app, &board.author, "community.v1.CommunityBoardService/CreateThread", thread).await;
    let thread = thread["thread"]["id"].as_str().unwrap().to_owned();
    erase(app, &board.domains, &board.author).await;
    for id in [&thread, &board.thread.to_string()] {
        let subject = json!({ "type": "SUBJECT_TYPE_COMMUNITY_THREAD", "id": id });
        let takedown = json!({ "subject": subject, "reason": "なし" });
        done(app, &board.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
    }
    let as_before = format!(
        "UPDATE moderation_actions SET target_hidden = true WHERE subject_id = '{thread}';
         UPDATE admin_audit_log SET target_hidden = true, subject_type = 22, subject_id = '{thread}'
         WHERE target_id = '22:{thread}';"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&app.core.db).await.unwrap();
    let without_erased = include_str!("../../../migrations/1620_admin_without_erased.sql");
    sqlx::raw_sql(without_erased).execute(&app.core.db).await.unwrap();
    name_nobody(app).await;
    let hides = async |id: &str| -> Vec<bool> {
        sqlx::query_scalar(
            "SELECT target_hidden FROM moderation_actions WHERE subject_id = $1::uuid
             UNION ALL SELECT target_hidden FROM admin_audit_log WHERE target_id = '22:' || $1",
        )
        .bind(id)
        .fetch_all(&app.core.db)
        .await
        .unwrap()
    };
    assert_eq!(hides(&board.thread.to_string()).await, [true, true], "an anonymous one still does");
    assert_eq!(hides(&thread).await, [false, false]);
}

/// Somebody who was reported by their profile, with a moderator of site moderation.
struct Reported {
    app: TestApp,
    domains: Domains,
    person: TestUser,
    staff: TestUser,
}

impl Reported {
    async fn new() -> Self {
        let (app, domains) = every_domain().await;
        let person = app.user("person").await;
        let staff = app.user_with_roles("staff", &["moderator"]).await;
        Self { app, domains, person, staff }
    }

    async fn report_by(&self, reporter: &TestUser) {
        let subject = json!({ "type": "SUBJECT_TYPE_USER", "id": self.person.id });
        let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&self.app, reporter, "engagement.v1.ReportService/CreateReport", report).await;
    }

    async fn file_reports(&self) {
        for event in self.app.events("engagement.report.created").await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
    }

    async fn open_case(&self) -> String {
        let open = "SELECT id FROM moderation_cases WHERE subject_id = $1 AND status = 'open'";
        let id: Uuid = sqlx::query_scalar(open).bind(self.person.id).fetch_one(&self.app.core.db).await.unwrap();
        id.to_string()
    }

    async fn dismiss(&self, case: &str) -> Result<Value, String> {
        let dismiss = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
        ask(&self.app, &self.staff, &format!("{MODERATION}/ResolveCase"), dismiss).await
    }

    async fn reopen(&self, case: &str) -> Result<Value, String> {
        ask(&self.app, &self.staff, &format!("{MODERATION}/ReopenCase"), json!({ "caseId": case, "note": "" })).await
    }

    /// What `reporter` was told about their report: whether it was that the account is deleted.
    async fn told(&self, reporter: &TestUser) -> Vec<bool> {
        let notices = self.app.events("notify.requested").await.into_iter().map(|event| event.data);
        notices
            .filter(|notice| notice["user_id"] == json!(reporter.id) && notice["kind"] == "system.report_resolved")
            .map(|notice| notice["data"]["account_deleted"] == json!(true))
            .collect()
    }

    /// The one report of `reporter`, as they see it.
    async fn report_of(&self, reporter: &TestUser) -> Value {
        for event in self.app.events("admin.report.resolved").await {
            self.domains.engagement.handle_event(event).await.unwrap();
        }
        let mine = done(&self.app, reporter, "engagement.v1.ReportService/ListMyReports", json!({})).await;
        let [report] = mine["reports"].as_array().unwrap().as_slice() else { panic!("{mine}") };
        report.clone()
    }
}

/// An account's erasure ends the cases about it: none says any more which account it was, none is opened again, and
/// what was decided before stays decided. Who reported it hears once, and of no verdict.
#[tokio::test]
async fn an_erasure_ends_the_cases_about_the_account() {
    let of = Reported::new().await;
    let (early, late) = (of.app.user("early").await, of.app.user("late").await);
    of.report_by(&early).await;
    of.file_reports().await;
    let decided = of.open_case().await;
    of.dismiss(&decided).await.unwrap();
    of.report_by(&late).await;
    of.file_reports().await;
    let waiting = of.open_case().await;

    for _ in 0..2 {
        erase(&of.app, &of.domains, &of.person).await;
    }
    assert_eq!(named_in(&of.app, &of.person).await, NOWHERE);
    for (case, resolution) in [(&decided, json!("MODERATION_ACTION_KIND_DISMISS")), (&waiting, Value::Null)] {
        assert_eq!(of.reopen(case).await.unwrap_err(), "CASE_ACCOUNT_DELETED");
        assert_eq!(of.dismiss(case).await.unwrap_err(), "CASE_ALREADY_RESOLVED");
        let request = json!({ "caseId": case });
        let profile = ask(&of.app, &of.staff, &format!("{MODERATION}/GetReportedProfile"), request.clone()).await;
        assert_eq!(profile.unwrap_err(), "CASE_ACCOUNT_DELETED");
        let shown = done(&of.app, &of.staff, &format!("{MODERATION}/GetCase"), request).await;
        let shown = &shown["moderationCase"];
        assert_eq!(shown["subject"], json!({ "type": "SUBJECT_TYPE_USER" }));
        assert_eq!(shown["status"], "CASE_STATUS_RESOLVED");
        assert_eq!(shown["resolution"], resolution);
        assert_eq!(shown["resolvedBy"].is_null(), resolution.is_null(), "nobody decided about the open one");
        assert_eq!(shown["categories"], json!(["REPORT_CATEGORY_HARASSMENT"]));
    }
    assert_eq!(named_in(&of.app, &of.person).await, NOWHERE, "looked at");
    assert_eq!((of.told(&early).await, of.told(&late).await), (vec![false], vec![true]));
    for (reporter, status) in [(&early, "REPORT_STATUS_NO_ACTION"), (&late, "REPORT_STATUS_ACCOUNT_DELETED")] {
        let report = of.report_of(reporter).await;
        assert_eq!(report["status"], status);
        assert_eq!(report["subject"], json!({ "type": "SUBJECT_TYPE_USER" }));
        assert!(report["subjectTitle"].is_null() && report["subjectPath"].is_null());
    }
}

/// The erasure has begun and has not come to moderation yet: the case is not opened again either. A report that was on
/// its way meanwhile comes to a case that has ended, once.
#[tokio::test]
async fn a_case_does_not_go_on_while_the_account_is_being_erased() {
    let of = Reported::new().await;
    let (early, late) = (of.app.user("early").await, of.app.user("late").await);
    of.report_by(&early).await;
    of.file_reports().await;
    let decided = of.open_case().await;
    of.dismiss(&decided).await.unwrap();
    of.report_by(&late).await;
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(of.person.id)
        .execute(&of.app.core.db)
        .await
        .unwrap();
    assert_eq!(of.reopen(&decided).await.unwrap_err(), "CASE_ACCOUNT_DELETED");

    erase(&of.app, &of.domains, &of.person).await;
    for _ in 0..2 {
        of.file_reports().await;
    }
    assert_eq!(named_in(&of.app, &of.person).await, NOWHERE);
    assert_eq!((of.told(&early).await, of.told(&late).await), (vec![false], vec![true]));
    let case: Uuid = sqlx::query_scalar("SELECT case_id FROM moderation_reports WHERE reporter_id = $1")
        .bind(late.id)
        .fetch_one(&of.app.core.db)
        .await
        .unwrap();
    assert_eq!(of.reopen(&case.to_string()).await.unwrap_err(), "CASE_ACCOUNT_DELETED");
}

/// Waits until `count` sessions queue behind the one with this process ID.
async fn queued(app: &TestApp, behind: i32, count: i64) {
    for _ in 0..500 {
        let waiting: i64 = sqlx::query_scalar(
            "WITH RECURSIVE queue AS (
                 SELECT pid FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid))
                 UNION SELECT a.pid FROM pg_stat_activity a JOIN queue q ON q.pid = ANY(pg_blocking_pids(a.pid)))
             SELECT count(*) FROM queue",
        )
        .bind(behind)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        if waiting >= count {
            return;
        }
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    }
    panic!("{count} did not come to wait");
}

/// A moderator decides about the case while the erasure comes to it: whichever is first, the case ends once, the
/// reporter hears once, and the account is named nowhere.
#[tokio::test]
async fn a_decision_and_an_erasure_at_once_end_the_case_once() {
    for moderator_first in [true, false] {
        let of = Reported::new().await;
        let reporter = of.app.user("reporter").await;
        of.report_by(&reporter).await;
        of.file_reports().await;
        let case = of.open_case().await;

        let mut held = of.app.core.db.begin().await.unwrap();
        let holder: i32 = sqlx::query_scalar(
            "SELECT pg_backend_pid() FROM moderation_cases WHERE id = $1::uuid FOR UPDATE OF moderation_cases",
        )
        .bind(&case)
        .fetch_one(&mut *held)
        .await
        .unwrap();
        let (decide_after, erase_after) = if moderator_first { (0, 1) } else { (1, 0) };
        let (decision, (), ()) = tokio::join!(
            async {
                queued(&of.app, holder, decide_after).await;
                of.dismiss(&case).await
            },
            async {
                queued(&of.app, holder, erase_after).await;
                erase(&of.app, &of.domains, &of.person).await;
            },
            async {
                queued(&of.app, holder, 2).await;
                held.commit().await.unwrap();
            },
        );
        assert_eq!(named_in(&of.app, &of.person).await, NOWHERE, "moderator first: {moderator_first}");
        assert_eq!(of.told(&reporter).await, [!moderator_first]);
        let status = of.report_of(&reporter).await["status"].clone();
        if moderator_first {
            decision.unwrap();
            assert_eq!(status, "REPORT_STATUS_NO_ACTION");
        } else {
            assert_eq!(decision.unwrap_err(), "CASE_ALREADY_RESOLVED");
            assert_eq!(status, "REPORT_STATUS_ACCOUNT_DELETED");
        }
        assert_eq!(of.reopen(&case).await.unwrap_err(), "CASE_ACCOUNT_DELETED");
    }
}

/// The cases and reports there are about erased accounts end as well, and those about everybody else stay as they are.
#[tokio::test]
async fn cases_about_accounts_erased_before_are_ended() {
    let _alone = CARRYING_OVER.lock().await;
    let (gone, stays) = (Reported::new().await, Reported::new().await);
    let mut reporters = Vec::new();
    let mut cases = Vec::new();
    for of in [&gone, &stays] {
        let (early, late) = (of.app.user("early").await, of.app.user("late").await);
        of.report_by(&early).await;
        of.file_reports().await;
        cases.push(of.open_case().await);
        of.dismiss(cases.last().unwrap()).await.unwrap();
        of.report_by(&late).await;
        of.file_reports().await;
        cases.push(of.open_case().await);
        reporters.push((early, late));
    }
    let db = &gone.app.core.db;
    // One who reported it in the same case, more than 90 days ago.
    let long_ago = gone.app.user("long_ago").await;
    gone.report_by(&long_ago).await;
    gone.file_reports().await;
    let aged = "UPDATE moderation_reports SET created_at = now() - interval '91 days' WHERE reporter_id = $1";
    assert_eq!(sqlx::query(aged).bind(long_ago.id).execute(db).await.unwrap().rows_affected(), 1);
    let aged = "UPDATE moderation_reports SET created_at = now() - interval '89 days' WHERE reporter_id = $1";
    sqlx::query(aged).bind(reporters[0].1.id).execute(db).await.unwrap();
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(gone.person.id).execute(db).await.unwrap();
    let everywhere = named_in(&stays.app, &stays.person).await;
    assert_eq!(everywhere, ["reports", "moderation_cases", "moderation_actions", "admin_audit_log"]);
    assert_eq!(named_in(&gone.app, &gone.person).await, everywhere);
    for (before, migration) in [
        ("", include_str!("../../../migrations/1620_admin_without_erased.sql")),
        (
            "ALTER TABLE reports DROP CONSTRAINT reports_subject_known;",
            include_str!("../../../migrations/1107_engagement_reports_end_with_account.sql"),
        ),
        (
            "ALTER TABLE moderation_cases DROP CONSTRAINT moderation_cases_subject_known;",
            include_str!("../../../migrations/1622_admin_cases_end_with_account.sql"),
        ),
    ] {
        sqlx::raw_sql(sqlx::AssertSqlSafe(format!("{before} {migration}"))).execute(db).await.unwrap();
    }
    assert_eq!(named_in(&gone.app, &gone.person).await, NOWHERE);
    assert_eq!(named_in(&stays.app, &stays.person).await, everywhere);
    for case in &cases[..2] {
        assert_eq!(gone.reopen(case).await.unwrap_err(), "CASE_ACCOUNT_DELETED");
    }
    assert_eq!(stays.open_case().await, cases[3]);
    let (early, late) = &reporters[0];
    assert_eq!((gone.told(early).await, gone.told(late).await), (vec![false], vec![true]));
    assert_eq!(gone.report_of(late).await["status"], "REPORT_STATUS_ACCOUNT_DELETED");
    assert_eq!(gone.told(&long_ago).await, Vec::<bool>::new(), "a notice about it would come too late");
    assert_eq!(gone.report_of(&long_ago).await["status"], "REPORT_STATUS_ACCOUNT_DELETED");
    let (early, late) = &reporters[1];
    assert_eq!((stays.told(early).await, stays.told(late).await), (vec![false], vec![]));
    assert_eq!(stays.report_of(late).await["status"], "REPORT_STATUS_SUBMITTED");
}

/// Asked for is not erased: while the person can still come back, the cases about them go on, and stay as they were when
/// they do.
#[tokio::test]
async fn a_deletion_that_is_called_off_ends_no_case() {
    let of = Reported::new().await;
    let (early, late) = (of.app.user("early").await, of.app.user("late").await);
    of.report_by(&early).await;
    of.file_reports().await;
    let first = of.open_case().await;
    let db = &of.app.core.db;
    let ends = "UPDATE users SET deletion_scheduled_at = now() + interval '1 day' WHERE id = $1";
    sqlx::query(ends).bind(of.person.id).execute(db).await.unwrap();
    of.app.identity.purge_deleted_accounts().await.unwrap();
    assert_eq!(of.open_case().await, first);
    of.dismiss(&first).await.unwrap();
    of.reopen(&first).await.unwrap();
    of.report_by(&late).await;
    of.file_reports().await;
    let stays = "UPDATE users SET deletion_scheduled_at = NULL WHERE id = $1";
    sqlx::query(stays).bind(of.person.id).execute(db).await.unwrap();
    assert_eq!(of.open_case().await, first);
    assert_eq!((of.told(&early).await, of.told(&late).await), (vec![false], vec![]));
    assert_eq!(of.report_of(&late).await["status"], "REPORT_STATUS_SUBMITTED");
}

/// Somebody reports an account at the moment it is erased: the report waits for the erasure and is refused.
#[tokio::test]
async fn an_account_is_not_reported_once_its_erasure_has_begun() {
    let of = Reported::new().await;
    let reporter = of.app.user("reporter").await;
    let mut erasing = of.app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM users WHERE id = $1 FOR UPDATE")
        .bind(of.person.id)
        .fetch_one(&mut *erasing)
        .await
        .unwrap();
    let subject = json!({ "type": "SUBJECT_TYPE_USER", "id": of.person.id });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    let (reported, ()) =
        tokio::join!(ask(&of.app, &reporter, "engagement.v1.ReportService/CreateReport", report), async {
            queued(&of.app, holder, 1).await;
            let erased = "UPDATE users SET deleted_at = now() WHERE id = $1";
            sqlx::query(erased).bind(of.person.id).execute(&mut *erasing).await.unwrap();
            erasing.commit().await.unwrap();
        },);
    assert_eq!(reported.unwrap_err(), "SUBJECT_NOT_FOUND");
    assert_eq!(named_in(&of.app, &of.person).await, NOWHERE);
}

/// Two people who reported each other are erased at once: both cases end, neither waits for the other for good, and
/// neither is named or told anything.
#[tokio::test]
async fn two_who_reported_each_other_are_erased_at_once() {
    for _ in 0..5 {
        let of = Reported::new().await;
        let other = of.app.user("other").await;
        of.report_by(&other).await;
        let back = json!({ "type": "SUBJECT_TYPE_USER", "id": other.id });
        let back = json!({ "subject": back, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&of.app, &of.person, "engagement.v1.ReportService/CreateReport", back).await;
        of.file_reports().await;
        for user in [&of.person, &other] {
            let erased = "UPDATE users SET deleted_at = now() WHERE id = $1";
            sqlx::query(erased).bind(user.id).execute(&of.app.core.db).await.unwrap();
        }
        tokio::join!(erase(&of.app, &of.domains, &of.person), erase(&of.app, &of.domains, &other));
        for user in [&of.person, &other] {
            assert_eq!(named_in(&of.app, user).await, NOWHERE);
            assert_eq!(of.told(user).await, Vec::<bool>::new());
        }
    }
}

/// An appeal is answered while the account that sent it is erased, in the transaction of a moderator who had read the
/// decision before: the milder decision written in its place names nobody, by ID or by the name in its title.
#[tokio::test]
async fn an_appeal_answered_during_the_erasure_names_nobody() {
    let of = Reported::new().await;
    let (app, reporter) = (&of.app, of.app.user("reporter").await);
    let colleague = app.user_with_roles("colleague", &["moderator"]).await;
    let name = format!("Zz {}", &Uuid::new_v4().simple().to_string()[..12]);
    let named = "UPDATE users SET display_name = $2 WHERE id = $1";
    sqlx::query(named).bind(of.person.id).bind(&name).execute(&app.core.db).await.unwrap();
    of.report_by(&reporter).await;
    of.file_reports().await;
    let case = of.open_case().await;
    let suspend = json!({
        "caseId": case, "action": "MODERATION_ACTION_KIND_SUSPEND", "reason": "いやがらせ", "suspensionSeconds": "864000",
    });
    done(app, &of.staff, &format!("{MODERATION}/ResolveCase"), suspend).await;
    let decision: Uuid = sqlx::query_scalar("SELECT id FROM moderation_actions WHERE target_user_id = $1")
        .bind(of.person.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    let appeal: Uuid = sqlx::query_scalar(
        "INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1, $2, 'ちがうよ') RETURNING id",
    )
    .bind(decision)
    .bind(of.person.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();

    // The answer waits for the appeal, having read all it needs; the erasure begins, and comes to the cases after it.
    let mut held = app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM moderation_appeals WHERE id = $1 FOR UPDATE")
        .bind(appeal)
        .fetch_one(&mut *held)
        .await
        .unwrap();
    let answer = json!({
        "appealId": appeal, "outcome": "APPEAL_OUTCOME_CHANGED", "answer": "警告にするね",
        "changeTo": "MODERATION_ACTION_KIND_WARN",
    });
    let (answered, (), ()) = tokio::join!(
        ask(app, &colleague, "admin.v1.AppealService/AnswerAppeal", answer),
        async {
            queued(app, holder, 1).await;
            erase(app, &of.domains, &of.person).await;
        },
        async {
            queued(app, holder, 2).await;
            held.commit().await.unwrap();
        },
    );
    println!("the answer: {answered:?}");
    assert_eq!(named_in(app, &of.person).await, NOWHERE);
    let titled: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM moderation_actions a WHERE to_jsonb(a)::text LIKE '%' || $1 || '%')
              + (SELECT count(*) FROM moderation_cases c WHERE to_jsonb(c)::text LIKE '%' || $1 || '%')",
    )
    .bind(&name)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(titled, 0, "no title says who it was");
}

impl Board {
    async fn named_channel(&self) -> String {
        let channel = json!({ "communityId": self.community, "name": "名前つき" });
        let made = done(&self.app, &self.owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
        made["channel"]["id"].as_str().unwrap().to_owned()
    }

    async fn thread_in(&self, channel: &str) -> Uuid {
        let thread = json!({ "channelId": channel, "title": "ひとつめ", "body": "きいて" });
        let made = done(&self.app, &self.author, "community.v1.CommunityBoardService/CreateThread", thread).await;
        made["thread"]["id"].as_str().unwrap().parse().unwrap()
    }

    /// Taken down without a case by the moderator who is involved in nothing.
    async fn take_down(&self, kind: &str, id: Uuid) {
        let subject = json!({ "type": format!("SUBJECT_TYPE_{kind}"), "id": id });
        let takedown = json!({ "subject": subject, "reason": "なし" });
        done(&self.app, &self.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
    }

    /// Everything the two logs say about `subject`, with what was decided and answered about its takedown.
    async fn on_record(&self, subject: Uuid) -> Vec<Value> {
        let rows = format!(
            "SELECT jsonb_build_object('kind', kind, 'who', target_user_id, 'hidden', target_hidden, 'untimed', untimed,
                                       'at', shown_at = created_at, 'about', subject_id)
             FROM moderation_actions WHERE subject_id = $1
             UNION ALL
             SELECT jsonb_build_object('action', action, 'who', target_user_id, 'hidden', target_hidden,
                                       'untimed', untimed, 'at', shown_at = created_at, 'about', subject_id)
             FROM admin_audit_log l WHERE {ENTRIES_ABOUT} ORDER BY 1"
        );
        let rows = sqlx::query_scalar(sqlx::AssertSqlSafe(rows)).bind(subject);
        rows.fetch_all(&self.app.core.db).await.unwrap()
    }

    /// Writes all of that down as it was until #2886, when `subject` was taken for something that hides its owner.
    async fn hide_as_before(&self, kind: i32, subject: Uuid) {
        let entries = format!(
            "UPDATE admin_audit_log l SET target_hidden = true, subject_type = $2, subject_id = $1 WHERE {ENTRIES_ABOUT}"
        );
        for query in
            ["UPDATE moderation_actions SET target_hidden = true WHERE subject_id = $1 AND subject_type = $2", &entries]
        {
            let query = sqlx::query(sqlx::AssertSqlSafe(query)).bind(subject).bind(kind);
            query.execute(&self.app.core.db).await.unwrap();
        }
    }

    async fn carry_over(&self) {
        name_nobody(&self.app).await;
    }
}

/// Migration 1621, beside the table it read: a community's events were not plans yet.
async fn name_nobody(app: &TestApp) {
    let migration = include_str!("../../../migrations/1621_admin_named_posts_hide_nobody.sql");
    let of_then =
        format!("CREATE TEMP TABLE community_events (id uuid); {migration}; DROP TABLE pg_temp.community_events;");
    sqlx::raw_sql(sqlx::AssertSqlSafe(of_then)).execute(&app.core.db).await.unwrap();
}

/// The entries of the audit log about the thing `$1`: its takedown, appeals against that, and what came of them.
const ENTRIES_ABOUT: &str = "(l.target_type = 'subject' AND l.target_id LIKE '%:' || $1::text
    OR l.target_type = 'appeal' AND l.target_id IN (
        SELECT p.id::text FROM moderation_appeals p JOIN moderation_actions d ON d.id = p.action_id WHERE d.subject_id = $1)
    OR l.target_type = 'user' AND l.after ->> 'replaces' IN (
        SELECT id::text FROM moderation_actions WHERE subject_id = $1))";

fn hides(record: &[Value]) -> bool {
    assert!(record.len() >= 2, "{record:?}");
    let hidden = record.iter().filter(|entry| entry["hidden"] == json!(true)).count();
    assert!(hidden == 0 || hidden == record.len(), "all or none: {record:?}");
    hidden > 0
}

/// Until #2886 a named post was put on record as hiding its author also while they had their account, where the moderator
/// who took it down does not find it by themselves: between the two there is a block. That is as wrong as the others.
#[tokio::test]
async fn a_takedown_of_a_named_post_by_a_moderator_its_author_blocked_is_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let board = board().await;
    let thread = board.thread_in(&board.named_channel().await).await;
    let block = json!({ "userId": board.outside.id });
    done(&board.app, &board.author, "social.v1.FriendService/BlockUser", block).await;
    board.take_down("COMMUNITY_THREAD", thread).await;
    let named = board.on_record(thread).await;
    assert!(!hides(&named) && named.iter().all(|entry| entry["who"] == json!(board.author.id)), "{named:?}");
    board.hide_as_before(22, thread).await;
    assert!(hides(&board.on_record(thread).await));
    board.carry_over().await;
    assert_eq!(board.on_record(thread).await, named);
    // Named from then on, and taken out like everybody else when the account is erased.
    erase(&board.app, &board.domains, &board.author).await;
    assert_eq!(named_in(&board.app, &board.author).await, NOWHERE);
}

/// What was answered to an appeal against such a takedown, given back and decided instead said the same as the takedown,
/// and so did the looks at it. All of it is carried over.
#[tokio::test]
async fn an_appeal_against_a_takedown_of_a_named_post_is_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let board = board().await;
    let app = &board.app;
    let colleague = app.user_with_roles("colleague", &["moderator"]).await;
    let thread = board.thread_in(&board.named_channel().await).await;
    board.take_down("COMMUNITY_THREAD", thread).await;
    let decision: Uuid = sqlx::query_scalar("SELECT id FROM moderation_actions WHERE subject_id = $1")
        .bind(thread)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    let appeal = json!({ "decisionId": decision, "text": "ちがうよ" });
    done(app, &board.author, "admin.v1.DecisionService/AppealDecision", appeal).await;
    let appeal: Uuid = sqlx::query_scalar("SELECT id FROM moderation_appeals WHERE action_id = $1")
        .bind(decision)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    done(app, &colleague, "admin.v1.AppealService/GetAppeal", json!({ "appealId": appeal })).await;
    let answer = json!({
        "appealId": appeal, "outcome": "APPEAL_OUTCOME_CHANGED", "answer": "警告にするね",
        "changeTo": "MODERATION_ACTION_KIND_WARN",
    });
    done(app, &colleague, "admin.v1.AppealService/AnswerAppeal", answer).await;
    let named = board.on_record(thread).await;
    for action in ["content.removed", "content.restored", "appeal.answered", "user.warned"] {
        assert!(named.iter().any(|entry| entry["action"] == action), "{action}: {named:?}");
    }
    assert!(!hides(&named));
    board.hide_as_before(22, thread).await;
    assert!(hides(&board.on_record(thread).await));
    board.carry_over().await;
    assert_eq!(board.on_record(thread).await, named);
}

/// An upload was always taken for one that hides its owner, and a plan and a community when theirs was erased. They
/// are carried over as posts are. What hides somebody, by itself or in a case, goes on doing so.
#[tokio::test]
async fn takedowns_of_named_uploads_plans_and_communities_are_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let board = board().await;
    let app = &board.app;
    let channel = board.named_channel().await;
    let starts = (chrono::Utc::now() + chrono::Duration::days(3)).to_rfc3339();
    let event = json!({
        "communityId": board.community, "title": "あつまり", "time": { "startAt": starts }, "online": true,
        "onlineUrl": "https://meet.example/1",
    });
    let event = done(app, &board.owner, "plans.v1.PlanService/CreatePlan", event).await;
    let event: Uuid = event["plan"]["id"].as_str().unwrap().parse().unwrap();
    let upload = picture(app, &board.author, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let in_a_case = board.thread_in(&channel).await;
    let community: Uuid = board.community.parse().unwrap();
    let erased = "UPDATE users SET deleted_at = now() WHERE id = $1";
    sqlx::query(erased).bind(board.owner.id).execute(&app.core.db).await.unwrap();
    let named = [("UPLOAD", 31, upload), ("PLAN", 19, event), ("COMMUNITY", 21, community)];
    // Whose it is would say who reported.
    let handed_in = picture(app, &board.author, AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE).await;
    let hiding = [
        ("UPLOAD", 31, board.pictures[0]),
        ("UPLOAD", 31, handed_in),
        ("COMMUNITY_THREAD", 22, board.thread),
        ("COMMUNITY_THREAD", 22, in_a_case),
    ];
    let case =
        "INSERT INTO moderation_cases (subject_type, subject_id, owner_hidden, status, resolved_at, last_reported_at)
                VALUES (22, $1, true, 'resolved', now(), now())";
    let mut before = Vec::new();
    for (kind, number, id) in hiding.into_iter().chain(named) {
        board.take_down(kind, id).await;
        if id == in_a_case {
            sqlx::query(case).bind(id).execute(&app.core.db).await.unwrap();
            board.hide_as_before(number, id).await;
        }
        before.push(board.on_record(id).await);
    }
    let now: Vec<bool> = before.iter().map(|record| hides(record)).collect();
    assert_eq!(now, [true, true, true, true, false, false, false]);
    // A plan of a community was no plan then, and what it was is on no record any more.
    for (_, number, id) in named.into_iter().filter(|(kind, ..)| *kind != "PLAN") {
        board.hide_as_before(number, id).await;
        assert!(hides(&board.on_record(id).await));
    }
    board.carry_over().await;
    for ((kind, _, id), before) in hiding.into_iter().chain(named).zip(before) {
        assert_eq!(board.on_record(id).await, before, "{kind}");
    }
}

/// Uploads from before screening that an anonymous post or question showed: a database that got 0424 together with what
/// marks their holders did not mark the uploads. They hide their owner all the same, and the takedowns of them stay as
/// they are.
#[tokio::test]
async fn uploads_from_before_screening_go_on_hiding_their_owner() {
    let _alone = CARRYING_OVER.lock().await;
    let board = board().await;
    let app = &board.app;
    let settings = json!({ "boxOpen": true, "allowImages": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(app, &board.owner, "ask.v1.QuestionBoxService/UpdateSettings", settings).await;
    let photo = picture(app, &board.author, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let question = json!({ "user": board.owner.id, "text": "これなに", "imageAssetId": photo });
    done(app, &board.author, "ask.v1.QuestionBoxService/AskQuestion", question).await;
    let named = picture(app, &board.author, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await;
    let uploads = [board.pictures[0], board.pictures[1], photo, named];
    let mut before = Vec::new();
    for upload in uploads {
        board.take_down("UPLOAD", upload).await;
        before.push(board.on_record(upload).await);
    }
    let hidden: Vec<bool> = before.iter().map(|record| hides(record)).collect();
    assert_eq!(hidden, [true, true, true, false]);
    board.hide_as_before(31, named).await;
    // Of the first one only the holder knows it, of the others only the lists of their domains.
    for (sql, of) in [
        ("DELETE FROM community_moderated WHERE subject_id = ANY($1)", &uploads[..1]),
        ("DELETE FROM media_asset_holders WHERE asset_id = ANY($1)", &uploads[1..]),
    ] {
        sqlx::query(sqlx::AssertSqlSafe(sql)).bind(of).execute(&app.core.db).await.unwrap();
    }
    let unmark = "UPDATE media_assets SET shown_unnamed = false WHERE id = ANY($1)";
    let marked = "SELECT id FROM media_assets WHERE id = ANY($1) AND shown_unnamed";
    for (migrations, expected) in [
        (vec![include_str!("../../../migrations/0426_media_refused_unnamed.sql")], &uploads[..3]),
        (
            vec![
                include_str!("../../../migrations/1815_ask_erased_senders_hidden.sql"),
                include_str!("../../../migrations/2316_community_moderated_without_erased.sql"),
            ],
            &uploads[1..3],
        ),
    ] {
        sqlx::query(unmark).bind(&uploads[..]).execute(&app.core.db).await.unwrap();
        for migration in migrations {
            sqlx::raw_sql(migration).execute(&app.core.db).await.unwrap();
        }
        let mut now: Vec<Uuid> = sqlx::query_scalar(marked).bind(&uploads[..]).fetch_all(&app.core.db).await.unwrap();
        now.sort();
        let mut expected = expected.to_vec();
        expected.sort();
        assert_eq!(now, expected);
        if expected.len() == 3 {
            board.carry_over().await;
            for (upload, before) in uploads.iter().zip(&before) {
                assert_eq!(&board.on_record(*upload).await, before);
            }
        }
    }
}

/// A moderator decides about what somebody wrote when their account is erased and moderation has not heard of it yet: the
/// decision names nobody, and what they had written does not stay in its title.
#[tokio::test]
async fn a_decision_before_moderation_hears_of_the_erasure_keeps_no_words() {
    let board = board().await;
    let app = &board.app;
    let channel = json!({ "communityId": board.community, "name": "名前つき" });
    let channel = done(app, &board.owner, "community.v1.CommunityBoardService/CreateChannel", channel).await;
    let words = format!("Zz {}", &Uuid::new_v4().simple().to_string()[..12]);
    let thread = json!({ "channelId": channel["channel"]["id"], "title": words, "body": "きいて" });
    let thread = done(app, &board.author, "community.v1.CommunityBoardService/CreateThread", thread).await;
    let thread: Uuid = thread["thread"]["id"].as_str().unwrap().parse().unwrap();
    let reporter = app.user("reporter").await;
    let subject = json!({ "type": "SUBJECT_TYPE_COMMUNITY_THREAD", "id": thread });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(app, &reporter, "engagement.v1.ReportService/CreateReport", report).await;
    for event in app.events("engagement.report.created").await {
        board.domains.admin.handle_event(event).await.unwrap();
    }
    let erased = "UPDATE users SET deleted_at = now() WHERE id = $1";
    sqlx::query(erased).bind(board.author.id).execute(&app.core.db).await.unwrap();
    let dismiss = json!({ "caseId": case_of(app, thread).await, "action": "MODERATION_ACTION_KIND_DISMISS" });
    done(app, &board.outside, &format!("{MODERATION}/ResolveCase"), dismiss).await;
    erase(app, &board.domains, &board.author).await;
    let titles: Vec<String> = sqlx::query_scalar("SELECT subject_title FROM moderation_actions WHERE subject_id = $1")
        .bind(thread)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
    assert_eq!(titles, [""]);
}
