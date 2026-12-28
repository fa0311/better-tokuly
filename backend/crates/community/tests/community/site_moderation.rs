//! What the site-wide role opens in a community, and the look each way in
//! leaves on record: only where the role is what opened it, never for a
//! member, never for what is public.
use serde_json::{Value, json};
use tokuly_core::staff_looks::{Look, LookKind};
use tokuly_proto::{common::SubjectType, community::*};
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::common::*;

const COMMUNITY: &str = "CommunityService";
const BOARD: &str = "CommunityBoardService";
const MODERATION: &str = "CommunityModerationService";

fn id_of(value: &str) -> Uuid {
    value.parse().unwrap()
}

/// One community with something of every kind in it.
struct Scene {
    owner: TestUser,
    author: TestUser,
    community: pb::Community,
    /// Seen by its members.
    thread: Thread,
    reply: Reply,
    /// Held back for its staff.
    hidden_thread: Thread,
    hidden_reply: Reply,
    plan: Plan,
    anonymous: Thread,
}

async fn scene(ctx: &Ctx, visibility: CommunityVisibility) -> Scene {
    let owner = ctx.app.user("Owner").await;
    let community = ctx.create(&owner, visibility).await;
    let author = ctx.member(&owner, &community, "Author").await;
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&author, &general, "ふつうのスレ", "x").await;
    let reply = ctx.reply(&author, &thread, "ふつうの返信").await;
    let secret = ctx.channel(&owner, &community, "匿名", true).await;
    let anonymous = ctx.thread(&author, &secret, "匿名のスレ", "x").await;
    ctx.mute_words(&owner, &community, &["ひどい"]).await;
    let hidden_thread = ctx.thread(&author, &general, "ひどいスレ", "x").await;
    let quiet = ctx.thread(&author, &general, "返信のあるスレ", "x").await;
    let hidden_reply = ctx.reply(&author, &quiet, "ひどい返信").await;
    let plan = ctx.plan(&owner, &community).await;
    Scene { owner, author, community, thread, reply, hidden_thread, hidden_reply, plan, anonymous }
}

/// The plans of a community are of another package.
const PLANS: &str = "PlanService";

/// A way for a site moderator to read a community.
struct WayIn {
    service: &'static str,
    method: &'static str,
    request: Value,
    /// What is on record where the community is closed, and where it is public.
    closed: Vec<LookKind>,
    public: Vec<LookKind>,
}

fn ways_in(s: &Scene) -> Vec<WayIn> {
    use LookKind::{Community as Content, CommunityHidden as Hidden, CommunityLog as Log, CommunityMembers as Members};
    let community = json!({ "communityId": s.community.id });
    let way = |service, method, request: Value, closed: &[LookKind], public: &[LookKind]| WayIn {
        service,
        method,
        request,
        closed: closed.to_vec(),
        public: public.to_vec(),
    };
    let in_thread = |id: &str| json!({ "threadId": id });
    vec![
        way(BOARD, "ListChannels", community.clone(), &[Content], &[]),
        way(BOARD, "ListThreads", community.clone(), &[Content], &[]),
        way(BOARD, "ListAnnouncements", community.clone(), &[Content], &[]),
        way(BOARD, "GetThread", in_thread(&s.thread.id), &[Content], &[]),
        way(BOARD, "GetThread", in_thread(&s.hidden_thread.id), &[Content, Hidden], &[Hidden]),
        way(BOARD, "GetReply", json!({ "replyId": s.reply.id }), &[Content], &[]),
        way(BOARD, "GetReply", json!({ "replyId": s.hidden_reply.id }), &[Content, Hidden], &[Hidden]),
        way(BOARD, "ListReplies", in_thread(&s.thread.id), &[Content], &[]),
        way(BOARD, "ListReplies", in_thread(&s.hidden_reply.thread_id), &[Content, Hidden], &[Hidden]),
        way(PLANS, "GetPlan", json!({ "planId": s.plan.id }), &[Content], &[]),
        way(PLANS, "ListCommunityPlans", community.clone(), &[Content], &[]),
        way(PLANS, "ListPlanParticipants", json!({ "planId": s.plan.id }), &[Content, Members], &[Members]),
        way(COMMUNITY, "ListMembers", community.clone(), &[Members], &[Members]),
        way(
            COMMUNITY,
            "GetMember",
            json!({ "communityId": s.community.id, "userId": s.author.id }),
            &[Members],
            &[Members],
        ),
        way(MODERATION, "ListModerationLog", community, &[Log], &[Log]),
        way(
            MODERATION,
            "GetContentHistory",
            json!({ "content": { "threadId": s.thread.id } }),
            &[Content, Hidden],
            &[Hidden],
        ),
    ]
}

