//! Who federates: the opt-in, the account keys, the server's own key, and
//! the settings the owner sees.
//!
//! An account federates while all of these hold, checked whenever it is
//! served or something of it is sent: the server federates, the owner
//! turned it on, and the account is in good standing (not suspended, not
//! deleted). Turning it off — or erasing the account — tells
//! the followers' servers the actor is gone (`Delete(Person)`, which takes
//! its notes with it there); the key stays until that is delivered.
//!
//! A suspended account is hidden, not gone ([`crate::standing`]): it still has an
//! actor, which says that it is suspended ([`Federation::presented`]).
use std::{sync::Arc, time::Duration};

use serde::{Deserialize, Serialize};
use sha2::{Digest as _, Sha256};
use sqlx::{PgExecutor, Postgres, Transaction};
use tokuly_core::{
    events::Event,
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};
use tokuly_identity::moves;
use tokuly_proto::federation::{FederationSettings, FederationUnavailableReason};

use crate::{
    Federation,
    delivery::{self, Audience, Outgoing},
    documents::{self, Face, LocalActor, MovedTo},
    follow_requests::{self, ApproveWaiting, ApproveWaitingJob, hold_followers},
    handover,
    keys::{ACCOUNT_KEY_LABEL, INSTANCE_KEY_LABEL, SigningKey},
    standing,
};

/// Changes of the setting one account may make per hour (each on makes a key).
const SETTING_CHANGES_PER_HOUR: u32 = 10;
/// Key rotations one account may make per day (each tells every follower's server).
const ROTATIONS_PER_DAY: u32 = 3;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct AccountRow {
    pub user_id: Uuid,
    pub actor_id: Uuid,
    pub enabled: bool,
    pub key_name: String,
    pub private_key: Vec<u8>,
    pub public_key_pem: String,
    pub key_created_at: Time,
}

const ACCOUNT_COLUMNS: &str = "user_id, actor_id, enabled, key_name, private_key, public_key_pem, key_created_at";

/// How many accounts elsewhere follow an account here (without those that
/// moved), and how many it follows there. Stored: the triggers of
/// `federation_followers` and `federation_following` keep it what their rows say, and the view leaves out what is left of
/// a server that is being cleared away ([`crate::clearing`]).
#[derive(Debug, Clone, Copy, Default, sqlx::FromRow)]
pub(crate) struct FollowCounts {
    pub followers: i64,
    pub following: i64,
    /// Asked, and not answered yet.
    pub following_pending: i64,
}

pub(crate) async fn follow_counts<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<FollowCounts> {
    let counts: Option<FollowCounts> = sqlx::query_as(
        "SELECT followers, following, following_pending FROM federation_current_follow_counts WHERE user_id = $1",
    )
    .bind(user_id)
    .fetch_optional(executor)
    .await?;
    Ok(counts.unwrap_or_default())
}

/// The public face of an account.
#[derive(Debug, sqlx::FromRow)]
struct UserRow {
    handle: String,
    display_name: String,
    bot: bool,
    suspended: bool,
}

/// Makes a key off the async threads (RSA key generation takes a while).
async fn generate_key() -> AppResult<SigningKey> {
    tokio::task::spawn_blocking(SigningKey::generate)
        .await
        .map_err(|e| AppError::internal(anyhow::anyhow!("key generation: {e}")))?
        .map_err(AppError::internal)
}

