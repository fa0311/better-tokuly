//! What a server is told about one thing leaves it there as it is here, however many of it were still on their way when
//! the next was said.
use std::collections::{BTreeMap, BTreeSet};

use rand::{RngExt as _, SeedableRng as _, rngs::StdRng};
use serde_json::{Value, json};
use tokuly_federation::{FederationConfig, delivery::Outcome};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

async fn show(ctx: &Ctx, user: &TestUser, note: Uuid, everyone: bool) {
    let visibility = if everyone { "VISIBILITY_PUBLIC" } else { "VISIBILITY_FRIENDS" };
    ctx.notes("SetNoteVisibility", user, json!({ "noteId": note, "visibility": visibility })).await;
    ctx.fed.note_reach_changed(note, user.id).await.unwrap();
}

async fn edit(ctx: &Ctx, user: &TestUser, note: Uuid, text: &str, version: i32) {
    ctx.notes("EditNote", user, json!({ "noteId": note, "text": text })).await;
    ctx.fed.note_edited(note, user.id, Some(version)).await.unwrap();
}

async fn follows(ctx: &Ctx, user: &TestUser, remote: &Remote, follow: bool) {
    let method = if follow { "FollowRemoteAccount" } else { "UnfollowRemoteAccount" };
    ctx.rpc(method, Some(user), json!({ "actorUrl": remote.actor("bob") })).await.unwrap();
}

async fn is_followed(ctx: &Ctx, user: &TestUser, remote: &Remote) {
    let follow = remote.follow("alice", &ctx.actor_url(user).await);
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
}

async fn removes_follower(ctx: &Ctx, user: &TestUser) {
    let listed = ctx.rpc("ListRemoteFollowers", Some(user), json!({})).await.unwrap();
    let id = &listed["followers"][0]["id"];
    ctx.rpc("RemoveRemoteFollower", Some(user), json!({ "followerId": id })).await.unwrap();
}

/// Everything goes out in the end.
async fn settles(ctx: &Ctx, user: &TestUser) {
    for _ in 0..30 {
        let pending = ctx.pending(user).await;
        if pending.is_empty() {
            return;
        }
        ctx.time_passes(user).await;
        for (id, ..) in pending {
            ctx.all_is_worked_through(user).await;
            ctx.fed.deliver(id).await.unwrap();
        }
    }
    panic!("still on its way: {:?}", ctx.pending(user).await);
}

/// What a server has that takes what it is sent as Mastodon (5.0.4) does: no `Create` of a note it has or was told is
/// gone, and an `Undo` or a `Reject` for whatever follow there is between the two.
#[derive(Default)]
struct Has {
    notes: BTreeMap<String, String>,
    gone: BTreeSet<String>,
    /// `bob` there is followed from here.
    followed: bool,
    /// `alice` there follows someone here.
    follows: bool,
}

impl Has {
    fn after(remote: &Remote) -> Self {
        let mut has = Self::default();
        for activity in remote.activities() {
            let object = &activity["object"];
            let id = object["id"].as_str().unwrap_or_default().to_owned();
            let text = || object["content"].as_str().unwrap_or_default().to_owned();
            match activity["type"].as_str().unwrap() {
                "Create" if !has.gone.contains(&id) => drop(has.notes.entry(id).or_insert_with(text)),
                "Update" if object["type"] == "Note" && !has.gone.contains(&id) => drop(has.notes.insert(id, text())),
                "Delete" => {
                    has.notes.remove(&id);
                    has.gone.insert(id);
                }
                "Follow" => has.followed = true,
                "Undo" => has.followed = false,
                "Accept" => has.follows = true,
                "Reject" => has.follows = false,
                _ => {}
            }
        }
        has
    }
}

/// A note is narrowed, edited and everyone's again before its `Delete` arrived.
#[tokio::test]
async fn a_note_that_comes_back_before_its_deletion_went_reads_as_it_does_now() {
    let ctx = start_with(FederationConfig { max_attempts: 2, ..config() }).await;
    for how in ["not tried", "to be tried again", "given up on", "held by one who left"] {
        let remote = Remote::start().await;
        let yui = ctx.federating(&format!("yui{}", how.len())).await;
        follower(&ctx, &yui, &remote, "alice").await;
        let (note, _) = published(&ctx, &yui).await;
        ctx.all_is_worked_through(&yui).await;
        if how == "held by one who left" {
            removes_follower(&ctx, &yui).await;
            assert_eq!(ctx.deliver_all(&yui).await, ["reject"]);
        }
        show(&ctx, &yui, note, false).await;
        let (delete, ..) = ctx.pending(&yui).await.remove(0);
        let tries = match how {
            "to be tried again" => 1,
            "given up on" => 2,
            _ => 0,
        };
        remote.away(true);
        for _ in 0..tries {
            ctx.time_passes(&yui).await;
            assert!(matches!(ctx.fed.deliver(delete).await.unwrap(), Some(Outcome::Unclear(_))), "{how}");
        }
        remote.away(false);
        edit(&ctx, &yui, note, "消したかった部分なし", 1).await;
        show(&ctx, &yui, note, true).await;
        settles(&ctx, &yui).await;

        let has = Has::after(&remote);
        assert_eq!(has.notes.len(), 1, "{how}");
        assert!(has.notes.values().all(|text| text.contains("消したかった部分なし")), "{how}: {:?}", has.notes);
        let notes = remote.activities().into_iter().filter(|activity| activity["object"]["type"] == "Note");
        let kinds: Vec<String> = notes.map(|activity| activity["type"].as_str().unwrap().to_owned()).collect();
        // Who follows gets it as a new one too: it may never have arrived.
        let expected =
            if how == "held by one who left" { vec!["Create", "Update"] } else { vec!["Create", "Create", "Update"] };
        assert_eq!(kinds, expected, "{how}");

        // The edit's event comes late: it was told.
        ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
        assert!(ctx.pending(&yui).await.is_empty(), "{how}");
        edit(&ctx, &yui, note, "もう一度", 2).await;
        settles(&ctx, &yui).await;
        assert!(Has::after(&remote).notes.values().all(|text| text.contains("もう一度")), "{how}");
    }
}

