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
//!
//! An address is a [`PagePath`], which only this module makes: from an
//! entry of the table below, or of the list of the other pages ([`list`]).
//! Whatever publishes an address takes that type, so one that is not
//! listed does not compile. The list is written to
//! `packages/core/src/pages/published.json`, which the unit tests of the
//! web and the app hold against their routes and screens.
use std::fmt::Display;

use percent_encoding::{AsciiSet, NON_ALPHANUMERIC, utf8_percent_encode};
use tokuly_proto::common::SubjectType;
use url::Url;

mod list;
mod path;

pub use list::*;
pub use path::{COMMENT, PagePath, or_none};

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
    pub fn path(&self, id: impl Display) -> PagePath {
        let id = id.to_string();
        PagePath::made(format!("/{}/{}", self.at.join("/"), utf8_percent_encode(&id, SEGMENT)))
    }

    /// The entry as a URI Template, as the list writes it.
    #[cfg(test)]
    fn template(&self) -> String {
        format!("/{}/{{id}}", self.at.join("/"))
    }
}

/// What a segment of a path carries as it is (RFC 3986, "unreserved").
const SEGMENT: &AsciiSet = &NON_ALPHANUMERIC.remove(b'-').remove(b'_').remove(b'.').remove(b'~');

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
pub const NEWS_ARTICLE: Thing = Thing::new(SUBJECT_TYPE_NEWS_ARTICLE, &["news"], &["articles", "interests", "sources"]);
pub const CUSTOM_EMOJI: Thing =
    Thing::new(SUBJECT_TYPE_CUSTOM_EMOJI, &["emoji"], &["my-deck", "new-emoji", "submissions"]);
pub const QUESTION: Thing = Thing::new(SUBJECT_TYPE_QUESTION, &["ask", "q"], &[]);
pub const PLAN: Thing =
    Thing::new(SUBJECT_TYPE_PLAN, &["plans"], &["anniversaries", "calendar", "countdowns", "free", "new", "polls"]);
pub const SPACE: Thing = Thing::new(SUBJECT_TYPE_SPACE, &["spaces"], &["hangouts"]);
/// A hangout is a space under its own address.
pub const HANGOUT: Thing = Thing::new(SUBJECT_TYPE_SPACE, &["spaces", "hangouts"], &[]);
pub const STUDY_ROOM: Thing = Thing::new(SUBJECT_TYPE_STUDY_ROOM, &["school", "rooms"], &[]);
pub const WATCH_PARTY: Thing = Thing::new(SUBJECT_TYPE_WATCH_PARTY, &["party"], &[]);
pub const GROUP_INVITE: Thing = Thing::new(SUBJECT_TYPE_GROUP_INVITE, &["join", "group"], &[]);
pub const ROOM_INVITE: Thing = Thing::new(SUBJECT_TYPE_ROOM_INVITE, &["join", "room"], &[]);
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
    &ROOM_INVITE,
    &MOMENT,
    &VLOG,
];

/// Pages that name a thing and that nothing is published at: other routes of
/// the web app to the same thing, which people copy from the address bar.
const ALSO: &[Thing] = &[
    // Earlier addresses of an article and a hangout, which the web leads on to the page.
    Thing::new(SUBJECT_TYPE_NEWS_ARTICLE, &["news", "articles"], &[]),
    Thing::new(SUBJECT_TYPE_SPACE, &["hangouts"], &[]),
    // A party's link opens one page for an account and one for a guest.
    Thing::new(SUBJECT_TYPE_WATCH_PARTY, &["join", "party"], &[]),
];

/// An ID, a handle or a code as a path carries it: short, and of letters
/// that need no escaping.
fn plain(id: &str) -> bool {
    (1..=64).contains(&id.len())
        && id.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.'))
}

