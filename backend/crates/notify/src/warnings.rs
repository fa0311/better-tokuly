//! Words an author keeps behind a content warning.
//!
//! An entry's body is a copy of what the notification is about, stored when it
//! happened, and so is a push that waits in the queue. The copy may be of words
//! that are behind a content warning: the author added one since, or it was
//! stored by a version that quoted them. So what a copy quotes is asked about
//! each time it is shown (`SubjectResolver::behind_warning`), and a thing with a
//! warning is called by its warning. The rows stay as they are.
use std::collections::HashMap;

use tokuly_core::{outbound::Localized, prelude::*};
use tokuly_proto::common::SubjectType;

use crate::{delivery::PushJob, inbox::NotificationRow};

/// Where a notification shows the words or the picture of what it is about.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Shows {
    /// The body is its words.
    Body,
    /// The body is its words, the picture its own.
    BodyAndPicture,
    /// The title has its words within a sentence.
    Title,
}

/// What a notification quotes: the subject, and where. `None` for one that
/// quotes nothing of a subject (a comment's words are the comment's).
fn quoted(kind: &str, subject: Option<(i32, Uuid)>, data: &serde_json::Value) -> Option<(Shows, i32, Uuid)> {
    match kind {
        "engagement.like" => subject.map(|(subject_type, id)| (Shows::BodyAndPicture, subject_type, id)),
        "engagement.comment" => subject.map(|(subject_type, id)| (Shows::Title, subject_type, id)),
        // Every notification of the notes domain that names a note quotes it;
        // the picture is the actor's.
        _ if kind.starts_with("notes.") => {
            let id = data.get("note_id")?.as_str().and_then(|id| Uuid::parse_str(id).ok())?;
            Some((Shows::Body, SubjectType::SUBJECT_TYPE_NOTE as i32, id))
        }
        _ => None,
    }
}

/// A stored copy of a notification.
pub(crate) trait Copied {
    fn quotes(&self) -> (&str, Option<(i32, Uuid)>, &serde_json::Value);
    fn set_title(&mut self, title: Localized);
    fn set_body(&mut self, body: Localized);
    fn drop_picture(&mut self);
}

/// Puts the warnings of things that have one in place of their words in
/// `copies`, for `user_id`, whose notifications these are.
pub(crate) async fn cover<T: Copied>(core: &Core, user_id: Uuid, copies: &mut [T]) -> AppResult<()> {
    let quoted_by = |copy: &T| {
        let (kind, subject, data) = copy.quotes();
        quoted(kind, subject, data)
    };
    let subjects: Vec<(i32, Uuid)> = copies.iter().filter_map(quoted_by).map(|(_, kind, id)| (kind, id)).collect();
    let warned: HashMap<Uuid, Localized> = core.subjects.behind_warning(subjects, Some(user_id)).await?;
    if warned.is_empty() {
        return Ok(());
    }
    for copy in copies {
        let Some((shows, _, id)) = quoted_by(copy) else { continue };
        let Some(name) = warned.get(&id) else { continue };
        match shows {
            Shows::Body => copy.set_body(name.clone()),
            Shows::BodyAndPicture => {
                copy.set_body(name.clone());
                copy.drop_picture();
            }
            Shows::Title => copy.set_title(Localized::new("コメントがついたよ！", "You got a new comment")),
        }
    }
    Ok(())
}

impl Copied for NotificationRow {
    fn quotes(&self) -> (&str, Option<(i32, Uuid)>, &serde_json::Value) {
        (&self.kind, self.subject_type.zip(self.subject_id), &self.data)
    }

    fn set_title(&mut self, title: Localized) {
        (self.title_ja, self.title_en) = (title.ja, title.en);
    }

    fn set_body(&mut self, body: Localized) {
        (self.body_ja, self.body_en) = (body.ja, body.en);
    }

    fn drop_picture(&mut self) {
        self.image_url = None;
    }
}

impl Copied for PushJob {
    fn quotes(&self) -> (&str, Option<(i32, Uuid)>, &serde_json::Value) {
        (&self.kind, self.subject, &self.data)
    }

    fn set_title(&mut self, title: Localized) {
        self.title = title;
    }

    fn set_body(&mut self, body: Localized) {
        self.body = body;
    }

    fn drop_picture(&mut self) {
        self.image_url = None;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_notification_quotes_what_it_is_about() {
        let (note, other) = (Uuid::now_v7(), Uuid::now_v7());
        let kind = SubjectType::SUBJECT_TYPE_NOTE as i32;
        let named = serde_json::json!({ "note_id": note });
        for about_a_note in ["notes.reply", "notes.like", "notes.antenna", "notes.poll_ended"] {
            assert_eq!(quoted(about_a_note, None, &named), Some((Shows::Body, kind, note)));
        }
        assert_eq!(quoted("notes.story_reaction", Some((4, other)), &serde_json::json!({ "story_id": other })), None);
        assert_eq!(quoted("notes.list_added", None, &serde_json::Value::Null), None);
        let subject = Some((kind, note));
        assert_eq!(quoted("engagement.like", subject, &named), Some((Shows::BodyAndPicture, kind, note)));
        assert_eq!(quoted("engagement.comment", subject, &named), Some((Shows::Title, kind, note)));
        assert_eq!(quoted("engagement.reply", subject, &named), None);
        assert_eq!(quoted("note.remote_like", subject, &serde_json::Value::Null), None);
    }
}
