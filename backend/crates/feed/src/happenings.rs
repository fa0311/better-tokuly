//! `HappeningService`: what happened where, for the map — and the one way
//! from a `Where` to the entry it is on, which map stories and the realtime
//! event use too.
//!
//! The geo domain says which `Where`s a reader may have right now
//! (`tokuly_geo::wheres`); this module drops those whose entry the reader may
//! not see. Nothing is said about either kind: what is left out leaves no
//! trace, neither in the page's length nor in its cursor.
use std::collections::{HashMap, HashSet};

use async_trait::async_trait;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use sqlx::{Postgres, QueryBuilder};
use tokuly_core::{
    api_tokens::Scopes,
    prelude::*,
    presence,
    subject::MapEntry,
    wheres::{MapLayer, Source, SubjectKey, Where},
};
use tokuly_geo::{holders::Held, wheres::Nearby};
use tokuly_proto::{
    common::SubjectType,
    feed::{feed_event::Event as Push, *},
};
use tokuly_social::{graph, reach};

use crate::{
    Feed,
    activity::{
        AUDIENCE_FRIENDS, AUDIENCE_PRIVATE, AUDIENCE_PUBLIC, ActivityRow, Reader, activity_columns, author_active,
        kind_shown, push_not_involving, to_activity,
    },
    activity_svc::time_range,
};

