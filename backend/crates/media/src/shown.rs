//! Which holder stands for which content: the one table that says what shows an
//! upload, and which uploads a piece of content shows.
//!
//! A holder is a string its domain chooses ([`crate::assets`]). Reports and
//! cases are about content, by type and ID, and have to keep its uploads
//! ([`crate::assets::keep_shown_by`]). Content that can be reported and shows
//! uploads has its line here; without one a case about it has no pictures.
use tokuly_core::prelude::*;
use tokuly_proto::common::SubjectType;

const SHOWN_AS: &[(SubjectType, &str)] = &[
    (SubjectType::SUBJECT_TYPE_USER, "identity:avatar:"),
    (SubjectType::SUBJECT_TYPE_USER, "identity:banner:"),
    (SubjectType::SUBJECT_TYPE_USER, "identity:avatar-video:"),
    (SubjectType::SUBJECT_TYPE_CHANNEL, "video:channel-icon:"),
    (SubjectType::SUBJECT_TYPE_CHANNEL, "video:channel-banner:"),
    (SubjectType::SUBJECT_TYPE_NOTE, "notes:note:"),
    (SubjectType::SUBJECT_TYPE_STORY, "notes:story:"),
    (SubjectType::SUBJECT_TYPE_VIDEO, "video:video:"),
    // The file it played until it was replaced a moment ago.
    (SubjectType::SUBJECT_TYPE_VIDEO, "video:retired:"),
    (SubjectType::SUBJECT_TYPE_SHORT, "shorts:short:"),
    (SubjectType::SUBJECT_TYPE_LIVE_STREAM, "live:stream:"),
    (SubjectType::SUBJECT_TYPE_CLIP, "live:clip:"),
    (SubjectType::SUBJECT_TYPE_COMMENT, "engagement:comment:"),
    (SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, "chat:message:"),
    (SubjectType::SUBJECT_TYPE_STAMP, "stamp:"),
    (SubjectType::SUBJECT_TYPE_CUSTOM_EMOJI, "emoji:"),
    (SubjectType::SUBJECT_TYPE_PLACE, "geo:place:"),
    (SubjectType::SUBJECT_TYPE_QUESTION, "ask:answer:"),
    (SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION, "ask:question:"),
    (SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION, "ask:response:"),
    (SubjectType::SUBJECT_TYPE_COMMUNITY, "community:icon:"),
    (SubjectType::SUBJECT_TYPE_COMMUNITY, "community:banner:"),
    (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, "community:thread:"),
    (SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY, "community:reply:"),
    (SubjectType::SUBJECT_TYPE_COMMUNITY_EVENT, "community:event:"),
    (SubjectType::SUBJECT_TYPE_MOMENT, "moments:moment:"),
    (SubjectType::SUBJECT_TYPE_MOMENT_REACTION, "moments:reaction:"),
    (SubjectType::SUBJECT_TYPE_VLOG, "moments:vlog:"),
    (SubjectType::SUBJECT_TYPE_DROP, "geo:drop:"),
];

/// Content that shows the uploads of something else beside its own: a question's
/// picture is above the answer, and a response's is on the prompt's page.
const SHOWS_TOO: &[(SubjectType, &str)] =
    &[(SubjectType::SUBJECT_TYPE_QUESTION, "ask:question:"), (SubjectType::SUBJECT_TYPE_QUESTION, "ask:response:")];

/// The content behind a holder; `None` for what is no subject of its own.
pub fn shown_by(holder: &str) -> Option<(SubjectType, Uuid)> {
    SHOWN_AS.iter().find_map(|(kind, prefix)| Some((*kind, holder.strip_prefix(prefix)?.parse().ok()?)))
}

/// The holders under which the uploads of this content are held.
pub fn holders_showing(subject_type: SubjectType, subject_id: Uuid) -> Vec<String> {
    let of_it = SHOWN_AS.iter().chain(SHOWS_TOO).filter(|(kind, _)| *kind == subject_type);
    of_it.map(|(_, prefix)| format!("{prefix}{subject_id}")).collect()
}

/// What the holders of all content that shows uploads begin with.
pub(crate) fn prefixes() -> impl Iterator<Item = &'static str> {
    SHOWN_AS.iter().map(|(_, prefix)| *prefix)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_table_reads_both_ways() {
        let id = Uuid::now_v7();
        for (kind, prefix) in SHOWN_AS {
            let holder = format!("{prefix}{id}");
            assert_eq!(shown_by(&holder), Some((*kind, id)));
            assert!(holders_showing(*kind, id).contains(&holder), "{holder}");
        }
        for (kind, prefix) in SHOWS_TOO {
            let holder = format!("{prefix}{id}");
            assert!(shown_by(&holder).is_some_and(|(of, _)| of != *kind), "{holder} is something else's");
            assert!(holders_showing(*kind, id).contains(&holder), "{holder}");
        }
        assert_eq!(shown_by(&format!("admin:case:{id}")), None);
        assert_eq!(shown_by("notes:note:"), None);
        assert!(holders_showing(SubjectType::SUBJECT_TYPE_PLAN, id).is_empty());
    }
}
