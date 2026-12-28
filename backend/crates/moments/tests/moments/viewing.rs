//! Who sees which moment, locked or not, and with which location.
use tokuly_proto::{
    common::SubjectType,
    moments::{
        DeleteMomentRequest, DeleteMomentResponse, GetCalendarRequest, GetCalendarResponse, ListMapMomentsRequest,
        ListMapMomentsResponse, MarkMomentViewedRequest, MarkMomentViewedResponse, MomentAudience, PostMomentRequest,
        PostMomentResponse, PostVlogRequest,
    },
};

use crate::common::*;

#[tokio::test]
async fn friends_moments_stay_blurred_until_you_post() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let region = ctx.region(&[a, b]).await;
    ctx.prompt(&region).await;
    ctx.report(b, 0).await;
    let theirs = ctx.post(b).await;

    let locked = ctx.friend_moments(a).await;
    assert!(!locked.unlocked);
    let shown = &locked.moments[0];
    assert_eq!(shown.id, theirs.id);
    assert!(shown.locked);
    assert!(shown.back.url.is_empty() && shown.back.variants.is_empty() && shown.back.asset_id.is_empty());
    assert!(!shown.back.thumbhash.is_empty(), "a blurred placeholder");
    assert!(shown.caption.is_empty() && !shown.r#where.is_set() && shown.reactions.is_empty());
    assert_eq!(shown.author.as_option().unwrap().id, b.id.to_string());
    let map: ListMapMomentsResponse = ctx.call("ListMapMoments", a, &ListMapMomentsRequest::default()).await.unwrap();
    assert!(map.moments.is_empty() && !map.unlocked);

    let mine = ctx.post(a).await;
    let open = ctx.friend_moments(a).await;
    assert!(open.unlocked);
    let shown = &open.moments[0];
    assert!(!shown.locked && !shown.back.url.is_empty() && shown.caption == "放課後🍦");
    assert!(shown.r#where.is_set(), "b shares their location with a");
    // The region would tell roughly where b is, ghost mode or not: b's own only.
    let day = shown.day.as_option().unwrap();
    assert!(day.region.is_empty() && !day.date.is_empty() && day.prompt_at.is_set());
    assert!(locked.moments[0].day.as_option().unwrap().region.is_empty());
    assert_eq!(ctx.get(b, &theirs.id).await.unwrap().day.as_option().unwrap().region, region);
    assert_eq!(mine.day.as_option().unwrap().region, region);
    let map: ListMapMomentsResponse = ctx.call("ListMapMoments", a, &ListMapMomentsRequest::default()).await.unwrap();
    assert_eq!(map.moments.iter().map(|m| m.id.as_str()).collect::<Vec<_>>(), [theirs.id.as_str()]);

    // Deleting your own locks again.
    let _: DeleteMomentResponse =
        ctx.call("DeleteMoment", a, &DeleteMomentRequest { moment_id: mine.id, ..Default::default() }).await.unwrap();
    assert!(ctx.get(a, &theirs.id).await.unwrap().locked);
}

#[tokio::test]
async fn the_location_is_there_for_whoever_may_see_the_moment() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに", "ちか"]).await;
    let (a, b, c) = (&users[0], &users[1], &users[2]);
    ctx.befriend(b, c).await;
    let region = ctx.region(&[a, b, c]).await;
    ctx.prompt(&region).await;
    // b shares no location: nothing is recorded, not even for b.
    assert!(!ctx.post(b).await.r#where.is_set());
    ctx.report(a, 0).await;
    ctx.report(c, 0).await;
    ctx.post(c).await;
    let moment = ctx.post(a).await;
    let ctx = &ctx;
    let seen_by = |viewer| {
        let moment_id = moment.id.clone();
        async move { ctx.get(viewer, &moment_id).await.unwrap().r#where.is_set() }
    };
    assert!(seen_by(b).await && seen_by(c).await);

    // The author put it there: ghost mode, for one or for everyone, is about the pin.
    ctx.blur(a, &[b]).await;
    assert!(seen_by(b).await && seen_by(c).await);
    ctx.blur(a, &[]).await;
    assert!(seen_by(b).await && seen_by(c).await && seen_by(a).await);
    let map: ListMapMomentsResponse = ctx.call("ListMapMoments", b, &ListMapMomentsRequest::default()).await.unwrap();
    let mut authors: Vec<String> = map.moments.iter().map(|m| m.author.as_option().unwrap().id.clone()).collect();
    authors.sort();
    let mut expected = [a.id.to_string(), c.id.to_string()];
    expected.sort();
    assert_eq!(authors, expected);
}

#[tokio::test]
async fn only_the_audience_sees_and_never_across_a_block() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに", "ちか", "でん"]).await;
    let (owner, friend, close, blocked) = (&users[0], &users[1], &users[2], &users[3]);
    let stranger = ctx.app.user("しらない").await;
    let region = ctx.region(&[owner, friend, close, blocked, &stranger]).await;
    ctx.prompt(&region).await;
    for viewer in [friend, close, blocked, &stranger] {
        ctx.post(viewer).await;
    }
    ctx.add_close_friends(owner, &[close]).await;
    let mut request = ctx.pair(owner).await;
    request.audience = MomentAudience::MOMENT_AUDIENCE_CLOSE_FRIENDS.into();
    let posted: PostMomentResponse = ctx.call("PostMoment", owner, &request).await.unwrap();
    let moment = posted.moment.as_option().unwrap().clone();
    assert_eq!(moment.audience, buffa::EnumValue::from(MomentAudience::MOMENT_AUDIENCE_CLOSE_FRIENDS));

    let ctx = &ctx;
    let sees = |viewer| {
        let moment_id = moment.id.clone();
        async move {
            let listed = ctx.friend_moments(viewer).await.moments.iter().any(|m| m.id == moment_id);
            let got = ctx.get(viewer, &moment_id).await;
            assert_eq!(listed, got.is_ok(), "list and lookup agree");
            if let Err(e) = got {
                assert_eq!(e.reason, "MOMENT_NOT_FOUND");
            }
            listed
        }
    };
    assert!(sees(close).await);
    assert!(!sees(friend).await, "a friend outside the close friends");
    assert!(!sees(&stranger).await);

    ctx.add_close_friends(owner, &[blocked]).await;
    assert!(sees(blocked).await);
    ctx.block(blocked, owner).await;
    assert!(!sees(blocked).await, "a block either way hides it");
    assert!(
        ctx.friend_moments(owner)
            .await
            .moments
            .iter()
            .all(|m| m.author.as_option().unwrap().id != blocked.id.to_string())
    );

    // A suspended owner's moment is gone for everyone else.
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(owner.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(!sees(close).await);
}

#[tokio::test]
async fn past_days_are_the_owners_alone() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let region = ctx.region(&[a, b]).await;
    let first = ctx.prompt(&region).await;
    ctx.post(a).await;
    let yesterday = ctx.post(b).await;
    ctx.age_day(first, 3600).await;

    ctx.prompt(&region).await;
    ctx.post(a).await;
    assert!(ctx.friend_moments(a).await.moments.is_empty(), "b has not posted today");
    assert_eq!(ctx.get(a, &yesterday.id).await.unwrap_err().reason, "MOMENT_NOT_FOUND");
    assert!(!ctx.get(b, &yesterday.id).await.unwrap().locked, "the owner keeps it");

    let date: chrono::NaiveDate = yesterday.day.as_option().unwrap().date.parse().unwrap();
    let request = GetCalendarRequest {
        year: chrono::Datelike::year(&date),
        month: chrono::Datelike::month(&date) as i32,
        ..Default::default()
    };
    let calendar: GetCalendarResponse = ctx.call("GetCalendar", b, &request).await.unwrap();
    assert_eq!(calendar.days.iter().map(|d| d.moment_id.as_str()).collect::<Vec<_>>(), [yesterday.id.as_str()]);
    assert_eq!((calendar.posted_count, calendar.on_time_count), (1, 1));
    let bad = GetCalendarRequest { year: 2026, month: 13, ..Default::default() };
    assert_eq!(ctx.call::<_, GetCalendarResponse>("GetCalendar", b, &bad).await.unwrap_err().reason, "INVALID_MONTH");
}

#[tokio::test]
async fn friends_in_another_region_are_seen_on_their_own_day() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let here = ctx.region(&[a]).await;
    let there = ctx.region(&[b]).await;
    ctx.prompt(&there).await;
    let theirs = ctx.post(b).await;
    // a's region has had no prompt yet: b's moment shows, locked.
    let listed = ctx.friend_moments(a).await;
    assert!(listed.moments.iter().any(|m| m.id == theirs.id && m.locked));
    ctx.prompt(&here).await;
    ctx.post(a).await;
    assert!(ctx.friend_moments(a).await.moments.iter().any(|m| m.id == theirs.id && !m.locked));
}

