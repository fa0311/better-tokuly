//! Messages: composing and sending, editing, deleting for everyone,
//! paging through a conversation in both directions, forwarding and the shared-media gallery.
use std::time::Duration;

use sha2::{Digest as _, Sha256};
use sqlx::{Postgres, QueryBuilder, Transaction};
use tokuly_core::{
    events,
    mini_app_card::{self, NewCard},
    outbound, page,
    prelude::*,
};
use tokuly_media::{
    assets::{self, AssetRow},
    text_links,
};
use tokuly_polls::NewPoll;
use tokuly_proto::{
    chat::{self as pb, list_messages_request::Position},
    common::{PageInfo, SubjectType},
    media::{AssetKind, AssetPurpose, AssetStatus},
};

use crate::{
    Chat,
    access::{self, Access, Content, message_not_found},
    assist::{memory, writing},
    content,
    events::{MESSAGE_DELETED, MessageDeleted},
    links,
    model::{ConversationRow, MSG, MentionRef, MessageRow, msg, removed, request, role},
    render::View,
    secret,
    send::{Draft, release_uploads},
    shown, subjects,
};

/// Uploads a chat message may carry.
pub(crate) const CHAT_PURPOSES: &[AssetPurpose] = &[
    AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE,
    AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO,
    AssetPurpose::ASSET_PURPOSE_CHAT_AUDIO,
    AssetPurpose::ASSET_PURPOSE_CHAT_FILE,
];
/// Largest page of messages.
const MAX_MESSAGES_PAGE: i64 = 100;

#[derive(sqlx::FromRow)]
struct MediaRow {
    message_id: Uuid,
    asset_id: Uuid,
    seq: i64,
    position: i16,
    sender_id: Option<Uuid>,
    created_at: Time,
    expires_at: Option<Time>,
    attachments: serde_json::Value,
}

/// A window of messages with what lies beyond it.
pub(crate) struct MessageWindow {
    /// Oldest first.
    pub rows: Vec<MessageRow>,
    pub has_older: bool,
    pub has_newer: bool,
    /// Where to continue: messages before `older` / after `newer` (both
    /// are sequence numbers, and both exist for an empty window too, so a
    /// client can keep asking for what arrives later).
    pub older: i64,
    pub newer: i64,
}

impl MessageWindow {
    /// `edges` are the cursors of a window without messages.
    fn new(rows: Vec<MessageRow>, has_older: bool, has_newer: bool, edges: (i64, i64)) -> Self {
        let older = rows.first().map_or(edges.0, |row| row.seq);
        let newer = rows.last().map_or(edges.1, |row| row.seq);
        Self { rows, has_older, has_newer, older, newer }
    }
}

impl Chat {
    // ───────────────────────────── composing ─────────────────────────────

    /// Resolves the uploads of a message. Images, voice messages and files
    /// must be processed; a video may still be transcoding (the message is
    /// updated when it finishes).
    pub(crate) async fn resolve_attachments(
        &self,
        user_id: Uuid,
        asset_ids: &[String],
        purposes: &[AssetPurpose],
        max: usize,
    ) -> AppResult<Vec<AssetRow>> {
        ensure!(asset_ids.len() <= max, invalid, "TOO_MANY_ATTACHMENTS", "a message can carry at most {max} uploads");
        let mut resolved: Vec<AssetRow> = Vec::with_capacity(asset_ids.len());
        for asset_id in asset_ids {
            let asset_id = parse_id(asset_id)?;
            if resolved.iter().any(|asset| asset.id == asset_id) {
                continue;
            }
            let asset = assets::require(&self.core, asset_id, user_id, purposes, false).await?;
            let transcoding = asset.has_status(AssetStatus::ASSET_STATUS_PROCESSING)
                && asset.asset_purpose() == AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO;
            ensure!(
                asset.is_playable() || transcoding,
                precondition,
                "ASSET_NOT_READY",
                "the upload is still being processed"
            );
            resolved.push(asset);
        }
        Ok(resolved)
    }

    /// Members mentioned by `@handle` in `text`, in order of appearance, and
    /// whether `@all` addresses everyone (groups only). In an anonymous group
    /// a persona's name takes the handle's place, and a handle means nobody:
    /// that it did would say its owner is there.
    pub(crate) async fn resolve_mentions(
        &self,
        conv: &ConversationRow,
        text: &str,
    ) -> AppResult<(Vec<MentionRef>, bool)> {
        let found = content::parse_mentions(text);
        let everyone = found.everyone && conv.is_group();
        if conv.is_anonymous() {
            let named = self.mentioned_personas(conv.id, text, content::MAX_MENTIONS).await?;
            let mentions = named.into_iter().map(|(user_id, handle)| MentionRef { user_id, handle }).collect();
            return Ok((mentions, everyone));
        }
        if found.handles.is_empty() {
            return Ok((Vec::new(), everyone));
        }
        let members: Vec<(Uuid, String)> = sqlx::query_as(
            "SELECT m.user_id, lower(u.handle::text)
             FROM chat_members m JOIN users u ON u.id = m.user_id
             WHERE m.conversation_id = $1 AND m.request_state = $2 AND u.deleted_at IS NULL AND lower(u.handle::text) = ANY($3)",
        )
        .bind(conv.id)
        .bind(request::ACCEPTED)
        .bind(&found.handles)
        .fetch_all(&self.core.db)
        .await?;
        let mentions = found
            .handles
            .iter()
            .filter_map(|handle| {
                members
                    .iter()
                    .find(|(_, member)| member == handle)
                    .map(|(user_id, _)| MentionRef { user_id: *user_id, handle: handle.clone() })
            })
            .collect();
        Ok((mentions, everyone))
    }

