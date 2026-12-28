//! The plans of a community: who puts them on its calendar, answers them,
//! runs them and hears of them, as the community's roles say.
use crate::common;

use chrono::Duration;
use common::*;
use tokuly_proto::{
    community::{community_event::Event as Pushed, *},
    plans::{
        AddChecklistItemRequest, AddChecklistItemResponse, AddExpenseRequest, ChecklistKind, ExpenseInput,
        ExpenseShare, GetSplitRequest, GetSplitResponse, InviteToPlanRequest, LeavePlanRequest, ListPlansRequest,
        ListPlansResponse, PlanStatus, SplitMethod, UpdateChecklistItemRequest, UpdateChecklistItemResponse,
    },
};
use tokuly_testkit::TestUser;

async fn people(ctx: &Ctx, viewer: &TestUser, request: &ListPlanParticipantsRequest) -> Vec<PlanParticipant> {
    let response: ListPlanParticipantsResponse =
        ctx.plans("ListPlanParticipants", Some(viewer), request).await.unwrap();
    response.participants
}

/// Lets plain members put plans on the calendar of `community`.
async fn open_plans_to_members(ctx: &Ctx, owner: &TestUser, community: &Community) {
    let request = UpdateCommunityRequest {
        community_id: community.id.clone(),
        settings: CommunitySettings { members_can_create_events: true, ..Default::default() }.into(),
        ..Default::default()
    };
    let _: UpdateCommunityResponse =
        ctx.call("CommunityService", "UpdateCommunity", Some(owner), &request).await.unwrap();
}

async fn time_out(ctx: &Ctx, owner: &TestUser, community: &Community, user: &TestUser) {
    let timeout = TimeoutMemberRequest {
        community_id: community.id.clone(),
        user_id: user.id.to_string(),
        duration_seconds: 600,
        reason: "頭を冷やそう".into(),
        ..Default::default()
    };
    let _: TimeoutMemberResponse =
        ctx.call("CommunityModerationService", "TimeoutMember", Some(owner), &timeout).await.unwrap();
}

fn change(plan: &Plan) -> UpdatePlanRequest {
    UpdatePlanRequest { plan_id: plan.id.clone(), ..Default::default() }
}

fn starts(plan: &Plan) -> i64 {
    match &plan.time.start {
        Some(plan_time::Start::StartAt(at)) => at.seconds,
        other => panic!("a start time, not {other:?}"),
    }
}

/// Whether the community's topic said that `plan` changed.
async fn said_changed(topic: &mut tokuly_testkit::FrameListener, plan: &Plan) -> bool {
    pushes(topic)
        .await
        .iter()
        .any(|push| matches!(push, Pushed::CommunityPlanChanged(changed) if changed.plan_id == plan.id))
}

#[tokio::test]
async fn plans_are_put_on_the_calendar_by_those_allowed() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let member = ctx.member(&owner, &community, "Member").await;
    let moderator = ctx.moderator(&owner, &community).await;
    let request = CreatePlanRequest {
        place: PlanPlace {
            name: "第2体育館".into(),
            address: "東京都".into(),
            location: tokuly_proto::common::LatLng { lat: 35.68, lng: 139.76, ..Default::default() }.into(),
            place_id: "0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b".into(),
            ..Default::default()
        }
        .into(),
        capacity: 20,
        ..ctx.new_plan(&community)
    };
    assert_eq!(ctx.plans_reason("CreatePlan", Some(&member), &request).await, "PERMISSION_DENIED");
    assert_eq!(ctx.plans_reason("CreatePlan", None, &request).await, "SIGN_IN_REQUIRED");

    let mut topic = ctx.app.listen_topic(&format!("community:{}", community.id)).await;
    let plan = ctx.try_plan(&moderator, &request).await.unwrap();
    assert_eq!(plan.host_user_id, moderator.id.to_string());
    assert_eq!((plan.title.as_str(), plan.capacity, plan.counts.going), ("オフ会", 20, 1));
    assert_eq!((plan.place.name.as_str(), plan.place.location.lat), ("第2体育館", 35.68));
    assert_eq!(plan.place.place_id, "0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b");
    assert_eq!((plan.community.id.as_str(), plan.community.handle.as_str()), (&*community.id, &*community.handle));
    assert!(!plan.online);
    // The host is going, and runs the plan.
    assert_eq!(plan.my_rsvp, Rsvp::RSVP_GOING);
    assert!(plan.my_rights.run && plan.my_rights.delete);
    assert!(said_changed(&mut topic, &plan).await);

    // Anyone reads a public community's calendar.
    let seen = ctx.get_plan(None, &plan.id).await.unwrap();
    assert_eq!(seen.my_rsvp, Rsvp::RSVP_UNSPECIFIED);
    assert!(!seen.my_rights.answer && !seen.my_rights.see_people);
    let as_member = ctx.get_plan(Some(&member), &plan.id).await.unwrap();
    assert_eq!(as_member.my_rsvp, Rsvp::RSVP_UNSPECIFIED);
    assert!(!as_member.my_rights.run && as_member.my_rights.answer && as_member.my_rights.see_people);

    // A community may let its members organise.
    open_plans_to_members(&ctx, &owner, &community).await;
    assert_eq!(ctx.try_plan(&member, &request).await.unwrap().host_user_id, member.id.to_string());
    // Nobody is invited: the members are who it is for.
    let inviting = CreatePlanRequest { invitee_ids: vec![member.id.to_string()], ..request.clone() };
    assert_eq!(ctx.plans_reason("CreatePlan", Some(&owner), &inviting).await, "OF_A_COMMUNITY");
    let nowhere = CreatePlanRequest { community_id: "no-such-community".into(), ..request };
    assert_eq!(ctx.plans_reason("CreatePlan", Some(&owner), &nowhere).await, "COMMUNITY_NOT_FOUND");
}

