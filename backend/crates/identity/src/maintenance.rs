//! Background work and event payloads of the identity domain.
//!
//! Events emitted (see `docs/develop/backend/cross-domain.md`):
//! - `identity.user.created` — [`UserCreated`]
//! - `identity.user.birthdate_given` — [`BirthdateGiven`]
//! - `identity.user.reach_narrowed` — [`ReachNarrowed`]
//! - `identity.profile.updated` — [`crate::extras::ProfileUpdated`]
//! - `identity.user.updated`, `identity.user.status_changed`,
//!   `identity.user.privacy_changed`, `identity.user.deletion_requested`,
//!   `identity.user.email_verified`, `identity.user.deleted`,
//!   `identity.user.recovery_codes_revoked` — [`UserRef`]
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Retries, Schedule, ServeOptions, Tick},
    prelude::*,
    storage::Bucket,
};

pub use crate::totp::RECOVERY_CODES_REVOKED;
use crate::{
    Identity, link_check,
    session_source::{AccountChanged, RevokedSessions},
};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserCreated {
    pub user_id: Uuid,
    pub handle: String,
    /// Invite code entered at sign-up; empty when none.
    pub invite_code: String,
    /// Under 18 on the day of sign-up: start the account with the defaults
    /// for minors (`crate::age`). Absent in events from before the field.
    #[serde(default)]
    pub minor: bool,
    /// The age band on the day of sign-up, for defaults that differ between
    /// the bands (a locked account for 13–15). Absent in events from before
    /// the field: go by `minor`, as the youngest band.
    #[serde(default)]
    pub band: Option<crate::age::AgeBand>,
}

/// An account made before sign-up asked for a birthdate has given one, or
/// (once, migration `0101`) a minor gave it before the defaults for minors
/// came, or it changed (`replaces`): corrected by the person or a moderator,
/// asked for and waiting, or decided ([`crate::birthdate`]). A domain that starts new
/// minors with defaults of its own applies them now, by `minor` (the age on
/// that day), unless the person already chose otherwise. The defaults of an
/// adult, where they are wider, are for the person's own answer only: a
/// correction opens nothing the person did not open.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BirthdateGiven {
    pub user_id: Uuid,
    /// By the date the limits go by: while a change waits, a minor by either
    /// date is one.
    pub minor: bool,
    /// The age band on that day, by the same date; absent in events from before
    /// the field (go by `minor`, as the youngest band).
    #[serde(default)]
    pub band: Option<crate::age::AgeBand>,
    /// Set when it changed ([`crate::birthdate`]): the band whose limits
    /// applied until then ([`crate::age::AgeBand::Unknown`] without a
    /// birthdate). Absent for the account's own first answer.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub replaces: Option<crate::age::AgeBand>,
}

/// `identity.user.reach_narrowed`: an account turned out to be a minor's, or
/// an adult's that had counted as a minor's, so what one side had begun with
/// the other would be refused today. Whoever stores such beginnings (a
/// follow, a request, a question) asks
/// `tokuly_social::age_limits::retain_ended` which of them end, by the ages as
/// they are when the event is handled, and ends those like its owner would.
/// Not sent for a birthday: a minor who turns 18 keeps whom they know.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReachNarrowed {
    /// The account and the bots that go by its age, or a bot that was handed
    /// to somebody of another age.
    pub account_ids: Vec<Uuid>,
    pub begun_by: BegunBy,
}

pub const REACH_NARROWED: &str = "identity.user.reach_narrowed";

/// Which side began what [`ReachNarrowed`] may end.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BegunBy {
    /// Others began it with the account: it is a minor's.
    #[default]
    Others,
    /// The account began it with others: it is an adult's.
    Account,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserRef {
    pub user_id: Uuid,
}

/// How long a finished data export can be downloaded: the mailed link's
/// lifetime, and how long `ListDataExports` hands out new ones.
pub(crate) const EXPORT_LINK_LIFETIME: Duration = Duration::from_secs(7 * 24 * 3600);

