//! Of two things another server says of one post, poll or account, the newer one stands, in whatever order they arrive.
use serde_json::{Value, json};
use tokuly_testkit::TestUser;

use crate::common::*;

/// `activity`, said at `time`, as Misskey says it of every activity; without one, as Mastodon tells a poll's counts.
async fn say(ctx: &Ctx, remote: &Remote, kind: &str, object: &Value, time: Option<&str>) {
    let mut activity = remote.activity("alice", kind, object);
    if let Some(time) = time {
        activity["published"] = json!(time);
    }
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &activity)).await.status, 202);
}

/// A poll with these votes.
fn counted(question: &Value, votes: [i64; 2]) -> Value {
    let option = |name: &str, votes: i64| json!({ "type": "Note", "name": name, "replies": { "type": "Collection", "totalItems": votes } });
    let mut counted = question.clone();
    counted["type"] = json!("Question");
    counted["oneOf"] = json!([option("いぬ", votes[0]), option("ねこ", votes[1])]);
    counted["endTime"] = json!("2999-01-01T00:00:00Z");
    counted
}

/// Someone here who reads alice, whose poll has no votes yet.
async fn asked(ctx: &Ctx) -> (TestUser, Remote, Value) {
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "alice").await;
    let question = remote.note("alice", "<p>どっち？</p>");
    say(ctx, &remote, "Create", &counted(&question, [0, 0]), None).await;
    (yui, remote, question)
}

/// The votes shown in the newest note `user` reads.
async fn votes(ctx: &Ctx, user: &TestUser) -> [i64; 2] {
    let note = ctx.timeline(user).await.remove(0);
    [0, 1].map(|n| note["poll"]["choices"][n]["votes"].as_str().map_or(0, |votes| votes.parse().unwrap()))
}

const EARLIER: &str = "2026-12-01T10:00:00.100Z";
const LATER: &str = "2026-12-01T10:00:00.250Z";

#[tokio::test]
async fn the_newer_counts_stand_in_whatever_order_they_arrive() {
    let ctx = start().await;
    let (yui, remote, question) = asked(&ctx).await;
    // Said with a time (the newer may be the smaller: its server says so), at the same time, and without one.
    let cases = [
        ((Some(EARLIER), [5, 1]), (Some(LATER), [3, 1])),
        ((Some("2026-12-02T10:00:00Z"), [3, 1]), (Some("2026-12-02T10:00:00Z"), [3, 2])),
        ((None, [4, 2]), (None, [4, 4])),
    ];
    for (older, newer) in cases {
        let say = |(time, votes): (Option<&'static str>, [i64; 2])| {
            let (ctx, remote, object) = (&ctx, &remote, counted(&question, votes));
            async move { say(ctx, remote, "Update", &object, time).await }
        };
        say(older).await;
        assert_eq!(votes(&ctx, &yui).await, older.1);
        say(newer).await;
        assert_eq!(votes(&ctx, &yui).await, newer.1);
        say(older).await;
        assert_eq!(votes(&ctx, &yui).await, newer.1, "{older:?} after {newer:?}");
    }
}

#[tokio::test]
async fn two_counts_that_arrive_at_once_end_with_the_newer() {
    let ctx = start().await;
    for times in [[Some(EARLIER), Some(LATER)], [None, None]] {
        for newer_first in [false, true] {
            let (yui, remote, question) = asked(&ctx).await;
            let mut said = [(counted(&question, [1, 0]), times[0]), (counted(&question, [1, 1]), times[1])];
            if newer_first {
                said.reverse();
            }
            let mut held = ctx.app.core.db.begin().await.unwrap();
            sqlx::query("SELECT 1 FROM note_remote_notes WHERE uri = $1 FOR UPDATE")
                .bind(question["id"].as_str())
                .execute(&mut *held)
                .await
                .unwrap();
            // Both have been read, and wait for the post, one behind the other.
            let first = say(&ctx, &remote, "Update", &said[0].0, said[0].1);
            let second = async {
                tokio::time::sleep(std::time::Duration::from_millis(100)).await;
                say(&ctx, &remote, "Update", &said[1].0, said[1].1).await;
            };
            let settle = tokio::time::sleep(std::time::Duration::from_millis(300));
            ctx.app.once_it_waits(held, async { tokio::join!(first, second) }, settle).await;
            assert_eq!(votes(&ctx, &yui).await, [1, 1], "{times:?}, the newer first: {newer_first}");
        }
    }
}

#[tokio::test]
async fn a_poll_that_is_over_stays_over_and_a_time_far_ahead_stops_nothing() {
    let ctx = start().await;
    let (yui, remote, question) = asked(&ctx).await;
    // Its clock is years ahead once: what it says afterwards still counts.
    say(&ctx, &remote, "Update", &counted(&question, [1, 0]), Some("2999-01-01T00:00:00Z")).await;
    let now = (chrono::Utc::now() + chrono::Duration::seconds(5)).to_rfc3339();
    say(&ctx, &remote, "Update", &counted(&question, [2, 0]), Some(&now)).await;
    assert_eq!(votes(&ctx, &yui).await, [2, 0]);

    let mut over = counted(&question, [2, 3]);
    over["closed"] = json!("2026-12-01T00:00:00Z");
    say(&ctx, &remote, "Update", &over, None).await;
    say(&ctx, &remote, "Update", &counted(&question, [2, 3]), None).await;
    assert_eq!(ctx.timeline(&yui).await[0]["poll"]["closed"], true);
}

