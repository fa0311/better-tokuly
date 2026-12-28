//! 2-second vlogs: posting, who sees which one and for how long, the
//! owner's days, deleting, moderation, erased accounts and the purge.
use serde_json::json;
use tokuly_proto::{
    common::SubjectType,
    media::AssetPurpose,
    moments::{
        DeleteVlogRequest, DeleteVlogResponse, GetVlogCalendarRequest, GetVlogCalendarResponse, ListMyVlogsRequest,
        ListMyVlogsResponse, MarkVlogViewedRequest, MarkVlogViewedResponse, MomentsEvent, PostVlogRequest,
        VlogAudience, moments_event::Event as Push,
    },
    social::{AddCircleMembersRequest, AddCircleMembersResponse, CreateCircleRequest, CreateCircleResponse},
};
use tokuly_testkit::TestUser;

use crate::common::*;

async fn delete(ctx: &Ctx, user: &TestUser, vlog_id: &str) -> Result<DeleteVlogResponse, tokuly_testkit::RpcError> {
    ctx.call("DeleteVlog", user, &DeleteVlogRequest { vlog_id: vlog_id.to_owned(), ..Default::default() }).await
}

async fn my_day(ctx: &Ctx, user: &TestUser, date: &str) -> Vec<String> {
    let listed: ListMyVlogsResponse = ctx
        .call("ListMyVlogs", user, &ListMyVlogsRequest { date: date.to_owned(), ..Default::default() })
        .await
        .unwrap();
    listed.vlogs.into_iter().map(|vlog| vlog.id).collect()
}

/// A circle of `owner`'s with `members` in it.
async fn circle(ctx: &Ctx, owner: &TestUser, members: &[&TestUser]) -> String {
    let created: CreateCircleResponse = ctx
        .app
        .call(
            "tokuly.social.v1.CircleService/CreateCircle",
            Some(owner),
            &CreateCircleRequest { name: "部活".into(), ..Default::default() },
        )
        .await
        .expect("create circle");
    let circle_id = created.circle.as_option().expect("a circle").id.clone();
    let request = AddCircleMembersRequest {
        circle_id: circle_id.clone(),
        user_ids: members.iter().map(|member| member.id.to_string()).collect(),
        ..Default::default()
    };
    let _: AddCircleMembersResponse =
        ctx.app.call("tokuly.social.v1.CircleService/AddCircleMembers", Some(owner), &request).await.expect("members");
    circle_id
}

