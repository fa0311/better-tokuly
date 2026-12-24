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
async fn an_adult_cannot_tell_a_minor_a_refusal_and_a_block_apart() {
    let ctx = start_with(livekit_config()).await;
    let adult = ctx.app.user("adult").await;
    let mut people = Vec::new();
    for years in [13, 16] {
        // Open to everyone by their own setting: only the age keeps the adult out.
        let minor = ctx.app.user("minor").await;
        ctx.correct_age(&minor, years).await;
        ctx.open_to_everyone(&minor).await;
        people.push(minor);
    }
    let refuses = ctx.app.user("refuses").await;
    takes(&ctx, &refuses, Audience::AUDIENCE_NOBODY, Audience::AUDIENCE_NOBODY).await;
    let friends_only = ctx.app.user("friends_only").await;
    let blocker = ctx.app.user("blocker").await;
    ctx.open_to_everyone(&blocker).await;
    ctx.block(&blocker, &adult).await;
    people.extend([refuses, friends_only]);

    let raw = |reach: &PersonReach| serde_json::to_value(reach).unwrap();
    let nothing = raw(&PersonReach::default());
    for person in &people {
        let request = GetProfileRequest { by: Some(By::UserId(person.id.to_string())), ..Default::default() };
        let shown: GetProfileResponse =
            ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", Some(&adult), &request).await.unwrap();
        assert_eq!(raw(&shown.profile.reach), nothing);
        assert_eq!(tried(&ctx, &adult, person).await, NOTHING);
        let open = OpenDirectRequest { user_id: person.id.to_string(), ..Default::default() };
        assert_eq!(ctx.reason("Conversation", "OpenDirect", &adult, &open).await, "DM_NOT_ALLOWED");
    }
    // Who blocked them is not shown at all, and where another domain asks anyway the answer is the same.
    assert_eq!(on_profile(&ctx, &adult, &blocker).await, None);
    people.push(blocker);
    let ids: Vec<_> = people.iter().map(|person| person.id).collect();
    let answers = ctx.chat.reach_of(adult.id, &ids).await.unwrap();
    for id in &ids {
        assert_eq!(raw(&answers.get(id).cloned().unwrap_or_default()), nothing);
    }

    // Another minor is let in, by the same settings.
    let classmate = ctx.app.user("classmate").await;
    ctx.correct_age(&classmate, 15).await;
    assert_eq!(on_profile(&ctx, &classmate, &people[0]).await, Some((true, false)));

    // What is in the search is told the same way.
    let search = SearchUsersRequest { query: people[2].handle.clone(), ..Default::default() };
    let found: SearchUsersResponse =
        ctx.app.call("tokuly.identity.v1.ProfileService/SearchUsers", Some(&adult), &search).await.unwrap();
    let hit = found.results.iter().find(|hit| hit.user.id == people[2].id.to_string()).expect("found");
    assert_eq!(raw(&hit.reach), nothing);
}

