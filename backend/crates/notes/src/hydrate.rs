//! Turning note rows into the `Note` messages a particular viewer gets:
//! authors, stamps, the quoted note, what the note answers, and what the
//! viewer did with it.
//!
//! Everything a note refers to is loaded in bulk, so a page of thirty notes
//! costs the same handful of queries as one note.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, Utc};
use tokuly_core::prelude::*;
use tokuly_identity::users::pick;
use tokuly_proto::{
    common::{Image, StampRef, UserSummary},
    media::Attachment,
    notes::{
        ChannelRef, Note, NoteCountersApart, NoteViewerState, Poll, QuotedNote, RenoteInfo, ReplyTarget, RichText,
        TimelineEntry, text_inline::Inline,
    },
};

use crate::{
    Notes,
    answers::AnswerRow,
    channels, editing, markup,
    model::{NOTE_COLUMNS, NoteRow},
    note_counts,
    remote::Leaving,
    visibility::{CIRCLE, FOLLOWERS, PRIVATE, Viewer, sees_note},
};

/// Whether `viewer` may renote `note` (which they can see): anyone a note
/// everyone may see; its author a note shared with a narrower group (a
/// renote never shows a note to anyone outside its audience); nobody a
/// private or direct note.
pub(crate) fn may_renote(viewer: &Viewer, note: &NoteRow) -> bool {
    if note.visibility == PRIVATE {
        return false;
    }
    note.is_listed() || viewer.is(note.author_id)
}

/// One row of a timeline before hydration: a note, possibly there because
/// someone renoted it.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct EntryRow {
    /// Sort key and cursor of the row: the note's ID, or the renote's (or
    /// like's) own ID where the row exists because of one.
    pub entry_id: Uuid,
    pub renoter_id: Option<Uuid>,
    pub renoted_at: Option<DateTime<Utc>>,
    #[sqlx(flatten)]
    pub note: NoteRow,
}

/// Everything the notes of one response refer to.
struct Context<'a> {
    core: &'a Core,
    viewer: &'a Viewer,
    users: HashMap<Uuid, UserSummary>,
    stamps: HashMap<Uuid, StampRef>,
    channels: HashMap<Uuid, ChannelRef>,
    polls: HashMap<Uuid, Poll>,
    /// What Tokuly Bot answers to them, and the bot.
    answers: HashMap<Uuid, AnswerRow>,
    bots: HashMap<Uuid, UserSummary>,
    emoji: HashMap<String, Image>,
    muted_threads: HashSet<Uuid>,
    /// Referenced notes (quoted, or replied to) the viewer may see.
    referenced: HashMap<Uuid, NoteRow>,
    liked: HashSet<Uuid>,
    renoted: HashSet<Uuid>,
    /// How far the viewer's numbers are from everybody's.
    apart: HashMap<Uuid, NoteCountersApart>,
    /// What everybody's numbers no longer count.
    leaving: Leaving,
    /// What the shown notes carry, as it is now.
    attachments: HashMap<Uuid, Vec<Attachment>>,
}

