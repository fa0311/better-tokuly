//! What Tokuly Bot remembers about a person: only with their leave, only their own words, for nobody else, and gone
//! when they say so. The model is the stand-in of [`crate::bot`], which calls the tool a test names.
use serde_json::json;
use tokuly_proto::chat::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    bot::{Stub, add_members, agree, answers, ask, bot_id, open_bot, set_tool, start_with_stub},
    common::*,
};

struct Talk {
    ctx: Ctx,
    stub: Stub,
    taro: TestUser,
    bot: Uuid,
    direct: String,
}

impl Talk {
    /// taro talks with the bot and lets it remember.
    async fn start() -> Self {
        let (ctx, stub) = start_with_stub(|_| {}).await;
        let taro = ctx.app.user("taro").await;
        let bot = bot_id(&ctx, &taro).await;
        let direct = open_bot(&ctx, &taro).await.id;
        set_tool(&ctx, &taro, BotTool::BOT_TOOL_MEMORY, true).await;
        Self { ctx, stub, taro, bot, direct }
    }

    async fn list(&self) -> ListBotMemoriesResponse {
        self.ctx.call("Assist", "ListBotMemories", &self.taro, &ListBotMemoriesRequest::default()).await.unwrap()
    }

    async fn notes(&self) -> Vec<String> {
        self.list().await.memories.into_iter().map(|note| note.text).collect()
    }

    async fn ask(&self, text: &str) -> Message {
        ask(&self.ctx, &self.taro, &self.direct, text).await
    }

    /// taro writes `text`, and the model keeps `words`.
    async fn told(&self, text: &str, words: &str) -> Message {
        self.stub.calls("remember", json!({ "words": words }));
        self.ask(text).await
    }

    async fn add(&self, text: &str) -> BotMemory {
        let request = AddBotMemoryRequest { text: text.to_owned(), ..Default::default() };
        let response: AddBotMemoryResponse =
            self.ctx.call("Assist", "AddBotMemory", &self.taro, &request).await.unwrap();
        response.memory.into_option().expect("a note")
    }

    /// What the last tool call was answered with.
    fn tool_answer(&self) -> String {
        self.stub.last_body()["messages"].to_string()
    }

    async fn last_answer(&self) -> Message {
        answers(&self.ctx, &self.taro, &self.direct, self.bot).await.into_iter().max_by_key(|m| m.seq).unwrap()
    }
}

fn tools(stub: &Stub) -> String {
    stub.last_body()["tools"].to_string()
}

#[tokio::test]
async fn nothing_is_remembered_until_the_person_lets_the_bot() {
    let talk = Talk::start().await;
    let Talk { ctx, stub, taro, .. } = &talk;
    talk.told("わたしベジタリアンなんだ", "わたしベジタリアン").await;
    let kept = set_tool(ctx, taro, BotTool::BOT_TOOL_MEMORY, false).await;
    assert!(kept.bot_tools_allowed.is_empty());

    talk.stub.calls("remember", json!({ "words": "猫が好き" }));
    talk.ask("猫が好き").await;
    assert!(!tools(stub).contains("remember"), "the tool is not there");
    assert!(!stub.last_prompt().contains("<about_asker>"), "nor is what was remembered before");
    assert_eq!(talk.notes().await, ["わたしベジタリアン"], "switched off, it stays in the list");
    let add = AddBotMemoryRequest { text: "犬が好き".to_owned(), ..Default::default() };
    assert_eq!(ctx.reason("Assist", "AddBotMemory", taro, &add).await, "BOT_MEMORY_OFF");

    set_tool(ctx, taro, BotTool::BOT_TOOL_MEMORY, true).await;
    talk.ask("おすすめのごはんは？").await;
    assert!(stub.last_prompt().contains("<about_asker>\n1. わたしベジタリアン\n</about_asker>"));
}

