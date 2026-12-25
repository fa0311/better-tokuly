//! Push delivery: one background job per notification, fanned out to the
//! recipient's devices.
//!
//! The event consumer decides *whether* a notification is pushed and queues a
//! [`PushJob`]. This module does the sending: it loads the user's
//! registrations, writes the message in each device's language, hands it to
//! the device's [`PushChannel`](crate::push::PushChannel) and acts on what
//! the push service said.
//!
//! There is a job per recipient, not one for an audience: whoever tells many
//! people asks for one notification each, page by page, and the preferences,
//! mutes and limits of each recipient decide about theirs.
//!
//! Retries: when a push service is temporarily unreachable the job fails and
//! is run again with backoff. The devices it is done with are written down with
//! what became of them (`notify_push_done`), so another run only reaches those
//! still missing the message.
use std::{collections::HashSet, time::Duration};

use redis::AsyncCommands as _;
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    events,
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, ServeOptions},
    link_names::NamedLinks,
    outbound::{CallSignal, Emojis, Localized, TellsWhere},
    prelude::*,
};
use tokuly_proto::notify::{PushChannelKind, PushPreview};

use crate::{
    Notify, blocks, categories,
    devices::{self, DeliveryDevice},
    edits::{self, Current},
    inbox, preferences, preview,
    push::{PushMessage, PushOutcome, PushPriority},
    sanitize, warnings, withdraw,
};

/// The job that sends a notification to the devices of its recipient.
///
/// Urgent as a job (a killed process's is taken over in seconds): a push says
/// what happens now, a friend who arrived or a message, and a second one takes
/// the place of the first on the device.
pub struct Push;

impl Kind for Push {
    type Payload = PushJob;
    const KIND: JobKind = JobKind::worker("notify.push");
    /// Two and a half minutes: later it would not be news.
    const RETRIES: Retries = Retries { tries: 5, first: Duration::from_secs(10), longest: Duration::from_secs(80) };
    const WAS_ON_THE_BUS: bool = true;
    const URGENT: bool = true;

    fn key(job: &PushJob) -> Option<String> {
        Some(job.id.to_string())
    }
}

/// [`Push`] for what cannot wait ([`PushJob::cannot_wait`]): a call and an SOS.
/// A kind of its own, so that they have workers of their own and never stand
/// behind the thousands of an announcement.
pub struct UrgentPush;

impl Kind for UrgentPush {
    type Payload = PushJob;
    const KIND: JobKind = JobKind::worker("notify.push_urgent");
    /// About two hours, soon at first: an SOS is worth sending for as long as
    /// a push service is down. A ring ends with its own limit
    /// ([`PushJob::ttl_seconds`]).
    const RETRIES: Retries = Retries { tries: 64, first: Duration::from_secs(2), longest: Duration::from_secs(120) };
    const URGENT: bool = true;

    /// The signals of one call to one person are one job, and the last one
    /// counts: a ring that still waits, or that a process died with, never
    /// rings after the call was answered, declined or missed.
    fn key(job: &PushJob) -> Option<String> {
        Some(match (&job.call, &job.collapse_key) {
            (Some(_), Some(call)) => format!("{}:{call}", job.user_id),
            _ => job.id.to_string(),
        })
    }
}

