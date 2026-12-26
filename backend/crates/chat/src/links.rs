//! The card of a message's first link: looked up after the message is sent, by
//! the code every text shares (`tokuly_media::text_links`). This is what chat
//! adds: which messages have one, and the push that brings it to the open chats.
use std::sync::Arc;

use tokuly_core::{prelude::*, text_tables::TextTable};
use tokuly_proto::chat::MessageUpdateReason;

use crate::{Chat, access};

pub(crate) const TABLE: &str = "chat_messages";

impl Chat {
    pub(crate) fn register_texts(&self) {
        let chat = self.clone();
        self.core.text_tables.register(TextTable {
            table: TABLE,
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