#[tokio::test]
async fn the_bot_keeps_the_askers_own_words_and_says_so_to_them() {
    let talk = Talk::start().await;
    let said = talk.told("ねえ、はるって呼んで！", "はるって呼んで").await;
    let answer = talk.last_answer().await;
    assert!(answer.bot_remembered && !answer.bot_forgot);
    let note = talk.list().await.memories.remove(0);
    assert_eq!(
        (note.text.as_str(), &note.message_id, &note.conversation_id),
        ("はるって呼んで", &said.id, &talk.direct)
    );

    // At rest nobody reads it.
    let sealed: Vec<u8> = sqlx::query_scalar("SELECT text_sealed FROM chat_bot_memories WHERE user_id = $1")
        .bind(talk.taro.id)
        .fetch_one(&talk.ctx.app.core.db)
        .await
        .unwrap();
    assert!(!String::from_utf8_lossy(&sealed).contains("はる"));

    // Said again, it is one note; and an earlier message will do.
    talk.told("はるって呼んで", "ハルって呼んで").await;
    assert_eq!(talk.notes().await.len(), 1);
    assert!(!talk.last_answer().await.bot_remembered, "nothing new was kept");
    talk.ask("ナッツは食べられないんだ").await;
    talk.told("それおぼえといて", "ナッツは食べられない").await;
    assert_eq!(talk.notes().await, ["ナッツは食べられない", "はるって呼んで"]);

    // By its number, the bot forgets one.
    talk.stub.calls("forget", json!({ "number": 1 }));
    talk.ask("やっぱり呼びかたは忘れて").await;
    assert!(talk.last_answer().await.bot_forgot);
    assert_eq!(talk.notes().await, ["ナッツは食べられない"]);
}

