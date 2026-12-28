//! The numbers beside the lists of a note (replies, quotes, renotes, likes, clips)
//! and of a channel (its notes): for each reader, how many the list has for them.
//!
//! What is stored counts what is open to everybody: replies, quotes and notes
//! that are listed and not for adults only, likes, renotes and public clips of
//! accounts that are not suspended. The triggers of migrations 0729 and 0733
//! (clips) are the one place that moves it, in the transaction of whatever changed. A reader's own number is
//! that, less what is open and yet not there for them, and what only some may
//! see and they do ([`Notes::apart`]): both are few, are found through an index,
//! and are picked by the condition of the list itself ([`sees_note`]).
//!
//! Clients that show a note get everybody's numbers pushed and add how far
//! theirs were from them when they read the note (`Note.counters_apart`). What
//! moves that distance makes them read the numbers again ([`Notes::push_moved`]).
//!
//! Locks: everything that takes several of these rows takes notes first, the
//! newest first (a note is newer than what it answers or quotes, and a change of
//! it moves the numbers there), then channels, then the counts of
//! [`crate::counts`], then hashtags.
use std::collections::{HashMap, HashSet};

use sqlx::{Postgres, Transaction};
use tokuly_core::{prelude::*, realtime::MAX_EXCEPT};
use tokuly_proto::notes::{NoteCounters, NoteCountersApart, notes_event::Event as Push};
use tokuly_social::graph;

use crate::{
    Notes, answers, channels,
    model::{NOTE_COLUMNS, NoteRow, note_topic},
    visibility::{Viewer, sees_note},
};

/// SQL: how far the number of the notes `n` that `list` picks, by `key`, is from
/// the stored one for the viewer (`$1`–`$6`). `$8`: the authors whose notes are
/// not there for them, `$9`: those of them who are so only for a lock.
fn notes_apart(key: &str, list: &str) -> String {
    let sees = sees_note("n");
    // Three looks into one index (0726–0728), none of which reads the open notes of others.
    format!(
        "SELECT n.{key} AS id, -count(*) AS n FROM notes n
         WHERE {list} AND n.listed AND NOT n.adults_only AND n.author_id = ANY($8) GROUP BY n.{key}
         UNION ALL
         SELECT n.{key}, count(*) FROM notes n WHERE {list} AND NOT n.listed AND {sees} GROUP BY n.{key}
         UNION ALL
         SELECT n.{key}, count(*) FROM notes n
         WHERE {list} AND n.listed AND n.adults_only AND n.author_id <> ALL($9) AND {sees} GROUP BY n.{key}"
    )
}

/// `counters` as they are for a reader that far apart from everybody.
pub(crate) fn for_reader(mut counters: NoteCounters, apart: Option<&NoteCountersApart>) -> NoteCounters {
    if let Some(apart) = apart {
        counters.reply_count = (counters.reply_count + apart.reply_count).max(0);
        counters.renote_count = (counters.renote_count + apart.renote_count).max(0);
        counters.quote_count = (counters.quote_count + apart.quote_count).max(0);
        counters.like_count = (counters.like_count + apart.like_count).max(0);
        counters.clip_count = (counters.clip_count + apart.clip_count).max(0);
    }
    counters
}

/// Locks `notes`, those they answer and quote, their channels (all whose numbers a change of them moves), and the
/// answers of Tokuly Bot that stand on them, which a change of them removes.
pub(crate) async fn lock_around(tx: &mut Transaction<'_, Postgres>, notes: &[Uuid]) -> AppResult<()> {
    if notes.is_empty() {
        return Ok(());
    }
    let with_theirs: Vec<Option<Uuid>> =
        sqlx::query_scalar("SELECT DISTINCT unnest(ARRAY[id, reply_to_id, quote_of_id]) FROM notes WHERE id = ANY($1)")
            .bind(notes)
            .fetch_all(&mut **tx)
            .await?;
    lock_notes(tx, &with_theirs.into_iter().flatten().collect::<Vec<_>>()).await?;
    sqlx::query(
        "SELECT 1 FROM note_channels WHERE id IN (SELECT channel_id FROM notes WHERE id = ANY($1))
         ORDER BY id FOR NO KEY UPDATE",
    )
    .bind(notes)
    .execute(&mut **tx)
    .await?;
    answers::lock_standing_on(tx, notes).await
}