/// Collects an account's data into the archive it can download.
pub(crate) struct Export;

impl Kind for Export {
    type Payload = ExportJob;
    const KIND: JobKind = JobKind::worker("identity.export");
    /// Whoever asked waits for a mail, and is told when it failed: not for long.
    const RETRIES: Retries = Retries { tries: 3, first: Duration::from_secs(10), longest: Duration::from_secs(60) };
    const WAS_ON_THE_BUS: bool = true;

    fn key(job: &ExportJob) -> Option<String> {
        Some(job.export_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportJob {
    pub export_id: Uuid,
    pub user_id: Uuid,
}

/// Topics identity's own consumer follows.
pub const ACCOUNT_TOPICS: &[&str] = &["identity.user.banned", "identity.user.deleted"];

/// Topics identity mails people about.
pub const MAIL_TOPICS: &[&str] = &[RECOVERY_CODES_REVOKED];

/// How long after an erasure the hourly sweep still looks for dead letters
/// about the account: a message in flight at the erasure is retried for up
/// to a couple of hours before it is buried.
const LATE_LETTERS: &str = "1 day";

/// Erases accounts whose deletion grace period ran out, and the dead letters about erased ones, every hour.
struct Purge;

impl Kind for Purge {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("identity.purge");
}

impl Identity {
    /// Handles one of [`ACCOUNT_TOPICS`]; the same result when an event
    /// arrives twice or late.
    pub async fn on_account_event(&self, event: &Event) -> AppResult<()> {
        match event.topic.as_str() {
            "identity.user.banned" => {
                self.sign_out_banned(event.data::<UserRef>()?.user_id, event.occurred_at).await?;
                Ok(())
            }
            "identity.user.deleted" => {
                self.core.erase_dead_letters_about(&[event.data::<UserRef>()?.user_id]).await?;
                Ok(())
            }
            _ => Ok(()),
        }
    }

    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let identity = self.clone();
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(Export, options, move |job: ExportJob| {
            let identity = identity.clone();
            async move { identity.run_export(job).await }
        });

        let identity = self.clone();
        let options = ServeOptions { concurrency: 4, time_limit: Duration::from_secs(15 * 60) };
        // Again after success: the links are checked, and not due for a week.
        self.core.jobs.serve(link_check::CheckLinks, options, move |job: link_check::LinkCheckJob| {
            let identity = identity.clone();
            async move { identity.check_profile_links(job.user_id).await.map(drop) }
        });

        let identity = self.clone();
        // Again after success: a check that waits is queued once.
        self.core.jobs.every(link_check::Recheck, Schedule::EveryHours(6, 39), move || {
            let identity = identity.clone();
            async move { identity.sweep_profile_links().await.map(drop) }
        });

        let identity = self.clone();
        // Again after success: the accounts are erased, and erased once.
        self.core.jobs.every(Purge, Schedule::HourlyAt(17), move || {
            let identity = identity.clone();
            async move {
                let purged = identity.purge_deleted_accounts().await;
                identity.erase_late_dead_letters().await?;
                let purged = purged?;
                if purged > 0 {
                    tracing::info!(count = purged, "purged deleted accounts");
                }
                Ok(())
            }
        });
    }

    /// Starts the identity workers: the consumer that
    /// signs banned accounts out and removes erased accounts' dead letters
    /// ([`Identity::on_account_event`]), the one that mails people
    /// ([`MAIL_TOPICS`]), the one that takes removed uploads off profiles
    /// ([`Identity::on_asset_deleted`]).
    pub fn spawn_workers(&self) {
        let identity = self.clone();
        let (bus, cancel) = (self.core.bus.clone(), self.core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "identity-sessions",
                ACCOUNT_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let identity = identity.clone();
                    async move { identity.on_account_event(&event).await }
                },
            )
            .await;
        });

