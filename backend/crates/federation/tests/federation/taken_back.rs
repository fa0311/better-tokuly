//! What an account elsewhere took back does not come (again) when it arrives after that: other servers send what they
//! could not deliver again for days, and several activities at once.
use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use tokuly_core::prelude::*;
use tokuly_testkit::TestUser;

use crate::common::*;

/// `name` of `remote` sends `activity`; the status of the answer. Signed anew each time, as a server that tries again.
async fn send(ctx: &Ctx, remote: &Remote, name: &str, activity: &Value) -> u16 {
    static START: std::sync::OnceLock<chrono::DateTime<chrono::Utc>> = std::sync::OnceLock::new();
    static SENT: std::sync::atomic::AtomicI64 = std::sync::atomic::AtomicI64::new(0);
    // A second no other one is signed in: the same activity signed in the same second is a replay.
    let before = SENT.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    let time = *START.get_or_init(chrono::Utc::now) - chrono::Duration::seconds(before);
    ctx.send(remote.signed_at(name, "/ap/inbox", activity, time)).await.status.as_u16()
}

fn undo(remote: &Remote, name: &str, object: &Value) -> Value {
    remote.activity(name, "Undo", object)
}

/// A public note of `user`'s other servers have; its address there.
async fn note_of(ctx: &Ctx, user: &TestUser) -> (Uuid, String) {
    let note = ctx.post(user, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, user.id).await.unwrap();
    (note, format!("{HERE}/ap/notes/{note}"))
}

/// Likes, boosts and replies from elsewhere, as the note shows them.
async fn counters(ctx: &Ctx, user: &TestUser, note: Uuid) -> [i64; 3] {
    let note = ctx.notes("GetNote", user, json!({ "noteId": note })).await;
    ["likeCount", "renoteCount", "replyCount"]
        .map(|name| note["note"]["counters"][name].as_str().map_or(0, |count| count.parse().unwrap()))
}

/// What is remembered of `actor` and `said` was taken back this long ago.
async fn age(ctx: &Ctx, actor: &str, said: &str, age: &str) {
    let aged = sqlx::query("UPDATE federation_taken_back SET taken_back_at = now() - $1::interval WHERE digest = $2")
        .bind(age)
        .bind(Sha256::digest(format!("{actor}\n{said}")).to_vec())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(aged.rows_affected(), 1, "{said}");
}

/// How often `remote` was told that this follow of `user` is refused, and that it is taken.
async fn answers(ctx: &Ctx, user: &TestUser, remote: &Remote, follow: &Value) -> (usize, usize) {
    ctx.deliver_all(user).await;
    let told = remote.activities();
    let about = |kind: &str| told.iter().filter(|a| a["type"] == kind && a["object"]["id"] == follow["id"]).count();
    (about("Reject"), about("Accept"))
}

/// How many posts of other servers `user` reads.
async fn from_elsewhere(ctx: &Ctx, user: &TestUser) -> usize {
    ctx.timeline(user).await.iter().filter(|note| note["text"] != "おしらせ").count()
}

#[tokio::test]
async fn a_like_or_boost_that_was_taken_back_does_not_come() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, url) = note_of(&ctx, &yui).await;
    for (kind, taken) in [("Like", [1, 0, 0]), ("Announce", [0, 1, 0])] {
        for by_id in [false, true] {
            let how = format!("{kind}, by its ID alone: {by_id}");
            let done = remote.activity("bob", kind, &json!(url));
            let undone = undo(&remote, "bob", if by_id { &done["id"] } else { &done });
            // Nobody else takes it back: another account of that server, and another server's.
            let other = Remote::start().await;
            assert_eq!(send(&ctx, &remote, "eve", &undo(&remote, "eve", &done["id"])).await, 202);
            assert_eq!(send(&ctx, &other, "bob", &undo(&other, "bob", &done["id"])).await, 202);
            assert_eq!(send(&ctx, &remote, "bob", &done).await, 202);
            assert_eq!(counters(&ctx, &yui, note).await, taken, "{how}");
            // Tried again because the answer was lost, after it was taken back.
            assert_eq!(send(&ctx, &remote, "bob", &undone).await, 202);
            assert_eq!(send(&ctx, &remote, "bob", &done).await, 202);
            assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0], "{how}: again after its Undo");

            // The Undo arrives first.
            let late = remote.activity("carol", kind, &json!(url));
            let undone = undo(&remote, "carol", if by_id { &late["id"] } else { &late });
            assert_eq!(send(&ctx, &remote, "carol", &undone).await, 202);
            for _ in 0..2 {
                assert_eq!(send(&ctx, &remote, "carol", &late).await, 202);
            }
            assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0], "{how}: after its Undo");
            // Another one of the same account's is taken.
            let again = remote.activity("carol", kind, &json!(url));
            assert_eq!(send(&ctx, &remote, "carol", &again).await, 202);
            assert_eq!(counters(&ctx, &yui, note).await, taken, "{how}: a new one");
            assert_eq!(send(&ctx, &remote, "carol", &undo(&remote, "carol", &again)).await, 202);
        }
    }
}

