//! Every RPC with which staff change something, called once where it succeeds: each leaves its entry in the
//! audit log (`tokuly_core::staff_changes`). The table of RPCs is walked, so one that is added has no way
//! around a step here.
use std::{collections::BTreeSet, path::Path};

use serde_json::{Value, json};
use tokuly_core::auth::ClientMeta;
use tokuly_core::{
    api_access::{Caller, caller_for, classified},
    settings::{Layers, State},
    staff_changes::ChangeKind,
    staff_looks::LookKind,
};
use tokuly_media::testing::ready_asset;
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

/// What an RPC of staff may be called that is classed as changing nothing.
const READS: &[&str] = &["Get", "List", "Export", "Evaluate"];

#[test]
fn an_rpc_of_staff_that_is_no_read_is_classed_as_a_change() {
    let not_reads: Vec<String> = classified()
        .map(|(path, _)| path)
        .filter(|path| caller_for(path) == Some(Caller::Staff))
        .filter(|path| !READS.iter().any(|read| path.rsplit('/').next().unwrap().starts_with(read)))
        .collect();
    assert!(not_reads.is_empty(), "`StaffChange`, or a verb for `READS`: {not_reads:?}");
}

/// The audit screen filters by action and names each: one it does not list is found by nobody.
#[test]
fn the_audit_screen_lists_every_action() {
    let screen =
        Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../apps/web/src/features/admin/audit/audit-screen.tsx");
    let screen = std::fs::read_to_string(screen).unwrap();
    let looks = LookKind::ALL.iter().map(|kind| kind.action());
    let missing: Vec<&str> = ChangeKind::ALL
        .iter()
        .map(|kind| kind.action())
        .chain(looks)
        .filter(|action| !screen.contains(&format!("\"{action}\"")))
        .collect();
    assert!(missing.is_empty(), "add them to `ACTIONS` and to `apps/web/src/i18n/*/admin.ts`: {missing:?}");
}

struct Walk {
    app: TestApp,
    staff: TestUser,
    called: BTreeSet<String>,
}

