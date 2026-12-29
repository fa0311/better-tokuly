//! Links to this instance's own pages, resolved to the thing they name
//! (`EngagementService.ResolveLinks`).
//!
//! A text that links to a note, a video, a place or a profile shows a card of
//! that thing. Our own pages are never fetched for it: [`subject_of`] reads
//! the kind and the ID off the path, and the owning domain's subject
//! resolver answers with the viewer's access, exactly as it does for a
//! comment or a bookmark. A thing the viewer may not see, a deleted one and one
//! that never existed all come back the same way (`available = false`), so a
//! link is never a way to ask whether something exists. One whose owner is in a
//! block with the viewer does too, unless its page stays open to them: then the
//! resolver has decided (`SubjectResolver::decides_on_blocks`), and a card that
//! was gone would tell of the block.
//!
//! Two rules about people sit on top of the resolvers. A banned account's
//! name and picture are shown nowhere: its profile, and whatever carries
//! its byline, is unavailable to everyone. And someone without an account
//! (a crawler, another messenger fetching a preview) gets a profile's card
//! only where a stranger's search inside Tokuly would find the account:
//! discoverable to everyone.
//!
//! In a line of text the server writes (a push, the inbox, a search result) a
//! link reads as what its card shows: this domain is the [`LinkNamer`] of
//! `tokuly_core::link_names`.
//!
//! Which page is which thing is `tokuly_core::pages`, the table the domains
//! publish their addresses from: a new kind of content gets its card by
//! registering a subject resolver and adding its entry there.
use std::{
    collections::{BTreeMap, HashMap},
    time::Duration,
};

use async_trait::async_trait;
use tokuly_core::{
    host::Site,
    link_names::{LinkName, LinkNamer},
    pages,
    prelude::*,
    subject::{AskedDate, SubjectState as State},
};
use tokuly_identity::users;
use tokuly_proto::{
    common::{SubjectRef, SubjectType},
    engagement::{AskedDate as PbAskedDate, AskedDates, LinkTarget, SubjectPreview, SubjectState, asked_date},
};
use url::Url;

use crate::{
    Engagement,
    subjects::{Subject, SubjectKey},
};

/// Calls per minute from one account (or one guest address): a screenful of
/// messages is one call, since clients batch.
const CALLS_PER_MINUTE: u32 = 120;
const MAX_URL_LENGTH: usize = 2048;

/// The kinds whose owner is public by the thing's nature: a profile is the
/// person, and a note, a story, a moment and a drop carry their author's byline.
/// Everything else may be written as a channel or anonymously, and a card
/// must not say who is behind it.
fn names_its_owner(kind: SubjectType) -> bool {
    matches!(
        kind,
        SubjectType::SUBJECT_TYPE_USER
            | SubjectType::SUBJECT_TYPE_NOTE
            | SubjectType::SUBJECT_TYPE_STORY
            | SubjectType::SUBJECT_TYPE_MOMENT
            | SubjectType::SUBJECT_TYPE_VLOG
            | SubjectType::SUBJECT_TYPE_DROP
    )
}

/// The thing a URL of this instance names: its kind and the ID or handle in
/// the path. `None` for other sites and for pages that are not one thing.
pub fn subject_of(input: &str, public_url: &str) -> Option<(SubjectType, String)> {
    let input = input.trim();
    if input.is_empty() || input.len() > MAX_URL_LENGTH {
        return None;
    }
    let url = Url::parse(input).ok()?;
    if !Site::of_address(public_url).is_some_and(|own| own.has(&url)) {
        return None;
    }
    pages::named(&url)
}

fn state_of(state: State) -> SubjectState {
    match state {
        State::Timeless | State::Removed => SubjectState::SUBJECT_STATE_UNSPECIFIED,
        State::Upcoming => SubjectState::SUBJECT_STATE_UPCOMING,
        State::OnAir => SubjectState::SUBJECT_STATE_ON_AIR,
        State::Ended => SubjectState::SUBJECT_STATE_ENDED,
    }
}

fn asked_dates_of(asked: &tokuly_core::subject::AskedDates) -> AskedDates {
    AskedDates {
        dates: asked
            .dates
            .iter()
            .map(|date| PbAskedDate {
                start: Some(match date {
                    AskedDate::On(day) => asked_date::Start::Date(day.to_string()),
                    AskedDate::At(moment) => asked_date::Start::StartAt(Box::new((*moment).into())),
                }),
                ..Default::default()
            })
            .collect(),
        participant_count: asked.participant_count,
        answered_count: asked.answered_count,
        ..Default::default()
    }
}

