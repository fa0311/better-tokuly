//! How a plan is shown to somebody: its people, its numbers and what they
//! may do with it.
//!
//! Among friends everybody in the plan is in the answer, and a block between
//! two of them does not show. A community's plan can have thousands of
//! people: the answer names the host, the caller and, for members, a few of
//! those going and whoever the checklist and the split speak of; the others
//! are listed page by page, without the people in a block with the caller.
use std::collections::{HashMap, HashSet};

use buffa::Enumeration as _;
use sqlx::FromRow;
use tokuly_core::prelude::*;
use tokuly_identity::users;
use tokuly_media::assets::image_from_json;
use tokuly_proto::{
    common::{SubjectType, UserSummary},
    plans::*,
};
use tokuly_social::graph;

use crate::{
    Plans,
    checklist::ChecklistRow,
    circle::{Asker, Circle},
    plan::{Access, ParticipantRow, PlanRow, counts_of, participant_columns},
};

/// How many people going (besides the host) a list carries per plan.
const PREVIEW_PARTICIPANTS: usize = 5;

/// How much of a plan to build.
#[derive(Clone, Copy, PartialEq)]
enum Detail {
    /// The checklist, and everybody a plan among friends has.
    Full,
    /// For lists: the host and the first few people going.
    Preview,
}

/// The people of a community's plan in numbers.
#[derive(Debug, Clone, Copy, Default, FromRow)]
struct Numbers {
    going: i64,
    maybe: i64,
    declined: i64,
    waitlisted: i64,
    interested: i64,
    attended: i64,
    /// Going, whoever they are to the caller.
    places_taken: i64,
}

impl Numbers {
    /// With the answers of accounts erased since ([`crate::plan::Erased`]).
    fn counts(self, plan: &PlanRow) -> PlanCounts {
        let with = |answers: i64, erased: i32| answers as i32 + erased;
        PlanCounts {
            going: with(self.going, plan.erased.erased_going),
            maybe: with(self.maybe, plan.erased.erased_maybe),
            declined: self.declined as i32,
            waitlisted: with(self.waitlisted, plan.erased.erased_waitlisted),
            interested: with(self.interested, plan.erased.erased_interested),
            attended: with(self.attended, plan.erased.erased_attended),
            ..Default::default()
        }
    }
}

/// Somebody in a plan as `viewer` sees them. `runs`: who checked in is for
/// whoever runs the plan, and for themselves.
fn participant_proto(
    row: &ParticipantRow,
    user: UserSummary,
    position: i64,
    viewer: Option<Uuid>,
    runs: bool,
) -> PlanParticipant {
    PlanParticipant {
        user: user.into(),
        role: row.role().into(),
        rsvp: row.rsvp().into(),
        comment: row.comment.clone(),
        responded_at: opt_ts(row.responded_at),
        invited_by_user_id: row.invited_by.map(|id| id.to_string()).unwrap_or_default(),
        waitlist_position: position as i32,
        checked_in_at: opt_ts(row.checked_in_at.filter(|_| runs || viewer == Some(row.user_id))),
        ..Default::default()
    }
}

/// One page of who gave an answer.
#[derive(FromRow)]
struct Listed {
    #[sqlx(flatten)]
    row: ParticipantRow,
    listed_at: Time,
    position: i64,
}

impl Plans {
    /// One plan, in full, as the one it was loaded for sees it.
    pub(crate) async fn plan_for(&self, access: Access) -> AppResult<Plan> {
        let asker = Asker::viewer(access.user_id);
        Ok(self.shown(vec![access], &asker, Detail::Full).await?.remove(0))
    }

    /// Plans for a list of the asker's, or of one of their communities. One
    /// of a community that says no by now is left out.
    pub(crate) async fn plans_listed(&self, rows: Vec<PlanRow>, asker: &Asker) -> AppResult<Vec<Plan>> {
        let accesses = self.accesses(rows, asker).await?;
        self.shown(accesses, asker, Detail::Preview).await
    }

