//! Entries about content that went away, or that fewer people may see now.
//!
//! An entry quotes what it is about: a note's text and picture, where it was
//! posted, a story's title and cover. Reading `activities` decides *who* may
//! see an entry, not whether the content behind it still exists or who may
//! see that content now, so other domains' events tell this domain
//! ([`RULES`]):
//!
//! - content that is gone (a deleted note, story, video, short, stream or
//!   stamp pack, an emoji that left the catalogue): every entry pointing at
//!   it is deleted, everyone's;
//! - a note whose audience changed: its author's entries about it get the
//!   note's new audience (narrower or wider);
//! - a story whose day is over: its owner's entry becomes the owner's own
//!   memory (friends no longer see the story, so not its title and cover);
//! - a video that went back to draft or became private: its owner's entry
//!   is the owner's own until the video is published to an audience again,
//!   and so is that of a stamp pack taken out of the store;
//! - a video, short or live stream whose audience changed (also because
//!   its owner locked or unlocked their account): its owner's entries are
//!   shown to friends while friends are in the new audience, to the owner
//!   alone otherwise;
//! - a deleted answer to a question: the "answered" entries go, but the
//!   question can be answered again under the same ID, so nothing is
//!   remembered about it.
//!
//! Events about one subject arrive in the order they were committed, but one
//! can arrive twice, or late because it was redriven. The latest change per
//! subject is remembered (`feed_subject_changes`) for as long as that can
//! happen: an entry stored afterwards gets the same treatment, and an older
//! change delivered after a newer one is ignored (compared by the producer's
//! own `changed_at` where it gives one, taken after it locked the content,
//! otherwise by when the event was committed). A subject that is
//! gone stays gone.
use tokuly_core::{events::Event, prelude::*};
use tokuly_proto::common::SubjectType;

use crate::{
    Feed,
    activity::{AUDIENCE_FRIENDS, AUDIENCE_PRIVATE, AUDIENCE_PUBLIC},
    maintenance::GoneEntry,
};

/// What an event says about the content entries point at.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Change {
    /// The content is gone for good.
    Gone,
    /// The owner's entries about it are shown to this audience from now on.
    Audience(i16),
    /// The entries of this kind about it, of what happened until then, are
    /// deleted; nothing is remembered (another thing can take the content's
    /// place under the same ID, and its entry stays).
    Withdrawn(&'static str),
    /// Nothing: there are no entries about it, or another event brings the change.
    Nothing,
}

/// How an event of another domain changes the entries about its content.
pub struct Rule {
    pub topic: &'static str,
    /// The payload field naming the content.
    pub id_field: &'static str,
    pub subject_type: SubjectType,
    /// The payload field naming the content's owner (for audience changes).
    pub owner_field: Option<&'static str>,
    /// The payload field holding when the change was made (RFC 3339), where
    /// the producer gives it.
    pub time_field: Option<&'static str>,
    pub change: fn(&Event) -> Option<Change>,
}

fn gone(_: &Event) -> Option<Change> {
    Some(Change::Gone)
}

/// A note's `tokuly.common.v1.Visibility` as the audience of its entries.
fn note_audience(event: &Event) -> Option<Change> {
    match event.data.get("visibility").and_then(serde_json::Value::as_i64)? {
        1 => Some(Change::Audience(AUDIENCE_PUBLIC)),
        // Friends, or followers (and friends): the feed's friends audience
        // is inside both.
        4 | 6 => Some(Change::Audience(AUDIENCE_FRIENDS)),
        // Private, or anything this build does not know: the narrowest.
        _ => Some(Change::Audience(AUDIENCE_PRIVATE)),
    }
}

fn owner_only(_: &Event) -> Option<Change> {
    Some(Change::Audience(AUDIENCE_PRIVATE))
}

