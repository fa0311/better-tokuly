//! The read path: asking the engine and turning its hits into API messages.
//!
//! - All kinds at once is one **federated** multi-search over every index:
//!   the engine merges the hits (by relevance, then the shared `rank`) and a
//!   merged facet on `kind` yields the per-tab counts in the same request.
//! - One kind is a plain multi-search: the tab's query plus, on the first
//!   page, a zero-hit query per other kind for their counts.
//!
//! A document matches when it contains every word of the query (the last
//! word may be a prefix, and longer words may be misspelt).
//!
//! Four filters are applied on our side of the engine, whatever it returns:
//! content of users hidden from the caller by a block, content of suspended
//! or deleted owners, and content of owners who may not open things to
//! everyone today (the minors' rule, `tokuly_identity::age::Everyone`; a
//! place of theirs, from 18 only, `tokuly_social::reach`), and what follows
//! something of a third person (`SubjectResolver::follows_a_source`: a clip
//! its stream or video, a short the clip it was posted from) that is not open
//! to everyone today or is kept from the caller (an age limit), and accounts
//! the caller may not find. The first and the last two are also part of the
//! engine filter (so counts and pages are right and tell nobody that something
//! was left out; what no filter can express is asked about before the search,
//! [`Search::kept_from`]);
//! the others normally never match, because the indexer keeps such documents
//! out, and exist for the moments before the indexer catches up and for a
//! bot handed to another owner.
use std::collections::{HashMap, HashSet};

use meilisearch_sdk::{
    errors::{Error as EngineError, ErrorCode},
    indexes::Index,
    search::{FederationOptions, MatchingStrategies, MergeFacets, SearchQuery, SearchResult, Selectors},
};
use serde::Deserialize;
use tokuly_core::{prelude::*, subject::ShownNow, time::from_unix};
use tokuly_proto::{
    common::SubjectType,
    search::{KindCount, SearchHit},
};

use crate::{
    Search,
    indexes::{LOCALES, MAX_TOTAL_HITS, REQUEST_TIMEOUT, engine_error, engine_timeout, is_code},
    kinds::{self, KINDS, Kind},
    text::{CROP_MARKER, Excerpt, HIGHLIGHT_END, HIGHLIGHT_START, parse_highlight, plain_segments, with_labels},
};

/// Kinds that show something of a third person inside: their picture and some
/// of their `extra` are not in the document, their domain is asked for each
/// page (`SubjectResolver::shown_now`).
const SHOWS_A_SOURCE: &[(&str, SubjectType)] = &[("playlist", SubjectType::SUBJECT_TYPE_PLAYLIST)];

/// Document fields returned with a hit.
const RETRIEVE: &[&str] = &["id", "kind", "title", "tags", "owner_id", "image_url", "path", "created_at", "extra"];
/// [`RETRIEVE`] with the body the excerpt is cut from: an address the crop cut
/// is only known by it.
const RETRIEVE_WITH_TEXT: &[&str] =
    &["id", "kind", "title", "text", "tags", "owner_id", "image_url", "path", "created_at", "extra"];
const COUNT_ONLY: &[&str] = &["id"];
/// How many of a query's matches per kind are asked about before it is counted
/// ([`Search::kept_from`]).
const ASKED_ABOUT: usize = 200;
const HIGHLIGHT_TITLE: &[&str] = &["title"];
const HIGHLIGHT_TITLE_AND_TEXT: &[&str] = &["title", "text"];
const CROP_TEXT: &[(&str, Option<usize>)] = &[("text", None)];
/// Snippet length in engine words (for Japanese: morphemes).
const SNIPPET_WORDS: usize = 30;
const ON_TAGS: &[&str] = &["tags"];
const ON_NAMES: &[&str] = &["title", "handle", "tags"];
const START_TAG: &str = "\u{E000}";
const END_TAG: &str = "\u{E001}";
const FACET_KIND: &str = "kind";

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

/// One question for the engine.
#[derive(Debug, Clone)]
pub(crate) struct EngineQuery {
    pub text: String,
    pub scope: Scope,
    /// The tab; `None` searches every kind.
    pub kind: Option<&'static Kind>,
    /// Engine filter expression (see [`owner_filter`]).
    pub filter: Option<String>,
    /// Explicit order, e.g. `["created_at:desc"]`; `None` = relevance.
    pub sort: Option<&'static [&'static str]>,
    pub offset: usize,
    pub limit: usize,
    /// Return an excerpt of the body with each hit.
    pub snippets: bool,
    /// Count the matches of every kind.
    pub counts: bool,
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

