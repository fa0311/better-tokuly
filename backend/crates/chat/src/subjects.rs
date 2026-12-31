//! How the generic domains see chat: messages as reportable subjects, and
//! the chat section of a personal data export.
use std::{collections::HashSet, sync::Arc};

use async_trait::async_trait;
use connectrpc::ErrorCode;
use sqlx::PgConnection;
use tokuly_core::{
    export::DataExporter,
    mini_app_card,
    prelude::*,
    subject::{ChatInstructions, Opened, Opening, SubjectInfo, SubjectResolver, SubjectWords},
    text::excerpt,
};
use tokuly_identity::Identity;
use tokuly_invites::{RoomKind, links};
use tokuly_proto::common::SubjectType;

use crate::{
    Chat, access,
    assist::{consent::message_use_answers, instructions, memory},
    commitment, disappearing, invites,
    model::{MessageRow, msg, removed, request},
    moderated, notices, render,
};

/// Owner of what nobody sent (system messages), or nobody may be told the
/// sender of (anonymous groups).
const NO_OWNER: Uuid = Uuid::nil();

/// Registers the chat subject resolver and data exporter.
pub(crate) fn register(core: &Core, identity: &Identity) {
    core.subjects.register(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, Arc::new(MessageSubjects { core: core.clone() }));
    core.content_tables.register(&[
        ("conversations", "chat_conversations"),
        ("chat_messages", "chat_messages"),
        ("calls", "chat_calls"),
    ]);
    core.exporters.register(Arc::new(ChatExporter { core: core.clone(), identity: identity.clone() }));
}

/// Registers invites to groups; they ask the rules of joining, so they need
/// the domain itself.
pub(crate) fn register_invites(chat: &Chat) {
    chat.core
        .subjects
        .register(SubjectType::SUBJECT_TYPE_GROUP_INVITE, Arc::new(InviteSubjects { chat: chat.clone() }));
}

/// `SUBJECT_TYPE_GROUP_INVITE`: an invite to a group, by its code, for the
/// card of a link to it. It shows what the invite's page shows and to the
/// same people: nothing to whoever it would not let in.
struct InviteSubjects {
    chat: Chat,
}

#[async_trait]
impl SubjectResolver for InviteSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (invite, group) = match self.chat.invite_seen_by(viewer, id).await {
            Ok((_, group, _)) if invites::hides_group(&group, viewer) => return Ok(None),
            Ok((invite, group, _)) => (invite, group),
            Err(error)
                if matches!(
                    error.code,
                    ErrorCode::NotFound | ErrorCode::PermissionDenied | ErrorCode::FailedPrecondition
                ) =>
            {
                return Ok(None);
            }
            Err(error) => return Err(error),
        };
        Ok(Some(SubjectInfo {
            id: invite.id,
            // An invite is nobody's to hear about.
            owner_id: NO_OWNER,
            title: group.name.clone(),
            path: invites::path_of(id.trim()),
            image_url: tokuly_media::assets::image_from_json(group.icon.as_ref()).map(|image| image.url),
            interactions_enabled: false,
            // People talk in the group.
            own_replies: true,
        }))
    }

    /// An invite is not reported: messages and accounts are.
    async fn resolve_for_report(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }
}

/// `SUBJECT_TYPE_CHAT_MESSAGE`: a message resolves only for members of its
/// conversation who can see it, as it is now (a deleted message does not
/// resolve). Messages can be reported, not liked or commented on.
///
/// Its sender editing or unsending it does not take the recipients' way to
/// report what they received: for a report (and nothing else) a message
/// resolves for [`REMOVED_TEXT_RETENTION_DAYS`] after such a change with
/// every version it had, a deleted one included.
struct MessageSubjects {
    core: Core,
}

/// Days the text an edit or an unsend removed is kept for reports, counted
/// from the removal.
pub(crate) const REMOVED_TEXT_RETENTION_DAYS: i32 = 30;

/// Texts edits replaced that are kept per message; later edits keep
/// nothing (what the message says now, or said when it was deleted, is
/// always known).
pub(crate) const MAX_EDITED_TEXTS: i64 = 20;

/// Characters of a message in a subject's title. A report has all of it: once
/// the message disappeared nothing else does.
const TITLE_CHARS: usize = 80;

