//! Accounts elsewhere that change, move or go.
use serde_json::json;
use tokuly_core::jobs::JobKind;
use tokuly_testkit::TestUser;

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

/// `name` follows `user`, accepted and told so.
async fn follower(ctx: &Ctx, user: &TestUser, remote: &Remote, name: &str) {
    let follow = remote.follow(name, &ctx.actor_url(user).await);
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &follow)).await.status, 202);
    assert_eq!(ctx.deliver_all(user).await, ["accept"]);
}

/// `name` tells the app how its account reads now.
async fn tell(ctx: &Ctx, remote: &Remote, name: &str) {
    let update = remote.activity(name, "Update", &remote.document(name));
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &update)).await.status, 202);
}

/// A public post of `user`'s; what was sent for it.
async fn published(ctx: &Ctx, user: &TestUser) -> (uuid::Uuid, Vec<String>) {
    let note = ctx.post(user, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, user.id).await.unwrap();
    (note, ctx.deliver_all(user).await)
}

/// How many followers elsewhere the owner, other servers and the owner's list say there are.
async fn followers_shown(ctx: &Ctx, user: &TestUser) -> (u64, u64, usize) {
    let settings = ctx.rpc("GetFederationSettings", Some(user), json!({})).await.unwrap();
    let listed = ctx.rpc("ListRemoteFollowers", Some(user), json!({})).await.unwrap();
    let collection = ctx.get(&format!("{}/followers", ctx.actor_path(user).await)).await.body;
    let count = |value: &serde_json::Value| {
        value.as_u64().or_else(|| value.as_str().and_then(|text| text.parse().ok())).unwrap_or(0)
    };
    (
        count(&settings["settings"]["remoteFollowerCount"]),
        count(&collection["totalItems"]),
        listed["followers"].as_array().map_or(0, Vec::len),
    )
}

#[tokio::test]
async fn a_follower_that_moved_is_sent_nothing_and_counted_nowhere() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    let (note, sent) = published(&ctx, &yui).await;
    assert_eq!(sent, ["create"]);
    assert_eq!(followers_shown(&ctx, &yui).await, (1, 1, 1));
    let received = old.received().len();

    // The new account does not confirm it: the old one is inactive all the same.
    old.succeed("alice", "movedTo", &new.actor("alice"));
    tell(&ctx, &old, "alice").await;
    assert_eq!(followers_shown(&ctx, &yui).await, (0, 0, 0));
    assert!(published(&ctx, &yui).await.1.is_empty(), "no post");
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    assert!(ctx.deliver_all(&yui).await.is_empty(), "no edit, no new key, no deletion");
    // Nor is it made to follow from where it moved to.
    assert_eq!(old.received().len(), received);
    assert!(new.received().is_empty());

    // It came back: it still follows.
    old.stay("alice");
    tell(&ctx, &old, "alice").await;
    assert_eq!(followers_shown(&ctx, &yui).await, (1, 1, 1));
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);

    // The farewell is a delivery like the others.
    old.succeed("alice", "movedTo", &new.actor("alice"));
    tell(&ctx, &old, "alice").await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    assert!(ctx.deliver_all(&yui).await.is_empty(), "no farewell");
}

#[tokio::test]
async fn who_did_not_move_still_gets_the_post_at_the_shared_inbox() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    follower(&ctx, &yui, &old, "carol").await;
    old.succeed("alice", "movedTo", &new.actor("alice"));
    tell(&ctx, &old, "alice").await;
    assert_eq!(published(&ctx, &yui).await.1, ["create"], "once, for carol");
    assert_eq!(old.received().last().unwrap().path, "/inbox");
    assert_eq!(followers_shown(&ctx, &yui).await, (1, 1, 1));

    // Locked, the account reaches nobody elsewhere: neither who moved nor who did not.
    ctx.app
        .call::<_, serde_json::Value>(
            "tokuly.social.v1.FollowService/UpdateFollowSettings",
            Some(&yui),
            &json!({ "settings": { "locked": true } }),
        )
        .await
        .unwrap();
    assert!(published(&ctx, &yui).await.1.is_empty());
}

