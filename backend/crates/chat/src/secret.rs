//! Secret talks (シークレットトーク): end-to-end encrypted conversations of two
//! friends, or of a group of them, on MLS (RFC 9420).
//!
//! This server is MLS's delivery and authentication service and nothing
//! more. It never sees a key that decrypts anything:
//!
//! - **Devices.** Each signed-in session may register one device with its
//!   MLS signature public key ([`Chat::register_device`]). A device lives as
//!   long as its session: signing out, a revocation or the expiry takes it
//!   out of every listing at once, and [`Chat::end_secret_devices`] deletes
//!   the rows. An account has at most `e2ee_max_devices` live devices. Its
//!   public key stays as long as a commit that is kept names the device
//!   ([`Chat::list_device_keys`]).
//! - **KeyPackages.** A device publishes up to [`MAX_KEY_PACKAGES`]
//!   KeyPackages. Only a member device of an open secret talk the two share
//!   can take one, a limited number of times per hour, and a device's last
//!   KeyPackage is handed out without being used up: nobody can drain a
//!   device. Each has an end, which its device says; none is handed out after
//!   it, the last one included.
//! - **Ordering.** A group's commits are accepted one epoch at a time
//!   ([`Chat::secret_commit`]): a commit made in an epoch that has moved on is
//!   refused (`STALE_EPOCH`), so every member device sees the same sequence.
//!   Messages are accepted only in the current epoch, so a message log reads
//!   in epoch order.
//! - **Who is gone is out before anything more is said.** A commit says which
//!   devices the group then has. One that keeps a device that no longer
//!   belongs there is refused, and so is every message while the group holds
//!   one (`GROUP_CHANGED`): the sender's device commits its removal first.
//!   This is RFC 9420's rule for a pending proposal (section 12.4), with the
//!   server's list of devices in the place of proposals.
//! - **What a group is called** is in the group, for its devices alone. A
//!   commit says a digest of it, by which only the owner and admins change it.
//! - **Delivery.** Commits are kept for the devices that have not applied
//!   them yet ([`prune_commits`]), welcomes wait for the device they add, messages are ordinary rows of the
//!   conversation whose content is ciphertext (`MESSAGE_KIND_ENCRYPTED`).
//! - **Attachments.** Files are uploads the sender's device encrypted
//!   (`ASSET_PURPOSE_CHAT_SECRET`); the message names them beside its
//!   ciphertext, which holds their keys. Only the members are told where they are ([`Chat::encrypted_attachments`]).
//!
//! Which devices belong in a group is the server's answer
//! ([`Chat::secret_group`]); the members' clients add the missing ones and
//! remove those that are gone, and accept a leaf only with the signature key
//! the server lists, or listed, for it.
use std::time::Duration;

use sqlx::{Postgres, Transaction};
use tokuly_core::{auth::AuthContext, events, outbound, prelude::*};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::{chat as pb, media::AssetPurpose};
use tokuly_social::graph;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found, message_not_found},
    commitment, content,
    conversations::not_allowed,
    events::{CONVERSATION_CREATED, ConversationCreated},
    model::{CONV, ConversationRow, MessageRow, SystemPayload, kind, msg, request},
    notices,
    send::{Draft, MlsContent, Notify},
};

/// What a secret message may carry: files its sender's device encrypted.
const SECRET_PURPOSES: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_CHAT_SECRET];

/// KeyPackages one device may have on the server.
pub const MAX_KEY_PACKAGES: i64 = 20;
/// KeyPackage claims one account may make per secret talk and hour.
pub const CLAIMS_PER_HOUR: u32 = 30;
/// Commits returned per `ListCommits` page.
const COMMIT_PAGE: i64 = 100;
/// Bytes of commits kept per secret talk, whatever its devices send. A commit
/// is a few KiB, so this is far more than a device that comes back needs.
pub const MAX_COMMIT_BYTES: i64 = 4 * 1024 * 1024;
/// Devices a group may have: what one request of `SecretTalkService` names.
pub const MAX_GROUP_DEVICES: i64 = 500;
/// The digest of a group's name is a SHA-256.
const NAME_DIGEST_BYTES: usize = 32;
/// Unsent messages named per `ListUnsent` page.
pub const UNSENT_PAGE: usize = 500;

pub(crate) fn disabled() -> AppError {
    AppError::precondition("SECRET_TALK_DISABLED", "secret talks are switched off on this server")
}

pub(crate) fn device_not_found() -> AppError {
    AppError::not_found("DEVICE_NOT_FOUND", "device not found")
}

pub(crate) fn key_package_invalid() -> AppError {
    AppError::invalid("KEY_PACKAGE_INVALID", "a KeyPackage needs an end that is still to come")
}

pub(crate) fn not_a_secret_talk() -> AppError {
    AppError::precondition("NOT_A_SECRET_TALK", "this is not a secret talk")
}

pub(crate) fn stale_epoch() -> AppError {
    AppError::new(
        connectrpc::ErrorCode::Aborted,
        "STALE_EPOCH",
        "the group has moved on to a later epoch: catch up and try again",
    )
}

pub(crate) fn group_changed() -> AppError {
    AppError::new(
        connectrpc::ErrorCode::Aborted,
        "GROUP_CHANGED",
        "a device does not belong in the group (any more): read the group, bring it in line and try again",
    )
}

/// A device row as the API shows it to its owner.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct DeviceRow {
    pub id: Uuid,
    pub session_id: Uuid,
    pub created_at: Time,
}

impl DeviceRow {
    pub fn to_proto(&self, current_session: Uuid) -> pb::SecretDevice {
        pb::SecretDevice {
            id: self.id.to_string(),
            session_id: self.session_id.to_string(),
            created_at: ts(self.created_at),
            current: self.session_id == current_session,
            ..Default::default()
        }
    }
}

