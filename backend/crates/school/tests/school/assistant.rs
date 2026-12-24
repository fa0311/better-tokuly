//! The timetables an assistant may be told about (`tokuly_school::assistant`, Tokuly Bot's
//! `BOT_TOOL_TIMETABLE`): what the person's own screens show, nothing else.
use crate::common;

use common::*;
use tokuly_proto::school::*;
use tokuly_school::assistant::{ASSISTANT_DAYS, ASSISTANT_FRIEND_DAYS};
use tokuly_testkit::TestUser;

async fn share(ctx: &Ctx, owner: &TestUser, term: &Term, audience: TimetableAudience, chosen: &[&TestUser]) {
    let request = UpdateTermRequest {
        term_id: term.id.clone(),
        audience: audience.into(),
        shared_with: UserIdList {
            user_ids: chosen.iter().map(|user| user.id.to_string()).collect(),
            ..Default::default()
        }
        .into(),
        ..Default::default()
    };
    let _: UpdateTermResponse = ctx.ok(TIMETABLE, "UpdateTerm", owner, &request).await;
}

#[tokio::test]
async fn an_assistant_is_told_the_days_of_the_persons_own_timetable() {
    let ctx = start().await;
    let aoi = ctx.app.user("aoi").await;
    ctx.at(2026, 4, 13, 7, 0); // Monday
    assert!(ctx.school.timetable_for_assistant(aoi.id, None, 7).await.unwrap().unwrap().days[0].classes.is_empty());

    let math = ctx.subject(&aoi, "数学").await;
    let term = ctx.term(&aoi, |_| {}).await;
    let monday =
        TimetableEntryInput {
            memo: "教科書".into(), room: "2-A".into(), ..class(Weekday::WEEKDAY_MONDAY, 1, &math)
        };
    ctx.put(&aoi, &term, vec![monday]).await;

    let told = ctx.school.timetable_for_assistant(aoi.id, None, 7).await.unwrap().unwrap();
    assert_eq!((told.today.to_string().as_str(), told.time_zone.as_str()), ("2026-04-13", "Asia/Tokyo"));
    assert_eq!(told.days.len(), 7);
    let first = &told.days[0].classes[0];
    assert_eq!((first.period, first.subject.as_str(), first.room.as_str()), (1, "数学", "2-A"));
    assert_eq!(first.memo, "教科書", "their own note is theirs to be told");
    // The same as the screen of the day.
    let screen = &ctx.day(&aoi, "2026-04-13").await.classes[0];
    assert_eq!(first.starts, format!("{:02}:{:02}", screen.start_minute / 60, screen.start_minute % 60));
    assert!(told.days[1].classes.is_empty());

    // What the model asks for is bounded, and a date out of reach is refused in words, never taken for today.
    let last = "2027-04-14".parse().ok();
    let bounded = ctx.school.timetable_for_assistant(aoi.id, last, 1_000_000).await.unwrap().unwrap();
    assert_eq!((bounded.days.len() as i64, bounded.days[0].date.to_string()), (ASSISTANT_DAYS, "2027-04-14".into()));
    for far in ["2027-04-15", "2025-04-11", "9999-12-31"] {
        let far = far.parse().ok();
        let refused = ctx.school.timetable_for_assistant(aoi.id, far, 1).await.unwrap_err();
        assert_eq!(refused.reason, "DATE_OUT_OF_REACH");
        assert!(refused.message.contains("up to 366 days from today (2026-04-13)"), "{}", refused.message);
        let refused = ctx.school.timetable_friends_for_assistant(aoi.id, far).await.unwrap_err();
        assert_eq!(refused.reason, "DATE_OUT_OF_REACH");
    }
    assert_eq!(ctx.school.timetable_for_assistant(aoi.id, None, -5).await.unwrap().unwrap().days.len(), 1);
}

#[tokio::test]
async fn an_assistant_is_told_a_friends_timetable_only_while_the_friend_shares_it() {
    let ctx = start().await;
    let (aoi, ren) = (ctx.app.user("aoi").await, ctx.app.user("ren").await);
    let stranger = ctx.app.user("stranger").await;
    ctx.befriend(&aoi, &ren).await;
    ctx.at(2026, 4, 13, 7, 0);
    let math = ctx.subject(&ren, "数学").await;
    let term = ctx.term(&ren, |_| {}).await;
    let monday = TimetableEntryInput { memo: "ひみつ".into(), ..class(Weekday::WEEKDAY_MONDAY, 1, &math) };
    ctx.put(&ren, &term, vec![monday]).await;
    let seen = async |viewer: &TestUser| {
        let sharing = ctx.school.timetable_friends_for_assistant(viewer.id, None).await.unwrap();
        let shown = ctx.school.friend_timetable_for_assistant(viewer.id, ren.id, None, 100).await.unwrap();
        // One's own is not a friend's.
        assert_eq!(
            sharing.iter().any(|one| one.owner == ren.id),
            shown.is_some() && viewer.id != ren.id,
            "listed and shown alike"
        );
        shown.into_iter().filter(|one| sharing.iter().any(|friend| friend.owner == one.owner)).collect::<Vec<_>>()
    };

    assert!(seen(&aoi).await.is_empty(), "private until it is shared");
    share(&ctx, &ren, &term, TimetableAudience::TIMETABLE_AUDIENCE_CHOSEN, &[&aoi]).await;
    let told = seen(&aoi).await;
    assert_eq!((told.len(), told[0].owner, told[0].days.len() as i64), (1, ren.id, ASSISTANT_FRIEND_DAYS));
    let first = &told[0].days[0].classes[0];
    assert_eq!((first.subject.as_str(), first.memo.as_str()), ("数学", ""), "the note stays its owner's");
    assert!(seen(&stranger).await.is_empty() && seen(&ren).await.is_empty(), "nobody else's, and not one's own");

    share(&ctx, &ren, &term, TimetableAudience::TIMETABLE_AUDIENCE_FRIENDS, &[]).await;
    assert_eq!(seen(&aoi).await.len(), 1);
    assert!(seen(&stranger).await.is_empty());
    ctx.unfriend(&aoi, &ren).await;
    assert!(seen(&aoi).await.is_empty(), "gone with the friendship");
}