#[tokio::test]
async fn a_conversation_kept_from_before_tells_an_adult_nothing_about_calls() {
    let ctx = start_with(livekit_config()).await;
    let adult = ctx.app.user("adult").await;
    let minor = ctx.app.user("minor").await;
    ctx.open_to_everyone(&minor).await;
    ctx.correct_age(&minor, 15).await;
    let refuses = ctx.app.user("refuses").await;
    takes(&ctx, &refuses, Audience::AUDIENCE_NOBODY, Audience::AUDIENCE_NOBODY).await;
    for person in [&minor, &refuses] {
        ctx.chat.open_direct(adult.id, person.id).await.unwrap();
        assert_eq!(on_profile(&ctx, &adult, person).await, Some((true, false)));
        assert_eq!(tried(&ctx, &adult, person).await, (true, false));
    }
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

/// Years, or `None` for an account that never gave a birthdate.
type Age = Option<u32>;

async fn set_age(ctx: &Ctx, user: &TestUser, age: Age) {
    match age {
        Some(years) => ctx.correct_age(user, years).await,
        None => {
            let clear = sqlx::query("UPDATE users SET birthdate = NULL WHERE id = $1").bind(user.id);
            clear.execute(&ctx.app.core.db).await.unwrap();
        }
    }
}

/// One pair who never talked: what the viewer is told, and what then happens.
async fn holds(ctx: &Ctx, viewer_age: Age, other_age: Age, tie: Tie, audience: Audience) {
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
    set_age(ctx, &viewer, viewer_age).await;
    set_age(ctx, &other, other_age).await;
    takes(ctx, &other, audience, audience).await;

    let minor = |age: Age| age.is_some_and(|years| years < 18);
    let adult = |age: Age| age.is_some_and(|years| years >= 18);
    // Nobody but another minor reaches a minor (or an unknown age) as a stranger.
    let kept_apart = tie == Tie::Stranger && !minor(viewer_age) && !adult(other_age);
    let let_in = match audience {
        Audience::AUDIENCE_EVERYONE => true,
        Audience::AUDIENCE_FRIENDS_OF_FRIENDS => tie != Tie::Stranger,
        Audience::AUDIENCE_NOBODY => false,
        _ => tie == Tie::Friend,
    };
    let messages = let_in && !kept_apart;
    // Anyone but a friend sends a request first, and is called after the answer.
    let expected = (messages, messages && tie == Tie::Friend);
    let case = format!("{viewer_age:?} to {other_age:?}, {tie:?}, {audience:?}");
    assert_eq!(on_profile(ctx, &viewer, &other).await, Some(expected), "told: {case}");
    assert_eq!(tried(ctx, &viewer, &other).await, expected, "tried: {case}");
    assert_eq!(on_profile(ctx, &viewer, &other).await, Some(expected), "told afterwards: {case}");
}

#[tokio::test]
async fn every_age_tie_and_setting_is_told_as_it_happens() {
    let ctx = start_with(livekit_config()).await;
    let ties = [Tie::Stranger, Tie::FriendOfFriend, Tie::Friend];
    let ages = [None, Some(13), Some(16), Some(26)];
    let mut cells = Vec::new();
    for tie in ties {
        for viewer in ages {
            for other in ages {
                cells.push((viewer, other, tie, Audience::AUDIENCE_EVERYONE));
            }
        }
        for audience in [Audience::AUDIENCE_FRIENDS_OF_FRIENDS, Audience::AUDIENCE_FRIENDS, Audience::AUDIENCE_NOBODY] {
            cells.push((Some(26), Some(26), tie, audience));
            cells.push((Some(16), Some(16), tie, audience));
        }
    }
    for some in cells.chunks(6) {
        futures::future::join_all(
            some.iter().map(|(viewer, other, tie, audience)| holds(&ctx, *viewer, *other, *tie, *audience)),
        )
        .await;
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

/// An adult's account that turns out to be a minor's: the message requests of unknown adults end as if declined,
/// which they cannot tell; what was answered goes on.
#[tokio::test]
async fn requests_of_unknown_adults_end_when_a_minor_turns_out_to_be_one() {
    let ctx = start().await;
    let [user, asks, talks] =
        futures::future::join_all(["user", "asks", "talks"].map(|n| ctx.app.user(n))).await.try_into().ok().unwrap();
    ctx.open_to_everyone(&user).await;
    let (asked, talked) = (ctx.direct(&asks, &user).await, ctx.direct(&talks, &user).await);
    for (from, conversation) in [(&asks, &asked), (&talks, &talked)] {
        ctx.text(from, &conversation.id, "こんにちは").await;
    }
    let accept = RespondToRequestRequest { conversation_id: talked.id.clone(), accept: true, ..Default::default() };
    let _: serde_json::Value = ctx.call("Conversation", "RespondToRequest", &user, &accept).await.unwrap();
    let before = ctx.conversation(&asks, &asked.id).await;
    assert_eq!(ctx.list(&user, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations.len(), 1);

    let birthdate = (chrono::Utc::now().date_naive() - chrono::Months::new(12 * 15 + 1)).to_string();
    let change = ChangeBirthdateRequest { birthdate, reason: "まちがえた".into(), ..Default::default() };
    let _: ChangeBirthdateResponse =
        ctx.app.call("tokuly.identity.v1.AccountService/ChangeBirthdate", Some(&user), &change).await.unwrap();
    let told = ctx.app.events_by("identity.user.reach_narrowed", user.id).await.pop().unwrap();
    for _ in 0..2 {
        ctx.chat.handle_event(&told).await.unwrap();
    }

    assert!(ctx.list(&user, ConversationFilter::CONVERSATION_FILTER_REQUESTS).await.conversations.is_empty());
    let kept = ctx.list(&user, ConversationFilter::CONVERSATION_FILTER_INBOX).await;
    assert_eq!(kept.conversations.iter().map(|c| c.id.as_str()).collect::<Vec<_>>(), [talked.id.as_str()]);
    assert_eq!(ctx.conversation(&asks, &asked.id).await, before, "the one who asked sees no difference");
}

/// The other way round: an adult who counted as a minor. The minors they wrote to lose the request as if they had
/// declined it, and the one who asked sees no difference; whom they know, adults and who answered stay.
#[tokio::test]
async fn requests_of_a_minor_found_to_be_an_adult_end_with_the_minors_they_do_not_know() {
    let ctx = start().await;
    let [user, stranger, of_friend, between, adult, talks] = futures::future::join_all(
        ["user", "stranger", "of_friend", "between", "adult", "talks"].map(|n| ctx.app.user(n)),
    )
    .await
    .try_into()
    .ok()
    .unwrap();
    for person in [&stranger, &of_friend, &adult, &talks] {
        ctx.open_to_everyone(person).await;
    }
    for minor in [&user, &stranger, &of_friend, &between, &talks] {
        sqlx::query("UPDATE users SET birthdate = current_date - interval '16 years' WHERE id = $1")
            .bind(minor.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    ctx.befriend(&user, &between).await;
    ctx.befriend(&between, &of_friend).await;
    let mut conversations = Vec::new();
    for to in [&stranger, &of_friend, &adult, &talks] {
        let conversation = ctx.direct(&user, to).await;
        ctx.text(&user, &conversation.id, "こんにちは").await;
        conversations.push(conversation.id);
    }
    let accept =
        RespondToRequestRequest { conversation_id: conversations[3].clone(), accept: true, ..Default::default() };
    let _: serde_json::Value = ctx.call("Conversation", "RespondToRequest", &talks, &accept).await.unwrap();
    let before = ctx.conversation(&user, &conversations[0]).await;

    let birthdate = chrono::Utc::now().date_naive() - chrono::Months::new(12 * 30);
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    ctx.app.identity.correct_birthdate_on(&mut tx, user.id, birthdate, None, "確認した").await.unwrap();
    tx.commit().await.unwrap();
    let told = ctx.app.events_by("identity.user.reach_narrowed", user.id).await.pop().unwrap();
    // (The tests of this binary share an outbox.)
    let about = async || {
        let events = ctx.app.events("").await;
        events.iter().filter(|event| event.data.to_string().contains(&user.id.to_string())).count()
    };
    let events = about().await;
    for _ in 0..2 {
        ctx.chat.handle_event(&told).await.unwrap();
    }
    assert_eq!(about().await, events, "nobody is told");

    for (person, filter, left) in [
        (&stranger, ConversationFilter::CONVERSATION_FILTER_REQUESTS, 0),
        (&stranger, ConversationFilter::CONVERSATION_FILTER_INBOX, 0),
        (&of_friend, ConversationFilter::CONVERSATION_FILTER_REQUESTS, 1),
        (&adult, ConversationFilter::CONVERSATION_FILTER_REQUESTS, 1),
        (&talks, ConversationFilter::CONVERSATION_FILTER_INBOX, 1),
    ] {
        assert_eq!(ctx.list(person, filter).await.conversations.len(), left, "{} {filter:?}", person.handle);
    }
    assert_eq!(ctx.conversation(&user, &conversations[0]).await, before, "the one who asked sees no difference");
}