/// A device that belongs in a group.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct GroupDeviceRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub signature_key: Vec<u8>,
    pub created_at: Time,
    /// It has a KeyPackage that can be claimed.
    pub addable: bool,
}

/// Whose a device is or was.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct DeviceKeyRow {
    pub device_id: Uuid,
    pub user_id: Uuid,
    pub signature_key: Vec<u8>,
}

/// A KeyPackage a device publishes.
#[derive(Debug, Clone)]
pub(crate) struct KeyPackageIn {
    pub data: Vec<u8>,
    /// The end of the lifetime in its leaf, as the device says.
    pub expires_at: Time,
}

/// The SQL condition for a device whose session is still signed in (`d`
/// for `chat_mls_devices`).
const LIVE: &str = "EXISTS (SELECT 1 FROM live_sessions s WHERE s.id = d.session_id)";

/// The group of a secret talk as the server knows it.
#[derive(Debug, Clone)]
pub(crate) struct GroupView {
    pub epoch: i64,
    pub devices: Vec<GroupDeviceRow>,
    pub open: bool,
    /// Of the name it was last given (see [`CommitIn::name_digest`]).
    pub name_digest: Option<Vec<u8>>,
}

/// A claimed KeyPackage.
#[derive(Debug, Clone)]
pub(crate) struct Claimed {
    pub device_id: Uuid,
    pub key_package_id: Uuid,
    pub data: Vec<u8>,
}

/// A commit as its device hands it in.
#[derive(Debug, Clone)]
pub(crate) struct CommitIn {
    /// The epoch it was made in.
    pub epoch: i64,
    /// Empty when the group starts over.
    pub data: Vec<u8>,
    pub restart: bool,
    /// The devices the group then has.
    pub device_ids: Vec<Uuid>,
    /// For every device it adds; empty when there is none.
    pub welcome: Vec<u8>,
    /// The devices it adds, each with the KeyPackage it was added by.
    pub welcomed: Vec<(Uuid, Uuid)>,
    /// A digest of the name the group then has, which says nothing about it;
    /// `None` when it has none.
    pub name_digest: Option<Vec<u8>>,
}

/// An accepted commit.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct CommitRow {
    pub epoch: i64,
    pub device_id: Option<Uuid>,
    pub data: Vec<u8>,
    pub device_ids: Vec<Uuid>,
    pub restart: bool,
    pub name_digest: Option<Vec<u8>>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct WelcomeRow {
    pub conversation_id: Uuid,
    pub epoch: i64,
    pub key_package_id: Uuid,
    pub data: Vec<u8>,
}

impl Chat {
    pub(crate) fn ensure_secret_enabled(&self) -> AppResult<()> {
        if self.cfg.e2ee_enabled { Ok(()) } else { Err(disabled()) }
    }

    // ───────────────────────────── secret talks ─────────────────────────────

