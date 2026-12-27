//! An answer of Tokuly Bot while it is written: the test holds the pen of the
//! stand-in AI service ([`Stub::pen`]) and looks at what the members have.
use crate::{
    bot::{Stub, add_members, answers, bot_id, consent, open_bot, start_with_stub},
    common,
};

use std::time::Duration;

use common::*;
use tokuly_core::prelude::AppResult;
use tokuly_proto::chat::{chat_event::Event as Push, *};
use tokuly_testkit::{FrameListener, TestUser, messages_api::Pen};
use uuid::Uuid;

const WRITING: AnswerState = AnswerState::ANSWER_STATE_WRITING;
const STOPPED: AnswerState = AnswerState::ANSWER_STATE_STOPPED;
const INTERRUPTED: AnswerState = AnswerState::ANSWER_STATE_INTERRUPTED;
const WHOLE: AnswerState = AnswerState::ANSWER_STATE_UNSPECIFIED;

/// How long something that has to come may take on a busy machine.
const PATIENCE: Duration = Duration::from_secs(30);

/// A question whose answer the test writes.
struct Asked {
    question: Message,
    pen: Pen,
    job: tokio::task::JoinHandle<AppResult<()>>,
}

async fn asked(ctx: &Ctx, stub: &Stub, asker: &TestUser, conversation_id: &str, text: &str) -> Asked {
    let question = ctx.text(asker, conversation_id, text).await;
    let pen = stub.pen();
    let (chat, id) = (ctx.chat.clone(), question.id.parse().unwrap());
    Asked { question, pen, job: tokio::spawn(async move { chat.answer_as_bot(id).await }) }
}

fn state(message: &Message) -> AnswerState {
    message.answer_state.as_known().expect("a state")
}

