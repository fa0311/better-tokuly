//! What `live:manage` opens to a token, and that every access has an address
//! of its own for each overlay. (That it ends with the access, whichever way
//! that ends, is with the stream keys: `stream_keys.rs`.)
use std::time::Duration;

use serde_json::{Value, json};
use tokuly_testkit::TestUser;

use crate::stream_keys::World;

const ADD: &str = "live.v1.LiveChatService/AddModerator";
const DISMISS: &str = "live.v1.LiveChatService/RemoveModerator";
const MODERATORS: &str = "live.v1.LiveChatService/ListModerators";
const LIST: &str = "live.v1.OverlayService/ListOverlays";
const CREATE: &str = "live.v1.OverlayService/CreateOverlay";
const UPDATE: &str = "live.v1.OverlayService/UpdateOverlay";
const DELETE: &str = "live.v1.OverlayService/DeleteOverlay";
const RENEW: &str = "live.v1.OverlayService/RotateOverlayToken";
const QUIET: Duration = Duration::from_millis(300);

/// The token in an answer about one overlay; its address carries the same.
fn told(answer: &Value) -> String {
    let token = answer["overlay"]["token"].as_str().expect("the overlay's token");
    assert!(answer["overlay"]["url"].as_str().unwrap().ends_with(&format!("/overlay/{token}")));
    token.to_owned()
}

/// A new overlay of the channel, as `by` is told it: its ID and token.
async fn create(w: &World, by: &TestUser, channel: &str, kind: &str) -> (String, String) {
    let made = w.call(by, CREATE, json!({ "channelId": channel, "kind": kind, "name": "Widget" })).await;
    (made["overlay"]["id"].as_str().unwrap().to_owned(), told(&made))
}

