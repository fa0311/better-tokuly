//! Where who a note reaches changes, and what goes with that.
//!
//! Who sees a note is read from its row and from the lists it names
//! ([`crate::visibility`]). The row says it in its audience (`visibility`,
//! `circle_id`, `direct_user_ids`), which [`share_with`] alone writes, and in its
//! mark for adults, which `tokuly_core::adults_only` writes for the author and
//! for staff, and says so to [`follow_mark`]. A note that reaches somebody new by
//! either asks Tokuly Bot anew, and answers read from a note that reaches fewer
//! go ([`crate::answers`]). **Whatever else comes to change those columns goes
//! through here.**
//!
//! What changes who sees a note without changing for whom it is, needs nothing
//! here: the lists themselves (followers, friends, circles, blocks), the lock
//! and the suspension of its author ([`crate::authors`]), a takedown and its end.
//! They hold for the note and for the author's own notes it was read from alike.
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    adults_only::{Following, MarkedBy},
    prelude::*,
};

use crate::{
    answers,
    authors::{self, State},
    hashtags,
    model::{NOTE_COLUMNS, NoteRow},
    posting::Audience,
    visibility::{CIRCLE, CLOSE_FRIENDS, FOLLOWERS, FRIENDS, PRIVATE, PUBLIC},
};

/// Gives `note`, which `tx` holds and has read since, its new audience. Only a public note may be listed; whether it
/// is, is for [`authors::relist`].
pub(crate) async fn share_with(
    tx: &mut Transaction<'_, Postgres>,
    note: &NoteRow,
    audience: &Audience,
    author: State,
) -> AppResult<NoteRow> {
    let sql = format!(
        "UPDATE notes AS n SET visibility = $2, circle_id = $3, direct_user_ids = $4, listed = n.listed AND $2 = {PUBLIC},
                author_locked = $5
         WHERE n.id = $1 RETURNING {NOTE_COLUMNS}"
    );
    let updated: NoteRow = sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(note.id)
        .bind(audience.visibility)
        .bind(audience.circle_id)
        .bind(&audience.direct)
        .bind(audience.visibility == PUBLIC && author.locked)
        .fetch_one(&mut **tx)
        .await?;
    if reaches_others(tx, note, &updated, author).await? {
        answers::ask_anew(&mut *tx, &[note.id], Some(note.author_id)).await?;
    }
    if reaches_others(tx, &updated, note, author).await? {
        answers::sources_left(&mut *tx, &[note.id], Some(note.author_id)).await?;
    }
    Ok(updated)
}

/// The mark of a note was set or taken off (`tokuly_core::adults_only::Marks::follow`).
pub(crate) fn follow_mark(conn: &mut PgConnection, note_id: Uuid, adults_only: bool, by: MarkedBy) -> Following<'_> {
    Box::pin(async move {
        hashtags::follow_mark(&mut *conn, note_id, adults_only).await?;
        let by: Option<Uuid> = match by {
            MarkedBy::Owner => {
                sqlx::query_scalar("SELECT author_id FROM notes WHERE id = $1")
                    .bind(note_id)
                    .fetch_optional(&mut *conn)
                    .await?
            }
            MarkedBy::Staff => None,
        };
        match adults_only {
            true => answers::sources_left(conn, &[note_id], by).await,
            false => answers::ask_anew(conn, &[note_id], by).await,
        }
    })
}

/// Whether the note reaches somebody as `now` whom it does not as `before`, by its audience. Of lists of which none
/// holds the other by what they are, some person may always be in one only.
async fn reaches_others(
    tx: &mut Transaction<'_, Postgres>,
    before: &NoteRow,
    now: &NoteRow,
    author: State,
) -> AppResult<bool> {
    if before.visibility == PUBLIC && !author.locked {
        return Ok(false);
    }
    // A locked author's public note is for their followers and friends.
    let ties = [PUBLIC, FOLLOWERS].contains(&before.visibility);
    let within = match now.visibility {
        PRIVATE => true,
        CIRCLE => ties || (before.visibility == CIRCLE && before.circle_id == now.circle_id),
        PUBLIC if !author.locked => false,
        PUBLIC | FOLLOWERS | FRIENDS | CLOSE_FRIENDS => ties || before.visibility == now.visibility,
        _ => false,
    };
    if !within {
        return Ok(true);
    }
    // Besides its list it reaches whom it names, and whom it answers.
    let mut named = now.direct_user_ids.clone();
    named.extend(now.reply_to_author_id);
    let state = Some(author);
    let reached = authors::reached_among_in(tx, now, state, &named).await?;
    let already = authors::reached_among_in(tx, before, state, &reached).await?;
    Ok(reached.iter().any(|person| !already.contains(person)))
}
