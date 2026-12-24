//! Whether one person may message and call another, as it stands beside them
//! before anyone tries: held against what `OpenDirect` and `StartCall` then do,
//! and compared between the reasons nobody may learn about.
use crate::common;

use common::*;
use tokuly_proto::{
    chat::*,
    common::PersonReach,
    identity::{
        Audience, ChangeBirthdateRequest, ChangeBirthdateResponse, GetProfileRequest, GetProfileResponse,
        SearchUsersRequest, SearchUsersResponse, get_profile_request::By,
    },
    social::{ListFriendsRequest, ListFriendsResponse},
};
use tokuly_social::reachable::ReachAnswers;
use tokuly_testkit::TestUser;

const NOTHING: (bool, bool) = (false, false);

fn told(reach: &PersonReach) -> (bool, bool) {
    (reach.messages, reach.calls)
}

/// What the profile of `other` tells `viewer`; `None` when they do not see it.
async fn on_profile(ctx: &Ctx, viewer: &TestUser, other: &TestUser) -> Option<(bool, bool)> {
    let request = GetProfileRequest { by: Some(By::UserId(other.id.to_string())), ..Default::default() };
    let response: GetProfileResponse =
        ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", Some(viewer), &request).await.ok()?;
    Some(told(response.profile.as_option()?.reach.as_option().expect("a signed-in viewer is told")))
}

async fn among_friends(ctx: &Ctx, viewer: &TestUser) -> Vec<(String, (bool, bool))> {
    let response: ListFriendsResponse = ctx
        .app
        .call("tokuly.social.v1.FriendService/ListFriends", Some(viewer), &ListFriendsRequest::default())
        .await
        .expect("friends");
    response.friends.iter().map(|friend| (friend.user.id.clone(), told(&friend.reach))).collect()
}

/// What the chat domain answers for a person the viewer may not be shown.
async fn asked(ctx: &Ctx, viewer: &TestUser, other: &TestUser) -> (bool, bool) {
    told(&ctx.chat.reach_of(viewer.id, &[other.id]).await.unwrap().remove(&other.id).unwrap_or_default())
}

/// Really tries: opening the conversation, writing in it and calling in it.
async fn tried(ctx: &Ctx, viewer: &TestUser, other: &TestUser) -> (bool, bool) {
    let open = OpenDirectRequest { user_id: other.id.to_string(), ..Default::default() };
    let Ok(opened) = ctx.call::<_, OpenDirectResponse>("Conversation", "OpenDirect", viewer, &open).await else {
        return NOTHING;
    };
    let conversation = opened.conversation.as_option().unwrap();
    let message = SendMessageRequest {
        conversation_id: conversation.id.clone(),
        client_id: client_id(),
        text: "やあ".into(),
        ..Default::default()
    };
    let written = ctx.send(viewer, &message).await.is_ok();
    let start = StartCallRequest { conversation_id: conversation.id.clone(), ..Default::default() };
    let Ok(call) = ctx.call::<_, StartCallResponse>("Call", "StartCall", viewer, &start).await else {
        return (written, false);
    };
    let leave = LeaveCallRequest { call_id: call.call.id.clone(), ..Default::default() };
    let _: LeaveCallResponse = ctx.call("Call", "LeaveCall", viewer, &leave).await.expect("leave");
    (written, true)
}

async fn takes(ctx: &Ctx, user: &TestUser, messages: Audience, calls: Audience) {
    ctx.set_privacy(user, |privacy| {
        privacy.direct_messages_from = Some(messages.into());
        privacy.calls_from = Some(calls.into());
    })
    .await;
}

#[tokio::test]
async fn what_is_told_is_what_happens() {
    use Audience::{AUDIENCE_EVERYONE as EVERYONE, AUDIENCE_FRIENDS as FRIENDS, AUDIENCE_NOBODY as NOBODY};
    let ctx = start_with(livekit_config()).await;
    let me = ctx.app.user("me").await;
    for (friends, messages, calls, expected) in [
        (true, FRIENDS, FRIENDS, (true, true)),
        (true, FRIENDS, NOBODY, (true, false)),
        // The call needs a conversation, and there is none to open.
        (true, NOBODY, FRIENDS, NOTHING),
        (false, FRIENDS, FRIENDS, NOTHING),
        // A stranger's conversation is a request, and nobody is called before it is answered.
        (false, EVERYONE, EVERYONE, (true, false)),
    ] {
        let other = ctx.app.user("other").await;
        if friends {
            ctx.befriend(&me, &other).await;
        }
        takes(&ctx, &other, messages, calls).await;
        let case = format!("friends {friends}, messages {messages:?}, calls {calls:?}");
        assert_eq!(on_profile(&ctx, &me, &other).await, Some(expected), "{case}");
        if friends {
            let listed = among_friends(&ctx, &me).await;
            assert!(listed.contains(&(other.id.to_string(), expected)), "{case}: {listed:?}");
        }
        assert_eq!(tried(&ctx, &me, &other).await, expected, "{case}");
        // And the same once the attempt left a conversation behind.
        assert_eq!(on_profile(&ctx, &me, &other).await, Some(expected), "{case}, afterwards");
    }
    assert_eq!(asked(&ctx, &me, &me).await, NOTHING);
}