#[tokio::test]
async fn a_like_and_its_undo_at_once_leave_nothing() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, url) = note_of(&ctx, &yui).await;
    let like = remote.activity("bob", "Like", &json!(url));
    let undone = undo(&remote, "bob", &like);
    let mut held = ctx.app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM notes WHERE id = $1 FOR UPDATE")
        .bind(note)
        .fetch_one(&mut *held)
        .await
        .unwrap();
    let both = tokio::join!(send(&ctx, &remote, "bob", &like), async {
        // The like is stored and waits to be counted; its Undo comes and waits for it.
        let storing = ctx.app.once_blocked(&[holder], 1).await;
        let let_go = async {
            ctx.app.once_blocked(&storing, 1).await;
            held.rollback().await.unwrap();
        };
        tokio::join!(send(&ctx, &remote, "bob", &undone), let_go).0
    });
    assert_eq!(both, (202, 202));
    assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0]);
}

#[tokio::test]
async fn a_follow_that_was_taken_back_is_refused_for_ten_minutes() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    for (name, by_id) in [("bob", false), ("carol", true)] {
        let follow = remote.follow(name, &actor);
        let undone = undo(&remote, name, if by_id { &follow["id"] } else { &follow });
        assert_eq!(send(&ctx, &remote, name, &undone).await, 202);
        // However often it comes and, where the `Undo` said whom, whichever follow it is.
        let other = remote.follow(name, &actor);
        let said = if by_id { follow["id"].as_str().unwrap().to_owned() } else { format!("follow of {}", yui.id) };
        for (minutes, refused) in [("0 minutes", 1), ("9 minutes", 2)] {
            age(&ctx, &remote.actor(name), &said, minutes).await;
            assert_eq!(send(&ctx, &remote, name, &follow).await, 202);
            assert_eq!(ctx.follower_count(&yui).await, 0, "{name}, {minutes}");
            assert_eq!(answers(&ctx, &yui, &remote, &follow).await, (refused, 0), "{name}, {minutes}");
            if !by_id {
                assert_eq!(send(&ctx, &remote, name, &other).await, 202);
                assert_eq!(answers(&ctx, &yui, &remote, &other).await, (refused, 0), "another one, {minutes}");
            }
        }
        // Someone else's is not refused.
        let mei = remote.follow("mei", &actor);
        assert_eq!(send(&ctx, &remote, "mei", &mei).await, 202);
        assert_eq!(answers(&ctx, &yui, &remote, &mei).await, (0, 1));
        assert_eq!(send(&ctx, &remote, "mei", &undo(&remote, "mei", &mei)).await, 202);

        age(&ctx, &remote.actor(name), &said, "11 minutes").await;
        // Whoever unfollows and follows again at once is taken: the `Undo` found what it takes back.
        for _ in 0..2 {
            assert_eq!(send(&ctx, &remote, name, &follow).await, 202);
            assert_eq!(ctx.follower_count(&yui).await, 1, "{name}");
            assert_eq!(send(&ctx, &remote, name, &undone).await, 202);
            assert_eq!(ctx.follower_count(&yui).await, 0, "{name}");
        }
    }
}