/// The bot's only answer once it reads `text`.
async fn once_it_says(ctx: &Ctx, viewer: &TestUser, conversation_id: &str, bot: Uuid, text: &str) -> Message {
    let deadline = tokio::time::Instant::now() + PATIENCE;
    while tokio::time::Instant::now() < deadline {
        let found = answers(ctx, viewer, conversation_id, bot).await;
        assert!(found.len() <= 1, "one message: {found:?}");
        if let Some(answer) = found.into_iter().find(|answer| answer.text == text) {
            return answer;
        }
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    panic!("the answer never read {text}");
}

/// The pushes up to the first that is `wanted`.
async fn pushes_until(frames: &mut FrameListener, wanted: impl Fn(&Push) -> bool) -> Vec<Push> {
    let mut pushes = Vec::new();
    while !pushes.last().is_some_and(&wanted) {
        let next = frames.next_event::<ChatEvent>(PATIENCE).await;
        pushes.extend(next.unwrap_or_else(|| panic!("never pushed; only {pushes:?}")).event);
    }
    pushes
}

/// The answer is told to have ended.
fn is_the_end(push: &Push) -> bool {
    matches!(push, Push::MessageUpdated(updated) if updated.message.as_option().is_some_and(|one| state(one) != WRITING))
}

async fn stop(ctx: &Ctx, user: &TestUser, message_id: &str) -> Message {
    let request = StopBotAnswerRequest { message_id: message_id.to_owned(), ..Default::default() };
    let response: StopBotAnswerResponse = ctx.call("Assist", "StopBotAnswer", user, &request).await.unwrap();
    response.message.into_option().expect("the answer")
}

async fn unsend(ctx: &Ctx, user: &TestUser, message_id: &str) {
    let request = DeleteMessageRequest { message_id: message_id.to_owned(), ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", user, &request).await.unwrap();
}

/// What is still kept of the text of answers to `question` beside the message.
async fn kept_beside(ctx: &Ctx, question: &Message) -> (bool, String) {
    sqlx::query_as("SELECT writing, written FROM chat_bot_replies WHERE message_id = $1::uuid")
        .bind(&question.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn an_answer_is_one_message_that_grows() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let mut frames = ctx.listen(&taro).await;
    let Asked { question, pen, job } = asked(&ctx, &stub, &taro, &direct.id, "おすすめの映画ある？").await;

    // Nothing is there before the first words but that the bot types.
    pushes_until(&mut frames, |push| matches!(push, Push::Typing(typing) if typing.typing)).await;
    assert!(answers(&ctx, &taro, &direct.id, bot).await.is_empty());

    pen.write("やっほー！");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "やっほー！").await;
    assert_eq!((state(&begun), begun.answer_revision), (WRITING, 1));
    assert_eq!(begun.reply_to.as_option().map(|reply| reply.message_id.as_str()), Some(question.id.as_str()));
    // Something written meanwhile comes below it, and the answer keeps its place.
    let after = ctx.text(&taro, &direct.id, "あ、ホラー以外で").await;
    assert_eq!(after.seq, begun.seq + 1);

    pen.write("「となりのトトロ」");
    let grown = once_it_says(&ctx, &taro, &direct.id, bot, "やっほー！「となりのトトロ」").await;
    assert_eq!((grown.id.as_str(), grown.seq, state(&grown)), (begun.id.as_str(), begun.seq, WRITING));
    assert!(grown.answer_revision > begun.answer_revision);
    assert!(ctx.notifications(&taro).await.is_empty(), "nobody is notified of half an answer");

    pen.write("がいいよ✨");
    pen.end("end_turn");
    job.await.unwrap().unwrap();
    let whole = "やっほー！「となりのトトロ」がいいよ✨";
    let ended = once_it_says(&ctx, &taro, &direct.id, bot, whole).await;
    assert_eq!((ended.id.as_str(), ended.seq, state(&ended)), (begun.id.as_str(), begun.seq, WHOLE));
    assert_eq!((ended.answer_revision, ended.edited_at.is_set()), (0, false));
    assert_eq!(kept_beside(&ctx, &question).await, (false, String::new()));
    let told = ctx.notifications(&taro).await;
    assert_eq!(told.len(), 1);
    assert_eq!(told[0].body.ja, whole, "the notification has the whole answer");

    // The pushes tell the same story: created once, then all of the text each time, then the end.
    let pushes = pushes_until(&mut frames, is_the_end).await;
    let created: Vec<Message> =
        created_messages(&pushes).into_iter().filter(|message| message.id == begun.id).collect();
    assert_eq!(created.len(), 1);
    assert_eq!((created[0].text.as_str(), created[0].answer_revision), ("やっほー！", 1));
    let grew: Vec<&AnswerGrew> = pushes
        .iter()
        .filter_map(|push| match push {
            Push::AnswerGrew(grew) => Some(&**grew),
            _ => None,
        })
        .collect();
    assert!(!grew.is_empty() && grew.iter().all(|grew| grew.message_id == begun.id));
    assert!(grew.windows(2).all(|two| two[0].revision < two[1].revision && two[1].text.starts_with(&two[0].text)));
    let updated = updated_messages(&pushes);
    let (last, reason) = updated.last().expect("the end is told");
    assert_eq!(*reason, MessageUpdateReason::MESSAGE_UPDATE_REASON_ANSWERED);
    assert_eq!((last.text.as_str(), state(last)), (whole, WHOLE));

    // It is a message like any other to the bot, and to the search, once it is whole.
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    assert_eq!((stub.count(), answers(&ctx, &taro, &direct.id, bot).await.len()), (1, 1));
}

/// A push for every token would be hundreds for one answer.
#[tokio::test]
async fn what_is_written_quickly_is_pushed_together() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let mut frames = ctx.listen(&taro).await;
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "長めに").await;
    let started = std::time::Instant::now();
    for _ in 0..100 {
        pen.write("あ");
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
    pen.end("end_turn");
    job.await.unwrap().unwrap();
    once_it_says(&ctx, &taro, &direct.id, bot, &"あ".repeat(100)).await;
    let pushes = pushes_until(&mut frames, is_the_end).await;
    let grew = pushes.iter().filter(|push| matches!(push, Push::AnswerGrew(_))).count();
    // Every 400 ms at most, the first and the last on top.
    let most = started.elapsed().as_millis() as usize / 400 + 2;
    assert!((1..=most).contains(&grew), "{grew} pushes for 100 tokens, not {most}");
}

#[tokio::test]
async fn whoever_asked_stops_the_answer_and_nobody_else() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (taro, hana) = ctx.friends("taro", "hana").await;
    let _ = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let group = ctx.group(&taro, "クラス", &[&hana]).await;
    add_members(&ctx, &taro, &group.id, &[bot]).await.unwrap();
    let Asked { question, pen, job } = asked(&ctx, &stub, &taro, &group.id, "@tokuly_bot 長いやつ").await;
    pen.write("むかしむかし");
    let begun = once_it_says(&ctx, &hana, &group.id, bot, "むかしむかし").await;

    let request = StopBotAnswerRequest { message_id: begun.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Assist", "StopBotAnswer", &hana, &request).await, "NOT_ALLOWED");
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.reason("Assist", "StopBotAnswer", &stranger, &request).await, "MESSAGE_NOT_FOUND");
    let own = StopBotAnswerRequest { message_id: question.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Assist", "StopBotAnswer", &taro, &own).await, "NOT_ALLOWED");
    assert_eq!(ctx.anonymous_reason("Assist", "StopBotAnswer", &request).await, "SIGN_IN_REQUIRED");
    // Nor is half an answer passed on.
    let forward = ForwardMessagesRequest {
        message_ids: vec![begun.id.clone()],
        conversation_ids: vec![group.id.clone()],
        client_id: client_id(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Message", "ForwardMessages", &hana, &forward).await, "MESSAGE_NOT_FORWARDABLE");

    // Pressed twice at once: one end, the same answer.
    let (first, second) = tokio::join!(stop(&ctx, &taro, &begun.id), stop(&ctx, &taro, &begun.id));
    for stopped in [&first, &second] {
        assert_eq!((stopped.text.as_str(), state(stopped)), ("むかしむかし", STOPPED));
    }
    job.await.unwrap().unwrap();
    assert!(!pen.write("おじいさんが"), "nobody reads on");
    let kept = once_it_says(&ctx, &hana, &group.id, bot, "むかしむかし").await;
    assert_eq!(state(&kept), STOPPED);
    assert_eq!(kept_beside(&ctx, &question).await, (false, String::new()));
    let told = |user| ctx.notifications(user);
    assert!(told(&taro).await.iter().all(|one| !one.body.ja.contains("むかし")), "they stopped it themselves");
    assert_eq!(told(&hana).await.iter().filter(|one| one.body.ja.contains("むかしむかし")).count(), 1);
    assert_eq!(state(&stop(&ctx, &taro, &begun.id).await), STOPPED, "once more changes nothing");
}

#[tokio::test]
async fn a_stop_and_the_last_word_at_once_end_it_once() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let mut frames = ctx.listen(&taro).await;
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "同時").await;
    pen.write("おわ");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "おわ").await;
    pen.write("り");
    pen.end("end_turn");
    let (stopped, ()) = tokio::join!(stop(&ctx, &taro, &begun.id), async { job.await.unwrap().unwrap() });
    let kept = ctx.message(&taro, &begun.id).await;
    assert_eq!((state(&kept), &kept.text), (state(&stopped), &stopped.text));
    assert!(matches!(state(&kept), STOPPED | WHOLE));
    let mut pushes = pushes_until(&mut frames, is_the_end).await;
    pushes.extend(chat_events(frames.drain(SOON).await));
    let ends = updated_messages(&pushes);
    assert_eq!(ends.iter().filter(|(message, _)| message.id == begun.id).count(), 1);
}

