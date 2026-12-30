//! A report of a message in a secret talk, with the whole server behind it. The
//! reporter's device says what the message says and hands in the keys of its
//! files, and the server compares both with what the sender committed to; for a
//! message without a commitment the device brings the decrypted files. From the
//! report on nobody but the moderation team has them, through the case, for as
//! long as the case keeps its evidence.
use base64::Engine as _;
use serde_json::{Value, json};
use sha2::Digest as _;
use tokuly_core::events::Event;
use tokuly_media::{assets, testing::move_objects};
use tokuly_proto::media::AssetPurpose;
use tokuly_testkit::{TestApp, TestUser, secret_talk};
use uuid::Uuid;

use crate::{app::Domains, testing::every_domain_with};

const MODERATION: &str = "admin.v1.ModerationService";
const MEDIA: &str = "media.v1.MediaService";
const REPORT: &str = "engagement.v1.ReportService/CreateReport";
const REPORTED: AssetPurpose = AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE;
const EVIDENCE: &str = "ASSET_PURPOSE_REPORT_EVIDENCE";

async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Result<Value, String> {
    app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await.map_err(|error| error.reason)
}

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    ask(app, user, procedure, request).await.unwrap_or_else(|reason| panic!("{procedure}: {reason}"))
}

/// An upload with its bytes in the object store, as a device makes it. Returns the asset.
async fn upload(app: &TestApp, user: &TestUser, purpose: &str, (name, kind): (&str, &str), bytes: &[u8]) -> Value {
    let request = json!({ "purpose": purpose, "fileName": name, "contentType": kind, "sizeBytes": bytes.len(),
        "sha256": hex::encode(sha2::Sha256::digest(bytes)) });
    let started = done(app, user, &format!("{MEDIA}/CreateUpload"), request).await;
    let mut put = reqwest::Client::new().put(started["putUrl"].as_str().expect("one part")).body(bytes.to_vec());
    for (name, value) in started["putHeaders"].as_object().into_iter().flatten() {
        put = put.header(name, value.as_str().unwrap());
    }
    assert!(put.send().await.unwrap().status().is_success());
    let complete = json!({ "uploadId": started["uploadId"] });
    done(app, user, &format!("{MEDIA}/CompleteUpload"), complete).await["asset"].clone()
}

async fn fetched(url: &Value) -> Option<Vec<u8>> {
    let answer = reqwest::get(url.as_str().expect("an address")).await.unwrap();
    if !answer.status().is_success() {
        return None;
    }
    Some(answer.bytes().await.unwrap().to_vec())
}

fn picture() -> Vec<u8> {
    let shades = image::RgbImage::from_fn(64, 48, |x, y| image::Rgb([(x * 4) as u8, (y * 5) as u8, 90]));
    let mut out = std::io::Cursor::new(Vec::new());
    shades.write_to(&mut out, image::ImageFormat::Png).unwrap();
    out.into_inner()
}

/// A secret talk in which `sender` sent `receiver` a file.
struct Scene {
    app: TestApp,
    domains: Domains,
    sender: TestUser,
    receiver: TestUser,
    moderator: TestUser,
    talk: String,
    message: String,
    /// What the talk stored: the server cannot read it.
    ciphertext: String,
    /// The sender's.
    device: String,
}

async fn scene() -> Scene {
    scene_with(&[]).await
}