impl Walk {
    async fn entries(&self) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM admin_audit_log WHERE actor_id = $1")
            .bind(self.staff.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    /// Calls `<domain>.v1.<Service>/<Method>`, which has to succeed and be on record.
    async fn step(&mut self, rpc: &str, request: Value) -> Value {
        let path = format!("/tokuly.{rpc}");
        assert_eq!(caller_for(&path), Some(Caller::StaffChange), "{path}");
        let before = self.entries().await;
        let answer = self.app.call::<_, Value>(&path, Some(&self.staff), &request).await;
        let answer = answer.unwrap_or_else(|refused| panic!("{path}: {refused}"));
        assert!(self.entries().await > before, "{path} changed something and left no entry");
        self.called.insert(path);
        answer
    }

    async fn id(&self, sql: &str, of: Uuid) -> String {
        let id: Uuid = sqlx::query_scalar(sqlx::AssertSqlSafe(sql.to_owned()))
            .bind(of)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap_or_else(|error| panic!("{sql}: {error}"));
        id.to_string()
    }

    async fn upload(&self, owner: &TestUser, purpose: AssetPurpose, kind: AssetKind) -> String {
        ready_asset(&self.app.core, owner.id, purpose, kind).await.expect("an upload").id.to_string()
    }
}

#[tokio::test]
async fn every_change_of_staff_is_in_the_audit_log() {
    let (app, domains) = crate::testing::every_domain().await;
    app.core.cache.set_rate_limits(false);
    app.core.settings.install(State::new(
        std::sync::Arc::new(crate::settings::registry().unwrap()),
        Layers::default(),
        None,
        false,
    ));
    let staff = app.user_with_roles("staff", &["admin"]).await;
    let person = app.user("person").await;
    let mut walk = Walk { app, staff, called: BTreeSet::new() };
    let w = &mut walk;
    let user = json!(person.id);

    moderation(w, &person).await;

    let meta = ClientMeta { ip: "2001:db8:7:7::1".into(), ..Default::default() };
    w.app.identity.log_security_event(person.id, "SIGN_IN", &meta, "", json!({})).await;
    let week = 7 * 86_400;
    w.step("admin.v1.UserAdminService/SuspendUser", json!({ "userId": user, "reason": "r", "permanent": true })).await;
    let theirs = json!({ "userId": user, "addresses": ["2001:db8:7:7::/64"], "durationSeconds": week });
    w.step("admin.v1.AccessBlockService/BlockSuspendedUserAddresses", theirs).await;
    w.step("admin.v1.UserAdminService/UnsuspendUser", json!({ "userId": user })).await;
    w.step("admin.v1.UserAdminService/SetUserVerified", json!({ "userId": user, "verified": true })).await;
    let birthdate = json!({ "userId": user, "birthdate": "1990-02-03", "note": "n" });
    w.step("admin.v1.UserAdminService/SetUserBirthdate", birthdate).await;
    w.step("admin.v1.UserAdminService/SetUserRoles", json!({ "userId": user, "roles": ["moderator"] })).await;
    w.step("admin.v1.UserAdminService/SetUserRoles", json!({ "userId": user, "roles": [] })).await;
    w.step("admin.v1.UserAdminService/RevokeUserSessions", json!({ "userId": user })).await;
    let person = TestUser { token: w.app.sign_in(person.id).await.token, ..person };

    let block = json!({ "target": "198.51.100.7", "reason": "r", "durationSeconds": week });
    let block = w.step("admin.v1.AccessBlockService/CreateAccessBlock", block).await;
    w.step("admin.v1.AccessBlockService/LiftAccessBlock", json!({ "id": block["block"]["id"] })).await;

    for method in ["CreateFlag", "UpdateFlag", "DeleteFlag"] {
        w.step(&format!("admin.v1.FeatureFlagService/{method}"), json!({ "name": "walked" })).await;
    }
    let text = json!({ "ja": "あ", "en": "a" });
    let new = json!({ "category": 1, "title": text, "summary": text, "body": text });
    let made = w.step("admin.v1.AnnouncementService/CreateAnnouncement", new).await;
    let id = &made["announcement"]["id"];
    for method in ["UpdateAnnouncement", "PublishAnnouncement", "UnpublishAnnouncement", "DeleteAnnouncement"] {
        w.step(&format!("admin.v1.AnnouncementService/{method}"), json!({ "id": id })).await;
    }
    w.step("admin.v1.SystemService/RedriveDeadLetters", json!({ "consumerPrefix": "nobody" })).await;
    let setting = json!({ "section": "media", "key": "max_video_hours", "value": "3" });
    w.step("admin.v1.ServerSettingsService/UpdateServerSetting", setting).await;

    let question = w.step("ask.v1.AskModerationService/AddPollQuestion", json!({ "text": text, "emoji": "🌸" })).await;
    let switch = json!({ "questionId": question["question"]["question"]["id"], "enabled": false });
    w.step("ask.v1.AskModerationService/SetPollQuestionEnabled", switch).await;

    let secret = "sk-never-in-the-log-1234";
    let provider = json!({ "provider": 1, "enabled": true, "model": "claude", "apiKeyChange": 1, "apiKey": secret });
    w.step("chat.v1.AssistAdminService/UpdateAssistProvider", provider).await;
    w.step("chat.v1.AssistAdminService/SetDefaultAssistProvider", json!({ "provider": 1 })).await;

    mini_app(w, &person).await;
    emoji(w, &person).await;
    news(w).await;
    stamps(w, &person).await;
    payouts(w, &person).await;

    let policy = json!({ "host": "elsewhere.example", "policy": 1, "reason": "r" });
    w.step("federation.v1.FederationAdminService/SetInstancePolicy", policy).await;

    w.step("search.v1.SearchAdminService/Reindex", json!({ "kind": 2 })).await;
    w.step("search.v1.SearchAdminService/DeleteDocument", json!({ "kind": 2, "id": Uuid::now_v7() })).await;
    w.step("search.v1.SearchAdminService/AddBlockedTerm", json!({ "term": "walked" })).await;
    w.step("search.v1.SearchAdminService/RemoveBlockedTerm", json!({ "term": "walked" })).await;
    let group = w.step("search.v1.SearchAdminService/SaveSynonymGroup", json!({ "words": ["a", "b"] })).await;
    w.step("search.v1.SearchAdminService/DeleteSynonymGroup", json!({ "id": group["group"]["id"] })).await;

    let badge = json!({ "userId": user, "badgeKey": "early_adopter", "reason": "r" });
    w.step("quest.v1.QuestAdminService/AwardBadge", badge.clone()).await;
    w.step("quest.v1.QuestAdminService/RevokeBadge", badge).await;

    // One whose prompt of today went out already is refused: some region has yet to have its own.
    let send = "moments.v1.MomentAdminService/SendPromptNow";
    sqlx::query("DELETE FROM moment_days").execute(&w.app.core.db).await.unwrap();
    w.step(send, json!({ "region": "utc+7..+11" })).await;

    let every: BTreeSet<String> =
        classified().map(|(path, _)| path).filter(|path| caller_for(path) == Some(Caller::StaffChange)).collect();
    let missing: Vec<_> = every.difference(&walk.called).collect();
    assert!(missing.is_empty(), "changes of staff without a step here: {missing:?}");

    let entries: Vec<(String, String)> =
        sqlx::query_as("SELECT action, concat(reason, before, after) FROM admin_audit_log")
            .fetch_all(&walk.app.core.db)
            .await
            .unwrap();
    assert!(entries.iter().all(|(_, said)| !said.contains(secret) && !said.contains("1234\"")), "a key in the log");
    let written: BTreeSet<&str> = entries.iter().map(|(action, _)| action.as_str()).collect();
    let never: Vec<_> =
        ChangeKind::ALL.iter().map(|kind| kind.action()).filter(|kind| !written.contains(kind)).collect();
    assert!(never.is_empty(), "nothing writes {never:?}");
    drop(domains);
}

/// A case, what is decided in it, and the appeal against a warning.
async fn moderation(w: &mut Walk, person: &TestUser) {
    let case =
        "INSERT INTO moderation_cases (subject_type, subject_id, subject_owner_id) VALUES (1, $1, $1) RETURNING id";
    let case = json!(w.id(case, person.id).await);
    w.step("admin.v1.ModerationService/AssignCase", json!({ "caseId": case })).await;
    w.step("admin.v1.ModerationService/AddCaseNote", json!({ "caseId": case, "body": "n" })).await;
    w.step("admin.v1.ModerationService/ResolveCase", json!({ "caseId": case, "action": 1 })).await;
    w.step("admin.v1.ModerationService/ReopenCase", json!({ "caseId": case })).await;
    let upload = w.upload(person, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, AssetKind::ASSET_KIND_IMAGE).await;
    let subject = json!({ "type": "SUBJECT_TYPE_UPLOAD", "id": upload });
    w.step("admin.v1.ModerationService/TakedownContent", json!({ "subject": subject, "reason": "r" })).await;

    // Somebody else decides, so that the staff member of this walk may answer.
    let other = w.app.user_with_roles("other", &["moderator"]).await;
    let warn = json!({ "userId": person.id, "reason": "r" });
    let path = "tokuly.admin.v1.UserAdminService/WarnUser";
    w.app.call::<_, Value>(path, Some(&other), &warn).await.unwrap();
    let appeal = "INSERT INTO moderation_appeals (action_id, appellant_id, text)
                  SELECT id, target_user_id, 'x' FROM moderation_actions WHERE target_user_id = $1 AND kind = 3 RETURNING id";
    let appeal = json!(w.id(appeal, person.id).await);
    w.step("admin.v1.AppealService/TakeAppeal", json!({ "appealId": appeal })).await;
    let answer = json!({ "appealId": appeal, "outcome": 1, "answer": "a" });
    w.step("admin.v1.AppealService/AnswerAppeal", answer).await;
    w.step("admin.v1.UserAdminService/WarnUser", warn).await;
}

async fn mini_app(w: &mut Walk, person: &TestUser) {
    let sql = "WITH app AS (INSERT INTO dev_apps (owner_id, name, redirect_uris, scopes, confidential)
                            VALUES ($1, 'walked', '{}', '{}', false) RETURNING id)
               INSERT INTO dev_mini_apps (app_id, name, launch_url, scopes, review_state, submitted_at)
               SELECT id, 'walked', 'https://walked.example/', '{}', 'in_review', now() FROM app RETURNING app_id";
    let id = json!(w.id(sql, person.id).await);
    let again = "UPDATE dev_mini_apps SET review_state = 'in_review', submitted_at = now()
                 WHERE app_id = (SELECT id FROM dev_apps WHERE owner_id = $1) RETURNING app_id";
    let review = |approve: bool| json!({ "appId": id, "revision": 1, "approve": approve, "note": "n" });
    w.step("dev.v1.MiniAppReviewService/ReviewMiniApp", review(false)).await;
    w.id(again, person.id).await;
    w.step("dev.v1.MiniAppReviewService/ReviewMiniApp", review(true)).await;
    w.step("dev.v1.MiniAppReviewService/MarkMiniApp", json!({ "appId": id, "adultsOnly": true })).await;
    w.step("dev.v1.MiniAppReviewService/TakeDownMiniApp", json!({ "appId": id, "reason": "r" })).await;
}