#[tokio::test]
async fn an_undo_that_comes_again_does_not_end_the_next_follow() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    for (name, by_id) in [("bob", false), ("carol", true)] {
        // As Misskey: one ID for every follow of the two and for every Undo of it, which says when it was.
        let follow = remote.follow(name, &ctx.actor_url(&yui).await);
        let mut first = undo(&remote, name, if by_id { &follow["id"] } else { &follow });
        first["published"] = json!("2026-07-01T00:00:00.000Z");
        let mut second = first.clone();
        second["published"] = json!("2026-07-01T00:01:00.000Z");
        let steps = [(&follow, 1), (&first, 0), (&first, 0), (&follow, 1), (&first, 1), (&second, 0), (&second, 0)];
        for (step, (activity, followers)) in steps.into_iter().enumerate() {
            assert_eq!(send(&ctx, &remote, name, activity).await, 202);
            assert_eq!(ctx.follower_count(&yui).await, followers, "step {step}, by its ID alone: {by_id}");
        }
    }
}

#[tokio::test]
async fn a_block_that_was_taken_back_ends_the_follows_and_does_not_stay() {
    let ctx = start().await;
    let remote = Remote::start().await;
    for (name, by_id) in [("bob", false), ("carol", true)] {
        let yui = ctx.federating("yui").await;
        ctx.follow_accepted(&yui, &remote, name).await;
        let block = remote.activity(name, "Block", &json!(ctx.actor_url(&yui).await));
        let undone = undo(&remote, name, if by_id { &block["id"] } else { &block });
        assert_eq!(send(&ctx, &remote, name, &undone).await, 202);
        assert_eq!(send(&ctx, &remote, name, &block).await, 202);
        // There the block ended the follow, and the end of the block did not bring it back.
        let following = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap();
        assert!(following["accounts"].is_null(), "{following}");
        let again = ctx.rpc("FollowRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor(name) })).await;
        assert!(again.is_ok(), "{again:?}, by its ID alone: {by_id}");
        // A block that stands is taken back by its ID too.
        let block = remote.activity(name, "Block", &json!(ctx.actor_url(&yui).await));
        assert_eq!(send(&ctx, &remote, name, &block).await, 202);
        let follow = json!({ "actorUrl": remote.actor(name) });
        let refused = ctx.rpc("FollowRemoteAccount", Some(&yui), follow.clone()).await;
        assert_eq!(refused.unwrap_err(), "REMOTE_ACCOUNT_BLOCKED");
        let undone = undo(&remote, name, if by_id { &block["id"] } else { &block });
        assert_eq!(send(&ctx, &remote, name, &undone).await, 202);
        let again = ctx.rpc("FollowRemoteAccount", Some(&yui), follow).await;
        assert!(again.is_ok(), "{again:?}, by its ID alone: {by_id}");
    }
}

#[tokio::test]
async fn a_post_that_was_deleted_or_narrowed_does_not_come() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, mio) = (ctx.federating("yui").await, ctx.federating("mio").await);
    ctx.follow_accepted(&yui, &remote, "alice").await;
    let (note, url) = note_of(&ctx, &yui).await;
    let mention = json!([{ "type": "Mention", "href": ctx.actor_url(&mio).await, "name": "@mio" }]);
    for narrowed in [false, true] {
        for taken_before in [false, true] {
            let how = format!("narrowed: {narrowed}, taken before: {taken_before}");
            let mut plain = remote.note("alice", "<p>けした投稿</p>");
            plain["tag"] = mention.clone();
            let mut reply = remote.note("alice", "<p>けした返信</p>");
            reply["inReplyTo"] = json!(url);
            for post in [&plain, &reply] {
                let create = remote.activity("alice", "Create", post);
                let gone = if narrowed {
                    let mut private = post.clone();
                    private["to"] = json!([format!("{}/followers", remote.actor("alice"))]);
                    private["cc"] = json!([]);
                    remote.activity("alice", "Update", &private)
                } else {
                    remote.activity("alice", "Delete", &json!({ "id": post["id"], "type": "Tombstone" }))
                };
                if taken_before {
                    assert_eq!(send(&ctx, &remote, "alice", &create).await, 202);
                }
                // Someone else's word about it is nothing.
                let forged = remote.activity("eve", "Delete", &post["id"]);
                assert_eq!(send(&ctx, &remote, "eve", &forged).await, 202);
                assert_eq!(send(&ctx, &remote, "alice", &gone).await, 202);
                // One delivery for each inbox, and what came before it was gone.
                for late in [&create, &create, &remote.activity("alice", "Update", post)] {
                    assert_eq!(send(&ctx, &remote, "alice", late).await, 202);
                }
            }
            assert_eq!(from_elsewhere(&ctx, &yui).await, 0, "{how}");
            assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0], "{how}");
            assert_eq!((ctx.inbox(&yui).await, ctx.inbox(&mio).await), (Vec::new(), Vec::new()), "{how}");
        }
    }
    // Another post is one of its own.
    let next = remote.activity("alice", "Create", &remote.note("alice", "<p>つぎ</p>"));
    assert_eq!(send(&ctx, &remote, "alice", &next).await, 202);
    assert_eq!(from_elsewhere(&ctx, &yui).await, 1);
}