/// The farewell of an account that is on again is not sent: a note from before is still withdrawn when it is deleted.
#[tokio::test]
async fn a_note_from_before_the_account_was_off_is_deleted_where_it_is_held() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    for enabled in [false, true] {
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
    }
    settles(&ctx, &yui).await;
    assert_eq!(Has::after(&remote).notes.len(), 1);
    assert_eq!(deleted(&ctx, &yui, note).await, ["delete"]);
    assert!(Has::after(&remote).notes.is_empty());
}

#[tokio::test]
async fn what_ended_a_follow_does_not_end_the_next_one() {
    let ctx = start().await;
    for tried in [false, true] {
        let remote = Remote::start().await;
        let yui = ctx.federating(if tried { "yui" } else { "ren" }).await;
        ctx.follow_accepted(&yui, &remote, "bob").await;
        is_followed(&ctx, &yui, &remote).await;
        settles(&ctx, &yui).await;
        ctx.all_is_worked_through(&yui).await;

        follows(&ctx, &yui, &remote, false).await;
        removes_follower(&ctx, &yui).await;
        let ending = ctx.pending(&yui).await;
        assert_eq!(ending.len(), 2);
        if tried {
            remote.away(true);
            for (id, ..) in &ending {
                assert!(matches!(ctx.fed.deliver(*id).await.unwrap(), Some(Outcome::Unclear(_))));
            }
            remote.away(false);
        }
        follows(&ctx, &yui, &remote, true).await;
        is_followed(&ctx, &yui, &remote).await;
        // They may have been taken a moment ago, and are not done with: the new ones wait.
        for (id, kind, _) in
            ctx.pending(&yui).await.into_iter().filter(|(_, kind, _)| ["follow", "accept"].contains(&kind.as_str()))
        {
            let outcome = ctx.fed.deliver(id).await.unwrap();
            assert_eq!(matches!(outcome, Some(Outcome::Waits(_))), tried, "{kind}: {outcome:?}");
        }
        ctx.time_passes(&yui).await;
        for (id, ..) in ending {
            assert_eq!(ctx.fed.deliver(id).await.unwrap(), Some(Outcome::Cancelled("there is a later follow")));
        }
        settles(&ctx, &yui).await;
        let has = Has::after(&remote);
        assert!(has.followed && has.follows, "tried: {tried}");

        // And the other way round.
        follows(&ctx, &yui, &remote, false).await;
        removes_follower(&ctx, &yui).await;
        settles(&ctx, &yui).await;
        let has = Has::after(&remote);
        assert!(!has.followed && !has.follows, "tried: {tried}");
    }
}

/// Anything in any order, with a server that is away at times.
#[tokio::test]
async fn whatever_is_said_a_server_ends_with_what_is_so_here() {
    let ctx = start_with(FederationConfig { max_attempts: 20, ..config() }).await;
    for seed in 0..12 {
        let mut random = StdRng::seed_from_u64(seed);
        let remote = Remote::start().await;
        let yui = ctx.federating(&format!("yui{seed}")).await;
        is_followed(&ctx, &yui, &remote).await;
        let (note, _) = published(&ctx, &yui).await;
        let (mut everyones, mut followed, mut is_follower) = (true, false, true);
        let (mut text, mut version) = ("おしらせ".to_owned(), 0);
        let mut did: Vec<Value> = Vec::new();
        for _ in 0..24 {
            let step = random.random_range(0..12);
            match step {
                0 | 1 => {
                    everyones = !everyones;
                    show(&ctx, &yui, note, everyones).await;
                }
                2 => {
                    version += 1;
                    text = format!("{version}回目");
                    edit(&ctx, &yui, note, &text, version).await;
                }
                3 => {
                    followed = !followed;
                    follows(&ctx, &yui, &remote, followed).await;
                }
                4 => {
                    is_follower = !is_follower;
                    if is_follower {
                        is_followed(&ctx, &yui, &remote).await;
                    } else {
                        removes_follower(&ctx, &yui).await;
                    }
                }
                5 => remote.away(random.random_bool(0.5)),
                6 => ctx.all_is_worked_through(&yui).await,
                7 => ctx.time_passes(&yui).await,
                _ => {
                    let pending = ctx.pending(&yui).await;
                    if !pending.is_empty() {
                        let (id, ..) = pending[random.random_range(0..pending.len())];
                        ctx.fed.deliver(id).await.unwrap();
                    }
                }
            }
            did.push(json!([step, everyones, followed, is_follower]));
        }
        remote.away(false);
        settles(&ctx, &yui).await;
        let has = Has::after(&remote);
        let why = format!("seed {seed}: {did:?}");
        assert_eq!((has.followed, has.follows), (followed, is_follower), "{why}");
        assert!(everyones || has.notes.is_empty(), "{why}");
        assert!(has.notes.values().all(|held| held.contains(&text)), "{:?} instead of {text}, {why}", has.notes);
    }
}
