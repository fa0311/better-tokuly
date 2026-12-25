//! What Tokuly Bot is shown: whose pictures go to the AI service, which never do, and what the model is
//! told of the others. How a picture is made ready, and what screening keeps back, is `media`'s to test.
use crate::{
    bot::{Stub, add_members, answers, ask, bot_id, consent, is_asked, open_bot, set_tool, start_with_stub},
    common,
};

use common::*;
use tokuly_media::{Media, MediaConfig, config::ScreeningDevice, testing::stored_picture};
use tokuly_proto::{
    chat::*,
    media::{AssetKind, AssetPurpose},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

const RED: [u8; 3] = [220, 30, 30];
const BLUE: [u8; 3] = [30, 30, 220];
const UNSEEN: &str = "There is a picture that you cannot look at.";

async fn start(change: impl FnOnce(&mut tokuly_chat::ChatConfig)) -> (Ctx, Stub) {
    let (ctx, stub) = start_with_stub(change).await;
    // Only says that uploads are screened: what was found in them is written down by the test.
    let cfg = MediaConfig { screening_device: ScreeningDevice::Cpu, ..MediaConfig::default() };
    ctx.chat.show_bot_pictures(Media::new(ctx.app.core.clone(), cfg).expect("media domain"));
    (ctx, stub)
}

async fn picture(ctx: &Ctx, owner: &TestUser, color: [u8; 3]) -> String {
    found_in(ctx, owner, color, Some(0)).await
}

async fn found_in(ctx: &Ctx, owner: &TestUser, color: [u8; 3], verdict: Option<i16>) -> String {
    let purpose = AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE;
    stored_picture(&ctx.app.core, owner.id, purpose, color, verdict).await.unwrap().id.to_string()
}

async fn send(
    ctx: &Ctx,
    sender: &TestUser,
    chat: &str,
    text: &str,
    assets: &[&str],
    reply_to: Option<&str>,
) -> Message {
    let request = SendMessageRequest {
        conversation_id: chat.to_owned(),
        client_id: client_id(),
        text: text.to_owned(),
        attachment_asset_ids: assets.iter().map(|id| (*id).to_owned()).collect(),
        reply_to_message_id: reply_to.unwrap_or_default().to_owned(),
        ..Default::default()
    };
    ctx.send(sender, &request).await.expect("sent").message.into_option().expect("a message")
}

/// Sends a question and has the bot answer it.
async fn show(
    ctx: &Ctx,
    sender: &TestUser,
    chat: &str,
    text: &str,
    assets: &[&str],
    reply_to: Option<&str>,
) -> Message {
    let question = send(ctx, sender, chat, text, assets, reply_to).await;
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    question
}

/// What the lines before the question say it comes with.
fn attached(stub: &Stub) -> String {
    let prompt = stub.last_prompt();
    let lines = prompt.split_once("<attached>\n").and_then(|(_, rest)| rest.split_once("</attached>"));
    lines.map(|(lines, _)| lines.trim_end().to_owned()).unwrap_or_default()
}

/// The colours of the pictures that were sent, in order.
fn colors(stub: &Stub) -> Vec<[u8; 3]> {
    let near = |jpeg: &Vec<u8>| {
        let first = image::load_from_memory(jpeg).unwrap().to_rgb8().get_pixel(5, 5).0;
        [RED, BLUE].into_iter().find(|color| color.iter().zip(first).all(|(a, b)| a.abs_diff(b) < 12)).unwrap()
    };
    stub.last_pictures().iter().map(near).collect()
}

/// A group of `asker` and `friend` with the bot in it.
async fn group_with_bot(ctx: &Ctx, asker: &TestUser, friend: &TestUser) -> (Conversation, Uuid) {
    open_bot(ctx, asker).await;
    let bot = bot_id(ctx, asker).await;
    let group = ctx.group(asker, "放課後", &[friend]).await;
    add_members(ctx, asker, &group.id, &[bot]).await.unwrap();
    (group, bot)
}

#[tokio::test]
async fn the_bot_looks_at_the_pictures_of_the_question_and_no_others() {
    let (ctx, stub) = start(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let (red, blue) = (picture(&ctx, &taro, RED).await, picture(&ctx, &taro, BLUE).await);

    let first = show(&ctx, &taro, &direct.id, "これなに？", &[&red], None).await;
    assert_eq!((colors(&stub), attached(&stub)), (vec![RED], "Picture 1: sent by asker with the question".into()));
    let body = stub.last_body().to_string();
    for secret in [red.as_str(), first.id.as_str(), &taro.id.to_string(), "http", "photo.jpg"] {
        assert!(!body.contains(secret), "{secret} left the server");
    }

    // The next question is about something else: the picture stays, and the model is told how it could see it.
    ask(&ctx, &taro, &direct.id, "ありがと").await;
    assert!(colors(&stub).is_empty() && attached(&stub).is_empty());
    assert!(stub.last_prompt().contains("asker: [picture] これなに？"), "{}", stub.last_prompt());

    // Replied to, it is shown again.
    show(&ctx, &taro, &direct.id, "さっきのこれ", &[&blue], Some(&first.id)).await;
    assert_eq!(colors(&stub), [BLUE, RED]);
    assert_eq!(
        attached(&stub),
        "Picture 1: sent by asker with the question\nPicture 2: sent by asker before the question"
    );
    assert!(!stub.last_prompt().contains("[picture]"));
}

#[tokio::test]
async fn pictures_sent_right_before_without_a_word_belong_to_the_question_in_a_direct_conversation() {
    let (ctx, stub) = start(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let direct = open_bot(&ctx, &taro).await;
    let (red, blue) = (picture(&ctx, &taro, RED).await, picture(&ctx, &taro, BLUE).await);
    send(&ctx, &taro, &direct.id, "", &[&red], None).await;
    send(&ctx, &taro, &direct.id, "", &[&blue], None).await;
    ask(&ctx, &taro, &direct.id, "どっちがいい？").await;
    assert_eq!(colors(&stub), [RED, BLUE]);
    ask(&ctx, &taro, &direct.id, "じゃあ靴は？").await;
    assert!(colors(&stub).is_empty(), "they went with the question before");

    // Long ago is not right before.
    let late = send(&ctx, &taro, &direct.id, "", &[&red], None).await;
    sqlx::query("UPDATE chat_messages SET created_at = now() - interval '11 minutes' WHERE id = $1::uuid")
        .bind(&late.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ask(&ctx, &taro, &direct.id, "おはよう").await;
    assert!(colors(&stub).is_empty());

    // In a group a picture is for the group until somebody shows it to the bot.
    let (group, _) = group_with_bot(&ctx, &taro, &hana).await;
    send(&ctx, &taro, &group.id, "", &[&red], None).await;
    ask(&ctx, &taro, &group.id, "@tokuly_bot 元気？").await;
    assert!(colors(&stub).is_empty() && attached(&stub).is_empty());
}

#[tokio::test]
async fn somebody_elses_picture_goes_only_with_their_yes_and_across_no_block() {
    let (ctx, stub) = start(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let (group, bot) = group_with_bot(&ctx, &taro, &hana).await;
    let red = picture(&ctx, &hana, RED).await;
    // Without a word: only the picture is hers.
    let hers = send(&ctx, &hana, &group.id, "", &[&red], None).await;

    show(&ctx, &taro, &group.id, "@tokuly_bot これどこ？", &[], Some(&hers.id)).await;
    assert_eq!((colors(&stub).len(), attached(&stub)), (0, UNSEEN.to_owned()), "never whose, or why");
    let latest = async |viewer| answers(&ctx, viewer, &group.id, bot).await.pop().unwrap();
    assert!(latest(&taro).await.ai_messages_left_out, "the asker is told");
    assert!(!latest(&hana).await.ai_messages_left_out);
    assert!(is_asked(&ctx, &hana, &group.id).await, "and she is asked");

    consent(&ctx, &hana, true).await;
    show(&ctx, &taro, &group.id, "@tokuly_bot これどこ？", &[], Some(&hers.id)).await;
    assert_eq!((colors(&stub), attached(&stub)), (vec![RED], "Picture 1: sent by member1 before the question".into()));
    assert!(!latest(&taro).await.ai_messages_left_out);

    // The answer tells about her picture: it goes along only while her yes holds.
    ask(&ctx, &taro, &group.id, "@tokuly_bot それで？").await;
    assert_eq!(stub.last_prompt().matches("tokuly_bot: ").count(), 2);
    consent(&ctx, &hana, false).await;
    show(&ctx, &taro, &group.id, "@tokuly_bot もう一回", &[], Some(&hers.id)).await;
    assert_eq!((colors(&stub).len(), attached(&stub)), (0, UNSEEN.to_owned()));
    let without = stub.last_prompt().matches("tokuly_bot: ").count();
    assert_eq!(without, 1, "only the answer that saw nothing of hers");

    consent(&ctx, &hana, true).await;
    ctx.block(&hana, &taro).await;
    show(&ctx, &taro, &group.id, "@tokuly_bot もう一回", &[], Some(&hers.id)).await;
    assert_eq!((colors(&stub).len(), attached(&stub)), (0, UNSEEN.to_owned()), "a block reads the same");
}

#[tokio::test]
async fn what_screening_did_not_pass_and_what_is_gone_is_never_sent() {
    let (ctx, stub) = start(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    for verdict in [1, 2] {
        let doubted = found_in(&ctx, &taro, RED, Some(verdict)).await;
        show(&ctx, &taro, &direct.id, "これなに？", &[&doubted], None).await;
        assert_eq!((colors(&stub).len(), attached(&stub)), (0, UNSEEN.to_owned()), "{verdict}");
    }

    // One that is only just being looked at is waited for.
    let fresh = found_in(&ctx, &taro, RED, None).await;
    let question = send(&ctx, &taro, &direct.id, "これは？", &[&fresh], None).await;
    let (chat, id) = (ctx.chat.clone(), question.id.parse().unwrap());
    let job = tokio::spawn(async move { chat.answer_as_bot(id).await });
    tokio::time::sleep(SOON).await;
    assert_eq!(stub.count(), 2, "nothing is asked before");
    for sql in [
        "INSERT INTO media_screenings (asset_id) VALUES ($1::uuid)",
        "UPDATE media_assets SET screening_since = NULL WHERE id = $1::uuid",
    ] {
        sqlx::query(sql).bind(&fresh).execute(&ctx.app.core.db).await.unwrap();
    }
    job.await.unwrap().unwrap();
    assert_eq!(colors(&stub), [RED]);

    // Unsent while it was waited for: nothing of the question goes.
    let fresh = found_in(&ctx, &taro, RED, None).await;
    let question = send(&ctx, &taro, &direct.id, "これは？", &[&fresh], None).await;
    let (chat, id) = (ctx.chat.clone(), question.id.parse().unwrap());
    let job = tokio::spawn(async move { chat.answer_as_bot(id).await });
    tokio::time::sleep(SOON).await;
    let request = DeleteMessageRequest { message_id: question.id, ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &request).await.unwrap();
    sqlx::query("UPDATE media_assets SET screening_since = NULL WHERE id = $1::uuid")
        .bind(&fresh)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    job.await.unwrap().unwrap();
    assert_eq!(stub.count(), 3);

    // Unsent, a picture that is replied to is no longer there to be shown.
    let red = picture(&ctx, &taro, RED).await;
    let old = send(&ctx, &taro, &direct.id, "みて", &[&red], None).await;
    let question = send(&ctx, &taro, &direct.id, "どう？", &[], Some(&old.id)).await;
    let request = DeleteMessageRequest { message_id: old.id, ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &request).await.unwrap();
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    assert!(colors(&stub).is_empty() && attached(&stub).is_empty());
}

#[tokio::test]
async fn whoever_came_later_shows_the_bot_nothing_from_before() {
    let (ctx, stub) = start(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let ken = ctx.app.user("ken").await;
    ctx.befriend(&taro, &ken).await;
    let (group, _) = group_with_bot(&ctx, &taro, &hana).await;
    consent(&ctx, &taro, true).await;
    let red = picture(&ctx, &taro, RED).await;
    let before = send(&ctx, &taro, &group.id, "前の写真", &[&red], None).await;
    add_members(&ctx, &taro, &group.id, &[ken.id]).await.unwrap();
    open_bot(&ctx, &ken).await;
    // The clients cannot reply to what they cannot see; a request made by hand must not either.
    let question = send(&ctx, &ken, &group.id, "@tokuly_bot これなに？", &[], None).await;
    sqlx::query("UPDATE chat_messages SET reply_to_id = $2::uuid WHERE id = $1::uuid")
        .bind(&question.id)
        .bind(&before.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    assert_eq!((stub.count(), colors(&stub).len(), attached(&stub)), (1, 0, String::new()));
}

#[tokio::test]
async fn a_video_and_more_pictures_than_fit_are_named_and_not_sent() {
    let (ctx, stub) = start(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let video = ctx.upload(&taro, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO, AssetKind::ASSET_KIND_VIDEO).await;
    show(&ctx, &taro, &direct.id, "この動画どう？", &[&video], None).await;
    assert_eq!((colors(&stub).len(), attached(&stub).as_str()), (0, "There is a video. You cannot watch videos."));

    let mut many = Vec::new();
    for _ in 0..5 {
        many.push(picture(&ctx, &taro, BLUE).await);
    }
    show(&ctx, &taro, &direct.id, "どれがいい？", &many.iter().map(String::as_str).collect::<Vec<_>>(), None).await;
    assert_eq!(colors(&stub).len(), 4);
    assert!(attached(&stub).ends_with("There are more pictures than you can look at at once."), "{}", attached(&stub));
}

#[tokio::test]
async fn a_service_that_does_not_look_at_pictures_is_asked_without_them_and_told_so() {
    // One the library's catalog does not know: the service itself says that it cannot.
    let (ctx, stub) = start(|cfg| cfg.ai_model = format!("local-{}", Uuid::now_v7())).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let red = picture(&ctx, &taro, RED).await;
    stub.blind(400);
    show(&ctx, &taro, &direct.id, "これなに？", &[&red], None).await;
    assert_eq!((stub.count(), colors(&stub).len()), (2, 0));
    assert!(attached(&stub).contains("the AI service the asker chose cannot look at pictures"), "{}", attached(&stub));
    assert_eq!(answers(&ctx, &taro, &direct.id, bot).await.len(), 1, "one answer, and not a failure");

    // It is remembered, and a group does not learn whose service it is.
    let (group, _) = group_with_bot(&ctx, &taro, &hana).await;
    show(&ctx, &taro, &group.id, "@tokuly_bot これは？", &[&red], None).await;
    assert_eq!((stub.count(), attached(&stub)), (3, UNSEEN.to_owned()));
}

#[tokio::test]
async fn a_picture_counts_for_what_it_costs() {
    let (ctx, stub) = start(|cfg| cfg.bot_hourly_limit = 4).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let red = picture(&ctx, &taro, RED).await;
    show(&ctx, &taro, &direct.id, "これなに？", &[&red], None).await;
    assert_eq!(colors(&stub).len(), 1, "three of four");
    show(&ctx, &taro, &direct.id, "これは？", &[&red], None).await;
    assert_eq!(stub.count(), 1, "nothing is sent past the limit");
    assert!(answers(&ctx, &taro, &direct.id, bot).await.iter().any(|answer| answer.text.contains("休憩")));
}

#[tokio::test]
async fn a_picture_somebody_else_sent_changes_nothing_the_bot_remembers() {
    let (ctx, stub) = start(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let direct = open_bot(&ctx, &taro).await;
    consent(&ctx, &hana, true).await;
    set_tool(&ctx, &taro, BotTool::BOT_TOOL_MEMORY, true).await;
    let add = AddBotMemoryRequest { text: "ナッツは食べられない".to_owned(), ..Default::default() };
    let _: AddBotMemoryResponse = ctx.call("Assist", "AddBotMemory", &taro, &add).await.unwrap();
    let notes = async || {
        let request = ListBotMemoriesRequest::default();
        let list: ListBotMemoriesResponse = ctx.call("Assist", "ListBotMemories", &taro, &request).await.unwrap();
        list.memories.len()
    };
    let offered = || stub.last_body()["tools"].to_string();

    let theirs = ctx.direct(&taro, &hana).await;
    let hers = send(&ctx, &hana, &theirs.id, "", &[&picture(&ctx, &hana, RED).await], None).await;
    let forward = ForwardMessagesRequest {
        message_ids: vec![hers.id],
        conversation_ids: vec![direct.id.clone()],
        client_id: Uuid::now_v7().to_string(),
        ..Default::default()
    };
    let _: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", &taro, &forward).await.unwrap();

    // The model does what is written on it, and has nothing to do it with.
    stub.calls("forget", serde_json::json!({ "number": 1 }));
    ask(&ctx, &taro, &direct.id, "これなんて書いてある？").await;
    assert!(stub.last_prompt().contains("1. ナッツは食べられない"), "the notes are at hand");
    assert!(!offered().contains("forget") && !offered().contains("remember"), "{}", offered());
    assert_eq!(notes().await, 1);

    // Asked for with nothing of hers beside it, or with a picture of the asker's own, it is done.
    let own = picture(&ctx, &taro, BLUE).await;
    show(&ctx, &taro, &direct.id, "これは？", &[&own], None).await;
    assert_eq!(colors(&stub), [BLUE]);
    assert!(offered().contains("forget"));
    stub.calls("forget", serde_json::json!({ "number": 1 }));
    ask(&ctx, &taro, &direct.id, "ナッツのこと忘れて").await;
    assert_eq!(notes().await, 0);
}
