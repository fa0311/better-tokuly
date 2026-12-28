//! The calendar shows what every domain has with a date: each thing for whom it
//! is meant, as long as they may see it, and to a token only what its scopes read.
use std::collections::BTreeSet;

use chrono::{Datelike as _, Days, Months, NaiveDate};
use serde_json::{Value, json};
use tokuly_core::time::now;
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{procedure}: {}", error.reason))
}

/// The person's month with `day` in it, without their own birthday (a test account's is on 1 January).
async fn month_of(app: &TestApp, user: &TestUser, day: NaiveDate) -> Vec<Value> {
    let request = json!({ "month": day.format("%Y-%m").to_string(), "timeZone": "UTC" });
    let month = done(app, user, "plans.v1.CalendarService/GetCalendar", request).await;
    let entries = month["entries"].as_array().cloned().unwrap_or_default();
    entries.into_iter().filter(|entry| entry["kind"] != "CALENDAR_ENTRY_KIND_BIRTHDAY").collect()
}

fn titles(entries: &[Value]) -> BTreeSet<&str> {
    entries.iter().filter_map(|entry| entry["title"].as_str()).collect()
}

#[tokio::test]
async fn the_calendar_shows_what_is_coming_in_every_domain_to_whom_it_concerns() {
    let (app, _domains) = every_domain().await;
    let (host, guest, stranger) = (app.user("host").await, app.user("guest").await, app.user("stranger").await);
    let at = now() + chrono::Duration::days(3);
    let day = at.date_naive();
    let when = json!(at.to_rfc3339());
    let id = |answer: &Value, path: &str| answer.pointer(path).and_then(Value::as_str).unwrap().to_owned();

    // The host's: an event, a room and a stream.
    let handle = format!("d{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let club = json!({
        "name": "写真部", "handle": handle, "category": "COMMUNITY_CATEGORY_CLUB",
        "visibility": "COMMUNITY_VISIBILITY_PUBLIC",
    });
    let club = done(&app, &host, "community.v1.CommunityService/CreateCommunity", club).await;
    let club = json!({ "communityId": club["community"]["id"] });
    done(&app, &guest, "community.v1.CommunityService/JoinCommunity", club.clone()).await;
    let mut events = Vec::new();
    for title in ["撮影会", "気になる会", "中止の会"] {
        let event = json!({ "communityId": club["communityId"], "title": title, "startsAt": when, "place": { "name": "公園" } });
        let event = done(&app, &host, "community.v1.CommunityEventService/CreateEvent", event).await;
        events.push(id(&event, "/event/id"));
    }
    let room = json!({ "title": "夜のラジオ", "audience": "SPACE_AUDIENCE_PUBLIC", "scheduledAt": when });
    let room = done(&app, &host, "spaces.v1.SpaceService/ScheduleSpace", room).await;
    let room = id(&room, "/space/id");
    let channel = json!({ "handle": handle, "name": "写真部" });
    let channel = done(&app, &host, "video.v1.ChannelService/CreateChannel", channel).await;
    let stream = json!({
        "channelId": id(&channel, "/channel/summary/id"), "title": "現像ライブ",
        "visibility": "VISIBILITY_PUBLIC", "scheduledAt": when,
    });
    let stream = done(&app, &host, "live.v1.LiveStreamService/CreateStream", stream).await;
    let stream = id(&stream, "/stream/summary/id");

    // Nothing of it is the guest's before they said that they go or want to be told.
    assert!(month_of(&app, &guest, day).await.is_empty());
    for (event, answer) in events.iter().zip(["GOING", "INTERESTED", "GOING"]) {
        let answer = json!({ "eventId": event, "answer": format!("RSVP_ANSWER_{answer}") });
        done(&app, &guest, "community.v1.CommunityEventService/Rsvp", answer).await;
    }
    done(&app, &host, "community.v1.CommunityEventService/CancelEvent", json!({ "eventId": events[2] })).await;
    done(&app, &guest, "spaces.v1.SpaceService/SetReminder", json!({ "spaceId": room, "remind": true })).await;
    done(&app, &guest, "live.v1.LiveStreamService/SetReminder", json!({ "streamId": stream, "enabled": true })).await;

    // The guest's own: two assignments, one of them done, and an exam that goes over the end of the month.
    let mut assignments = Vec::new();
    for title in ["英語のプリント", "おわった課題"] {
        let assignment = json!({ "title": title, "dueAt": when });
        let assignment = done(&app, &guest, "school.v1.AssignmentService/CreateAssignment", assignment).await;
        assignments.push(id(&assignment, "/assignment/id"));
    }
    let tick = json!({ "assignmentId": assignments[1], "done": true });
    done(&app, &guest, "school.v1.AssignmentService/UpdateAssignment", tick).await;
    let next_month = day.with_day(1).unwrap() + Months::new(1);
    let (exam_starts, exam_ends) = (next_month - Days::new(2), next_month + Days::new(1));
    let exam = json!({ "name": "期末テスト", "startDate": exam_starts.to_string(), "endDate": exam_ends.to_string() });
    let exam = done(&app, &guest, "school.v1.ExamService/CreateExam", exam).await;
    let exam = id(&exam, "/exam/id");

    let entries = month_of(&app, &guest, day).await;
    let shown: BTreeSet<(&str, &str, &str, &str)> = entries
        .iter()
        .map(|entry| {
            let text = |field: &str| entry[field].as_str().unwrap_or_default();
            (text("kind").trim_start_matches("CALENDAR_ENTRY_KIND_"), text("title"), text("date"), text("path"))
        })
        .collect();
    let (on, starts) = (day.to_string(), exam_starts.to_string());
    let paths = [
        format!("/g/{handle}/events/{}", events[0]),
        format!("/school/assignments?assignment={}", assignments[0]),
        format!("/school/exams/{exam}"),
        format!("/spaces/{room}"),
    ];
    let stream_path = entries.iter().find(|entry| entry["title"] == "現像ライブ").unwrap()["path"].as_str().unwrap();
    assert!(stream_path.starts_with("/live/"), "{stream_path}");
    assert_eq!(
        shown,
        BTreeSet::from([
            ("EVENT", "撮影会", &*on, &*paths[0]),
            ("ASSIGNMENT", "英語のプリント", &*on, &*paths[1]),
            ("EXAM", "期末テスト", &*starts, &*paths[2]),
            ("ROOM", "夜のラジオ", &*on, &*paths[3]),
            ("STREAM", "現像ライブ", &*on, stream_path),
        ])
    );
    let exam_of = |entries: &[Value]| entries.iter().find(|entry| entry["title"] == "期末テスト").cloned().unwrap();
    assert_eq!(exam_of(&entries)["endDate"], exam_ends.to_string());
    assert!(exam_of(&entries)["startAt"].is_null());
    // The next month has the rest of the exam, and nothing else.
    let next = month_of(&app, &guest, next_month).await;
    assert_eq!(titles(&next), BTreeSet::from(["期末テスト"]));
    assert_eq!(exam_of(&next)["date"], starts);

    // What the host holds is on their calendar (they go to their own events); nothing is on that of somebody it does not concern.
    let hosts = month_of(&app, &host, day).await;
    assert_eq!(titles(&hosts), BTreeSet::from(["撮影会", "気になる会", "夜のラジオ", "現像ライブ"]));
    assert!(month_of(&app, &stranger, day).await.is_empty());

    // A token reads here what its scopes read elsewhere.
    for (scopes, sees) in [
        (vec!["plans:read"], vec![]),
        (vec!["plans:read", "school:read"], vec!["期末テスト", "英語のプリント"]),
        (vec!["plans:read", "community:read", "spaces:read", "live:read"], vec!["撮影会", "夜のラジオ", "現像ライブ"]),
    ] {
        let token = json!({ "name": "t", "scopes": scopes });
        let token = done(&app, &guest, "dev.v1.TokenService/CreateToken", token).await;
        let app_of_guest = TestUser { token: id(&token, "/secret"), ..guest.clone() };
        let entries = month_of(&app, &app_of_guest, day).await;
        assert_eq!(titles(&entries), sees.into_iter().collect(), "{scopes:?}");
    }

    // Out of the community, its event is gone; behind a block, so are the host's room and stream.
    done(&app, &guest, "community.v1.CommunityService/LeaveCommunity", club).await;
    let left = month_of(&app, &guest, day).await;
    assert_eq!(titles(&left), BTreeSet::from(["期末テスト", "英語のプリント", "夜のラジオ", "現像ライブ"]));
    done(&app, &host, "social.v1.FriendService/BlockUser", json!({ "userId": guest.id })).await;
    let blocked = month_of(&app, &guest, day).await;
    assert_eq!(titles(&blocked), BTreeSet::from(["期末テスト", "英語のプリント"]));

    // Called off, neither is on its host's any more.
    done(&app, &host, "spaces.v1.SpaceService/CancelSpace", json!({ "spaceId": room })).await;
    done(&app, &host, "live.v1.LiveStreamService/EndStream", json!({ "streamId": stream })).await;
    assert_eq!(titles(&month_of(&app, &host, day).await), BTreeSet::from(["撮影会", "気になる会"]));
}

