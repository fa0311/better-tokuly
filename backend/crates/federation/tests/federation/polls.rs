//! Polls of other servers (`Question`): shown with the counts their server tells, and voted in from here.
//!
//! The documents are written after what Mastodon 5.0.4 and Misskey 2026.12.0 document and build in their source; they
//! were not captured from a running server.
use serde_json::{Value, json};
use tokuly_testkit::TestUser;

use crate::common::*;

const LATER: &str = "2999-01-01T00:00:00Z";

/// A `Question` as Mastodon writes it, with these choices and votes.
fn mastodon(remote: &Remote, name: &str, choices: &[(&str, Value)]) -> Value {
    let mut question = remote.note(name, "<p>どっち？</p>");
    let options: Vec<Value> = choices
        .iter()
        .map(|(name, votes)| {
            json!({ "type": "Note", "name": name, "replies": { "type": "Collection", "totalItems": votes } })
        })
        .collect();
    question["type"] = json!("Question");
    question["oneOf"] = json!(options);
    question["endTime"] = json!(LATER);
    question["votersCount"] = json!(choices.iter().filter_map(|(_, votes)| votes.as_i64()).sum::<i64>());
    question
}

/// The same as Misskey writes it: every vote said twice, no `votersCount`.
fn misskey(remote: &Remote, name: &str, choices: &[(&str, i64)]) -> Value {
    let mut question = remote.note(name, "<p>どっち？</p>");
    let options: Vec<Value> = choices
        .iter()
        .map(|(name, votes)| {
            json!({
                "type": "Note",
                "name": name,
                "replies": { "type": "Collection", "totalItems": votes },
                "_misskey_votes": votes,
            })
        })
        .collect();
    question["type"] = json!("Question");
    question["anyOf"] = json!(options);
    question["endTime"] = json!(LATER);
    question
}

async fn send(ctx: &Ctx, remote: &Remote, name: &str, kind: &str, object: &Value) {
    let activity = remote.activity(name, kind, object);
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &activity)).await.status, 202);
}

/// Someone here who follows alice, and alice's server.
async fn reading(ctx: &Ctx) -> (TestUser, Remote) {
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "alice").await;
    (yui, remote)
}

/// The newest note `user` reads.
async fn newest(ctx: &Ctx, user: &TestUser) -> Value {
    ctx.timeline(user).await.remove(0)
}

async fn vote(ctx: &Ctx, user: &TestUser, note: &Value, choices: &[i32]) -> Result<Value, String> {
    ctx.app
        .call::<_, Value>(
            "tokuly.notes.v1.NoteService/VotePoll",
            Some(user),
            &json!({ "noteId": note["id"], "choices": choices, "choicesVersion": note["poll"]["choicesVersion"] }),
        )
        .await
        .map(|answer| answer["poll"].clone())
        .map_err(|e| e.reason)
}

/// The votes of a poll as it is shown.
fn votes(poll: &Value) -> Vec<i64> {
    let count = |choice: &Value| choice["votes"].as_str().map_or(0, |votes| votes.parse().unwrap());
    poll["choices"].as_array().unwrap().iter().map(count).collect()
}