    pub(crate) async fn find_secret(&self, a: Uuid, b: Uuid) -> AppResult<Option<ConversationRow>> {
        let (lo, hi) = crate::conversations::pair_of(a, b);
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {CONV} FROM chat_conversations c WHERE c.kind = {} AND c.user_lo = $1 AND c.user_hi = $2",
            kind::SECRET
        )))
        .bind(lo)
        .bind(hi)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// Tells `user_id`, one of the two, that the secret talk their direct
    /// conversation names (`ViewerState.secret_talk_id`) changed.
    pub(crate) async fn push_direct_of_secret(&self, a: Uuid, b: Uuid, user_id: Uuid) {
        match self.find_direct(a, b).await {
            Ok(Some(direct)) => self.push_conversation_to(direct.id, user_id).await,
            Ok(None) => {}
            Err(error) => tracing::warn!(%user_id, %error, "chat conversation push failed"),
        }
    }

    /// The secret talk of two users, if they have one.
    pub(crate) async fn secret_talk_id(&self, a: Uuid, b: Uuid) -> AppResult<Option<Uuid>> {
        Ok(self.find_secret(a, b).await?.map(|conv| conv.id))
    }

    /// Invites a friend to a secret talk, or returns the one the two have.
    pub(crate) async fn start_secret_talk(&self, me: Uuid, other: Uuid) -> AppResult<Access> {
        self.ensure_secret_enabled()?;
        let core = &self.core;
        ensure!(me != other, invalid, "CANNOT_MESSAGE_SELF", "you cannot start a secret talk with yourself");
        let user_not_found = || AppError::not_found("USER_NOT_FOUND", "user not found");
        users::find_by_id(core, other).await?.filter(|user| user.is_active()).ok_or_else(user_not_found)?;
        if graph::is_blocked_either(core, me, other).await? {
            return Err(user_not_found());
        }
        if let Some(existing) = self.find_secret(me, other).await? {
            // Starting the one the caller declined (or left waiting) accepts it.
            if self.accept_request_of(existing.id, me).await? {
                self.push_conversation_to(existing.id, me).await;
                self.push_secret_changed(existing.id).await;
            }
            return self.access(me, existing.id).await;
        }
        ensure!(graph::are_friends(core, me, other).await?, denied, "NOT_FRIENDS", "secret talks are between friends");
        core.cache.rate_limit(limits::CHAT_SECRET_START, me, 20, Duration::from_secs(3600)).await?;

        let (lo, hi) = crate::conversations::pair_of(me, other);
        let mut tx = core.db.begin().await?;
        let created: Option<Uuid> = sqlx::query_scalar(
            "INSERT INTO chat_conversations (kind, user_lo, user_hi, created_by, member_count) VALUES ($1, $2, $3, $4, 2)
             ON CONFLICT (user_lo, user_hi) WHERE kind = 3 DO NOTHING
             RETURNING id",
        )
        .bind(kind::SECRET)
        .bind(lo)
        .bind(hi)
        .bind(me)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(conversation_id) = created else {
            // The other side started it at the same moment.
            drop(tx);
            let existing = self.find_secret(me, other).await?.ok_or_else(conversation_not_found)?;
            return self.access(me, existing.id).await;
        };
        sqlx::query(
            "INSERT INTO chat_members (conversation_id, user_id, request_state) VALUES ($1, $2, $3), ($1, $4, $5)",
        )
        .bind(conversation_id)
        .bind(me)
        .bind(request::ACCEPTED)
        .bind(other)
        .bind(request::PENDING)
        .execute(&mut *tx)
        .await?;
        create_mls_group(&mut tx, conversation_id).await?;
        let created = ConversationCreated {
            conversation_id,
            kind: i32::from(kind::SECRET),
            member_ids: vec![me, other],
            asks_first: false,
        };
        events::emit(&mut *tx, CONVERSATION_CREATED, Key::of("conversation", conversation_id), Some(me), &created)
            .await?;
        let sender = access::summary_in_tx(&mut tx, me).await?;
        outbound::notify(&mut *tx, &notices::secret_invitation(other, &sender, me, conversation_id)).await?;
        tx.commit().await?;
        self.push_conversation_to(conversation_id, other).await;
        for user_id in [me, other] {
            self.push_direct_of_secret(me, other, user_id).await;
        }
        self.access(me, conversation_id).await
    }

    /// The caller's membership in a secret talk.
    async fn secret_access(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Access> {
        self.ensure_secret_enabled()?;
        let access = self.access(user_id, conversation_id).await?;
        if !access.conv.is_secret() {
            return Err(not_a_secret_talk());
        }
        Ok(access)
    }

    /// Whether devices may be added and messages sent: once both people of a
    /// talk of two accepted.
    async fn secret_open(&self, access: &Access) -> AppResult<bool> {
        if access.conv.is_group() {
            return Ok(access.me.is_accepted());
        }
        let Some(other) = access.other_user() else { return Ok(false) };
        Ok(access.me.is_accepted() && self.request_state_of(access.conv.id, other).await? == Some(request::ACCEPTED))
    }

    /// Tells every device of the members that the group changed.
    pub(crate) async fn push_secret_changed(&self, conversation_id: Uuid) {
        let epoch: AppResult<Option<i64>> =
            sqlx::query_scalar("SELECT epoch FROM chat_mls_groups WHERE conversation_id = $1")
                .bind(conversation_id)
                .fetch_optional(&self.core.db)
                .await
                .map_err(Into::into);
        match epoch {
            Ok(Some(epoch)) => {
                let event =
                    pb::SecretTalkChanged { conversation_id: conversation_id.to_string(), epoch, ..Default::default() };
                self.push_members(conversation_id, access::Audience::Reachable, event).await;
            }
            Ok(None) => {}
            Err(e) => tracing::warn!(%conversation_id, error = %e, "secret talk push skipped"),
        }
    }

    /// Tells the secret talks of a user that their devices changed.
    async fn push_secret_talks_of(&self, user_id: Uuid) {
        let talks: AppResult<Vec<Uuid>> = sqlx::query_scalar(
            "SELECT m.conversation_id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.user_id = $1 AND c.kind = ANY($2)",
        )
        .bind(user_id)
        .bind([kind::SECRET, kind::SECRET_GROUP])
        .fetch_all(&self.core.db)
        .await
        .map_err(Into::into);
        match talks {
            Ok(talks) => {
                for conversation_id in talks {
                    self.push_secret_changed(conversation_id).await;
                }
            }
            Err(e) => tracing::warn!(%user_id, error = %e, "secret talk pushes skipped"),
        }
    }

    // ───────────────────────────── devices ─────────────────────────────

    /// The device of the caller's session, which must be `device_id`.
    pub(crate) async fn own_device(&self, auth: &AuthContext, device_id: Uuid) -> AppResult<()> {
        let found: Option<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT d.id FROM chat_mls_devices d WHERE d.id = $1 AND d.user_id = $2 AND d.session_id = $3 AND {LIVE}"
        )))
        .bind(device_id)
        .bind(auth.user_id)
        .bind(auth.session_id)
        .fetch_optional(&self.core.db)
        .await?;
        found.map(drop).ok_or_else(device_not_found)
    }

    /// Registers the caller's session as a device, replacing the one it had.
    pub(crate) async fn register_device(&self, auth: &AuthContext, signature_key: &[u8]) -> AppResult<DeviceRow> {
        self.ensure_secret_enabled()?;
        let core = &self.core;
        let user_id = auth.user_id;
        core.cache.rate_limit(limits::CHAT_SECRET_DEVICE, user_id, 10, Duration::from_secs(3600)).await?;
        let mut tx = core.db.begin().await?;
        // One registration of an account at a time: the cap holds under races.
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('chat-mls-devices:' || $1::text, 0))")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM chat_mls_devices WHERE session_id = $1")
            .bind(auth.session_id)
            .execute(&mut *tx)
            .await?;
        let live: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT count(*) FROM chat_mls_devices d WHERE d.user_id = $1 AND {LIVE}"
        )))
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
        ensure!(
            live < self.cfg.e2ee_max_devices,
            precondition,
            "TOO_MANY_DEVICES",
            "this account has as many devices as it may: sign out somewhere first"
        );
        let device: DeviceRow = sqlx::query_as(
            "WITH key AS (INSERT INTO chat_mls_device_keys (device_id, user_id, signature_key) VALUES (uuidv7(), $1, $3)
                          RETURNING device_id)
             INSERT INTO chat_mls_devices (id, user_id, session_id) SELECT device_id, $1, $2 FROM key
             RETURNING id, session_id, created_at",
        )
        .bind(user_id)
        .bind(auth.session_id)
        .bind(signature_key)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        self.push_secret_talks_of(user_id).await;
        Ok(device)
    }

    pub(crate) async fn list_devices(&self, user_id: Uuid) -> AppResult<Vec<DeviceRow>> {
        self.ensure_secret_enabled()?;
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT d.id, d.session_id, d.created_at FROM chat_mls_devices d
             WHERE d.user_id = $1 AND {LIVE} ORDER BY d.created_at, d.id"
        )))
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Deletes devices whose session ended (sign-out, revocation, expiry);
    /// listings left them out already. The commits only they still needed go
    /// too, and the devices left are told: those of a group take them out of
    /// it, and one that waited for them to add it need not wait any more.
    /// Returns how many devices went.
    pub async fn end_secret_devices(&self) -> AppResult<i64> {
        let mut tx = self.core.db.begin().await?;
        let (devices, talks): (i64, Vec<Uuid>) = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "WITH gone AS (DELETE FROM chat_mls_devices d WHERE NOT {LIVE} RETURNING d.id)
             SELECT (SELECT count(*) FROM gone),
                    ARRAY(SELECT DISTINCT p.conversation_id FROM chat_mls_positions p JOIN gone ON gone.id = p.device_id)"
        )))
        .fetch_one(&mut *tx)
        .await?;
        prune_commits(&mut tx, &talks).await?;
        tx.commit().await?;
        for conversation_id in talks {
            self.push_secret_changed(conversation_id).await;
        }
        Ok(devices)
    }

    /// [`Self::end_secret_devices`], and what nobody needs after them: the
    /// keys of devices that are gone go with the last commit that names them.
    /// Returns how many devices went.
    pub async fn sweep_secret_devices(&self) -> AppResult<i64> {
        let devices = self.end_secret_devices().await?;
        let mut tx = self.core.db.begin().await?;
        sqlx::query(
            "DELETE FROM chat_mls_device_keys k
             WHERE NOT EXISTS (SELECT 1 FROM chat_mls_devices d WHERE d.id = k.device_id)
               AND NOT EXISTS (SELECT 1 FROM chat_mls_commits c WHERE c.device_ids @> ARRAY[k.device_id])",
        )
        .execute(&mut *tx)
        .await?;
        // Welcomes whose last device joined, or is gone.
        sqlx::query(
            "DELETE FROM chat_mls_welcome_messages g WHERE NOT EXISTS (
                 SELECT 1 FROM chat_mls_welcomes w WHERE w.conversation_id = g.conversation_id AND w.epoch = g.epoch)",
        )
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(devices)
    }

    // ───────────────────────────── KeyPackages ─────────────────────────────

    /// Stores KeyPackages of the caller's device, in place of those it had
    /// when `replace`, and lists those it has.
    pub(crate) async fn upload_key_packages(
        &self,
        auth: &AuthContext,
        device_id: Uuid,
        packages: &[KeyPackageIn],
        replace: bool,
    ) -> AppResult<Vec<Uuid>> {
        self.ensure_secret_enabled()?;
        self.own_device(auth, device_id).await?;
        let core = &self.core;
        if packages.iter().any(|package| package.expires_at <= now()) {
            return Err(key_package_invalid());
        }
        if !packages.is_empty() {
            core.cache.rate_limit(limits::CHAT_SECRET_KP, device_id, 60, Duration::from_secs(3600)).await?;
        }
        let mut tx = core.db.begin().await?;
        // The device row orders its uploads, so the cap holds under races.
        sqlx::query("SELECT 1 FROM chat_mls_devices WHERE id = $1 FOR UPDATE")
            .bind(device_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM chat_mls_key_packages WHERE device_id = $1 AND expires_at <= now()")
            .bind(device_id)
            .execute(&mut *tx)
            .await?;
        let before: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_mls_key_packages WHERE device_id = $1")
            .bind(device_id)
            .fetch_one(&mut *tx)
            .await?;
        if replace {
            sqlx::query("DELETE FROM chat_mls_key_packages WHERE device_id = $1")
                .bind(device_id)
                .execute(&mut *tx)
                .await?;
        }
        let stored = if replace { 0 } else { before };
        ensure!(
            stored + packages.len() as i64 <= MAX_KEY_PACKAGES,
            precondition,
            "TOO_MANY_KEY_PACKAGES",
            "this device has as many KeyPackages on the server as it may"
        );
        for package in packages {
            sqlx::query("INSERT INTO chat_mls_key_packages (device_id, data, expires_at) VALUES ($1, $2, $3)")
                .bind(device_id)
                .bind(&package.data)
                .bind(package.expires_at)
                .execute(&mut *tx)
                .await?;
        }
        let ids: Vec<Uuid> =
            sqlx::query_scalar("SELECT id FROM chat_mls_key_packages WHERE device_id = $1 ORDER BY id")
                .bind(device_id)
                .fetch_all(&mut *tx)
                .await?;
        tx.commit().await?;
        // Only from here on can the other devices add this one: when they were
        // told of its registration it may not have had a KeyPackage yet, or all
        // it had have expired since.
        if before == 0 && !packages.is_empty() {
            self.push_secret_talks_of(auth.user_id).await;
        }
        Ok(ids)
    }

    // ───────────────────────────── the group ─────────────────────────────

    async fn group_devices(&self, conv: &ConversationRow) -> AppResult<Vec<GroupDeviceRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT d.id, d.user_id, k.signature_key, d.created_at,
                    EXISTS (SELECT 1 FROM chat_mls_key_packages p WHERE p.device_id = d.id AND p.expires_at > now()) AS addable
             FROM chat_members m
             JOIN chat_mls_devices d ON d.user_id = m.user_id
             JOIN chat_mls_device_keys k ON k.device_id = d.id
             WHERE m.conversation_id = $1 AND {LIVE}
             ORDER BY d.created_at, d.id"
        )))
        .bind(conv.id)
        .fetch_all(&self.core.db)
        .await?)
    }

    pub(crate) async fn secret_group(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<GroupView> {
        let access = self.secret_access(user_id, conversation_id).await?;
        let (epoch, name_digest): (i64, Option<Vec<u8>>) =
            sqlx::query_as("SELECT epoch, name_digest FROM chat_mls_groups WHERE conversation_id = $1")
                .bind(conversation_id)
                .fetch_one(&self.core.db)
                .await?;
        let devices = self.group_devices(&access.conv).await?;
        let open = self.secret_open(&access).await?;
        Ok(GroupView { epoch, devices, open, name_digest })
    }

    /// The keys of those of `devices` that are or were a member's, or are named
    /// by a commit that is kept: a device that was away reads there of members
    /// who left meanwhile.
    pub(crate) async fn list_device_keys(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        devices: &[Uuid],
    ) -> AppResult<Vec<DeviceKeyRow>> {
        self.secret_access(user_id, conversation_id).await?;
        Ok(sqlx::query_as(
            "SELECT k.device_id, k.user_id, k.signature_key FROM chat_mls_device_keys k
             WHERE k.device_id = ANY($1)
               AND (EXISTS (SELECT 1 FROM chat_members m WHERE m.conversation_id = $2 AND m.user_id = k.user_id)
                    OR EXISTS (SELECT 1 FROM chat_mls_commits c
                               WHERE c.conversation_id = $2 AND c.device_ids @> ARRAY[k.device_id]))",
        )
        .bind(devices)
        .bind(conversation_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// What every handshake of a device in a group needs: the caller's
    /// session's device, an open secret talk anybody can still write in.
    async fn group_member_device(
        &self,
        auth: &AuthContext,
        conversation_id: Uuid,
        device_id: Uuid,
    ) -> AppResult<Access> {
        let access = self.secret_access(auth.user_id, conversation_id).await?;
        self.own_device(auth, device_id).await?;
        self.ensure_writable(&access).await?;
        if !self.secret_open(&access).await? {
            return Err(access::request_pending());
        }
        Ok(access)
    }

    /// Takes one KeyPackage of each named device of the secret talk's
    /// members, of those that have not expired. A device's last KeyPackage
    /// stays on the server.
    pub(crate) async fn claim_key_packages(
        &self,
        auth: &AuthContext,
        conversation_id: Uuid,
        device_id: Uuid,
        targets: &[Uuid],
    ) -> AppResult<Vec<Claimed>> {
        let access = self.group_member_device(auth, conversation_id, device_id).await?;
        let core = &self.core;
        core.cache
            .rate_limit(
                limits::CHAT_SECRET_CLAIM,
                format!("{}:{conversation_id}", auth.user_id),
                CLAIMS_PER_HOUR,
                Duration::from_secs(3600),
            )
            .await?;
        let allowed: Vec<Uuid> = self.group_devices(&access.conv).await?.into_iter().map(|device| device.id).collect();
        // Its person left, or it signed out, since the caller read the group.
        if !targets.iter().all(|target| allowed.contains(target) && *target != device_id) {
            return Err(group_changed());
        }
        let mut claimed = Vec::with_capacity(targets.len());
        for &target in targets {
            let mut tx = core.db.begin().await?;
            // Oldest first; claims of one device take turns on its row.
            sqlx::query("SELECT 1 FROM chat_mls_devices WHERE id = $1 FOR UPDATE")
                .bind(target)
                .execute(&mut *tx)
                .await?;
            let packages: Vec<(Uuid, Vec<u8>)> = sqlx::query_as(
                "SELECT id, data FROM chat_mls_key_packages WHERE device_id = $1 AND expires_at > now() ORDER BY id LIMIT 2",
            )
            .bind(target)
            .fetch_all(&mut *tx)
            .await?;
            let Some((key_package_id, data)) = packages.first().cloned() else { continue };
            // The last one is a last-resort package: handed out, never used up.
            if packages.len() > 1 {
                sqlx::query("DELETE FROM chat_mls_key_packages WHERE id = $1")
                    .bind(key_package_id)
                    .execute(&mut *tx)
                    .await?;
            }
            tx.commit().await?;
            claimed.push(Claimed { device_id: target, key_package_id, data });
        }
        Ok(claimed)
    }

    /// Accepts a commit made in the group's current epoch that leaves only
    /// devices in it that belong there, stores it with its welcome and tells
    /// the members.
    pub(crate) async fn secret_commit(
        &self,
        auth: &AuthContext,
        conversation_id: Uuid,
        device_id: Uuid,
        new: &CommitIn,
    ) -> AppResult<i64> {
        self.group_member_device(auth, conversation_id, device_id).await?;
        ensure!(
            new.restart == new.data.is_empty() && new.device_ids.contains(&device_id),
            invalid,
            "COMMIT_INVALID",
            "a commit has its bytes, or starts the group over, and keeps the device that makes it"
        );
        ensure!(
            new.welcome.is_empty() == new.welcomed.is_empty()
                && new.welcomed.iter().all(|(id, _)| *id != device_id && new.device_ids.contains(id)),
            invalid,
            "WELCOME_INVALID",
            "a welcome is for devices the commit adds"
        );
        let core = &self.core;
        core.cache
            .rate_limit(
                limits::CHAT_SECRET_COMMIT,
                format!("{}:{conversation_id}", auth.user_id),
                120,
                Duration::from_secs(3600),
            )
            .await?;
        let mut tx = core.db.begin().await?;
        // Members come and go under this lock, and messages are posted under it.
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        let epoch = new.epoch;
        let moved = sqlx::query(
            "UPDATE chat_mls_groups SET epoch = epoch + 1, updated_at = now() WHERE conversation_id = $1 AND epoch = $2",
        )
        .bind(conversation_id)
        .bind(epoch)
        .execute(&mut *tx)
        .await?;
        if moved.rows_affected() == 0 {
            return Err(stale_epoch());
        }
        ensure_all_belong(&mut tx, conversation_id, &new.device_ids).await?;
        let named = note_name(&mut tx, &conv, auth.user_id, new).await?;
        sqlx::query(
            "INSERT INTO chat_mls_commits (conversation_id, epoch, device_id, data, device_ids, restart, name_digest)
             VALUES ($1, $2, $3, $4, $5, $6, $7)",
        )
        .bind(conversation_id)
        .bind(epoch)
        .bind(device_id)
        .bind(&new.data)
        .bind(&new.device_ids)
        .bind(new.restart)
        .bind(&new.name_digest)
        .execute(&mut *tx)
        .await?;
        // The committer may still have to read its own commit back, and whoever
        // is added asks whose the devices are that the commit names.
        note_position(&mut tx, conversation_id, device_id, epoch).await?;
        if !new.welcomed.is_empty() {
            store_welcome(&mut tx, conversation_id, epoch + 1, new).await?;
            for (added, _) in &new.welcomed {
                note_position(&mut tx, conversation_id, *added, epoch).await?;
            }
        }
        prune_commits(&mut tx, &[conversation_id]).await?;
        // That it has another name, and by whom: what it is only its devices can read.
        let line = if named {
            let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED, Some(auth.user_id));
            Some(self.post(&mut tx, &mut conv, Draft::system(payload)).await?)
        } else {
            None
        };
        tx.commit().await?;
        if let Some(line) = &line {
            self.announce(line).await;
        }
        self.push_secret_changed(conversation_id).await;
        Ok(epoch + 1)
    }

    /// The caller's device says which epoch its state of the group is at: it
    /// needs no commit made before that any more.
    pub(crate) async fn report_epoch(
        &self,
        auth: &AuthContext,
        conversation_id: Uuid,
        device_id: Uuid,
        epoch: i64,
    ) -> AppResult<()> {
        self.secret_access(auth.user_id, conversation_id).await?;
        self.own_device(auth, device_id).await?;
        let mut tx = self.core.db.begin().await?;
        sqlx::query("SELECT 1 FROM chat_mls_groups WHERE conversation_id = $1 FOR UPDATE")
            .bind(conversation_id)
            .execute(&mut *tx)
            .await?;
        let moved = sqlx::query(
            "INSERT INTO chat_mls_positions AS p (conversation_id, device_id, epoch)
             SELECT g.conversation_id, $2, LEAST($3, g.epoch) FROM chat_mls_groups g WHERE g.conversation_id = $1
             ON CONFLICT (conversation_id, device_id) DO UPDATE SET epoch = EXCLUDED.epoch
             WHERE p.epoch <> EXCLUDED.epoch",
        )
        .bind(conversation_id)
        .bind(device_id)
        .bind(epoch)
        .execute(&mut *tx)
        .await?;
        if moved.rows_affected() > 0 {
            prune_commits(&mut tx, &[conversation_id]).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    pub(crate) async fn list_commits(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        from_epoch: i64,
    ) -> AppResult<Vec<CommitRow>> {
        self.secret_access(user_id, conversation_id).await?;
        Ok(sqlx::query_as(
            "SELECT epoch, device_id, data, device_ids, restart, name_digest FROM chat_mls_commits WHERE conversation_id = $1 AND epoch >= $2 ORDER BY epoch LIMIT $3",
        )
        .bind(conversation_id)
        .bind(from_epoch)
        .bind(COMMIT_PAGE)
        .fetch_all(&self.core.db)
        .await?)
    }

    pub(crate) async fn list_welcomes(&self, auth: &AuthContext, device_id: Uuid) -> AppResult<Vec<WelcomeRow>> {
        self.ensure_secret_enabled()?;
        self.own_device(auth, device_id).await?;
        // Only of secret talks the caller is still in.
        Ok(sqlx::query_as(
            "SELECT w.conversation_id, w.epoch, w.key_package_id, g.data FROM chat_mls_welcomes w
             JOIN chat_mls_welcome_messages g ON g.conversation_id = w.conversation_id AND g.epoch = w.epoch
             WHERE w.device_id = $1
               AND EXISTS (SELECT 1 FROM chat_members m WHERE m.conversation_id = w.conversation_id AND m.user_id = $2)
             ORDER BY w.created_at",
        )
        .bind(device_id)
        .bind(auth.user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    pub(crate) async fn delete_welcome(
        &self,
        auth: &AuthContext,
        device_id: Uuid,
        conversation_id: Uuid,
    ) -> AppResult<()> {
        self.ensure_secret_enabled()?;
        self.own_device(auth, device_id).await?;
        sqlx::query("DELETE FROM chat_mls_welcomes WHERE device_id = $1 AND conversation_id = $2")
            .bind(device_id)
            .bind(conversation_id)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    // ───────────────────────────── messages ─────────────────────────────

    /// The uploads of an encrypted message, with their addresses, for a member. What was unsent has none.
    pub(crate) async fn encrypted_attachments(
        &self,
        user_id: Uuid,
        message_id: Uuid,
    ) -> AppResult<Vec<pb::EncryptedAttachment>> {
        self.ensure_secret_enabled()?;
        let (access, row) = self.message_access(user_id, message_id).await?;
        if !access.conv.is_secret() {
            return Err(not_a_secret_talk());
        }
        if row.is_deleted() || row.is_expired() {
            return Err(message_not_found());
        }
        let asset_ids: Vec<Uuid> =
            sqlx::query_scalar("SELECT asset_id FROM chat_message_assets WHERE message_id = $1 ORDER BY position")
                .bind(message_id)
                .fetch_all(&self.core.db)
                .await?;
        let found = assets::find_many(&self.core, &asset_ids).await?;
        Ok(found
            .into_iter()
            .filter(|asset| !asset.url.is_empty())
            .map(|asset| pb::EncryptedAttachment {
                asset_id: asset.id.to_string(),
                url: asset.url,
                size_bytes: asset.size_bytes,
                ..Default::default()
            })
            .collect())
    }

    /// Stores an encrypted message made in the group's current epoch.
    pub(crate) async fn send_encrypted(
        &self,
        auth: &AuthContext,
        req: &pb::SendEncryptedRequest,
    ) -> AppResult<(Access, MessageRow, bool)> {
        let conversation_id = parse_id(&req.conversation_id)?;
        let device_id = parse_id(&req.device_id)?;
        let user_id = auth.user_id;
        let access = self.secret_access(user_id, conversation_id).await?;
        self.own_device(auth, device_id).await?;
        if let Some(existing) = self.find_by_client_id(conversation_id, user_id, &req.client_id).await? {
            return Ok((access, existing, true));
        }
        self.ensure_can_send(&access, access::Content::Plain).await?;
        self.limit_sending(user_id).await?;
        ensure!(
            !req.control || req.attachment_asset_ids.is_empty(),
            invalid,
            "ATTACHMENTS_NOT_ALLOWED",
            "an edit or a reaction carries no uploads"
        );
        // Else nobody could show in a report what it said. Receivers check that it is true.
        commitment::of(&req.ciphertext).ok_or_else(commitment::required)?;
        let attachments = self
            .resolve_attachments(user_id, &req.attachment_asset_ids, SECRET_PURPOSES, content::MAX_ATTACHMENTS)
            .await?;
        let mut draft = Draft {
            client_id: Some(req.client_id.clone()),
            attachments,
            mls: Some(MlsContent {
                epoch: req.epoch,
                device_id,
                ciphertext: req.ciphertext.clone(),
                control: req.control,
            }),
            ..Draft::from_user(msg::ENCRYPTED, user_id)
        };
        if !req.control {
            draft = self.with_notifications(&access.conv, draft).await?;
        } else {
            draft.notify = Notify::Silent;
        }
        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        // The conversation lock orders this against commits' sends; the
        // epoch row against the commits themselves.
        let epoch: i64 = sqlx::query_scalar("SELECT epoch FROM chat_mls_groups WHERE conversation_id = $1 FOR SHARE")
            .bind(conversation_id)
            .fetch_one(&mut *tx)
            .await?;
        if epoch != req.epoch {
            return Err(stale_epoch());
        }
        ensure_group_is_current(&mut tx, conversation_id, epoch).await?;
        let posted = self.post(&mut tx, &mut conv, draft).await?;
        tx.commit().await?;
        self.announce(&posted).await;
        Ok((access, posted.row, posted.duplicate))
    }

    /// The messages unsent after number `after`, with their numbers, and
    /// whether there are more.
    pub(crate) async fn list_unsent(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        after: i64,
    ) -> AppResult<(Vec<(i64, Uuid)>, bool)> {
        self.secret_access(user_id, conversation_id).await?;
        let mut unsent: Vec<(i64, Uuid)> = sqlx::query_as(
            "SELECT number, message_id FROM chat_mls_unsent WHERE conversation_id = $1 AND number > $2
             ORDER BY number LIMIT $3",
        )
        .bind(conversation_id)
        .bind(after)
        .bind(UNSENT_PAGE as i64 + 1)
        .fetch_all(&self.core.db)
        .await?;
        let has_more = unsent.len() > UNSENT_PAGE;
        unsent.truncate(UNSENT_PAGE);
        Ok((unsent, has_more))
    }
}

/// Numbers an unsent message of a secret talk, for the devices that read it
/// before. The caller holds the conversation's row lock, so a number is
/// visible only after every smaller one.
pub(crate) async fn note_unsent(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    message_id: Uuid,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO chat_mls_unsent (conversation_id, number, message_id)
         SELECT $1, COALESCE(max(number), 0) + 1, $2 FROM chat_mls_unsent WHERE conversation_id = $1",
    )
    .bind(conversation_id)
    .bind(message_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// The MLS group of a secret talk that was just made, before its first commit.
pub(crate) async fn create_mls_group(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid) -> AppResult<()> {
    sqlx::query("INSERT INTO chat_mls_groups (conversation_id) VALUES ($1)")
        .bind(conversation_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Fails with `GROUP_CHANGED` unless every one of these devices is a live one
/// of a member. The caller holds the conversation's row lock.
async fn ensure_all_belong(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    device_ids: &[Uuid],
) -> AppResult<()> {
    let belong: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT count(*) FROM chat_mls_devices d
         JOIN chat_members m ON m.conversation_id = $1 AND m.user_id = d.user_id
         WHERE d.id = ANY($2) AND {LIVE}"
    )))
    .bind(conversation_id)
    .bind(device_ids)
    .fetch_one(&mut **tx)
    .await?;
    if belong == device_ids.len() as i64 { Ok(()) } else { Err(group_changed()) }
}

/// [`ensure_all_belong`] of the devices the group has at `epoch`, by the
/// commit that led there.
async fn ensure_group_is_current(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    epoch: i64,
) -> AppResult<()> {
    let device_ids: Option<Vec<Uuid>> =
        sqlx::query_scalar("SELECT device_ids FROM chat_mls_commits WHERE conversation_id = $1 AND epoch = $2 - 1")
            .bind(conversation_id)
            .bind(epoch)
            .fetch_optional(&mut **tx)
            .await?;
    match device_ids {
        Some(device_ids) => ensure_all_belong(tx, conversation_id, &device_ids).await,
        // There is no group yet for anything to be encrypted to.
        None => Err(stale_epoch()),
    }
}

/// What a commit does to the group's name; whether the group is given another
/// one. The server cannot read it and goes by its digest: another one than the
/// group was last given is the owner's and the admins' to give, and the same
/// one may be put back by anybody (the group had started over on a device that
/// did not know it). The other devices compare the digest with the group they
/// get. The caller holds the conversation's row lock.
async fn note_name(
    tx: &mut Transaction<'_, Postgres>,
    conv: &ConversationRow,
    user_id: Uuid,
    new: &CommitIn,
) -> AppResult<bool> {
    let Some(digest) = &new.name_digest else { return Ok(false) };
    ensure!(
        conv.kind == kind::SECRET_GROUP && digest.len() == NAME_DIGEST_BYTES,
        invalid,
        "COMMIT_INVALID",
        "only a group has a name, told by a digest of it"
    );
    if !new.restart {
        let before: Option<Vec<u8>> = sqlx::query_scalar(
            "SELECT name_digest FROM chat_mls_commits WHERE conversation_id = $1 AND epoch = $2 - 1",
        )
        .bind(conv.id)
        .bind(new.epoch)
        .fetch_optional(&mut **tx)
        .await?
        .flatten();
        if before.as_ref() != Some(digest) {
            // It carries the name, for every device of the epoch it was made in.
            ensure_group_is_current(tx, conv.id, new.epoch).await?;
        }
    }
    let known: Option<Vec<u8>> =
        sqlx::query_scalar("SELECT name_digest FROM chat_mls_groups WHERE conversation_id = $1")
            .bind(conv.id)
            .fetch_one(&mut **tx)
            .await?;
    if known.as_ref() == Some(digest) {
        return Ok(false);
    }
    let me = access::member_in_tx(tx, conv.id, user_id).await?.ok_or_else(conversation_not_found)?;
    if !me.manages() {
        return Err(not_allowed());
    }
    sqlx::query("UPDATE chat_mls_groups SET name_digest = $2 WHERE conversation_id = $1")
        .bind(conv.id)
        .bind(digest)
        .execute(&mut **tx)
        .await?;
    Ok(true)
}

/// What a member who left still had to fetch: nobody keeps commits for their
/// devices any more, and no welcome waits for them.
pub(crate) async fn forget_member_tx(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_id: Uuid,
) -> AppResult<()> {
    for table in ["chat_mls_positions", "chat_mls_welcomes"] {
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "DELETE FROM {table} t USING chat_mls_devices d
             WHERE t.conversation_id = $1 AND d.id = t.device_id AND d.user_id = $2"
        )))
        .bind(conversation_id)
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
    }
    Ok(())
}

/// Keeps a commit's welcome for the devices it adds; one that waited for a
/// device before is of no use to it any more.
async fn store_welcome(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    epoch: i64,
    new: &CommitIn,
) -> AppResult<()> {
    sqlx::query("INSERT INTO chat_mls_welcome_messages (conversation_id, epoch, data) VALUES ($1, $2, $3)")
        .bind(conversation_id)
        .bind(epoch)
        .bind(&new.welcome)
        .execute(&mut **tx)
        .await?;
    let (devices, key_packages): (Vec<Uuid>, Vec<Uuid>) = new.welcomed.iter().copied().unzip();
    sqlx::query(
        "INSERT INTO chat_mls_welcomes (device_id, conversation_id, epoch, key_package_id)
         SELECT device_id, $1, $2, key_package_id FROM unnest($3::uuid[], $4::uuid[]) AS added (device_id, key_package_id)
         ON CONFLICT (device_id, conversation_id)
         DO UPDATE SET epoch = EXCLUDED.epoch, key_package_id = EXCLUDED.key_package_id, created_at = now()",
    )
    .bind(conversation_id)
    .bind(epoch)
    .bind(&devices)
    .bind(&key_packages)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Where a device that was just added (or has just committed) is in the
/// group. What the device itself said stays: it may have older messages to
/// read before it joins anew.
async fn note_position(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    device_id: Uuid,
    epoch: i64,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO chat_mls_positions (conversation_id, device_id, epoch) VALUES ($1, $2, $3)
         ON CONFLICT (conversation_id, device_id) DO NOTHING",
    )
    .bind(conversation_id)
    .bind(device_id)
    .bind(epoch)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Deletes the commits of these secret talks that every signed-in device has
/// applied, and the oldest ones beyond [`MAX_COMMIT_BYTES`]. The newest stays:
/// it names the devices of the group. A device whose next commit is gone
/// joins the group anew.
async fn prune_commits(tx: &mut Transaction<'_, Postgres>, conversation_ids: &[Uuid]) -> AppResult<()> {
    if conversation_ids.is_empty() {
        return Ok(());
    }
    // Commits, reports and the sweep take turns on the group's row.
    sqlx::query("SELECT 1 FROM chat_mls_groups WHERE conversation_id = ANY($1) ORDER BY conversation_id FOR UPDATE")
        .bind(conversation_ids)
        .execute(&mut **tx)
        .await?;
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "DELETE FROM chat_mls_commits c
         USING chat_mls_groups g,
               (SELECT x.conversation_id, x.epoch,
                       sum(octet_length(x.data)) OVER (PARTITION BY x.conversation_id ORDER BY x.epoch DESC) AS bytes
                FROM chat_mls_commits x WHERE x.conversation_id = ANY($1)) s
         WHERE g.conversation_id = c.conversation_id
           AND s.conversation_id = c.conversation_id AND s.epoch = c.epoch
           AND c.epoch < g.epoch - 1
           AND (s.bytes > $2 OR NOT EXISTS (
               SELECT 1 FROM chat_mls_positions p JOIN chat_mls_devices d ON d.id = p.device_id
               WHERE p.conversation_id = c.conversation_id AND p.epoch <= c.epoch AND {LIVE}))"
    )))
    .bind(conversation_ids)
    .bind(MAX_COMMIT_BYTES)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
