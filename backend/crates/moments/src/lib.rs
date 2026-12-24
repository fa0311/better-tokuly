//! Moments (いまの瞬間): once a day, everyone in a region is told at the same
//! random time to take a moment — back and front camera at once — within
//! two minutes; friends' moments stay blurred until you post yours.
//!
//! A **region** is a band of UTC offsets (`rules::BANDS`), the one of the
//! account's time zone. Its days are drawn a day ahead (`moment_days`, a
//! random time inside the window the band shares) and go out exactly once,
//! through the `moments.prompt` job: the announcement starts the day, the
//! fan-out moves the region's accounts to it page by page, each page
//! committed with its cursor. Every account has a day of its own
//! (`moment_people`): the latest prompt that reached it, of a later date
//! than the one before, so one prompt and one moment per date whatever the
//! time zone does. Friends see each other's moments of their own days only,
//! locked until they posted their own. Past days stay in the owner's
//! calendar.
//!
//! The domain also holds the **2-second vlog** (`vlogs`): videos of at most
//! two seconds, any number a day, stacked by the hour they were posted in.
//! It shares the uploads, audiences, evidence and cleanup of moments, not
//! their rows: nothing is locked and there is no prompt.
//!
//! # For other domains
//!
//! [`events`] holds the payloads of the `moments.*` events. Moments and
//! reactions are subjects (`SUBJECT_TYPE_MOMENT`, `_MOMENT_REACTION`) that
//! can be reported; they take no comments. A vlog (`SUBJECT_TYPE_VLOG`)
//! takes comments, its replies.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`rules`] | everything free of I/O: the bands, prompt times, lateness, validation, placeholders |
//! | `model` | database rows, stored numbers, media holds |
//! | `days` | the bands' days drawn ahead, the prompt job, everyone's own day |
//! | `posting` | posting and deleting moments |
//! | `viewing` | who sees which moment, locked or not, with which `Where`; rendering |
//! | `reactions` | RealMoji and stamp reactions, the RealMoji library |
//! | `settings` | per-account settings |
//! | `calendar` | the owner's month |
//! | `vlogs` | 2-second vlogs: posting, who sees which one, the owner's days |
//! | `day_video` | a day's vlogs as one video for their owner |
//! | `staff` | admins' view of the regions, a prompt sent now |
//! | `cleanup` | other domains' events, the purge after the evidence period |
//! | `subjects` | subject resolvers and the personal data export |
//! | `copy` | notification texts |
//! | `*_svc` | the Connect services: thin handlers over the modules above |
//! | `workers` | background work |
use std::{
    ops::Deref,
    sync::{Arc, Mutex},
    time::Instant,
};

use tokuly_core::{
    Core,
    copies::{Copied, Rows},
};
use tokuly_identity::Identity;
use tokuly_media::Media;
use tokuly_proto::moments::{MomentsEvent, moments_event::Event as Push};
use uuid::Uuid;

pub mod config;
pub mod events;
pub mod rules;

mod admin_svc;
mod calendar;
mod cleanup;
mod copy;
mod day_video;
mod days;
mod model;
mod moment_svc;
mod posting;
mod reaction_svc;
mod reactions;
mod settings;
mod staff;
mod subjects;
mod viewing;
mod vlog_svc;
mod vlogs;
mod workers;

pub use config::MomentsConfig;
pub use copy::{KIND_PROMPT, KIND_REACTION};
pub use days::{MAX_DELAY, Prompt, PromptJob, Sent};
pub use vlogs::{Expire, ExpireJob};

pub struct MomentsInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: MomentsConfig,
    /// For the video of a day.
    pub media: Media,
    /// When the planner last mapped the time zones to their bands (see `days`).
    regions_refreshed: Mutex<Option<Instant>>,
}

/// The moments domain. Cheap to clone.
#[derive(Clone)]
pub struct Moments(Arc<MomentsInner>);

impl Deref for Moments {
    type Target = MomentsInner;

    fn deref(&self) -> &MomentsInner {
        &self.0
    }
}

impl Moments {
    /// Builds the domain and plugs it into the generic domains: moments and
    /// their reactions become reportable subjects, and personal data
    /// exports gain a `moments` section.
    pub fn new(core: Core, identity: Identity, cfg: MomentsConfig, media: Media) -> anyhow::Result<Self> {
        cfg.validate()?;
        let moments = Self(Arc::new(MomentsInner { core, identity, cfg, media, regions_refreshed: Mutex::new(None) }));
        subjects::register(&moments);
        moments.core.copies.register(&[
            Copied::json("moments", "moments:moment:", &["back", "front"]),
            Copied::json("moment_reactions", "moments:reaction:", &["image"]),
            Copied {
                table: "moment_realmojis",
                rows: Rows::HeldAsPart {
                    prefix: "moments:realmoji:",
                    condition: "user_id = split_part($1, ':', 1)::uuid AND emoji = split_part($1, ':', 2)::smallint",
                },
                json: &["image"],
                text: &[],
            },
            Copied::json("moment_vlogs", "moments:vlog:", &["poster"]),
        ]);
        moments.register_jobs();
        Ok(moments)
    }

    /// Registers the four services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::moments::{
            MomentAdminServiceExt, MomentReactionServiceExt, MomentServiceExt, VlogServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = MomentServiceExt::register(me.clone(), router);
        let router = MomentReactionServiceExt::register(me.clone(), router);
        let router = VlogServiceExt::register(me.clone(), router);
        MomentAdminServiceExt::register(me, router)
    }

    /// Pushes a moments event to every connected device of the given users.
    pub(crate) async fn push(&self, user_ids: impl IntoIterator<Item = Uuid>, event: Push) {
        self.core.rt.notify_users(user_ids, &MomentsEvent { event: Some(event), ..Default::default() }).await;
    }
}