const MAX_PAGE_SIZE: i64 = 100;
const DEFAULT_SPAN: chrono::Duration = chrono::Duration::hours(48);
const MAX_SPAN: chrono::Duration = chrono::Duration::days(31);
/// `Where`s asked for at a time, and at most looked at for one page.
const BATCH: i64 = 100;
const MAX_BATCHES: usize = 20;
/// Times something is read, at most, because things of the same people were
/// withdrawn while it was (`tokuly_geo::holders`): what is handed out then is
/// remembered, so a withdrawal it has missed is told. The last time counts
/// whatever happens; the next read sees what that one missed.
const MAX_READS: usize = 3;
/// What somebody posts: one author's, with one entry that says where. Of
/// anything else (a place, a plan) many entries may be about the same.
const POSTS: [SubjectType; 5] = [
    SubjectType::SUBJECT_TYPE_NOTE,
    SubjectType::SUBJECT_TYPE_STORY,
    SubjectType::SUBJECT_TYPE_VIDEO,
    SubjectType::SUBJECT_TYPE_SHORT,
    SubjectType::SUBJECT_TYPE_LIVE_STREAM,
];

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
        query.push(" OR (a.audience >= ").push_bind(AUDIENCE_FRIENDS).push(concat!(" AND ", kind_shown!("a"), "))"));
        query.push(concat!(" AND ", author_active!("a")));
        push_not_involving(&mut query, "a", reader);
        let rows: Vec<ActivityRow> = query.build_query_as().fetch_all(&self.core.db).await?;
        // What a short was made from may be closed to the reader by now.
        let made: Vec<(i32, Uuid)> = rows
            .iter()
            .filter(|row| row.user_id != viewer)
            .filter_map(|row| row.subject_type.zip(row.subject_id))
            .collect();
        let withheld = self.core.subjects.withheld_by_source(made, reader.viewer).await?;
        let open: Vec<Uuid> =
            rows.iter().filter(|row| row.audience == AUDIENCE_PUBLIC).map(|row| row.user_id).collect();
        let taggers = reach::public_place_taggers_among(&self.core, &open).await?;
        let logged: HashSet<Uuid> = rows.iter().filter_map(|row| row.where_id).collect();
        let others = wheres.iter().filter(|place| !logged.contains(&place.id)).filter_map(|place| place.subject);
        let mut unlogged = self.core.subjects.map_entries(others, viewer, reader.beyond_log.as_ref()).await?;
        let mut by_where: HashMap<Uuid, ActivityRow> = rows
            .into_iter()
            .filter(|row| row.user_id == viewer || row.subject_id.is_none_or(|id| !withheld.contains(&id)))
            .filter_map(|row| row.where_id.map(|id| (id, row)))
            .collect();
        Ok(wheres
            .into_iter()
            .filter_map(|place| {
                if let Some(row) = by_where.remove(&place.id) {
                    return Some(OnMap { row, place });
                }
                let entry = unlogged.remove(&place.subject?)?;
                Some(OnMap { row: only_on_map(&place, entry), place })
            })
            .filter(|item| shown_on(&item.row, &item.place, viewer, &taggers))
            .collect())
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

    /// The items as the API shows them, a trip's recap with what happened
    /// along it, and everything in them that the reader holds from then on.
    async fn to_happenings(&self, reader: &Reader, items: &[OnMap]) -> AppResult<(Vec<Happening>, Vec<Held>)> {
        let Some(viewer) = reader.viewer else { return Ok(Default::default()) };
        let trips: Vec<Uuid> =
            items.iter().filter(|item| item.place.recap).filter_map(|item| item.place.trip_id).collect();
        let mut along: HashMap<Uuid, Vec<OnMap>> = HashMap::new();
        for (trip_id, wheres) in self.geo.along_trips(viewer, &trips).await? {
            along.insert(trip_id, self.on_map(reader, wheres).await?);
        }
        let all: Vec<&OnMap> = items.iter().chain(along.values().flatten()).collect();
        let mut context = self.shown_in(reader, all.iter().map(|item| &item.row)).await?;
        context.wheres = all.iter().map(|item| (item.place.id, item.place.clone())).collect();
        let held = all
            .iter()
            .map(|OnMap { place, .. }| Held {
                owner: place.owner_id,
                where_id: place.id,
                named: place.source == Source::NamedPlace,
            })
            .collect();
        let shown = |item: &OnMap| to_activity(&item.row, reader, &context, None);
        let happenings = items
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
            .collect();
        Ok((happenings, held))
    }

    /// What to tell `viewer` about something new of `owner`'s: nothing when
    /// they may not have it. They hold it from here on.
    async fn news_for(&self, viewer: Uuid, owner: Uuid, where_id: Uuid) -> AppResult<Vec<Happening>> {
        let mut rounds = 0;
        loop {
            let since = self.geo.withdrawals(&[owner]).await?;
            let reader = self.reader_for(viewer).await?;
            let place = self.geo.seen_wheres(Some(viewer), &[where_id]).await?.into_values().collect();
            let items = self.on_map(&reader, place).await?;
            let (happenings, held) = self.to_happenings(&reader, &items).await?;
            rounds += 1;
            if self.geo.hold(viewer, &held, (rounds < MAX_READS).then_some(&since)).await? {
                return Ok(happenings);
            }
        }
    }

    /// Map-story material: what `owners` did in the last hours that the
    /// reader may have, the newest first.
    pub(crate) async fn story_items(&self, reader: &Reader, owners: &[Uuid], limit: usize) -> AppResult<Vec<OnMap>> {
        let now = now();
        let query = Nearby {
            owners,
            from: now - chrono::Duration::hours(i64::from(self.cfg.map_story_hours)),
            to: now + chrono::Duration::minutes(1),
            bounds: None,
            after: None,
            limit: BATCH,
        };
        // A moment has a lock that a reel would have to keep too: it is seen by
        // itself, and not asked for here (asked for, it would count as shown).
        let reader = &Reader { beyond_log: Some(Scopes::default()), ..reader.clone() };
        let in_reels = |item: &OnMap| item.row.audience > AUDIENCE_PRIVATE;
        let mut items = self.happened(reader, query, limit, in_reels).await?;
        self.keep_seen_by_friends(reader, &mut items).await?;
        Ok(items)
    }

    /// The reader's own reel is what friends see of it: without what no friend may have (posted while
    /// nobody saw them, a place they may not tag for everyone).
    async fn keep_seen_by_friends(&self, reader: &Reader, items: &mut Vec<OnMap>) -> AppResult<()> {
        let Some(viewer) = reader.viewer else { return Ok(()) };
        let mine: Vec<Uuid> =
            items.iter().filter(|item| item.row.user_id == viewer).map(|item| item.place.id).collect();
        if mine.is_empty() {
            return Ok(());
        }
        let friends = graph::friend_ids(&self.core, viewer).await?;
        let had = self.geo.had_by_any(viewer, &mine, &friends).await?;
        let taggers = reach::public_place_taggers_among(&self.core, &[viewer]).await?;
        items.retain(|item| {
            item.row.user_id != viewer
                || (had.contains(&item.place.id) && shown_to_friends(&item.row, &item.place, &taggers))
        });
        Ok(())
    }

    /// Tells the open maps of those who may have it that something happened:
    /// the author's own, and friends' by the same reading as the list. For
    /// everyone else there is no event.
    pub(crate) async fn tell_happened(&self, activity_id: Uuid) -> AppResult<()> {
        let row: Option<(Uuid, i16, Uuid)> =
            sqlx::query_as("SELECT user_id, audience, where_id FROM activities WHERE id = $1 AND where_id IS NOT NULL")
                .bind(activity_id)
                .fetch_optional(&self.core.db)
                .await?;
        let Some((owner, audience, where_id)) = row else { return Ok(()) };
        self.tell_news(owner, where_id, audience > AUDIENCE_PRIVATE).await
    }

    /// [`Self::tell_happened`] for a moment, which has no entry. Its own
    /// audience and lock are asked for each person.
    pub(crate) async fn tell_moment(&self, owner: Uuid, moment_id: Uuid) -> AppResult<()> {
        let subject_type = SubjectType::SUBJECT_TYPE_MOMENT;
        let place = self.core.wheres.of_subjects(owner, subject_type, &[moment_id]).await?.remove(&moment_id);
        let Some(place) = place else { return Ok(()) };
        self.tell_news(owner, place.id, true).await
    }

    /// Tells the owner, and with `friends` also friends, about a new `Where`.
    async fn tell_news(&self, owner: Uuid, where_id: Uuid, friends: bool) -> AppResult<()> {
        let mut told = vec![owner];
        if friends {
            let friends = graph::friend_ids(&self.core, owner).await?;
            told.extend(self.geo.who_may_have(where_id, &friends).await?);
        }
        for viewer in presence::online_among(&self.core.cache, &told).await? {
            let happened = self.news_for(viewer, owner, where_id).await?;
            if happened.is_empty() {
                continue;
            }
            for happening in happened {
                let event = FeedEvent { event: Some(Push::Happened(Box::new(happening))), ..Default::default() };
                self.core.rt.notify_user(viewer, &event).await;
            }
            // Withdrawn between the reading and the push: "gone" may have
            // gone out first, and it has to be the last word.
            if !self.geo.holds(owner, viewer, where_id).await? {
                self.geo.take_back(viewer, where_id).await;
            }
        }
        Ok(())
    }
}

