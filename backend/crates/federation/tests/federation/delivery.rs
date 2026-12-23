//! From notes to the followers' servers: Create, Update, Delete, and the farewell.
use serde_json::json;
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
    // What it said is gone from the delivery log too.
    assert_eq!(logged_text(&ctx, note).await, "");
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
    ctx.fed.note_reach_changed(note, yui.id).await.unwrap();
    assert_eq!(logged_text(&ctx, note).await, "");
}

#[tokio::test]
async fn a_suspension_says_goodbye_and_stays_off() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let event = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "identity.user.banned".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": yui.id }),
    };
    ctx.fed.on_account_event(&event).await.unwrap();
    ctx.fed.on_account_event(&event).await.unwrap();
    // The farewell goes out although the account is suspended.
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    assert_eq!(remote.activities().last().unwrap()["type"], "Delete");
    assert_eq!(ctx.follower_count(&yui).await, 0);
    // Lifted: the account is back, federation stays off until its owner turns it on.
    sqlx::query("UPDATE users SET banned_at = NULL WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let settings = ctx.rpc("GetFederationSettings", Some(&yui), json!({})).await.unwrap();
    assert_eq!(settings["settings"]["enabled"], serde_json::Value::Null);
    assert_eq!(ctx.get(&ctx.actor_path(&yui).await).await.status, 404);
}

#[tokio::test]
async fn an_adult_found_to_be_a_minor_leaves_with_their_bots() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let given = |minor: bool| tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "identity.user.birthdate_given".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": yui.id, "minor": minor, "replaces": "adult" }),
    };
    // Still an adult, or an adult again by the time the event comes.
    ctx.fed.on_account_event(&given(false)).await.unwrap();
    ctx.fed.on_account_event(&given(true)).await.unwrap();
    assert_eq!(ctx.follower_count(&yui).await, 1);

    let bot = ctx.federating("bot").await;
    for (sql, id) in [
        ("UPDATE users SET birthdate = current_date - interval '14 years' WHERE id = $1", yui.id),
        ("UPDATE users SET bot = true, birthdate = NULL WHERE id = $1", bot.id),
    ] {
        sqlx::query(sql).bind(id).execute(&ctx.app.core.db).await.unwrap();
    }
    sqlx::query("UPDATE users SET bot_owner_id = $2 WHERE id = $1")
        .bind(bot.id)
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.on_account_event(&given(true)).await.unwrap();
    ctx.fed.on_account_event(&given(true)).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    assert_eq!(remote.activities().last().unwrap()["type"], "Delete");
    let on: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_accounts WHERE enabled AND user_id = ANY($1)")
        .bind([yui.id, bot.id].as_slice())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(on, 0);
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
    let before = remote.received().len();
    let mut sent = Vec::new();
    for (id, kind, _) in ctx.pending(&yui).await {
        let outcome = off.deliver(id).await.unwrap().unwrap();
        sent.push((kind, matches!(outcome, tokuly_federation::delivery::Outcome::Delivered)));
    }
    assert_eq!(sent, [("create".to_owned(), false), ("delete".to_owned(), true)]);
    assert_eq!(remote.received().len(), before + 1);
    // The account's farewell, decided after the switch, goes out too.
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let banned = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: "identity.user.banned".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": yui.id }),
    };
    off.on_account_event(&banned).await.unwrap();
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

/// What an instance of the release before stores and schedules while an
/// upgrade is rolled out, and what the migration does with what waited then.
#[tokio::test]
async fn deliveries_of_the_release_before_become_jobs() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let db = &ctx.app.core.db;
    let id: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, next_attempt_at)
         VALUES ($1, 'accept', 'https://old.example/1', 'https://old.example/inbox', '{}', now() + interval '2 minutes')
         RETURNING id",
    )
    .bind(yui.id)
    .fetch_one(db)
    .await
    .unwrap();
    let next = jobs_of(&ctx, &yui).await;
    assert!(next.len() == 1 && (60.0..=121.0).contains(&next[0]), "{next:?}");
    sqlx::query(
        "UPDATE federation_deliveries SET status = 'retrying', attempt_count = 3, next_attempt_at = now() + interval '16 minutes'
         WHERE id = $1",
    )
    .bind(id)
    .execute(db)
    .await
    .unwrap();
    let next = jobs_of(&ctx, &yui).await;
    assert!(next.len() == 1 && (900.0..=961.0).contains(&next[0]), "{next:?}");
    let (batch, waits, swept): (uuid::Uuid, bool, bool) = sqlx::query_as(
        "SELECT batch, retry_at > now(), next_attempt_at IS NOT NULL FROM federation_deliveries WHERE id = $1",
    )
    .bind(id)
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!((batch, waits, swept), (id, true, false), "a batch of one; the old sweep finds nothing");
    // The payload it put on the bus names the same batch.
    let job: tokuly_federation::delivery::DeliverJob = serde_json::from_value(json!({ "delivery_id": id })).unwrap();
    assert_eq!(job.batch, id);
}

/// What waited when the release that brings the jobs was installed: each gets
/// one job at its own time, however often the migration is run.
#[tokio::test]
async fn deliveries_that_waited_for_the_sweep_are_carried_over_once() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let db = &ctx.app.core.db;
    let mut before = db.begin().await.unwrap();
    // As the release before stored them: without the trigger.
    sqlx::query("SET LOCAL session_replication_role = replica").execute(&mut *before).await.unwrap();
    sqlx::query(
        "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, attempt_count, next_attempt_at)
         SELECT $1, 'accept', format('https://old.example/%s/%s', $1, n), 'https://old.example/inbox', '{}',
                CASE WHEN n > 450 THEN 'delivered' WHEN n % 2 = 0 THEN 'retrying' ELSE 'pending' END, n % 2,
                CASE WHEN n > 450 THEN NULL ELSE now() + interval '1 hour' END
         FROM generate_series(1, 460) n",
    )
    .bind(yui.id)
    .execute(&mut *before)
    .await
    .unwrap();
    before.commit().await.unwrap();
    for _ in 0..2 {
        let migration = include_str!("../../../../migrations/2611_federation_delivery_carry_over.sql");
        sqlx::raw_sql(migration).execute(db).await.unwrap();
        let next = jobs_of(&ctx, &yui).await;
        assert_eq!(next.len(), 450, "one each, over several steps");
        assert!(next.iter().all(|due| (3500.0..=3601.0).contains(due)), "at its own time");
    }
    let (own, waits, swept, settled): (i64, i64, i64, i64) = sqlx::query_as(
        "SELECT count(*) FILTER (WHERE batch = id), count(*) FILTER (WHERE retry_at > now()),
                count(next_attempt_at), count(*) FILTER (WHERE status = 'delivered' AND batch IS NULL)
         FROM federation_deliveries WHERE user_id = $1",
    )
    .bind(yui.id)
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!((own, waits, swept, settled), (450, 225, 0, 10));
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
