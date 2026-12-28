//! What happens when things disappear: moderation takes content down, its
//! owner deletes it, an account is erased, one user blocks another, an
//! upload is deleted by force. These are the reactions to the events this domain consumes; every
//! one is idempotent, so a redelivered event changes nothing.
use sqlx::PgConnection;
use tokuly_core::{
    events,
    outbound::SubjectDeleted,
    prelude::*,
    takedown::{self, Kept, Restored},
};
use tokuly_media::assets;
use tokuly_proto::common::SubjectType;
use tokuly_social::graph;

use crate::{
    Engagement,
    comments::{
        counts::Repliers, image_holder, kept, lifecycle, lock_thread, lock_threads_of, status, write::comment_event,
    },
    effects::{Effects, MovedBy, Push},
    events::{COMMENT_DELETED, ContentRemoved, ReportResolved},
    reactions::{self, Stored},
    reports,
    stats::{self, Counter},
    subjects::SubjectKey,
};

/// Rows handled per transaction when an account's data is erased.
const ERASE_BATCH: i64 = 200;

/// Drops the engagement data that has one of these subjects as its target:
/// bookmarks, reactions, share counts and counters. Comments written on the
/// subjects are the caller's business.
///
/// The order is the one every change follows — bookmark collections (those
/// with everything a person saved first, then by ID), then the rows counted, then the statistics row — so a purge and a
/// user's tap on the same subject wait for each other instead of
/// deadlocking.
pub(crate) async fn forget_subjects(conn: &mut PgConnection, kind: i32, subject_ids: &[Uuid]) -> AppResult<()> {
    if subject_ids.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "SELECT id FROM bookmark_collections
         WHERE id IN (SELECT collection_id FROM bookmarks WHERE subject_type = $1 AND subject_id = ANY($2))
         ORDER BY is_default DESC, id FOR UPDATE",
    )
    .bind(kind)
    .bind(subject_ids)
    .execute(&mut *conn)
    .await?;
    sqlx::query(
        "WITH gone AS (
             DELETE FROM bookmarks WHERE subject_type = $1 AND subject_id = ANY($2) RETURNING collection_id
         )
         UPDATE bookmark_collections c SET item_count = GREATEST(c.item_count - g.items, 0)
         FROM (SELECT collection_id, count(*)::integer AS items FROM gone GROUP BY collection_id) g
         WHERE c.id = g.collection_id",
    )
    .bind(kind)
    .bind(subject_ids)
    .execute(&mut *conn)
    .await?;
    for table in ["reactions", "reaction_emoji_counts", "share_counts", "subject_stats"] {
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "DELETE FROM {table} WHERE subject_type = $1 AND subject_id = ANY($2)"
        )))
        .bind(kind)
        .bind(subject_ids)
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

