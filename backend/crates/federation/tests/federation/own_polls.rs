//! Polls of notes here on other servers: sent as a `Question`, voted in from there, and their results told.
//!
//! What is sent and what a vote looks like is compared with what Mastodon 5.0.4 and Misskey 2026.12.0 document and build
//! in their source; the documents were not captured from a running server.
use std::{
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    time::Duration,
};

use axum::{body::Body, http::Request};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use tokio::sync::Notify;
use tokuly_core::{jobs::JobKind, prelude::*};
use tokuly_federation::{PublicNote, PublicNotes};
use tokuly_testkit::TestUser;
use tower::ServiceExt;

use crate::common::*;

pub const ALWAYS: &str = "POLL_RESULTS_VISIBILITY_ALWAYS";
const AFTER_VOTING: &str = "POLL_RESULTS_VISIBILITY_AFTER_VOTING";
const AFTER_END: &str = "POLL_RESULTS_VISIBILITY_AFTER_END";

/// A published poll of `user`'s with the choices 海 and 山.
async fn asked(ctx: &Ctx, user: &TestUser, multiple: bool, results: &str) -> Uuid {
    let note = ctx
        .notes(
            "CreateNote",
            user,
            json!({ "text": "どっち？", "visibility": "VISIBILITY_PUBLIC",
                    "poll": { "choices": ["海", "山"], "durationSeconds": "3600", "multiple": multiple,
                              "resultsVisibility": results } }),
        )
        .await;
    let note: Uuid = note["note"]["id"].as_str().unwrap().parse().unwrap();
    ctx.fed.note_posted(note, user.id).await.unwrap();
    ctx.deliver_all(user).await;
    note
}

/// Yui, whom bob of the server follows.
pub async fn asking(ctx: &Ctx) -> (TestUser, Remote) {
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(ctx, &yui, &remote, "bob").await;
    (yui, remote)
}

/// A vote as Mastodon sends it (`ActivityPub::VoteSerializer`). Misskey's differs in the IDs alone (`renderVote`).
async fn mastodon_vote(ctx: &Ctx, remote: &Remote, name: &str, author: &TestUser, note: Uuid, choice: &str) -> Value {
    let (actor, author) = (remote.actor(name), ctx.actor_url(author).await);
    let id = format!("{actor}#votes/{}", Uuid::now_v7().as_u128() % 1_000_000_000);
    json!({
        "@context": "https://www.w3.org/ns/activitystreams",
        "id": format!("{id}/activity"),
        "type": "Create",
        "actor": actor,
        "to": author,
        "object": {
            "id": id,
            "type": "Note",
            "name": choice,
            "attributedTo": actor,
            "inReplyTo": format!("{HERE}/ap/notes/{note}"),
            "to": author,
        },
    })
}

pub async fn voted(ctx: &Ctx, remote: &Remote, name: &str, author: &TestUser, note: Uuid, choice: &str) -> u16 {
    let vote = mastodon_vote(ctx, remote, name, author, note, choice).await;
    ctx.send(remote.signed(name, "/ap/inbox", &vote)).await.status.as_u16()
}