        let identity = self.clone();
        let (bus, cancel) = (self.core.bus.clone(), self.core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(bus, "identity-mail", MAIL_TOPICS, ConsumeOptions::default(), cancel, move |event| {
                let identity = identity.clone();
                async move {
                    match event.topic.as_str() {
                        RECOVERY_CODES_REVOKED => identity.tell_recovery_codes_revoked(&event).await.map(|_| ()),
                        _ => Ok(()),
                    }
                }
            })
            .await;
        });

        let identity = self.clone();
        let (bus, cancel) = (self.core.bus.clone(), self.core.shutdown.clone());
        tokio::spawn(async move {
            let topics = &[tokuly_media::events::ASSET_DELETED];
            events::consume(bus, "identity-uploads", topics, ConsumeOptions::default(), cancel, move |event| {
                let identity = identity.clone();
                async move { identity.on_asset_deleted(&event).await }
            })
            .await;
        });
    }

    /// Erases accounts whose deletion grace period has passed. The row stays
    /// as an anonymous tombstone so references from other users' content
    /// (messages, comments) keep resolving to "deleted user"; every domain
    /// removes its own data on `identity.user.deleted`.
    pub async fn purge_deleted_accounts(&self) -> AppResult<u64> {
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM users WHERE deletion_scheduled_at <= now() AND deleted_at IS NULL ORDER BY deletion_scheduled_at LIMIT 100",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut purged = 0;
        for user_id in due {
            let mut tx = self.core.db.begin().await?;
            let handle: Option<String> = sqlx::query_scalar("SELECT handle::text FROM users WHERE id = $1 FOR UPDATE")
                .bind(user_id)
                .fetch_optional(&mut *tx)
                .await?;
            let done = sqlx::query(
                "UPDATE users SET
                    deleted_at = now(), handle = ('deleted-' || replace(id::text, '-', ''))::citext, display_name = '',
                    email = NULL, email_verified_at = NULL, password_hash = NULL, bio = '', avatar = NULL,
                    avatar_video_url = NULL, banner = NULL, birthdate = NULL, birthdate_on_record = NULL,
                    birthdate_asked = NULL, roles = '{}', verified = false, school_name = '',
                    status_emoji = '', status_text = '', status_set_at = NULL, status_expires_at = NULL,
                    totp_secret = NULL, totp_enabled_at = NULL, recovery_codes = NULL, recovery_code_hashes = '{}',
                    privacy = '{}', appearance = '{}', invited_by = NULL, attrs = '{}', answers_void_before = NULL
                 WHERE id = $1 AND deleted_at IS NULL AND deletion_scheduled_at <= now()",
            )
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
            if done.rows_affected() == 0 {
                continue; // cancelled in the meantime
            }
            let sessions: Vec<Uuid> = sqlx::query_scalar("DELETE FROM sessions WHERE user_id = $1 RETURNING id")
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
            for table in
                ["passkeys", "email_tokens", "security_events", "connections", "data_exports", "birthdate_changes"]
            {
                sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE user_id = $1")))
                    .bind(user_id)
                    .execute(&mut *tx)
                    .await?;
            }
            crate::extras::erase(&mut tx, user_id).await?;
            for slot in ["avatar", "banner", "avatar-video"] {
                tokuly_media::assets::detach_holder(&mut *tx, &crate::account_svc::profile_asset_holder(slot, user_id))
                    .await?;
            }
            sqlx::query("DELETE FROM profile_views WHERE viewed_id = $1 OR viewer_id = $1")
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
            events::emit(
                &mut *tx,
                "identity.user.deleted",
                Key::of("user", user_id),
                Some(user_id),
                &UserRef { user_id },
            )
            .await?;
            if let Some(handle) = &handle {
                // Nobody gets to answer to the departed account's handle right away.
                crate::users::hold_handle(&self.core, handle, user_id).await?;
            }
            tx.commit().await?;
            // Devices still open are signed out now, not when their access
            // token runs out: it would keep writing to the erased account.
            self.account_changed(AccountChanged::of(user_id)).await;
            self.sessions_revoked(RevokedSessions::of(sessions)).await?;
            purged += 1;
        }
        Ok(purged)
    }

    /// Removes dead letters about accounts erased in the last day: those
    /// buried after the `identity.user.deleted` consumer looked.
    pub async fn erase_late_dead_letters(&self) -> AppResult<usize> {
        let erased: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM users WHERE deleted_at > now() - $1::interval")
            .bind(LATE_LETTERS)
            .fetch_all(&self.core.db)
            .await?;
        self.core.erase_dead_letters_about(&erased).await
    }

    /// Builds the personal data archive and mails a download link.
    async fn run_export(&self, job: ExportJob) -> AppResult<()> {
        let core = &self.core;
        // A job may run again after it was done: one archive, one mail.
        let done: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM data_exports WHERE id = $1 AND status = 'ready')")
                .bind(job.export_id)
                .fetch_one(&core.db)
                .await?;
        if done {
            return Ok(());
        }
        let result: AppResult<(String, i64)> = async {
            let user = crate::users::get(core, job.user_id).await?;
            let me = self.me(&user).await?;
            let sessions = self.list_sessions(job.user_id, Uuid::nil()).await?;
            let settings = crate::settings::settings_from_json(&user.privacy, &user.appearance);
            let mut sections = serde_json::Map::new();
            let to_json =
                |v: &dyn Fn() -> Result<serde_json::Value, serde_json::Error>| v().unwrap_or(serde_json::Value::Null);
            sections.insert("account".into(), to_json(&|| serde_json::to_value(&me)));
            sections.insert("settings".into(), to_json(&|| serde_json::to_value(&settings)));
            sections.insert("birthdate_changes".into(), self.birthdate_export(job.user_id).await?);
            sections.insert("sessions".into(), to_json(&|| serde_json::to_value(&sessions)));
            for exporter in core.exporters.all() {
                match exporter.export(job.user_id).await {
                    Ok(data) => {
                        sections.insert(exporter.name().to_owned(), data);
                    }
                    Err(e) => {
                        tracing::warn!(section = exporter.name(), error = %e, "export section failed");
                        sections.insert(
                            exporter.name().to_owned(),
                            serde_json::json!({ "error": "export of this section failed" }),
                        );
                    }
                }
            }
            let archive = serde_json::json!({
                "format": "tokuly-export/1",
                "exported_at": chrono::Utc::now().to_rfc3339(),
                "user_id": job.user_id,
                "data": sections,
            });
            let bytes = serde_json::to_vec_pretty(&archive)
                .map_err(|e| AppError::internal(anyhow::anyhow!("export encode: {e}")))?;
            let size = bytes.len() as i64;
            let key = format!("exports/{}/{}.json", job.user_id, job.export_id);
            core.storage.put(Bucket::Private, &key, bytes, "application/json").await?;
            if let Some(email) = &user.email {
                let url = core.storage.presign_get(Bucket::Private, &key, EXPORT_LINK_LIFETIME).await?;
                self.send_data_export_mail(email, &user.locale, &url).await?;
            }
            Ok((key, size))
        }
        .await;
        match result {
            Ok((key, size)) => {
                let mut tx = core.db.begin().await?;
                sqlx::query("UPDATE data_exports SET status = 'ready', object_key = $2, size_bytes = $3, completed_at = now() WHERE id = $1")
                    .bind(job.export_id)
                    .bind(&key)
                    .bind(size)
                    .execute(&mut *tx)
                    .await?;
                events::emit(
                    &mut *tx,
                    "identity.export.ready",
                    Key::of("export", job.export_id),
                    Some(job.user_id),
                    &serde_json::json!({ "user_id": job.user_id, "export_id": job.export_id }),
                )
                .await?;
                tx.commit().await?;
                Ok(())
            }
            Err(e) => {
                sqlx::query("UPDATE data_exports SET status = 'failed', completed_at = now() WHERE id = $1")
                    .bind(job.export_id)
                    .execute(&core.db)
                    .await?;
                Err(e)
            }
        }
    }
}
