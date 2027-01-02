//! What people do with a note they can see: like it, renote it, and be
//! counted as having viewed it.
use std::time::Duration;

use tokuly_core::{analytics::AnalyticsEvent, events, outbound, prelude::*};
use tokuly_proto::{
    common::{PageInfo, UserSummary},
    notes::NoteCounters,
};
use tokuly_social::InteractionKind;

use crate::{
    Notes, authors, copy,
    events::{NOTE_VIEWED, NoteViewed},
    hydrate::may_renote,
    model::{NOTE_COLUMNS, NoteRow},
    note_counts::{self, Moved},
    visibility::{Viewer, not_hidden, sees_note},
};

/// Likes and renotes one user may make per minute.
const REACTIONS_PER_MINUTE: u32 = 120;
/// `RecordNoteViews` calls one viewer may make per minute.
const VIEW_REPORTS_PER_MINUTE: u32 = 120;
/// How long a like or renote of the same note by the same person is not
/// announced again (liking, unliking and liking again is not three notifications).
const RENOTIFY_AFTER: Duration = Duration::from_secs(24 * 3600);

/// The two reactions a note keeps a row per user for. They work the same
/// way; only the table and the words differ.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Reaction {
    Like,
    Renote,
}

impl Reaction {
    fn table(self) -> &'static str {
        match self {
            Self::Like => "note_likes",
            Self::Renote => "note_renotes",
        }
    }

    fn name(self) -> &'static str {
        match self {
            Self::Like => "like",
            Self::Renote => "renote",
        }
    }
}

impl Notes {
    /// Records `user_id`'s like or renote of a note they can see. Doing it
    /// twice changes nothing. Returns the note's counters afterwards.
    pub(crate) async fn react(&self, user_id: Uuid, note_id: Uuid, reaction: Reaction) -> AppResult<NoteCounters> {
        let core = &self.core;
        core.cache.rate_limit(limits::NOTES_REACT, user_id, REACTIONS_PER_MINUTE, Duration::from_secs(60)).await?;
        let viewer = Viewer::load(core, Some(user_id)).await?;
        let note = self.require_note(&viewer, note_id).await?;
        if reaction == Reaction::Renote {
            // A renote puts the note in front of the renoter's friends and
            // followers; timelines still show it only to people in the
            // note's own audience, but only notes everyone may see are
            // passed on by other people.
            ensure!(
                may_renote(&viewer, &note),
                precondition,
                "NOTE_NOT_RENOTABLE",
                "only notes everyone may see can be renoted by others, and private notes not at all"
            );
        }
        let table = reaction.table();
        // Who to name in the notification, looked up before the transaction
        // opens: while it holds its connection nothing waits for a second one.
        let actor = match note.author_id == user_id {
            true => None,
            false => Some(tokuly_identity::summary(core, user_id).await?),
        };
        let mut tx = core.db.begin().await?;
        // Whether they are suspended is copied under their lock, as on a note of theirs.
        let (state, behind) = authors::hold_author(&mut tx, user_id).await?;
        // The note before what is on it, as whoever deletes it does.
        note_counts::lock_notes(&mut tx, &[note.id]).await?.first().or_not_found("NOTE_NOT_FOUND", "note not found")?;
        let added = sqlx::query(sqlx::AssertSqlSafe(format!(
            "INSERT INTO {table} (note_id, user_id, suspended) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING"
        )))
        .bind(note.id)
        .bind(user_id)
        .bind(state.suspended)
        .execute(&mut *tx)
        .await?
        .rows_affected()
            > 0;
        if !added {
            drop(tx);
            return self.counters_for(&viewer, &note).await;
        }
        // Its number moved with the row.
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = $1");
        let note: NoteRow = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note.id).fetch_one(&mut *tx).await?;
        if let Some(actor) = &actor {
            let marker = format!("notes:notified:{}:{}:{user_id}", reaction.name(), note.id);
            if core.cache.set_nx(&marker, "1", RENOTIFY_AFTER).await.unwrap_or(true) {
                let request = match reaction {
                    Reaction::Like => copy::like(actor, user_id, &note),
                    Reaction::Renote => copy::renote(actor, user_id, &note),
                };
                outbound::notify(&mut *tx, &request).await?;
            }
        }
        tx.commit().await?;
        if behind {
            self.sync_now(user_id).await;
        }