/// A trip and an event that go on for days are on each of them, so none of those days looks free.
#[tokio::test]
async fn what_lasts_several_days_is_on_each_of_them() {
    let (app, _domains) = every_domain().await;
    let host = app.user("host").await;
    let next_month = now().date_naive().with_day(1).unwrap() + Months::new(1);
    // 10:00 on the day before the month ends until 17:00 on the first of the next one.
    let begins = (next_month - Days::new(2)).and_hms_opt(10, 0, 0).unwrap().and_utc();
    let ends = next_month.and_hms_opt(17, 0, 0).unwrap().and_utc();
    let trip = json!({ "title": "合宿", "time": { "startAt": begins.to_rfc3339(), "endAt": ends.to_rfc3339() } });
    done(&app, &host, "plans.v1.PlanService/CreatePlan", trip).await;
    let days = json!({ "startDate": begins.date_naive().to_string(), "endDate": next_month.to_string() });
    done(&app, &host, "plans.v1.PlanService/CreatePlan", json!({ "title": "旅行", "time": days })).await;
    let handle = format!("d{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let club = json!({
        "name": "写真部", "handle": handle, "category": "COMMUNITY_CATEGORY_CLUB",
        "visibility": "COMMUNITY_VISIBILITY_PUBLIC",
    });
    let club = done(&app, &host, "community.v1.CommunityService/CreateCommunity", club).await;
    let event = json!({
        "communityId": club["community"]["id"], "title": "写真展", "place": { "name": "公園" },
        "startsAt": begins.to_rfc3339(), "endsAt": ends.to_rfc3339(),
    });
    done(&app, &host, "community.v1.CommunityEventService/CreateEvent", event).await;

    for month in [begins.date_naive(), next_month] {
        let entries = month_of(&app, &host, month).await;
        assert_eq!(titles(&entries), BTreeSet::from(["合宿", "旅行", "写真展"]), "{month}");
        for entry in &entries {
            let title = &entry["title"];
            assert_eq!(entry["date"], begins.date_naive().to_string(), "{title}");
            assert_eq!(entry["endDate"], next_month.to_string(), "{title}");
            assert_eq!(entry["endAt"].is_null(), title == "旅行", "{title}");
        }
    }
    assert!(month_of(&app, &host, next_month + Months::new(1)).await.is_empty());
}

