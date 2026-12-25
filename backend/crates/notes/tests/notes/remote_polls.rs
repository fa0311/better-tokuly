//! Polls of posts from other servers (`tokuly_notes::remote_polls`): one vote each, sent once, counted by their server,
//! whose documents the federation domain's tests read.
use std::{
    sync::{Arc, Mutex},
    time::Duration,
};

use serde_json::{Value, json};
use tokuly_core::prelude::*;
use tokuly_notes::{
    remote::{self, RemotePost},
    remote_polls,
};
use tokuly_proto::common::SubjectType;
use tokuly_testkit::TestUser;

use crate::{
    common::*,
    remote::{event, post, reads, store, timeline},
};

/// `post`, asking which of two; `votes` as its server tells them.
fn asking(post: RemotePost, votes: [Option<i64>; 2]) -> RemotePost {
    let choice = |name: &str, votes| remote_polls::RemoteChoice { name: name.to_owned(), text: name.to_owned(), votes };
    let poll = remote_polls::RemotePoll {
        choices: vec![choice("いぬ", votes[0]), choice("ねこ", votes[1])],
        multiple: false,
        voters: None,
        ends_at: None,
        closed: false,
        emojis: Vec::new(),
    };
    RemotePost { poll: remote_polls::Polled::Poll(poll), ..post }
}

fn closed(mut post: RemotePost) -> RemotePost {
    if let remote_polls::Polled::Poll(poll) = &mut post.poll {
        poll.closed = true;
    }
    post
}

/// The same post, whose second choice is another now.
fn changed(mut post: RemotePost) -> RemotePost {
    if let remote_polls::Polled::Poll(poll) = &mut post.poll {
        (poll.choices[1].name, poll.choices[1].text) = ("とり".to_owned(), "とり".to_owned());
    }
    post
}

/// Votes leave through this, and stay in it.
#[derive(Clone, Default)]
struct Outbox(Arc<Mutex<Vec<remote_polls::RemoteVote>>>);

/// The same, which holds the vote's transaction open until it is let on.
struct Slow {
    outbox: Outbox,
    reached: Arc<tokio::sync::Notify>,
    go_on: Arc<tokio::sync::Notify>,
}

#[async_trait::async_trait]
impl remote_polls::RemoteVotes for Slow {
    async fn may_vote(&self, _: Uuid, _: &str) -> AppResult<()> {
        Ok(())
    }

    async fn send(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        vote: &remote_polls::RemoteVote,
    ) -> AppResult<()> {
        self.reached.notify_one();
        self.go_on.notified().await;
        self.outbox.send(tx, vote).await
    }

    async fn tally_changed(
        &self,
        _: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        _: &remote_polls::TallyChange,
    ) -> AppResult<()> {
        Ok(())
    }
}

#[async_trait::async_trait]
impl remote_polls::RemoteVotes for Outbox {
    async fn may_vote(&self, _: Uuid, _: &str) -> AppResult<()> {
        Ok(())
    }

    async fn send(
        &self,
        _: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        vote: &remote_polls::RemoteVote,
    ) -> AppResult<()> {
        self.0.lock().unwrap().push(vote.clone());
        Ok(())
    }

    async fn tally_changed(
        &self,
        _: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        _: &remote_polls::TallyChange,
    ) -> AppResult<()> {
        Ok(())
    }
}

/// The note somebody reads first, its ID and its poll.
async fn first_poll(ctx: &Ctx, user: &TestUser) -> (String, Value) {
    let page = timeline(ctx, user, 1, "").await;
    let note = &page["entries"][0]["note"];
    (note["id"].as_str().unwrap().to_owned(), note["poll"].clone())
}

async fn poll(ctx: &Ctx, user: &TestUser, note_id: &str) -> Result<Value, String> {
    let request = json!({ "noteId": note_id });
    ctx.app
        .call::<_, Value>("tokuly.notes.v1.NoteService/GetPoll", Some(user), &request)
        .await
        .map(|answer| answer["poll"].clone())
        .map_err(|error| error.reason)
}

/// A vote for a choice of the poll as it is now.
async fn vote(ctx: &Ctx, user: &TestUser, note_id: &str, choice: i32) -> Result<Value, String> {
    let read = poll(ctx, user, note_id).await?;
    vote_in(ctx, user, note_id, &read, choice).await
}

/// A vote for a choice of the poll as it was `read`.
async fn vote_in(ctx: &Ctx, user: &TestUser, note_id: &str, read: &Value, choice: i32) -> Result<Value, String> {
    let request = json!({ "noteId": note_id, "choices": [choice], "choicesVersion": read["choicesVersion"] });
    ctx.app
        .call::<_, Value>("tokuly.notes.v1.NoteService/VotePoll", Some(user), &request)
        .await
        .map_err(|error| error.reason)
}

