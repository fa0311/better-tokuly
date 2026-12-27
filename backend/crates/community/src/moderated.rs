//! What site moderation asks about a post in an anonymous channel: who wrote it,
//! and who is involved and must not be told.
//!
//! A case outlives what it is about: a post is purged after a while, a closed
//! community goes entirely, and an upload can have left its post before
//! screening looks at it. So it is written down (`community_moderated`) which
//! post a case is about, when the case is opened, and which post showed an
//! upload, when it is posted. Who is involved in a thread is read from the
//! thread as long as it is there, and written down before anything of it is
//! purged. An upload that no case was asked about is forgotten when it is gone.
//!
//! A post outlives the account of its author. An account that is erased is not
//! written down (`existing_account`), and is taken out ([`ERASE`]).
use sqlx::PgConnection;
use tokuly_core::{prelude::*, subject::Authorship};
use tokuly_proto::common::SubjectType;

use crate::{Community, moderation::PARTIES};

const THREAD: SubjectType = SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD;
const REPLY: SubjectType = SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY;
const UPLOAD: SubjectType = SubjectType::SUBJECT_TYPE_UPLOAD;

/// `author`'s anonymous post in `thread_id` shows these uploads.
pub(crate) async fn keep_uploads(
    conn: &mut PgConnection,
    thread_id: Uuid,
    post_id: Uuid,
    author: Uuid,
    uploads: &[Uuid],
) -> AppResult<()> {
    if uploads.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, asked)
         SELECT $1, asset_id, $3, $4, existing_account($5), false FROM unnest($2::uuid[]) AS asset_id
         ON CONFLICT DO NOTHING",
    )
    .bind(UPLOAD as i32)
    .bind(uploads)
    .bind(post_id)
    .bind(thread_id)
    .bind(author)
    .execute(conn)
    .await?;
    Ok(())
}

/// Before mentions and reports of a thread go: who is involved, for the cases
/// about it.
pub(crate) async fn keep_parties(conn: &mut PgConnection, thread_id: Uuid) -> AppResult<()> {
    // Asked of the posts, which hold their author when the account is erased:
    // whoever is mentioned or answered there, or reported it, stays involved.
    let posts: Vec<(Option<Uuid>, Vec<Uuid>)> = sqlx::query_as(
        "SELECT COALESCE(t.author_id, r.author_id, k.author_id), array_agg(DISTINCT k.post_id)
         FROM community_moderated k
         LEFT JOIN community_threads t ON t.id = k.post_id LEFT JOIN community_replies r ON r.id = k.post_id
         WHERE k.thread_id = $1 GROUP BY 1",
    )
    .bind(thread_id)
    .fetch_all(&mut *conn)
    .await?;
    for (author, post_ids) in posts {
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE community_moderated k
             SET there = existing_accounts(ARRAY(SELECT unnest(k.there) UNION SELECT user_id FROM ({PARTIES}) p))
             WHERE k.thread_id = $1 AND k.post_id = ANY($5)"
        )))
        .bind(thread_id)
        .bind(author)
        .bind(THREAD as i32)
        .bind(REPLY as i32)
        .bind(post_ids)
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

