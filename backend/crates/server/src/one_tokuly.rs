//! One Tokuly for every age: between two people nothing depends on how old
//! either of them is. Every call by which one person finds, contacts or
//! gathers with another is made by pairs of every age, and each pair is told
//! exactly what a pair of thirty-year-olds with the same settings and the same
//! relationship is told.
use std::{
    sync::{LazyLock, atomic::AtomicU32},
    time::{Duration, Instant},
};

use futures::StreamExt as _;
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::testing::every_domain;

/// `None`: the account never gave a birthdate.
type Age = Option<i32>;

const AGES: [Age; 7] = [None, Some(13), Some(15), Some(16), Some(17), Some(18), Some(30)];

#[derive(Debug, Clone, Copy)]
enum Tie {
    Stranger,
    FriendOfFriend,
    Friend,
}

/// How the other person stands to the caller, and whom they let contact them.
/// With everyone let in, every age meets every age; with less, each meets the
/// thirty-year-olds, from both sides.
const CASES: [(Tie, &str); 4] = [
    (Tie::Stranger, "AUDIENCE_EVERYONE"),
    (Tie::Stranger, "AUDIENCE_FRIENDS_OF_FRIENDS"),
    (Tie::FriendOfFriend, "AUDIENCE_FRIENDS_OF_FRIENDS"),
    (Tie::Friend, "AUDIENCE_EVERYONE"),
];

/// Pairs walk at the same time, each at a spot of their own.
static SPOTS: AtomicU32 = AtomicU32::new(0);

/// Where this run's spots begin. Runs on one machine share a Valkey, which keeps the shakes of the runs before until a
/// pass clears them away, and a bump looks at the twelve nearest: on spots every run used they were in the way.
static CORNER: LazyLock<(f64, f64)> = LazyLock::new(|| {
    let random = Uuid::new_v4().as_u128();
    let part = |bits: u128| (bits & 0xffff_ffff) as f64 / f64::from(u32::MAX);
    (10.0 + 30.0 * part(random), 60.0 + 80.0 * part(random >> 96))
});

async fn call(app: &TestApp, user: &TestUser, path: &str, request: Value) -> Value {
    let answer = app.call(&format!("tokuly.{path}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{path}: {error}"))
}

