//! What goes out of a profile and of a note: the profile and its changes, media,
//! hashtags, and the accounts elsewhere a note names.
use serde_json::{Value, json};
use tokuly_core::{events::Event, jobs::JobKind};
use tokuly_proto::media::{AssetPurpose, AssetStatus};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

async fn followed(ctx: &Ctx, remote: &Remote) -> TestUser {
    let yui = ctx.federating("yui").await;
    let follow = remote.follow("alice", &ctx.actor_url(&yui).await);
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
    assert_eq!(ctx.deliver_all(&yui).await, ["accept"]);
    yui
}

async fn update_profile(ctx: &Ctx, user: &TestUser, change: Value) {
    ctx.app.call::<_, Value>("tokuly.identity.v1.AccountService/UpdateProfile", Some(user), &change).await.unwrap();
}

/// The consumer's and the job's part of a change of `user`'s profile.
async fn profile_changed(ctx: &Ctx, user: &TestUser) {
    let event = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.updated".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": user.id }),
    };
    ctx.fed.on_profile_event(&event).await.unwrap();
    ctx.fed.announce_profile(user.id).await.unwrap();
}

#[tokio::test]
async fn a_profile_goes_out_as_it_is_shown_and_again_when_it_changes() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let banner = tokuly_media::testing::ready_image(&ctx.app.core, yui.id, AssetPurpose::ASSET_PURPOSE_BANNER);
    let banner = banner.await.unwrap();
    update_profile(&ctx, &yui, json!({ "bio": "写真を撮ります\nhttps://y.example", "bannerAssetId": banner.id })).await;
    let _: Value = ctx
        .app
        .call(
            "tokuly.identity.v1.AccountService/UpdateProfileExtras",
            Some(&yui),
            &json!({ "links": { "items": [{ "title": "ブログ", "url": "https://blog.y.example/" }] },
                     "visibility": { "links": "VISIBILITY_PUBLIC" } }),
        )
        .await
        .unwrap();

    let actor = ctx.get(&ctx.actor_path(&yui).await).await.body;
    assert_eq!(tokuly_federation::as2::check(&actor), Ok(()));
    let summary = actor["summary"].as_str().unwrap();
    assert!(summary.starts_with("<p>写真を撮ります<br><a href=\"https://y.example/\""), "{summary}");
    assert_eq!(actor["image"]["type"], "Image");
    assert!(actor["published"].as_str().unwrap().ends_with("T00:00:00Z"));
    assert_eq!(actor["attachment"][0]["name"], "ブログ");

    // Its followers' servers are told, once.
    profile_changed(&ctx, &yui).await;
    assert!(ctx.app.job_waits(JobKind::worker("federation.announce_profile"), yui.id).await);
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    let update = remote.last_of("Update");
    assert_eq!(update["object"]["summary"], actor["summary"]);
    assert_eq!(update["object"]["id"], update["actor"]);
    // Nothing anyone outside sees changed.
    profile_changed(&ctx, &yui).await;
    assert!(ctx.pending(&yui).await.is_empty());
    update_profile(&ctx, &yui, json!({ "displayName": "ゆいゆい" })).await;
    profile_changed(&ctx, &yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(remote.last_of("Update")["object"]["name"], "ゆいゆい");

    // An account someone signed out may not find shows its name and picture only.
    sqlx::query("UPDATE users SET privacy = jsonb_build_object('discoverableTo', 'AUDIENCE_FRIENDS') WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let actor = ctx.get(&ctx.actor_path(&yui).await).await.body;
    assert_eq!((&actor["name"], &actor["summary"]), (&json!("ゆいゆい"), &json!("")));
    assert!(actor.get("image").is_none() && actor.get("attachment").is_none());

    // An account that does not federate has nobody to tell.
    let ren = ctx.member("ren").await;
    profile_changed(&ctx, &ren).await;
    assert!(!ctx.app.job_waits(JobKind::worker("federation.announce_profile"), ren.id).await);
}

#[tokio::test]
async fn a_note_goes_out_with_its_pictures_and_waits_for_its_video() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let core = &ctx.app.core;
    let picture =
        tokuly_media::testing::ready_image(core, yui.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE).await.unwrap();
    let note = ctx
        .notes(
            "CreateNote",
            &yui,
            json!({ "text": "海 #夏休み", "visibility": "VISIBILITY_PUBLIC", "assetIds": [picture.id],
                    "attachmentDetails": [{ "assetId": picture.id, "altText": "夕方の海", "sensitive": true }] }),
        )
        .await;
    let note: Uuid = note["note"]["id"].as_str().unwrap().parse().unwrap();
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let object = remote.last_of("Create")["object"].clone();
    let sent = &object["attachment"][0];
    assert_eq!(
        (&sent["type"], &sent["mediaType"], &sent["name"]),
        (&json!("Document"), &json!("image/webp"), &json!("夕方の海"))
    );
    assert!(sent["url"].as_str().unwrap().starts_with("http"));
    assert_eq!((&sent["sensitive"], &object["sensitive"]), (&json!(true), &json!(true)));
    assert_eq!(object["tag"][0]["name"], "#夏休み");
    // What the note's own address answers is the same post.
    let served = ctx.get(&format!("/ap/notes/{note}")).await.body;
    assert!(served["@context"].is_array(), "Mastodon takes no document without one");
    assert_eq!((&served["attachment"], &served["tag"]), (&object["attachment"], &object["tag"]));

    // A video whose file is still being made: nothing goes out until it is there.
    let video = tokuly_media::testing::ready_video(core, yui.id, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO).await.unwrap();
    tokuly_media::testing::set_video_step(core, video.id, AssetStatus::ASSET_STATUS_PLAYABLE).await.unwrap();
    let note = ctx
        .notes("CreateNote", &yui, json!({ "text": "動画", "visibility": "VISIBILITY_PUBLIC", "assetIds": [video.id] }))
        .await;
    let note: Uuid = note["note"]["id"].as_str().unwrap().parse().unwrap();
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
    assert!(ctx.app.job_waits(JobKind::worker("federation.publish_note"), note).await);
    tokuly_media::testing::set_video_step(core, video.id, AssetStatus::ASSET_STATUS_READY).await.unwrap();
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let object = remote.last_of("Create")["object"].clone();
    assert_eq!(object["attachment"][0]["mediaType"], "video/mp4");
    assert_eq!(object["content"], "<p>動画</p>");
}

