//! What site moderation asks about something sent without saying who sent it
//! (a question, a response to a prompt, a 🔥): who answers for it, and who is
//! involved and must not be told.
//!
//! To the site it is `SUBJECT_TYPE_RECEIVED_QUESTION`, and the resolver of
//! that names nobody as its owner, to staff as to its recipient
//! (`subjects.rs`). Site moderation gets the sender here instead, as the
//! hidden owner of a case (`tokuly_admin::HiddenOwners`): the case is about
//! them, a moderator who is not involved is shown them with a trace, and the
//! one who was asked, or who sent it, is shown nothing and decides nothing.
//! What the recipient made of it (`SUBJECT_TYPE_QUESTION`) is theirs, by name,
//! and none of this is asked about it.
//!
//! A case and an entry of the audit log outlive what they are about: a
//! question goes with its recipient's account and with the purge. So who
//! sent it and who got it is written down (`ask_moderated`) when a case is
//! opened about it and when staff look up its sender, and read from there
//! from then on. An erased account is in none of it.
//!
//! With `moderation_svc.rs` this is the only code that reads a sender.
use sqlx::PgConnection;
use tokuly_core::{prelude::*, subject::Authorship};
use tokuly_proto::common::SubjectType;

/// What an entry of the audit log is about that hides the two people of an
/// item from each other. A 🔥 is something received too, though no case is
/// about one.
pub(crate) fn subject(item_id: Uuid) -> (i32, Uuid) {
    (SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION as i32, item_id)
}

/// Writes down between whom `item_id` was sent, if nothing is written yet.
///
/// The item stays locked until its people are written down, and [`erase`] comes
/// after the erasure has been to the items: whichever of the two is second
/// finds what the first did, and an account that is gone is not written down.
async fn keep(conn: &mut PgConnection, item_id: Uuid) -> AppResult<()> {
    // An ID is a question's, a response's or a 🔥's: UUIDv7 from three tables.
    sqlx::query(
        "WITH question AS (
             SELECT sender_id, owner_id AS recipient_id, false AS vote FROM ask_questions WHERE id = $1 FOR SHARE
         ), response AS (
             SELECT sender_id, owner_id, false FROM ask_prompt_responses WHERE id = $1 FOR SHARE
         ), flame AS (
             SELECT sender_id, receiver_id, true FROM ask_flames WHERE id = $1 FOR SHARE
         )
         INSERT INTO ask_moderated (item_id, sender_id, recipient_id, vote)
         SELECT $1, existing_account(i.sender_id), existing_account(i.recipient_id), i.vote
         FROM (TABLE question UNION ALL TABLE response UNION ALL TABLE flame) i
         ON CONFLICT (item_id) DO NOTHING",
    )
    .bind(item_id)
    .execute(conn)
    .await?;
    Ok(())
}

/// Staff are about to be shown who sent `item_id`, or to open it as site
/// moderation: the entry of the audit log needs to know for good who is
/// involved.
pub(crate) async fn looked_at(core: &Core, item_id: Uuid) -> AppResult<()> {
    let mut conn = core.db.acquire().await?;
    keep(&mut conn, item_id).await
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

/// Site moderation only: a case is opened about `item_id` as it was received,
/// or it is taken down as that. A question or a response hides whoever sent it,
/// signed or not, and they answer for it. Nothing is known of anything else. What
/// is known stays with the case.
pub async fn authorship_for_moderation(core: &Core, item_id: Uuid) -> AppResult<Authorship> {
    let mut conn = core.db.acquire().await?;
    keep(&mut conn, item_id).await?;
    let sender: Option<Option<Uuid>> =
        sqlx::query_scalar("SELECT sender_id FROM ask_moderated WHERE item_id = $1 AND NOT vote")
            .bind(item_id)
            .fetch_optional(&mut *conn)
            .await?;
    Ok(sender.map_or_else(Authorship::default, Authorship::hidden))
}

/// Site moderation only: whether `user_id` sent `item_id` or got it, and so
/// must not be told who the other is, also when the item is gone.
pub async fn is_party_for_moderation(conn: &mut PgConnection, item_id: Uuid, user_id: Uuid) -> AppResult<bool> {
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
    .fetch_one(conn)
    .await?)
}
