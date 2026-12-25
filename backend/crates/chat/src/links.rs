//! Link previews: the first link of a message gets its preview shortly
//! after sending, from a background job, and the message is pushed again
//! with each change of it. Until then the message says that its link is being
//! looked up (`tokuly_media::link_preview::shown`).
use std::time::Duration;

use tokuly_core::{
    jobs::{self, EnqueueOptions},
    prelude::*,
};
use tokuly_media::{Looked, Looks};
use tokuly_proto::chat as pb;

use crate::{
    Chat, access,
    model::{MSG, MessageRow},
    send::{LinkPreview, LinkPreviewJob},
};

/// Link previews one user's messages may trigger per minute; links beyond
/// that get the plain one for now, which asks nobody, and wait for their turn.
const PREVIEWS_PER_MINUTE: u32 = 30;

impl Chat {
    /// Fetches the preview of a message's first link and stores it. The
    /// handler of the `chat.link_preview` job; safe to run more than once.
    ///
    /// A page that was not read for a reason that may pass gets its plain link
    /// now and is looked at again later ([`tokuly_media::Looked::again`]).
    /// The open chats are told of each change: the card has its room from the start, so nothing moves.
    pub async fn resolve_link_preview(&self, job: LinkPreviewJob) -> AppResult<()> {
        let LinkPreviewJob { message_id, before } = job;
        let core = &self.core;
        let Some(row) = access::find_message(core, message_id).await? else { return Ok(()) };
        let Some(url) =
            row.link_url.clone().filter(|_| !row.is_deleted() && (!before.is_first() || row.link_checked_at.is_none()))
        else {
            return Ok(());
        };
        let wait = match row.sender_id {
            Some(sender) => {
                let (key, minute) = (format!("chat-link:{sender}"), Duration::from_secs(60));
                core.cache.allowance(&key, PREVIEWS_PER_MINUTE, minute).await.unwrap_or(Some(minute))
            }
            None => None,
        };
        let nothing = Looked { preview: None, later: None };
        let looked = if let Some(wait) = wait {
            tokuly_media::link_preview::plain_unasked(core, &url, wait).unwrap_or(nothing)
        } else {
            match tokuly_media::link_preview(core, &url).await {
                Ok(looked) => looked,
                // A link the fetcher will not touch has no preview; anything
                // else is worth a retry.
                Err(e) if e.reason == "URL_INVALID" => nothing,
                Err(e) => return Err(e),
            }
        };
        let again = looked.again(before);
        let replaces = !before.is_first() && looked.replaces(before);
        let preview = looked
            .preview
            .map(|preview| serde_json::to_value(&preview))
            .transpose()
            .map_err(|e| AppError::internal(anyhow::anyhow!("preview encode: {e}")))?;
        // Only if the link is still the one that was looked up (the message
        // may have been edited meanwhile).
        let mut tx = core.db.begin().await?;
        let updated: Option<MessageRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE chat_messages x SET link_preview = $2, link_checked_at = now()
             WHERE x.id = $1 AND x.link_url = $3 AND x.deleted_at IS NULL
               AND (x.link_checked_at IS NULL OR ($4 AND x.link_preview IS DISTINCT FROM $2))
             RETURNING {MSG}"
        )))
        .bind(message_id)
        .bind(preview)
        .bind(&url)
        .bind(replaces)
        .fetch_optional(&mut *tx)
        .await?;
        if let Some((before, after)) = again {
            let next = LinkPreviewJob { message_id, before };
            jobs::enqueue(&mut tx, LinkPreview, &next, EnqueueOptions { run_at: Some(now() + after) }).await?;
        }
        tx.commit().await?;
        if let Some(updated) = updated.filter(|updated| updated.link_preview.is_some()) {
            self.push_message_updated(&updated, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_LINK_PREVIEW).await;
        }
        Ok(())
    }

    /// Queues the preview job again for links whose lookup failed as often as
    /// a job is tried, and gives up on those older than a day. Returns how many jobs were queued.
    pub async fn sweep_link_previews(&self) -> AppResult<usize> {
        let core = &self.core;
        sqlx::query(
            "UPDATE chat_messages SET link_checked_at = now()
             WHERE link_url IS NOT NULL AND link_checked_at IS NULL AND created_at <= now() - interval '1 day'",
        )
        .execute(&core.db)
        .await?;
        let pending: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM chat_live_messages
             WHERE link_url IS NOT NULL AND link_checked_at IS NULL AND deleted_at IS NULL AND created_at <= now() - interval '2 minutes'
             ORDER BY created_at LIMIT 200",
        )
        .fetch_all(&core.db)
        .await?;
        let lookups: Vec<LinkPreviewJob> =
            pending.into_iter().map(|message_id| LinkPreviewJob { message_id, before: Looks::default() }).collect();
        let mut tx = core.db.begin().await?;
        jobs::enqueue_all(&mut tx, LinkPreview, &lookups, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(lookups.len())
    }
}
