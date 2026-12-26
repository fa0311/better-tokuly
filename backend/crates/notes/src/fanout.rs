//! Post notifications: followers who set their notification level for an
//! account to every post (tokuly.social.v1 follow prefs) hear of its new
//! notes — those they may see — through the `notes.post_notify` job.
use tokuly_core::{
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::common::{SubjectType, UserSummary};
use tokuly_social::graph;

use crate::{
    Notes,
    authors::Telling,
    copy,
    model::{NOTE_COLUMNS, NoteRow, TITLE_CHARS, note_path},
};

/// Recipients told per transaction.
const FANOUT_PAGE: usize = 100;

impl Notes {
    /// Tells the followers who asked for it about a new note (the
    /// `notes.post_notify` job), a page per transaction. Who was told is
    /// written down with the telling (`note_recipients`), so another run, even
    /// one at the same time, goes on where this one stopped. Returns how many
    /// were told.
    pub async fn notify_post(&self, note_id: Uuid) -> AppResult<usize> {
        let (mut told, mut after) = (0, None);
        loop {
            let (new, last) = self.notify_post_page(note_id, after, FANOUT_PAGE).await?;
            told += new;
            if last.is_none() {
                return Ok(told);
            }
            after = last;
        }
    }

    /// Tells the next `size` of them after `after`. The note and who may hear of
    /// it are read for every page: it may have been deleted or shown to fewer
    /// since the last one, and people leave. Returns how many were told and
    /// where the next page begins, `None` after the last.
    pub async fn notify_post_page(
        &self,
        note_id: Uuid,
        after: Option<Uuid>,
        size: usize,
    ) -> AppResult<(usize, Option<Uuid>)> {
        let core = &self.core;
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = $1");
        let Some(note): Option<NoteRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_id).fetch_optional(&core.db).await?
        else {
            return Ok((0, None));
        };
        // One order for all, so two runs wait for each other, never in a circle.
        let mut page = graph::post_notification_recipients(core, note.author_id).await?;
        page.retain(|follower| after.is_none_or(|after| *follower > after));
        page.sort_unstable();
        page.truncate(size);
        let Some(last) = page.last().copied() else { return Ok((0, None)) };
        let author = tokuly_identity::summary(core, note.author_id).await?;
        let Some(Telling { mut tx, note, reached }) = self.begin_telling(note.id, note.author_id, &page).await? else {
            return Ok((0, None));
        };
        if reached.is_empty() {
            return Ok((0, Some(last)));
        }
        // People already told about the note (mentioned, answered) are not told twice.
        let new: Vec<Uuid> = sqlx::query_scalar(
            "INSERT INTO note_recipients (note_id, user_id) SELECT $1, * FROM unnest($2::uuid[])
             ON CONFLICT DO NOTHING RETURNING user_id",
        )
        .bind(note.id)
        .bind(&reached)
        .fetch_all(&mut *tx)
        .await?;
        for reader in &new {
            outbound::notify(&mut *tx, &new_post(&author, *reader, &note)).await?;
        }
        tx.commit().await?;
        Ok((new.len(), Some(last)))
    }
}

/// `notes.post`: someone the recipient follows posted a note.
fn new_post(author: &UserSummary, recipient: Uuid, note: &NoteRow) -> NotificationRequest {
    let name = copy::display_name(author);
    let mut request = NotificationRequest::new(
        recipient,
        "notes.post",
        Localized::new(format!("{name}さんがノートしたよ！"), format!("{name} posted a note")),
        note.line(TITLE_CHARS),
        note_path(note.id),
    )
    .actor(note.author_id)
    .subject(SubjectType::SUBJECT_TYPE_NOTE, note.id)
    .collapse(format!("notes.post:{}", note.id))
    .data(serde_json::json!({ "note_id": note.id }));
    if let Some(avatar) = author.avatar.as_option().filter(|avatar| !avatar.url.is_empty()) {
        request = request.image(avatar.url.clone());
    }
    request
}