/// What the service failed over stays as far as it got, and is not asked for again.
#[tokio::test]
async fn an_answer_that_breaks_off_says_so_and_is_not_answered_again() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { question, pen, job } = asked(&ctx, &stub, &taro, &direct.id, "とちゅうまで").await;
    pen.write("えっとね、");
    once_it_says(&ctx, &taro, &direct.id, bot, "えっとね、").await;
    pen.cut();
    job.await.unwrap().unwrap();
    let kept = once_it_says(&ctx, &taro, &direct.id, bot, "えっとね、").await;
    assert_eq!(state(&kept), INTERRUPTED);
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    assert_eq!((stub.count(), answers(&ctx, &taro, &direct.id, bot).await.len()), (1, 1));

    // Before its first word it is tried again, and the answer is a whole one.
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "もういっかい").await;
    pen.cut();
    job.await.unwrap().unwrap();
    assert_eq!(stub.count(), 3);
    let all = answers(&ctx, &taro, &direct.id, bot).await;
    assert_eq!((all.len(), state(all.last().unwrap())), (2, WHOLE));
}

/// The server was killed while it wrote: the job that comes round ends the answer, and it alone.
#[tokio::test]
async fn an_answer_whose_writer_is_gone_is_ended() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { question, pen, job } = asked(&ctx, &stub, &taro, &direct.id, "おーい").await;
    pen.write("はいはい");
    once_it_says(&ctx, &taro, &direct.id, bot, "はいはい").await;
    let _sweep = SWEEPS.lock().await;
    ctx.chat.end_abandoned_answers().await.unwrap();
    assert_eq!(state(&answers(&ctx, &taro, &direct.id, bot).await[0]), WRITING, "its writer is there");

    job.abort();
    let _ = job.await;
    sqlx::query("UPDATE chat_bot_replies SET written_at = now() - interval '1 minute' WHERE message_id = $1::uuid")
        .bind(&question.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.end_abandoned_answers().await.unwrap();
    let kept = once_it_says(&ctx, &taro, &direct.id, bot, "はいはい").await;
    assert_eq!(state(&kept), INTERRUPTED);
    ctx.chat.answer_as_bot(question.id.parse().unwrap()).await.unwrap();
    assert_eq!(answers(&ctx, &taro, &direct.id, bot).await.len(), 1, "a retry posts no second answer");
}