/// The votes of each choice, and the voters.
async fn tally(ctx: &Ctx, note: Uuid) -> (Vec<i64>, i64) {
    sqlx::query_as("SELECT votes, voter_count FROM note_polls WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The accounts elsewhere kept as voters.
async fn voters(ctx: &Ctx, note: Uuid) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM note_poll_remote_votes WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The job that tells the counts, if one waits: taken and done, whenever it is due. When it was due.
pub async fn tell_counts(ctx: &Ctx, user: &TestUser, note: Uuid) -> Option<Time> {
    let job: Option<(Time, Value)> =
        sqlx::query_as("DELETE FROM graphile_worker._private_jobs WHERE key = $1 RETURNING run_at, payload::jsonb")
            .bind(format!("{}:{note}", JobKind::worker("federation.tell_counts").name()))
            .fetch_optional(&ctx.app.core.db)
            .await
            .unwrap();
    let (run_at, job) = job?;
    ctx.fed.tell_counts(note, user.id, job["ended"].as_bool().unwrap()).await.unwrap();
    Some(run_at)
}

async fn end(ctx: &Ctx, note: Uuid) {
    sqlx::query("UPDATE note_polls SET ends_at = now() - interval '1 second' WHERE note_id = $1")
        .bind(note)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

/// The poll's end comes. Another test may be the one that closes it.
pub async fn close(ctx: &Ctx, note: Uuid) {
    end(ctx, note).await;
    ctx.notes_domain.close_polls().await.unwrap();
    for _ in 0..100 {
        let closed: bool = sqlx::query_scalar("SELECT closed_at IS NOT NULL FROM note_polls WHERE note_id = $1")
            .bind(note)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        if closed {
            return;
        }
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    panic!("the poll did not close");
}

/// What a document says of the votes: `None` for a choice without a number.
pub fn counts(question: &Value) -> Vec<Option<i64>> {
    let options = question["oneOf"].as_array().or_else(|| question["anyOf"].as_array()).unwrap();
    options.iter().map(|option| option["replies"]["totalItems"].as_i64()).collect()
}

#[tokio::test]
async fn a_poll_goes_out_as_a_question() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let create = remote.last_of("Create");
    let question = &create["object"];
    // Mastodon's shape (`ActivityPub::NoteSerializer`); its context names `votersCount` the same way.
    assert_eq!(question["type"], "Question");
    assert_eq!(
        question["oneOf"],
        json!([
            { "type": "Note", "name": "海", "replies": { "type": "Collection", "totalItems": 0 } },
            { "type": "Note", "name": "山", "replies": { "type": "Collection", "totalItems": 0 } },
        ])
    );
    assert_eq!(question["votersCount"], 0);
    assert_eq!(create["@context"][1]["votersCount"], "toot:votersCount");
    assert_eq!(create["@context"][1]["toot"], "http://joinmastodon.org/ns#");
    assert!(question["anyOf"].is_null() && question["closed"].is_null(), "{question}");
    let ends: Time = question["endTime"].as_str().unwrap().parse().unwrap();
    assert!((ends - now()).num_minutes() >= 58);
    // Nothing is left that only this server shows: no link to it.
    assert_eq!(question["content"], "<p>どっち？</p>");
    // The note's own address says the same, and so does the outbox.
    let served = ctx.get(&format!("/ap/notes/{note}")).await.body;
    assert_eq!((&served["type"], &served["oneOf"]), (&question["type"], &question["oneOf"]));
    let page = ctx.get(&format!("{}/outbox?page=true", ctx.actor_path(&yui).await)).await.body;
    assert_eq!(page["orderedItems"][0]["object"]["oneOf"], question["oneOf"]);

    asked(&ctx, &yui, true, ALWAYS).await;
    let question = remote.last_of("Create")["object"].clone();
    assert!(question["oneOf"].is_null() && question["anyOf"].as_array().unwrap().len() == 2, "{question}");
}

#[tokio::test]
async fn votes_from_elsewhere_count_with_those_from_here_and_are_told_together() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let mio = ctx.member("mio").await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let get = json!({ "noteId": note });
    let read: Value = ctx.app.call("tokuly.notes.v1.NoteService/GetPoll", Some(&mio), &get).await.unwrap();
    let vote = json!({ "noteId": note, "choices": [0], "choicesVersion": read["poll"]["choicesVersion"] });
    let _: Value = ctx.app.call("tokuly.notes.v1.NoteService/VotePoll", Some(&mio), &vote).await.unwrap();
    for (name, choice) in [("bob", "山"), ("carol", "山"), ("dave", "海")] {
        assert_eq!(voted(&ctx, &remote, name, &yui, note, choice).await, 202);
    }
    assert_eq!(tally(&ctx, note).await, (vec![2, 2], 4));

    // One Update for the four of them, three minutes after the first.
    assert!(ctx.pending(&yui).await.is_empty(), "no delivery for a vote");
    let due = tell_counts(&ctx, &yui, note).await.expect("a job waits");
    assert!((160..=180).contains(&(due - now()).num_seconds()), "{due}");
    assert_eq!(ctx.deliver_all(&yui).await, ["update"]);
    let update = remote.last_of("Update");
    assert_eq!((counts(&update["object"]), &update["object"]["votersCount"]), (vec![Some(2), Some(2)], &json!(4)));
    // Mastodon takes an `updated` for an edit.
    assert!(update["object"]["updated"].is_null());
    assert!(!update.to_string().contains("carol"), "who voted is not said");
    assert_eq!(tell_counts(&ctx, &yui, note).await, None, "nothing changed since");

    // Told to nobody here either, and never a reply.
    assert!(ctx.inbox(&yui).await.iter().all(|(kind, _)| kind == "social.remote_follow" || kind.contains("follow")));
    let replies: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_interactions WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(replies, 0);
}

#[tokio::test]
async fn votes_that_do_not_count() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let none = (vec![0, 0], 0);
    let refused = async |remote: &Remote, name: &str, choice: &str, why: &str| {
        assert_eq!(voted(&ctx, remote, name, &yui, note, choice).await, 202, "{why}");
        assert_eq!(voters(&ctx, note).await, 0, "{why}");
        assert_eq!(tally(&ctx, note).await, none, "{why}");
    };
    for choice in ["川", "海 ", "", "海\0", &"海".repeat(20_000)] {
        refused(&remote, "bob", choice, "no such choice").await;
    }
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("carol") })).await.unwrap();
    refused(&remote, "carol", "海", "blocked").await;
    let block = remote.activity("dave", "Block", &json!(ctx.actor_url(&yui).await));
    ctx.send(remote.signed("dave", "/ap/inbox", &block)).await;
    refused(&remote, "dave", "海", "blocks").await;

    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    for policy in ["LIMIT", "SUSPEND"] {
        let other = Remote::start().await;
        let policy =
            json!({ "host": other.host(), "policy": format!("INSTANCE_POLICY_{policy}"), "reason": "迷惑な投稿" });
        ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
        refused(&other, "eve", "海", "its server is limited or suspended").await;
    }
    // Not of the one who signs, or on another server.
    let mut vote = mastodon_vote(&ctx, &remote, "bob", &yui, note, "海").await;
    vote["object"]["attributedTo"] = json!(remote.actor("carol"));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &vote)).await.status, 400);
    // Not everyone's any more.
    sqlx::query("UPDATE federation_notes SET state = 'withdrawn' WHERE note_id = $1")
        .bind(note)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    refused(&remote, "bob", "海", "withdrawn").await;
    sqlx::query("UPDATE federation_notes SET state = 'published' WHERE note_id = $1")
        .bind(note)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    end(&ctx, note).await;
    refused(&remote, "bob", "海", "over").await;
    // A note without a poll has no votes, and no reply without words either.
    let (plain, _) = published(&ctx, &yui).await;
    assert_eq!(voted(&ctx, &remote, "bob", &yui, plain, "海").await, 202);
    let replies: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_interactions WHERE note_id = $1")
        .bind(plain)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(replies, 0);
}

