//! Locked and suspended accounts, as this domain keeps track of them.
//!
//! The public notes of a locked account reach only its followers and
//! friends, and nobody sees a suspended account's. A public note of an author
//! who is neither is `listed`: in search, in the hashtag counts and trends, in
//! the global timeline, renotable and quotable by anyone. Whether an account is
//! locked is the social domain's, whether it is suspended identity's; this
//! domain keeps what it applied (`note_authors`) and on each public note
//! whether it reaches only the ties of a locked author (`author_locked`).
//!
//! Who writes what, and why it stays consistent (the way every domain with a
//! copy of the lock does it, [`tokuly_social::lock_copies`], with the
//! suspension in the same pass):
//! - everything that lists notes reads both states again under the author's
//!   lock ([`state_now`]), never from the event or from before the lock. Of two
//!   changes handled at once, whoever comes later therefore reads the later
//!   state, and the last one wins whatever the order of the passes;
//! - [`Notes::sync_author`] (on `social.follow.settings_changed`,
//!   `identity.user.banned` and `.unbanned`) brings the author's public notes in
//!   line in batches, each under the lock taken exclusively;
//! - posting, visibility changes and restored notes take it shared
//!   ([`hold_author`]). When they find this domain's copy out of date they mark
//!   the author as not `settled`;
//! - what an account liked and renoted says whether they are suspended
//!   (`note_likes.suspended`, `note_renotes.suspended`), written the same way:
//!   shared by who likes, brought in line by the same pass. The numbers of those
//!   notes follow it ([`crate::note_counts`]), and so do their clips
//!   (`note_clips.suspended`);
//! - deleting notes takes it shared too: a pass holds many notes of the
//!   author at once, and a deletion a note and the one it answers;
//! - `settled` says that every public note, like, renote and clip is as the copy says. A pass takes it
//!   away with its first batch and gives it back with its last, so the hourly
//!   job ([`Notes::sync_standings`]) finds every account that needs a pass: one
//!   whose event was missed, and one whose pass broke off;
//! - a suspension tells nobody: every domain hides a suspended account by
//!   itself. A lock changed meanwhile is told when the suspension ends;
//! - reads double-check the social domain for rows that are listed and
//!   reach someone who is not tied to the author
//!   ([`crate::visibility::Viewer::drop_newly_locked`]), which covers the
//!   moment between a lock and its event.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, Utc};
use sqlx::{Postgres, Transaction};
use tokuly_core::{adults_only, events, outbound, prelude::*};
use tokuly_proto::common::UserSummary;
use tokuly_social::{
    graph::{self, ContentAudience},
    lock_copies::{self, Hold, Standing},
};

use crate::{
    Notes, clips, counts,
    events::{NOTE_VISIBILITY_CHANGED, NoteVisibilityChanged},
    hashtags,
    model::{NOTE_COLUMNS, NoteRow},
    note_counts::{self, Moved},
    posting::search_doc,
    visibility,
};

/// Public notes re-listed per transaction.
const RELIST_BATCH: i64 = 200;
/// Notes per transaction whose likes and renotes follow a suspension.
const REACTIONS_BATCH: i64 = 1000;
/// Accounts the hourly job compares at a time.
const AUTHORS_PER_LOOK: i64 = 1000;

/// Takes the author's lock for the rest of `tx`: shared by everything that
/// decides whether one note is listed, exclusive for a re-listing pass. Says
/// whether their account is locked.
pub(crate) async fn lock_author(tx: &mut Transaction<'_, Postgres>, author: Uuid, how: Hold) -> AppResult<bool> {
    lock_copies::hold(tx, "notes", author, how).await
}

/// What decides whether an author's public notes are listed.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct State {
    pub locked: bool,
    pub suspended: bool,
}

impl State {
    /// Whether their public notes are listed.
    pub fn lists(self) -> bool {
        !self.locked && !self.suspended
    }
}

/// Takes the author's lock and reads how their account is now (`None`: erased).
pub(crate) async fn state_now(tx: &mut Transaction<'_, Postgres>, author: Uuid, how: Hold) -> AppResult<Option<State>> {
    let locked = lock_author(tx, author, how).await?;
    let suspended: Option<bool> =
        sqlx::query_scalar("SELECT banned_at IS NOT NULL FROM users WHERE id = $1 AND deleted_at IS NULL")
            .bind(author)
            .fetch_optional(&mut **tx)
            .await?;
    Ok(suspended.map(|suspended| State { locked, suspended }))
}