#[tokio::test]
async fn an_answer_to_a_follow_that_was_taken_back_does_not_come() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.rpc("FollowRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("bob") })).await.unwrap();
    ctx.deliver_all(&yui).await;
    let accept = remote.accept("bob", &remote.last_of("Follow"));
    let mut reject = accept.clone();
    (reject["type"], reject["id"]) = (json!("Reject"), json!(format!("{}/rejects/1", remote.actor("bob"))));
    for activity in [&reject, &accept] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
    }
    let following = ctx.rpc("ListRemoteFollowing", Some(&yui), json!({})).await.unwrap();
    assert!(following["accounts"].is_null(), "{following}");
}

#[tokio::test]
async fn nothing_comes_of_an_account_that_is_gone() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let (note, url) = note_of(&ctx, &yui).await;
    let late = [
        remote.activity("bob", "Like", &json!(url)),
        remote.follow("bob", &ctx.actor_url(&yui).await),
        remote.activity("bob", "Create", &remote.note("bob", "<p>さいごの投稿</p>")),
    ];
    remote.leave("bob");
    let farewell = remote.activity("bob", "Delete", &json!(remote.actor("bob")));
    assert_eq!(send(&ctx, &remote, "bob", &farewell).await, 202);
    for activity in &late {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 401);
    }
    assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0]);
    assert_eq!((ctx.follower_count(&yui).await, from_elsewhere(&ctx, &yui).await), (0, 0));
}

#[tokio::test]
async fn what_was_taken_back_is_remembered_for_days_and_not_without_end() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, url) = note_of(&ctx, &yui).await;
    let like = remote.activity("bob", "Like", &json!(url));
    assert_eq!(send(&ctx, &remote, "bob", &undo(&remote, "bob", &like)).await, 202);
    let (actor, id) = (remote.actor("bob"), like["id"].as_str().unwrap());
    for (hours, likes) in [("95 hours", 0), ("97 hours", 1)] {
        age(&ctx, &actor, id, hours).await;
        ctx.fed.forget_taken_back().await.unwrap();
        assert_eq!(send(&ctx, &remote, "bob", &like).await, 202);
        assert_eq!(counters(&ctx, &yui, note).await, [likes, 0, 0], "after {hours}");
    }

    // An account that takes back more than a thousand things a day: what stands still goes, and no more is remembered.
    let key = format!("federation:taken-back:{}", remote.actor("bob"));
    let day = std::time::Duration::from_secs(24 * 3600);
    while ctx.app.core.cache.allowance(&key, 1_000, day).await.unwrap().is_none() {}
    assert_eq!(send(&ctx, &remote, "bob", &undo(&remote, "bob", &like)).await, 202);
    assert_eq!(counters(&ctx, &yui, note).await, [0, 0, 0]);
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_taken_back WHERE digest = $1")
        .bind(Sha256::digest(format!("{actor}\n{id}")).to_vec())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);
}

