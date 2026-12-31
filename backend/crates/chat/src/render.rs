//! Turning stored messages into API messages.
//!
//! A message row holds IDs (sender, stamp, answered message, call, POV
//! request…); [`Chat::render_messages`] resolves them for a whole page of
//! messages with one query per kind of reference. What a message looks like
//! depends on who looks ([`View`]): reactions "by me", read counts, and
//! whether the quote above a reply may be shown.
use std::collections::{HashMap, HashSet};

use tokuly_core::{mini_app_card, prelude::*, text::excerpt};
use tokuly_media::assets;
use tokuly_proto::{
    chat as pb,
    common::{LocalizedText, StampRef},
    media::Attachment,
};

use crate::{
    Chat, content,
    model::{CALL, CallRow, MSG, MemberRow, MessageRow, POV, PovRow, Reads, msg, request},
    shown::Shown,
};

/// What whoever asked Tokuly Bot, and nobody else, is told about its answer.
#[derive(Debug, Clone, Copy, sqlx::FromRow)]
pub(crate) struct ToldToAsker {
    question: Uuid,
    pub asker: Uuid,
    /// It was made with messages left out ([`crate::assist::consent`]).
    left_out: bool,
    /// It took a note about them, or deleted one ([`crate::assist::memory`]).
    remembered: bool,
    forgot: bool,
}

/// Who a message is rendered for.
#[derive(Debug, Clone, Default)]
pub(crate) struct View {
    /// The viewing member; `None` for realtime events, which go to every
    /// member alike and therefore carry no per-recipient state.
    pub user_id: Option<Uuid>,
    /// Per conversation, the `seq` at or below which messages are invisible
    /// to the viewer (they joined later, or cleared the history).
    floors: HashMap<Uuid, i64>,
    /// Who alone gets the message, in an RPC or an event: told what only they
    /// may know about it ([`ToldToAsker`], whose a message is
    /// that was posted as the group).
    only_for: Option<Uuid>,
    /// Everybody this copy goes to: a stamp for adults only is in it when
    /// they all are.
    shown_to: Vec<Uuid>,
    /// Fill in `Message.read_count`.
    pub read_counts: bool,
}

impl View {
    /// For a realtime event that goes to these members.
    pub fn event(members: Vec<Uuid>) -> Self {
        Self { shown_to: members, ..Self::default() }
    }

    /// For a realtime event that goes to one member.
    pub fn event_for(user_id: Uuid) -> Self {
        Self { only_for: Some(user_id), shown_to: vec![user_id], ..Self::default() }
    }

    /// For an RPC answered to `me`, about `me`'s conversation.
    pub fn member(me: &MemberRow) -> Self {
        Self {
            user_id: Some(me.user_id),
            only_for: Some(me.user_id),
            shown_to: vec![me.user_id],
            floors: HashMap::from([(me.conversation_id, me.history_from_seq)]),
            read_counts: true,
        }
    }

    /// For an RPC answered to `user_id` spanning several conversations.
    pub fn user(user_id: Uuid, members: impl IntoIterator<Item = (Uuid, i64)>) -> Self {
        Self {
            user_id: Some(user_id),
            only_for: Some(user_id),
            shown_to: vec![user_id],
            floors: members.into_iter().collect(),
            read_counts: true,
        }
    }

    /// Hides everything at or below `seq` in one conversation.
    pub fn with_floor(mut self, conversation_id: Uuid, seq: i64) -> Self {
        self.floors.insert(conversation_id, seq);
        self
    }

    /// The account a message is shown to be from: none for one posted as the
    /// group, except to who sent it.
    fn sender_of(&self, row: &MessageRow) -> Option<Uuid> {
        row.sender_id.filter(|sender| !row.as_group || self.only_for == Some(*sender))
    }

    fn sees(&self, conversation_id: Uuid, seq: i64) -> bool {
        seq > self.floors.get(&conversation_id).copied().unwrap_or(0)
    }
}

#[derive(sqlx::FromRow)]
struct ReactionRow {
    message_id: Uuid,
    emoji: String,
    count: i64,
    mine: bool,
}