#[tokio::test]
async fn two_votes_at_once_in_a_poll_elsewhere_count_and_leave_once() {
    let ctx = start().await;
    let sent = Outbox::default();
    ctx.notes.set_remote_votes(Arc::new(sent.clone()));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    store(&ctx, &asking(post(&name, "どっち"), [Some(1), Some(1)]), false).await;
    let (id, _) = first_poll(&ctx, &me).await;
    let (one, two) = tokio::join!(vote(&ctx, &me, &id, 0), vote(&ctx, &me, &id, 1));
    let refused: Vec<String> = [one, two].into_iter().filter_map(Result::err).collect();
    assert_eq!(refused, ["ALREADY_VOTED"]);
    let sent = sent.0.lock().unwrap().clone();
    assert_eq!(sent.len(), 1);
    let (_, poll) = first_poll(&ctx, &me).await;
    // One of the two, whichever came first.
    let mine = poll["myChoices"][0].as_i64().unwrap() as usize;
    assert_eq!(poll["choices"][mine]["votes"], "2");
    assert_eq!(poll["choices"][1 - mine]["votes"], "1");
    assert_eq!(sent[0].names, [["いぬ", "ねこ"][mine]]);
}

#[tokio::test]
async fn a_vote_and_the_end_of_a_poll_elsewhere_at_once_agree() {
    let ctx = start().await;
    let sent = Outbox::default();
    ctx.notes.set_remote_votes(Arc::new(sent.clone()));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, _) = first_poll(&ctx, &me).await;
    let over = closed(asked);
    let (voted, _) = tokio::join!(vote(&ctx, &me, &id, 0), store(&ctx, &over, true));
    let taken = voted.is_ok();
    if let Err(reason) = voted {
        assert_eq!(reason, "POLL_CLOSED");
    }
    assert_eq!(sent.0.lock().unwrap().len(), usize::from(taken));
    let (_, poll) = first_poll(&ctx, &me).await;
    assert_eq!(poll["myChoices"].is_null(), !taken);
    // The last counts are its server's, not ours plus one.
    assert_eq!(poll["choices"][0]["votes"], "1");
    assert_eq!(poll["closed"], true);
}

#[tokio::test]
async fn a_vote_is_for_the_choices_that_were_read() {
    let ctx = start().await;
    let sent = Outbox::default();
    ctx.notes.set_remote_votes(Arc::new(sent.clone()));
    let (me, stranger) = (ctx.member("me").await, ctx.member("stranger").await);
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, read) = first_poll(&ctx, &me).await;
    assert_eq!(poll(&ctx, &me, &id).await.unwrap(), read);
    assert_eq!(poll(&ctx, &stranger, &id).await.unwrap_err(), "NOTE_NOT_FOUND", "who does not read bob");

    // Newer counts and an end are no other choices.
    let mut counted = asking(asked.clone(), [Some(8), Some(9)]);
    if let remote_polls::Polled::Poll(poll) = &mut counted.poll {
        poll.ends_at = Some(chrono::Utc::now() + chrono::Duration::hours(1));
    }
    store(&ctx, &counted, true).await;
    assert_eq!(poll(&ctx, &me, &id).await.unwrap()["choicesVersion"], read["choicesVersion"]);

    store(&ctx, &changed(asked), true).await;
    assert_eq!(vote_in(&ctx, &me, &id, &read, 1).await.unwrap_err(), "POLL_CHANGED");
    assert_eq!(vote_in(&ctx, &me, &id, &json!({ "choicesVersion": "" }), 1).await.unwrap_err(), "POLL_CHANGED");
    assert!(sent.0.lock().unwrap().is_empty());
    assert!(poll(&ctx, &me, &id).await.unwrap()["myChoices"].is_null());
    vote(&ctx, &me, &id, 1).await.unwrap();
    assert_eq!(sent.0.lock().unwrap()[0].names, ["とり"]);
}

