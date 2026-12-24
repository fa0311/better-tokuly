//! Whether somebody takes messages and calls from the viewer, beside the
//! people the other domains show: the same answer as their profile gives, told
//! no more plainly than the refusal it stands for, and worked out for a whole
//! list at once.
use serde::Serialize;
use tokuly_chat::ChatConfig;
use tokuly_proto::{
    common::{PageRequest, PersonReach},
    community::{ListMembersRequest, ListMembersResponse},
    identity::{Audience, PrivacyChange, UpdateSettingsRequest},
    plans::{ListFreeAnswersRequest, ListFreeAnswersResponse, ListFreeFriendsRequest, ListFreeFriendsResponse},
    quest::{GetStreakRequest, GetStreakResponse, ListStreaksRequest, ListStreaksResponse},
    school::{FindCommonFreePeriodsRequest, FindCommonFreePeriodsResponse},
    social::{BlockUserRequest, SendFriendRequestRequest, send_friend_request_request::Target},
};
use tokuly_testkit::{TestApp, TestUser, count_queries};
use uuid::Uuid;

use crate::{app::Domains, testing::every_domain};

const MEMBERS: &str = "tokuly.community.v1.CommunityService/ListMembers";
const FREE_FRIENDS: &str = "tokuly.plans.v1.FreeService/ListFreeFriends";
const FREE_ANSWERS: &str = "tokuly.plans.v1.FreeService/ListFreeAnswers";
const STREAKS: &str = "tokuly.quest.v1.StreakService/ListStreaks";

fn raw(reach: &PersonReach) -> serde_json::Value {
    serde_json::to_value(reach).unwrap()
}

async fn done<Req: Serialize>(app: &TestApp, procedure: &str, user: &TestUser, request: &Req) -> serde_json::Value {
    app.call(procedure, Some(user), request).await.unwrap_or_else(|error| panic!("{procedure}: {error:?}"))
}

async fn befriend(app: &TestApp, a: &TestUser, b: &TestUser) {
    for (from, to) in [(a, b), (b, a)] {
        let request =
            SendFriendRequestRequest { target: Some(Target::UserId(to.id.to_string())), ..Default::default() };
        done(app, "tokuly.social.v1.FriendService/SendFriendRequest", from, &request).await;
    }
}

async fn takes(app: &TestApp, user: &TestUser, audience: Audience) {
    let change = PrivacyChange {
        direct_messages_from: Some(audience.into()),
        calls_from: Some(audience.into()),
        ..Default::default()
    };
    let request = UpdateSettingsRequest { privacy_change: change.into(), ..Default::default() };
    done(app, "tokuly.identity.v1.AccountService/UpdateSettings", user, &request).await;
}

async fn run(app: &TestApp, sql: &'static str, me: Uuid, people: &[Uuid]) {
    sqlx::query(sql).bind(me).bind(people).execute(&app.core.db).await.unwrap_or_else(|error| panic!("{sql}: {error}"));
}

/// Everybody of `people` is free now, answered that I am, and has a streak with me.
async fn free_with_streaks(app: &TestApp, me: Uuid, people: &[Uuid]) {
    run(
        app,
        "INSERT INTO free_statuses (user_id, window_kind, starts_at, ends_at, audience)
         SELECT id, 1, now() - interval '1 minute', now() + interval '2 hours', 1 FROM unnest($2 || ARRAY[$1]) id
         ON CONFLICT (user_id) DO NOTHING",
        me,
        people,
    )
    .await;
    run(
        app,
        "INSERT INTO free_answers (status_id, user_id)
         SELECT s.id, answered FROM free_statuses s, unnest($2) answered WHERE s.user_id = $1",
        me,
        people,
    )
    .await;
    run(
        app,
        "INSERT INTO quest_streaks (user_lo, user_hi, count, best, settled_day, started_on, expires_at)
         SELECT least($1, id), greatest($1, id), 3, 3, day - 1, day - 3, now() + interval '1 day'
         FROM unnest($2) id, (SELECT (now() AT TIME ZONE 'Asia/Tokyo')::date AS day) today",
        me,
        people,
    )
    .await;
}

async fn community_with(app: &TestApp, me: Uuid, people: &[Uuid]) -> String {
    let handle = format!("c{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO communities (handle, name, category, visibility, owner_id, language)
         VALUES ($1::citext, 'c', 1, 1, $2, 'ja') RETURNING id",
    )
    .bind(&handle)
    .bind(me)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    join(app, id, &[me]).await;
    join(app, id, people).await;
    id.to_string()
}

async fn join(app: &TestApp, community: Uuid, people: &[Uuid]) {
    run(
        app,
        "INSERT INTO community_members (community_id, user_id) SELECT $1, id FROM unnest($2) id",
        community,
        people,
    )
    .await;
}

fn hundred<P: buffa::ProtoBox<PageRequest>>() -> buffa::MessageField<PageRequest, P> {
    PageRequest { limit: 100, ..Default::default() }.into()
}

