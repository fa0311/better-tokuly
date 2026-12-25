//! What site moderation asks about an anonymous group: who wrote a message, and
//! who must not be told.
//!
//! A message there has no owner for the generic domains ([`crate::subjects`]).
//! A case about it asks here, through the server's `HiddenOwners` bridge, and
//! is handled as one about an anonymous post in a community: a moderator who
//! is, was or asked to be in the group is not shown the account.
//!
//! A case outlives what it is about: a message disappears, a group everybody
//! left is deleted. So what a case needs is written down (`chat_moderated`) in
//! the transaction that files the report, and before a message is taken down;
//! for an upload that screening asks about, when its case is opened.
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::common::SubjectType;

use crate::{Chat, model::kind};

const MESSAGE: SubjectType = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
const UPLOAD: SubjectType = SubjectType::SUBJECT_TYPE_UPLOAD;

/// The anonymous groups (`$2`, their kind) that show an upload (`$1`): in a
/// message, or as their picture.
const SHOWN_IN: &str = "SELECT c.id FROM chat_conversations c WHERE c.kind = $2 AND c.icon_asset_id = $1
     UNION SELECT c.id FROM chat_message_assets a JOIN chat_conversations c ON c.id = a.conversation_id
           WHERE a.asset_id = $1 AND c.kind = $2";

/// Writes down whose a message of an anonymous group is. Nothing for any other
/// message, or a second time.
pub(crate) async fn keep_message(conn: &mut PgConnection, message_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, author_id, there)
         SELECT $1, x.id, x.conversation_id, x.sender_id,
                ARRAY(SELECT p.user_id FROM chat_personas p WHERE p.conversation_id = x.conversation_id)
         FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
         WHERE x.id = $2 AND c.kind = $3
         ON CONFLICT DO NOTHING",
    )
    .bind(MESSAGE as i32)
    .bind(message_id)
    .bind(kind::ANONYMOUS)
    .execute(conn)
    .await?;
    Ok(())
}

/// Before a group is deleted: who has been there, for the cases about it.
pub(crate) async fn keep_members(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE chat_moderated SET there = ARRAY(SELECT user_id FROM chat_personas WHERE conversation_id = $1)
         WHERE conversation_id = $1",
    )
    .bind(conversation_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// An erased account is nobody's author and nobody's fellow member.
pub(crate) async fn erase(core: &Core, account: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE chat_moderated SET there = array_remove(there, $1), author_id = NULLIF(author_id, $1)
         WHERE author_id = $1 OR $1 = ANY(there)",
    )
    .bind(account)
    .execute(&core.db)
    .await?;
    Ok(())
}

impl Chat {
    /// Site moderation only: who wrote a message of an anonymous group. `None`
    /// for every other message, whose resolver names its sender.
    pub async fn author_for_moderation(&self, message_id: Uuid) -> AppResult<Option<Uuid>> {
        let known: Option<Option<Uuid>> =
            sqlx::query_scalar("SELECT author_id FROM chat_moderated WHERE subject_type = $1 AND subject_id = $2")
                .bind(MESSAGE as i32)
                .bind(message_id)
                .fetch_optional(&self.core.db)
                .await?;
        if let Some(author) = known {
            return Ok(author);
        }
        let author: Option<Option<Uuid>> = sqlx::query_scalar(
            "SELECT x.sender_id FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
             WHERE x.id = $1 AND c.kind = $2",
        )
        .bind(message_id)
        .bind(kind::ANONYMOUS)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(author.flatten())
    }

    /// Site moderation only: whether `user_id` is, was or asked to be in the
    /// anonymous group of a message, and so must not be told who wrote it.
    /// Also `true` where nothing is known of the message any more.
    pub async fn is_party_for_moderation(&self, message_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT COALESCE(bool_or($3 = ANY(k.there) OR EXISTS (
                        SELECT 1 FROM chat_personas p WHERE p.conversation_id = k.conversation_id AND p.user_id = $3)), true)
             FROM (SELECT conversation_id, there FROM chat_moderated WHERE subject_type = $1 AND subject_id = $2
                   UNION ALL SELECT conversation_id, '{}' FROM chat_messages WHERE id = $2) k",
        )
        .bind(MESSAGE as i32)
        .bind(message_id)
        .bind(user_id)
        .fetch_one(&self.core.db)
        .await?)
    }

    /// Writes down which anonymous groups show an upload a case is opened
    /// about.
    pub async fn keep_upload_for_moderation(&self, asset_id: Uuid) -> AppResult<()> {
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, there)
             SELECT $3, $1, shown.id, ARRAY(SELECT p.user_id FROM chat_personas p WHERE p.conversation_id = shown.id)
             FROM ({SHOWN_IN}) shown
             ON CONFLICT DO NOTHING"
        )))
        .bind(asset_id)
        .bind(kind::ANONYMOUS)
        .bind(UPLOAD as i32)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// [`Self::is_party_for_moderation`] for an upload: whether an anonymous
    /// group that shows it, or did when its case was opened, knows `user_id`.
    pub async fn is_party_to_upload(&self, asset_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT EXISTS (SELECT 1 FROM chat_moderated WHERE subject_type = $3 AND subject_id = $1 AND $4 = ANY(there))
                 OR EXISTS (SELECT 1 FROM chat_personas p WHERE p.user_id = $4 AND p.conversation_id IN (
                        SELECT conversation_id FROM chat_moderated WHERE subject_type = $3 AND subject_id = $1
                        UNION {SHOWN_IN}))"
        )))
        .bind(asset_id)
        .bind(kind::ANONYMOUS)
        .bind(UPLOAD as i32)
        .bind(user_id)
        .fetch_one(&self.core.db)
        .await?)
    }
}