impl Federation {
    pub(crate) async fn account(&self, user_id: Uuid) -> AppResult<Option<AccountRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {ACCOUNT_COLUMNS} FROM federation_accounts WHERE user_id = $1"
        )))
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// The account, if it federates now (see the module documentation).
    pub(crate) async fn federating(&self, user_id: Uuid) -> AppResult<Option<LocalActor>> {
        Ok(self.presented(user_id).await?.filter(|account| !account.suspended))
    }

    /// The account, if other servers may know it now: it federates, or would but for
    /// its suspension.
    pub(crate) async fn presented(&self, user_id: Uuid) -> AppResult<Option<LocalActor>> {
        match self.cfg.enabled {
            true => self.actor(user_id, false).await,
            false => Ok(None),
        }
    }

    /// The account as other servers may know it while this one federates; `once_on`: as they will once it federates, which it does not yet.
    async fn actor(&self, user_id: Uuid, once_on: bool) -> AppResult<Option<LocalActor>> {
        let Some(account) = self.account(user_id).await?.filter(|account| account.enabled || once_on) else {
            return Ok(None);
        };
        let user: Option<UserRow> = sqlx::query_as(
            "SELECT handle::text AS handle, display_name, bot, banned_at IS NOT NULL AS suspended FROM users
             WHERE id = $1 AND deleted_at IS NULL",
        )
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(user) = user else { return Ok(None) };
        let summary = tokuly_identity::summary(&self.core, user_id).await?;
        let moved = moves::moved_to(&self.core.db, user_id).await?;
        let locked = !tokuly_social::audience::locked_among(&self.core, &[user_id]).await?.is_empty();
        let avatar_url = summary.avatar.as_option().map(|image| image.url.clone()).filter(|url| !url.is_empty());
        Ok(Some(LocalActor {
            key_name: account.key_name,
            id: user_id,
            actor_id: account.actor_id,
            handle: user.handle,
            display_name: user.display_name,
            bot: user.bot,
            avatar_url,
            public_key_pem: account.public_key_pem,
            locked,
            suspended: user.suspended,
            moved: moved.map(|moved| MovedTo { uri: moved.target_uri, at: moved.moved_at }),
            also_known_as: self.aliases_of(user_id).await?,
        }))
    }

    /// The account's actor document as it is now.
    pub(crate) async fn actor_document(&self, account: &LocalActor) -> AppResult<serde_json::Value> {
        let face = if account.suspended { None } else { self.identity.public_face(account.id).await? };
        let face = face.map(|face| Face {
            bio: face.bio,
            header_url: face.banner.map(|image| image.url).filter(|url| !url.is_empty()),
            links: face.links.into_iter().map(|link| (link.title, link.url)).collect(),
            joined_at: face.joined_at,
        });
        Ok(documents::actor(&self.urls, account, face.as_ref()))
    }

    /// The account with this handle, as [`Self::presented`].
    pub(crate) async fn presented_by_handle(&self, handle: &str) -> AppResult<Option<LocalActor>> {
        let id: Option<Uuid> = sqlx::query_scalar("SELECT id FROM users WHERE handle = $1::citext")
            .bind(handle)
            .fetch_optional(&self.core.db)
            .await?;
        match id {
            Some(id) => self.presented(id).await,
            None => Ok(None),
        }
    }

    /// The account other servers know by `actor_id`, as [`Self::presented`].
    pub(crate) async fn presented_actor(&self, actor_id: Uuid) -> AppResult<Option<LocalActor>> {
        match self.account_of_actor(actor_id).await? {
            Some(user_id) => self.presented(user_id).await,
            None => Ok(None),
        }
    }

    /// The account other servers know by `actor_id`, whether it federates or not.
    pub(crate) async fn account_of_actor(&self, actor_id: Uuid) -> AppResult<Option<Uuid>> {
        Ok(sqlx::query_scalar("SELECT user_id FROM federation_accounts WHERE actor_id = $1")
            .bind(actor_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// The account's private key, unsealed.
    pub(crate) fn signing_key(&self, account: &AccountRow) -> AppResult<SigningKey> {
        self.unsealed(account.user_id, &account.private_key)
    }

    pub(crate) fn unsealed(&self, user_id: Uuid, private_key: &[u8]) -> AppResult<SigningKey> {
        let der = self
            .core
            .keys
            .open(ACCOUNT_KEY_LABEL, private_key)
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("the federation key of {user_id} does not open")))?;
        SigningKey::from_pkcs8(&der).map_err(AppError::internal)
    }

    /// The server's own key: made the first time it is needed, kept in memory after.
    pub(crate) async fn instance_key(&self) -> AppResult<Arc<SigningKey>> {
        self.instance_key
            .get_or_try_init(|| async {
                let load = || async {
                    let row: Option<(Vec<u8>,)> =
                        sqlx::query_as("SELECT private_key FROM federation_instance_key WHERE id = 1")
                            .fetch_optional(&self.core.db)
                            .await?;
                    AppResult::Ok(row)
                };
                if load().await?.is_none() {
                    let key = generate_key().await?;
                    let sealed = self.core.keys.seal(INSTANCE_KEY_LABEL, &key.to_pkcs8().map_err(AppError::internal)?);
                    // Two servers starting together: the first key stays.
                    sqlx::query(
                        "INSERT INTO federation_instance_key (id, private_key, public_key_pem) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING",
                    )
                    .bind(sealed)
                    .bind(key.public_key_pem().map_err(AppError::internal)?)
                    .execute(&self.core.db)
                    .await?;
                }
                let (sealed,) = load().await?.ok_or_else(|| AppError::internal(anyhow::anyhow!("the server's federation key is missing")))?;
                let der = self
                    .core
                    .keys
                    .open(INSTANCE_KEY_LABEL, &sealed)
                    .ok_or_else(|| AppError::internal(anyhow::anyhow!("the server's federation key does not open")))?;
                Ok(Arc::new(SigningKey::from_pkcs8(&der).map_err(AppError::internal)?))
            })
            .await
            .cloned()
    }

    pub(crate) async fn instance_public_key(&self) -> AppResult<String> {
        self.instance_key().await?.public_key_pem().map_err(AppError::internal)
    }

    /// Why no account can federate here, if none can.
    fn unavailable(&self) -> FederationUnavailableReason {
        match self.cfg.enabled {
            true => FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED,
            false => FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_SERVER,
        }
    }

    pub(crate) async fn settings(&self, user_id: Uuid) -> AppResult<FederationSettings> {
        let reason = self.unavailable();
        let account = self.account(user_id).await?.filter(|account| account.enabled);
        let handle: String = sqlx::query_scalar("SELECT handle::text FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_one(&self.core.db)
            .await?;
        let enabled =
            account.is_some() && reason == FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED;
        let counts = if enabled { follow_counts(&self.core.db, user_id).await? } else { FollowCounts::default() };
        Ok(FederationSettings {
            enabled,
            unavailable_reason: reason.into(),
            address: self.urls.address(&handle),
            actor_url: account
                .as_ref()
                .filter(|_| enabled)
                .map(|account| self.urls.actor(account.actor_id))
                .unwrap_or_default(),
            key_created_at: opt_ts(account.filter(|_| enabled).map(|account| account.key_created_at)),
            remote_follower_count: counts.followers.min(i32::MAX as i64) as i32,
            remote_following_count: (counts.following + counts.following_pending).min(i32::MAX as i64) as i32,
            ..Default::default()
        })
    }

    /// Turns federation on or off for the account.
    pub(crate) async fn set_enabled(&self, user_id: Uuid, enabled: bool) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(limits::FEDERATION_SETTING, user_id, SETTING_CHANGES_PER_HOUR, Duration::from_secs(3600))
            .await?;
        if !enabled {
            let mut tx = self.core.db.begin().await?;
            self.withdraw(&mut tx, user_id).await?;
            tx.commit().await?;
            return Ok(());
        }
        ensure!(self.cfg.enabled, precondition, "FEDERATION_UNAVAILABLE", "this server does not federate");
        if self.account(user_id).await?.is_none() {
            let key = generate_key().await?;
            let sealed = self.core.keys.seal(ACCOUNT_KEY_LABEL, &key.to_pkcs8().map_err(AppError::internal)?);
            // Two requests at once: the first key stays.
            sqlx::query(
                "INSERT INTO federation_accounts (user_id, private_key, public_key_pem) VALUES ($1, $2, $3)
                 ON CONFLICT (user_id) DO NOTHING",
            )
            .bind(user_id)
            .bind(sealed)
            .bind(key.public_key_pem().map_err(AppError::internal)?)
            .execute(&self.core.db)
            .await?;
        }
        // To its end, whoever hangs up: on, but with the servers not told, a Misskey would take nothing any more.
        let federation = self.clone();
        tokuly_core::to_end(async move { federation.turn_on(user_id).await }).await
    }

    /// Whoever did not take the farewell has the account as it was before it was turned off: every server it is still
    /// known to hears how it reads now, also of what was not sent any more then (another key, the end of a move).
    ///
    /// One transaction: from the cancelled farewell to the `Update` nothing is owed to the servers that were not told of
    /// the account's key, and the hourly pass lets go of a server nothing is owed to.
    async fn turn_on(&self, user_id: Uuid) -> AppResult<()> {
        // Read before the transaction, which asks no other domain.
        let actor = self.actor(user_id, true).await?.filter(|actor| !actor.suspended);
        let person = match &actor {
            Some(actor) => Some(self.actor_document(actor).await?),
            None => None,
        };
        let mut tx = self.core.db.begin().await?;
        let key = handover::lock(&mut tx, user_id).await?;
        let turned = sqlx::query(
            "UPDATE federation_accounts SET enabled = true, enabled_since = now(), disabled_at = NULL
             WHERE user_id = $1 AND NOT enabled",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        if turned.rows_affected() == 0 {
            return Ok(()); // on already, or its row was just made and nobody knows it
        }
        // The farewell of an earlier "off" must not arrive after this "on".
        sqlx::query(
            "UPDATE federation_deliveries SET status = 'cancelled', retry_at = NULL, completed_at = now()
             WHERE user_id = $1 AND kind = 'delete_actor' AND status IN ('pending', 'retrying')",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        if let (Some(actor), Some(person)) = (actor, person)
            && key.as_deref() == Some(actor.public_key_pem.as_str())
        {
            sqlx::query("UPDATE federation_accounts SET announced = $2, told_moved_to = $3 WHERE user_id = $1")
                .bind(user_id)
                .bind(digest_of(&person))
                .bind(actor.moved_to())
                .execute(&mut *tx)
                .await?;
            let update = documents::update_actor(&self.urls, actor.actor_id, person, new_id());
            handover::tell_everyone(&mut tx, user_id, &update).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Takes the account off the fediverse: its followers' servers are told
    /// it is gone, the servers of the accounts it follows that it stops
    /// following them; its followers, follows and publications here are
    /// dropped. Does nothing for an account that does not federate.
    pub(crate) async fn withdraw(&self, tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
        hold_followers(&mut *tx, user_id).await?;
        let account: Option<(bool, Uuid)> =
            sqlx::query_as("SELECT enabled, actor_id FROM federation_accounts WHERE user_id = $1 FOR UPDATE")
                .bind(user_id)
                .fetch_optional(&mut **tx)
                .await?;
        let Some((true, actor_id)) = account else { return Ok(()) };
        // The notes before the known servers, as an edit, a deletion and a vote lock them: each writes where the account
        // is known with its note in hand, and what one of them wrote before this is read below.
        sqlx::query("SELECT 1 FROM federation_notes WHERE author_id = $1 AND state = 'published' FOR UPDATE")
            .bind(user_id)
            .execute(&mut **tx)
            .await?;
        let inboxes = delivery::inboxes(tx, user_id, Audience::KnownTo).await?;
        handover::farewell_owed(tx, user_id).await?;
        let farewell = documents::delete_actor(&self.urls, actor_id, new_id());
        delivery::queue(tx, &Outgoing { user_id, kind: "delete_actor", activity: &farewell, note: None }, &inboxes)
            .await?;
        self.unfollow_all(tx, user_id, actor_id).await?;
        sqlx::query(
            "UPDATE federation_accounts SET enabled = false, disabled_at = now(), told_suspended = false WHERE user_id = $1",
        )
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
        sqlx::query("DELETE FROM federation_followers WHERE user_id = $1").bind(user_id).execute(&mut **tx).await?;
        follow_requests::end_all_to(tx, user_id).await?;
        delivery::forget_notes(tx, user_id, None).await?;
        for vote in standing::drop_held(tx, user_id).await? {
            self.vote_failed(tx, &vote).await?;
        }
        // The notes went with the actor; turned on again, they are not sent again. A server that does not take the farewell
        // still has them, and is told what becomes of them. No `Update` from before is the newest any more.
        sqlx::query(
            "UPDATE federation_notes SET state = 'left', newest_update = NULL
             WHERE author_id = $1 AND state = 'published'",
        )
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
        Ok(())
    }

    /// Replaces the account's key and tells every server that may know the one before
    /// ([`handover`]). The new key has an ID of its own, because Misskey goes on for hours
    /// with the key it last saw under an ID.
    pub(crate) async fn rotate_key(&self, user_id: Uuid) -> AppResult<()> {
        self.require_federating(user_id).await?;
        self.core
            .cache
            .rate_limit(limits::FEDERATION_ROTATE, user_id, ROTATIONS_PER_DAY, Duration::from_secs(24 * 3600))
            .await?;
        let key = generate_key().await?;
        let pem = key.public_key_pem().map_err(AppError::internal)?;
        let sealed = self.core.keys.seal(ACCOUNT_KEY_LABEL, &key.to_pkcs8().map_err(AppError::internal)?);
        let key_name = format!("key-{}", new_id());
        let (mut tx, person, actor) = loop {
            let Some(actor) = self.federating(user_id).await? else {
                bail!(precondition, "FEDERATION_OFF", "the account does not federate")
            };
            let actor = LocalActor { key_name: key_name.clone(), public_key_pem: pem.clone(), ..actor };
            let person = self.actor_document(&actor).await?;
            let mut tx = self.core.db.begin().await?;
            handover::lock(&mut tx, user_id).await?;
            // Moved, or came back, since the document was made: its `Update` would not be sent, and nobody told of the key.
            if moves::moved_to(&mut *tx, user_id).await?.map(|moved| moved.target_uri).as_deref() == actor.moved_to() {
                break (tx, person, actor);
            }
        };
        let digest = digest_of(&person);
        let announcement = documents::update_actor(&self.urls, actor.actor_id, person, new_id());
        // Suspended meanwhile: nobody would be told of the key.
        let former: Option<Uuid> = sqlx::query_scalar(
            "WITH replaced AS (
                 UPDATE federation_accounts SET private_key = $2, public_key_pem = $3, key_name = $5, key_created_at = now(), announced = $4,
                        told_moved_to = $6
                 WHERE user_id = $1 AND enabled AND NOT told_suspended RETURNING user_id, old.key_name, old.public_key_pem, old.private_key)
             INSERT INTO federation_former_keys (user_id, key_name, public_key_pem, private_key)
             SELECT user_id, key_name, public_key_pem, private_key FROM replaced
             RETURNING id",
        )
        .bind(user_id)
        .bind(sealed)
        .bind(&pem)
        .bind(digest)
        .bind(&key_name)
        .bind(actor.moved_to())
        .fetch_optional(&mut *tx)
        .await?;
        let Some(former) = former else { bail!(precondition, "FEDERATION_OFF", "the account does not federate") };
        let inboxes = delivery::inboxes(&mut tx, user_id, Audience::KnownTo).await?;
        handover::begin(&mut tx, user_id, former, &inboxes).await?;
        delivery::queue(
            &mut tx,
            &Outgoing { user_id, kind: "update_actor", activity: &announcement, note: None },
            &inboxes,
        )
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Something a profile shows changed ([`PROFILE_TOPICS`]): of an account
    /// that federates, its followers' servers are told a little later, once for
    /// all that changes meanwhile. An unlock also lets in who waits elsewhere.
    pub async fn on_profile_event(&self, event: &Event) -> AppResult<()> {
        let Ok(ProfileEvent { user_id, locked }) = event.data::<ProfileEvent>() else { return Ok(()) };
        if self.account(user_id).await?.is_none_or(|account| !account.enabled) {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let soon = EnqueueOptions { run_at: Some(chrono::Utc::now() + ANNOUNCE_AFTER) };
        jobs::enqueue(&mut tx, Announce, &AnnounceJob { user_id }, soon).await?;
        if self.cfg.enabled && locked == Some(false) {
            jobs::enqueue(&mut tx, ApproveWaiting, &ApproveWaitingJob { user_id }, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Has the followers' servers told, as soon as `tx` is committed, how the account reads then.
    pub(crate) async fn announce_soon(&self, tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
        jobs::enqueue(tx, Announce, &AnnounceJob { user_id }, EnqueueOptions::default()).await
    }

    /// Sends the account's actor to its followers' servers (`Update(Person)`)
    /// if it reads otherwise than when they were last told. Where the account lives is told to every server that knows
    /// it, in the transaction that changes it ([`crate::leaving`]). While the server does not federate this queues the
    /// same: that it could not be sent is written down where it is not ([`crate::missed`]).
    pub async fn announce_profile(&self, user_id: Uuid) -> AppResult<()> {
        let (mut tx, actor, person) = loop {
            let Some(actor) = self.actor(user_id, false).await?.filter(|actor| !actor.suspended) else {
                return Ok(());
            };
            let person = self.actor_document(&actor).await?;
            let mut tx = self.core.db.begin().await?;
            let changed = sqlx::query(
                "UPDATE federation_accounts SET announced = $2
                 WHERE user_id = $1 AND enabled AND public_key_pem = $3 AND announced IS DISTINCT FROM $2",
            )
            .bind(user_id)
            .bind(digest_of(&person))
            // A key replaced meanwhile was announced with the profile as it is.
            .bind(&actor.public_key_pem)
            .execute(&mut *tx)
            .await?;
            if changed.rows_affected() == 0 {
                return Ok(());
            }
            // Moved, or came back, since the document was made: its `Update` would not be sent.
            if moves::moved_to(&mut *tx, user_id).await?.map(|moved| moved.target_uri).as_deref() == actor.moved_to() {
                break (tx, actor, person);
            }
        };
        let announcement = documents::update_actor(&self.urls, actor.actor_id, person, new_id());
        let inboxes = delivery::inboxes(&mut tx, user_id, Audience::Profile).await?;
        delivery::queue(
            &mut tx,
            &Outgoing { user_id, kind: "update_actor", activity: &announcement, note: None },
            &inboxes,
        )
        .await?;
        tx.commit().await?;
        Ok(())
    }
}

/// The events after which a profile may read otherwise to someone signed out.
pub(crate) const PROFILE_TOPICS: &[&str] =
    &["identity.user.updated", "identity.user.privacy_changed", "social.follow.settings_changed"];

/// People change a picture, then a name, then a line of text.
const ANNOUNCE_AFTER: chrono::Duration = chrono::Duration::seconds(30);

#[derive(Deserialize)]
struct ProfileEvent {
    user_id: Uuid,
    /// Of `social.follow.settings_changed`.
    #[serde(default)]
    locked: Option<bool>,
}

/// The job that tells the followers' servers of a changed profile, one at a
/// time for an account.
pub(crate) struct Announce;

impl Kind for Announce {
    type Payload = AnnounceJob;
    const KIND: JobKind = JobKind::worker("federation.announce_profile");

    fn key(job: &AnnounceJob) -> Option<String> {
        Some(job.user_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct AnnounceJob {
    pub user_id: Uuid,
}

/// What `federation_accounts.announced` remembers of an actor document.
pub(crate) fn digest_of(person: &serde_json::Value) -> Vec<u8> {
    Sha256::digest(person.to_string()).to_vec()
}