impl Context<'_> {
    /// The note's tree with what is looked up when shown: the users behind
    /// mentions (those that named someone when the note was written, and
    /// still do) and the pictures of custom emoji.
    fn body(&self, row: &NoteRow) -> RichText {
        let mut body = row.body();
        let mentions = row.mentions();
        markup::for_each_inline(&mut body, &mut |node| match &mut node.inline {
            Some(Inline::Mention(mention)) => {
                mention.user_id = mentions
                    .iter()
                    .find(|known| known.handle == mention.handle)
                    .map(|known| known.user_id.clone())
                    .filter(|id| Uuid::parse_str(id).is_ok_and(|id| !self.viewer.hides(id)))
                    .unwrap_or_default();
            }
            Some(Inline::Emoji(emoji)) => {
                emoji.image = self.emoji.get(&emoji.name).cloned().into();
            }
            _ => {}
        });
        body
    }

    /// `row` as a `Note`. `with_quote` is false for a note shown inside
    /// another one: a quote is rendered one level deep.
    fn note(&self, row: &NoteRow, with_quote: bool) -> Note {
        let reply_to = row.reply_to_id.map(|note_id| ReplyTarget {
            note_id: note_id.to_string(),
            // Whom a reply answers is shown even when the answered note is
            // gone — but not across a block, where the two do not exist for
            // each other.
            author: row
                .reply_to_author_id
                .filter(|author| !self.viewer.hides(*author))
                .map(|author| pick(&self.users, author))
                .into(),
            unavailable: !self.referenced.contains_key(&note_id),
            ..Default::default()
        });
        let quote = row.quote_of_id.filter(|_| with_quote).map(|note_id| {
            let quoted = self.referenced.get(&note_id);
            QuotedNote {
                note_id: note_id.to_string(),
                note: quoted.map(|quoted| self.note(quoted, false)).into(),
                unavailable: quoted.is_none(),
                ..Default::default()
            }
        });
        Note {
            id: row.id.to_string(),
            author: pick(&self.users, row.author_id).into(),
            text: row.text.clone(),
            attachments: self.attachments.get(&row.id).cloned().unwrap_or_default(),
            stamp: row.stamp_id.and_then(|id| self.stamps.get(&id).cloned()).into(),
            place: row.place().into(),
            // Members of a custom circle are never told about it.
            visibility: if row.visibility == CIRCLE && !self.viewer.is(row.author_id) {
                FOLLOWERS.into()
            } else {
                row.visibility.into()
            },
            circle_id: row
                .circle_id
                .filter(|_| self.viewer.is(row.author_id))
                .map(|id| id.to_string())
                .unwrap_or_default(),
            direct_recipients: row
                .direct_user_ids
                .iter()
                .filter(|user_id| !self.viewer.hides(**user_id))
                .map(|user_id| pick(&self.users, *user_id))
                .collect(),
            content_warning: row.content_warning,
            adults_only: row.adults_only,
            reply_to: reply_to.into(),
            quote: quote.into(),
            hashtags: row.hashtags.clone(),
            mentions: row.mentions(),
            link_preview: row.link.shown(self.core).into(),
            counters: note_counts::for_reader(row.counters(&self.leaving), self.apart.get(&row.id)).into(),
            counters_apart: self.apart.get(&row.id).cloned().into(),
            viewer: self
                .viewer
                .id
                .map(|_| NoteViewerState {
                    liked: self.liked.contains(&row.id),
                    renoted: self.renoted.contains(&row.id),
                    can_renote: may_renote(self.viewer, row),
                    can_quote: row.is_listed(),
                    can_edit: self.viewer.is(row.author_id) && editing::may_still_edit(row),
                    thread_muted: self.muted_threads.contains(&row.thread_root()),
                    ..Default::default()
                })
                .into(),
            pinned: row.pinned_at.is_some(),
            created_at: ts(row.created_at),
            content_warning_text: row.content_warning_text.clone(),
            attachment_details: row.attachment_details(),
            body: self.body(row).into(),
            poll: self.polls.get(&row.id).cloned().into(),
            bot_answer: self
                .answers
                .get(&row.id)
                .map(|answer| answer.shown(pick(&self.bots, answer.bot_id), self.viewer.is(row.author_id)))
                .into(),
            channel: row.shown_channel().and_then(|id| self.channels.get(&id).cloned()).into(),
            edited_at: opt_ts(row.edited_at),
            edit_count: row.edit_count,
            language: row.language.clone(),
            ..Default::default()
        }
    }
}

impl Notes {
    /// Loads the notes among `ids` that the viewer may see, keyed by ID.
    pub(crate) async fn visible_notes(&self, viewer: &Viewer, ids: &[Uuid]) -> AppResult<HashMap<Uuid, NoteRow>> {
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = ANY($7) AND {}", sees_note("n"));
        let mut rows: Vec<NoteRow> = viewer.query_as(sql).bind(ids).fetch_all(&self.core.db).await?;
        viewer.drop_newly_locked(&self.core, &mut rows, |row| row).await?;
        Ok(rows.into_iter().map(|row| (row.id, row)).collect())
    }

    /// The note, if it exists and the viewer may see it.
    pub(crate) async fn find_note(&self, viewer: &Viewer, note_id: Uuid) -> AppResult<Option<NoteRow>> {
        Ok(self.visible_notes(viewer, &[note_id]).await?.remove(&note_id))
    }

    /// The note, or `NOTE_NOT_FOUND` — also when the viewer may not see it,
    /// so a hidden note cannot be told apart from a missing one. One that only
    /// its mark keeps from them says so (`ADULTS_ONLY`).
    pub(crate) async fn require_note(&self, viewer: &Viewer, note_id: Uuid) -> AppResult<NoteRow> {
        match self.find_note(viewer, note_id).await? {
            Some(note) => Ok(note),
            None => Err(viewer.note_refused(&self.core, note_id).await?),
        }
    }

