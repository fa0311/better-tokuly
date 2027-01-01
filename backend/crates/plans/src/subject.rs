//! Plans as a subject (`SUBJECT_TYPE_PLAN`), so that comments, reactions and
//! reports of the engagement domain can attach to a plan.
//!
//! A plan resolves for whoever sees it: to everyone else it does not exist,
//! exactly as in this domain's own RPCs. One exception keeps reporting
//! possible: what somebody could read stays there for them to report, with
//! interactions off. Among friends that is whoever *was* in the plan (removed,
//! uninvited when a friendship ended or a block was set, or gone by their own
//! choice), as they last saw it: otherwise an abusive invitation could be made
//! unreportable by withdrawing it, and blocking its sender would do the same.
//! In a community it is whoever could read the plan before it was deleted, or
//! before the community was closed, for as long as it is kept.
//!
//! A date poll is a subject too (`SUBJECT_TYPE_DATE_POLL`), for the card of a
//! link to it and for nothing else.
use std::collections::HashMap;

use async_trait::async_trait;
use chrono::Utc;
use tokuly_core::{
    api_tokens::Scopes,
    pages,
    prelude::*,
    staff_looks::SiteRole,
    subject::{AskedDates, MapEntry, MapSpot, SubjectInfo, SubjectResolver, SubjectState},
};
use tokuly_media::assets::image_from_json;

use crate::{
    Plans,
    circle::Asker,
    plan::{Access, plan_path},
    polls::poll_path,
};

/// What a plan is called where its own title would show what was taken back.
const REMOVED_PLAN_TITLE: &str = "削除された予定 (deleted plan)";

fn info_of(access: &Access) -> SubjectInfo {
    let plan = &access.plan;
    SubjectInfo {
        id: plan.id,
        owner_id: plan.host_id,
        title: plan.name(),
        path: plan_path(plan.id),
        image_url: image_from_json(plan.cover.as_ref()).map(|image| image.url).filter(|url| !url.is_empty()),
        // A cancelled plan stays readable, but the conversation is over. In a
        // community it is for whoever may answer the plan.
        interactions_enabled: plan.is_active() && access.circle.ensure_takes_part().is_ok(),
        own_replies: false,
    }
}

/// Whether an error says that a plan is not there for the asker, whatever the reason.
fn is_out_of_sight(error: &AppError) -> bool {
    error.is_not_found() || error.code == connectrpc::ErrorCode::PermissionDenied
}

impl Plans {
    async fn resolve_as(&self, asker: &Asker, id: &str) -> AppResult<Option<SubjectInfo>> {
        let Ok(plan_id) = Uuid::parse_str(id.trim()) else { return Ok(None) };
        match self.plan_access(plan_id, asker).await {
            Ok(access) => Ok(Some(info_of(&access))),
            Err(error) if is_out_of_sight(&error) => match self.retained_plan(plan_id).await? {
                Some(plan) => self.removed_from_community(asker, plan.0).await,
                None => self.former_plan(asker, plan_id).await,
            },
            Err(error) => Err(error),
        }
    }