/// Removes what was attached to a subject until `at`, when what it was went and
/// its ID stayed ([`tokuly_core::outbound::subject_emptied`]). What came since
/// is about what took its place, and stays, also when this is handled late or
/// twice. Shares alone are only counted, without when: they start over when
/// this is handled. The order is that of [`forget_subjects`].
async fn empty_subject(conn: &mut PgConnection, effects: &mut Effects, key: SubjectKey, at: Time) -> AppResult<()> {
    // A thread goes whole, with replies somebody was still writing.
    let comments: Vec<(Uuid, Uuid, i32)> = sqlx::query_as(
        "SELECT id, subject_owner_id, status FROM comments
         WHERE subject_type = $1 AND subject_id = $2
           AND (created_at <= $3 OR parent_id IN (SELECT id FROM comments
                                                  WHERE subject_type = $1 AND subject_id = $2 AND created_at <= $3))
         ORDER BY id FOR UPDATE",
    )
    .bind(key.kind)
    .bind(key.id)
    .bind(at)
    .fetch_all(&mut *conn)
    .await?;
    for (_, owner_id, _) in comments.iter().filter(|(_, _, state)| *state == status::HELD) {
        effects.review_queue(*owner_id);
    }
    let comment_ids: Vec<Uuid> = comments.into_iter().map(|(id, _, _)| id).collect();
    if !comment_ids.is_empty() {
        // What the people who read them read stays reportable, as when each is deleted.
        kept::keep_deleted(conn, &comment_ids).await?;
        lifecycle::release(conn, &comment_ids).await?;
        sqlx::query("DELETE FROM comments WHERE id = ANY($1)").bind(&comment_ids).execute(&mut *conn).await?;
    }

    sqlx::query(
        "SELECT id FROM bookmark_collections
         WHERE id IN (SELECT collection_id FROM bookmarks
                      WHERE subject_type = $1 AND subject_id = $2 AND created_at <= $3)
         ORDER BY is_default DESC, id FOR UPDATE",
    )
    .bind(key.kind)
    .bind(key.id)
    .bind(at)
    .execute(&mut *conn)
    .await?;
    for sql in [
        "WITH gone AS (
             DELETE FROM bookmarks WHERE subject_type = $1 AND subject_id = $2 AND created_at <= $3 RETURNING collection_id
         )
         UPDATE bookmark_collections c SET item_count = GREATEST(c.item_count - g.items, 0)
         FROM (SELECT collection_id, count(*)::integer AS items FROM gone GROUP BY collection_id) g
         WHERE c.id = g.collection_id",
        "DELETE FROM reactions WHERE subject_type = $1 AND subject_id = $2 AND created_at <= $3",
    ] {
        sqlx::query(sql).bind(key.kind).bind(key.id).bind(at).execute(&mut *conn).await?;
    }
    sqlx::query("DELETE FROM share_counts WHERE subject_type = $1 AND subject_id = $2")
        .bind(key.kind)
        .bind(key.id)
        .execute(&mut *conn)
        .await?;
    stats::recount(conn, &[key]).await?;
    sqlx::query("UPDATE subject_stats SET share_count = 0 WHERE subject_type = $1 AND subject_id = $2")
        .bind(key.kind)
        .bind(key.id)
        .execute(conn)
        .await?;
    Ok(())
}

/// What a takedown takes from this domain, and its reversal puts back: a
/// comment, and what hangs on any content. The texts kept of comments their
/// authors had removed do not come back.
pub(crate) const KEPT: &[Kept] = &[
    Kept {
        holders: COMMENT_HOLDERS,
        ends: &["pinned_at"],
        owner: Some("author_id"),
        ..Kept::content("engagement", "comments", SubjectType::SUBJECT_TYPE_COMMENT)
    },
    Kept { rows_are: Some(SubjectType::SUBJECT_TYPE_COMMENT), ..Kept::hanging("engagement", "comments") },
    Kept::hanging("engagement", "reactions"),
    Kept::hanging("engagement", "reaction_emoji_counts"),
    Kept::hanging("engagement", "bookmarks"),
    Kept::hanging("engagement", "share_counts"),
    Kept::hanging("engagement", "subject_stats"),
];

const COMMENT_HOLDERS: &[&str] = &["engagement:comment:"];

/// Removes everything attached to a subject that is gone: the comments on
/// it (with what hangs off them) and its own reactions, bookmarks, shares
/// and counters. Nobody is watching a removed subject, so nothing is pushed
/// except the review-queue count of owners who had comments waiting there.
pub(crate) async fn purge_subject(conn: &mut PgConnection, effects: &mut Effects, key: SubjectKey) -> AppResult<()> {
    let comments: Vec<(Uuid, Uuid, i32)> = sqlx::query_as(
        "SELECT id, subject_owner_id, status FROM comments WHERE subject_type = $1 AND subject_id = $2 ORDER BY id FOR UPDATE",
    )
    .bind(key.kind)
    .bind(key.id)
    .fetch_all(&mut *conn)
    .await?;
    if !comments.is_empty() {
        for (_, owner_id, _) in comments.iter().filter(|(_, _, state)| *state == status::HELD) {
            effects.review_queue(*owner_id);
        }
        let comment_ids: Vec<Uuid> = comments.iter().map(|(id, _, _)| *id).collect();
        lifecycle::release(conn, &comment_ids).await?;
        sqlx::query("DELETE FROM comments WHERE subject_type = $1 AND subject_id = $2")
            .bind(key.kind)
            .bind(key.id)
            .execute(&mut *conn)
            .await?;
    }
    kept::forget_subject(conn, key).await?;
    forget_subjects(conn, key.kind, &[key.id]).await
}