async fn scene_with(roles_of_sender: &[&str]) -> Scene {
    let (app, domains) = every_domain_with(|cfg| {
        cfg.chat.e2ee_enabled = true;
        // Nothing screens here, and what waits for it is not deleted before.
        cfg.media.screening_device = tokuly_media::config::ScreeningDevice::Off;
    })
    .await;
    let (sender, receiver) = (app.user_with_roles("sender", roles_of_sender).await, app.user("receiver").await);
    let moderator = app.user_with_roles("moderator", &["moderator"]).await;
    for (from, to) in [(&sender, &receiver), (&receiver, &sender)] {
        done(&app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let start = json!({ "userId": receiver.id });
    let started = done(&app, &sender, "chat.v1.SecretTalkService/StartSecretTalk", start).await;
    let talk = started["conversation"]["id"].as_str().unwrap().to_owned();
    let accept = json!({ "conversationId": talk, "accept": true });
    done(&app, &receiver, "chat.v1.ConversationService/RespondToRequest", accept).await;
    // 32 bytes in base64. The server never looks at what MLS makes.
    let key = json!({ "signatureKey": format!("{}=", "B".repeat(43)) });
    let device = done(&app, &sender, "chat.v1.SecretTalkService/RegisterDevice", key).await;
    let device = &device["device"]["id"];
    let group =
        json!({ "conversationId": talk, "deviceId": device, "epoch": 0, "restart": true, "deviceIds": [device] });
    done(&app, &sender, "chat.v1.SecretTalkService/Commit", group).await;
    let ciphertext = upload(
        &app,
        &sender,
        "ASSET_PURPOSE_CHAT_SECRET",
        ("secret", "application/octet-stream"),
        b"nothing the server can read",
    )
    .await["id"]
        .as_str()
        .unwrap()
        .to_owned();
    let device = device.as_str().unwrap().to_owned();
    let mut scene =
        Scene { app, domains, sender, receiver, moderator, talk, message: String::new(), ciphertext, device };
    let files = [scene.ciphertext.clone()];
    scene.message = scene.sent("{}", &files).await;
    scene
}

const SALT: [u8; 16] = [5; 16];

fn b64(bytes: &[u8]) -> String {
    base64::engine::general_purpose::STANDARD.encode(bytes)
}

fn from_b64(text: &str) -> Vec<u8> {
    base64::engine::general_purpose::URL_SAFE_NO_PAD.decode(text).unwrap()
}

/// A file as a device encrypted it (RFC 8188), with its key and what is in it.
struct Encrypted {
    sealed: Vec<u8>,
    key: Vec<u8>,
    plain: &'static [u8],
}

/// One as `packages/secret-talk` writes it, and the RFC's own example with padding and small records.
fn encrypted_files() -> [Encrypted; 2] {
    [
        Encrypted {
            sealed: from_b64("v4TGX95x3NqHbAxmf9uBWwAQAAAA56Y4XqO41H3dNorW5cjmSvmkNMhburYA7ETsh_ho"),
            key: from_b64("bunz7Hp8MNc4YeSlX9sYpQ"),
            plain: b"what was sent",
        },
        Encrypted {
            sealed: from_b64(
                "uNCkWiNYzKTnBN9ji3-qWAAAABkCYTHOG8chz_gnvgOqdGYovxyjuqRyJFjEDyoF1Fvkj6hQPdPHI51OEUKEpgz3SsLWIqS_uA",
            ),
            key: from_b64("BO3ZVPxUlnLORbVGMpbT1Q"),
            plain: b"I am the walrus",
        },
    ]
}

/// What a message with this file says; `of` is what its sender claims to have encrypted.
fn saying_file(asset: &str, of: &Encrypted) -> String {
    let hash = |bytes: &[u8]| b64(&sha2::Sha256::digest(bytes));
    json!({ "t": "media", "text": "見て", "items": [{ "kind": "file", "file": {
        "contentType": "text/plain", "url": asset, "expires": 0, "size": of.plain.len(), "hashAlg": 1,
        "contentHash": hash(&of.sealed), "keyHash": hash(&of.key), "description": "", "filename": "手紙.txt",
        "contentEncoding": "aes128gcm" } }] })
    .to_string()
}

fn opening(message: &str, said: &str, files: &[(&str, &[u8])]) -> Value {
    let files: Vec<Value> = files.iter().map(|(id, key)| json!({ "assetId": id, "key": b64(key) })).collect();
    json!({ "messageId": message, "said": said, "salt": b64(&SALT), "files": files })
}

impl Scene {
    /// A message of the sender's that says `said`, to the server's knowledge with these uploads.
    async fn sent(&self, said: &str, files: &[String]) -> String {
        let send = json!({
            "conversationId": self.talk, "clientId": Uuid::new_v4(), "deviceId": self.device, "epoch": 1,
            "ciphertext": b64(&secret_talk::saying(said, &SALT)), "attachmentAssetIds": files,
        });
        let sent = done(&self.app, &self.sender, "chat.v1.SecretTalkService/SendEncrypted", send).await;
        sent["message"]["id"].as_str().unwrap().to_owned()
    }

    /// An encrypted upload of the sender's.
    async fn sealed(&self, bytes: &[u8]) -> String {
        let kind = ("secret", "application/octet-stream");
        let asset = upload(&self.app, &self.sender, "ASSET_PURPOSE_CHAT_SECRET", kind, bytes).await;
        asset["id"].as_str().unwrap().to_owned()
    }

    async fn report_opened(&self, opened: &[Value]) -> Result<Value, String> {
        let request = json!({
            "subject": { "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": self.message },
            "category": "REPORT_CATEGORY_HARASSMENT", "text": "見て", "opened": opened,
        });
        ask(&self.app, &self.receiver, REPORT, request).await
    }

    /// Has the file of a report decrypted.
    async fn unsealed(&self, upload: &str) {
        tokuly_media::testing::unseal(&self.domains.media, upload.parse().unwrap()).await.unwrap();
    }

    /// What the case shows of its one report.
    async fn opened_in(&self, case: Uuid) -> (Value, Value) {
        let opened = self.opened(&self.moderator, case).await.unwrap();
        (opened["reports"][0]["opened"].clone(), opened["uploads"].clone())
    }

    /// The file as the receiver's device decrypted it.
    async fn decrypted(&self) -> String {
        let asset = upload(&self.app, &self.receiver, EVIDENCE, ("写真.png", "image/png"), &picture()).await;
        assert_eq!(asset["status"], "ASSET_STATUS_READY");
        assert!(asset["url"].is_null(), "an upload for a report has no address, for its uploader neither: {asset}");
        asset["id"].as_str().unwrap().to_owned()
    }

    async fn report(&self, message: &str, evidence: &[&str]) -> Result<Value, String> {
        let request = json!({
            "subject": { "type": "SUBJECT_TYPE_CHAT_MESSAGE", "id": message },
            "category": "REPORT_CATEGORY_HARASSMENT", "text": "見て", "evidenceAssetIds": evidence,
        });
        ask(&self.app, &self.receiver, REPORT, request).await
    }

    /// The case of the message, once admin hears of the report.
    async fn case(&self) -> Uuid {
        for event in self.app.events("engagement.report.created").await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
        sqlx::query_scalar("SELECT id FROM moderation_cases WHERE subject_id = $1::uuid")
            .bind(&self.message)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    async fn opened(&self, user: &TestUser, case: Uuid) -> Result<Value, String> {
        ask(&self.app, user, &format!("{MODERATION}/GetCase"), json!({ "caseId": case })).await
    }

    async fn viewed(&self, user: &TestUser, case: Uuid, asset: &str) -> Result<Value, String> {
        let request = json!({ "caseId": case, "assetId": asset });
        ask(&self.app, user, &format!("{MODERATION}/ViewCaseUpload"), request).await
    }

    /// Whether the file itself is still in the object store.
    async fn stored(&self, asset: &str) -> bool {
        let gone: Option<bool> =
            sqlx::query_scalar("SELECT deleted_at IS NOT NULL FROM media_assets WHERE id = $1::uuid")
                .bind(asset)
                .fetch_optional(&self.app.core.db)
                .await
                .unwrap();
        gone == Some(false)
    }
}

#[tokio::test]
async fn a_file_that_came_with_a_report_is_opened_through_the_case_and_by_nobody_else() {
    let scene = scene().await;
    let app = &scene.app;
    let file = scene.decrypted().await;
    scene.report(&scene.message, &[&file]).await.unwrap();
    move_objects(&app.core, file.parse().unwrap()).await.unwrap();
    let case = scene.case().await;

    // The moderator has the file, and what the server cannot vouch for is marked. Ciphertext is not offered.
    let opened = scene.opened(&scene.moderator, case).await.unwrap();
    let uploads = opened["uploads"].as_array().unwrap();
    assert_eq!(uploads.len(), 1, "{opened}");
    let shown = &uploads[0];
    assert_eq!(
        (&shown["assetId"], &shown["check"], &shown["viewable"]),
        (&json!(file), &json!("SEALED_CHECK_NOT_CHECKED"), &json!(true))
    );
    assert_eq!((&shown["fileName"], &shown["contentType"]), (&json!("写真.png"), &json!("image/png")));
    let viewed = scene.viewed(&scene.moderator, case, &file).await.unwrap();
    assert_eq!(fetched(&viewed["image"]["url"]).await, Some(picture()));
    assert_eq!(fetched(&viewed["fileUrl"]).await, Some(picture()));
    assert!(scene.viewed(&scene.moderator, case, &scene.ciphertext).await.is_err(), "nobody here can open it");

    // Not the reported person, not the reporter, not anybody else.
    let third = app.user("third").await;
    for user in [&scene.sender, &scene.receiver, &third] {
        let who = &user.handle;
        assert_eq!(scene.viewed(user, case, &file).await.unwrap_err(), "FORBIDDEN", "{who}");
        let get = ask(app, user, &format!("{MEDIA}/GetAsset"), json!({ "assetId": file })).await;
        assert_eq!(get.unwrap_err(), "ASSET_NOT_FOUND", "{who}");
        let batch = done(app, user, &format!("{MEDIA}/BatchGetAssets"), json!({ "assetIds": [file] })).await;
        assert!(!batch.to_string().contains(&file), "{who}: {batch}");
        let sent = json!({ "conversationId": scene.talk, "clientId": Uuid::new_v4(), "attachmentAssetIds": [file] });
        assert!(ask(app, user, "chat.v1.MessageService/SendMessage", sent).await.is_err(), "{who}");
        let own = done(app, user, "engagement.v1.ReportService/ListMyReports", json!({})).await;
        assert!(!own.to_string().contains(&file), "{who}: {own}");
    }

    // Nor a token of any of them, whatever it may read.
    for user in [&scene.receiver, &scene.sender, &scene.moderator] {
        let scopes = done(app, user, "dev.v1.TokenService/ListScopes", json!({})).await;
        let scopes: Vec<&Value> = scopes["scopes"].as_array().unwrap().iter().map(|scope| &scope["scope"]).collect();
        let request = json!({ "name": "everything", "scopes": scopes, "expiry": "TOKEN_EXPIRY_30_DAYS" });
        let made = done(app, user, "dev.v1.TokenService/CreateToken", request).await;
        let token = TestUser { token: made["secret"].as_str().unwrap().to_owned(), ..user.clone() };
        let who = &user.handle;
        let get = ask(app, &token, &format!("{MEDIA}/GetAsset"), json!({ "assetId": file })).await;
        assert_eq!(get.unwrap_err(), "ASSET_NOT_FOUND", "{who}");
        assert!(scene.viewed(&token, case, &file).await.is_err(), "{who}");
    }

    // The evidence of a resolved case goes, and the file with it.
    sqlx::query(
        "UPDATE moderation_cases SET status = 'resolved', resolved_at = now() - interval '89 days' WHERE id = $1",
    )
    .bind(case)
    .execute(&app.core.db)
    .await
    .unwrap();
    scene.domains.admin.release_due_evidence().await.unwrap();
    scene.domains.media.sweep().await.unwrap();
    assert!(scene.stored(&file).await);
    sqlx::query("UPDATE moderation_cases SET resolved_at = now() - interval '91 days' WHERE id = $1")
        .bind(case)
        .execute(&app.core.db)
        .await
        .unwrap();
    scene.domains.admin.release_due_evidence().await.unwrap();
    scene.domains.media.sweep().await.unwrap();
    assert!(!scene.stored(&file).await);
    assert!(scene.viewed(&scene.moderator, case, &file).await.is_err());
    assert_eq!(fetched(&viewed["fileUrl"]).await, None, "an address given out before opens nothing");
    // The talk keeps what was sent there.
    assert!(scene.stored(&scene.ciphertext).await);
}

/// Being staff opens nobody their own case, and an export of what one uploaded does not name the file.
#[tokio::test]
async fn a_reported_moderator_does_not_see_the_file_and_no_export_names_it() {
    let scene = scene_with(&["moderator"]).await;
    let file = scene.decrypted().await;
    scene.report(&scene.message, &[&file]).await.unwrap();
    let case = scene.case().await;
    assert!(scene.viewed(&scene.moderator, case, &file).await.is_ok());
    assert!(scene.viewed(&scene.sender, case, &file).await.is_err());
    let own = scene.opened(&scene.sender, case).await.unwrap();
    assert!(!own.to_string().contains(&file), "{own}");
    for user in [&scene.sender, &scene.receiver] {
        for exporter in scene.app.core.exporters.all() {
            let exported = exporter.export(user.id).await.unwrap().to_string();
            assert!(!exported.contains(&file), "{}: {exported}", exporter.name());
        }
    }
}

/// Whichever of the two erases their account, the file stays the case's, and goes when its evidence does.
#[tokio::test]
async fn the_file_goes_with_the_case_when_an_account_was_erased() {
    for reporter_goes in [true, false] {
        let scene = scene().await;
        let core = &scene.app.core;
        let file = scene.decrypted().await;
        scene.report(&scene.message, &[&file]).await.unwrap();
        let case = scene.case().await;
        let gone = if reporter_goes { scene.receiver.id } else { scene.sender.id };
        let event = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": gone }),
        };
        scene.domains.admin.handle_event(event.clone()).await.unwrap();
        scene.domains.media.on_user_deleted(event).await.unwrap();
        assert!(scene.stored(&file).await, "the reporter goes: {reporter_goes}");
        assert!(scene.viewed(&scene.moderator, case, &file).await.is_ok());
        // Without the reported account the case is closed already.
        let closed: bool = sqlx::query_scalar("SELECT status = 'resolved' FROM moderation_cases WHERE id = $1")
            .bind(case)
            .fetch_one(&core.db)
            .await
            .unwrap();
        assert_eq!(closed, !reporter_goes);
        sqlx::query(
            "UPDATE moderation_cases SET status = 'resolved', resolved_at = now() - interval '91 days' WHERE id = $1",
        )
        .bind(case)
        .execute(&core.db)
        .await
        .unwrap();
        scene.domains.admin.release_due_evidence().await.unwrap();
        scene.domains.media.sweep().await.unwrap();
        assert!(!scene.stored(&file).await, "the reporter goes: {reporter_goes}");
    }
}

/// What the server can read it holds itself: a file of an ordinary message opens for the case, also once it was
/// unsent, and by then for nobody else.
#[tokio::test]
async fn a_file_of_an_ordinary_message_opens_through_its_case_only() {
    let scene = scene().await;
    let app = &scene.app;
    let bytes = b"%PDF-1.4 what was sent";
    let file = upload(app, &scene.sender, "ASSET_PURPOSE_CHAT_FILE", ("a.pdf", "application/pdf"), bytes).await;
    let file = file["id"].as_str().unwrap();
    let direct = json!({ "userId": scene.receiver.id });
    let direct = done(app, &scene.sender, "chat.v1.ConversationService/OpenDirect", direct).await;
    let send = json!({ "conversationId": direct["conversation"]["id"], "clientId": Uuid::new_v4(),
        "attachmentAssetIds": [file] });
    let sent = done(app, &scene.sender, "chat.v1.MessageService/SendMessage", send).await;
    let message = sent["message"]["id"].as_str().unwrap().to_owned();
    scene.report(&message, &[]).await.unwrap();
    let scene = Scene { message, ..scene };
    let case = scene.case().await;
    let unsend = json!({ "messageId": scene.message });
    done(&scene.app, &scene.sender, "chat.v1.MessageService/DeleteMessage", unsend).await;
    move_objects(&scene.app.core, file.parse().unwrap()).await.unwrap();

    let opened = scene.opened(&scene.moderator, case).await.unwrap();
    let shown = &opened["uploads"][0];
    assert_eq!((&shown["assetId"], &shown["viewable"]), (&json!(file), &json!(true)), "{opened}");
    assert!(shown["check"].is_null(), "the server held it itself: {shown}");
    let viewed = scene.viewed(&scene.moderator, case, file).await.unwrap();
    assert_eq!(fetched(&viewed["fileUrl"]).await.as_deref(), Some(&bytes[..]));
    for user in [&scene.sender, &scene.receiver] {
        let get = ask(&scene.app, user, &format!("{MEDIA}/GetAsset"), json!({ "assetId": file })).await;
        assert_eq!(get.unwrap_err(), "ASSET_NOT_FOUND");
    }
}

#[tokio::test]
async fn a_report_of_a_secret_file_is_filed_without_it_too() {
    let scene = scene().await;
    scene.report(&scene.message, &[]).await.unwrap();
    let opened = scene.opened(&scene.moderator, scene.case().await).await.unwrap();
    assert!(!opened.to_string().contains("assetId"), "there is nothing to look at: {opened}");
}

#[tokio::test]
async fn a_report_brings_only_the_reporters_own_files_of_what_the_server_cannot_read() {
    let scene = scene().await;
    let app = &scene.app;
    let file = scene.decrypted().await;

    // What anybody else uploaded, and what was uploaded for something else.
    let theirs = upload(app, &scene.sender, EVIDENCE, ("a.png", "image/png"), &picture()).await;
    let theirs = theirs["id"].as_str().unwrap();
    let other = upload(app, &scene.receiver, "ASSET_PURPOSE_CHAT_FILE", ("a.png", "image/png"), &picture()).await;
    let other = other["id"].as_str().unwrap();
    assert_eq!(scene.report(&scene.message, &[theirs]).await.unwrap_err(), "ASSET_NOT_FOUND");
    assert_eq!(scene.report(&scene.message, &[other]).await.unwrap_err(), "ASSET_WRONG_PURPOSE");

    // Moderators look at an ordinary message themselves.
    let direct = json!({ "userId": scene.receiver.id });
    let direct = done(app, &scene.sender, "chat.v1.ConversationService/OpenDirect", direct).await;
    let words = json!({ "conversationId": direct["conversation"]["id"], "clientId": Uuid::new_v4(), "text": "やあ" });
    let sent = done(app, &scene.sender, "chat.v1.MessageService/SendMessage", words).await;
    let plain = sent["message"]["id"].as_str().unwrap();
    assert_eq!(scene.report(plain, &[&file]).await.unwrap_err(), "EVIDENCE_NOT_TAKEN");

    // A refused report filed nothing and kept nothing; the file goes with one report, once.
    scene.report(&scene.message, &[&file]).await.unwrap();
    let words = json!({ "conversationId": direct["conversation"]["id"], "clientId": Uuid::new_v4(),
        "attachmentAssetIds": [file] });
    assert!(ask(app, &scene.receiver, "chat.v1.MessageService/SendMessage", words).await.is_err());
    let twice = assets::require_ready(&app.core, file.parse().unwrap(), scene.receiver.id, &[REPORTED]).await;
    assert_eq!(twice.unwrap_err().reason, "ASSET_NOT_FOUND");
}

/// The list of known hashes is asked by screening, before or after the case is there: the report goes first either
/// way, and there is no case about who reported.
#[tokio::test]
async fn a_known_file_makes_its_report_urgent_and_nobody_a_suspect() {
    for before in [true, false] {
        let scene = scene().await;
        let file = scene.decrypted().await;
        scene.report(&scene.message, &[&file]).await.unwrap();
        let found = async || {
            sqlx::query(
                "INSERT INTO media_screenings (asset_id, model, matched, hashes, verdict)
                 VALUES ($1::uuid, 'told@1', true, '{}', 0)",
            )
            .bind(&file)
            .execute(&scene.app.core.db)
            .await
            .unwrap();
            let event = Event {
                id: Uuid::now_v7(),
                topic: "media.asset.flagged".into(),
                actor_id: None,
                occurred_at: chrono::Utc::now(),
                data: json!({ "asset_id": file, "owner_id": scene.receiver.id, "kind": 4, "matched": true,
                    "held": false, "evidence": true, "model": "told@1", "sexual": null, "violence": null }),
            };
            scene.domains.admin.handle_event(event).await.unwrap();
        };
        if before {
            found().await;
        }
        let case = scene.case().await;
        if !before {
            found().await;
        }
        let (urgent, categories): (bool, Vec<String>) =
            sqlx::query_as("SELECT urgent, categories FROM moderation_cases WHERE id = $1")
                .bind(case)
                .fetch_one(&scene.app.core.db)
                .await
                .unwrap();
        assert!(urgent, "found before the case: {before}");
        assert_eq!(categories, ["HARASSMENT", "ILLEGAL"]);
        let about: i64 = sqlx::query_scalar("SELECT count(*) FROM moderation_cases WHERE subject_owner_id = $1")
            .bind(scene.receiver.id)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
        assert_eq!(about, 0);
    }
}

#[tokio::test]
async fn what_was_sent_is_shown_as_checked_with_its_edits_and_its_files() {
    for (file, unsent) in encrypted_files().into_iter().zip([false, true]) {
        let mut scene = scene().await;
        let sealed = scene.sealed(&file.sealed).await;
        let said = saying_file(&sealed, &file);
        scene.message = scene.sent(&said, std::slice::from_ref(&sealed)).await;
        let edit = json!({ "t": "edit", "target": scene.message, "text": "見ないで" }).to_string();
        let edited = scene.sent(&edit, &[]).await;
        scene
            .report_opened(&[opening(&scene.message, &said, &[(&sealed, &file.key)]), opening(&edited, &edit, &[])])
            .await
            .unwrap();
        let case = scene.case().await;

        let (opened, uploads) = scene.opened_in(case).await;
        let checked = json!("SEALED_CHECK_CHECKED");
        assert_eq!((&opened[0]["said"], &opened[0]["check"]), (&json!(said), &checked), "{opened}");
        assert_eq!((&opened[1]["said"], &opened[1]["check"]), (&json!(edit), &checked), "{opened}");
        assert_eq!((&opened[0]["edit"], &opened[1]["edit"]), (&Value::Null, &json!(true)));
        assert_eq!(opened[0]["files"][0]["assetId"], json!(sealed));
        let upload = opened[0]["files"][0]["uploadAssetId"].as_str().unwrap().to_owned();
        assert_eq!((&uploads[0]["assetId"], &uploads[0]["check"]), (&json!(upload), &json!("SEALED_CHECK_PENDING")));
        assert!(uploads[0]["viewable"].is_null(), "{uploads}");

        // Unsending it now takes nothing from the report.
        if unsent {
            let unsend = json!({ "messageId": scene.message });
            done(&scene.app, &scene.sender, "chat.v1.MessageService/DeleteMessage", unsend).await;
            scene.domains.media.sweep().await.unwrap();
        }
        scene.unsealed(&upload).await;
        let (_, uploads) = scene.opened_in(case).await;
        assert_eq!(uploads.as_array().unwrap().len(), 1);
        assert_eq!((&uploads[0]["check"], &uploads[0]["viewable"]), (&checked, &json!(true)), "{uploads}");
        assert_eq!(uploads[0]["fileName"], json!("手紙.txt"));
        move_objects(&scene.app.core, upload.parse().unwrap()).await.unwrap();
        let viewed = scene.viewed(&scene.moderator, case, &upload).await.unwrap();
        assert_eq!(fetched(&viewed["fileUrl"]).await.as_deref(), Some(file.plain));
        for user in [&scene.sender, &scene.receiver] {
            let get = ask(&scene.app, user, &format!("{MEDIA}/GetAsset"), json!({ "assetId": upload })).await;
            assert_eq!(get.unwrap_err(), "ASSET_NOT_FOUND");
            assert_eq!(scene.viewed(user, case, &upload).await.unwrap_err(), "FORBIDDEN");
        }

        // All of it goes with the evidence of the case.
        sqlx::query(
            "UPDATE moderation_cases SET status = 'resolved', resolved_at = now() - interval '91 days' WHERE id = $1",
        )
        .bind(case)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
        scene.domains.admin.release_due_evidence().await.unwrap();
        scene.domains.media.sweep().await.unwrap();
        assert!(!scene.stored(&upload).await);
        assert_eq!(scene.stored(&sealed).await, !unsent, "the talk keeps what was sent there");
        assert_eq!(scene.opened_in(case).await, (Value::Null, Value::Null));
    }
}

#[tokio::test]
async fn what_was_not_sent_is_taken_and_marked_and_opens_nothing() {
    let mut scene = scene().await;
    let [file, _] = encrypted_files();
    let sealed = scene.sealed(&file.sealed).await;
    let said = saying_file(&sealed, &file);
    scene.message = scene.sent(&said, std::slice::from_ref(&sealed)).await;
    let elsewhere = json!({ "t": "edit", "target": Uuid::new_v4(), "text": "a" }).to_string();
    let elsewhere_id = scene.sent(&elsewhere, &[]).await;
    let keys: &[(&str, &[u8])] = &[(&sealed, &file.key)];
    let mut short = opening(&scene.message, &said, keys);
    short["salt"] = json!(b64(&SALT[..8]));
    let openings = [
        ("other words", opening(&scene.message, &said.replace("見て", "見な"), keys)),
        ("a short salt", short),
        ("an edit of another message", opening(&elsewhere_id, &elsewhere, &[])),
        ("no edit", opening(&scene.sent(&said, &[]).await, &said, keys)),
        ("no message", opening(&Uuid::new_v4().to_string(), &said, keys)),
        ("no JSON", opening(&scene.message, "見て", keys)),
    ];
    let all: Vec<Value> = openings.iter().map(|(_, opening)| opening.clone()).collect();
    scene.report_opened(&all).await.unwrap();
    let (opened, uploads) = scene.opened_in(scene.case().await).await;
    for ((what, _), shown) in openings.iter().zip(opened.as_array().unwrap()) {
        assert_eq!(shown["check"], "SEALED_CHECK_DOES_NOT_MATCH", "{what}");
        assert!(!shown.to_string().contains("uploadAssetId"), "{what}: {shown}");
    }
    assert!(uploads.is_null(), "{uploads}");
}

/// The key of a file says which file it is: with another key the same bytes may well open as something else.
#[tokio::test]
async fn a_file_opens_only_with_the_key_that_was_sent_and_only_as_what_was_sent() {
    let [file, other] = encrypted_files();
    // Another key than the one committed to; an upload the message does not have.
    let mut scene = scene().await;
    let sealed = scene.sealed(&file.sealed).await;
    let said = saying_file(&sealed, &file);
    scene.message = scene.sent(&said, std::slice::from_ref(&sealed)).await;
    let keys: &[(&str, &[u8])] = &[(&sealed, &other.key), (&scene.ciphertext, &file.key)];
    scene.report_opened(&[opening(&scene.message, &said, keys)]).await.unwrap();
    let (opened, uploads) = scene.opened_in(scene.case().await).await;
    assert_eq!(opened[0]["check"], "SEALED_CHECK_CHECKED", "what it says is what was sent");
    let files: Vec<&Value> = opened[0]["files"].as_array().unwrap().iter().map(|file| &file["uploadAssetId"]).collect();
    assert_eq!(files, [&Value::Null, &Value::Null]);
    assert!(uploads.is_null(), "{uploads}");

    // The bytes that are stored are not those the message is about.
    let mut scene = self::scene().await;
    let sealed = scene.sealed(&other.sealed).await;
    let said = saying_file(&sealed, &file);
    scene.message = scene.sent(&said, std::slice::from_ref(&sealed)).await;
    scene.report_opened(&[opening(&scene.message, &said, &[(&sealed, &file.key)])]).await.unwrap();
    let case = scene.case().await;
    let (_, uploads) = scene.opened_in(case).await;
    scene.unsealed(uploads[0]["assetId"].as_str().unwrap()).await;
    let (opened, uploads) = scene.opened_in(case).await;
    assert_eq!(opened[0]["check"], "SEALED_CHECK_CHECKED");
    assert_eq!(uploads[0]["check"], "SEALED_CHECK_DOES_NOT_MATCH", "{uploads}");
    assert!(uploads[0]["viewable"].is_null());
}

/// AES-GCM does not say which key a file is of: this one opens with two, as something else each time
/// (Dodis et al., "Fast Message Franking", section 3). Two messages that share it are two files.
#[tokio::test]
async fn an_upload_that_opens_two_ways_is_opened_as_each_message_sent_it() {
    let sealed = from_b64(
        "7voywLx5s02_sOUjrGo98wAAEAAAhVEkOYG4Mm14zD8T5cilkB3o0jzuLB_rL4xRj47n44ZSlOY3v6059IjKsW8rfhZKZwRKmcmO5ue-YhNDYOfS6k9XSO9_5x0xSfQ9kJwyrHY",
    );
    let ways: [(&str, &str, &[u8]); 2] = [
        (
            "Inul8sbJEJ_lxEoGlvOTNw",
            "aGFybWxlc3Mgd29yZHMuIDVs5u0Hn2k1HVJi4GEKv9NxCud3tJgBGiFxtkbNCIzeAAAAAAAAAAAAAAAAAAAA",
            b"harmless words.",
        ),
        (
            "CPIl_gjpSlsdotpAefzRpw",
            "iIucM1Y6J4zXO_ujw-69cGFidXNpdmUgd29yZHMuLiDZ7vquppo3GhukAYBEuH2j7_jWJRgpr-2xJqtYxl4q",
            b"abusive words.",
        ),
    ];
    let mut scene = scene().await;
    let asset = scene.sealed(&sealed).await;
    let mut sent = Vec::new();
    for (key, plain, words) in ways {
        let plain: &'static [u8] = from_b64(plain).leak();
        assert!(plain.windows(words.len()).any(|part| part == words));
        let file = Encrypted { sealed: sealed.clone(), key: from_b64(key), plain };
        let said = saying_file(&asset, &file);
        sent.push((scene.sent(&said, std::slice::from_ref(&asset)).await, said, file));
    }
    for (message, said, file) in &sent {
        scene.message.clone_from(message);
        scene.report_opened(&[opening(message, said, &[(&asset, &file.key)])]).await.unwrap();
        let case = scene.case().await;
        let (opened, _) = scene.opened_in(case).await;
        let upload = opened[0]["files"][0]["uploadAssetId"].as_str().unwrap().to_owned();
        scene.unsealed(&upload).await;
        let (_, uploads) = scene.opened_in(case).await;
        assert_eq!((uploads.as_array().unwrap().len(), &uploads[0]["check"]), (1, &json!("SEALED_CHECK_CHECKED")));
        move_objects(&scene.app.core, upload.parse().unwrap()).await.unwrap();
        let viewed = scene.viewed(&scene.moderator, case, &upload).await.unwrap();
        assert_eq!(fetched(&viewed["fileUrl"]).await.as_deref(), Some(file.plain));
    }
    // The key of the other message is not the key of this one, though the file opens with it.
    let mut scene = self::scene().await;
    let asset = scene.sealed(&sealed).await;
    let (_, _, file) = &sent[1];
    let said = saying_file(&asset, file);
    scene.message = scene.sent(&said, std::slice::from_ref(&asset)).await;
    scene.report_opened(&[opening(&scene.message, &said, &[(&asset, &sent[0].2.key)])]).await.unwrap();
    let (opened, uploads) = scene.opened_in(scene.case().await).await;
    assert_eq!(opened[0]["check"], "SEALED_CHECK_CHECKED", "its words are what was sent");
    assert!(!opened.to_string().contains("uploadAssetId") && uploads.is_null(), "{opened} {uploads}");
}

#[tokio::test]
async fn a_report_without_the_files_gives_the_server_no_key_and_one_with_them_shows_it_to_nobody() {
    let [file, _] = encrypted_files();
    for with_files in [false, true] {
        let mut scene = scene().await;
        let sealed = scene.sealed(&file.sealed).await;
        let said = saying_file(&sealed, &file);
        scene.message = scene.sent(&said, std::slice::from_ref(&sealed)).await;
        let keys: &[(&str, &[u8])] = if with_files { &[(&sealed, &file.key)] } else { &[] };
        scene.report_opened(&[opening(&scene.message, &said, keys)]).await.unwrap();
        let (opened, _) = scene.opened_in(scene.case().await).await;
        assert_eq!(opened[0]["check"], "SEALED_CHECK_CHECKED");
        assert_eq!(opened[0]["files"].is_null(), !with_files);
        let (unseals, jobs, events): (i64, Vec<String>, Vec<String>) = sqlx::query_as(
            "SELECT (SELECT count(*) FROM graphile_worker._private_jobs
                     WHERE key LIKE 'media.unseal:%' AND payload ->> 'from' = $1),
                    ARRAY(SELECT payload::text FROM graphile_worker._private_jobs), ARRAY(SELECT data::text FROM outbox)",
        )
        .bind(&sealed)
        .fetch_one(&scene.app.core.db)
        .await
        .unwrap();
        assert_eq!(unseals, i64::from(with_files));
        let key = serde_json::to_string(&file.key).unwrap();
        for text in jobs.iter().chain(&events).map(|text| text.replace(' ', "")) {
            assert!(!text.contains(&key) && !text.contains(&b64(&file.key)) && !text.contains(&hex::encode(&file.key)));
        }
    }
}

/// The server has nothing to compare what is from before there were commitments with.
#[tokio::test]
async fn what_cannot_be_checked_is_taken_and_says_so() {
    let scene = scene().await;
    sqlx::query("UPDATE chat_messages SET mls_ciphertext = $2 WHERE id = $1::uuid")
        .bind(&scene.message)
        .bind(secret_talk::private_message(&[]))
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    let opening = opening(&scene.message, "{}", &[(&scene.ciphertext, &[1; 16])]);
    scene.report_opened(std::slice::from_ref(&opening)).await.unwrap();
    let (opened, _) = scene.opened_in(scene.case().await).await;
    assert_eq!(opened[0]["check"], "SEALED_CHECK_NOT_CHECKED");
    assert!(opened[0]["files"][0]["uploadAssetId"].is_null());

    let unsend = json!({ "messageId": scene.message });
    done(&scene.app, &scene.sender, "chat.v1.MessageService/DeleteMessage", unsend).await;
    assert_eq!(scene.report_opened(&[opening]).await.unwrap_err(), "SUBJECT_NOT_FOUND", "unsent, it is gone");
}

#[tokio::test]
async fn a_report_opens_only_what_the_server_cannot_read_and_no_more_than_an_event_takes() {
    let scene = scene().await;
    let long = opening(&scene.message, &"x".repeat(65_536), &[]);
    let five = vec![long.clone(); 5];
    assert_eq!(scene.report_opened(&five).await.unwrap_err(), "OPENED_INVALID");
    assert_eq!(scene.report_opened(&[opening(&scene.message, "a\nb", &[])]).await.unwrap_err(), "OPENED_INVALID");
    assert_eq!(scene.report_opened(&[opening(&scene.message, "", &[])]).await.unwrap_err(), "OPENED_INVALID");

    let direct = json!({ "userId": scene.receiver.id });
    let direct = done(&scene.app, &scene.sender, "chat.v1.ConversationService/OpenDirect", direct).await;
    let words = json!({ "conversationId": direct["conversation"]["id"], "clientId": Uuid::new_v4(), "text": "やあ" });
    let sent = done(&scene.app, &scene.sender, "chat.v1.MessageService/SendMessage", words).await;
    let message = sent["message"]["id"].as_str().unwrap().to_owned();
    let scene = Scene { message, ..scene };
    let refused = scene.report_opened(&[opening(&scene.message, "{}", &[])]).await;
    assert_eq!(refused.unwrap_err(), "EVIDENCE_NOT_TAKEN");
}

/// What was said is the sender's: it goes when their account does, and stays when the reporter's does.
#[tokio::test]
async fn what_was_opened_goes_with_its_senders_account() {
    // As the case is there already, and a report that is filed only after the erasure.
    for (sender_goes, filed_after) in [(true, false), (false, false), (true, true)] {
        let scene = scene().await;
        scene.report_opened(&[opening(&scene.message, "{}", &[])]).await.unwrap();
        let gone = if sender_goes { scene.sender.id } else { scene.receiver.id };
        let case = if filed_after { None } else { Some(scene.case().await) };
        sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
            .bind(gone)
            .execute(&scene.app.core.db)
            .await
            .unwrap();
        let event = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": gone }),
        };
        scene.domains.admin.handle_event(event).await.unwrap();
        let case = match case {
            Some(case) => case,
            None => scene.case().await,
        };
        assert_eq!(scene.opened_in(case).await.0.is_null(), sender_goes, "filed after: {filed_after}");
    }
}