async fn emoji(w: &mut Walk, person: &TestUser) {
    let admin = |method: &str| format!("emoji.v1.EmojiAdminService/{method}");
    w.step(&admin("CreateCategory"), json!({ "name": "one" })).await;
    w.step(&admin("RenameCategory"), json!({ "name": "one", "newName": "two" })).await;
    w.step(&admin("ReorderCategories"), json!({ "names": ["two"] })).await;
    w.step(&admin("DeleteCategory"), json!({ "name": "two" })).await;
    w.step(&admin("SetSubmitterTrusted"), json!({ "userId": person.id, "trusted": true })).await;
    let waiting = "INSERT INTO emojis (name, asset_id, image, author_id)
                   VALUES ('w' || substr(md5(random()::text), 1, 8), gen_random_uuid(), '{}', $1) RETURNING id";
    let (first, second) = (json!(w.id(waiting, person.id).await), json!(w.id(waiting, person.id).await));
    w.step(&admin("RejectEmoji"), json!({ "emojiId": first, "reason": "r" })).await;
    w.step(&admin("ApproveEmoji"), json!({ "emojiId": first })).await;
    w.step(&admin("DisableEmoji"), json!({ "emojiId": first, "reason": "r" })).await;
    w.step(&admin("EnableEmoji"), json!({ "emojiId": first })).await;
    w.step(&admin("UpdateEmoji"), json!({ "emojiId": first, "sensitive": true })).await;
    w.step(&admin("BulkUpdateEmoji"), json!({ "emojiIds": [first, second], "setLocalOnly": true })).await;
    w.step(&admin("DeleteEmoji"), json!({ "emojiId": first })).await;
    w.step(&admin("BulkDeleteEmoji"), json!({ "emojiIds": [second] })).await;
    let staff = w.staff.clone();
    let picture = w.upload(&staff, AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI, AssetKind::ASSET_KIND_IMAGE).await;
    w.step(&admin("AddEmoji"), json!({ "name": "added", "assetId": picture })).await;
    let pack = w.upload(&staff, AssetPurpose::ASSET_PURPOSE_CHAT_FILE, AssetKind::ASSET_KIND_FILE).await;
    w.step(&admin("StartImport"), json!({ "assetId": pack })).await;
    w.step(&admin("StartExport"), json!({})).await;
}