    /// The message a reply answers: it must be a visible, undeleted user
    /// message of the same conversation.
    async fn resolve_reply(&self, access: &Access, message_id: &str) -> AppResult<(Uuid, Option<Uuid>)> {
        let not_found = || AppError::not_found("REPLY_NOT_FOUND", "the message you are replying to does not exist");
        let message_id = parse_id(message_id)?;
        let answered = access::find_message(&self.core, message_id).await?.ok_or_else(not_found)?;
        let usable = answered.conversation_id == access.conv.id
            && access.sees(answered.seq)
            && !answered.is_deleted()
            && answered.kind != msg::SYSTEM;
        if !usable {
            return Err(not_found());
        }
        Ok((answered.id, answered.sender_id))
    }

    /// Validates the content of a `SendMessage` request and turns it into a draft.
    async fn compose(&self, access: &Access, req: &pb::SendMessageRequest) -> AppResult<Draft> {
        let user_id = access.me.user_id;
        let text = content::normalize_text(&req.text)?;
        let has_stamp = !req.stamp_id.is_empty();
        let has_media = !req.attachment_asset_ids.is_empty();
        let location = req.location.as_option();
        let poll = req.poll.as_option();
        let card = req.mini_app_card.as_option();
        let extras = [has_stamp, has_media, location.is_some(), poll.is_some(), card.is_some()];
        let extras = extras.into_iter().filter(|&has| has).count();
        ensure!(
            extras <= 1 && (text.is_empty() || !(has_stamp || location.is_some() || card.is_some())),
            invalid,
            "MESSAGE_CONTENT_CONFLICT",
            "a message is text, a stamp, media with an optional caption, a location, a mini app's card, or a poll with an optional question"
        );
        ensure!(extras == 1 || !text.is_empty(), invalid, "MESSAGE_EMPTY", "the message is empty");

        let mut draft = if req.view_once {
            // Who opened it is shown by name.
            shown::ensure_not_anonymous(&access.conv)?;
            self.compose_view_once(user_id, req).await?
        } else if has_stamp {
            let stamp_id = parse_id(&req.stamp_id)?;
            tokuly_stamp::ensure_usable(&self.core, user_id, stamp_id).await?;
            Draft { stamp_id: Some(stamp_id), ..Draft::from_user(msg::STAMP, user_id) }
        } else if let Some(location) = location {
            Draft { location: Some(validate_location(location)?), ..Draft::from_user(msg::LOCATION, user_id) }
        } else if let Some(card) = card {
            // Nobody is mentioned: the words are the mini app's.
            let card = NewCard::from_input(card)?;
            let text = card.plain_text(self.core.cfg.public_url())?;
            let link_url = text_links::first_url(&text);
            Draft { text, link_url, mini_app_card: Some(card.to_json()?), ..Draft::from_user(msg::TEXT, user_id) }
        } else if let Some(poll) = poll {
            let poll = NewPoll::from_input(poll)?;
            let (mentions, mention_all) = self.resolve_mentions(&access.conv, &text).await?;
            Draft { text, mentions, mention_all, poll: Some(poll), ..Draft::from_user(msg::POLL, user_id) }
        } else {
            let attachments = self
                .resolve_attachments(user_id, &req.attachment_asset_ids, CHAT_PURPOSES, content::MAX_ATTACHMENTS)
                .await?;
            let message_kind = if attachments.is_empty() { msg::TEXT } else { msg::MEDIA };
            let (mentions, mention_all) = self.resolve_mentions(&access.conv, &text).await?;
            let link_url = text_links::first_url(&text);
            Draft { text, mentions, mention_all, link_url, attachments, ..Draft::from_user(message_kind, user_id) }
        };
        if !req.reply_to_message_id.is_empty() {
            draft.reply_to = Some(self.resolve_reply(access, &req.reply_to_message_id).await?);
        }
        Ok(draft)
    }

