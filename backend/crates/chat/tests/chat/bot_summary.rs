//! What was said in a group since somebody last read it, summed up for them alone: whose words leave the
//! server for it, that nobody else learns of it, and where it is refused. The AI service is the stand-in
//! of [`crate::bot`].
use crate::{
    bot::{ANSWER, agree, consent, set_bot_enabled, start_with_stub},
    common,
};

use std::time::Duration;

use common::*;
use serde_json::json;
use tokuly_core::events::Event;
use tokuly_proto::{chat::*, common::SubjectType};
use tokuly_testkit::{RpcError, RpcStream, TestUser};
use uuid::Uuid;

type Summary = RpcStream<SummarizeUnreadResponse>;

impl Ctx {
    /// Asks for a summary of what comes after `after_seq`.
    async fn sum_up(&self, asker: &TestUser, conversation_id: &str, after_seq: i64) -> Summary {
        let request =
            SummarizeUnreadRequest { conversation_id: conversation_id.to_owned(), after_seq, ..Default::default() };
        self.app
            .open_stream("tokuly.chat.v1.AssistService/SummarizeUnread", Some(asker), &request)
            .await
            .expect("a stream; a refusal comes in it")
    }

    /// The whole summary.
    async fn summary(&self, asker: &TestUser, conversation_id: &str, after_seq: i64) -> SummarizeUnreadResponse {
        let (mut messages, error) = self.sum_up(asker, conversation_id, after_seq).await.rest().await;
        assert!(error.is_none(), "{error:?}");
        messages.pop().expect("a summary")
    }

    async fn not_summed_up(&self, asker: &TestUser, conversation_id: &str) -> RpcError {
        self.sum_up(asker, conversation_id, 0).await.rest().await.1.expect("a refusal")
    }

    async fn unsend(&self, user: &TestUser, message: &Message) {
        let request = DeleteMessageRequest { message_id: message.id.clone(), ..Default::default() };
        let _: DeleteMessageResponse = self.call("Message", "DeleteMessage", user, &request).await.unwrap();
    }
}

