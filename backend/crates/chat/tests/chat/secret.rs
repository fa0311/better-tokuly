//! Secret talks: the MLS delivery and authentication service. The tests use
//! opaque bytes where a client sends commits and welcomes, and messages that
//! nobody can decrypt: the server reads no more of them than what they commit to,
//! and the protocol itself is tested where it runs (`packages/secret-talk`).
use chrono::Duration;
use tokuly_chat::ChatConfig;
use tokuly_core::prelude::*;
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    media::{AssetKind, AssetPurpose},
};
use tokuly_testkit::{
    TestUser,
    secret_talk::{commitment, private_message, saying},
};

use crate::common::*;

pub(crate) fn enabled() -> ChatConfig {
    ChatConfig { e2ee_enabled: true, e2ee_max_devices: 3, ..test_config() }
}

/// A commit that leaves `devices` in the group.
pub(crate) fn commit(
    conversation_id: &str,
    device_id: &str,
    epoch: i64,
    devices: &[&str],
    welcomed: Vec<Welcomed>,
) -> CommitRequest {
    CommitRequest {
        conversation_id: conversation_id.to_owned(),
        device_id: device_id.to_owned(),
        epoch,
        commit: format!("commit {epoch} from {device_id}").into_bytes(),
        device_ids: devices.iter().map(|id| (*id).to_owned()).collect(),
        welcome: if welcomed.is_empty() { vec![] } else { b"welcome".to_vec() },
        welcomed,
        ..Default::default()
    }
}

pub(crate) fn added(device_id: &str, key_package_id: &str) -> Welcomed {
    Welcomed { device_id: device_id.to_owned(), key_package_id: key_package_id.to_owned(), ..Default::default() }
}

impl Ctx {
    async fn secret(&self, me: &TestUser, other: &TestUser) -> Conversation {
        let response: StartSecretTalkResponse = self
            .call(
                "SecretTalk",
                "StartSecretTalk",
                me,
                &StartSecretTalkRequest { user_id: other.id.to_string(), ..Default::default() },
            )
            .await
            .expect("start secret talk");
        response.conversation.as_option().expect("conversation").clone()
    }

    async fn accept(&self, user: &TestUser, conversation_id: &str) {
        let _: RespondToRequestResponse = self
            .call(
                "Conversation",
                "RespondToRequest",
                user,
                &RespondToRequestRequest {
                    conversation_id: conversation_id.to_owned(),
                    accept: true,
                    ..Default::default()
                },
            )
            .await
            .expect("accept");
    }

    /// An open secret talk of two friends.
    pub(crate) async fn open_secret(&self) -> (TestUser, TestUser, String) {
        let (a, b) = self.friends("hana", "sora").await;
        let conversation = self.secret(&a, &b).await;
        self.accept(&b, &conversation.id).await;
        (a, b, conversation.id)
    }

    pub(crate) async fn device(&self, user: &TestUser) -> String {
        let response: RegisterDeviceResponse = self
            .call(
                "SecretTalk",
                "RegisterDevice",
                user,
                &RegisterDeviceRequest { signature_key: vec![7; 32], ..Default::default() },
            )
            .await
            .expect("register device");
        response.device.as_option().expect("device").id.clone()
    }

    pub(crate) async fn upload_packages(
        &self,
        user: &TestUser,
        device_id: &str,
        count: usize,
    ) -> Result<Vec<String>, String> {
        self.publish_packages(user, device_id, count, false, Duration::days(90)).await
    }

    async fn publish_packages(
        &self,
        user: &TestUser,
        device_id: &str,
        count: usize,
        replace: bool,
        lasts: Duration,
    ) -> Result<Vec<String>, String> {
        self.call::<_, UploadKeyPackagesResponse>(
            "SecretTalk",
            "UploadKeyPackages",
            user,
            &UploadKeyPackagesRequest {
                device_id: device_id.to_owned(),
                key_packages: (0..count)
                    .map(|index| NewKeyPackage {
                        key_package: vec![index as u8 + 1; 64],
                        expires_at: ts(now() + lasts),
                        ..Default::default()
                    })
                    .collect(),
                replace,
                ..Default::default()
            },
        )
        .await
        .map(|response| response.key_package_ids)
        .map_err(|error| error.reason)
    }

    pub(crate) async fn mls_group(&self, user: &TestUser, conversation_id: &str) -> GetGroupResponse {
        self.call(
            "SecretTalk",
            "GetGroup",
            user,
            &GetGroupRequest { conversation_id: conversation_id.to_owned(), ..Default::default() },
        )
        .await
        .expect("get group")
    }

    pub(crate) async fn claim(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_id: &str,
        target: &str,
    ) -> Result<Vec<ClaimedKeyPackage>, String> {
        self.call::<_, ClaimKeyPackagesResponse>(
            "SecretTalk",
            "ClaimKeyPackages",
            user,
            &ClaimKeyPackagesRequest {
                conversation_id: conversation_id.to_owned(),
                device_id: device_id.to_owned(),
                device_ids: vec![target.to_owned()],
                ..Default::default()
            },
        )
        .await
        .map(|response| response.key_packages)
        .map_err(|error| error.reason)
    }

    /// A commit after which the group has the device that makes it and those it adds.
    pub(crate) async fn mls_commit(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_id: &str,
        epoch: i64,
        welcomed: Vec<Welcomed>,
    ) -> Result<i64, String> {
        let devices: Vec<&str> =
            std::iter::once(device_id).chain(welcomed.iter().map(|added| added.device_id.as_str())).collect();
        self.commit_with(user, commit(conversation_id, device_id, epoch, &devices, welcomed.clone())).await
    }

    pub(crate) async fn commit_with(&self, user: &TestUser, request: CommitRequest) -> Result<i64, String> {
        self.call::<_, CommitResponse>("SecretTalk", "Commit", user, &request)
            .await
            .map(|response| response.epoch)
            .map_err(|error| error.reason)
    }