#[tokio::test]
async fn a_mastodon_poll_is_shown_and_its_counts_follow_its_server() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let question = mastodon(&remote, "alice", &[("いぬ :wave:", json!(3)), ("ねこ", json!(4))]);
    send(&ctx, &remote, "alice", "Create", &question).await;

    let note = newest(&ctx, &yui).await;
    let poll = &note["poll"];
    assert_eq!(poll["choices"][0]["text"], "いぬ :wave:");
    assert_eq!(votes(poll), [3, 4]);
    assert_eq!((&poll["voterCount"], &poll["resultsVisible"]), (&json!("7"), &json!(true)));
    assert_eq!(poll["endsAt"], LATER);
    assert!(poll["countedAt"].is_string() && poll["multiple"].is_null() && poll["closed"].is_null(), "{poll}");

    // Newer counts: no edit of the post.
    let counted = mastodon(&remote, "alice", &[("いぬ :wave:", json!(10)), ("ねこ", json!(4))]);
    let with_id = |mut counted: Value| {
        counted["id"] = question["id"].clone();
        counted
    };
    let counted = with_id(counted);
    send(&ctx, &remote, "alice", "Update", &counted).await;
    let note = newest(&ctx, &yui).await;
    assert_eq!(votes(&note["poll"]), [10, 4]);
    assert!(note["editedAt"].is_null(), "{note}");

    // Another server, and another account of the same one, change nothing.
    let mallory = Remote::start().await;
    let forged = with_id(mastodon(&remote, "alice", &[("いぬ :wave:", json!(999)), ("ねこ", json!(4))]));
    let update = mallory.activity("mallory", "Update", &forged);
    assert_eq!(ctx.send(mallory.signed("mallory", "/ap/inbox", &update)).await.status, 400);
    let update = remote.activity("eve", "Update", &forged);
    assert_eq!(ctx.send(remote.signed("eve", "/ap/inbox", &update)).await.status, 400);
    assert_eq!(votes(&newest(&ctx, &yui).await["poll"]), [10, 4]);

    // Over, as Mastodon says it.
    let mut over = counted.clone();
    over["endTime"] = json!("2026-12-01T00:00:00Z");
    over["closed"] = json!("2026-12-01T00:00:00Z");
    send(&ctx, &remote, "alice", "Update", &over).await;
    let note = newest(&ctx, &yui).await;
    assert_eq!(note["poll"]["closed"], true);
    assert_eq!(vote(&ctx, &yui, &note, &[0]).await.unwrap_err(), "POLL_CLOSED");

    // Deleted with its post.
    send(&ctx, &remote, "alice", "Delete", &json!({ "id": question["id"], "type": "Tombstone" })).await;
    assert!(ctx.timeline(&yui).await.is_empty());
}

#[tokio::test]
async fn a_misskey_poll_takes_several_votes_each_sent_to_its_author_alone() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    // Bob, of the same server, follows yui: a follower is told nothing of a vote.
    follower(&ctx, &yui, &remote, "bob").await;
    let question = misskey(&remote, "alice", &[("  あか ", 1), ("あお", 2), ("き", 0)]);
    send(&ctx, &remote, "alice", "Create", &question).await;
    let note = newest(&ctx, &yui).await;
    let poll = &note["poll"];
    assert_eq!((&poll["multiple"], &poll["choices"][0]["text"]), (&json!(true), &json!("あか")));
    assert!(poll["voterCount"].is_null(), "it does not say how many voted: {poll}");

    let before = remote.received().len();
    let voted = vote(&ctx, &yui, &note, &[2, 0]).await.unwrap();
    assert_eq!((votes(&voted), &voted["myChoices"]), (vec![2, 2, 1], &json!([0, 2])));
    assert_eq!(ctx.deliver_all(&yui).await, ["vote", "vote"]);
    let sent = remote.received().split_off(before);
    assert!(sent.iter().all(|sent| sent.path == "/users/alice/inbox"));
    let actor = ctx.actor_url(&yui).await;
    let mut names = Vec::new();
    for sent in &sent {
        let activity = sent.activity();
        let object = &activity["object"];
        assert_eq!((&activity["type"], &object["type"]), (&json!("Create"), &json!("Note")));
        assert_eq!((&activity["actor"], &object["attributedTo"]), (&json!(actor), &json!(actor)));
        assert_eq!(
            (&activity["to"], &object["to"]),
            (&json!([remote.actor("alice")]), &json!([remote.actor("alice")]))
        );
        assert_eq!(object["inReplyTo"], question["id"]);
        assert!(activity["cc"].is_null() && object["cc"].is_null() && object["content"].is_null(), "{activity}");
        assert_ne!(activity["id"], object["id"]);
        names.push(object["name"].as_str().unwrap().to_owned());
    }
    // As its server writes them.
    names.sort();
    assert_eq!(names, ["  あか ", "き"]);

    // Once and for all.
    assert_eq!(vote(&ctx, &yui, &note, &[1]).await.unwrap_err(), "ALREADY_VOTED");
    assert!(ctx.pending(&yui).await.is_empty());
    // What was voted is not kept with the delivery.
    let kept: Vec<Value> =
        sqlx::query_scalar("SELECT activity FROM federation_deliveries WHERE user_id = $1 AND kind = 'vote'")
            .bind(yui.id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(kept.iter().all(|activity| activity["object"].is_null()), "{kept:?}");

    // The next counts have it: it is not added a second time.
    let mut counted = misskey(&remote, "alice", &[("  あか ", 2), ("あお", 5), ("き", 1)]);
    counted["id"] = question["id"].clone();
    send(&ctx, &remote, "alice", "Update", &counted).await;
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["myChoices"]), (vec![2, 5, 1], &json!([0, 2])));

    // Other choices: Mastodon forgets the votes then, and so is this one.
    counted["anyOf"][1]["name"] = json!("みどり");
    counted["updated"] = json!("2026-12-01T00:00:00Z");
    send(&ctx, &remote, "alice", "Update", &counted).await;
    let note = newest(&ctx, &yui).await;
    assert!(note["poll"]["myChoices"].is_null());
    assert_eq!(note["editedAt"], "2026-12-01T00:00:00Z", "it asks something else: an edit, whatever its text says");
    vote(&ctx, &yui, &note, &[1]).await.unwrap();
}

