//! Database rows and the pieces of them that map straight onto API messages.
use chrono::{DateTime, Utc};
use tokuly_core::{outbound::Localized, prelude::*, text::excerpt};
use tokuly_media::{assets::preview_url, text_links};
use tokuly_proto::{
    common::{Image, LatLng},
    media::Attachment,
    notes::{Mention, NoteCounters, PlaceTag, StoryItem, story_item::Content},
};

use crate::{remote::Leaving, visibility};

/// Web paths of the things this domain owns (notifications, activity
/// entries, search results and reports link to them).
pub fn note_path(note_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::NOTE.path(note_id)
}

pub fn story_path(story_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::STORY.path(story_id)
}

pub fn hashtag_path(tag: &str) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::notes_tag(tag)
}

/// Realtime topic on which a note's live numbers are published:
/// `subject:<SUBJECT_TYPE_NOTE>:<note_id>`, the same topic the engagement
/// domain uses for a subject.
pub fn note_topic(note_id: Uuid) -> String {
    format!("subject:{}:{note_id}", tokuly_proto::common::SubjectType::SUBJECT_TYPE_NOTE as i32)
}

/// Holder names under which this domain keeps uploads alive (see
/// `tokuly_media::assets`).
pub fn note_holder(note_id: Uuid) -> String {
    format!("notes:note:{note_id}")
}

pub fn story_holder(story_id: Uuid) -> String {
    format!("notes:story:{story_id}")
}

pub fn draft_holder(draft_id: Uuid) -> String {
    format!("notes:draft:{draft_id}")
}

/// Holds what a draft took over from the note it was made of ("delete and
/// redraft"). Readers of that note have seen it, so taken out of the draft it
/// is over like the note, where an upload of the draft's own can be used again.
pub fn redraft_holder(draft_id: Uuid) -> String {
    format!("notes:redraft:{draft_id}")
}

/// Everything a draft holds.
pub fn draft_holders(draft_id: Uuid) -> [String; 2] {
    [draft_holder(draft_id), redraft_holder(draft_id)]
}

pub fn channel_holder(channel_id: Uuid) -> String {
    format!("notes:channel:{channel_id}")
}

pub fn channel_path(channel_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::notes_channel(channel_id)
}

pub fn list_path(list_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::notes_list(list_id)
}

pub fn antenna_path(antenna_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::notes_antenna(antenna_id)
}

/// Every column of `notes`, for queries that alias the table as `n`.
pub const NOTE_COLUMNS: &str = "n.id, n.author_id, n.text, n.attachments, n.asset_ids, n.stamp_id, \
     n.place_name, n.place_lat, n.place_lng, n.place_id, n.visibility, n.circle_id, n.direct_user_ids, n.listed, n.author_locked, \
     n.adults_only, n.content_warning, n.content_warning_text, n.attachment_details, n.body, n.language, \
     n.channel_id, n.channel_removed_at, n.reply_to_id, n.reply_to_author_id, n.thread_root_id, n.quote_of_id, \
     n.hashtags, n.mentions, n.link_url, n.link_preview, n.link_checked_at, \
     n.reply_count, n.renote_count, n.quote_count, n.like_count, n.view_count, \
     n.remote_reply_count, n.remote_renote_count, n.remote_like_count, \
     n.pinned_at, n.edited_at, n.edit_count, n.created_at";

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct NoteRow {
    pub id: Uuid,
    pub author_id: Uuid,
    pub text: String,
    pub attachments: serde_json::Value,
    pub asset_ids: Vec<Uuid>,
    pub stamp_id: Option<Uuid>,
    pub place_name: Option<String>,
    pub place_lat: Option<f64>,
    pub place_lng: Option<f64>,
    pub place_id: Option<Uuid>,
    pub visibility: i32,
    pub circle_id: Option<Uuid>,
    pub direct_user_ids: Vec<Uuid>,
    /// Everyone may see it: public, author neither locked nor suspended (see [`Self::is_listed`]).
    pub listed: bool,
    /// Of a public note: its author's account is locked, so only their ties see it.
    pub author_locked: bool,
    pub adults_only: bool,
    pub content_warning: bool,
    pub content_warning_text: String,
    /// `AttachmentDetails[]` as proto JSON.
    pub attachment_details: serde_json::Value,
    /// `RichText` as proto JSON.
    pub body: serde_json::Value,
    pub language: String,
    pub channel_id: Option<Uuid>,
    /// A channel moderator took the note out of its channel.
    pub channel_removed_at: Option<DateTime<Utc>>,
    pub reply_to_id: Option<Uuid>,
    pub reply_to_author_id: Option<Uuid>,
    /// The note that started the conversation (the note itself if it answers nothing).
    pub thread_root_id: Option<Uuid>,
    pub quote_of_id: Option<Uuid>,
    pub hashtags: Vec<String>,
    pub mentions: serde_json::Value,
    #[sqlx(flatten)]
    pub link: text_links::Link,
    pub reply_count: i64,
    pub renote_count: i64,
    pub quote_count: i64,
    pub like_count: i64,
    pub view_count: i64,
    /// Replies, boosts and likes from other servers (`crate::remote::set_counts`).
    pub remote_reply_count: i64,
    pub remote_renote_count: i64,
    pub remote_like_count: i64,
    pub pinned_at: Option<DateTime<Utc>>,
    pub edited_at: Option<DateTime<Utc>>,
    pub edit_count: i32,
    pub created_at: DateTime<Utc>,
}

