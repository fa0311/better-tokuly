//! A suspension hides an account on other servers until it ends; and an account another server suspended.
use serde_json::{Value, json};
use tokuly_federation::delivery::Outcome;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

async fn suspend(ctx: &Ctx, user: &TestUser) {
    ctx.set_banned(user, true).await;
    ctx.account_event(user, "banned").await;
}

async fn lift(ctx: &Ctx, user: &TestUser) {
    ctx.set_banned(user, false).await;
    ctx.account_event(user, "unbanned").await;
}

/// What waited for the end of a suspension is due now, and goes out; the kinds sent.
async fn a_while_later(ctx: &Ctx, user: &TestUser) -> Vec<String> {
    let db = &ctx.app.core.db;
    sqlx::query("UPDATE federation_deliveries SET retry_at = NULL WHERE user_id = $1 AND status = 'pending'")
        .bind(user.id)
        .execute(db)
        .await
        .unwrap();
    ctx.deliver_all(user).await
}

/// How a note waits to go out: with its suspended author, or as a job.
async fn held_notes(ctx: &Ctx, user: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_held_notes WHERE author_id = $1")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

async fn held_deliveries(ctx: &Ctx, user: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_deliveries WHERE user_id = $1 AND status = 'held'")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

async fn publish_jobs(ctx: &Ctx, note: Uuid) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM graphile_worker._private_jobs WHERE key = 'federation.publish_note:' || $1::text",
    )
    .bind(note)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

fn count(remote: &Remote, kind: &str) -> usize {
    remote.activities().iter().filter(|activity| activity["type"] == kind).count()
}

#[tokio::test]
async fn a_suspension_hides_the_account_and_its_end_brings_everything_back() {
    let ctx = start().await;
    let (remote, left) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    for server in [&remote, &left] {
        follower(&ctx, &yui, server, "alice").await;
    }
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let (note, _) = published(&ctx, &yui).await;
    // A server that holds a note is told too, whoever there still follows.
    let undo = left.activity("alice", "Undo", &left.follow("alice", &ctx.actor_url(&yui).await));
    ctx.send(left.signed("alice", "/ap/inbox", &undo)).await;
    let path = ctx.actor_path(&yui).await;
    let before = ctx.get(&path).await.body;

    suspend(&ctx, &yui).await;
    ctx.account_event(&yui, "banned").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor", "update_actor"]);
    let suspended = ctx.get(&path).await;
    assert_eq!(suspended.status, 200);
    assert_eq!(tokuly_federation::as2::check(&suspended.body), Ok(()));
    assert_eq!(suspended.body["suspended"], true);
    assert_eq!(suspended.body["@context"][2]["suspended"], "toot:suspended");
    assert_eq!((&suspended.body["name"], &suspended.body["summary"]), (&json!(yui.handle), &json!("")));
    for shown in ["icon", "image", "attachment", "published"] {
        assert!(suspended.body[shown].is_null(), "{shown}");
    }
    // Reachable: who deliveries are from, and which key signs them.
    for same in ["id", "inbox", "publicKey", "preferredUsername"] {
        assert_eq!(suspended.body[same], before[same], "{same}");
    }
    for server in [&remote, &left] {
        let told = server.last_of("Update");
        assert_eq!((&told["object"]["id"], &told["object"]["suspended"]), (&before["id"], &json!(true)));
        assert_eq!(count(server, "Delete"), 0);
    }
    assert_eq!(count(&remote, "Undo"), 0, "it still follows");
    let finger = format!("/.well-known/webfinger?resource=acct:{}@localhost:8080", yui.handle);
    assert_eq!(ctx.get(&finger).await.status, 200);
    let note_path = format!("/ap/notes/{note}");
    for hidden in ["outbox", "outbox?page=true", "followers", "following"] {
        assert_eq!(ctx.get(&format!("{path}/{hidden}")).await.status, 403, "{hidden}");
    }
    assert_eq!(ctx.get(&note_path).await.status, 403);
    // The notes domain hides the notes, whatever it says of them meanwhile.
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    assert!(ctx.deliver_all(&yui).await.is_empty());
    assert_eq!(ctx.follower_count(&yui).await, 1);

    lift(&ctx, &yui).await;
    ctx.account_event(&yui, "unbanned").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor", "update_actor"]);
    assert_eq!(ctx.get(&path).await.body, before);
    for server in [&remote, &left] {
        let told = server.last_of("Update");
        assert_eq!((&told["object"]["name"], &told["object"]["suspended"]), (&before["name"], &Value::Null));
    }
    assert_eq!(ctx.get(&note_path).await.status, 200);
    assert_eq!(ctx.follower_count(&yui).await, 1);
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);
    assert_eq!(count(&remote, "Create"), 2);
}