#[tokio::test]
async fn an_open_conversation_stays_open() {
    let ctx = start_with(livekit_config()).await;
    let (me, other) = (ctx.app.user("me").await, ctx.app.user("other").await);
    ctx.open_to_everyone(&me).await;
    ctx.open_to_everyone(&other).await;
    let conversation = ctx.direct(&me, &other).await;
    ctx.text(&me, &conversation.id, "はじめまして").await;
    // Waiting for an answer, neither calls; the header says the same as the profile.
    for (viewer, person) in [(&me, &other), (&other, &me)] {
        assert_eq!(on_profile(&ctx, viewer, person).await, Some((true, false)));
        let shown = ctx.conversation(viewer, &conversation.id).await;
        assert_eq!(told(&shown.conversation.viewer.reach), (true, false));
    }
    let accept =
        RespondToRequestRequest { conversation_id: conversation.id.clone(), accept: true, ..Default::default() };
    let _: serde_json::Value = ctx.call("Conversation", "RespondToRequest", &other, &accept).await.unwrap();
    assert_eq!(on_profile(&ctx, &me, &other).await, Some((true, true)));
    // The setting closes later: what was open goes on, calls do not.
    takes(&ctx, &other, Audience::AUDIENCE_NOBODY, Audience::AUDIENCE_NOBODY).await;
    assert_eq!(on_profile(&ctx, &me, &other).await, Some((true, false)));
    assert_eq!(tried(&ctx, &me, &other).await, (true, false));
    let listed = ctx.list(&me, ConversationFilter::CONVERSATION_FILTER_INBOX).await;
    assert_eq!(told(&listed.conversations[0].viewer.reach), (true, false));
    // A group has nobody to say it about.
    let friend = ctx.app.user("friend").await;
    ctx.befriend(&me, &friend).await;
    let group = ctx.group(&me, "みんな", &[&friend]).await;
    assert!(group.viewer.reach.is_unset());
}

#[tokio::test]
async fn a_refusal_and_a_block_are_told_alike() {
    let ctx = start_with(livekit_config()).await;
    let me = ctx.app.user("me").await;
    let refuses = ctx.app.user("refuses").await;
    takes(&ctx, &refuses, Audience::AUDIENCE_NOBODY, Audience::AUDIENCE_NOBODY).await;
    let friends_only = ctx.app.user("friends_only").await;
    let blocker = ctx.app.user("blocker").await;
    ctx.open_to_everyone(&blocker).await;
    ctx.block(&blocker, &me).await;
    let mut people = vec![refuses, friends_only];

    let raw = |reach: &PersonReach| serde_json::to_value(reach).unwrap();
    let nothing = raw(&PersonReach::default());
    for person in &people {
        let request = GetProfileRequest { by: Some(By::UserId(person.id.to_string())), ..Default::default() };
        let shown: GetProfileResponse =
            ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", Some(&me), &request).await.unwrap();
        assert_eq!(raw(&shown.profile.reach), nothing);
        assert_eq!(tried(&ctx, &me, person).await, NOTHING);
        let open = OpenDirectRequest { user_id: person.id.to_string(), ..Default::default() };
        assert_eq!(ctx.reason("Conversation", "OpenDirect", &me, &open).await, "DM_NOT_ALLOWED");
    }
    // Who blocked them is not shown at all, and where another domain asks anyway the answer is the same.
    assert_eq!(on_profile(&ctx, &me, &blocker).await, None);
    people.push(blocker);
    let ids: Vec<_> = people.iter().map(|person| person.id).collect();
    let answers = ctx.chat.reach_of(me.id, &ids).await.unwrap();
    for id in &ids {
        assert_eq!(raw(&answers.get(id).cloned().unwrap_or_default()), nothing);
    }

    // What is in the search is told the same way.
    let search = SearchUsersRequest { query: people[0].handle.clone(), ..Default::default() };
    let found: SearchUsersResponse =
        ctx.app.call("tokuly.identity.v1.ProfileService/SearchUsers", Some(&me), &search).await.unwrap();
    let hit = found.results.iter().find(|hit| hit.user.id == people[0].id.to_string()).expect("found");
    assert_eq!(raw(&hit.reach), nothing);
}

