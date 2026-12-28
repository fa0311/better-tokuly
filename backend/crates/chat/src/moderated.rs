//! What site moderation asks about an anonymous group: who wrote a message, and
//! who must not be told.
//!
//! A message there has no owner for the generic domains ([`crate::subjects`]).
//! A case about it asks here, through the server's `HiddenOwners` bridge, and
//! is handled as one about an anonymous post in a community: a moderator who
//! is, was or asked to be in the group is not shown the account.
//!
//! A case outlives what it is about: a message disappears, a group everybody
//! left is deleted. So what a case needs is written down (`chat_moderated`):
//! for a message in the transaction that files the report, and before it is
//! taken down; for an upload, and for a stamp somebody made themselves, when
//! it is sent, since screening looks later and a message can be unsent before
//! that. What no case was asked about goes with the upload or the stamp.
//!
//! A message and a persona outlive the account behind them. An account that is
//! erased is not written down (`existing_account`), and is taken out ([`erase`]).
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{prelude::*, subject::Authorship};
use tokuly_proto::common::SubjectType;

use crate::{Chat, model::kind};

const MESSAGE: SubjectType = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
const UPLOAD: SubjectType = SubjectType::SUBJECT_TYPE_UPLOAD;
const STAMP: SubjectType = SubjectType::SUBJECT_TYPE_STAMP;

/// Stamps looked at per statement of [`Chat::forget_gone_stamps`].
const FORGET_BATCH: i64 = 500;

/// Writes down whose a message of an anonymous group is. Nothing for any other
/// message, or a second time.
pub(crate) async fn keep_message(conn: &mut PgConnection, message_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, author_id, there)
         SELECT $1, x.id, x.conversation_id, existing_account(x.sender_id),
                existing_accounts(ARRAY(SELECT p.user_id FROM chat_personas p WHERE p.conversation_id = x.conversation_id))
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
        "UPDATE chat_moderated SET there = existing_accounts(ARRAY(SELECT user_id FROM chat_personas WHERE conversation_id = $1))
         WHERE conversation_id = $1",
    )
    .bind(conversation_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// An anonymous group shows these uploads: in a message, or as its picture.
pub(crate) async fn keep_uploads(conn: &mut PgConnection, conversation_id: Uuid, uploads: &[Uuid]) -> AppResult<()> {
    keep_shown(conn, conversation_id, UPLOAD, uploads).await
}

/// `sender` sends a stamp in an anonymous group. One of their own making leads
/// to them, and so does its picture.
pub(crate) async fn keep_stamp(
    conn: &mut PgConnection,
    conversation_id: Uuid,
    sender: Uuid,
    stamp_id: Uuid,
) -> AppResult<()> {
    let Some(picture) = tokuly_stamp::personal::made_of(&mut *conn, sender, stamp_id).await? else { return Ok(()) };
    keep_shown(&mut *conn, conversation_id, STAMP, &[stamp_id]).await?;
    keep_uploads(conn, conversation_id, picture.as_slice()).await
}

/// Who has been in the group is not written down yet: its personas say so for
/// as long as it exists ([`keep_members`]).
async fn keep_shown(
    conn: &mut PgConnection,
    conversation_id: Uuid,
    subject_type: SubjectType,
    subject_ids: &[Uuid],
) -> AppResult<()> {
    if subject_ids.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, there)
         SELECT $1, subject_id, $3, '{}' FROM unnest($2::uuid[]) AS subject_id
         ON CONFLICT DO NOTHING",
    )
    .bind(subject_type as i32)
    .bind(subject_ids)
    .bind(conversation_id)
    .execute(conn)
    .await?;
    Ok(())
}

/// These uploads are gone, and no case can be opened about them any more.
pub(crate) async fn forget_upload(core: &Core, asset_id: Uuid) -> AppResult<()> {
    forget(core, UPLOAD, &[asset_id]).await
}