/// A published video's, short's or stream's `tokuly.common.v1.Visibility`
/// as the audience of its announcement, which those domains always give to
/// friends (a channel does not reveal its owner to everyone): friends while
/// it is public, for followers (friends are inside) or for friends; the
/// owner alone otherwise (private, unlisted, close friends, a circle — the
/// feed cannot tell who is in one).
fn video_audience(event: &Event) -> Option<Change> {
    match event.data.get("visibility").and_then(serde_json::Value::as_i64)? {
        1 | 4 | 6 => Some(Change::Audience(AUDIENCE_FRIENDS)),
        _ => Some(Change::Audience(AUDIENCE_PRIVATE)),
    }
}

/// An emoji left the catalogue. For good as far as entries go: one that is
/// enabled again is not announced a second time. A takedown is told by
/// `admin.content.removed`, and can be reversed: this event, which has no order
/// with those, must not take the entry that came back.
fn emoji_removed(event: &Event) -> Option<Change> {
    match event.data.get("because").and_then(serde_json::Value::as_str)? {
        "taken_down" => Some(Change::Nothing),
        _ => Some(Change::Gone),
    }
}

/// A creator's pack in the store is announced to everyone; nobody announced
/// an official one.
fn pack_audience(event: &Event, audience: i16) -> Option<Change> {
    match event.data.get("creator_id")? {
        serde_json::Value::Null => Some(Change::Nothing),
        _ => Some(Change::Audience(audience)),
    }
}

fn pack_published(event: &Event) -> Option<Change> {
    pack_audience(event, AUDIENCE_PUBLIC)
}

fn pack_unpublished(event: &Event) -> Option<Change> {
    pack_audience(event, AUDIENCE_PRIVATE)
}

fn answer_withdrawn(_: &Event) -> Option<Change> {
    Some(Change::Withdrawn("ask.answered"))
}

const fn deleted(topic: &'static str, id_field: &'static str, subject_type: SubjectType) -> Rule {
    Rule { topic, id_field, subject_type, owner_field: None, time_field: None, change: gone }
}

/// The owner's entries about a video follow its publication state.
const fn video(topic: &'static str, change: fn(&Event) -> Option<Change>) -> Rule {
    Rule {
        topic,
        id_field: "video_id",
        subject_type: SubjectType::SUBJECT_TYPE_VIDEO,
        owner_field: Some("owner_id"),
        time_field: None,
        change,
    }
}

/// The creator's entry about a stamp pack follows whether it is in the store.
const fn pack(topic: &'static str, change: fn(&Event) -> Option<Change>) -> Rule {
    Rule {
        topic,
        id_field: "pack_id",
        subject_type: SubjectType::SUBJECT_TYPE_STAMP_PACK,
        owner_field: Some("creator_id"),
        time_field: None,
        change,
    }
}

/// The events this domain follows, with the subject their producers put on
/// activity entries.
pub const RULES: &[Rule] = &[
    deleted("notes.note.deleted", "note_id", SubjectType::SUBJECT_TYPE_NOTE),
    deleted("notes.story.deleted", "story_id", SubjectType::SUBJECT_TYPE_STORY),
    deleted("video.video.deleted", "video_id", SubjectType::SUBJECT_TYPE_VIDEO),
    deleted("shorts.short.deleted", "id", SubjectType::SUBJECT_TYPE_SHORT),
    deleted("live.stream.deleted", "stream_id", SubjectType::SUBJECT_TYPE_LIVE_STREAM),
    deleted("stamp.pack.deleted", "pack_id", SubjectType::SUBJECT_TYPE_STAMP_PACK),
    Rule {
        change: emoji_removed,
        ..deleted("emoji.emoji.removed", "emoji_id", SubjectType::SUBJECT_TYPE_CUSTOM_EMOJI)
    },
    pack("stamp.pack.unpublished", pack_unpublished),
    pack("stamp.pack.published", pack_published),
    Rule {
        topic: "notes.note.visibility_changed",
        id_field: "note_id",
        subject_type: SubjectType::SUBJECT_TYPE_NOTE,
        owner_field: Some("author_id"),
        time_field: Some("changed_at"),
        change: note_audience,
    },
    Rule {
        topic: "notes.story.expired",
        id_field: "story_id",
        subject_type: SubjectType::SUBJECT_TYPE_STORY,
        owner_field: Some("owner_id"),
        time_field: None,
        change: owner_only,
    },
    // Back to draft: the owner's own; published (again, or with another
    // visibility): as the visibility allows.
    video("video.video.unpublished", owner_only),
    video("video.video.published", video_audience),
    Rule { time_field: Some("changed_at"), ..video("video.video.visibility_changed", video_audience) },
    Rule {
        topic: "shorts.short.visibility_changed",
        id_field: "id",
        subject_type: SubjectType::SUBJECT_TYPE_SHORT,
        owner_field: Some("owner_id"),
        time_field: Some("changed_at"),
        change: video_audience,
    },
    Rule {
        topic: "live.stream.visibility_changed",
        id_field: "stream_id",
        subject_type: SubjectType::SUBJECT_TYPE_LIVE_STREAM,
        owner_field: Some("owner_id"),
        time_field: Some("changed_at"),
        change: video_audience,
    },
    Rule {
        topic: "ask.answer.deleted",
        id_field: "question_id",
        subject_type: SubjectType::SUBJECT_TYPE_QUESTION,
        owner_field: None,
        time_field: None,
        change: answer_withdrawn,
    },
];