#[tokio::test]
async fn a_vote_is_refused_with_its_reason() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(0)), ("b", json!(0))])).await;
    let note = newest(&ctx, &yui).await;
    for wrong in [&[][..], &[2], &[-1], &[0, 1]] {
        assert_eq!(vote(&ctx, &yui, &note, wrong).await.unwrap_err(), "INVALID_CHOICE", "{wrong:?}");
    }
    // Who does not read alice has no such post, and who does not federate cannot send a vote.
    let other = ctx.federating("other").await;
    assert_eq!(vote(&ctx, &other, &note, &[0]).await.unwrap_err(), "NOTE_NOT_FOUND");
    let quiet = ctx.member("quiet").await;
    assert_eq!(vote(&ctx, &quiet, &note, &[0]).await.unwrap_err(), "FEDERATION_OFF");

    // Alice blocks yui, and yui is told so while the post is here: it goes with its last reader.
    let reader = ctx.federating("reader").await;
    ctx.follow_accepted(&reader, &remote, "alice").await;
    let actor = ctx.actor_url(&yui).await;
    let block = remote.activity("alice", "Block", &json!(actor));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &block)).await.status, 202);
    assert_eq!(vote(&ctx, &yui, &note, &[0]).await.unwrap_err(), "REMOTE_ACCOUNT_BLOCKED");
    assert!(!ctx.deliver_all(&yui).await.contains(&"vote".to_owned()));
}

#[tokio::test]
async fn whoever_blocked_the_author_does_not_vote() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(0)), ("b", json!(0))])).await;
    let note = newest(&ctx, &yui).await;
    let reader = ctx.federating("reader").await;
    ctx.follow_accepted(&reader, &remote, "alice").await;
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("alice") })).await.unwrap();
    assert_eq!(vote(&ctx, &yui, &note, &[0]).await.unwrap_err(), "REMOTE_ACCOUNT_BLOCKED");
}

#[tokio::test]
async fn a_vote_their_server_refuses_is_said_to_have_failed() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))])).await;
    let note = newest(&ctx, &yui).await;
    assert_eq!(votes(&vote(&ctx, &yui, &note, &[0]).await.unwrap()), [6, 1]);
    // It suspended this server: it answers 401 to everything.
    remote.believe("nobody's key");
    assert_eq!(ctx.deliver_all(&yui).await, ["vote"]);
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["voteUndelivered"]), (vec![5, 1], &json!(true)));
    assert_eq!(poll["myChoices"].as_array().unwrap().len(), 1);
    assert_eq!(vote(&ctx, &yui, &note, &[1]).await.unwrap_err(), "ALREADY_VOTED");
}

#[tokio::test]
async fn a_vote_that_waits_until_the_poll_is_over_is_not_sent() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let question = mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))]);
    send(&ctx, &remote, "alice", "Create", &question).await;
    let note = newest(&ctx, &yui).await;
    vote(&ctx, &yui, &note, &[1]).await.unwrap();
    remote.away(true);
    ctx.deliver_all(&yui).await;
    // Worth another attempt: nothing is said yet.
    assert!(newest(&ctx, &yui).await["poll"]["voteUndelivered"].is_null());
    let mut over = question.clone();
    over["closed"] = json!(true);
    send(&ctx, &remote, "alice", "Update", &over).await;
    remote.away(false);
    ctx.time_passes(&yui).await;
    let before = remote.received().len();
    ctx.deliver_all(&yui).await;
    assert_eq!(remote.received().len(), before);
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["voteUndelivered"]), (vec![5, 1], &json!(true)));
}

