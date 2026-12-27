//! What happens to a note while it goes out, and what is said of it before a server is done with what it took.
use std::time::Duration;

use serde_json::{Value, json};
use tokuly_core::{jobs::JobKind, prelude::*};
use tokuly_federation::{TallyChange, delivery::Outcome};
use tokuly_testkit::TestUser;

use crate::{
    common::*,
    own_polls::{ALWAYS, SlowOnce, asking, close, counts, tell_counts, voted},
};

/// A poll of `user`'s nobody elsewhere has heard of.
async fn written(ctx: &Ctx, user: &TestUser) -> Uuid {
    let poll = json!({ "choices": ["海", "山"], "durationSeconds": "3600", "resultsVisibility": ALWAYS });
    let note = json!({ "text": "どっち？", "visibility": "VISIBILITY_PUBLIC", "poll": poll });
    ctx.notes("CreateNote", user, note).await["note"]["id"].as_str().unwrap().parse().unwrap()
}

/// `name`, who has an account here, votes for the first choice.
async fn votes(ctx: &Ctx, name: &str, note: Uuid) {
    let voter = ctx.app.user(name).await;
    let get = json!({ "noteId": note });
    let read: Value = ctx.app.call("tokuly.notes.v1.NoteService/GetPoll", Some(&voter), &get).await.unwrap();
    let vote = json!({ "noteId": note, "choices": [0], "choicesVersion": read["poll"]["choicesVersion"] });
    let _: Value = ctx.app.call("tokuly.notes.v1.NoteService/VotePoll", Some(&voter), &vote).await.unwrap();
}

/// Publishes `note` of `user`; `meanwhile` happens when it was read and nobody was told of it yet.
async fn publish_while(ctx: &Ctx, user: &TestUser, note: Uuid, meanwhile: impl Future<Output = ()>) {
    let slow = SlowOnce::of(ctx);
    let change = async {
        slow.read.notified().await;
        meanwhile.await;
        slow.go_on.notify_one();
    };
    let (published, ()) = tokio::join!(ctx.fed.note_posted(note, user.id), change);
    published.unwrap();
}

async fn delete(ctx: &Ctx, user: &TestUser, note: Uuid) {
    ctx.notes("DeleteNote", user, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, user.id).await.unwrap();
}

/// Whether the withdrawal of `note` that was sent goes again in about three minutes; `None`: it does not.
async fn goes_again(ctx: &Ctx, note: Uuid) -> Option<bool> {
    sqlx::query_scalar(
        "SELECT retry_at BETWEEN now() + interval '170 seconds' AND now() + interval '3 minutes' FROM federation_deliveries
         WHERE note_id = $1 AND kind = 'delete' AND status = 'retrying' AND sent_at IS NOT NULL",
    )
    .bind(note)
    .fetch_optional(&ctx.app.core.db)
    .await
    .unwrap()
}

/// How many inboxes count as holding `note`.
async fn held(ctx: &Ctx, note: Uuid) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_note_inboxes WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// What `remote` was told of notes: the kinds.
fn told(remote: &Remote) -> Vec<String> {
    let kinds = remote.activities().into_iter().map(|activity| activity["type"].as_str().unwrap().to_owned());
    kinds.filter(|kind| ["Create", "Update", "Delete"].contains(&kind.as_str())).collect()
}

/// Makes the attempts that are due at once, whatever the servers are still busy with.
async fn attempt(ctx: &Ctx, user: &TestUser) {
    for (id, ..) in ctx.pending(user).await {
        ctx.fed.deliver(id).await.unwrap();
    }
}

#[tokio::test]
async fn a_vote_cast_while_its_poll_goes_out_is_told() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = written(&ctx, &yui).await;
    publish_while(&ctx, &yui, note, votes(&ctx, "mio", note)).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(counts(&remote.kept_poll(note).unwrap()), [Some(0), Some(0)]);
    // With the votes of the next minutes, and once.
    let due = tell_counts(&ctx, &yui, note).await.expect("queued");
    assert!(due > now() + chrono::Duration::minutes(2), "{due}");
    ctx.deliver_all(&yui).await;
    assert_eq!(counts(&remote.kept_poll(note).unwrap()), [Some(1), Some(0)]);
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert!(tell_counts(&ctx, &yui, note).await.is_none());
}

/// The vote was counted before the poll went out, and is there only after.
#[tokio::test]
async fn a_poll_goes_out_after_the_votes_that_did_not_find_it_published() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = written(&ctx, &yui).await;
    let mut vote = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("UPDATE note_polls SET votes = '{1,0}', voter_count = 1 WHERE note_id = $1")
        .bind(note)
        .execute(&mut *vote)
        .await
        .unwrap();
    let change = TallyChange { note_id: note, voter: None, public: true, ended: false };
    ctx.fed.tally_changed(&mut vote, &change).await.unwrap();
    let voting = async {
        tokio::time::sleep(Duration::from_millis(500)).await;
        vote.commit().await.unwrap();
    };
    let (published, ()) = tokio::join!(ctx.fed.note_posted(note, yui.id), voting);
    published.unwrap();
    ctx.deliver_all(&yui).await;
    tell_counts(&ctx, &yui, note).await.expect("queued");
    ctx.deliver_all(&yui).await;
    assert_eq!(counts(&remote.kept_poll(note).unwrap()), [Some(1), Some(0)]);
}

