//! Migration 2318 on events as they were: one whose organiser never answered it is a plan like any other, with no
//! answer made up for its host, and one that was taken down before the migration comes back when that is reversed.
//! The tables that are gone are made again as their own migrations made them.
use chrono::Duration;
use tokuly_proto::plans::*;
use tokuly_testkit::{Takedown, TestUser};
use uuid::Uuid;

use crate::common::*;

const MIGRATION: &str = include_str!("../../../../migrations/2318_community_events_are_plans.sql");

/// The part of a migration from `start` to the end of its statement.
fn statement(migration: &'static str, start: &str) -> &'static str {
    let from = migration.find(start).unwrap_or_else(|| panic!("no `{start}`"));
    &migration[from..from + migration[from..].find(";\n").expect("its end") + 1]
}

async fn sql(ctx: &Ctx, statement: &'static str) {
    sqlx::raw_sql(statement).execute(&ctx.app.core.db).await.unwrap();
}

/// The database as it was before.
async fn as_before(ctx: &Ctx) {
    let community = include_str!("../../../../migrations/2300_community.sql");
    for old in [
        statement(community, "CREATE TABLE community_events ("),
        statement(community, "CREATE TABLE community_event_attendees ("),
        include_str!("../../../../migrations/2304_community_event_place_id.sql"),
        statement(include_str!("../../../../migrations/2308_community_links.sql"), "ALTER TABLE community_events"),
        "ALTER TABLE community_moderation_log RENAME COLUMN plan_id TO event_id",
        // What the migration reads of the admin domain, which is not built here.
        "CREATE TABLE moderation_actions (id uuid PRIMARY KEY, kind integer NOT NULL, target_user_id uuid,
             subject_type integer, subject_id uuid, created_at timestamptz NOT NULL, undone_at timestamptz)",
    ] {
        sql(ctx, old).await;
    }
}

/// An event of two hours, `starts_in` from now, with who said they come.
async fn event(
    ctx: &Ctx,
    community: &str,
    organizer: &TestUser,
    title: &str,
    starts_in: Duration,
    going: &[&TestUser],
) -> String {
    let starts_at = now() + starts_in;
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO community_events (community_id, organizer_id, title, starts_at, ends_at, going_count, created_at)
         VALUES ($1::uuid, $2, $3, $4, $4 + interval '2 hours', $5, now() - interval '9 days') RETURNING id",
    )
    .bind(community)
    .bind(organizer.id)
    .bind(title)
    .bind(starts_at)
    .bind(going.len() as i32)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    for user in going {
        sqlx::query("INSERT INTO community_event_attendees (event_id, user_id, status) VALUES ($1, $2, 1)")
            .bind(id)
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    id.to_string()
}

/// Site moderation took an event down, as it did before the migration: only the mark is left.
async fn taken_down_before(ctx: &Ctx, event: &str, organizer: &TestUser) -> Takedown {
    let action_id = Uuid::now_v7();
    sqlx::query("INSERT INTO moderation_actions VALUES ($1, 2, $2, 24, $3::uuid, now() - interval '1 minute', NULL)")
        .bind(action_id)
        .bind(organizer.id)
        .bind(event)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE community_events SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1::uuid")
        .bind(event)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let subject = serde_json::json!({ "action_id": action_id, "subject_type": 19, "subject_id": event });
    Takedown {
        action_id,
        holders: Vec::new(),
        handed_over: Vec::new(),
        removed: subject.clone(),
        restored: subject,
        parts: Vec::new(),
    }
}

async fn reminders(ctx: &Ctx, user: &TestUser) -> usize {
    ctx.notifications(user.id, "community.event_reminder").await.len()
}