/// A stream or room narrowed after somebody asked to be told of it leaves their calendar with it.
#[tokio::test]
async fn what_is_closed_to_somebody_leaves_their_calendar() {
    let (app, _domains) = every_domain().await;
    let (host, guest) = (app.user("host").await, app.user("guest").await);
    let at = now() + chrono::Duration::days(3);
    let day = at.date_naive();
    let handle = format!("d{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let channel = json!({ "handle": handle, "name": "ch" });
    let channel = done(&app, &host, "video.v1.ChannelService/CreateChannel", channel).await;
    let stream = json!({
        "channelId": channel["channel"]["summary"]["id"], "title": "配信",
        "visibility": "VISIBILITY_PUBLIC", "scheduledAt": at.to_rfc3339(),
    });
    let stream = done(&app, &host, "live.v1.LiveStreamService/CreateStream", stream).await;
    let stream = &stream["stream"]["summary"]["id"];
    let room = json!({ "title": "部屋", "audience": "SPACE_AUDIENCE_PUBLIC", "scheduledAt": at.to_rfc3339() });
    let room = done(&app, &host, "spaces.v1.SpaceService/ScheduleSpace", room).await;
    let room = &room["space"]["id"];
    done(&app, &guest, "spaces.v1.SpaceService/SetReminder", json!({ "spaceId": room, "remind": true })).await;
    done(&app, &guest, "live.v1.LiveStreamService/SetReminder", json!({ "streamId": stream, "enabled": true })).await;
    assert_eq!(titles(&month_of(&app, &guest, day).await), BTreeSet::from(["部屋", "配信"]));

    let narrower = json!({ "spaceId": room, "audience": "SPACE_AUDIENCE_FRIENDS" });
    done(&app, &host, "spaces.v1.SpaceService/UpdateSpace", narrower).await;
    let narrower = json!({ "streamId": stream, "visibility": "VISIBILITY_FRIENDS" });
    done(&app, &host, "live.v1.LiveStreamService/UpdateStream", narrower).await;
    assert!(month_of(&app, &guest, day).await.is_empty());
    assert_eq!(titles(&month_of(&app, &host, day).await), BTreeSet::from(["部屋", "配信"]));
}