/// Waits until the stand-in was asked `count` times.
async fn asked(stub: &crate::bot::Stub, count: usize) {
    for _ in 0..200 {
        if stub.count() >= count {
            return;
        }
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    panic!("asked {} times instead of {count}", stub.count());
}

/// A Japanese text of about 300 tokens that begins with `mark`.
fn long(mark: &str) -> String {
    format!("{mark}{}", "あ".repeat(300 - mark.chars().count()))
}

#[tokio::test]
async fn only_what_the_asker_sees_and_its_authors_let_it_read_leaves() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 6).await;
    let [yes, silent, shy, refuses_asker, refused, reported] = &members[..] else { panic!("six") };
    agree(&ctx, &asker).await;
    for member in [yes, shy, refuses_asker, refused, reported] {
        consent(&ctx, member, true).await;
    }
    let read = ctx.text(yes, &group.id, "もう読んだはなし").await;
    ctx.text(yes, &group.id, "集合は10時").await;
    ctx.text(silent, &group.id, "いいって言ってない人のことば").await;
    let deleted = ctx.text(shy, &group.id, "消したことば").await;
    ctx.unsend(shy, &deleted).await;
    let expired = ctx.text(yes, &group.id, "時間が過ぎたことば").await;
    sqlx::query("UPDATE chat_messages SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&expired.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.text(refuses_asker, &group.id, "ブロックしてきた人のことば").await;
    ctx.text(refused, &group.id, "ブロックした人のことば").await;
    ctx.block(refuses_asker, &asker).await;
    ctx.block(&asker, refused).await;
    let removed = ctx.text(reported, &group.id, "規約違反のことば").await;
    let moderator = ctx.app.user_with_roles("moderator", &["moderator"]).await;
    let removal = json!({
        "subject_type": SubjectType::SUBJECT_TYPE_CHAT_MESSAGE as i32, "subject_id": removed.id,
        "reason": "ハラスメント", "moderator_id": moderator.id,
    });
    ctx.chat
        .handle_event(&Event {
            id: Uuid::now_v7(),
            topic: "admin.content.removed".into(),
            actor_id: None,
            data: removal,
            occurred_at: chrono::Utc::now(),
        })
        .await
        .unwrap();
    let photo = SendMessageRequest {
        conversation_id: group.id.clone(),
        client_id: client_id(),
        text: "ここだよ".into(),
        attachment_asset_ids: vec![ctx.photo(yes).await],
        ..Default::default()
    };
    ctx.send(yes, &photo).await.unwrap();
    ctx.text(&asker, &group.id, "りょうかい").await;

    // What everybody has before and after: nobody can tell that it was asked.
    let everyone: Vec<&TestUser> = std::iter::once(&asker).chain(&members).collect();
    let mut ears = Vec::new();
    let mut before = Vec::new();
    for user in &everyone {
        ears.push(ctx.listen(user).await);
        before.push((
            ctx.notifications(user).await.len(),
            ctx.unread_states(user).await,
            ctx.latest(user, &group.id).await,
        ));
    }
    let summary = ctx.summary(&asker, &group.id, read.seq).await;
    assert_eq!((summary.text.as_str(), summary.messages_left_out), (ANSWER, true));
    assert!(summary.begins_at.is_unset(), "all of it was read");

    assert_eq!(stub.count(), 1);
    let body = stub.last_body().to_string();
    let conversation =
        "<conversation>\nmember1: 集合は10時\nmember1: [picture] ここだよ\nasker: りょうかい\n</conversation>";
    assert!(stub.last_prompt().contains(conversation), "{}", stub.last_prompt());
    assert!(!body.contains("\"image\""), "no picture leaves");
    for user in &everyone {
        assert!(!body.contains(&user.id.to_string()) && !body.contains(&user.handle), "nobody is named: {body}");
    }
    for (index, user) in everyone.iter().enumerate() {
        assert!(ctx.events(&mut ears[index]).await.is_empty(), "nobody is told");
        let after =
            (ctx.notifications(user).await.len(), ctx.unread_states(user).await, ctx.latest(user, &group.id).await);
        assert_eq!(after, before[index], "nothing changed for {}", user.handle);
        assert!(!ctx.noted_to_ask(user, &group.id).await, "who is left out is not asked: it would tell");
    }
    let kept: i64 =
        sqlx::query_scalar("SELECT count(*) FROM chat_bot_replies").fetch_one(&ctx.app.core.db).await.unwrap();
    assert_eq!(kept, 0, "nothing of it is stored");
}

#[tokio::test]
async fn a_member_reads_no_further_back_than_they_may() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("放課後メンバー", 1).await;
    consent(&ctx, &members[0], true).await;
    ctx.text(&members[0], &group.id, "入る前のはなし").await;
    let late = ctx.app.user("late").await;
    ctx.befriend(&owner, &late).await;
    crate::bot::add_members(&ctx, &owner, &group.id, &[late.id]).await.unwrap();
    ctx.text(&members[0], &group.id, "入ってからのはなし").await;
    agree(&ctx, &late).await;
    // Whatever the client says it had read.
    ctx.summary(&late, &group.id, -5).await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("入ってからのはなし"), "{prompt}");
    let sees_before = ctx.latest(&late, &group.id).await.iter().any(|message| message.text == "入る前のはなし");
    assert_eq!(prompt.contains("入る前のはなし"), sees_before);
}

#[tokio::test]
async fn a_long_range_is_read_in_parts_and_put_together() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_summary_part_tokens = 1000).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &asker).await;
    consent(&ctx, &members[0], true).await;
    for index in 0..8 {
        ctx.text(&members[0], &group.id, &long(&format!("その{index}・"))).await;
    }
    let summary = ctx.summary(&asker, &group.id, 0).await;
    assert_eq!((summary.text.as_str(), summary.messages_left_out), (ANSWER, false));
    assert!(summary.begins_at.is_unset());

    let asked = stub.asked();
    let ((system, together), parts) = asked.split_last().unwrap();
    assert_eq!(parts.len(), 3, "{asked:?}");
    let read: String = parts.iter().map(|(_, prompt)| prompt.as_str()).collect();
    let places: Vec<Option<usize>> = (0..8).map(|index| read.find(&format!("その{index}・"))).collect();
    assert!(places.iter().all(Option::is_some) && places.is_sorted(), "each once, in order: {places:?}");
    assert!(parts.iter().all(|(system, _)| system.contains("only one part")));
    assert!(system.contains("Sum up the whole from your notes"));
    assert_eq!(together.matches(ANSWER).count(), 3, "from the notes on the parts: {together}");
    assert!(!together.contains("その0・"));
}