    pub(crate) async fn find_by_client_id(
        &self,
        conversation_id: Uuid,
        sender_id: Uuid,
        client_id: &str,
    ) -> AppResult<Option<MessageRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MSG} FROM chat_messages x WHERE x.conversation_id = $1 AND x.sender_id = $2 AND x.client_id = $3"
        )))
        .bind(conversation_id)
        .bind(sender_id)
        .bind(client_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    pub(crate) async fn limit_sending(&self, user_id: Uuid) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(limits::CHAT_SEND, user_id, self.cfg.messages_per_minute, Duration::from_secs(60))
            .await
    }

    // ───────────────────────────── sending ─────────────────────────────

    /// Sends a message. Returns the stored message and whether it had been
    /// sent before under the same `client_id`.
    pub(crate) async fn send_message(
        &self,
        user_id: Uuid,
        req: &pb::SendMessageRequest,
    ) -> AppResult<(Access, MessageRow, bool)> {
        let conversation_id = parse_id(&req.conversation_id)?;
        let access = self.access(user_id, conversation_id).await?;
        access::ensure_not_secret(&access.conv)?;
        if req.as_group {
            shown::ensure_anonymous(&access.conv)?;
        }
        // A retry gets the stored message back without being judged again.
        if let Some(existing) = self.find_by_client_id(conversation_id, user_id, &req.client_id).await? {
            return Ok((access, existing, true));
        }
        let mut draft = self.compose(&access, req).await?;
        let plain = matches!(draft.kind, msg::TEXT | msg::STAMP | msg::POLL);
        let permit = self.ensure_can_send(&access, if plain { Content::Plain } else { Content::Rich }).await?;
        self.limit_sending(user_id).await?;
        draft.client_id = Some(req.client_id.clone());
        draft.as_group = req.as_group;
        draft.is_request = permit.is_request;
        let draft = self.with_notifications(&access.conv, draft).await?;
        let posted = self.post_and_announce(conversation_id, draft).await?;
        Ok((access, posted.row, posted.duplicate))
    }

    /// "First hello": waves at a user the caller never exchanged a message with.
    pub(crate) async fn send_hello(&self, user_id: Uuid, other: Uuid) -> AppResult<(Access, MessageRow)> {
        let access = self.open_direct_as(user_id, other).await?;
        let not_first = || AppError::precondition("HELLO_NOT_FIRST", "you two have already talked");
        if access.conv.last_seq > 0 {
            return Err(not_first());
        }
        let permit = self.ensure_can_send(&access, Content::Plain).await?;
        self.limit_sending(user_id).await?;
        let draft = Draft { is_request: permit.is_request, ..Draft::from_user(msg::HELLO, user_id) };
        let draft = self.with_notifications(&access.conv, draft).await?;
        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, access.conv.id).await?;
        if conv.last_seq > 0 {
            return Err(not_first());
        }
        let posted = self.post(&mut tx, &mut conv, draft).await?;
        tx.commit().await?;
        self.announce(&posted).await;
        Ok((self.access(user_id, access.conv.id).await?, posted.row))
    }

    /// Posts a text message as `sender` on the server's own initiative (a
    /// thank-you after a gift, the demo simulator). The sender must be a
    /// member; message requests and rate limits do not apply, but nobody can
    /// post into a read-only conversation. Returns the message ID.
    pub async fn post_text(&self, conversation_id: Uuid, sender: Uuid, text: &str) -> AppResult<Uuid> {
        let access = self.access(sender, conversation_id).await?;
        let text = content::normalize_text(text)?;
        ensure!(!text.is_empty(), invalid, "MESSAGE_EMPTY", "the message is empty");
        self.ensure_writable(&access).await?;
        let (mentions, mention_all) = self.resolve_mentions(&access.conv, &text).await?;
        let link_url = text_links::first_url(&text);
        let draft = Draft { text, mentions, mention_all, link_url, ..Draft::from_user(msg::TEXT, sender) };
        let draft = self.with_notifications(&access.conv, draft).await?;
        Ok(self.post_and_announce(conversation_id, draft).await?.row.id)
    }

    // ───────────────────────────── editing and deleting ─────────────────────────────

    pub(crate) async fn edit_message(
        &self,
        user_id: Uuid,
        message_id: Uuid,
        text: &str,
    ) -> AppResult<(Access, MessageRow)> {
        let (access, row) = self.message_access(user_id, message_id).await?;
        // A secret talk's edits are encrypted messages of their own.
        access::ensure_not_secret(&access.conv)?;
        ensure!(row.sender_id == Some(user_id), denied, "NOT_ALLOWED", "you can only edit your own messages");
        let editable =
            !row.is_deleted() && !row.forwarded && matches!(row.kind, msg::TEXT | msg::MEDIA) && !row.is_pov_reply();
        ensure!(editable, precondition, "MESSAGE_NOT_EDITABLE", "this message cannot be edited");
        let age = (now() - row.created_at).num_seconds();
        ensure!(
            age <= self.cfg.edit_window_seconds,
            precondition,
            "EDIT_WINDOW_CLOSED",
            "this message is too old to be edited"
        );
        let text = content::normalize_text(text)?;
        ensure!(!text.is_empty() || row.kind == msg::MEDIA, invalid, "MESSAGE_EMPTY", "the message is empty");
        self.ensure_writable(&access).await?;
        self.ensure_may_post(&access).await?;
        if text == row.text {
            return Ok((access, row));
        }
        // An edit reaches every member like a message does.
        self.limit_sending(user_id).await?;
        let (mentions, mention_all) = self.resolve_mentions(&access.conv, &text).await?;
        let link_url = text_links::first_url(&text);
        let mentions =
            serde_json::to_value(&mentions).map_err(|e| AppError::internal(anyhow::anyhow!("mentions encode: {e}")))?;
        let mut tx = self.core.db.begin().await?;
        // What it said before stays reportable (see `subjects`), for a
        // bounded number of edits. The row lock orders concurrent edits.
        let (said, card): (String, Option<serde_json::Value>) =
            sqlx::query_as("SELECT text, mini_app_card FROM chat_messages WHERE id = $1 FOR UPDATE")
                .bind(message_id)
                .fetch_one(&mut *tx)
                .await?;
        sqlx::query(
            "INSERT INTO chat_removed_texts (message_id, text, reason)
             SELECT id, $4, $2 FROM chat_messages
             WHERE id = $1 AND deleted_at IS NULL AND text <> ''
               AND (SELECT count(*) FROM chat_removed_texts WHERE message_id = $1 AND reason = $2) < $3",
        )
        .bind(message_id)
        .bind(removed::EDITED)
        .bind(subjects::MAX_EDITED_TEXTS)
        .bind(mini_app_card::all_words(&said, card.as_ref()))
        .execute(&mut *tx)
        .await?;
        // The preview is kept when the link is the same, and fetched again otherwise.
        let updated: MessageRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE chat_messages x SET
                 text = $2, mentions = $3, mention_all = $4, edited_at = now(), link_url = $5,
                 mini_app_card = NULL,
                 link_preview = CASE WHEN $5 IS NOT DISTINCT FROM x.link_url THEN x.link_preview END,
                 link_checked_at = CASE WHEN $5 IS NOT DISTINCT FROM x.link_url THEN x.link_checked_at END,
                 link_set_at = CASE WHEN $5 IS NOT DISTINCT FROM x.link_url THEN x.link_set_at ELSE now() END
             WHERE x.id = $1 AND x.deleted_at IS NULL
             RETURNING {MSG}"
        )))
        .bind(message_id)
        .bind(&text)
        .bind(mentions)
        .bind(mention_all)
        .bind(&link_url)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or_else(message_not_found)?;
        text_links::queue(&mut tx, links::TABLE, updated.id, &updated.link).await?;
        memory::message_edited(&self.core, &mut tx, message_id, &text).await?;
        tx.commit().await?;
        self.push_message_updated(&updated, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_EDITED).await;
        Ok((access, updated))
    }

    /// Whether the message is the caller's own, or theirs to see to: in a
    /// group, managers do to the messages of those below them what these do
    /// themselves (delete one, end its poll), as with removing members: the
    /// owner to anyone's, admins to plain members' (and of people no longer in
    /// the group). What was posted as the group is every manager's: a refusal
    /// would tell whose it is.
    pub(crate) async fn answers_for(&self, access: &Access, row: &MessageRow) -> AppResult<bool> {
        if row.sender_id == Some(access.me.user_id) {
            return Ok(true);
        }
        if !access.conv.is_group() || !access.me.manages() {
            return Ok(false);
        }
        if row.as_group {
            return Ok(true);
        }
        let author_role = match row.sender_id {
            Some(author) => access::find_member(&self.core, row.conversation_id, author).await?.map(|m| m.role),
            None => None,
        };
        Ok(access.me.role > author_role.unwrap_or(role::MEMBER))
    }

    pub(crate) async fn delete_message(&self, user_id: Uuid, message_id: Uuid) -> AppResult<(Access, MessageRow)> {
        let (access, row) = self.message_access(user_id, message_id).await?;
        ensure!(self.answers_for(&access, &row).await?, denied, "NOT_ALLOWED", "you can only delete your own messages");
        ensure!(
            !matches!(row.kind, msg::SYSTEM | msg::CALL | msg::POV_REQUEST),
            precondition,
            "MESSAGE_NOT_DELETABLE",
            "this message cannot be deleted"
        );
        if row.is_deleted() {
            return Ok((access, row));
        }
        let tombstone = self.tombstone(message_id, Some(user_id), false).await?.unwrap_or(row);
        Ok((access, tombstone))
    }

    /// Deletes a message for everyone ([`tombstone_in`]) and tells the members. Returns the
    /// tombstone, or `None` when the message does not exist or was deleted before.
    pub(crate) async fn tombstone(
        &self,
        message_id: Uuid,
        deleted_by: Option<Uuid>,
        moderated: bool,
    ) -> AppResult<Option<MessageRow>> {
        let mut tx = self.core.db.begin().await?;
        let deleted = tombstone_in(&mut tx, message_id, deleted_by, moderated).await?;
        tx.commit().await?;
        let Some(Tombstone { row, pov_request_message }) = deleted else { return Ok(None) };
        self.push_message_updated(&row, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_DELETED).await;
        if let Some(request_message_id) = pov_request_message {
            self.push_message_updated_by_id(request_message_id, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_POV)
                .await;
        }
        Ok(Some(row))
    }

    // ───────────────────────────── reading ─────────────────────────────

    async fn messages_before(&self, access: &Access, before: i64, limit: i64) -> AppResult<Vec<MessageRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MSG} FROM chat_live_messages x WHERE x.conversation_id = $1 AND x.seq > $2 AND x.seq < $3 ORDER BY x.seq DESC LIMIT $4"
        )))
        .bind(access.conv.id)
        .bind(access.floor())
        .bind(before)
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?)
    }

    async fn messages_from(&self, access: &Access, from: i64, limit: i64) -> AppResult<Vec<MessageRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {MSG} FROM chat_live_messages x WHERE x.conversation_id = $1 AND x.seq > $2 AND x.seq >= $3 ORDER BY x.seq LIMIT $4"
        )))
        .bind(access.conv.id)
        .bind(access.floor())
        .bind(from)
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// A window of the conversation at `position`; without one, the newest messages.
    pub(crate) async fn message_window(
        &self,
        access: &Access,
        position: Option<&Position>,
        limit: i32,
    ) -> AppResult<MessageWindow> {
        let limit = if limit <= 0 { Page::DEFAULT_LIMIT } else { i64::from(limit).min(MAX_MESSAGES_PAGE) };
        // A window centred on a message: `limit` messages in all, the centre
        // sitting just past the middle.
        let around = |centre: i64| async move {
            let older_limit = limit / 2;
            let mut older = self.messages_before(access, centre, older_limit + 1).await?;
            let has_older = older.len() as i64 > older_limit;
            older.truncate(older_limit as usize);
            older.reverse();
            let newer_limit = limit - older_limit;
            let mut newer = self.messages_from(access, centre, newer_limit + 1).await?;
            let has_newer = newer.len() as i64 > newer_limit;
            newer.truncate(newer_limit as usize);
            older.extend(newer);
            AppResult::Ok(MessageWindow::new(older, has_older, has_newer, (centre, centre.saturating_sub(1))))
        };
        let first_unread = access.me.reads.read_seq.max(access.me.history_from_seq) + 1;
        match position {
            Some(Position::Before(cursor)) => {
                let before: i64 = page::decode_cursor(cursor)?;
                let mut rows = self.messages_before(access, before, limit + 1).await?;
                let has_older = rows.len() as i64 > limit;
                rows.truncate(limit as usize);
                rows.reverse();
                Ok(MessageWindow::new(
                    rows,
                    has_older,
                    before <= access.conv.last_seq,
                    (before, before.saturating_sub(1)),
                ))
            }
            Some(Position::After(cursor)) => {
                let after: i64 = page::decode_cursor(cursor)?;
                let mut rows = self.messages_from(access, after.saturating_add(1), limit + 1).await?;
                let has_newer = rows.len() as i64 > limit;
                rows.truncate(limit as usize);
                Ok(MessageWindow::new(
                    rows,
                    after > access.me.history_from_seq,
                    has_newer,
                    (after.saturating_add(1), after),
                ))
            }
            Some(Position::AroundMessageId(message_id)) => {
                let centre = access::find_message(&self.core, parse_id(message_id)?)
                    .await?
                    .filter(|message| message.conversation_id == access.conv.id && access.sees(message.seq))
                    .ok_or_else(message_not_found)?;
                around(centre.seq).await
            }
            Some(Position::AroundUnread(true)) if first_unread <= access.conv.last_seq => around(first_unread).await,
            _ => {
                let mut rows = self.messages_before(access, i64::MAX, limit + 1).await?;
                let has_older = rows.len() as i64 > limit;
                rows.truncate(limit as usize);
                rows.reverse();
                let floor = access.me.history_from_seq.max(access.conv.last_seq);
                Ok(MessageWindow::new(rows, has_older, false, (floor.saturating_add(1), floor)))
            }
        }
    }

    /// The uploads shared in a conversation, newest first.
    pub(crate) async fn shared_media(
        &self,
        access: &Access,
        filter: pb::SharedMediaFilter,
        page: &Page,
    ) -> AppResult<(Vec<pb::SharedMedia>, PageInfo)> {
        let kinds: &[AssetKind] = match filter {
            pb::SharedMediaFilter::SHARED_MEDIA_FILTER_VISUAL => {
                &[AssetKind::ASSET_KIND_IMAGE, AssetKind::ASSET_KIND_VIDEO, AssetKind::ASSET_KIND_ANIMATION]
            }
            pb::SharedMediaFilter::SHARED_MEDIA_FILTER_AUDIO => &[AssetKind::ASSET_KIND_AUDIO],
            pb::SharedMediaFilter::SHARED_MEDIA_FILTER_FILES => &[AssetKind::ASSET_KIND_FILE],
            _ => &[],
        };
        let cursor: Option<(i64, i16)> = page.decode()?;
        let mut query = QueryBuilder::new(
            "SELECT a.message_id, a.asset_id, a.seq, a.position, CASE WHEN NOT x.as_group THEN x.sender_id END AS sender_id, x.created_at, x.expires_at, x.attachments
             FROM chat_message_assets a JOIN chat_live_messages x ON x.id = a.message_id
             WHERE x.deleted_at IS NULL AND a.conversation_id = ",
        );
        query.push_bind(access.conv.id).push(" AND a.seq > ").push_bind(access.floor());
        // Neither names its uploads: one opens once, of the other the server knows no more than that there are some.
        query.push(" AND x.kind <> ALL(").push_bind(vec![msg::VIEW_ONCE, msg::ENCRYPTED]).push(")");
        if !kinds.is_empty() {
            query
                .push(" AND a.kind = ANY(")
                .push_bind(kinds.iter().map(|kind| *kind as i16).collect::<Vec<i16>>())
                .push(")");
        }
        if let Some((seq, position)) = cursor {
            query.push(" AND (a.seq, a.position) < (").push_bind(seq).push(", ").push_bind(position).push(")");
        }
        query.push(" ORDER BY a.seq DESC, a.position DESC LIMIT ").push_bind(page.fetch());
        let mut rows: Vec<MediaRow> = query.build_query_as().fetch_all(&self.core.db).await?;
        let info = page.finish(&mut rows, |row| (row.seq, row.position));

        let shown =
            self.shown_in(access.conv.id, &rows.iter().filter_map(|row| row.sender_id).collect::<Vec<_>>()).await?;
        let mut items: Vec<pb::SharedMedia> = Vec::with_capacity(rows.len());
        let mut ends = Vec::with_capacity(rows.len());
        for row in rows {
            let attachments: Vec<tokuly_proto::media::Attachment> =
                serde_json::from_value(row.attachments).unwrap_or_default();
            let asset_id = row.asset_id.to_string();
            let Some(attachment) = attachments.into_iter().find(|attachment| attachment.asset_id == asset_id) else {
                continue;
            };
            ends.push(row.expires_at);
            items.push(pb::SharedMedia {
                message_id: row.message_id.to_string(),
                seq: row.seq,
                sender_id: row.sender_id.map(|id| shown.id(access.conv.id, id)).unwrap_or_default(),
                attachment: attachment.into(),
                created_at: ts(row.created_at),
                expires_at: opt_ts(row.expires_at),
                ..Default::default()
            });
        }
        let ending = items.iter_mut().zip(ends);
        let attachments: Vec<_> =
            ending.filter_map(|(item, end)| Some((item.attachment.as_option_mut()?, end))).collect();
        assets::refresh_attachments_until(&self.core, attachments).await?;
        Ok((items, info))
    }

    // ───────────────────────────── forwarding ─────────────────────────────

    /// Copies messages the caller can see into conversations the caller
    /// can send to. Returns the new messages with their conversations.
    pub(crate) async fn forward_messages(
        &self,
        user_id: Uuid,
        message_ids: &[Uuid],
        conversation_ids: &[Uuid],
        client_id: &str,
    ) -> AppResult<Vec<(Access, MessageRow)>> {
        let core = &self.core;
        let mut sources: Vec<Uuid> = Vec::new();
        for id in message_ids {
            if !sources.contains(id) {
                sources.push(*id);
            }
        }
        let mut targets: Vec<Uuid> = Vec::new();
        for id in conversation_ids {
            if !targets.contains(id) {
                targets.push(*id);
            }
        }

        // The copies, in the order the originals were sent.
        let mut originals: Vec<MessageRow> = Vec::with_capacity(sources.len());
        for message_id in &sources {
            let (access, mut original) = self.message_access(user_id, *message_id).await?;
            access::ensure_not_secret(&access.conv)?;
            if access.conv.is_anonymous() {
                // Whether the AI may read a copy follows its author's consent and blocks: whoever
                // forwards a persona's words would learn by it which account wrote them. A copy out
                // of there has no known author, the forwarder's own words too.
                original.forwarded = true;
                original.forwarded_sender_id = None;
            }
            originals.push(original);
        }
        originals.sort_by_key(|row| (row.created_at, row.seq));
        let mut drafts: Vec<Draft> = Vec::with_capacity(originals.len());
        let mut rich = false;
        for original in &originals {
            let forwardable = !original.is_deleted()
                && !original.is_pov_reply()
                && !original.is_being_written()
                && matches!(original.kind, msg::TEXT | msg::STAMP | msg::MEDIA | msg::LOCATION);
            ensure!(forwardable, precondition, "MESSAGE_NOT_FORWARDABLE", "this message cannot be forwarded");
            let mut draft = Draft {
                text: original.text.clone(),
                forwarded: true,
                // A copy of a copy keeps its author; one whose author was never
                // recorded stays unknown rather than passing for the forwarder's.
                forwarded_sender_id: if original.forwarded { original.forwarded_sender_id } else { original.sender_id },
                link_url: original.link.link_url.clone(),
                // A link that is not known yet, or had nothing to show, is looked at for the copy itself.
                link_preview: original.link.link_preview.clone().filter(|stored| {
                    serde_json::from_value(stored.clone())
                        .is_ok_and(|preview| tokuly_media::link_preview::is_complete(&preview))
                }),
                mini_app_card: original.mini_app_card.clone(),
                location: original.location.clone().and_then(|value| serde_json::from_value(value).ok()),
                ..Draft::from_user(original.kind, user_id)
            };
            if let Some(stamp_id) = original.stamp_id {
                tokuly_stamp::ensure_usable(core, user_id, stamp_id).await?;
                draft.stamp_id = Some(stamp_id);
            }
            if original.kind == msg::MEDIA {
                // The uploads as they are now; ones deleted since are left out,
                // and so are withheld ones, which look the same to a recipient.
                let asset_ids: Vec<Uuid> = original
                    .attachments()
                    .iter()
                    .filter_map(|attachment| Uuid::parse_str(&attachment.asset_id).ok())
                    .collect();
                draft.attachments = assets::find_many(core, &asset_ids)
                    .await?
                    .into_iter()
                    .filter(|asset| !asset.held && !asset.has_status(AssetStatus::ASSET_STATUS_FAILED))
                    .collect();
                ensure!(
                    !draft.attachments.is_empty() || !draft.text.is_empty(),
                    precondition,
                    "MESSAGE_NOT_FORWARDABLE",
                    "nothing of this message is left to forward"
                );
                if draft.attachments.is_empty() {
                    draft.kind = msg::TEXT;
                }
            }
            rich |= !matches!(draft.kind, msg::TEXT | msg::STAMP);
            drafts.push(draft);
        }

        let mut destinations: Vec<(Access, bool)> = Vec::with_capacity(targets.len());
        for conversation_id in &targets {
            let access = self.access(user_id, *conversation_id).await?;
            let permit = self.ensure_can_send(&access, if rich { Content::Rich } else { Content::Plain }).await?;
            self.ensure_may_send(&access, drafts.len()).await?;
            // A request allowance has to cover every message of the batch.
            let allowance = self.cfg.request_message_limit - access.me.request_messages;
            if permit.is_request && (drafts.len() as i32) > allowance {
                return Err(access::request_pending());
            }
            destinations.push((access, permit.is_request));
        }
        for _ in 0..drafts.len() * destinations.len() {
            self.limit_sending(user_id).await?;
        }

        let mut forwarded = Vec::with_capacity(drafts.len() * destinations.len());
        for (access, is_request) in destinations {
            // One look at who is to be notified in this conversation serves every copy.
            let mut copies: Vec<Draft> = Vec::with_capacity(drafts.len());
            for (index, draft) in drafts.iter().enumerate() {
                let client_id = Some(copy_id(client_id, access.conv.id, index));
                let copy = Draft { client_id, is_request, ..draft.clone() };
                copies.push(match copies.first() {
                    Some(first) => Draft { notify: first.notify.clone(), ..copy },
                    None => self.with_notifications(&access.conv, copy).await?,
                });
            }
            let mut tx = core.db.begin().await?;
            let mut conv = access::lock_conversation(&mut tx, access.conv.id).await?;
            let mut posted = Vec::with_capacity(copies.len());
            for copy in copies {
                posted.push(self.post(&mut tx, &mut conv, copy).await?);
            }
            tx.commit().await?;
            for posted in posted {
                self.announce(&posted).await;
                forwarded.push((access.clone(), posted.row));
            }
        }
        Ok(forwarded)
    }

    /// Renders messages of one conversation for its member.
    pub(crate) async fn render_for(&self, access: &Access, rows: &[MessageRow]) -> AppResult<Vec<pb::Message>> {
        self.render_messages(rows, &View::member(&access.me)).await
    }
}