#[tokio::test]
async fn a_server_that_is_only_silenced_votes() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SILENCE", "reason": "迷惑な投稿" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    assert_eq!(tally(&ctx, note).await, (vec![1, 0], 1));
}

#[tokio::test]
async fn an_account_elsewhere_counts_once() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let one = asked(&ctx, &yui, false, ALWAYS).await;
    // Both at once, for different choices and for the same.
    let (sea, mountain) =
        tokio::join!(voted(&ctx, &remote, "bob", &yui, one, "海"), voted(&ctx, &remote, "bob", &yui, one, "山"));
    assert_eq!((sea, mountain), (202, 202));
    let (votes, people) = tally(&ctx, one).await;
    assert_eq!((votes.iter().sum::<i64>(), people), (1, 1), "{votes:?}");
    tokio::join!(voted(&ctx, &remote, "carol", &yui, one, "海"), voted(&ctx, &remote, "carol", &yui, one, "海"));
    assert_eq!(tally(&ctx, one).await.1, 2);

    // Several picks arrive one at a time, and are one voter's.
    let any = asked(&ctx, &yui, true, ALWAYS).await;
    tokio::join!(voted(&ctx, &remote, "bob", &yui, any, "海"), voted(&ctx, &remote, "bob", &yui, any, "山"));
    voted(&ctx, &remote, "bob", &yui, any, "山").await;
    assert_eq!(tally(&ctx, any).await, (vec![1, 1], 1));

    // A vote is final: its server cannot take it back or change it.
    let vote = mastodon_vote(&ctx, &remote, "bob", &yui, any, "海").await;
    for (kind, object) in
        [("Undo", vote.clone()), ("Delete", vote["object"].clone()), ("Update", vote["object"].clone())]
    {
        let taken = ctx.send(remote.signed("bob", "/ap/inbox", &remote.activity("bob", kind, &object))).await;
        assert_eq!(taken.status, 202, "{kind}");
    }
    assert_eq!(tally(&ctx, any).await, (vec![1, 1], 1));
}

