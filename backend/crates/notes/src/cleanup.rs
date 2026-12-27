//! What happens when things disappear or relationships break: an account
//! is erased, moderation takes content down, an upload is deleted by force,
//! one user blocks another. These are the reactions to the events the notes
//! domain consumes; every one is idempotent.
use tokuly_core::{
    outbound,
    prelude::*,
    takedown::{self, Kept, Restored},
};
use tokuly_proto::{common::SubjectType, media::Attachment, notes::StoryItem};
use tokuly_social::lock_copies::{Hold, bring_in_line};

use crate::{
    Notes, answers, authors,
    events::{ContentRemoved, RemovalReason},
    model::{NOTE_COLUMNS, NoteRow, STORY_COLUMNS, StoryRow, item_media, to_json},
    note_counts::{self, Moved},
    posting::search_doc,
    visibility,
};

/// Notes and stories deleted per transaction when an account is erased.
const ERASE_BATCH: i64 = 200;

/// What a takedown of a note or a story takes from this domain, and its reversal puts back.
pub(crate) const KEPT: &[Kept] = &[
    Kept { holders: &["notes:note:"], ..Kept::content("notes", "notes", SubjectType::SUBJECT_TYPE_NOTE) },
    Kept { holders: &["notes:story:"], ..Kept::content("notes", "stories", SubjectType::SUBJECT_TYPE_STORY) },
];

impl Notes {
    /// `identity.user.deleted`: erases what the account left in this
    /// domain — its notes and stories with everything on them, its likes,
    /// renotes, story views and reactions (the counters they added go down
    /// again), its place in other people's mentions and close-friends
    /// audiences, its highlights, its agreement to the rules and whom it
    /// read on other servers.
    ///
    /// Replies other people wrote to the erased notes stay; they show what
    /// they answered as unavailable.
    pub(crate) async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let db = &self.core.db;
        // Drafts first: their uploads are let go of with them.
        loop {
            let mut tx = db.begin().await?;
            let ids: Vec<Uuid> =
                sqlx::query_scalar("DELETE FROM note_drafts WHERE id IN (SELECT id FROM note_drafts WHERE author_id = $1 LIMIT $2) RETURNING id")
                    .bind(user_id)
                    .bind(ERASE_BATCH)
                    .fetch_all(&mut *tx)
                    .await?;
            for id in &ids {
                tokuly_media::assets::detach_holders(&mut tx, &crate::model::draft_holders(*id)).await?;
            }
            tx.commit().await?;
            if (ids.len() as i64) < ERASE_BATCH {
                break;
            }
        }
        loop {
            let mut tx = db.begin().await?;
            let ids: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM notes WHERE author_id = $1 ORDER BY id LIMIT $2")
                .bind(user_id)
                .bind(ERASE_BATCH)
                .fetch_all(&mut *tx)
                .await?;
            if ids.is_empty() {
                break;
            }
            let removed = self.delete_notes(&mut tx, &ids, RemovalReason::AccountDeleted, Some(user_id)).await?;
            tx.commit().await?;
            self.announce_removed(removed).await;
        }
        loop {
            let mut tx = db.begin().await?;
            let ids: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM stories WHERE owner_id = $1 ORDER BY id LIMIT $2")
                .bind(user_id)
                .bind(ERASE_BATCH)
                .fetch_all(&mut *tx)
                .await?;
            if ids.is_empty() {
                break;
            }
            // Not announced: the account's friendships are gone with it.
            self.delete_stories(&mut tx, &ids, RemovalReason::AccountDeleted, Some(user_id)).await?;
            tx.commit().await?;
        }

        self.erase_channels_of(user_id).await?;
        self.erase_clips_of(user_id).await?;

        // What the user did to other people's content. The numbers of the notes
        // move with their likes and renotes.
        loop {
            let mut tx = db.begin().await?;
            // No pass is halfway through them.
            authors::lock_author(&mut tx, user_id, Hold::Pass).await?;
            let notes: Vec<Uuid> = sqlx::query_scalar(
                "SELECT note_id FROM note_likes WHERE user_id = $1
                 UNION SELECT note_id FROM note_renotes WHERE user_id = $1 LIMIT $2",
            )
            .bind(user_id)
            .bind(ERASE_BATCH)
            .fetch_all(&mut *tx)
            .await?;
            if notes.is_empty() {
                break;
            }
            note_counts::lock_notes(&mut tx, &notes).await?;
            for sql in [
                "DELETE FROM note_likes WHERE user_id = $1 AND note_id = ANY($2)",
                "DELETE FROM note_renotes WHERE user_id = $1 AND note_id = ANY($2)",
            ] {
                sqlx::query(sql).bind(user_id).bind(&notes).execute(&mut *tx).await?;
            }
            tx.commit().await?;
            self.push_moved(Moved { outdated: notes.into_iter().collect(), ..Default::default() }).await;
        }