#[tokio::test]
async fn a_poll_is_a_link_to_the_note_after_its_text() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, &remote).await;
    let note = ctx
        .notes(
            "CreateNote",
            &yui,
            json!({ "text": "どっち？", "visibility": "VISIBILITY_PUBLIC",
                    "poll": { "choices": ["海", "山"], "durationSeconds": "3600" } }),
        )
        .await;
    let note: Uuid = note["note"]["id"].as_str().unwrap().parse().unwrap();
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    let object = remote.last_of("Create")["object"].clone();
    let page = object["url"].as_str().unwrap();
    let content = object["content"].as_str().unwrap();
    assert!(content.starts_with("<p>どっち？</p><p><a ") && content.contains(&format!("href=\"{page}\"")), "{content}");
    // The outbox and the note's own address say the same.
    assert_eq!(ctx.get(&format!("/ap/notes/{note}")).await.body["content"], object["content"]);
}

#[tokio::test]
async fn who_a_note_names_elsewhere_is_told_of_it() {
    let ctx = start().await;
    let (remote, blocked) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let ren = ctx.federating("ren").await;
    let mio = ctx.member("mio").await;
    sqlx::query("INSERT INTO federation_blocked_by (user_id, actor_uri) VALUES ($1, $2)")
        .bind(yui.id)
        .bind(blocked.actor("dave"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let text = format!(
        "@{} @{} @bob@{host} @nobody@{host} @dave@{}",
        ren.handle,
        mio.handle,
        blocked.host(),
        host = remote.host()
    );
    let note = ctx.post(&yui, &text, "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    // Nobody follows: it goes to bob's server alone.
    assert_eq!(ctx.deliver_all(&yui).await, ["create"]);
    assert!(blocked.received().is_empty());
    let create = remote.last_of("Create");
    let tags: Vec<(&str, &str)> = create["object"]["tag"]
        .as_array()
        .unwrap()
        .iter()
        .map(|tag| {
            assert_eq!(tag["type"], "Mention");
            (tag["href"].as_str().unwrap(), tag["name"].as_str().unwrap())
        })
        .collect();
    let (ren_url, bob_url) = (ctx.actor_url(&ren).await, remote.actor("bob"));
    let (ren_address, bob_address) = (format!("@{}@localhost:8080", ren.handle), format!("@bob@{}", remote.host()));
    assert_eq!(tags, [(ren_url.as_str(), ren_address.as_str()), (bob_url.as_str(), bob_address.as_str())]);
    assert!(create["cc"].as_array().unwrap().contains(&json!(bob_url)));
    let content = create["object"]["content"].as_str().unwrap();
    assert!(content.contains(&format!(" @{} ", mio.handle)), "who does not federate stays text: {content}");
    assert!(content.contains(&format!("@nobody@{}", remote.host())), "{content}");
    // Served and listed the same, without asking anyone.
    let asked = remote.received().len();
    assert_eq!(ctx.get(&format!("/ap/notes/{note}")).await.body["tag"], create["object"]["tag"]);
    let page = ctx.get(&format!("{}/outbox?page=true", ctx.actor_path(&yui).await)).await.body;
    assert_eq!(page["orderedItems"][0]["object"]["tag"], create["object"]["tag"]);
    assert_eq!(remote.received().len(), asked);

    // The name taken out: that server hears of the edit, and of the end.
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "なし" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update"]);
    assert_eq!(remote.last_of("Update")["object"]["tag"], json!([]));
    // It is kept as long as the note stands.
    sqlx::query("UPDATE federation_remote_actors SET fetched_at = now() - interval '8 days' WHERE uri = $1")
        .bind(&bob_url)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.purge().await.unwrap();
    ctx.notes("DeleteNote", &yui, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete"]);
    assert_eq!(remote.last_of("Delete")["object"]["type"], "Tombstone");
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_note_mentions WHERE note_id = $1")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
}

#[tokio::test]
async fn turning_it_off_reaches_the_servers_of_who_was_named() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let note = ctx.post(&yui, &format!("@bob@{}", remote.host()), "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    assert_eq!(remote.last_of("Delete")["object"], ctx.actor_url(&yui).await);
}
