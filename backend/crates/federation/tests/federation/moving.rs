//! Accounts elsewhere that change, move or go.
use serde_json::json;
use tokuly_core::jobs::JobKind;

use crate::common::*;

/// The account was last heard of two days ago.
async fn unheard_of(ctx: &Ctx, actor: &str) {
    sqlx::query("UPDATE federation_remote_actors SET fetched_at = now() - interval '2 days' WHERE uri = $1")
        .bind(actor)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_changed_account_reads_otherwise_on_every_post_of_its() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let note = remote.note("bob", "<p>まえの投稿</p>");
    ctx.send(remote.signed("bob", "/ap/inbox", &remote.activity("bob", "Create", &note))).await;
    let before = ctx.timeline(&yui).await[0]["author"].clone();
    assert_eq!(before["displayName"], "bob (remote)");

    let mut document = remote.document("bob");
    document["name"] = json!("ボブ\u{202E}");
    document["icon"]["url"] = json!(format!("http://{}/avatars/new.png", remote.host()));
    // Someone else cannot say so for bob.
    let forged = remote.activity("mallory", "Update", &document);
    ctx.send(remote.signed("mallory", "/ap/inbox", &forged)).await;
    assert_eq!(ctx.timeline(&yui).await[0]["author"], before);
    // Nor can bob take a key or an inbox of another server's.
    let mut elsewhere = document.clone();
    elsewhere["inbox"] = json!("http://127.9.9.9:1/inbox");
    let refused = ctx.send(remote.signed("bob", "/ap/inbox", &remote.activity("bob", "Update", &elsewhere))).await;
    assert_eq!(refused.status, 400);
    assert_eq!(ctx.timeline(&yui).await[0]["author"], before);

    let update = remote.activity("bob", "Update", &document);
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &update)).await.status, 202);
    let after = ctx.timeline(&yui).await[0]["author"].clone();
    assert_eq!(after["displayName"], "ボブ", "cleaned like a fetched one");
    assert_ne!(after["avatar"]["url"], before["avatar"]["url"]);
    let found = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap();
    assert_eq!(found["accounts"][0]["displayName"], "ボブ");
}

#[tokio::test]
async fn an_account_deleted_long_after_it_was_last_heard_of_goes() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let note = remote.note("bob", "<p>きえる投稿</p>");
    ctx.send(remote.signed("bob", "/ap/inbox", &remote.activity("bob", "Create", &note))).await;
    unheard_of(&ctx, &remote.actor("bob")).await;
    let delete = remote.activity("bob", "Delete", &json!(remote.actor("bob")));

    // Its server no longer shows the key: the one last seen must have signed.
    remote.leave("bob");
    let mut forged = remote.signed("mallory", "/ap/inbox", &delete);
    let signature = forged.headers()["signature"].to_str().unwrap().replace("/users/mallory#", "/users/bob#");
    forged.headers_mut().insert("signature", signature.parse().unwrap());
    ctx.send(forged).await;
    assert_eq!(ctx.timeline(&yui).await.len(), 1, "not signed by bob");

    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &delete)).await.status, 202);
    assert!(ctx.timeline(&yui).await.is_empty());
    assert!(ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap()["accounts"].is_null());
}

#[tokio::test]
async fn who_follows_or_blocked_an_account_goes_along_when_it_moves() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let ren = ctx.federating("ren").await;
    ctx.follow_accepted(&yui, &old, "bob").await;
    ctx.rpc("BlockRemoteAccount", Some(&ren), json!({ "actorUrl": old.actor("bob") })).await.unwrap();
    let mut moving = old.activity("bob", "Move", &json!(old.actor("bob")));
    moving["target"] = json!(new.actor("bob"));
    let follow_move = JobKind::worker("federation.follow_move");

    // The new account does not say it is the old one: nobody is sent to it.
    assert_eq!(ctx.send(old.signed("bob", "/ap/inbox", &moving)).await.status, 202);
    assert!(!ctx.app.job_waits(follow_move, old.actor("bob")).await);
    new.alias("bob", &old.actor("bob"));
    // Nor by anyone but the account itself.
    let mut forged = old.activity("mallory", "Move", &json!(old.actor("bob")));
    forged["target"] = json!(new.actor("bob"));
    ctx.send(old.signed("mallory", "/ap/inbox", &forged)).await;
    assert!(!ctx.app.job_waits(follow_move, old.actor("bob")).await);

    moving["id"] = json!(format!("{}/activities/again", old.actor("bob")));
    assert_eq!(ctx.send(old.signed("bob", "/ap/inbox", &moving)).await.status, 202);
    assert!(ctx.app.job_waits(follow_move, old.actor("bob")).await);
    ctx.fed.follow_move(&old.actor("bob"), &new.actor("bob")).await.unwrap();
    ctx.fed.follow_move(&old.actor("bob"), &new.actor("bob")).await.unwrap();
    let mut sent = ctx.deliver_all(&yui).await;
    sent.sort();
    assert_eq!(sent, ["follow", "undo_follow"], "once, whatever runs twice");
    assert_eq!(new.last_of("Follow")["object"], new.actor("bob"));
    assert_eq!(old.last_of("Undo")["object"]["object"], old.actor("bob"));
    let following = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap();
    assert_eq!(following["accounts"].as_array().unwrap().len(), 1);
    assert_eq!(following["accounts"][0]["actorUrl"], new.actor("bob"));
    assert_eq!(following["accounts"][0]["followState"], "REMOTE_FOLLOW_STATE_PENDING");

    let found = ctx.rpc("LookUpRemoteAccount", Some(&ren), json!({ "address": new.actor("bob") })).await.unwrap();
    assert_eq!(found["account"]["blocked"], true, "a block goes along");
}
