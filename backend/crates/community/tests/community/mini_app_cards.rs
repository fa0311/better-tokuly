//! A mini app's card in place of the body of a thread or a reply.
use crate::common;

use common::*;
use tokuly_proto::{
    common::{MiniAppCard, MiniAppCardButton},
    community::*,
};

const SVC: &str = "CommunityBoardService";
const APP: &str = "0190b3a4-5c6d-7e8f-9a0b-1c2d3e4f5a6b";

fn card(label: &str) -> MiniAppCard {
    MiniAppCard {
        app_id: APP.to_owned(),
        title: "@owner ぴったり5秒".to_owned(),
        path: "/?best=12".to_owned(),
        buttons: vec![MiniAppCardButton {
            label: label.to_owned(),
            path: "/?best=12&go=1".to_owned(),
            ..Default::default()
        }],
        ..Default::default()
    }
}

#[tokio::test]
async fn a_card_stands_for_the_body_of_a_thread_and_of_a_reply() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let author = ctx.member(&owner, &community, "Author").await;
    let general = ctx.general(&owner, &community).await;
    let request = CreateThreadRequest {
        channel_id: general.id.clone(),
        title: "あそぼう".to_owned(),
        mini_app_card: card("挑戦する").into(),
        ..Default::default()
    };
    let thread = ctx.try_thread(&author, &request).await.unwrap();
    let web = ctx.app.core.cfg.public_url();
    let text = format!("@owner ぴったり5秒\n{web}/miniapps/{APP}?p=%2F%3Fbest%3D12");
    assert_eq!((&thread.body, &*thread.mini_app_card), (&text, &card("挑戦する")));
    // The words are the mini app's: they mention nobody.
    assert!(thread.mentions.is_empty());
    let answer = CreateReplyRequest {
        thread_id: thread.id.clone(),
        mini_app_card: card("もう一度").into(),
        ..Default::default()
    };
    let reply = ctx.try_reply(&author, &answer).await.unwrap();
    assert_eq!((&reply.body, &*reply.mini_app_card), (&text, &card("もう一度")));
    let read = ctx.get_thread(None, &thread.id).await.unwrap();
    assert_eq!(*read.mini_app_card, card("挑戦する"));

    let both = CreateThreadRequest { body: "本文".to_owned(), ..request.clone() };
    assert_eq!(ctx.reason(SVC, "CreateThread", Some(&author), &both).await, "MINI_APP_CARD_INVALID");
    let both = CreateReplyRequest { body: "本文".to_owned(), ..answer };
    assert_eq!(ctx.reason(SVC, "CreateReply", Some(&author), &both).await, "MINI_APP_CARD_INVALID");
    let mut outside = card("x");
    outside.buttons[0].path = "https://evil.example/".to_owned();
    let outside = CreateThreadRequest { mini_app_card: outside.into(), ..request };
    assert_eq!(ctx.reason(SVC, "CreateThread", Some(&author), &outside).await, "MINI_APP_CARD_INVALID");

    // A new title leaves the card, a new body takes its place.
    let titled =
        UpdateThreadRequest { thread_id: thread.id.clone(), title: Some("勝負！".to_owned()), ..Default::default() };
    let updated: UpdateThreadResponse = ctx.call(SVC, "UpdateThread", Some(&author), &titled).await.unwrap();
    assert_eq!((updated.thread.title.as_str(), &*updated.thread.mini_app_card), ("勝負！", &card("挑戦する")));
    assert!(updated.thread.mentions.is_empty());
    let reworded = UpdateThreadRequest { title: None, body: Some("おわり".to_owned()), ..titled };
    let updated: UpdateThreadResponse = ctx.call(SVC, "UpdateThread", Some(&author), &reworded).await.unwrap();
    assert!(updated.thread.mini_app_card.as_option().is_none());
    // The staff reads what it said before, its button included.
    let before: String =
        sqlx::query_scalar("SELECT body FROM community_revisions WHERE content_id = $1::uuid ORDER BY id DESC LIMIT 1")
            .bind(&thread.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(before, format!("{text}\n［挑戦する］"));
    let updated: UpdateReplyResponse = ctx
        .call(
            SVC,
            "UpdateReply",
            Some(&author),
            &UpdateReplyRequest { reply_id: reply.id.clone(), body: "おわり".to_owned(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(updated.reply.mini_app_card.as_option().is_none());
}

#[tokio::test]
async fn the_word_filter_reads_the_buttons_of_a_card() {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let author = ctx.member(&owner, &community, "Author").await;
    let general = ctx.general(&owner, &community).await;
    let post = |label: &str| CreateThreadRequest {
        channel_id: general.id.clone(),
        title: "あそぼう".to_owned(),
        mini_app_card: card(label).into(),
        ..Default::default()
    };
    let earlier = ctx.try_thread(&author, &post("ばかみたい")).await.unwrap();
    ctx.mute_words(&owner, &community, &["ばか"]).await;
    assert!(ctx.try_thread(&author, &post("挑戦する")).await.unwrap().state == PostState::POST_STATE_VISIBLE);
    assert!(ctx.try_thread(&author, &post("ばかみたい")).await.unwrap().state == PostState::POST_STATE_HIDDEN);
    let reply = CreateReplyRequest {
        thread_id: earlier.id.clone(),
        mini_app_card: card("ばかみたい").into(),
        ..Default::default()
    };
    assert!(ctx.try_reply(&author, &reply).await.unwrap().state == PostState::POST_STATE_HIDDEN);
    // So does an edit that leaves the card as it is.
    let titled =
        UpdateThreadRequest {
            thread_id: earlier.id.clone(), title: Some("勝負！".to_owned()), ..Default::default()
        };
    let updated: UpdateThreadResponse = ctx.call(SVC, "UpdateThread", Some(&author), &titled).await.unwrap();
    assert!(updated.thread.state == PostState::POST_STATE_HIDDEN);
}