/// A notification to push to every device of one user.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PushJob {
    /// Identifies this push across retries (the ID of the event behind it).
    pub id: Uuid,
    pub user_id: Uuid,
    /// Who caused it, when the recipient can block or mute them: a job is
    /// dropped when that happened while it waited. `None` for system notices.
    #[serde(default)]
    pub actor_id: Option<Uuid>,
    /// The inbox entry, when the notification has one.
    pub notification_id: Option<Uuid>,
    pub kind: String,
    pub category: String,
    pub title: Localized,
    pub body: Localized,
    pub image_url: Option<String>,
    pub path: String,
    pub collapse_key: Option<String>,
    /// Unread inbox entries at the time the notification was recorded.
    pub badge: i64,
    #[serde(default)]
    pub data: serde_json::Value,
    /// What the notification refers to, when it can be withdrawn: a job for
    /// withdrawn content sends nothing.
    #[serde(default)]
    pub refs: Vec<Uuid>,
    /// What it is about (type and ID): whether that is kept from the
    /// recipient by what it was made from is asked when the push is sent.
    #[serde(default)]
    pub subject: Option<(i32, Uuid)>,
    /// The producing domain marked the notification urgent (incoming call,
    /// SOS): delivered at the highest priority every channel offers.
    #[serde(default)]
    pub urgent: bool,
    /// The producer's text does not name `actor_id`, so no rendering may.
    #[serde(default)]
    pub actor_unnamed: bool,
    /// The notification rings a call on the device, or stops it ringing.
    #[serde(default)]
    pub call: Option<CallSignal>,
    /// The producer's limit on how late the push may arrive; never longer
    /// than `push_ttl_seconds` ([`Notify::ttl_of`]).
    #[serde(default)]
    pub ttl_seconds: Option<u32>,
    /// Devices that show it take it down then (`ended.rs`).
    #[serde(default)]
    pub shown_until: Option<Time>,
    /// It says where somebody was: whether the recipient may know that is
    /// asked when the push is sent.
    #[serde(default)]
    pub tells_where: Option<TellsWhere>,
    /// What comes before the subject's words, which are read when the push is
    /// sent (`NotificationRequest::quoting`).
    #[serde(default)]
    pub quoting: Option<Localized>,
    pub created_at: Time,
}

impl PushJob {
    /// The producer marked it urgent (an SOS, a ring), or it stops a ring.
    pub fn cannot_wait(&self) -> bool {
        self.urgent || self.call.is_some()
    }

    /// Whether it is worth sending however late: an SOS, which is urgent and
    /// has no limit of its own as a ring has.
    fn never_too_late(&self) -> bool {
        self.urgent && self.call.is_none() && self.ttl_seconds.is_none()
    }
}

/// What happened to the devices of one job run.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct DeliveryReport {
    /// A push service accepted the message.
    pub delivered: usize,
    /// Registrations removed: the token is dead or its session ended.
    pub removed: usize,
    /// Refused for good; not retried.
    pub rejected: usize,
    /// Temporarily unreachable; the job will run again for these.
    pub retry: usize,
    /// Nothing to do: already delivered by an earlier attempt, or the
    /// device's channel is not configured on this server.
    pub skipped: usize,
}

/// Longer than a push service may take to answer.
pub(crate) const SERVE: ServeOptions = ServeOptions { concurrency: 16, time_limit: Duration::from_secs(60) };

/// How insistently a job's notification is delivered: urgent requests and
/// calls at the top, then the time-critical categories, then everything else.
fn priority_of(job: &PushJob) -> PushPriority {
    if job.cannot_wait() {
        PushPriority::Urgent
    } else if categories::find(&job.category).is_some_and(|c| c.high_priority) {
        PushPriority::High
    } else {
        PushPriority::Normal
    }
}

/// Whether a registration on `channel` gets a push about a call (`call`).
///
/// A VoIP registration exists for ringing only: Apple ends an app that is
/// woken by a VoIP push and does not show a call. Where a session has one, it
/// rings instead of the session's ordinary APNs registration, so the phone
/// does not ring and show a notification at once. A ring stopped by another
/// device is told only to apps that run code for a push (FCM's data-only
/// messages); an iOS app ringing through CallKit is running and hears of it
/// from the server directly, and a browser has nothing ringing to stop.
fn reaches(channel: i32, call: Option<CallSignal>, session_has_voip: bool) -> bool {
    const FCM: i32 = PushChannelKind::PUSH_CHANNEL_KIND_FCM as i32;
    const APNS: i32 = PushChannelKind::PUSH_CHANNEL_KIND_APNS as i32;
    const APNS_VOIP: i32 = PushChannelKind::PUSH_CHANNEL_KIND_APNS_VOIP as i32;
    match (channel, call) {
        (APNS_VOIP, call) => call == Some(CallSignal::Ring),
        (APNS, Some(CallSignal::Ring)) => !session_has_voip,
        (FCM, _) => true,
        (_, Some(CallSignal::Stop)) => false,
        _ => true,
    }
}

