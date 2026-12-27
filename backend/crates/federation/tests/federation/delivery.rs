//! From notes to the followers' servers: Create, Update, Delete, and the farewell.
use serde_json::json;
use tokuly_core::adults_only;
use tokuly_proto::common::SubjectType;
use tokuly_testkit::TestUser;

use crate::common::*;

/// `yui` federating with one follower, `alice` on the remote server (Accept already sent).
async fn followed(ctx: &Ctx, remote: &Remote) -> TestUser {
    let yui = ctx.federating("yui").await;
    let follow = remote.follow("alice", &ctx.actor_url(&yui).await);
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
    assert_eq!(ctx.deliver_all(&yui).await, ["accept"]);
    yui
}

#[tokio::test]
async fn public_notes_go_out_and_nothing_else_does() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;

    let public = ctx.post(&yui, "おはよう！", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(public, yui.id).await.unwrap();
    // The event again changes nothing.
    ctx.fed.note_posted(public, yui.id).await.unwrap();
    for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_FOLLOWERS", "VISIBILITY_PRIVATE"] {
        let hidden = ctx.post(&yui, "ないしょ", visibility).await;
        ctx.fed.note_posted(hidden, yui.id).await.unwrap();
    }
    // Someone else's note named as yui's is not published.
    let other = ctx.federating("other").await;
    let theirs = ctx.post(&other, "べつのひと", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(theirs, yui.id).await.unwrap();

    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let received = remote.received();
    let create = received.last().unwrap();
    // To alice's server's shared inbox, signed by yui.
    assert_eq!(create.path, "/inbox");
    let pem = ctx.get(&ctx.actor_path(&yui).await).await.body["publicKey"]["publicKeyPem"].as_str().unwrap().to_owned();
    assert!(create.signed_by(&pem));
    let activity = create.activity();
    assert_eq!(activity["type"], "Create");
    assert_eq!(activity["object"]["content"], "<p>おはよう！</p>");
    assert_eq!(activity["object"]["attributedTo"], ctx.actor_url(&yui).await);
    assert!(
        !remote.activities().iter().any(|a| a.to_string().contains("ないしょ") || a.to_string().contains("べつのひと"))
    );
}

#[tokio::test]
async fn edits_follow_and_withdrawals_delete() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx.post(&yui, "最初", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create", "update"]);
    assert_eq!(remote.activities().last().unwrap()["object"]["content"], "<p>直した</p>");

    // Narrowed to friends: withdrawn, and the URL says gone.
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": "VISIBILITY_FRIENDS" })).await;
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    let delete = remote.activities().last().unwrap().clone();
    assert_eq!((delete["type"].as_str(), delete["object"]["type"].as_str()), (Some("Delete"), Some("Tombstone")));
    let gone = ctx.get(&format!("/ap/notes/{note}")).await;
    assert_eq!((gone.status.as_u16(), gone.body["type"].as_str()), (410, Some("Tombstone")));

    // Public again: published again, as a new Create.
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": "VISIBILITY_PUBLIC" })).await;
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let creates: Vec<_> = remote.activities().into_iter().filter(|a| a["type"] == "Create").collect();
    assert_eq!(creates.len(), 2);
    assert_ne!(creates[0]["id"], creates[1]["id"]);
    assert_ne!(creates[0]["object"]["id"], creates[1]["object"]["id"]);
    assert_eq!(creates[0]["object"]["url"], creates[1]["object"]["url"]);

    // Deleted for good.
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    for address in [format!("/ap/notes/{note}"), format!("/ap/notes/{note}/2")] {
        assert_eq!(ctx.get(&address).await.status, 410);
    }
    // What it said is gone from the delivery log too.
    assert_eq!(logged_text(&ctx, note).await, "");
}

/// Marked for adults only, by its author or by a moderator, a note is taken
/// back from the other servers; without the mark it goes out again.
#[tokio::test]
async fn a_note_for_adults_is_on_no_other_server() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx.post(&yui, "こんばんは", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);

    let subject = SubjectType::SUBJECT_TYPE_NOTE;
    let marks = ctx.app.core.subjects.marks(subject).expect("notes can be marked");
    let mut heard = Vec::new();
    let first = format!("/ap/notes/{note}");
    let second = format!("{first}/2");
    for (marked, sent, address) in [(true, "delete", &first), (false, "create", &second), (true, "delete", &second)] {
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        assert!(adults_only::mark_by_staff(&mut tx, marks, subject, note, marked).await.unwrap());
        tx.commit().await.unwrap();
        // Each event once, as the stream brings it: one told again would hide a change nobody told.
        for topic in ["subject.restricted", "subject.unrestricted"] {
            for event in ctx.app.events(topic).await {
                if event.data["subject_id"] == json!(note) && !heard.contains(&event.id) {
                    ctx.fed.on_note_event(&event).await.unwrap();
                    heard.push(event.id);
                }
            }
        }
        assert_eq!(ctx.deliver_all(&yui).await, [sent], "marked: {marked}");
        assert_eq!(ctx.get(address).await.status == 410, marked);
    }
}