/// The hits as subjects (type and ID), those of a kind that is one.
fn warnable(hits: &[RawHit]) -> impl Iterator<Item = (i32, Uuid)> + '_ {
    hits.iter().filter_map(|hit| Some((kinds::subject_type(&hit.doc.kind)? as i32, hit.doc.id)))
}

pub(crate) struct EngineAnswer {
    /// At most `limit` hits.
    pub hits: Vec<RawHit>,
    /// Whether the engine has hits beyond this page.
    pub has_more: bool,
    /// Estimated matches for the query in the selected tab.
    pub total: i64,
    /// Matches per kind (kinds without matches left out); empty unless asked for.
    pub counts: Vec<KindCount>,
}

/// The engine filter for a caller: nothing owned by `hidden` users, and only
/// documents of `owner` when given. IDs are UUIDs, so quoting them is all
/// the escaping there is to do.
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

/// `filter`, and none of the documents `kept`.
pub(crate) fn without(filter: Option<String>, kept: &[Uuid]) -> Option<String> {
    if kept.is_empty() {
        return filter;
    }
    let ids: Vec<String> = kept.iter().map(|id| format!("\"{id}\"")).collect();
    let kept = format!("id NOT IN [{}]", ids.join(", "));
    Some(filter.map_or(kept.clone(), |filter| format!("{filter} AND {kept}")))
}

/// The flag live sets on a clip that is channel content (filterable).
pub(crate) const CHANNEL_CLIP: &str = "extra.channel_clip";

fn count(kind: &Kind, matches: usize) -> Option<KindCount> {
    (matches > 0).then(|| KindCount { kind: kind.proto.into(), count: matches as i64, ..Default::default() })
}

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

