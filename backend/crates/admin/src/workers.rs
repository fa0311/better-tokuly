//! Background work of the admin domain (worker processes only):
//!
//! - an event consumer filing reports, what screening found and the changes of a
//!   birthdate people ask for into the
//!   moderation queue, erasing
//!   personal data of deleted accounts and promoting the configured
//!   first-deployment admin when that address is verified;
//! - the `admin.announcement.broadcast` job;
//! - a once-a-minute timer that lifts expired suspensions, forgets access
//!   blocks that ended long ago, lets go of the evidence of cases resolved long
//!   ago and of removed content nobody can appeal for any more, queues the
//!   broadcast of
//!   announcements whose publish time has come and, when it is due, measures
//!   what the object store holds (`storage.rs`) and looks for a newer
//!   release (`releases.rs`).
use std::time::Duration;

use tokuly_core::{
    events::{self as core_events, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
    prelude::*,
};

use crate::{
    Admin,
    announcements::{Broadcast, BroadcastJob},
    events::{ASSET_FLAGGED, BIRTHDATE_ASKED, REPORT_CREATED, USER_CREATED, USER_DELETED, USER_EMAIL_VERIFIED},
};

/// Durable consumer name on the `EVENTS` stream.
const EVENT_CONSUMER: &str = "admin";

/// Every minute ([`Admin::run_maintenance`]).
struct Maintenance;

impl Kind for Maintenance {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("admin.maintenance");
}

impl Admin {
    /// Handles one event from the stream. Public so tests (and tools) can
    /// feed events directly; unknown topics are ignored.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            REPORT_CREATED => self.on_report_created(&event).await,
            ASSET_FLAGGED => self.on_asset_flagged(&event).await,
            BIRTHDATE_ASKED => self.on_birthdate_asked(&event).await,
            USER_CREATED | USER_EMAIL_VERIFIED => self.grant_bootstrap_admin().await.map(drop),
            USER_DELETED => self.on_user_deleted(&event).await,
            _ => Ok(()),
        }
    }

    /// One pass of the periodic work. Each part logs its own failure so one
    /// cannot starve the other.
    pub async fn run_maintenance(&self) {
        match self.expire_due_suspensions().await {
            Ok(0) => {}
            Ok(lifted) => tracing::info!(lifted, "expired suspensions lifted"),
            Err(e) => tracing::error!(error = %e, "lifting expired suspensions failed"),
        }
        match self.forget_ended_blocks().await {
            Ok(0) => {}
            Ok(forgotten) => tracing::info!(forgotten, "access blocks that ended long ago deleted"),
            Err(e) => tracing::error!(error = %e, "deleting old access blocks failed"),
        }
        match self.release_due_evidence().await {
            Ok(0) => {}
            Ok(released) => tracing::info!(released, "evidence of old cases released"),
            Err(e) => tracing::error!(error = %e, "releasing the evidence of old cases failed"),
        }
        match self.let_go_of_final_takedowns().await {
            Ok(0) => {}
            Ok(gone) => tracing::info!(gone, "content past appeal let go"),
            Err(e) => tracing::error!(error = %e, "letting go of content past appeal failed"),
        }
        match self.queue_due_broadcasts().await {
            Ok(0) => {}
            Ok(queued) => tracing::info!(queued, "announcement broadcasts queued"),
            Err(e) => tracing::error!(error = %e, "queueing announcement broadcasts failed"),
        }
        match self.measure_storage_if_due().await {
            Ok(false) => {}
            Ok(true) => tracing::info!("object storage measured by kind"),
            Err(e) => tracing::error!(error = %e, "measuring the object storage failed"),
        }
        match self.check_releases_if_due().await {
            Ok(false) => {}
            Ok(true) => tracing::info!("published releases read"),
            Err(e) => tracing::warn!(error = %e, "the published releases could not be read"),
        }
    }

    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let admin = self.clone();
        // One broadcast at a time per process: each is a long, chunked
        // loop and there is no hurry.
        // Run again: the announcement says how far it got, and that is moved in
        // the transaction that tells a chunk.
        let options = ServeOptions { concurrency: 1, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(Broadcast, options, move |job: BroadcastJob| {
            let admin = admin.clone();
            async move { admin.run_broadcast(job).await }
        });

        let admin = self.clone();
        // Run again: each part does what is due and marks it done.
        self.core.jobs.every(Maintenance, Schedule::EveryMinutes(1, 0), move || {
            let admin = admin.clone();
            async move {
                admin.run_maintenance().await;
                Ok(())
            }
        });
    }

    /// Starts the admin workers. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let admin = self.clone();
        tokio::spawn(async move {
            let handler = admin.clone();
            core_events::consume(
                admin.core.bus.clone(),
                EVENT_CONSUMER,
                &[REPORT_CREATED, ASSET_FLAGGED, BIRTHDATE_ASKED, USER_CREATED, USER_EMAIL_VERIFIED, USER_DELETED],
                ConsumeOptions::default(),
                admin.core.shutdown.clone(),
                move |event| {
                    let admin = handler.clone();
                    async move { admin.handle_event(event).await }
                },
            )
            .await;
        });
    }
}
