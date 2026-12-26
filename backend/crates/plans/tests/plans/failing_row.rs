//! A pass of the worker when some of what is due fails. A module of its own: a pass looks at every row of the
//! database, and here it fails.
use crate::common;

use chrono::{Duration, Utc};
use common::*;
use tokuly_plans::PlansConfig;
use tokuly_proto::plans::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn all_day() -> PlansConfig {
    PlansConfig { morning_hour: 0, ..PlansConfig::default() }
}

fn id_of(text: &str) -> Uuid {
    text.parse().expect("an id")
}

async fn due(ctx: &Ctx, statement: &'static str, first: Uuid, second: Uuid) {
    for (id, minutes) in [(first, 2), (second, 1)] {
        sqlx::query(statement).bind(id).bind(minutes).execute(&ctx.app.core.db).await.unwrap();
    }
}

/// Of each kind of work two are due, and the one that is due first fails: the other is done all the same, the pass
/// fails, and what failed is still due.
#[tokio::test]
async fn what_fails_keeps_nothing_else_from_its_turn() {
    let ctx = start_with(all_day()).await;
    let users = ctx.group(&["Mika", "Yui"]).await;
    let (mika, yui) = (&users[0], &users[1]);
    let db = &ctx.app.core.db;

    let mut plans = Vec::new();
    for title in ["だめ", "いける"] {
        let plan = ctx.create_plan(mika, plan_at(title, Utc::now() + Duration::days(3), &[yui])).await;
        ctx.rsvp(yui, &plan.id, Rsvp::RSVP_GOING).await;
        plans.push(id_of(&plan.id));
    }
    due(
        &ctx,
        "UPDATE plans SET day_before_due_at = now() - make_interval(mins => $2), before_due_at = now() - make_interval(mins => $2),
             attended_due_at = now() - make_interval(mins => $2) WHERE id = $1",
        plans[0],
        plans[1],
    )
    .await;
    ctx.app.refuse_changes("plans", "id", plans[0]).await;

    let mut polls = Vec::new();
    for (title, column) in [("だめ", "deadline"), ("いける", "deadline"), ("だめ", "remind"), ("いける", "remind")]
    {
        let slot = PollSlotInput {
            start: Some(poll_slot_input::Start::Date((Utc::now() + Duration::days(9)).format("%Y-%m-%d").to_string())),
            ..Default::default()
        };
        let request = CreatePollRequest {
            title: format!("{title} {column}"),
            slots: vec![slot],
            invitee_ids: ids(&[yui]),
            deadline: timestamp(Utc::now() + Duration::days(4)).into(),
            ..Default::default()
        };
        polls.push(id_of(&ctx.create_poll(mika, request).await.id));
    }
    due(&ctx, "UPDATE date_polls SET deadline = now() - make_interval(mins => $2) WHERE id = $1", polls[0], polls[1])
        .await;
    due(
        &ctx,
        "UPDATE date_polls SET remind_due_at = now() - make_interval(mins => $2) WHERE id = $1",
        polls[2],
        polls[3],
    )
    .await;
    ctx.app.refuse_changes("date_polls", "id", polls[0]).await;
    ctx.app.refuse_changes("date_polls", "id", polls[2]).await;

    let mut counters = Vec::new();
    for name in ["Sota", "Hana"] {
        let friend = ctx.app.user(name).await;
        ctx.befriend(mika, &friend).await;
        let today = Utc::now().with_timezone(&chrono_tz::Asia::Tokyo).date_naive();
        let request = StartFriendshipCounterRequest {
            user_id: friend.id.to_string(),
            start_date: (today - Duration::days(99)).format("%Y-%m-%d").to_string(),
            ..Default::default()
        };
        let started: StartFriendshipCounterResponse =
            ctx.call(ANNIVERSARIES, "StartFriendshipCounter", mika, &request).await.unwrap();
        counters.push(id_of(&started.anniversary.as_option().unwrap().id));
    }
    due(
        &ctx,
        "UPDATE plan_anniversaries SET notice_due_at = now() - make_interval(mins => $2) WHERE id = $1",
        counters[0],
        counters[1],
    )
    .await;
    ctx.app.refuse_changes("plan_anniversaries", "id", counters[0]).await;

    ctx.plans.run_due_work().await.unwrap_err();

    let still_due = |statement: &'static str, id: Uuid| async move {
        sqlx::query_scalar::<_, bool>(statement).bind(id).fetch_one(db).await.unwrap()
    };
    for (statement, fails, other) in [
        ("SELECT day_before_due_at <= now() IS TRUE FROM plans WHERE id = $1", plans[0], plans[1]),
        ("SELECT before_due_at <= now() IS TRUE FROM plans WHERE id = $1", plans[0], plans[1]),
        ("SELECT attended_at IS NULL FROM plans WHERE id = $1", plans[0], plans[1]),
        ("SELECT status = 1 FROM date_polls WHERE id = $1", polls[0], polls[1]),
        ("SELECT reminded_at IS NULL FROM date_polls WHERE id = $1", polls[2], polls[3]),
        ("SELECT notice_due_at <= now() IS TRUE FROM plan_anniversaries WHERE id = $1", counters[0], counters[1]),
    ] {
        assert!(still_due(statement, fails).await, "what failed is tried again: {statement}");
        assert!(!still_due(statement, other).await, "the other was done: {statement}");
    }
    // Nobody is told of what was not done.
    let told = |user: &TestUser, kind: &'static str| {
        let (ctx, user) = (&ctx, user.id);
        async move { ctx.notifications_for(user, kind).await.len() }
    };
    assert_eq!(told(yui, "plans.reminder").await, 2, "the day before and soon, of one plan");
    assert_eq!(ctx.app.events_by("plans.plan.attended", yui.id).await.len(), 1);
    assert_eq!(told(mika, "plans.poll_closed").await, 1);
    assert_eq!(told(yui, "plans.poll_reminder").await, 1);
    assert_eq!(told(mika, "plans.milestone").await, 1);
}

/// More countdowns that fail than a pass used to look at, all due before the one that works.
#[tokio::test]
async fn hundreds_that_fail_do_not_take_the_place_of_the_others() {
    let ctx = start_with(all_day()).await;
    let (stuck, mika) = (ctx.app.user("stuck").await, ctx.app.user("Mika").await);
    sqlx::query(
        "INSERT INTO plan_countdowns (user_id, title, target_date, notify_due_at)
         SELECT $1, 'だめ', (now() AT TIME ZONE 'Asia/Tokyo')::date, now() - interval '1 hour' FROM generate_series(1, 201)
         UNION ALL SELECT $2, 'いける', (now() AT TIME ZONE 'Asia/Tokyo')::date, now() - interval '1 minute'",
    )
    .bind(stuck.id)
    .bind(mika.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.app.refuse_changes("plan_countdowns", "user_id", stuck.id).await;

    ctx.plans.run_due_work().await.unwrap_err();
    assert_eq!(ctx.notifications_for(mika.id, "plans.countdown").await.len(), 1);
    assert!(ctx.notifications_for(stuck.id, "plans.countdown").await.is_empty());
}
