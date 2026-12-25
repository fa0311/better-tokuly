//! Listed notes as plain data, for publishing outside the app (the
//! federation domain, through a bridge in the server).
//!
//! What comes out is exactly what someone who is not signed in may see:
//! the same [`sees_note`] condition for an anonymous [`Viewer`], so public
//! notes of authors who are not locked, suspended or deleted. Nothing here
//! decides visibility on its own.
use std::collections::HashMap;

use tokuly_core::prelude::*;
use tokuly_media::assets;
use tokuly_proto::{
    media::Attachment,
    notes::{AttachmentDetails, RichText, text_inline::Inline},
};

use crate::{
    Notes, markup,
    model::{NOTE_COLUMNS, NoteRow},
    visibility::{PUBLIC, Viewer, sees_note},
};

/// A note everyone may see, with what another server needs to show it.
#[derive(Debug, Clone, PartialEq)]
pub struct ListedNote {
    pub id: Uuid,
    pub author_id: Uuid,
    /// The text as a tree, each mention with the account it names.
    pub body: RichText,
    /// The content warning's line, when the note is folded behind one.
    pub content_warning: Option<String>,
    /// `ja`, `en`, or empty when it cannot be told.
    pub language: String,
    /// The note it answers, when that note is listed too.
    pub reply_to_id: Option<Uuid>,
    /// Its pictures and videos as they are now, with their descriptions.
    pub media: Vec<(Attachment, AttachmentDetails)>,
    /// It has more than this says: a poll, a stamp, a quote or a place.
    pub has_more: bool,
    pub created_at: Time,
    pub edited_at: Option<Time>,
}

impl ListedNote {
    fn from_row(row: NoteRow, reply_listed: bool, has_poll: bool, attachments: Vec<Attachment>) -> Self {
        let mentions = row.mentions();
        let mut body = row.body();
        markup::for_each_inline(&mut body, &mut |node| {
            if let Some(Inline::Mention(mention)) = &mut node.inline {
                mention.user_id = mentions
                    .iter()
                    .find(|known| known.handle == mention.handle)
                    .map(|known| known.user_id.clone())
                    .unwrap_or_default();
            }
        });
        let mut details: HashMap<String, AttachmentDetails> =
            row.attachment_details().into_iter().map(|details| (details.asset_id.clone(), details)).collect();
        let media = attachments
            .into_iter()
            .map(|attachment| {
                let details = details.remove(&attachment.asset_id).unwrap_or_default();
                (attachment, details)
            })
            .collect();
        Self {
            id: row.id,
            author_id: row.author_id,
            content_warning: row.content_warning.then(|| row.content_warning_text.clone()),
            body,
            media,
            language: row.language,
            reply_to_id: row.reply_to_id.filter(|_| reply_listed),
            has_more: has_poll || row.stamp_id.is_some() || row.quote_of_id.is_some() || row.place_name.is_some(),
            created_at: row.created_at,
            edited_at: row.edited_at,
        }
    }
}

impl Notes {
    /// The note, if everyone may see it now.
    pub async fn listed_note(&self, note_id: Uuid) -> AppResult<Option<ListedNote>> {
        let viewer = Viewer::anonymous();
        let Some(row) = self.find_note(&viewer, note_id).await? else { return Ok(None) };
        Ok(self.listed(&viewer, vec![row]).await?.pop())
    }

    /// The rows `viewer` (anyone) sees, as they are listed.
    async fn listed(&self, viewer: &Viewer, rows: Vec<NoteRow>) -> AppResult<Vec<ListedNote>> {
        let parents: Vec<Uuid> = rows.iter().filter_map(|row| row.reply_to_id).collect();
        let listed_parents = self.visible_notes(viewer, &parents).await?;
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        let with_poll: Vec<Uuid> = sqlx::query_scalar("SELECT note_id FROM note_polls WHERE note_id = ANY($1)")
            .bind(&ids)
            .fetch_all(&self.core.db)
            .await?;
        let mut attachments: Vec<Vec<Attachment>> = rows.iter().map(NoteRow::attachments).collect();
        assets::refresh_attachments(&self.core, attachments.iter_mut().flatten()).await?;
        Ok(rows
            .into_iter()
            .zip(attachments)
            .map(|(row, attachments)| {
                let reply_listed = row.reply_to_id.is_some_and(|parent| listed_parents.contains_key(&parent));
                let has_poll = with_poll.contains(&row.id);
                ListedNote::from_row(row, reply_listed, has_poll, attachments)
            })
            .collect())
    }

    /// The author of a note everyone could see but for its author's suspension: public,
    /// not for adults only, of an account that is not locked. While that lasts the note
    /// is hidden, and after it until this domain has listed the account's notes again.
    /// `None` for a note hidden for any other reason too, or shown.
    pub async fn hidden_by_suspension(&self, note_id: Uuid) -> AppResult<Option<Uuid>> {
        let author: Option<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT n.author_id FROM notes n JOIN users u ON u.id = n.author_id
             WHERE n.id = $1 AND n.visibility = {PUBLIC} AND NOT n.adults_only
               AND u.deleted_at IS NULL AND (u.banned_at IS NOT NULL OR NOT n.listed)"
        )))
        .bind(note_id)
        .fetch_optional(&self.core.db)
        .await?;
        match author {
            Some(author) if !self.is_locked_now(author).await? => Ok(Some(author)),
            _ => Ok(None),
        }
    }

    /// The author's notes everyone may see, newest first: up to `limit`
    /// older than the note `before` (from the newest when `None`).
    pub async fn listed_notes_by(
        &self,
        author_id: Uuid,
        before: Option<Uuid>,
        limit: i64,
    ) -> AppResult<Vec<ListedNote>> {
        let viewer = Viewer::anonymous();
        let sql = format!(
            "SELECT {NOTE_COLUMNS} FROM notes n
             WHERE n.author_id = $7 AND ($8::uuid IS NULL OR n.id < $8) AND {visible}
             ORDER BY n.id DESC LIMIT $9",
            visible = sees_note("n"),
        );
        let mut rows: Vec<NoteRow> = viewer
            .query_as(sql)
            .bind(author_id)
            .bind(before)
            .bind(limit.clamp(1, 100))
            .fetch_all(&self.core.db)
            .await?;
        viewer.drop_newly_locked(&self.core, &mut rows, |row| row).await?;
        self.listed(&viewer, rows).await
    }

    /// How many notes of the author everyone may see.
    pub async fn listed_note_count(&self, author_id: Uuid) -> AppResult<i64> {
        // A lock this domain's copy has not heard of yet applies at once (see `visibility`).
        if self.is_locked_now(author_id).await? {
            return Ok(0);
        }
        let viewer = Viewer::anonymous();
        let sql = format!("SELECT count(*) FROM notes n WHERE n.author_id = $7 AND {}", sees_note("n"));
        Ok(viewer.query_scalar(sql).bind(author_id).fetch_one(&self.core.db).await?)
    }
}