impl NoteRow {
    /// Shared with PUBLIC (which, for a locked author, still means their
    /// followers and friends only: see [`Self::is_listed`]).
    pub fn is_public(&self) -> bool {
        self.visibility == visibility::PUBLIC
    }

    /// Everyone may see the note: public, and its author is not locked. What
    /// search, hashtag counts, trends, quotes and other people's renotes go by.
    pub fn is_listed(&self) -> bool {
        self.listed
    }

    /// Everyone may see it, whatever their age: what the numbers beside a
    /// list count for everybody ([`crate::note_counts`]).
    pub fn is_open(&self) -> bool {
        self.listed && !self.adults_only
    }

    /// A private note addressed to people.
    pub fn is_direct(&self) -> bool {
        self.visibility == visibility::PRIVATE && !self.direct_user_ids.is_empty()
    }

    /// The audience the note is shared with, as the social graph names it.
    pub fn audience(&self) -> tokuly_social::graph::ContentAudience<'static> {
        visibility::audience_of(self.visibility, self.circle_id)
    }

    pub fn is_reply(&self) -> bool {
        self.reply_to_id.is_some()
    }

    pub fn attachments(&self) -> Vec<Attachment> {
        serde_json::from_value(self.attachments.clone()).unwrap_or_default()
    }

    pub fn mentions(&self) -> Vec<Mention> {
        serde_json::from_value(self.mentions.clone()).unwrap_or_default()
    }

    pub fn place(&self) -> Option<PlaceTag> {
        let (name, lat, lng) = (self.place_name.as_ref()?, self.place_lat?, self.place_lng?);
        Some(PlaceTag {
            name: name.clone(),
            location: LatLng { lat, lng, ..Default::default() }.into(),
            place_id: self.place_id.map(|id| id.to_string()).unwrap_or_default(),
            ..Default::default()
        })
    }

    /// Everybody's numbers; `leaving`: [`crate::Notes::leaving`] of the note.
    pub(crate) fn counters(&self, leaving: &Leaving) -> NoteCounters {
        let leaving = leaving.get(&self.id).copied().unwrap_or_default();
        let remote_replies = (self.remote_reply_count - leaving.replies).max(0);
        NoteCounters {
            note_id: self.id.to_string(),
            // What other servers did is counted with ours.
            reply_count: self.reply_count + remote_replies,
            renote_count: self.renote_count + (self.remote_renote_count - leaving.boosts).max(0),
            quote_count: self.quote_count,
            like_count: self.like_count + (self.remote_like_count - leaving.likes).max(0),
            view_count: self.view_count,
            remote_reply_count: remote_replies,
            ..Default::default()
        }
    }

    /// The channel the note is shown in (not one a moderator took it out of).
    pub fn shown_channel(&self) -> Option<Uuid> {
        self.channel_id.filter(|_| self.channel_removed_at.is_none())
    }

    pub fn attachment_details(&self) -> Vec<tokuly_proto::notes::AttachmentDetails> {
        serde_json::from_value(self.attachment_details.clone()).unwrap_or_default()
    }

    pub fn body(&self) -> tokuly_proto::notes::RichText {
        serde_json::from_value(self.body.clone()).unwrap_or_default()
    }

    /// The conversation the note is in: its root (the note itself when it
    /// answers nothing).
    pub fn thread_root(&self) -> Uuid {
        self.thread_root_id.unwrap_or(self.id)
    }

    /// A picture standing for the note: its first image, or the poster of
    /// its video.
    pub fn image_url(&self) -> Option<String> {
        self.attachments().iter().find_map(attachment_image).and_then(|image| preview_url(&image))
    }

    /// The note in one line, wherever it is named outside of itself
    /// ([`named`]).
    pub fn line(&self, max_chars: usize) -> Localized {
        let warning = self.content_warning.then_some(self.content_warning_text.as_str());
        named(warning, max_chars, || self.words(max_chars))
    }

    /// [`Self::line`] where only a title fits: a card, a bookmark, a search result.
    pub fn title(&self) -> String {
        self.line(TITLE_CHARS).ja
    }

    /// What the note says, or a stand-in for one without words, whatever
    /// warning is over it: for the moderators a report goes to, and nobody else.
    pub fn words(&self, max_chars: usize) -> Localized {
        let line = excerpt(&self.text, max_chars);
        if !line.is_empty() {
            Localized::same(line)
        } else if !self.asset_ids.is_empty() {
            Localized::new("📷 写真・動画", "📷 Photo or video")
        } else if self.stamp_id.is_some() {
            Localized::new("スタンプ", "Stamp")
        } else {
            Localized::new("ノート", "Note")
        }
    }
}