#[tokio::test]
async fn a_vote_as_the_poll_ends_is_in_the_results_or_nowhere() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let names = ["bob", "carol", "dave", "eve", "fay", "gus"];
    let votes = futures::future::join_all(names.map(|name| voted(&ctx, &remote, name, &yui, note, "海")));
    tokio::join!(votes, close(&ctx, note));
    let (counted, people) = tally(&ctx, note).await;
    assert_eq!(counted[0], people);
    assert_eq!(voters(&ctx, note).await, 0, "who voted is forgotten with the end");
    // The one job left is the end's, whatever votes queued before.
    tell_counts(&ctx, &yui, note).await.expect("the end is told");
    assert_eq!(ctx.deliver_all(&yui).await, ["update"]);
    let results = remote.last_of("Update")["object"].clone();
    assert_eq!((counts(&results)[0], &results["votersCount"]), (Some(people), &json!(people)));
    assert_eq!(results["closed"], results["endTime"]);
    // Told once, though the job runs again.
    ctx.fed.tell_counts(note, yui.id, true).await.unwrap();
    ctx.fed.tell_counts(note, yui.id, false).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
    voted(&ctx, &remote, "hal", &yui, note, "海").await;
    assert_eq!(tally(&ctx, note).await.1, people);
}

#[tokio::test]
async fn hidden_results_are_told_at_the_end_and_never_before() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    for results in [AFTER_VOTING, AFTER_END] {
        let note = asked(&ctx, &yui, false, results).await;
        voted(&ctx, &remote, "bob", &yui, note, "海").await;
        assert_eq!(tally(&ctx, note).await, (vec![1, 0], 1));
        assert_eq!(tell_counts(&ctx, &yui, note).await, None, "{results}: nothing to tell");
        ctx.fed.tell_counts(note, yui.id, false).await.unwrap();
        assert!(ctx.pending(&yui).await.is_empty());
        // An edit says the note anew, and still not how the votes stand.
        edited(&ctx, &yui, note).await;
        let served = ctx.get(&format!("/ap/notes/{note}")).await.body;
        for question in [&remote.last_of("Create")["object"], &remote.last_of("Update")["object"], &served] {
            assert_eq!(counts(question), [None, None], "{results}: {question}");
            assert!(question["votersCount"].is_null(), "{question}");
            assert_eq!(question["oneOf"][0]["replies"], json!({ "type": "Collection" }));
        }
        close(&ctx, note).await;
        tell_counts(&ctx, &yui, note).await.expect("the end is told");
        assert_eq!(ctx.deliver_all(&yui).await, ["update"]);
        let served = ctx.get(&format!("/ap/notes/{note}")).await.body;
        for question in [&remote.last_of("Update")["object"], &served] {
            assert_eq!((counts(question), &question["votersCount"]), (vec![Some(1), Some(0)], &json!(1)));
        }
    }
}

/// The server was down when the poll went out and is back when its results do, before the next attempt at the poll.
#[tokio::test]
async fn results_do_not_arrive_before_the_poll() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let other = Remote::start().await;
    follower(&ctx, &yui, &other, "carol").await;
    remote.away(true);
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    voted(&ctx, &other, "carol", &yui, note, "海").await;
    remote.away(false);
    close(&ctx, note).await;
    tell_counts(&ctx, &yui, note).await.expect("the end is told");

    // The attempts that are due: at the results. Only the server that has the poll gets them.
    ctx.deliver_all(&yui).await;
    assert_eq!(counts(&other.kept_poll(note).unwrap()), [Some(1), Some(0)]);
    assert!(remote.activities().iter().all(|activity| activity["type"] != "Update"));
    let waits: Vec<(String, bool, i32)> = sqlx::query_as(
        "SELECT d.kind, d.retry_at > c.retry_at, d.attempt_count FROM federation_deliveries d
         JOIN federation_deliveries c ON c.note_id = d.note_id AND c.inbox = d.inbox AND c.kind = 'create'
         WHERE d.note_id = $1 AND d.kind = 'update' AND d.status = 'pending'",
    )
    .bind(note)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(waits, [("update".to_owned(), true, 0)], "after the poll's next attempt, and no attempt of its own");

    ctx.time_passes(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["create", "update"]);
    let kept = remote.kept_poll(note).unwrap();
    assert_eq!((counts(&kept), &kept["closed"]), (vec![Some(1), Some(0)], &kept["endTime"]));
}