/// The image that stands for an attachment in a small quote: a small
/// variant of a photo, or the poster of a video.
fn attachment_thumbnail(attachment: &Attachment) -> Option<String> {
    let image = attachment
        .image
        .as_option()
        .or_else(|| attachment.video.as_option().and_then(|video| video.poster.as_option()))?;
    let small = image.variants.iter().filter(|variant| variant.size >= 256).min_by_key(|variant| variant.size);
    Some(small.map(|variant| variant.url.clone()).unwrap_or_else(|| image.url.clone())).filter(|url| !url.is_empty())
}

/// The first image that can stand for a message (reply quotes, notifications),
/// at an address that ends with the message.
pub(crate) fn thumbnail_of(core: &Core, row: &MessageRow, stamps: &HashMap<Uuid, StampRef>) -> Option<String> {
    if let Some(stamp) = row.stamp_id.and_then(|id| stamps.get(&id)) {
        return Some(stamp.image_url.clone()).filter(|url| !url.is_empty());
    }
    let url = row.attachments().iter().find_map(attachment_thumbnail)?;
    Some(assets::address_until(core, url, row.expires_at))
}

impl Chat {
    pub(crate) async fn render_message(&self, row: &MessageRow, view: &View) -> AppResult<pb::Message> {
        let mut rendered = self.render_messages(std::slice::from_ref(row), view).await?;
        Ok(rendered.pop().unwrap_or_default())
    }