#[tokio::test]
async fn a_vote_for_what_is_no_longer_asked_says_nothing_of_the_next_one() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let mut question = mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))]);
    send(&ctx, &remote, "alice", "Create", &question).await;
    let note = newest(&ctx, &yui).await;
    vote(&ctx, &yui, &note, &[0]).await.unwrap();
    remote.away(true);
    ctx.deliver_all(&yui).await;
    // It asks something else before the vote arrived, and yui votes again.
    question["oneOf"][0]["name"] = json!("c");
    send(&ctx, &remote, "alice", "Update", &question).await;
    let before = remote.received().len();
    assert_eq!(vote(&ctx, &yui, &note, &[0]).await.unwrap_err(), "POLL_CHANGED", "she read a, and would say c");
    let note = newest(&ctx, &yui).await;
    vote(&ctx, &yui, &note, &[0]).await.unwrap();
    remote.away(false);
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    let sent = remote.received().split_off(before);
    assert_eq!(sent.iter().map(|sent| sent.activity()["object"]["name"].clone()).collect::<Vec<_>>(), ["c"]);
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["myChoices"]), (vec![6, 1], &json!([0])));
    assert!(poll["voteUndelivered"].is_null(), "{poll}");
}

#[tokio::test]
async fn a_vote_of_before_the_choices_changed_says_nothing_of_the_next_one_for_the_same_name() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let mut question = mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))]);
    send(&ctx, &remote, "alice", "Create", &question).await;
    vote(&ctx, &yui, &newest(&ctx, &yui).await, &[0]).await.unwrap();
    remote.away(true);
    ctx.deliver_all(&yui).await;
    // The two choices are the other way round now; yui means "a" again.
    question["oneOf"].as_array_mut().unwrap().swap(0, 1);
    send(&ctx, &remote, "alice", "Update", &question).await;
    vote(&ctx, &yui, &newest(&ctx, &yui).await, &[1]).await.unwrap();
    remote.away(false);
    ctx.time_passes(&yui).await;
    let before = remote.received().len();
    ctx.deliver_all(&yui).await;
    let sent = remote.received().split_off(before);
    assert_eq!(sent.iter().map(|sent| sent.activity()["object"]["name"].clone()).collect::<Vec<_>>(), ["a"], "once");
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["myChoices"]), (vec![1, 6], &json!([1])));
    assert!(poll["voteUndelivered"].is_null(), "{poll}");
}

#[tokio::test]
async fn a_vote_does_not_wait_for_ever_for_the_end_of_a_suspension() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))])).await;
    vote(&ctx, &yui, &newest(&ctx, &yui).await, &[0]).await.unwrap();
    ctx.set_banned(&yui, true).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(kept(&ctx, &yui).await[0].0, "held");
    sqlx::query("UPDATE federation_deliveries SET created_at = now() - interval '31 days' WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.purge().await.unwrap();
    assert!(kept(&ctx, &yui).await.is_empty());
    ctx.set_banned(&yui, false).await;
    let poll = &newest(&ctx, &yui).await["poll"];
    assert_eq!((votes(poll), &poll["voteUndelivered"]), (vec![5, 1], &json!(true)));
}

/// What is kept of the votes `user` sent or was to send: their state, and what they say.
async fn kept(ctx: &Ctx, user: &TestUser) -> Vec<(String, Value)> {
    sqlx::query_as(
        "SELECT status, COALESCE(activity -> 'object', 'null') FROM federation_deliveries WHERE user_id = $1 AND kind = 'vote'",
    )
    .bind(user.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn a_vote_on_its_way_does_not_go_to_whom_the_voter_blocked_since() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let reader = ctx.federating("reader").await;
    ctx.follow_accepted(&reader, &remote, "alice").await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))])).await;
    let note = newest(&ctx, &yui).await;
    vote(&ctx, &yui, &note, &[0]).await.unwrap();
    remote.away(true);
    ctx.deliver_all(&yui).await;
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("alice") })).await.unwrap();
    remote.away(false);
    ctx.time_passes(&yui).await;
    let before = remote.received().len();
    ctx.deliver_all(&yui).await;
    let sent = remote.received().split_off(before);
    assert!(sent.iter().all(|sent| sent.activity()["type"] != "Create"));
    assert_eq!(kept(&ctx, &yui).await, [("cancelled".to_owned(), Value::Null)]);
    assert_eq!(votes(&newest(&ctx, &reader).await["poll"]), [5, 1], "taken out of the counts");
}