#[tokio::test]
async fn what_is_over_the_bound_is_left_out_at_the_old_end_and_said() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_summary_max_messages = 3).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &asker).await;
    consent(&ctx, &members[0], true).await;
    let mut said = Vec::new();
    for index in 0..5 {
        said.push(ctx.text(&members[0], &group.id, &format!("その{index}・")).await);
    }
    let summary = ctx.summary(&asker, &group.id, 0).await;
    assert_eq!(summary.begins_at, said[2].created_at);
    let prompt = stub.last_prompt();
    let read: Vec<bool> = (0..5).map(|index| prompt.contains(&format!("その{index}・"))).collect();
    assert_eq!(read, [false, false, true, true, true]);
}

/// A range in parts takes a while: what its authors take back meanwhile does not leave with a later part,
/// nor in the notes that were made of it.
#[tokio::test]
async fn what_is_taken_back_meanwhile_does_not_leave_any_more() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_summary_part_tokens = 1000).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 2).await;
    let [first, second] = &members[..] else { panic!("two") };
    agree(&ctx, &asker).await;
    for member in [first, second] {
        consent(&ctx, member, true).await;
    }
    for index in 0..3 {
        ctx.text(first, &group.id, &long(&format!("さき{index}・"))).await;
    }
    ctx.text(second, &group.id, &long("あと0・")).await;
    let taken_back = ctx.text(second, &group.id, &long("あと1・")).await;
    ctx.text(second, &group.id, &long("あと2・")).await;
    let pen = stub.pen();
    let summary = tokio::spawn(ctx.sum_up(&asker, &group.id, 0).await.rest());
    asked(&stub, 1).await;
    ctx.unsend(second, &taken_back).await;
    consent(&ctx, first, false).await;
    pen.write("さきの人のはなしのメモ");
    pen.end("end_turn");
    let (messages, error) = summary.await.unwrap();
    assert!(error.is_none(), "{error:?}");
    let last = messages.last().unwrap();
    assert_eq!((last.text.as_str(), last.messages_left_out), (ANSWER, true));
    assert!(messages.iter().all(|message| !message.text.contains("メモ")), "notes are not shown");

    let asked = stub.asked();
    assert_eq!(asked.len(), 3);
    assert!(asked[1].1.contains("あと0・") && asked[1].1.contains("あと2・") && !asked[1].1.contains("あと1・"));
    assert!(!asked[2].1.contains("さきの人") && asked[2].1.contains(ANSWER), "{}", asked[2].1);
}