#[tokio::test]
async fn events_late_or_in_the_other_order_say_how_the_account_stands_now() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    // Both over before either is heard of.
    for late in ["unbanned", "banned"] {
        ctx.account_event(&yui, late).await;
    }
    assert!(ctx.deliver_all(&yui).await.is_empty());
    // The end is heard of first.
    ctx.set_banned(&yui, true).await;
    ctx.account_event(&yui, "unbanned").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(remote.last_of("Update")["object"]["suspended"], true);
    lift(&ctx, &yui).await;
    ctx.account_event(&yui, "banned").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert!(remote.last_of("Update")["object"]["suspended"].is_null());
}

#[tokio::test]
async fn an_update_from_before_the_standing_changed_is_not_sent_after() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    // The profile's, queued before the suspension; the suspension's, before its end.
    ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
    suspend(&ctx, &yui).await;
    lift(&ctx, &yui).await;
    let stale = Some(Outcome::Cancelled("the account's standing changed"));
    let [whole, suspended, last] = ctx.pending(&yui).await.try_into().unwrap();
    assert_eq!(ctx.fed.deliver(suspended.0).await.unwrap(), stale);
    ctx.set_banned(&yui, true).await;
    assert_eq!(ctx.fed.deliver(whole.0).await.unwrap(), stale);
    ctx.set_banned(&yui, false).await;
    assert_eq!(ctx.fed.deliver(last.0).await.unwrap(), Some(Outcome::Delivered));
}

#[tokio::test]
async fn an_event_that_never_came_is_made_up_for_by_the_hourly_pass() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    for (banned, told) in [(true, json!(true)), (false, Value::Null)] {
        ctx.set_banned(&yui, banned).await;
        ctx.fed.sync_standings().await.unwrap();
        ctx.fed.sync_standings().await.unwrap();
        assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
        assert_eq!(remote.last_of("Update")["object"]["suspended"], told);
    }
}

