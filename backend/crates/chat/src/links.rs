//! The card of a message's first link: looked up after the message is sent, by
//! the code every text shares (`tokuly_media::text_links`). This is what chat
//! adds: which messages have one, and the push that brings it to the open chats.
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{JobKind, Kind, ServeOptions},
    prelude::*,
    text_tables::TextTable,
};
use tokuly_media::{Looks, text_links};
use tokuly_proto::chat::MessageUpdateReason;

use crate::{Chat, access};

pub(crate) const TABLE: &str = "chat_messages";

/// The kind of the releases before `media.text_link`. Migration 0642 turned the jobs that waited into that one; what such
/// a release was doing then, or queued until it was swapped, is still on file under this name, and a later look is
/// known by its job alone. `docs/agents/release.md` says when this goes.
struct LookUpBefore;

impl Kind for LookUpBefore {
    type Payload = LookUpBeforeJob;
    const KIND: JobKind = JobKind::worker("chat.link_preview");
}

#[derive(Serialize, Deserialize)]
struct LookUpBeforeJob {
    message_id: Uuid,
    #[serde(flatten)]
    before: Looks,
}

impl Chat {
    /// Declares how the lookups are done that the release before queued.
    pub(crate) fn register_lookups_before(&self) {
        let core = self.core.clone();
        // Again after success: the message has one waiting job.
        self.core.jobs.serve(LookUpBefore, ServeOptions::default(), move |job: LookUpBeforeJob| {
            let core = core.clone();
            async move { text_links::take_over(&core, TABLE, job.message_id, job.before).await }
        });
    }

    pub(crate) fn register_texts(&self) {
        let chat = self.clone();
        self.core.text_tables.register(TextTable {
            table: TABLE,
            key: "id",
            rows: "chat_live_messages",
            text: "text",
            author: "sender_id",
            live: "deleted_at IS NULL",
            walked: false,
            changed: Some(Arc::new(move |id| {
                let chat = chat.clone();
                Box::pin(async move { chat.link_looked_up(id).await })
            })),
        });
    }

    async fn link_looked_up(&self, message_id: Uuid) -> AppResult<()> {
        if let Some(message) = access::find_message(&self.core, message_id).await? {
            self.push_message_updated(&message, MessageUpdateReason::MESSAGE_UPDATE_REASON_LINK_PREVIEW).await;
        }
        Ok(())
    }
}
