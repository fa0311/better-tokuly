//! `HappeningService`: what happened where, for the map — and the one way
//! from a `Where` to the entry it is on, which map stories and the realtime
//! event use too.
//!
//! The geo domain says which `Where`s a reader may have right now
//! (`tokuly_geo::wheres`); this module drops those whose entry the reader may
//! not see. Nothing is said about either kind: what is left out leaves no
//! trace, neither in the page's length nor in its cursor.
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use async_trait::async_trait;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use sqlx::{Postgres, QueryBuilder};
use tokuly_core::{
    prelude::*,
    presence,
    subject::{MapEntry, MapSpot},
    wheres::{MapLayer, ReadNumber, SubjectKey, Where},
};
use tokuly_geo::wheres::{Nearby, Stretch};
use tokuly_proto::{
    common::SubjectType,
    feed::{feed_event::Event as Push, *},
};
use tokuly_social::graph;

use crate::{
    Feed,
    activity::{
        AUDIENCE_FRIENDS, AUDIENCE_PRIVATE, ActivityRow, Reader, activity_columns, author_active, kind_shown,
        push_not_involving, to_activity,
    },
    activity_svc::time_range,
    events::{DropOpened, PartyReachChanged},
};

const MAX_PAGE_SIZE: i64 = 100;
/// Things kept as opened for one person, the newest.
const MAX_OPENED: i64 = 1000;
const DEFAULT_SPAN: chrono::Duration = chrono::Duration::hours(48);
const MAX_SPAN: chrono::Duration = chrono::Duration::days(31);
/// `Where`s asked for at a time, and at most looked at for one page.
const BATCH: i64 = 100;
const MAX_BATCHES: usize = 20;
/// Things shown along one recap, the first of the way.
const MAX_ALONG: usize = 20;
/// Who has not looked at the map for this long comes back to it.
const AWAY_MINUTES: i32 = 10;
/// What somebody posts: one author's, with one entry that says where. Of
/// anything else (a place, a plan) many entries may be about the same.
const POSTS: [SubjectType; 6] = [
    SubjectType::SUBJECT_TYPE_NOTE,
    SubjectType::SUBJECT_TYPE_STORY,
    SubjectType::SUBJECT_TYPE_VIDEO,
    SubjectType::SUBJECT_TYPE_SHORT,
    SubjectType::SUBJECT_TYPE_LIVE_STREAM,
    // An answer: the question is no thing of its own.
    SubjectType::SUBJECT_TYPE_QUESTION,
];

/// What somebody posts that keeps no entry in the log: its own domain says
/// what a map gives of it (`SubjectResolver::map_entries`).
const UNLOGGED: [SubjectType; 4] = [
    SubjectType::SUBJECT_TYPE_MOMENT,
    SubjectType::SUBJECT_TYPE_VLOG,
    SubjectType::SUBJECT_TYPE_DROP,
    // For whoever is in it or was invited, while it runs: an entry would stay, and be every friend's.
    SubjectType::SUBJECT_TYPE_WATCH_PARTY,
];

/// What several people have on the map, each for what they did. The log's entry
/// of it is its author's alone and never what a map gives: that its own domain
/// says too, by `Where`.
const SHARED: [SubjectType; 1] = [SubjectType::SUBJECT_TYPE_PLAN];

fn is_shared(place: &Where) -> bool {
    place.subject.is_some_and(|(kind, _)| SHARED.iter().any(|shared| *shared as i32 == kind))
}

/// What stands where it was left until it ends by itself
/// (`ListHappeningsRequest.standing`).
const STANDING: &[i32] = &[SubjectType::SUBJECT_TYPE_DROP as i32];

/// An entry with where it happened, both of which the reader may have.
#[derive(Debug, Clone)]
pub(crate) struct OnMap {
    pub row: ActivityRow,
    pub place: Where,
}

impl OnMap {
    fn key(&self) -> (Time, Uuid) {
        (self.place.at, self.place.id)
    }
}