async fn befriend(app: &TestApp, a: &TestUser, b: &TestUser) {
    for (from, to) in [(a, b), (b, a)] {
        call(app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
}

/// An account of this age that lets everyone in, under a name nobody else has:
/// a search finds the one it looks for.
async fn person(app: &TestApp, age: Age, school: &str) -> TestUser {
    let user = app.user(&tokuly_core::ids::random_base62(12)).await;
    app.aged(&user, age).await;
    sqlx::query("UPDATE users SET school_name = $2, display_name = 'だれか' WHERE id = $1")
        .bind(user.id)
        .bind(school)
        .execute(&app.core.db)
        .await
        .unwrap();
    lets_in(app, &user, "AUDIENCE_EVERYONE").await;
    let rules = call(app, &user, "notes.v1.NoteService/GetNoteRules", json!({})).await;
    let agree = json!({ "version": rules["version"] });
    call(app, &user, "notes.v1.NoteService/AgreeToNoteRules", agree).await;
    user
}

async fn lets_in(app: &TestApp, user: &TestUser, audience: &str) {
    let mut privacy = json!({ "nearbyDiscoverable": true });
    for setting in ["friendRequestsFrom", "directMessagesFrom", "callsFrom", "discoverableTo", "followsFrom"] {
        privacy[setting] = json!(audience);
    }
    // These two have two choices only.
    let everyone = audience == "AUDIENCE_EVERYONE";
    privacy["groupJoinsFrom"] = json!(if everyone { audience } else { "AUDIENCE_FRIENDS_OF_FRIENDS" });
    privacy["disappearingMessagesFrom"] = json!(if everyone { audience } else { "AUDIENCE_NOBODY" });
    call(app, user, "identity.v1.AccountService/UpdateSettings", json!({ "privacyChange": privacy })).await;
}

struct Pair<'a> {
    app: &'a TestApp,
    viewer: TestUser,
    other: TestUser,
    between: TestUser,
    told: Vec<String>,
}

impl Pair<'_> {
    /// What the viewer is told, word for word but for names, IDs and times.
    async fn asks(&mut self, path: &str, request: Value) -> &str {
        let names = [&*self.other.handle, &*self.viewer.handle, &*self.between.handle];
        let told = self.app.told(&format!("tokuly.{path}"), Some(&self.viewer), &request, &names).await;
        self.told.push(told);
        self.told.last().unwrap()
    }

    /// Nearby discovery and a bump, both standing at one spot.
    async fn meets(&mut self) {
        let spot = SPOTS.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let (lat, lng) = *CORNER;
        let position = json!({ "lat": lat + f64::from(spot % 100) * 0.05, "lng": lng + f64::from(spot / 100) * 0.05 });
        for user in [&self.viewer, &self.other] {
            // Their own choice; what an account starts with goes by its age.
            let precise = json!({ "mode": "GHOST_MODE_PRECISE" });
            call(self.app, user, "geo.v1.LocationService/SetGhostMode", precise).await;
            let sample =
                json!({ "position": position, "accuracyMeters": 8.0, "recordedAt": chrono::Utc::now().to_rfc3339() });
            call(self.app, user, "geo.v1.LocationService/ReportLocations", json!({ "samples": [sample] })).await;
        }
        let here = json!({ "location": position, "accuracyMeters": 5.0 });
        let stream = async |user: &TestUser, take: usize, seconds: u64| -> Vec<Value> {
            let nearby = "tokuly.social.v1.FriendService/DiscoverNearby";
            self.app.stream(nearby, Some(user), &here, take, Duration::from_secs(seconds)).await.unwrap()
        };
        let look = async {
            tokio::time::sleep(Duration::from_millis(700)).await;
            stream(&self.viewer, 1, 5).await
        };
        let (_, seen) = tokio::join!(stream(&self.other, 100, 2), look);
        let users = seen[0]["users"].as_array().cloned().unwrap_or_default();
        let found: Vec<_> = users.iter().map(|user| (&user["distanceMeters"], &user["relationship"])).collect();
        self.told.push(format!("nearby {found:?}"));

        let bump = "social.v1.InteractionService/Bump";
        let mut shakes = 0;
        let bumped = loop {
            let shaken = Instant::now();
            let shake = json!({
                "location": position, "accuracyMeters": 5.0, "intensity": 3.0, "shakenAt": chrono::Utc::now().to_rfc3339(),
            });
            call(self.app, &self.other, bump, shake.clone()).await;
            let bumped = call(self.app, &self.viewer, bump, shake).await["bumps"].as_array().map_or(0, Vec::len);
            // Two shakes meet within seconds. On a machine so busy that the second took longer to arrive, that nothing
            // came of them says nothing about the two people: they shake again.
            shakes += 1;
            if bumped > 0 || shaken.elapsed() < Duration::from_secs(4) {
                break bumped;
            }
            assert!(shakes < 10, "no two shakes arrived within four seconds");
        };
        self.told.push(format!("bumped {bumped}"));
    }
}