/// The `client_id` of one copy of a forward. The members of a conversation see
/// it, so it is not the same in two: somebody in both would know the persona in
/// one by the account in the other.
fn copy_id(client_id: &str, conversation_id: Uuid, index: usize) -> String {
    let digest = Sha256::digest(format!("{client_id}:{conversation_id}:{index}"));
    format!("fwd:{}", hex::encode(&digest[..16]))
}

/// Validates a location share and trims its labels.
fn validate_location(location: &pb::LocationShare) -> AppResult<pb::LocationShare> {
    let invalid = |message: &'static str| AppError::invalid("LOCATION_INVALID", message);
    let position = location.position.as_option().ok_or_else(|| invalid("a location needs a position"))?;
    let on_earth = position.lat.is_finite()
        && position.lng.is_finite()
        && (-90.0..=90.0).contains(&position.lat)
        && (-180.0..=180.0).contains(&position.lng);
    if !on_earth {
        return Err(invalid("the position is not a valid coordinate"));
    }
    let name = location.name.trim();
    let address = location.address.trim();
    let clean = |text: &str, max: usize| text.chars().count() <= max && !text.chars().any(char::is_control);
    if !clean(name, 100) || !clean(address, 200) {
        return Err(invalid("the place name or address is too long"));
    }
    Ok(pb::LocationShare {
        position: position.clone().into(),
        name: name.to_owned(),
        address: address.to_owned(),
        ..Default::default()
    })
}