/// Queues a push in the transaction that decides on it.
pub(crate) async fn enqueue_push(tx: &mut Transaction<'_, Postgres>, job: &PushJob) -> AppResult<()> {
    if job.cannot_wait() {
        jobs::enqueue(tx, UrgentPush, job, EnqueueOptions::default()).await
    } else {
        jobs::enqueue(tx, Push, job, EnqueueOptions::default()).await
    }
}

impl Notify {
    /// The handler of both push jobs: delivers, and fails the job when some
    /// device has to be tried again.
    pub async fn run_push_job(&self, job: PushJob) -> AppResult<()> {
        let report = self.deliver_push(&job).await?;
        ensure!(report.retry == 0, unavailable, "PUSH_RETRY", "{} device(s) could not be reached", report.retry);
        Ok(())
    }

    /// One delivery attempt to every device of the job's user that has not
    /// received the message yet.
    pub async fn deliver_push(&self, job: &PushJob) -> AppResult<DeliveryReport> {
        let mut report = DeliveryReport::default();
        let age = now() - job.created_at;
        if !job.never_too_late() && age.num_seconds() > i64::from(self.ttl_of(job)) {
            // Stuck behind an outage for longer than a push service would
            // have kept it: showing it now would only confuse.
            tracing::warn!(job = %job.id, kind = %job.kind, "push job expired before delivery");
            return Ok(report);
        }
        if withdraw::any_withdrawn(&self.core.db, &job.refs).await?
            || withdraw::hidden_since(&self.core.db, &job.refs, job.user_id, job.created_at).await?
        {
            // Deleted, taken down or hidden from the recipient while the push waited.
            return Ok(report);
        }
        if let Some(actor_id) = job.actor_id
            && blocks::silenced(&self.core.db, job.user_id, actor_id).await?
        {
            // Blocked or muted while the push waited.
            return Ok(report);
        }
        let replaced;
        let job = match self.replaced_by(job).await? {
            Some(newer) => {
                replaced = newer;
                &replaced
            }
            None => job,
        };
        if !self.core.subjects.withheld(job.subject, Some(job.user_id)).await?.is_empty() {
            // What it was made from closed or was restricted while the push waited.
            return Ok(report);
        }
        // A comment edited while the push waited: its text now, or nothing
        // for a mention the edit took out.
        let edited;
        let job = match edits::current(&self.core.db, &job.kind, job.user_id, &job.data).await? {
            Current::Unchanged => job,
            current => {
                let mut copy = job.clone();
                // A push is plain text: the names of the emoji stay in it.
                let mut emojis = Emojis::new();
                if !current.apply(&mut copy.kind, &mut copy.title, &mut copy.body, &mut emojis, &mut copy.data) {
                    return Ok(report);
                }
                edited = copy;
                &edited
            }
        };
        let devices = devices::for_delivery(&self.core, job.user_id).await?;
        if devices.is_empty() {
            return Ok(report);
        }
        // While the push waited, a content warning may have been put over the
        // quoted words, or the recipient may have stopped having the place.
        let mut job = job.clone();
        warnings::cover(&self.core, job.user_id, std::slice::from_mut(&mut job)).await?;
        let tells = job.tells_where.take();
        inbox::settle_place(&self.core, job.user_id, tells.as_ref(), &mut job.title, &mut job.body, &mut job.path)
            .await?;
        if let Some(lead) = job.quoting.take() {
            let words = match job.subject {
                Some(subject) => self.core.subjects.words(subject, job.user_id).await?,
                None => None,
            };
            // Gone, or not theirs to read any more.
            let Some(words) = words else { return Ok(report) };
            job.body = sanitize::clean_body(&Localized::new(lead.ja + &words.text.ja, lead.en + &words.text.en));
            job.image_url = words.image_url;
        }
        let job = &job;
        let account_locale = inbox::locale_of(&self.core, job.user_id).await?;
        // Read now rather than when the push was queued: a change to what
        // pushes show applies to everything not yet sent.
        let preview = preferences::push_preview_of(&self.core, job.user_id).await?;
        // A sender-only push never shows more than the full one: an actor
        // the producer's text leaves unnamed stays unnamed.
        let actor_name = match (preview, job.actor_id) {
            (PushPreview::PUSH_PREVIEW_SENDER_ONLY, Some(actor_id)) if !job.actor_unnamed => {
                self.actor_name(actor_id).await?
            }
            _ => None,
        };
        // Asked now, once for every language: what the links name is what the
        // recipient may see as the push leaves. A push that says less than the
        // text shows no link.
        let texts = match preview {
            PushPreview::PUSH_PREVIEW_SENDER_ONLY | PushPreview::PUSH_PREVIEW_HIDDEN => Vec::new(),
            _ => vec![job.title.ja.as_str(), &job.title.en, &job.body.ja, &job.body.en],
        };
        let links = self.core.link_names.read(self.core.cfg.public_url(), Some(job.user_id), texts).await;
        let done = self.devices_done(job.id).await?;
        let voip_sessions: HashSet<Uuid> = devices
            .iter()
            .filter(|device| device.channel == PushChannelKind::PUSH_CHANNEL_KIND_APNS_VOIP as i32)
            .map(|device| device.session_id)
            .collect();

        let mut sends = Vec::new();
        for device in devices {
            if device.session_ended {
                // Signed out or revoked: this device must stay silent.
                devices::delete(&self.core, device.id).await?;
                report.removed += 1;
                continue;
            }
            if !reaches(device.channel, job.call, voip_sessions.contains(&device.session_id)) {
                continue;
            }
            if done.contains(&device.id) {
                report.skipped += 1;
                continue;
            }
            let Some(channel) = self.channels.get(&device.channel).cloned() else {
                report.skipped += 1;
                continue;
            };
            let locale = if device.locale.is_empty() { account_locale.as_str() } else { device.locale.as_str() };
            let mut message = self.message_for(job, &links, locale);
            preview::apply(&mut message, preview, actor_name.as_deref(), &self.core.web_url(preview::INBOX_PATH));
            sends.push(async move {
                // Written down at once, not when the slowest has answered.
                let outcome = channel.send(&device.target(), &message).await;
                self.record_outcome(job, &device, &outcome).await?;
                AppResult::Ok(outcome)
            });
        }
        if !sends.is_empty() {
            self.note_shown(job).await?;
        }
        // A user has a handful of devices; reach them all at once.
        for outcome in futures::future::join_all(sends).await {
            match outcome? {
                PushOutcome::Delivered => report.delivered += 1,
                PushOutcome::Gone(_) => report.removed += 1,
                PushOutcome::Rejected(_) => report.rejected += 1,
                PushOutcome::Retry(_) => report.retry += 1,
            }
        }
        Ok(report)
    }