        let counters = vec![self.counters_of(&note).await?];
        self.push_moved(Moved { counters, by: Some(user_id), ..Default::default() }).await;
        self.record_interaction(user_id, note.author_id, InteractionKind::MapReaction).await;
        core.analytics
            .track(
                AnalyticsEvent::new(&format!("note.{}", reaction.name()))
                    .user(Some(user_id))
                    .subject("note", note.id)
                    .owner(note.author_id),
            )
            .await;
        self.counters_for(&viewer, &note).await
    }

    /// Takes `user_id`'s like or renote back. Succeeds when there was none.
    ///
    /// A reaction can be taken back from a note the user can no longer see
    /// (its author made it private since); the counters are then not returned.
    pub(crate) async fn unreact(&self, user_id: Uuid, note_id: Uuid, reaction: Reaction) -> AppResult<NoteCounters> {
        // Not rate-limited: there is never more to take back than was given.
        let core = &self.core;
        let viewer = Viewer::load(core, Some(user_id)).await?;
        let visible = self.find_note(&viewer, note_id).await?;
        let table = reaction.table();
        let mut tx = core.db.begin().await?;
        note_counts::lock_notes(&mut tx, &[note_id]).await?;
        let removed =
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE note_id = $1 AND user_id = $2")))
                .bind(note_id)
                .bind(user_id)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                > 0;
        if !removed {
            drop(tx);
            let note = visible.or_not_found("NOTE_NOT_FOUND", "note not found")?;
            return self.counters_for(&viewer, &note).await;
        }
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = $1");
        let note: NoteRow = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_id).fetch_one(&mut *tx).await?;
        tx.commit().await?;
        let counters = vec![self.counters_of(&note).await?];
        self.push_moved(Moved { counters, by: Some(user_id), ..Default::default() }).await;
        match visible {
            Some(_) => self.counters_for(&viewer, &note).await,
            None => Ok(NoteCounters::default()),
        }
    }

    /// The people who liked or renoted a note, most recent first, without
    /// anyone hidden from the viewer by a block. A suspension that ended is over
    /// here with the number beside the list (`suspended`).
    pub(crate) async fn reactors(
        &self,
        viewer: &Viewer,
        note_id: Uuid,
        reaction: Reaction,
        page: &Page,
    ) -> AppResult<(Vec<UserSummary>, PageInfo)> {
        self.require_note(viewer, note_id).await?;
        let cursor: Option<Uuid> = page.decode()?;
        let sql = format!(
            "SELECT r.id, r.user_id FROM {table} r
             JOIN notes n ON n.id = r.note_id
             JOIN users u ON u.id = r.user_id
             WHERE r.note_id = $7 AND ($8::uuid IS NULL OR r.id < $8)
               AND {visible} AND {not_hidden} AND NOT r.suspended AND u.banned_at IS NULL AND u.deleted_at IS NULL
             ORDER BY r.id DESC LIMIT $9",
            table = reaction.table(),
            visible = sees_note("n"),
            not_hidden = not_hidden("r.user_id"),
        );
        let mut rows: Vec<(Uuid, Uuid)> =
            viewer.query_as(sql).bind(note_id).bind(cursor).bind(page.fetch()).fetch_all(&self.core.db).await?;
        let info = page.finish(&mut rows, |row| row.0);
        let user_ids: Vec<Uuid> = rows.iter().map(|row| row.1).collect();
        Ok((tokuly_identity::summaries_ordered(&self.core, &user_ids).await?, info))
    }

    /// Counts views of notes that were shown on screen. Each viewer counts
    /// once per note within the view window; authors never count towards
    /// their own notes; notes the viewer may not see are ignored.
    ///
    /// `client_ip` identifies anonymous viewers. Views are a statistic, not
    /// an action: a viewer who reports too often is ignored, not refused.
    pub(crate) async fn record_views(&self, viewer: &Viewer, client_ip: &str, note_ids: &[Uuid]) -> AppResult<()> {
        let who = match viewer.id {
            Some(user_id) => user_id.simple().to_string(),
            None if !client_ip.is_empty() => format!("ip:{client_ip}"),
            None => return Ok(()),
        };
        if note_ids.is_empty()
            || self
                .core
                .cache
                .rate_limit(limits::NOTES_VIEWS, &who, VIEW_REPORTS_PER_MINUTE, Duration::from_secs(60))
                .await
                .is_err()
        {
            return Ok(());
        }
        let mut unique = note_ids.to_vec();
        unique.sort();
        unique.dedup();
        // One marker per viewer and note; only the first report in the window sets it.
        let window = self.cfg.view_window_hours.max(1) * 3600;
        let mut pipeline = redis::pipe();
        for note_id in &unique {
            pipeline
                .cmd("SET")
                .arg(format!("notes:view:{}:{who}", note_id.simple()))
                .arg(1)
                .arg("NX")
                .arg("EX")
                .arg(window);
        }
        let fresh: Vec<Option<String>> = pipeline.query_async(&mut self.core.cache.conn()).await?;
        let counted: Vec<Uuid> =
            unique.into_iter().zip(fresh).filter(|(_, set)| set.is_some()).map(|(note_id, _)| note_id).collect();
        if counted.is_empty() {
            return Ok(());
        }
        let sql = format!(
            "UPDATE notes n SET view_count = n.view_count + 1
             WHERE n.id IN (SELECT id FROM notes WHERE id = ANY($7) ORDER BY id DESC FOR UPDATE) AND n.author_id IS DISTINCT FROM $1 AND {}
             RETURNING n.id, n.author_id",
            sees_note("n")
        );
        // A view event exists only for what someone consumes: a signed-in
        // viewer, a verified author, and impression earnings switched on.
        let viewed: Vec<(Uuid, Uuid)> = match viewer.id.filter(|_| self.core.view_events.wanted()) {
            None => viewer.query_as(sql).bind(&counted).fetch_all(&self.core.db).await?,
            Some(viewer_id) => {
                let mut tx = self.core.db.begin().await?;
                let viewed: Vec<(Uuid, Uuid)> = viewer.query_as(sql).bind(&counted).fetch_all(&mut *tx).await?;
                let authors: Vec<Uuid> = viewed.iter().map(|(_, author_id)| *author_id).collect();
                let verified = tokuly_identity::users::verified_among(&mut *tx, &authors).await?;
                for (note_id, author_id) in viewed.iter().filter(|(_, author_id)| verified.contains(author_id)) {
                    events::emit(
                        &mut *tx,
                        NOTE_VIEWED,
                        Key::of("note", *note_id),
                        Some(viewer_id),
                        &NoteViewed { note_id: *note_id, author_id: *author_id, viewer_id },
                    )
                    .await?;
                }
                tx.commit().await?;
                viewed
            }
        };
        // Impressions by hour, for the author's analytics.
        for (note_id, author_id) in viewed {
            self.core
                .analytics
                .track(AnalyticsEvent::new("note.view").user(viewer.id).subject("note", note_id).owner(author_id))
                .await;
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn likes_and_renotes_use_their_own_tables() {
        assert_eq!((Reaction::Like.table(), Reaction::Like.name()), ("note_likes", "like"));
        assert_eq!((Reaction::Renote.table(), Reaction::Renote.name()), ("note_renotes", "renote"));
    }
}