/// The counts reach the server of someone who votes and does not follow; it hears of the deletion too. The author does
/// not learn of it from their data.
#[tokio::test]
async fn the_server_of_a_voter_hears_what_becomes_of_the_note() {
    let ctx = start().await;
    let (yui, _) = asking(&ctx).await;
    let voting = Remote::start().await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    voted(&ctx, &voting, "carol", &yui, note, "海").await;
    let held = async || {
        let exporters = ctx.app.core.exporters.all();
        let exporter = exporters.iter().find(|exporter| exporter.name() == "federation").unwrap();
        exporter.export(yui.id).await.unwrap().to_string()
    };
    assert!(!held().await.contains(&voting.host()));
    // It read her actor to vote, so it is among the servers that hear of her next key.
    let known: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM federation_known_to WHERE user_id = $1 AND inbox LIKE $2)")
            .bind(yui.id)
            .bind(format!("http://{}/%", voting.host()))
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(known);
    tell_counts(&ctx, &yui, note).await.unwrap();
    ctx.deliver_all(&yui).await;
    assert_eq!(counts(&voting.last_of("Update")["object"]), [Some(1), Some(0)]);
    assert!(!held().await.contains(&voting.host()));
    deleted(&ctx, &yui, note).await;
    assert_eq!(voting.last_of("Delete")["object"]["id"], format!("{HERE}/ap/notes/{note}"));
    assert_eq!(voters(&ctx, note).await, 0);
}

#[tokio::test]
async fn a_voter_who_goes_is_forgotten_and_the_vote_stays() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    voted(&ctx, &remote, "carol", &yui, note, "海").await;
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    let actor = json!(remote.actor("carol"));
    ctx.send(remote.signed("carol", "/ap/inbox", &remote.activity("carol", "Delete", &actor))).await;
    assert_eq!(voters(&ctx, note).await, 1);
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SUSPEND", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    ctx.clear_away(&remote.host()).await;
    assert_eq!(tally(&ctx, note).await, (vec![2, 0], 2));
    // Suspended and let back in while the poll runs, bob has voted all the same.
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_UNSPECIFIED", "reason": "sorted out" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    assert_eq!(voted(&ctx, &remote, "bob", &yui, note, "海").await, 202);
    assert_eq!(tally(&ctx, note).await, (vec![2, 0], 2));
    close(&ctx, note).await;
    assert_eq!(voters(&ctx, note).await, 0);
}

/// Whether a vote counted is not told, nor why not: a block stays between who made it and this server.
#[tokio::test]
async fn a_vote_is_answered_the_same_whether_it_counts_or_not() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("carol") })).await.unwrap();
    let mut answers = Vec::new();
    for (name, choice) in [("bob", "海"), ("bob", "山"), ("carol", "海"), ("dave", "川")] {
        let vote = mastodon_vote(&ctx, &remote, name, &yui, note, choice).await;
        let answer = ctx.routes.clone().oneshot(remote.signed(name, "/ap/inbox", &vote)).await.unwrap();
        let status = answer.status();
        answers.push((status, answer.into_body().collect().await.unwrap().to_bytes()));
    }
    assert_eq!(tally(&ctx, note).await, (vec![1, 0], 1));
    assert!(answers.iter().all(|answer| *answer == answers[0]), "{answers:?}");
}

/// A post with a name and no words (a picture with a title) is a vote only under a note of ours.
#[tokio::test]
async fn a_picture_with_a_title_is_a_post() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "alice").await;
    let mut post = remote.note("alice", "");
    post["name"] = json!("海");
    post["attachment"] =
        json!([{ "type": "Image", "mediaType": "image/png", "url": format!("http://{}/sea.png", remote.host()) }]);
    let create = remote.activity("alice", "Create", &post);
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &create)).await.status, 202);
    assert_eq!(ctx.timeline(&yui).await.len(), 1);
}