/// Everything `viewer` is told when they try each way to `other`, and what
/// then reaches `other`.
async fn walk(app: &TestApp, viewer: Age, other: Age, tie: Tie, audience: &str) -> Vec<String> {
    let school = format!("学校 {}", Uuid::now_v7().simple());
    let viewer = person(app, viewer, &school).await;
    let other = person(app, other, &school).await;
    let between = person(app, Some(30), "").await;
    befriend(app, &between, &other).await;
    match tie {
        Tie::Stranger => {}
        Tie::FriendOfFriend => befriend(app, &viewer, &between).await,
        Tie::Friend => befriend(app, &viewer, &other).await,
    }
    let group = call(
        app,
        &between,
        "chat.v1.ConversationService/CreateGroup",
        json!({ "name": "部活", "memberIds": [other.id] }),
    )
    .await;
    let group = &group["conversation"]["id"];
    let invite = json!({ "conversationId": group });
    let invite = call(app, &between, "chat.v1.GroupInviteService/CreateGroupInvite", invite).await;
    let code = invite["invite"]["code"].as_str().unwrap().to_owned();
    call(
        app,
        &other,
        "ask.v1.QuestionBoxService/UpdateSettings",
        json!({ "boxOpen": true, "audience": "ASKER_AUDIENCE_SIGNED_IN", "allowSigned": true }),
    )
    .await;
    lets_in(app, &other, audience).await;

    let (id, handle) = (other.id, other.handle.clone());
    let email = hex::encode(Sha256::digest(format!("{handle}@test.tokuly.localhost")));
    let mut pair = Pair { app, viewer, other, between, told: Vec::new() };

    // Found.
    pair.asks("identity.v1.ProfileService/GetProfile", json!({ "userId": id })).await;
    pair.asks("identity.v1.ProfileService/SearchUsers", json!({ "query": handle })).await;
    pair.asks("social.v1.FriendService/MatchContacts", json!({ "contactHashes": [email] })).await;
    pair.asks("social.v1.FriendService/ListSuggestions", json!({})).await;
    pair.asks("social.v1.FollowService/ListFollowSuggestions", json!({})).await;

    // Written to and called.
    let opened = app
        .call::<_, Value>("tokuly.chat.v1.ConversationService/OpenDirect", Some(&pair.viewer), &json!({ "userId": id }))
        .await;
    match opened {
        Err(error) => pair.told.push(format!("not opened: {} {}", error.status, error.reason)),
        Ok(opened) => {
            let direct = &opened["conversation"]["id"];
            pair.asks(
                "chat.v1.ConversationService/SetDisappearing",
                json!({ "conversationId": direct, "afterSeconds": 86400 }),
            )
            .await;
            let message = json!({ "conversationId": direct, "clientId": Uuid::now_v7(), "text": "やあ" });
            pair.asks("chat.v1.MessageService/SendMessage", message).await;
            // The answer has the keys to a room of its own: only whether it rings is compared.
            let call: Result<Value, _> = app
                .call("tokuly.chat.v1.CallService/StartCall", Some(&pair.viewer), &json!({ "conversationId": direct }))
                .await;
            if let Ok(call) = &call {
                let leave = json!({ "callId": call["call"]["id"] });
                pair.asks("chat.v1.CallService/LeaveCall", leave).await;
            }
            pair.told.push(match call {
                Ok(call) => format!("called: {}", call["call"]["state"]),
                Err(error) => format!("not called: {} {}", error.status, error.reason),
            });
        }
    }
    let text = format!("@{handle} こんにちは");
    let note = json!({ "text": text, "visibility": "VISIBILITY_FRIENDS" });
    pair.asks("notes.v1.NoteService/CreateNote", note).await;
    let note = json!({ "text": "そっと", "visibility": "VISIBILITY_PRIVATE", "directUserIds": [id] });
    pair.asks("notes.v1.NoteService/CreateNote", note).await;
    // Under something both can see, whatever their ages let them post themselves.
    let note = json!({ "text": "みんな見て！", "visibility": "VISIBILITY_PUBLIC" });
    let public = call(app, &pair.between, "notes.v1.NoteService/CreateNote", note).await;
    let public = public["note"]["id"].clone();
    // (For followers: whether it may be for everyone is a matter of the author's age alone.)
    let reply = json!({ "text": text, "replyToId": public, "visibility": "VISIBILITY_FOLLOWERS" });
    pair.asks("notes.v1.NoteService/CreateNote", reply).await;
    let subject = json!({ "type": "SUBJECT_TYPE_NOTE", "id": public });
    pair.asks("engagement.v1.CommentService/CreateComment", json!({ "subject": subject, "text": text })).await;

    // Asked.
    pair.asks("ask.v1.QuestionBoxService/GetBox", json!({ "user": handle })).await;
    for signed in [false, true] {
        let question = json!({ "user": handle, "text": "すきなものは？", "signed": signed });
        pair.asks("ask.v1.QuestionBoxService/AskQuestion", question).await;
    }

    // Gathered with.
    pair.asks("chat.v1.GroupInviteService/PreviewGroupInvite", json!({ "code": code })).await;
    pair.asks("chat.v1.GroupInviteService/JoinGroupByInvite", json!({ "code": code })).await;

    // Followed and befriended, met, and then what is said of the two.
    pair.asks("social.v1.FollowService/Follow", json!({ "userId": id })).await;
    pair.asks("social.v1.FriendService/SendFriendRequest", json!({ "userId": id })).await;
    pair.meets().await;
    pair.asks("identity.v1.ProfileService/GetProfile", json!({ "userId": id })).await;

    let mut reached: Vec<String> = sqlx::query_scalar(
        "SELECT topic || ' ' || coalesce(data->>'kind', '') FROM outbox
         WHERE actor_id = $1 AND strpos(data::text, $2) > 0",
    )
    .bind(pair.viewer.id)
    .bind(id.to_string())
    .fetch_all(&app.core.db)
    .await
    .unwrap();
    reached.sort();
    pair.told.push(format!("{reached:#?}"));
    for told in &mut pair.told {
        *told = told.replace(&code, "<code>").replace(&school, "<school>").replace(&email, "<email>");
        // The version of what a person has read is the time in microseconds, that of an account starts anywhere.
        let mut parts = told.split("\"version\":\"");
        let first = parts.next().unwrap_or_default().to_owned();
        *told = parts.fold(first, |before, after| before + after.trim_start_matches(|c: char| c.is_ascii_digit()));
    }
    pair.told
}

