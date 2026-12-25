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
//! for an upload that screening asks about, and for a stamp somebody made
//! themselves, when the case is opened, or before the message with such an
//! upload goes.
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::common::SubjectType;

use crate::{Chat, model::kind};

const MESSAGE: SubjectType = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
const UPLOAD: SubjectType = SubjectType::SUBJECT_TYPE_UPLOAD;

const STAMP: SubjectType = SubjectType::SUBJECT_TYPE_STAMP;

/// The anonymous groups (`$2`, their kind) that show an upload (`$1`): in a
/// message, or as their picture.
const UPLOAD_SHOWN_IN: &str = "SELECT c.id FROM chat_conversations c WHERE c.kind = $2 AND c.icon_asset_id = $1
     UNION SELECT c.id FROM chat_message_assets a JOIN chat_conversations c ON c.id = a.conversation_id
           WHERE a.asset_id = $1 AND c.kind = $2";

/// The anonymous groups (`$2`) where the owner (`$3`) of a stamp they made
/// themselves (`$1`) sent it.
const STAMP_SENT_IN: &str = "SELECT c.id FROM chat_personas p JOIN chat_conversations c ON c.id = p.conversation_id
     WHERE p.user_id = $3 AND c.kind = $2 AND EXISTS (
           SELECT 1 FROM chat_messages x WHERE x.conversation_id = c.id AND x.sender_id = $3 AND x.stamp_id = $1)";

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

/// Before messages lose their uploads: which anonymous group showed one that
/// screening has asked a case about. The case itself is opened a moment later,
/// and could not tell any more.
pub(crate) async fn keep_uploads_asked_about(conn: &mut PgConnection, message_ids: &[Uuid]) -> AppResult<()> {
    let uploads: Vec<Uuid> = sqlx::query_scalar(
        "SELECT DISTINCT a.asset_id FROM chat_message_assets a JOIN chat_conversations c ON c.id = a.conversation_id
         WHERE a.message_id = ANY($1) AND c.kind = $2",
    )
    .bind(message_ids)
    .bind(kind::ANONYMOUS)
    .fetch_all(&mut *conn)
    .await?;
    if uploads.is_empty() {
        return Ok(());
    }
    for upload in tokuly_media::screening::asked_about(&mut *conn, &uploads).await? {
        keep_shown(&mut *conn, UPLOAD, upload, None).await?;
    }
    Ok(())
}

/// Writes down which anonymous groups show an upload, or a stamp of `owner`'s
/// own making.
async fn keep_shown(
    conn: &mut PgConnection,
    subject_type: SubjectType,
    subject_id: Uuid,
    owner: Option<Uuid>,
) -> AppResult<()> {
    let shown_in = shown_in(subject_type);
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, there)
         SELECT $4, $1, shown.id, ARRAY(SELECT p.user_id FROM chat_personas p WHERE p.conversation_id = shown.id)
         FROM ({shown_in}) shown
         ON CONFLICT DO NOTHING"
    )))
    .bind(subject_id)
    .bind(kind::ANONYMOUS)
    .bind(owner)
    .bind(subject_type as i32)
    .execute(conn)
    .await?;
    Ok(())
}

fn shown_in(subject_type: SubjectType) -> &'static str {
    if subject_type == STAMP { STAMP_SENT_IN } else { UPLOAD_SHOWN_IN }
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

    /// Site moderation only, as a case is opened: which anonymous groups show
    /// this upload.
    pub async fn keep_upload_for_moderation(&self, asset_id: Uuid) -> AppResult<()> {
        keep_shown(&mut *self.core.db.acquire().await?, UPLOAD, asset_id, None).await
    }

    /// The same for a stamp of `owner`'s own making: where they sent it.
    pub async fn keep_stamp_for_moderation(&self, stamp_id: Uuid, owner: Uuid) -> AppResult<()> {
        keep_shown(&mut *self.core.db.acquire().await?, STAMP, stamp_id, Some(owner)).await
    }

    /// [`Self::is_party_for_moderation`] for an upload: whether an anonymous
    /// group that shows it, or did when its case was opened, knows `user_id`.
    pub async fn is_party_to_upload(&self, asset_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        self.is_party_to_shown(UPLOAD, asset_id, None, user_id).await
    }

    /// The same for a stamp of `owner`'s own making (`None`: it is gone).
    pub async fn is_party_to_stamp(&self, stamp_id: Uuid, owner: Option<Uuid>, user_id: Uuid) -> AppResult<bool> {
        self.is_party_to_shown(STAMP, stamp_id, owner, user_id).await
    }

    async fn is_party_to_shown(
        &self,
        subject_type: SubjectType,
        subject_id: Uuid,
        owner: Option<Uuid>,
        user_id: Uuid,
    ) -> AppResult<bool> {
        let shown_in = shown_in(subject_type);
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT EXISTS (SELECT 1 FROM chat_moderated WHERE subject_type = $4 AND subject_id = $1 AND $5 = ANY(there))
                 OR EXISTS (SELECT 1 FROM chat_personas me WHERE me.user_id = $5 AND me.conversation_id IN (
                        SELECT conversation_id FROM chat_moderated WHERE subject_type = $4 AND subject_id = $1
                        UNION {shown_in}))"
        )))
        .bind(subject_id)
        .bind(kind::ANONYMOUS)
        .bind(owner)
        .bind(subject_type as i32)
        .bind(user_id)
        .fetch_one(&self.core.db)
        .await?)
    }
}