/// Takes the author's lock shared and reads how their account is now, for a
/// transaction that decides whether one of their notes is listed. The second
/// value: this domain's copy says otherwise, so their other notes need
/// [`Notes::sync_author`]; until that ran they are marked for the hourly job.
/// Call it before locking notes or hashtags.
pub(crate) async fn hold_author(tx: &mut Transaction<'_, Postgres>, author: Uuid) -> AppResult<(State, bool)> {
    let Some(state) = state_now(tx, author, Hold::Row).await? else {
        return Ok((State { locked: false, suspended: true }, false)); // erased: nobody sees it
    };
    // The first time this domain hears of them there is nothing to bring in line.
    let behind = sqlx::query(
        "WITH first AS (
             INSERT INTO note_authors (user_id, locked, suspended) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO NOTHING
         )
         UPDATE note_authors SET settled = false
         WHERE user_id = $1 AND (locked, suspended) IS DISTINCT FROM ($2, $3)",
    )
    .bind(author)
    .bind(state.locked)
    .bind(state.suspended)
    .execute(&mut **tx)
    .await?
    .rows_affected()
        > 0;
    Ok((state, behind))
}

/// Locks the hashtags of the notes a pass re-lists, all at once: note by note,
/// it and somebody's post with two of them would wait for each other.
async fn lock_hashtags(tx: &mut Transaction<'_, Postgres>, rows: &[NoteRow]) -> AppResult<()> {
    hashtags::lock(tx, &rows.iter().flat_map(|row| &row.hashtags).collect::<Vec<_>>()).await
}

/// Brings the row's `listed` mark (and what follows from it: the hashtag
/// counts, the search document) to `listed`. Returns the row as it is now.
/// The row must be locked by `tx`.
pub(crate) async fn relist(
    tx: &mut Transaction<'_, Postgres>,
    note: NoteRow,
    listed: bool,
    author: &UserSummary,
) -> AppResult<NoteRow> {
    if note.listed == listed {
        return Ok(note);
    }
    let sql = format!("UPDATE notes AS n SET listed = $2 WHERE n.id = $1 RETURNING {NOTE_COLUMNS}");
    let updated: NoteRow =
        sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note.id).bind(listed).fetch_one(&mut **tx).await?;
    let by = if listed { 1 } else { -1 };
    hashtags::adjust(tx, &[hashtags::Change::of_note(&updated.hashtags, updated.adults_only, by)]).await?;
    outbound::index(&mut **tx, search_doc(&updated, author)).await?;
    Ok(updated)
}

/// A transaction in which people are told about a note ([`Notes::begin_telling`]).
pub(crate) struct Telling {
    pub tx: Transaction<'static, Postgres>,
    /// The note as it is now.
    pub note: NoteRow,
    /// Whom of those asked about it reaches, sorted.
    pub reached: Vec<Uuid>,
}

/// Of `people`, those besides the author who may see `note`, by its audience
/// and by how their account is, both as `state` read it under the hold and as the
/// note says: whom it is addressed to, whom it answers, and adults only when it is
/// marked so.
pub(crate) async fn reached_among_in(
    tx: &mut Transaction<'_, Postgres>,
    note: &NoteRow,
    state: Option<State>,
    people: &[Uuid],
) -> AppResult<Vec<Uuid>> {
    let Some(State { locked, suspended }) = state else { return Ok(Vec::new()) }; // erased: it reaches nobody
    let among = |ids: &[Uuid]| -> Vec<Uuid> { ids.iter().copied().filter(|id| people.contains(id)).collect() };
    // Named by the note: it reaches them whatever ties they have.
    let named = match note.visibility {
        visibility::PUBLIC => Vec::new(),
        visibility::PRIVATE => among(&note.direct_user_ids),
        _ => among(note.reply_to_author_id.as_slice()),
    };
    let (author, audience, account) = (note.author_id, note.audience(), Standing { locked, suspended });
    // A public note off the lists is for its author's followers and friends (`visibility::sees_note`), whether a lock
    // or a suspension took it off; a suspension itself is asked of the account at every read, so no copy of it counts.
    let copy = Standing { locked: !note.is_listed(), suspended: false };
    let mut reached = graph::reached_among_in(tx, author, audience, account, copy, people).await?;
    // A lock keeps nobody out whom the note names.
    let account = Standing { suspended, ..Standing::default() };
    reached.extend(graph::reached_among_in(tx, author, ContentAudience::Public, account, account, &named).await?);
    let mut reached: Vec<Uuid> = reached.into_iter().collect();
    if note.adults_only {
        reached = adults_only::who_may_see(&mut **tx, &reached).await?;
    }
    reached.sort_unstable();
    Ok(reached)
}

