//! What people are told about the plans they are in.
//!
//! A plan among friends speaks as its host (`plans.*` notices). A
//! community's speaks as the community, by its name and icon
//! (`community.event_*`), which is also what somebody switches off when they
//! turn the notices of a community off.
use tokuly_core::{
    outbound::{Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::common::SubjectType;

use crate::{
    circle::CommunityName,
    copy::{self, Notice},
    plan::{PlanRow, plan_path},
};

/// What happened to a plan somebody answered.
#[derive(Debug, Clone)]
pub(crate) enum Update<'a> {
    /// A place freed and they moved up from the waitlist.
    Promoted,
    Cancelled {
        reason: &'a str,
    },
    /// It is at another time or place. `place`: the new one, when that
    /// changed ("" when there is none any more).
    Moved {
        time_changed: bool,
        place: Option<&'a str>,
    },
}

/// Which of a plan's two reminders.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Reminder {
    DayBefore,
    Soon,
}

fn of_plan(recipient: Uuid, kind: &'static str, text: Notice, plan: &PlanRow) -> NotificationRequest {
    NotificationRequest::new(recipient, kind, text.title, text.body, plan_path(plan.id))
        .subject(SubjectType::SUBJECT_TYPE_PLAN, plan.id)
        .collapse(format!("{kind}:{}", plan.id))
}

fn of_community(
    recipient: Uuid,
    kind: &'static str,
    (title, body): (Localized, Localized),
    plan: &PlanRow,
    community: &CommunityName,
    data: serde_json::Value,
) -> NotificationRequest {
    let mut said = serde_json::json!({ "community_id": community.id, "plan_id": plan.id });
    if let (Some(said), serde_json::Value::Object(data)) = (said.as_object_mut(), data) {
        said.extend(data);
    }
    let request = NotificationRequest::new(recipient, kind, title, body, plan_path(plan.id))
        .subject(SubjectType::SUBJECT_TYPE_PLAN, plan.id)
        .data(said);
    match community.icon_url() {
        Some(url) => request.image(url),
        None => request,
    }
}

pub(crate) fn update(
    recipient: Uuid,
    plan: &PlanRow,
    community: Option<&CommunityName>,
    update: &Update<'_>,
) -> NotificationRequest {
    let name = plan.name();
    let Some(community) = community else {
        return match update {
            Update::Promoted => of_plan(recipient, "plans.promoted", copy::promoted(&name), plan),
            Update::Cancelled { reason } => {
                of_plan(recipient, "plans.cancelled", copy::plan_cancelled(&name, reason), plan)
            }
            Update::Moved { time_changed, place } => {
                let place = place.filter(|place| !place.is_empty());
                let text = copy::plan_updated(&name, *time_changed, &plan.schedule().text(), place);
                of_plan(recipient, "plans.updated", text, plan)
            }
        };
    };
    let (text, what) = match update {
        Update::Promoted => (
            (
                Localized::new(
                    format!("「{name}」に参加できるようになったよ！"),
                    format!("You're in: a place opened up for \"{name}\""),
                ),
                Localized::new("キャンセル待ちから繰り上がったよ 🎉", "You moved up from the waitlist 🎉"),
            ),
            "promoted",
        ),
        Update::Cancelled { reason } => (
            (
                Localized::new(format!("「{name}」は中止になったよ"), format!("\"{name}\" was cancelled")),
                Localized::same(*reason),
            ),
            "cancelled",
        ),
        Update::Moved { .. } => (
            (
                Localized::new(format!("「{name}」の日時が変わったよ！"), format!("\"{name}\" was rescheduled")),
                Localized::new("新しい日時を確認してね", "Check the new time"),
            ),
            "rescheduled",
        ),
    };
    of_community(recipient, "community.event_update", text, plan, community, serde_json::json!({ "update": what }))
}

/// That a plan is about to start, `left` minutes from now.
pub(crate) fn reminder(
    recipient: Uuid,
    plan: &PlanRow,
    community: Option<&CommunityName>,
    which: Reminder,
    left: i32,
) -> NotificationRequest {
    let name = plan.name();
    let place = if plan.online { copy::ONLINE } else { (plan.place_name.as_str(), plan.place_name.as_str()) };
    let Some(community) = community else {
        let text = match which {
            Reminder::DayBefore => copy::reminder_day_before(&name, &plan.schedule().text()),
            Reminder::Soon => copy::reminder_soon(&name, left, place),
        };
        let request = of_plan(recipient, "plans.reminder", text, plan);
        // The host is the one behind a reminder, for whatever the notify
        // domain decides by actor (mutes, blocks).
        return if recipient == plan.host_id { request } else { request.actor(plan.host_id) };
    };
    let (title, reminder) = match which {
        Reminder::DayBefore => {
            (Localized::new(format!("明日は「{name}」だよ！"), format!("\"{name}\" is tomorrow")), "day")
        }
        Reminder::Soon => {
            (Localized::new(format!("もうすぐ「{name}」が始まるよ！"), format!("\"{name}\" starts soon")), "hour")
        }
    };
    let at = |place: &str, dot: &str| match place {
        "" => community.name.clone(),
        place => format!("{}{dot}{place}", community.name),
    };
    let body = Localized::new(at(place.0, " ・ "), at(place.1, " · "));
    let data = serde_json::json!({ "starts_at": plan.sort_at.map(|at| at.to_rfc3339()), "reminder": reminder });
    of_community(recipient, "community.event_reminder", (title, body), plan, community, data)
        .collapse(format!("community.event_reminder:{}", plan.id))
}
