//! Notices other domains post into conversations: a line from the server
//! between the bubbles ("this bot has a new owner"), not anybody's message.
//!
//! A notice is a system message (`SYSTEM_EVENT_TYPE_NOTICE`) with no sender:
//! it moves no unread counter, brings no hidden conversation back, requests
//! no notification and cannot be reported (there is nobody behind it). It is
//! pushed to the members' devices like any other message. Each one is posted
//! once per `key`, so a caller that repeats itself (an event delivered twice)
//! does not repeat the notice, and a conversation takes at most
//! [`NOTICES_PER_CONVERSATION_PER_DAY`]: whatever another domain does over
//! and over (a bot handed back and forth) cannot fill a conversation.
//!
//! Many conversations at once go through [`Chat::queue_notices`]: batches of
//! [`NOTICE_BATCH`] on the job [`Notices`], so the caller (an event
//! consumer) is not held up by thousands of posts.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries},
    outbound::Localized,
    prelude::*,
};
use tokuly_proto::chat as pb;

use crate::{
    Chat, access,
    model::{SystemPayload, kind},
    send::Draft,
};

/// Notices one conversation takes per day; more are dropped.
pub const NOTICES_PER_CONVERSATION_PER_DAY: u32 = 5;

/// Posts one batch of a notice ([`NoticeBatch`]).
pub struct Notices;

impl Kind for Notices {
    type Payload = NoticeBatch;
    const KIND: JobKind = JobKind::worker("chat.notices");
    const RETRIES: Retries = Retries { tries: 5, first: Duration::from_secs(10), longest: Duration::from_secs(600) };
    const WAS_ON_THE_BUS: bool = true;

    fn key(batch: &NoticeBatch) -> Option<String> {
        batch.conversation_ids.first().map(|first| format!("{}:{first}", batch.key))
    }
}

/// Conversations per job of [`Notices`].
pub const NOTICE_BATCH: usize = 50;

/// Longest notice key.
const MAX_KEY_CHARS: usize = 100;

/// Longest notice text, per language.
const MAX_NOTICE_CHARS: usize = 300;

/// Payload of [`Notices`]: one notice for some conversations.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NoticeBatch {
    pub conversation_ids: Vec<Uuid>,
    pub key: String,
    pub notice: Localized,
}

/// The direct conversations `user_id` is a member of, oldest first.
pub async fn direct_conversations_of(core: &Core, user_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT c.id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
         WHERE m.user_id = $1 AND c.kind = $2 ORDER BY c.id",
    )
    .bind(user_id)
    .bind(kind::DIRECT)
    .fetch_all(&core.db)
    .await?)
}

fn validate(key: &str, notice: &Localized) -> AppResult<()> {
    ensure!(
        !key.is_empty() && key.chars().count() <= MAX_KEY_CHARS,
        invalid,
        "NOTICE_KEY_INVALID",
        "a notice needs a key of at most {MAX_KEY_CHARS} characters"
    );
    let too_long = |text: &str| text.chars().count() > MAX_NOTICE_CHARS;
    ensure!(
        !notice.ja.trim().is_empty() && !too_long(&notice.ja) && !too_long(&notice.en),
        invalid,
        "NOTICE_INVALID",
        "a notice needs a Japanese text of at most {MAX_NOTICE_CHARS} characters"
    );
    Ok(())
}

impl Chat {
    /// Posts `notice` into a conversation as a notice from the server (see
    /// the module documentation). `key` names the notice for its caller
    /// (`dev.bot.transferred:<event id>`): a second call with the same key
    /// posts nothing. Returns whether the notice was posted: `false` when
    /// it was there already or the conversation has had its share today.
    /// Fails with `CONVERSATION_NOT_FOUND` when the conversation does not
    /// exist.
    pub async fn post_notice(&self, conversation_id: Uuid, key: &str, notice: Localized) -> AppResult<bool> {
        validate(key, &notice)?;
        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        // Under the lock, before the share is counted: a repeated call uses
        // up nothing.
        let posted_before: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM chat_messages WHERE conversation_id = $1 AND sender_id IS NULL AND client_id = $2)",
        )
        .bind(conversation_id)
        .bind(key)
        .fetch_one(&mut *tx)
        .await?;
        if posted_before {
            return Ok(false);
        }
        let limit = self
            .core
            .cache
            .rate_limit(
                &format!("chat-notice:{conversation_id}"),
                NOTICES_PER_CONVERSATION_PER_DAY,
                Duration::from_secs(86_400),
            )
            .await;
        match limit {
            Ok(()) => {}
            Err(e) if e.reason == "RATE_LIMITED" => {
                tracing::info!(%conversation_id, key, "a conversation had its share of notices today; one was dropped");
                return Ok(false);
            }
            Err(e) => return Err(e),
        }
        let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_NOTICE, None).notice(notice);
        let draft = Draft { client_id: Some(key.to_owned()), ..Draft::system(payload) };
        let posted = self.post(&mut tx, &mut conv, draft).await?;
        tx.commit().await?;
        self.announce(&posted).await;
        Ok(!posted.duplicate)
    }

    /// Queues `notice` for every one of `conversation_ids`, in jobs of
    /// [`NOTICE_BATCH`] conversations, and returns at once. Each is posted
    /// as [`Chat::post_notice`] does (once per `key`, so queueing the same
    /// notice again is harmless). Fails like `post_notice` on an invalid key
    /// or text, and queues all or none.
    pub async fn queue_notices(&self, conversation_ids: &[Uuid], key: &str, notice: &Localized) -> AppResult<()> {
        validate(key, notice)?;
        let batches: Vec<NoticeBatch> = conversation_ids
            .chunks(NOTICE_BATCH)
            .map(|batch| NoticeBatch { conversation_ids: batch.to_vec(), key: key.to_owned(), notice: notice.clone() })
            .collect();
        let mut tx = self.core.db.begin().await?;
        jobs::enqueue_all(&mut tx, Notices, &batches, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Body of [`Notices`]: posts the batch's notice in each of its
    /// conversations. A conversation that is gone is skipped. One that fails
    /// does not keep the others from theirs; it fails the job at the end, whose
    /// next attempt posts only what is missing.
    pub async fn post_notice_batch(&self, batch: NoticeBatch) -> AppResult<()> {
        let mut result = Ok(());
        for conversation_id in batch.conversation_ids {
            match self.post_notice(conversation_id, &batch.key, batch.notice.clone()).await {
                Ok(_) => {}
                Err(e) if e.is_not_found() => {}
                Err(e) => {
                    tracing::warn!(%conversation_id, key = batch.key, error = %e, "a notice could not be posted");
                    result = Err(e);
                }
            }
        }
        result
    }
}