async fn members(app: &TestApp, me: &TestUser, community_id: &str) -> Vec<(String, PersonReach)> {
    let request = ListMembersRequest { community_id: community_id.to_owned(), page: hundred(), ..Default::default() };
    let response: ListMembersResponse = app.call(MEMBERS, Some(me), &request).await.expect("members");
    let told = |reach: Option<&PersonReach>| reach.expect("a signed-in viewer is told").clone();
    response.members.iter().map(|member| (member.user.id.clone(), told(member.reach.as_option()))).collect()
}

async fn free_friends(app: &TestApp, me: &TestUser) -> Vec<(String, PersonReach)> {
    let request = ListFreeFriendsRequest { page: hundred(), ..Default::default() };
    let response: ListFreeFriendsResponse = app.call(FREE_FRIENDS, Some(me), &request).await.expect("free friends");
    response.statuses.iter().map(|s| (s.user.id.clone(), s.reach.as_option().expect("told").clone())).collect()
}

async fn free_answers(app: &TestApp, me: &TestUser) -> Vec<(String, PersonReach)> {
    let request = ListFreeAnswersRequest { page: hundred(), ..Default::default() };
    let response: ListFreeAnswersResponse = app.call(FREE_ANSWERS, Some(me), &request).await.expect("answers");
    response.answers.iter().map(|a| (a.user.id.clone(), a.reach.as_option().expect("told").clone())).collect()
}

async fn streaks(app: &TestApp, me: &TestUser) -> Vec<(String, PersonReach)> {
    let request = ListStreaksRequest { page: hundred(), ..Default::default() };
    let response: ListStreaksResponse = app.call(STREAKS, Some(me), &request).await.expect("streaks");
    response.streaks.iter().map(|s| (s.friend.id.clone(), s.reach.as_option().expect("told").clone())).collect()
}

fn calls_run() -> bool {
    use clap::Parser as _;
    let cfg: ChatConfig = crate::testing::Settings::parse_from(["tokuly"]).domains.chat;
    cfg.calls_enabled()
}

/// Members are often strangers: one who refuses, one too young for the viewer
/// although open to everyone, and one who takes messages of friends only.
#[tokio::test]
async fn a_member_who_cannot_be_reached_says_nothing_of_why() {
    let (app, domains) = every_domain().await;
    let me = app.user("me").await;
    let (open, refuses, friends_only) =
        (app.user("open").await, app.user("refuses").await, app.user("friends_only").await);
    let (minor, blocker) = (app.user("minor").await, app.user("blocker").await);
    takes(&app, &open, Audience::AUDIENCE_EVERYONE).await;
    takes(&app, &blocker, Audience::AUDIENCE_EVERYONE).await;
    takes(&app, &refuses, Audience::AUDIENCE_NOBODY).await;
    takes(&app, &friends_only, Audience::AUDIENCE_FRIENDS).await;
    // Open to everyone by their own setting: only the age keeps the adult out.
    takes(&app, &minor, Audience::AUDIENCE_EVERYONE).await;
    let birthdate = chrono::Utc::now().date_naive() - chrono::Months::new(12 * 15);
    let mut tx = app.core.db.begin().await.unwrap();
    let stored = domains.identity.correct_birthdate_on(&mut tx, minor.id, birthdate, None, "").await.unwrap();
    tx.commit().await.unwrap();
    domains.identity.account_changed(stored.changed).await;
    let block = BlockUserRequest { user_id: me.id.to_string(), ..Default::default() };
    done(&app, "tokuly.social.v1.FriendService/BlockUser", &blocker, &block).await;

    let people: Vec<Uuid> = [&open, &refuses, &friends_only, &minor, &blocker].map(|person| person.id).into();
    let community = community_with(&app, me.id, &people).await;
    let listed = members(&app, &me, &community).await;
    let of = |user: &TestUser| {
        let found = listed.iter().find(|(id, _)| *id == user.id.to_string());
        found.map(|(_, reach)| raw(reach))
    };
    // A stranger's conversation starts as a request, and nobody is called before it is answered.
    assert_eq!(of(&open), Some(raw(&PersonReach { messages: true, ..Default::default() })));
    let nothing = Some(raw(&PersonReach::default()));
    for person in [&refuses, &friends_only, &minor, &me] {
        assert_eq!(of(person), nothing, "{}", person.handle);
    }
    // Where a block leaves somebody in a list, it reads as every other refusal.
    assert!(of(&blocker).is_none_or(|told| Some(told) == nothing));
    let asked = domains.identity.reach_of(me.id, &people).await.unwrap();
    assert_eq!(asked.len(), people.len(), "everyone asked about is answered");
    assert_eq!(Some(raw(&asked[&blocker.id])), nothing);
}