#[tokio::test]
async fn the_link_of_an_online_plan_is_for_those_who_come() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let member = ctx.member(&owner, &community, "Member").await;
    let request = CreatePlanRequest {
        online: true,
        online_url: "https://meet.example.com/room".into(),
        place: Default::default(),
        ..ctx.new_plan(&community)
    };
    let script = CreatePlanRequest { online_url: "javascript:alert(1)".into(), ..request.clone() };
    assert_eq!(ctx.plans_reason("CreatePlan", Some(&owner), &script).await, "URL_INVALID");
    let plan = ctx.try_plan(&owner, &request).await.unwrap();
    assert!(plan.online && plan.place.as_option().is_none());
    assert_eq!(plan.online_url, "https://meet.example.com/room");
    assert!(ctx.get_plan(Some(&member), &plan.id).await.unwrap().online_url.is_empty());
    assert!(ctx.get_plan(None, &plan.id).await.unwrap().online_url.is_empty());
    let going = ctx.answer(&member, &plan, Rsvp::RSVP_GOING).await;
    assert_eq!(going.online_url, "https://meet.example.com/room");
}

#[tokio::test]
async fn answers_fill_the_places_and_the_waitlist_moves_up() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let mut users = Vec::new();
    for name in ["A", "B", "C", "D"] {
        users.push(ctx.member(&owner, &community, name).await);
    }
    let [a, b, c, d] = &users[..] else { unreachable!() };
    let outsider = ctx.app.user("Outsider").await;
    let plan = ctx.try_plan(&owner, &CreatePlanRequest { capacity: 2, ..ctx.new_plan(&community) }).await.unwrap();
    use Rsvp::*;

    // Two places: the host has one, A takes the other, B and C queue up.
    assert_eq!(ctx.answer(a, &plan, RSVP_GOING).await.my_rsvp, RSVP_GOING);
    let b_waits = ctx.answer(b, &plan, RSVP_GOING).await;
    assert_eq!((b_waits.my_rsvp, b_waits.my_waitlist_position), (RSVP_WAITLISTED.into(), 1));
    let c_waits = ctx.answer(c, &plan, RSVP_GOING).await;
    assert_eq!((c_waits.my_rsvp, c_waits.my_waitlist_position), (RSVP_WAITLISTED.into(), 2));
    let d_interested = ctx.answer(d, &plan, RSVP_INTERESTED).await;
    assert_eq!(d_interested.my_rsvp, RSVP_INTERESTED);
    let counts = &d_interested.counts;
    assert_eq!((counts.going, counts.waitlisted, counts.interested), (2, 2, 1));

    // A cannot make it: B, who waited longest, moves up and is told.
    let mut topic = ctx.app.listen_topic(&format!("community:{}", community.id)).await;
    let a_out = ctx.answer(a, &plan, RSVP_DECLINED).await;
    assert_eq!(a_out.my_rsvp, RSVP_DECLINED);
    assert_eq!((a_out.counts.going, a_out.counts.waitlisted), (2, 1));
    assert_eq!(ctx.get_plan(Some(b), &plan.id).await.unwrap().my_rsvp, RSVP_GOING);
    let told = ctx.notifications(b.id, "community.event_update").await;
    assert_eq!(told.len(), 1);
    assert_eq!(told[0]["data"]["update"], "promoted");
    assert!(ctx.notifications(c.id, "community.event_update").await.is_empty());
    assert_eq!(ctx.get_plan(Some(c), &plan.id).await.unwrap().my_waitlist_position, 1);
    assert!(said_changed(&mut topic, &plan).await);

    // Answering "going" again keeps what one has; A, back again, queues behind C.
    assert_eq!(ctx.answer(b, &plan, RSVP_GOING).await.my_rsvp, RSVP_GOING);
    assert_eq!(ctx.answer(c, &plan, RSVP_GOING).await.my_waitlist_position, 1);
    assert_eq!(ctx.answer(a, &plan, RSVP_GOING).await.my_waitlist_position, 2);

    // More room lets the whole queue in.
    let updated = ctx.update_plan(&owner, &UpdatePlanRequest { capacity: Some(4), ..change(&plan) }).await;
    assert_eq!((updated.counts.going, updated.counts.waitlisted), (4, 0));
    assert_eq!(ctx.notifications(c.id, "community.event_update").await[0]["data"]["update"], "promoted");
    // Full again: D, deciding to come after all, waits.
    assert_eq!(ctx.answer(d, &plan, RSVP_GOING).await.my_rsvp, RSVP_WAITLISTED);

    // Someone who leaves the community gives up their place.
    let leave = LeaveCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: LeaveCommunityResponse = ctx.call("CommunityService", "LeaveCommunity", Some(c), &leave).await.unwrap();
    let after = ctx.get_plan(Some(d), &plan.id).await.unwrap();
    assert_eq!(after.my_rsvp, RSVP_GOING);
    assert_eq!((after.counts.going, after.counts.waitlisted, after.counts.interested), (4, 0, 0));

    // たぶん is an answer here too, and frees the place.
    assert_eq!(ctx.answer(d, &plan, RSVP_MAYBE).await.counts.maybe, 1);
    assert_eq!(ctx.try_answer(&outsider, &plan.id, RSVP_GOING).await.unwrap_err().reason, "NOT_A_MEMBER");
    // A plan that is over takes no answers.
    ctx.move_plan(&plan.id, Duration::hours(-5), Duration::hours(2)).await;
    assert_eq!(ctx.try_answer(a, &plan.id, RSVP_INTERESTED).await.unwrap_err().reason, "PLAN_OVER");
}