        let mut tx = db.begin().await?;
        // A user has at most one view per story, so each is worth one.
        sqlx::query(
            "WITH gone AS (DELETE FROM story_views WHERE viewer_id = $1 RETURNING story_id, reaction)
             UPDATE stories s
             SET view_count = GREATEST(s.view_count - 1, 0),
                 reaction_count = GREATEST(s.reaction_count - (gone.reaction <> '')::int, 0)
             FROM gone WHERE s.id = gone.story_id",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        // Mentions of the user become plain text again.
        sqlx::query(
            "UPDATE notes n
             SET mentions = (SELECT COALESCE(jsonb_agg(m.value), '[]'::jsonb) FROM jsonb_array_elements(n.mentions) AS m(value)
                             WHERE m.value ->> 'userId' IS DISTINCT FROM $1::text)
             WHERE n.id IN (SELECT note_id FROM note_mentions WHERE user_id = $1)",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        // A direct note to the user is addressed to the others it names.
        let direct: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM notes WHERE direct_user_ids @> ARRAY[$1]::uuid[]")
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
        note_counts::lock_around(&mut tx, &direct).await?;
        sqlx::query("UPDATE notes SET direct_user_ids = array_remove(direct_user_ids, $1) WHERE id = ANY($2)")
            .bind(user_id)
            .bind(&direct)
            .execute(&mut *tx)
            .await?;
        // Their votes stay counted: a count that moves when an account goes
        // away would say who voted. Who voted for what goes.
        for sql in [
            "DELETE FROM note_poll_votes WHERE user_id = $1",
            "DELETE FROM note_remote_poll_votes WHERE user_id = $1",
            "DELETE FROM note_muted_words WHERE user_id = $1",
            "DELETE FROM note_thread_mutes WHERE user_id = $1",
            "DELETE FROM note_renote_mutes WHERE user_id = $1 OR target_id = $1",
            "DELETE FROM note_authors WHERE user_id = $1",
            "DELETE FROM note_mentions WHERE user_id = $1",
            "DELETE FROM note_recipients WHERE user_id = $1",
            "DELETE FROM story_audience WHERE user_id = $1",
            "DELETE FROM story_highlights WHERE owner_id = $1",
            "DELETE FROM note_rule_agreements WHERE user_id = $1",
        ] {
            sqlx::query(sql).bind(user_id).execute(&mut *tx).await?;
        }
        tx.commit().await?;
        self.erase_lists_and_antennas(user_id).await?;
        self.forget_remote_reader(user_id).await?;
        Ok(())
    }

    /// `admin.content.removed`: a moderator took a note or a story down.
    /// It is deleted like its author would delete it; the admin domain has
    /// already told the author. Unknown or already removed subjects, and
    /// subject types of other domains, are done.
    pub(crate) async fn on_content_removed(&self, removal: ContentRemoved) -> AppResult<()> {
        let note = SubjectType::SUBJECT_TYPE_NOTE as i32;
        let story = SubjectType::SUBJECT_TYPE_STORY as i32;
        if removal.subject_type == note {
            // A post from another server is hidden for good instead.
            if self.remove_remote(removal.subject_id).await? {
                return Ok(());
            }
            let mut tx = self.core.db.begin().await?;
            let removed = self
                .delete_notes(&mut tx, &[removal.subject_id], RemovalReason::Moderation, removal.moderator_id)
                .await?;
            tx.commit().await?;
            self.announce_removed(removed).await;
        } else if removal.subject_type == story {
            let mut tx = self.core.db.begin().await?;
            let removed = self
                .delete_stories(&mut tx, &[removal.subject_id], RemovalReason::Moderation, removal.moderator_id)
                .await?;
            tx.commit().await?;
            self.announce_removed_stories(removed).await;
        }
        Ok(())
    }

    /// `admin.content.restored`: the takedown of a note or a story was
    /// reversed. It is back with its likes, renotes and votes, counted again
    /// where it was counted, and found again; nobody is told a second time.
    /// Other servers were told to delete it and are not told again.
    pub(crate) async fn on_content_restored(&self, restored: Restored) -> AppResult<()> {
        let author = {
            let mut conn = self.core.db.acquire().await?;
            takedown::values(&mut conn, restored.action_id, "notes", "author_id").await?.first().copied()
        };
        let author = match author {
            Some(author) => Some(tokuly_identity::summary(&self.core, author).await?),
            None => None,
        };
        // Listed as its author's notes are today, not as when it was taken down: whoever locked their
        // account meanwhile, or is suspended, has no listed notes.
        let unlisted = [("notes", serde_json::json!({ "listed": false }))];
        let mut tx = self.core.db.begin().await?;
        let (mut lists, mut author_locked) = (false, false);
        if let Some(author) = &author {
            let (state, _) = authors::hold_author(&mut tx, Uuid::parse_str(&author.id)?).await?;
            (lists, author_locked) = (state.lists(), state.locked);
        }
        // The clips it comes back into are locked before any note, as whoever changes one does.
        let clips = takedown::values(&mut tx, restored.action_id, "note_clip_items", "clip_id").await?;
        sqlx::query("SELECT 1 FROM note_clips WHERE id = ANY($1) ORDER BY id FOR SHARE")
            .bind(&clips)
            .execute(&mut *tx)
            .await?;
        // What the note answers and quotes is locked before the counts of its author, which move as it comes back.
        let mut around = takedown::values(&mut tx, restored.action_id, "notes", "reply_to_id").await?;
        around.extend(takedown::values(&mut tx, restored.action_id, "notes", "quote_of_id").await?);
        note_counts::lock_notes(&mut tx, &around).await?;
        let back = takedown::put_back(&mut tx, restored.action_id, "notes", &unlisted).await?;
        if back > 0 && restored.subject_type == SubjectType::SUBJECT_TYPE_STORY as i32 {
            // Without those whose account was erased meanwhile.
            sqlx::query(
                "UPDATE stories s SET view_count = (SELECT count(*) FROM story_views WHERE story_id = s.id),
                        reaction_count = (SELECT count(*) FROM story_views WHERE story_id = s.id AND reaction <> '')
                 WHERE s.id = $1",
            )
            .bind(restored.subject_id)
            .execute(&mut *tx)
            .await?;
        }
        if restored.subject_type != SubjectType::SUBJECT_TYPE_NOTE as i32 {
            tx.commit().await?;
            return Ok(());
        }
        if back == 0 {
            drop(tx);
            return self.sync_who_reacted(restored.subject_id).await;
        }
        // Counted anew, by what 0729 and 0733 count: the row came with the numbers of then, and what came back with it
        // counted itself again. An account may have been erased meanwhile, a reply deleted or closed.
        let sql = format!(
            "UPDATE notes AS n SET
                    reply_count = (SELECT count(*) FROM notes r WHERE r.reply_to_id = n.id AND r.listed AND NOT r.adults_only),
                    quote_count = (SELECT count(*) FROM notes q WHERE q.quote_of_id = n.id AND q.listed AND NOT q.adults_only),
                    like_count = (SELECT count(*) FROM note_likes WHERE note_id = n.id AND NOT suspended),
                    renote_count = (SELECT count(*) FROM note_renotes WHERE note_id = n.id AND NOT suspended),
                    clip_count = (SELECT count(*) FROM note_clip_items WHERE note_id = n.id AND open),
                    listed = $2 AND n.visibility = {public}, author_locked = $3 AND n.visibility = {public}
             WHERE n.id = $1 RETURNING {NOTE_COLUMNS}",
            public = visibility::PUBLIC,
        );
        let note: Option<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(restored.subject_id)
            .bind(lists)
            .bind(author_locked)
            .fetch_optional(&mut *tx)
            .await?;
        let (Some(note), Some(author)) = (note, author) else { return Ok(()) };
        self.count_again(&mut tx, &note, &author).await?;
        answers::take_back(&mut tx, note.id).await?;
        let counters = match note.is_open() {
            true => note_counts::stored(&mut tx, &around).await?,
            false => Vec::new(),
        };
        tx.commit().await?;
        self.push_moved(Moved { counters, by: Some(note.author_id), ..Default::default() }).await;
        self.sync_who_reacted(note.id).await
    }

    /// The likes and renotes of a note that is back say who of them was
    /// suspended when it went. Whoever is not any more, or is by now, is brought
    /// in line, also when the event comes again because that failed.
    async fn sync_who_reacted(&self, note_id: Uuid) -> AppResult<()> {
        let behind: Vec<Uuid> = sqlx::query_scalar(
            "SELECT u.id FROM (SELECT user_id, suspended FROM note_likes WHERE note_id = $1
                               UNION SELECT user_id, suspended FROM note_renotes WHERE note_id = $1) r
             JOIN users u ON u.id = r.user_id WHERE r.suspended <> (u.banned_at IS NOT NULL)",
        )
        .bind(note_id)
        .fetch_all(&self.core.db)
        .await?;
        bring_in_line(behind, |account| self.sync_author(account)).await.map(drop)
    }