/// The topics of [`RULES`], for the consumer's subscription.
pub fn topics() -> impl Iterator<Item = &'static str> {
    RULES.iter().map(|rule| rule.topic)
}

/// What one consumed event changes.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SubjectChange {
    pub subject_type: i32,
    pub subject_id: Uuid,
    pub owner_id: Option<Uuid>,
    pub change: Change,
    /// When the change was made: the producer's `time_field`, or when the event was committed.
    pub changed_at: Time,
}

fn uuid_field(event: &Event, field: &str) -> Option<Uuid> {
    event.data.get(field).and_then(|id| id.as_str()).and_then(|id| Uuid::parse_str(id).ok())
}

/// What `event` changes, if it is one of [`RULES`] and well formed.
pub fn subject_change(event: &Event) -> Option<SubjectChange> {
    let rule = RULES.iter().find(|rule| rule.topic == event.topic)?;
    let change = (rule.change)(event)?;
    let owner_id = match rule.owner_field {
        // An audience change without its owner cannot be applied to the right entries.
        Some(field) if change != Change::Nothing => Some(uuid_field(event, field)?),
        _ => None,
    };
    Some(SubjectChange {
        subject_type: rule.subject_type as i32,
        subject_id: uuid_field(event, rule.id_field)?,
        owner_id,
        change,
        changed_at: rule
            .time_field
            .and_then(|field| event.data.get(field))
            .and_then(|value| serde_json::from_value::<Time>(value.clone()).ok())
            .unwrap_or_else(|| event.committed_at()),
    })
}