/// The engine query that only counts an index's matches.
fn count_query<'a>(index: &'a Index, query: &'a EngineQuery) -> SearchQuery<'a, meilisearch_sdk::DefaultHttpClient> {
    let mut built = SearchQuery::new(index);
    built
        .with_query(&query.text)
        .with_locales(LOCALES)
        .with_attributes_to_retrieve(Selectors::Some(COUNT_ONLY))
        .with_limit(0);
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

/// How many hits to ask for: one more than the page to learn whether there
/// is another, without reaching past what the engine pages into.
fn fetch_limit(query: &EngineQuery) -> usize {
    (query.limit + 1).min(MAX_TOTAL_HITS.saturating_sub(query.offset))
}

/// A match as [`Search::kept_from`] asks for it.
#[derive(Debug, Deserialize)]
struct Matched {
    id: Uuid,
}

impl Search {
    /// Of what `query` matches, what `caller` must not get and no filter can
    /// say: content its source is kept from them with, and accounts they may
    /// not find. To be left out of the query ([`without`]), so that neither a
    /// count nor a short page says that there was something.
    ///
    /// The first [`ASKED_ABOUT`] matches of each such kind are asked about, in
    /// the order of the query. A query with more matches than that is an
    /// estimate, which tells nothing about any one of them; the hits of every
    /// page are asked about again ([`Self::present_hits`]).
    pub(crate) async fn kept_from(&self, caller: Option<Uuid>, query: &EngineQuery) -> AppResult<Vec<Uuid>> {
        let following = self.core.subjects.following_a_source();
        let kinds: Vec<(&'static Kind, Index)> = following
            .iter()
            .filter_map(|subject_type| kinds::by_subject_type(*subject_type as i32))
            .chain(kinds::by_name(kinds::USER))
            .filter(|kind| query.searches(kind) && (query.counts || query.kind.is_none_or(|tab| tab.name == kind.name)))
            .map(|kind| (kind, self.index(kind)))
            .collect();
        if kinds.is_empty() {
            return Ok(Vec::new());
        }
        let mut request = self.core.search.multi_search();
        for (_, index) in &kinds {
            let mut matches = count_query(index, query);
            matches.with_limit(ASKED_ABOUT);
            if let Some(sort) = query.sort {
                matches.with_sort(sort);
            }
            request.with_search_query(matches);
        }
        let answer = tokio::time::timeout(REQUEST_TIMEOUT, request.execute::<Matched>())
            .await
            .map_err(|_| engine_timeout("searching"))?;
        let answer = match answer {
            Ok(answer) => answer,
            // Nothing is indexed yet: the search itself creates the indexes.
            Err(error) if is_code(&error, ErrorCode::IndexNotFound) => return Ok(Vec::new()),
            Err(error) => return Err(engine_error("searching", error)),
        };
        let mut matched: HashMap<&str, Vec<Uuid>> = HashMap::new();
        for ((kind, _), result) in kinds.iter().zip(answer.results) {
            matched.insert(kind.name, result.hits.into_iter().map(|hit| hit.result.id).collect());
        }
        let people = matched.remove(kinds::USER).unwrap_or_default();
        let findable = self.findable(caller, &people).await?;
        let mut kept: Vec<Uuid> = self.withheld_by_source(&matched, caller).await?.into_iter().collect();
        kept.extend(people.into_iter().filter(|id| !findable.contains(id)));
        Ok(kept)
    }

    /// The accounts of `people` that `caller` finds: whom the reach policy
    /// lets them (a minor by minors, and by adults only as a friend of a friend).
    async fn findable(&self, caller: Option<Uuid>, people: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        tokuly_social::reach::may_many(&self.core, caller, people, tokuly_social::reach::Action::Find).await
    }

    /// Asks the engine. Sets the indexes up and asks once more when they turn
    /// out to be missing, or to be from a version that could not filter by
    /// everything (a process that started before setup ran).
    pub(crate) async fn ask_engine(&self, query: &EngineQuery) -> AppResult<EngineAnswer> {
        match self.ask_engine_once(query).await? {
            Err(error)
                if is_code(&error, ErrorCode::IndexNotFound) || is_code(&error, ErrorCode::InvalidSearchFilter) =>
            {
                tracing::warn!("search indexes missing or outdated; setting them up");
                self.ensure_indexes().await?;
                self.ask_engine_once(query).await?.map_err(|e| engine_error("searching", e))
            }
            other => other.map_err(|e| engine_error("searching", e)),
        }
    }

    /// One attempt. The outer error is ours (the engine did not answer in
    /// time); the inner one is the engine's.
    async fn ask_engine_once(&self, query: &EngineQuery) -> AppResult<Result<EngineAnswer, EngineError>> {
        let request = async {
            match query.kind {
                None => self.ask_all_kinds(query).await,
                Some(kind) => self.ask_one_kind(kind, query).await,
            }
        };
        tokio::time::timeout(REQUEST_TIMEOUT, request).await.map_err(|_| engine_timeout("searching"))
    }

    /// Every kind in one federated request.
    async fn ask_all_kinds(&self, query: &EngineQuery) -> Result<EngineAnswer, EngineError> {
        let indexes: Vec<(&'static Kind, Index)> =
            KINDS.iter().filter(|kind| query.searches(kind)).map(|kind| (kind, self.index(kind))).collect();
        let mut request = self.core.search.multi_search();
        for (kind, index) in &indexes {
            let weight = if query.typeahead { kind.typeahead_weight } else { kind.weight };
            request.with_search_query_and_weight(index_query(index, query), weight);
        }
        let fetch = fetch_limit(query);
        let federation = FederationOptions {
            offset: Some(query.offset),
            limit: Some(fetch),
            facets_by_index: query
                .counts
                .then(|| indexes.iter().map(|(_, index)| (index.uid.clone(), vec![FACET_KIND.to_owned()])).collect()),
            merge_facets: query.counts.then(MergeFacets::default),
            ..Default::default()
        };
        let request = request.with_federation(federation);
        let response = request.execute::<HitDoc>().await?;
        let by_kind: HashMap<String, usize> =
            response.facet_distribution.and_then(|mut facets| facets.remove(FACET_KIND)).unwrap_or_default();
        let counts =
            KINDS.iter().filter_map(|kind| count(kind, by_kind.get(kind.name).copied().unwrap_or(0))).collect();
        let mut hits: Vec<RawHit> = response.hits.into_iter().map(RawHit::from).collect();
        let has_more = hits.len() > query.limit;
        hits.truncate(query.limit);
        Ok(EngineAnswer { hits, has_more, total: response.estimated_total_hits as i64, counts })
    }

    /// One kind, plus zero-hit queries on the other indexes for their counts.
    async fn ask_one_kind(&self, kind: &'static Kind, query: &EngineQuery) -> Result<EngineAnswer, EngineError> {
        if !query.searches(kind) {
            return Ok(EngineAnswer { hits: Vec::new(), has_more: false, total: 0, counts: Vec::new() });
        }
        let index = self.index(kind);
        let others: Vec<(&'static Kind, Index)> = if query.counts {
            KINDS
                .iter()
                .filter(|other| other.name != kind.name && query.searches(other))
                .map(|other| (other, self.index(other)))
                .collect()
        } else {
            Vec::new()
        };
        let mut request = self.core.search.multi_search();
        let mut main = index_query(&index, query);
        main.with_offset(query.offset).with_limit(fetch_limit(query));
        request.with_search_query(main);
        for (_, other_index) in &others {
            request.with_search_query(count_query(other_index, query));
        }
        let response = request.execute::<HitDoc>().await?;
        let mut results = response.results.into_iter();
        let Some(main) = results.next() else {
            return Ok(EngineAnswer { hits: Vec::new(), has_more: false, total: 0, counts: Vec::new() });
        };
        let total = main.estimated_total_hits.unwrap_or(main.hits.len());
        let mut counts: Vec<KindCount> = Vec::new();
        if query.counts {
            let mut by_kind: HashMap<&str, usize> = HashMap::from([(kind.name, total)]);
            for ((other, _), result) in others.iter().zip(results) {
                by_kind.insert(other.name, result.estimated_total_hits.unwrap_or(0));
            }
            counts = KINDS.iter().filter_map(|k| count(k, by_kind.get(k.name).copied().unwrap_or(0))).collect();
        }
        let mut hits: Vec<RawHit> = main.hits.into_iter().map(RawHit::from).collect();
        let has_more = hits.len() > query.limit;
        hits.truncate(query.limit);
        Ok(EngineAnswer { hits, has_more, total: total as i64, counts })
    }

    /// Turns engine hits into API hits: drops what the caller must not see
    /// and attaches owner summaries — except to channel content, which does
    /// not name the account behind it to anyone but that account. A link to one
    /// of our own things reads as what it names for the caller, in `language`.
    pub(crate) async fn present_hits(
        &self,
        caller: Option<Uuid>,
        language: &str,
        hidden: &[Uuid],
        hits: Vec<RawHit>,
    ) -> AppResult<Vec<SearchHit>> {
        let hidden: HashSet<Uuid> = hidden.iter().copied().collect();
        let owner_ids: Vec<Uuid> =
            hits.iter().filter_map(|hit| hit.doc.owner_id).collect::<HashSet<_>>().into_iter().collect();
        // `known` holds every owner that is an account; `active` those that
        // are neither suspended nor deleted. An owner that is not an account
        // (official content) is neither known nor filtered.
        let known = tokuly_identity::summaries(&self.core, &owner_ids).await?;
        let active: HashSet<Uuid> =
            tokuly_identity::users::filter_active(&self.core, &owner_ids).await?.into_iter().collect();
        // A place tells where its owner goes: its owner may show it to
        // everyone only from 18 (as `PendingRow::findable`).
        let openers = tokuly_social::reach::public_posters_among(&self.core, &owner_ids).await?;
        let place_owners: Vec<Uuid> =
            hits.iter().filter(|hit| hit.doc.kind == kinds::PLACE).filter_map(|hit| hit.doc.owner_id).collect();
        let place_openers = tokuly_social::reach::public_place_taggers_among(&self.core, &place_owners).await?;
        let may_open = |kind: &Kind, owner_id: &Uuid| {
            if kind.name == kinds::PLACE { place_openers.contains(owner_id) } else { openers.contains(owner_id) }
        };
        let people: Vec<Uuid> = hits.iter().filter(|hit| hit.doc.kind == kinds::USER).map(|hit| hit.doc.id).collect();
        let findable = self.findable(caller, &people).await?;
        let mut by_kind: HashMap<&str, Vec<Uuid>> = HashMap::new();
        for hit in &hits {
            by_kind.entry(&hit.doc.kind).or_default().push(hit.doc.id);
        }
        let withheld = self.withheld_by_source(&by_kind, caller).await?;
        drop(by_kind);
        // The words of a document are matched, but not shown, while a content
        // warning is over them.
        let warned = self.core.subjects.behind_warning(warnable(&hits), caller).await?;
        let mut shown = self.shown_by_source(&hits, caller).await?;
        let mut presented = Vec::with_capacity(hits.len());
        // The bodies of `presented`, one each.
        let mut bodies: Vec<String> = Vec::with_capacity(hits.len());
        for mut hit in hits {
            if withheld.contains(&hit.doc.id) || hit.doc.kind == kinds::USER && !findable.contains(&hit.doc.id) {
                continue;
            }
            let Some(kind) = kinds::by_name(&hit.doc.kind) else { continue };
            let owner = match hit.doc.owner_id {
                Some(owner_id) if hidden.contains(&owner_id) => continue,
                Some(owner_id) if known.contains_key(&owner_id) && !active.contains(&owner_id) => continue,
                Some(owner_id)
                    if kind.name != kinds::USER && known.contains_key(&owner_id) && !may_open(kind, &owner_id) =>
                {
                    continue;
                }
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
            if SHOWS_A_SOURCE.iter().any(|(name, _)| *name == kind.name) {
                // Whatever an older document still says is not shown.
                let now = shown.remove(&hit.doc.id).unwrap_or_default();
                hit.doc.image_url = now.image_url;
                if let Some(extra) = hit.doc.extra.as_object_mut() {
                    extra.extend(now.extra);
                }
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

    /// Of `matched` (IDs by kind), those made from something else that are not shown to `caller`
    /// today: not everyone may open them, or their source is kept from the
    /// caller. The owner of such a hit is whoever cut or posted it; whose
    /// content it shows, and whether that is open, only its domain can say:
    /// asked once per kind for all of them (`SubjectResolver::open_among`,
    /// `SubjectResolver::withheld_by_source`). A kind this process does not
    /// serve has nobody to ask.
    async fn withheld_by_source(
        &self,
        matched: &HashMap<&str, Vec<Uuid>>,
        caller: Option<Uuid>,
    ) -> AppResult<HashSet<Uuid>> {
        let mut withheld = HashSet::new();
        for subject_type in self.core.subjects.following_a_source() {
            let Some(kind) = kinds::by_subject_type(subject_type as i32) else { continue };
            let Some(ids) = matched.get(kind.name).filter(|ids| !ids.is_empty()) else { continue };
            let open = self.core.subjects.open_among(subject_type, ids).await?;
            let asked = ids.iter().map(|id| (subject_type as i32, *id));
            withheld.extend(self.core.subjects.withheld_by_source(asked, caller).await?);
            withheld.extend(ids.iter().filter(|id| !open.contains(id)));
        }
        Ok(withheld)
    }

    /// What the hits of [`SHOWS_A_SOURCE`] show of others' content, as the
    /// caller gets it right now.
    async fn shown_by_source(&self, hits: &[RawHit], caller: Option<Uuid>) -> AppResult<HashMap<Uuid, ShownNow>> {
        let mut shown = HashMap::new();
        for (kind, subject_type) in SHOWS_A_SOURCE {
            let ids: Vec<Uuid> = hits.iter().filter(|hit| hit.doc.kind == *kind).map(|hit| hit.doc.id).collect();
            // Not registered: this process does not serve that domain.
            if ids.is_empty() || !self.core.subjects.is_registered(*subject_type) {
                continue;
            }
            shown.extend(self.core.subjects.shown_now(*subject_type, &ids, caller).await?);
        }
        Ok(shown)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn query(offset: usize, limit: usize) -> EngineQuery {
        EngineQuery {
            text: "渋谷".into(),
            scope: Scope::Everything,
            kind: None,
            filter: None,
            sort: None,
            offset,
            limit,
            snippets: true,
            counts: false,
            typeahead: false,
            owner_kinds_only: false,
        }
    }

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
    fn what_is_kept_from_the_caller_joins_the_filter() {
        let a = Uuid::from_u128(1);
        let kept = "id NOT IN [\"00000000-0000-0000-0000-000000000001\"]";
        assert_eq!(without(None, &[]), None);
        assert_eq!(without(None, &[a]).unwrap(), kept);
        assert_eq!(without(Some("x = 1".into()), &[a]).unwrap(), format!("x = 1 AND {kept}"));
    }

    #[test]
    fn one_extra_hit_is_fetched_but_never_past_the_engines_paging_limit() {
        assert_eq!(fetch_limit(&query(0, 20)), 21);
        assert_eq!(fetch_limit(&query(MAX_TOTAL_HITS - 20, 20)), 20);
        assert_eq!(fetch_limit(&query(MAX_TOTAL_HITS - 5, 20)), 5);
        assert_eq!(fetch_limit(&query(MAX_TOTAL_HITS, 20)), 0);
    }

    #[test]
    fn kinds_without_matches_are_left_out_of_the_counts() {
        let user = kinds::by_name("user").unwrap();
        assert!(count(user, 0).is_none());
        let counted = count(user, 3).unwrap();
        assert_eq!(counted.count, 3);
        assert_eq!(counted.kind.as_known(), Some(user.proto));
    }
}