#[tokio::test]
async fn a_vote_that_never_goes_out_keeps_nothing_of_what_it_said() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let kai = ctx.federating("kai").await;
    ctx.follow_accepted(&kai, &remote, "alice").await;
    send(&ctx, &remote, "alice", "Create", &mastodon(&remote, "alice", &[("a", json!(5)), ("b", json!(1))])).await;
    let note = newest(&ctx, &yui).await;
    vote(&ctx, &yui, &note, &[0]).await.unwrap();
    vote(&ctx, &kai, &note, &[0]).await.unwrap();

    // Yui is suspended while the vote waits, and then leaves the fediverse.
    ctx.set_banned(&yui, true).await;
    ctx.deliver_all(&yui).await;
    let held = kept(&ctx, &yui).await;
    assert_eq!((held[0].0.as_str(), &held[0].1["name"]), ("held", &json!("a")));
    ctx.account_event(&yui, "deleted").await;
    assert_eq!(kept(&ctx, &yui).await, [("cancelled".to_owned(), Value::Null)]);
    assert_eq!(votes(&newest(&ctx, &kai).await["poll"]), [6, 1], "only kai's");

    // The server is suspended before kai's went out.
    let moderator = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let suspend = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SUSPEND", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&moderator), suspend).await.unwrap();
    ctx.clear_away(&remote.host()).await;
    assert_eq!(kept(&ctx, &kai).await, [("cancelled".to_owned(), Value::Null)]);
}

#[tokio::test]
async fn an_end_no_clock_shows_is_no_end() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let mut question = mastodon(&remote, "alice", &[("a", json!(0)), ("b", json!(0))]);
    question["endTime"] = json!("9999-12-31T23:59:59-09:00");
    send(&ctx, &remote, "alice", "Create", &question).await;
    let poll = &newest(&ctx, &yui).await["poll"];
    assert!(poll["choices"].is_array() && poll["endsAt"].is_null(), "{poll}");
}

#[tokio::test]
async fn counts_kept_back_are_not_shown_as_zero() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let mut hidden = mastodon(&remote, "alice", &[("a", Value::Null), ("b", Value::Null)]);
    hidden["votersCount"] = json!(12);
    send(&ctx, &remote, "alice", "Create", &hidden).await;
    let note = newest(&ctx, &yui).await;
    let shown = |poll: &Value| {
        (poll["resultsVisible"].clone(), poll["countedAt"].clone(), votes(poll), poll["voterCount"].clone())
    };
    let nothing = (Value::Null, Value::Null, vec![0, 0], Value::Null);
    assert_eq!(shown(&note["poll"]), nothing);
    assert_eq!(note["poll"]["resultsVisibility"], "POLL_RESULTS_VISIBILITY_AFTER_END");
    // A vote of one's own does not show them either.
    assert_eq!(shown(&vote(&ctx, &yui, &note, &[0]).await.unwrap()), nothing);
}

#[tokio::test]
async fn a_poll_too_big_is_linked_and_a_huge_one_costs_nothing() {
    let ctx = start().await;
    let (yui, remote) = reading(&ctx).await;
    let many: Vec<String> = (0..10_000).map(|n| n.to_string()).collect();
    let many: Vec<(&str, Value)> = many.iter().map(|name| (name.as_str(), json!(1))).collect();
    let big = mastodon(&remote, "alice", &many[..200]);
    send(&ctx, &remote, "alice", "Create", &big).await;
    let note = newest(&ctx, &yui).await;
    assert!(note["poll"].is_null());
    assert_eq!(note["remote"]["pollElsewhere"], true);
    // A whole megabyte in a choice, and ten thousand of them: refused by size, or linked, but never kept.
    let long = "あ".repeat(350_000);
    for huge in [mastodon(&remote, "alice", &many), mastodon(&remote, "alice", &[(&long, json!(1)), ("b", json!(1))])] {
        let create = remote.activity("alice", "Create", &huge);
        let status = ctx.send(remote.signed("alice", "/ap/inbox", &create)).await.status.as_u16();
        assert!([202, 413].contains(&status), "{status}");
    }
    let shown = ctx.timeline(&yui).await;
    assert!(shown.iter().all(|note| note["poll"].is_null()));

    // It shrank to one that is shown.
    let mut small = mastodon(&remote, "alice", &many[..3]);
    small["id"] = big["id"].clone();
    send(&ctx, &remote, "alice", "Update", &small).await;
    let shown = ctx.timeline(&yui).await;
    let note = shown.iter().find(|shown| shown["id"] == note["id"]).unwrap();
    assert_eq!(note["poll"]["choices"].as_array().unwrap().len(), 3);
    assert!(note["remote"]["pollElsewhere"].is_null());
}