async fn read(ctx: &Ctx, viewer: Option<&TestUser>, way: &WayIn) -> Result<Value, RpcError> {
    match way.service {
        PLANS => ctx.plans(way.method, viewer, &way.request).await,
        service => ctx.call(service, way.method, viewer, &way.request).await,
    }
}

/// What `reader` left on record since `before` looks.
fn kinds_since(ctx: &Ctx, reader: &TestUser, community: &pb::Community, before: usize) -> Vec<LookKind> {
    let looks = ctx.app.looks_of(reader).split_off(before);
    for look in &looks {
        assert_eq!(look, &Look::at_community(look.kind, id_of(&community.id)));
    }
    looks.iter().map(|look| look.kind).collect()
}

#[tokio::test]
async fn every_way_into_a_community_by_the_site_role_is_on_record() {
    let ctx = start().await;
    let moderator = ctx.app.user_with_roles("SiteMod", &["moderator"]).await;
    let outsider = ctx.app.user("Outsider").await;
    use CommunityVisibility::*;
    for visibility in [COMMUNITY_VISIBILITY_HIDDEN, COMMUNITY_VISIBILITY_RESTRICTED, COMMUNITY_VISIBILITY_PUBLIC] {
        let s = scene(&ctx, visibility).await;
        for way in ways_in(&s) {
            let what = format!("{visibility:?} {} {}", way.method, way.request);
            let before = ctx.app.looks_of(&moderator).len();
            read(&ctx, Some(&moderator), &way).await.unwrap_or_else(|err| panic!("{what}: {err:?}"));
            let mut kinds = kinds_since(&ctx, &moderator, &s.community, before);
            // That a hidden community exists is a look at it whatever is read there.
            let mut expected = match visibility {
                COMMUNITY_VISIBILITY_PUBLIC => way.public,
                COMMUNITY_VISIBILITY_HIDDEN if !way.closed.contains(&LookKind::Community) => {
                    [&[LookKind::Community], way.closed.as_slice()].concat()
                }
                _ => way.closed,
            };
            kinds.sort_by_key(|kind| format!("{kind:?}"));
            expected.sort_by_key(|kind| format!("{kind:?}"));
            assert_eq!(kinds, expected, "{what}");
        }
        // The same ways are closed to somebody without the role, or show them nothing of it.
        for way in ways_in(&s).iter().filter(|way| !way.public.is_empty() && way.method != "ListReplies") {
            assert!(read(&ctx, Some(&outsider), way).await.is_err(), "{visibility:?} {}", way.method);
        }
    }
    assert!(ctx.app.looks_of(&outsider).is_empty());
}

#[tokio::test]
async fn the_page_of_a_community_is_a_look_only_where_it_is_hidden() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let moderator = ctx.app.user_with_roles("SiteMod", &["moderator"]).await;
    for open in [ctx.public(&owner).await, ctx.restricted(&owner).await] {
        ctx.get(Some(&moderator), &open.id).await.unwrap();
    }
    assert!(ctx.app.looks_of(&moderator).is_empty());
    let hidden = ctx.hidden(&owner).await;
    ctx.get(Some(&moderator), &hidden.id).await.unwrap();
    assert_eq!(kinds_since(&ctx, &moderator, &hidden, 0), [LookKind::Community]);
}

#[tokio::test]
async fn a_moderator_who_is_a_member_reads_as_one() {
    let ctx = start().await;
    let moderator = ctx.app.user_with_roles("SiteMod", &["moderator"]).await;
    let s = scene(&ctx, CommunityVisibility::COMMUNITY_VISIBILITY_HIDDEN).await;
    ctx.add(&s.owner, &s.community, &moderator).await;
    ctx.get(Some(&moderator), &s.community.id).await.unwrap();
    for way in ways_in(&s) {
        let what = format!("{} {}", way.method, way.request);
        let before = ctx.app.looks_of(&moderator).len();
        read(&ctx, Some(&moderator), &way).await.unwrap_or_else(|err| panic!("{what}: {err:?}"));
        // What no member may read is still the site role's.
        let beyond: Vec<_> = way
            .closed
            .into_iter()
            .filter(|kind| matches!(kind, LookKind::CommunityHidden | LookKind::CommunityLog))
            .collect();
        assert_eq!(kinds_since(&ctx, &moderator, &s.community, before), beyond, "{what}");
    }
    // On the community's own staff they need the site role for nothing.
    ctx.set_role(&s.owner, &s.community, &moderator, MemberRole::MEMBER_ROLE_MODERATOR).await;
    let before = ctx.app.looks_of(&moderator).len();
    for way in ways_in(&s) {
        read(&ctx, Some(&moderator), &way).await.unwrap();
    }
    assert_eq!(kinds_since(&ctx, &moderator, &s.community, before), []);
}

