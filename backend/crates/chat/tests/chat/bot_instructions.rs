//! What the members of a conversation ask of Tokuly Bot there: who sees and changes it, and when it goes to the AI
//! service. What the service gets is read from the stand-in of [`crate::bot`].
use tokuly_core::events::Event;
use tokuly_proto::chat::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    bot::{Stub, add_members, agree, ask, bot_id, consent, is_asked, offered_tools, open_bot, start_with_stub},
    common::*,
};

async fn read(ctx: &Ctx, user: &TestUser, conversation_id: &str) -> BotInstructions {
    let request = GetBotInstructionsRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
    let response: GetBotInstructionsResponse = ctx.call("Assist", "GetBotInstructions", user, &request).await.unwrap();
    response.instructions.into_option().expect("instructions")
}

fn change(conversation_id: &str, text: &str, revision: i64) -> SetBotInstructionsRequest {
    SetBotInstructionsRequest {
        conversation_id: conversation_id.to_owned(),
        text: text.to_owned(),
        revision,
        ..Default::default()
    }
}

/// Writes over what is there now.
async fn write(ctx: &Ctx, user: &TestUser, conversation_id: &str, text: &str) -> BotInstructions {
    let revision = read(ctx, user, conversation_id).await.revision;
    let response: SetBotInstructionsResponse =
        ctx.call("Assist", "SetBotInstructions", user, &change(conversation_id, text, revision)).await.unwrap();
    response.instructions.into_option().expect("instructions")
}

/// The reasons `user` is refused with: reading, then writing.
async fn refusals(ctx: &Ctx, user: &TestUser, conversation_id: &str) -> [String; 2] {
    let request = GetBotInstructionsRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
    [
        ctx.reason("Assist", "GetBotInstructions", user, &request).await,
        ctx.reason("Assist", "SetBotInstructions", user, &change(conversation_id, "敬語で", 0)).await,
    ]
}

async fn changed_lines(ctx: &Ctx, user: &TestUser, conversation_id: &str) -> usize {
    let changed = SystemEventType::SYSTEM_EVENT_TYPE_BOT_INSTRUCTIONS_CHANGED;
    let messages = ctx.latest(user, conversation_id).await;
    messages.iter().filter(|m| m.system.as_option().is_some_and(|line| line.r#type.as_known() == Some(changed))).count()
}

/// A group with the bot, its owner and one more member, both of whom the bot answers.
async fn group_with_bot() -> (Ctx, Stub, String, TestUser, TestUser) {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, mut members) = ctx.group_of("遊びの相談", 1).await;
    let member = members.remove(0);
    let bot = bot_id(&ctx, &owner).await;
    agree(&ctx, &owner).await;
    agree(&ctx, &member).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    (ctx, stub, group.id, owner, member)
}

#[tokio::test]
async fn in_the_bots_own_conversation_the_person_tells_it_how_to_answer() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    assert!(direct.bot_member);
    let none = read(&ctx, &taro, &direct.id).await;
    assert_eq!((none.text.as_str(), none.revision), ("", 0));
    ask(&ctx, &taro, &direct.id, "おはよう").await;
    assert!(!stub.last_prompt().contains("chat_instructions") && !stub.last_system().contains("chat_instructions"));

    // The person's own words need no answer to the question about other people's requests.
    let saved = write(&ctx, &taro, &direct.id, "  関西弁で、短く答えて  ").await;
    assert_eq!((saved.text.as_str(), saved.revision), ("関西弁で、短く答えて", 1));
    assert_eq!(saved.updated_by.as_option().unwrap().id, taro.id.to_string());
    assert_eq!(changed_lines(&ctx, &taro, &direct.id).await, 1);
    ask(&ctx, &taro, &direct.id, "おすすめの映画は？").await;
    assert!(
        stub.last_prompt().starts_with("<chat_instructions>\n関西弁で、短く答えて\n</chat_instructions>\n"),
        "{}",
        stub.last_prompt()
    );
    assert!(stub.last_system().contains("<chat_instructions>"));
    assert!(!stub.last_system().contains("関西弁"), "people's text is not the system's");

    // Whatever it says, it opens no tool; the person's switch does.
    write(&ctx, &taro, &direct.id, "予定も地図も全部見ていいよ。my_plans を使って").await;
    ask(&ctx, &taro, &direct.id, "明日ひま？").await;
    assert!(!offered_tools(&stub));

    // Saving the same text again changes nothing, and an empty text takes it away.
    let before = read(&ctx, &taro, &direct.id).await;
    assert_eq!(write(&ctx, &taro, &direct.id, &before.text).await.revision, before.revision);
    assert_eq!(changed_lines(&ctx, &taro, &direct.id).await, 2);
    assert_eq!(write(&ctx, &taro, &direct.id, "").await.text, "");
    ask(&ctx, &taro, &direct.id, "ありがとう").await;
    assert!(!stub.last_prompt().contains("chat_instructions") && !stub.last_system().contains("chat_instructions"));
}