    /// The job with what its inbox entry says since a newer event with the same
    /// collapse key took the entry over while the push waited. The push of that
    /// one may be on the device already, and this one takes its place there: an
    /// SOS that was held up must not replace "resolved".
    async fn replaced_by(&self, job: &PushJob) -> AppResult<Option<PushJob>> {
        let Some(id) = job.notification_id else { return Ok(None) };
        // A push of an entry has the ID of its event.
        let since = events::committed_at(job.id, job.created_at);
        let newer = inbox::changed_since(&self.core.db, id, since).await?;
        Ok(newer.map(|entry| PushJob {
            actor_id: entry.shown_actor_id(),
            actor_unnamed: entry.actor_unnamed,
            title: entry.title(),
            body: entry.body(),
            tells_where: entry.tells_where(),
            kind: entry.kind,
            category: entry.category,
            image_url: entry.image_url,
            path: entry.path,
            subject: entry.subject_type.zip(entry.subject_id),
            data: entry.data,
            ..job.clone()
        }))
    }

    /// The name a sender-only push shows for `actor_id`: their display name,
    /// else their handle; `None` for an account that is gone.
    async fn actor_name(&self, actor_id: Uuid) -> AppResult<Option<String>> {
        let summary = tokuly_identity::summary(&self.core, actor_id).await?;
        if summary.deleted {
            return Ok(None);
        }
        let name = if summary.display_name.trim().is_empty() { summary.handle } else { summary.display_name };
        Ok(Some(name).filter(|name| !name.trim().is_empty()))
    }