    /// Those of these plans that the asker may see, as [`Self::plan_access`]
    /// answers for one.
    pub(crate) async fn accesses(&self, rows: Vec<PlanRow>, asker: &Asker) -> AppResult<Vec<Access>> {
        let mut communities: Vec<Uuid> = rows.iter().filter_map(|row| row.community_id).collect();
        communities.sort_unstable();
        communities.dedup();
        let standings = match communities.is_empty() {
            true => HashMap::new(),
            false => self.communities()?.standings(asker, &communities).await?,
        };
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        let mut mine: HashMap<Uuid, ParticipantRow> = match asker.user_id {
            Some(user_id) => sqlx::query_as::<_, ParticipantRow>(concat!(
                "SELECT ",
                participant_columns!(),
                " FROM plan_participants WHERE plan_id = ANY($1) AND user_id = $2"
            ))
            .bind(&ids)
            .bind(user_id)
            .fetch_all(&self.core.db)
            .await?
            .into_iter()
            .map(|row| (row.plan_id, row))
            .collect(),
            None => HashMap::new(),
        };
        Ok(rows
            .into_iter()
            .filter_map(|plan| {
                let circle = match plan.community_id {
                    None => Circle::Friends,
                    Some(id) => Circle::Community(standings.get(&id)?.clone()),
                };
                let me = mine.remove(&plan.id);
                // Among friends, being in it is what lets somebody see it.
                let sees = me.is_some() || matches!(circle, Circle::Community(_));
                (sees && asker.ensure_reaches(&circle).is_ok()).then_some(Access {
                    plan,
                    circle,
                    user_id: asker.user_id,
                    me,
                })
            })
            .collect())
    }