/// How many addresses credentials have, and how many the person has.
async fn addresses(w: &World, channel: &str) -> (i64, i64) {
    sqlx::query_as(
        "SELECT count(a.access_id), count(*) - count(a.access_id)
         FROM live_overlay_addresses a JOIN live_overlays o ON o.id = a.overlay_id WHERE o.channel_id = $1::uuid",
    )
    .bind(channel)
    .fetch_one(&w.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn moderators_and_overlays_take_their_own_scope_and_ones_own_channel() {
    let w = World::start().await;
    let (alice, bob, mona) = (w.app.user("alice").await, w.app.user("bob").await, w.app.user("mona").await);
    let channel = w.channel(&alice).await;
    w.call(&mona, "video.v1.ChannelService/Subscribe", json!({ "channelId": channel })).await;
    let (overlay, _) = create(&w, &alice, &channel, "OVERLAY_KIND_CHAT_BOX").await;
    let on_channel = json!({ "channelId": channel });
    let person = json!({ "channelId": channel, "userId": mona.id });
    let new = json!({ "channelId": channel, "kind": "OVERLAY_KIND_POLL", "name": "Poll" });
    let one = json!({ "overlayId": overlay });
    let (writer, _) = w.token(&alice, &["live:write", "live:broadcast", "video:write"]).await;
    let (setup, token) = w.token(&alice, &["live:manage"]).await;
    let (stranger, _) = w.token(&bob, &["live:manage"]).await;
    for (method, request, hidden) in [
        (ADD, &person, "CHANNEL_NOT_FOUND"),
        (DISMISS, &person, "CHANNEL_NOT_FOUND"),
        (LIST, &on_channel, "CHANNEL_NOT_FOUND"),
        (CREATE, &new, "CHANNEL_NOT_FOUND"),
        (UPDATE, &one, "OVERLAY_NOT_FOUND"),
        (RENEW, &one, "OVERLAY_NOT_FOUND"),
        (DELETE, &one, "OVERLAY_NOT_FOUND"),
    ] {
        assert_eq!(w.refusal(&writer, method, request.clone()).await, "INSUFFICIENT_SCOPE", "{method}");
        assert_eq!(w.refusal(&stranger, method, request.clone()).await, hidden, "{method}");
    }
    // The power gives itself alone: not reading, not writing, not going on air.
    let (stream, _) = w.stream(&alice).await;
    assert_eq!(w.refusal(&setup, MODERATORS, on_channel.clone()).await, "INSUFFICIENT_SCOPE");
    for method in ["EndStream", "GetIngestInfo"] {
        let method = format!("live.v1.LiveStreamService/{method}");
        assert_eq!(w.refusal(&setup, &method, json!({ "streamId": stream })).await, "INSUFFICIENT_SCOPE", "{method}");
    }

    let moderators = async || {
        let listed = w.call(&alice, MODERATORS, on_channel.clone()).await;
        listed["moderators"].as_array().map_or(0, Vec::len)
    };
    w.call(&setup, ADD, person.clone()).await;
    assert_eq!(moderators().await, 1);
    w.call(&setup, DISMISS, person.clone()).await;
    assert_eq!(moderators().await, 0);
    let made = told(&w.call(&setup, CREATE, new).await);
    assert!(w.page(&made).await.is_some());
    assert_eq!(w.call(&setup, LIST, on_channel.clone()).await["overlays"].as_array().unwrap().len(), 2);
    let renamed = w.call(&setup, UPDATE, json!({ "overlayId": overlay, "name": "Talk" })).await;
    assert_eq!(renamed["overlay"]["name"], "Talk");
    w.call(&setup, DELETE, one).await;
    assert_eq!(w.page(&told(&renamed)).await, None);

    // What it made is the person's and stays: the moderator, and the overlay under an address of their own.
    w.call(&setup, ADD, person).await;
    w.revoke(&alice, &token).await;
    assert_eq!(moderators().await, 1);
    let own = w.overlay(&alice, &channel).await;
    assert!(own != made && w.page(&own).await.is_some() && w.page(&made).await.is_none());

    // An application and a bot do the same, the bot on its own channel.
    let app = w.application(&bob, &["live:manage"]).await;
    let studio = w.allow(&alice, &app, "live:manage").await;
    let (_, address) = create(&w, &studio, &channel, "OVERLAY_KIND_GOAL").await;
    assert!(w.page(&address).await.is_some());
    w.withdraw(&alice, &app).await;
    assert_eq!(w.page(&address).await, None);
    let (bot, _) = w.bot(&alice, &["live:manage", "video:write"]).await;
    let bots = w.channel(&bot).await;
    let (_, address) = create(&w, &bot, &bots, "OVERLAY_KIND_CHAT_BOX").await;
    assert!(w.page(&address).await.is_some());
    assert_eq!(w.refusal(&bot, LIST, on_channel).await, "CHANNEL_NOT_FOUND");
}

#[tokio::test]
async fn every_access_has_an_address_of_its_own_and_all_show_the_same_widget() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let channel = w.channel(&alice).await;
    let (overlay, own) = create(&w, &alice, &channel, "OVERLAY_KIND_ALERT_BOX").await;
    let one = json!({ "overlayId": overlay });
    let (first, _) = w.token(&alice, &["live:manage"]).await;
    let (second, token) = w.token(&alice, &["live:manage"]).await;
    let (firsts, seconds) = (w.overlay(&first, &channel).await, w.overlay(&second, &channel).await);
    assert!(own != firsts && own != seconds && firsts != seconds, "nobody is told another's");
    assert_eq!(told(&w.call(&first, UPDATE, one.clone()).await), firsts, "whichever answer tells it");
    assert_eq!(w.overlay(&alice, &channel).await, own);

    // Each hears everything, on a topic of its own; the sample alert counts widgets, not addresses.
    let mut pages = Vec::new();
    for token in [&own, &firsts, &seconds] {
        pages.push(w.app.listen_topic(&w.page(token).await.expect("its page")).await);
    }
    let alert = json!({ "channelId": channel, "kind": "ALERT_KIND_RAID" });
    assert_eq!(w.call(&alice, "live.v1.OverlayService/SendTestAlert", alert).await["overlayCount"], 1);
    w.call(&alice, UPDATE, json!({ "overlayId": overlay, "name": "Bells" })).await;
    for page in &mut pages {
        assert_eq!(page.drain(QUIET).await.len(), 2, "the alert and the reload");
    }

    // Replacing one replaces the caller's.
    let renewed = told(&w.call(&first, RENEW, one.clone()).await);
    assert!(w.page(&renewed).await.is_some() && w.page(&firsts).await.is_none());
    assert_eq!(pages[1].drain(QUIET).await.len(), 1, "told to stop");
    let owns = told(&w.call(&alice, RENEW, one.clone()).await);
    assert!(w.page(&owns).await.is_some() && w.page(&own).await.is_none() && w.page(&renewed).await.is_some());
    assert!(w.page(&seconds).await.is_some());
    assert!(pages[2].drain(QUIET).await.is_empty());

    // The page behind an address whose access ended is told, and nobody else's.
    w.revoke(&alice, &token).await;
    w.deliver().await;
    assert_eq!(pages[2].drain(QUIET).await.len(), 1);
    assert!(w.page(&owns).await.is_some() && w.page(&renewed).await.is_some());

    // Deleted, it is gone for everybody.
    let mut theirs = w.app.listen_topic(&w.page(&owns).await.unwrap()).await;
    w.call(&first, DELETE, one).await;
    assert!(w.page(&owns).await.is_none() && w.page(&renewed).await.is_none());
    assert_eq!(theirs.drain(QUIET).await.len(), 1);
}

/// Nothing happens when a token passes its time: the page that is still open is let go when something would be sent to it.
#[tokio::test]
async fn an_open_page_hears_nothing_more_once_the_token_is_past_its_time() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let channel = w.channel(&alice).await;
    let (_, own) = create(&w, &alice, &channel, "OVERLAY_KIND_ALERT_BOX").await;
    let (setup, token) = w.token(&alice, &["live:manage"]).await;
    let address = w.overlay(&setup, &channel).await;
    let mut page = w.app.listen_topic(&w.page(&address).await.unwrap()).await;
    let mut persons = w.app.listen_topic(&w.page(&own).await.unwrap()).await;
    w.db("UPDATE dev_tokens SET expires_at = now() - interval '1 s' WHERE id = $1::uuid", &token).await;
    let alert = json!({ "channelId": channel, "kind": "ALERT_KIND_RAID" });
    w.call(&alice, "live.v1.OverlayService/SendTestAlert", alert).await;
    assert_eq!(persons.drain(QUIET).await.len(), 1);
    assert!(page.drain(QUIET).await.is_empty());
    assert_eq!(addresses(&w, &channel).await, (0, 1));
    w.deliver().await;
    assert_eq!(page.drain(QUIET).await.len(), 1, "told to stop");
}