/// What [`tombstone_in`] leaves of a message.
pub(crate) struct Tombstone {
    pub row: MessageRow,
    /// The message of the POV request it answered, which looks different now.
    pub pov_request_message: Option<Uuid>,
}

/// Deletes a message for everyone: its content is erased, its uploads
/// released, its reactions and pin removed, and members who had not read
/// it yet lose it from their unread count. Returns what is left of it, or
/// `None` when the message does not exist or was deleted before. The members
/// are told by whoever commits.
pub(crate) async fn tombstone_in(
    tx: &mut Transaction<'_, Postgres>,
    message_id: Uuid,
    deleted_by: Option<Uuid>,
    moderated: bool,
) -> AppResult<Option<Tombstone>> {
    // The conversation before the message and the members, the order in
    // which a conversation that goes takes them.
    let conversation_id: Option<Uuid> = sqlx::query_scalar("SELECT conversation_id FROM chat_messages WHERE id = $1")
        .bind(message_id)
        .fetch_optional(&mut **tx)
        .await?;
    if let Some(conversation_id) = conversation_id {
        access::lock_conversation_if_present(tx, conversation_id).await?;
    }
    let row: Option<MessageRow> =
        sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {MSG} FROM chat_messages x WHERE x.id = $1 FOR UPDATE")))
            .bind(message_id)
            .fetch_optional(&mut **tx)
            .await?;
    // Unsending must not take the recipients' way to report what they
    // received: what it said is kept for that (see `subjects`). A
    // takedown (moderation, a removed upload) keeps nothing, and forgets
    // what was kept before: the report it acted on has the text.
    let takedown = moderated || deleted_by.is_none();
    if takedown {
        sqlx::query("DELETE FROM chat_removed_texts WHERE message_id = $1").bind(message_id).execute(&mut **tx).await?;
    }
    let Some(row) = row.filter(|row| !row.is_deleted()) else {
        return Ok(None);
    };
    // Ciphertext is nothing a moderator can read: reports of a secret
    // talk carry what the reporter's device decrypted.
    if !takedown && row.sender_id.is_some() && row.kind != msg::ENCRYPTED {
        sqlx::query("INSERT INTO chat_removed_texts (message_id, text, reason) VALUES ($1, $2, $3)")
            .bind(message_id)
            .bind(subjects::reported_text(tx, &row).await?)
            .bind(removed::DELETED)
            .execute(&mut **tx)
            .await?;
    }
    if row.counts_as_unread() {
        let mentioned: Vec<Uuid> = row.mentions().iter().map(|mention| mention.user_id).collect();
        sqlx::query(
            "UPDATE chat_members m SET
                 unread_count = GREATEST(m.unread_count - 1, 0),
                 unread_mention_count = GREATEST(m.unread_mention_count - CASE WHEN $4 OR m.user_id = ANY($5) THEN 1 ELSE 0 END, 0)
             WHERE m.conversation_id = $1 AND m.user_id IS DISTINCT FROM $2 AND m.read_seq < $3 AND m.history_from_seq < $3",
        )
        .bind(row.conversation_id)
        .bind(row.sender_id)
        .bind(row.seq)
        .bind(row.mention_all)
        .bind(&mentioned)
        .execute(&mut **tx)
        .await?;
    }
    let tombstone: MessageRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "UPDATE chat_messages x SET
             deleted_at = now(), deleted_by = $2, text = '', mentions = '[]', mention_all = false, stamp_id = NULL,
             attachments = '[]', location = NULL, mini_app_card = NULL, link_url = NULL, link_preview = NULL, link_checked_at = NULL, reply_to_id = NULL,
             mls_ciphertext = NULL, answer_state = NULL
         WHERE x.id = $1
         RETURNING {MSG}"
    )))
    .bind(message_id)
    .bind(deleted_by)
    .fetch_one(&mut **tx)
    .await?;
    if row.is_being_written() {
        writing::forget(tx, message_id).await?;
    }
    if row.kind == msg::ENCRYPTED {
        secret::note_unsent(tx, row.conversation_id, message_id).await?;
    }
    release_uploads(tx, &[message_id]).await?;
    sqlx::query("DELETE FROM chat_message_assets WHERE message_id = $1").bind(message_id).execute(&mut **tx).await?;
    sqlx::query("DELETE FROM chat_view_once WHERE message_id = $1").bind(message_id).execute(&mut **tx).await?;
    tokuly_polls::delete(tx, &[message_id]).await?;
    sqlx::query("DELETE FROM chat_reactions WHERE message_id = $1").bind(message_id).execute(&mut **tx).await?;
    sqlx::query("DELETE FROM chat_pins WHERE message_id = $1").bind(message_id).execute(&mut **tx).await?;
    // What Tokuly Bot looked up for it, with what it was asked to search for. The answer stays, and
    // goes along with no later question: nothing says any more what it was made from.
    sqlx::query("UPDATE chat_bot_replies SET looked_up = NULL WHERE message_id = $1 AND looked_up <> '[]'")
        .bind(message_id)
        .execute(&mut **tx)
        .await?;
    // What the bot remembers in the words of it.
    memory::forget_message(tx, message_id).await?;
    // A deleted POV answer is gone like an expired one.
    let pov_request_message: Option<Uuid> = if row.is_pov_reply() {
        sqlx::query_scalar(
            "UPDATE chat_pov_requests SET reply_expired_at = COALESCE(reply_expired_at, now())
             WHERE id = $1 AND reply_message_id = $2 RETURNING request_message_id",
        )
        .bind(row.pov_request_id)
        .bind(message_id)
        .fetch_optional(&mut **tx)
        .await?
        .flatten()
    } else {
        None
    };
    let deleted = MessageDeleted {
        message_id,
        conversation_id: row.conversation_id,
        sender_id: row.sender_id,
        deleted_by,
        moderated,
    };
    events::emit(&mut **tx, MESSAGE_DELETED, Key::of("message", message_id), deleted_by, &deleted).await?;
    // The message stays reportable by those who received it (the report
    // resolves from what this domain kept); what the generic domains
    // attached to it — saves, share counts — has nothing left to show.
    outbound::subject_deleted(&mut **tx, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, message_id).await?;
    Ok(Some(Tombstone { row: tombstone, pov_request_message }))
}

#[cfg(test)]
mod tests {
    use tokuly_proto::common::LatLng;

    use super::*;

    fn location(lat: f64, lng: f64, name: &str) -> pb::LocationShare {
        pb::LocationShare {
            position: LatLng { lat, lng, ..Default::default() }.into(),
            name: name.to_owned(),
            ..Default::default()
        }
    }

    #[test]
    fn locations_must_be_on_earth_and_briefly_labelled() {
        let shibuya = validate_location(&location(35.658, 139.7016, "  渋谷駅 ")).unwrap();
        assert_eq!(shibuya.name, "渋谷駅");
        assert!(validate_location(&location(91.0, 0.0, "")).is_err());
        assert!(validate_location(&location(0.0, -181.0, "")).is_err());
        assert!(validate_location(&location(f64::NAN, 0.0, "")).is_err());
        assert!(validate_location(&location(0.0, 0.0, &"あ".repeat(101))).is_err());
        assert_eq!(validate_location(&pb::LocationShare::default()).unwrap_err().reason, "LOCATION_INVALID");
    }
}