#[tokio::test]
async fn a_friend_who_refuses_is_offered_nothing_wherever_they_are_shown() {
    let (app, _domains) = every_domain().await;
    let me = app.user("me").await;
    let (open, refuses) = (app.user("open").await, app.user("refuses").await);
    for friend in [&open, &refuses] {
        befriend(&app, &me, friend).await;
    }
    takes(&app, &refuses, Audience::AUDIENCE_NOBODY).await;
    free_with_streaks(&app, me.id, &[open.id, refuses.id]).await;

    let all = raw(&PersonReach { messages: true, calls: calls_run(), ..Default::default() });
    let mut expected = vec![(open.id.to_string(), all.clone()), (refuses.id.to_string(), raw(&Default::default()))];
    expected.sort_by(|a, b| a.0.cmp(&b.0));
    let told = |mut shown: Vec<(String, PersonReach)>| {
        shown.retain(|(id, _)| *id != me.id.to_string());
        shown.sort_by(|a, b| a.0.cmp(&b.0));
        shown.iter().map(|(id, reach)| (id.clone(), raw(reach))).collect::<Vec<_>>()
    };
    assert_eq!(told(free_friends(&app, &me).await), expected, "who is free");
    assert_eq!(told(free_answers(&app, &me).await), expected, "who answered");
    assert_eq!(told(streaks(&app, &me).await), expected, "streaks");
    for (friend, reach) in &expected {
        let request = GetStreakRequest { user_id: friend.clone(), ..Default::default() };
        let one: GetStreakResponse =
            app.call("tokuly.quest.v1.StreakService/GetStreak", Some(&me), &request).await.unwrap();
        assert_eq!(raw(&one.streak.reach), *reach);
    }

    // The same Monday without classes, for the three of us.
    for user in [&me, &open, &refuses] {
        let term = serde_json::json!({
            "name": "1学期", "startDate": "2026-04-08", "endDate": "2026-07-20",
            "audience": "TIMETABLE_AUDIENCE_FRIENDS",
        });
        done(&app, "tokuly.school.v1.TimetableService/CreateTerm", user, &term).await;
    }
    let request = FindCommonFreePeriodsRequest {
        start_date: "2026-04-13".into(),
        user_ids: vec![open.id.to_string(), refuses.id.to_string()],
        ..Default::default()
    };
    let free: FindCommonFreePeriodsResponse =
        app.call("tokuly.school.v1.TimetableService/FindCommonFreePeriods", Some(&me), &request).await.unwrap();
    assert_eq!(free.periods[0].free_friends.len(), 2);
    let mut shown: Vec<_> = free.reach.iter().map(|(id, reach)| (id.clone(), raw(reach))).collect();
    shown.sort_by(|a, b| a.0.cmp(&b.0));
    assert_eq!(shown, expected, "free periods");
}

/// The statements each list sends, with nothing left to fill a cache with.
async fn statements(app: &TestApp, domains: &Domains, me: &TestUser, community: &str) -> Vec<(&'static str, usize)> {
    let friends = tokuly_social::graph::friend_ids(&app.core, me.id).await.unwrap();
    let rows = friends.len();
    for _warm in 0..2 {
        assert_eq!(members(app, me, community).await.len(), (rows + 1).min(100));
        assert_eq!(free_friends(app, me).await.len(), rows);
        assert_eq!(free_answers(app, me).await.len(), rows);
        assert_eq!(streaks(app, me).await.len(), rows);
    }
    vec![
        ("the answer alone", count_queries(&app.core.db, domains.identity.reach_of(me.id, &friends)).await.1),
        ("members", count_queries(&app.core.db, members(app, me, community)).await.1),
        ("free friends", count_queries(&app.core.db, free_friends(app, me)).await.1),
        ("free answers", count_queries(&app.core.db, free_answers(app, me)).await.1),
        ("streaks", count_queries(&app.core.db, streaks(app, me)).await.1),
    ]
}

#[tokio::test]
async fn a_hundred_people_cost_as_many_statements_as_one() {
    let (app, domains) = every_domain().await;
    let mut counts = Vec::new();
    for rows in [1, 100] {
        let me = app.user("me").await;
        let people: Vec<Uuid> = sqlx::query_scalar(
            "INSERT INTO users (handle, display_name, email, email_verified_at, birthdate)
             SELECT handle, 'crowd', handle || '@test.tokuly.localhost', now(), '2000-01-01'
             FROM (SELECT 'crowd_' || left(replace($1::text, '-', ''), 8) || right(replace($1::text, '-', ''), 6) || n
                   AS handle FROM generate_series(1, $2) n) named
             RETURNING id",
        )
        .bind(Uuid::new_v4().to_string())
        .bind(rows)
        .fetch_all(&app.core.db)
        .await
        .unwrap();
        run(
            &app,
            "INSERT INTO friendships (user_id, friend_id)
             SELECT $1, id FROM unnest($2) id UNION ALL SELECT id, $1 FROM unnest($2) id",
            me.id,
            &people,
        )
        .await;
        free_with_streaks(&app, me.id, &people).await;
        let community = community_with(&app, me.id, &people).await;
        counts.push(statements(&app, &domains, &me, &community).await);
    }
    assert_eq!(counts[0], counts[1]);
}