#[tokio::test]
async fn what_was_to_go_out_meanwhile_goes_out_after() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (edited, _) = published(&ctx, &yui).await;
    let queued = ctx.post(&yui, "おくる途中", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(queued, yui.id).await.unwrap();
    let unheard = ctx.post(&yui, "予約していた", "VISIBILITY_PUBLIC").await;
    let gone = ctx.post(&yui, "消える", "VISIBILITY_PUBLIC").await;
    ctx.notes("EditNote", &yui, json!({ "noteId": edited, "text": "直した" })).await;

    ctx.set_banned(&yui, true).await;
    let [create] = ctx.pending(&yui).await.try_into().unwrap();
    assert_eq!(ctx.fed.deliver(create.0).await.unwrap(), Some(Outcome::Held));
    ctx.account_event(&yui, "banned").await;
    for note in [unheard, gone] {
        ctx.fed.note_posted(note, yui.id).await.unwrap();
    }
    ctx.fed.note_edited(edited, yui.id, Some(1)).await.unwrap();
    assert_eq!(held_notes(&ctx, &yui).await, 3);
    // Staff removed one meanwhile: it never goes out.
    ctx.fed.note_deleted(gone, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(count(&remote, "Create"), 1);
    ctx.purge().await;

    lift(&ctx, &yui).await;
    // First that it is back, then the rest.
    assert_eq!(ctx.fed.deliver(create.0).await.unwrap(), None, "not due yet");
    assert_eq!(held_notes(&ctx, &yui).await, 0);
    for note in [unheard, edited] {
        assert_eq!(publish_jobs(&ctx, note).await, 1);
    }
    assert_eq!(publish_jobs(&ctx, gone).await, 0);
    ctx.fed.note_posted(unheard, yui.id).await.unwrap();
    ctx.fed.note_edited(edited, yui.id, Some(1)).await.unwrap();
    let mut sent = a_while_later(&ctx, &yui).await;
    sent.sort();
    assert_eq!(sent, ["create", "create", "update", "update_actor"]);
    assert_eq!(count(&remote, "Create"), 3);
}

/// The account is suspended after the note was read and before it is published for the first time. It is hidden, not
/// withdrawn: nobody gets it while that lasts, and its servers do after.
#[tokio::test]
async fn a_note_whose_author_is_suspended_while_it_is_first_published_waits() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let note = ctx.post(&yui, "そのとき", "VISIBILITY_PUBLIC").await;
    // The publication has read the note once it comes to this row.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("INSERT INTO federation_notes (note_id, author_id, state) VALUES ($1, $2, 'published')")
        .bind(note)
        .bind(yui.id)
        .execute(&mut *held)
        .await
        .unwrap();
    ctx.app.once_it_waits(held, ctx.fed.note_posted(note, yui.id), suspend(&ctx, &yui)).await.unwrap();
    let state: String = sqlx::query_scalar("SELECT state FROM federation_notes WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(state, "published", "a suspension takes nothing back");
    ctx.deliver_all(&yui).await;
    assert_eq!((count(&remote, "Create"), count(&remote, "Delete")), (0, 0));
    assert_eq!(held_deliveries(&ctx, &yui).await, 1);

    lift(&ctx, &yui).await;
    a_while_later(&ctx, &yui).await;
    assert_eq!((count(&remote, "Create"), count(&remote, "Delete")), (1, 0));
    assert_eq!(remote.last_of("Create")["object"]["id"].as_str().unwrap().rsplit('/').next(), Some(&*note.to_string()));
}

#[tokio::test]
async fn a_note_still_hidden_after_the_end_is_neither_withdrawn_nor_lost() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    let new = ctx.post(&yui, "あたらしい", "VISIBILITY_PUBLIC").await;
    // As the notes domain leaves them while it has not heard of the end.
    let list = |listed: bool| {
        sqlx::query("UPDATE notes SET listed = $2 WHERE author_id = $1")
            .bind(yui.id)
            .bind(listed)
            .execute(&ctx.app.core.db)
    };
    list(false).await.unwrap();
    ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
    ctx.fed.note_posted(new, yui.id).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
    assert_eq!(ctx.get(&format!("/ap/notes/{note}")).await.status, 403);
    assert_eq!(publish_jobs(&ctx, new).await, 1, "looked at again");
    list(true).await.unwrap();
    ctx.fed.note_posted(new, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
}

#[tokio::test]
async fn what_is_withdrawn_for_another_reason_meanwhile_is_withdrawn_at_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (marked, _) = published(&ctx, &yui).await;
    let (removed, _) = published(&ctx, &yui).await;
    suspend(&ctx, &yui).await;
    for (update, ..) in ctx.pending(&yui).await {
        ctx.fed.deliver(update).await.unwrap();
    }
    let mark = |on: bool| {
        sqlx::query("UPDATE notes SET adults_only = $2 WHERE id = $1").bind(marked).bind(on).execute(&ctx.app.core.db)
    };
    mark(true).await.unwrap();
    ctx.fed.note_mark_changed(marked, chrono::Utc::now()).await.unwrap();
    ctx.fed.note_deleted(removed, yui.id).await.unwrap();
    // The server took the second one just now: it is withdrawn at once all the same, and once more later.
    for (delete, kind, _) in ctx.pending(&yui).await {
        assert_eq!((kind.as_str(), ctx.fed.deliver(delete).await.unwrap()), ("delete", Some(Outcome::Delivered)));
    }
    ctx.time_passes(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    assert_eq!(ctx.get(&format!("/ap/notes/{marked}")).await.status, 410);
    // The mark goes again: the note goes out anew, after the suspension.
    mark(false).await.unwrap();
    ctx.fed.note_mark_changed(marked, chrono::Utc::now()).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
    assert_eq!(held_notes(&ctx, &yui).await, 1);
}

#[tokio::test]
async fn a_follow_meanwhile_is_answered_after() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let url = ctx.actor_url(&yui).await;
    suspend(&ctx, &yui).await;
    let mut follows = Vec::new();
    for name in ["alice", "carol"] {
        let follow = remote.follow(name, &url);
        assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &follow)).await.status, 202);
        follows.push(follow);
    }
    ctx.deliver_all(&yui).await;
    assert!(remote.received().is_empty());
    // One changes her mind.
    let undo = remote.activity("carol", "Undo", &follows[1]);
    assert_eq!(ctx.send(remote.signed("carol", "/ap/inbox", &undo)).await.status, 202);
    lift(&ctx, &yui).await;
    a_while_later(&ctx, &yui).await;
    let accepts: Vec<Value> = remote.activities().into_iter().filter(|a| a["type"] == "Accept").collect();
    assert_eq!(accepts.len(), 1);
    assert_eq!(accepts[0]["object"]["id"], follows[0]["id"]);
    assert_eq!(ctx.follower_count(&yui).await, 1);
}