impl Engagement {
    /// `admin.content.removed`: a moderator took content down. A comment is
    /// deleted with its replies; for anything else, what this domain kept
    /// about it is purged. Either way the open reports about it are
    /// answered: action was taken. Not where it only went with other content:
    /// nobody decided about it, and its own case answers them.
    pub(crate) async fn on_content_removed(&self, removed: ContentRemoved, at: Time) -> AppResult<()> {
        let key = SubjectKey { kind: removed.subject_type, id: removed.subject_id };
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        if key.is_comment() {
            // Already gone (or the event came twice): nothing to delete. Nor where that was reversed since: it may be
            // back with the content it is on, whose events come in no order with its own.
            if !takedown::was_restored_after(&mut *tx, key.kind, key.id, at).await?
                && let Some((row, mut parent)) = lock_thread(&mut tx, key.id).await?
            {
                lifecycle::delete(&mut tx, &mut effects, &row, parent.as_mut()).await?;
                events::emit(
                    &mut *tx,
                    COMMENT_DELETED,
                    Key::of("comment", row.id),
                    removed.moderator_id,
                    &comment_event(&row),
                )
                .await?;
            }
            // What its author had removed goes too, also when they deleted
            // the comment before the moderators got to it.
            kept::forget(&mut tx, &[key.id]).await?;
        } else {
            purge_subject(&mut tx, &mut effects, key).await?;
        }
        if !removed.part {
            reports::resolve_for_subject(&mut tx, key).await?;
        }
        tx.commit().await?;
        self.subject_gone(key, effects).await;
        Ok(())
    }

