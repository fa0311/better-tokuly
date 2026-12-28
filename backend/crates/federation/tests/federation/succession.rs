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
    ctx.fed.note_reach_changed(note, user.id, changed()).await.unwrap();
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
                // A `Delete` is final: what comes after one is another object.
                "Create" => {
                    assert!(!has.gone.contains(&id), "{id} is gone there, and comes again");
                    has.notes.entry(id).or_insert_with(text);
                }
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

/// A note is narrowed, edited and everyone's again before its `Delete` arrived: that still goes, and the note comes as
/// another one.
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
        let before = remote.activities().len();
        edit(&ctx, &yui, note, "消したかった部分なし", 1).await;
        show(&ctx, &yui, note, true).await;
        settles(&ctx, &yui).await;

        let (first, second) = (format!("{HERE}/ap/notes/{note}"), format!("{HERE}/ap/notes/{note}/2"));
        let has = Has::after(&remote);
        assert_eq!(has.gone.contains(&first), how != "given up on", "{how}");
        let back = has.notes.get(&second);
        assert_eq!(back.is_some(), how != "held by one who left", "{how}: nobody there is sent it");
        assert!(back.is_none_or(|text| text.contains("消したかった部分なし")), "{how}: {back:?}");
        let kinds = |from: usize| -> Vec<String> {
            let mut kinds: Vec<String> =
                remote.activities()[from..].iter().map(|a| a["type"].as_str().unwrap().to_owned()).collect();
            kinds.sort_unstable();
            kinds
        };
        let expected: &[&str] = match how {
            "given up on" => &["Create"],
            "held by one who left" => &["Delete"],
            _ => &["Create", "Delete"],
        };
        assert_eq!(kinds(before), expected, "{how}");

        // The edit's event comes late: the note says it already.
        ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
        settles(&ctx, &yui).await;
        edit(&ctx, &yui, note, "もう一度", 2).await;
        settles(&ctx, &yui).await;
        let has = Has::after(&remote);
        assert!(has.notes.get(&second).is_none_or(|text| text.contains("もう一度")), "{how}");
        // Where the first `Delete` was given up on, the next withdrawal of the note is one of both.
        deleted(&ctx, &yui, note).await;
        settles(&ctx, &yui).await;
        assert_eq!(Has::after(&remote).notes, BTreeMap::new(), "{how}");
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
        assert!(has.notes.len() <= usize::from(everyones), "{:?}, {why}", has.notes);
        assert!(has.notes.values().all(|held| held.contains(&text)), "{:?} instead of {text}, {why}", has.notes);
    }
}

/// A note that comes back and is edited while the server is down: the `Update` stays behind the `Create`, however often that fails.
#[tokio::test]
async fn the_update_of_a_note_that_comes_back_waits_for_a_create_that_fails() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    show(&ctx, &yui, note, false).await;
    show(&ctx, &yui, note, true).await;
    edit(&ctx, &yui, note, "直した", 1).await;
    let before = remote.activities().len();
    remote.away(true);
    let of_kind = async |wanted: &str| {
        let pending = ctx.pending(&yui).await;
        pending.into_iter().find(|(_, kind, _)| kind == wanted).expect("is on its way").0
    };
    let (create, update) = (of_kind("create").await, of_kind("update").await);
    for _ in 0..3 {
        ctx.time_passes(&yui).await;
        ctx.all_is_worked_through(&yui).await;
        assert!(matches!(ctx.fed.deliver(update).await.unwrap(), Some(Outcome::Waits(_))));
        assert!(matches!(ctx.fed.deliver(create).await.unwrap(), Some(Outcome::Unclear(_))));
    }
    remote.away(false);
    ctx.time_passes(&yui).await;
    ctx.all_is_worked_through(&yui).await;
    assert!(matches!(ctx.fed.deliver(update).await.unwrap(), Some(Outcome::Waits(_))));
    settles(&ctx, &yui).await;
    let since = remote.activities().split_off(before);
    let kinds = since.iter().filter(|activity| activity["type"] != "Delete").map(|activity| activity["type"].clone());
    assert_eq!(kinds.collect::<Vec<Value>>(), ["Create", "Update"]);
}