#[tokio::test]
async fn an_account_named_in_a_note_is_sent_nothing_once_it_moved() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    old.succeed("dave", "movedTo", &new.actor("dave"));
    let text = format!("@dave@{} @erin@{} やあ", old.host(), new.host());
    let note = ctx.post(&yui, &text, "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"], "for erin");
    assert!(old.received().is_empty());
    assert_eq!(new.last_of("Create")["object"]["type"], "Note");
}

#[tokio::test]
async fn a_move_alone_or_a_copy_leaves_the_follower() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    let moving = || {
        let mut moving = old.activity("alice", "Move", &json!(old.actor("alice")));
        moving["target"] = json!(new.actor("alice"));
        moving
    };
    // Its document says nothing of it, or that it goes on (`copiedTo`).
    assert_eq!(ctx.send(old.signed("alice", "/ap/inbox", &moving())).await.status, 202);
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);
    old.succeed("alice", "copiedTo", &new.actor("alice"));
    assert_eq!(ctx.send(old.signed("alice", "/ap/inbox", &moving())).await.status, 202);
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);
    // An account that names itself went nowhere.
    old.succeed("alice", "movedTo", &old.actor("alice"));
    tell(&ctx, &old, "alice").await;
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);

    // Someone else cannot say it for alice.
    let mut document = old.document("alice");
    document["movedTo"] = json!(new.actor("alice"));
    ctx.send(old.signed("mallory", "/ap/inbox", &old.activity("mallory", "Update", &document))).await;
    let mut forged = moving();
    forged["actor"] = json!(old.actor("mallory"));
    ctx.send(old.signed("mallory", "/ap/inbox", &forged)).await;
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);

    // The Move has the document read again, without an Update.
    old.succeed("alice", "movedTo", &new.actor("alice"));
    assert_eq!(ctx.send(old.signed("alice", "/ap/inbox", &moving())).await.status, 202);
    assert!(published(&ctx, &yui).await.1.is_empty());
}

#[tokio::test]
async fn an_account_that_moved_cannot_follow_until_it_is_back() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    old.succeed("alice", "movedTo", &new.actor("alice"));
    tell(&ctx, &old, "alice").await;
    let follow = || async { old.follow("alice", &ctx.actor_url(&yui).await) };
    ctx.send(old.signed("alice", "/ap/inbox", &follow().await)).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["reject"]);
    // Refused, it does not follow here either: coming back does not bring the old follow.
    old.stay("alice");
    tell(&ctx, &old, "alice").await;
    assert_eq!(ctx.follower_count(&yui).await, 0);
    // Known as moved here, but its document no longer says so.
    old.succeed("alice", "movedTo", &new.actor("alice"));
    tell(&ctx, &old, "alice").await;
    old.stay("alice");
    ctx.send(old.signed("alice", "/ap/inbox", &follow().await)).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["accept"]);
    // The new account follows like anyone.
    follower(&ctx, &yui, &new, "alice").await;
    assert_eq!(followers_shown(&ctx, &yui).await, (2, 2, 2));
}

#[tokio::test]
async fn a_follower_that_went_quiet_is_read_again() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    old.succeed("alice", "movedTo", &new.actor("alice"));
    ctx.fed.reread_followers().await.unwrap();
    assert_eq!(published(&ctx, &yui).await.1, ["create"], "read a moment ago");
    sqlx::query("UPDATE federation_remote_actors SET fetched_at = now() - interval '8 days' WHERE uri = $1")
        .bind(old.actor("alice"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.reread_followers().await.unwrap();
    assert!(published(&ctx, &yui).await.1.is_empty());
}

#[tokio::test]
async fn a_new_account_can_say_that_the_old_one_moved_only_if_the_old_one_does() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &old, "bob").await;
    let follow_move = JobKind::worker("federation.follow_move");
    let pull = async || {
        let mut moving = new.activity("bob", "Move", &json!(old.actor("bob")));
        moving["target"] = json!(new.actor("bob"));
        assert_eq!(ctx.send(new.signed("bob", "/ap/inbox", &moving)).await.status, 202);
        ctx.app.job_waits(follow_move, old.actor("bob")).await
    };
    new.alias("bob", &old.actor("bob"));
    assert!(!pull().await, "anyone can claim to be bob");
    old.succeed("bob", "movedTo", &new.actor("mallory"));
    assert!(!pull().await, "bob moved elsewhere");
    old.succeed("bob", "movedTo", &new.actor("bob"));
    assert!(pull().await);
}