/// The host of a community's plan answers like everybody else: they may put it on for others.
#[tokio::test]
async fn the_host_of_a_community_s_plan_may_stay_away() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let plan = ctx.plan(&owner, &community).await;
    let away = ctx.answer(&owner, &plan, Rsvp::RSVP_DECLINED).await;
    assert_eq!((away.my_rsvp, away.counts.going), (Rsvp::RSVP_DECLINED.into(), 0));
    assert!(away.my_rights.run);
}

#[tokio::test]
async fn plans_are_edited_cancelled_and_removed_by_those_who_run_them() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    open_plans_to_members(&ctx, &owner, &community).await;
    let host = ctx.member(&owner, &community, "Host").await;
    let guest = ctx.member(&owner, &community, "Guest").await;
    let moderator = ctx.moderator(&owner, &community).await;
    let plan = ctx.plan(&host, &community).await;
    ctx.answer(&guest, &plan, Rsvp::RSVP_GOING).await;

    let retitle = UpdatePlanRequest { title: Some("オフ会 (改)".into()), ..change(&plan) };
    assert_eq!(ctx.plans_reason("UpdatePlan", Some(&guest), &retitle).await, "PERMISSION_DENIED");
    assert_eq!(ctx.update_plan(&host, &retitle).await.title, "オフ会 (改)");
    // Nothing moved, so nobody is told.
    assert!(ctx.notifications(guest.id, "community.event_update").await.is_empty());

    // A new time tells everyone who answered — not the one who moved it.
    let new_start = now() + Duration::days(3);
    let moved = between(new_start, new_start + Duration::hours(2));
    let updated = ctx.update_plan(&host, &UpdatePlanRequest { time: moved.into(), ..change(&plan) }).await;
    assert_eq!(starts(&updated), new_start.timestamp());
    assert_eq!(ctx.notifications(guest.id, "community.event_update").await[0]["data"]["update"], "rescheduled");
    assert!(ctx.notifications(host.id, "community.event_update").await.is_empty());

    // Going online drops the place; a place brings it back.
    let online = UpdatePlanRequest {
        online: Some(true),
        online_url: Some("https://meet.example.com/x".into()),
        ..change(&plan)
    };
    let updated = ctx.update_plan(&moderator, &online).await;
    assert!(updated.online && updated.place.as_option().is_none());
    let in_person = UpdatePlanRequest {
        place: PlanPlace { name: "公園".into(), place_id: "p1".into(), ..Default::default() }.into(),
        ..change(&plan)
    };
    let updated = ctx.update_plan(&host, &in_person).await;
    assert!(!updated.online && updated.online_url.is_empty());
    assert_eq!((updated.place.name.as_str(), updated.place.place_id.as_str()), ("公園", "p1"));
    assert_eq!(ctx.notifications(guest.id, "community.event_update").await.len(), 1, "only a new time is told");

    // Called off by a moderator: it stays on the calendar, marked, and everyone who answered hears why.
    let cancel = CancelPlanRequest { plan_id: plan.id.clone(), reason: "雨のため".into(), ..Default::default() };
    assert_eq!(ctx.plans_reason("CancelPlan", Some(&guest), &cancel).await, "PERMISSION_DENIED");
    let cancelled: CancelPlanResponse = ctx.plans("CancelPlan", Some(&moderator), &cancel).await.unwrap();
    assert_eq!(cancelled.plan.status, PlanStatus::PLAN_STATUS_CANCELLED);
    assert_eq!(cancelled.plan.cancel_reason, "雨のため");
    for user in [&guest, &host] {
        let told = ctx.notifications(user.id, "community.event_update").await;
        assert_eq!(
            (told.last().unwrap()["data"]["update"].as_str(), told.last().unwrap()["body"]["ja"].as_str()),
            (Some("cancelled"), Some("雨のため"))
        );
    }
    assert_eq!(ctx.try_answer(&guest, &plan.id, Rsvp::RSVP_DECLINED).await.unwrap_err().reason, "PLAN_CANCELLED");
    assert_eq!(ctx.plans_reason("UpdatePlan", Some(&host), &retitle).await, "PLAN_CANCELLED");
    let log = ctx.moderation_log(&owner, &community).await;
    let entry = log.iter().find(|entry| entry.action == ModerationAction::MODERATION_ACTION_EVENT_REMOVED).unwrap();
    assert_eq!(
        (entry.plan_id.as_str(), entry.details["how"].as_str(), entry.target_user.id.as_str()),
        (plan.id.as_str(), "cancelled", host.id.to_string().as_str())
    );

    // Removed: gone from the calendar.
    let delete = DeletePlanRequest { plan_id: plan.id.clone(), ..Default::default() };
    assert_eq!(ctx.plans_reason("DeletePlan", Some(&guest), &delete).await, "PERMISSION_DENIED");
    let mut topic = ctx.app.listen_topic(&format!("community:{}", community.id)).await;
    let _: DeletePlanResponse = ctx.plans("DeletePlan", Some(&host), &delete).await.unwrap();
    assert!(said_changed(&mut topic, &plan).await);
    assert_eq!(ctx.get_plan(Some(&guest), &plan.id).await.unwrap_err().reason, "PLAN_NOT_FOUND");
    assert_eq!(ctx.plans_reason("DeletePlan", Some(&host), &delete).await, "PLAN_NOT_FOUND");
}