#[tokio::test]
async fn an_account_erased_while_suspended_says_goodbye() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    let queued = ctx.post(&yui, "まだ", "VISIBILITY_PUBLIC").await;
    ctx.set_banned(&yui, true).await;
    ctx.account_event(&yui, "banned").await;
    ctx.fed.note_posted(queued, yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.account_event(&yui, "deleted").await;
    // Late: there is nobody left to bring back.
    ctx.account_event(&yui, "unbanned").await;
    assert_eq!(held_notes(&ctx, &yui).await, 0);
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    assert_eq!(remote.last_of("Delete")["object"], ctx.actor_url(&yui).await);
    assert_eq!(ctx.get(&ctx.actor_path(&yui).await).await.status, 404);
    assert_eq!(ctx.get(&format!("/ap/notes/{note}")).await.status, 410);
}

#[tokio::test]
async fn an_account_that_said_goodbye_before_stays_off() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    // As a suspension left it once: withdrawn like one turned off.
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    ctx.deliver_all(&yui).await;
    ctx.set_banned(&yui, true).await;
    ctx.fed.sync_standings().await.unwrap();
    lift(&ctx, &yui).await;
    assert!(ctx.pending(&yui).await.is_empty());
    let settings = ctx.rpc("GetFederationSettings", Some(&yui), json!({})).await.unwrap();
    assert_eq!(settings["settings"]["enabled"], Value::Null);
    assert_eq!(ctx.get(&ctx.actor_path(&yui).await).await.status, 404);
}

/// `bob` of `remote` posts; the status and what the reader's timeline holds after.
async fn posts(ctx: &Ctx, yui: &TestUser, remote: &Remote) -> (u16, usize) {
    let create = remote.activity("bob", "Create", &remote.note("bob", "<p>やあ</p>"));
    let status = ctx.send(remote.signed("bob", "/ap/inbox", &create)).await.status.as_u16();
    (status, ctx.timeline(yui).await.len())
}

#[tokio::test]
async fn an_account_its_own_server_suspended_is_hidden_until_that_ends() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    follower(&ctx, &yui, &remote, "bob").await;
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 1));
    let look_up = json!({ "address": format!("@bob@{}", remote.host()) });

    remote.suspend("bob", true);
    tell(&ctx, &remote, "bob").await;
    assert!(ctx.timeline(&yui).await.is_empty());
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 0));
    // Somebody who has nothing to do with it neither finds nor follows it.
    let ren = ctx.federating("ren").await;
    for (user, method) in [(&ren, "LookUpRemoteAccount"), (&ren, "FollowRemoteAccount"), (&yui, "FollowRemoteAccount")]
    {
        let request =
            if method == "LookUpRemoteAccount" { look_up.clone() } else { json!({ "actorUrl": remote.actor("bob") }) };
        assert_eq!(ctx.rpc(method, Some(user), request).await.unwrap_err(), "REMOTE_ACCOUNT_SUSPENDED");
    }
    // Both follows stand; the one from here is listed, by name only.
    assert_eq!(ctx.follower_count(&yui).await, 1);
    let listed = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap()["accounts"][0].clone();
    assert_eq!(
        (&listed["displayName"], &listed["followState"]),
        (&json!("bob (remote)"), &json!("REMOTE_FOLLOW_STATE_FOLLOWING"))
    );
    // Opened, it says the same and no more.
    let opened = ctx.rpc("LookUpRemoteAccount", Some(&yui), look_up.clone()).await.unwrap()["account"].clone();
    for shown in [&listed, &opened] {
        assert_eq!(shown["followRefusal"], SUSPENDED);
        only_named(shown);
    }
    let followers = ctx.rpc("ListRemoteFollowers", Some(&yui), json!({})).await.unwrap();
    assert_eq!(followers["followers"][0]["suspended"], true);

    remote.suspend("bob", false);
    tell(&ctx, &remote, "bob").await;
    assert_eq!(ctx.timeline(&yui).await.len(), 1, "what was dropped meanwhile stays dropped");
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 2));
    let back = ctx.rpc("LookUpRemoteAccount", Some(&yui), look_up).await.unwrap()["account"].clone();
    assert!(back["summary"].as_str().unwrap().contains("elsewhere"));
    assert!(back["followRefusal"].is_null());
    let followers = ctx.rpc("ListRemoteFollowers", Some(&yui), json!({})).await.unwrap();
    assert!(followers["followers"][0]["suspended"].is_null());
}

