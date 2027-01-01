//! The read path: asking the engine and turning its hits into API messages.
//!
//! **The index finds, the domains decide.** What the engine returns are
//! candidates: a document says what everyone could find when it was written.
//! Whether a thing is there for the caller now — its audience, its owner's
//! lock, a block, a suspension, an age mark, a deletion, what it was made
//! from — is asked of the domains that have the candidates, once per kind
//! ([`Search::shown_among`], `tokuly_social::sight`), for everything that says
//! anything about them:
//!
//! - **a page** ([`Search::page`]) is filled with candidates that are there,
//!   reading on past those that are not, so it is as full, and the next one
//!   as far away, as if they did not exist;
//! - **the counts** ([`Search::count`]) are of what is there among all the
//!   matches a query can be paged through.
//!
//! All kinds at once is one **federated** search over every index: the engine
//! merges the hits (by relevance, then the shared `rank`). One kind is a plain
//! search of its index.
//!
//! A document matches when it contains every word of the query (the last
//! word may be a prefix, and longer words may be misspelt).
use std::collections::{HashMap, HashSet};

use futures::future::try_join_all;
use meilisearch_sdk::{
    errors::{Error as EngineError, ErrorCode},
    indexes::Index,
    search::{FederationOptions, MatchingStrategies, SearchQuery, SearchResult, Selectors},
};
use serde::{Deserialize, Serialize};
use tokuly_core::{prelude::*, subject::Numbers, time::from_unix};
use tokuly_proto::{
    common::SubjectType,
    search::{KindCount, SearchHit},
};

use crate::{
    Search,
    indexes::{LOCALES, MAX_TOTAL_HITS, REQUEST_TIMEOUT, engine_error, engine_timeout, is_code},
    kinds::{self, KINDS, Kind, Section},
    text::{CROP_MARKER, Excerpt, HIGHLIGHT_END, HIGHLIGHT_START, parse_highlight, plain_segments, with_labels},
};

/// Kinds whose picture is content of a third person. It is not in the document:
/// their domain is asked for each page (`SubjectResolver::pictures_now`).
const PICTURE_OF_OTHERS: &[&str] = &["playlist"];

/// The numbers of a hit that a document cannot hold: they are another for each
/// reader, or they move without the document being written. Their domain is
/// asked for each page (`SubjectResolver::numbers_now`), and what an older
/// document says is not shown.
const LIVE_NUMBERS: &[(&str, &str)] = &[
    ("channel", "subscriber_count"),
    ("community", "member_count"),
    ("playlist", "item_count"),
    ("thread", "reply_count"),
    ("answer", "comment_count"),
    ("stamp_pack", "stamp_count"),
];

/// Document fields returned with a hit.
const RETRIEVE: &[&str] = &["id", "kind", "title", "tags", "owner_id", "image_url", "path", "created_at", "extra"];
/// [`RETRIEVE`] with the body the excerpt is cut from: an address the crop cut
/// is only known by it.
const RETRIEVE_WITH_TEXT: &[&str] =
    &["id", "kind", "title", "text", "tags", "owner_id", "image_url", "path", "created_at", "extra"];
const ID_ONLY: &[&str] = &["id"];
/// Candidates read at once when a page is not full yet ([`Search::page`]).
const READ_ON: usize = 200;
const HIGHLIGHT_TITLE: &[&str] = &["title"];
const HIGHLIGHT_TITLE_AND_TEXT: &[&str] = &["title", "text"];
const CROP_TEXT: &[(&str, Option<usize>)] = &[("text", None)];
/// Snippet length in engine words (for Japanese: morphemes).
const SNIPPET_WORDS: usize = 30;
const ON_TAGS: &[&str] = &["tags"];
const ON_NAMES: &[&str] = &["title", "handle", "tags"];
const START_TAG: &str = "\u{E000}";
const END_TAG: &str = "\u{E001}";

const _: () = assert!(HIGHLIGHT_START == '\u{E000}' && HIGHLIGHT_END == '\u{E001}');

/// Which attributes the query is matched against.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Scope {
    /// Title, handle, tags and body.
    Everything,
    /// Title, handle and tags: what typeahead looks at.
    Names,
    /// Tags only (`#tag` queries).
    Tags,
}

