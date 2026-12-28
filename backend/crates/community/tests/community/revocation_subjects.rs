//! Removal from a community ends the removed person's subscriptions to the
//! `subject:` topics (reactions, counters) of its threads too (issue #51).
//! A module of its own: it needs the engagement domain's tables, and
//! all tests of one module share a database.
use std::time::Duration;

use crate::common::*;
use pb::{RemoveMemberRequest, RemoveMemberResponse};
use tokuly_community::Community;
use tokuly_engagement::{Engagement, EngagementConfig};
use tokuly_plans::{Plans, PlansConfig};
use tokuly_proto::{
    common::{SubjectRef, SubjectType},
    engagement::{
        EngagementEvent, Reaction, ReactionKind, SetReactionRequest, SetReactionResponse,
        engagement_event::Event as EngagementPush,
    },
};
use tokuly_realtime::testing::TestGateway;
use tokuly_social::{Social, SocialConfig};
use tokuly_stamp::{Stamp, StampConfig};
use tokuly_testkit::TestApp;

const PROMPTLY: Duration = Duration::from_secs(1);

#[tokio::test]
async fn a_removed_member_stops_hearing_the_reactions_of_its_threads() {
    // The community with the engagement domain beside it, as the server runs them.
    let mut domain = None;
    let mut migrations = MIGRATIONS.to_vec();
    migrations.push("1100");
    migrations.sort();
    let app = TestApp::start(&migrations, |core, identity, router| {
        let social = Social::new(core.clone(), identity.clone(), SocialConfig::default()).expect("social domain");
        let stamp =
            Stamp::new(core.clone(), identity.clone(), StampConfig { seed_official: false, ..Default::default() })
                .expect("stamp domain");
        let plans = Plans::new(core.clone(), identity.clone(), PlansConfig::default()).expect("plans domain");
        let community =
            Community::new(core.clone(), identity.clone(), plans.clone(), test_config()).expect("community domain");
        let engagement =
            Engagement::new(core.clone(), identity.clone(), EngagementConfig::default()).expect("engagement domain");
        let router = engagement
            .register(community.register(plans.register(stamp.register(social.register(identity.register(router))))));
        domain = Some((community, plans));
        router
    })
    .await;
    let (community, plans_of) = domain.expect("register ran");
    let ctx = Ctx { app, community, plans_of };
    let gateway = TestGateway::start(&ctx.app.core).await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.restricted(&owner).await;
    let removed = ctx.member(&owner, &community, "Removed").await;
    let stays = ctx.member(&owner, &community, "Stays").await;
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&owner, &general, "いいねのあるスレ", "本文").await;
    let subject = SubjectRef {
        r#type: SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD.into(),
        id: thread.id.clone(),
        ..Default::default()
    };
    let topic = format!("subject:{}:{}", SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD as i32, thread.id);

    let mut removeds = gateway.client(Some(&removed.token)).await;
    let mut stayers = gateway.client(Some(&stays.token)).await;
    removeds.subscribe(&[&topic]).await.unwrap();
    stayers.subscribe(&[&topic]).await.unwrap();

    let kick = RemoveMemberRequest {
        community_id: community.id.clone(),
        user_id: removed.id.to_string(),
        ..Default::default()
    };
    let _: RemoveMemberResponse =
        ctx.call("CommunityModerationService", "RemoveMember", Some(&owner), &kick).await.unwrap();
    assert_eq!(removeds.unsubscribed(&topic, PROMPTLY).await.as_deref(), Some("TOPIC_FORBIDDEN"));

    let like = SetReactionRequest {
        subject: subject.into(),
        reaction: Reaction { kind: ReactionKind::REACTION_KIND_LIKE.into(), ..Default::default() }.into(),
        ..Default::default()
    };
    let _: SetReactionResponse =
        ctx.app.call("tokuly.engagement.v1.ReactionService/SetReaction", Some(&stays), &like).await.unwrap();
    let heard = stayers.next_event_on::<EngagementEvent>(&topic, PROMPTLY).await.and_then(|event| event.event);
    assert!(matches!(heard, Some(EngagementPush::CountersChanged(_) | EngagementPush::ReactionAdded(_))), "{heard:?}");
    assert!(removeds.hears_nothing_on(&topic, Duration::from_millis(400)).await);
    assert_eq!(removeds.subscribe(&[&topic]).await, Err("TOPIC_FORBIDDEN".into()));
}