impl Notes {
    /// Opens the transaction that tells `people` about the note, and says which
    /// of them it reaches, all of it read there ([`lock_copies`]): the author's
    /// account under their lock, which the transaction holds, then the note,
    /// which nobody shows to fewer or deletes until the transaction is over. A
    /// lock, a suspension or a narrower audience at this moment is either seen
    /// here, or comes after what is told and takes it back. `None` once the note
    /// is gone.
    pub(crate) async fn begin_telling(
        &self,
        note_id: Uuid,
        author: Uuid,
        people: &[Uuid],
    ) -> AppResult<Option<Telling>> {
        let mut tx = self.core.db.begin().await?;
        let state = state_now(&mut tx, author, Hold::Row).await?;
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = $1 FOR KEY SHARE");
        let note: Option<NoteRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_id).fetch_optional(&mut *tx).await?;
        let Some(note) = note else { return Ok(None) };
        let reached = reached_among_in(&mut tx, &note, state, people).await?;
        Ok(Some(Telling { tx, note, reached }))
    }

    /// Whether the social domain says `author` is locked, right now.
    pub(crate) async fn is_locked_now(&self, author: Uuid) -> AppResult<bool> {
        Ok(graph::locked_among(&self.core, &[author]).await?.contains(&author))
    }

    /// Brings `author`'s public notes in line with how their account is now:
    /// a lock or a suspension takes them out of search, hashtag counts and the
    /// global timeline, its end puts them back; a suspension also takes their
    /// likes, renotes and clips out of the numbers of those notes. For each note that a lock or
    /// unlock gave another reach, `notes.note.visibility_changed` tells the
    /// feed and notification domains (see `docs/domains/notes.md` for what
    /// `visible_to` holds in this case); while the account is suspended that
    /// waits for the end. Idempotent; returns how many of their notes changed.
    pub async fn sync_author(&self, author: Uuid) -> AppResult<u64> {
        let core = &self.core;
        let mut changed = 0;
        loop {
            // Everything from elsewhere is read before a transaction opens.
            let active: bool =
                sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM users WHERE id = $1 AND deleted_at IS NULL)")
                    .bind(author)
                    .fetch_one(&core.db)
                    .await?;
            if !active {
                return Ok(changed); // erased: the account's notes go with it
            }
            let summary = tokuly_identity::summary(core, author).await?;
            let tied: HashSet<Uuid> =
                graph::audience_member_ids(core, author, ContentAudience::Followers).await?.into_iter().collect();

            let mut tx = core.db.begin().await?;
            let Some(state) = state_now(&mut tx, author, Hold::Pass).await? else { return Ok(changed) };
            // Nobody else changes any of this while the pass holds the author, so what it finds is still so once the
            // rows are locked.
            let sql = format!(
                "SELECT n.id FROM notes n
                 WHERE n.author_id = $1 AND n.visibility = {public}
                   AND (n.listed <> $2 OR (n.author_locked <> $3 AND NOT $4))
                 ORDER BY n.id LIMIT $5",
                public = visibility::PUBLIC,
            );
            let ids: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
                .bind(author)
                .bind(state.lists())
                .bind(state.locked)
                .bind(state.suspended)
                .bind(RELIST_BATCH)
                .fetch_all(&mut *tx)
                .await?;
            // Their notes first, then what they liked and renoted, then their clips.
            let mut more = !ids.is_empty();
            let mut reacted = Vec::new();
            if !more {
                reacted = mark_reactions(&mut tx, author, state.suspended).await?;
                more = !reacted.is_empty();
            }
            if !more && let Some(clipped) = mark_clip(&mut tx, author, state.suspended).await? {
                (reacted, more) = (clipped, true);
            }
            let settled = !more;
            sqlx::query(
                "INSERT INTO note_authors (user_id, locked, suspended, settled) VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id) DO UPDATE SET locked = EXCLUDED.locked, suspended = EXCLUDED.suspended,
                     settled = EXCLUDED.settled, updated_at = now()
                 WHERE (note_authors.locked, note_authors.suspended, note_authors.settled)
                       IS DISTINCT FROM (EXCLUDED.locked, EXCLUDED.suspended, EXCLUDED.settled)",
            )
            .bind(author)
            .bind(state.locked)
            .bind(state.suspended)
            .bind(settled)
            .execute(&mut *tx)
            .await?;
            if settled {
                tx.commit().await?;
                return Ok(changed);
            }
            if ids.is_empty() {
                tx.commit().await?;
                self.push_moved(Moved { outdated: reacted.into_iter().collect(), ..Default::default() }).await;
                continue;
            }
            note_counts::lock_around(&mut tx, &ids).await?;
            let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = ANY($1) ORDER BY n.id");
            let rows: Vec<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(&ids).fetch_all(&mut *tx).await?;
            changed += rows.len() as u64;
            let outdated = rows
                .iter()
                .filter(|row| row.listed != state.lists() && !row.adults_only)
                .flat_map(|row| [row.reply_to_id, row.quote_of_id])
                .flatten()
                .collect();
            counts::hold(&mut tx, author).await?;
            lock_hashtags(&mut tx, &rows).await?;
            let mut reached_anew = Vec::new();
            for row in rows {
                let reach_changed = row.author_locked != state.locked && !state.suspended;
                let row = relist(&mut tx, row, state.lists(), &summary).await?;
                if reach_changed {
                    reached_anew.push(row.id);
                }
            }
            apply_lock(&mut tx, author, &reached_anew, state.locked, &tied).await?;
            tx.commit().await?;
            self.push_moved(Moved { outdated, ..Default::default() }).await;
        }
    }

    /// [`Self::sync_author`] for whoever has found this domain's copy out of
    /// date on the way to something else, which does not fail for it: the hourly
    /// job finds the account again.
    pub(crate) async fn sync_now(&self, author: Uuid) {
        if let Err(e) = self.sync_author(author).await {
            tracing::warn!(error = %e, %author, "bringing an account in line with its lock or suspension failed");
        }
    }

    /// Brings the notes of every account in line whose lock or suspension, or
    /// the end of one, this domain has not applied, or not to all of its notes.
    /// Returns how many accounts there were.
    pub async fn sync_standings(&self) -> AppResult<usize> {
        let core = &self.core;
        let mut behind = Vec::new();
        let mut after = Uuid::nil();
        loop {
            let authors: Vec<(Uuid, bool, bool)> = sqlx::query_as(
                "SELECT a.user_id, a.locked, NOT a.settled OR a.suspended <> (u.banned_at IS NOT NULL)
                 FROM note_authors a JOIN users u ON u.id = a.user_id
                 WHERE a.user_id > $1 AND u.deleted_at IS NULL ORDER BY a.user_id LIMIT $2",
            )
            .bind(after)
            .bind(AUTHORS_PER_LOOK)
            .fetch_all(&core.db)
            .await?;
            let Some((last, ..)) = authors.last() else { break };
            after = *last;
            let ids: Vec<Uuid> = authors.iter().map(|(author, ..)| *author).collect();
            let locked_now = graph::locked_among(core, &ids).await?;
            behind.extend(
                authors
                    .into_iter()
                    .filter(|(author, locked, unsettled)| *unsettled || *locked != locked_now.contains(author))
                    .map(|(author, ..)| author),
            );
        }
        lock_copies::bring_in_line(behind, |author| self.sync_author(author)).await
    }
}