/// What a server like this one sends of a note that is everyone's, then its friends' alone, then everyone's again
/// (`publishing.rs`), as another server like this one takes it: what comes back is another object.
#[tokio::test]
async fn a_post_of_a_server_like_this_one_comes_back_when_it_is_everyones_again() {
    let ctx = start().await;
    let (listening, there) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &listening, "alice").await;
    let before = listening.activities().len();
    let (note, _) = published(&ctx, &yui).await;
    for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_PUBLIC"] {
        ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": visibility })).await;
        ctx.fed.note_reach_changed(note, yui.id).await.unwrap();
        ctx.deliver_all(&yui).await;
    }
    // The same activities, from a server at another address.
    let (actor, base) = (ctx.actor_url(&yui).await, format!("http://{}", there.host()));
    let mut sent: Vec<Value> = listening.activities()[before..]
        .iter()
        .map(|activity| activity.to_string().replace(&actor, &there.actor("yui")).replace(HERE, &base))
        .map(|activity| serde_json::from_str(&activity).unwrap())
        .collect();
    let kinds: Vec<&str> = sent.iter().map(|activity| activity["type"].as_str().unwrap()).collect();
    assert_eq!(kinds, ["Create", "Delete", "Create"]);
    sent[2]["object"]["id"] = json!(format!("{base}/ap/notes/{note}/2"));

    let mio = ctx.federating("mio").await;
    ctx.follow_accepted(&mio, &there, "yui").await;
    for (activity, shown) in sent.iter().zip([1, 0, 1]) {
        assert_eq!(send(&ctx, &there, "yui", activity).await, 202);
        assert_eq!(ctx.timeline(&mio).await.len(), shown, "after {activity}");
    }
    // The object that was deleted stays away.
    assert_eq!(send(&ctx, &there, "yui", &sent[0]).await, 202);
    assert_eq!(ctx.timeline(&mio).await.len(), 1);
}

/// Misskey from 13.11.3 to 2026.11, and Sharkey: a `Follow` of another server's account has an ID of its own
/// (`/follows/<request>`), and its `Undo` names another one (`/follows/<follower>/<followee>`).
#[tokio::test]
async fn a_follow_of_misskeys_that_was_taken_back_does_not_come() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let follow = remote.follow("bob", &ctx.actor_url(&yui).await);
    let mut undone = undo(&remote, "bob", &follow);
    undone["object"]["id"] = json!(format!("http://{}/follows/bob/yui", remote.host()));
    undone["published"] = json!("2026-07-01T00:00:00.000Z");
    assert_eq!(send(&ctx, &remote, "bob", &undone).await, 202);
    assert_eq!(send(&ctx, &remote, "bob", &follow).await, 202);
    assert_eq!(ctx.follower_count(&yui).await, 0);
    assert_eq!(answers(&ctx, &yui, &remote, &follow).await, (1, 0));
}

/// Misskey up to 13.11.2 and what was made from it: one ID for every follow of the two. A `Block` there sends the `Undo` of
/// the follow and the `Block`, and the second may arrive first.
#[tokio::test]
async fn a_follow_after_a_block_that_ended_is_taken() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    let follow = remote.follow("bob", &actor);
    let block = remote.activity("bob", "Block", &json!(actor));
    let undone = |minute: u32| {
        let mut undone = undo(&remote, "bob", &follow);
        undone["published"] = json!(format!("2026-07-01T00:{minute:02}:00.000Z"));
        undone
    };
    for activity in [&follow, &block, &undone(1)] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
    }
    // While it blocks, it does not follow, and is told so.
    let (refused, taken) = answers(&ctx, &yui, &remote, &follow).await;
    assert_eq!(send(&ctx, &remote, "bob", &follow).await, 202);
    assert_eq!(answers(&ctx, &yui, &remote, &follow).await, (refused + 1, taken));
    assert_eq!(send(&ctx, &remote, "bob", &undo(&remote, "bob", &block)).await, 202);
    let mut followed = Vec::new();
    for minute in 2..5 {
        assert_eq!(send(&ctx, &remote, "bob", &follow).await, 202);
        followed.push(ctx.follower_count(&yui).await);
        assert_eq!(send(&ctx, &remote, "bob", &undone(minute)).await, 202);
    }
    assert_eq!(followed, [1, 1, 1]);
}

#[tokio::test]
async fn a_follow_and_its_undo_at_once_leave_nothing() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    for round in 0..10 {
        // Another account each time: the one before may be refused still.
        let name = format!("bob{round}");
        let follow = remote.follow(&name, &actor);
        let undone = undo(&remote, &name, if round % 2 == 0 { &follow["id"] } else { &follow });
        let both = tokio::join!(send(&ctx, &remote, &name, &undone), send(&ctx, &remote, &name, &follow));
        assert_eq!((both, ctx.follower_count(&yui).await), ((202, 202), 0), "round {round}");
    }
}