/// A corner of a viewport as `(lat, lng)`.
fn corner(at: Option<&tokuly_proto::common::LatLng>) -> AppResult<(f64, f64)> {
    at.map(|at| (at.lat, at.lng))
        .filter(|(lat, lng)| tokuly_core::geoindex::valid_coordinates(*lat, *lng))
        .ok_or_else(|| AppError::invalid("INVALID_BOUNDS", "a viewport has two corners"))
}

impl Feed {
    /// The entries of these `Where`s (which the reader may have) that the
    /// reader may see, in the order given.
    pub(crate) async fn on_map(&self, reader: &Reader, wheres: Vec<Where>) -> AppResult<Vec<OnMap>> {
        let Some(viewer) = reader.viewer.filter(|_| !wheres.is_empty()) else { return Ok(Vec::new()) };
        let mut query: QueryBuilder<Postgres> =
            QueryBuilder::new(concat!("SELECT ", activity_columns!(), " FROM activities a WHERE a.where_id = ANY("));
        query.push_bind(wheres.iter().map(|place| place.id).collect::<Vec<_>>());
        query.push(") AND (a.user_id = ").push_bind(viewer);
        query.push(concat!(" OR ", kind_shown!("a"), ")"));
        query.push(concat!(" AND ", author_active!("a")));
        push_not_involving(&mut query, "a", reader);
        let rows: Vec<ActivityRow> = query.build_query_as().fetch_all(&self.core.db).await?;
        // What a short was made from may be closed to the reader by now.
        let made: Vec<(i32, Uuid)> = rows
            .iter()
            .filter(|row| row.user_id != viewer)
            .filter_map(|row| row.subject_type.zip(row.subject_id))
            .collect();
        let withheld = self.core.subjects.withheld(made, reader.viewer).await?;
        let logged: HashSet<Uuid> = rows.iter().filter_map(|row| row.where_id).collect();
        let asked = wheres.iter().filter(|place| is_shared(place) || !logged.contains(&place.id)).filter_map(|place| {
            let (kind, subject_id) = place.subject?;
            Some((kind, MapSpot { where_id: place.id, subject_id, owner_id: place.owner_id }))
        });
        let mut told = self.core.subjects.map_entries(asked, viewer, reader.beyond_log.as_ref()).await?;
        self.keep_kinds_shown(viewer, &wheres, &mut told).await?;
        let mut by_where: HashMap<Uuid, ActivityRow> = rows
            .into_iter()
            .filter(|row| row.user_id == viewer || row.subject_id.is_none_or(|id| !withheld.contains(&id)))
            .filter_map(|row| row.where_id.map(|id| (id, row)))
            .collect();
        Ok(wheres
            .into_iter()
            .filter_map(|place| {
                if let Some(entry) = told.remove(&place.id) {
                    return Some(OnMap { row: only_on_map(&place, entry), place });
                }
                let row = by_where.remove(&place.id).filter(|_| !is_shared(&place))?;
                let shown = row.user_id == viewer || row.audience >= AUDIENCE_FRIENDS || self.is_own_post(&row, &place);
                shown.then_some(OnMap { row, place })
            })
            .collect())
    }