impl Feed {
    /// Handles an event of [`RULES`]. Idempotent.
    pub async fn handle_subject_change(&self, event: &Event) -> AppResult<()> {
        let Some(change) = subject_change(event) else {
            tracing::warn!(event = %event.id, topic = %event.topic, "ignoring a malformed content event");
            return Ok(());
        };
        let audience = match change.change {
            Change::Gone => None,
            Change::Audience(audience) => Some(audience),
            Change::Nothing => return Ok(()),
            Change::Withdrawn(kind) => {
                let mut tx = self.core.db.begin().await?;
                let gone: Vec<GoneEntry> = sqlx::query_as(
                    "DELETE FROM activities WHERE subject_type = $1 AND subject_id = $2 AND kind = $3 AND occurred_at <= $4
                     RETURNING user_id, where_id",
                )
                .bind(change.subject_type)
                .bind(change.subject_id)
                .bind(kind)
                .bind(change.changed_at)
                .fetch_all(&mut *tx)
                .await?;
                let owners = self.entries_gone(&mut tx, gone).await?;
                tx.commit().await?;
                self.invalidate_recaps_of(owners).await;
                return Ok(());
            }
        };
        let mut tx = self.core.db.begin().await?;
        lock_subject(&mut tx, change.subject_type, change.subject_id).await?;
        // Remember it, unless something newer (or the end of the content) is known already.
        let applies: bool = sqlx::query_scalar(
            "INSERT INTO feed_subject_changes AS c (subject_type, subject_id, audience, owner_id, changed_at)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (subject_type, subject_id) DO UPDATE
                 SET audience = EXCLUDED.audience, owner_id = EXCLUDED.owner_id,
                     changed_at = GREATEST(c.changed_at, EXCLUDED.changed_at), recorded_at = now()
                 WHERE c.audience IS NOT NULL AND (EXCLUDED.audience IS NULL OR c.changed_at <= EXCLUDED.changed_at)
             RETURNING true",
        )
        .bind(change.subject_type)
        .bind(change.subject_id)
        .bind(audience)
        .bind(change.owner_id)
        .bind(change.changed_at)
        .fetch_optional(&mut *tx)
        .await?
        .unwrap_or(false);
        if !applies {
            return Ok(());
        }
        let owners: Vec<Uuid> = match audience {
            None => {
                let gone: Vec<GoneEntry> = sqlx::query_as(
                    "DELETE FROM activities WHERE subject_type = $1 AND subject_id = $2 RETURNING user_id, where_id",
                )
                .bind(change.subject_type)
                .bind(change.subject_id)
                .fetch_all(&mut *tx)
                .await?;
                self.entries_gone(&mut tx, gone).await?
            }
            Some(audience) => {
                sqlx::query(
                    "UPDATE activities SET audience = $4
                     WHERE subject_type = $1 AND subject_id = $2 AND user_id = $3 AND audience <> $4",
                )
                .bind(change.subject_type)
                .bind(change.subject_id)
                .bind(change.owner_id)
                .bind(audience)
                .execute(&mut *tx)
                .await?;
                // Recaps count the owner's own log, whatever its audience.
                Vec::new()
            }
        };
        tx.commit().await?;
        self.invalidate_recaps_of(owners).await;
        Ok(())
    }

    pub(crate) async fn invalidate_recaps_of(&self, mut owners: Vec<Uuid>) {
        owners.sort_unstable();
        owners.dedup();
        for owner in owners {
            self.invalidate_recaps(owner).await;
        }
    }
}

/// Serializes the changes of one subject with the entries stored about it,
/// so an entry and a change arriving together cannot miss each other.
async fn lock_subject(tx: &mut sqlx::PgConnection, subject_type: i32, subject_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("feed:subject:{subject_type}:{subject_id}"))
        .execute(tx)
        .await?;
    Ok(())
}

