//! Background work of the federation domain (worker processes only).
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
};

use crate::{
    Federation, cleanup,
    delivery::{Deliver, DeliverJob},
    publishing, reports,
};

/// Measures how many deliveries wait, every minute.
struct Measure;

impl Kind for Measure {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("federation.measure");
}

/// Removes what is past its keep-by date, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("federation.housekeeping");
}

impl Federation {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let federation = self.clone();
        let options = ServeOptions { concurrency: 4, time_limit: federation.batch_time_limit() };
        // Run again after it was done: what is settled is not due, so nothing
        // is sent. A process that dies between an inbox's answer and writing it
        // down sends that activity again, under the ID the inbox knows it by.
        self.core.jobs.serve(Deliver, options, move |job: DeliverJob| {
            let federation = federation.clone();
            async move { federation.deliver_batch(job.batch).await }
        });
        // Run again: both read, or remove, what is there.
        let federation = self.clone();
        self.core.jobs.every(Measure, Schedule::EveryMinutes(1, 0), move || {
            let federation = federation.clone();
            async move { federation.report_waiting_deliveries().await }
        });
        let federation = self.clone();
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(41), move || {
            let federation = federation.clone();
            async move { federation.purge().await }
        });
    }

    /// Starts the consumers of the events of notes, accounts, moderation and
    /// reports.
    pub fn spawn_workers(&self) {
        let core = &self.core;

        let federation = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "federation-notes",
                publishing::NOTE_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let federation = federation.clone();
                    async move { federation.on_note_event(&event).await }
                },
            )
            .await;
        });

        let federation = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "federation-accounts",
                cleanup::ACCOUNT_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let federation = federation.clone();
                    async move { federation.on_account_event(&event).await }
                },
            )
            .await;
        });

        let federation = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "federation-moderation",
                reports::MODERATION_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let federation = federation.clone();
                    async move { federation.on_moderation_event(&event).await }
                },
            )
            .await;
        });

        let federation = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "federation-reports",
                reports::REPORT_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let federation = federation.clone();
                    async move { federation.on_report_event(&event).await }
                },
            )
            .await;
        });
    }
}
