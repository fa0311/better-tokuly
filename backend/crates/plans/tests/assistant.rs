//! The plans an assistant may be told about (`Plans::plans_for_assistant`,
//! Tokuly Bot's `BOT_TOOL_PLANS`): the person's own, not declined, not over.
mod common;

use chrono::{Duration, Utc};
use common::*;
use tokuly_plans::{PlanAnswer, PlanWhen};
use tokuly_proto::plans::*;

#[tokio::test]
async fn an_assistant_is_told_the_plans_the_person_is_in_and_what_they_need_of_them() {
    let ctx = start().await;
    let people = ctx.group(&["aoi", "ren", "mika"]).await;
    let (aoi, ren, mika) = (&people[0], &people[1], &people[2]);

    let soon = Utc::now() + Duration::days(1);
    let karaoke = ctx
        .create_plan(
            ren,
            CreatePlanRequest {
                place: PlanPlace { name: "渋谷駅 ハチ公前".into(), ..Default::default() }.into(),
                description: "ren だけが知ってる話".into(),
                ..plan_at("カラオケ", soon, &[aoi])
            },
        )
        .await;
    ctx.rsvp(aoi, &karaoke.id, Rsvp::RSVP_GOING).await;
    let declined = ctx.create_plan(mika, plan_at("映画", soon + Duration::hours(3), &[aoi])).await;
    ctx.rsvp(aoi, &declined.id, Rsvp::RSVP_DECLINED).await;
    ctx.create_plan(aoi, plan_at("自分の勉強会", soon + Duration::days(1), &[])).await;
    ctx.create_plan(mika, plan_at("aoi のいない予定", soon, &[])).await;

    let told = ctx.plans.plans_for_assistant(aoi.id).await.unwrap();
    let titles: Vec<&str> = told.iter().map(|plan| plan.title.as_str()).collect();
    assert_eq!(titles, ["カラオケ", "自分の勉強会"], "soonest first; not declined, not someone else's");
    let first = &told[0];
    assert_eq!(first.place_name, "渋谷駅 ハチ公前");
    assert_eq!((first.answer, first.hosting), (PlanAnswer::Going, false));
    assert!(matches!(&first.when, PlanWhen::At { time_zone, .. } if time_zone == "Asia/Tokyo"));
    assert!(first.when.describe().ends_with("(Asia/Tokyo)"));
    assert!(told[1].hosting);
    assert_eq!((first.host_id, told[1].host_id), (ren.id, aoi.id), "the host, for the host's own consent");

    // A block either way takes the host's plans away, even one the person is going to.
    ctx.block(ren, aoi).await;
    let told = ctx.plans.plans_for_assistant(aoi.id).await.unwrap();
    let titles: Vec<&str> = told.iter().map(|plan| plan.title.as_str()).collect();
    assert_eq!(titles, ["自分の勉強会"]);
    let after = ctx.create_plan(mika, plan_at("mika の予定", soon, &[aoi])).await;
    ctx.rsvp(aoi, &after.id, Rsvp::RSVP_GOING).await;
    ctx.block(aoi, mika).await;
    let told = ctx.plans.plans_for_assistant(aoi.id).await.unwrap();
    assert!(told.iter().all(|plan| plan.title != "mika の予定"), "the person's own block too");
}
