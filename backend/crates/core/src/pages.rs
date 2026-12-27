//! The addresses of the pages that are one thing: the one table both ways.
//!
//! A domain that publishes where its thing is (a notification's path, a
//! search hit, a share, a card) takes the address from here, and a link
//! someone wrote is read back to its thing by [`named`] from the same
//! entries. So a published address always leads to the thing it was
//! published for: a domain that wrote its own once published a community at
//! the address of a video channel.
//!
//! The addresses are the web app's routes (`apps/web/src/routes`); the app
//! opens the same paths. A new kind of thing gets its entry here, its
//! subject resolver, and its route.
use std::fmt::Display;

use tokuly_proto::common::SubjectType;
use url::Url;

/// A page that names a thing: the path up to the ID, and which segments
/// after it are other pages of the same area rather than IDs.
pub struct Thing {
    pub kind: SubjectType,
    /// The segments before the ID, e.g. `["news", "articles"]`.
    at: &'static [&'static str],
    /// First segments after `at` that are not IDs (`/shorts/new`).
    not_ids: &'static [&'static str],
}

impl Thing {
    const fn new(kind: SubjectType, at: &'static [&'static str], not_ids: &'static [&'static str]) -> Self {
        Self { kind, at, not_ids }
    }

    /// The address of the thing with this ID (or handle, or code).
    pub fn path(&self, id: impl Display) -> String {
        format!("/{}/{id}", self.at.join("/"))
    }
}

use SubjectType::*;

pub const USER: Thing = Thing::new(SUBJECT_TYPE_USER, &["u"], &[]);
pub const CHANNEL: Thing = Thing::new(SUBJECT_TYPE_CHANNEL, &["c"], &[]);
pub const NOTE: Thing =
    Thing::new(SUBJECT_TYPE_NOTE, &["notes"], &["antennas", "channels", "clips", "drafts", "lists", "tags"]);
pub const STORY: Thing = Thing::new(SUBJECT_TYPE_STORY, &["stories"], &["archive"]);
pub const VIDEO: Thing = Thing::new(SUBJECT_TYPE_VIDEO, &["watch"], &["channels", "history", "playlists"]);
pub const SHORT: Thing = Thing::new(SUBJECT_TYPE_SHORT, &["shorts"], &["new", "saved", "studio", "tags"]);
pub const LIVE_STREAM: Thing = Thing::new(SUBJECT_TYPE_LIVE_STREAM, &["live"], &["clips", "gifts"]);
pub const CLIP: Thing = Thing::new(SUBJECT_TYPE_CLIP, &["clip"], &[]);
pub const PLAYLIST: Thing = Thing::new(SUBJECT_TYPE_PLAYLIST, &["playlist"], &[]);
pub const STAMP_PACK: Thing =
    Thing::new(SUBJECT_TYPE_STAMP_PACK, &["stamps"], &["browse", "creator", "library", "studio"]);
pub const PLACE: Thing = Thing::new(SUBJECT_TYPE_PLACE, &["places"], &["new"]);
pub const NEWS_ARTICLE: Thing = Thing::new(SUBJECT_TYPE_NEWS_ARTICLE, &["news", "articles"], &[]);
pub const CUSTOM_EMOJI: Thing =
    Thing::new(SUBJECT_TYPE_CUSTOM_EMOJI, &["emoji"], &["my-deck", "new-emoji", "submissions"]);
pub const QUESTION: Thing = Thing::new(SUBJECT_TYPE_QUESTION, &["ask", "q"], &[]);
pub const PLAN: Thing =
    Thing::new(SUBJECT_TYPE_PLAN, &["plans"], &["anniversaries", "calendar", "countdowns", "free", "new", "polls"]);
pub const SPACE: Thing = Thing::new(SUBJECT_TYPE_SPACE, &["spaces"], &["hangouts"]);
/// A hangout is a space under its own address.
pub const HANGOUT: Thing = Thing::new(SUBJECT_TYPE_SPACE, &["hangouts"], &[]);
pub const STUDY_ROOM: Thing = Thing::new(SUBJECT_TYPE_STUDY_ROOM, &["school", "rooms"], &[]);
pub const WATCH_PARTY: Thing = Thing::new(SUBJECT_TYPE_WATCH_PARTY, &["party"], &[]);
pub const GROUP_INVITE: Thing = Thing::new(SUBJECT_TYPE_GROUP_INVITE, &["join", "group"], &[]);
pub const MOMENT: Thing = Thing::new(SUBJECT_TYPE_MOMENT, &["moments"], &["calendar", "camera", "year"]);
pub const VLOG: Thing = Thing::new(SUBJECT_TYPE_VLOG, &["vlog"], &["new", "days"]);