    /// `media.asset.deleted`: an upload is gone. Notes and stories hold
    /// their uploads, so their owner cannot delete those and the media
    /// janitor leaves them alone; this only happens when an upload was
    /// deleted regardless of holders (a takedown).
    ///
    /// The picture or video is taken out of whatever shows it. A note left
    /// with nothing (no text, no stamp, no other media) and a story left
    /// without items are deleted.
    pub(crate) async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let db = &self.core.db;
        let asset = asset_id.to_string();
        self.forget_channel_banner(asset_id).await?;

        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.asset_ids @> ARRAY[$1]::uuid[] ORDER BY n.id");
        let notes: Vec<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(asset_id).fetch_all(db).await?;
        for note in notes {
            let remaining: Vec<Attachment> =
                note.attachments().into_iter().filter(|attachment| attachment.asset_id != asset).collect();
            // For the search document; fetched before the transaction opens.
            let author = tokuly_identity::summary(&self.core, note.author_id).await?;
            let mut tx = db.begin().await?;
            if remaining.is_empty() && note.text.is_empty() && note.stamp_id.is_none() {
                let removed = self.delete_notes(&mut tx, &[note.id], RemovalReason::MediaDeleted, None).await?;
                tx.commit().await?;
                self.announce_removed(removed).await;
                continue;
            }
            let sql = format!(
                "UPDATE notes AS n SET attachments = $2, asset_ids = array_remove(n.asset_ids, $3) WHERE n.id = $1 RETURNING {NOTE_COLUMNS}"
            );
            let updated: Option<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
                .bind(note.id)
                .bind(to_json(&remaining)?)
                .bind(asset_id)
                .fetch_optional(&mut *tx)
                .await?;
            if let Some(updated) = updated.filter(NoteRow::is_listed) {
                // The search result should not keep showing the removed picture.
                outbound::index(&mut *tx, search_doc(&updated, &author)).await?;
            }
            tx.commit().await?;
        }

