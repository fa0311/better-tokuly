//! Moderation cases about anonymous groups, anonymous posts and questions asked
//! without a name, with the whole server behind them: who is shown the account,
//! and that this outlives the message, the post and where it stood.
use serde_json::{Value, json};
use sqlx::Connection as _;
use tokuly_core::events::Event;
use tokuly_media::testing::ready_asset;
use tokuly_proto::media::{AssetKind, AssetPurpose};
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

    /// `by` reports the item, and admin hears of it: its case.
    async fn reported(&self, by: &TestUser, item: &str) -> String {
        let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": item });
        let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&self.app, by, "engagement.v1.ReportService/CreateReport", report).await;
        for event in self.app.events("engagement.report.created").await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
        case_of(&self.app, item.parse().unwrap()).await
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
            assert_eq!((entry.1, entry.2, entry.3), (true, Some(18), Some(question)), "{entry:?}");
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
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": question });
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
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": question });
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
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": question });
    let takedown = json!({ "subject": subject, "reason": "なし" });
    let refused = ask(&scene.app, &asker, &format!("{MODERATION}/TakedownContent"), takedown).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    let look = json!({ "questionId": question });
    let refused = ask(&scene.app, &asker, "ask.v1.AskModerationService/InspectQuestion", look).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    let case = scene.reported(&scene.asked, &question).await;
    let opened = done(&scene.app, &asker, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await;
    assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{opened}");
    assert!(!opened.to_string().contains(&scene.asked.id.to_string()), "nor who reported it: {opened}");
    let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
    let refused = ask(&scene.app, &asker, &format!("{MODERATION}/ResolveCase"), decide).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
}

