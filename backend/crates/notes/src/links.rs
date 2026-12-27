//! The card of a note's first link: looked up after the note is posted, by the
//! code every text shares (`tokuly_media::text_links`). This is what notes add:
//! which rows have one, and the push that brings it to whoever has the note open.
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{JobKind, Kind, ServeOptions},
    prelude::*,
    text_tables::TextTable,
};
use tokuly_media::{
    Looks,
    text_links::{self, Link},
};
use tokuly_proto::notes::NoteLinkPreview;

use crate::{Notes, Push, model::note_topic};

pub(crate) const TABLE: &str = "notes";

/// The kind of the releases before `media.text_link`. Migration 0731 turned the jobs that waited into that one; what such
/// a release was doing then, or queued until it was swapped, is still on file under this name, and a later look is
/// known by its job alone. `docs/agents/release.md` says when this goes.
struct LookUpBefore;

impl Kind for LookUpBefore {
    type Payload = LookUpBeforeJob;
    const KIND: JobKind = JobKind::worker("notes.link_preview");
}

#[derive(Serialize, Deserialize)]
struct LookUpBeforeJob {
    note_id: Uuid,
    #[serde(flatten)]
    before: Looks,
}

impl Notes {
    /// Declares how the lookups are done that the release before queued.
    pub(crate) fn register_lookups_before(&self) {
        let core = self.core.clone();
        // Again after success: the note has one waiting job.
        self.core.jobs.serve(LookUpBefore, ServeOptions::default(), move |job: LookUpBeforeJob| {
            let core = core.clone();
            async move { text_links::take_over(&core, TABLE, job.note_id, job.before).await }
        });
    }

    pub(crate) fn register_texts(&self) {
        let notes = self.clone();
        self.core.text_tables.register(TextTable {
            table: TABLE,
            key: "id",
            rows: TABLE,
            text: "text",
            author: "author_id",
            live: "true",
            walked: false,
            changed: Some(Arc::new(move |id| {
                let notes = notes.clone();
                Box::pin(async move { notes.link_looked_up(id).await })
            })),
        });
    }

    async fn link_looked_up(&self, note_id: Uuid) -> AppResult<()> {
        let note: Option<(Uuid, bool)> = sqlx::query_as("SELECT author_id, listed FROM notes WHERE id = $1")
            .bind(note_id)
            .fetch_optional(&self.core.db)
            .await?;
        let Some((author_id, listed)) = note else { return Ok(()) };
        let link: Link = sqlx::query_as("SELECT link_url, link_preview, link_checked_at FROM notes WHERE id = $1")
            .bind(note_id)
            .fetch_one(&self.core.db)
            .await?;
        let shown = link.shown(&self.core);
        let event = || {
            Push::LinkPreviewResolved(Box::new(NoteLinkPreview {
                note_id: note_id.to_string(),
                link_preview: shown.clone().into(),
                ..Default::default()
            }))
        };
        // Only the preview of a note everyone may see goes to the topic: the guard admits
        // more than the note's audience for a moment after the audience
        // narrows (the gateways ask every follower again within their
        // re-check budget), and a preview is content. The author gets it
        // either way.
        self.push_user(author_id, event()).await;
        if listed {
            self.push_topic(&note_topic(note_id), event()).await;
        }
        Ok(())
    }
}
