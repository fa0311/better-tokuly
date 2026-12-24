//! `ListFriendsPlaying`: what friends listen to, for the live map.
use crate::common::*;

use std::time::Duration;

use tokuly_proto::{identity::NowPlaying, social::*};
use tokuly_testkit::TestUser;

/// As if they had connected Spotify and it had just answered this.
async fn listens(ctx: &Ctx, user: &TestUser, title: &str, playing: bool) {
    let core = &ctx.app.core;
    sqlx::query("INSERT INTO connections (user_id, provider, access_token) VALUES ($1, 'spotify', $2)")
        .bind(user.id)
        .bind(core.keys.seal("connection", b"token"))
        .execute(&core.db)
        .await
        .unwrap();
    let answer = NowPlaying { title: title.into(), playing, ..Default::default() };
    core.cache.set_json(&format!("id:np:{}", user.id), &answer, Some(Duration::from_secs(60))).await.unwrap();
}

async fn heard_by(ctx: &Ctx, viewer: &TestUser) -> Vec<(String, String)> {
    let answer: ListFriendsPlayingResponse = ctx
        .app
        .call(&format!("{FRIENDS}/ListFriendsPlaying"), Some(viewer), &ListFriendsPlayingRequest::default())
        .await
        .unwrap();
    let mut heard: Vec<(String, String)> =
        answer.friends.into_iter().map(|friend| (friend.user.id.clone(), friend.now_playing.title.clone())).collect();
    heard.sort();
    heard
}

#[tokio::test]
async fn friends_who_share_it_are_heard_and_nobody_else() {
    let ctx = start().await;
    let me = ctx.app.user("me").await;
    let (sharing, private, paused, silent) = (
        ctx.app.user("sharing").await,
        ctx.app.user("private").await,
        ctx.app.user("paused").await,
        ctx.app.user("silent").await,
    );
    for friend in [&sharing, &private, &paused, &silent] {
        ctx.befriend(&me, friend).await;
    }
    let stranger = ctx.app.user("stranger").await;
    listens(&ctx, &sharing, "Song", true).await;
    listens(&ctx, &private, "Secret", true).await;
    listens(&ctx, &paused, "Paused", false).await;
    listens(&ctx, &stranger, "Strange", true).await;
    ctx.set_privacy(&private, |privacy| privacy.share_now_playing = Some(false)).await;

    let song = vec![(sharing.id.to_string(), "Song".to_owned())];
    assert_eq!(heard_by(&ctx, &me).await, song);
    assert_eq!(heard_by(&ctx, &stranger).await, vec![]);

    let _: RemoveFriendResponse = ctx
        .app
        .call(
            &format!("{FRIENDS}/RemoveFriend"),
            Some(&me),
            &RemoveFriendRequest { user_id: sharing.id.to_string(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(heard_by(&ctx, &me).await, vec![], "no longer friends");

    let (blocked, blocking, suspended) =
        (ctx.app.user("blocked").await, ctx.app.user("blocking").await, ctx.app.user("suspended").await);
    for friend in [&blocked, &blocking, &suspended] {
        ctx.befriend(&me, friend).await;
        listens(&ctx, friend, "Song", true).await;
    }
    assert_eq!(heard_by(&ctx, &me).await.len(), 3);
    ctx.block(&me, &blocked).await;
    ctx.block(&blocking, &me).await;
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(suspended.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(heard_by(&ctx, &me).await, vec![], "a block either way, and a suspended account, end it");
    let refused = ctx
        .app
        .call::<_, ListFriendsPlayingResponse>(
            &format!("{FRIENDS}/ListFriendsPlaying"),
            None,
            &ListFriendsPlayingRequest::default(),
        )
        .await;
    assert!(refused.is_err(), "it takes an account");
}
