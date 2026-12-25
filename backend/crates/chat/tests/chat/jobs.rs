//! The jobs of a message: there with it, or not at all, taken over from the
//! bus, and answered once. (On its own: its workers take every job there is.)
use std::{
    sync::{
        Arc,
        atomic::{AtomicUsize, Ordering::SeqCst},
    },
    time::{Duration, Instant},
};

use crate::common::*;
use axum::{Json, Router, routing::post};
use tokuly_chat::{BotReply, BotReplyJob, ChatConfig, LinkPreview, LinkPreviewJob, NoticeBatch, Notices};
use tokuly_core::{jobs::Kind as _, outbound::Localized};
use tokuly_media::Looks;
use tokuly_proto::chat::*;
use uuid::Uuid;

async fn until(what: &str, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(30), "{what}");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn the_jobs_of_a_message_are_there_with_it_and_a_reply_is_posted_once() {
    // A stand-in for the AI service, which counts how often it is asked.
    let asked = Arc::new(AtomicUsize::new(0));
    let count = asked.clone();
    let answer = move |Json(body): Json<serde_json::Value>| {
        count.fetch_add(1, SeqCst);
        async move {
            // Long enough for a second job to come upon the first.
            tokio::time::sleep(Duration::from_millis(500)).await;
            tokuly_testkit::messages_api::answer(
                &body,
                serde_json::json!([{ "type": "text", "text": "やっほー" }]),
                "end_turn",
            )
        }
    };
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, Router::new().route("/v1/messages", post(answer))).await });
    let ctx = start_with(ChatConfig {
        anthropic_api_key: "sk-ant-test-key".into(),
        anthropic_base_url: format!("http://{address}/"),
        ai_allow_loopback: true,
        ..ChatConfig::default()
    })
    .await;
    let (core, db) = (&ctx.app.core, &ctx.app.core.db);
    let taro = ctx.app.user("taro").await;
    let settings: GetAssistSettingsResponse =
        ctx.call("Assist", "GetAssistSettings", &taro, &GetAssistSettingsRequest::default()).await.unwrap();
    let agree = SetBotEnabledRequest {
        enabled: true,
        agreed_recipient: settings.settings.recipient.clone(),
        agreed_wording: 3,
        ..Default::default()
    };
    let _: SetBotEnabledResponse = ctx.call("Assist", "SetBotEnabled", &taro, &agree).await.unwrap();
    let opened: OpenBotConversationResponse =
        ctx.call("Assist", "OpenBotConversation", &taro, &OpenBotConversationRequest::default()).await.unwrap();
    let direct = opened.conversation.into_option().unwrap();

    // A message whose jobs cannot be queued is not sent.
    let send = |text: &str| SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: text.to_owned(),
        ..Default::default()
    };
    sqlx::raw_sql("ALTER FUNCTION enqueue_jobs RENAME TO enqueue_jobs_away").execute(db).await.unwrap();
    assert!(ctx.call::<_, SendMessageResponse>("Message", "SendMessage", &taro, &send("とどかない")).await.is_err());
    sqlx::raw_sql("ALTER FUNCTION enqueue_jobs_away RENAME TO enqueue_jobs").execute(db).await.unwrap();
    assert!(ctx.latest(&taro, &direct.id).await.iter().all(|message| message.text != "とどかない"));

    let question = ctx.text(&taro, &direct.id, "http://localhost:8080/watch/dQw4w9WgXcQ これみた？").await;
    let message_id: Uuid = question.id.parse().unwrap();
    assert!(ctx.app.job_waits(BotReply::KIND, message_id).await);
    assert!(ctx.app.job_waits(LinkPreview::KIND, message_id).await);

    // As the release before left them: on the bus, one of them twice.
    sqlx::query("DELETE FROM graphile_worker._private_jobs").execute(db).await.unwrap();
    let notice = NoticeBatch {
        conversation_ids: vec![direct.id.parse().unwrap()],
        key: "test:moved".into(),
        notice: Localized::new("おしらせ", "A notice"),
    };
    core.jobs.enqueue(BotReply::KIND, &BotReplyJob { message_id }).await.unwrap();
    core.jobs.enqueue(LinkPreview::KIND, &LinkPreviewJob { message_id, before: Looks::default() }).await.unwrap();
    core.jobs.enqueue(Notices::KIND, &notice).await.unwrap();
    core.start_jobs(tokuly_core::jobs::JOB_ROLES);
    until("the AI service is asked", async || asked.load(SeqCst) == 1).await;
    // An old process, and a job that runs again, while the answer is on its way.
    core.jobs.enqueue(BotReply::KIND, &BotReplyJob { message_id }).await.unwrap();
    core.jobs.enqueue(Notices::KIND, &notice).await.unwrap();
    ctx.chat.answer_as_bot(message_id).await.unwrap();
    until("everything is done", async || {
        let latest = ctx.latest(&taro, &direct.id).await;
        latest.iter().any(|message| message.text == "やっほー")
            && latest.iter().any(|message| message.system.notice.is_set())
            && sqlx::query_scalar::<_, bool>("SELECT link_checked_at IS NOT NULL FROM chat_messages WHERE id = $1")
                .bind(message_id)
                .fetch_one(db)
                .await
                .unwrap()
    })
    .await;
    tokio::time::sleep(Duration::from_secs(2)).await;
    let latest = ctx.latest(&taro, &direct.id).await;
    assert_eq!(latest.iter().filter(|message| message.text == "やっほー").count(), 1);
    assert_eq!(latest.iter().filter(|message| message.system.notice.is_set()).count(), 1);
    assert_eq!(asked.load(SeqCst), 1);

    // A conversation whose notice fails does not keep the others of its batch from theirs, and
    // the next try tells nobody twice.
    let hanako = ctx.app.user("hanako").await;
    ctx.befriend(&taro, &hanako).await;
    let broken = ctx.direct(&taro, &hanako).await;
    let broken: Uuid = broken.id.parse().unwrap();
    let refuse = format!(
        "CREATE FUNCTION refuse() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'no'; END $$;
         CREATE TRIGGER refuse BEFORE INSERT ON chat_messages FOR EACH ROW
         WHEN (NEW.conversation_id = '{broken}') EXECUTE FUNCTION refuse()"
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(refuse)).execute(db).await.unwrap();
    let batch = NoticeBatch {
        conversation_ids: vec![broken, direct.id.parse().unwrap()],
        key: "test:half".into(),
        notice: Localized::new("もうひとつ", "Another"),
    };
    assert!(ctx.chat.post_notice_batch(batch.clone()).await.is_err(), "the job is tried again");
    let told = async |conversation: Uuid| {
        sqlx::query_scalar::<_, i64>("SELECT count(*) FROM chat_messages WHERE conversation_id = $1 AND client_id = $2")
            .bind(conversation)
            .bind(&batch.key)
            .fetch_one(db)
            .await
            .unwrap()
    };
    assert_eq!((told(broken).await, told(direct.id.parse().unwrap()).await), (0, 1));
    sqlx::raw_sql("DROP TRIGGER refuse ON chat_messages; DROP FUNCTION refuse()").execute(db).await.unwrap();
    ctx.chat.post_notice_batch(batch.clone()).await.unwrap();
    assert_eq!((told(broken).await, told(direct.id.parse().unwrap()).await), (1, 1));
}