/// Longest title made of a note's words.
pub const TITLE_CHARS: usize = 60;

/// What a note is called to whoever reads about it (a notification, a push, a
/// card, a bookmark, a search result, an activity): its words, or of one with
/// a content warning (`warning`, empty when its author wrote none) only the
/// warning. The words behind it are for whoever opens the note.
pub fn named(warning: Option<&str>, max_chars: usize, words: impl FnOnce() -> Localized) -> Localized {
    match warning {
        None => words(),
        Some("") => Localized::new("注意書きのついたノート", "A note with a content warning"),
        Some(warning) => Localized::same(format!("⚠️ {}", excerpt(warning, max_chars))),
    }
}

/// The still picture of an attachment: the image itself, or a video's poster.
pub fn attachment_image(attachment: &Attachment) -> Option<Image> {
    attachment
        .image
        .as_option()
        .cloned()
        .or_else(|| attachment.video.as_option().and_then(|video| video.poster.as_option().cloned()))
}

/// The photo or video of a story's item; `None` for a thing.
pub fn item_media(item: &StoryItem) -> Option<&Attachment> {
    match &item.content {
        Some(Content::Media(media)) => Some(media),
        _ => None,
    }
}

/// Every column of `stories`, for queries that alias the table as `s`.
pub const STORY_COLUMNS: &str = "s.id, s.owner_id, s.title, s.items, s.asset_ids, s.visibility, s.adults_only, s.view_count, s.reaction_count, \
     s.expires_at, s.archived_at, s.created_at";

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct StoryRow {
    pub id: Uuid,
    pub owner_id: Uuid,
    pub title: String,
    pub items: serde_json::Value,
    pub asset_ids: Vec<Uuid>,
    /// `tokuly.common.v1.Visibility`: [`visibility::FRIENDS`] or [`visibility::CHOSEN`].
    pub visibility: i32,
    pub adults_only: bool,
    pub view_count: i32,
    pub reaction_count: i32,
    pub expires_at: DateTime<Utc>,
    pub archived_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

impl StoryRow {
    pub fn items(&self) -> Vec<StoryItem> {
        serde_json::from_value(self.items.clone()).unwrap_or_default()
    }

    pub fn is_expired(&self) -> bool {
        self.expires_at <= Utc::now()
    }

    pub fn is_for_chosen(&self) -> bool {
        self.visibility == visibility::CHOSEN
    }

    /// The first photo of the story, or the poster of its first video. `None`
    /// for a story of things only: what a thing looks like is for each viewer
    /// to ask, so it is no part of the story.
    pub fn cover(&self) -> Option<Image> {
        self.items().iter().find_map(|item| item_media(item).and_then(attachment_image))
    }

    /// The story in words, for the moderators of a report: its title, and of
    /// each item the caption and the address of the thing.
    pub fn in_words(&self) -> String {
        let mut lines = vec![if self.title.is_empty() { self.title_or_default() } else { self.title.clone() }];
        for item in self.items() {
            let thing = match item.content {
                Some(Content::ThingUrl(url)) => url,
                _ => String::new(),
            };
            lines.extend([item.caption, thing].into_iter().filter(|line| !line.is_empty()));
        }
        lines.join("\n")
    }

    pub fn title_or_default(&self) -> String {
        if self.title.is_empty() { "記憶".to_owned() } else { excerpt(&self.title, 60) }
    }
}

/// Stores an API message as proto JSON in a `jsonb` column.
pub fn to_json<T: serde::Serialize>(value: &T) -> AppResult<serde_json::Value> {
    serde_json::to_value(value).map_err(|e| AppError::internal(anyhow::anyhow!("json encode: {e}")))
}

/// The smallest UUIDv7 a row created at `time` can have. Notes, likes,
/// renotes and stories are keyed by UUIDv7, so "created after T" can be
/// asked of the primary key index instead of needing one on `created_at`.
pub fn id_floor(time: DateTime<Utc>) -> Uuid {
    let millis = time.timestamp_millis().max(0) as u128;
    Uuid::from_u128(millis << 80)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn id_floor_sorts_before_ids_created_later() {
        let floor = id_floor(Utc::now() - chrono::Duration::seconds(5));
        assert!(floor < Uuid::now_v7());
        assert!(id_floor(Utc::now() + chrono::Duration::seconds(5)) > Uuid::now_v7());
    }

    #[test]
    fn topics_and_holders_follow_the_conventions() {
        let id = Uuid::nil();
        assert_eq!(note_topic(id), "subject:3:00000000-0000-0000-0000-000000000000");
        assert_eq!(note_holder(id), "notes:note:00000000-0000-0000-0000-000000000000");
        assert_eq!(story_holder(id), "notes:story:00000000-0000-0000-0000-000000000000");
        assert_eq!(note_path(id), "/notes/00000000-0000-0000-0000-000000000000");
        assert_eq!(hashtag_path("春"), "/notes/tags/%E6%98%A5");
    }
}