/// Brings a batch of what `account` liked and renoted in line with whether they
/// are suspended, which moves the numbers of those notes: they are returned.
async fn mark_reactions(tx: &mut Transaction<'_, Postgres>, account: Uuid, suspended: bool) -> AppResult<Vec<Uuid>> {
    let notes: Vec<Uuid> = sqlx::query_scalar(
        "SELECT note_id FROM note_likes WHERE user_id = $1 AND suspended <> $2
         UNION SELECT note_id FROM note_renotes WHERE user_id = $1 AND suspended <> $2 LIMIT $3",
    )
    .bind(account)
    .bind(suspended)
    .bind(REACTIONS_BATCH)
    .fetch_all(&mut **tx)
    .await?;
    note_counts::lock_notes(tx, &notes).await?;
    for sql in [
        "UPDATE note_likes SET suspended = $2 WHERE user_id = $1 AND note_id = ANY($3) AND suspended <> $2",
        "UPDATE note_renotes SET suspended = $2 WHERE user_id = $1 AND note_id = ANY($3) AND suspended <> $2",
    ] {
        sqlx::query(sql).bind(account).bind(suspended).bind(&notes).execute(&mut **tx).await?;
    }
    Ok(notes)
}

/// Brings one clip of `account` in line with whether they are suspended.
/// Returns the notes in it, whose numbers that moves for a public one; `None`
/// when all of them are.
async fn mark_clip(tx: &mut Transaction<'_, Postgres>, account: Uuid, suspended: bool) -> AppResult<Option<Vec<Uuid>>> {
    let clip: Option<(Uuid, bool)> = sqlx::query_as(
        "SELECT id, public FROM note_clips WHERE owner_id = $1 AND suspended <> $2 ORDER BY id LIMIT 1 FOR UPDATE",
    )
    .bind(account)
    .bind(suspended)
    .fetch_optional(&mut **tx)
    .await?;
    let Some((clip, public)) = clip else { return Ok(None) };
    let notes = match public {
        true => {
            let notes = clips::clip_note_ids(tx, clip).await?;
            note_counts::lock_notes(tx, &notes).await?
        }
        false => Vec::new(),
    };
    sqlx::query("UPDATE note_clips SET suspended = $2 WHERE id = $1")
        .bind(clip)
        .bind(suspended)
        .execute(&mut **tx)
        .await?;
    Ok(Some(notes))
}