    pub(crate) async fn send_encrypted(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_id: &str,
        epoch: i64,
        control: bool,
    ) -> Result<Message, String> {
        self.send_encrypted_with(user, conversation_id, device_id, (epoch, control), &[]).await
    }

    async fn send_encrypted_with(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_id: &str,
        (epoch, control): (i64, bool),
        attachments: &[String],
    ) -> Result<Message, String> {
        let ciphertext = saying("", &[0; 16]);
        self.send_ciphertext(user, conversation_id, device_id, (epoch, control), attachments, ciphertext).await
    }

    async fn send_ciphertext(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_id: &str,
        (epoch, control): (i64, bool),
        attachments: &[String],
        ciphertext: Vec<u8>,
    ) -> Result<Message, String> {
        self.call::<_, SendEncryptedResponse>(
            "SecretTalk",
            "SendEncrypted",
            user,
            &SendEncryptedRequest {
                conversation_id: conversation_id.to_owned(),
                client_id: client_id(),
                device_id: device_id.to_owned(),
                epoch,
                ciphertext,
                control,
                attachment_asset_ids: attachments.to_vec(),
                ..Default::default()
            },
        )
        .await
        .map(|response| response.message.as_option().expect("message").clone())
        .map_err(|error| error.reason)
    }

    /// An upload as a secret talk's device makes it: bytes the server cannot read.
    async fn secret_file(&self, owner: &TestUser) -> String {
        self.upload(owner, AssetPurpose::ASSET_PURPOSE_CHAT_SECRET, AssetKind::ASSET_KIND_FILE).await
    }

    /// The uploads of a message as `user` is told where they are.
    async fn addresses(&self, user: &TestUser, message_id: &str) -> Result<Vec<EncryptedAttachment>, String> {
        let request = GetEncryptedAttachmentsRequest { message_id: message_id.to_owned(), ..Default::default() };
        self.call::<_, GetEncryptedAttachmentsResponse>("SecretTalk", "GetEncryptedAttachments", user, &request)
            .await
            .map(|response| response.attachments)
            .map_err(|error| error.reason)
    }

    async fn is_held(&self, asset_id: &str) -> bool {
        tokuly_media::assets::is_attached(&self.app.core, asset_id.parse().unwrap()).await.unwrap()
    }
}

#[tokio::test]
async fn secret_talks_are_off_unless_the_operator_switches_them_on() {
    let ctx = start().await;
    let (a, b) = ctx.friends("hana", "sora").await;
    let request = StartSecretTalkRequest { user_id: b.id.to_string(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "StartSecretTalk", &a, &request).await, "SECRET_TALK_DISABLED");
    let request = RegisterDeviceRequest { signature_key: vec![1; 32], ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "RegisterDevice", &a, &request).await, "SECRET_TALK_DISABLED");
    let capabilities: GetCapabilitiesResponse =
        ctx.call("Conversation", "GetCapabilities", &a, &GetCapabilitiesRequest::default()).await.unwrap();
    assert!(!capabilities.capabilities.as_option().unwrap().secret_talk_enabled);
    let request = StartSecretTalkRequest { user_id: b.id.to_string(), ..Default::default() };
    assert_eq!(ctx.anonymous_reason("SecretTalk", "StartSecretTalk", &request).await, "SIGN_IN_REQUIRED");
}

/// The direct conversation of a pair names their secret talk to each of the two: to who asked for it, to who is asked
/// until they decline, and to both when they are no friends any more.
#[tokio::test]
async fn the_direct_conversation_names_the_secret_talk_beside_it() {
    let ctx = start_with(enabled()).await;
    let (a, b) = ctx.friends("hana", "sora").await;
    let direct = ctx.direct(&a, &b).await.id;
    let named =
        async |viewer: &TestUser| ctx.conversation(viewer, &direct).await.conversation.viewer.secret_talk_id.clone();
    let told = |events: &[Push]| -> Vec<String> {
        events
            .iter()
            .filter_map(|event| match event {
                Push::ConversationUpdated(updated) if updated.conversation.id == direct => {
                    Some(updated.conversation.viewer.secret_talk_id.clone())
                }
                _ => None,
            })
            .collect()
    };
    assert_eq!(named(&a).await, "");

    let (mut a_events, mut b_events) = (ctx.listen(&a).await, ctx.listen(&b).await);
    let secret = ctx.secret(&a, &b).await.id;
    for events in [&mut a_events, &mut b_events] {
        assert_eq!(told(&ctx.events(events).await), std::slice::from_ref(&secret), "their open apps have it at once");
    }
    ctx.accept(&b, &secret).await;
    let unfriend = serde_json::json!({ "userId": b.id });
    let _: serde_json::Value =
        ctx.app.call("tokuly.social.v1.FriendService/RemoveFriend", Some(&a), &unfriend).await.expect("unfriend");
    for viewer in [&a, &b] {
        assert_eq!(named(viewer).await, secret, "it is theirs still");
    }

    // Declined: gone for who declined it. Who asked is not told, and sees what they saw.
    let c = ctx.app.user("ren").await;
    ctx.befriend(&a, &c).await;
    let direct = ctx.direct(&a, &c).await.id;
    let secret = ctx.secret(&a, &c).await.id;
    let mut a_events = ctx.listen(&a).await;
    let decline = RespondToRequestRequest { conversation_id: secret.clone(), accept: false, ..Default::default() };
    let _: RespondToRequestResponse =
        ctx.call("Conversation", "RespondToRequest", &c, &decline).await.expect("decline");
    assert_eq!(ctx.conversation(&c, &direct).await.conversation.viewer.secret_talk_id, "");
    assert_eq!(ctx.conversation(&a, &direct).await.conversation.viewer.secret_talk_id, secret);
    assert!(ctx.events(&mut a_events).await.is_empty(), "declining is silent");
}