/// The process stops while it writes: what is there stays, at once and not when the job comes round.
#[tokio::test]
async fn an_answer_ends_with_the_process() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "まだ？").await;
    pen.write("もうすぐ");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "もうすぐ").await;
    ctx.app.core.shutdown.cancel();
    job.await.unwrap().unwrap();
    assert_eq!(state(&ctx.message(&taro, &begun.id).await), INTERRUPTED);
}

/// What a model wrote before it declined is taken back.
#[tokio::test]
async fn an_answer_declined_half_way_leaves_none_of_it() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "あぶないこと").await;
    pen.write("まず用意するのは");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "まず用意するのは").await;
    pen.end("refusal");
    job.await.unwrap().unwrap();
    let kept = ctx.message(&taro, &begun.id).await;
    assert!(kept.text.contains("お答えできない") && !kept.text.contains("用意"), "{}", kept.text);
    assert_eq!(state(&kept), WHOLE);
    let told = ctx.notifications(&taro).await;
    assert!(told.iter().all(|one| !one.body.ja.contains("用意")));
}

/// Everything that lets the bot answer is asked again while it writes.
#[tokio::test]
async fn the_writing_ends_when_the_bot_may_not_answer_any_more() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let bot = bot_id(&ctx, &taro).await;
    let direct = open_bot(&ctx, &taro).await;

    // The question is taken back: before the first words nothing is posted, later it stops there.
    let early = asked(&ctx, &stub, &taro, &direct.id, "やっぱなし").await;
    unsend(&ctx, &taro, &early.question.id).await;
    early.pen.write("なになに？");
    early.job.await.unwrap().unwrap();
    assert!(answers(&ctx, &taro, &direct.id, bot).await.is_empty());

    let late = asked(&ctx, &stub, &taro, &direct.id, "これもなし").await;
    late.pen.write("いいよ、");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "いいよ、").await;
    unsend(&ctx, &taro, &late.question.id).await;
    late.job.await.unwrap().unwrap();
    assert!(!late.pen.write("もっと"), "the service is not read any further");
    assert_eq!(state(&ctx.message(&taro, &begun.id).await), STOPPED);

    // The asker blocks the bot.
    let blocked = asked(&ctx, &stub, &taro, &direct.id, "もういい").await;
    blocked.pen.write("そんな");
    let latest = loop {
        let all = answers(&ctx, &taro, &direct.id, bot).await;
        if let Some(answer) = all.into_iter().find(|answer| answer.text == "そんな") {
            break answer;
        }
        tokio::time::sleep(Duration::from_millis(50)).await;
    };
    ctx.block(&taro, &TestUser { id: bot, ..taro.clone() }).await;
    blocked.job.await.unwrap().unwrap();
    assert_eq!(state(&ctx.message(&taro, &latest.id).await), STOPPED);
}