/// The upload is gone: no case can be opened about it any more.
pub(crate) async fn forget_upload(core: &Core, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM community_moderated WHERE subject_type = $1 AND subject_id = $2 AND NOT asked")
        .bind(UPLOAD as i32)
        .bind(asset_id)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// An erased account is nobody's author and involved in nothing.
pub(crate) const ERASE: &str = "UPDATE community_moderated
     SET there = array_remove(there, $1), author_id = NULLIF(author_id, $1)
     WHERE author_id = $1 OR $1 = ANY(there)";

#[derive(sqlx::FromRow)]
struct Kept {
    thread_id: Uuid,
    author_id: Option<Uuid>,
    there: bool,
}

impl Community {
    /// Site moderation only: a case is opened about this post, or about an
    /// upload. What it needs stays with it. Nothing for a post that names its
    /// author.
    pub async fn asked_for_moderation(&self, subject_type: SubjectType, subject_id: Uuid) -> AppResult<()> {
        let keep = match subject_type {
            THREAD => {
                "INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, asked)
                 SELECT $1, id, id, id, existing_account(author_id), true FROM community_threads WHERE id = $2 AND anonymous
                 ON CONFLICT DO NOTHING"
            }
            REPLY => {
                "INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, asked)
                 SELECT $1, id, id, thread_id, existing_account(author_id), true FROM community_replies WHERE id = $2 AND anonymous
                 ON CONFLICT DO NOTHING"
            }
            UPLOAD => {
                "UPDATE community_moderated SET asked = true WHERE subject_type = $1 AND subject_id = $2 AND NOT asked"
            }
            _ => return Ok(()),
        };
        sqlx::query(keep).bind(subject_type as i32).bind(subject_id).execute(&self.core.db).await?;
        Ok(())
    }

    /// Who answers for a subject of this domain: the author of a thread or
    /// a reply, the organiser of an event, the owner of a community, removed
    /// ones included while they are retained. A post in an anonymous channel
    /// hides its author, also after it was purged and nothing says who they were.
    ///
    /// **For site moderation only.** For a post in an anonymous channel this
    /// is the one way to its author besides `RevealAuthor`: the subject
    /// resolvers name nobody, so that nothing a member can do (liking,
    /// blocking, watching counters) depends on who wrote it. Never pass the
    /// answer to anything a member can read.
    pub async fn authorship_for_moderation(
        &self,
        subject_type: SubjectType,
        subject_id: Uuid,
    ) -> AppResult<Authorship> {
        let named = async |owner: &'static str| -> AppResult<Authorship> {
            let owner = sqlx::query_scalar(owner).bind(subject_id).fetch_optional(&self.core.db).await?;
            Ok(Authorship::named(owner))
        };
        let post = match subject_type {
            SubjectType::SUBJECT_TYPE_COMMUNITY => {
                return named("SELECT owner_id FROM communities WHERE id = $1 AND purged_at IS NULL").await;
            }
            SubjectType::SUBJECT_TYPE_COMMUNITY_EVENT => {
                return named("SELECT organizer_id FROM community_events WHERE id = $1 AND purged_at IS NULL").await;
            }
            THREAD => {
                "SELECT anonymous, CASE WHEN purged_at IS NULL THEN author_id END FROM community_threads WHERE id = $1"
            }
            REPLY => {
                "SELECT anonymous, CASE WHEN purged_at IS NULL THEN author_id END FROM community_replies WHERE id = $1"
            }
            _ => return Ok(Authorship::default()),
        };
        let there: Option<(bool, Option<Uuid>)> =
            sqlx::query_as(post).bind(subject_id).fetch_optional(&self.core.db).await?;
        if let Some((hidden, account)) = there {
            return Ok(Authorship { hidden, account });
        }
        // Gone with its community. Only anonymous posts are written down.
        let hidden = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM community_moderated WHERE subject_type = $1 AND subject_id = $2)",
        )
        .bind(subject_type as i32)
        .bind(subject_id)
        .fetch_one(&self.core.db)
        .await?;
        Ok(Authorship { hidden, account: None })
    }

    /// [`Self::is_party`] for site moderation, which knows a post or an upload
    /// by its subject: whether `user_id` is involved in it and so must not be
    /// told who wrote it, also when it was deleted or purged. `false` for
    /// anything that is no anonymous post of this domain and no upload of one.
    pub async fn is_party_for_moderation(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<bool> {
        let posts: Vec<Kept> = sqlx::query_as(
            // The post holds its author when their account is erased: whoever they
            // mentioned or answered there, or who reported it, stays involved.
            "SELECT k.thread_id, COALESCE(t.author_id, r.author_id, k.author_id) AS author_id, $3 = ANY(k.there) AS there
             FROM community_moderated k
             LEFT JOIN community_threads t ON t.id = k.post_id LEFT JOIN community_replies r ON r.id = k.post_id
             WHERE k.subject_type = $1 AND k.subject_id = $2
             UNION ALL SELECT id, author_id, false FROM community_threads WHERE $1 = $4 AND id = $2
             UNION ALL SELECT thread_id, author_id, false FROM community_replies WHERE $1 = $5 AND id = $2",
        )
        .bind(subject_type as i32)
        .bind(subject_id)
        .bind(user_id)
        .bind(THREAD as i32)
        .bind(REPLY as i32)
        .fetch_all(&mut *conn)
        .await?;
        for post in posts {
            if post.there || post.author_id == Some(user_id) {
                return Ok(true);
            }
            if self.is_party(&mut *conn, user_id, post.thread_id, post.author_id).await? {
                return Ok(true);
            }
        }
        Ok(false)
    }
}