#[tokio::test]
async fn a_secret_talk_is_between_friends_and_opens_when_the_other_accepts() {
    let ctx = start_with(enabled()).await;
    let (a, b) = ctx.friends("hana", "sora").await;
    let stranger = ctx.app.user("stranger").await;
    let request = StartSecretTalkRequest { user_id: stranger.id.to_string(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "StartSecretTalk", &a, &request).await, "NOT_FRIENDS");
    let request = StartSecretTalkRequest { user_id: a.id.to_string(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "StartSecretTalk", &a, &request).await, "CANNOT_MESSAGE_SELF");

    let conversation = ctx.secret(&a, &b).await;
    assert_eq!(conversation.kind.as_known(), Some(ConversationKind::CONVERSATION_KIND_SECRET));
    assert_eq!(ctx.secret(&a, &b).await.id, conversation.id, "one secret talk per pair");
    assert_ne!(ctx.direct(&a, &b).await.id, conversation.id, "the direct conversation is another one");
    // The friend has an invitation, listed even without a message, and told.
    let requests = ctx.list(&b, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await;
    assert!(requests.conversations.iter().any(|listed| listed.id == conversation.id));
    assert!(ctx.notification_kinds(&b).await.contains(&"chat.secret".to_owned()));

    let a_device = ctx.device(&a).await;
    assert!(!ctx.mls_group(&a, &conversation.id).await.open);
    assert_eq!(ctx.mls_commit(&a, &conversation.id, &a_device, 0, vec![]).await, Err("REQUEST_PENDING".into()));
    assert_eq!(ctx.send_encrypted(&a, &conversation.id, &a_device, 0, false).await, Err("REQUEST_PENDING".into()));

    let mut a_events = ctx.listen(&a).await;
    ctx.accept(&b, &conversation.id).await;
    let events = ctx.events(&mut a_events).await;
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Push::SecretTalk(changed) if changed.conversation_id == conversation.id))
    );
    assert!(ctx.mls_group(&a, &conversation.id).await.open);
    assert_eq!(ctx.mls_commit(&a, &conversation.id, &a_device, 0, vec![]).await, Ok(1));
}

#[tokio::test]
async fn a_device_belongs_to_one_session_and_goes_with_it() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let first = ctx.device(&a).await;
    // Registering again from the same session replaces the device.
    let replaced = ctx.device(&a).await;
    assert_ne!(first, replaced);
    let laptop = ctx.app.sign_in(a.id).await;
    let laptop_device = ctx.device(&laptop).await;
    let b_device = ctx.device(&b).await;
    let group = ctx.mls_group(&b, &conversation_id).await;
    let mut ids: Vec<&str> = group.devices.iter().map(|device| device.device_id.as_str()).collect();
    ids.sort_unstable();
    let mut expected = vec![replaced.as_str(), laptop_device.as_str(), b_device.as_str()];
    expected.sort_unstable();
    assert_eq!(ids, expected, "the old device left with its replacement");

    // One session cannot act as another session's device, even of the same account.
    assert_eq!(ctx.upload_packages(&laptop, &replaced, 1).await, Err("DEVICE_NOT_FOUND".into()));
    assert_eq!(ctx.upload_packages(&b, &replaced, 1).await, Err("DEVICE_NOT_FOUND".into()));

    // A cap of devices per account.
    let third = ctx.app.sign_in(a.id).await;
    ctx.device(&third).await;
    let fourth = ctx.app.sign_in(a.id).await;
    let request = RegisterDeviceRequest { signature_key: vec![7; 32], ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "RegisterDevice", &fourth, &request).await, "TOO_MANY_DEVICES");

    // Signing out (the session ends) takes the device out at once; the sweep deletes the row.
    sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = $1")
        .bind(laptop.session_id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let group = ctx.mls_group(&b, &conversation_id).await;
    assert!(group.devices.iter().all(|device| device.device_id != laptop_device));
    let mut b_events = ctx.listen(&b).await;
    ctx.chat.sweep_secret_devices().await.unwrap();
    let events = ctx.events(&mut b_events).await;
    assert!(events.is_empty(), "it was in no group yet: {events:?}");
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_mls_devices WHERE id = $1::uuid")
        .bind(&laptop_device)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
    // Signing in again is a new device, which the other side sees to add.
    let again = ctx.app.sign_in(a.id).await;
    let new_device = ctx.device(&again).await;
    assert!(ctx.mls_group(&b, &conversation_id).await.devices.iter().any(|device| device.device_id == new_device));

    // Its owner sees which session each device is; the other person sees none of that.
    let devices: ListDevicesResponse =
        ctx.call("SecretTalk", "ListDevices", &again, &ListDevicesRequest::default()).await.unwrap();
    let own = devices.devices.iter().find(|device| device.id == new_device).expect("listed");
    assert_eq!((own.session_id.as_str(), own.current), (again.session_id.to_string().as_str(), true));
    let devices: ListDevicesResponse =
        ctx.call("SecretTalk", "ListDevices", &b, &ListDevicesRequest::default()).await.unwrap();
    assert_eq!(devices.devices.iter().map(|device| &device.id).collect::<Vec<_>>(), [&b_device]);
}

#[tokio::test]
async fn key_packages_cannot_be_drained() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    // The other side hears of the first ones: only now can it add the device.
    let mut a_events = ctx.listen(&a).await;
    let ids = ctx.upload_packages(&b, &b_device, 3).await.unwrap();
    assert_eq!(ids.len(), 3);
    let events = ctx.events(&mut a_events).await;
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Push::SecretTalk(changed) if changed.conversation_id == conversation_id))
    );
    assert_eq!(ctx.upload_packages(&b, &b_device, 18).await, Err("TOO_MANY_KEY_PACKAGES".into()));

    // Somebody outside the talk gets nothing.
    let outsider = ctx.app.user("outsider").await;
    let outsider_device = ctx.device(&outsider).await;
    ctx.commit_with(&a, commit(&conversation_id, &a_device, 0, &[&a_device, &b_device], vec![])).await.unwrap();
    assert_eq!(
        ctx.claim(&outsider, &conversation_id, &outsider_device, &b_device).await,
        Err("CONVERSATION_NOT_FOUND".into())
    );

    // Claims use packages up, oldest first, but never the last one.
    let mut claimed = Vec::new();
    for _ in 0..5 {
        let packages = ctx.claim(&a, &conversation_id, &a_device, &b_device).await.unwrap();
        assert_eq!(packages.len(), 1);
        claimed.push(packages[0].key_package_id.clone());
    }
    assert_eq!(claimed, vec![ids[0].clone(), ids[1].clone(), ids[2].clone(), ids[2].clone(), ids[2].clone()]);
    assert_eq!(ctx.upload_packages(&b, &b_device, 0).await.unwrap(), vec![ids[2].clone()]);
    // A device cannot claim its own, nor one outside the group.
    assert_eq!(ctx.claim(&a, &conversation_id, &a_device, &a_device).await, Err("GROUP_CHANGED".into()));
    assert_eq!(ctx.claim(&a, &conversation_id, &a_device, &outsider_device).await, Err("GROUP_CHANGED".into()));
    // And claims are limited per hour.
    let mut refused = None;
    for _ in 0..40 {
        if let Err(reason) = ctx.claim(&a, &conversation_id, &a_device, &b_device).await {
            refused = Some(reason);
            break;
        }
    }
    assert_eq!(refused.as_deref(), Some("RATE_LIMITED"));
}