#[tokio::test]
async fn the_calendar_lists_by_time() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.restricted(&owner).await;
    let member = ctx.member(&owner, &community, "Member").await;
    let outsider = ctx.app.user("Outsider").await;
    let named = |title: &str, starts_in: Duration, community: &Community| CreatePlanRequest {
        title: title.into(),
        time: between(now() + starts_in, now() + starts_in + Duration::hours(2)).into(),
        ..ctx.new_plan(community)
    };
    let over = ctx.try_plan(&owner, &named("over", Duration::hours(1), &community)).await.unwrap();
    ctx.move_plan(&over.id, Duration::days(-1), Duration::hours(2)).await;
    let soon = ctx.try_plan(&owner, &named("soon", Duration::days(1), &community)).await.unwrap();
    let later = ctx.try_plan(&owner, &named("later", Duration::days(8), &community)).await.unwrap();
    let list = ListCommunityPlansRequest { community_id: community.id.clone(), ..Default::default() };
    let titles = |request: ListCommunityPlansRequest| {
        let ctx = &ctx;
        let member = &member;
        async move {
            let response: ListCommunityPlansResponse =
                ctx.plans("ListCommunityPlans", Some(member), &request).await.unwrap();
            response.plans.into_iter().map(|plan| plan.title).collect::<Vec<_>>()
        }
    };

    assert_eq!(titles(list.clone()).await, vec!["soon", "later"]);
    assert_eq!(titles(ListCommunityPlansRequest { past: true, ..list.clone() }).await, vec!["over"]);
    let this_week = ListCommunityPlansRequest { from: ts(now()), to: ts(now() + Duration::days(7)), ..list.clone() };
    assert_eq!(titles(this_week).await, vec!["soon"]);
    let everything = ListCommunityPlansRequest {
        from: ts(now() - Duration::days(2)),
        to: ts(now() + Duration::days(30)),
        ..list.clone()
    };
    assert_eq!(titles(everything).await, vec!["over", "soon", "later"]);
    let first = ListCommunityPlansRequest { page: page(1, ""), ..list.clone() };
    let paged: ListCommunityPlansResponse = ctx.plans("ListCommunityPlans", Some(&member), &first).await.unwrap();
    assert!(paged.page.has_more);
    let next = ListCommunityPlansRequest { page: page(1, &paged.page.next_cursor), ..list.clone() };
    assert_eq!(titles(next).await, vec!["later"]);

    for bad in [
        ListCommunityPlansRequest { from: ts(now()), ..list.clone() },
        ListCommunityPlansRequest { from: ts(now()), to: ts(now() - Duration::days(1)), ..list.clone() },
        ListCommunityPlansRequest { from: ts(now()), to: ts(now() + Duration::days(93)), ..list.clone() },
    ] {
        assert_eq!(ctx.plans_reason("ListCommunityPlans", Some(&member), &bad).await, "RANGE_INVALID");
    }
    // A restricted community's calendar is for its members.
    assert_eq!(ctx.plans_reason("ListCommunityPlans", Some(&outsider), &list).await, "NOT_A_MEMBER");
    assert_eq!(ctx.get_plan(Some(&outsider), &soon.id).await.unwrap_err().reason, "NOT_A_MEMBER");

    // One's own plans: what one answered, across communities, soonest first.
    let elsewhere = ctx.public(&owner).await;
    ctx.join(&member, &elsewhere).await;
    let between_them = ctx.try_plan(&owner, &named("between", Duration::days(4), &elsewhere)).await.unwrap();
    ctx.answer(&member, &later, Rsvp::RSVP_GOING).await;
    ctx.answer(&member, &between_them, Rsvp::RSVP_INTERESTED).await;
    ctx.answer(&member, &soon, Rsvp::RSVP_DECLINED).await;
    let mine: ListPlansResponse = ctx.plans("ListPlans", Some(&member), &ListPlansRequest::default()).await.unwrap();
    assert_eq!(mine.plans.iter().map(|plan| plan.title.as_str()).collect::<Vec<_>>(), vec!["between", "later"]);
    assert_eq!(mine.plans[1].my_rsvp, Rsvp::RSVP_GOING);
}