#[tokio::test]
async fn a_locked_moment_lends_its_caption_to_no_bookmark_or_report() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let region = ctx.region(&[a, b]).await;
    ctx.prompt(&region).await;
    let theirs = ctx.post(b).await;
    let subjects = &ctx.app.core.subjects;
    let titles = |viewer: uuid::Uuid| {
        let moment_id = theirs.id.clone();
        async move {
            let kind = SubjectType::SUBJECT_TYPE_MOMENT;
            let shown = subjects.resolve(kind, &moment_id, Some(viewer)).await.unwrap().title;
            let reported = subjects.resolve_for_report(kind, &moment_id, Some(viewer)).await.unwrap().title;
            [shown, reported]
        }
    };

    // A bookmark's preview and a report's title come from the resolver:
    // while a has not posted, they must not carry what the blur hides.
    for title in titles(a.id).await {
        assert!(!title.contains("放課後"), "{title}");
    }
    assert!(titles(b.id).await.iter().all(|title| title == "放課後🍦"), "the owner sees their own caption");

    ctx.post(a).await;
    assert!(titles(a.id).await.iter().all(|title| title == "放課後🍦"), "unlocked, the caption is theirs to see");
}

#[tokio::test]
async fn the_location_outlasts_a_phone_that_fell_silent() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let region = ctx.region(&[a, b]).await;
    ctx.prompt(&region).await;
    ctx.post(b).await;
    ctx.report(a, 4).await;
    let moment = ctx.post(a).await;
    assert!(ctx.get(b, &moment.id).await.unwrap().r#where.is_set(), "four minutes old: still live");
    // The phone stopped reporting: the place is the moment's.
    ctx.age_report(a, 60 * 24).await;
    assert!(ctx.get(b, &moment.id).await.unwrap().r#where.is_set());
    let map: ListMapMomentsResponse = ctx.call("ListMapMoments", b, &ListMapMomentsRequest::default()).await.unwrap();
    assert!(map.moments.iter().any(|m| m.id == moment.id));
    assert!(ctx.get(a, &moment.id).await.unwrap().r#where.is_set(), "the owner keeps theirs");
}

/// No request makes a moment one for everyone; what media does when an audience is narrowed holds for it too.
#[tokio::test]
async fn a_moment_everyone_saw_is_at_none_of_its_addresses_once_it_is_for_friends() {
    use tokuly_media::assets::{Audience, Shown, set_shown};
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let stranger = ctx.app.user("たにん").await;
    let region = ctx.region(&[a, b]).await;
    ctx.prompt(&region).await;
    let theirs = ctx.post(b).await;
    ctx.post(a).await;
    let uploads = [&theirs.back, &theirs.front].map(|image| id(&image.asset_id));
    let holder = format!("moments:moment:{}", theirs.id);
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    set_shown(&mut conn, &holder, Shown::as_admitted(Audience::OPEN)).await.unwrap();
    let public = tokuly_media::testing::Narrowed::new(&ctx.app.core, &uploads).await;
    set_shown(&mut conn, &holder, Shown::CHOSEN).await.unwrap();
    drop(conn);
    public.moved().await;
    for viewer in [a, b] {
        let seen = ctx.get(viewer, &theirs.id).await.unwrap();
        assert_eq!(public.is_seen_anew_in(&(&seen.back, &seen.front)).await, 8);
    }
    assert!(ctx.get(&stranger, &theirs.id).await.is_err());
}

#[tokio::test]
async fn moments_and_vlogs_for_adults_are_for_friends_of_18_and_over() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "おとな", "17さい", "ふめい"]).await;
    let [author, adult, minor, unknown] = &users[..] else { unreachable!() };
    for (user, years) in [(author, Some(30)), (adult, Some(18)), (minor, Some(17)), (unknown, None)] {
        ctx.app.aged(user, years).await;
    }
    let region = ctx.region(&[author, adult, minor, unknown]).await;
    ctx.prompt(&region).await;
    ctx.report(author, 0).await;
    let request = PostMomentRequest { adults_only: true, ..ctx.pair(author).await };
    let posted: PostMomentResponse = ctx.call("PostMoment", author, &request).await.unwrap();
    let moment = posted.moment.as_option().unwrap().id.clone();
    let request = PostVlogRequest { asset_id: ctx.clip(author).await, adults_only: true, ..Default::default() };
    let vlog = ctx.try_vlog(author, request).await.unwrap().id;
    // Unlocked for all of them, so only the mark is left to keep it.
    for viewer in [adult, minor, unknown] {
        ctx.post(viewer).await;
    }

    let on_map = async |viewer| {
        let map: ListMapMomentsResponse =
            ctx.call("ListMapMoments", viewer, &ListMapMomentsRequest::default()).await.unwrap();
        map.moments.iter().any(|shown| shown.id == moment)
    };
    let listed = async |viewer| ctx.friend_moments(viewer).await.moments.iter().any(|shown| shown.id == moment);
    let vlogged = async |viewer| ctx.friend_vlogs(viewer).await.iter().any(|shown| shown.id == vlog);
    assert!(ctx.get(author, &moment).await.unwrap().adults_only && ctx.get_vlog(author, &vlog).await.is_ok());
    assert!(ctx.get(adult, &moment).await.is_ok() && ctx.get_vlog(adult, &vlog).await.is_ok());
    assert!(on_map(adult).await && listed(adult).await && vlogged(adult).await);
    for viewer in [minor, unknown] {
        assert_eq!(ctx.get(viewer, &moment).await.unwrap_err().reason, "ADULTS_ONLY");
        assert_eq!(ctx.get_vlog(viewer, &vlog).await.unwrap_err().reason, "ADULTS_ONLY");
        assert!(!on_map(viewer).await && !listed(viewer).await && !vlogged(viewer).await);
    }
}

