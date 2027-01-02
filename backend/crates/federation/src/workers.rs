//! Background work of the federation domain (worker processes only).
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
};

use crate::{
    Federation,
    accounts::{self, Announce, AnnounceJob},
    cleanup,
    clearing::{ClearServer, ClearServerJob},
    delivery::{Deliver, DeliverJob},
    follow_requests::{ApproveWaiting, ApproveWaitingJob},
    leaving::{CarryFollowers, MoveJob, SendMove},
    moving::{FollowMove, FollowMoveJob},
    polls::{TellCounts, TellCountsJob},
    publishing::{self, Publish, PublishJob},
    reports,
};

/// Measures how many deliveries wait, every minute.
struct Measure;

impl Kind for Measure {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("federation.measure");
}

/// Reads the documents of followers elsewhere again, some every hour.
struct RereadFollowers;

impl Kind for RereadFollowers {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("federation.reread_followers");
}

/// Folds the changes of the numbers of other servers into one row each, every five minutes.
struct FoldCounts;

impl Kind for FoldCounts {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("federation.fold_counts");
}

/// Puts right what other servers were told of suspensions, tells those that could not be reached what they missed, and removes what is past its keep-by date, every hour.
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
        // Run again: each does only what is still due.
        let federation = self.clone();
        self.core.jobs.serve(Publish, ServeOptions::default(), move |job: PublishJob| {
            let federation = federation.clone();
            async move { federation.publish_waiting(job).await }
        });
        // Run again: the results of a poll that ended go out once, and newer counts take the place of older ones.
        let federation = self.clone();
        self.core.jobs.serve(TellCounts, ServeOptions::default(), move |job: TellCountsJob| {
            let federation = federation.clone();
            async move { federation.tell_counts(job.note_id, job.author_id, job.ended).await }
        });
        // Run again: it goes on behind the last page that was cleared.
        let federation = self.clone();
        self.core.jobs.serve(ClearServer, ServeOptions::default(), move |job: ClearServerJob| {
            let federation = federation.clone();
            async move { federation.clear_server(&job.server).await.map(|_| ()) }
        });
        let federation = self.clone();
        self.core.jobs.serve(Announce, ServeOptions::default(), move |job: AnnounceJob| {
            let federation = federation.clone();
            async move { federation.announce_profile(job.user_id).await }
        });
        // Run again: who was let in waits no more.
        let federation = self.clone();
        self.core.jobs.serve(ApproveWaiting, ServeOptions::default(), move |job: ApproveWaitingJob| {
            let federation = federation.clone();
            async move { federation.approve_waiting(job.user_id).await }
        });
        // Run again: who went along already is no longer among those to go.
        let federation = self.clone();
        self.core.jobs.serve(FollowMove, ServeOptions::default(), move |job: FollowMoveJob| {
            let federation = federation.clone();
            async move { federation.follow_move(&job.from, &job.to).await }
        });
        // Run again: the `Move` goes to each inbox once.
        let federation = self.clone();
        self.core.jobs.serve(SendMove, ServeOptions::default(), move |job: MoveJob| {
            let federation = federation.clone();
            async move { federation.send_move(job.user_id, job.move_id).await }
        });
        // Run again: who went along no longer follows the old account.
        let federation = self.clone();
        self.core.jobs.serve(CarryFollowers, ServeOptions::default(), move |job: MoveJob| {
            let federation = federation.clone();
            async move { federation.carry_followers(job.user_id, job.move_id).await }
        });
        // Run again: all read, or remove, what is there.
        let federation = self.clone();
        self.core.jobs.every(Measure, Schedule::EveryMinutes(1, 0), move || {
            let federation = federation.clone();
            async move { federation.report_waiting_deliveries().await }
        });
        let federation = self.clone();
        self.core.jobs.every(FoldCounts, Schedule::EveryMinutes(5, 3), move || {
            let federation = federation.clone();
            async move { federation.fold_counts().await }
        });
        let federation = self.clone();
        self.core.jobs.every(RereadFollowers, Schedule::HourlyAt(11), move || {
            let federation = federation.clone();
            async move { federation.reread_followers().await }
        });
        let federation = self.clone();
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(41), move || {
            let federation = federation.clone();
            async move {
                // Each whether or not the other works.
                let standings = federation.sync_standings().await;
                let missed = federation.tell_missed().await;
                let purged = federation.purge().await;
                let forgotten = federation.forget_taken_back().await;
                standings.and(missed).and(purged).and(forgotten)
            }
        });
    }

    /// Starts the consumers of the events of notes, accounts, profiles,
    /// moderation and reports.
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
                "federation-profiles",
                accounts::PROFILE_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let federation = federation.clone();
                    async move { federation.on_profile_event(&event).await }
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
