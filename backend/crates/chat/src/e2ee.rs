//! End-to-end encryption: the Signal key material devices publish and the
//! opt-in flag of direct conversations.
//!
//! The server keeps only public keys ([`chat_e2ee_devices`],
//! [`chat_e2ee_one_time_prekeys`]) and opaque message envelopes
//! (`chat_messages.e2ee`); private keys and plaintext never reach it. The
//! wire format and session rules live in the clients (`@tokuly/e2ee`); what
//! is checked here is shape and authorization, not cryptography — beyond
//! the one check a public-key directory can do: the signed prekey's
//! signature must verify against the identity signing key, so a bundle
//! cannot pair a key with a signature made for another.
use ed25519_dalek::{Signature, Verifier, VerifyingKey};
use tokuly_core::prelude::*;
use tokuly_proto::chat as pb;

use crate::{
    Chat,
    access::read_only,
};

/// The only envelope format this server stores.
pub(crate) const ENVELOPE_VERSION: i32 = 1;
/// Most devices' copies one message may carry (a conversation has two
/// members; this leaves generous room for several devices each).
const MAX_CIPHERTEXTS: usize = 50;
/// Largest single ciphertext copy: a ratchet message is the plaintext plus
/// a few hundred bytes of overhead.
const MAX_CIPHERTEXT_BYTES: usize = 256 * 1024;
/// One-time prekeys one `UploadKeyBundle` may add.
const MAX_ONE_TIME_PREKEYS: usize = 200;
const KEY_BYTES: usize = 32;
const SIGNATURE_BYTES: usize = 64;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct DeviceRow {
    pub device_id: String,
    pub identity_key: Vec<u8>,
    pub identity_sign_key: Vec<u8>,
    pub registration_id: i32,
    pub signed_prekey_id: i32,
    pub signed_prekey_key: Vec<u8>,
    pub signed_prekey_sig: Vec<u8>,
}

impl DeviceRow {
    fn to_proto(&self, one_time: Option<pb::E2eeOneTimePrekey>) -> pb::E2eeDeviceBundle {
        pb::E2eeDeviceBundle {
            device_id: self.device_id.clone(),
            identity_key: self.identity_key.clone(),
            identity_sign_key: self.identity_sign_key.clone(),
            registration_id: self.registration_id as u32,
            signed_prekey_id: self.signed_prekey_id as u32,
            signed_prekey_key: self.signed_prekey_key.clone(),
            signed_prekey_signature: self.signed_prekey_sig.clone(),
            one_time_prekey: one_time.into(),
            ..Default::default()
        }
    }
}

/// The shape rules of an [`pb::E2eeEnvelope`]; the bytes stay opaque.
pub(crate) fn check_envelope(envelope: &pb::E2eeEnvelope) -> AppResult<()> {
    ensure!(
        envelope.version == ENVELOPE_VERSION,
        invalid,
        "E2EE_ENVELOPE_INVALID",
        "unsupported encryption envelope version"
    );
    ensure!(
        !envelope.sender_device_id.is_empty() && envelope.sender_device_id.chars().count() <= 64,
        invalid,
        "E2EE_ENVELOPE_INVALID",
        "the sending device id is missing or too long"
    );
    ensure!(
        !envelope.ciphertexts.is_empty() && envelope.ciphertexts.len() <= MAX_CIPHERTEXTS,
        invalid,
        "E2EE_ENVELOPE_INVALID",
        "the envelope carries no ciphertexts or too many"
    );
    for copy in &envelope.ciphertexts {
        ensure!(
            !copy.device_id.is_empty() && copy.device_id.chars().count() <= 64,
            invalid,
            "E2EE_ENVELOPE_INVALID",
            "a ciphertext's device id is missing or too long"
        );
        ensure!(
            matches!(
                copy.message_type.as_known(),
                Some(pb::E2eeMessageType::E2EE_MESSAGE_TYPE_PREKEY | pb::E2eeMessageType::E2EE_MESSAGE_TYPE_WHISPER)
            ),
            invalid,
            "E2EE_ENVELOPE_INVALID",
            "a ciphertext has an unknown message type"
        );
        ensure!(
            !copy.ciphertext.is_empty() && copy.ciphertext.len() <= MAX_CIPHERTEXT_BYTES,
            invalid,
            "E2EE_ENVELOPE_INVALID",
            "a ciphertext is empty or too large"
        );
    }
    Ok(())
}

