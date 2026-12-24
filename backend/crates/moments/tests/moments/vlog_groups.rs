//! 2-second vlogs shared with a group chat: who sees them and from when, the
//! group's list, joining, leaving, blocks and what is refused.
use serde_json::json;
use tokuly_proto::moments::{
    ListGroupVlogsRequest, ListGroupVlogsResponse, ListVlogGroupsRequest, ListVlogGroupsResponse, MomentsEvent,
    PostVlogRequest, Vlog, VlogAudience, VlogGroup, moments_event::Event as Push,
};
use tokuly_testkit::{FrameListener, RpcError, TestUser};

use crate::common::*;

async fn to_group(ctx: &Ctx, user: &TestUser, group: &str) -> Result<Vlog, RpcError> {
    let request = PostVlogRequest {
        asset_id: ctx.clip(user).await,
        audience: VlogAudience::VLOG_AUDIENCE_GROUP.into(),
        conversation_id: group.to_owned(),
        on_map: true,
        ..Default::default()
    };
    ctx.try_vlog(user, request).await
}

async fn page(
    ctx: &Ctx,
    user: &TestUser,
    group: &str,
    limit: i32,
    cursor: &str,
) -> Result<ListGroupVlogsResponse, RpcError> {
    let page = tokuly_proto::common::PageRequest { limit, cursor: cursor.to_owned(), ..Default::default() };
    let request = ListGroupVlogsRequest { conversation_id: group.to_owned(), page: page.into(), ..Default::default() };
    ctx.call("ListGroupVlogs", user, &request).await
}

async fn of_group(ctx: &Ctx, user: &TestUser, group: &str) -> Vec<String> {
    ids(page(ctx, user, group, 50, "").await.expect("the group's vlogs").vlogs)
}

async fn groups(ctx: &Ctx, user: &TestUser) -> Vec<VlogGroup> {
    let listed: ListVlogGroupsResponse =
        ctx.call("ListVlogGroups", user, &ListVlogGroupsRequest::default()).await.expect("groups");
    listed.groups
}

fn ids(vlogs: Vec<Vlog>) -> Vec<String> {
    vlogs.into_iter().map(|vlog| vlog.id).collect()
}

async fn pushed(app: &mut FrameListener) -> Vec<Push> {
    app.events::<MomentsEvent>(QUIET).await.into_iter().filter_map(|event| event.event).collect()
}

/// あや and べに are friends, べに and ちか too; あや and ちか are not. All three
/// are in the group.
async fn three(ctx: &Ctx) -> (Vec<TestUser>, String) {
    let mut users = ctx.circle_of(&["あや", "べに"]).await;
    let c = ctx.app.user("ちか").await;
    ctx.befriend(&users[1], &c).await;
    let group = ctx.group(&users[0], "放課後", &[&users[1]]).await;
    ctx.add_to_group(&group, &users[1], &c).await;
    users.push(c);
    (users, group)
}