    /// Takes out of `told` what its owner hides from others by its kind, as
    /// [`kind_shown!`] does with an entry of the log.
    async fn keep_kinds_shown(
        &self,
        viewer: Uuid,
        wheres: &[Where],
        told: &mut HashMap<Uuid, MapEntry>,
    ) -> AppResult<()> {
        let of_others: Vec<(Uuid, Uuid, &str)> = wheres
            .iter()
            .filter(|place| place.owner_id != viewer)
            .filter_map(|place| Some((place.id, place.owner_id, told.get(&place.id)?.kind)))
            .collect();
        if of_others.is_empty() {
            return Ok(());
        }
        let hidden: Vec<Uuid> = sqlx::query_scalar(concat!(
            "SELECT a.where_id FROM unnest($1::uuid[], $2::uuid[], $3::text[]) AS a (where_id, user_id, kind)
             WHERE NOT ",
            kind_shown!("a")
        ))
        .bind(of_others.iter().map(|(id, ..)| *id).collect::<Vec<_>>())
        .bind(of_others.iter().map(|(_, owner, _)| *owner).collect::<Vec<_>>())
        .bind(of_others.iter().map(|(.., kind)| *kind).collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?;
        for where_id in hidden {
            told.remove(&where_id);
        }
        Ok(())
    }

    /// Whether the entry is about the post its `Where` belongs to. Who sees a
    /// post is its own domain's answer, which the geo domain got before it
    /// handed the `Where` out; the log knows no circles and calls an entry
    /// about a post for close friends private.
    fn is_own_post(&self, row: &ActivityRow, place: &Where) -> bool {
        place.subject.is_some()
            && place.subject == row.subject_type.zip(row.subject_id)
            && POSTS.iter().any(|post| {
                place.subject.is_some_and(|(kind, _)| kind == *post as i32) && self.core.subjects.is_registered(*post)
            })
    }

    /// The newest things of `owners` in the query's span and viewport that
    /// the reader may have, up to `limit` of them.
    /// `wanted` says which of them count.
    async fn happened(
        &self,
        reader: &Reader,
        mut query: Nearby<'_>,
        limit: usize,
        wanted: fn(&OnMap) -> bool,
    ) -> AppResult<Vec<OnMap>> {
        let Some(viewer) = reader.viewer else { return Ok(Vec::new()) };
        query.limit = BATCH;
        let mut items = Vec::new();
        for _ in 0..MAX_BATCHES {
            let found = self.geo.wheres_near(viewer, &query).await?;
            items.extend(self.on_map(reader, found.wheres).await?.into_iter().filter(wanted));
            query.after = found.next;
            if items.len() >= limit || found.next.is_none() {
                break;
            }
        }
        items.truncate(limit);
        Ok(items)
    }

    /// Those of these `Where`s of `owners` that are on the reader's map now,
    /// however long ago they were.
    async fn named(&self, reader: &Reader, owners: &[Uuid], where_ids: &[Uuid]) -> AppResult<Vec<OnMap>> {
        let mut places = self.geo.seen_wheres(reader.viewer, where_ids).await?;
        places.retain(|_, place| owners.contains(&place.owner_id));
        self.on_map(reader, places.into_values().collect()).await
    }

    /// The first things on the way of each recap among `items` that the reader
    /// may have, by trip. What one page leaves out for the reader is made up
    /// for from the next.
    async fn along(&self, reader: &Reader, viewer: Uuid, items: &[OnMap]) -> AppResult<HashMap<Uuid, Vec<OnMap>>> {
        let mut trips: Vec<Stretch> = items
            .iter()
            .filter(|item| item.place.recap)
            .filter_map(|item| {
                Some(Stretch { trip_id: item.place.trip_id?, owner_id: item.place.owner_id, after: None })
            })
            .collect();
        let mut along: HashMap<Uuid, Vec<OnMap>> = HashMap::new();
        let mut limit = MAX_ALONG as i64;
        for _ in 0..MAX_BATCHES {
            if trips.is_empty() {
                break;
            }
            let mut found = self.geo.along_trips(viewer, &trips, limit).await?;
            let wheres = found.values_mut().flat_map(|page| std::mem::take(&mut page.wheres)).collect();
            for item in self.on_map(reader, wheres).await? {
                if let Some(trip_id) = item.place.trip_id {
                    along.entry(trip_id).or_default().push(item);
                }
            }
            trips.retain_mut(|trip| {
                trip.after = found.get(&trip.trip_id).and_then(|page| page.next);
                trip.after.is_some() && along.get(&trip.trip_id).is_none_or(|items| items.len() < MAX_ALONG)
            });
            limit = BATCH;
        }
        for items in along.values_mut() {
            items.truncate(MAX_ALONG);
        }
        Ok(along)
    }

    /// The items as the API shows them, a trip's recap with what happened
    /// along it.
    async fn to_happenings(&self, reader: &Reader, items: &[OnMap]) -> AppResult<Vec<Happening>> {
        let mut said = self.happenings_in(reader, &[&reader.locale], items).await?;
        Ok(said.pop().unwrap_or_default())
    }

    /// [`Self::to_happenings`] once for each of `languages`, from one reading.
    async fn happenings_in(
        &self,
        reader: &Reader,
        languages: &[&str],
        items: &[OnMap],
    ) -> AppResult<Vec<Vec<Happening>>> {
        let Some(viewer) = reader.viewer else { return Ok(Default::default()) };
        let along = self.along(reader, viewer, items).await?;
        let all: Vec<&OnMap> = items.iter().chain(along.values().flatten()).collect();
        let mut context = self.shown_in(reader, languages, all.iter().map(|item| &item.row)).await?;
        context.wheres = all.iter().map(|item| (item.place.id, item.place.clone())).collect();
        let in_language = |language: &&str| {
            let reader = Reader { locale: (*language).to_owned(), ..reader.clone() };
            let shown = |item: &OnMap| to_activity(&item.row, &reader, &context, None);
            items
                .iter()
                .map(|item| Happening {
                    activity: shown(item).into(),
                    along: item
                        .place
                        .trip_id
                        .filter(|_| item.place.recap)
                        .and_then(|trip_id| along.get(&trip_id))
                        .map(|items| items.iter().map(shown).collect())
                        .unwrap_or_default(),
                    ..Default::default()
                })
                .collect()
        };
        Ok(languages.iter().map(in_language).collect())
    }

    /// Who reads a map or a reel: what is there without an entry in the log
    /// goes to an API token only as far as its scopes open it.
    pub(crate) async fn map_reader(&self, ctx: &RequestContext) -> AppResult<Reader> {
        let mut reader = self.reader(ctx).await?;
        reader.beyond_log = ctx.auth()?.scopes().cloned();
        Ok(reader)
    }

    /// Map-story material: what of `owners` is on the reader's map from the
    /// last hours, the newest first. What keeps no entry is asked of its own
    /// domain on every read, as the map asks it, so a moment keeps its lock and
    /// its day in a reel and a vlog its hours.
    pub(crate) async fn story_items(&self, reader: &Reader, owners: &[Uuid], limit: usize) -> AppResult<Vec<OnMap>> {
        let now = now();
        let query = Nearby {
            owners,
            from: now - chrono::Duration::hours(i64::from(self.cfg.map_story_hours)),
            to: now + chrono::Duration::minutes(1),
            bounds: None,
            after: None,
            kinds: None,
            limit: BATCH,
        };
        let in_reels = |item: &OnMap| item.row.audience > AUDIENCE_PRIVATE;
        let mut items = self.happened(reader, query, limit, in_reels).await?;
        self.keep_shown_to_friends(reader, &mut items).await?;
        Ok(items)
    }

    /// The reader's own reel is what friends see of it: nothing without a
    /// friend.
    async fn keep_shown_to_friends(&self, reader: &Reader, items: &mut Vec<OnMap>) -> AppResult<()> {
        let Some(viewer) = reader.viewer.filter(|viewer| items.iter().any(|item| item.row.user_id == *viewer)) else {
            return Ok(());
        };
        if graph::friend_ids(&self.core, viewer).await?.is_empty() {
            items.retain(|item| item.row.user_id != viewer);
        }
        Ok(())
    }

    /// Tells the open maps of those who may have it that something happened:
    /// the author's own, and friends' by the same reading as the list. For
    /// everyone else there is no event.
    pub(crate) async fn tell_happened(&self, activity_id: Uuid) -> AppResult<()> {
        let row: Option<(Uuid, Uuid)> =
            sqlx::query_as("SELECT user_id, where_id FROM activities WHERE id = $1 AND where_id IS NOT NULL")
                .bind(activity_id)
                .fetch_optional(&self.core.db)
                .await?;
        match row {
            Some((owner, where_id)) => self.tell_news(owner, where_id).await,
            None => Ok(()),
        }
    }

    /// [`Self::tell_happened`] for a thing that keeps no entry ([`UNLOGGED`]).
    /// Its own domain is asked for each person.
    pub(crate) async fn tell_unlogged(&self, owner: Uuid, kind: SubjectType, id: Uuid) -> AppResult<()> {
        match self.place_of(owner, kind, id).await? {
            Some(where_id) => self.tell_news(owner, where_id).await,
            None => Ok(()),
        }
    }

    /// Other people know of a watch party now, or it plays something else: those
    /// who may have it get it as it is, and it leaves the maps of the others.
    pub(crate) async fn tell_party(&self, changed: &PartyReachChanged) -> AppResult<()> {
        let owner = changed.owner_id;
        let place = self.place_of(owner, SubjectType::SUBJECT_TYPE_WATCH_PARTY, changed.party_id).await?;
        let Some(where_id) = place else { return Ok(()) };
        match &changed.people {
            Some(people) => self.tell(people, where_id).await?,
            None => self.tell_news(owner, where_id).await?,
        }
        self.recheck(owner, &[where_id], changed.people.as_deref()).await
    }

    /// Maps may have a plan for others now, or show something else of it, at
    /// each `Where` of it: that of who made it and of those who were there.
    pub(crate) async fn tell_plan(&self, plan_id: Uuid) -> AppResult<()> {
        for (owner, where_ids) in self.geo.wheres_of_subject(SubjectType::SUBJECT_TYPE_PLAN, plan_id).await? {
            for where_id in &where_ids {
                self.tell_news(owner, *where_id).await?;
            }
            self.recheck(owner, &where_ids, None).await?;
        }
        Ok(())
    }

    /// Somebody opened a drop: it is another thing now on the maps of whoever
    /// opened it and, of those told of it (`tokuly_geo::drops`), its author and
    /// the two who found it together. Nobody else hears that anything happened.
    pub(crate) async fn tell_opened(&self, opened: &DropOpened) -> AppResult<()> {
        let place = self.place_of(opened.owner_id, SubjectType::SUBJECT_TYPE_DROP, opened.drop_id).await?;
        let Some(where_id) = place else { return Ok(()) };
        let mut people = vec![opened.owner_id, opened.user_id];
        people.extend(opened.found_by.iter().filter(|id| **id != opened.user_id));
        self.tell(&people, where_id).await
    }

    /// The `Where` of a thing of `owner`'s that keeps no entry, if it has one.
    pub(crate) async fn place_of(&self, owner: Uuid, kind: SubjectType, id: Uuid) -> AppResult<Option<Uuid>> {
        Ok(self.core.wheres.of_subjects(owner, kind, &[id]).await?.remove(&id).map(|place| place.id))
    }

    /// Tells the owner and friends about a new `Where`.
    async fn tell_news(&self, owner: Uuid, where_id: Uuid) -> AppResult<()> {
        let mut people = graph::friend_ids(&self.core, owner).await?;
        people.push(owner);
        self.tell(&people, where_id).await
    }

    /// Tells each of `people` what the list would give them now of this `Where`,
    /// and nothing when that is nothing.
    async fn tell(&self, people: &[Uuid], where_id: Uuid) -> AppResult<()> {
        for viewer in presence::online_among(&self.core.cache, people).await? {
            let reader = self.reader_for(viewer).await?;
            let place = self.geo.seen_wheres(Some(viewer), &[where_id]).await?.into_values().collect();
            let items = self.on_map(&reader, place).await?;
            // Nobody's request says which language the open apps are in: it is said in both.
            let mut said = self.happenings_in(&reader, &["ja", "en"], &items).await?.into_iter();
            let (ja, en) = (said.next().unwrap_or_default(), said.next().unwrap_or_default());
            for (ja, en) in ja.into_iter().zip(en) {
                let happened = Happened { ja: ja.into(), en: en.into(), ..Default::default() };
                let event = FeedEvent { event: Some(Push::Happened(Box::new(happened))), ..Default::default() };
                self.core.rt.notify_user(viewer, &event).await;
            }
        }
        Ok(())
    }
}

#[async_trait]
impl MapLayer for Feed {
    /// The reading `ListHappenings` does for one `where_id`, for the entries
    /// about these posts and for those that keep none ([`UNLOGGED`]).
    async fn on_map(
        &self,
        viewer: Uuid,
        subjects: &[SubjectKey],
    ) -> AppResult<HashMap<SubjectKey, (Uuid, ReadNumber)>> {
        let (types, ids): (Vec<i32>, Vec<Uuid>) =
            subjects.iter().filter(|(kind, _)| POSTS.iter().any(|post| *post as i32 == *kind)).copied().unzip();
        let mut where_ids: Vec<Uuid> = Vec::new();
        if !ids.is_empty() {
            // Friends first, whom the cache knows: a page of strangers' posts ends
            // with this one query.
            let mut people = graph::friend_ids(&self.core, viewer).await?;
            people.push(viewer);
            where_ids = sqlx::query_scalar(
                "SELECT a.where_id FROM activities a
                 JOIN unnest($1::int[], $2::uuid[]) AS asked (subject_type, subject_id) USING (subject_type, subject_id)
                 WHERE a.where_id IS NOT NULL AND a.user_id = ANY($3)",
            )
            .bind(types)
            .bind(ids)
            .bind(people)
            .fetch_all(&self.core.db)
            .await?;
        }
        for kind in UNLOGGED {
            let ids: Vec<Uuid> =
                subjects.iter().filter(|(asked, _)| *asked == kind as i32).map(|(_, id)| *id).collect();
            where_ids
                .extend(self.core.wheres.of_subjects(viewer, kind, &ids).await?.into_values().map(|place| place.id));
        }
        if where_ids.is_empty() {
            return Ok(HashMap::new());
        }
        let reader = self.reader_for(viewer).await?;
        let mut owners = self.visible_friends(viewer, &reader.hidden).await?;
        owners.push(viewer);
        Ok(self
            .named(&reader, &owners, &where_ids)
            .await?
            .into_iter()
            .filter_map(|OnMap { row, place, .. }| {
                Some((row.subject_type.zip(row.subject_id)?, (place.id, reader.read)))
            })
            .collect())
    }
}

/// What a thing without an entry looks like on the map.
fn only_on_map(place: &Where, entry: MapEntry) -> ActivityRow {
    let (subject_type, subject_id) = place.subject.unzip();
    ActivityRow {
        // Of a thing that several have on the map, each entry is another.
        id: subject_id.filter(|_| !is_shared(place)).unwrap_or(place.id),
        user_id: place.owner_id,
        kind: entry.kind.to_owned(),
        audience: AUDIENCE_FRIENDS,
        subject_type,
        subject_id,
        with_user_ids: entry.with,
        summary_ja: entry.summary.ja,
        summary_en: entry.summary.en,
        path: entry.path.into(),
        image_url: entry.image_url,
        where_id: Some(place.id),
        needs_where: false,
        data: entry.data,
        occurred_at: entry.at.unwrap_or(place.at),
    }
}

#[protovalidate_buffa::connect_impl]
impl HappeningService for Feed {
    async fn list_happenings(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListHappeningsRequest>,
    ) -> ServiceResult<ListHappeningsResponse> {
        handle(async {
            let auth = ctx.auth()?;
            let user_id = auth.user_id;
            let request = request.to_owned_message();
            let (from, to) = time_range(request.from.as_option(), request.to.as_option())?;
            let to = to.unwrap_or_else(|| now() + chrono::Duration::minutes(1));
            let from = from.unwrap_or(to - if request.standing { MAX_SPAN } else { DEFAULT_SPAN });
            ensure!(from < to && to - from <= MAX_SPAN, invalid, "INVALID_RANGE", "a span is at most 31 days");
            let bounds = match request.bounds.as_option() {
                Some(bounds) => {
                    let (south_west, north_east) =
                        (corner(bounds.south_west.as_option())?, corner(bounds.north_east.as_option())?);
                    ensure!(south_west.0 <= north_east.0, invalid, "INVALID_BOUNDS", "south is below north");
                    Some((south_west, north_east))
                }
                None => None,
            };
            let page = Page::from_request(request.page.as_option(), MAX_PAGE_SIZE);
            let after: Option<(Time, Uuid)> = page.decode()?;
            let only = parse_opt_id(&request.user_id)?;
            let one = parse_opt_id(&request.where_id)?;
            let reader = self.map_reader(&ctx).await?;
            let mut owners = self.visible_friends(user_id, &reader.hidden).await?;
            match only {
                Some(only) => {
                    // Strangers, blocked people and unknown IDs all look the same.
                    let known = only == user_id || owners.contains(&only);
                    ensure!(known, not_found, "USER_NOT_FOUND", "user not found");
                    owners = vec![only];
                }
                None => owners.push(user_id),
            }
            let mut items = match one {
                Some(one) => self.named(&reader, &owners, &[one]).await?,
                None => {
                    let kinds = request.standing.then_some(STANDING);
                    let query = Nearby { owners: &owners, from, to, bounds, after, kinds, limit: BATCH };
                    self.happened(&reader, query, page.fetch() as usize, |_| true).await?
                }
            };
            let info = page.finish(&mut items, OnMap::key);
            let happenings = self.to_happenings(&reader, &items).await?;
            ok(ListHappeningsResponse { happenings, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn look_at_map(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, LookAtMapRequest>,
    ) -> ServiceResult<LookAtMapResponse> {
        handle(async {
            let user_id = ctx.auth()?.user_id;
            // In one statement: of two devices that open the map together, neither takes the
            // other's first moment for the last visit.
            let (since, opened): (Time, Vec<String>) = sqlx::query_as(
                "WITH look AS (
                     INSERT INTO map_looks AS l (user_id) VALUES ($1)
                     ON CONFLICT (user_id) DO UPDATE SET
                         since = CASE WHEN l.looked_at < now() - make_interval(mins => $2) THEN l.looked_at ELSE l.since END,
                         looked_at = now()
                     RETURNING since
                 ), earlier AS (
                     DELETE FROM map_opens USING look WHERE user_id = $1 AND opened_at < look.since
                 )
                 SELECT since, ARRAY(
                     SELECT thing FROM map_opens WHERE user_id = $1 AND opened_at >= look.since ORDER BY opened_at, thing
                 ) FROM look",
            )
            .bind(user_id)
            .bind(AWAY_MINUTES)
            .fetch_one(&self.core.db)
            .await?;
            ok(LookAtMapResponse { since: ts(since), opened, ..Default::default() })
        })
        .await
    }

    async fn mark_opened_on_map(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MarkOpenedOnMapRequest>,
    ) -> ServiceResult<MarkOpenedOnMapResponse> {
        handle(async {
            let user_id = ctx.auth()?.user_id;
            self.core.cache.rate_limit(limits::FEED_OPENED, user_id, 120, Duration::from_secs(60)).await?;
            let things: Vec<String> = request.things.iter().map(|thing| thing.to_string()).collect();
            let news: Vec<String> = sqlx::query_scalar(
                "INSERT INTO map_opens (user_id, thing) SELECT DISTINCT $1::uuid, thing FROM unnest($2::text[]) AS thing
                 ORDER BY thing
                 ON CONFLICT DO NOTHING
                 RETURNING thing",
            )
            .bind(user_id)
            .bind(things)
            .fetch_all(&self.core.db)
            .await?;
            if !news.is_empty() {
                // One visit does not open more than this; names that name nothing do not pile up.
                sqlx::query(
                    "DELETE FROM map_opens WHERE user_id = $1 AND thing IN (
                         SELECT thing FROM map_opens WHERE user_id = $1 ORDER BY opened_at DESC, thing OFFSET $2
                     )",
                )
                .bind(user_id)
                .bind(MAX_OPENED)
                .execute(&self.core.db)
                .await?;
                let opened = OpenedOnMap { things: news, ..Default::default() };
                let event = FeedEvent { event: Some(Push::Opened(Box::new(opened))), ..Default::default() };
                self.core.rt.notify_user(user_id, &event).await;
            }
            ok(MarkOpenedOnMapResponse::default())
        })
        .await
    }
}
