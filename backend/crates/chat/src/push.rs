//! Realtime pushes: every change is sent as a `ChatEvent` to the user
//! subjects of the members concerned (all their devices, the actor's other
//! devices included). Delivery is best-effort; the database is the truth.
use tokuly_core::prelude::*;
use tokuly_proto::chat::{self as pb, ChatEvent, chat_event::Event as Push};

use crate::{
    Chat,
    access::{self, Audience},
    model::{ConversationRow, MessageRow, Reads, request},
    render::View,
};

impl Chat {
    /// Pushes one event to a set of users.
    pub(crate) async fn push_to(&self, user_ids: impl IntoIterator<Item = Uuid>, event: impl Into<Push>) {
        let event = ChatEvent { event: Some(event.into()), ..Default::default() };
        self.core.rt.notify_users(user_ids, &event).await;
    }

    /// Pushes one event to the members of a conversation.
    pub(crate) async fn push_members(&self, conversation_id: Uuid, audience: Audience, event: impl Into<Push>) {
        match access::member_ids(&self.core, conversation_id, audience).await {
            Ok(user_ids) => self.push_to(user_ids, event).await,
            Err(e) => tracing::warn!(%conversation_id, error = %e, "chat push skipped: members could not be loaded"),
        }
    }

    /// Tells the other members how far one member has read; in an anonymous
    /// group only that one more has, from after `from_seq` on. The reader's own
    /// devices follow their read state instead (`ReadStateChanged`).
    pub(crate) async fn push_read_receipt(
        &self,
        conv: &ConversationRow,
        reader: Uuid,
        from_seq: i64,
        reads: Reads,
        read_at: Option<Time>,
    ) {
        let conversation_id = conv.id;
        match access::member_ids(&self.core, conversation_id, Audience::Accepted).await {
            Ok(user_ids) => {
                let read = pb::ReadReceiptChanged {
                    conversation_id: conversation_id.to_string(),
                    read_seq: reads.read_seq,
                    ..Default::default()
                };
                let event = if conv.is_anonymous() {
                    pb::ReadReceiptChanged { from_seq, ..read }
                } else {
                    pb::ReadReceiptChanged {
                        user_id: reader.to_string(),
                        joined_seq: reads.joined_seq,
                        read_at: opt_ts(read_at),
                        ..read
                    }
                };
                self.push_to(user_ids.into_iter().filter(|user_id| *user_id != reader), event).await;
            }
            Err(e) => tracing::warn!(%conversation_id, error = %e, "chat push skipped: members could not be loaded"),
        }
    }