impl Ctx {
    /// Time goes by for the KeyPackages of a device: these have expired.
    async fn expire(&self, key_package_ids: &[String]) {
        sqlx::query("UPDATE chat_mls_key_packages SET expires_at = now() WHERE id = ANY($1::uuid[])")
            .bind(key_package_ids)
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    async fn addable(&self, user: &TestUser, conversation_id: &str, device_id: &str) -> bool {
        let group = self.mls_group(user, conversation_id).await;
        group.devices.iter().find(|device| device.device_id == device_id).expect("listed").addable
    }
}

#[tokio::test]
async fn an_expired_key_package_is_never_handed_out_the_last_one_included() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    assert!(!ctx.addable(&a, &conversation_id, &b_device).await);
    let ids = ctx.upload_packages(&b, &b_device, 3).await.unwrap();
    assert!(ctx.addable(&a, &conversation_id, &b_device).await);

    // Of the two left, one is the last: it is not used up.
    ctx.expire(&ids[..1]).await;
    for expected in [&ids[1], &ids[2], &ids[2]] {
        let claimed = ctx.claim(&a, &conversation_id, &a_device, &b_device).await.unwrap();
        assert_eq!(&claimed[0].key_package_id, expected);
    }
    ctx.expire(&ids).await;
    assert_eq!(ctx.claim(&a, &conversation_id, &a_device, &b_device).await.unwrap(), vec![]);
    assert!(!ctx.addable(&a, &conversation_id, &b_device).await);

    // The device is back: the expired ones are gone, and the others hear that it can be added.
    assert_eq!(ctx.upload_packages(&b, &b_device, 0).await.unwrap(), Vec::<String>::new());
    let mut a_events = ctx.listen(&a).await;
    assert_eq!(ctx.upload_packages(&b, &b_device, 20).await.unwrap().len(), 20);
    assert!(ctx.events(&mut a_events).await.iter().any(|event| matches!(event, Push::SecretTalk(_))));
    assert!(ctx.addable(&a, &conversation_id, &b_device).await);

    // One that is over already is not taken.
    let refused = ctx.publish_packages(&b, &b_device, 1, true, Duration::seconds(-1)).await;
    assert_eq!(refused, Err("KEY_PACKAGE_INVALID".into()));
    let request = UploadKeyPackagesRequest {
        device_id: b_device.clone(),
        key_packages: vec![NewKeyPackage { key_package: vec![1; 64], ..Default::default() }],
        ..Default::default()
    };
    assert_eq!(ctx.reason("SecretTalk", "UploadKeyPackages", &b, &request).await, "KEY_PACKAGE_INVALID");
}

#[tokio::test]
async fn a_device_replaces_its_key_packages_in_one_step() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    let old = ctx.upload_packages(&b, &b_device, 20).await.unwrap();
    // Too many are refused, and nothing is lost by that.
    let refused = ctx.publish_packages(&b, &b_device, 21, true, Duration::days(90)).await;
    assert_eq!(refused, Err("TOO_MANY_KEY_PACKAGES".into()));
    assert_eq!(ctx.upload_packages(&b, &b_device, 0).await.unwrap(), old);

    let new = ctx.publish_packages(&b, &b_device, 20, true, Duration::days(90)).await.unwrap();
    assert_eq!(new.len(), 20);
    assert!(new.iter().all(|id| !old.contains(id)));
    let claimed = ctx.claim(&a, &conversation_id, &a_device, &b_device).await.unwrap();
    assert_eq!(claimed[0].key_package_id, new[0]);
    // Nobody replaces another device's.
    let refused = ctx.publish_packages(&a, &b_device, 1, true, Duration::days(90)).await;
    assert_eq!(refused, Err("DEVICE_NOT_FOUND".into()));
}

impl Ctx {
    pub(crate) async fn device_keys(
        &self,
        user: &TestUser,
        conversation_id: &str,
        device_ids: &[&str],
    ) -> Result<Vec<(String, String)>, String> {
        let request = ListDeviceKeysRequest {
            conversation_id: conversation_id.to_owned(),
            device_ids: device_ids.iter().map(ToString::to_string).collect(),
            ..Default::default()
        };
        let mut keys: Vec<(String, String)> = self
            .call::<_, ListDeviceKeysResponse>("SecretTalk", "ListDeviceKeys", user, &request)
            .await
            .map_err(|error| error.reason)?
            .keys
            .into_iter()
            .inspect(|key| assert_eq!(key.signature_key, vec![7; 32]))
            .map(|key| (key.device_id, key.user_id))
            .collect();
        keys.sort_unstable();
        Ok(keys)
    }
}