#[tokio::test]
async fn between_two_people_nothing_depends_on_an_age() {
    let (app, _domains) = every_domain().await;
    for (tie, audience) in CASES {
        let of_adults = walk(&app, Some(30), Some(30), tie, audience).await;
        let pairs = AGES.iter().flat_map(|viewer| AGES.iter().map(move |other| (*viewer, *other)));
        let adult = Some(30);
        let pairs =
            pairs.filter(|(viewer, other)| audience == "AUDIENCE_EVERYONE" || *viewer == adult || *other == adult);
        let walks = pairs.map(|(viewer, other)| {
            let app = &app;
            async move { (viewer, other, walk(app, viewer, other, tie, audience).await) }
        });
        let mut walks = futures::stream::iter(walks).buffer_unordered(24);
        let mut differ = Vec::new();
        while let Some((viewer, other, told)) = walks.next().await {
            assert_eq!(told.len(), of_adults.len(), "{viewer:?} to {other:?}, {tie:?}, {audience}");
            let pairs = told.iter().zip(&of_adults).filter(|(told, expected)| told != expected);
            differ.extend(pairs.map(|(told, expected)| {
                format!("{viewer:?} to {other:?}, {tie:?}, {audience}:\n{told}\ninstead of\n{expected}")
            }));
        }
        assert!(differ.is_empty(), "{} differences\n{}", differ.len(), differ.join("\n\n"));
        // The walk went somewhere: what the setting allows is allowed.
        let friend_requests = of_adults.iter().find(|told| told.contains("SendFriendRequest")).unwrap();
        let refused = matches!((tie, audience), (Tie::Stranger, "AUDIENCE_FRIENDS_OF_FRIENDS"));
        assert_eq!(friend_requests.contains("FRIEND_REQUESTS_RESTRICTED"), refused, "{friend_requests}");
    }
}