/// What stood on the page of who was asked was theirs when it was taken down. Taking it down once more is about nobody:
/// not about the asker, on whose record it would be and who would be told.
#[tokio::test]
async fn what_was_taken_down_from_a_page_does_not_become_its_senders() {
    let scene = asked().await;
    let question = scene.question().await;
    let answer = json!({ "questionId": question, "text": "ばか", "audience": "ANSWER_AUDIENCE_PUBLIC" });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    let response = scene.response().await;
    let publish = json!({ "responseId": response, "published": true });
    done(&scene.app, &scene.asked, "ask.v1.PromptService/SetResponsePublished", publish).await;
    for item in [&question, &response] {
        for _ in 0..2 {
            let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": item });
            let takedown = json!({ "subject": subject, "reason": "いやがらせ" });
            done(&scene.app, &scene.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
            for event in scene.app.events("admin.content.removed").await {
                scene.domains.ask.handle_event(event).await.unwrap();
            }
        }
        let about: Vec<Option<Uuid>> =
            sqlx::query_scalar("SELECT target_user_id FROM moderation_actions WHERE subject_id = $1::uuid ORDER BY id")
                .bind(item)
                .fetch_all(&scene.app.core.db)
                .await
                .unwrap();
        assert_eq!(about, [Some(scene.asked.id), None]);
    }
}

/// Somebody reported an answer; who wrote it takes it back and reports the question: the case stays about the answer.
#[tokio::test]
async fn a_case_about_an_answer_does_not_turn_to_who_asked() {
    let scene = asked().await;
    let question = scene.question().await;
    let answer = json!({ "questionId": question, "text": "ばか", "audience": "ANSWER_AUDIENCE_PUBLIC" });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    let case = scene.reported(&scene.bystander, &question).await;
    let back = json!({ "questionId": question });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/DeleteAnswer", back).await;
    assert_eq!(scene.reported(&scene.asked, &question).await, case);
    let about: (Option<Uuid>, bool, i32) =
        sqlx::query_as("SELECT subject_owner_id, owner_hidden, report_count FROM moderation_cases WHERE id = $1::uuid")
            .bind(&case)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(about, (Some(scene.asked.id), false, 2));
}

/// The other way round: who was asked reports what they got, then puts it on their page, where somebody else reports
/// it. The case stays about who sent it, and tells neither of the two who the other is or who reported it.
#[tokio::test]
async fn a_case_about_who_asked_does_not_turn_to_who_answered() {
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
    let cases = [scene.reported(&scene.asked, &question).await, scene.reported(&scene.asked, &response).await];
    let answer = json!({ "questionId": question, "text": "ばか", "audience": "ANSWER_AUDIENCE_PUBLIC" });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    let publish = json!({ "responseId": response, "published": true });
    done(&scene.app, &scene.asked, "ask.v1.PromptService/SetResponsePublished", publish).await;

    for (item, case) in [&question, &response].into_iter().zip(&cases) {
        assert_eq!(&scene.reported(&friend, item).await, case);
        let about: (Option<Uuid>, bool, i32, i64) = sqlx::query_as(
            "SELECT subject_owner_id, owner_hidden, report_count,
                    (SELECT count(*) FROM moderation_reports r WHERE r.case_id = c.id)
             FROM moderation_cases c WHERE id = $1::uuid",
        )
        .bind(case)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
        assert_eq!(about, (Some(asker.id), true, 2, 2));
        assert_author_shown(&scene.app, case, &scene.asker, &scene.outside, &[&scene.asked]).await;
        let of_case = json!({ "caseId": case });
        for (party, other) in [(&scene.asked, &asker), (&asker, &scene.asked)] {
            let opened = done(&scene.app, party, &format!("{MODERATION}/GetCase"), of_case.clone()).await;
            assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{opened}");
            for id in [other.id, friend.id] {
                assert!(!opened.to_string().contains(&id.to_string()), "{opened}");
            }
            let reports = ask(&scene.app, party, &format!("{MODERATION}/ListCaseReports"), of_case.clone()).await;
            if party.id == asker.id {
                assert_eq!(reports.unwrap_err(), "CONFLICT_OF_INTEREST");
            } else {
                // Their own report, and that somebody else sent one is not said.
                let reports = reports.unwrap();
                let by: Vec<_> = reports["reports"].as_array().unwrap().iter().map(|r| &r["reporter"]["id"]).collect();
                assert_eq!(by, [&json!(scene.asked.id)], "{reports}");
            }
            let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
            let refused = ask(&scene.app, party, &format!("{MODERATION}/ResolveCase"), decide).await;
            assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
        }
        let reports = done(&scene.app, &scene.outside, &format!("{MODERATION}/ListCaseReports"), of_case).await;
        assert_eq!(reports["reports"].as_array().map(Vec::len), Some(2), "{reports}");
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
    let read = json!({ "subject": { "type": "SUBJECT_TYPE_QUESTION", "id": question } });
    done(&scene.app, &scene.outside, "engagement.v1.CommentService/ListComments", read.clone()).await;
    let back = json!({ "questionId": question });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/DeleteAnswer", back).await;
    done(&scene.app, &scene.outside, "engagement.v1.CommentService/ListComments", read).await;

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
        let moment = || tokio::time::sleep(std::time::Duration::from_millis(500));
        let release = async {
            moment().await;
            moment().await;
            sqlx::raw_sql("ROLLBACK").execute(&mut other).await.unwrap();
        };
        if look_first {
            tokio::join!(
                looks,
                async {
                    moment().await;
                    erasure.await
                },
                release
            );
        } else {
            tokio::join!(
                erasure,
                async {
                    moment().await;
                    looks.await
                },
                release
            );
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

/// A response to a prompt: as a question, until who asked for it puts it on the prompt's page.
#[tokio::test]
async fn a_response_to_a_prompt_names_its_sender_to_nobody_who_got_it() {
    let scene = asked().await;
    let (reported, taken, published) = (scene.response().await, scene.response().await, scene.response().await);
    let case = scene.reported(&scene.asked, &reported).await;
    assert_author_shown(&scene.app, &case, &scene.asker, &scene.outside, &[&scene.asked]).await;
    let takedown =
        |id: &str| json!({ "subject": { "type": "SUBJECT_TYPE_QUESTION", "id": id }, "reason": "いやがらせ" });
    let refused = ask(&scene.app, &scene.asked, &format!("{MODERATION}/TakedownContent"), takedown(&taken)).await;
    assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST");
    done(&scene.app, &scene.outside, &format!("{MODERATION}/TakedownContent"), takedown(&taken)).await;
    let look = json!({ "responseId": taken });
    done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectPromptResponse", look).await;

    let decided = async |id: &str| -> (Option<Uuid>, bool) {
        sqlx::query_as("SELECT target_user_id, target_hidden FROM moderation_actions WHERE subject_id = $1::uuid")
            .bind(id)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap()
    };
    assert_eq!(decided(&taken).await, (Some(scene.asker.id), true));
    scene.assert_logs_tell_nothing(&taken, &["ask.sender_revealed"]).await;

    let publish = json!({ "responseId": published, "published": true });
    done(&scene.app, &scene.asked, "ask.v1.PromptService/SetResponsePublished", publish).await;
    done(&scene.app, &scene.outside, &format!("{MODERATION}/TakedownContent"), takedown(&published)).await;
    assert_eq!(decided(&published).await, (Some(scene.asked.id), false), "it was on their page");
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
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": question });
    let takedown = json!({ "subject": subject, "reason": "いやがらせ" });
    let look = json!({ "questionId": question });
    let takedowns = format!("{MODERATION}/TakedownContent");
    tokio::join!(
        done(&scene.app, &scene.outside, &takedowns, takedown.clone()),
        done(&scene.app, &other, &takedowns, takedown),
        done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectQuestion", look.clone()),
        done(&scene.app, &other, "ask.v1.AskModerationService/InspectQuestion", look),
    );
    let decided: Vec<(Option<Uuid>, bool)> =
        sqlx::query_as("SELECT target_user_id, target_hidden FROM moderation_actions WHERE subject_id = $1::uuid")
            .bind(&question)
            .fetch_all(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(decided, [(Some(scene.asker.id), true); 2]);
    let kept: (Option<Uuid>, Option<Uuid>, bool) =
        sqlx::query_as("SELECT sender_id, recipient_id, asked FROM ask_moderated WHERE item_id = $1::uuid")
            .bind(&question)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, (Some(scene.asker.id), Some(scene.asked.id), true));
}

/// Cases, decisions and looks from before the sender of a question was a hidden owner: the migration writes what is
/// written from now on.
#[tokio::test]
async fn questions_asked_about_before_are_carried_over() {
    let _alone = CARRYING_OVER.lock().await;
    let scene = asked().await;
    let (reported, taken, looked) = (scene.question().await, scene.question().await, scene.question().await);
    let subject = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": reported });
    let report = json!({ "subject": subject, "category": "REPORT_CATEGORY_HARASSMENT" });
    done(&scene.app, &scene.asked, "engagement.v1.ReportService/CreateReport", report).await;
    for event in scene.app.events("engagement.report.created").await {
        scene.domains.admin.handle_event(event).await.unwrap();
    }
    let case = case_of(&scene.app, reported.parse().unwrap()).await;
    let takedown = json!({ "subject": { "type": "SUBJECT_TYPE_QUESTION", "id": taken }, "reason": "いやがらせ" });
    done(&scene.app, &scene.outside, &format!("{MODERATION}/TakedownContent"), takedown).await;
    let look = json!({ "questionId": looked });
    done(&scene.app, &scene.outside, "ask.v1.AskModerationService/InspectQuestion", look).await;

    // As it was: a case of a report by who was asked had no owner, and a takedown named the sender.
    let asker = scene.asker.id;
    let as_before = format!(
        "UPDATE moderation_cases SET owner_hidden = false, subject_owner_id = NULL WHERE id = '{case}';
         UPDATE moderation_actions SET target_hidden = false WHERE target_user_id = '{asker}';
         UPDATE admin_audit_log SET target_hidden = (action = 'ask.sender_revealed'), subject_type = NULL, subject_id = NULL
            WHERE target_user_id = '{asker}' OR target_id IN ('{case}', '18:{taken}', '{looked}', '{taken}');
         DELETE FROM ask_moderated WHERE item_id IN ('{reported}', '{taken}', '{looked}');"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(&scene.app.core.db).await.unwrap();
    let carry_over = carried(include_str!("../../../migrations/1808_ask_moderated.sql"), "DO $$").replacen(
        "GROUP BY i.id, i.sender_id, i.recipient_id, i.vote;",
        "GROUP BY i.id, i.sender_id, i.recipient_id, i.vote ON CONFLICT DO NOTHING;",
        1,
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(carry_over)).execute(&scene.app.core.db).await.unwrap();

    assert_author_shown(&scene.app, &case, &scene.asker, &scene.outside, &[&scene.asked]).await;
    let kept: Vec<(bool,)> =
        sqlx::query_as("SELECT asked FROM ask_moderated WHERE item_id = ANY($1::uuid[]) ORDER BY item_id")
            .bind(vec![reported.clone(), taken.clone(), looked.clone()])
            .fetch_all(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, [(true,), (true,), (false,)]);
    let named: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM moderation_actions WHERE target_user_id = $1 AND NOT target_hidden)
              + (SELECT count(*) FROM admin_audit_log WHERE target_user_id = $1 AND (NOT target_hidden OR subject_id IS NULL))",
    )
    .bind(asker)
    .fetch_one(&scene.app.core.db)
    .await
    .unwrap();
    assert_eq!(named, 0, "nor do the decision and the log");
}

/// Open cases that turned from who sent something to who got it, and accounts that were erased during a look: the
/// migration puts them right, and leaves alone one that was decided, one that never turned, and what is about the
/// recipient by name, also when the item was asked about as its sender's since.
#[tokio::test]
async fn cases_that_turned_to_the_recipient_are_put_right() {
    let _alone = CARRYING_OVER.lock().await;
    let scene = asked().await;
    let db = &scene.app.core.db;
    let (turned, decided) = (scene.question().await, scene.question().await);
    let (on_page, unknown) = (scene.question().await, scene.question().await);
    let (taken_back, right, response) = (scene.question().await, scene.question().await, scene.response().await);
    for question in [&on_page, &taken_back] {
        let answer = json!({ "questionId": question, "text": "ばか", "audience": "ANSWER_AUDIENCE_PUBLIC" });
        done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
    }
    let by_name = scene.reported(&scene.bystander, &taken_back).await;
    let back = json!({ "questionId": taken_back });
    done(&scene.app, &scene.asked, "ask.v1.QuestionBoxService/DeleteAnswer", back).await;
    assert_eq!(scene.reported(&scene.asked, &taken_back).await, by_name);
    let asked_about: bool = sqlx::query_scalar("SELECT asked FROM ask_moderated WHERE item_id = $1::uuid")
        .bind(&taken_back)
        .fetch_one(db)
        .await
        .unwrap();
    assert!(asked_about, "only the case's own mark says that it is the recipient's");
    let cases = [
        scene.reported(&scene.asked, &turned).await,
        scene.reported(&scene.asked, &decided).await,
        scene.reported(&scene.bystander, &on_page).await,
        scene.reported(&scene.asked, &unknown).await,
        by_name,
        scene.reported(&scene.asked, &right).await,
        scene.reported(&scene.asked, &response).await,
    ];
    let gone = scene.app.user("gone").await;
    let as_before = format!(
        "UPDATE moderation_cases SET subject_owner_id = '{asked}' WHERE id IN ('{}', '{}', '{}', '{}');
         UPDATE moderation_cases SET status = 'resolved', resolved_at = now() WHERE id = '{}';
         UPDATE users SET deleted_at = now() WHERE id = '{gone}';
         UPDATE ask_moderated SET sender_id = '{gone}' WHERE item_id = '{unknown}';",
        cases[0],
        cases[1],
        cases[3],
        cases[6],
        cases[1],
        asked = scene.asked.id,
        gone = gone.id,
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(as_before)).execute(db).await.unwrap();
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../migrations/1809_ask_moderated_put_right.sql")).execute(db).await.unwrap();
        let mut about: Vec<(Option<Uuid>, bool)> = Vec::new();
        for case in &cases {
            let row = sqlx::query_as("SELECT subject_owner_id, owner_hidden FROM moderation_cases WHERE id = $1::uuid");
            about.push(row.bind(case).fetch_one(db).await.unwrap());
        }
        let (asker, asked) = (Some(scene.asker.id), Some(scene.asked.id));
        let decided_and_named = [(asked, true), (asked, false), (None, true), (asked, false)];
        assert_eq!(about[1..5], decided_and_named);
        assert_eq!([about[0], about[5], about[6]], [(asker, true); 3]);
        let kept: (Option<Uuid>, Option<Uuid>) =
            sqlx::query_as("SELECT sender_id, recipient_id FROM ask_moderated WHERE item_id = $1::uuid")
                .bind(&unknown)
                .fetch_one(db)
                .await
                .unwrap();
        assert_eq!(kept, (None, asked));
    }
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

/// Whoever is in an anonymous group is kept out of the case about it, also when the author was erased before the report:
/// who reported it is in the group too.
#[tokio::test]
#[ignore = "fails: the case does not know that it hides somebody, so nobody is asked whether they are involved (#2886)"]
async fn a_moderator_of_the_group_is_kept_out_of_a_case_reported_after_its_author_was_erased() {
    let scene = scene().await;
    let app = &scene.app;
    erase(app, &scene.domains, &scene.author).await;
    scene.report_by_reporter().await;
    let case = scene.case().await;
    for moderator in &scene.inside {
        let who = &moderator.handle;
        let of_case = json!({ "caseId": case });
        let opened = done(app, moderator, &format!("{MODERATION}/GetCase"), of_case.clone()).await;
        let reports = done(app, moderator, &format!("{MODERATION}/ListCaseReports"), of_case).await;
        for answer in [&opened, &reports] {
            assert!(
                !answer.to_string().contains(&scene.reporter.id.to_string()),
                "{who} is shown who reported: {answer}"
            );
        }
        assert_eq!(opened["moderationCase"]["conflictOfInterest"], json!(true), "{who}");
        let decide = json!({ "caseId": case, "action": "MODERATION_ACTION_KIND_DISMISS", "reason": "なし" });
        let refused = ask(app, moderator, &format!("{MODERATION}/ResolveCase"), decide).await;
        assert_eq!(refused.unwrap_err(), "CONFLICT_OF_INTEREST", "{who}");
    }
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
        let owner: Option<Uuid> =
            sqlx::query_scalar("SELECT subject_owner_id FROM moderation_cases WHERE subject_id = $1")
                .bind(id)
                .fetch_one(&app.core.db)
                .await
                .unwrap();
        assert_eq!(owner, None);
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
        include_str!("../../../migrations/1618_admin_without_erased.sql"),
        include_str!("../../../migrations/2314_community_moderated_without_erased.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&app.core.db).await.unwrap();
    }
    assert_eq!(named_in(app, &gone).await, NOWHERE);
    assert_eq!(named_in(app, stays).await, everywhere);
}