async fn forget(core: &Core, subject_type: SubjectType, subject_ids: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM chat_moderated k WHERE subject_type = $1 AND subject_id = ANY($2)
         AND NOT EXISTS (SELECT 1 FROM chat_moderated_asked a
                         WHERE a.subject_type = k.subject_type AND a.subject_id = k.subject_id)",
    )
    .bind(subject_type as i32)
    .bind(subject_ids)
    .execute(&core.db)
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
    /// Site moderation only: a message of an anonymous group hides its author,
    /// who is whoever wrote it. Nothing is known here of every other message,
    /// whose resolver names its sender.
    pub async fn authorship_for_moderation(&self, message_id: Uuid) -> AppResult<Authorship> {
        // What was written down for its cases stands for a message that is gone.
        let author: Option<Option<Uuid>> = sqlx::query_scalar(
            "SELECT author_id FROM (
                 SELECT author_id, 0 AS turn FROM chat_moderated WHERE subject_type = $1 AND subject_id = $2
                 UNION ALL
                 SELECT x.sender_id, 1 FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
                 WHERE x.id = $2 AND c.kind = $3) known
             ORDER BY turn LIMIT 1",
        )
        .bind(MESSAGE as i32)
        .bind(message_id)
        .bind(kind::ANONYMOUS)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(author.map_or_else(Authorship::default, Authorship::hidden))
    }

    /// Site moderation only: whether `user_id` is, was or asked to be in the
    /// anonymous group of a message, and so must not be told who wrote it.
    /// Also `true` where nothing is known of the message any more.
    pub async fn is_party_for_moderation(
        &self,
        conn: &mut PgConnection,
        message_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT COALESCE(bool_or($3 = ANY(k.there) OR EXISTS (
                        SELECT 1 FROM chat_personas p WHERE p.conversation_id = k.conversation_id AND p.user_id = $3)), true)
             FROM (SELECT conversation_id, there FROM chat_moderated WHERE subject_type = $1 AND subject_id = $2
                   UNION ALL SELECT conversation_id, '{}' FROM chat_messages WHERE id = $2) k",
        )
        .bind(MESSAGE as i32)
        .bind(message_id)
        .bind(user_id)
        .fetch_one(conn)
        .await?)
    }

    /// Site moderation only: a case is opened about this upload, or about this
    /// stamp somebody made themselves. Where it was and will be shown stays known
    /// for the case.
    pub async fn asked_for_moderation(&self, subject_type: SubjectType, subject_id: Uuid) -> AppResult<()> {
        sqlx::query(
            "INSERT INTO chat_moderated_asked (subject_type, subject_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        )
        .bind(subject_type as i32)
        .bind(subject_id)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// [`Self::is_party_for_moderation`] for an upload, or for a stamp somebody
    /// made themselves: whether an anonymous group where it was sent knows
    /// `user_id`.
    pub async fn is_party_to_shown(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (
                 SELECT 1 FROM chat_moderated k
                 WHERE k.subject_type = $1 AND k.subject_id = $2
                   AND ($3 = ANY(k.there) OR EXISTS (
                        SELECT 1 FROM chat_personas p WHERE p.conversation_id = k.conversation_id AND p.user_id = $3)))",
        )
        .bind(subject_type as i32)
        .bind(subject_id)
        .bind(user_id)
        .fetch_one(conn)
        .await?)
    }

    /// Site moderation only: whether an anonymous group was shown this upload, or
    /// this stamp somebody made themselves, also when it is gone.
    pub async fn was_shown_unnamed(&self, subject_type: SubjectType, subject_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM chat_moderated WHERE subject_type = $1 AND subject_id = $2)",
        )
        .bind(subject_type as i32)
        .bind(subject_id)
        .fetch_one(&self.core.db)
        .await?)
    }

    /// Housekeeping: forgets the stamps that are gone and that no case was asked
    /// about. Returns how many.
    pub async fn forget_gone_stamps(&self) -> AppResult<u64> {
        let (mut after, mut forgotten) = (Uuid::nil(), 0);
        loop {
            let stamps: Vec<Uuid> = sqlx::query_scalar(
                "SELECT DISTINCT subject_id FROM chat_moderated k
                 WHERE subject_type = $1 AND subject_id > $2
                   AND NOT EXISTS (SELECT 1 FROM chat_moderated_asked a
                                   WHERE a.subject_type = k.subject_type AND a.subject_id = k.subject_id)
                 ORDER BY subject_id LIMIT $3",
            )
            .bind(STAMP as i32)
            .bind(after)
            .bind(FORGET_BATCH)
            .fetch_all(&self.core.db)
            .await?;
            let Some(last) = stamps.last() else { return Ok(forgotten) };
            after = *last;
            let gone = tokuly_stamp::personal::gone(&self.core, &stamps).await?;
            forget(&self.core, STAMP, &gone).await?;
            forgotten += gone.len() as u64;
        }
    }
}