impl Chat {
    /// `UploadKeyBundle`: stores the caller's device bundle. The signed
    /// prekey's signature is verified so the directory never pairs a key
    /// with a signature made for another key.
    pub(crate) async fn upload_key_bundle(
        &self,
        user_id: Uuid,
        req: &pb::UploadKeyBundleRequest,
    ) -> AppResult<pb::UploadKeyBundleResponse> {
        self.core
            .cache
            .rate_limit(&format!("chat-e2ee-upload:{user_id}"), 30, std::time::Duration::from_secs(60))
            .await?;
        let invalid = |message: &'static str| AppError::invalid("KEY_MATERIAL_INVALID", message);
        let device_id = req.device_id.trim();
        ensure!(!device_id.is_empty(), invalid, "DEVICE_ID_INVALID", "the device id is empty");
        ensure!(
            req.identity_key.len() == KEY_BYTES
                && req.identity_sign_key.len() == KEY_BYTES
                && req.signed_prekey_key.len() == KEY_BYTES
                && req.signed_prekey_signature.len() == SIGNATURE_BYTES,
            invalid,
            "KEY_MATERIAL_INVALID",
            "a key has the wrong length"
        );
        ensure!(
            req.one_time_prekeys.len() <= MAX_ONE_TIME_PREKEYS,
            invalid,
            "KEY_MATERIAL_INVALID",
            "too many one-time prekeys in one upload"
        );
        let signing_key = VerifyingKey::from_bytes(req.identity_sign_key.as_slice().try_into().unwrap())
            .map_err(|_| invalid("the identity signing key is not an Ed25519 key"))?;
        let signature = Signature::from_slice(&req.signed_prekey_signature)
            .map_err(|_| invalid("the signed prekey signature is malformed"))?;
        signing_key
            .verify(&req.signed_prekey_key, &signature)
            .map_err(|_| invalid("the signed prekey signature does not verify"))?;

        let mut seen = std::collections::HashSet::with_capacity(req.one_time_prekeys.len());
        for prekey in &req.one_time_prekeys {
            ensure!(
                prekey.key.len() == KEY_BYTES && seen.insert(prekey.id),
                invalid,
                "KEY_MATERIAL_INVALID",
                "a one-time prekey is malformed or repeated"
            );
        }

        let mut tx = self.core.db.begin().await?;
        sqlx::query(
            "INSERT INTO chat_e2ee_devices
                 (user_id, device_id, identity_key, identity_sign_key, registration_id,
                  signed_prekey_id, signed_prekey_key, signed_prekey_sig)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (user_id, device_id) DO UPDATE SET
                 identity_key = EXCLUDED.identity_key,
                 identity_sign_key = EXCLUDED.identity_sign_key,
                 registration_id = EXCLUDED.registration_id,
                 signed_prekey_id = EXCLUDED.signed_prekey_id,
                 signed_prekey_key = EXCLUDED.signed_prekey_key,
                 signed_prekey_sig = EXCLUDED.signed_prekey_sig",
        )
        .bind(user_id)
        .bind(device_id)
        .bind(&req.identity_key)
        .bind(&req.identity_sign_key)
        .bind(req.registration_id as i32)
        .bind(req.signed_prekey_id as i32)
        .bind(&req.signed_prekey_key)
        .bind(&req.signed_prekey_signature)
        .execute(&mut *tx)
        .await?;
        // Consumed prekeys are spent forever; dropping them keeps the table
        // to what can still be handed out. Unconsumed ones stay valid: a
        // bundle fetched before this upload may still name them.
        sqlx::query(
            "DELETE FROM chat_e2ee_one_time_prekeys WHERE user_id = $1 AND device_id = $2 AND consumed_at IS NOT NULL",
        )
        .bind(user_id)
        .bind(device_id)
        .execute(&mut *tx)
        .await?;
        for prekey in &req.one_time_prekeys {
            sqlx::query(
                "INSERT INTO chat_e2ee_one_time_prekeys (user_id, device_id, prekey_id, prekey_key)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, device_id, prekey_id) DO UPDATE SET
                     prekey_key = EXCLUDED.prekey_key, consumed_at = NULL",
            )
            .bind(user_id)
            .bind(device_id)
            .bind(prekey.id as i32)
            .bind(&prekey.key)
            .execute(&mut *tx)
            .await?;
        }
        let stored: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM chat_e2ee_one_time_prekeys WHERE user_id = $1 AND device_id = $2 AND consumed_at IS NULL",
        )
        .bind(user_id)
        .bind(device_id)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(pb::UploadKeyBundleResponse { one_time_prekeys_stored: stored as u32, ..Default::default() })
    }

    /// `GetKeyBundle`: the bundles of all of a user's devices, each with one
    /// freshly consumed one-time prekey when the device has any left.
    pub(crate) async fn key_bundles(&self, caller: Uuid, target: Uuid) -> AppResult<Vec<pb::E2eeDeviceBundle>> {
        self.core
            .cache
            .rate_limit(&format!("chat-e2ee-bundle:{caller}"), 60, std::time::Duration::from_secs(60))
            .await?;
        // The directory is public keys, readable by any signed-in user; a
        // deleted account's is gone with it.
        let exists: Option<bool> =
            sqlx::query_scalar("SELECT deleted_at IS NULL FROM users WHERE id = $1")
                .bind(target)
                .fetch_optional(&self.core.db)
                .await?;
        ensure!(exists == Some(true), not_found, "USER_NOT_FOUND", "user not found");

        let devices: Vec<DeviceRow> = sqlx::query_as(
            "SELECT device_id, identity_key, identity_sign_key, registration_id,
                    signed_prekey_id, signed_prekey_key, signed_prekey_sig
             FROM chat_e2ee_devices WHERE user_id = $1 ORDER BY device_id",
        )
        .bind(target)
        .fetch_all(&self.core.db)
        .await?;

        let mut bundles = Vec::with_capacity(devices.len());
        for device in devices {
            // Consume one one-time prekey, atomically: two fetches racing
            // for the same device never get the same key.
            let consumed: Option<(i32, Vec<u8>)> = sqlx::query_as(
                "WITH next AS (
                     SELECT prekey_id FROM chat_e2ee_one_time_prekeys
                     WHERE user_id = $1 AND device_id = $2 AND consumed_at IS NULL
                     ORDER BY prekey_id LIMIT 1 FOR UPDATE SKIP LOCKED
                 )
                 UPDATE chat_e2ee_one_time_prekeys p SET consumed_at = now()
                 FROM next
                 WHERE p.user_id = $1 AND p.device_id = $2 AND p.prekey_id = next.prekey_id
                 RETURNING p.prekey_id, p.prekey_key",
            )
            .bind(target)
            .bind(&device.device_id)
            .fetch_optional(&self.core.db)
            .await?;
            let one_time = consumed.map(|(id, key)| pb::E2eeOneTimePrekey {
                id: id as u32,
                key,
                ..Default::default()
            });
            bundles.push(device.to_proto(one_time));
        }
        Ok(bundles)
    }

    /// `GetPreKeyCount`: the unconsumed one-time prekeys of each of the
    /// caller's own devices.
    pub(crate) async fn pre_key_counts(
        &self,
        user_id: Uuid,
    ) -> AppResult<Vec<pb::get_pre_key_count_response::DevicePreKeyCount>> {
        let rows: Vec<(String, i64)> = sqlx::query_as(
            "SELECT d.device_id, count(p.prekey_id)
             FROM chat_e2ee_devices d
             LEFT JOIN chat_e2ee_one_time_prekeys p
               ON p.user_id = d.user_id AND p.device_id = d.device_id AND p.consumed_at IS NULL
             WHERE d.user_id = $1
             GROUP BY d.device_id ORDER BY d.device_id",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|(device_id, remaining)| pb::get_pre_key_count_response::DevicePreKeyCount {
                device_id,
                remaining: remaining as u32,
                ..Default::default()
            })
            .collect())
    }

    /// `EnableRoomE2ee`: turns on encryption for a direct conversation. Both
    /// sides need a published device bundle, or later messages could not be
    /// encrypted for everyone.
    pub(crate) async fn enable_room_e2ee(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<pb::Conversation> {
        let access = self.access(user_id, conversation_id).await?;
        ensure!(access.conv.is_direct(), invalid, "NOT_A_DIRECT_CONVERSATION", "only direct conversations can be encrypted");
        self.ensure_writable(&access).await?;
        if access.conv.e2ee_enabled {
            return self.conversation_for(&access).await;
        }
        let other = access.other_user().ok_or_else(read_only)?;
        let devices: Vec<(Uuid, i64)> = sqlx::query_as(
            "SELECT user_id, count(*) FROM chat_e2ee_devices WHERE user_id = ANY($1) GROUP BY user_id",
        )
        .bind(vec![user_id, other])
        .fetch_all(&self.core.db)
        .await?;
        let has = |user: Uuid| devices.iter().any(|(id, count)| *id == user && *count > 0);
        ensure!(
            has(user_id) && has(other),
            precondition,
            "E2EE_KEYS_MISSING",
            "both sides need a published device bundle before encryption can start"
        );
        sqlx::query("UPDATE chat_conversations SET e2ee_enabled = true WHERE id = $1")
            .bind(conversation_id)
            .execute(&self.core.db)
            .await?;
        self.push_conversation_shared(conversation_id).await;
        let access = self.access(user_id, conversation_id).await?;
        self.conversation_for(&access).await
    }
}
