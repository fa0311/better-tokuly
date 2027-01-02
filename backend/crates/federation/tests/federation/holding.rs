//! A note's edits and its deletion reach the servers that hold it, whoever there still follows its author.
use serde_json::json;
use tokuly_federation::{Opening, delivery::Outcome};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// The inboxes that hold `note`, as far as is known here.
async fn held_at(ctx: &Ctx, note: Uuid) -> Vec<String> {
    held_in(&mut ctx.app.core.db.acquire().await.unwrap(), note).await
}

async fn held_in(conn: &mut sqlx::PgConnection, note: Uuid) -> Vec<String> {
    sqlx::query_scalar("SELECT inbox FROM federation_note_inboxes WHERE note_id = $1 ORDER BY inbox")
        .bind(note)
        .fetch_all(conn)
        .await
        .unwrap()
}

fn shared_inbox(remote: &Remote) -> String {
    format!("http://{}/inbox", remote.host())
}

async fn turn_off(ctx: &Ctx, user: &TestUser) {
    ctx.rpc("UpdateFederationSettings", Some(user), json!({ "enabled": false })).await.unwrap();
}

/// `alice` of `remote` unfollows.
async fn unfollow(ctx: &Ctx, user: &TestUser, remote: &Remote) {
    let before = ctx.follower_count(user).await;
    let undo = remote.activity("alice", "Undo", &remote.follow("alice", &ctx.actor_url(user).await));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &undo)).await.status, 202);
    assert_eq!(ctx.follower_count(user).await, before - 1);
}

#[tokio::test]
async fn whoever_got_a_note_and_left_hears_that_it_is_gone() {
    let ctx = start().await;
    let elsewhere = Remote::start().await;
    for (name, how) in
        [("yui", "unfollowed"), ("ren", "removed"), ("mio", "blocked"), ("aoi", "was blocked"), ("sora", "moved")]
    {
        let remote = Remote::start().await;
        let yui = ctx.federating(name).await;
        follower(&ctx, &yui, &remote, "alice").await;
        follower(&ctx, &yui, &elsewhere, "carol").await;
        let (note, sent) = published(&ctx, &yui).await;
        assert_eq!(sent, ["create", "create"]);
        assert_eq!(held_at(&ctx, note).await.len(), 2);

        let alice = json!({ "actorUrl": remote.actor("alice") });
        match how {
            "unfollowed" => unfollow(&ctx, &yui, &remote).await,
            "removed" => {
                let listed = ctx.rpc("ListRemoteFollowers", Some(&yui), json!({})).await.unwrap();
                let follower =
                    listed["followers"].as_array().unwrap().iter().find(|f| f.to_string().contains("alice")).unwrap();
                ctx.rpc("RemoveRemoteFollower", Some(&yui), json!({ "followerId": follower["id"] })).await.unwrap();
            }
            "blocked" => drop(ctx.rpc("BlockRemoteAccount", Some(&yui), alice).await.unwrap()),
            "was blocked" => {
                let block = remote.activity("alice", "Block", &json!(ctx.actor_url(&yui).await));
                assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &block)).await.status, 202);
            }
            _ => {
                // Moved, then refused on following again: its follow is gone here too.
                remote.succeed("alice", "movedTo", &elsewhere.actor("alice"));
                tell(&ctx, &remote, "alice").await;
                let again = remote.follow("alice", &ctx.actor_url(&yui).await);
                ctx.send(remote.signed("alice", "/ap/inbox", &again)).await;
            }
        }
        ctx.deliver_all(&yui).await;
        assert_eq!(ctx.follower_count(&yui).await, 1, "{how}: carol is left");

        // Nothing new goes there; what becomes of the note does.
        let (later, sent) = published(&ctx, &yui).await;
        assert_eq!((sent.len(), held_at(&ctx, later).await), (1, vec![shared_inbox(&elsewhere)]), "{how}");
        assert_eq!(edited(&ctx, &yui, note).await, ["update", "update"], "{how}");
        assert_eq!(remote.last_of("Update")["object"]["type"], "Note", "{how}");
        assert_eq!(deleted(&ctx, &yui, note).await, ["delete", "delete"], "{how}");
        let gone = remote.last_of("Delete");
        assert!(gone["object"]["id"].as_str().unwrap().ends_with(&note.to_string()), "{how}: {gone}");
        assert!(held_at(&ctx, note).await.is_empty(), "{how}: told, nobody holds it");
        let received = remote.received().len();
        assert_eq!(deleted(&ctx, &yui, later).await, ["delete"], "{how}: never there");
        assert_eq!(remote.received().len(), received, "{how}");
    }
}