#[tokio::test]
async fn an_older_version_of_a_post_does_not_replace_a_newer_one() {
    let ctx = start().await;
    let (yui, remote, question) = asked(&ctx).await;
    let mio = ctx.federating("mio").await;
    // It names someone here, whose notification quotes it.
    let mut first = counted(&question, [0, 0]);
    first["id"] = json!(format!("{}-named", question["id"].as_str().unwrap()));
    first["tag"] = json!([{ "type": "Mention", "href": ctx.actor_url(&mio).await, "name": "@mio" }]);
    say(&ctx, &remote, "Create", &first, None).await;
    let edited = |text: &str, updated: &str, votes: [i64; 2]| {
        let mut edited = counted(&first, votes);
        (edited["content"], edited["updated"]) = (json!(format!("<p>{text}</p>")), json!(updated));
        edited
    };
    let newest = edited("いちばん新しい", "2026-12-01T12:00:00Z", [2, 0]);
    say(&ctx, &remote, "Update", &newest, None).await;
    // An edit before that one, and counts told before any.
    say(&ctx, &remote, "Update", &edited("そのまえ", "2026-12-01T11:00:00Z", [9, 9]), None).await;
    say(&ctx, &remote, "Update", &counted(&first, [9, 9]), None).await;

    let note = ctx.timeline(&yui).await.remove(0);
    assert_eq!(note["text"], "いちばん新しい");
    assert_eq!(note["editedAt"], "2026-12-01T12:00:00Z");
    assert_eq!(votes(&ctx, &yui).await, [2, 0]);
    assert_eq!(ctx.inbox(&mio).await, [("note.remote_mention".to_owned(), "いちばん新しい".to_owned())]);

    // The counts of the edited post go on.
    say(&ctx, &remote, "Update", &edited("いちばん新しい", "2026-12-01T12:00:00Z", [2, 1]), None).await;
    assert_eq!(votes(&ctx, &yui).await, [2, 1]);
}

#[tokio::test]
async fn an_older_profile_does_not_replace_a_newer_one() {
    let ctx = start().await;
    let (yui, remote, _) = asked(&ctx).await;
    let named = |name: &str| {
        let mut document = remote.document("alice");
        document["name"] = json!(name);
        document
    };
    let shown = async || ctx.timeline(&yui).await[0]["author"]["displayName"].clone();
    say(&ctx, &remote, "Update", &named("あたらしい"), Some(LATER)).await;
    say(&ctx, &remote, "Update", &named("ふるい"), Some(EARLIER)).await;
    assert_eq!(shown().await, "あたらしい");
    let (newer, older) = (named("もっと"), named("すこし"));
    tokio::join!(
        say(&ctx, &remote, "Update", &newer, Some("2026-12-03T10:00:00.002Z")),
        say(&ctx, &remote, "Update", &older, Some("2026-12-03T10:00:00.001Z")),
    );
    assert_eq!(shown().await, "もっと");
    // A server that says no time: the last to arrive.
    say(&ctx, &remote, "Update", &named("いま"), None).await;
    assert_eq!(shown().await, "いま");
    // What its server was asked for after this one arrived is newer.
    sqlx::query("UPDATE federation_remote_actors SET fetched_at = now() + interval '1 minute' WHERE uri = $1")
        .bind(remote.actor("alice"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    say(&ctx, &remote, "Update", &named("まえ"), None).await;
    assert_eq!(shown().await, "いま");
    // Unless its server says that it said this one later: two that arrive at once are read here in either order.
    say(&ctx, &remote, "Update", &named("さいご"), Some("2026-12-04T10:00:00Z")).await;
    assert_eq!(shown().await, "さいご");
}

#[tokio::test]
async fn an_account_that_changes_while_it_accepts_a_follow_is_shown_as_it_is_now() {
    let ctx = start().await;
    let (_, remote, _) = asked(&ctx).await;
    let mio = ctx.federating("mio").await;
    ctx.rpc("FollowRemoteAccount", Some(&mio), json!({ "actorUrl": remote.actor("alice") })).await.unwrap();
    ctx.deliver_all(&mio).await;
    let accept = remote.accept("alice", &remote.last_of("Follow"));
    let mut document = remote.document("alice");
    document["name"] = json!("あたらしい");
    // The answer has read alice as she was, and waits.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM federation_following WHERE user_id = $1 FOR UPDATE")
        .bind(mio.id)
        .execute(&mut *held)
        .await
        .unwrap();
    let accepting = ctx.send(remote.signed("alice", "/ap/inbox", &accept));
    let changing = say(&ctx, &remote, "Update", &document, None);
    assert_eq!(ctx.app.once_it_waits(held, accepting, changing).await.status, 202);
    let note = ctx.timeline(&mio).await.remove(0);
    assert_eq!(note["author"]["displayName"], "あたらしい");
}

#[tokio::test]
async fn likes_that_arrive_at_once_are_all_counted() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let send = |name: &'static str, kind: &'static str| {
        let activity = remote.activity(name, kind, &json!(format!("{HERE}/ap/notes/{note}")));
        let request = remote.signed(name, "/ap/inbox", &activity);
        let ctx = &ctx;
        async move { assert_eq!(ctx.send(request).await.status, 202) }
    };
    // Both are known already: the first word of a new server makes others of it wait for a reason of its own.
    for name in ["bob", "carol"] {
        send(name, "Announce").await;
    }
    // Neither may store its count before both have come as far as they can.
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM notes WHERE id = $1 FOR UPDATE").bind(note).execute(&mut *held).await.unwrap();
    let settle = tokio::time::sleep(std::time::Duration::from_millis(500));
    ctx.app.once_it_waits(held, async { tokio::join!(send("bob", "Like"), send("carol", "Like")) }, settle).await;
    let likes: i32 = sqlx::query_scalar("SELECT remote_like_count::int FROM notes WHERE id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(likes, 2);
}
