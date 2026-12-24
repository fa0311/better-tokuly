//! What the members of a chat asked of the AI account there, kept with the case about a message of
//! the chat: the account may have said what it said because of it. From the latest report that
//! carried it, for as long as the case keeps what was reported.
use sqlx::PgConnection;
use tokuly_core::{prelude::*, subject::ChatInstructions, text::shorten};
use tokuly_proto::admin::CaseChatInstructions;

use crate::Admin;

/// Bounded here because the payload comes from another domain whose own limit may change.
const MAX_CHARS: usize = 4000;

/// Keeps them with a case. Those of an account erased since the report are not kept.
pub(crate) async fn keep(conn: &mut PgConnection, case_id: Uuid, instructions: &ChatInstructions) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO moderation_case_chat_instructions (case_id, text, author_ids, changed_by, changed_at)
         SELECT $1, $2, $3, $4, $5
         WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = ANY($3) AND deleted_at IS NOT NULL)
         ON CONFLICT (case_id) DO UPDATE SET text = EXCLUDED.text, author_ids = EXCLUDED.author_ids,
             changed_by = EXCLUDED.changed_by, changed_at = EXCLUDED.changed_at",
    )
    .bind(case_id)
    .bind(shorten(instructions.text.trim(), MAX_CHARS))
    .bind(&instructions.author_ids)
    .bind(instructions.changed_by)
    .bind(instructions.changed_at)
    .execute(conn)
    .await?;
    Ok(())
}

/// An account is erased: what it had a part in goes, and so does what is kept with a case about its
/// content. Before the cases let go of their owner.
pub(crate) async fn forget_user(conn: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM moderation_case_chat_instructions i
         WHERE i.author_ids @> ARRAY[$1]
            OR i.case_id IN (SELECT id FROM moderation_cases WHERE subject_owner_id = $1)",
    )
    .bind(user_id)
    .execute(&mut *conn)
    .await?;
    sqlx::query("UPDATE moderation_case_chat_instructions SET changed_by = NULL WHERE changed_by = $1")
        .bind(user_id)
        .execute(conn)
        .await?;
    Ok(())
}

impl Admin {
    /// Those kept with a case, for `staff_id`; never for somebody who wrote them, who would learn from it
    /// that a member of the chat reported a message.
    pub(crate) async fn case_chat_instructions(
        &self,
        staff_id: Uuid,
        case_id: Uuid,
    ) -> AppResult<Option<CaseChatInstructions>> {
        let kept: Option<(String, Option<Uuid>, Time)> = sqlx::query_as(
            "SELECT text, changed_by, changed_at FROM moderation_case_chat_instructions
             WHERE case_id = $1 AND NOT author_ids @> ARRAY[$2]",
        )
        .bind(case_id)
        .bind(staff_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some((text, changed_by, changed_at)) = kept else { return Ok(None) };
        let changed_by = match changed_by {
            Some(id) => Some(tokuly_identity::summary(&self.core, id).await?),
            None => None,
        };
        Ok(Some(CaseChatInstructions {
            text,
            changed_by: changed_by.into(),
            changed_at: ts(changed_at),
            ..Default::default()
        }))
    }
}