    async fn shown(&self, accesses: Vec<Access>, asker: &Asker, detail: Detail) -> AppResult<Vec<Plan>> {
        if accesses.is_empty() {
            return Ok(Vec::new());
        }
        let core = &self.core;
        let viewer = asker.user_id;
        let plan_ids: Vec<Uuid> = accesses.iter().map(|access| access.plan.id).collect();
        let of_friends: Vec<Uuid> =
            accesses.iter().filter(|a| a.plan.community_id.is_none()).map(|a| a.plan.id).collect();
        let of_communities: Vec<Uuid> =
            accesses.iter().filter(|a| a.plan.community_id.is_some()).map(|a| a.plan.id).collect();
        // Who comes to a community's plan, its checklist and its split are for its members.
        let from_inside: Vec<Uuid> = accesses
            .iter()
            .filter(|a| match &a.circle {
                Circle::Friends => true,
                Circle::Community(standing) => standing.is_member(),
            })
            .map(|a| a.plan.id)
            .collect();
        let hidden = match viewer {
            Some(viewer) if !of_communities.is_empty() => graph::blocked_ids_either(core, viewer).await?,
            _ => Vec::new(),
        };

        // Organizers first, then by answer (going, maybe, interested, waiting,
        // invited, declined); the waitlist in queue order.
        let everybody: Vec<ParticipantRow> = sqlx::query_as(concat!(
            "SELECT ",
            participant_columns!(),
            " FROM plan_participants WHERE plan_id = ANY($1)
              ORDER BY plan_id, role,
                       CASE rsvp WHEN 2 THEN 0 WHEN 3 THEN 1 WHEN 6 THEN 2 WHEN 5 THEN 3 WHEN 1 THEN 4 ELSE 5 END,
                       COALESCE(waitlisted_at, created_at), user_id"
        ))
        .bind(&of_friends)
        .fetch_all(&core.db)
        .await?;
        let mut people: HashMap<Uuid, Vec<ParticipantRow>> = HashMap::new();
        for row in everybody {
            people.entry(row.plan_id).or_default().push(row);
        }

        let numbers = self.numbers_of(&of_communities, &hidden).await?;
        let members_see: Vec<Uuid> = of_communities.iter().filter(|id| from_inside.contains(id)).copied().collect();
        let some_of_them = self.some_of(&members_see, &hidden, detail).await?;
        for row in some_of_them {
            people.entry(row.plan_id).or_default().push(row);
        }
        let positions = self.positions_of(&of_communities, viewer).await?;

        let mut checklists: HashMap<Uuid, Vec<ChecklistRow>> = HashMap::new();
        if detail == Detail::Full {
            for item in crate::checklist::items_of(core, &from_inside).await? {
                checklists.entry(item.plan_id).or_default().push(item);
            }
        }
        let checklist_counts: HashMap<Uuid, (i64, i64)> = sqlx::query_as::<_, (Uuid, i64, i64)>(
            "SELECT plan_id, count(*), count(*) FILTER (WHERE done) FROM plan_checklist_items
             WHERE plan_id = ANY($1) GROUP BY plan_id",
        )
        .bind(&from_inside)
        .fetch_all(&core.db)
        .await?
        .into_iter()
        .map(|(plan_id, total, done)| (plan_id, (total, done)))
        .collect();
        let expense_counts: HashMap<Uuid, i64> = sqlx::query_as::<_, (Uuid, i64)>(
            "SELECT plan_id, count(*) FROM plan_expenses WHERE plan_id = ANY($1) GROUP BY plan_id",
        )
        .bind(&from_inside)
        .fetch_all(&core.db)
        .await?
        .into_iter()
        .collect();
        let comments = core.comment_counts.apart(viewer, SubjectType::SUBJECT_TYPE_PLAN, &plan_ids).await?;

        // Who each plan names, in order.
        let mut listed: HashMap<Uuid, Vec<ParticipantRow>> = HashMap::new();
        let mut counts: HashMap<Uuid, PlanCounts> = HashMap::new();
        for access in &accesses {
            let plan = &access.plan;
            let all = people.remove(&plan.id).unwrap_or_default();
            let named = match &access.circle {
                Circle::Friends => {
                    counts.insert(plan.id, counts_of(&all));
                    if detail == Detail::Full {
                        all
                    } else {
                        let host = all.iter().filter(|p| p.role() == PlanRole::PLAN_ROLE_HOST);
                        let going = all
                            .iter()
                            .filter(|p| p.role() != PlanRole::PLAN_ROLE_HOST && p.rsvp() == Rsvp::RSVP_GOING)
                            .take(PREVIEW_PARTICIPANTS);
                        host.chain(going).cloned().collect()
                    }
                }
                Circle::Community(_) => {
                    counts.insert(plan.id, numbers.get(&plan.id).copied().unwrap_or_default().counts(plan));
                    // Whose plan it is everybody sees who sees the plan, also
                    // once the host has taken their answer back.
                    let host = (all.iter().chain(&access.me).find(|p| p.user_id == plan.host_id).cloned())
                        .unwrap_or_else(|| ParticipantRow::unanswered_host(plan));
                    let mut seen = HashSet::from([host.user_id]);
                    let others = access.me.iter().cloned().chain(all);
                    let mut named = vec![host];
                    named.extend(others.filter(|p| seen.insert(p.user_id)));
                    named
                }
            };
            listed.insert(plan.id, named);
        }
        let needed: HashSet<Uuid> = listed.values().flatten().map(|p| p.user_id).collect();
        let needed: Vec<Uuid> = needed.into_iter().collect();
        let users = tokuly_identity::summaries(core, &needed).await?;

        let now = now();
        Ok(accesses
            .into_iter()
            .map(|access| {
                let row = &access.plan;
                let runs = access.is_organizer();
                let inside = matches!(access.circle, Circle::Friends) || access.is_going();
                let my_position = positions.get(&row.id).copied().unwrap_or(0);
                let mut waiting = 0;
                let mut mine = 0;
                let participants = (listed.remove(&row.id).unwrap_or_default().iter())
                    .map(|p| {
                        let itself = viewer == Some(p.user_id);
                        let position = match (p.rsvp(), row.community_id) {
                            (Rsvp::RSVP_WAITLISTED, None) => {
                                waiting += 1;
                                waiting
                            }
                            (Rsvp::RSVP_WAITLISTED, Some(_)) if itself => my_position,
                            _ => 0,
                        };
                        if itself {
                            mine = position;
                        }
                        participant_proto(p, users::pick(&users, p.user_id), position, viewer, runs)
                    })
                    .collect();
                let counts = counts.remove(&row.id).unwrap_or_default();
                let taken = match row.community_id {
                    None => counts.going,
                    Some(_) => numbers.get(&row.id).map_or(0, |numbers| numbers.places_taken as i32),
                };
                let my_role = match &access.me {
                    Some(me) => me.role(),
                    None if access.is_host() => PlanRole::PLAN_ROLE_HOST,
                    None => PlanRole::PLAN_ROLE_UNSPECIFIED,
                };
                let (checklist_count, checklist_done_count) =
                    checklist_counts.get(&row.id).copied().unwrap_or_default();
                let checklist = checklists.remove(&row.id).unwrap_or_default();
                Plan {
                    id: row.id.to_string(),
                    title: row.title.clone(),
                    emoji: row.emoji.clone(),
                    description: row.description.clone(),
                    link_preview: row.link.shown(core).into(),
                    time: row.schedule().to_proto().into(),
                    place: row.place().into(),
                    online: row.online,
                    online_url: if inside { row.online_url.clone() } else { String::new() },
                    cover: image_from_json(row.cover.as_ref()).into(),
                    community: access.circle.community().map(|community| community.to_proto()).into(),
                    status: PlanStatus::from_i32(row.status as i32)
                        .unwrap_or(PlanStatus::PLAN_STATUS_UNSPECIFIED)
                        .into(),
                    host_user_id: row.host_id.to_string(),
                    guests_can_invite: row.guests_can_invite,
                    capacity: row.capacity,
                    places_left: (row.capacity > 0).then(|| (row.capacity - taken).max(0)),
                    remind_day_before: row.remind_day_before,
                    remind_minutes_before: row.remind_minutes_before,
                    currency: row.currency.clone(),
                    counts: counts.into(),
                    participants,
                    my_role: my_role.into(),
                    my_rsvp: access.rsvp().into(),
                    my_waitlist_position: mine as i32,
                    my_checked_in_at: opt_ts(access.me.as_ref().and_then(|me| me.checked_in_at)),
                    my_rights: access.rights(now).into(),
                    checklist: checklist.iter().map(ChecklistRow::to_proto).collect(),
                    checklist_count: checklist_count as i32,
                    checklist_done_count: checklist_done_count as i32,
                    expense_count: expense_counts.get(&row.id).copied().unwrap_or(0) as i32,
                    comment_count: comments.of(row.id, row.comment_count),
                    like_count: row.like_count,
                    poll_id: row.poll_id.map(|id| id.to_string()).unwrap_or_default(),
                    cancel_reason: row.cancel_reason.clone(),
                    cancelled_at: opt_ts(row.cancelled_at),
                    over: row.is_over(now),
                    created_at: ts(row.created_at),
                    updated_at: ts(row.updated_at),
                    ..Default::default()
                }
            })
            .collect())
    }