    /// How long the job's push may wait for a device: the producer's limit
    /// (a ring), else the server's; for an SOS a day at least.
    fn ttl_of(&self, job: &PushJob) -> u32 {
        if job.never_too_late() {
            return self.cfg.push_ttl_seconds.max(86_400);
        }
        job.ttl_seconds.map_or(self.cfg.push_ttl_seconds, |ttl| ttl.min(self.cfg.push_ttl_seconds))
    }

    /// The job's notification written for a device that reads `locale`, with
    /// what its links name to the recipient in place of their addresses.
    fn message_for(&self, job: &PushJob, links: &NamedLinks, locale: &str) -> PushMessage {
        let (title, body) = if job.kind == crate::push_svc::TEST_KIND && job.notification_id.is_none() {
            let catalog = tokuly_core::server_locale::catalog(locale);
            (catalog.text("notify.test.title"), catalog.text("notify.test.body"))
        } else {
            (job.title.pick(locale), job.body.pick(locale))
        };
        PushMessage {
            id: job.id,
            notification_id: job.notification_id,
            kind: job.kind.clone(),
            category: job.category.clone(),
            title: links.in_line(title, locale),
            body: links.in_line(body, locale),
            image_url: job.image_url.clone(),
            path: job.path.clone(),
            url: self.core.web_url(&job.path),
            locale: locale.to_owned(),
            collapse_key: job.collapse_key.clone(),
            badge: job.badge,
            data: job.data.clone(),
            priority: priority_of(job),
            call: job.call,
            ttl_seconds: self.ttl_of(job),
            shown_until: job.shown_until,
            sent_at: job.created_at,
        }
    }

    async fn record_outcome(&self, job: &PushJob, device: &DeliveryDevice, outcome: &PushOutcome) -> AppResult<()> {
        let db = &self.core.db;
        match outcome {
            PushOutcome::Delivered => {
                // One statement: the device must not get the message twice.
                sqlx::query(
                    "WITH done AS (INSERT INTO notify_push_done (push_id, device_id) VALUES ($2, $1) ON CONFLICT DO NOTHING)
                     UPDATE push_devices SET last_delivered_at = now(), rejections = 0, last_error = '' WHERE id = $1",
                )
                .bind(device.id)
                .bind(job.id)
                .execute(db)
                .await?;
            }
            PushOutcome::Gone(reason) => {
                tracing::info!(device = %device.id, %reason, "push registration is gone; removing it");
                devices::delete(&self.core, device.id).await?;
            }
            PushOutcome::Rejected(reason) => {
                // Not the device's fault as far as we can tell (it may be our
                // credentials), so the registration stays; the counter and the
                // message are there for whoever investigates.
                tracing::warn!(device = %device.id, kind = %job.kind, %reason, "push rejected");
                sqlx::query(
                    "WITH done AS (INSERT INTO notify_push_done (push_id, device_id) VALUES ($3, $1) ON CONFLICT DO NOTHING)
                     UPDATE push_devices SET rejections = rejections + 1, last_error = $2 WHERE id = $1",
                )
                .bind(device.id)
                .bind(reason)
                .bind(job.id)
                .execute(db)
                .await?;
            }
            PushOutcome::Retry(reason) => {
                tracing::warn!(device = %device.id, kind = %job.kind, %reason, "push failed; will retry");
                sqlx::query("UPDATE push_devices SET last_error = $2 WHERE id = $1")
                    .bind(device.id)
                    .bind(reason)
                    .execute(db)
                    .await?;
            }
        }
        Ok(())
    }