    /// Renders messages in the order given.
    pub(crate) async fn render_messages(&self, rows: &[MessageRow], view: &View) -> AppResult<Vec<pb::Message>> {
        if rows.is_empty() {
            return Ok(Vec::new());
        }
        let core = &self.core;
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();

        // The messages answered by replies on this page.
        let reply_ids: Vec<Uuid> = rows
            .iter()
            .filter(|row| !row.is_deleted())
            .filter_map(|row| row.reply_to_id)
            .collect::<HashSet<_>>()
            .into_iter()
            .collect();
        let replied: HashMap<Uuid, MessageRow> = if reply_ids.is_empty() {
            HashMap::new()
        } else {
            sqlx::query_as::<_, MessageRow>(sqlx::AssertSqlSafe(format!(
                "SELECT {MSG} FROM chat_live_messages x WHERE x.id = ANY($1)"
            )))
            .bind(&reply_ids)
            .fetch_all(&core.db)
            .await?
            .into_iter()
            .map(|row| (row.id, row))
            .collect()
        };

        let mut people: HashSet<(Uuid, Uuid)> = HashSet::new();
        let mut stamp_ids: HashSet<Uuid> = HashSet::new();
        let mut call_ids: HashSet<Uuid> = HashSet::new();
        let mut pov_ids: HashSet<Uuid> = HashSet::new();
        for row in rows.iter().chain(replied.values()) {
            people.extend(row.sender_id.map(|id| (row.conversation_id, id)));
            if row.is_deleted() {
                continue;
            }
            stamp_ids.extend(row.stamp_id);
        }
        for row in rows.iter().filter(|row| !row.is_deleted()) {
            let mentioned = row.mentions().into_iter().map(|mention| mention.user_id);
            let told_of =
                row.system().into_iter().flat_map(|system| system.actor_id.into_iter().chain(system.target_ids));
            people.extend(mentioned.chain(told_of).map(|id| (row.conversation_id, id)));
            call_ids.extend(row.call_id);
            pov_ids.extend(row.pov_request_id);
        }

        let shown = self.shown(people).await?;
        let shown_to = shown.copy_for(rows[0].conversation_id, &view.shown_to);
        let stamps = tokuly_stamp::stamp_refs(core, shown_to, &stamp_ids.into_iter().collect::<Vec<_>>()).await?;
        let calls: HashMap<Uuid, CallRow> = if call_ids.is_empty() {
            HashMap::new()
        } else {
            sqlx::query_as::<_, CallRow>(sqlx::AssertSqlSafe(format!(
                "SELECT {CALL} FROM chat_calls k WHERE k.id = ANY($1)"
            )))
            .bind(call_ids.into_iter().collect::<Vec<_>>())
            .fetch_all(&core.db)
            .await?
            .into_iter()
            .map(|call| (call.id, call))
            .collect()
        };
        let povs: HashMap<Uuid, PovRow> = if pov_ids.is_empty() {
            HashMap::new()
        } else {
            sqlx::query_as::<_, PovRow>(sqlx::AssertSqlSafe(format!(
                "SELECT {POV} FROM chat_pov_requests p WHERE p.id = ANY($1)"
            )))
            .bind(pov_ids.into_iter().collect::<Vec<_>>())
            .fetch_all(&core.db)
            .await?
            .into_iter()
            .map(|pov| (pov.id, pov))
            .collect()
        };

        let mut reactions: HashMap<Uuid, Vec<pb::ReactionCount>> = HashMap::new();
        let reaction_rows: Vec<ReactionRow> = sqlx::query_as(
            "SELECT message_id, emoji, count(*) AS count, COALESCE(bool_or(user_id = $2), false) AS mine
             FROM chat_reactions WHERE message_id = ANY($1)
             GROUP BY message_id, emoji ORDER BY min(created_at), emoji",
        )
        .bind(&ids)
        .bind(view.user_id)
        .fetch_all(&core.db)
        .await?;
        for row in reaction_rows {
            reactions.entry(row.message_id).or_default().push(pb::ReactionCount {
                emoji: row.emoji,
                count: row.count as i32,
                reacted_by_me: row.mine,
                ..Default::default()
            });
        }

        let mut view_once = self.view_once_of(rows).await?;
        let mut polls = self.polls_of(rows, view.user_id).await?;

        let pinned: HashSet<Uuid> = sqlx::query_scalar("SELECT message_id FROM chat_pins WHERE message_id = ANY($1)")
            .bind(&ids)
            .fetch_all(&core.db)
            .await?
            .into_iter()
            .collect();

        let told: HashMap<Uuid, ToldToAsker> = match view.only_for {
            Some(viewer) => {
                let mut told = self.told_to_askers(rows).await?;
                told.retain(|_, told| told.asker == viewer);
                told
            }
            None => HashMap::new(),
        };

        // Read cursors of the members who accepted, per conversation.
        let mut cursors: HashMap<Uuid, Vec<(Uuid, Reads)>> = HashMap::new();
        if view.read_counts {
            let conversation_ids: Vec<Uuid> =
                rows.iter().map(|row| row.conversation_id).collect::<HashSet<_>>().into_iter().collect();
            #[derive(sqlx::FromRow)]
            struct Cursor {
                conversation_id: Uuid,
                user_id: Uuid,
                #[sqlx(flatten)]
                reads: Reads,
            }
            let rows: Vec<Cursor> = sqlx::query_as(
                "SELECT conversation_id, user_id, joined_seq, read_seq FROM chat_members WHERE conversation_id = ANY($1) AND request_state = $2",
            )
            .bind(&conversation_ids)
            .bind(request::ACCEPTED)
            .fetch_all(&core.db)
            .await?;
            for Cursor { conversation_id, user_id, reads } in rows {
                cursors.entry(conversation_id).or_default().push((user_id, reads));
            }
        }

        let mut messages = Vec::with_capacity(rows.len());
        for row in rows {
            let person = |id: Uuid| shown.person(row.conversation_id, id);
            let sender = view.sender_of(row).map(person);
            let mut message = pb::Message {
                id: row.id.to_string(),
                conversation_id: row.conversation_id.to_string(),
                seq: row.seq,
                sender: sender.into(),
                kind: i32::from(row.kind).into(),
                as_group: row.as_group,
                created_at: ts(row.created_at),
                expires_at: opt_ts(row.expires_at),
                ..Default::default()
            };
            // One that disappeared since it was read says nothing either.
            if row.is_deleted() || row.is_expired() {
                message.deleted = true;
                messages.push(message);
                continue;
            }
            message.client_id = row.client_id.clone().unwrap_or_default();
            if let (Some(ciphertext), Some(epoch)) = (&row.mls_ciphertext, row.mls_epoch) {
                message.encrypted = pb::EncryptedContent {
                    ciphertext: ciphertext.clone(),
                    epoch,
                    device_id: row.mls_device_id.map(|id| id.to_string()).unwrap_or_default(),
                    control: row.mls_control,
                    ..Default::default()
                }
                .into();
            }
            message.text = row.text.clone();
            message.mentions = row
                .mentions()
                .into_iter()
                .map(|mention| pb::Mention {
                    user: person(mention.user_id).into(),
                    handle: mention.handle,
                    ..Default::default()
                })
                .collect();
            message.mentions_everyone = row.mention_all;
            message.big_emoji_count = if row.kind == msg::TEXT { content::big_emoji_count(&row.text) } else { 0 };
            message.stamp = row.stamp_id.and_then(|id| stamps.get(&id).cloned()).into();
            message.attachments = row.attachments();
            message.poll = polls.remove(&row.id).into();
            message.view_once = view_once.remove(&row.id).into();
            message.location =
                row.location.clone().and_then(|value| serde_json::from_value::<pb::LocationShare>(value).ok()).into();
            message.mini_app_card = mini_app_card::stored(row.mini_app_card.as_ref()).into();
            message.link_preview = row.link.shown(core).into();
            message.reply_to =
                row.reply_to_id.map(|id| reply_reference(core, id, replied.get(&id), view, &shown, &stamps)).into();
            message.forwarded = row.forwarded;
            message.system = row
                .system()
                .map(|system| pb::SystemEvent {
                    r#type: system.r#type.into(),
                    actor: system.actor_id.map(person).into(),
                    targets: system.target_ids.iter().copied().map(person).collect(),
                    text: system.text,
                    message_id: system.message_id.map(|id| id.to_string()).unwrap_or_default(),
                    notice: system
                        .notice
                        .map(|notice| LocalizedText { ja: notice.ja, en: notice.en, ..Default::default() })
                        .into(),
                    disappear_after_seconds: system.disappear_after_seconds.unwrap_or_default(),
                    ..Default::default()
                })
                .into();
            message.call = row.call_id.and_then(|id| calls.get(&id)).map(CallRow::summary).into();
            if let Some(pov) = row.pov_request_id.and_then(|id| povs.get(&id)) {
                if row.kind == msg::POV_REQUEST {
                    message.pov_request = pov.to_proto().into();
                } else {
                    message.pov_reply = pov.reply_proto().into();
                }
            }
            message.reactions = reactions.remove(&row.id).unwrap_or_default();
            message.pinned = pinned.contains(&row.id);
            // Everybody but the sender, where the viewer is told who that is: a count that leaves out
            // whoever posted as the group stands still when they leave, and any other member's drops.
            let sender = view.sender_of(row);
            message.read_count = cursors
                .get(&row.conversation_id)
                .map(|cursors| {
                    cursors
                        .iter()
                        .filter(|(user_id, reads)| Some(*user_id) != sender && reads.have_read(row.seq))
                        .count() as i32
                })
                .unwrap_or(0);
            message.edited_at = opt_ts(row.edited_at);
            if let Some(told) = told.get(&row.id) {
                message.ai_messages_left_out = told.left_out;
                message.bot_remembered = told.remembered;
                message.bot_forgot = told.forgot;
            }
            message.answer_state = i32::from(row.answer_state.unwrap_or_default()).into();
            message.answer_revision = row.answer_revision;
            messages.push(message);
        }
        // Videos as they are now, files through short-lived URLs, and what
        // disappears through addresses that end with it.
        let mut attachments = Vec::new();
        for (message, row) in messages.iter_mut().zip(rows) {
            attachments.extend(message.attachments.iter_mut().map(|attachment| (attachment, row.expires_at)));
        }
        assets::refresh_attachments_until(core, attachments).await?;
        Ok(messages)
    }