/// The kinds a page is filled from.
#[derive(Debug, Clone, Copy)]
pub(crate) enum Among {
    /// All of them, merged by relevance.
    Every,
    /// Those of a section of the suggestions, merged the same way.
    Section(Section),
    /// One: a tab.
    Kind(&'static Kind),
}

impl Among {
    /// The tab a request asks for, or every kind.
    pub fn tab(kind: Option<&'static Kind>) -> Self {
        kind.map_or(Self::Every, Self::Kind)
    }

    fn has(self, kind: &Kind) -> bool {
        match self {
            Self::Every => true,
            Self::Section(section) => kinds::section(kind) == section,
            Self::Kind(tab) => tab.name == kind.name,
        }
    }
}

/// One question for the engine.
#[derive(Debug, Clone)]
pub(crate) struct EngineQuery {
    pub text: String,
    pub scope: Scope,
    /// Which kinds the hits are of.
    pub among: Among,
    /// Engine filter expression (see [`owner_filter`]).
    pub filter: Option<String>,
    /// Explicit order, e.g. `["created_at:desc"]`; `None` = relevance.
    pub sort: Option<&'static [&'static str]>,
    /// Where the page starts; `None`: at the beginning.
    pub from: Option<Next>,
    pub limit: usize,
    /// Return an excerpt of the body with each hit.
    pub snippets: bool,
    /// Favour names (users, channels, places, hashtags) when merging kinds.
    pub typeahead: bool,
    /// Leave out the kinds whose owner nobody else may search by
    /// ([`kinds::searchable_by_owner`]): set when `filter` pins an owner
    /// other than the caller.
    pub owner_kinds_only: bool,
}

impl EngineQuery {
    /// Whether this query searches `kind` at all.
    fn searches(&self, kind: &Kind) -> bool {
        !self.owner_kinds_only || kinds::searchable_by_owner(kind.name)
    }
}

/// A hit as the engine returned it.
#[derive(Debug, Deserialize)]
pub(crate) struct HitDoc {
    id: Uuid,
    kind: String,
    #[serde(default)]
    title: String,
    #[serde(default)]
    text: String,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    owner_id: Option<Uuid>,
    #[serde(default)]
    image_url: Option<String>,
    #[serde(default)]
    path: String,
    #[serde(default)]
    created_at: i64,
    #[serde(default)]
    extra: serde_json::Value,
}

pub(crate) struct RawHit {
    doc: HitDoc,
    /// The title and the body excerpt with highlight markers.
    title: Option<String>,
    text: Option<String>,
}

impl From<SearchResult<HitDoc>> for RawHit {
    fn from(hit: SearchResult<HitDoc>) -> Self {
        let formatted = |field: &str| {
            hit.formatted_result.as_ref().and_then(|f| f.get(field)).and_then(|v| v.as_str()).map(str::to_owned)
        };
        Self { title: formatted("title"), text: formatted("text"), doc: hit.result }
    }
}

impl RawHit {
    /// Its kind and ID; `None` for a kind this version does not know.
    fn key(&self) -> Option<(&'static str, Uuid)> {
        Some((kinds::by_name(&self.doc.kind)?.name, self.doc.id))
    }

    /// Shows `warning` in place of the words, the hashtags among them and the picture.
    fn go_behind(&mut self, warning: &str) {
        self.doc.title = warning.to_owned();
        (self.title, self.text) = (None, None);
        self.doc.text.clear();
        self.doc.tags.clear();
        self.doc.image_url = None;
        if let Some(extra) = self.doc.extra.as_object_mut() {
            extra.insert("content_warning".to_owned(), true.into());
        }
    }
}

/// Where a page ended and the next one starts.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub(crate) struct Next {
    /// Position in the engine's list, as it was then.
    at: usize,
    /// The hit at that position, and the last one that was shown: the list
    /// moves when documents come and go between two pages ([`Search::start`]).
    hit: Uuid,
    shown: Uuid,
}

/// A page of what is there for the caller.
pub(crate) struct Found {
    /// At most `limit` hits.
    hits: Vec<RawHit>,
    /// The next hit that is there for the caller, when there is one.
    pub next: Option<Next>,
    /// What the hashtags among `hits` are to the caller.
    hashtags: HashMap<Uuid, Extra>,
}

impl Found {
    /// `pages` after one another, as one answer that has no next page.
    pub fn joined(pages: impl IntoIterator<Item = Self>) -> Self {
        let mut all = Self { hits: Vec::new(), next: None, hashtags: HashMap::new() };
        for page in pages {
            all.hits.extend(page.hits);
            all.hashtags.extend(page.hashtags);
        }
        all
    }
}