#[tokio::test]
async fn one_shared_inbox_is_one_server_and_one_delivery() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    follower(&ctx, &yui, &remote, "carol").await;
    let (note, sent) = published(&ctx, &yui).await;
    assert_eq!(sent, ["create"]);
    assert_eq!(edited(&ctx, &yui, note).await, ["update"]);
    assert_eq!(held_at(&ctx, note).await, [shared_inbox(&remote)]);
    unfollow(&ctx, &yui, &remote).await;
    assert_eq!(deleted(&ctx, &yui, note).await, ["delete"]);
}

#[tokio::test]
async fn an_inbox_holds_a_note_from_the_first_attempt_until_the_deletion_is_taken() {
    let ctx = start_with(tokuly_federation::FederationConfig { max_attempts: 2, ..config() }).await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let db = &ctx.app.core.db;
    follower(&ctx, &yui, &remote, "alice").await;
    let silent = &format!("http://{}/inbox", tokuly_testkit::nobody_listens());
    let answers = |answers: bool| async move {
        let inbox = if answers { shared_inbox(&remote) } else { silent.clone() };
        sqlx::query("UPDATE federation_remote_actors SET shared_inbox = $2 WHERE uri = $1")
            .bind(remote.actor("alice"))
            .bind(inbox)
            .execute(db)
            .await
            .unwrap();
    };
    let retry_now = || async {
        sqlx::query("UPDATE federation_deliveries SET retry_at = now() WHERE user_id = $1 AND status = 'retrying'")
            .bind(yui.id)
            .execute(db)
            .await
            .unwrap();
    };
    answers(false).await;

    // Withdrawn before it was tried: nobody has it.
    let early = ctx.post(&yui, "やっぱりやめた", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(early, yui.id).await.unwrap();
    assert!(held_at(&ctx, early).await.is_empty());

    // Tried without an answer: it may have it.
    let (note, _) = published(&ctx, &yui).await;
    assert_eq!(held_at(&ctx, note).await, [silent.as_str()]);

    // The deletion is tried like everything. Given up on, the inbox may still have the note.
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    for _ in 0..2 {
        retry_now().await;
        for (id, kind, _) in ctx.pending(&yui).await {
            if kind == "delete" {
                assert!(matches!(ctx.fed.deliver(id).await.unwrap(), Some(Outcome::Retry(_))));
            }
        }
        assert_eq!(held_at(&ctx, note).await, [silent.as_str()]);
    }
    assert!(ctx.pending(&yui).await.iter().all(|(_, kind, _)| kind != "delete"), "given up on");
    // While one is on its way nobody is asked twice.
    for _ in 0..2 {
        ctx.fed.note_deleted(note, yui.id).await.unwrap();
        assert_eq!(ctx.pending(&yui).await.iter().filter(|(_, kind, _)| kind == "delete").count(), 1);
    }
}

#[tokio::test]
async fn a_note_that_is_everyones_again_is_another_one_and_the_withdrawal_before_still_goes() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    let show = |visibility: &'static str| {
        let request = json!({ "noteId": note, "visibility": visibility });
        let (ctx, yui) = (&ctx, &yui);
        async move {
            ctx.notes("SetNoteVisibility", yui, request).await;
            ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
        }
    };
    show("VISIBILITY_FRIENDS").await;
    // Its Delete has not gone out yet when everyone may see it again.
    show("VISIBILITY_PUBLIC").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["delete", "create"]);
    let held: Vec<i32> = sqlx::query_scalar("SELECT generation FROM federation_note_inboxes WHERE note_id = $1")
        .bind(note)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(held, [2]);
    let object = |kind| remote.last_of(kind)["object"]["id"].clone();
    assert_eq!(object("Create"), format!("{}/2", object("Delete").as_str().unwrap()));
}

