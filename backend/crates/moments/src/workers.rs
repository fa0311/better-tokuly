//! Background work of the moments domain (worker processes only).
//!
//! | What | How often |
//! |---|---|
//! | event consumer `moments` (see `cleanup`) | — |
//! | job `moments.plan`: time zones to bands, days ahead, prompts due (see `days`) | `TOKULY_MOMENTS_WORKER_INTERVAL_SECONDS` (20 s) |
//! | job `moments.prompt`: announce a day and tell its region | queued by the planner, or by an admin's `SendPromptNow` |
//! | job `moments.vlog.expire`: says that a vlog's 24 hours are over (see `vlogs`) | queued with the vlog, for that time |
//! | job `moments.vlog.day`, in the media role: a day's vlogs as one video (see `day_video`) | queued by `MakeVlogDayVideo` |
//! | purge of what was kept for reports | hourly |
//!
//! Everything is safe to run in several processes at once: a day is
//! announced and told under its row lock, and the purge skips rows another
//! process holds.
use std::time::Duration;

use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick, Turns},
};

use crate::{
    Moments,
    day_video::{self, DayJob, MakeDay},
    days::{Prompt, PromptJob},
    events::{ASSET_DELETED, CONTENT_REMOVED, GROUP_LEFT, USER_DELETED},
    vlogs::{Expire, ExpireJob},
};

/// Removes what was kept for reports, every hour.
struct Purge;

impl Kind for Purge {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("moments.purge");
}

/// Draws the days ahead and queues the prompts that are due ([`Moments::plan`]), every `worker_interval_seconds`.
struct Plan;

impl Kind for Plan {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("moments.plan");
}

impl Moments {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let moments = self.clone();
        // Telling a large region takes a while.
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        // Run again: the day says how far the telling got, and that is moved in
        // the transaction that tells a page.
        self.core.jobs.serve(Prompt, options, move |job: PromptJob| {
            let moments = moments.clone();
            async move { moments.send_prompt(job.day_id).await.map(drop) }
        });

        let moments = self.clone();
        // Run again: whoever hears it looks at what is so by then.
        self.core.jobs.serve(Expire, ServeOptions::default(), move |job: ExpireJob| {
            let moments = moments.clone();
            async move { moments.expire_vlog(job.vlog_id).await }
        });

        let moments = self.clone();
        // One at a time in a process: each encodes a day. Run again: a video that is there is not made again.
        let options = ServeOptions { concurrency: 1, time_limit: day_video::TIME_LIMIT };
        self.core.jobs.serve(MakeDay, options, move |job: DayJob| {
            let moments = moments.clone();
            async move { moments.join_day(job.video_id).await }
        });

        let moments = self.clone();
        // Run again: a day is drawn once, and queued once.
        self.core.jobs.every(Plan, Schedule::about(self.cfg.worker_interval_seconds, 0), move || {
            let moments = moments.clone();
            async move { moments.plan().await.map(drop) }
        });

        let moments = self.clone();
        // Run again: what was kept long enough is gone.
        self.core.jobs.every(Purge, Schedule::HourlyAt(47), move || {
            let moments = moments.clone();
            async move {
                let mut turns = Turns::new("purging moments");
                turns.took("moments", moments.purge().await);
                turns.took("videos of a day", moments.purge_day_videos().await);
                turns.took("vlogs", moments.purge_vlogs().await);
                turns.end()
            }
        });
    }

    /// Starts the workers. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let moments = self.clone();
        tokio::spawn(async move {
            let handler = moments.clone();
            events::consume(
                moments.core.bus.clone(),
                "moments",
                &[USER_DELETED, CONTENT_REMOVED, ASSET_DELETED, GROUP_LEFT],
                ConsumeOptions::default(),
                moments.core.shutdown.clone(),
                move |event| {
                    let moments = handler.clone();
                    async move { moments.handle_event(&event).await }
                },
            )
            .await;
        });
    }
}