#[tokio::test]
async fn a_vote_waits_for_a_change_under_way_and_is_refused() {
    let ctx = start().await;
    let sent = Outbox::default();
    ctx.notes.set_remote_votes(Arc::new(sent.clone()));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, read) = first_poll(&ctx, &me).await;
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    remote::store(&mut tx, &changed(asked), true).await.unwrap();
    let voting = vote_in(&ctx, &me, &id, &read, 1);
    tokio::pin!(voting);
    let waited = tokio::time::timeout(Duration::from_millis(300), &mut voting).await;
    assert!(waited.is_err(), "decided before the change was: {waited:?}");
    tx.commit().await.unwrap();
    assert_eq!(voting.await.unwrap_err(), "POLL_CHANGED");
    assert!(sent.0.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_change_waits_for_a_vote_under_way_and_forgets_it() {
    let ctx = start().await;
    let (sent, reached, go_on) = (Outbox::default(), Arc::default(), Arc::<tokio::sync::Notify>::default());
    let slow = Slow { outbox: sent.clone(), reached: Arc::clone(&reached), go_on: Arc::clone(&go_on) };
    ctx.notes.set_remote_votes(Arc::new(slow));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, read) = first_poll(&ctx, &me).await;
    let changing = async {
        reached.notified().await;
        let other = changed(asked);
        let change = store(&ctx, &other, true);
        tokio::pin!(change);
        assert!(tokio::time::timeout(Duration::from_millis(300), &mut change).await.is_err(), "it did not wait");
        go_on.notify_one();
        change.await;
    };
    let (voted, ()) = tokio::join!(vote_in(&ctx, &me, &id, &read, 1), changing);
    voted.unwrap();
    // Taken for what it said, and not sent any more: the poll asks something else.
    let sent = sent.0.lock().unwrap().remove(0);
    assert_eq!(sent.names, ["ねこ"]);
    assert!(!remote_polls::vote_stands(&ctx.app.core, sent.id).await.unwrap());
    let now = poll(&ctx, &me, &id).await.unwrap();
    assert!(now["myChoices"].is_null() && now["choices"][1]["votes"] == "1", "{now}");
}

#[tokio::test]
async fn voters_hear_once_that_a_poll_elsewhere_is_over() {
    let ctx = start().await;
    ctx.notes.set_remote_votes(Arc::new(Outbox::default()));
    let (me, idle) = (ctx.member("me").await, ctx.member("idle").await);
    let name = unique("bob");
    for user in [&me, &idle] {
        reads(&ctx, user, &name).await;
    }
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, _) = first_poll(&ctx, &me).await;
    vote(&ctx, &me, &id, 1).await.unwrap();
    let told = async || {
        let events = ctx.app.events("notify.requested").await;
        let ours = events.into_iter().filter(|event| event.data["data"]["note_id"] == id.as_str());
        ours.map(|event| event.data).collect::<Vec<_>>()
    };
    ctx.notes.close_remote_polls().await.unwrap();
    assert!(told().await.is_empty(), "it still runs");
    store(&ctx, &closed(asked.clone()), true).await;
    ctx.notes.close_remote_polls().await.unwrap();
    store(&ctx, &closed(asked), true).await;
    ctx.notes.close_remote_polls().await.unwrap();
    let told = told().await;
    assert_eq!(told.len(), 1, "{told:?}");
    assert_eq!(told[0]["kind"], "notes.poll_ended");
    assert_eq!(told[0]["path"], format!("/fediverse/@{name}@m.example"));
}

#[tokio::test]
async fn a_reported_poll_elsewhere_carries_its_choices_and_leaves_with_the_post() {
    let ctx = start().await;
    ctx.notes.set_remote_votes(Arc::new(Outbox::default()));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    store(&ctx, &asking(post(&name, "どっち"), [Some(1), Some(1)]), false).await;
    let (id, _) = first_poll(&ctx, &me).await;
    vote(&ctx, &me, &id, 1).await.unwrap();
    let note = SubjectType::SUBJECT_TYPE_NOTE;
    let info = ctx.app.core.subjects.resolve_for_report(note, &id, Some(me.id)).await.unwrap();
    assert!(info.title.contains("いぬ / ねこ"), "{}", info.title);
    let removal =
        json!({ "subject_type": note as i32, "subject_id": id, "reason": "spam", "moderator_id": Uuid::now_v7() });
    ctx.notes.handle_event(event("admin.content.removed", removal)).await.unwrap();
    let left: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM note_remote_polls WHERE note_id = $1)
              + (SELECT count(*) FROM note_remote_poll_votes WHERE note_id = $1)",
    )
    .bind(id.parse::<Uuid>().unwrap())
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}

#[tokio::test]
async fn votes_elsewhere_are_exported_and_go_with_the_account() {
    let ctx = start().await;
    ctx.notes.set_remote_votes(Arc::new(Outbox::default()));
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let asked = asking(post(&name, "どっち"), [Some(1), Some(1)]);
    store(&ctx, &asked, false).await;
    let (id, _) = first_poll(&ctx, &me).await;
    vote(&ctx, &me, &id, 1).await.unwrap();
    let exporter = ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "notes").unwrap();
    let export = exporter.export(me.id).await.unwrap();
    let votes = &export["remote_poll_votes"];
    assert_eq!((&votes[0]["post"], &votes[0]["choices"]), (&json!(asked.url), &json!(["ねこ"])), "{export:?}");

    ctx.notes.handle_event(event("identity.user.deleted", json!({ "user_id": me.id }))).await.unwrap();
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM note_remote_poll_votes WHERE user_id = $1")
        .bind(me.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
}
