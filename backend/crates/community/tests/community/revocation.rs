//! Removal from a community that is not public ends the subscription to its
//! topic at once (issue #51), on a running gateway.
use crate::common;

use std::time::Duration;

use common::*;
use pb::{CommunityEvent, RemoveMemberRequest, RemoveMemberResponse};
use tokuly_community::{JOB_SWEEP, SweepJob};
use tokuly_core::jobs::JobOptions;
use tokuly_realtime::testing::TestGateway;

const PROMPTLY: Duration = Duration::from_secs(1);

#[tokio::test]
async fn a_removed_member_stops_hearing_the_community() {
    let ctx = start().await;
    let gateway = TestGateway::start(&ctx.app.core).await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.restricted(&owner).await;
    let removed = ctx.member(&owner, &community, "Removed").await;
    let stays = ctx.member(&owner, &community, "Stays").await;
    let topic = format!("community:{}", community.id);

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

    // A new thread is announced to the members only.
    let general = ctx.general(&owner, &community).await;
    ctx.thread(&owner, &general, "退出後のスレ", "本文").await;
    assert!(stayers.next_event_on::<CommunityEvent>(&topic, PROMPTLY).await.is_some());
    assert!(removeds.hears_nothing_on(&topic, Duration::from_millis(400)).await);
    assert_eq!(removeds.subscribe(&[&topic]).await, Err("TOPIC_FORBIDDEN".into()));
}

#[tokio::test]
async fn a_community_that_stops_being_public_lets_outsiders_go() {
    let ctx = start().await;
    let gateway = TestGateway::start(&ctx.app.core).await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let member = ctx.member(&owner, &community, "Member").await;
    let topic = format!("community:{}", community.id);
    let mut guest = gateway.client(None).await;
    let mut members = gateway.client(Some(&member.token)).await;
    guest.subscribe(&[&topic]).await.unwrap();
    members.subscribe(&[&topic]).await.unwrap();

    let narrow = pb::UpdateCommunityRequest {
        community_id: community.id.clone(),
        visibility: Some(pb::CommunityVisibility::COMMUNITY_VISIBILITY_RESTRICTED.into()),
        ..Default::default()
    };
    let _: pb::UpdateCommunityResponse =
        ctx.call("CommunityService", "UpdateCommunity", Some(&owner), &narrow).await.unwrap();
    assert_eq!(guest.unsubscribed(&topic, PROMPTLY).await.as_deref(), Some("TOPIC_FORBIDDEN"));
    assert!(members.unsubscribed(&topic, Duration::from_millis(400)).await.is_none(), "members stay");
}

#[tokio::test]
async fn a_closed_community_lets_everyone_go() {
    let ctx = start().await;
    let gateway = TestGateway::start(&ctx.app.core).await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let topic = format!("community:{}", community.id);
    let mut guest = gateway.client(None).await;
    guest.subscribe(&[&topic]).await.unwrap();
    let delete = pb::DeleteCommunityRequest { community_id: community.id.clone(), ..Default::default() };
    let _: pb::DeleteCommunityResponse =
        ctx.call("CommunityService", "DeleteCommunity", Some(&owner), &delete).await.unwrap();
    assert_eq!(guest.unsubscribed(&topic, PROMPTLY).await.as_deref(), Some("TOPIC_CLOSED"));
}

#[tokio::test]
async fn a_community_hidden_by_its_new_owners_age_lets_outsiders_and_search_go() {
    let ctx = start().await;
    let gateway = TestGateway::start(&ctx.app.core).await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let young = ctx.member(&owner, &community, "Young").await;
    sqlx::query("UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1")
        .bind(young.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&owner, &general, "みんなのスレ", "本文").await;
    assert!(!ctx.search_changes("thread", &thread.id).await.last().unwrap()["doc"].is_null());
    let topic = format!("community:{}", community.id);
    let mut guest = gateway.client(None).await;
    guest.subscribe(&[&topic]).await.unwrap();

    // The owner's account is deleted; the member who inherits is under 16.
    ctx.deliver("identity.user.deleted", Some(owner.id), serde_json::json!({ "user_id": owner.id })).await;
    assert_eq!(guest.unsubscribed(&topic, PROMPTLY).await.as_deref(), Some("TOPIC_FORBIDDEN"));

    // The sweep that takes its threads out of search was queued.
    let (core, worker) = (ctx.app.core.clone(), ctx.community.clone());
    let sweeps = tokio::spawn(async move {
        let run = move |job: SweepJob| {
            let worker = worker.clone();
            async move { worker.run_sweep(job).await }
        };
        core.jobs.run(JOB_SWEEP, JobOptions::default(), core.shutdown.clone(), run).await;
    });
    let mut unlisted = false;
    for _ in 0..50 {
        unlisted = ctx.search_changes("thread", &thread.id).await.last().unwrap()["doc"].is_null();
        if unlisted {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    sweeps.abort();
    assert!(unlisted, "threads of a hidden community are not found");
}