#[tokio::test]
async fn counts_do_not_use_up_the_posts_an_account_may_make() {
    let ctx = start_with(tokuly_federation::FederationConfig { posts_per_actor_per_minute: 2, ..config() }).await;
    let (yui, remote) = reading(&ctx).await;
    let mut question = misskey(&remote, "alice", &[("a", 0), ("b", 0)]);
    send(&ctx, &remote, "alice", "Create", &question).await;
    for count in 1..=5 {
        question["anyOf"][0]["replies"]["totalItems"] = json!(count);
        send(&ctx, &remote, "alice", "Update", &question).await;
    }
    assert_eq!(votes(&newest(&ctx, &yui).await["poll"]), [5, 0]);
    send(&ctx, &remote, "alice", "Create", &remote.note("alice", "<p>つぎ</p>")).await;
    assert_eq!(ctx.timeline(&yui).await.len(), 2);
}

#[tokio::test]
async fn a_vote_from_a_server_with_a_japanese_name() {
    let ctx = start_at("https://xn--y8j6b9ett.xn--w8j2f.com", config()).await;
    let yui = ctx.federating("yui").await;
    let remote = Remote::start().await;
    let actor = format!("https://xn--y8j6b9ett.xn--w8j2f.com{}", ctx.actor_path(&yui).await);
    // Alice's poll, as if her server had such a name too: her inbox is the fake one's.
    let author = "https://xn--n8j6a.xn--w8j2f.com/users/alice";
    sqlx::query(
        "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem, username, fetched_at)
         VALUES ($1, 'xn--n8j6a.xn--w8j2f.com', $2, $1 || '#key', '', 'alice', now())",
    )
    .bind(author)
    .bind(format!("{}/inbox", remote.actor("alice")))
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let vote = tokuly_federation::RemoteVote {
        id: uuid::Uuid::now_v7(),
        user_id: yui.id,
        actor_uri: author.to_owned(),
        post_uri: format!("{author}/statuses/1"),
        names: vec!["はい".to_owned()],
    };
    ctx.fed.may_vote_elsewhere(yui.id, author).await.unwrap();
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    ctx.fed.send_vote(&mut tx, &vote).await.unwrap();
    tx.commit().await.unwrap();
    let sent: Value = sqlx::query_scalar("SELECT activity FROM federation_deliveries WHERE user_id = $1")
        .bind(yui.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(sent["actor"], actor);
    assert_eq!(sent["to"], json!([author]));
    assert!(sent["object"]["id"].as_str().unwrap().starts_with(&format!("{actor}#votes/")));
}

#[tokio::test]
async fn newer_counts_from_a_server_with_a_japanese_name() {
    let here = "https://xn--y8j6b9ett.xn--w8j2f.com";
    let ctx = start_at(here, config()).await;
    let yui = ctx.federating("yui").await;
    let remote = Remote::start().await;
    let host = "xn--n8j6a.xn--w8j2f.com";
    let author = crate::moderation::known_and_read(&ctx, &yui, host, "hana").await;
    sqlx::query("UPDATE federation_remote_actors SET public_key_pem = $2 WHERE uri = $1")
        .bind(&author)
        .bind(remote.key("hana").public_key_pem().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    // The fake server's documents, as one of that name writes them.
    let named = |document: &Value| -> Value {
        let document = document.to_string().replace(&remote.actor("hana"), &author);
        serde_json::from_str(&document.replace(&format!("http://{}", remote.host()), &format!("https://{host}")))
            .unwrap()
    };
    let mut question = mastodon(&remote, "hana", &[("はい", json!(1)), ("いいえ", json!(2))]);
    let send = async |kind: &str, question: &Value| {
        let activity = named(&remote.activity("hana", kind, question));
        let request =
            remote.signed_with(here, &format!("{author}#key"), "hana", "/ap/inbox", &activity, chrono::Utc::now());
        assert_eq!(ctx.send(request).await.status, 202);
    };
    send("Create", &question).await;
    let read = newest(&ctx, &yui).await;
    assert_eq!(votes(&read["poll"]), [1, 2]);
    vote(&ctx, &yui, &read, &[0]).await.unwrap();

    question["oneOf"][0]["replies"]["totalItems"] = json!(8);
    send("Update", &question).await;
    let counted = newest(&ctx, &yui).await;
    assert_eq!((votes(&counted["poll"]), &counted["poll"]["myChoices"]), (vec![8, 2], &json!([0])));
    question["oneOf"][0]["name"] = json!("もちろん");
    send("Update", &question).await;
    assert_eq!(newest(&ctx, &yui).await["poll"]["choices"][0]["text"], "もちろん");
    assert_eq!(vote(&ctx, &yui, &read, &[0]).await.unwrap_err(), "POLL_CHANGED");
}