/// The thing the page at this address of ours is about: its kind and the ID
/// or handle in the address. `None` for a page that is not about one thing.
/// Read from the entries the addresses are published from: the table of
/// things and the list. Where several fit (`/news/articles/<id>` and
/// `/news/<id>`), the one that says more of the path is meant.
pub fn named(url: &Url) -> Option<(SubjectType, String)> {
    let segments: Vec<&str> = url.path_segments()?.filter(|segment| !segment.is_empty()).collect();
    // The short form of a profile, as people write it.
    let short = match segments.as_slice() {
        [handle] if handle.starts_with('@') => Some((1, SUBJECT_TYPE_USER, Some((*handle).to_owned()))),
        _ => None,
    };
    let things = PUBLISHED
        .iter()
        .copied()
        .chain(ALSO)
        .filter(|thing| segments.len() > thing.at.len() && segments.starts_with(thing.at))
        .map(|thing| {
            let id = segments[thing.at.len()];
            (thing.at.len() + 1, thing.kind, (!thing.not_ids.contains(&id)).then(|| id.to_owned()))
        });
    let listed = list::naming().filter_map(|(page, variable, kind)| {
        path::read(page.template, variable, &segments, url).map(|(depth, id)| (depth, kind, Some(id)))
    });
    let (_, kind, id) = short.into_iter().chain(things).chain(listed).max_by_key(|(depth, ..)| *depth)?;
    let id = id?;
    // A handle is also written `@neko`, a community's `+neko`.
    let id = id.trim_start_matches(if kind == SUBJECT_TYPE_COMMUNITY { '+' } else { '@' });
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
            assert_eq!(named_at(path.as_str()), Some((thing.kind, "aB3-x_9".to_owned())), "{path}");
        }
        for (page, variable, kind) in list::naming() {
            let values: Vec<(&'static str, String)> =
                page.takes.iter().map(|name| (*name, format!("a-{name}"))).collect();
            let path = path::expand(page.template, &values);
            assert_eq!(named_at(path.as_str()), Some((kind, format!("a-{variable}"))), "{path}");
        }
    }

    #[test]
    fn a_page_of_the_map_is_about_what_its_query_names() {
        assert_eq!(named_at(map_drop("0190a1b2-0000").as_str()), Some((SUBJECT_TYPE_DROP, "0190a1b2-0000".to_owned())));
        assert_eq!(named_at("/map?place=cafe&zoom=3"), Some((SUBJECT_TYPE_PLACE, "cafe".to_owned())));
        for nothing in ["/map", "/map?drop=", "/map?panel=safety", "/map/abc?drop=abc", "/notes?drop=abc"] {
            assert_eq!(named_at(nothing), None, "{nothing}");
        }
        // No kind of subject: said by no entry.
        assert_eq!(named_at(map_sos("abc").as_str()), None);
        assert_eq!(named_at(map_gathering("abc").as_str()), None);
    }

    #[test]
    fn the_pages_below_a_community_are_the_community() {
        for path in ["/g/neko", "/g/+neko", "/g/neko/manage/roles", "/g/neko/t", "/g/neko/events"] {
            assert_eq!(named_at(path), Some((SUBJECT_TYPE_COMMUNITY, "neko".to_owned())), "{path}");
        }
        assert_eq!(named_at("/g/neko/t/abc/x"), Some((SUBJECT_TYPE_COMMUNITY_THREAD, "abc".to_owned())));
        assert_eq!(named_at("/g/"), None);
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
        assert_eq!(named_at(community::invite("Ab12Cd34").as_str()), None);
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

    /// The things whose pages show comments, so that a comment there is published at its page's address.
    const COMMENTED: &[&Thing] =
        &[&VIDEO, &SHORT, &LIVE_STREAM, &CLIP, &PLAYLIST, &STAMP_PACK, &PLACE, &NEWS_ARTICLE, &QUESTION, &PLAN, &VLOG];
    /// The one of them that is no entry of the table of things.
    const COMMENTED_PAGE: &str = "/g/{handle}/events/{event}";
    const SAMPLE_COMMENT: &str = "0190a1b2-0000-7000-8000-000000000001";

    /// The value the checked-in list fills every variable with.
    const SAMPLE: &str = "aB3-x_9";

    /// An entry as the checked-in list has it; `atComment` is the page opened at a comment, where it shows them.
    fn entry(template: &str, path: &PagePath, web_only: bool, commented: bool) -> serde_json::Value {
        serde_json::json!({
            "template": template,
            "example": path.as_str(),
            "webOnly": web_only,
            "atComment": commented.then(|| path.at_comment(SAMPLE_COMMENT)),
        })
    }

    fn published() -> String {
        let mut entries: Vec<serde_json::Value> = PUBLISHED
            .iter()
            .map(|thing| {
                let path = thing.path(SAMPLE);
                let commented = COMMENTED.iter().any(|other| other.at == thing.at);
                entry(&thing.template(), &path, false, commented)
            })
            .collect();
        entries.extend(list::all().map(|page| {
            let values: Vec<(&'static str, String)> =
                page.takes.iter().map(|name| (*name, SAMPLE.to_owned())).collect();
            let path = path::expand(page.template, &values);
            entry(page.template, &path, page.shown == list::Shown::WebOnly, page.template == COMMENTED_PAGE)
        }));
        format!("{}\n", serde_json::to_string_pretty(&entries).expect("the list is JSON"))
    }

    #[test]
    fn every_entry_takes_what_its_template_names() {
        for page in list::all() {
            assert_eq!(path::variables(page.template), page.takes, "{}", page.template);
            assert!(page.template.starts_with('/'), "{}", page.template);
        }
        for (page, variable, _) in list::naming() {
            assert!(page.takes.contains(&variable), "{} names what it does not take", page.template);
        }
        for page in community::PAGES.iter().filter(|page| page.template != "/join/{code}") {
            assert!(page.template.starts_with(&format!("/{}/", community::AT)), "{}", page.template);
        }
    }

    #[test]
    fn no_address_is_listed_twice() {
        let templates: Vec<String> = PUBLISHED
            .iter()
            .map(|thing| thing.template())
            .chain(list::all().map(|page| page.template.to_owned()))
            .collect();
        for (index, template) in templates.iter().enumerate() {
            assert!(!templates[index + 1..].contains(template), "{template} is listed twice");
        }
    }

    #[test]
    fn what_a_page_takes_is_escaped() {
        assert_eq!(notes_tag("春").as_str(), "/notes/tags/%E6%98%A5");
        assert_eq!(map_friend("a b&c").as_str(), "/map?friend=a%20b%26c");
        assert_eq!(fediverse("@bob@xn--w8j2f.com").as_str(), "/fediverse/@bob@xn--w8j2f.com");
        assert_eq!(USER.path("a/b").as_str(), "/u/a%2Fb");
        assert_eq!(MAP_SAFETY.as_str(), "/map?panel=safety");
    }

    #[test]
    fn a_comment_is_a_query_of_its_page() {
        assert_eq!(VIDEO.path("abc").at_comment(7).as_str(), "/watch/abc?comment=7");
        assert_eq!(community::reply("neko", "abc", 1).at_comment(7).as_str(), "/g/neko/t/abc?reply=1&comment=7");
    }

    /// The list the web and the app hold against their routes and screens.
    /// `TOKULY_WRITE_PAGES=1 cargo test -p tokuly-core pages::` writes it.
    #[test]
    fn the_checked_in_list_is_this_one() {
        let file =
            std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../packages/core/src/pages/published.json");
        let published = published();
        if std::env::var_os("TOKULY_WRITE_PAGES").is_some() {
            std::fs::write(&file, &published).expect("the list is written");
        }
        let checked_in = std::fs::read_to_string(&file).unwrap_or_default();
        assert!(
            checked_in == published,
            "packages/core/src/pages/published.json is out of date: run \
             `TOKULY_WRITE_PAGES=1 cargo test -p tokuly-core pages::` and commit it"
        );
    }
}