#[tokio::test]
async fn nothing_about_anybody_else_is_kept() {
    let talk = Talk::start().await;
    let Talk { ctx, taro, direct, .. } = &talk;
    let hana = ctx.app.user("hana").await;
    ctx.befriend(taro, &hana).await;
    sqlx::query("UPDATE users SET display_name = '山田 はなこ' WHERE id = $1")
        .bind(hana.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let handle: String = sqlx::query_scalar("SELECT handle::text FROM users WHERE id = $1")
        .bind(hana.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();

    // What the model knows from elsewhere (a lookup, its own earlier answer) is not in the asker's words.
    talk.told("ともだちが今どこか覚えといて", "ともだちは渋谷にいる").await;
    assert!(talk.tool_answer().contains("copy the words exactly"), "{}", talk.tool_answer());
    // Nor may the asker's words be about somebody.
    talk.told("はなこは渋谷にいるよ", "はなこは渋谷にいる").await;
    assert!(talk.tool_answer().contains("names a friend"), "{}", talk.tool_answer());
    talk.told(&format!("{handle} は渋谷だって"), &format!("{handle} は渋谷")).await;
    talk.told("@somebody_1 は渋谷", "@somebody_1 は渋谷").await;
    assert!(talk.notes().await.is_empty());

    // The words of somebody else, which the asker forwarded with that person's yes.
    let source = ctx.direct(taro, &hana).await;
    let original = ctx.text(&hana, &source.id, "わたしは渋谷に住んでる").await;
    let forward = ForwardMessagesRequest {
        message_ids: vec![original.id],
        conversation_ids: vec![direct.clone()],
        client_id: Uuid::now_v7().to_string(),
        ..Default::default()
    };
    crate::bot::consent(ctx, &hana, true).await;
    let _: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", taro, &forward).await.unwrap();
    talk.told("これ覚えといて", "わたしは渋谷に住んでる").await;
    assert!(talk.stub.last_prompt().contains("渋谷に住んでる"), "the model read it");
    assert!(talk.notes().await.is_empty());
}

#[tokio::test]
async fn in_a_group_nothing_is_remembered_or_used() {
    let talk = Talk::start().await;
    let Talk { ctx, stub, bot, .. } = &talk;
    talk.add("ナッツは食べられない").await;
    let (group, owner, _) = ctx.group_of("遊びの相談", 1).await;
    agree(ctx, &owner).await;
    add_members(ctx, &owner, &group.id, &[*bot]).await.unwrap();
    set_tool(ctx, &owner, BotTool::BOT_TOOL_MEMORY, true).await;
    stub.calls("remember", json!({ "words": "犬が好き" }));
    ask(ctx, &owner, &group.id, "@tokuly_bot 犬が好き").await;
    assert!(!tools(stub).contains("remember") && !stub.last_prompt().contains("<about_asker>"));
    let theirs: ListBotMemoriesResponse =
        ctx.call("Assist", "ListBotMemories", &owner, &ListBotMemoriesRequest::default()).await.unwrap();
    assert!(theirs.memories.is_empty(), "neither kept there, nor somebody else's shown");
}

#[tokio::test]
async fn a_note_goes_with_the_message_it_is_from_and_not_once_it_is_the_persons_own() {
    let talk = Talk::start().await;
    let Talk { ctx, taro, .. } = &talk;
    let first = talk.told("犬が好き", "犬が好き").await;
    let second = talk.told("猫も好き", "猫も好き").await;
    let edited = talk.list().await.memories.into_iter().find(|note| note.text == "猫も好き").unwrap();
    let request = EditBotMemoryRequest {
        memory_id: edited.id.clone(),
        text: "猫がいちばん好き".to_owned(),
        ..Default::default()
    };
    let stranger = ctx.app.user("jiro").await;
    assert_eq!(ctx.reason("Assist", "EditBotMemory", &stranger, &request).await, "BOT_MEMORY_NOT_FOUND");
    let changed: EditBotMemoryResponse = ctx.call("Assist", "EditBotMemory", taro, &request).await.unwrap();
    assert!(changed.memory.into_option().unwrap().message_id.is_empty());
    for message in [first, second] {
        let request = DeleteMessageRequest { message_id: message.id, ..Default::default() };
        let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", taro, &request).await.unwrap();
    }
    assert_eq!(talk.notes().await, ["猫がいちばん好き"]);

    let delete = DeleteBotMemoryRequest { memory_id: edited.id, ..Default::default() };
    let _: DeleteBotMemoryResponse = ctx.call("Assist", "DeleteBotMemory", &stranger, &delete).await.unwrap();
    assert_eq!(talk.notes().await.len(), 1, "somebody else deletes nothing");
    let _: DeleteBotMemoryResponse = ctx.call("Assist", "DeleteBotMemory", taro, &delete).await.unwrap();
    assert!(talk.notes().await.is_empty());
}

#[tokio::test]
async fn words_edited_out_of_a_message_take_the_note_along() {
    let talk = Talk::start().await;
    let said = talk.told("犬が好きです", "犬が好き").await;
    for (text, left) in [("やっぱり犬が好き！", 1), ("猫が好き", 0)] {
        let request = EditMessageRequest { message_id: said.id.clone(), text: text.to_owned(), ..Default::default() };
        let _: EditMessageResponse = talk.ctx.call("Message", "EditMessage", &talk.taro, &request).await.unwrap();
        assert_eq!(talk.notes().await.len(), left, "{text}");
    }
}

#[tokio::test]
async fn words_of_a_message_that_disappears_are_not_kept() {
    let talk = Talk::start().await;
    let timer =
        SetDisappearingRequest { conversation_id: talk.direct.clone(), after_seconds: 86_400, ..Default::default() };
    let _: SetDisappearingResponse =
        talk.ctx.call("Conversation", "SetDisappearing", &talk.taro, &timer).await.unwrap();
    talk.told("犬が好き", "犬が好き").await;
    assert!(talk.notes().await.is_empty());
}

#[tokio::test]
async fn the_oldest_notes_make_room_and_the_list_says_so() {
    let talk = Talk::start().await;
    let most = usize::try_from(talk.list().await.max_notes).unwrap();
    for number in 0..most {
        talk.add(&format!("好きな数字は{number}")).await;
    }
    assert_eq!((talk.notes().await.len(), talk.list().await.dropped), (most, 0));
    // Two at once make room for both.
    tokio::join!(talk.add("犬が好き"), talk.add("猫が好き"));
    let list = talk.list().await;
    assert_eq!((list.memories.len(), list.dropped), (most, 2));
    assert!(!list.memories.iter().any(|note| ["好きな数字は0", "好きな数字は1"].contains(&note.text.as_str())));

    let _: DeleteAllBotMemoriesResponse = talk
        .ctx
        .call("Assist", "DeleteAllBotMemories", &talk.taro, &DeleteAllBotMemoriesRequest::default())
        .await
        .unwrap();
    let list = talk.list().await;
    assert_eq!((list.memories.len(), list.dropped), (0, 0));
}

#[tokio::test]
async fn what_is_remembered_is_exported_and_erased_with_the_account() {
    let talk = Talk::start().await;
    let core = &talk.ctx.app.core;
    talk.add("ナッツは食べられない").await;
    let exporter = core.exporters.all().into_iter().find(|exporter| exporter.name() == "chat").unwrap();
    let export = exporter.export(talk.taro.id).await.unwrap();
    assert_eq!(export["bot_memories"][0]["text"], "ナッツは食べられない");
    let erased = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "user_id": talk.taro.id }),
    };
    talk.ctx.chat.handle_event(&erased).await.unwrap();
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_bot_memories WHERE user_id = $1")
        .bind(talk.taro.id)
        .fetch_one(&core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
}