/// The server of a former follower still has the first publication, the one of a new follower the second.
#[tokio::test]
async fn an_edit_goes_to_who_has_that_publication_and_waits_for_nothing_of_the_one_before() {
    let ctx = start().await;
    let (before, after) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &before, "alice").await;
    follower(&ctx, &yui, &after, "bob").await;
    let (note, _) = published(&ctx, &yui).await;
    let show = async |visibility: &str| {
        ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": visibility })).await;
        ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    };
    show("VISIBILITY_FRIENDS").await;
    unfollow(&ctx, &yui, &before).await;
    show("VISIBILITY_PUBLIC").await;
    let inbox = shared_inbox(&after);
    let pending = ctx.pending(&yui).await;
    let to_bob = |wanted: &str| pending.iter().find(|(_, kind, to)| kind == wanted && *to == inbox).unwrap().0;
    assert_eq!(pending.len(), 3, "two are told it is gone, one gets it again");
    assert_eq!(ctx.fed.deliver(to_bob("create")).await.unwrap(), Some(Outcome::Delivered));
    ctx.all_is_worked_through(&yui).await;
    // The first publication's end is told only now, a moment before the second is edited.
    assert_eq!(ctx.fed.deliver(to_bob("delete")).await.unwrap(), Some(Outcome::Delivered));
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    let updates: Vec<(Uuid, String)> =
        sqlx::query_as("SELECT id, inbox FROM federation_deliveries WHERE note_id = $1 AND kind = 'update'")
            .bind(note)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(updates.iter().map(|(_, inbox)| inbox).collect::<Vec<_>>(), [&inbox]);
    assert_eq!(ctx.fed.deliver(updates[0].0).await.unwrap(), Some(Outcome::Delivered));
}

#[tokio::test]
async fn the_farewell_and_a_new_key_reach_every_server_a_note_went_to() {
    let ctx = start().await;
    let (first, second, never) = (Remote::start().await, Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let mut notes = Vec::new();
    for remote in [&first, &second] {
        follower(&ctx, &yui, remote, "alice").await;
        notes.push(published(&ctx, &yui).await.0);
        unfollow(&ctx, &yui, remote).await;
    }
    ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor", "update_actor"]);
    ctx.time_passes(&yui).await;
    turn_off(&ctx, &yui).await;
    assert_eq!(held_at(&ctx, notes[0]).await.len(), 1, "until it is told");
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor", "delete_actor"]);
    let actor = ctx.actor_url(&yui).await;
    for remote in [&first, &second] {
        assert_eq!(remote.last_of("Delete")["object"], actor);
    }
    assert!(never.received().is_empty());
    for note in notes {
        assert!(held_at(&ctx, note).await.is_empty());
    }
}

#[tokio::test]
async fn who_liked_a_note_from_a_server_it_was_not_sent_to_hears_that_it_is_gone() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, sent) = published(&ctx, &yui).await;
    assert!(sent.is_empty());
    let mut like = remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
    like["id"] = json!(format!("{}/likes/{}", remote.actor("bob"), Uuid::now_v7()));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &like)).await.status, 202);
    // Before anything was sent there, a new key goes there too.
    ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    ctx.time_passes(&yui).await;
    assert_eq!(edited(&ctx, &yui, note).await, ["update"]);
    assert_eq!(deleted(&ctx, &yui, note).await, ["delete"]);
    assert!(held_at(&ctx, note).await.is_empty());
}

#[tokio::test]
async fn a_suspended_server_is_told_only_what_is_gone() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let moderator = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (waiting, _) = published(&ctx, &yui).await;
    let (note, _) = published(&ctx, &yui).await;
    let (kept, _) = published(&ctx, &yui).await;
    // One Delete waits when the server is suspended, another is decided after.
    ctx.notes("DeleteNote", &yui, json!({ "noteId": waiting })).await;
    ctx.fed.note_deleted(waiting, yui.id).await.unwrap();
    let suspend = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SUSPEND", "reason": "違法な内容" });
    ctx.admin("SetInstancePolicy", Some(&moderator), suspend).await.unwrap();
    assert_eq!(deleted(&ctx, &yui, note).await, ["delete", "delete"]);
    let gone = |remote: &Remote| remote.activities().iter().filter(|activity| activity["type"] == "Delete").count();
    assert_eq!(gone(&remote), 2);
    assert!(published(&ctx, &yui).await.1.is_empty());
    let received = remote.received().len();
    edited(&ctx, &yui, kept).await;
    assert_eq!(remote.received().len(), received, "no edit");
    turn_off(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(remote.last_of("Delete")["object"], ctx.actor_url(&yui).await);
}