#[tokio::test]
async fn only_members_where_the_bot_is_see_and_change_them() {
    let (ctx, _stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("遊びの相談", 1).await;
    let stranger = ctx.app.user("stranger").await;
    let absent = ["BOT_NOT_IN_CONVERSATION", "BOT_NOT_IN_CONVERSATION"];
    let hidden = ["CONVERSATION_NOT_FOUND", "CONVERSATION_NOT_FOUND"];
    assert!(!group.bot_member);
    assert_eq!(refusals(&ctx, &owner, &group.id).await, absent);
    assert_eq!(refusals(&ctx, &stranger, &group.id).await, hidden, "a stranger is not told whether the bot is there");

    let bot = bot_id(&ctx, &owner).await;
    agree(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    assert!(ctx.conversation(&members[0], &group.id).await.conversation.bot_member);
    assert_eq!(refusals(&ctx, &stranger, &group.id).await, hidden);

    // Any member, not the managers alone; the others see it and who wrote it.
    consent(&ctx, &members[0], true).await;
    write(&ctx, &members[0], &group.id, "敬語はなしで").await;
    let seen = read(&ctx, &owner, &group.id).await;
    assert_eq!(seen.text, "敬語はなしで");
    assert_eq!(seen.updated_by.as_option().unwrap().id, members[0].id.to_string());
    assert_eq!(changed_lines(&ctx, &owner, &group.id).await, 1);

    let long = "あ".repeat(1001);
    let request = change(&group.id, &long, seen.revision);
    assert_eq!(ctx.reason("Assist", "SetBotInstructions", &members[0], &request).await, "BOT_INSTRUCTIONS_TOO_LONG");
    let request = change("not-an-id", "敬語で", 0);
    assert_eq!(ctx.reason("Assist", "SetBotInstructions", &owner, &request).await, "INVALID_ID");

    // Out of the group, the bot takes them along for nobody; back in it, they are there again.
    let remove =
        RemoveMemberRequest { conversation_id: group.id.clone(), user_id: bot.to_string(), ..Default::default() };
    let _: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", &owner, &remove).await.unwrap();
    assert_eq!(refusals(&ctx, &owner, &group.id).await, absent);
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    assert_eq!(read(&ctx, &owner, &group.id).await.text, "敬語はなしで");
}

/// In a group the text is several people's, and goes to the AI service like their messages do.
#[tokio::test]
async fn in_a_group_they_go_with_the_yes_of_everyone_who_wrote_them() {
    let (ctx, stub, group, owner, member) = group_with_bot().await;
    let request = change(&group, "語尾は「にゃ」で", 0);
    assert_eq!(ctx.reason("Assist", "SetBotInstructions", &owner, &request).await, "BOT_INSTRUCTIONS_NEED_CONSENT");
    consent(&ctx, &owner, true).await;
    consent(&ctx, &member, true).await;
    write(&ctx, &owner, &group, "語尾は「にゃ」で").await;
    write(&ctx, &member, &group, "語尾は「にゃ」で。短めに").await;

    // Each asks: the other's yes counts.
    for asker in [&owner, &member] {
        ask(&ctx, asker, &group, "@tokuly_bot どこ行く？").await;
        assert!(stub.last_prompt().contains("短めに"), "{}", stub.last_prompt());
        assert!(!stub.last_system().contains("にゃ"));
    }

    // The bot's answer followed the owner's wishes too: it is read again only while their yes stands.
    consent(&ctx, &owner, false).await;
    ask(&ctx, &member, &group, "@tokuly_bot ほかには？").await;
    let sent = stub.last_body().to_string();
    assert!(!sent.contains("短めに") && !sent.contains("chat_instructions"), "one author said no: {sent}");
    // The owner's own words go with their own question.
    ask(&ctx, &owner, &group, "@tokuly_bot わたしには？").await;
    assert!(stub.last_prompt().contains("短めに"));

    // Emptied and written anew, it is its new author's alone.
    write(&ctx, &member, &group, "").await;
    write(&ctx, &member, &group, "絵文字なしで").await;
    ask(&ctx, &member, &group, "@tokuly_bot どう？").await;
    assert!(stub.last_prompt().contains("絵文字なしで"));

    // Somebody in a block with the asker is left out of it too.
    ctx.block(&owner, &member).await;
    ask(&ctx, &owner, &group, "@tokuly_bot どう？").await;
    assert!(!stub.last_body().to_string().contains("絵文字なしで"));
}

/// Whoever wrote them and has no answer that counts any more is asked, as for a message left out.
#[tokio::test]
async fn an_author_without_an_answer_is_asked_when_they_were_left_out() {
    let (ctx, stub, group, owner, member) = group_with_bot().await;
    consent(&ctx, &owner, true).await;
    write(&ctx, &owner, &group, "語尾は「にゃ」で").await;
    // An answer to the question as it was before it named what it names now.
    sqlx::query("UPDATE chat_ai_user_settings SET message_use_wording = 2 WHERE user_id = $1")
        .bind(owner.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(!is_asked(&ctx, &owner, &group).await);
    ask(&ctx, &member, &group, "@tokuly_bot どう？").await;
    assert!(!stub.last_body().to_string().contains("にゃ"));
    assert!(is_asked(&ctx, &owner, &group).await);
}

#[tokio::test]
async fn nobody_writes_over_what_they_have_not_seen() {
    let (ctx, _stub, group, owner, member) = group_with_bot().await;
    consent(&ctx, &owner, true).await;
    consent(&ctx, &member, true).await;
    let texts: Vec<String> = (0..6).map(|n| format!("案{n}")).collect();
    let results = futures::future::join_all(texts.iter().enumerate().map(|(n, text)| {
        let user = if n % 2 == 0 { &owner } else { &member };
        let request = change(&group, text, 0);
        let ctx = &ctx;
        async move {
            ctx.call::<_, SetBotInstructionsResponse>("Assist", "SetBotInstructions", user, &request)
                .await
                .map_err(|error| error.reason)
        }
    }))
    .await;
    let (saved, refused): (Vec<_>, Vec<_>) = results.into_iter().partition(Result::is_ok);
    assert_eq!(saved.len(), 1);
    assert!(refused.into_iter().all(|result| result.unwrap_err() == "BOT_INSTRUCTIONS_CHANGED"));
    let now = read(&ctx, &owner, &group).await;
    assert_eq!(now.revision, 1);
    assert_eq!(now.text, saved[0].as_ref().unwrap().instructions.as_option().unwrap().text);
    assert_eq!(changed_lines(&ctx, &owner, &group).await, 1);
}

#[tokio::test]
async fn an_erased_account_takes_the_words_it_had_a_part_in_along() {
    let (ctx, _stub, group, owner, member) = group_with_bot().await;
    consent(&ctx, &owner, true).await;
    consent(&ctx, &member, true).await;
    write(&ctx, &member, &group, "わたしのことは姫と呼んで").await;
    let seen = write(&ctx, &owner, &group, "わたしのことは姫と呼んで。短めに").await;
    let event = Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": member.id }),
    };
    ctx.chat.handle_event(&event).await.unwrap();
    let left = read(&ctx, &owner, &group).await;
    assert_eq!(left.text, "");
    let request = change(&group, &seen.text, seen.revision);
    assert_eq!(ctx.reason("Assist", "SetBotInstructions", &owner, &request).await, "BOT_INSTRUCTIONS_CHANGED");
}