/// A note repeats the messages it was made from: when one of them is deleted, changed or disappears before the
/// parts are put together, the note does not leave, and its part is read again without what is gone.
#[tokio::test]
async fn a_note_goes_with_the_messages_it_was_made_from() {
    for gone in ["deleted", "expired", "edited"] {
        let (ctx, stub) = start_with_stub(|cfg| cfg.bot_summary_part_tokens = 1000).await;
        let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
        let author = &members[0];
        agree(&ctx, &asker).await;
        consent(&ctx, author, true).await;
        let mut said = Vec::new();
        for index in 0..6 {
            said.push(ctx.text(author, &group.id, &long(&format!("その{index}・"))).await);
        }
        let pen = stub.pen();
        let summary = tokio::spawn(ctx.sum_up(&asker, &group.id, 0).await.rest());
        asked(&stub, 1).await;
        assert!(stub.asked()[0].1.contains("その1・"));
        match gone {
            "deleted" => ctx.unsend(author, &said[1]).await,
            "expired" => {
                sqlx::query("UPDATE chat_messages SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
                    .bind(&said[1].id)
                    .execute(&ctx.app.core.db)
                    .await
                    .unwrap();
            }
            _ => {
                let request = EditMessageRequest {
                    message_id: said[1].id.clone(),
                    text: "なおした".into(),
                    ..Default::default()
                };
                let _: EditMessageResponse = ctx.call("Message", "EditMessage", author, &request).await.unwrap();
            }
        }
        pen.write("消えたことばのメモ");
        pen.end("end_turn");
        let (messages, error) = summary.await.unwrap();
        assert!(error.is_none(), "{gone}: {error:?}");
        let last = messages.last().unwrap();
        assert_eq!((last.text.as_str(), last.messages_left_out), (ANSWER, false), "{gone}");
        let asked = stub.asked();
        let (together, later) = asked[1..].split_last().unwrap();
        assert!(!together.1.contains("消えたことば"), "{gone}: {}", together.1);
        assert!(later.iter().all(|(_, prompt)| !prompt.contains("その1・")), "{gone}");
        assert!(
            later.iter().any(|(_, prompt)| prompt.contains("その0・")),
            "{gone}: the rest of its part is read again"
        );
    }
}

#[tokio::test]
async fn it_grows_for_the_asker_and_ends_when_they_leave() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &asker).await;
    consent(&ctx, &members[0], true).await;
    ctx.text(&members[0], &group.id, "集合は10時").await;
    let pen = stub.pen();
    let mut summary = ctx.sum_up(&asker, &group.id, 0).await;
    assert_eq!(summary.next().await.unwrap().unwrap().text, "", "what is known of it comes at once");
    pen.write("・10時に");
    assert_eq!(summary.next().await.unwrap().unwrap().text, "・10時に");
    pen.write("集合だよ");
    assert_eq!(summary.next().await.unwrap().unwrap().text, "・10時に集合だよ");
    drop(summary);
    let mut heard = true;
    for _ in 0..200 {
        heard = pen.write("！");
        if !heard {
            break;
        }
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    assert!(!heard, "the request to the AI service ends with the call");
}

#[tokio::test]
async fn a_second_ask_takes_the_place_of_the_first() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &asker).await;
    agree(&ctx, &members[0]).await;
    for user in [&asker, &members[0]] {
        consent(&ctx, user, true).await;
        ctx.text(user, &group.id, "集合は10時").await;
    }
    let pen = stub.pen();
    let first = ctx.sum_up(&asker, &group.id, 0).await;
    asked(&stub, 1).await;
    pen.write("・10時に");
    // Somebody else's in the same group is their own.
    assert_eq!(ctx.summary(&members[0], &group.id, 0).await.text, ANSWER);
    assert_eq!(ctx.summary(&asker, &group.id, 0).await.text, ANSWER);
    assert_eq!(first.rest().await.1.expect("it ends").reason, "SUMMARY_REPLACED");
}

#[tokio::test]
async fn it_ends_when_the_asker_is_no_member_any_more() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &members[0]).await;
    consent(&ctx, &owner, true).await;
    ctx.text(&owner, &group.id, "集合は10時").await;
    let pen = stub.pen();
    let summary = ctx.sum_up(&members[0], &group.id, 0).await;
    asked(&stub, 1).await;
    pen.write("・10時に");
    let request = RemoveMemberRequest {
        conversation_id: group.id.clone(),
        user_id: members[0].id.to_string(),
        ..Default::default()
    };
    let _: serde_json::Value = ctx.call("Conversation", "RemoveMember", &owner, &request).await.unwrap();
    assert_eq!(summary.rest().await.1.expect("it ends").reason, "CONVERSATION_NOT_FOUND");
}

#[tokio::test]
async fn a_person_has_a_few_an_hour_and_nothing_to_sum_up_costs_none() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.bot_summary_hourly_limit = 1).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    for user in [&asker, &members[0]] {
        agree(&ctx, user).await;
    }
    ctx.text(&asker, &group.id, "だれかいる？").await;
    ctx.text(&members[0], &group.id, "まだいいって言ってない").await;
    let nothing = ctx.summary(&asker, &group.id, 0).await;
    assert_eq!((nothing.text.as_str(), nothing.messages_left_out, stub.count()), ("", true, 0));

    for user in [&asker, &members[0]] {
        consent(&ctx, user, true).await;
    }
    assert_eq!(ctx.summary(&asker, &group.id, 0).await.text, ANSWER);
    let refusal = ctx.not_summed_up(&asker, &group.id).await;
    assert_eq!((refusal.reason.as_str(), refusal.code.as_str()), ("SUMMARY_LIMIT", "resource_exhausted"));
    assert_eq!(refusal.details[0]["type"], "tokuly.chat.v1.SummaryLimit", "it says when: {refusal:?}");
    assert_eq!(stub.count(), 1);
    assert_eq!(ctx.summary(&members[0], &group.id, 0).await.text, ANSWER, "each has their own");
}