    /// The answers of Tokuly Bot among `rows` about which whoever had asked is told something.
    pub(crate) async fn told_to_askers(&self, rows: &[MessageRow]) -> AppResult<HashMap<Uuid, ToldToAsker>> {
        // Known without the bot's account in the common case: no row answers anything.
        if !self.cfg.bot_enabled || rows.iter().all(|row| row.reply_to_id.is_none()) {
            return Ok(HashMap::new());
        }
        let bot = self.bot_id().await?;
        let answered: HashMap<Uuid, Uuid> = rows
            .iter()
            .filter(|row| row.sender_id == Some(bot) && !row.is_deleted())
            .filter_map(|row| Some((row.reply_to_id?, row.id)))
            .collect();
        if answered.is_empty() {
            return Ok(HashMap::new());
        }
        // By the question, not `reply_message_id`: that is only stored once the answer is out.
        let told: Vec<(Uuid, ToldToAsker)> = sqlx::query_as::<_, ToldToAsker>(
            "SELECT r.message_id AS question, x.sender_id AS asker, r.left_out, r.remembered, r.forgot FROM chat_bot_replies r JOIN chat_live_messages x ON x.id = r.message_id
             WHERE r.message_id = ANY($1) AND (r.left_out OR r.remembered OR r.forgot) AND x.sender_id IS NOT NULL",
        )
        .bind(answered.keys().copied().collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?
        .into_iter()
        .filter_map(|told| Some((*answered.get(&told.question)?, told)))
        .collect();
        Ok(told.into_iter().collect())
    }
}

/// The quote above a reply. `answered` is `None` when the answered message
/// no longer exists.
fn reply_reference(
    core: &Core,
    message_id: Uuid,
    answered: Option<&MessageRow>,
    view: &View,
    shown: &Shown,
    stamps: &HashMap<Uuid, StampRef>,
) -> pb::ReplyReference {
    let unavailable =
        pb::ReplyReference { message_id: message_id.to_string(), unavailable: true, ..Default::default() };
    let Some(answered) = answered else { return unavailable };
    if answered.is_deleted() || answered.is_expired() || !view.sees(answered.conversation_id, answered.seq) {
        return pb::ReplyReference { seq: answered.seq, ..unavailable };
    }
    pb::ReplyReference {
        message_id: message_id.to_string(),
        seq: answered.seq,
        sender: view.sender_of(answered).map(|id| shown.person(answered.conversation_id, id)).into(),
        as_group: answered.as_group,
        kind: i32::from(answered.kind).into(),
        text: excerpt(&answered.text, content::REPLY_SNIPPET_CHARS),
        thumbnail_url: thumbnail_of(core, answered, stamps).unwrap_or_default(),
        expires_at: opt_ts(answered.expires_at),
        ..Default::default()
    }
}

#[cfg(test)]
mod tests {
    use tokuly_proto::common::{Image, ImageVariant};