async fn news(w: &mut Walk) {
    let admin = |method: &str| format!("feed.v1.NewsAdminService/{method}");
    let made = w.step(&admin("CreateNewsSource"), json!({ "feedUrl": "https://news.example/rss.xml" })).await;
    let source = &made["source"]["id"];
    let source: Uuid = serde_json::from_value(source.clone()).unwrap_or_else(|_| panic!("{made}"));
    w.step(&admin("UpdateNewsSource"), json!({ "sourceId": source, "name": "n" })).await;
    w.step(&admin("RefreshNewsSources"), json!({ "sourceId": source })).await;
    let article = "INSERT INTO news_articles (source_id, canonical_url, url, title, published_at)
                   VALUES ($1, 'https://news.example/1', 'https://news.example/1', 't', now()) RETURNING id";
    let article = w.id(article, source).await;
    w.step(&admin("RemoveNewsArticle"), json!({ "articleId": article })).await;
    w.step(&admin("DeleteNewsSource"), json!({ "sourceId": source })).await;
}

async fn stamps(w: &mut Walk, person: &TestUser) {
    let review = |method: &str| format!("stamp.v1.StampReviewService/{method}");
    w.step(&review("SetCreatorTrusted"), json!({ "userId": person.id, "trusted": true })).await;
    let waiting = "INSERT INTO stamp_packs (short_id, creator_id, name, status, submitted_at)
                   VALUES (md5(random()::text), $1, 'p', 2, now()) RETURNING id";
    let (first, second) = (w.id(waiting, person.id).await, w.id(waiting, person.id).await);
    w.step(&review("RejectPack"), json!({ "packId": first, "reason": "r" })).await;
    w.step(&review("ApprovePack"), json!({ "packId": second })).await;
    w.step(&review("SetPackFeatured"), json!({ "packId": second, "featured": true })).await;
}

async fn payouts(w: &mut Walk, person: &TestUser) {
    let admin = |method: &str| format!("wallet.v1.WalletAdminService/{method}");
    let earned = json!({ "userId": person.id, "account": "LEDGER_ACCOUNT_EARNINGS", "delta": 9000, "reason": "r" });
    w.step(&admin("AdjustBalance"), earned).await;
    let ask = json!({
        "coins": 1500, "method": "PAYOUT_METHOD_BANK_TRANSFER", "destination": "x 1234567",
        "expectedPrice": 1500, "expectedCurrency": "JPY",
    });
    let path = "tokuly.wallet.v1.EarningsService/RequestPayout";
    for (approved, last) in [(false, "RejectPayout"), (true, "MarkPayoutPaid")] {
        let asked: Value = w.app.call(path, Some(person), &ask).await.unwrap();
        let id = &asked["payout"]["id"];
        if approved {
            w.step(&admin("ApprovePayout"), json!({ "payoutId": id })).await;
        }
        let request = match last {
            "RejectPayout" => json!({ "payoutId": id, "reviewNote": "n" }),
            _ => json!({ "payoutId": id }),
        };
        w.step(&admin(last), request).await;
    }
    let package = json!({ "sku": "walked_1", "coins": 1, "priceMinor": 1, "currency": "JPY" });
    w.step(&admin("SaveCoinPackage"), json!({ "package": package })).await;
}