#[tokio::test]
async fn people_check_in_with_the_code_on_the_host_s_screen() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let (going, interested, silent) = (
        ctx.member(&owner, &community, "Going").await,
        ctx.member(&owner, &community, "Interested").await,
        ctx.member(&owner, &community, "Silent").await,
    );
    let outsider = ctx.app.user("Outsider").await;
    let plan = ctx.plan(&owner, &community).await;
    ctx.answer(&going, &plan, Rsvp::RSVP_GOING).await;
    ctx.answer(&interested, &plan, Rsvp::RSVP_INTERESTED).await;
    let code_request = GetCheckInCodeRequest { plan_id: plan.id.clone(), ..Default::default() };
    let check_in = |code: &str| CheckInRequest { plan_id: plan.id.clone(), code: code.into(), ..Default::default() };

    // Tomorrow's plan is not open for check-in yet.
    assert_eq!(ctx.plans_reason("GetCheckInCode", Some(&owner), &code_request).await, "CHECK_IN_CLOSED");
    assert_eq!(ctx.plans_reason("CheckIn", Some(&going), &check_in("123456")).await, "CHECK_IN_CLOSED");
    ctx.move_plan(&plan.id, Duration::minutes(30), Duration::hours(2)).await;

    assert_eq!(ctx.plans_reason("GetCheckInCode", Some(&going), &code_request).await, "PERMISSION_DENIED");
    let shown: GetCheckInCodeResponse = ctx.plans("GetCheckInCode", Some(&owner), &code_request).await.unwrap();
    assert_eq!(shown.code.len(), 6);
    assert!(shown.expires_at.seconds > now().timestamp() - 1);
    let wrong = if shown.code == "000000" { "000001" } else { "000000" };

    assert_eq!(ctx.plans_reason("CheckIn", Some(&going), &check_in(wrong)).await, "CODE_INVALID");
    assert_eq!(ctx.plans_reason("CheckIn", Some(&interested), &check_in(&shown.code)).await, "NOT_GOING");
    assert_eq!(ctx.plans_reason("CheckIn", Some(&silent), &check_in(&shown.code)).await, "NOT_GOING");
    assert_eq!(ctx.plans_reason("CheckIn", Some(&outsider), &check_in(&shown.code)).await, "NOT_A_MEMBER");

    // The code may have rotated since it was shown; ask again like a screen would.
    let shown: GetCheckInCodeResponse = ctx.plans("GetCheckInCode", Some(&owner), &code_request).await.unwrap();
    let checked: CheckInResponse = ctx.plans("CheckIn", Some(&going), &check_in(&shown.code)).await.unwrap();
    assert!(checked.plan.my_checked_in_at.as_option().is_some());
    assert_eq!(checked.plan.counts.attended, 1);
    // Twice is once.
    let again: CheckInResponse = ctx.plans("CheckIn", Some(&going), &check_in(&shown.code)).await.unwrap();
    assert_eq!(again.plan.counts.attended, 1);
    let recorded = ctx.app.events_by("activity.recorded", going.id).await;
    assert_eq!(recorded.iter().filter(|entry| entry.data["kind"] == "community.event_attended").count(), 1);

    // A dead phone: the host checks in by hand someone who said they would
    // come. Nobody is recorded as having been somewhere on the host's word alone.
    let late = ctx.member(&owner, &community, "Late").await;
    ctx.answer(&late, &plan, Rsvp::RSVP_GOING).await;
    let by_hand = |user: &TestUser| CheckInParticipantRequest {
        plan_id: plan.id.clone(),
        user_id: user.id.to_string(),
        ..Default::default()
    };
    let refused =
        async |by: &TestUser, user: &TestUser| ctx.plans_reason("CheckInParticipant", Some(by), &by_hand(user)).await;
    assert_eq!(refused(&going, &late).await, "PERMISSION_DENIED");
    assert_eq!(refused(&owner, &outsider).await, "PARTICIPANT_NOT_FOUND");
    assert_eq!(refused(&owner, &silent).await, "PARTICIPANT_NOT_FOUND");
    assert_eq!(refused(&owner, &interested).await, "NOT_GOING");
    let manual: CheckInParticipantResponse =
        ctx.plans("CheckInParticipant", Some(&owner), &by_hand(&late)).await.unwrap();
    assert_eq!(manual.participant.rsvp, Rsvp::RSVP_GOING);
    assert!(manual.participant.checked_in_at.as_option().is_some());
    let after = ctx.get_plan(Some(&owner), &plan.id).await.unwrap().counts;
    assert_eq!((after.going, after.attended, after.interested), (3, 2, 1));

    // The attendance list is the host's; members see who comes, not who showed up.
    let list = ListPlanParticipantsRequest { plan_id: plan.id.clone(), ..Default::default() };
    let as_host = people(&ctx, &owner, &list).await;
    assert_eq!(as_host.len(), 3);
    assert_eq!(as_host.iter().filter(|person| person.checked_in_at.as_option().is_some()).count(), 2);
    let as_member = people(&ctx, &silent, &list).await;
    assert_eq!(as_member.len(), 3);
    assert!(as_member.iter().all(|person| person.checked_in_at.as_option().is_none()));
    let present = ListPlanParticipantsRequest { checked_in_only: true, ..list.clone() };
    let ids: Vec<String> =
        people(&ctx, &owner, &present).await.into_iter().map(|person| person.user.id.clone()).collect();
    assert_eq!(ids.len(), 2);
    assert!(ids.contains(&going.id.to_string()) && ids.contains(&late.id.to_string()));
    assert_eq!(ctx.plans_reason("ListPlanParticipants", Some(&going), &present).await, "PERMISSION_DENIED");
    let maybe = ListPlanParticipantsRequest { rsvp: Rsvp::RSVP_INTERESTED.into(), ..list.clone() };
    assert_eq!(people(&ctx, &going, &maybe).await[0].user.id, interested.id.to_string());
    assert_eq!(ctx.plans_reason("ListPlanParticipants", Some(&outsider), &list).await, "NOT_A_MEMBER");

    // Long after the end the doors are closed.
    ctx.move_plan(&plan.id, Duration::hours(-10), Duration::hours(2)).await;
    assert_eq!(ctx.plans_reason("GetCheckInCode", Some(&owner), &code_request).await, "CHECK_IN_CLOSED");
}