#[tokio::test]
async fn where_it_is_refused() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.e2ee_enabled = true).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 2).await;
    let friend = &members[0];
    consent(&ctx, friend, true).await;
    ctx.text(friend, &group.id, "集合は10時").await;
    let refused = async |user: &TestUser, id: &str| ctx.not_summed_up(user, id).await.reason;

    assert_eq!(refused(&asker, &group.id).await, "AI_RECIPIENT_NOT_AGREED");
    agree(&ctx, &asker).await;
    let direct = ctx.direct(&asker, friend).await;
    ctx.text(friend, &direct.id, "やっほー").await;
    assert_eq!(refused(&asker, &direct.id).await, "SUMMARY_GROUPS_ONLY");
    let with_friend = json!({ "userId": friend.id.to_string() });
    let secret: serde_json::Value = ctx.call("SecretTalk", "StartSecretTalk", &asker, &with_friend).await.unwrap();
    assert_eq!(refused(&asker, secret["conversation"]["id"].as_str().unwrap()).await, "NOT_IN_SECRET_TALK");
    let with_friends = json!({ "memberIds": members.iter().map(|member| member.id.to_string()).collect::<Vec<_>>() });
    let secret: serde_json::Value = ctx.call("SecretTalk", "StartSecretGroup", &asker, &with_friends).await.unwrap();
    assert_eq!(refused(&asker, secret["conversation"]["id"].as_str().unwrap()).await, "NOT_IN_SECRET_TALK");
    let anonymous = json!({ "name": "なやみ相談", "anonymous": true });
    let anonymous: serde_json::Value = ctx.call("Conversation", "CreateGroup", &asker, &anonymous).await.unwrap();
    assert_eq!(refused(&asker, anonymous["conversation"]["id"].as_str().unwrap()).await, "NOT_IN_ANONYMOUS_GROUP");

    let stranger = ctx.app.user("stranger").await;
    agree(&ctx, &stranger).await;
    assert_eq!(refused(&stranger, &group.id).await, "CONVERSATION_NOT_FOUND");
    let left = &members[1];
    agree(&ctx, left).await;
    let leaving = LeaveConversationRequest { conversation_id: group.id.clone(), ..Default::default() };
    let _: serde_json::Value = ctx.call("Conversation", "LeaveConversation", left, &leaving).await.unwrap();
    assert_eq!(refused(left, &group.id).await, "CONVERSATION_NOT_FOUND");

    set_bot_enabled(&ctx, &asker, false).await;
    assert_eq!(refused(&asker, &group.id).await, "BOT_TURNED_OFF");
    assert_eq!(stub.count(), 0, "nothing left the server");

    let ctx = start().await;
    let (group, asker, _) = ctx.group_of("放課後メンバー", 1).await;
    assert_eq!(ctx.not_summed_up(&asker, &group.id).await.reason, "AI_DISABLED");
}

#[tokio::test]
async fn it_says_why_the_ai_did_not_sum_up() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, asker, members) = ctx.group_of("放課後メンバー", 1).await;
    agree(&ctx, &asker).await;
    consent(&ctx, &members[0], true).await;
    ctx.text(&members[0], &group.id, "集合は10時").await;
    stub.pen().end("refusal");
    assert_eq!(ctx.not_summed_up(&asker, &group.id).await.reason, "AI_REFUSED");
    let pen = stub.pen();
    let mut summary = ctx.sum_up(&asker, &group.id, 0).await;
    summary.next().await.unwrap().unwrap();
    pen.write("・10時に");
    assert_eq!(summary.next().await.unwrap().unwrap().text, "・10時に");
    pen.cut();
    assert_eq!(summary.rest().await.1.expect("a refusal").reason, "AI_UNAVAILABLE");
}
