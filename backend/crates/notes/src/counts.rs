//! How many notes of an author somebody may see: the number on a profile and
//! in the ActivityPub outbox.
//!
//! `note_audience_counts` holds how many there are per audience; the triggers
//! of `notes` keep it. A viewer is told the sum of the audiences they are in,
//! and which those are is asked with the one condition that decides it for the
//! notes themselves ([`sees_note`]), on a row per audience that looks like a
//! note of it. Two things that condition asks are of single notes and not of an
//! audience: whom a direct note names, whose notes are read ([`seen_by`]), and
//! whom a reply answers, which a count of notes that answer nothing never meets.
use sqlx::PgConnection;
use tokuly_core::prelude::*;
use tokuly_social::graph;

use crate::visibility::{PRIVATE, Viewer, sees_note};

/// The audiences of `$7`'s notes in alias `c`, each as a note that names nobody.
const AUDIENCES: &str = "(SELECT author_id, visibility, circle_id, listed, adults_only, notes, replies,
                                 NULL::uuid AS reply_to_author_id, '{}'::uuid[] AS direct_user_ids
                          FROM note_audience_counts WHERE author_id = $7) c";

/// How many notes of `author` that answer nothing `viewer` may see.
pub async fn seen_by(core: &Core, viewer: &Viewer, author: Uuid) -> AppResult<i64> {
    // The author sees their direct notes as every other: they are among the audiences.
    let sql = format!(
        "SELECT COALESCE(sum(c.notes), 0)::bigint
              + (SELECT count(*) FROM notes n
                 WHERE n.author_id = $7 AND n.author_id <> $1 AND n.reply_to_id IS NULL AND n.visibility = {PRIVATE}
                   AND n.direct_user_ids <> '{{}}' AND n.direct_user_ids @> ARRAY[$1]::uuid[] AND {note}),
                COALESCE(sum(c.notes) FILTER (WHERE c.listed), 0)::bigint
         FROM {AUDIENCES} WHERE {audience}",
        audience = sees_note("c"),
        note = sees_note("n"),
    );
    let (seen, listed): (i64, i64) = viewer.query_as(sql).bind(author).fetch_one(&core.db).await?;
    // A lock this domain has not heard of yet applies at once, as in the lists ([`Viewer::newly_locked`]).
    if listed > 0
        && !viewer.is(author)
        && !viewer.is_tied_to(author)
        && graph::locked_among(core, &[author]).await?.contains(&author)
    {
        return Ok(seen - listed);
    }
    Ok(seen)
}

/// How many notes of `author` everyone may see, replies included. The caller
/// asks whether they were locked a moment ago ([`Notes::listed_note_count`](crate::Notes::listed_note_count)).
pub async fn for_everyone(core: &Core, author: Uuid) -> AppResult<i64> {
    let sql = format!("SELECT COALESCE(sum(c.notes + c.replies), 0)::bigint FROM {AUDIENCES} WHERE {}", sees_note("c"));
    Ok(Viewer::anonymous().query_scalar(sql).bind(author).fetch_one(&core.db).await?)
}

/// Takes the counts of `author` for the rest of the transaction, as the
/// triggers do before they move one. For who locks hashtags and changes a note
/// after that: these come after the notes and their channels ([`crate::note_counts`]).
pub(crate) async fn hold(conn: &mut PgConnection, author: Uuid) -> AppResult<()> {
    sqlx::query(
        "SELECT 1 FROM note_audience_counts WHERE author_id = $1
         ORDER BY author_id, visibility, circle_id, listed, adults_only FOR UPDATE",
    )
    .bind(author)
    .execute(conn)
    .await?;
    Ok(())
}