#[tokio::test]
async fn check_in_codes_cannot_be_tried_forever() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let guesser = ctx.member(&owner, &community, "Guesser").await;
    let plan = ctx.plan(&owner, &community).await;
    ctx.answer(&guesser, &plan, Rsvp::RSVP_GOING).await;
    ctx.move_plan(&plan.id, Duration::minutes(10), Duration::hours(1)).await;
    let request = GetCheckInCodeRequest { plan_id: plan.id.clone(), ..Default::default() };
    let shown: GetCheckInCodeResponse = ctx.plans("GetCheckInCode", Some(&owner), &request).await.unwrap();
    let wrong = if shown.code.starts_with('9') { "000000" } else { "999999" };
    let guess = CheckInRequest { plan_id: plan.id.clone(), code: wrong.into(), ..Default::default() };
    for _ in 0..10 {
        assert_eq!(ctx.plans_reason("CheckIn", Some(&guesser), &guess).await, "CODE_INVALID");
    }
    assert_eq!(ctx.plans_reason("CheckIn", Some(&guesser), &guess).await, "RATE_LIMITED");
}

#[tokio::test]
async fn reminders_go_out_a_day_and_an_hour_before() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let (going, interested, declined, muted) = (
        ctx.member(&owner, &community, "Going").await,
        ctx.member(&owner, &community, "Interested").await,
        ctx.member(&owner, &community, "Declined").await,
        ctx.member(&owner, &community, "Muted").await,
    );
    let quiet = UpdateMembershipRequest {
        community_id: community.id.clone(),
        notification_level: Some(NotificationLevel::NOTIFICATION_LEVEL_NONE.into()),
        ..Default::default()
    };
    let _: UpdateMembershipResponse =
        ctx.call("CommunityService", "UpdateMembership", Some(&muted), &quiet).await.unwrap();
    let plan = ctx.plan(&owner, &community).await;
    ctx.answer(&going, &plan, Rsvp::RSVP_GOING).await;
    ctx.answer(&interested, &plan, Rsvp::RSVP_INTERESTED).await;
    ctx.answer(&declined, &plan, Rsvp::RSVP_DECLINED).await;
    ctx.answer(&muted, &plan, Rsvp::RSVP_GOING).await;
    let reminders = |user: &TestUser| {
        let (ctx, id) = (&ctx, user.id);
        async move {
            ctx.notifications(id, "community.event_reminder")
                .await
                .into_iter()
                .map(|notice| notice["data"]["reminder"].as_str().unwrap_or_default().to_owned())
                .collect::<Vec<_>>()
        }
    };

    // Twenty hours ahead: the day-before reminder, once.
    ctx.move_plan(&plan.id, Duration::hours(20), Duration::hours(2)).await;
    ctx.plans_of.run_due_work().await.unwrap();
    ctx.plans_of.run_due_work().await.unwrap();
    for user in [&owner, &going, &interested] {
        assert_eq!(reminders(user).await, vec!["day"], "{}", user.handle);
    }
    for user in [&declined, &muted] {
        assert!(reminders(user).await.is_empty(), "{}", user.handle);
    }

    // Half an hour ahead: the last call.
    ctx.move_plan(&plan.id, Duration::minutes(30), Duration::hours(2)).await;
    ctx.plans_of.run_due_work().await.unwrap();
    ctx.plans_of.run_due_work().await.unwrap();
    assert_eq!(reminders(&going).await, vec!["day", "hour"]);
    assert_eq!(reminders(&interested).await, vec!["day", "hour"]);
    assert!(reminders(&declined).await.is_empty());

    // A cancelled plan reminds nobody; nor does one put on the calendar at the last minute.
    let called_off = ctx.plan(&owner, &community).await;
    ctx.answer(&declined, &called_off, Rsvp::RSVP_GOING).await;
    let cancel = CancelPlanRequest { plan_id: called_off.id.clone(), ..Default::default() };
    let _: CancelPlanResponse = ctx.plans("CancelPlan", Some(&owner), &cancel).await.unwrap();
    ctx.move_plan(&called_off.id, Duration::minutes(30), Duration::hours(2)).await;
    let soon = now() + Duration::minutes(45);
    let last_minute =
        CreatePlanRequest { time: between(soon, soon + Duration::hours(1)).into(), ..ctx.new_plan(&community) };
    let spontaneous = ctx.try_plan(&owner, &last_minute).await.unwrap();
    ctx.answer(&declined, &spontaneous, Rsvp::RSVP_GOING).await;
    ctx.plans_of.run_due_work().await.unwrap();
    assert!(reminders(&declined).await.is_empty());
}