#[tokio::test]
async fn a_vlog_is_posted_to_friends_and_kept_in_the_owners_day() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let stranger = ctx.app.user("しらない").await;
    let mut to_b = ctx.app.listen_user(b.id).await;

    let first = ctx.vlog(a, "1限おわり").await;
    assert!(first.mine && first.caption == "1限おわり");
    assert!((0..24).contains(&first.hour) && first.date.len() == 10);
    assert_eq!(first.audience, buffa::EnumValue::from(VlogAudience::VLOG_AUDIENCE_FRIENDS));
    let video = first.video.as_option().expect("the video");
    assert!(!video.mp4_url.is_empty() || !video.hls_url.is_empty());
    assert_eq!(ctx.app.events_by("moments.vlog.posted", a.id).await.len(), 1);
    let pushed = to_b.next_event::<MomentsEvent>(SOON).await.and_then(|event| event.event);
    assert!(matches!(pushed, Some(Push::VlogPosted(posted)) if posted.vlog_id == first.id));

    // Several in one hour stack: the day lists them oldest first.
    let second = ctx.vlog(a, "").await;
    assert_eq!(my_day(&ctx, a, &first.date).await, [first.id.clone(), second.id.clone()]);
    let month: GetVlogCalendarResponse = ctx
        .call(
            "GetVlogCalendar",
            a,
            &GetVlogCalendarRequest {
                year: first.date[..4].parse().unwrap(),
                month: first.date[5..7].parse().unwrap(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(month.days.len(), 1);
    assert_eq!((month.days[0].date.as_str(), month.days[0].count), (first.date.as_str(), 2));

    // A friend sees them newest first, without the owner's audience; a stranger sees nothing.
    let seen = ctx.friend_vlogs(b).await;
    assert_eq!(seen.iter().map(|vlog| vlog.id.as_str()).collect::<Vec<_>>(), [second.id.as_str(), first.id.as_str()]);
    assert!(
        seen.iter()
            .all(|vlog| !vlog.mine && vlog.audience == buffa::EnumValue::from(VlogAudience::VLOG_AUDIENCE_UNSPECIFIED))
    );
    assert!(ctx.friend_vlogs(a).await.is_empty(), "one's own are not among friends'");
    assert!(ctx.friend_vlogs(&stranger).await.is_empty());
    assert_eq!(ctx.get_vlog(&stranger, &first.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(my_day(&ctx, b, &first.date).await.is_empty(), "a day's log is its owner's");
}

#[tokio::test]
async fn what_a_vlog_is_made_of_is_checked() {
    let ctx = start().await;
    let (a, b) = (ctx.app.user("あや").await, ctx.app.user("べに").await);
    let (ctx, a) = (&ctx, &a);
    let post = |request: PostVlogRequest| async move { ctx.try_vlog(a, request).await.unwrap_err().reason };
    let clip = || async { PostVlogRequest { asset_id: ctx.clip(a).await, ..Default::default() } };

    assert_eq!(post(PostVlogRequest { caption: "あ".repeat(101), ..clip().await }).await, "INVALID_CAPTION");
    assert_eq!(post(PostVlogRequest { caption: "二\n行".into(), ..clip().await }).await, "INVALID_CAPTION");
    assert_eq!(post(PostVlogRequest { asset_id: ctx.clip(&b).await, ..Default::default() }).await, "ASSET_NOT_FOUND");
    let picture = ctx.picture(a, AssetPurpose::ASSET_PURPOSE_MOMENT).await;
    assert_eq!(post(PostVlogRequest { asset_id: picture, ..Default::default() }).await, "ASSET_WRONG_PURPOSE");
    let no_circle = PostVlogRequest { audience: VlogAudience::VLOG_AUDIENCE_CIRCLE.into(), ..clip().await };
    assert_eq!(post(no_circle).await, "INVALID_AUDIENCE");
    let theirs = PostVlogRequest {
        audience: VlogAudience::VLOG_AUDIENCE_CIRCLE.into(),
        circle_id: circle(ctx, &b, &[]).await,
        ..clip().await
    };
    assert_eq!(post(theirs).await, "CIRCLE_NOT_FOUND");
    assert_eq!(
        ctx.call::<_, serde_json::Value>("PostVlog", a, &json!({ "assetId": ctx.clip(a).await, "audience": 9 }))
            .await
            .unwrap_err()
            .reason,
        "INVALID_AUDIENCE"
    );
    assert_eq!(
        ctx.call::<_, ListMyVlogsResponse>("ListMyVlogs", a, &json!({ "date": "きのう" })).await.unwrap_err().reason,
        "INVALID_DATE"
    );
    assert_eq!(
        ctx.call::<_, GetVlogCalendarResponse>("GetVlogCalendar", a, &json!({ "year": 2026, "month": 13 }))
            .await
            .unwrap_err()
            .reason,
        "INVALID_MONTH"
    );
    assert_eq!(
        ctx.app
            .call::<_, serde_json::Value>("tokuly.moments.v1.VlogService/ListFriendVlogs", None, &json!({}))
            .await
            .unwrap_err()
            .reason,
        "SIGN_IN_REQUIRED"
    );
}

#[tokio::test]
async fn one_upload_is_one_vlog_even_posted_twice_at_once() {
    let ctx = start().await;
    let a = ctx.app.user("あや").await;
    let request = PostVlogRequest { asset_id: ctx.clip(&a).await, ..Default::default() };
    let (first, second) = tokio::join!(ctx.try_vlog(&a, request.clone()), ctx.try_vlog(&a, request.clone()));
    let (posted, refused): (Vec<_>, Vec<_>) = [first, second].into_iter().partition(Result::is_ok);
    assert_eq!((posted.len(), refused.len()), (1, 1));
    assert_eq!(refused[0].as_ref().unwrap_err().reason, "ASSET_IN_USE");
    assert_eq!(ctx.holders(&request.asset_id).await, 1);

    // As many posts at once as the pool has connections: none starves the others.
    let posts = futures::future::join_all((0..12).map(|_| ctx.vlog(&a, "同時"))).await;
    assert_eq!(posts.len(), 12);
}

#[tokio::test]
async fn the_audience_blocks_and_the_clock_decide_who_sees_a_vlog() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに", "ちか", "だい"]).await;
    let (a, b, c, d) = (&users[0], &users[1], &users[2], &users[3]);
    ctx.add_close_friends(a, &[b]).await;
    let club = circle(&ctx, a, &[c]).await;

    let close = PostVlogRequest {
        asset_id: ctx.clip(a).await,
        audience: VlogAudience::VLOG_AUDIENCE_CLOSE_FRIENDS.into(),
        ..Default::default()
    };
    let close = ctx.try_vlog(a, close).await.unwrap();
    let in_circle = PostVlogRequest {
        asset_id: ctx.clip(a).await,
        audience: VlogAudience::VLOG_AUDIENCE_CIRCLE.into(),
        circle_id: club.clone(),
        ..Default::default()
    };
    let in_circle = ctx.try_vlog(a, in_circle).await.unwrap();
    assert_eq!(in_circle.circle_id, club, "the owner sees which circle");
    let all = ctx.vlog(a, "みんなへ").await;

    let ids = |vlogs: Vec<tokuly_proto::moments::Vlog>| vlogs.into_iter().map(|vlog| vlog.id).collect::<Vec<_>>();
    assert_eq!(ids(ctx.friend_vlogs(b).await), [all.id.clone(), close.id.clone()]);
    assert_eq!(ids(ctx.friend_vlogs(c).await), [all.id.clone(), in_circle.id.clone()]);
    assert_eq!(ids(ctx.friend_vlogs(d).await), std::slice::from_ref(&all.id));
    assert!(ctx.get_vlog(b, &close.id).await.is_ok());
    assert_eq!(ctx.get_vlog(c, &close.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert_eq!(ctx.get_vlog(d, &in_circle.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(ctx.get_vlog(c, &in_circle.id).await.unwrap().circle_id.is_empty(), "a member never learns the circle");

    // A block in either direction hides everything, at once.
    ctx.block(d, a).await;
    assert!(ctx.friend_vlogs(d).await.is_empty());
    assert_eq!(ctx.get_vlog(d, &all.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");

    // After 24 hours only the owner still has it.
    ctx.age_vlog(&all.id, 25).await;
    assert_eq!(ids(ctx.friend_vlogs(b).await), std::slice::from_ref(&close.id));
    assert_eq!(ctx.get_vlog(b, &all.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(ctx.get_vlog(a, &all.id).await.is_ok());
    assert!(my_day(&ctx, a, &all.date).await.contains(&all.id));
}

#[tokio::test]
async fn the_location_is_there_for_whoever_may_see_the_vlog() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (ctx, a, b) = (&ctx, &users[0], &users[1]);
    ctx.report(a, 0).await;
    let request = |on_map| async move { PostVlogRequest { asset_id: ctx.clip(a).await, on_map, ..Default::default() } };
    let without = ctx.try_vlog(a, request(false).await).await.unwrap();
    assert!(!without.r#where.is_set(), "left off when posting");
    let vlog = ctx.try_vlog(a, request(true).await).await.unwrap();
    assert!(vlog.r#where.is_set(), "the owner sees where they took it");
    assert!(ctx.get_vlog(b, &vlog.id).await.unwrap().r#where.is_set(), "and so does a friend");
    ctx.blur(a, &[b]).await;
    assert!(ctx.get_vlog(b, &vlog.id).await.unwrap().r#where.is_set(), "ghost mode is about the pin");
}

#[tokio::test]
async fn a_deleted_vlog_is_gone_for_everyone_but_stays_reportable_until_the_purge() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let vlog = ctx.vlog(a, "消すやつ").await;
    let asset_id: String = sqlx::query_scalar("SELECT asset_id::text FROM moment_vlogs WHERE id = $1")
        .bind(id(&vlog.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.holders(&asset_id).await, 1);
    assert_eq!(ctx.friend_vlogs(b).await.len(), 1, "shown to b");

    assert_eq!(delete(&ctx, b, &vlog.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    let kind = SubjectType::SUBJECT_TYPE_VLOG;
    let evidence = tokuly_media::testing::Reported::new(&ctx.app.core, kind, id(&vlog.id), &[id(&asset_id)]).await;
    delete(&ctx, a, &vlog.id).await.unwrap();
    delete(&ctx, a, &vlog.id).await.unwrap();
    assert!(!evidence.is_public().await);
    assert_eq!(ctx.app.events_by("moments.vlog.deleted", a.id).await.len(), 1, "deleted once");
    assert!(ctx.friend_vlogs(b).await.is_empty());
    assert_eq!(ctx.get_vlog(a, &vlog.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(my_day(&ctx, a, &vlog.date).await.is_empty());

    // Whoever was shown it can still report it; a stranger cannot.
    let subjects = &ctx.app.core.subjects;
    assert!(subjects.resolve(kind, &vlog.id, Some(b.id)).await.is_err());
    assert!(subjects.resolve_for_report(kind, &vlog.id, Some(b.id)).await.is_ok());
    let stranger = ctx.app.user("しらない").await;
    assert!(subjects.resolve_for_report(kind, &vlog.id, Some(stranger.id)).await.is_err());

    // The purge counts from the deletion, not from the post.
    assert_eq!(ctx.moments.purge_vlogs().await.unwrap(), 0);
    sqlx::query("UPDATE moment_vlogs SET deleted_at = now() - interval '31 days' WHERE id = $1")
        .bind(id(&vlog.id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(ctx.moments.purge_vlogs().await.unwrap() >= 1);
    evidence.is_only_the_cases().await;
    assert!(subjects.resolve_for_report(kind, &vlog.id, Some(b.id)).await.is_err());
}

#[tokio::test]
async fn moderation_a_lost_upload_and_an_erased_account_take_vlogs_down() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let (removed, lost, kept) =
        (ctx.vlog(a, "通報された").await, ctx.vlog(a, "消えた動画").await, ctx.vlog(a, "のこる").await);
    let moderator = ctx.app.user("モデレーター").await;

    let takedown = json!({
        "subject_type": SubjectType::SUBJECT_TYPE_VLOG as i32, "subject_id": removed.id, "moderator_id": moderator.id,
    });
    ctx.deliver("admin.content.removed", takedown.clone()).await;
    ctx.deliver("admin.content.removed", takedown).await;
    let lost_asset: uuid::Uuid = sqlx::query_scalar("SELECT asset_id FROM moment_vlogs WHERE id = $1")
        .bind(id(&lost.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.deliver("media.asset.deleted", json!({ "asset_id": lost_asset })).await;
    let seen = ctx.friend_vlogs(b).await;
    assert_eq!(seen.iter().map(|vlog| vlog.id.as_str()).collect::<Vec<_>>(), [kept.id.as_str()]);
    let reasons: Vec<String> = sqlx::query_scalar(
        "SELECT delete_reason FROM moment_vlogs WHERE user_id = $1 AND deleted_at IS NOT NULL ORDER BY posted_at, id",
    )
    .bind(a.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(reasons, ["moderation", "media_deleted"]);

    // The account goes: every row with it, delivered twice the same.
    ctx.deliver("identity.user.deleted", json!({ "user_id": a.id })).await;
    ctx.deliver("identity.user.deleted", json!({ "user_id": a.id })).await;
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM moment_vlogs WHERE user_id = $1")
        .bind(a.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
    assert!(ctx.friend_vlogs(b).await.is_empty());
    assert_eq!(ctx.get_vlog(b, &kept.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
}

#[tokio::test]
async fn a_vlog_is_watched_once_it_was_played() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let (a, b) = (&users[0], &users[1]);
    let stranger = ctx.app.user("しらない").await;
    let vlog = ctx.vlog(b, "2限").await;
    assert!(vlog.viewed, "one's own is nothing new");
    let ctx = &ctx;
    let mark = |viewer| {
        let request = MarkVlogViewedRequest { vlog_id: vlog.id.clone(), ..Default::default() };
        async move { ctx.call::<_, MarkVlogViewedResponse>("MarkVlogViewed", viewer, &request).await }
    };

    assert!(!ctx.friend_vlogs(a).await[0].viewed);
    assert!(!ctx.friend_vlogs(a).await[0].viewed, "being in a list is not being watched");
    mark(a).await.unwrap();
    mark(a).await.unwrap();
    mark(b).await.unwrap();
    assert!(ctx.friend_vlogs(a).await[0].viewed);
    assert!(ctx.get_vlog(a, &vlog.id).await.unwrap().viewed);
    assert_eq!(mark(&stranger).await.unwrap_err().reason, "VLOG_NOT_FOUND");
}
