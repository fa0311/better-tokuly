//! End-to-end encryption: the device key directory, the opt-in flag of
//! direct conversations and the opaque message envelopes.
//!
//! The crypto itself lives in the clients; these tests cover what the
//! server stores and enforces: bundle shape and signature checks, the
//! atomic one-time prekey consume, who may enable encryption, and that an
//! encrypted conversation takes only envelopes — never plaintext.
use ed25519_dalek::{Signer, SigningKey};
use tokuly_proto::chat::*;

use crate::common::{self, Ctx};

/// A device's public key material, built the way a client would: the
/// signed prekey signature really verifies, so the upload is accepted.
struct Bundle {
    device_id: String,
    identity_key: Vec<u8>,
    identity_sign_key: Vec<u8>,
    registration_id: u32,
    signed_prekey_id: u32,
    signed_prekey_key: Vec<u8>,
    signed_prekey_signature: Vec<u8>,
    one_time_prekeys: Vec<E2eeOneTimePrekey>,
}

fn bundle(device_id: &str, seed: u8, one_time_ids: &[u32]) -> Bundle {
    let signing = SigningKey::from_bytes(&[seed; 32]);
    let signed_prekey_key = vec![seed ^ 0x5a; 32];
    Bundle {
        device_id: device_id.to_owned(),
        // The agreement keys' contents are opaque to the server; any 32
        // bytes stand in for an X25519 public key.
        identity_key: vec![seed; 32],
        identity_sign_key: signing.verifying_key().to_bytes().to_vec(),
        registration_id: 7,
        signed_prekey_id: 42,
        signed_prekey_signature: signing.sign(&signed_prekey_key).to_bytes().to_vec(),
        signed_prekey_key,
        one_time_prekeys: one_time_ids
            .iter()
            .map(|id| E2eeOneTimePrekey { id: *id, key: vec![seed ^ (*id as u8); 32], ..Default::default() })
            .collect(),
    }
}

impl Bundle {
    fn request(&self) -> UploadKeyBundleRequest {
        UploadKeyBundleRequest {
            device_id: self.device_id.clone(),
            identity_key: self.identity_key.clone(),
            identity_sign_key: self.identity_sign_key.clone(),
            registration_id: self.registration_id,
            signed_prekey_id: self.signed_prekey_id,
            signed_prekey_key: self.signed_prekey_key.clone(),
            signed_prekey_signature: self.signed_prekey_signature.clone(),
            one_time_prekeys: self.one_time_prekeys.clone(),
            ..Default::default()
        }
    }
}

/// An envelope as a client would build it: opaque copies, one per device.
fn envelope(sender_device: &str, copies: &[(&str, E2eeMessageType)]) -> E2eeEnvelope {
    E2eeEnvelope {
        version: 1,
        sender_device_id: sender_device.to_owned(),
        ciphertexts: copies
            .iter()
            .map(|(device_id, message_type)| E2eeCiphertext {
                device_id: (*device_id).to_owned(),
                message_type: (*message_type).into(),
                ciphertext: vec![0xAB; 48],
                ..Default::default()
            })
            .collect(),
        ..Default::default()
    }
}

async fn upload(ctx: &Ctx, user: &tokuly_testkit::TestUser, bundle: &Bundle) -> UploadKeyBundleResponse {
    ctx.call("E2ee", "UploadKeyBundle", user, &bundle.request()).await.expect("upload key bundle")
}

async fn bundles(ctx: &Ctx, user: &tokuly_testkit::TestUser, target: uuid::Uuid) -> Vec<E2eeDeviceBundle> {
    let response: GetKeyBundleResponse = ctx
        .call("E2ee", "GetKeyBundle", user, &GetKeyBundleRequest { user_id: target.to_string(), ..Default::default() })
        .await
        .expect("get key bundle");
    response.devices
}

async fn enable(ctx: &Ctx, user: &tokuly_testkit::TestUser, conversation_id: &str) -> Result<EnableRoomE2eeResponse, tokuly_testkit::RpcError> {
    ctx.call(
        "E2ee",
        "EnableRoomE2ee",
        user,
        &EnableRoomE2eeRequest { conversation_id: conversation_id.to_owned(), ..Default::default() },
    )
    .await
}