#[tokio::test]
async fn a_timed_out_host_does_not_manage_their_plan() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    open_plans_to_members(&ctx, &owner, &community).await;
    let host = ctx.member(&owner, &community, "Host").await;
    let guest = ctx.member(&owner, &community, "Guest").await;
    let plan = ctx.plan(&host, &community).await;
    ctx.answer(&guest, &plan, Rsvp::RSVP_GOING).await;
    time_out(&ctx, &owner, &community, &host).await;

    // Each of these would tell everybody something.
    let later = now() + Duration::days(5);
    let moved = UpdatePlanRequest { time: between(later, later + Duration::hours(2)).into(), ..change(&plan) };
    assert_eq!(ctx.plans_reason("UpdatePlan", Some(&host), &moved).await, "TIMED_OUT");
    let retitle = UpdatePlanRequest { title: Some("腹いせの題".into()), ..change(&plan) };
    assert_eq!(ctx.plans_reason("UpdatePlan", Some(&host), &retitle).await, "TIMED_OUT");
    let cancel = CancelPlanRequest { plan_id: plan.id.clone(), reason: "腹いせ".into(), ..Default::default() };
    assert_eq!(ctx.plans_reason("CancelPlan", Some(&host), &cancel).await, "TIMED_OUT");
    let delete = DeletePlanRequest { plan_id: plan.id.clone(), ..Default::default() };
    assert_eq!(ctx.plans_reason("DeletePlan", Some(&host), &delete).await, "TIMED_OUT");
    assert!(ctx.notifications(guest.id, "community.event_update").await.is_empty());
    assert_eq!(ctx.get_plan(Some(&guest), &plan.id).await.unwrap().title, "オフ会");
    // The staff still runs it meanwhile.
    ctx.update_plan(&owner, &moved).await;
    assert_eq!(ctx.notifications(guest.id, "community.event_update").await.len(), 1);
}