/// The notes domain, whose next answer about a note is kept back until it is let on.
pub struct SlowOnce {
    notes: tokuly_notes::Notes,
    slow: AtomicBool,
    pub read: Notify,
    pub go_on: Notify,
}

impl SlowOnce {
    /// In the place of `ctx`'s notes domain from now on.
    pub fn of(ctx: &Ctx) -> Arc<Self> {
        let slow = Arc::new(Self {
            notes: ctx.notes_domain.clone(),
            slow: AtomicBool::new(true),
            read: Notify::new(),
            go_on: Notify::new(),
        });
        ctx.fed.set_public_notes(slow.clone());
        slow
    }
}

#[async_trait::async_trait]
impl PublicNotes for SlowOnce {
    async fn note(&self, note_id: Uuid) -> AppResult<Option<PublicNote>> {
        let note = NotesBridge(self.notes.clone()).note(note_id).await;
        if self.slow.swap(false, Ordering::SeqCst) {
            self.read.notify_one();
            self.go_on.notified().await;
        }
        note
    }

    async fn hidden_by_suspension(&self, note_id: Uuid) -> AppResult<Option<Uuid>> {
        NotesBridge(self.notes.clone()).hidden_by_suspension(note_id).await
    }

    async fn notes_by(&self, author_id: Uuid, before: Option<Uuid>, limit: i64) -> AppResult<Vec<PublicNote>> {
        NotesBridge(self.notes.clone()).notes_by(author_id, before, limit).await
    }

    async fn count_by(&self, author_id: Uuid) -> AppResult<i64> {
        NotesBridge(self.notes.clone()).count_by(author_id).await
    }

    async fn vote(&self, note_id: Uuid, actor_uri: &str, choice: &str) -> AppResult<bool> {
        NotesBridge(self.notes.clone()).vote(note_id, actor_uri, choice).await
    }
}

/// Counts whose note was read before an edit do not take the place of that edit.
#[tokio::test]
async fn an_edit_while_the_counts_are_told_is_not_undone() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    let slow = SlowOnce::of(&ctx);
    let editing = async {
        slow.read.notified().await;
        ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
        ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
        slow.go_on.notify_one();
    };
    let (told, ()) = tokio::join!(ctx.fed.tell_counts(note, yui.id, false), editing);
    told.unwrap();
    ctx.deliver_all(&yui).await;
    let newest = remote.last_of("Update")["object"].clone();
    assert_eq!((&newest["content"], counts(&newest)), (&json!("<p>直した</p>"), vec![Some(1), Some(0)]));
}

/// Counts that could not be delivered do not arrive after newer ones, nor in the place of the results.
#[tokio::test]
async fn an_older_update_does_not_arrive_after_a_newer_one() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    remote.away(true);
    tell_counts(&ctx, &yui, note).await.unwrap();
    ctx.deliver_all(&yui).await;
    assert_eq!(ctx.pending(&yui).await.len(), 1);
    voted(&ctx, &remote, "carol", &yui, note, "山").await;
    close(&ctx, note).await;
    tell_counts(&ctx, &yui, note).await.unwrap();
    remote.away(false);
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    let updates: Vec<Value> = remote.activities().into_iter().filter(|activity| activity["type"] == "Update").collect();
    assert_eq!(updates.len(), 1, "{updates:?}");
    assert_eq!(counts(&updates[0]["object"]), [Some(1), Some(1)]);
    assert!(ctx.pending(&yui).await.is_empty());
}

/// A poll that ends while its author is suspended is told of when that ends.
#[tokio::test]
async fn results_wait_for_the_end_of_a_suspension() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, AFTER_END).await;
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    ctx.set_banned(&yui, true).await;
    voted(&ctx, &remote, "carol", &yui, note, "海").await;
    assert_eq!(tally(&ctx, note).await.1, 1, "a suspended account's poll takes no votes");
    close(&ctx, note).await;
    tell_counts(&ctx, &yui, note).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
    let held: Value = sqlx::query_scalar("SELECT publication FROM federation_held_notes WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(held, json!({ "counts": { "ended": true } }));

    ctx.set_banned(&yui, false).await;
    ctx.account_event(&yui, "unbanned").await;
    assert!(ctx.app.job_waits(JobKind::worker("federation.publish_note"), note).await);
    // What that job does.
    ctx.fed.tell_counts(note, yui.id, true).await.unwrap();
    ctx.time_passes(&yui).await;
    assert!(ctx.deliver_all(&yui).await.contains(&"update".to_owned()));
    assert_eq!(counts(&remote.last_of("Update")["object"]), [Some(1), Some(0)]);
}

