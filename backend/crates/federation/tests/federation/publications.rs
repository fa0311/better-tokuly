//! A note that is everyone's again after it was withdrawn is another object to other servers.
use serde_json::{Value, json};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

async fn show(ctx: &Ctx, user: &TestUser, note: Uuid, visibility: &str) -> Vec<String> {
    ctx.notes("SetNoteVisibility", user, json!({ "noteId": note, "visibility": visibility })).await;
    ctx.fed.note_reach_changed(note, user.id, changed()).await.unwrap();
    ctx.deliver_all(user).await
}

/// A note of `user` that was withdrawn and is back.
async fn back(ctx: &Ctx, user: &TestUser) -> Uuid {
    let (note, _) = published(ctx, user).await;
    for visibility in ["VISIBILITY_FRIENDS", "VISIBILITY_PUBLIC"] {
        show(ctx, user, note, visibility).await;
    }
    note
}

/// `name` of `remote` does `kind` to what is at `object`; the ID of the activity.
async fn does(ctx: &Ctx, remote: &Remote, name: &str, kind: &str, object: &str) -> String {
    let mut activity = remote.activity(name, kind, &json!(object));
    activity["id"] = json!(format!("{}/{kind}/{}", remote.actor(name), Uuid::now_v7()));
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &activity)).await.status, 202);
    activity["id"].as_str().unwrap().to_owned()
}

async fn likes(ctx: &Ctx, note: Uuid) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_interactions WHERE note_id = $1 AND kind = 'like'")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn each_publication_has_an_address_and_the_ended_ones_are_gone() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let note = back(&ctx, &yui).await;
    let get = async |address: String| {
        let answer = ctx.get(&address).await;
        (answer.status.as_u16(), answer.body["type"].clone(), answer.body["id"].clone(), answer.body["url"].clone())
    };
    let (first, page) = (format!("/ap/notes/{note}"), json!(format!("{HERE}/notes/{note}")));
    let second = format!("{first}/2");
    assert_eq!(get(first.clone()).await, (410, json!("Tombstone"), json!(format!("{HERE}{first}")), Value::Null));
    assert_eq!(get(second.clone()).await, (200, json!("Note"), json!(format!("{HERE}{second}")), page));
    for never in ["/3", "/1", "/02", "/2/", "/x"] {
        assert_eq!(get(format!("{first}{never}")).await.0, 404, "{never}");
    }
    let outbox = ctx.get(&format!("{}/outbox?page=true", ctx.actor_path(&yui).await)).await.body;
    assert_eq!(outbox["orderedItems"][0]["object"]["id"], format!("{HERE}{second}"));
    // What answers it names what is there.
    let answer = json!({ "text": "そうだね", "visibility": "VISIBILITY_PUBLIC", "replyToId": note });
    let answer = ctx.notes("CreateNote", &yui, answer).await["note"]["id"].as_str().unwrap().to_owned();
    assert_eq!(ctx.get(&format!("/ap/notes/{answer}")).await.body["inReplyTo"], format!("{HERE}{second}"));
    // Its author is suspended: that hides the one that is out, and brings back nothing.
    ctx.app.set_suspended(&yui, true).await;
    assert_eq!((get(first.clone()).await.0, get(second.clone()).await.0), (410, 403));
    ctx.app.set_suspended(&yui, false).await;
    show(&ctx, &yui, note, "VISIBILITY_FRIENDS").await;
    assert_eq!((get(first).await.0, get(second).await.0), (410, 410));
}

/// Likes given before stay with the note here; the server they came from has nothing of them any more.
#[tokio::test]
async fn whoever_liked_it_before_can_like_it_again_and_take_that_back() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let (note, _) = published(&ctx, &yui).await;
    let first = format!("{HERE}/ap/notes/{note}");
    let second = format!("{first}/2");
    does(&ctx, &remote, "bob", "Like", &first).await;
    show(&ctx, &yui, note, "VISIBILITY_FRIENDS").await;
    show(&ctx, &yui, note, "VISIBILITY_PUBLIC").await;
    assert_eq!(likes(&ctx, note).await, 1);
    does(&ctx, &remote, "carol", "Like", &first).await;
    assert_eq!(likes(&ctx, note).await, 1, "that one is gone");

    let again = does(&ctx, &remote, "bob", "Like", &second).await;
    assert_eq!(likes(&ctx, note).await, 1);
    // A second one of the same publication changes nothing, as ever.
    does(&ctx, &remote, "bob", "Like", &second).await;
    // Its server has the note, though it was never sent there.
    assert_eq!(edited(&ctx, &yui, note).await, ["update"]);
    assert_eq!(remote.last_of("Update")["object"]["id"], second);
    does(&ctx, &remote, "bob", "Undo", &again).await;
    assert_eq!(likes(&ctx, note).await, 0);
}

/// What a server like this one sends of a note that is everyone's, then its friends' alone, then everyone's again, as
/// another server like this one takes it.
#[tokio::test]
async fn a_server_like_this_one_has_it_as_another_post_and_the_first_stays_gone() {
    let ctx = start().await;
    let (listening, there) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &listening, "alice").await;
    let before = listening.activities().len();
    back(&ctx, &yui).await;
    // The same activities, from a server at another address.
    let (actor, base) = (ctx.actor_url(&yui).await, format!("http://{}", there.host()));
    let sent: Vec<Value> = listening.activities()[before..]
        .iter()
        .map(|activity| activity.to_string().replace(&actor, &there.actor("yui")).replace(HERE, &base))
        .map(|activity| serde_json::from_str(&activity).unwrap())
        .collect();
    let kinds: Vec<&str> = sent.iter().map(|activity| activity["type"].as_str().unwrap()).collect();
    assert_eq!(kinds, ["Create", "Delete", "Create"]);
    let mio = ctx.federating("mio").await;
    ctx.follow_accepted(&mio, &there, "yui").await;
    for (activity, shown) in sent.iter().zip([1, 0, 1]) {
        assert_eq!(ctx.send(there.signed("yui", "/ap/inbox", activity)).await.status, 202);
        assert_eq!(ctx.timeline(&mio).await.len(), shown, "after {activity}");
    }
}