#[tokio::test]
async fn whose_a_device_was_is_known_after_it_is_gone_to_the_two_people_only() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    let outsider = ctx.app.user("outsider").await;
    let outsider_device = ctx.device(&outsider).await;
    let key_package_id = ctx.upload_packages(&b, &b_device, 1).await.unwrap()[0].clone();
    ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![added(&b_device, &key_package_id)]).await.unwrap();
    sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = ANY($1)")
        .bind([b.session_id, outsider.session_id])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.sweep_secret_devices().await.unwrap();
    assert_eq!(ctx.mls_group(&a, &conversation_id).await.devices.len(), 1);

    let mut expected = vec![(a_device.clone(), a.id.to_string()), (b_device.clone(), b.id.to_string())];
    expected.sort_unstable();
    // Somebody else's device is not named: neither of the two may pass for them.
    let asked = [a_device.as_str(), b_device.as_str(), outsider_device.as_str()];
    assert_eq!(ctx.device_keys(&a, &conversation_id, &asked).await, Ok(expected));
    let other = ctx.app.user("other").await;
    assert_eq!(ctx.device_keys(&other, &conversation_id, &asked).await, Err("CONVERSATION_NOT_FOUND".into()));

    // A device no commit names leaves no key behind.
    let query = "SELECT user_id FROM chat_mls_device_keys WHERE user_id = ANY($1) ORDER BY created_at";
    let kept: Vec<Uuid> =
        sqlx::query_scalar(query).bind([a.id, b.id, outsider.id]).fetch_all(&ctx.app.core.db).await.unwrap();
    assert_eq!(kept, [a.id, b.id]);
}

#[tokio::test]
async fn commits_are_accepted_one_epoch_at_a_time() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    let key_package_id = ctx.upload_packages(&b, &b_device, 1).await.unwrap()[0].clone();

    // Two devices commit in the same epoch at the same moment: one wins.
    let laptop = ctx.app.sign_in(a.id).await;
    let laptop_device = ctx.device(&laptop).await;
    let (first, second) = tokio::join!(
        ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![added(&b_device, &key_package_id)]),
        ctx.mls_commit(&laptop, &conversation_id, &laptop_device, 0, vec![]),
    );
    let mut outcomes = [first.clone(), second.clone()];
    outcomes.sort();
    assert_eq!(outcomes, [Ok(1), Err("STALE_EPOCH".into())]);
    // A stale commit is refused afterwards too.
    assert_eq!(ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![]).await, Err("STALE_EPOCH".into()));
    assert_eq!(ctx.mls_group(&b, &conversation_id).await.epoch, 1);

    let commits: ListCommitsResponse = ctx
        .call(
            "SecretTalk",
            "ListCommits",
            &b,
            &ListCommitsRequest { conversation_id: conversation_id.clone(), from_epoch: 0, ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(commits.commits.len(), 1);
    assert_eq!(commits.commits[0].epoch, 0);

    // The welcome waits for its device, and only that session sees it.
    let request = ListWelcomesRequest { device_id: b_device.clone(), ..Default::default() };
    let welcomes: ListWelcomesResponse = ctx.call("SecretTalk", "ListWelcomes", &b, &request).await.unwrap();
    if first.is_ok() {
        assert_eq!(welcomes.welcomes.len(), 1);
        assert_eq!(welcomes.welcomes[0].epoch, 1);
        assert_eq!(welcomes.welcomes[0].key_package_id, key_package_id);
    } else {
        assert!(welcomes.welcomes.is_empty(), "the losing commit's welcome was not stored");
    }
    assert_eq!(ctx.reason("SecretTalk", "ListWelcomes", &a, &request).await, "DEVICE_NOT_FOUND");
    let request = DeleteWelcomeRequest {
        device_id: b_device.clone(),
        conversation_id: conversation_id.clone(),
        ..Default::default()
    };
    let _: DeleteWelcomeResponse = ctx.call("SecretTalk", "DeleteWelcome", &b, &request).await.unwrap();
    let request = ListWelcomesRequest { device_id: b_device.clone(), ..Default::default() };
    let welcomes: ListWelcomesResponse = ctx.call("SecretTalk", "ListWelcomes", &b, &request).await.unwrap();
    assert!(welcomes.welcomes.is_empty());
}

#[tokio::test]
async fn encrypted_messages_are_ciphertext_in_the_current_epoch_only() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![]).await.unwrap();

    assert_eq!(ctx.send_encrypted(&a, &conversation_id, &a_device, 0, false).await, Err("STALE_EPOCH".into()));
    let mut b_events = ctx.listen(&b).await;
    let message = ctx.send_encrypted(&a, &conversation_id, &a_device, 1, false).await.unwrap();
    assert_eq!(message.kind.as_known(), Some(MessageKind::MESSAGE_KIND_ENCRYPTED));
    let encrypted = message.encrypted.as_option().expect("encrypted");
    assert_eq!(encrypted.ciphertext, saying("", &[0; 16]));
    assert_eq!(encrypted.epoch, 1);
    assert_eq!(encrypted.device_id, a_device);
    assert!(message.text.is_empty());
    let events = ctx.events(&mut b_events).await;
    assert_eq!(created_messages(&events).len(), 1);
    // The notification says nothing of what it holds.
    let notifications = ctx.notifications(&b).await;
    let notified = notifications.iter().find(|notification| notification.kind == "chat.message").expect("notified");
    assert!(notified.body.ja.contains("🔒"), "{:?}", notified.body);
    assert_eq!(ctx.unread(&b).await.badge, 1);

    // An edit or a reaction is no new message to anyone.
    ctx.send_encrypted(&a, &conversation_id, &a_device, 1, true).await.unwrap();
    assert_eq!(ctx.unread(&b).await.badge, 1);

    // Nothing in plain text, and none of what needs the server to read along.
    let plain = SendMessageRequest {
        conversation_id: conversation_id.clone(),
        client_id: client_id(),
        text: "hello".into(),
        ..Default::default()
    };
    assert_eq!(ctx.send(&a, &plain).await.unwrap_err().reason, "NOT_IN_SECRET_TALK");
    let reaction = AddReactionRequest { message_id: message.id.clone(), emoji: "👍".into(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "AddReaction", &b, &reaction).await, "NOT_IN_SECRET_TALK");
    let search =
        SearchMessagesRequest { conversation_id: conversation_id.clone(), query: "hello".into(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "SearchMessages", &b, &search).await, "NOT_IN_SECRET_TALK");
    let forward = ForwardMessagesRequest {
        message_ids: vec![message.id.clone()],
        conversation_ids: vec![ctx.direct(&b, &a).await.id],
        client_id: client_id(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Message", "ForwardMessages", &b, &forward).await, "NOT_IN_SECRET_TALK");

    // Unsending drops the ciphertext.
    let request = DeleteMessageRequest { message_id: message.id.clone(), ..Default::default() };
    let deleted: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &a, &request).await.unwrap();
    let tombstone = deleted.message.as_option().unwrap();
    assert!(tombstone.deleted);
    assert!(tombstone.encrypted.as_option().is_none());
}