/// A server with a Japanese name votes as its name on the wire, whose key is known already.
#[tokio::test]
async fn a_vote_from_a_server_with_a_japanese_name() {
    let ctx = start().await;
    let (yui, _) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let uri = format!("https://xn--y8j6b9ett.xn--w8j2f.com/users/{}", Uuid::now_v7().simple());
    sqlx::query(
        "INSERT INTO federation_remote_actors (uri, host, inbox, shared_inbox, key_id, public_key_pem, username, fetched_at)
         VALUES ($1, 'xn--y8j6b9ett.xn--w8j2f.com', $1 || '/inbox', 'https://xn--y8j6b9ett.xn--w8j2f.com/inbox',
                 $1 || '#key', '', 'bob', now())",
    )
    .bind(&uri)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(ctx.notes_domain.vote_from_elsewhere(note, &uri, "海").await.unwrap());
    assert!(!ctx.notes_domain.vote_from_elsewhere(note, &uri, "山").await.unwrap());
    assert_eq!(tally(&ctx, note).await, (vec![1, 0], 1));
    let told: bool = sqlx::query_scalar(
        "SELECT by_vote FROM federation_note_inboxes WHERE note_id = $1 AND inbox = 'https://xn--y8j6b9ett.xn--w8j2f.com/inbox'",
    )
    .bind(note)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(told);
    // What is sent there names the server as what came from there does: it is one server the account is known to.
    ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
    let known: Vec<String> =
        sqlx::query_scalar("SELECT inbox FROM federation_known_to WHERE user_id = $1 AND inbox LIKE '%xn--w8j2f.com%'")
            .bind(yui.id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(known, ["https://xn--y8j6b9ett.xn--w8j2f.com/inbox"]);
}

/// Both servers have Japanese names: the vote is signed by its voter there, and names the poll as this server does.
#[tokio::test]
async fn a_signed_vote_between_servers_with_japanese_names() {
    let here = "https://xn--y8j6b9ett.xn--w8j2f.com";
    let ctx = start_at(here, config()).await;
    let yui = ctx.federating("yui").await;
    let remote = Remote::start().await;
    let host = "xn--n8j6a.xn--w8j2f.com";
    let voter = crate::moderation::known_and_read(&ctx, &yui, host, "hana").await;
    sqlx::query("UPDATE federation_remote_actors SET public_key_pem = $2 WHERE uri = $1")
        .bind(&voter)
        .bind(remote.key("hana").public_key_pem().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let question = ctx
        .send(
            Request::get(format!("/ap/notes/{note}"))
                .header("host", "xn--y8j6b9ett.xn--w8j2f.com")
                .header("accept", "application/activity+json")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .body;
    assert_eq!(question["id"], format!("{here}/ap/notes/{note}"));
    // One said to be of an account of a third server, and hana's own.
    for (attributed_to, status, counted) in
        [("https://xn--elsewhere-example.com/users/hana", 400, 0), (&*voter, 202, 1)]
    {
        let vote = json!({
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": format!("{voter}#votes/{counted}/activity"),
            "type": "Create",
            "actor": voter,
            "to": question["attributedTo"],
            "object": {
                "id": format!("{voter}#votes/{counted}"), "type": "Note", "name": "山", "attributedTo": attributed_to,
                "inReplyTo": question["id"], "to": question["attributedTo"],
            },
        });
        let request = remote.signed_with(here, &format!("{voter}#key"), "hana", "/ap/inbox", &vote, now());
        assert_eq!(ctx.send(request).await.status, status);
        assert_eq!(tally(&ctx, note).await, (vec![0, counted], counted));
    }
}

/// More votes a minute than anyone casts are for later, not lost without a word.
#[tokio::test]
async fn an_account_that_votes_too_often_is_told_to_wait() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = asked(&ctx, &yui, false, ALWAYS).await;
    let mut answers = Vec::new();
    for _ in 0..61 {
        answers.push(voted(&ctx, &remote, "bob", &yui, note, "川").await);
    }
    assert_eq!((answers[59], answers[60]), (202, 429));
}