type Extra = serde_json::Map<String, serde_json::Value>;

/// The answer of [`Search::shown_among`].
struct Shown {
    ids: HashSet<(&'static str, Uuid)>,
    /// What each hashtag among them is to the caller.
    hashtags: HashMap<Uuid, Extra>,
}

/// How many matches of a query are there for the caller.
#[derive(Debug, Default)]
pub(crate) struct Counts {
    /// In the selected tab.
    pub total: i64,
    /// Per kind (kinds without matches left out).
    pub by_kind: Vec<KindCount>,
}

/// The hits as subjects (type and ID), those of a kind that is one.
fn warnable(hits: &[RawHit]) -> impl Iterator<Item = (i32, Uuid)> + '_ {
    hits.iter().filter_map(|hit| Some((kinds::subject_type(&hit.doc.kind)? as i32, hit.doc.id)))
}

/// The engine filter for a caller: only documents of `owner` when given, and
/// nothing owned by `hidden` users. The latter decides nothing (that is
/// [`Search::shown_among`]): it keeps someone the caller blocked from filling
/// all the candidates a query can be paged through. IDs are UUIDs, so quoting
/// them is all the escaping there is to do.
pub(crate) fn owner_filter(hidden: &[Uuid], owner: Option<Uuid>, owner_kinds_only: bool) -> Option<String> {
    let mut parts = Vec::new();
    if let Some(owner) = owner {
        parts.push(format!("owner_id = \"{owner}\""));
    }
    // A clip a channel's owner cut from their own channel is channel content
    // ([`kinds::hides_owner`]): someone else searching the account leaves it
    // out, like the channel kinds the query does not search at all.
    if owner_kinds_only {
        parts.push(format!("NOT {CHANNEL_CLIP} = true"));
    }
    if !hidden.is_empty() {
        let ids: Vec<String> = hidden.iter().map(|id| format!("\"{id}\"")).collect();
        parts.push(format!("owner_id NOT IN [{}]", ids.join(", ")));
    }
    (!parts.is_empty()).then(|| parts.join(" AND "))
}

/// The flag live sets on a clip that is channel content (filterable).
pub(crate) const CHANNEL_CLIP: &str = "extra.channel_clip";

/// The engine query for one index.
fn index_query<'a>(index: &'a Index, query: &'a EngineQuery) -> SearchQuery<'a, meilisearch_sdk::DefaultHttpClient> {
    let mut built = SearchQuery::new(index);
    built
        .with_query(&query.text)
        .with_locales(LOCALES)
        .with_attributes_to_retrieve(Selectors::Some(if query.snippets { RETRIEVE_WITH_TEXT } else { RETRIEVE }))
        .with_attributes_to_highlight(Selectors::Some(if query.snippets {
            HIGHLIGHT_TITLE_AND_TEXT
        } else {
            HIGHLIGHT_TITLE
        }))
        .with_highlight_pre_tag(START_TAG)
        .with_highlight_post_tag(END_TAG);
    if query.snippets {
        built
            .with_attributes_to_crop(Selectors::Some(CROP_TEXT))
            .with_crop_length(SNIPPET_WORDS)
            .with_crop_marker(CROP_MARKER);
    }
    scope_and_filter(&mut built, query);
    if let Some(sort) = query.sort {
        built.with_sort(sort);
    }
    built
}

/// The engine query for the IDs of an index's matches, as far as one can page.
fn ids_query<'a>(index: &'a Index, query: &'a EngineQuery) -> SearchQuery<'a, meilisearch_sdk::DefaultHttpClient> {
    let mut built = SearchQuery::new(index);
    built
        .with_query(&query.text)
        .with_locales(LOCALES)
        .with_attributes_to_retrieve(Selectors::Some(ID_ONLY))
        .with_limit(MAX_TOTAL_HITS);
    scope_and_filter(&mut built, query);
    built
}