/// Locks notes in the order everything does that takes several, and returns
/// those that exist.
pub(crate) async fn lock_notes(tx: &mut Transaction<'_, Postgres>, notes: &[Uuid]) -> AppResult<Vec<Uuid>> {
    if notes.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_scalar("SELECT id FROM notes WHERE id = ANY($1) ORDER BY id DESC FOR UPDATE")
        .bind(notes)
        .fetch_all(&mut **tx)
        .await?)
}

/// Everybody's numbers of these notes, as `tx` leaves them.
pub(crate) async fn stored(tx: &mut Transaction<'_, Postgres>, notes: &[Uuid]) -> AppResult<Vec<NoteCounters>> {
    if notes.is_empty() {
        return Ok(Vec::new());
    }
    let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = ANY($1) ORDER BY n.id");
    let rows: Vec<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(notes).fetch_all(&mut **tx).await?;
    Ok(rows.iter().map(NoteRow::counters).collect())
}

/// What a change did to the numbers of notes, for the clients that show them:
/// told once it has committed ([`Notes::push_moved`]).
#[derive(Debug, Default)]
pub(crate) struct Moved {
    /// Everybody's numbers after something open of one person came or went.
    pub counters: Vec<NoteCounters>,
    /// Whose doing it was: those in a block with them never counted it.
    pub by: Option<Uuid>,
    /// Notes whose numbers changed in a way that is different for each reader.
    pub outdated: HashSet<Uuid>,
    /// Notes whose numbers changed only for these people. Told to them alone:
    /// nobody else is to learn that there was something, nor who is in a block
    /// with [`Self::by`] by now, though they were told of it once.
    pub outdated_for: HashMap<Uuid, HashSet<Uuid>>,
}

impl Notes {
    /// How far the numbers of `notes` are from everybody's for `viewer`; those
    /// not in it are the same. Costs a fixed number of queries for any number of notes.
    pub(crate) async fn apart(&self, viewer: &Viewer, notes: &[Uuid]) -> AppResult<HashMap<Uuid, NoteCountersApart>> {
        if notes.is_empty() {
            return Ok(HashMap::new());
        }
        let away = viewer.apart(&self.core).await?;
        let authors = away.authors();
        // A visitor sees nothing that is not open.
        if viewer.id.is_none() && authors.is_empty() {
            return Ok(HashMap::new());
        }
        // The clips are asked for in two parts, each found by its owners in the index: with one `OR`, every
        // clip a note is in is read.
        let sql = format!(
            "SELECT 0, id, sum(n)::bigint FROM ({replies}) r GROUP BY id
             UNION ALL
             SELECT 1, id, sum(n)::bigint FROM ({quotes}) q GROUP BY id
             UNION ALL
             SELECT 2, note_id, -count(*) FROM note_renotes
             WHERE note_id = ANY($7) AND user_id = ANY($10) AND NOT suspended GROUP BY note_id
             UNION ALL
             SELECT 3, note_id, -count(*) FROM note_likes
             WHERE note_id = ANY($7) AND user_id = ANY($10) AND NOT suspended GROUP BY note_id
             UNION ALL
             SELECT 4, note_id, -count(*) FROM note_clip_items
             WHERE note_id = ANY($7) AND owner_id = ANY($10) AND open GROUP BY note_id
             UNION ALL
             SELECT 4, note_id, count(*) FROM note_clip_items
             WHERE note_id = ANY($7) AND owner_id = $1 AND NOT open GROUP BY note_id",
            replies = notes_apart("reply_to_id", "n.reply_to_id = ANY($7)"),
            quotes = notes_apart("quote_of_id", "n.quote_of_id = ANY($7)"),
        );
        let rows: Vec<(i32, Uuid, i64)> = viewer
            .query_as(sql)
            .bind(notes)
            .bind(&authors)
            .bind(&away.locked)
            .bind(&away.gone)
            .fetch_all(&self.core.db)
            .await?;
        let mut apart: HashMap<Uuid, NoteCountersApart> = HashMap::new();
        for (which, note, n) in rows.into_iter() {
            let apart = apart.entry(note).or_default();
            match which {
                0 => apart.reply_count = n,
                1 => apart.quote_count = n,
                2 => apart.renote_count = n,
                3 => apart.like_count = n,
                _ => apart.clip_count += n, // those that come off, and those that come on top
            }
        }
        apart.retain(|_, apart| *apart != NoteCountersApart::default());
        Ok(apart)
    }

    /// The numbers of one note as `viewer` gets them.
    pub(crate) async fn counters_for(&self, viewer: &Viewer, note: &NoteRow) -> AppResult<NoteCounters> {
        let apart = self.apart(viewer, &[note.id]).await?;
        Ok(for_reader(note.counters(), apart.get(&note.id)))
    }

