//! From notes to the followers' servers: Create, Update, Delete, and the farewell.
use serde_json::json;
use tokuly_testkit::TestUser;

use crate::common::*;

/// `yui` federating with one follower, `alice` on the remote server (Accept already sent).
async fn followed(ctx: &Ctx, remote: &Remote) -> TestUser {
    let yui = ctx.federating("yui").await;
    let follow = remote.follow("alice", &ctx.actor_url(&yui));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
    assert_eq!(ctx.deliver_all(&yui).await, ["accept"]);
    yui
}

#[tokio::test]
async fn public_notes_go_out_and_nothing_else_does() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;

    let public = ctx.post(&yui, "おはよう!", "VISIBILITY_PUBLIC").await;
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
    let pem =
        ctx.get(&format!("/ap/users/{}", yui.id)).await.body["publicKey"]["publicKeyPem"].as_str().unwrap().to_owned();
    assert!(create.signed_by(&pem));
    let activity = create.activity();
    assert_eq!(activity["type"], "Create");
    assert_eq!(activity["object"]["content"], "<p>おはよう!</p>");
    assert_eq!(activity["object"]["attributedTo"], ctx.actor_url(&yui));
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
    ctx.fed.note_reach_changed(note, yui.id).await.unwrap();
    ctx.fed.note_reach_changed(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    let delete = remote.activities().last().unwrap().clone();
    assert_eq!((delete["type"].as_str(), delete["object"]["type"].as_str()), (Some("Delete"), Some("Tombstone")));
    let gone = ctx.get(&format!("/ap/notes/{note}")).await;
    assert_eq!((gone.status.as_u16(), gone.body["type"].as_str()), (410, Some("Tombstone")));

    // Public again: published again, as a new Create.
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": "VISIBILITY_PUBLIC" })).await;
    ctx.fed.note_reach_changed(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let creates: Vec<_> = remote.activities().into_iter().filter(|a| a["type"] == "Create").collect();
    assert_eq!(creates.len(), 2);
    assert_ne!(creates[0]["id"], creates[1]["id"]);

    // Deleted for good.
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    assert_eq!(ctx.get(&format!("/ap/notes/{note}")).await.status, 410);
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
        (Some("Delete"), Some(ctx.actor_url(&yui).as_str()))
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
    sqlx::query("UPDATE federation_remote_actors SET shared_inbox = 'http://127.0.0.1:9/inbox' WHERE uri = $1")
        .bind(remote.actor("alice"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let note = ctx.post(&yui, "届くかな", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let (id, _, _) = ctx.pending(&yui).await.remove(0);
    assert!(matches!(ctx.fed.deliver(id).await.unwrap(), Some(tokuly_federation::delivery::Outcome::Retry(_))));
    let next: Option<chrono::DateTime<chrono::Utc>> =
        sqlx::query_scalar("SELECT next_attempt_at FROM federation_deliveries WHERE id = $1")
            .bind(id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(next.unwrap() > chrono::Utc::now() + chrono::Duration::seconds(30));
    assert!(matches!(ctx.fed.deliver(id).await.unwrap(), Some(tokuly_federation::delivery::Outcome::Retry(_))));
    let status: String = sqlx::query_scalar("SELECT status FROM federation_deliveries WHERE id = $1")
        .bind(id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(status, "failed");
}