/// What only a plan among friends had: a checklist and a split bill, for the members who come.
#[tokio::test]
async fn a_community_s_plan_has_a_checklist_and_a_split_bill() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let going = ctx.member(&owner, &community, "Going").await;
    let silent = ctx.member(&owner, &community, "Silent").await;
    let outsider = ctx.app.user("Outsider").await;
    let plan = ctx.plan(&owner, &community).await;
    ctx.answer(&going, &plan, Rsvp::RSVP_GOING).await;

    let item = AddChecklistItemRequest {
        plan_id: plan.id.clone(),
        kind: ChecklistKind::CHECKLIST_KIND_BRING.into(),
        text: "レジャーシート".into(),
        ..Default::default()
    };
    let _: serde_json::Value = ctx.plans("AddChecklistItem", Some(&going), &item).await.unwrap();
    assert_eq!(ctx.plans_reason("AddChecklistItem", Some(&outsider), &item).await, "NOT_A_MEMBER");
    assert_eq!(ctx.get_plan(Some(&silent), &plan.id).await.unwrap().checklist.len(), 1);

    let expense = AddExpenseRequest {
        plan_id: plan.id.clone(),
        expense: ExpenseInput {
            title: "場所代".into(),
            amount: 3000,
            currency: "JPY".into(),
            paid_by_user_id: going.id.to_string(),
            method: SplitMethod::SPLIT_METHOD_EQUAL.into(),
            shares: [&owner, &going]
                .map(|user| ExpenseShare { user_id: user.id.to_string(), ..Default::default() })
                .to_vec(),
            ..Default::default()
        }
        .into(),
        ..Default::default()
    };
    let _: serde_json::Value = ctx.plans("AddExpense", Some(&going), &expense).await.unwrap();
    let split = GetSplitRequest { plan_id: plan.id.clone(), ..Default::default() };
    let shown: GetSplitResponse = ctx.plans("GetSplit", Some(&owner), &split).await.unwrap();
    assert_eq!(shown.splits.len(), 1, "{shown:?}");
    assert_eq!(ctx.plans_reason("GetSplit", Some(&outsider), &split).await, "NOT_A_MEMBER");

    // Whoever is in the split stays in the count when they leave the community.
    let leave = LeaveCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: LeaveCommunityResponse = ctx.call("CommunityService", "LeaveCommunity", Some(&going), &leave).await.unwrap();
    let shown: GetSplitResponse = ctx.plans("GetSplit", Some(&owner), &split).await.unwrap();
    assert_eq!(shown.splits.len(), 1);
}

/// What friends do with each other's plans is not for a community's.
#[tokio::test]
async fn nobody_is_invited_to_a_community_s_plan() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let member = ctx.member(&owner, &community, "Member").await;
    let plan = ctx.plan(&owner, &community).await;
    ctx.answer(&member, &plan, Rsvp::RSVP_GOING).await;
    let invite =
        InviteToPlanRequest { plan_id: plan.id.clone(), user_ids: vec![member.id.to_string()], ..Default::default() };
    assert_eq!(ctx.plans_reason("InviteToPlan", Some(&owner), &invite).await, "OF_A_COMMUNITY");
    let leave = LeavePlanRequest { plan_id: plan.id.clone(), ..Default::default() };
    assert_eq!(ctx.plans_reason("LeavePlan", Some(&member), &leave).await, "OF_A_COMMUNITY");
}

/// Whoever runs a plan may say that they bring something without answering it; that ends when they leave.
#[tokio::test]
async fn what_somebody_without_an_answer_would_bring_is_anybody_s_once_they_left() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let moderator = ctx.moderator(&owner, &community).await;
    let plan = ctx.plan(&owner, &community).await;
    let item = AddChecklistItemRequest { plan_id: plan.id.clone(), text: "お茶".into(), ..Default::default() };
    let added: AddChecklistItemResponse = ctx.plans("AddChecklistItem", Some(&moderator), &item).await.unwrap();
    let claim =
        UpdateChecklistItemRequest { item_id: added.item.id.clone(), claimed: Some(true), ..Default::default() };
    let _: UpdateChecklistItemResponse = ctx.plans("UpdateChecklistItem", Some(&moderator), &claim).await.unwrap();
    let leave =
        tokuly_proto::community::LeaveCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: tokuly_proto::community::LeaveCommunityResponse =
        ctx.call("CommunityService", "LeaveCommunity", Some(&moderator), &leave).await.unwrap();
    let left = ctx.get_plan(Some(&owner), &plan.id).await.unwrap();
    assert_eq!((left.checklist[0].claimed_by_user_id.as_str(), left.counts.going), ("", 1));
}
