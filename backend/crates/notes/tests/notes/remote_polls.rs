//! Polls of posts from other servers (`tokuly_notes::remote_polls`): one vote each, sent once, counted by their server,
//! whose documents the federation domain's tests read.
use std::sync::{Arc, Mutex};

use serde_json::{Value, json};
use tokuly_core::prelude::*;
use tokuly_notes::{remote::RemotePost, remote_polls};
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

/// Votes leave through this, and stay in it.
#[derive(Clone, Default)]
struct Outbox(Arc<Mutex<Vec<remote_polls::RemoteVote>>>);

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

async fn vote(ctx: &Ctx, user: &TestUser, note_id: &str, choice: i32) -> Result<Value, String> {
    let request = json!({ "noteId": note_id, "choices": [choice] });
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