#[tokio::test]
async fn a_poll_that_ends_while_it_goes_out_is_told_as_ended() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = written(&ctx, &yui).await;
    let ending = async {
        votes(&ctx, "mio", note).await;
        close(&ctx, note).await;
    };
    publish_while(&ctx, &yui, note, ending).await;
    ctx.deliver_all(&yui).await;
    tell_counts(&ctx, &yui, note).await.expect("queued");
    ctx.deliver_all(&yui).await;
    let poll = remote.kept_poll(note).unwrap();
    assert!(poll["closed"].is_string(), "{poll}");
    assert_eq!(counts(&poll), [Some(1), Some(0)]);
}

#[tokio::test]
async fn an_edit_while_the_note_goes_out_is_told_once() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    let editing = async {
        ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
        ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    };
    publish_while(&ctx, &yui, note, editing).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(told(&remote), ["Create", "Update"]);
    assert_eq!(remote.last_of("Update")["object"]["content"], "<p>直した</p>");
    // Its event comes again.
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
}

#[tokio::test]
async fn a_note_deleted_while_it_goes_out_is_withdrawn() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    let deleting = async {
        ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
        ctx.fed.note_deleted(note, yui.id).await.unwrap();
    };
    publish_while(&ctx, &yui, note, deleting).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(told(&remote), ["Delete"], "it never got there");
}

/// Misskey answers before it has the note, and drops what is about a note it does not have.
#[tokio::test]
async fn what_is_said_of_a_note_waits_until_the_server_is_done_with_what_it_took() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = written(&ctx, &yui).await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    attempt(&ctx, &yui).await;
    voted(&ctx, &remote, "bob", &yui, note, "海").await;
    tell_counts(&ctx, &yui, note).await.unwrap();
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create"]);
    let waits: (bool, i32) = sqlx::query_as(
        "SELECT retry_at BETWEEN now() + interval '50 seconds' AND now() + interval '1 minute', attempt_count
         FROM federation_deliveries WHERE note_id = $1 AND kind = 'update'",
    )
    .bind(note)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(waits, (true, 0), "a minute from when it was taken");
    // Not only the time of the attempt has to come.
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create"]);
    ctx.time_passes(&yui).await;
    ctx.all_is_worked_through(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Update"]);

    // Its deletion waits for nothing. The counts were taken just now, so it goes once more.
    delete(&ctx, &yui, note).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Update", "Delete"]);
    assert_eq!(goes_again(&ctx, note).await, Some(true));
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Update", "Delete", "Delete"]);
    assert!(ctx.pending(&yui).await.is_empty());
}

/// Who posted what they should not have takes it back at once. A server that was not done with the note forgets that,
/// and hears it a second time when it is.
#[tokio::test]
async fn a_note_deleted_right_after_it_was_posted_is_withdrawn_at_once_and_once_more() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "まちがえた", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    attempt(&ctx, &yui).await;
    delete(&ctx, &yui, note).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete"]);
    assert_eq!(goes_again(&ctx, note).await, Some(true), "about three minutes after the note");
    // The server counts as holding the note until then, and nothing goes before.
    assert_eq!(held(&ctx, note).await, 1);
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete"]);
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete", "Delete"]);
    // The same one: a server that keeps the IDs of what it took has nothing new.
    let ids: Vec<Value> = remote.activities().into_iter().filter(|a| a["type"] == "Delete").collect();
    assert_eq!(ids[0]["id"], ids[1]["id"]);
    assert!(ctx.pending(&yui).await.is_empty());
    assert_eq!(held(&ctx, note).await, 0);
}

#[tokio::test]
async fn a_note_that_got_there_long_ago_is_withdrawn_once() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let (note, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    delete(&ctx, &yui, note).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete"]);
    assert_eq!(goes_again(&ctx, note).await, None);
    assert_eq!(held(&ctx, note).await, 0);
}

/// No answer, or one that does not say: the server may have the note all the same.
#[tokio::test]
async fn a_note_that_may_have_been_taken_is_withdrawn_twice_too() {
    let ctx = start_with(tokuly_federation::FederationConfig { timeout_seconds: 1, ..config() }).await;
    let (yui, remote) = asking(&ctx).await;
    for no_answer in [true, false] {
        let note = ctx.post(&yui, "まちがえた", "VISIBILITY_PUBLIC").await;
        ctx.fed.note_posted(note, yui.id).await.unwrap();
        let (create, ..) = ctx.pending(&yui).await.remove(0);
        remote.takes(Duration::from_secs(if no_answer { 3 } else { 0 }));
        remote.away(!no_answer);
        let outcome = ctx.fed.deliver(create).await.unwrap();
        assert!(matches!(outcome, Some(Outcome::Unclear(_))), "{outcome:?}");
        remote.takes(Duration::ZERO);
        remote.away(false);
        let before = told(&remote).len();
        delete(&ctx, &yui, note).await;
        attempt(&ctx, &yui).await;
        assert_eq!(goes_again(&ctx, note).await, Some(true));
        ctx.time_passes(&yui).await;
        attempt(&ctx, &yui).await;
        assert_eq!(told(&remote)[before..], ["Delete", "Delete"], "and never the note");
        assert!(ctx.pending(&yui).await.is_empty());
    }
}