/// Every address a thing is published at.
pub const PUBLISHED: &[&Thing] = &[
    &USER,
    &CHANNEL,
    &NOTE,
    &STORY,
    &VIDEO,
    &SHORT,
    &LIVE_STREAM,
    &CLIP,
    &PLAYLIST,
    &STAMP_PACK,
    &PLACE,
    &NEWS_ARTICLE,
    &CUSTOM_EMOJI,
    &QUESTION,
    &PLAN,
    &SPACE,
    &HANGOUT,
    &STUDY_ROOM,
    &WATCH_PARTY,
    &GROUP_INVITE,
    &MOMENT,
    &VLOG,
];

/// Pages that name a thing and that nothing is published at: other routes of
/// the web app to the same thing, which people copy from the address bar.
const ALSO: &[Thing] = &[
    Thing::new(SUBJECT_TYPE_NEWS_ARTICLE, &["news"], &["articles", "interests", "sources"]),
    Thing::new(SUBJECT_TYPE_SPACE, &["spaces", "hangouts"], &[]),
    // A party's link opens one page for an account and one for a guest.
    Thing::new(SUBJECT_TYPE_WATCH_PARTY, &["join", "party"], &[]),
];

/// Things that have no page of their own: they open on the map, at their pin,
/// and the query names them instead of the path.
pub mod map {
    use std::fmt::Display;

    /// The only segment of the map's address.
    pub(super) const AT: &str = "map";
    pub(super) const DROP: &str = "drop";

    pub fn drop(id: impl Display) -> String {
        format!("/{AT}?{DROP}={id}")
    }
}

/// A community and what is inside it. Its pages hang under the community's
/// handle, so they are functions of two names instead of entries above.
pub mod community {
    use std::fmt::Display;

    /// The first segment of every page of a community.
    pub(super) const AT: &str = "g";

    /// The pages of a community that only its staff opens.
    #[derive(Clone, Copy, Debug, PartialEq, Eq)]
    pub enum Staff {
        /// People who asked to join.
        Requests,
        /// Posts held for review.
        Queue,
        /// What the staff did.
        Log,
    }

    pub fn home(handle: &str) -> String {
        format!("/{AT}/{handle}")
    }

    pub fn thread(handle: &str, short_id: impl Display) -> String {
        format!("/{AT}/{handle}/t/{short_id}")
    }

    /// A thread, opened at one of its replies.
    pub fn reply(handle: &str, thread_short_id: impl Display, reply_id: impl Display) -> String {
        format!("/{AT}/{handle}/t/{thread_short_id}?reply={reply_id}")
    }

    pub fn event(handle: &str, event_id: impl Display) -> String {
        format!("/{AT}/{handle}/events/{event_id}")
    }

    pub fn staff(handle: &str, page: Staff) -> String {
        let section = match page {
            Staff::Requests => "requests",
            Staff::Queue => "queue",
            Staff::Log => "log",
        };
        format!("/{AT}/{handle}/manage/{section}")
    }

    /// The page an invitation's code opens.
    pub fn invite(code: &str) -> String {
        format!("/join/{code}")
    }
}

/// An ID, a handle or a code as a path carries it: short, and of letters
/// that need no escaping.
fn plain(id: &str) -> bool {
    (1..=64).contains(&id.len())
        && id.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.'))
}