/// The card of a thing the viewer may not see, or that is not there.
fn unavailable(url: String, kind: SubjectType) -> LinkTarget {
    LinkTarget {
        url,
        subject: SubjectPreview {
            subject: SubjectRef { r#type: kind.into(), ..Default::default() }.into(),
            available: false,
            ..Default::default()
        }
        .into(),
        ..Default::default()
    }
}

/// What a preview shows, when it is there and has no picture.
fn bare_subject(preview: &SubjectPreview) -> Option<(SubjectType, Uuid)> {
    let subject = preview.subject.as_option().filter(|_| preview.available && preview.image_url.is_empty())?;
    Some((subject.r#type.as_known()?, Uuid::parse_str(&subject.id).ok()?))
}

impl Engagement {
    /// `ResolveLinks`: one target per URL, in order. `client_ip` tells guests
    /// apart for the rate limit; `language` is the one a title that holds a
    /// link itself is written in.
    pub(crate) async fn resolve_links(
        &self,
        viewer: Option<Uuid>,
        client_ip: &str,
        language: &str,
        urls: Vec<String>,
    ) -> AppResult<Vec<LinkTarget>> {
        let caller = match viewer {
            Some(viewer) => viewer.to_string(),
            None => format!("guest:{}", crate::shares::guest_key(&self.core, client_ip)),
        };
        self.core.cache.rate_limit(limits::ENGAGEMENT_LINKS, caller, CALLS_PER_MINUTE, Duration::from_secs(60)).await?;
        let resolved = self.named_by(viewer, urls).await?;

        let owners: Vec<Uuid> = resolved
            .iter()
            .filter_map(|(_, named)| match named {
                Some((kind, Some((subject, _)))) if names_its_owner(*kind) => subject.owner(),
                _ => None,
            })
            .collect();
        let owners: HashMap<Uuid, _> =
            if owners.is_empty() { HashMap::new() } else { users::summaries(&self.core, &owners).await? };

        let mut targets: Vec<LinkTarget> = resolved
            .into_iter()
            .map(|(url, named)| match named {
                None => LinkTarget { url, ..Default::default() },
                Some((kind, None)) => unavailable(url, kind),
                Some((kind, Some((subject, state)))) => LinkTarget {
                    url,
                    owner: subject
                        .owner()
                        .filter(|_| names_its_owner(kind))
                        .and_then(|owner| owners.get(&owner).cloned())
                        .into(),
                    subject: subject.preview().into(),
                    state: state_of(state).into(),
                    ..Default::default()
                },
            })
            .collect();
        self.add_asked_dates(viewer, &mut targets).await?;
        self.finish_previews(viewer, language, targets.iter_mut().filter_map(|target| target.subject.as_option_mut()))
            .await;
        Ok(targets)
    }

    /// What the date polls among `targets` ask, each kind asked once.
    async fn add_asked_dates(&self, viewer: Option<Uuid>, targets: &mut [LinkTarget]) -> AppResult<()> {
        let kind = SubjectType::SUBJECT_TYPE_DATE_POLL;
        let poll_in = |target: &LinkTarget| -> Option<Uuid> {
            let subject = target.subject.as_option().filter(|preview| preview.available)?.subject.as_option()?;
            (subject.r#type.as_known() == Some(kind)).then(|| Uuid::parse_str(&subject.id).ok())?
        };
        let polls: Vec<Uuid> = targets.iter().filter_map(poll_in).collect();
        if polls.is_empty() {
            return Ok(());
        }
        let asked = self.core.subjects.asked_dates_now(kind, &polls, viewer).await?;
        for target in targets {
            target.asked_dates = poll_in(target).and_then(|id| asked.get(&id)).map(asked_dates_of).into();
        }
        Ok(())
    }

    /// What `previews` still need before `viewer` gets them: what the links in
    /// their titles name, in place of the addresses (a note that only shares a
    /// video is titled with that video), and the emoji of what has no picture.
    pub(crate) async fn finish_previews<'a>(
        &self,
        viewer: Option<Uuid>,
        language: &str,
        previews: impl IntoIterator<Item = &'a mut SubjectPreview>,
    ) {
        let mut previews: Vec<&mut SubjectPreview> = previews.into_iter().collect();
        let titles: Vec<String> = previews.iter().map(|preview| preview.title.clone()).collect();
        let links =
            self.core.link_names.read(self.core.cfg.public_url(), viewer, titles.iter().map(String::as_str)).await;
        for preview in &mut previews {
            preview.title = links.in_line(&preview.title, language);
        }
        if let Err(error) = self.mark_with_emojis(viewer, &mut previews).await {
            // The kind's own stands there then.
            tracing::warn!(%error, "the emojis of a list of subjects could not be read");
        }
    }

    async fn mark_with_emojis(&self, viewer: Option<Uuid>, previews: &mut [&mut SubjectPreview]) -> AppResult<()> {
        let mut bare: BTreeMap<i32, (SubjectType, Vec<Uuid>)> = BTreeMap::new();
        for (kind, id) in previews.iter().filter_map(|preview| bare_subject(preview)) {
            bare.entry(kind as i32).or_insert_with(|| (kind, Vec::new())).1.push(id);
        }
        let mut emojis = HashMap::new();
        for (kind, ids) in bare.into_values() {
            emojis.extend(self.core.subjects.emojis_now(kind, &ids, viewer).await?);
        }
        for preview in previews {
            if let Some(emoji) = bare_subject(preview).and_then(|(_, id)| emojis.get(&id)) {
                preview.emoji = emoji.clone();
            }
        }
        Ok(())
    }

    /// What each of `urls` names for `viewer`, in order: what a card shows and
    /// what a line of text says are both made of this.
    async fn named_by(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Resolved>> {
        let public_url = self.core.cfg.public_url();
        let named: Vec<(String, Option<(SubjectType, String)>)> = urls
            .into_iter()
            .map(|url| {
                // A kind no domain of this build serves is a plain link.
                let named = subject_of(&url, public_url).filter(|(kind, _)| self.core.subjects.is_registered(*kind));
                (url, named)
            })
            .collect();
        // Each kind is asked once for all its links.
        let mut asked: BTreeMap<i32, (SubjectType, Vec<String>)> = BTreeMap::new();
        for (kind, id) in named.iter().filter_map(|(_, named)| named.as_ref()) {
            let (_, ids) = asked.entry(*kind as i32).or_insert_with(|| (*kind, Vec::new()));
            if !ids.contains(id) {
                ids.push(id.clone());
            }
        }
        let mut cards = HashMap::new();
        for (kind, ids) in asked.into_values() {
            cards.insert(kind as i32, self.core.subjects.cards(kind, &ids, viewer).await?);
        }
        // One cached lookup of the viewer's blocks instead of one per link.
        let hidden = self.hidden_from(viewer).await?;
        let resolved = named
            .into_iter()
            .map(|(url, named)| {
                let Some((kind, id)) = named else { return (url, None) };
                let card = cards.get(&(kind as i32)).and_then(|cards| cards.get(&id)).cloned();
                let shown = card
                    .map(|(info, state)| (Subject { key: SubjectKey::new(kind, info.id), info }, state))
                    .filter(|(subject, _)| {
                        viewer == subject.owner()
                            || !hidden.contains(&subject.info.owner_id)
                            || self.core.subjects.decides_on_blocks(kind)
                    });
                (url, Some((kind, shown)))
            })
            .collect();
        self.without_withheld_people(viewer, resolved).await
    }
}

/// The names of links in the lines of text the server writes: the rules of the
/// card, for whoever reads the line. Not counted against anyone's calls.
#[async_trait]
impl LinkNamer for Engagement {
    async fn names(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Option<LinkName>>> {
        let resolved = self.named_by(viewer, urls).await?;
        Ok(resolved
            .into_iter()
            .map(|(_, named)| {
                let (kind, subject) = named?;
                Some(match subject {
                    Some((subject, _)) => LinkName::Thing { kind, title: subject.info.title },
                    None => LinkName::Unavailable,
                })
            })
            .collect())
    }
}

/// What a link named and, where the viewer may see it, the thing with its state.
type Resolved = (String, Option<(SubjectType, Option<(Subject, State)>)>);

impl Engagement {
    /// Takes out what must not be shown of a person (see the module): the
    /// bylined things of a banned account, and for a guest the profile of an
    /// account strangers may not find.
    async fn without_withheld_people(&self, viewer: Option<Uuid>, resolved: Vec<Resolved>) -> AppResult<Vec<Resolved>> {
        let owners_of = |wanted: fn(SubjectType) -> bool| -> Vec<Uuid> {
            resolved
                .iter()
                .filter_map(|(_, named)| match named {
                    Some((kind, Some((subject, _)))) if wanted(*kind) => subject.owner(),
                    _ => None,
                })
                .collect()
        };
        let bylined = owners_of(names_its_owner);
        if bylined.is_empty() {
            return Ok(resolved);
        }
        let banned = users::banned_among(&self.core, &bylined).await?;
        // `None`: the viewer has an account and opens profiles as the app lets them.
        let findable = match viewer {
            Some(_) => None,
            None => {
                let profiles = owners_of(|kind| kind == SubjectType::SUBJECT_TYPE_USER);
                Some(users::findable_by_anyone_among(&self.core, &profiles).await?)
            }
        };
        let withheld = |kind: SubjectType, subject: &Subject| {
            names_its_owner(kind)
                && subject.owner().is_some_and(|owner| {
                    banned.contains(&owner)
                        || (kind == SubjectType::SUBJECT_TYPE_USER
                            && findable.as_ref().is_some_and(|findable| !findable.contains(&owner)))
                })
        };
        Ok(resolved
            .into_iter()
            .map(|(url, named)| {
                let named =
                    named.map(|(kind, subject)| (kind, subject.filter(|(subject, _)| !withheld(kind, subject))));
                (url, named)
            })
            .collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const OWN: &str = "https://tokuly.example";

    fn named(path: &str) -> Option<(SubjectType, String)> {
        subject_of(&format!("{OWN}{path}"), OWN)
    }

    #[test]
    fn pages_of_things_name_their_kind_and_id() {
        use SubjectType::*;
        for (path, kind, id) in [
            ("/u/alice", SUBJECT_TYPE_USER, "alice"),
            ("/u/alice?tab=media", SUBJECT_TYPE_USER, "alice"),
            ("/@alice", SUBJECT_TYPE_USER, "alice"),
            ("/c/games", SUBJECT_TYPE_CHANNEL, "games"),
            ("/c/games/videos", SUBJECT_TYPE_CHANNEL, "games"),
            ("/notes/0190a1b2-0000-7000-8000-000000000001", SUBJECT_TYPE_NOTE, "0190a1b2-0000-7000-8000-000000000001"),
            ("/stories/abc", SUBJECT_TYPE_STORY, "abc"),
            ("/watch/dQw4w9WgXcQ?t=10", SUBJECT_TYPE_VIDEO, "dQw4w9WgXcQ"),
            ("/shorts/abc123DEF45", SUBJECT_TYPE_SHORT, "abc123DEF45"),
            ("/live/abc", SUBJECT_TYPE_LIVE_STREAM, "abc"),
            ("/clip/abc", SUBJECT_TYPE_CLIP, "abc"),
            ("/playlist/abc", SUBJECT_TYPE_PLAYLIST, "abc"),
            ("/stamps/abc", SUBJECT_TYPE_STAMP_PACK, "abc"),
            ("/places/abc", SUBJECT_TYPE_PLACE, "abc"),
            ("/places/abc/edit", SUBJECT_TYPE_PLACE, "abc"),
            ("/news/articles/abc", SUBJECT_TYPE_NEWS_ARTICLE, "abc"),
            ("/news/abc", SUBJECT_TYPE_NEWS_ARTICLE, "abc"),
            ("/emoji/neko", SUBJECT_TYPE_CUSTOM_EMOJI, "neko"),
            ("/ask/q/abc", SUBJECT_TYPE_QUESTION, "abc"),
            ("/plans/abc", SUBJECT_TYPE_PLAN, "abc"),
            ("/plans/polls/abc123DEF45", SUBJECT_TYPE_DATE_POLL, "abc123DEF45"),
            ("/spaces/abc", SUBJECT_TYPE_SPACE, "abc"),
            ("/spaces/hangouts/abc", SUBJECT_TYPE_SPACE, "abc"),
            ("/hangouts/abc", SUBJECT_TYPE_SPACE, "abc"),
            ("/school/rooms/abc", SUBJECT_TYPE_STUDY_ROOM, "abc"),
            ("/party/abc123DEF4", SUBJECT_TYPE_WATCH_PARTY, "abc123DEF4"),
            ("/join/party/abc123DEF4", SUBJECT_TYPE_WATCH_PARTY, "abc123DEF4"),
            ("/join/group/Ab12Cd34Ef56Gh78", SUBJECT_TYPE_GROUP_INVITE, "Ab12Cd34Ef56Gh78"),
            ("/moments/abc", SUBJECT_TYPE_MOMENT, "abc"),
            ("/vlog/abc", SUBJECT_TYPE_VLOG, "abc"),
            ("/map?drop=abc", SUBJECT_TYPE_DROP, "abc"),
            ("/map?place=abc", SUBJECT_TYPE_PLACE, "abc"),
            ("/map?friend=abc", SUBJECT_TYPE_USER, "abc"),
            ("/g/neko", SUBJECT_TYPE_COMMUNITY, "neko"),
            ("/g/neko/manage/roles", SUBJECT_TYPE_COMMUNITY, "neko"),
            ("/g/neko/t/bXou6FpLkfK", SUBJECT_TYPE_COMMUNITY_THREAD, "bXou6FpLkfK"),
            // The address a plan of a community had as an event.
            ("/g/neko/events/abc", SUBJECT_TYPE_PLAN, "abc"),
        ] {
            assert_eq!(named(path), Some((kind, id.to_owned())), "{path}");
        }
    }

    #[test]
    fn what_a_domain_publishes_is_resolved_to_its_kind() {
        for thing in pages::PUBLISHED {
            let path = thing.path("aB3-x_9");
            assert_eq!(named(path.as_str()), Some((thing.kind, "aB3-x_9".to_owned())), "{path}");
        }
        assert_eq!(named(pages::map_place("abc").as_str()), Some((SubjectType::SUBJECT_TYPE_PLACE, "abc".to_owned())));
        use pages::community;
        assert_eq!(
            named(community::home("neko").as_str()),
            Some((SubjectType::SUBJECT_TYPE_COMMUNITY, "neko".to_owned()))
        );
        assert_eq!(
            named(community::reply("neko", "bXou6FpLkfK", "0190a1b2").as_str()),
            Some((SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, "bXou6FpLkfK".to_owned()))
        );
        assert_eq!(
            named(community::event("neko", "abc").as_str()),
            Some((SubjectType::SUBJECT_TYPE_PLAN, "abc".to_owned()))
        );
    }

    #[test]
    fn other_pages_and_other_sites_name_nothing() {
        for path in [
            "/",
            "/settings",
            "/notes",
            "/notes/drafts",
            "/notes/tags/neko",
            "/shorts/new",
            "/shorts/studio/abc",
            "/watch/history",
            "/live/clips/new",
            "/stamps/browse",
            "/places/new",
            "/map",
            "/map?panel=safety",
            "/map?gathering=abc",
            "/map/abc?drop=abc",
            "/plans/polls",
            "/plans/calendar",
            "/news/sources",
            "/moments/camera",
            "/g/",
            "/chat/abc",
            "/watch/%3Cscript%3E",
            &format!("/watch/{}", "a".repeat(65)),
        ] {
            assert_eq!(named(path), None, "{path}");
        }
        assert_eq!(subject_of("https://elsewhere.example/watch/abc", OWN), None);
        assert_eq!(subject_of("https://tokuly.example.evil.test/watch/abc", OWN), None);
        assert_eq!(subject_of("https://tokuly.example:8443/watch/abc", OWN), None, "another port is another site");
        assert_eq!(subject_of("javascript:alert(1)", OWN), None);
        assert_eq!(subject_of("not a url", OWN), None);
        assert_eq!(subject_of("", OWN), None);
    }

    #[test]
    fn the_scheme_does_not_make_another_site() {
        assert!(subject_of("http://tokuly.example/watch/abc", OWN).is_some());
        assert!(subject_of("  https://TOKULY.example/watch/abc#t=3 ", OWN).is_some());
        // A development stack on a port: only that port.
        for own in ["https://とくりー.ゆき.com", "https://xn--y8j6b9ett.xn--w8j2f.com"] {
            assert!(subject_of("https://とくりー.ゆき.com/watch/abc", own).is_some());
            assert!(subject_of("https://xn--y8j6b9ett.xn--w8j2f.com./watch/abc", own).is_some());
            assert!(subject_of("https://ゆき.com/watch/abc", own).is_none());
        }
        assert!(subject_of("http://localhost:53000/watch/abc", "http://localhost:53000").is_some());
        assert!(subject_of("http://localhost:58081/watch/abc", "http://localhost:53000").is_none());
    }

    #[test]
    fn only_bylined_kinds_name_their_owner() {
        assert!(names_its_owner(SubjectType::SUBJECT_TYPE_NOTE));
        assert!(names_its_owner(SubjectType::SUBJECT_TYPE_USER));
        for kind in [
            SubjectType::SUBJECT_TYPE_VIDEO,
            SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD,
            SubjectType::SUBJECT_TYPE_QUESTION,
            SubjectType::SUBJECT_TYPE_PLACE,
        ] {
            assert!(!names_its_owner(kind), "{kind:?}");
        }
    }
}