    /// [`Self::apart`] for the notes of channels.
    pub(crate) async fn channels_apart(&self, viewer: &Viewer, channels: &[Uuid]) -> AppResult<HashMap<Uuid, i64>> {
        let away = viewer.apart(&self.core).await?;
        let authors = away.authors();
        if channels.is_empty() || (viewer.id.is_none() && authors.is_empty()) {
            return Ok(HashMap::new());
        }
        let list = format!("n.channel_id = ANY($7) AND {}", channels::in_its_channel("n"));
        let sql = format!("SELECT id, sum(n)::bigint FROM ({}) c GROUP BY id", notes_apart("channel_id", &list));
        let rows: Vec<(Uuid, i64)> =
            viewer.query_as(sql).bind(channels).bind(&authors).bind(&away.locked).fetch_all(&self.core.db).await?;
        Ok(rows.into_iter().collect())
    }

    /// Tells the clients that show the notes what became of their numbers.
    ///
    /// Everybody gets the new numbers, except those for whom something else
    /// changed: whoever is in a block with the person behind it never counted
    /// them, so what they add to everybody's numbers is another now. They are
    /// told to read again, on the note's topic: who does not look at the note
    /// hears nothing of what a person hidden from them does.
    pub(crate) async fn push_moved(&self, moved: Moved) {
        let Moved { counters, by, mut outdated, outdated_for } = moved;
        let hidden = match by {
            Some(person) if !counters.is_empty() || !outdated_for.is_empty() => {
                graph::blocked_ids_either(&self.core, person).await.map(Some)
            }
            _ => Ok(Some(Vec::new())),
        };
        let hidden = hidden.unwrap_or_else(|error| {
            tracing::warn!(%error, "whom a note's numbers do not concern could not be read");
            None
        });
        if !counters.is_empty() {
            match hidden.as_ref().filter(|hidden| hidden.len() <= MAX_EXCEPT) {
                Some(hidden) => {
                    for counters in counters {
                        let Ok(note) = Uuid::parse_str(&counters.note_id) else { continue };
                        let read_again = Push::CountersOutdatedId(counters.note_id.clone());
                        let topic = note_topic(note);
                        self.push_topic_except(&topic, Push::CountersChanged(Box::new(counters)), hidden).await;
                        self.push_topic_only(&topic, read_again, hidden).await;
                    }
                }
                None => outdated.extend(counters.iter().filter_map(|c| Uuid::parse_str(&c.note_id).ok())),
            }
        }
        for note in &outdated {
            self.push_topic(&note_topic(*note), Push::CountersOutdatedId(note.to_string())).await;
        }
        for (note, mut people) in outdated_for.into_iter().filter(|(note, _)| !outdated.contains(note)) {
            people.retain(|person| match &hidden {
                Some(hidden) => !hidden.contains(person),
                None => by == Some(*person), // not known: only who did it
            });
            self.push_users(people, Push::CountersOutdatedId(note.to_string())).await;
        }
    }

    /// The numbers of what `note` answers and quotes changed, for each reader
    /// in their own way: it is open to others than before.
    pub(crate) async fn push_reach_changed(&self, note: &NoteRow) {
        let outdated = [note.reply_to_id, note.quote_of_id].into_iter().flatten().collect();
        self.push_moved(Moved { outdated, ..Default::default() }).await;
    }

    /// `subject.restricted` and `.unrestricted` of a note: whoever marked it,
    /// it left the numbers of what it answers and quotes, or is in them again.
    pub(crate) async fn on_mark_changed(&self, note_id: Uuid) -> AppResult<()> {
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = $1 AND n.listed");
        let note: Option<NoteRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_id).fetch_optional(&self.core.db).await?;
        if let Some(note) = note {
            self.push_reach_changed(&note).await;
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_readers_numbers_never_go_below_none() {
        let counters =
            NoteCounters { reply_count: 1, like_count: 5, view_count: 9, clip_count: 1, ..Default::default() };
        let apart =
            NoteCountersApart { reply_count: -2, like_count: -1, quote_count: 3, clip_count: 1, ..Default::default() };
        let mine = for_reader(counters.clone(), Some(&apart));
        assert_eq!((mine.reply_count, mine.like_count, mine.quote_count, mine.view_count), (0, 4, 3, 9));
        assert_eq!(mine.clip_count, 2);
        assert_eq!(for_reader(counters.clone(), None), counters);
    }
}