/// What the delivery log still holds of a note's Creates and Updates.
async fn logged_text(ctx: &Ctx, note: uuid::Uuid) -> String {
    let rows: Vec<serde_json::Value> = sqlx::query_scalar(
        "SELECT activity FROM federation_deliveries WHERE note_id = $1 AND kind IN ('create', 'update')",
    )
    .bind(note)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(!rows.is_empty());
    rows.iter().filter_map(|activity| activity.get("object")).map(|object| object.to_string()).collect()
}

#[tokio::test]
async fn a_queued_create_is_not_sent_once_the_note_is_withdrawn() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx.post(&yui, "すぐ消す", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    let before = remote.received().len();
    ctx.deliver_all(&yui).await;
    let sent: Vec<String> =
        remote.activities()[before..].iter().map(|a| a["type"].as_str().unwrap().to_owned()).collect();
    assert_eq!(sent, ["Delete"]);
    let cancelled: String =
        sqlx::query_scalar("SELECT status FROM federation_deliveries WHERE user_id = $1 AND kind = 'create'")
            .bind(yui.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(cancelled, "cancelled");
    assert_eq!(logged_text(&ctx, note).await, "");
}

#[tokio::test]
async fn a_narrowed_note_leaves_the_log_at_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx.post(&yui, "やっぱり内緒", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;
    assert!(logged_text(&ctx, note).await.contains("やっぱり内緒"));
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": "VISIBILITY_FRIENDS" })).await;
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    assert_eq!(logged_text(&ctx, note).await, "");
}

#[tokio::test]
async fn withdrawals_still_go_out_once_the_server_stops_federating() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let kept = ctx.post(&yui, "のこる", "VISIBILITY_PUBLIC").await;
    let gone = ctx.post(&yui, "きえる", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(kept, yui.id).await.unwrap();
    ctx.fed.note_posted(gone, yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;
    // A Create still queued when the switch goes off.
    let late = ctx.post(&yui, "まにあわない", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(late, yui.id).await.unwrap();

    // The same server with federation switched off.
    let off = tokuly_federation::Federation::new(
        ctx.app.core.clone(),
        ctx.app.identity.clone(),
        tokuly_federation::FederationConfig { enabled: false, allow_loopback: true, ..Default::default() },
    )
    .unwrap();
    // A deletion after the switch: still withdrawn there.
    ctx.notes("DeleteNote", &yui, json!({ "noteId": gone })).await;
    let deleted = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "notes.note.deleted".into(),
        actor_id: Some(yui.id),
        occurred_at: chrono::Utc::now(),
        data: json!({ "note_id": gone, "author_id": yui.id, "reason": "author" }),
    };
    off.on_note_event(&deleted).await.unwrap();
    ctx.all_is_worked_through(&yui).await;
    let before = remote.received().len();
    let mut sent = Vec::new();
    for (id, kind, _) in ctx.pending(&yui).await {
        let outcome = off.deliver(id).await.unwrap().unwrap();
        sent.push((kind, matches!(outcome, tokuly_federation::delivery::Outcome::Delivered)));
    }
    assert_eq!(sent, [("create".to_owned(), false), ("delete".to_owned(), true)]);
    assert_eq!(remote.received().len(), before + 1);
    // The account's farewell, decided after the switch, goes out too.
    let deleted = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": yui.id }),
    };
    off.on_account_event(&deleted).await.unwrap();
    let (id, kind, _) = ctx.pending(&yui).await.remove(0);
    assert_eq!(kind, "delete_actor");
    assert_eq!(off.deliver(id).await.unwrap(), Some(tokuly_federation::delivery::Outcome::Delivered));
    let _ = kept;
}

#[tokio::test]
async fn turning_off_says_goodbye_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx.post(&yui, "またね", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;

    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    assert_eq!(ctx.follower_count(&yui).await, 0);
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    let farewell = remote.activities().last().unwrap().clone();
    assert_eq!(
        (farewell["type"].as_str(), farewell["object"].as_str()),
        (Some("Delete"), Some(ctx.actor_url(&yui).await.as_str()))
    );
    // New notes go nowhere.
    let later = ctx.post(&yui, "もういない", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(later, yui.id).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
}

#[tokio::test]
async fn an_erased_account_says_goodbye_too() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let event = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": yui.id }),
    };
    ctx.fed.on_account_event(&event).await.unwrap();
    ctx.fed.on_account_event(&event).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    assert_eq!(ctx.follower_count(&yui).await, 0);
}