    /// How many people gave which answer to each of `plan_ids`, without `hidden`.
    async fn numbers_of(&self, plan_ids: &[Uuid], hidden: &[Uuid]) -> AppResult<HashMap<Uuid, Numbers>> {
        if plan_ids.is_empty() {
            return Ok(HashMap::new());
        }
        #[derive(FromRow)]
        struct Row {
            plan_id: Uuid,
            #[sqlx(flatten)]
            numbers: Numbers,
        }
        let rows: Vec<Row> = sqlx::query_as(
            "SELECT m.plan_id,
                    count(*) FILTER (WHERE m.rsvp = 2 AND v.shown) AS going,
                    count(*) FILTER (WHERE m.rsvp = 3 AND v.shown) AS maybe,
                    count(*) FILTER (WHERE m.rsvp = 4 AND v.shown) AS declined,
                    count(*) FILTER (WHERE m.rsvp = 5 AND v.shown) AS waitlisted,
                    count(*) FILTER (WHERE m.rsvp = 6 AND v.shown) AS interested,
                    count(*) FILTER (WHERE m.checked_in_at IS NOT NULL AND v.shown) AS attended,
                    count(*) FILTER (WHERE m.rsvp = 2) AS places_taken
             FROM plan_participants m CROSS JOIN LATERAL (SELECT NOT (m.user_id = ANY($2)) AS shown) v
             WHERE m.plan_id = ANY($1) GROUP BY m.plan_id",
        )
        .bind(plan_ids)
        .bind(hidden)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows.into_iter().map(|row| (row.plan_id, row.numbers)).collect())
    }

    /// Of each of these communities' plans: the first few going, without
    /// `hidden`, and in full whoever its checklist and its split speak of.
    async fn some_of(&self, plan_ids: &[Uuid], hidden: &[Uuid], detail: Detail) -> AppResult<Vec<ParticipantRow>> {
        if plan_ids.is_empty() {
            return Ok(Vec::new());
        }
        let mut rows: Vec<ParticipantRow> = sqlx::query_as(concat!(
            "SELECT ",
            participant_columns!(),
            " FROM unnest($1::uuid[]) AS shown (id) CROSS JOIN LATERAL (
                  SELECT * FROM plan_participants m
                  WHERE m.plan_id = shown.id AND m.rsvp = 2 AND NOT (m.user_id = ANY($2))
                  ORDER BY COALESCE(m.waitlisted_at, m.responded_at, m.created_at), m.user_id LIMIT $3
              ) going"
        ))
        .bind(plan_ids)
        .bind(hidden)
        .bind(PREVIEW_PARTICIPANTS as i64)
        .fetch_all(&self.core.db)
        .await?;
        if detail == Detail::Full {
            let named: Vec<ParticipantRow> = sqlx::query_as(concat!(
                "SELECT ",
                participant_columns!(),
                " FROM plan_participants WHERE (plan_id, user_id) IN (
                      SELECT plan_id, unnest(ARRAY[created_by, claimed_by, done_by]) FROM plan_checklist_items WHERE plan_id = ANY($1)
                      UNION SELECT plan_id, unnest(ARRAY[created_by, paid_by]) FROM plan_expenses WHERE plan_id = ANY($1)
                      UNION SELECT e.plan_id, s.user_id FROM plan_expense_shares s JOIN plan_expenses e ON e.id = s.expense_id WHERE e.plan_id = ANY($1)
                      UNION SELECT plan_id, unnest(ARRAY[from_user_id, to_user_id]) FROM plan_settlements WHERE plan_id = ANY($1)
                  ) ORDER BY plan_id, created_at, user_id"
            ))
            .bind(plan_ids)
            .fetch_all(&self.core.db)
            .await?;
            rows.extend(named);
        }
        Ok(rows)
    }

    /// `viewer`'s place in the queue of each of `plan_ids` they wait for: it
    /// counts who queued before them, whoever that is.
    async fn positions_of(&self, plan_ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, i64>> {
        let Some(viewer) = viewer.filter(|_| !plan_ids.is_empty()) else { return Ok(HashMap::new()) };
        let positions: Vec<(Uuid, i64)> = sqlx::query_as(
            "SELECT me.plan_id, (SELECT count(*) FROM plan_participants w WHERE w.plan_id = me.plan_id AND w.rsvp = 5
                                   AND (w.waitlisted_at, w.user_id) <= (me.waitlisted_at, me.user_id))
             FROM plan_participants me WHERE me.plan_id = ANY($1) AND me.user_id = $2 AND me.rsvp = 5",
        )
        .bind(plan_ids)
        .bind(viewer)
        .fetch_all(&self.core.db)
        .await?;
        Ok(positions.into_iter().collect())
    }

    /// Who gave the answer `rsvp` (going, when it is not said), in the order
    /// they gave it.
    pub(crate) async fn list_plan_participants(
        &self,
        asker: &Asker,
        plan_id: Uuid,
        rsvp: Rsvp,
        checked_in_only: bool,
        page: &Page,
    ) -> AppResult<(Vec<PlanParticipant>, tokuly_proto::common::PageInfo)> {
        let access = self.plan_access(plan_id, asker).await?;
        let (runs, hidden) = match &access.circle {
            Circle::Friends => {
                if checked_in_only {
                    access.ensure_organizer()?;
                }
                (access.is_organizer(), Vec::new())
            }
            Circle::Community(standing) => {
                let runs = standing.require_directory().await? || access.is_organizer();
                if checked_in_only && !runs {
                    return Err(standing.refusal());
                }
                let hidden = match asker.user_id {
                    Some(viewer) => graph::blocked_ids_either(&self.core, viewer).await?,
                    None => Vec::new(),
                };
                (runs, hidden)
            }
        };
        let rsvp = if rsvp == Rsvp::RSVP_UNSPECIFIED { Rsvp::RSVP_GOING } else { rsvp };
        let after: Option<(Time, Uuid)> = page.decode()?;
        let mut rows: Vec<Listed> = sqlx::query_as(concat!(
            "SELECT ",
            participant_columns!(),
            ", COALESCE(waitlisted_at, responded_at, created_at) AS listed_at,
               CASE WHEN rsvp = 5 THEN (SELECT count(*) FROM plan_participants w WHERE w.plan_id = m.plan_id AND w.rsvp = 5
                                          AND (w.waitlisted_at, w.user_id) <= (m.waitlisted_at, m.user_id)) ELSE 0 END AS position
             FROM plan_participants m
             WHERE plan_id = $1 AND rsvp = $2 AND (NOT $3 OR checked_in_at IS NOT NULL) AND NOT (user_id = ANY($4))
               AND ($5::timestamptz IS NULL OR (COALESCE(waitlisted_at, responded_at, created_at), user_id) > ($5, $6))
             ORDER BY COALESCE(waitlisted_at, responded_at, created_at), user_id LIMIT $7"
        ))
        .bind(plan_id)
        .bind(rsvp as i32 as i16)
        .bind(checked_in_only)
        .bind(&hidden)
        .bind(after.map(|(at, _)| at))
        .bind(after.map(|(_, id)| id))
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |listed| (listed.listed_at, listed.row.user_id));
        let ids: Vec<Uuid> = rows.iter().map(|listed| listed.row.user_id).collect();
        let users = tokuly_identity::summaries(&self.core, &ids).await?;
        let shown = |listed: &Listed| {
            let user = users::pick(&users, listed.row.user_id);
            participant_proto(&listed.row, user, listed.position, asker.user_id, runs)
        };
        Ok((rows.iter().map(shown).collect(), info))
    }

    /// Somebody in a plan, for whoever runs it.
    pub(crate) async fn participant_for_organizer(&self, row: &ParticipantRow) -> AppResult<PlanParticipant> {
        let user = tokuly_identity::summary(&self.core, row.user_id).await?;
        Ok(participant_proto(row, user, 0, None, true))
    }
}