#[tokio::test]
async fn bundle_upload_and_consumption() {
    let ctx = common::start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);

    // Three one-time prekeys uploaded at once.
    let response = upload(&ctx, &alice, &bundle("alice-laptop", 1, &[11, 12, 13])).await;
    assert_eq!(response.one_time_prekeys_stored, 3);

    // Every fetch consumes exactly one, lowest id first; any signed-in user
    // may read the public directory.
    for expected in [Some(11), Some(12), Some(13), None] {
        let devices = bundles(&ctx, &bob, alice.id).await;
        assert_eq!(devices.len(), 1);
        let device = &devices[0];
        assert_eq!(device.device_id, "alice-laptop");
        assert_eq!(device.identity_key, vec![1; 32]);
        assert_eq!(device.signed_prekey_id, 42);
        match (expected, device.one_time_prekey.as_option()) {
            (Some(id), Some(prekey)) => assert_eq!(prekey.id, id),
            (None, None) => {}
            (expected, got) => panic!("expected one-time prekey {expected:?}, got {got:?}"),
        }
    }

    // The count the owner sees matches what is left.
    let counts: GetPreKeyCountResponse = ctx
        .call("E2ee", "GetPreKeyCount", &alice, &GetPreKeyCountRequest::default())
        .await
        .expect("pre-key count");
    assert_eq!(counts.devices.len(), 1);
    assert_eq!(counts.devices[0].device_id, "alice-laptop");
    assert_eq!(counts.devices[0].remaining, 0);

    // Bob's own directory is empty: counts are per caller.
    let counts: GetPreKeyCountResponse = ctx
        .call("E2ee", "GetPreKeyCount", &bob, &GetPreKeyCountRequest::default())
        .await
        .expect("pre-key count");
    assert!(counts.devices.is_empty());
}

#[tokio::test]
async fn bundle_rejects_bad_key_material() {
    let ctx = common::start().await;
    let alice = ctx.app.user("alice").await;

    // A signature that does not verify against the identity signing key.
    let mut bad = bundle("alice-phone", 2, &[]);
    bad.signed_prekey_signature = vec![0; 64];
    let reason = ctx.reason("E2ee", "UploadKeyBundle", &alice, &bad.request()).await;
    assert_eq!(reason, "KEY_MATERIAL_INVALID");

    // A key of the wrong length.
    let mut short = bundle("alice-phone", 2, &[]);
    short.identity_key = vec![1; 31];
    let reason = ctx.reason("E2ee", "UploadKeyBundle", &alice, &short.request()).await;
    assert_eq!(reason, "KEY_MATERIAL_INVALID");

    // Re-uploading the same device replaces its bundle; one-time prekeys it
    // already holds stay valid (a bundle fetched earlier may still name
    // them), and ids it sends again are refreshed, not duplicated.
    upload(&ctx, &alice, &bundle("alice-phone", 2, &[21])).await;
    let response = upload(&ctx, &alice, &bundle("alice-phone", 3, &[21, 22])).await;
    assert_eq!(response.one_time_prekeys_stored, 2);
    let devices = bundles(&ctx, &alice, alice.id).await;
    assert_eq!(devices.len(), 1);
    assert_eq!(devices[0].identity_key, vec![3; 32]);
}

#[tokio::test]
async fn enable_room_e2ee_guards() {
    let ctx = common::start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    ctx.befriend(&alice, &bob).await;
    let conversation = ctx.direct(&alice, &bob).await;

    // Both sides need a published bundle first.
    upload(&ctx, &alice, &bundle("alice-laptop", 1, &[])).await;
    let error = enable(&ctx, &alice, &conversation.id).await.expect_err("one-sided enable must fail");
    assert_eq!(error.reason, "E2EE_KEYS_MISSING");

    upload(&ctx, &bob, &bundle("bob-phone", 2, &[])).await;
    let response = enable(&ctx, &alice, &conversation.id).await.expect("enable");
    assert!(response.conversation.as_option().expect("conversation").e2ee_enabled);

    // It stays on, and both members see the flag.
    let response = enable(&ctx, &bob, &conversation.id).await.expect("re-enable is a no-op");
    assert!(response.conversation.as_option().expect("conversation").e2ee_enabled);
    for member in [&alice, &bob] {
        let view = ctx.conversation(member, &conversation.id).await;
        assert!(view.conversation.as_option().expect("conversation").e2ee_enabled);
    }

    // Groups cannot be encrypted.
    let carol = ctx.app.user("carol").await;
    ctx.befriend(&alice, &carol).await;
    let group = ctx.group(&alice, "三人", &[&bob, &carol]).await;
    let error = enable(&ctx, &alice, &group.id).await.expect_err("group enable must fail");
    assert_eq!(error.reason, "NOT_A_DIRECT_CONVERSATION");

    // Strangers cannot enable encryption in a conversation they are not in.
    let dave = ctx.app.user("dave").await;
    let error = enable(&ctx, &dave, &conversation.id).await.expect_err("non-member enable must fail");
    assert_eq!(error.reason, "CONVERSATION_NOT_FOUND");
}