/// Of many answers at once each tells the same address; and none is left of an access that ends meanwhile.
#[tokio::test]
async fn addresses_asked_for_at_once_are_one_and_none_outlasts_the_access() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let channel = w.channel(&alice).await;
    let mut overlays = Vec::new();
    for _ in 0..4 {
        overlays.push(create(&w, &alice, &channel, "OVERLAY_KIND_CHAT_BOX").await.0);
    }
    let (setup, _) = w.token(&alice, &["live:manage"]).await;
    let told = futures::future::join_all((0..8).map(|_| w.overlay(&setup, &channel))).await;
    assert!(told.iter().all(|token| *token == told[0]), "{told:?}");
    let renew = json!({ "overlayId": overlays[0] });
    futures::future::join_all((0..6).map(|_| w.call(&setup, RENEW, renew.clone()))).await;
    assert_eq!(addresses(&w, &channel).await, (4, 4));

    for round in 0..10 {
        let (passing, token) = w.token(&alice, &["live:manage"]).await;
        let ask = async |method: &str, request: Value, delay: u64| {
            tokio::time::sleep(Duration::from_millis(delay)).await;
            let _: Result<Value, _> = w.app.call(&format!("tokuly.{method}"), Some(&passing), &request).await;
        };
        let end = async {
            tokio::time::sleep(Duration::from_millis(2 * (round % 5))).await;
            w.revoke(&alice, &token).await;
        };
        let on_channel = json!({ "channelId": channel });
        tokio::join!(
            end,
            ask(LIST, on_channel.clone(), 0),
            ask(LIST, on_channel.clone(), 4),
            ask(RENEW, renew.clone(), 2),
            ask(UPDATE, renew.clone(), 6)
        );
        assert_eq!(addresses(&w, &channel).await, (4, 4), "round {round}");
    }
}

/// How often overlays may be changed is counted for each access: an application does not use up the person's.
#[tokio::test]
async fn an_application_does_not_use_up_how_often_the_person_may_change_their_overlays() {
    let w = World::start().await;
    let alice = w.app.user("alice").await;
    let channel = w.channel(&alice).await;
    let (overlay, _) = create(&w, &alice, &channel, "OVERLAY_KIND_CHAT_BOX").await;
    let (setup, _) = w.token(&alice, &["live:manage"]).await;
    let one = json!({ "overlayId": overlay });
    let mut refused = None;
    for _ in 0..200 {
        let answer: Result<Value, _> = w.app.call(&format!("tokuly.{UPDATE}"), Some(&setup), &one).await;
        if let Err(error) = answer {
            refused = Some(error.reason);
            break;
        }
    }
    assert_eq!(refused.as_deref(), Some("RATE_LIMITED"));
    w.call(&alice, UPDATE, one).await;
}