/// Somebody who blocks the bot, or mutes the group, while it writes hears nothing of the answer.
#[tokio::test]
async fn who_is_notified_is_decided_when_the_answer_is_whole() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, taro, members) = ctx.group_of("部活", 2).await;
    let [hana, ken] = &members[..] else { unreachable!() };
    let _ = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    add_members(&ctx, &taro, &group.id, &[bot]).await.unwrap();
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &group.id, "@tokuly_bot 集合いつ？").await;
    pen.write("たぶん");
    once_it_says(&ctx, hana, &group.id, bot, "たぶん").await;
    ctx.block(hana, &TestUser { id: bot, ..hana.clone() }).await;
    pen.write("10時！");
    pen.end("end_turn");
    job.await.unwrap().unwrap();
    let heard = async |user: &TestUser| {
        ctx.notifications(user).await.iter().filter(|one| one.body.ja.contains("たぶん")).count()
    };
    assert_eq!((heard(hana).await, heard(ken).await, heard(&taro).await), (0, 1, 1));
}

/// A manager deletes the answer while it is written: it stays deleted, and nothing of it is kept beside it.
#[tokio::test]
async fn a_deleted_answer_does_not_grow_back() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let (group, owner, members) = ctx.group_of("クラス", 1).await;
    let hana = &members[0];
    let _ = open_bot(&ctx, hana).await;
    let bot = bot_id(&ctx, &owner).await;
    add_members(&ctx, &owner, &group.id, &[bot]).await.unwrap();
    let Asked { question, pen, job } = asked(&ctx, &stub, hana, &group.id, "@tokuly_bot なんか言って").await;
    pen.write("なんか");
    let begun = once_it_says(&ctx, &owner, &group.id, bot, "なんか").await;
    unsend(&ctx, &owner, &begun.id).await;
    pen.write("！");
    job.await.unwrap().unwrap();
    let gone = ctx.message(hana, &begun.id).await;
    assert!(gone.deleted && gone.text.is_empty() && state(&gone) == WHOLE);
    assert_eq!(kept_beside(&ctx, &question).await, (false, String::new()));
}

/// It disappears like any message: it stops there, and what it said stands in the message for the
/// minutes a report may take, and nowhere else.
#[tokio::test]
async fn an_answer_that_disappears_is_not_written_any_further() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { question, pen, job } = asked(&ctx, &stub, &taro, &direct.id, "きえる？").await;
    pen.write("きえるよ");
    let begun = once_it_says(&ctx, &taro, &direct.id, bot, "きえるよ").await;
    let _sweep = SWEEPS.lock().await;
    sqlx::query("UPDATE chat_messages SET expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&begun.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.disappear().await.unwrap();
    pen.write("！");
    job.await.unwrap().unwrap();
    assert!(answers(&ctx, &taro, &direct.id, bot).await.is_empty());
    assert_eq!(kept_beside(&ctx, &question).await, (false, String::new()));
    let text: String = sqlx::query_scalar("SELECT text FROM chat_messages WHERE id = $1::uuid")
        .bind(&begun.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(text, "きえるよ");
    assert!(ctx.notifications(&taro).await.is_empty());
}

/// Half an answer is nobody's context: the next question goes along without it.
#[tokio::test]
async fn an_answer_being_written_is_not_sent_with_the_next_question() {
    let (ctx, stub) = start_with_stub(|_| {}).await;
    let taro = ctx.app.user("taro").await;
    consent(&ctx, &taro, true).await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    let Asked { pen, job, .. } = asked(&ctx, &stub, &taro, &direct.id, "ひとつめ").await;
    pen.write("かきかけ");
    once_it_says(&ctx, &taro, &direct.id, bot, "かきかけ").await;
    crate::bot::ask(&ctx, &taro, &direct.id, "ふたつめ").await;
    let prompt = stub.last_prompt();
    assert!(prompt.contains("ひとつめ") && !prompt.contains("かきかけ"), "{prompt}");
    pen.end("end_turn");
    job.await.unwrap().unwrap();
}

/// The streamed way to the service is behind the same guard: an address inside the network is refused.
#[tokio::test]
async fn the_egress_guard_holds_for_a_streamed_answer() {
    let (ctx, stub) = start_with_stub(|cfg| cfg.ai_allow_loopback = false).await;
    let taro = ctx.app.user("taro").await;
    let direct = open_bot(&ctx, &taro).await;
    let bot = bot_id(&ctx, &taro).await;
    crate::bot::ask(&ctx, &taro, &direct.id, "とどく？").await;
    assert_eq!(stub.count(), 0, "nothing reached it");
    let fixed = answers(&ctx, &taro, &direct.id, bot).await;
    assert_eq!((fixed.len(), state(&fixed[0])), (1, WHOLE));
}