/// Some servers (Misskey up to 13.10) give every follow of the same two the same ID.
#[tokio::test]
async fn a_reject_does_not_end_the_next_follow_of_the_same_id() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let follow = remote.follow("alice", &ctx.actor_url(&yui).await);
    let again = async |at: chrono::DateTime<chrono::Utc>| {
        assert_eq!(ctx.send(remote.signed_at("alice", "/ap/inbox", &follow, at)).await.status, 202);
    };
    again(chrono::Utc::now()).await;
    settles(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    removes_follower(&ctx, &yui).await;
    again(chrono::Utc::now() - chrono::Duration::seconds(5)).await;
    settles(&ctx, &yui).await;
    assert_eq!(ctx.follower_count(&yui).await, 1);
    let answers: Vec<Value> = remote.activities().iter().map(|activity| activity["type"].clone()).collect();
    assert_eq!(answers, ["Accept", "Accept"]);
}

/// A follow that is refused is told so, though the one before it stands: that one is not later.
#[tokio::test]
async fn a_follow_that_is_refused_beside_one_that_stands_is_answered() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    is_followed(&ctx, &yui, &remote).await;
    settles(&ctx, &yui).await;
    let moderator = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let limit = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_LIMIT", "reason": "様子見" });
    ctx.admin("SetInstancePolicy", Some(&moderator), limit).await.unwrap();
    is_followed(&ctx, &yui, &remote).await;
    settles(&ctx, &yui).await;
    assert_eq!(remote.activities().last().unwrap()["type"], "Reject");
}

/// The `Delete` of the narrowed note was given up on; then its author deletes it, and the server is there again.
#[tokio::test]
async fn a_note_whose_deletion_was_given_up_on_is_deleted_there_when_its_author_deletes_it() {
    let ctx = start_with(FederationConfig { max_attempts: 1, ..config() }).await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    remote.away(true);
    show(&ctx, &yui, note, false).await;
    settles(&ctx, &yui).await;
    remote.away(false);
    assert_eq!(Has::after(&remote).notes.len(), 1);
    deleted(&ctx, &yui, note).await;
    assert!(Has::after(&remote).notes.is_empty(), "its author deleted it, and it is still there");
}

/// Somebody liked it and was blocked; their server took the `Delete`.
#[tokio::test]
async fn a_note_that_comes_back_is_not_sent_to_a_blocked_accounts_server_that_deleted_it() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &remote, "alice").await;
    let (note, _) = published(&ctx, &yui).await;
    let like = remote.activity("alice", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &like)).await.status, 202);
    ctx.rpc("BlockRemoteAccount", Some(&yui), json!({ "actorUrl": remote.actor("alice") })).await.unwrap();
    settles(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    show(&ctx, &yui, note, false).await;
    settles(&ctx, &yui).await;
    assert_eq!(remote.activities().last().unwrap()["type"], "Delete");
    let before = remote.activities().len();
    edit(&ctx, &yui, note, "ブロックした人には送らない", 1).await;
    show(&ctx, &yui, note, true).await;
    settles(&ctx, &yui).await;
    assert_eq!(remote.activities()[before..], Vec::<Value>::new());
}

/// The note's audience is changed twice at the same moment, and it is edited: what the last of it says is there.
#[tokio::test]
async fn two_changes_of_the_audience_at_once_leave_what_is_so_here() {
    let ctx = start().await;
    let remote = Remote::start().await;
    for round in 0..8 {
        let yui = ctx.federating(&format!("yui{round}")).await;
        follower(&ctx, &yui, &remote, "alice").await;
        let (note, _) = published(&ctx, &yui).await;
        let text = format!("{round}回目");
        tokio::join!(
            show(&ctx, &yui, note, false),
            show(&ctx, &yui, note, true),
            edit(&ctx, &yui, note, &text, 1),
            show(&ctx, &yui, note, round % 2 == 0),
        );
        // The event of the last change comes last.
        show(&ctx, &yui, note, round % 2 == 0).await;
        settles(&ctx, &yui).await;
        let has = Has::after(&remote);
        let held: Vec<_> = has.notes.iter().filter(|(id, _)| id.contains(&note.to_string())).collect();
        assert!(held.len() <= usize::from(round % 2 == 0), "{round}: {held:?}");
        assert!(held.iter().all(|(_, held)| held.contains(&text)), "{round}: {held:?}");
    }
}