#[tokio::test]
async fn a_conversation_kept_from_before_stays_open_without_calls() {
    let ctx = start_with(livekit_config()).await;
    let me = ctx.app.user("me").await;
    let refuses = ctx.app.user("refuses").await;
    takes(&ctx, &refuses, Audience::AUDIENCE_NOBODY, Audience::AUDIENCE_NOBODY).await;
    ctx.chat.open_direct(me.id, refuses.id).await.unwrap();
    assert_eq!(on_profile(&ctx, &me, &refuses).await, Some((true, false)));
    assert_eq!(tried(&ctx, &me, &refuses).await, (true, false));
}

#[tokio::test]
async fn without_a_call_server_nobody_is_offered_a_call() {
    let ctx = start().await;
    let (me, friend) = ctx.friends("me", "friend").await;
    assert_eq!(on_profile(&ctx, &me, &friend).await, Some((true, false)));
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Tie {
    Stranger,
    FriendOfFriend,
    Friend,
}

/// One pair who never talked: what the viewer is told, and what then happens.
async fn holds(ctx: &Ctx, tie: Tie, audience: Audience) {
    let (viewer, other) = (ctx.app.user("viewer").await, ctx.app.user("other").await);
    match tie {
        Tie::Stranger => {}
        Tie::Friend => ctx.befriend(&viewer, &other).await,
        Tie::FriendOfFriend => {
            let between = ctx.app.user("between").await;
            ctx.befriend(&viewer, &between).await;
            ctx.befriend(&between, &other).await;
        }
    }
    takes(ctx, &other, audience, audience).await;

    let messages = match audience {
        Audience::AUDIENCE_EVERYONE => true,
        Audience::AUDIENCE_FRIENDS_OF_FRIENDS => tie != Tie::Stranger,
        Audience::AUDIENCE_NOBODY => false,
        _ => tie == Tie::Friend,
    };
    // Anyone but a friend sends a request first, and is called after the answer.
    let expected = (messages, messages && tie == Tie::Friend);
    let case = format!("{tie:?}, {audience:?}");
    assert_eq!(on_profile(ctx, &viewer, &other).await, Some(expected), "told: {case}");
    assert_eq!(tried(ctx, &viewer, &other).await, expected, "tried: {case}");
    assert_eq!(on_profile(ctx, &viewer, &other).await, Some(expected), "told afterwards: {case}");
}

#[tokio::test]
async fn every_tie_and_setting_is_told_as_it_happens() {
    let ctx = start_with(livekit_config()).await;
    let audiences = [
        Audience::AUDIENCE_EVERYONE,
        Audience::AUDIENCE_FRIENDS_OF_FRIENDS,
        Audience::AUDIENCE_FRIENDS,
        Audience::AUDIENCE_NOBODY,
    ];
    for tie in [Tie::Stranger, Tie::FriendOfFriend, Tie::Friend] {
        futures::future::join_all(audiences.map(|audience| holds(&ctx, tie, audience))).await;
    }
}

#[tokio::test]
async fn a_block_and_a_closed_account_are_told_as_they_happen() {
    let ctx = start_with(livekit_config()).await;
    for talked in [false, true] {
        let me = ctx.app.user("me").await;
        let mut people = Vec::new();
        for _ in 0..3 {
            let other = ctx.app.user("other").await;
            ctx.befriend(&me, &other).await;
            ctx.open_to_everyone(&other).await;
            if talked {
                ctx.direct(&me, &other).await;
            }
            assert_eq!(asked(&ctx, &me, &other).await, (true, true));
            people.push(other);
        }
        let [blocks_me, blocked_by_me, suspended] = &people[..] else { unreachable!() };
        ctx.block(blocks_me, &me).await;
        ctx.block(&me, blocked_by_me).await;
        ctx.app.identity.set_banned(suspended.id, Some("test")).await.unwrap();
        for (other, expected) in [
            (blocks_me, NOTHING),
            (blocked_by_me, NOTHING),
            // What was open stays open and nobody is told of the suspension: it reads as somebody
            // who takes no calls.
            (suspended, (talked, false)),
        ] {
            assert_eq!(asked(&ctx, &me, other).await, expected, "talked {talked}");
            assert_eq!(on_profile(&ctx, &me, other).await, None);
            assert_eq!(tried(&ctx, &me, other).await, expected, "talked {talked}");
        }
        // In the friend list the suspended one still stands.
        assert_eq!(among_friends(&ctx, &me).await, [(suspended.id.to_string(), (talked, false))]);
    }
}

#[tokio::test]
async fn a_declined_request_is_told_like_one_that_waits() {
    let ctx = start_with(livekit_config()).await;
    let me = ctx.app.user("me").await;
    let (waits, declines) = (ctx.app.user("waits").await, ctx.app.user("declines").await);
    for other in [&waits, &declines] {
        ctx.open_to_everyone(other).await;
        let conversation = ctx.direct(&me, other).await;
        ctx.text(&me, &conversation.id, "はじめまして").await;
        if other.id == declines.id {
            let decline = RespondToRequestRequest { conversation_id: conversation.id, ..Default::default() };
            let _: serde_json::Value = ctx.call("Conversation", "RespondToRequest", other, &decline).await.unwrap();
        }
        assert_eq!(on_profile(&ctx, &me, other).await, Some((true, false)));
        assert_eq!(tried(&ctx, &me, other).await, (true, false));
    }
}

#[tokio::test]
async fn nobody_signed_in_is_told_nothing() {
    let ctx = start().await;
    let person = ctx.app.user("person").await;
    let request = GetProfileRequest { by: Some(By::UserId(person.id.to_string())), ..Default::default() };
    let shown: GetProfileResponse =
        ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", None, &request).await.unwrap();
    assert!(shown.profile.reach.is_unset());
    let search = SearchUsersRequest { query: person.handle.clone(), ..Default::default() };
    let found: SearchUsersResponse =
        ctx.app.call("tokuly.identity.v1.ProfileService/SearchUsers", None, &search).await.unwrap();
    assert!(found.results.iter().any(|hit| hit.user.id == person.id.to_string()));
    assert!(found.results.iter().all(|hit| hit.reach.is_unset()));
}

/// An adult who asks to be a minor keeps every message request that waits, before and after the answer, and new ones
/// arrive as before.
#[tokio::test]
async fn message_requests_stay_when_a_birthdate_changes() {
    let ctx = start().await;
    for accept in [false, true] {
        let [user, adult, minor, talks, newcomer] =
            futures::future::join_all(["user", "adult", "minor", "talks", "newcomer"].map(|n| ctx.app.user(n)))
                .await
                .try_into()
                .ok()
                .unwrap();
        ctx.correct_age(&minor, 16).await;
        ctx.open_to_everyone(&user).await;
        for from in [&adult, &minor, &talks] {
            let conversation = ctx.direct(from, &user).await;
            ctx.text(from, &conversation.id, "こんにちは").await;
            if from.id == talks.id {
                let accept = RespondToRequestRequest {
                    conversation_id: conversation.id.clone(),
                    accept: true,
                    ..Default::default()
                };
                let _: serde_json::Value = ctx.call("Conversation", "RespondToRequest", &user, &accept).await.unwrap();
            }
        }
        let listed = async |filter| {
            let list = ctx.list(&user, filter).await;
            list.conversations.into_iter().map(|conversation| conversation.id).collect::<Vec<_>>()
        };
        let all = async || {
            (
                listed(ConversationFilter::CONVERSATION_FILTER_REQUESTS).await,
                listed(ConversationFilter::CONVERSATION_FILTER_INBOX).await,
            )
        };
        let hear = async || {
            for _ in 0..2 {
                for told in ctx.app.events_by("identity.user.", user.id).await {
                    ctx.chat.handle_event(&told).await.unwrap();
                }
            }
        };
        let before = all().await;
        assert_eq!((before.0.len(), before.1.len()), (2, 1));

        let birthdate = (chrono::Utc::now().date_naive() - chrono::Months::new(12 * 15 + 1)).to_string();
        let change = ChangeBirthdateRequest { birthdate, reason: "まちがえた".into(), ..Default::default() };
        let _: ChangeBirthdateResponse =
            ctx.app.call("tokuly.identity.v1.AccountService/ChangeBirthdate", Some(&user), &change).await.unwrap();
        hear().await;
        assert_eq!(all().await, before, "on the request");
        assert_eq!(tried(&ctx, &newcomer, &user).await, (true, false), "somebody new");
        let before = all().await;
        assert_eq!((before.0.len(), before.1.len()), (3, 1));

        let request: uuid::Uuid =
            sqlx::query_scalar("SELECT id FROM birthdate_changes WHERE user_id = $1 AND state = 'waiting'")
                .bind(user.id)
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        let changed = ctx.app.identity.decide_birthdate_on(&mut tx, request, user.id, accept).await.unwrap().unwrap();
        tx.commit().await.unwrap();
        ctx.app.identity.account_changed(changed).await;
        hear().await;
        assert_eq!(all().await, before, "granted: {accept}");
    }
}