#[tokio::test]
async fn a_moment_is_watched_once_it_was_played_and_not_while_it_is_locked() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let stranger = ctx.app.user("しらない").await;
    let region = ctx.region(&[a, b]).await;
    ctx.prompt(&region).await;
    let theirs = ctx.post(b).await;
    assert!(theirs.viewed, "one's own is nothing new");
    let ctx = &ctx;
    let mark = |viewer| {
        let request = MarkMomentViewedRequest { moment_id: theirs.id.clone(), ..Default::default() };
        async move { ctx.call::<_, MarkMomentViewedResponse>("MarkMomentViewed", viewer, &request).await }
    };

    mark(a).await.unwrap();
    let mine = ctx.post(a).await;
    // Neither the mark made while it was locked nor the list it stands in counts.
    assert!(!ctx.friend_moments(a).await.moments[0].viewed);
    assert!(!ctx.friend_moments(a).await.moments[0].viewed);
    mark(a).await.unwrap();
    mark(a).await.unwrap();
    assert!(ctx.friend_moments(a).await.moments[0].viewed);
    assert!(ctx.get(a, &theirs.id).await.unwrap().viewed);
    assert!(!ctx.get(b, &mine.id).await.unwrap().viewed, "b has not watched a's");
    mark(b).await.unwrap();
    assert_eq!(mark(&stranger).await.unwrap_err().reason, "MOMENT_NOT_FOUND");
}