/// What is known about the subject of a new entry by `user_id`, read (and
/// locked) on the ingesting transaction: `None` when nothing applies to it.
pub(crate) async fn remembered(
    tx: &mut sqlx::PgConnection,
    subject: Option<(i32, Uuid)>,
    user_id: Uuid,
) -> AppResult<Option<Change>> {
    let Some((subject_type, subject_id)) = subject else { return Ok(None) };
    lock_subject(&mut *tx, subject_type, subject_id).await?;
    let row: Option<(Option<i16>, Option<Uuid>)> = sqlx::query_as(
        "SELECT audience, owner_id FROM feed_subject_changes WHERE subject_type = $1 AND subject_id = $2",
    )
    .bind(subject_type)
    .bind(subject_id)
    .fetch_optional(tx)
    .await?;
    Ok(match row {
        None => None,
        Some((None, _)) => Some(Change::Gone),
        // An audience change concerns its owner's entries only.
        Some((Some(audience), owner)) if owner == Some(user_id) => Some(Change::Audience(audience)),
        Some(_) => None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn event(topic: &str, data: serde_json::Value) -> Event {
        Event { id: Uuid::now_v7(), topic: topic.to_owned(), actor_id: None, occurred_at: now(), data }
    }

    #[test]
    fn deletions_name_their_subject() {
        let id = Uuid::now_v7();
        let change = subject_change(&event("shorts.short.deleted", serde_json::json!({ "id": id }))).unwrap();
        assert_eq!(
            change,
            SubjectChange {
                subject_type: SubjectType::SUBJECT_TYPE_SHORT as i32,
                subject_id: id,
                owner_id: None,
                change: Change::Gone,
                changed_at: change.changed_at,
            }
        );
        assert_eq!(subject_change(&event("shorts.short.deleted", serde_json::json!({ "id": "nope" }))), None);
        assert_eq!(subject_change(&event("something.else", serde_json::json!({ "id": id }))), None);
    }

    #[test]
    fn a_video_short_or_stream_audience_becomes_the_audience_of_its_owners_entries() {
        let (id, owner) = (Uuid::now_v7(), Uuid::now_v7());
        let at = now() - chrono::Duration::seconds(5);
        for (topic, id_field, subject_type) in [
            ("video.video.visibility_changed", "video_id", SubjectType::SUBJECT_TYPE_VIDEO),
            ("shorts.short.visibility_changed", "id", SubjectType::SUBJECT_TYPE_SHORT),
            ("live.stream.visibility_changed", "stream_id", SubjectType::SUBJECT_TYPE_LIVE_STREAM),
        ] {
            let change = |visibility: i64| {
                subject_change(&event(
                    topic,
                    serde_json::json!({ id_field: id, "owner_id": owner, "visibility": visibility, "changed_at": at }),
                ))
                .unwrap()
            };
            let followers = change(6);
            assert_eq!(
                (followers.subject_type, followers.subject_id, followers.change, followers.changed_at),
                (subject_type as i32, id, Change::Audience(AUDIENCE_FRIENDS), at),
                "{topic}"
            );
            assert_eq!(change(7).change, Change::Audience(AUDIENCE_PRIVATE), "{topic}: close friends");
            assert_eq!(change(8).change, Change::Audience(AUDIENCE_PRIVATE), "{topic}: a circle");
            assert_eq!(change(1).change, Change::Audience(AUDIENCE_FRIENDS), "{topic}: public, announced to friends");
        }
    }

    #[test]
    fn a_note_visibility_becomes_the_audience_of_its_authors_entries() {
        let (note, author) = (Uuid::now_v7(), Uuid::now_v7());
        let audience = |visibility: i64| {
            subject_change(&event(
                "notes.note.visibility_changed",
                serde_json::json!({ "note_id": note, "author_id": author, "visibility": visibility }),
            ))
            .map(|change| (change.owner_id, change.change))
        };
        assert_eq!(audience(1), Some((Some(author), Change::Audience(AUDIENCE_PUBLIC))));
        assert_eq!(audience(4), Some((Some(author), Change::Audience(AUDIENCE_FRIENDS))));
        assert_eq!(audience(5), Some((Some(author), Change::Audience(AUDIENCE_PRIVATE))));
        assert_eq!(audience(99), Some((Some(author), Change::Audience(AUDIENCE_PRIVATE))), "unknown: narrowest");
        let ownerless = event("notes.note.visibility_changed", serde_json::json!({ "note_id": note, "visibility": 1 }));
        assert_eq!(subject_change(&ownerless), None);
    }

    #[test]
    fn a_note_change_is_ordered_by_when_it_was_made_not_by_its_event() {
        let (note, author) = (Uuid::now_v7(), Uuid::now_v7());
        let made = now() - chrono::Duration::seconds(3);
        let change = subject_change(&event(
            "notes.note.visibility_changed",
            serde_json::json!({ "note_id": note, "author_id": author, "visibility": 4, "changed_at": made }),
        ))
        .unwrap();
        assert_eq!(change.changed_at, made);
        let video = subject_change(&event(
            "video.video.published",
            serde_json::json!({ "video_id": note, "owner_id": author, "visibility": 5 }),
        ))
        .unwrap();
        assert_eq!(video.change, Change::Audience(AUDIENCE_PRIVATE), "published, but private");
    }

    #[test]
    fn every_rule_has_a_distinct_topic() {
        let mut topics: Vec<&str> = topics().collect();
        topics.sort_unstable();
        topics.dedup();
        assert_eq!(topics.len(), RULES.len());
    }
}
