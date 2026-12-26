//! Background work of the notify domain: the event consumer, the push job
//! runner, the retention sweep, account deletion and data export.
use std::time::Duration;

use async_trait::async_trait;
use tokuly_core::{
    events::{self, ConsumeOptions},
    export::DataExporter,
    jobs::{JobKind, Kind, Schedule, Tick, Turns},
    prelude::*,
};

use crate::{
    Notify,
    consumer::{CONSUMER_NAME, TOPICS},
    delivery::{Push, PushJob, SERVE, UrgentPush},
    devices,
    inbox::{NotificationRow, Withheld, not_withheld, notification_columns, without_places},
    warnings,
};

/// Removes what is past its keep-by date, every hour.
struct Retention;

impl Kind for Retention {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notify.retention");
}

/// Rows deleted per statement, so a large backlog never holds one long lock.
const SWEEP_BATCH: i64 = 5000;
/// Handled-event markers are kept a day longer than the event stream keeps
/// events (7 days): after that a redelivery is impossible.
const PROCESSED_EVENT_DAYS: i32 = 8;

/// What one retention sweep removed.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct RetentionReport {
    pub notifications: u64,
    pub processed_events: u64,
    /// Markers of withdrawn content (`notify_withdrawn`).
    pub withdrawn: u64,
    /// The latest edits of comments (`notify_edits`).
    pub edits: u64,
    /// The latest audience changes of content (`notify_audiences`).
    pub audiences: u64,
    /// Which devices a push was done with (`notify_push_done`).
    pub pushes_done: u64,
    pub devices: u64,
}