impl Ctx {
    pub(crate) async fn report_epoch(&self, user: &TestUser, conversation_id: &str, device_id: &str, epoch: i64) {
        let _: ReportEpochResponse = self
            .call(
                "SecretTalk",
                "ReportEpoch",
                user,
                &ReportEpochRequest {
                    conversation_id: conversation_id.to_owned(),
                    device_id: device_id.to_owned(),
                    epoch,
                    ..Default::default()
                },
            )
            .await
            .expect("report epoch");
    }

    /// The epochs whose commits the server still has.
    pub(crate) async fn kept_commits(&self, conversation_id: &str) -> Vec<i64> {
        sqlx::query_scalar("SELECT epoch FROM chat_mls_commits WHERE conversation_id = $1::uuid ORDER BY epoch")
            .bind(conversation_id)
            .fetch_all(&self.app.core.db)
            .await
            .unwrap()
    }
}

#[tokio::test]
async fn a_commit_is_kept_until_every_signed_in_device_is_past_it() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    let key_package_id = ctx.upload_packages(&b, &b_device, 1).await.unwrap()[0].clone();
    let welcome = added(&b_device, &key_package_id);
    ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![welcome]).await.unwrap();
    for epoch in 1..5 {
        ctx.mls_commit(&a, &conversation_id, &a_device, epoch, vec![]).await.unwrap();
    }
    assert_eq!(ctx.kept_commits(&conversation_id).await, [0, 1, 2, 3, 4], "nobody said where they are");
    ctx.report_epoch(&a, &conversation_id, &a_device, 5).await;
    assert_eq!(
        ctx.kept_commits(&conversation_id).await,
        [0, 1, 2, 3, 4],
        "the commit that added a device names the devices it finds when it joins"
    );
    ctx.report_epoch(&b, &conversation_id, &b_device, 3).await;
    assert_eq!(ctx.kept_commits(&conversation_id).await, [3, 4]);
    // More than the group's epoch is not believed, and the newest commit stays.
    ctx.report_epoch(&b, &conversation_id, &b_device, 1000).await;
    assert_eq!(ctx.kept_commits(&conversation_id).await, [4]);

    // Only the device itself says where it is.
    let request = ReportEpochRequest {
        conversation_id: conversation_id.clone(),
        device_id: b_device.clone(),
        epoch: 5,
        ..Default::default()
    };
    assert_eq!(ctx.reason("SecretTalk", "ReportEpoch", &a, &request).await, "DEVICE_NOT_FOUND");
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("SecretTalk", "ReportEpoch", &outsider, &request).await, "CONVERSATION_NOT_FOUND");

    // A device that is behind holds the commits as long as it is signed in.
    for epoch in 5..8 {
        ctx.mls_commit(&a, &conversation_id, &a_device, epoch, vec![]).await.unwrap();
    }
    ctx.report_epoch(&a, &conversation_id, &a_device, 8).await;
    assert_eq!(ctx.kept_commits(&conversation_id).await, [5, 6, 7]);
    sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = $1")
        .bind(b.session_id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let mut a_events = ctx.listen(&a).await;
    ctx.chat.sweep_secret_devices().await.unwrap();
    assert_eq!(ctx.kept_commits(&conversation_id).await, [7]);
    // The others are told, to take it out of the group.
    let events = ctx.events(&mut a_events).await;
    assert!(events.iter().any(|event| matches!(event, Push::SecretTalk(_))));
}

#[tokio::test]
async fn devices_that_wait_are_told_when_the_last_one_with_the_keys_signed_out() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    let b_device = ctx.device(&b).await;
    let key_package_id = ctx.upload_packages(&b, &b_device, 1).await.unwrap()[0].clone();
    ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![added(&b_device, &key_package_id)]).await.unwrap();
    ctx.report_epoch(&a, &conversation_id, &a_device, 1).await;

    let (a_again, b_again) = (ctx.app.sign_in(a.id).await, ctx.app.sign_in(b.id).await);
    let mut fresh = vec![ctx.device(&a_again).await, ctx.device(&b_again).await];
    fresh.sort_unstable();
    let (mut a_events, mut b_events) = (ctx.listen(&a_again).await, ctx.listen(&b_again).await);
    sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = ANY($1)")
        .bind([a.session_id, b.session_id])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.end_secret_devices().await.unwrap();
    for events in [&mut a_events, &mut b_events] {
        let events = ctx.events(events).await;
        assert!(events.iter().any(|event| matches!(event, Push::SecretTalk(_))), "{events:?}");
    }
    let group = ctx.mls_group(&a_again, &conversation_id).await;
    let mut left: Vec<_> = group.devices.into_iter().map(|device| device.device_id).collect();
    left.sort_unstable();
    assert_eq!(left, fresh);
}