    /// A community's plan that was deleted, or whose community was closed, for
    /// somebody who could read it.
    async fn removed_from_community(
        &self,
        asker: &Asker,
        plan: crate::plan::PlanRow,
    ) -> AppResult<Option<SubjectInfo>> {
        let Some(community_id) = plan.community_id else { return Ok(None) };
        let Some(kept) = self.communities()?.kept(asker, community_id).await? else { return Ok(None) };
        // What is still there was for the community to refuse.
        if !kept.could_read || (plan.removed_at.is_none() && !kept.closed) {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id: plan.id,
            owner_id: plan.host_id,
            title: REMOVED_PLAN_TITLE.to_owned(),
            path: pages::community::home(&kept.standing.community().handle),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }

    /// A plan among friends that the asker is not in any more. The title is
    /// the one they saw when they left: later changes are none of their business.
    async fn former_plan(&self, asker: &Asker, plan_id: Uuid) -> AppResult<Option<SubjectInfo>> {
        let past: Option<(Uuid, String)> = sqlx::query_as(
            "SELECT p.host_id, f.title FROM plan_past_participants f JOIN plans p ON p.id = f.plan_id
             WHERE f.plan_id = $1 AND f.user_id = $2 AND p.removed_at IS NULL",
        )
        .bind(plan_id)
        .bind(asker.user_id)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(past.map(|(host_id, title)| SubjectInfo {
            id: plan_id,
            owner_id: host_id,
            title,
            path: plan_path(plan_id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

#[async_trait]
impl SubjectResolver for Plans {
    /// A plan stays with the people in it, and a community's with its members.
    fn decides_on_blocks(&self) -> bool {
        true
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(&Asker::viewer(viewer), id).await
    }

    /// Site moderation reads every community, with the look on record. A plan
    /// among friends is for the people in it.
    async fn resolve_for_staff(
        &self,
        id: &str,
        viewer: Option<Uuid>,
        role: &SiteRole,
    ) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(&Asker::viewer(viewer).reading_with(role.clone()), id).await
    }

    /// Only for whoever sees it now: a plan someone was in goes on without them.
    async fn state(&self, id: Uuid, viewer: Option<Uuid>) -> AppResult<SubjectState> {
        match self.plan_access(id, &Asker::viewer(viewer)).await {
            Ok(access) if !access.plan.is_active() => Ok(SubjectState::Ended),
            Ok(access) => Ok(SubjectState::at(Utc::now(), access.plan.sort_at, access.plan.over_at)),
            Err(error) if is_out_of_sight(&error) => Ok(SubjectState::Removed),
            Err(error) => Err(error),
        }
    }

    async fn map_entries_at(
        &self,
        spots: &[MapSpot],
        viewer: Uuid,
        scopes: Option<&Scopes>,
    ) -> AppResult<HashMap<Uuid, MapEntry>> {
        self.on_map(spots, viewer, scopes).await
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        let update = match counter {
            "comment_count" => "UPDATE plans SET comment_count = GREATEST(comment_count + $2::int, 0) WHERE id = $1",
            "like_count" => "UPDATE plans SET like_count = GREATEST(like_count + $2, 0) WHERE id = $1",
            _ => return Ok(()),
        };
        sqlx::query(update).bind(id).bind(delta).execute(&self.core.db).await?;
        Ok(())
    }
}

/// `SUBJECT_TYPE_DATE_POLL`: a poll by its ID or its link, for the card of a
/// link to it. It shows what the poll's page shows and to the same people:
/// [`Plans::find_poll`] decides, as it does for the page.
pub(crate) struct PollSubjects(pub(crate) Plans);

#[async_trait]
impl SubjectResolver for PollSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let Some(viewer) = viewer else { return Ok(None) };
        let poll = match self.0.find_poll(id, viewer).await {
            Ok(sight) => sight.poll,
            Err(error) if error.is_absent() => return Ok(None),
            Err(error) => return Err(error),
        };
        Ok(Some(SubjectInfo {
            id: poll.id,
            // Whom it is by is not said: a block leaves a poll to the people
            // in it, and a card that went for one of them would tell of it.
            owner_id: Uuid::nil(),
            title: poll.title,
            path: poll_path(&poll.short_id),
            image_url: None,
            interactions_enabled: false,
            // Its people answer it.
            own_replies: true,
        }))
    }

    /// A poll is not reported: the profile of whoever made it is.
    async fn resolve_for_report(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    async fn state(&self, id: Uuid, viewer: Option<Uuid>) -> AppResult<SubjectState> {
        let Some(viewer) = viewer else { return Ok(SubjectState::Removed) };
        match self.0.find_poll(&id.to_string(), viewer).await {
            Ok(sight) if sight.poll.is_open() => Ok(SubjectState::Timeless),
            Ok(_) => Ok(SubjectState::Ended),
            Err(error) if error.is_not_found() => Ok(SubjectState::Removed),
            Err(error) => Err(error),
        }
    }

    async fn asked_dates_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, AskedDates>> {
        let Some(viewer) = viewer else { return Ok(HashMap::new()) };
        let mut asked = HashMap::new();
        for id in ids {
            match self.0.asked_dates(viewer, &id.to_string()).await {
                Ok(dates) => {
                    asked.insert(*id, dates);
                }
                Err(error) if error.is_not_found() => {}
                Err(error) => return Err(error),
            }
        }
        Ok(asked)
    }
}