/// What a message says, as a report is filed with it: its text in full, with
/// the words notifications describe the rest of it with, and the choices of a
/// poll or the buttons of a mini app's card.
pub(crate) async fn reported_text(conn: &mut PgConnection, row: &MessageRow) -> AppResult<String> {
    let words = mini_app_card::all_words(row.text.trim(), row.mini_app_card.as_ref());
    let said = notices::described(row, words).ja;
    if row.kind != msg::POLL {
        return Ok(said);
    }
    let poll = tokuly_polls::load(conn, &[row.id]).await?.remove(&row.id);
    let choices = poll.into_iter().flat_map(|poll| poll.choices).map(|choice| format!("［{choice}］"));
    Ok([said].into_iter().chain(choices).collect::<Vec<_>>().join(" "))
}

/// The title of a report about a message that had several versions, oldest
/// first: each distinct version in full, joined by arrows. `truncated`
/// says that edits after the kept ones were not recorded.
pub(crate) fn report_title(versions: &[String], truncated: bool) -> String {
    let mut distinct: Vec<String> = Vec::with_capacity(versions.len());
    for version in versions {
        let version = version.trim();
        if distinct.last().is_none_or(|last| last != version) {
            distinct.push(version.to_owned());
        }
    }
    let count = distinct.len();
    if truncated && count > 1 {
        distinct.insert(count - 1, format!("（{MAX_EDITED_TEXTS}回目より後の編集は記録なし）"));
    }
    if count > 1 { format!("[{count}版] {}", distinct.join(" → ")) } else { distinct.pop().unwrap_or_default() }
}

impl MessageSubjects {
    /// Whether a message of the conversation is there for this account.
    async fn seen_by(&self, row: &MessageRow, viewer: Uuid) -> AppResult<bool> {
        let member = access::find_member(&self.core, row.conversation_id, viewer).await?;
        Ok(member.is_some_and(|member| member.request_state != request::DECLINED && row.seq > member.history_from_seq))
    }

    /// Whether this account may report the message: it is there for them, or it was. Whatever is
    /// said between two was received by both, also when a request was taken back since.
    async fn received_by(&self, row: &MessageRow, viewer: Uuid) -> AppResult<bool> {
        if self.seen_by(row, viewer).await? {
            return Ok(true);
        }
        let conv = access::find_conversation(&self.core, row.conversation_id).await?;
        let member = access::find_member(&self.core, row.conversation_id, viewer).await?;
        Ok(conv.is_some_and(|conv| conv.is_direct())
            && member.is_some_and(|member| member.request_state != request::DECLINED))
    }