    /// The members who may see the message at `seq`, each with the `seq` their history begins after.
    /// Whatever is pushed about a message goes to them alone.
    pub(crate) async fn members_seeing(&self, conversation_id: Uuid, seq: i64) -> AppResult<Vec<(Uuid, i64)>> {
        Ok(sqlx::query_as(
            "SELECT user_id, history_from_seq FROM chat_members
             WHERE conversation_id = $1 AND request_state <> $2 AND history_from_seq < $3",
        )
        .bind(conversation_id)
        .bind(request::DECLINED)
        .bind(seq)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Sends the text so far of an answer being written to the members who may see it.
    pub(crate) async fn push_answer_grew(&self, conversation_id: Uuid, seq: i64, grew: pb::AnswerGrew) {
        match self.members_seeing(conversation_id, seq).await {
            Ok(members) => self.push_to(members.into_iter().map(|(user_id, _)| user_id), grew).await,
            Err(e) => tracing::warn!(%conversation_id, error = %e, "chat push skipped: members could not be loaded"),
        }
    }

    /// Sends a message (new or changed) to the members who may see it.
    ///
    /// The payload is the same for everyone with three exceptions: the quote
    /// above a reply is withheld from members who cannot see the answered
    /// message (they joined later or cleared their history), whoever asked
    /// Tokuly Bot alone is told what concerns only them about its answer
    /// ([`crate::render::ToldToAsker`]), and whoever posted as the group alone is told that it is theirs.
    /// Those get their own variant.
    pub(crate) async fn fan_out_message(
        &self,
        row: &MessageRow,
        wrap: impl Fn(pb::Message, Vec<pb::Persona>) -> Push,
    ) -> AppResult<()> {
        let members = self.members_seeing(row.conversation_id, row.seq).await?;
        let answered_seq: Option<i64> = match row.reply_to_id.filter(|_| !row.is_deleted()) {
            Some(answered) => {
                sqlx::query_scalar("SELECT seq FROM chat_live_messages WHERE id = $1")
                    .bind(answered)
                    .fetch_optional(&self.core.db)
                    .await?
            }
            None => None,
        };
        let asker = self.told_to_askers(std::slice::from_ref(row)).await?.remove(&row.id).map(|told| told.asker);
        // Never both: Tokuly Bot is in no anonymous group.
        let confidant = asker.or(row.sender_id.filter(|_| row.as_group));
        let hidden = |floor: i64| answered_seq.is_some_and(|seq| floor >= seq);
        if let Some((confidant, floor)) = members.iter().copied().find(|(user_id, _)| Some(*user_id) == confidant) {
            let view = View::event_for(confidant);
            let view = if hidden(floor) { view.with_floor(row.conversation_id, i64::MAX) } else { view };
            let message = self.render_message(row, &view).await?;
            let personas = self.personas_read_in(&message).await?;
            self.push_to([confidant], wrap(message, personas)).await;
        }
        let (blind, sighted): (Vec<_>, Vec<_>) = members
            .into_iter()
            .filter(|(user_id, _)| Some(*user_id) != confidant)
            .partition(|(_, floor)| hidden(*floor));
        if !sighted.is_empty() {
            let told: Vec<Uuid> = sighted.into_iter().map(|(user_id, _)| user_id).collect();
            let message = self.render_message(row, &View::event(told.clone())).await?;
            let personas = self.personas_read_in(&message).await?;
            self.push_to(told, wrap(message, personas)).await;
        }
        if !blind.is_empty() {
            let told: Vec<Uuid> = blind.into_iter().map(|(user_id, _)| user_id).collect();
            let view = View::event(told.clone()).with_floor(row.conversation_id, i64::MAX);
            let message = self.render_message(row, &view).await?;
            let personas = self.personas_read_in(&message).await?;
            self.push_to(told, wrap(message, personas)).await;
        }
        Ok(())
    }

    /// Announces a new message.
    pub(crate) async fn push_message_created(&self, row: &MessageRow) {
        let pushed = self
            .fan_out_message(row, |message, personas| {
                pb::MessageCreated { message: message.into(), personas, ..Default::default() }.into()
            })
            .await;
        if let Err(e) = pushed {
            tracing::warn!(message_id = %row.id, error = %e, "chat message push failed");
        }
    }

    /// Announces a changed message.
    pub(crate) async fn push_message_updated(&self, row: &MessageRow, reason: pb::MessageUpdateReason) {
        let pushed = self
            .fan_out_message(row, |message, personas| {
                pb::MessageUpdated { message: message.into(), reason: reason.into(), personas, ..Default::default() }
                    .into()
            })
            .await;
        if let Err(e) = pushed {
            tracing::warn!(message_id = %row.id, error = %e, "chat message update push failed");
        }
    }

    /// Reloads a message and announces it as changed. Does nothing when the
    /// message is gone.
    pub(crate) async fn push_message_updated_by_id(&self, message_id: Uuid, reason: pb::MessageUpdateReason) {
        match access::find_message(&self.core, message_id).await {
            Ok(Some(row)) => self.push_message_updated(&row, reason).await,
            Ok(None) => {}
            Err(e) => tracing::warn!(%message_id, error = %e, "chat message update push failed"),
        }
    }

    /// Tells every member that the shared part of a conversation changed
    /// (name, icon, members, read-only state, live call).
    pub(crate) async fn push_conversation_shared(&self, conversation_id: Uuid) {
        let pushed: AppResult<()> = async {
            let Some(conv) = access::find_conversation(&self.core, conversation_id).await? else { return Ok(()) };
            let conversation = self.shared_conversation(&conv).await?;
            // It names only members who are shown to every member.
            let personas = self.personas_read_in(&conversation).await?;
            let event = pb::ConversationUpdated { conversation: conversation.into(), personas, ..Default::default() };
            self.push_members(conversation_id, Audience::Reachable, event).await;
            Ok(())
        }
        .await;
        if let Err(e) = pushed {
            tracing::warn!(%conversation_id, error = %e, "chat conversation push failed");
        }
    }

    /// Tells one member that their own view of a conversation changed
    /// (joined, role, request state, preferences set on another device).
    pub(crate) async fn push_conversation_to(&self, conversation_id: Uuid, user_id: Uuid) {
        let pushed: AppResult<()> = async {
            let Ok(access) = self.access(user_id, conversation_id).await else { return Ok(()) };
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(user_id, &conversation).await?;
            self.push_to(
                [user_id],
                pb::ConversationUpdated { conversation: conversation.into(), personas, ..Default::default() },
            )
            .await;
            Ok(())
        }
        .await;
        if let Err(e) = pushed {
            tracing::warn!(%conversation_id, %user_id, error = %e, "chat conversation push failed");
        }
    }

    /// Tells a user that a conversation left their list.
    pub(crate) async fn push_conversation_removed(
        &self,
        conversation_id: Uuid,
        user_id: Uuid,
        reason: pb::ConversationRemovalReason,
    ) {
        let event = pb::ConversationRemoved {
            conversation_id: conversation_id.to_string(),
            reason: reason.into(),
            ..Default::default()
        };
        self.push_to([user_id], event).await;
    }
}