const SUSPENDED: &str = "REMOTE_FOLLOW_REFUSAL_ACCOUNT_SUSPENDED";

/// Nothing the account wrote or showed but its name.
fn only_named(account: &Value) {
    assert_eq!(account["displayName"], "bob (remote)");
    for hidden in ["avatar", "header", "summary", "fields", "moved", "movedTo"] {
        assert!(account[hidden].is_null(), "{hidden}: {account}");
    }
}

#[tokio::test]
async fn an_account_its_own_server_suspended_can_be_left() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    follower(&ctx, &yui, &remote, "bob").await;
    ctx.deliver_all(&yui).await;
    remote.suspend("bob", true);
    tell(&ctx, &remote, "bob").await;
    let look_up = json!({ "address": format!("@bob@{}", remote.host()) });
    let bob = json!({ "actorUrl": remote.actor("bob") });

    ctx.rpc("UnfollowRemoteAccount", Some(&yui), bob.clone()).await.unwrap();
    let following = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap();
    assert!(following["accounts"].is_null());
    assert_eq!(ctx.deliver_all(&yui).await, ["undo_follow"]);
    assert_eq!(count(&remote, "Undo"), 1);
    // It still follows: its profile opens, without a follow of it.
    let opened = ctx.rpc("LookUpRemoteAccount", Some(&yui), look_up.clone()).await.unwrap()["account"].clone();
    assert_eq!((&opened["followState"], &opened["followRefusal"]), (&Value::Null, &json!(SUSPENDED)));

    let followers = ctx.rpc("ListRemoteFollowers", Some(&yui), json!({})).await.unwrap();
    let id = followers["followers"][0]["id"].clone();
    ctx.rpc("RemoveRemoteFollower", Some(&yui), json!({ "followerId": id })).await.unwrap();
    assert_eq!(ctx.follower_count(&yui).await, 0);
    assert_eq!(ctx.deliver_all(&yui).await, ["reject"]);
    assert_eq!(
        ctx.rpc("LookUpRemoteAccount", Some(&yui), look_up.clone()).await.unwrap_err(),
        "REMOTE_ACCOUNT_SUSPENDED",
        "nothing ties them any more"
    );
    // Blocked, it can be found to lift the block.
    ctx.rpc("BlockRemoteAccount", Some(&yui), bob).await.unwrap();
    let opened = ctx.rpc("LookUpRemoteAccount", Some(&yui), look_up).await.unwrap();
    assert_eq!(opened["account"]["blocked"], true);
}

/// What is kept of the accounts of `remote` no longer counts as fresh.
async fn a_day_later(ctx: &Ctx, remote: &Remote) {
    sqlx::query("UPDATE federation_remote_actors SET fetched_at = fetched_at - interval '2 days' WHERE host = $1")
        .bind(remote.host())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn an_account_whose_server_does_not_answer_or_no_longer_has_it_can_be_left() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, ren) = (ctx.federating("yui").await, ctx.federating("ren").await);
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let look_up = json!({ "address": format!("@bob@{}", remote.host()) });
    let open = async |user: &TestUser| ctx.rpc("LookUpRemoteAccount", Some(user), look_up.clone()).await;

    // No answer says nothing about the account: it is shown as it was last known.
    a_day_later(&ctx, &remote).await;
    remote.busy("bob", true);
    let opened = open(&yui).await.unwrap()["account"].clone();
    assert!(opened["summary"].as_str().unwrap().contains("elsewhere") && opened["followRefusal"].is_null());
    assert_eq!(open(&ren).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");
    remote.busy("bob", false);

    remote.leave("bob");
    let opened = open(&yui).await.unwrap()["account"].clone();
    assert_eq!(opened["followRefusal"], "REMOTE_FOLLOW_REFUSAL_ACCOUNT_GONE");
    assert_eq!(opened["followState"], "REMOTE_FOLLOW_STATE_FOLLOWING");
    only_named(&opened);
    assert_eq!(open(&ren).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");

    // What staff here closed stays closed, tie or not.
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("bob") })).await.unwrap();
    assert_eq!(open(&yui).await.unwrap()["account"]["blocked"], true);
    sqlx::query("UPDATE federation_remote_actors SET suspended_at = now() WHERE host = $1")
        .bind(remote.host())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(open(&yui).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");
}