    async fn lookup(&self, id: &str, viewer: Option<Uuid>, for_report: bool) -> AppResult<Option<SubjectInfo>> {
        let (Ok(message_id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        // A message that disappeared a moment ago can still be reported: whoever
        // is writing the report had it on the screen.
        let row = if for_report {
            disappearing::find_for_report(&self.core, message_id).await?
        } else {
            access::find_message(&self.core, message_id).await?
        };
        let Some(row) = row else { return Ok(None) };
        // A notice another domain posted is the server's own wording: there
        // is nobody behind it to report.
        if row.system().is_some_and(|system| system.is_notice()) {
            return Ok(None);
        }
        let theirs = if for_report {
            self.received_by(&row, viewer).await?
        } else {
            !row.is_deleted() && self.seen_by(&row, viewer).await?
        };
        if !theirs {
            return Ok(None);
        }
        let title = if for_report {
            let earlier: Vec<(String, i16)> = sqlx::query_as(
                "SELECT text, reason FROM chat_removed_texts
                 WHERE message_id = $1 AND removed_at > now() - make_interval(days => $2)
                 ORDER BY removed_at, id LIMIT $3",
            )
            .bind(row.id)
            .bind(REMOVED_TEXT_RETENTION_DAYS)
            .bind(MAX_EDITED_TEXTS + 1)
            .fetch_all(&self.core.db)
            .await?;
            let mut versions: Vec<String> = earlier
                .iter()
                .filter(|(_, reason)| *reason == removed::EDITED)
                .map(|(text, _)| text.clone())
                .take(MAX_EDITED_TEXTS as usize)
                .collect();
            let truncated = versions.len() as i64 >= MAX_EDITED_TEXTS;
            if row.is_deleted() {
                let deleted: Option<String> = sqlx::query_scalar(
                    "SELECT text FROM chat_removed_texts
                     WHERE message_id = $1 AND reason = $2 AND removed_at > now() - make_interval(days => $3)
                     ORDER BY removed_at DESC LIMIT 1",
                )
                .bind(row.id)
                .bind(removed::DELETED)
                .bind(REMOVED_TEXT_RETENTION_DAYS)
                .fetch_optional(&self.core.db)
                .await?;
                // Taken down, or unsent too long ago.
                let Some(deleted) = deleted else { return Ok(None) };
                versions.push(deleted);
            } else {
                versions.push(reported_text(&mut *self.core.db.acquire().await?, &row).await?);
            }
            report_title(&versions, truncated)
        } else {
            excerpt(&reported_text(&mut *self.core.db.acquire().await?, &row).await?, TITLE_CHARS)
        };
        // What engagement holds back because of who owns it (the card of a link,
        // from a blocked account) would tell who a persona is. Only they are told
        // that it is theirs, and only as they report it: a takedown resolves it
        // too, and would log whose it is. A case asks `crate::moderated`.
        let owner_told = (for_report && row.sender_id == Some(viewer))
            || access::find_conversation(&self.core, row.conversation_id)
                .await?
                .is_some_and(|conv| !conv.is_anonymous());
        Ok(Some(SubjectInfo {
            id: row.id,
            owner_id: row.sender_id.filter(|_| owner_told).unwrap_or(NO_OWNER),
            title,
            path: tokuly_core::pages::chat_message(row.conversation_id, row.id),
            image_url: render::thumbnail_of(&self.core, &row, &Default::default()),
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

#[async_trait]
impl SubjectResolver for MessageSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.lookup(id, viewer, false).await
    }

    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.lookup(id, viewer, true).await
    }

    async fn words(&self, id: Uuid, viewer: Uuid) -> AppResult<Option<SubjectWords>> {
        let Some(row) = access::find_message(&self.core, id).await? else { return Ok(None) };
        if row.is_deleted() || !self.seen_by(&row, viewer).await? {
            return Ok(None);
        }
        Ok(Some(SubjectWords {
            text: notices::teaser(&row),
            image_url: render::thumbnail_of(&self.core, &row, &Default::default()),
        }))
    }

    /// The job that erases what disappeared and whoever unsends the message
    /// lock its row for themselves, so they wait for the report or are done.
    /// Unsent, a message is still there and can be reported, without uploads.
    async fn lock_for_report(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<bool> {
        let there: Option<Uuid> = sqlx::query_scalar("SELECT id FROM chat_messages WHERE id = $1 FOR SHARE")
            .bind(id)
            .fetch_optional(&mut *conn)
            .await?;
        moderated::keep_message(conn, id).await?;
        Ok(there.is_some())
    }

    async fn is_sealed(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<bool> {
        let kind: Option<i16> =
            sqlx::query_scalar("SELECT kind FROM chat_messages WHERE id = $1").bind(id).fetch_optional(conn).await?;
        Ok(kind == Some(msg::ENCRYPTED))
    }

    async fn check_openings(
        &self,
        conn: &mut PgConnection,
        id: Uuid,
        openings: Vec<Opening>,
    ) -> AppResult<Vec<Opened>> {
        commitment::check(conn, id, openings).await
    }

    async fn chat_instructions(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<Option<ChatInstructions>> {
        instructions::with_report(conn, id).await
    }
}

impl Chat {
    /// Forgets the texts edits and unsends removed once they are older than
    /// [`REMOVED_TEXT_RETENTION_DAYS`]. Returns how many went.
    pub async fn purge_removed_texts(&self) -> AppResult<u64> {
        Ok(sqlx::query("DELETE FROM chat_removed_texts WHERE removed_at <= now() - make_interval(days => $1)")
            .bind(REMOVED_TEXT_RETENTION_DAYS)
            .execute(&self.core.db)
            .await?
            .rows_affected())
    }
}

/// The polls a person asked and what they voted for, as their export says it.
async fn polls_of(db: &sqlx::PgPool, user_id: Uuid) -> AppResult<(Vec<serde_json::Value>, Vec<serde_json::Value>)> {
    let asked: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM chat_live_messages WHERE sender_id = $1 AND kind = $2 AND deleted_at IS NULL ORDER BY id",
    )
    .bind(user_id)
    .bind(msg::POLL)
    .fetch_all(db)
    .await?;
    let polls = tokuly_polls::load(db, &asked).await?;
    let votes = tokuly_polls::votes_of_person(db, user_id).await?;
    let voted_in: Vec<Uuid> = votes.iter().map(|vote| vote.poll_id).collect();
    let there: HashSet<Uuid> = sqlx::query_scalar("SELECT id FROM chat_live_messages WHERE id = ANY($1)")
        .bind(&voted_in)
        .fetch_all(db)
        .await?
        .into_iter()
        .collect();
    Ok((
        asked
            .iter()
            .filter_map(|id| polls.get(id))
            .map(|poll| serde_json::json!({ "message_id": poll.id, "choices": poll.choices }))
            .collect(),
        votes
            .iter()
            .filter(|vote| there.contains(&vote.poll_id))
            .map(|vote| {
                serde_json::json!({ "message_id": vote.poll_id, "choices": vote.choices, "voted_at": vote.voted_at })
            })
            .collect(),
    ))
}

struct ChatExporter {
    core: Core,
    identity: Identity,
}

#[async_trait]
impl DataExporter for ChatExporter {
    fn name(&self) -> &'static str {
        "chat"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        let (polls, poll_votes) = polls_of(db, user_id).await?;
        let answer = message_use_answers(&self.core, &self.identity, &[user_id]).await?;
        let answer = answer.get(&user_id).and_then(|answer| answer.said);
        Ok(serde_json::json!({
            "conversations": section(
                "SELECT jsonb_build_object('id', c.id, 'kind', c.kind, 'name', c.name, 'role', m.role, 'request_state', m.request_state,
                        'joined_at', m.joined_at, 'pinned', m.pinned_at IS NOT NULL, 'muted', m.muted, 'archived', m.archived_at IS NOT NULL, 'marked_unread', m.marked_unread,
                        'ai_left_out_at', m.ai_left_out_at, 'ai_question_put_off_at', m.ai_question_put_off_at)
                 FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
                 WHERE m.user_id = $1 ORDER BY m.joined_at, c.id"
            ).await?,
            "messages": section(
                "SELECT jsonb_build_object('id', id, 'conversation_id', conversation_id, 'kind', kind, 'text', text, 'stamp_id', stamp_id,
                        'attachments', attachments, 'location', location, 'mini_app_card', mini_app_card, 'link_url', link_url, 'forwarded', forwarded, 'as_group', as_group,
                        'sent_at', created_at, 'edited_at', edited_at)
                 FROM chat_live_messages WHERE sender_id = $1 AND deleted_at IS NULL ORDER BY id"
            ).await?,
            // What the user's messages said before they edited or unsent
            // them, while it is kept for reports.
            "removed_texts": section(
                "SELECT jsonb_build_object('message_id', r.message_id, 'text', r.text,
                        'reason', CASE r.reason WHEN 1 THEN 'edited' ELSE 'deleted' END, 'removed_at', r.removed_at)
                 FROM chat_removed_texts r JOIN chat_live_messages x ON x.id = r.message_id
                 WHERE x.sender_id = $1 ORDER BY r.removed_at, r.id"
            ).await?,
            "reactions": section(
                "SELECT jsonb_build_object('message_id', r.message_id, 'emoji', r.emoji, 'reacted_at', r.created_at)
                 FROM chat_reactions r JOIN chat_live_messages x ON x.id = r.message_id
                 WHERE r.user_id = $1 ORDER BY r.created_at, r.message_id"
            ).await?,
            "polls": polls,
            "poll_votes": poll_votes,
            "view_once_opened": section(
                "SELECT jsonb_build_object('message_id', r.message_id, 'conversation_id', r.conversation_id, 'opened_at', r.opened_at, 'screenshot_at', r.screenshot_at)
                 FROM chat_view_once_recipients r JOIN chat_live_messages x ON x.id = r.message_id
                 WHERE r.user_id = $1 AND r.opened_at IS NOT NULL ORDER BY r.opened_at, r.message_id"
            ).await?,
            "calls": section(
                "SELECT jsonb_build_object('call_id', k.id, 'conversation_id', k.conversation_id, 'video', k.video, 'started_by_me', k.started_by = $1,
                        'started_at', k.created_at, 'ended_at', k.ended_at, 'my_state', p.state, 'seconds_connected', p.seconds)
                 FROM chat_call_participants p JOIN chat_calls k ON k.id = p.call_id WHERE p.user_id = $1 ORDER BY k.id"
            ).await?,
            "pov_requests": section(
                "SELECT jsonb_build_object('id', id, 'conversation_id', conversation_id, 'requested_by_me', requester_id = $1,
                        'note', CASE WHEN EXISTS (SELECT 1 FROM chat_live_messages x WHERE x.id = request_message_id) THEN note ELSE '' END,
                        'state', state, 'requested_at', created_at, 'answered_at', answered_at, 'saved', saved_at IS NOT NULL)
                 FROM chat_pov_requests WHERE requester_id = $1 OR target_id = $1 ORDER BY id"
            ).await?,
            // Who the user is in the anonymous groups they joined or asked to join.
            "personas": section(
                "SELECT jsonb_build_object('conversation_id', conversation_id, 'name', name, 'emoji', emoji, 'color', color,
                        'silenced', silenced, 'silenced_until', silenced_until, 'last_post_at', last_post_at,
                        'created_at', created_at)
                 FROM chat_personas WHERE user_id = $1 ORDER BY created_at, conversation_id"
            ).await?,
            // Invites to groups the user made, and groups they asked to join.
            "group_invites": links::made_by(db, RoomKind::Group, user_id)
                .await?
                .iter()
                .map(|invite| invite.to_json("conversation_id"))
                .collect::<Vec<_>>(),
            "group_join_requests": section(
                "SELECT jsonb_build_object('conversation_id', conversation_id, 'message', message, 'requested_at', created_at)
                 FROM chat_join_requests WHERE user_id = $1 ORDER BY created_at, conversation_id"
            ).await?,
            // Groups they were asked into by name and have not answered.
            "group_invitations": section(
                "SELECT jsonb_build_object('conversation_id', i.conversation_id, 'name', c.name, 'invited_at', i.created_at)
                 FROM chat_group_invitations i JOIN chat_conversations c ON c.id = i.conversation_id
                 WHERE i.user_id = $1 ORDER BY i.created_at, i.conversation_id"
            ).await?,
            "groups_joined_by_invite": links::came_to(db, RoomKind::Group, user_id)
                .await?
                .into_iter()
                .map(|(conversation_id, at)| serde_json::json!({ "conversation_id": conversation_id, "joined_at": at }))
                .collect::<Vec<_>>(),
            // AI assistant settings; of own API keys only which exist (the
            // keys themselves never leave the server).
            // Whether an AI may read the user's messages, as it stands today;
            // below, what is stored of the answer (one that no longer counts included).
            "ai_message_use": { "answered": answer.is_some(), "allowed": answer == Some(true) },
            "ai_settings": section(
                "SELECT jsonb_build_object('provider', provider, 'off', off, 'allow_message_use', message_use_chosen AND allow_message_use,
                        'message_use_answered', message_use_chosen, 'message_use_wording', message_use_wording,
                        'message_use_answered_at', message_use_answered_at, 'bot_enabled', bot_enabled, 'updated_at', updated_at)
                 FROM chat_ai_user_settings WHERE user_id = $1"
            ).await?,
            // What Tokuly Bot may use for them, and who may receive what they ask it.
            "bot_agreements": section(
                "SELECT jsonb_build_object('provider', provider, 'recipient', name, 'own_key', own_key,
                        'wording', wording, 'agreed_at', agreed_at)
                 FROM chat_bot_agreements WHERE user_id = $1 ORDER BY agreed_at"
            ).await?,
            "bot_tools_allowed": section(
                "SELECT jsonb_build_object('tool', tool, 'allowed_at', created_at)
                 FROM chat_bot_tool_consents WHERE user_id = $1 ORDER BY tool"
            ).await?,
            // What Tokuly Bot remembers about them.
            "bot_memories": memory::exported(&self.core, user_id).await?,
            // What they and others in their conversations ask of the bot there, where they had a part in it.
            "bot_instructions": section(
                "SELECT jsonb_build_object('conversation_id', conversation_id, 'text', text, 'updated_at', updated_at)
                 FROM chat_bot_instructions WHERE author_ids @> ARRAY[$1] ORDER BY conversation_id"
            ).await?,
            // Which of the user's messages Tokuly Bot took up, its answer, and what it looked up for it.
            "bot_replies": section(
                "SELECT jsonb_build_object('message_id', r.message_id, 'reply_message_id', r.reply_message_id, 'at', r.created_at,
                        'looked_up', (SELECT jsonb_agg(one - 'shown') FROM jsonb_array_elements(r.looked_up) one))
                 FROM chat_bot_replies r JOIN chat_live_messages x ON x.id = r.message_id WHERE x.sender_id = $1 ORDER BY r.message_id"
            ).await?,
            "ai_own_keys": section(
                "SELECT jsonb_build_object('provider', provider, 'last4', last4, 'set_at', created_at)
                 FROM chat_ai_user_keys WHERE user_id = $1 ORDER BY provider"
            ).await?,
        }))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn versions(texts: &[&str]) -> Vec<String> {
        texts.iter().map(|text| text.to_string()).collect()
    }

    #[test]
    fn report_titles_name_every_distinct_version() {
        assert_eq!(report_title(&versions(&["やっほー"]), false), "やっほー");
        assert_eq!(
            report_title(&versions(&["おはよう", "ばか！", "なんでもない"]), false),
            "[3版] おはよう → ばか！ → なんでもない"
        );
        assert_eq!(report_title(&versions(&["同じ", "同じ"]), false), "同じ");
        let long = "あ".repeat(200);
        assert!(report_title(&versions(&[&long, "短い"]), false).contains(&long), "a report has all of it");
        assert!(report_title(&versions(&["一", "二", "最後"]), true).contains("記録なし"));
    }
}