/// The thing the page at this address of ours is: its kind and the ID or
/// handle in the address. `None` for a page that is not one thing.
pub fn named(url: &Url) -> Option<(SubjectType, String)> {
    let segments: Vec<&str> = url.path_segments()?.filter(|segment| !segment.is_empty()).collect();
    let asked = |name: &str| url.query_pairs().find(|(key, _)| key == name).map(|(_, id)| id);
    let on_map = if segments == [map::AT] { asked(map::DROP) } else { None };
    let (kind, id) = match segments.as_slice() {
        [map::AT] => (SUBJECT_TYPE_DROP, on_map.as_deref()?),
        // The short form of a profile, as people write it.
        [handle] if handle.starts_with('@') => (SUBJECT_TYPE_USER, &handle[1..]),
        // A community's other pages (`manage`) are the community.
        [community::AT, _, "t", id, ..] => (SUBJECT_TYPE_COMMUNITY_THREAD, *id),
        [community::AT, _, "events", id, ..] => (SUBJECT_TYPE_COMMUNITY_EVENT, *id),
        [community::AT, handle, ..] => (SUBJECT_TYPE_COMMUNITY, handle.trim_start_matches('+')),
        _ => PUBLISHED
            .iter()
            .copied()
            .chain(ALSO)
            // Where two start alike (`/news/articles/<id>`, `/news/<id>`), the longer one is meant.
            .filter(|thing| segments.len() > thing.at.len() && segments.starts_with(thing.at))
            .max_by_key(|thing| thing.at.len())
            .and_then(|thing| {
                let id = segments[thing.at.len()];
                (!thing.not_ids.contains(&id)).then_some((thing.kind, id))
            })?,
    };
    let id = id.trim_start_matches('@');
    plain(id).then(|| (kind, id.to_owned()))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn named_at(path: &str) -> Option<(SubjectType, String)> {
        named(&Url::parse("https://tokuly.example").unwrap().join(path).unwrap())
    }

    #[test]
    fn a_published_address_leads_to_the_thing_it_was_published_for() {
        for thing in PUBLISHED {
            let path = thing.path("aB3-x_9");
            assert_eq!(named_at(&path), Some((thing.kind, "aB3-x_9".to_owned())), "{path}");
        }
        let community = Some((SUBJECT_TYPE_COMMUNITY, "neko".to_owned()));
        assert_eq!(named_at(&community::home("neko")), community);
        for page in [community::Staff::Requests, community::Staff::Queue, community::Staff::Log] {
            assert_eq!(named_at(&community::staff("neko", page)), community, "{page:?}");
        }
        let thread = Some((SUBJECT_TYPE_COMMUNITY_THREAD, "bXou6FpLkfK".to_owned()));
        assert_eq!(named_at(&community::thread("neko", "bXou6FpLkfK")), thread);
        assert_eq!(named_at(&community::reply("neko", "bXou6FpLkfK", "0190a1b2")), thread);
        assert_eq!(named_at(&community::event("neko", "abc")), Some((SUBJECT_TYPE_COMMUNITY_EVENT, "abc".to_owned())));
        assert_eq!(named_at(&map::drop("0190a1b2-0000")), Some((SUBJECT_TYPE_DROP, "0190a1b2-0000".to_owned())));
    }

    #[test]
    fn no_two_kinds_are_published_at_one_address() {
        for (index, thing) in PUBLISHED.iter().enumerate() {
            assert_ne!(thing.at, [community::AT], "a community's pages are not a table entry");
            for other in &PUBLISHED[index + 1..] {
                assert_ne!(thing.at, other.at, "{:?} and {:?}", thing.kind, other.kind);
            }
        }
    }

    #[test]
    fn an_invitation_is_not_a_channel_and_not_a_community() {
        assert_eq!(named_at(&community::invite("Ab12Cd34")), None);
    }

    #[test]
    fn the_longer_of_two_starts_is_meant() {
        assert_eq!(named_at("/news/articles/abc"), Some((SUBJECT_TYPE_NEWS_ARTICLE, "abc".to_owned())));
        assert_eq!(named_at("/news/abc"), Some((SUBJECT_TYPE_NEWS_ARTICLE, "abc".to_owned())));
        assert_eq!(named_at("/news/articles"), None);
        assert_eq!(named_at("/spaces/hangouts/abc"), Some((SUBJECT_TYPE_SPACE, "abc".to_owned())));
        assert_eq!(named_at("/spaces/hangouts"), None);
        assert_eq!(named_at("/join/party/abc"), Some((SUBJECT_TYPE_WATCH_PARTY, "abc".to_owned())));
    }
}