#[tokio::test]
async fn an_end_nobody_told_of_is_found_when_the_account_posts() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    remote.suspend("bob", true);
    tell(&ctx, &remote, "bob").await;
    remote.busy("bob", true);
    assert_eq!(posts(&ctx, &yui, &remote).await, (503, 0), "its server sends it again");
    remote.busy("bob", false);
    remote.suspend("bob", false);
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 1));
    // Suspended by staff here is another matter: no word of its server ends that.
    let id: Uuid = sqlx::query_scalar("SELECT id FROM federation_remote_actors WHERE uri = $1")
        .bind(remote.actor("bob"))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE federation_remote_actors SET suspended_at = now() WHERE id = $1")
        .bind(id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    tell(&ctx, &remote, "bob").await;
    let staff: bool = sqlx::query_scalar("SELECT suspended_at IS NOT NULL FROM federation_remote_actors WHERE id = $1")
        .bind(id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(staff);
}

#[tokio::test]
async fn the_end_of_a_suspension_and_an_attempt_at_once_leave_nothing_waiting() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    for _ in 0..12 {
        let queued = ctx.post(&yui, "どっちが先", "VISIBILITY_PUBLIC").await;
        ctx.fed.note_posted(queued, yui.id).await.unwrap();
        let unheard = ctx.post(&yui, "これも", "VISIBILITY_PUBLIC").await;
        let (create, ..) = ctx.pending(&yui).await.remove(0);
        suspend(&ctx, &yui).await;
        let (attempt, published, ()) =
            tokio::join!(ctx.fed.deliver(create), ctx.fed.note_posted(unheard, yui.id), lift(&ctx, &yui));
        attempt.unwrap();
        published.unwrap();
        assert_eq!((held_deliveries(&ctx, &yui).await, held_notes(&ctx, &yui).await), (0, 0));
        a_while_later(&ctx, &yui).await;
    }
}

#[tokio::test]
async fn only_its_own_server_says_that_an_account_is_suspended() {
    let ctx = start().await;
    let (remote, elsewhere) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 1));
    remote.suspend("bob", true);
    let suspended = remote.document("bob");
    remote.suspend("bob", false);
    // Another server's account, and another account of the same server, say it of bob.
    for server in [&elsewhere, &remote] {
        let forged = server.activity("mallory", "Update", &suspended);
        ctx.send(server.signed("mallory", "/ap/inbox", &forged)).await;
    }
    // In bob's name, with a key that is not his.
    let forged = remote.activity("bob", "Update", &suspended);
    assert_eq!(ctx.send(elsewhere.signed("bob", "/ap/inbox", &forged)).await.status, 401);
    // A document that says it is bob's, read somewhere else.
    let mut own = elsewhere.document("mallory");
    own["id"] = json!(remote.actor("bob"));
    own["suspended"] = json!(true);
    ctx.send(elsewhere.signed("mallory", "/ap/inbox", &elsewhere.activity("mallory", "Update", &own))).await;
    assert_eq!(ctx.timeline(&yui).await.len(), 1);
    assert_eq!(posts(&ctx, &yui, &remote).await, (202, 2));
}

/// Of the deliveries of `user`: kind and status, by kind.
async fn statuses(ctx: &Ctx, user: &TestUser, kinds: &[&str]) -> Vec<(String, String)> {
    sqlx::query_as("SELECT kind, status FROM federation_deliveries WHERE user_id = $1 AND kind = ANY($2) ORDER BY 1, 2")
        .bind(user.id)
        .bind(kinds)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
}

/// `user` posts; the note's Create is held at every server.
async fn held_create(ctx: &Ctx, user: &TestUser) -> Uuid {
    let note = ctx.post(user, "おくる途中", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, user.id).await.unwrap();
    suspend(ctx, user).await;
    ctx.deliver_all(user).await;
    note
}