impl Notify {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let notify = self.clone();
        // Run again after it was done: every device is written down as done, so
        // nothing is sent. A process that dies between a push service's yes
        // and writing it down sends to that device again, where a notification
        // with a collapse key takes the place of the first.
        let push = move |job: PushJob| {
            let notify = notify.clone();
            async move { notify.run_push_job(job).await }
        };
        self.core.jobs.serve(UrgentPush, SERVE, push.clone());
        self.core.jobs.serve(Push, SERVE, push);
        self.register_ended_jobs();
        let notify = self.clone();
        self.core.jobs.every(Retention, Schedule::HourlyAt(22), move || {
            let notify = notify.clone();
            async move {
                let report = notify.run_retention().await?;
                if report != RetentionReport::default() {
                    tracing::info!(?report, "notify retention sweep");
                }
                Ok(())
            }
        });
    }

    /// Starts the event consumer (worker processes only).
    pub fn spawn_workers(&self) {
        let notify = self.clone();
        tokio::spawn(async move {
            let handler = notify.clone();
            events::consume(
                notify.core.bus.clone(),
                CONSUMER_NAME,
                TOPICS,
                // A call or an SOS may be what a killed process was reading, or
                // stand behind it in the partition.
                ConsumeOptions { lease: Duration::from_secs(9), ..Default::default() },
                notify.core.shutdown.clone(),
                move |event| {
                    let notify = handler.clone();
                    async move { notify.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Removes what is past its keep-by date: inbox entries older than the
    /// retention period, markers of long-handled events, and push
    /// registrations whose session ended.
    ///
    /// The steps have nothing to do with each other: each has its turn.
    pub async fn run_retention(&self) -> AppResult<RetentionReport> {
        let mut report = RetentionReport::default();
        let mut turns = Turns::new("notify retention");
        let kept = self.cfg.notify_retention_days as i32;
        let inbox = self.sweep(
            "DELETE FROM notifications WHERE id IN (
                 SELECT id FROM notifications WHERE occurred_at < now() - make_interval(days => $1) LIMIT $2
             )",
            kept,
        );
        report.notifications = turns.took("notifications", inbox.await).unwrap_or(0);
        let handled = self.sweep(
            "DELETE FROM notify_processed_events WHERE event_id IN (
                 SELECT event_id FROM notify_processed_events WHERE processed_at < now() - make_interval(days => $1) LIMIT $2
             )",
            PROCESSED_EVENT_DAYS,
        );
        report.processed_events = turns.took("processed events", handled.await).unwrap_or(0);
        // A request or push about withdrawn content cannot arrive later
        // than any other event, so the markers are kept as long.
        let withdrawn = self.sweep(
            "DELETE FROM notify_withdrawn WHERE ref_id IN (
                 SELECT ref_id FROM notify_withdrawn WHERE withdrawn_at < now() - make_interval(days => $1) LIMIT $2
             )",
            PROCESSED_EVENT_DAYS,
        );
        report.withdrawn = turns.took("withdrawn content", withdrawn.await).unwrap_or(0);
        // Likewise the latest edit of a comment: a request or push from
        // before it cannot arrive later than any other event.
        let edits = self.sweep(
            "DELETE FROM notify_edits WHERE ref_id IN (
                 SELECT ref_id FROM notify_edits WHERE recorded_at < now() - make_interval(days => $1) LIMIT $2
             )",
            PROCESSED_EVENT_DAYS,
        );
        report.edits = turns.took("edits", edits.await).unwrap_or(0);
        // And the latest change of who may see something.
        let audiences = self.sweep(
            "DELETE FROM notify_audiences WHERE ref_id IN (
                 SELECT ref_id FROM notify_audiences WHERE recorded_at < now() - make_interval(days => $1) LIMIT $2
             )",
            PROCESSED_EVENT_DAYS,
        );
        report.audiences = turns.took("audiences", audiences.await).unwrap_or(0);
        // A push older than this is not sent any more, nor again.
        let pushes = self.sweep(
            "DELETE FROM notify_push_done WHERE ctid = ANY (ARRAY(
                 SELECT ctid FROM notify_push_done
                 WHERE done_at < now() - make_interval(days => 1, secs => $1) LIMIT $2
             ))",
            f64::from(self.cfg.push_ttl_seconds),
        );
        report.pushes_done = turns.took("pushes done", pushes.await).unwrap_or(0);
        report.devices = turns.took("devices", devices::sweep_ended_sessions(&self.core).await).unwrap_or(0);
        turns.end().map(|()| report)
    }

    /// Runs `statement`, which deletes up to `$2` rows older than `age`
    /// (`$1`), until none are left; how many went.
    async fn sweep<'q, A>(&self, statement: &'static str, age: A) -> AppResult<u64>
    where
        A: sqlx::Encode<'q, sqlx::Postgres> + sqlx::Type<sqlx::Postgres> + Copy + Send + 'q,
    {
        let mut gone = 0;
        loop {
            let done = sqlx::query(statement).bind(age).bind(SWEEP_BATCH).execute(&self.core.db).await?;
            gone += done.rows_affected();
            if done.rows_affected() < SWEEP_BATCH as u64 {
                return Ok(gone);
            }
        }
    }

    /// Handles `identity.user.deleted`: removes everything about the user,
    /// including what they caused in other people's inboxes (those entries
    /// carry their name).
    pub async fn purge_user(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        sqlx::query("DELETE FROM notifications WHERE user_id = $1 OR actor_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        // The texts of their edited comments, and their name in the mentions of others'.
        sqlx::query("DELETE FROM notify_edits WHERE author_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query(
            "UPDATE notify_edits SET owner_id = NULL, owner_kind = NULL, owner_title_ja = NULL, owner_title_en = NULL
             WHERE owner_id = $1",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query(
            "UPDATE notify_edits SET mentioned = array_remove(mentioned, $1) WHERE mentioned @> ARRAY[$1]::uuid[]",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        // Who may see their content, and their name among who may see others'.
        sqlx::query("DELETE FROM notify_audiences WHERE owner_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query(
            "UPDATE notify_audiences SET visible_to = array_remove(visible_to, $1) WHERE visible_to @> ARRAY[$1]::uuid[]",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("DELETE FROM notify_mutes WHERE user_id = $1 OR muted_user_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM notify_blocks WHERE user_id = $1 OR blocked_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM notify_category_prefs WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM notify_settings WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM notify_shown WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM push_devices WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(())
    }
}

/// The notify section of a personal data export.
pub(crate) struct NotifyExporter {
    pub core: Core,
}

/// An inbox entry in the archive.
fn exported(row: &NotificationRow) -> serde_json::Value {
    serde_json::json!({
        "id": row.id,
        "kind": row.kind,
        "category": row.category,
        "actor_id": row.shown_actor_id(),
        "title_ja": row.title_ja,
        "title_en": row.title_en,
        "body_ja": row.body_ja,
        "body_en": row.body_en,
        "image_url": row.image_url,
        "path": row.path,
        "collapse_key": row.collapse_key,
        "data": row.data,
        "urgent": row.urgent,
        "group_count": row.group_count,
        "read_at": row.read_at,
        "occurred_at": row.occurred_at,
    })
}

/// Runs a query that returns one JSON document.
async fn json(core: &Core, sql: &'static str, user_id: Uuid) -> AppResult<serde_json::Value> {
    Ok(sqlx::query_scalar(sql).bind(user_id).fetch_one(&core.db).await?)
}

#[async_trait]
impl DataExporter for NotifyExporter {
    fn name(&self) -> &'static str {
        "notify"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let core = &self.core;
        // As the inbox shows it: what is kept from the user is in neither.
        let withheld = Withheld::of(core, user_id).await?;
        let mut rows: Vec<NotificationRow> = sqlx::query_as(concat!(
            "SELECT ",
            notification_columns!(),
            " FROM notifications WHERE user_id = $1",
            not_withheld!("$2"),
            "ORDER BY occurred_at DESC"
        ))
        .bind(user_id)
        .bind(withheld.ids())
        .fetch_all(&core.db)
        .await?;
        warnings::cover(core, user_id, &mut rows).await?;
        without_places(core, user_id, &mut rows).await?;
        let notifications: Vec<serde_json::Value> = rows.iter().map(exported).collect();
        let settings = json(
            core,
            "SELECT COALESCE((
                 SELECT to_jsonb(s) FROM (
                     SELECT push_paused, push_paused_until, quiet_enabled, quiet_start_minute, quiet_end_minute
                     FROM notify_settings WHERE user_id = $1
                 ) s
             ), '{}'::jsonb)",
            user_id,
        )
        .await?;
        let categories = json(
            core,
            "SELECT COALESCE(jsonb_agg(to_jsonb(c) ORDER BY c.category), '[]'::jsonb) FROM (
                 SELECT category, inbox, push FROM notify_category_prefs WHERE user_id = $1
             ) c",
            user_id,
        )
        .await?;
        let mutes = json(
            core,
            "SELECT COALESCE(jsonb_agg(to_jsonb(m) ORDER BY m.muted_at DESC), '[]'::jsonb) FROM (
                 SELECT muted_user_id, created_at AS muted_at FROM notify_mutes WHERE user_id = $1 AND muted
             ) m",
            user_id,
        )
        .await?;
        // Tokens and keys are credentials for reaching a device, not data
        // about the user; they stay out of the archive.
        let devices = json(
            core,
            "SELECT COALESCE(jsonb_agg(to_jsonb(d) ORDER BY d.created_at DESC), '[]'::jsonb) FROM (
                 SELECT id, channel, platform, locale, device_name, created_at, last_delivered_at
                 FROM push_devices WHERE user_id = $1
             ) d",
            user_id,
        )
        .await?;
        Ok(serde_json::json!({
            "notifications": notifications,
            "settings": settings,
            "category_preferences": categories,
            "muted_users": mutes,
            "push_devices": devices,
        }))
    }
}
