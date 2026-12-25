//! The hourly job for locks and suspensions whose event was missed. A module of its own: the
//! job looks at every account of the database.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, video::*};

/// Search documents written for `id`, oldest first (`None` = removed).
async fn search_docs(ctx: &Ctx, id: &str) -> Vec<Option<serde_json::Value>> {
    ctx.app
        .events("search.changed")
        .await
        .into_iter()
        .filter(|event| event.data["id"] == id)
        .map(|event| Some(event.data["doc"].clone()).filter(|doc| !doc.is_null()))
        .collect()
}

/// Nobody delivers the event of a lock, or its pass broke off: the hourly job
/// finds the account by its videos, or by its playlists when it has no video.
#[tokio::test]
async fn the_hourly_job_applies_a_lock_whose_event_was_missed() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let list = async |owner| {
        let request = CreatePlaylistRequest {
            title: "列".into(),
            visibility: Visibility::VISIBILITY_PUBLIC.into(),
            ..Default::default()
        };
        let created: CreatePlaylistResponse =
            ctx.call(PLAYLISTS, "CreatePlaylist", Some(owner), &request).await.unwrap();
        created.playlist.id.clone()
    };
    let public_video = async |owner| {
        let channel = ctx.channel(owner, "ch").await;
        card(&ctx.public_video(owner, &channel, "公開").await).id.clone()
    };
    let (video, broken_off, playlist) = (public_video(&alice).await, public_video(&carol).await, list(&bob).await);
    multiply(&ctx, &carol, 3).await;
    let open = public_video(&ctx.app.user("open").await).await;
    for owner in [&alice, &bob, &carol] {
        ctx.set_locked(owner, true).await;
    }
    // What a pass that broke off after its first batch leaves.
    sqlx::query("UPDATE videos SET owner_locked = true WHERE id = $1")
        .bind(id(&broken_off))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    assert_eq!(tokuly_video::locks::sync_owners(&ctx.app.core).await.unwrap(), 3);
    for document in [&video, &playlist] {
        assert!(search_docs(&ctx, document).await.last().unwrap().is_none(), "out of search");
    }
    assert!(search_docs(&ctx, &open).await.last().unwrap().is_some(), "nobody else's");
    assert_eq!(marked_locked(&ctx, &carol).await, 3);
    assert_eq!(ctx.app.events_by("video.video.visibility_changed", alice.id).await.len(), 1);
    assert_eq!(ctx.app.events_by("video.video.visibility_changed", carol.id).await.len(), 2, "those that were left");
    assert_eq!(tokuly_video::locks::sync_owners(&ctx.app.core).await.unwrap(), 0, "everything is in line");

    // And the end of a lock.
    ctx.set_locked(&alice, false).await;
    assert_eq!(tokuly_video::locks::sync_owners(&ctx.app.core).await.unwrap(), 1);
    assert!(search_docs(&ctx, &video).await.last().unwrap().is_some(), "back in search");
}

/// The same for a suspension and its end: an account is found by a channel without videos too.
#[tokio::test]
async fn the_hourly_job_applies_a_suspension_whose_event_was_missed() {
    let ctx = start().await;
    let (owner, bare) = (ctx.app.user("owner").await, ctx.app.user("bare").await);
    let channel = ctx.channel(&owner, "ch").await;
    let video = card(&ctx.public_video(&owner, &channel, "公開").await).id.clone();
    let empty = ctx.channel(&bare, "から").await;
    for suspended in [true, false] {
        for user in [&owner, &bare] {
            ctx.app.set_suspended(user, suspended).await;
        }
        ctx.video.sync_owner_suspensions().await.unwrap();
        for document in [&video, &channel.summary.id, &empty.summary.id] {
            assert_eq!(search_docs(&ctx, document).await.pop().unwrap().is_none(), suspended);
        }
        assert_eq!(ctx.video.sync_owner_suspensions().await.unwrap(), 0, "everything is in line");
    }
}