#[tokio::test]
async fn a_talks_commits_stay_under_the_ceiling_whatever_a_device_sends() {
    let ctx = start_with(enabled()).await;
    let (a, _b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    for epoch in 0..20 {
        let request = CommitRequest {
            conversation_id: conversation_id.clone(),
            device_id: a_device.clone(),
            epoch,
            commit: vec![1; 262_144],
            device_ids: vec![a_device.clone()],
            ..Default::default()
        };
        let _: CommitResponse = ctx.call("SecretTalk", "Commit", &a, &request).await.unwrap();
    }
    // 4 MiB are sixteen of the largest commits: the oldest went, the newest are there.
    assert_eq!(ctx.kept_commits(&conversation_id).await, (4..20).collect::<Vec<i64>>());
}

#[tokio::test]
async fn a_message_that_commits_to_nothing_is_refused() {
    let ctx = start_with(enabled()).await;
    let (a, _b, conversation_id) = ctx.open_secret().await;
    let device = ctx.device(&a).await;
    ctx.mls_commit(&a, &conversation_id, &device, 0, vec![]).await.unwrap();
    let tag = commitment("", &[0; 16]);
    let of = |component: [u8; 2]| [&[35], &component[..], &tag[3..]].concat();
    let mut proposal = saying("", &[0; 16]);
    proposal[14] = 2;
    for (what, ciphertext) in [
        ("no MLS message", b"opaque ciphertext".to_vec()),
        ("nothing beside it", private_message(&[])),
        ("a tag and nothing that says so", private_message(&tag[4..])),
        ("MIMI's component", private_message(&of([0, 0x20]))),
        ("a short tag", private_message(&[&[34, 0x80, 0x20, 31], &tag[5..]].concat())),
        ("something after it", private_message(&[&tag[..], &[0]].concat())),
        ("no application data", proposal),
        ("more than one message", [saying("", &[0; 16]), vec![0]].concat()),
    ] {
        for control in [false, true] {
            let sent = ctx.send_ciphertext(&a, &conversation_id, &device, (1, control), &[], ciphertext.clone()).await;
            assert_eq!(sent.err().as_deref(), Some("COMMITMENT_REQUIRED"), "{what}");
        }
    }
    ctx.send_encrypted(&a, &conversation_id, &device, 1, false).await.unwrap();
}

#[tokio::test]
async fn a_device_can_ask_what_was_unsent_since_it_last_looked() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![]).await.unwrap();
    let mut sent = Vec::new();
    for _ in 0..5 {
        sent.push(ctx.send_encrypted(&a, &conversation_id, &a_device, 1, false).await.unwrap().id);
    }
    let since =
        |after: i64| ListUnsentRequest { conversation_id: conversation_id.clone(), after, ..Default::default() };
    let none: ListUnsentResponse = ctx.call("SecretTalk", "ListUnsent", &b, &since(0)).await.unwrap();
    assert!(none.message_ids.is_empty() && none.last == 0 && !none.has_more);

    // The order is the one of unsending, not of the messages; unsending twice counts once.
    for message_id in [&sent[3], &sent[0], &sent[3]] {
        let request = DeleteMessageRequest { message_id: message_id.clone(), ..Default::default() };
        let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &a, &request).await.unwrap();
    }
    let first: ListUnsentResponse = ctx.call("SecretTalk", "ListUnsent", &b, &since(0)).await.unwrap();
    assert_eq!(first.message_ids, [sent[3].clone(), sent[0].clone()]);

    // Several at the same moment: none is missed by a device that goes on from the last answer.
    let request = |id: &String| DeleteMessageRequest { message_id: id.clone(), ..Default::default() };
    let (one, two, three) = (request(&sent[1]), request(&sent[2]), request(&sent[4]));
    let (one, two, three) = tokio::join!(
        ctx.call::<_, DeleteMessageResponse>("Message", "DeleteMessage", &a, &one),
        ctx.call::<_, DeleteMessageResponse>("Message", "DeleteMessage", &a, &two),
        ctx.call::<_, DeleteMessageResponse>("Message", "DeleteMessage", &a, &three),
    );
    assert!(one.is_ok() && two.is_ok() && three.is_ok());
    let next: ListUnsentResponse = ctx.call("SecretTalk", "ListUnsent", &b, &since(first.last)).await.unwrap();
    let mut ids = next.message_ids.clone();
    ids.sort_unstable();
    let mut expected = vec![sent[1].clone(), sent[2].clone(), sent[4].clone()];
    expected.sort_unstable();
    assert_eq!(ids, expected);
    let end: ListUnsentResponse = ctx.call("SecretTalk", "ListUnsent", &b, &since(next.last)).await.unwrap();
    assert!(end.message_ids.is_empty());
    assert_eq!(end.last, next.last);

    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.reason("SecretTalk", "ListUnsent", &outsider, &since(0)).await, "CONVERSATION_NOT_FOUND");
    let direct = ctx.direct(&a, &b).await;
    let request = ListUnsentRequest { conversation_id: direct.id, ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "ListUnsent", &a, &request).await, "NOT_A_SECRET_TALK");
}

#[tokio::test]
async fn a_block_makes_the_secret_talk_read_only() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let a_device = ctx.device(&a).await;
    ctx.block(&b, &a).await;
    assert_eq!(ctx.mls_commit(&a, &conversation_id, &a_device, 0, vec![]).await, Err("CONVERSATION_READ_ONLY".into()));
    assert_eq!(
        ctx.send_encrypted(&a, &conversation_id, &a_device, 0, false).await,
        Err("CONVERSATION_READ_ONLY".into())
    );
    // A new one cannot be started either.
    let request = StartSecretTalkRequest { user_id: b.id.to_string(), ..Default::default() };
    assert_eq!(ctx.reason("SecretTalk", "StartSecretTalk", &a, &request).await, "USER_NOT_FOUND");
}

fn ids(attachments: &[EncryptedAttachment]) -> Vec<&str> {
    attachments.iter().map(|attachment| attachment.asset_id.as_str()).collect()
}

