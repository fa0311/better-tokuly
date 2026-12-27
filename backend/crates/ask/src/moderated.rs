//! What site moderation asks about something sent without saying who sent it
//! (a question, a response to a prompt, a 🔥): who answers for it, and who is
//! involved and must not be told.
//!
//! The subject resolver names nobody as the owner of such an item, to staff
//! as to its recipient (`subjects.rs`). Site moderation gets the sender here
//! instead, as the hidden owner of a case (`tokuly_admin::HiddenOwners`):
//! the case is about them, a moderator who is not involved is shown them with
//! a trace, and the one who was asked, or who sent it, is shown nothing and
//! decides nothing.
//!
//! A case and an entry of the audit log outlive what they are about: a
//! question goes with its recipient's account and with the purge. So who
//! sent it and who got it is written down (`ask_moderated`) when a case is
//! opened about it and when staff look up its sender, and read from there
//! from then on. An erased account is in none of it.
//!
//! With `moderation_svc.rs` this is the only code that reads a sender.
use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{
    prompts::response_in_box,
    questions::{ANSWERED, FRIENDS, PUBLIC, REMOVED_BY_MODERATION, in_box},
};

/// Writes down between whom `item_id` was sent, if nothing is written yet.
/// `asked`: a case is opened about it, which is about the sender (`hides`) of
/// a question or a response that is not on its recipient's page. Not of one
/// that moderation took down: whose it was then is settled, the sender's if
/// they were asked for, and what was on the page does not become theirs by a
/// second takedown. (A 🔥 is no subject of a case.) What is gone by then is on
/// nobody's page, and what was written down of it at a look is the case's now.
///
/// The item stays locked until its people are written down, and [`erase`] comes
/// after the erasure has been to the items: whichever of the two is second
/// finds what the first did, and an account that is gone is not written down.
async fn keep(conn: &mut PgConnection, item_id: Uuid, asked: bool) -> AppResult<()> {
    // An ID is a question's, a response's or a 🔥's: UUIDv7 from three tables.
    let kept = sqlx::query(concat!(
        "WITH question AS (
             SELECT q.sender_id, q.owner_id AS recipient_id,
                    (",
        in_box!(),
        " AND q.folder = $2 AND q.answer_audience IN ($3, $4)) IS NOT TRUE
                    AND q.removed_by IS DISTINCT FROM $5 AS hides, false AS vote
             FROM ask_questions q WHERE q.id = $1 FOR SHARE OF q
         ), response AS (
             SELECT r.sender_id, r.owner_id,
                    (",
        response_in_box!(),
        " AND r.published_at IS NOT NULL AND NOT r.held
                     AND EXISTS (SELECT 1 FROM ask_prompts p WHERE p.id = r.prompt_id AND p.removed_at IS NULL)) IS NOT TRUE
                    AND r.removed_by IS DISTINCT FROM $5, false
             FROM ask_prompt_responses r WHERE r.id = $1 FOR SHARE OF r
         ), flame AS (
             SELECT f.sender_id, f.receiver_id, false, true FROM ask_flames f WHERE f.id = $1 FOR SHARE OF f
         )
         INSERT INTO ask_moderated (item_id, sender_id, recipient_id, asked, vote)
         SELECT $1, existing_account(i.sender_id), existing_account(i.recipient_id), $6 AND i.hides, i.vote
         FROM (TABLE question UNION ALL TABLE response UNION ALL TABLE flame) i
         ON CONFLICT (item_id) DO UPDATE SET asked = ask_moderated.asked OR EXCLUDED.asked"
    ))
    .bind(item_id)
    .bind(ANSWERED)
    .bind(PUBLIC)
    .bind(FRIENDS)
    .bind(REMOVED_BY_MODERATION)
    .bind(asked)
    .execute(&mut *conn)
    .await?;
    if asked && kept.rows_affected() == 0 {
        sqlx::query("UPDATE ask_moderated SET asked = true WHERE item_id = $1 AND NOT asked AND NOT vote")
            .bind(item_id)
            .execute(conn)
            .await?;
    }
    Ok(())
}

/// Staff are about to be shown who sent `item_id`, or to open it as site
/// moderation: the entry of the audit log needs to know for good who is
/// involved.
pub(crate) async fn looked_at(core: &Core, item_id: Uuid) -> AppResult<()> {
    let mut conn = core.db.acquire().await?;
    keep(&mut conn, item_id, false).await
}

/// An erased account sent nothing and got nothing. In the transaction of the
/// erasure, after what they sent and got no longer has them ([`keep`]).
pub(crate) async fn erase(conn: &mut PgConnection, account: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE ask_moderated SET sender_id = NULLIF(sender_id, $1), recipient_id = NULLIF(recipient_id, $1)
         WHERE sender_id = $1 OR recipient_id = $1",
    )
    .bind(account)
    .execute(conn)
    .await?;
    Ok(())
}

/// Site moderation only: a case is opened about `item_id`, or it is taken
/// down. The account that answers for it, which the case hides: the sender of
/// a question or a response that is not on its recipient's page (there it is
/// the recipient's, and the resolver names them). `None` for anything else,
/// and when the sender's account is erased. What is known stays with the case.
pub async fn sender_for_moderation(core: &Core, item_id: Uuid) -> AppResult<Option<Uuid>> {
    let mut conn = core.db.acquire().await?;
    keep(&mut conn, item_id, true).await?;
    Ok(sqlx::query_scalar("SELECT sender_id FROM ask_moderated WHERE item_id = $1 AND asked")
        .bind(item_id)
        .fetch_optional(&mut *conn)
        .await?
        .flatten())
}

/// Site moderation only: whether `user_id` sent `item_id` or got it, and so
/// must not be told who the other is, also when the item is gone.
pub async fn is_party_for_moderation(core: &Core, item_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM (SELECT sender_id, recipient_id FROM ask_moderated WHERE item_id = $1
                            UNION ALL SELECT sender_id, owner_id FROM ask_questions WHERE id = $1
                            UNION ALL SELECT sender_id, owner_id FROM ask_prompt_responses WHERE id = $1
                            UNION ALL SELECT sender_id, receiver_id FROM ask_flames WHERE id = $1) i
             WHERE $2 IN (sender_id, recipient_id))",
    )
    .bind(item_id)
    .bind(user_id)
    .fetch_one(&core.db)
    .await?)
}