/// Marks these public notes of `author` as reaching only their ties, or
/// everyone again, and says so to the other domains.
async fn apply_lock(
    tx: &mut Transaction<'_, Postgres>,
    author: Uuid,
    notes: &[Uuid],
    locked: bool,
    tied: &HashSet<Uuid>,
) -> AppResult<()> {
    if notes.is_empty() {
        return Ok(());
    }
    sqlx::query("UPDATE notes SET author_locked = $2 WHERE id = ANY($1)")
        .bind(notes)
        .bind(locked)
        .execute(&mut **tx)
        .await?;
    let changed_at: DateTime<Utc> = sqlx::query_scalar("SELECT clock_timestamp()").fetch_one(&mut **tx).await?;
    let told = if locked { told_about(tx, notes).await? } else { HashMap::new() };
    for note_id in notes {
        let visible_to = locked.then(|| {
            let mut people: Vec<Uuid> =
                told.get(note_id).into_iter().flatten().copied().filter(|id| tied.contains(id)).collect();
            people.sort_unstable();
            events::bounded_audience(people, None)
        });
        events::emit(
            &mut **tx,
            NOTE_VISIBILITY_CHANGED,
            Key::of("note", *note_id),
            Some(author),
            &NoteVisibilityChanged {
                note_id: *note_id,
                author_id: author,
                // What the note's audience is now in effect.
                visibility: if locked { visibility::FOLLOWERS } else { visibility::PUBLIC },
                visible_to,
                by_lock: true,
                changed_at,
            },
        )
        .await?;
    }
    Ok(())
}

/// The people this domain told about each note, or who reacted to it: the
/// ones who may have something about the note in their inbox.
async fn told_about(tx: &mut Transaction<'_, Postgres>, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Vec<Uuid>>> {
    let pairs: Vec<(Uuid, Uuid)> = sqlx::query_as(
        "SELECT note_id, user_id FROM note_recipients WHERE note_id = ANY($1)
         UNION SELECT note_id, user_id FROM note_likes WHERE note_id = ANY($1)
         UNION SELECT note_id, user_id FROM note_renotes WHERE note_id = ANY($1)",
    )
    .bind(ids)
    .fetch_all(&mut **tx)
    .await?;
    let mut told: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
    for (note_id, user_id) in pairs {
        told.entry(note_id).or_default().push(user_id);
    }
    Ok(told)
}