#[tokio::test]
async fn site_moderation_naming_an_author_is_a_look_at_them() {
    let ctx = start().await;
    let moderator = ctx.app.user_with_roles("SiteMod", &["moderator"]).await;
    let s = scene(&ctx, CommunityVisibility::COMMUNITY_VISIBILITY_PUBLIC).await;
    let ask = |post: &Thread| json!({ "post": { "threadId": post.id }, "reason": "通報の対応" });
    // A lookup that is refused names nobody.
    assert_eq!(ctx.reason(MODERATION, "RevealAuthor", Some(&moderator), &ask(&s.thread)).await, "POST_NOT_ANONYMOUS");
    assert!(ctx.app.looks_of(&moderator).is_empty());

    let _: Value = ctx.call(MODERATION, "RevealAuthor", Some(&moderator), &ask(&s.anonymous)).await.unwrap();
    let (kind, id) = (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, id_of(&s.anonymous.id));
    let look = Look::at_subject(LookKind::CommunityAuthor, kind, id, Some(s.author.id));
    assert_eq!(ctx.app.looks_of(&moderator), [look.hiding(Some((kind as i32, id)))]);
    // The community's own staff answers to the community's own log.
    let _: Value = ctx.call(MODERATION, "RevealAuthor", Some(&s.owner), &ask(&s.anonymous)).await.unwrap();
    assert!(ctx.app.looks_of(&s.owner).is_empty());
}

/// Links, reactions, notifications and jobs resolve subjects for people whose
/// role nobody asked for; the console asks, and that is on record.
#[tokio::test]
async fn a_subject_resolves_by_the_role_only_when_it_is_asked_for() {
    let ctx = start().await;
    let moderator = ctx.app.user_with_roles("SiteMod", &["moderator"]).await;
    let s = scene(&ctx, CommunityVisibility::COMMUNITY_VISIBILITY_HIDDEN).await;
    let subjects = &ctx.app.core.subjects;
    use SubjectType::*;
    for (kind, id) in [
        (SUBJECT_TYPE_COMMUNITY, &s.community.id),
        (SUBJECT_TYPE_COMMUNITY_THREAD, &s.thread.id),
        (SUBJECT_TYPE_COMMUNITY_REPLY, &s.reply.id),
        (SUBJECT_TYPE_PLAN, &s.plan.id),
    ] {
        let before = ctx.app.looks_of(&moderator).len();
        assert!(subjects.resolve(kind, id, Some(moderator.id)).await.is_err(), "{kind:?}");
        assert!(kinds_since(&ctx, &moderator, &s.community, before).is_empty());
        let role = ctx.app.site_role(&moderator);
        let found = subjects.resolve_asked_for(kind, id, Some(moderator.id), &role).await.unwrap();
        assert_eq!(found.id, id_of(id), "{kind:?}");
        assert_eq!(kinds_since(&ctx, &moderator, &s.community, before), [LookKind::Community], "{kind:?}");
    }
    // Members find it without the role, and what is not there is no look.
    let before = ctx.app.looks_of(&moderator).len();
    let role = ctx.app.site_role(&moderator);
    let missing = Uuid::now_v7().to_string();
    let gone = subjects.resolve_asked_for(SUBJECT_TYPE_COMMUNITY_THREAD, &missing, Some(moderator.id), &role).await;
    assert!(gone.is_err());
    ctx.add(&s.owner, &s.community, &moderator).await;
    subjects.resolve_asked_for(SUBJECT_TYPE_COMMUNITY_THREAD, &s.thread.id, Some(moderator.id), &role).await.unwrap();
    assert_eq!(ctx.app.looks_of(&moderator).len(), before);
}