#[tokio::test]
async fn a_note_deleted_while_its_create_waited_is_never_sent() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let note = held_create(&ctx, &yui).await;
    assert_eq!(statuses(&ctx, &yui, &["create"]).await, [("create".into(), "held".into())]);
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    lift(&ctx, &yui).await;
    a_while_later(&ctx, &yui).await;
    assert_eq!(count(&remote, "Create"), 0);
}

#[tokio::test]
async fn a_note_that_waited_goes_only_where_it_is_still_sent_and_its_edit_after_it() {
    let ctx = start().await;
    let (stays, left, blocked) = (Remote::start().await, Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    for server in [&stays, &left, &blocked] {
        follower(&ctx, &yui, server, "alice").await;
    }
    let note = ctx.post(&yui, "おくる途中", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    suspend(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    let url = ctx.actor_url(&yui).await;
    let undo = left.activity("alice", "Undo", &left.follow("alice", &url));
    ctx.send(left.signed("alice", "/ap/inbox", &undo)).await;
    let block = blocked.activity("alice", "Block", &json!(url));
    ctx.send(blocked.signed("alice", "/ap/inbox", &block)).await;

    lift(&ctx, &yui).await;
    let edit_later: bool = sqlx::query_scalar(
        "SELECT min(retry_at) FILTER (WHERE kind = 'update') > max(retry_at) FILTER (WHERE kind = 'create')
         FROM federation_deliveries WHERE user_id = $1 AND status = 'pending'",
    )
    .bind(yui.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(edit_later);
    a_while_later(&ctx, &yui).await;
    assert_eq!((count(&stays, "Create"), count(&left, "Create"), count(&blocked, "Create")), (1, 0, 0));
    let edit = stays.activities().into_iter().find(|sent| sent["type"] == "Update" && sent["object"]["type"] == "Note");
    assert!(edit.unwrap()["object"]["content"].as_str().unwrap().contains("直した"));
}

#[tokio::test]
async fn a_follow_refused_meanwhile_is_told_at_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let id: Uuid = sqlx::query_scalar("SELECT id FROM federation_followers WHERE user_id = $1")
        .bind(yui.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.rpc("RemoveRemoteFollower", Some(&yui), json!({ "followerId": id, "block": true })).await.unwrap();
    suspend(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(count(&remote, "Reject"), 1);
    let again = remote.follow("alice", &ctx.actor_url(&yui).await);
    ctx.send(remote.signed("alice", "/ap/inbox", &again)).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["reject"]);
    assert_eq!(count(&remote, "Reject"), 2);
}

#[tokio::test]
async fn what_waits_for_a_suspension_without_an_end_does_not_pile_up() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let unheard = ctx.post(&yui, "予約していた", "VISIBILITY_PUBLIC").await;
    held_create(&ctx, &yui).await;
    ctx.fed.note_posted(unheard, yui.id).await.unwrap();
    // One stays a follower, the other follows and leaves.
    let url = ctx.actor_url(&yui).await;
    for name in ["carol", "dave"] {
        ctx.send(remote.signed(name, "/ap/inbox", &remote.follow(name, &url))).await;
    }
    ctx.deliver_all(&yui).await;
    let undo = remote.activity("dave", "Undo", &remote.follow("dave", &url));
    // The pass of another test would take away what this one's is to.
    let before_the_pass = no_pass().await;
    ctx.send(remote.signed("dave", "/ap/inbox", &undo)).await;
    let waiting = async || (held_deliveries(&ctx, &yui).await, held_notes(&ctx, &yui).await);
    assert_eq!(waiting().await, (3, 1));
    drop(before_the_pass);
    ctx.purge().await;
    assert_eq!(waiting().await, (2, 1), "the answer to who left");
    for table in ["federation_deliveries WHERE user_id", "federation_held_notes WHERE author_id"] {
        let (table, column) = table.split_once(" WHERE ").unwrap();
        let sql = format!("UPDATE {table} SET created_at = now() - interval '31 days' WHERE {column} = $1");
        sqlx::query(sqlx::AssertSqlSafe(sql)).bind(yui.id).execute(&ctx.app.core.db).await.unwrap();
    }
    ctx.purge().await;
    assert_eq!(waiting().await, (1, 0), "the answer to who still follows");
    lift(&ctx, &yui).await;
    a_while_later(&ctx, &yui).await;
    assert_eq!((count(&remote, "Accept"), count(&remote, "Create")), (2, 0));
}
