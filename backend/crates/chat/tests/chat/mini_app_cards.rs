//! A mini app's card as a message: one structure with its buttons, and a text for whatever reads text only.
use crate::common;

use common::*;
use tokuly_core::subject::SubjectInfo;
use tokuly_proto::{
    chat::*,
    common::{MiniAppCard, MiniAppCardButton, SubjectType},
};
use tokuly_testkit::TestUser;

const APP: &str = "0190b3a4-5c6d-7e8f-9a0b-1c2d3e4f5a6b";

fn card(title: &str, buttons: &[(&str, &str)]) -> MiniAppCard {
    MiniAppCard {
        app_id: APP.to_owned(),
        title: title.to_owned(),
        text: "3/3（水）".to_owned(),
        path: "/?d=1".to_owned(),
        buttons: buttons
            .iter()
            .map(|&(label, path)| MiniAppCardButton {
                label: label.to_owned(),
                path: path.to_owned(),
                ..Default::default()
            })
            .collect(),
        ..Default::default()
    }
}

fn sending(conversation_id: &str, card: MiniAppCard) -> SendMessageRequest {
    SendMessageRequest {
        conversation_id: conversation_id.to_owned(),
        client_id: client_id(),
        mini_app_card: card.into(),
        ..Default::default()
    }
}

const ANSWERS: &[(&str, &str)] = &[("行ける", "/?d=1&a=2"), ("行けない", "/?d=1&a=0")];

impl Ctx {
    async fn card(&self, sender: &TestUser, conversation_id: &str) -> Message {
        let sent = self.send(sender, &sending(conversation_id, card("カラオケ", ANSWERS))).await.expect("card");
        sent.message.as_option().unwrap().clone()
    }

    async fn reported(&self, message: &Message, by: &TestUser) -> SubjectInfo {
        let subjects = &self.app.core.subjects;
        subjects.resolve_for_report(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &message.id, Some(by.id)).await.unwrap()
    }
}

fn labels(message: &Message) -> Vec<&str> {
    message.mini_app_card.buttons.iter().map(|button| button.label.as_str()).collect()
}

#[tokio::test]
async fn a_card_reaches_the_talk_with_its_buttons_and_reads_as_text_too() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let mut hers = ctx.app.listen_user(hanako.id).await;
    let sent = ctx.card(&taro, &direct.id).await;

    assert!(sent.kind == MessageKind::MESSAGE_KIND_TEXT);
    let web = ctx.app.core.cfg.public_url();
    // What a client from before cards, a search, a notification and an export read.
    assert_eq!(sent.text, format!("カラオケ\n3/3（水）\n{web}/miniapps/{APP}?p=%2F%3Fd%3D1"));
    let seen = ctx.message(&hanako, &sent.id).await;
    assert_eq!(*seen.mini_app_card, card("カラオケ", ANSWERS));
    let pushed = created_messages(&ctx.events(&mut hers).await);
    assert_eq!(pushed.iter().map(labels).collect::<Vec<_>>(), [["行ける", "行けない"]]);

    let found: SearchMessagesResponse = ctx
        .call(
            "Message",
            "SearchMessages",
            &hanako,
            &SearchMessagesRequest {
                conversation_id: direct.id.clone(),
                query: "カラオケ".to_owned(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(labels(&found.messages[0]), ["行ける", "行けない"]);
}

#[tokio::test]
async fn a_card_is_all_of_a_message_and_keeps_the_rules_of_its_fields() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let refused = |request: SendMessageRequest| {
        let (ctx, taro) = (&ctx, &taro);
        async move { ctx.reason("Message", "SendMessage", taro, &request).await }
    };
    let with_text =
        SendMessageRequest { text: "みて".to_owned(), ..sending(&direct.id, card("カラオケ", ANSWERS)) };
    assert_eq!(refused(with_text).await, "MESSAGE_CONTENT_CONFLICT");

    let long = "あ".repeat(31);
    let two_slashes = "//evil.example/";
    let bad = [
        MiniAppCard { app_id: "割り勘".to_owned(), ..card("t", &[]) },
        card("", &[]),
        card(" ", &[]),
        card("two\nlines", &[]),
        card(&"x".repeat(61), &[]),
        MiniAppCard { text: "x".repeat(201), ..card("t", &[]) },
        MiniAppCard { path: "https://evil.example/".to_owned(), ..card("t", &[]) },
        MiniAppCard { path: two_slashes.to_owned(), ..card("t", &[]) },
        card("t", &[("1", "/"), ("2", "/"), ("3", "/"), ("4", "/")]),
        card("t", &[(&long, "/")]),
        card("t", &[(" ", "/")]),
        card("t", &[("ok", "")]),
        card("t", &[("ok", two_slashes)]),
        card("t", &[("ok", "/\\evil.example/")]),
        // The URL standard drops the line break, and what is left is another host.
        card("t", &[("ok", "/\n/evil.example/")]),
        MiniAppCard { path: "/\t/evil.example/".to_owned(), ..card("t", &[]) },
    ];
    for card in bad {
        let shown = format!("{card:?}");
        assert_eq!(refused(sending(&direct.id, card)).await, "MINI_APP_CARD_INVALID", "{shown}");
    }
    // The most a card holds.
    let full = MiniAppCard {
        text: format!("{}\n{}", "🍣".repeat(99), "🍣".repeat(100)),
        path: format!("/{}", "あ".repeat(499)),
        ..card(&"🍣".repeat(60), &[(&long[3..], "/"), ("2", "/a"), ("3", "/?b")])
    };
    let sent = ctx.send(&taro, &sending(&direct.id, full.clone())).await.unwrap();
    assert_eq!(*sent.message.mini_app_card, full);
}

#[tokio::test]
async fn a_forwarded_card_keeps_its_buttons_and_an_unsent_one_keeps_nothing() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let sent = ctx.card(&taro, &direct.id).await;
    let forwarded: ForwardMessagesResponse = ctx
        .call(
            "Message",
            "ForwardMessages",
            &hanako,
            &ForwardMessagesRequest {
                message_ids: vec![sent.id.clone()],
                conversation_ids: vec![direct.id.clone()],
                client_id: client_id(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(labels(&forwarded.messages[0]), ["行ける", "行けない"]);

    let _: DeleteMessageResponse = ctx
        .call(
            "Message",
            "DeleteMessage",
            &taro,
            &DeleteMessageRequest { message_id: sent.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let left: Option<serde_json::Value> =
        sqlx::query_scalar("SELECT mini_app_card FROM chat_messages WHERE id = $1::uuid")
            .bind(&sent.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(left, None);
    // Whoever received it still reports it with what its buttons said.
    assert!(ctx.reported(&sent, &hanako).await.title.ends_with("［行ける］ ［行けない］"));
}

#[tokio::test]
async fn a_new_text_takes_the_cards_place_and_a_report_has_both() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let sent = ctx.card(&taro, &direct.id).await;
    let edit =
        |text: &str| EditMessageRequest { message_id: sent.id.clone(), text: text.to_owned(), ..Default::default() };
    let same: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit(&sent.text)).await.unwrap();
    assert_eq!(labels(&same.message), ["行ける", "行けない"]);
    let edited: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit("やっぱりなし")).await.unwrap();
    assert!(edited.message.mini_app_card.as_option().is_none());
    let title = ctx.reported(&sent, &hanako).await.title;
    assert!(title.starts_with("[2版] カラオケ") && title.contains("［行けない］ → やっぱりなし"), "{title}");
}