#[tokio::test]
async fn a_withdrawal_and_the_first_attempt_at_once_leave_no_note_behind() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    for _ in 0..12 {
        let note = ctx.post(&yui, "どっちが先", "VISIBILITY_PUBLIC").await;
        ctx.fed.note_posted(note, yui.id).await.unwrap();
        let (create, ..) = ctx.pending(&yui).await.remove(0);
        // Nobody follows any more: only what is written down leads there.
        sqlx::query("DELETE FROM federation_followers WHERE user_id = $1")
            .bind(yui.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let (sent, withdrawn) = tokio::join!(ctx.fed.deliver(create), ctx.fed.note_deleted(note, yui.id));
        withdrawn.unwrap();
        let told = ctx.deliver_all(&yui).await;
        match sent.unwrap() {
            Some(Outcome::Delivered) => assert_eq!(told, ["delete"]),
            _ => assert!(told.is_empty(), "never sent"),
        }
        follower(&ctx, &yui, &remote, "alice").await;
    }
}

#[tokio::test]
async fn what_the_delivery_log_still_knows_is_brought_along() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (sent, _) = published(&ctx, &yui).await;
    let waiting = ctx.post(&yui, "まだ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(waiting, yui.id).await.unwrap();
    // Rolled back: it goes over the notes of every test, and what another one withdrew would count as held again.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("DELETE FROM federation_note_inboxes WHERE note_id = $1").bind(sent).execute(&mut *tx).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/2616_federation_note_inboxes_known.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    assert_eq!(held_in(&mut tx, sent).await, [shared_inbox(&remote)]);
    assert!(held_in(&mut tx, waiting).await.is_empty(), "it was not tried yet");
    tx.rollback().await.unwrap();
}

/// The account is locked after the note was read and before it is published. Whoever hears of the lock then finds
/// nothing published to withdraw, so the publication looks again.
#[tokio::test]
async fn a_note_whose_author_is_locked_while_it_is_published_is_withdrawn() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let note = ctx.post(&yui, "まにあわない", "VISIBILITY_PUBLIC").await;
    // The publication has read the note once it comes to this row.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("INSERT INTO federation_notes (note_id, author_id, state) VALUES ($1, $2, 'published')")
        .bind(note)
        .bind(yui.id)
        .execute(&mut *held)
        .await
        .unwrap();
    let locks = async {
        ctx.app
            .call::<_, serde_json::Value>(
                "tokuly.social.v1.FollowService/UpdateFollowSettings",
                Some(&yui),
                &json!({ "settings": { "locked": true } }),
            )
            .await
            .unwrap();
        ctx.fed.note_reach_changed(note, yui.id, Opening::Unlocked).await.unwrap();
    };
    ctx.app.once_it_waits(held, ctx.fed.note_posted(note, yui.id), locks).await.unwrap();
    let state: String = sqlx::query_scalar("SELECT state FROM federation_notes WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(state, "withdrawn");
    assert!(!ctx.deliver_all(&yui).await.contains(&"create".to_owned()), "it goes to nobody");
}

/// The worker stopped after it had published the note and before it looked again: the event comes once more, and the
/// look is made up for.
#[tokio::test]
async fn a_publication_that_broke_off_before_its_second_look_makes_up_for_it() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let note = ctx.post(&yui, "とちゅうまで", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let state = async || -> String {
        sqlx::query_scalar("SELECT state FROM federation_notes WHERE note_id = $1")
            .bind(note)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    // Suspended it is hidden, not withdrawn; locked it is nobody's there any more.
    ctx.app.set_suspended(&yui, true).await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(state().await, "published");
    ctx.app.set_suspended(&yui, false).await;
    sqlx::query("INSERT INTO follow_settings (user_id, locked) VALUES ($1, true) ON CONFLICT (user_id) DO UPDATE SET locked = true")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(state().await, "withdrawn");
}