/// Other notes and other servers are not held up.
#[tokio::test]
async fn a_note_waits_for_no_other_note_and_no_other_server() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let (note, _) = published(&ctx, &yui).await;
    let other = Remote::start().await;
    follower(&ctx, &yui, &other, "alice").await;
    let next = ctx.post(&yui, "つぎ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(next, yui.id).await.unwrap();
    attempt(&ctx, &yui).await;
    assert_eq!((told(&remote).len(), told(&other).len()), (2, 1));
    ctx.all_is_worked_through(&yui).await;
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    attempt(&ctx, &yui).await;
    assert_eq!((told(&remote).len(), told(&other).len()), (3, 2));
}

#[tokio::test]
async fn a_deletion_does_not_wait_for_the_note_that_is_being_sent() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let (create, ..) = ctx.pending(&yui).await.remove(0);
    remote.takes(Duration::from_secs(2));
    let deleting = async {
        tokio::time::sleep(Duration::from_millis(700)).await;
        remote.takes(Duration::ZERO);
        delete(&ctx, &yui, note).await;
        let (delete, ..) = ctx.pending(&yui).await.into_iter().find(|(_, kind, _)| kind == "delete").unwrap();
        ctx.fed.deliver(delete).await.unwrap()
    };
    let (sent, deleted) = tokio::join!(ctx.fed.deliver(create), deleting);
    assert_eq!((sent.unwrap(), deleted), (Some(Outcome::Delivered), Some(Outcome::Delivered)));
    assert_eq!(told(&remote), ["Delete", "Create"], "this server would keep the note");
    assert_eq!(goes_again(&ctx, note).await, Some(true));
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Delete", "Create", "Delete"]);
    assert!(ctx.pending(&yui).await.is_empty());
}

async fn show(ctx: &Ctx, user: &TestUser, note: Uuid, visibility: &str) {
    ctx.notes("SetNoteVisibility", user, json!({ "noteId": note, "visibility": visibility })).await;
    ctx.fed.note_reach_changed(note, user.id).await.unwrap();
}

/// Everyone's again right after its deletion was taken: it is not to arrive before that is done.
#[tokio::test]
async fn a_note_that_comes_back_waits_for_its_last_deletion() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    attempt(&ctx, &yui).await;
    show(&ctx, &yui, note, "VISIBILITY_FRIENDS").await;
    attempt(&ctx, &yui).await;
    // Two minutes later: the first is long done with, the second still to come.
    sqlx::query("UPDATE federation_deliveries SET sent_at = sent_at - interval '2 minutes' WHERE note_id = $1")
        .bind(note)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    show(&ctx, &yui, note, "VISIBILITY_PUBLIC").await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete"]);
    let after_the_second: bool = sqlx::query_scalar(
        "SELECT c.retry_at >= d.retry_at + interval '1 minute' FROM federation_deliveries c JOIN federation_deliveries d USING (note_id)
         WHERE c.note_id = $1 AND c.kind = 'create' AND c.generation = 2 AND d.kind = 'delete'",
    )
    .bind(note)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(after_the_second);
    // The second is still sent, though the note is everyone's again, and the note only a minute after it.
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete", "Delete"]);
    ctx.time_passes(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete", "Delete"]);
    ctx.time_passes(&yui).await;
    ctx.all_is_worked_through(&yui).await;
    attempt(&ctx, &yui).await;
    assert_eq!(told(&remote), ["Create", "Delete", "Delete", "Create"]);
    // It was not known to be gone there when the note came back.
    ctx.time_passes(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update"]);
    assert!(ctx.pending(&yui).await.is_empty());
    assert_eq!(held(&ctx, note).await, 1);
    let queued: i64 = sqlx::query_scalar("SELECT count(*) FROM graphile_worker._private_jobs WHERE key = $1")
        .bind(format!("{}:{note}", JobKind::worker("federation.tell_counts").name()))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(queued, 0);
}

/// An edit that names somebody on another server while the note goes out: they get it too.
#[tokio::test]
async fn who_is_named_while_the_note_goes_out_is_sent_it() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let other = Remote::start().await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    let naming = async {
        let text = format!("@carol@{} きてね", other.host());
        ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": text })).await;
        ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    };
    publish_while(&ctx, &yui, note, naming).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(told(&remote), ["Create", "Update"]);
    assert_eq!(told(&other), ["Update"]);
}

/// Narrowed and everyone's again while it goes out: it is out, once.
#[tokio::test]
async fn a_note_narrowed_and_widened_while_it_goes_out_is_out() {
    let ctx = start().await;
    let (yui, remote) = asking(&ctx).await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    let changing = async {
        for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_PUBLIC"] {
            show(&ctx, &yui, note, visibility).await;
        }
    };
    publish_while(&ctx, &yui, note, changing).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(told(&remote), ["Create"]);
}