#[async_trait]
impl MapLayer for Feed {
    /// The reading `ListHappenings` does for one `where_id`, for the entries
    /// about these posts.
    async fn on_map(&self, viewer: Uuid, subjects: &[SubjectKey]) -> AppResult<HashMap<SubjectKey, Uuid>> {
        let (types, ids): (Vec<i32>, Vec<Uuid>) =
            subjects.iter().filter(|(kind, _)| POSTS.iter().any(|post| *post as i32 == *kind)).copied().unzip();
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        // Friends first, whom the cache knows: a page of strangers' posts ends
        // with this one query.
        let mut people = graph::friend_ids(&self.core, viewer).await?;
        people.push(viewer);
        let where_ids: Vec<Uuid> = sqlx::query_scalar(
            "SELECT a.where_id FROM activities a
             JOIN unnest($1::int[], $2::uuid[]) AS asked (subject_type, subject_id) USING (subject_type, subject_id)
             WHERE a.where_id IS NOT NULL AND a.user_id = ANY($3)",
        )
        .bind(types)
        .bind(ids)
        .bind(people)
        .fetch_all(&self.core.db)
        .await?;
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
            .filter_map(|OnMap { row, place, .. }| Some((row.subject_type.zip(row.subject_id)?, place.id)))
            .collect())
    }
}

/// What a thing without an entry looks like on the map.
fn only_on_map(place: &Where, entry: MapEntry) -> ActivityRow {
    let (subject_type, subject_id) = place.subject.unzip();
    ActivityRow {
        id: subject_id.unwrap_or(place.id),
        user_id: place.owner_id,
        kind: entry.kind.to_owned(),
        audience: AUDIENCE_FRIENDS,
        subject_type,
        subject_id,
        with_user_ids: Vec::new(),
        summary_ja: entry.summary.ja,
        summary_en: entry.summary.en,
        path: entry.path,
        image_url: entry.image_url,
        where_id: Some(place.id),
        needs_where: false,
        data: serde_json::Value::Null,
        occurred_at: place.at,
    }
}

/// Whether an entry's place goes with it: a place named on an entry everyone
/// may see only while its author may tag one publicly (the reach policy,
/// from 18). The author always has their own.
pub(crate) fn shown_on(row: &ActivityRow, place: &Where, viewer: Uuid, public_taggers: &HashSet<Uuid>) -> bool {
    row.user_id == viewer || shown_to_friends(row, place, public_taggers)
}

/// [`shown_on`] for everyone but the author.
fn shown_to_friends(row: &ActivityRow, place: &Where, public_taggers: &HashSet<Uuid>) -> bool {
    place.source != Source::NamedPlace || row.audience != AUDIENCE_PUBLIC || public_taggers.contains(&row.user_id)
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
            let from = from.unwrap_or(to - DEFAULT_SPAN);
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
            let mut people = graph::friend_ids(&self.core, user_id).await?;
            people.push(user_id);
            let mut rounds = 0;
            loop {
                let since = self.geo.withdrawals(&people).await?;
                let mut reader = self.reader_for(user_id).await?;
                reader.beyond_log = auth.scopes().cloned();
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
                        let query = Nearby { owners: &owners, from, to, bounds, after, limit: BATCH };
                        self.happened(&reader, query, page.fetch() as usize, |_| true).await?
                    }
                };
                let info = page.finish(&mut items, OnMap::key);
                let (happenings, held) = self.to_happenings(&reader, &items).await?;
                rounds += 1;
                if self.geo.hold(user_id, &held, (rounds < MAX_READS).then_some(&since)).await? {
                    return ok(ListHappeningsResponse { happenings, page: info.into(), ..Default::default() });
                }
            }
        })
        .await
    }
}