    async fn context<'a>(
        &'a self,
        viewer: &'a Viewer,
        rows: &[&NoteRow],
        extra_users: &[Uuid],
    ) -> AppResult<Context<'a>> {
        let core = &self.core;
        // Notes shown inside the rows (quotes) and notes the rows answer.
        let mut wanted: Vec<Uuid> = rows.iter().flat_map(|row| [row.quote_of_id, row.reply_to_id]).flatten().collect();
        wanted.sort();
        wanted.dedup();
        let mut referenced = self.visible_notes(viewer, &wanted).await?;
        // A quoted note may itself be a reply; whether what it answers is
        // still there is one more lookup (existence only).
        let mut second: Vec<Uuid> = rows
            .iter()
            .filter_map(|row| row.quote_of_id.and_then(|id| referenced.get(&id)))
            .filter_map(|quoted| quoted.reply_to_id)
            .filter(|id| !referenced.contains_key(id))
            .collect();
        second.sort();
        second.dedup();
        referenced.extend(self.visible_notes(viewer, &second).await?);

        let shown: Vec<&NoteRow> = rows
            .iter()
            .copied()
            .chain(rows.iter().filter_map(|row| row.quote_of_id.and_then(|id| referenced.get(&id))))
            .collect();
        let mut user_ids: Vec<Uuid> = shown
            .iter()
            .flat_map(|row| [Some(row.author_id), row.reply_to_author_id])
            .flatten()
            .chain(shown.iter().flat_map(|row| row.direct_user_ids.iter().copied()))
            .chain(extra_users.iter().copied())
            .collect();
        user_ids.sort();
        user_ids.dedup();
        let mut stamp_ids: Vec<Uuid> = shown.iter().filter_map(|row| row.stamp_id).collect();
        stamp_ids.sort();
        stamp_ids.dedup();
        let mut note_ids: Vec<Uuid> = shown.iter().map(|row| row.id).collect();
        note_ids.sort();
        note_ids.dedup();

        let mut channel_ids: Vec<Uuid> = shown.iter().filter_map(|row| row.shown_channel()).collect();
        channel_ids.sort();
        channel_ids.dedup();
        let mut emoji_names: Vec<String> = shown.iter().flat_map(|row| markup::facts(&row.body()).emoji).collect();
        emoji_names.sort();
        emoji_names.dedup();
        let (users, stamps, channels, polls, (answers, bots), emoji, muted_threads, apart) = tokio::try_join!(
            tokuly_identity::summaries(core, &user_ids),
            tokuly_stamp::stamp_refs(core, viewer.id.as_slice(), &stamp_ids),
            channels::refs(core, &channel_ids),
            self.poll_views(viewer, &shown),
            async {
                let answers = self.answers_to(&note_ids).await?;
                let bots: HashSet<Uuid> = answers.values().map(|answer| answer.bot_id).collect();
                let bots = tokuly_identity::summaries(core, &Vec::from_iter(bots)).await?;
                Ok((answers, bots))
            },
            async {
                if emoji_names.is_empty() {
                    return Ok(HashMap::new());
                }
                tokuly_emoji::catalog::resolve(core, viewer.id, &emoji_names).await
            },
            self.muted_thread_roots(viewer, &shown),
            self.apart(viewer, &note_ids),
        )?;
        let (liked, renoted) = match viewer.id {
            Some(user_id) => {
                let reactions: Vec<(Uuid, bool)> = sqlx::query_as(
                    "SELECT note_id, true FROM note_likes WHERE user_id = $1 AND note_id = ANY($2)
                     UNION ALL
                     SELECT note_id, false FROM note_renotes WHERE user_id = $1 AND note_id = ANY($2)",
                )
                .bind(user_id)
                .bind(&note_ids)
                .fetch_all(&core.db)
                .await?;
                let liked = reactions.iter().filter(|(_, like)| *like).map(|(id, _)| *id).collect();
                let renoted = reactions.iter().filter(|(_, like)| !*like).map(|(id, _)| *id).collect();
                (liked, renoted)
            }
            None => (HashSet::new(), HashSet::new()),
        };
        let mut attachments: HashMap<Uuid, Vec<Attachment>> =
            shown.iter().map(|row| (row.id, row.attachments())).collect();
        tokuly_media::assets::refresh_attachments(core, attachments.values_mut().flatten()).await?;
        let leaving = self.leaving(&mut *core.db.acquire().await?, shown.iter().copied()).await?;
        Ok(Context {
            core,
            viewer,
            users,
            stamps,
            channels,
            polls,
            answers,
            bots,
            emoji,
            muted_threads,
            referenced,
            liked,
            renoted,
            apart,
            leaving,
            attachments,
        })
    }

    /// Notes as `viewer` gets them, in the order of `rows`. The rows must
    /// already be ones the viewer may see.
    pub(crate) async fn hydrate(&self, viewer: &Viewer, rows: &[NoteRow]) -> AppResult<Vec<Note>> {
        let refs: Vec<&NoteRow> = rows.iter().collect();
        let context = self.context(viewer, &refs, &[]).await?;
        Ok(rows.iter().map(|row| context.note(row, true)).collect())
    }

    pub(crate) async fn hydrate_one(&self, viewer: &Viewer, row: &NoteRow) -> AppResult<Note> {
        let context = self.context(viewer, &[row], &[]).await?;
        Ok(context.note(row, true))
    }

    /// Timeline rows as `viewer` gets them, in the same order.
    pub(crate) async fn hydrate_entries(&self, viewer: &Viewer, rows: Vec<EntryRow>) -> AppResult<Vec<TimelineEntry>> {
        let refs: Vec<&NoteRow> = rows.iter().map(|row| &row.note).collect();
        let renoters: Vec<Uuid> = rows.iter().filter_map(|row| row.renoter_id).collect();
        let context = self.context(viewer, &refs, &renoters).await?;
        Ok(rows
            .iter()
            .map(|row| {
                let renote = row.renoter_id.map(|user_id| RenoteInfo {
                    user: pick(&context.users, user_id).into(),
                    renoted_at: opt_ts(row.renoted_at),
                    ..Default::default()
                });
                TimelineEntry {
                    note: context.note(&row.note, true).into(),
                    renote: renote.into(),
                    ..Default::default()
                }
            })
            .collect())
    }
}