fn scope_and_filter<'a>(built: &mut SearchQuery<'a, meilisearch_sdk::DefaultHttpClient>, query: &'a EngineQuery) {
    // Every word of the query has to match. The engine's default drops words
    // from the end until something matches, which suits space-separated
    // languages; Japanese is segmented into morphemes, and 「おさんぽ」 would
    // then also "match" every text that merely contains an 「お」.
    built.with_matching_strategy(MatchingStrategies::ALL);
    match query.scope {
        Scope::Everything => {}
        Scope::Names => {
            built.with_attributes_to_search_on(ON_NAMES);
        }
        Scope::Tags => {
            built.with_attributes_to_search_on(ON_TAGS);
        }
    }
    if let Some(filter) = &query.filter {
        built.with_filter(filter);
    }
}

/// A match as [`Search::count`] asks for it.
#[derive(Debug, Deserialize)]
struct Matched {
    id: Uuid,
}

/// How many of a kind's matches are there, from how many of the `asked` ones
/// are. `matches` is the engine's own number, an estimate once it is more than
/// was asked about; the rest is then taken to be like what was.
fn there(shown: usize, asked: usize, matches: usize) -> usize {
    if matches <= asked || asked == 0 {
        return shown;
    }
    shown + ((matches - asked) as f64 * shown as f64 / asked as f64) as usize
}