    use super::*;

    #[test]
    fn views_hide_messages_at_or_below_their_floor() {
        let conversation = new_id();
        let view = View::event(Vec::new()).with_floor(conversation, 5);
        assert!(!view.sees(conversation, 5));
        assert!(view.sees(conversation, 6));
        assert!(view.sees(new_id(), 1), "other conversations have no floor");
    }

    #[test]
    fn thumbnails_prefer_a_small_variant() {
        let variant =
            |size: i32| ImageVariant { size, url: format!("https://media.test/{size}.webp"), ..Default::default() };
        let image = Image {
            url: "https://media.test/full.webp".into(),
            variants: vec![variant(1024), variant(256), variant(96)],
            ..Default::default()
        };
        let attachment = Attachment { image: image.into(), ..Default::default() };
        assert_eq!(attachment_thumbnail(&attachment).as_deref(), Some("https://media.test/256.webp"));

        let only_tiny =
            Image { url: "https://media.test/full.webp".into(), variants: vec![variant(96)], ..Default::default() };
        let attachment = Attachment { image: only_tiny.into(), ..Default::default() };
        assert_eq!(attachment_thumbnail(&attachment).as_deref(), Some("https://media.test/full.webp"));
        assert_eq!(attachment_thumbnail(&Attachment::default()), None);
    }
}