/// The titles in `user`'s own list of plans, and in their calendar around now. (Their own birthday, 1 January for
/// every test account, stands in that calendar without a title.)
async fn own(ctx: &Ctx, user: &TestUser) -> (Vec<String>, Vec<String>) {
    let list = ListPlansRequest { include_declined: true, ..Default::default() };
    let listed: ListPlansResponse = ctx.plans("ListPlans", Some(user), &list).await.unwrap();
    let mut dated = Vec::new();
    for at in [now(), now() + Duration::days(1)] {
        let month =
            GetCalendarRequest { month: at.format("%Y-%m").to_string(), time_zone: "UTC".into(), ..Default::default() };
        let shown: GetCalendarResponse =
            ctx.app.call("tokuly.plans.v1.CalendarService/GetCalendar", Some(user), &month).await.unwrap();
        let others =
            shown.entries.into_iter().filter(|entry| entry.kind != CalendarEntryKind::CALENDAR_ENTRY_KIND_BIRTHDAY);
        dated.extend(others.map(|entry| entry.title));
    }
    dated.sort();
    dated.dedup();
    let mut titles: Vec<String> = listed.plans.into_iter().map(|plan| plan.title).collect();
    titles.sort();
    (titles, dated)
}

#[tokio::test]
async fn an_event_whose_organiser_never_answered_is_a_whole_plan() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let host = ctx.moderator(&owner, &community).await;
    let guest = ctx.member(&owner, &community, "Guest").await;
    as_before(&ctx).await;
    let make = async |title: &str, starts_in: Duration, going: &[&TestUser]| {
        event(&ctx, &community.id, &host, title, starts_in, going).await
    };
    let soon = make("もうすぐ", Duration::minutes(30), &[&guest]).await;
    let tomorrow = make("あした", Duration::hours(20), &[&guest]).await;
    let over = make("おわった", Duration::hours(-30), &[&guest]).await;
    let down = make("消された", Duration::hours(50), &[&guest]).await;
    let gone = make("自分で消した", Duration::hours(50), &[&guest]).await;
    let takedown = taken_down_before(&ctx, &down, &host).await;
    sqlx::query("UPDATE community_events SET deleted_at = now() - interval '1 day' WHERE id = $1::uuid")
        .bind(&gone)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let too_late = taken_down_before(&ctx, &gone, &host).await;
    sql(&ctx, MIGRATION).await;

    // No answer is made up: the four answers there were are the only ones.
    let hosting: i64 = sqlx::query_scalar("SELECT count(*) FROM plan_participants WHERE user_id = $1")
        .bind(host.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(hosting, 0);

    // The page, for each of them: whose it is, what they may do, and who comes.
    for id in [&soon, &tomorrow, &over] {
        for viewer in [Some(&host), Some(&guest), Some(&owner), None] {
            let plan = ctx.get_plan(viewer, id).await.unwrap();
            assert_eq!((plan.host_user_id.as_str(), plan.counts.going), (&*host.id.to_string(), 1));
            let first = &plan.participants[0];
            assert_eq!((first.user.id.as_str(), first.role.to_i32()), (&*host.id.to_string(), 1));
            assert_eq!(first.rsvp, Rsvp::RSVP_UNSPECIFIED);
        }
        let plan = ctx.get_plan(Some(&host), id).await.unwrap();
        assert_eq!((plan.my_role.to_i32(), plan.my_rsvp.to_i32()), (1, 0));
        assert!(plan.my_rights.run && plan.my_rights.see_people);
    }
    // Who comes is who said so.
    let list = ListPlanParticipantsRequest { plan_id: soon.clone(), ..Default::default() };
    for viewer in [&host, &guest] {
        let people: ListPlanParticipantsResponse =
            ctx.plans("ListPlanParticipants", Some(viewer), &list).await.unwrap();
        let ids: Vec<&str> = people.participants.iter().map(|person| person.user.id.as_str()).collect();
        assert_eq!(ids, [guest.id.to_string()]);
    }

    // The community has it on its calendar; the host's own holds what they answered.
    let calendar = ListCommunityPlansRequest { community_id: community.id.clone(), ..Default::default() };
    let ahead: ListCommunityPlansResponse = ctx.plans("ListCommunityPlans", Some(&host), &calendar).await.unwrap();
    assert_eq!(ahead.plans.iter().map(|plan| plan.title.as_str()).collect::<Vec<_>>(), ["もうすぐ", "あした"]);
    assert_eq!(own(&ctx, &host).await, (vec![], vec![]));
    assert_eq!(own(&ctx, &guest).await.0, ["あした", "もうすぐ"]);

    // The host runs it: rewords it, shows the code and checks in by hand whoever said that they come.
    let title = UpdatePlanRequest { plan_id: soon.clone(), title: Some("まもなく".into()), ..Default::default() };
    assert_eq!(ctx.update_plan(&host, &title).await.title, "まもなく");
    let code = GetCheckInCodeRequest { plan_id: soon.clone(), ..Default::default() };
    let shown: GetCheckInCodeResponse = ctx.plans("GetCheckInCode", Some(&host), &code).await.unwrap();
    let with_code = CheckInRequest { plan_id: soon.clone(), code: shown.code.clone(), ..Default::default() };
    assert_eq!(ctx.plans_reason("CheckIn", Some(&host), &with_code).await, "NOT_GOING");
    let by_hand = |user: &TestUser| CheckInParticipantRequest {
        plan_id: soon.clone(),
        user_id: user.id.to_string(),
        ..Default::default()
    };
    assert_eq!(ctx.plans_reason("CheckInParticipant", Some(&host), &by_hand(&host)).await, "PARTICIPANT_NOT_FOUND");
    let _: CheckInParticipantResponse = ctx.plans("CheckInParticipant", Some(&host), &by_hand(&guest)).await.unwrap();
    assert_eq!(ctx.get_plan(Some(&host), &soon).await.unwrap().counts.attended, 1);

    // Reminders are for those who come.
    ctx.plans_of.run_due_work().await.unwrap();
    assert_eq!((reminders(&ctx, &host).await, reminders(&ctx, &guest).await), (0, 2));

    // They may bring something without coming.
    let item = AddChecklistItemRequest { plan_id: tomorrow.clone(), text: "しきもの".into(), ..Default::default() };
    let added: AddChecklistItemResponse = ctx.plans("AddChecklistItem", Some(&host), &item).await.unwrap();
    let claim =
        UpdateChecklistItemRequest { item_id: added.item.id.clone(), claimed: Some(true), ..Default::default() };
    let _: UpdateChecklistItemResponse = ctx.plans("UpdateChecklistItem", Some(&host), &claim).await.unwrap();
    let claimed_by = async || {
        let plan = ctx.get_plan(Some(&guest), &tomorrow).await.unwrap();
        plan.checklist[0].claimed_by_user_id.clone()
    };
    assert_eq!(claimed_by().await, host.id.to_string());

    // Their first answer is the host's.
    let answered = ctx.try_answer(&host, &soon, Rsvp::RSVP_INTERESTED).await.unwrap();
    assert_eq!((answered.my_role.to_i32(), answered.counts.interested), (1, 1));
    assert_eq!(own(&ctx, &host).await.0, ["まもなく"]);

    // Taken down before the migration, and given back after it, whole. One deleted before that stays deleted.
    assert_eq!(ctx.get_plan(Some(&guest), &down).await.unwrap_err().reason, "PLAN_NOT_FOUND");
    ctx.app.reverse_takedown(&takedown).await;
    ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
    let back = ctx.get_plan(Some(&guest), &down).await.unwrap();
    assert_eq!((back.title.as_str(), back.my_rsvp.to_i32()), ("消された", 2));
    let due: bool = sqlx::query_scalar(
        "SELECT day_before_due_at = start_at - interval '1 day' AND before_due_at = start_at - interval '1 hour'
         FROM plans WHERE id = $1::uuid",
    )
    .bind(&down)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(due, "its reminders are due again");
    assert!(!tokuly_core::takedown::is_kept(&ctx.app.core.db, too_late.action_id).await.unwrap());
    assert_eq!(ctx.get_plan(Some(&guest), &gone).await.unwrap_err().reason, "PLAN_NOT_FOUND");

    // The host's account is erased: the plans stay the community's, and nobody waits for what they would bring.
    sqlx::query("UPDATE users SET deleted_at = now(), display_name = '' WHERE id = $1")
        .bind(host.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.deliver("identity.user.deleted", Some(host.id), serde_json::json!({ "user_id": host.id })).await;
    for id in [&soon, &tomorrow, &over, &down] {
        let plan = ctx.get_plan(Some(&guest), id).await.unwrap();
        assert_eq!((plan.counts.going, plan.counts.interested, plan.my_rsvp.to_i32()), (1, 0, 2));
        assert!(ctx.get_plan(Some(&owner), id).await.unwrap().my_rights.run);
    }
    assert_eq!(claimed_by().await, "");
}