#[tokio::test]
async fn e2ee_conversation_takes_only_envelopes() {
    let ctx = common::start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    ctx.befriend(&alice, &bob).await;
    let conversation = ctx.direct(&alice, &bob).await;
    upload(&ctx, &alice, &bundle("alice-laptop", 1, &[])).await;
    upload(&ctx, &bob, &bundle("bob-phone", 2, &[])).await;
    enable(&ctx, &alice, &conversation.id).await.expect("enable");

    // Plaintext is refused once encryption is on.
    let request = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: common::client_id(),
        text: "hello?".to_owned(),
        ..Default::default()
    };
    let error = ctx.send(&alice, &request).await.expect_err("plaintext must fail");
    assert_eq!(error.reason, "E2EE_REQUIRED");

    // An envelope does not smuggle plaintext fields alongside it.
    let mut smuggled = request.clone();
    smuggled.e2ee = Some(envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_PREKEY)])).into();
    smuggled.text = "hello?".to_owned();
    let error = ctx.send(&alice, &smuggled).await.expect_err("mixed content must fail");
    assert_eq!(error.reason, "E2EE_CONTENT_UNSUPPORTED");

    // A well-formed envelope goes through and comes back opaque.
    let mut sealed = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: common::client_id(),
        ..Default::default()
    };
    sealed.e2ee = Some(envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_PREKEY)])).into();
    let sent = ctx.send(&alice, &sealed).await.expect("send envelope").message.as_option().expect("message").clone();
    assert!(sent.text.is_empty());
    let stored = sent.e2ee.as_option().expect("envelope");
    assert_eq!(stored.sender_device_id, "alice-laptop");
    assert_eq!(stored.ciphertexts.len(), 1);
    assert_eq!(stored.ciphertexts[0].device_id, "bob-phone");

    // History returns the same envelope; the text column stays empty.
    let latest = ctx.latest(&bob, &conversation.id).await;
    let found = latest.iter().find(|message| message.id == sent.id).expect("message in history");
    assert!(found.text.is_empty());
    assert!(found.e2ee.is_set());

    // The push notification says what the message is, never what it says.
    ctx.send(&alice, &SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: common::client_id(),
        e2ee: Some(envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_WHISPER)])).into(),
        ..Default::default()
    })
    .await
    .expect("second envelope");
    tokio::time::sleep(common::SOON).await;
    let notifications = ctx.notifications(&bob).await;
    let notice = notifications
        .iter()
        .filter(|notification| notification.kind == "chat.message")
        .last()
        .expect("a chat.message notification");
    assert!(notice.body.en.contains("Encrypted message"), "body was {:?}", notice.body.en);
}

#[tokio::test]
async fn envelope_needs_an_encrypted_conversation() {
    let ctx = common::start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    ctx.befriend(&alice, &bob).await;
    let conversation = ctx.direct(&alice, &bob).await;

    // An envelope in a plaintext conversation is refused.
    let request = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: common::client_id(),
        e2ee: Some(envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_PREKEY)])).into(),
        ..Default::default()
    };
    let error = ctx.send(&alice, &request).await.expect_err("envelope in plaintext chat must fail");
    assert_eq!(error.reason, "E2EE_NOT_ENABLED");

    // The directory RPCs need a signed-in caller.
    let anonymous = ctx
        .app
        .call::<_, serde_json::Value>(
            "tokuly.chat.v1.E2eeService/GetKeyBundle",
            None,
            &GetKeyBundleRequest { user_id: alice.id.to_string(), ..Default::default() },
        )
        .await;
    assert!(anonymous.is_err());
}

#[tokio::test]
async fn malformed_envelopes_are_refused() {
    let ctx = common::start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    ctx.befriend(&alice, &bob).await;
    let conversation = ctx.direct(&alice, &bob).await;
    upload(&ctx, &alice, &bundle("alice-laptop", 1, &[])).await;
    upload(&ctx, &bob, &bundle("bob-phone", 2, &[])).await;
    enable(&ctx, &alice, &conversation.id).await.expect("enable");

    let send = |envelope: E2eeEnvelope| SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: common::client_id(),
        e2ee: Some(envelope).into(),
        ..Default::default()
    };

    // A version the server does not know.
    let mut future = envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_WHISPER)]);
    future.version = 2;
    let error = ctx.send(&alice, &send(future)).await.expect_err("unknown version must fail");
    assert_eq!(error.reason, "E2EE_ENVELOPE_INVALID");

    // No copies at all.
    let mut empty = envelope("alice-laptop", &[]);
    empty.ciphertexts.clear();
    let error = ctx.send(&alice, &send(empty)).await.expect_err("empty envelope must fail");
    assert_eq!(error.reason, "E2EE_ENVELOPE_INVALID");

    // An unset message type.
    let mut unset = envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_WHISPER)]);
    unset.ciphertexts[0].message_type = E2eeMessageType::E2EE_MESSAGE_TYPE_UNSPECIFIED.into();
    let error = ctx.send(&alice, &send(unset)).await.expect_err("unset type must fail");
    assert_eq!(error.reason, "E2EE_ENVELOPE_INVALID");

    // Empty ciphertext bytes.
    let mut hollow = envelope("alice-laptop", &[("bob-phone", E2eeMessageType::E2EE_MESSAGE_TYPE_WHISPER)]);
    hollow.ciphertexts[0].ciphertext.clear();
    let error = ctx.send(&alice, &send(hollow)).await.expect_err("empty ciphertext must fail");
    assert_eq!(error.reason, "E2EE_ENVELOPE_INVALID");
}