    /// Devices an earlier run of this job is done with.
    async fn devices_done(&self, job_id: Uuid) -> AppResult<HashSet<Uuid>> {
        let mut done: HashSet<Uuid> = sqlx::query_scalar("SELECT device_id FROM notify_push_done WHERE push_id = $1")
            .bind(job_id)
            .fetch_all(&self.core.db)
            .await?
            .into_iter()
            .collect();
        // Where the release before wrote it down, for pushes it had begun. To be
        // removed in the release after the one that ships this (2026-12-23),
        // with its line in docs/agents/release.md.
        let before: Vec<String> = self.core.cache.conn().smembers(format!("notify:push:delivered:{job_id}")).await?;
        done.extend(before.iter().filter_map(|id| Uuid::parse_str(id).ok()));
        Ok(done)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn job(kind_category: &str, urgent: bool) -> PushJob {
        PushJob {
            id: Uuid::now_v7(),
            user_id: Uuid::now_v7(),
            actor_id: None,
            notification_id: None,
            kind: format!("{kind_category}.something"),
            category: kind_category.to_owned(),
            title: Localized::same("t"),
            body: Localized::same("b"),
            image_url: None,
            path: "/".into(),
            collapse_key: None,
            badge: 0,
            data: serde_json::Value::Null,
            refs: Vec::new(),
            subject: None,
            urgent,
            actor_unnamed: false,
            call: None,
            ttl_seconds: None,
            shown_until: None,
            tells_where: None,
            quoting: None,
            created_at: now(),
        }
    }

    #[test]
    fn priority_comes_from_the_request_then_the_category() {
        assert_eq!(priority_of(&job("video", false)), PushPriority::Normal);
        assert_eq!(priority_of(&job("chat", false)), PushPriority::High);
        assert_eq!(priority_of(&job("chat", true)), PushPriority::Urgent);
        assert_eq!(
            priority_of(&job("video", true)),
            PushPriority::Urgent,
            "urgency is the producer's call, whatever the category"
        );
    }

    #[test]
    fn calls_are_delivered_at_the_highest_priority() {
        let mut ring = job("chat", false);
        ring.call = Some(CallSignal::Stop);
        assert_eq!(priority_of(&ring), PushPriority::Urgent);
    }

    #[test]
    fn a_ring_takes_the_voip_registration_and_a_silent_stop_only_android() {
        let [web, fcm, apns, voip] = [
            PushChannelKind::PUSH_CHANNEL_KIND_WEB_PUSH,
            PushChannelKind::PUSH_CHANNEL_KIND_FCM,
            PushChannelKind::PUSH_CHANNEL_KIND_APNS,
            PushChannelKind::PUSH_CHANNEL_KIND_APNS_VOIP,
        ]
        .map(|kind| kind as i32);
        let (ring, missed, stop) = (Some(CallSignal::Ring), Some(CallSignal::Missed), Some(CallSignal::Stop));
        // Everything but calls goes where it always went; never to VoIP.
        assert!(reaches(web, None, false) && reaches(fcm, None, false) && reaches(apns, None, true));
        assert!(!reaches(voip, None, true));
        // A ring: VoIP instead of the alert where the session has both.
        assert!(reaches(voip, ring, true));
        assert!(!reaches(apns, ring, true));
        assert!(reaches(apns, ring, false), "an app without PushKit still hears it ring");
        assert!(reaches(fcm, ring, false) && reaches(web, ring, false));
        // Missed: shown everywhere a notification can be, never through VoIP.
        assert!(reaches(apns, missed, true) && reaches(fcm, missed, false) && reaches(web, missed, false));
        assert!(!reaches(voip, missed, true));
        // Answered elsewhere: only Android's app code needs telling.
        assert!(reaches(fcm, stop, false));
        assert!(!reaches(apns, stop, true) && !reaches(web, stop, false) && !reaches(voip, stop, true));
    }

    #[test]
    fn jobs_queued_before_the_urgent_flag_existed_still_decode() {
        let mut value = serde_json::to_value(job("chat", true)).unwrap();
        value.as_object_mut().unwrap().remove("urgent");
        let decoded: PushJob = serde_json::from_value(value).unwrap();
        assert!(!decoded.urgent);
    }
}