#[tokio::test]
async fn only_the_two_people_are_told_where_an_encrypted_upload_is() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let stranger = ctx.app.user("stranger").await;
    let device = ctx.device(&a).await;
    ctx.mls_commit(&a, &conversation_id, &device, 0, vec![]).await.unwrap();
    let files = [ctx.secret_file(&a).await, ctx.secret_file(&a).await];
    let mut b_events = ctx.listen(&b).await;
    let message = ctx.send_encrypted_with(&a, &conversation_id, &device, (1, false), &files).await.unwrap();

    for person in [&a, &b] {
        let found = ctx.addresses(person, &message.id).await.unwrap();
        assert_eq!(ids(&found), files, "in the order they were sent in");
        assert!(found.iter().all(|file| file.url.contains("X-Amz-Signature") && file.size_bytes > 0));
    }
    assert_eq!(ctx.addresses(&stranger, &message.id).await, Err("MESSAGE_NOT_FOUND".into()));
    let request = GetEncryptedAttachmentsRequest { message_id: message.id.clone(), ..Default::default() };
    assert_eq!(ctx.anonymous_reason("SecretTalk", "GetEncryptedAttachments", &request).await, "SIGN_IN_REQUIRED");

    // Nobody finds them by another way: not in the message, what is pushed of it, or the media of the talk.
    assert!(message.attachments.is_empty());
    let events = ctx.events(&mut b_events).await;
    let pushed = created_messages(&events);
    assert!(pushed.len() == 1 && pushed[0].attachments.is_empty());
    let request = ListSharedMediaRequest { conversation_id: conversation_id.clone(), ..Default::default() };
    let media: ListSharedMediaResponse = ctx.call("Message", "ListSharedMedia", &b, &request).await.unwrap();
    assert!(media.items.is_empty());

    // A message of an ordinary conversation is none of a secret talk's.
    let direct = ctx.direct(&a, &b).await;
    let plain = ctx.text(&a, &direct.id, "やっほー").await;
    assert_eq!(ctx.addresses(&b, &plain.id).await, Err("NOT_A_SECRET_TALK".into()));

    // A block makes the talk read-only, as it does a direct conversation: what was sent stays, nothing is added.
    ctx.block(&b, &a).await;
    assert_eq!(ids(&ctx.addresses(&a, &message.id).await.unwrap()), files);
    let file = ctx.secret_file(&a).await;
    assert_eq!(
        ctx.send_encrypted_with(&a, &conversation_id, &device, (1, false), std::slice::from_ref(&file)).await.err(),
        Some("CONVERSATION_READ_ONLY".into())
    );
    assert!(!ctx.is_held(&file).await);
}

#[tokio::test]
async fn a_secret_message_takes_only_its_senders_encrypted_uploads() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let device = ctx.device(&a).await;
    let send = async |files: &[String], control: bool| {
        ctx.send_encrypted_with(&a, &conversation_id, &device, (0, control), files).await.err()
    };
    let readable =
        [ctx.photo(&a).await, ctx.upload(&a, AssetPurpose::ASSET_PURPOSE_CHAT_FILE, AssetKind::ASSET_KIND_FILE).await];
    for file in readable {
        assert_eq!(send(&[file], false).await, Some("ASSET_WRONG_PURPOSE".into()), "nothing the server can read");
    }
    assert_eq!(send(&[ctx.secret_file(&b).await], false).await, Some("ASSET_NOT_FOUND".into()));
    assert_eq!(send(&[ctx.secret_file(&a).await], true).await, Some("ATTACHMENTS_NOT_ALLOWED".into()));
    let mut many = Vec::new();
    for _ in 0..11 {
        many.push(ctx.secret_file(&a).await);
    }
    assert_eq!(send(&many, false).await, Some("TOO_MANY_ATTACHMENTS".into()));

    // And an encrypted upload goes nowhere else.
    let direct = ctx.direct(&a, &b).await;
    let elsewhere = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        attachment_asset_ids: many[..1].to_vec(),
        ..Default::default()
    };
    let refused = ctx.send(&a, &elsewhere).await.unwrap_err();
    assert_eq!(refused.reason, "ASSET_WRONG_PURPOSE");

    // A send that failed for the epoch keeps the upload free for the next try.
    ctx.mls_commit(&a, &conversation_id, &device, 0, vec![]).await.unwrap();
    assert_eq!(send(&many[..1], false).await, Some("STALE_EPOCH".into()));
    assert!(!ctx.is_held(&many[0]).await);
    ctx.send_encrypted_with(&a, &conversation_id, &device, (1, false), &many[..1]).await.unwrap();
    assert!(ctx.is_held(&many[0]).await);

    let capabilities: GetCapabilitiesResponse =
        ctx.call("Conversation", "GetCapabilities", &a, &GetCapabilitiesRequest::default()).await.unwrap();
    assert_eq!(capabilities.capabilities.max_secret_attachment_bytes, 1024 * 1024 * 1024);
}

#[tokio::test]
async fn encrypted_uploads_go_with_the_message_and_with_the_talk() {
    let ctx = start_with(enabled()).await;
    let (a, b, conversation_id) = ctx.open_secret().await;
    let device = ctx.device(&a).await;
    ctx.mls_commit(&a, &conversation_id, &device, 0, vec![]).await.unwrap();
    let (unsent, kept) = (ctx.secret_file(&a).await, ctx.secret_file(&a).await);
    let first = ctx
        .send_encrypted_with(&a, &conversation_id, &device, (1, false), std::slice::from_ref(&unsent))
        .await
        .unwrap();
    ctx.send_encrypted_with(&a, &conversation_id, &device, (1, false), std::slice::from_ref(&kept)).await.unwrap();

    let request = DeleteMessageRequest { message_id: first.id.clone(), ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &a, &request).await.unwrap();
    assert!(!ctx.is_held(&unsent).await, "media's sweep deletes what nothing holds");
    for person in [&a, &b] {
        assert_eq!(ctx.addresses(person, &first.id).await, Err("MESSAGE_NOT_FOUND".into()));
    }

    // One account erased: the other person still reads the talk. Both: nothing is left.
    for (user, held) in [(&a, true), (&b, false)] {
        sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let erased = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: "identity.user.deleted".into(),
            actor_id: None,
            occurred_at: now(),
            data: serde_json::json!({ "user_id": user.id }),
        };
        ctx.chat.handle_event(&erased).await.unwrap();
        assert_eq!(ctx.is_held(&kept).await, held);
    }
}