/// An `Undo` whose object says what it is and which, but not of what.
#[tokio::test]
async fn what_an_undo_names_without_its_object_is_taken_back() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, url) = note_of(&ctx, &yui).await;
    let actor = ctx.actor_url(&yui).await;
    let bare = |done: &Value| undo(&remote, "bob", &json!({ "id": done["id"], "type": done["type"] }));
    for (kind, taken) in [("Like", [1, 0, 0]), ("Announce", [0, 1, 0])] {
        let done = remote.activity("bob", kind, &json!(url));
        for (activity, counted) in [(&done, taken), (&bare(&done), [0, 0, 0]), (&done, [0, 0, 0])] {
            assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
            assert_eq!(counters(&ctx, &yui, note).await, counted, "{activity}");
        }
    }
    let follow = remote.follow("bob", &actor);
    for (activity, followers) in [(&follow, 1), (&bare(&follow), 0)] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
        assert_eq!(ctx.follower_count(&yui).await, followers, "{activity}");
    }
    let block = remote.activity("bob", "Block", &json!(actor));
    for (activity, taken) in [(&block, false), (&bare(&block), true)] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
        let follow = ctx.rpc("FollowRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("bob") })).await;
        assert_eq!(follow.is_ok(), taken, "{follow:?}");
    }
}

/// What a server has remembered a day is counted for all its accounts, with `ゆき.test` and `xn--w8j2f.test` as one.
#[tokio::test]
async fn a_server_that_takes_back_too_much_has_no_more_remembered() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, url) = note_of(&ctx, &yui).await;
    // A server of its own each time: what is counted of it outlives the test.
    let site = Uuid::now_v7().simple();
    let (host, in_letters) = (format!("{site}.xn--w8j2f.test"), format!("{site}.ゆき.test"));
    // Two accounts of that server, which writes its name in letters where it can: a header takes none. No name leads to a
    // test's server, so they are known already.
    let accounts = [("bob", in_letters.as_str()), ("mei", host.as_str())];
    let key = |name: &str, written: &str| {
        let in_header = written.replace("ゆき", "XN--W8J2F");
        format!("http://{in_header}/users/{name}#main-key")
    };
    for (name, written) in accounts {
        assert_eq!(send(&ctx, &remote, name, &remote.activity(name, "Like", &json!(url))).await, 202);
        sqlx::query(
            "INSERT INTO federation_remote_actors
             SELECT (jsonb_populate_record(a, jsonb_build_object('id', gen_random_uuid(), 'uri', $2::text,
                                                                 'host', $3::text, 'key_id', $4::text))).*
             FROM federation_remote_actors a WHERE uri = $1",
        )
        .bind(remote.actor(name))
        .bind(format!("http://{host}/users/{name}"))
        .bind(&host)
        .bind(key(name, written))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    }
    let sent = std::sync::atomic::AtomicI64::new(0);
    // The `Undo` of a like and then the like, from `name` there: whether the like is counted.
    let comes = async |name: &str, written: &str| {
        let before = counters(&ctx, &yui, note).await[0];
        let mut like = remote.activity(name, "Like", &json!(url));
        like["actor"] = json!(format!("http://{host}/users/{name}"));
        like["id"] = json!(format!("http://{written}/likes/{}", Uuid::now_v7()));
        let mut undone = undo(&remote, name, &like);
        undone["actor"] = like["actor"].clone();
        // The last one leaves nothing for the next time.
        let mut counted = Vec::new();
        for activity in [&undone, &like, &undone] {
            let earlier = chrono::Duration::seconds(sent.fetch_add(1, std::sync::atomic::Ordering::Relaxed));
            let at = chrono::Utc::now() - earlier;
            let request = remote.signed_with(HERE, &key(name, written), name, "/ap/inbox", activity, at);
            let answer = ctx.send(request).await;
            assert_eq!(answer.status, 202, "{:?}", answer.body);
            counted.push(counters(&ctx, &yui, note).await[0] - before);
        }
        assert_eq!((counted[0], counted[2]), (0, 0));
        counted[1] == 1
    };
    for (name, written) in accounts {
        assert!(!comes(name, written).await, "{name}");
    }
    let day = std::time::Duration::from_secs(24 * 3600);
    ctx.app.core.cache.rate_limit_by(&format!("federation:taken-back:{host}"), 19_995, 20_000, day).await.unwrap();
    // The last there is room for, then none for either.
    assert!(!comes("bob", &in_letters).await);
    for (name, written) in accounts {
        assert!(comes(name, written).await, "{name}");
    }
    // Another server has its own.
    let late = remote.activity("carol", "Like", &json!(url));
    let before = counters(&ctx, &yui, note).await;
    assert_eq!(send(&ctx, &remote, "carol", &undo(&remote, "carol", &late)).await, 202);
    assert_eq!(send(&ctx, &remote, "carol", &late).await, 202);
    assert_eq!(counters(&ctx, &yui, note).await, before);
}