#[tokio::test]
async fn failing_inboxes_are_retried_then_given_up() {
    let ctx = start_with(tokuly_federation::FederationConfig { max_attempts: 2, ..config() }).await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    // Alice's server moved its shared inbox somewhere that answers nothing.
    sqlx::query("UPDATE federation_remote_actors SET shared_inbox = $2 WHERE uri = $1")
        .bind(remote.actor("alice"))
        .bind(format!("http://{}/inbox", tokuly_testkit::nobody_listens()))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let note = ctx.post(&yui, "届くかな", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let (id, _, _) = ctx.pending(&yui).await.remove(0);
    assert!(matches!(ctx.fed.deliver(id).await.unwrap(), Some(tokuly_federation::delivery::Outcome::Retry(_))));
    let next: Option<chrono::DateTime<chrono::Utc>> =
        sqlx::query_scalar("SELECT retry_at FROM federation_deliveries WHERE id = $1")
            .bind(id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(next.unwrap() > chrono::Utc::now() + chrono::Duration::seconds(30));
    assert_eq!(ctx.fed.deliver(id).await.unwrap(), None, "not before its time");
    sqlx::query("UPDATE federation_deliveries SET retry_at = now() WHERE id = $1")
        .bind(id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(matches!(ctx.fed.deliver(id).await.unwrap(), Some(tokuly_federation::delivery::Outcome::Retry(_))));
    let status: String = sqlx::query_scalar("SELECT status FROM federation_deliveries WHERE id = $1")
        .bind(id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(status, "failed");
}

/// The jobs that wait for these batches: when each runs, in seconds from now.
async fn jobs_of(ctx: &Ctx, user: &TestUser) -> Vec<f64> {
    sqlx::query_scalar(
        "SELECT extract(epoch FROM j.run_at - now())::float8 FROM graphile_worker._private_jobs j
         WHERE j.key IN (SELECT 'federation.deliver:' || batch FROM federation_deliveries WHERE user_id = $1)
         ORDER BY j.run_at",
    )
    .bind(user.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn a_batch_has_one_job_which_sends_what_is_due_and_comes_back_for_the_rest() {
    let ctx = start().await;
    let (remote, other) = (Remote::start().await, Remote::start().await);
    let yui = followed(&ctx, &remote).await;
    let follow = other.follow("bob", &ctx.actor_url(&yui).await);
    assert_eq!(ctx.send(other.signed("bob", "/ap/inbox", &follow)).await.status, 202);
    ctx.deliver_all(&yui).await;
    // Bob's server is down.
    sqlx::query("UPDATE federation_remote_actors SET shared_inbox = 'http://127.0.0.1:9/inbox' WHERE uri = $1")
        .bind(other.actor("bob"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::query(
        "DELETE FROM graphile_worker._private_jobs WHERE key LIKE 'federation.deliver:%' AND key IN
                 (SELECT 'federation.deliver:' || batch FROM federation_deliveries WHERE user_id = $1)",
    )
    .bind(yui.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let note = ctx.post(&yui, "ふたつのサーバーへ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.pending(&yui).await.len(), 2);
    assert_eq!(jobs_of(&ctx, &yui).await.len(), 1, "queued with them, one for both");
    let batch: uuid::Uuid = sqlx::query_scalar("SELECT DISTINCT batch FROM federation_deliveries WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();

    let before = remote.received().len();
    ctx.fed.deliver_batch(batch).await.unwrap();
    assert_eq!(remote.received().len(), before + 1);
    let left = ctx.pending(&yui).await;
    assert_eq!(left.len(), 1, "only the server that is down");
    let next = jobs_of(&ctx, &yui).await;
    assert!(next.len() == 1 && (30.0..=61.0).contains(&next[0]), "after the pause: {next:?}");

    // The job runs again, twice at once: nothing is due, nothing is sent, and it still comes back.
    let (one, two) = tokio::join!(ctx.fed.deliver_batch(batch), ctx.fed.deliver_batch(batch));
    one.unwrap();
    two.unwrap();
    assert_eq!(remote.received().len(), before + 1);
    let attempts: i32 = sqlx::query_scalar("SELECT attempt_count FROM federation_deliveries WHERE id = $1")
        .bind(left[0].0)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!((attempts, jobs_of(&ctx, &yui).await.len()), (1, 1));

    // A process died while it was sending: its claim is waited for.
    sqlx::query("UPDATE federation_deliveries SET retry_at = NULL, claimed_at = now() WHERE id = $1")
        .bind(left[0].0)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.deliver_batch(batch).await.unwrap();
    let next = jobs_of(&ctx, &yui).await;
    assert!(next.len() == 1 && (240.0..=301.0).contains(&next[0]), "{next:?}");
}

#[tokio::test]
async fn an_audience_of_more_than_a_hundred_servers_is_several_jobs() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let host = format!("{}.example", yui.id.simple());
    sqlx::query(
        "WITH actors AS (
             INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem)
             SELECT format('https://s%s.%s/u', n, $2), format('s%s.%s', n, $2), format('https://s%s.%s/inbox', n, $2),
                    format('https://s%s.%s/u#key', n, $2), ''
             FROM generate_series(1, 230) n RETURNING uri)
         INSERT INTO federation_followers (user_id, actor_uri, follow_id) SELECT $1, uri, uri || '#follow' FROM actors",
    )
    .bind(yui.id)
    .bind(&host)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let note = ctx.post(&yui, "たくさんのサーバーへ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let mut batches: Vec<i64> =
        sqlx::query_scalar("SELECT count(*) FROM federation_deliveries WHERE user_id = $1 GROUP BY batch ORDER BY 1")
            .bind(yui.id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    batches.sort_unstable();
    assert_eq!(batches, [30, 100, 100]);
    assert_eq!(jobs_of(&ctx, &yui).await.len(), 3);
}

/// How each delivery of `note` stands, oldest first: (kind, host, status).
async fn deliveries_of(ctx: &Ctx, note: uuid::Uuid) -> Vec<(String, String, String)> {
    sqlx::query_as(
        "SELECT kind, split_part(inbox, '/', 3), status FROM federation_deliveries WHERE note_id = $1 ORDER BY id",
    )
    .bind(note)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap()
}

/// `note` of `user` reads otherwise for the `version`th time.
async fn edited_again(ctx: &Ctx, user: &TestUser, note: uuid::Uuid, version: i32) {
    ctx.notes("EditNote", user, json!({ "noteId": note, "text": format!("直した{version}") })).await;
    ctx.fed.note_edited(note, user.id, Some(version)).await.unwrap();
}

fn kinds(remote: &Remote) -> Vec<String> {
    let of_notes = |kind: &String| ["Create", "Update", "Delete"].contains(&kind.as_str());
    remote.activities().iter().map(|a| a["type"].as_str().unwrap().to_owned()).filter(of_notes).collect()
}

/// Only a `Create` that is still to come holds an edit up: not one that was given up on, nor one no longer in the log.
#[tokio::test]
async fn an_edit_does_not_wait_for_a_note_that_will_not_come() {
    let ctx = start_with(tokuly_federation::FederationConfig { max_attempts: 1, ..config() }).await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    remote.away(true);
    let (note, _) = published(&ctx, &yui).await;
    remote.away(false);
    assert_eq!(deliveries_of(&ctx, note).await[0].2, "failed");
    edited_again(&ctx, &yui, note, 1).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(kinds(&remote), ["Update"]);

    sqlx::query("DELETE FROM federation_deliveries WHERE note_id = $1")
        .bind(note)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    edited_again(&ctx, &yui, note, 2).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(kinds(&remote), ["Update", "Update"]);
}

/// Of many edits while the note waits for a server the last arrives, after the note. A server that follows since is
/// not held up by the one that is away.
#[tokio::test]
async fn edits_wait_for_the_note_at_each_server_and_the_last_one_goes() {
    let ctx = start().await;
    let (remote, later) = (Remote::start().await, Remote::start().await);
    let yui = followed(&ctx, &remote).await;
    remote.away(true);
    let (note, _) = published(&ctx, &yui).await;
    remote.away(false);
    let follow = later.follow("bob", &ctx.actor_url(&yui).await);
    assert_eq!(ctx.send(later.signed("bob", "/ap/inbox", &follow)).await.status, 202);
    for version in 1..=3 {
        edited_again(&ctx, &yui, note, version).await;
        ctx.deliver_all(&yui).await;
    }
    assert_eq!((kinds(&remote).len(), kinds(&later).len()), (0, 3));
    for _ in 0..2 {
        ctx.time_passes(&yui).await;
        ctx.deliver_all(&yui).await;
    }
    assert_eq!(kinds(&remote), ["Create", "Update"]);
    assert_eq!(remote.last_of("Update")["object"]["content"], "<p>直した3</p>");
    assert!(ctx.pending(&yui).await.is_empty());
}

/// Deleted while it and an edit wait for a server, the note never gets there.
#[tokio::test]
async fn a_note_deleted_while_an_edit_waits_for_it_does_not_arrive() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    remote.away(true);
    let (note, _) = published(&ctx, &yui).await;
    remote.away(false);
    edited_again(&ctx, &yui, note, 1).await;
    ctx.deliver_all(&yui).await;
    deleted(&ctx, &yui, note).await;
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(kinds(&remote), ["Delete"]);
    assert!(ctx.pending(&yui).await.is_empty());
}