impl Search {
    /// Of `candidates` (a kind and an ID), those that are there for `caller`
    /// right now. The one place where that is decided for anything a search
    /// says. A kind that no domain of this process answers for has none.
    async fn shown_among(&self, caller: Option<Uuid>, candidates: Vec<(&'static str, Uuid)>) -> AppResult<Shown> {
        let (hashtags, subjects): (Vec<_>, Vec<_>) =
            candidates.into_iter().partition(|(kind, _)| *kind == kinds::HASHTAG);
        let hashtags: Vec<Uuid> = hashtags.into_iter().map(|(_, id)| id).collect();
        let subjects: Vec<_> =
            subjects.into_iter().filter_map(|(kind, id)| Some((kinds::subject_type(kind)? as i32, id))).collect();
        let (seen, tagged) = tokio::try_join!(
            tokuly_social::sight::seen(&self.core, caller, subjects),
            self.core.hashtags.shown_now(&hashtags, caller),
        )?;
        let kind_of = |number: i32| kinds::by_subject_type(number).map(|kind| kind.name);
        let mut ids: HashSet<(&'static str, Uuid)> =
            seen.into_iter().filter_map(|(number, id)| Some((kind_of(number)?, id))).collect();
        ids.extend(tagged.keys().map(|id| (kinds::HASHTAG, *id)));
        Ok(Shown { ids, hashtags: tagged })
    }

    /// The page of `query` for `caller`: up to `limit` hits that are there for
    /// them, from where the page before ended. Candidates that are not
    /// are passed over and more are read in their place, as far as the engine
    /// pages, so a page is short only when it is the last.
    pub(crate) async fn page(&self, caller: Option<Uuid>, query: &EngineQuery) -> AppResult<Found> {
        let mut found = Found { hits: Vec::with_capacity(query.limit), next: None, hashtags: HashMap::new() };
        let mut offset = self.start(query).await?;
        // One more than the page, to learn whether there is another.
        let mut read = query.limit + 1;
        while offset < MAX_TOTAL_HITS {
            read = read.min(MAX_TOTAL_HITS - offset);
            let candidates = self.ask_engine(query, offset, read).await?;
            let last = candidates.len() < read;
            let shown = self.shown_among(caller, candidates.iter().filter_map(RawHit::key).collect()).await?;
            found.hashtags.extend(shown.hashtags);
            for (position, hit) in candidates.into_iter().enumerate() {
                if !hit.key().is_some_and(|key| shown.ids.contains(&key)) {
                    continue;
                }
                if found.hits.len() == query.limit {
                    let shown = found.hits.last().map(|last| last.doc.id).unwrap_or_default();
                    found.next = Some(Next { at: offset + position, hit: hit.doc.id, shown });
                    return Ok(found);
                }
                found.hits.push(hit);
            }
            if last {
                break;
            }
            offset += read;
            read = READ_ON;
        }
        Ok(found)
    }

    /// Where in the engine's list the page of `query` starts now. Documents
    /// that came or went since the page before was read (a lock that was
    /// applied takes all of an account's) move what is behind them: the next
    /// hit, or the one after the last that was shown, is looked for on both
    /// sides of where it was. Of the two the nearer counts, since one that
    /// changed its own rank says nothing of the others.
    async fn start(&self, query: &EngineQuery) -> AppResult<usize> {
        let Some(next) = query.from else { return Ok(0) };
        if self.ids_at(query, next.at, 1).await?.first() == Some(&next.hit) {
            return Ok(next.at);
        }
        let first = next.at.saturating_sub(READ_ON);
        let around = self.ids_at(query, first, next.at + READ_ON - first).await?;
        let position = |id: Uuid| around.iter().position(|at| *at == id).map(|position| first + position);
        let found = [position(next.hit), position(next.shown).map(|position| position + 1)];
        Ok(found.into_iter().flatten().min_by_key(|at| at.abs_diff(next.at)).unwrap_or(next.at))
    }

    /// The IDs of `limit` candidates from `offset` on.
    async fn ids_at(&self, query: &EngineQuery, offset: usize, limit: usize) -> AppResult<Vec<Uuid>> {
        let limit = limit.min(MAX_TOTAL_HITS.saturating_sub(offset));
        if limit == 0 {
            return Ok(Vec::new());
        }
        Ok(self.ask_engine(query, offset, limit).await?.into_iter().map(|hit| hit.doc.id).collect())
    }

    /// How many of the matches of `query` are there for `caller`, per kind and
    /// in the tab. Every match a page can reach is asked about, so up to
    /// [`MAX_TOTAL_HITS`] of a kind the number is exact; beyond, it is the
    /// engine's estimate in the proportion found there ([`there`]).
    pub(crate) async fn count(&self, caller: Option<Uuid>, query: &EngineQuery) -> AppResult<Counts> {
        let kinds: Vec<(&'static Kind, Index)> =
            KINDS.iter().filter(|kind| query.searches(kind)).map(|kind| (kind, self.index(kind))).collect();
        let answers = self
            .with_indexes(|| async {
                let mut request = self.core.search.multi_search();
                for (_, index) in &kinds {
                    request.with_search_query(ids_query(index, query));
                }
                Ok(request.execute::<Matched>().await?.results)
            })
            .await?;
        let matched: Vec<(&'static Kind, Vec<Uuid>, usize)> = kinds
            .iter()
            .zip(answers)
            .map(|((kind, _), answer)| {
                let ids: Vec<Uuid> = answer.hits.into_iter().map(|hit| hit.result.id).collect();
                let matches = answer.estimated_total_hits.unwrap_or(ids.len());
                (*kind, ids, matches)
            })
            .collect();
        let candidates = matched.iter().flat_map(|(kind, ids, _)| ids.iter().map(|id| (kind.name, *id))).collect();
        let shown = self.shown_among(caller, candidates).await?.ids;
        let mut counts = Counts::default();
        for (kind, ids, matches) in matched {
            let seen = ids.iter().filter(|id| shown.contains(&(kind.name, **id))).count();
            let count = there(seen, ids.len(), matches) as i64;
            if count == 0 {
                continue;
            }
            if query.among.has(kind) {
                counts.total += count;
            }
            counts.by_kind.push(KindCount { kind: kind.proto.into(), count, ..Default::default() });
        }
        Ok(counts)
    }

    /// Asks the engine something. Sets the indexes up and asks once more when
    /// they turn out to be missing, or to be from a version that could not
    /// filter by everything (a process that started before setup ran).
    async fn with_indexes<T, F>(&self, ask: impl Fn() -> F) -> AppResult<T>
    where
        F: Future<Output = Result<T, EngineError>>,
    {
        let once =
            || async { tokio::time::timeout(REQUEST_TIMEOUT, ask()).await.map_err(|_| engine_timeout("searching")) };
        match once().await? {
            Err(error)
                if is_code(&error, ErrorCode::IndexNotFound) || is_code(&error, ErrorCode::InvalidSearchFilter) =>
            {
                tracing::warn!("search indexes missing or outdated; setting them up");
                self.ensure_indexes().await?;
                once().await?.map_err(|e| engine_error("searching", e))
            }
            other => other.map_err(|e| engine_error("searching", e)),
        }
    }

    /// `limit` candidates for `query` from `offset` on: of its tab, or of
    /// several kinds in one federated request.
    async fn ask_engine(&self, query: &EngineQuery, offset: usize, limit: usize) -> AppResult<Vec<RawHit>> {
        let kinds: Vec<(&'static Kind, Index)> = KINDS
            .iter()
            .filter(|kind| query.searches(kind) && query.among.has(kind))
            .map(|kind| (kind, self.index(kind)))
            .collect();
        if kinds.is_empty() {
            return Ok(Vec::new());
        }
        self.with_indexes(|| async {
            let mut request = self.core.search.multi_search();
            if matches!(query.among, Among::Kind(_)) {
                for (_, index) in &kinds {
                    let mut tab = index_query(index, query);
                    tab.with_offset(offset).with_limit(limit);
                    request.with_search_query(tab);
                }
                let answers = request.execute::<HitDoc>().await?.results;
                return Ok(answers.into_iter().flat_map(|answer| answer.hits).map(RawHit::from).collect());
            }
            for (kind, index) in &kinds {
                let weight = if query.typeahead { kind.typeahead_weight } else { kind.weight };
                request.with_search_query_and_weight(index_query(index, query), weight);
            }
            let federation = FederationOptions { offset: Some(offset), limit: Some(limit), ..Default::default() };
            let response = request.with_federation(federation).execute::<HitDoc>().await?;
            Ok(response.hits.into_iter().map(RawHit::from).collect())
        })
        .await
    }

    /// Turns what a page found into API hits: attaches owner summaries — except
    /// to channel content, which does not name the account behind it to anyone
    /// but that account — and what is not the document's to say. A link to one
    /// of our own things reads as what it names for the caller, in `language`.
    pub(crate) async fn present(
        &self,
        caller: Option<Uuid>,
        language: &str,
        found: Found,
    ) -> AppResult<Vec<SearchHit>> {
        let Found { hits, mut hashtags, .. } = found;
        let owner_ids: Vec<Uuid> =
            hits.iter().filter_map(|hit| hit.doc.owner_id).collect::<HashSet<_>>().into_iter().collect();
        // An owner that is not an account (official content) has no summary.
        let known = tokuly_identity::summaries(&self.core, &owner_ids).await?;
        // The words of a document are matched, but not shown, while a content
        // warning is over them.
        let warned = self.core.subjects.behind_warning(warnable(&hits), caller).await?;
        let (mut pictures, mut numbers) =
            tokio::try_join!(self.pictures_now(&hits, caller), self.numbers_now(&hits, caller))?;
        let mut presented = Vec::with_capacity(hits.len());
        // The bodies of `presented`, one each.
        let mut bodies: Vec<String> = Vec::with_capacity(hits.len());
        for mut hit in hits {
            let Some(kind) = kinds::by_name(&hit.doc.kind) else { continue };
            // The document of a hashtag is a visitor's, and as old as its last change.
            if kind.name == kinds::HASHTAG
                && let Some(now) = hashtags.remove(&hit.doc.id)
                && let Some(extra) = hit.doc.extra.as_object_mut()
            {
                extra.extend(now);
            }
            let owner = match hit.doc.owner_id {
                Some(owner_id) if caller != Some(owner_id) && kinds::hides_owner(kind.name, &hit.doc.extra) => None,
                Some(owner_id) => known.get(&owner_id).cloned(),
                None => None,
            };
            if let Some(warning) = warned.get(&hit.doc.id) {
                hit.go_behind(warning.pick(language));
            }
            let title_segments = match &hit.title {
                Some(formatted) => parse_highlight(formatted),
                None => plain_segments(&hit.doc.title),
            };
            if PICTURE_OF_OTHERS.contains(&kind.name) {
                hit.doc.image_url = pictures.remove(&hit.doc.id);
            }
            if let Some(extra) = hit.doc.extra.as_object_mut() {
                for (_, number) in LIVE_NUMBERS.iter().filter(|(name, _)| *name == kind.name) {
                    extra.remove(*number);
                }
                extra.extend(numbers.remove(&hit.doc.id).unwrap_or_default());
            }
            let extra_json = if hit.doc.extra.is_object() { hit.doc.extra.to_string() } else { "{}".to_owned() };
            bodies.push(hit.doc.text);
            presented.push(SearchHit {
                kind: kind.proto.into(),
                id: hit.doc.id.to_string(),
                title: hit.doc.title,
                title_segments,
                snippet: hit.text.as_deref().map(parse_highlight).unwrap_or_default(),
                image_url: hit.doc.image_url.unwrap_or_default(),
                path: hit.doc.path,
                owner: owner.into(),
                created_at: ts(from_unix(hit.doc.created_at, 0)),
                tags: hit.doc.tags,
                extra_json,
                ..Default::default()
            });
        }
        self.name_links(caller, language, &mut presented, &bodies).await;
        Ok(presented)
    }

    /// Puts what the links in titles and excerpts name for the caller in place
    /// of their addresses, those an excerpt shows a part of too. What matched
    /// within an address is not marked: it is not shown.
    async fn name_links(&self, caller: Option<Uuid>, language: &str, hits: &mut [SearchHit], bodies: &[String]) {
        let excerpts: Vec<Excerpt<'_>> =
            hits.iter().zip(bodies).map(|(hit, body)| Excerpt::of(body, &hit.snippet)).collect();
        let titles: Vec<String> = hits.iter().map(|hit| hit.title.clone()).collect();
        let texts = titles.iter().map(String::as_str).chain(excerpts.iter().map(Excerpt::context));
        let links = self.core.link_names.read(self.core.cfg.public_url(), caller, texts).await;
        for (hit, excerpt) in hits.iter_mut().zip(&excerpts) {
            hit.title_segments = with_labels(&hit.title_segments, &links.labels(&hit.title, language));
            hit.title = links.in_line(&hit.title, language);
            hit.snippet = with_labels(&hit.snippet, &excerpt.labels(&links.labels(excerpt.context(), language)));
        }
    }

    /// The pictures of the hits of [`PICTURE_OF_OTHERS`], as the caller gets them right now.
    async fn pictures_now(&self, hits: &[RawHit], caller: Option<Uuid>) -> AppResult<HashMap<Uuid, String>> {
        let asked = PICTURE_OF_OTHERS.iter().filter_map(|kind| self.hits_of(hits, kind));
        let found = asked.map(|(kind, ids)| async move { self.core.subjects.pictures_now(kind, &ids, caller).await });
        Ok(try_join_all(found).await?.into_iter().flatten().collect())
    }

    /// The numbers of the hits of [`LIVE_NUMBERS`], as the caller reads them right now.
    async fn numbers_now(&self, hits: &[RawHit], caller: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let asked = LIVE_NUMBERS.iter().filter_map(|(kind, _)| self.hits_of(hits, kind));
        let found = asked.map(|(kind, ids)| async move { self.core.subjects.numbers_now(kind, &ids, caller).await });
        Ok(try_join_all(found).await?.into_iter().flatten().collect())
    }

    /// The hits of `kind` as its domain knows them; `None` without any, and
    /// where this process does not serve that domain.
    fn hits_of(&self, hits: &[RawHit], kind: &str) -> Option<(SubjectType, Vec<Uuid>)> {
        let ids: Vec<Uuid> = hits.iter().filter(|hit| hit.doc.kind == kind).map(|hit| hit.doc.id).collect();
        let subject_type = kinds::subject_type(kind)?;
        (!ids.is_empty() && self.core.subjects.is_registered(subject_type)).then_some((subject_type, ids))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_filter_hides_blocked_owners_and_can_pin_one_owner() {
        let a = Uuid::from_u128(1);
        let b = Uuid::from_u128(2);
        assert_eq!(owner_filter(&[], None, false), None);
        assert_eq!(
            owner_filter(&[a, b], None, false).unwrap(),
            "owner_id NOT IN [\"00000000-0000-0000-0000-000000000001\", \"00000000-0000-0000-0000-000000000002\"]"
        );
        assert_eq!(owner_filter(&[], Some(a), false).unwrap(), "owner_id = \"00000000-0000-0000-0000-000000000001\"");
        let both = owner_filter(&[b], Some(a), false).unwrap();
        assert!(both.starts_with("owner_id = ") && both.contains(" AND owner_id NOT IN ["));
    }

    #[test]
    fn a_count_is_exact_while_every_match_was_asked_about() {
        assert_eq!(there(7, 10, 10), 7);
        assert_eq!(there(0, 10, 10), 0);
        assert_eq!(there(0, 0, 0), 0);
        // The engine's number is an estimate, and may be below what it returned.
        assert_eq!(there(9, 10, 8), 9);
    }

    #[test]
    fn beyond_what_was_asked_about_a_count_is_in_proportion() {
        assert_eq!(there(1000, 1000, 5000), 5000);
        assert_eq!(there(500, 1000, 5000), 2500);
        assert_eq!(there(0, 1000, 5000), 0);
    }
}