        let sql = format!("SELECT {STORY_COLUMNS} FROM stories s WHERE s.asset_ids @> ARRAY[$1]::uuid[] ORDER BY s.id");
        let stories: Vec<StoryRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(asset_id).fetch_all(db).await?;
        for story in stories {
            let remaining: Vec<StoryItem> = story
                .items()
                .into_iter()
                .filter(|item| item_media(item).is_none_or(|media| media.asset_id != asset))
                .collect();
            let mut tx = db.begin().await?;
            if remaining.is_empty() {
                let removed = self.delete_stories(&mut tx, &[story.id], RemovalReason::MediaDeleted, None).await?;
                tx.commit().await?;
                self.announce_removed_stories(removed).await;
                continue;
            }
            sqlx::query("UPDATE stories SET items = $2, asset_ids = array_remove(asset_ids, $3) WHERE id = $1")
                .bind(story.id)
                .bind(to_json(&remaining)?)
                .bind(asset_id)
                .execute(&mut *tx)
                .await?;
            tx.commit().await?;
        }
        Ok(())
    }

    /// `social.user.blocked`: `blocker` blocked `blocked`.
    ///
    /// Nothing has to be hidden here: every read asks the social domain who
    /// is blocked, so the two stop seeing each other's notes and stories at
    /// once. What is removed is the one standing grant between them — being
    /// among the chosen friends of the other's close-friends stories — so
    /// it does not come back to life if they ever become friends again.
    pub(crate) async fn on_user_blocked(&self, blocker: Uuid, blocked: Uuid) -> AppResult<()> {
        sqlx::query(
            "DELETE FROM story_audience a USING stories s
             WHERE s.id = a.story_id AND ((s.owner_id = $1 AND a.user_id = $2) OR (s.owner_id = $2 AND a.user_id = $1))",
        )
        .bind(blocker)
        .bind(blocked)
        .execute(&self.core.db)
        .await?;
        // Nor with a story that a moderator took down and gives back.
        takedown::forget_copies(
            "story_audience",
            "EXISTS (SELECT 1 FROM content_takedown_rows s
                     WHERE s.action_id = k.action_id AND s.table_name = 'stories' AND NOT s.is_link
                       AND s.data ->> 'id' = r.story_id::text
                       AND ((s.data ->> 'owner_id' = $1::text AND r.user_id = $2)
                            OR (s.data ->> 'owner_id' = $2::text AND r.user_id = $1)))",
        )
        .bind(blocker)
        .bind(blocked)
        .execute(&self.core.db)
        .await?;
        self.sever_list_ties(blocker, blocked).await?;
        self.drop_channel_moderators_across(blocker, blocked).await?;
        Ok(())
    }
}