#[tokio::test]
async fn a_vlog_for_a_group_reaches_its_members_friends_or_not() {
    let ctx = start().await;
    let (users, group) = three(&ctx).await;
    let (a, b, c) = (&users[0], &users[1], &users[2]);
    // A friend of あや's who is not in it.
    let d = ctx.app.user("だれか").await;
    ctx.befriend(a, &d).await;
    ctx.report(a, 0).await;
    let (mut to_c, mut to_d) = (ctx.app.listen_user(c.id).await, ctx.app.listen_user(d.id).await);

    let vlog = to_group(&ctx, a, &group).await.unwrap();
    assert_eq!(vlog.audience, buffa::EnumValue::from(VlogAudience::VLOG_AUDIENCE_GROUP));
    assert_eq!(vlog.conversation_id, group);
    assert!(matches!(&pushed(&mut to_c).await[..], [Push::VlogPosted(posted)] if posted.vlog_id == vlog.id));
    assert!(pushed(&mut to_d).await.is_empty(), "not for a friend outside the group");

    // A group without any is there to choose, after those with some.
    let quiet = ctx.group(a, "しずか", &[b]).await;
    let listed = groups(&ctx, a).await;
    assert_eq!(listed.iter().map(|group| group.count).collect::<Vec<_>>(), [1, 0]);
    assert!(listed[1].conversation_id == quiet && !listed[1].latest_at.is_set());
    ctx.leave_group(&quiet, a).await;
    ctx.leave_group(&quiet, b).await;

    let answer = to_group(&ctx, c, &group).await.unwrap();
    for member in [a, b, c] {
        assert_eq!(of_group(&ctx, member, &group).await, [answer.id.clone(), vlog.id.clone()], "the newest first");
        let listed = groups(&ctx, member).await;
        assert_eq!(listed.len(), 1);
        assert_eq!((listed[0].name.as_str(), listed[0].count), ("放課後", 2));
        assert_eq!(listed[0].conversation_id, group);
    }
    let first = page(&ctx, b, &group, 1, "").await.unwrap();
    assert_eq!(ids(first.vlogs), std::slice::from_ref(&answer.id));
    let cursor = first.page.as_option().unwrap().next_cursor.clone();
    assert_eq!(ids(page(&ctx, b, &group, 1, &cursor).await.unwrap().vlogs), std::slice::from_ref(&vlog.id));

    let seen = ctx.get_vlog(c, &vlog.id).await.unwrap();
    assert_eq!(seen.conversation_id, group);
    assert!(!seen.r#where.is_set(), "where it was is for friends");
    assert!(ctx.get_vlog(b, &vlog.id).await.unwrap().r#where.is_set());

    // The list of friends' has a friend's that one sees through the group.
    assert_eq!(ids(ctx.friend_vlogs(b).await), [answer.id.clone(), vlog.id.clone()]);
    assert!(ctx.friend_vlogs(c).await.is_empty());
    assert!(ctx.friend_vlogs(&d).await.is_empty() && groups(&ctx, &d).await.is_empty());
    assert_eq!(ctx.get_vlog(&d, &vlog.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert_eq!(page(&ctx, &d, &group, 50, "").await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");

    // After 24 hours only the owner still has it.
    ctx.age_vlog(&vlog.id, 25).await;
    assert_eq!(of_group(&ctx, a, &group).await, std::slice::from_ref(&answer.id));
    assert_eq!(groups(&ctx, a).await[0].count, 1);
    assert_eq!(ctx.get_vlog(c, &vlog.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(ctx.get_vlog(a, &vlog.id).await.is_ok());
}

#[tokio::test]
async fn who_joins_sees_what_comes_and_who_leaves_sees_no_more() {
    let ctx = start().await;
    let (users, group) = three(&ctx).await;
    let (a, b, c) = (&users[0], &users[1], &users[2]);
    let before = to_group(&ctx, a, &group).await.unwrap();
    let theirs = to_group(&ctx, c, &group).await.unwrap();

    let e = ctx.app.user("えみ").await;
    ctx.befriend(b, &e).await;
    ctx.add_to_group(&group, b, &e).await;
    assert!(of_group(&ctx, &e, &group).await.is_empty(), "as with the messages from before");
    assert_eq!(ctx.get_vlog(&e, &before.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    let after = to_group(&ctx, a, &group).await.unwrap();
    assert_eq!(of_group(&ctx, &e, &group).await, std::slice::from_ref(&after.id));

    let mut to_c = ctx.app.listen_user(c.id).await;
    ctx.leave_group(&group, c).await;
    assert_eq!(page(&ctx, c, &group, 50, "").await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");
    assert_eq!(ctx.get_vlog(c, &after.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(groups(&ctx, c).await.is_empty());
    assert_eq!(to_group(&ctx, c, &group).await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");
    assert!(ctx.get_vlog(c, &theirs.id).await.is_ok(), "their own stays theirs");
    assert!(of_group(&ctx, b, &group).await.contains(&theirs.id), "and stays with the group");

    // Their screens and maps are told.
    let left = json!({ "conversation_id": group, "user_id": c.id, "removed_by": null });
    ctx.deliver("chat.member.left", left).await;
    let told = pushed(&mut to_c).await;
    assert!(matches!(&told[..], [Push::VlogGroupLeft(left)] if left.conversation_id == group), "{told:?}");
    let events = ctx.app.events("moments.vlogs.hidden").await;
    let hidden = events.iter().find(|event| event.data["user_id"] == json!(c.id)).expect("said to the map");
    assert_eq!(hidden.data["owner_ids"], json!([a.id]));
}

#[tokio::test]
async fn a_block_hides_a_groups_vlogs_both_ways() {
    let ctx = start().await;
    let (users, group) = three(&ctx).await;
    let (a, b, c) = (&users[0], &users[1], &users[2]);
    let vlog = to_group(&ctx, a, &group).await.unwrap();
    ctx.block(c, a).await;
    let mut to_c = ctx.app.listen_user(c.id).await;
    let answer = to_group(&ctx, c, &group).await.unwrap();
    let more = to_group(&ctx, a, &group).await.unwrap();
    assert_eq!(of_group(&ctx, c, &group).await, std::slice::from_ref(&answer.id));
    assert_eq!(of_group(&ctx, a, &group).await, [more.id.clone(), vlog.id.clone()]);
    assert_eq!(of_group(&ctx, b, &group).await, [more.id.clone(), answer.id.clone(), vlog.id.clone()]);
    assert_eq!(ctx.get_vlog(c, &vlog.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert_eq!(ctx.get_vlog(a, &answer.id).await.unwrap_err().reason, "VLOG_NOT_FOUND");
    assert!(
        matches!(&pushed(&mut to_c).await[..], [Push::VlogPosted(posted)] if posted.vlog_id == answer.id),
        "their own, for their other devices, and nothing of who they blocked"
    );

    // Nor of a suspended account.
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(a.id).execute(&ctx.app.core.db).await.unwrap();
    assert_eq!(of_group(&ctx, b, &group).await, std::slice::from_ref(&answer.id));
}

#[tokio::test]
async fn only_a_group_one_is_in_is_an_audience() {
    let ctx = start().await;
    let (users, group) = three(&ctx).await;
    let (a, b) = (&users[0], &users[1]);
    let outsider = ctx.app.user("そと").await;
    assert_eq!(to_group(&ctx, &outsider, &group).await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");
    assert_eq!(to_group(&ctx, a, "").await.unwrap_err().reason, "INVALID_AUDIENCE");
    let direct = ctx.chat("OpenDirect", a, json!({ "userId": b.id })).await;
    let direct = direct["conversation"]["id"].as_str().expect("a conversation").to_owned();
    assert_eq!(to_group(&ctx, a, &direct).await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");
    assert_eq!(page(&ctx, a, &direct, 50, "").await.unwrap_err().reason, "CONVERSATION_NOT_FOUND");
}