/// The answer to a `Follow` was lost, its `Undo` ended it, and its server tries the `Follow` again. #2980, point 5, has it
/// refused; an `Undo` that ended a follow is not remembered.
#[tokio::test]
#[ignore = "for the lead to decide: what an Undo that ended a follow leaves behind"]
async fn a_follow_tried_again_after_the_undo_that_ended_it_does_not_come() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    let follow = remote.follow("bob", &actor);
    for (activity, followers) in [(&follow, 1), (&undo(&remote, "bob", &follow), 0), (&follow, 0)] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
        assert_eq!(ctx.follower_count(&yui).await, followers, "{activity}");
    }
    // Whoever follows again at once is taken: that is another follow.
    assert_eq!(send(&ctx, &remote, "bob", &remote.follow("bob", &actor)).await, 202);
    assert_eq!(ctx.follower_count(&yui).await, 1);
}

/// A `Block` that could not be delivered comes after its `Undo` and after the follow that was made since: nobody blocks,
/// and they follow, there.
#[tokio::test]
#[ignore = "for the lead to decide: what a Block that was taken back still ends"]
async fn a_block_that_was_taken_back_leaves_the_follow_made_since() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    let block = remote.activity("bob", "Block", &json!(actor));
    for activity in [&undo(&remote, "bob", &block), &remote.follow("bob", &actor), &block] {
        assert_eq!(send(&ctx, &remote, "bob", activity).await, 202);
    }
    assert_eq!(ctx.follower_count(&yui).await, 1);
}

/// Only who did something takes it back, and only what bears just that ID.
#[tokio::test]
async fn a_follow_or_block_is_taken_back_by_its_own_account_and_its_own_id_alone() {
    let ctx = start().await;
    let (remote, other) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    let blocked = async || {
        let follow = ctx.rpc("FollowRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("dan") })).await;
        follow.err().is_some_and(|reason| reason == "REMOTE_ACCOUNT_BLOCKED")
    };
    let (follow, block) = (remote.follow("bob", &actor), remote.activity("dan", "Block", &json!(actor)));
    assert_eq!(send(&ctx, &remote, "bob", &follow).await, 202);
    assert_eq!(send(&ctx, &remote, "dan", &block).await, 202);
    for done in [&follow, &block] {
        let named = json!({ "id": done["id"], "type": done["type"] });
        for object in [&done["id"], &named, done] {
            // Another account of that server, and one of another server. A follow of somebody else's in full is refused.
            for (server, name) in [(&remote, "eve"), (&other, "bob"), (&other, "dan")] {
                assert!(matches!(send(&ctx, server, name, &undo(server, name, object)).await, 202 | 400));
            }
        }
        // Not quite its ID, from the account itself.
        let id = done["id"].as_str().unwrap();
        let name = if done == &follow { "bob" } else { "dan" };
        for near in [format!("{id}/"), format!("{id}#it"), format!("{id}?a"), id[..id.len() - 1].to_owned()] {
            assert_eq!(send(&ctx, &remote, name, &undo(&remote, name, &json!(near))).await, 202);
        }
    }
    assert_eq!(ctx.follower_count(&yui).await, 1);
    assert!(blocked().await);
    // Nor did any of that make the account's own be refused later.
    assert_eq!(send(&ctx, &remote, "bob", &undo(&remote, "bob", &follow["id"])).await, 202);
    assert_eq!(send(&ctx, &remote, "dan", &undo(&remote, "dan", &block["id"])).await, 202);
    assert_eq!(ctx.follower_count(&yui).await, 0);
    assert!(!blocked().await);
}