    /// `admin.content.restored`: the comments, reactions, bookmarks and
    /// counters of the content are back; a comment takes its place in its
    /// thread and in the counts again (its pin does not come back). Whoever
    /// erased their account meanwhile is no longer in any number.
    pub(crate) async fn on_content_restored(&self, restored: Restored) -> AppResult<()> {
        let key = SubjectKey { kind: restored.subject_type, id: restored.subject_id };
        let blocked = self.blocked_among_kept(restored.action_id).await?;
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        // Which collections get entries back: read before the copies go.
        let collections: Vec<Uuid> =
            takedown::values(&mut tx, restored.action_id, "bookmarks", "collection_id").await?;
        let comments = takedown::values(&mut tx, restored.action_id, "comments", "id").await?;
        // What the content's own domain has on its row or puts back with it: the numbers at
        // the takedown, and what was added since the content is back there.
        let mut told = stats::copied_counts(&mut tx, key).await?;
        for row in takedown::kept_rows(&mut tx, restored.action_id, "subject_stats").await? {
            if row["subject_type"] == key.kind && row["subject_id"] == key.id.to_string() {
                told.0 += row["like_count"].as_i64().unwrap_or_default();
                told.1 += row["comment_count"].as_i64().unwrap_or_default();
                told.2 += row["bookmark_count"].as_i64().unwrap_or_default();
            }
        }
        if takedown::put_back(&mut tx, restored.action_id, "engagement", &[]).await? == 0 {
            // It may have gone to the takedown that has the content, to be put back with that.
            tx.commit().await?;
            return Ok(());
        }
        sqlx::query("SELECT id FROM bookmark_collections WHERE id = ANY($1) ORDER BY is_default DESC, id FOR UPDATE")
            .bind(&collections)
            .execute(&mut *tx)
            .await?;
        // The replies to an erased account's comments stayed away with those.
        let missing: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM unnest($1::uuid[]) AS k(id) WHERE NOT EXISTS (SELECT 1 FROM comments c WHERE c.id = k.id)",
        )
        .bind(&comments)
        .fetch_all(&mut *tx)
        .await?;
        for comment_id in &missing {
            assets::detach_holder(&mut tx, &image_holder(*comment_id)).await?;
        }
        forget_subjects(&mut tx, SubjectType::SUBJECT_TYPE_COMMENT as i32, &missing).await?;
        let mut keys: Vec<SubjectKey> =
            comments.into_iter().filter(|id| !missing.contains(id)).map(SubjectKey::of_comment).collect();
        if !key.is_comment() {
            keys.push(key);
        }
        stats::recount(&mut tx, &keys).await?;
        if !key.is_comment() {
            let (likes, comments, bookmarks) = stats::copied_counts(&mut tx, key).await?;
            for (counter, delta) in [
                (Counter::Like, likes - told.0),
                (Counter::Comment, comments - told.1),
                (Counter::Bookmark, bookmarks - told.2),
            ] {
                if delta != 0 {
                    effects.count(key, counter, delta);
                    effects.moved_by_anyone(key);
                }
            }
        }
        sqlx::query(
            "UPDATE bookmark_collections c SET item_count = (SELECT count(*) FROM bookmarks b WHERE b.collection_id = c.id)
             WHERE c.id = ANY($1)",
        )
        .bind(&collections)
        .execute(&mut *tx)
        .await?;
        if key.is_comment()
            && let Some((row, mut parent)) = lock_thread(&mut tx, key.id).await?
        {
            lifecycle::put_back(&mut tx, &mut effects, &row, parent.as_mut()).await?;
        }
        // What a block would have hidden, had the comments been there.
        for (owner_id, author_id) in blocked {
            while lifecycle::hide_comments_of(&mut tx, &mut effects, owner_id, author_id, None).await?
                == lifecycle::HIDE_BATCH
            {}
        }
        tx.commit().await?;
        self.apply(effects).await;
        Ok(())
    }

    /// `(owner, author)` of the comments kept of a takedown where a block
    /// stands between the two by now.
    async fn blocked_among_kept(&self, action_id: Uuid) -> AppResult<Vec<(Uuid, Uuid)>> {
        let (owners, authors) = {
            let mut conn = self.core.db.acquire().await?;
            (
                takedown::values(&mut conn, action_id, "comments", "subject_owner_id").await?,
                takedown::values(&mut conn, action_id, "comments", "author_id").await?,
            )
        };
        let mut blocked = Vec::new();
        for owner_id in owners {
            let hidden = graph::blocked_ids_either(&self.core, owner_id).await?;
            blocked.extend(authors.iter().filter(|author| hidden.contains(author)).map(|author| (owner_id, *author)));
        }
        Ok(blocked)
    }

    /// `subject.deleted`: the owning domain deleted content for good (its
    /// owner did, or a moderator, or a retention timer). What this domain
    /// kept about it is purged, as for a takedown — a second delivery, or
    /// the takedown's own event for the same content, finds nothing left.
    ///
    /// Reports about it are not answered: a deletion by the owner is no
    /// decision of the moderation team, whose case keeps what was reported.
    /// Comments are this domain's own subjects and are never announced
    /// this way.
    pub(crate) async fn on_subject_deleted(&self, deleted: SubjectDeleted, at: Time) -> AppResult<()> {
        let key = SubjectKey { kind: deleted.subject_type, id: deleted.subject_id };
        if key.is_comment() {
            return Ok(());
        }
        // Deleted by a takedown that was reversed since: it is back.
        if takedown::was_restored_after(&self.core.db, key.kind, key.id, at).await? {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        purge_subject(&mut tx, &mut effects, key).await?;
        reports::withhold_message(&mut tx, key).await?;
        tx.commit().await?;
        self.subject_gone(key, effects).await;
        Ok(())
    }

    /// `subject.emptied`: what the subject was is gone for good, and its ID may
    /// hold something else by now. As [`Self::on_subject_deleted`], for what was
    /// there when that was said. Its owner keeps its own copies of the counters
    /// and started them over itself.
    pub(crate) async fn on_subject_emptied(&self, emptied: SubjectDeleted, at: Time) -> AppResult<()> {
        let key = SubjectKey { kind: emptied.subject_type, id: emptied.subject_id };
        if key.is_comment() {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        empty_subject(&mut tx, &mut effects, key, at).await?;
        tx.commit().await?;
        self.apply(effects).await;
        // What went is of many people, so whoever follows what took its place reads its numbers again; the others
        // are let go.
        self.counters_dirty(key, MovedBy { anyone: true, ..MovedBy::default() }).await;
        self.core.rt.recheck_topic(&key.topic()).await;
        Ok(())
    }

    /// After the purge of a subject committed: its effects, and for
    /// anything but a comment the end of its topic — whoever followed its
    /// counters stops.
    async fn subject_gone(&self, key: SubjectKey, effects: Effects) {
        self.apply(effects).await;
        if !key.is_comment() {
            self.core.rt.close_topic(&key.topic()).await;
        }
    }

    /// `admin.report.resolved`: the moderation team decided about reports.
    pub(crate) async fn on_report_resolved(&self, resolved: ReportResolved) -> AppResult<()> {
        self.resolve_reports(&resolved.report_ids, resolved.action_taken).await?;
        Ok(())
    }

    /// `social.user.blocked`: what either of the two wrote on the other's
    /// subjects leaves public view (and the review queue) for everyone, not
    /// just for the two of them. The blocked user's comments, because the
    /// blocker asked not to deal with them; the blocker's own, because the
    /// owner of the content could no longer see, hide or delete them.
    /// Lifting the block brings nothing back by itself; the owner can
    /// approve the comments again — so an event that arrives late or twice,
    /// after the block was lifted, changes nothing.
    pub(crate) async fn on_user_blocked(&self, blocker_id: Uuid, blocked_id: Uuid) -> AppResult<()> {
        if !graph::is_blocked_either(&self.core, blocker_id, blocked_id).await? {
            return Ok(());
        }
        for (owner_id, author_id) in [(blocker_id, blocked_id), (blocked_id, blocker_id)] {
            self.hide_all_comments_of(owner_id, author_id, None).await?;
        }
        self.recheck_subject_topics(blocker_id, blocked_id).await;
        Ok(())
    }

    /// Hides what `author_id` wrote on the subjects of `owner_id` (see
    /// [`lifecycle::hide_comments_of`]), a batch per transaction, so one
    /// prolific commenter does not hold locks for long. A redelivered event
    /// picks up where the last one stopped.
    pub(crate) async fn hide_all_comments_of(
        &self,
        owner_id: Uuid,
        author_id: Uuid,
        identity: Option<Option<Uuid>>,
    ) -> AppResult<()> {
        loop {
            let mut tx = self.core.db.begin().await?;
            let mut effects = Effects::default();
            let handled = lifecycle::hide_comments_of(&mut tx, &mut effects, owner_id, author_id, identity).await?;
            tx.commit().await?;
            self.apply(effects).await;
            if handled < lifecycle::HIDE_BATCH {
                return Ok(());
            }
        }
    }

    /// `social.friend.removed`: friends-only subjects of either are no
    /// longer the other's to follow.
    pub(crate) async fn on_friend_removed(&self, user_id: Uuid, friend_id: Uuid) {
        self.recheck_subject_topics(user_id, friend_id).await;
    }

    /// Each of the two may follow `subject:` topics of the other's things;
    /// whether they still may is the subject's owner domain's call, which
    /// the gateway asks through the guard.
    async fn recheck_subject_topics(&self, a: Uuid, b: Uuid) {
        self.core.rt.revoke_prefix(a, crate::subjects::TOPIC_KIND).await;
        self.core.rt.revoke_prefix(b, crate::subjects::TOPIC_KIND).await;
    }

    /// `media.asset.deleted`: the picture of a comment is gone. A comment
    /// that was only the picture goes with it; one with text loses the
    /// picture and stays.
    ///
    /// A safety net: a comment holds its upload, so this only happens when
    /// some domain deleted the upload regardless of holders (a takedown).
    pub(crate) async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let comment_ids: Vec<Uuid> =
            sqlx::query_scalar("SELECT id FROM comments WHERE image_asset_id = $1 ORDER BY id")
                .bind(asset_id)
                .fetch_all(&self.core.db)
                .await?;
        for comment_id in comment_ids {
            let mut tx = self.core.db.begin().await?;
            let mut effects = Effects::default();
            let Some((row, mut parent)) = lock_thread(&mut tx, comment_id).await? else { continue };
            if row.image_asset_id != Some(asset_id) {
                continue;
            }
            if row.text.is_empty() {
                lifecycle::delete(&mut tx, &mut effects, &row, parent.as_mut()).await?;
                events::emit(&mut *tx, COMMENT_DELETED, Key::of("comment", row.id), None, &comment_event(&row)).await?;
            } else {
                sqlx::query("UPDATE comments SET image = NULL, image_asset_id = NULL WHERE id = $1")
                    .bind(row.id)
                    .execute(&mut *tx)
                    .await?;
                assets::detach(&mut tx, asset_id, &image_holder(row.id)).await?;
                if row.in_public_view(parent.as_ref()) {
                    effects.push(Push::Updated { key: row.key(), comment_id: row.id, under: Repliers::default() });
                }
            }
            tx.commit().await?;
            self.apply(effects).await;
        }
        Ok(())
    }

    /// `identity.user.deleted`: erases what the account left in this
    /// domain — its comments (with the replies below them) and the texts
    /// kept of them, reactions and reaction settings, bookmarks, reports,
    /// moderation rules, blocks and mutes — and everything
    /// other people left on the subjects it owned, which the owning domains
    /// delete at the same moment.
    ///
    /// Works in batches, one transaction each, so a prolific account does
    /// not hold locks for long; a redelivery picks up where the last one
    /// stopped.
    pub(crate) async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        self.erase_comments_of(user_id).await?;
        self.erase_reactions_of(user_id).await?;
        self.erase_bookmarks_of(user_id).await?;
        self.erase_subjects_of(user_id).await?;

        let mut tx = self.core.db.begin().await?;
        // All of them first, in one order: two who reported each other may be erased at once.
        sqlx::query(
            "SELECT 1 FROM reports WHERE reporter_id = $1 OR subject_owner_id = $1 OR (subject_type = 1 AND subject_id = $1)
             ORDER BY id FOR UPDATE",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        reports::end_about_account(&mut tx, user_id).await?;
        for sql in [
            "DELETE FROM reports WHERE reporter_id = $1",
            // Reports about what they made stay with the moderation team, without the name.
            "UPDATE reports SET subject_owner_id = NULL WHERE subject_owner_id = $1",
            "DELETE FROM comment_mentions WHERE user_id = $1",
            "DELETE FROM comment_settings WHERE user_id = $1",
            "DELETE FROM comment_blocks WHERE owner_id = $1 OR blocked_user_id = $1",
            "DELETE FROM comment_removed_texts WHERE author_id = $1",
            "DELETE FROM reaction_settings WHERE user_id = $1",
            "DELETE FROM engagement_mutes WHERE user_id = $1 OR muted_user_id = $1",
        ] {
            sqlx::query(sql).bind(user_id).execute(&mut *tx).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    async fn erase_comments_of(&self, user_id: Uuid) -> AppResult<()> {
        loop {
            // Oldest first, so threads go before the replies inside them.
            let comment_ids: Vec<Uuid> =
                sqlx::query_scalar("SELECT id FROM comments WHERE author_id = $1 ORDER BY id LIMIT $2")
                    .bind(user_id)
                    .bind(ERASE_BATCH)
                    .fetch_all(&self.core.db)
                    .await?;
            if comment_ids.is_empty() {
                return Ok(());
            }
            let mut tx = self.core.db.begin().await?;
            let mut effects = Effects::of_an_erased_account();
            lock_threads_of(&mut tx, &comment_ids).await?;
            for comment_id in comment_ids {
                if let Some((row, mut parent)) = lock_thread(&mut tx, comment_id).await? {
                    lifecycle::delete(&mut tx, &mut effects, &row, parent.as_mut()).await?;
                }
            }
            tx.commit().await?;
            self.apply(effects).await;
        }
    }

    async fn erase_reactions_of(&self, user_id: Uuid) -> AppResult<()> {
        loop {
            let mut tx = self.core.db.begin().await?;
            let mut effects = Effects::of_an_erased_account();
            // Subjects are handled in one order by everyone who handles several.
            let batch: Vec<(i32, Uuid)> = sqlx::query_as(
                "SELECT DISTINCT subject_type, subject_id FROM reactions WHERE user_id = $1 ORDER BY subject_type, subject_id LIMIT $2",
            )
            .bind(user_id)
            .bind(ERASE_BATCH)
            .fetch_all(&mut *tx)
            .await?;
            if batch.is_empty() {
                return Ok(());
            }
            // Liked comments are locked before their reactions go, as in every other change to them.
            let comment_ids: Vec<Uuid> = batch
                .iter()
                .map(|(kind, id)| SubjectKey { kind: *kind, id: *id })
                .filter(SubjectKey::is_comment)
                .map(|key| key.id)
                .collect();
            sqlx::query("SELECT id FROM comments WHERE id = ANY($1) ORDER BY id FOR UPDATE")
                .bind(&comment_ids)
                .execute(&mut *tx)
                .await?;
            let (kinds, ids): (Vec<i32>, Vec<Uuid>) = batch.into_iter().unzip();
            let mut removed: Vec<(i32, Uuid, i32, String)> = sqlx::query_as(
                "DELETE FROM reactions
                 WHERE user_id = $1 AND (subject_type, subject_id) IN (SELECT * FROM unnest($2::integer[], $3::uuid[]))
                 RETURNING subject_type, subject_id, kind, emoji",
            )
            .bind(user_id)
            .bind(&kinds)
            .bind(&ids)
            .fetch_all(&mut *tx)
            .await?;
            // Subject by subject, each in one go: its per-emoji counts in name order, its statistics row last.
            removed.sort();
            for group in removed.chunk_by(|a, b| (a.0, a.1) == (b.0, b.1)) {
                let key = SubjectKey { kind: group[0].0, id: group[0].1 };
                let gone: Vec<Stored> =
                    group.iter().map(|(_, _, kind, emoji)| Stored { kind: *kind, emoji: emoji.clone() }).collect();
                reactions::uncount(&mut tx, &mut effects, key, &gone).await?;
            }
            tx.commit().await?;
            self.apply(effects).await;
        }
    }

    async fn erase_bookmarks_of(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        // Collections first, then the counters of what they held.
        sqlx::query("SELECT id FROM bookmark_collections WHERE user_id = $1 ORDER BY is_default DESC, id FOR UPDATE")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        // A subject is saved when it is in the collection with everything.
        let saved: Vec<(i32, Uuid)> = sqlx::query_as(
            "SELECT b.subject_type, b.subject_id FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
             WHERE c.user_id = $1 AND c.is_default ORDER BY b.subject_type, b.subject_id",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        for (kind, id) in saved {
            let key = SubjectKey { kind, id };
            stats::add(&mut tx, key, None, Counter::Bookmark, -1).await?;
            effects.count(key, Counter::Bookmark, -1);
        }
        sqlx::query("DELETE FROM bookmark_collections WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        tx.commit().await?;
        self.apply(effects).await;
        Ok(())
    }

    /// Purges what was attached to the subjects the account owned.
    async fn erase_subjects_of(&self, user_id: Uuid) -> AppResult<()> {
        loop {
            // Subjects with numbers, and subjects that only have comments
            // waiting for review (those have no numbers yet).
            let subjects: Vec<(i32, Uuid)> = sqlx::query_as(
                "SELECT subject_type, subject_id FROM subject_stats WHERE owner_id = $1
                 UNION
                 SELECT subject_type, subject_id FROM comments WHERE subject_owner_id = $1
                 ORDER BY subject_type, subject_id LIMIT $2",
            )
            .bind(user_id)
            .bind(ERASE_BATCH)
            .fetch_all(&self.core.db)
            .await?;
            if subjects.is_empty() {
                return Ok(());
            }
            let mut tx = self.core.db.begin().await?;
            let mut effects = Effects::default();
            for (kind, id) in subjects {
                purge_subject(&mut tx, &mut effects, SubjectKey { kind, id }).await?;
            }
            tx.commit().await?;
            self.apply(effects).await;
        }
    }
}
