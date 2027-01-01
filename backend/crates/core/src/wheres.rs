//! Where things happened: the one `Where` every kind of thing may carry.
//!
//! The geo domain records, stores and shows them; no other domain stores a
//! position of a person or decides who may see one. A domain that records
//! something a person did asks for the spot before its transaction and
//! records it inside:
//!
//! ```text
//! let spot = core.wheres.here(owner, acted_at, on_map).await?;   // before the transaction
//! let where_id = core.wheres.record(&mut tx, owner, subject, spot).await?;
//! outbound::activity(&mut *tx, &entry.happened_at(where_id)).await?;
//! ```
//!
//! What somebody makes from another thing of theirs (the recording of a live, a
//! short posted from its clip) happened where that did: its spot is
//! [`Wheres::inherited`], and is recorded like any other. It is the new
//! thing's own from then on.
//!
//! There are two kinds, with different rules for who may see them:
//!
//! - **The person's own position** ([`Wheres::here`]): taken by the server
//!   from what their phone last reported, never from the request. It is
//!   recorded only while they show what they post on the map, and is part of
//!   the thing: their friends who may see the thing see it there.
//! - **A place the person named** ([`Wheres::named`]): a venue they typed or
//!   picked. Whoever may see the thing it belongs to gets it.
//!
//! What the geo domain records by itself (a trip's recap) follows the live
//! position instead; no other domain records such a one.
//!
//! Whether a thing is on somebody's map is the feed domain's answer, which
//! keeps what the map lists: [`Wheres::on_map`] asks it, for a domain that
//! shows the thing elsewhere.
//!
//! The geo domain plugs itself in ([`Wheres::plug_in`]). Without it (a tool or
//! a test that runs one domain alone) nothing is recorded and nothing shown.
use std::{
    any::Any,
    collections::HashMap,
    sync::{Arc, OnceLock},
};

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_proto::common as pb;
use uuid::Uuid;

use crate::{
    error::AppResult,
    time::{Time, ts},
};

/// What something is about, as `(SubjectType as i32, id)`.
pub type SubjectKey = (i32, Uuid);

/// How a [`Where`] was obtained, as its stored number (`WhereSource`).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(i16)]
pub enum Source {
    /// The person's own position at that time.
    OwnPosition = 1,
    /// A place the person named.
    NamedPlace = 2,
}

/// Which reading of what is on people's maps something comes from: a later one
/// has a higher number ([`Wheres::read_number`]). A reading that gives a
/// [`Where`] draws its number before it reads anything the answer goes by (who
/// is blocked, who is a friend, the thing itself); one that finds something
/// gone draws it when it has read everything. So a `Where` with the higher
/// number was read when the other reading was over, and holds against it
/// (`docs/domains/geo.md`).
///
/// It is the moment it was drawn and not a count: readings are numbered across
/// all people, and a count would tell each of them how much the others read.
///
/// The default, 0, is no reading: whatever is said to be gone holds against it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Default)]
pub struct ReadNumber(pub i64);

/// The way someone went, simplified: at least two points.
#[derive(Debug, Clone, PartialEq)]
pub struct Route {
    /// `(lat, lng)`, in order.
    pub points: Vec<(f64, f64)>,
    pub started_at: Time,
    pub ended_at: Time,
}

/// Where something happened, as one viewer may have it.
#[derive(Debug, Clone, PartialEq)]
pub struct Where {
    pub id: Uuid,
    /// Whose thing it is.
    pub owner_id: Uuid,
    pub subject: Option<SubjectKey>,
    pub source: Source,
    /// `(lat, lng)`; of a route, where it began.
    pub point: (f64, f64),
    /// The known place, when it is one.
    pub place_id: Option<Uuid>,
    pub place_name: String,
    pub route: Option<Route>,
    /// The trip it happened on, for viewers the trip is shared with.
    pub trip_id: Option<Uuid>,
    /// It is a trip's recap: the thing itself is known only to those who may
    /// have this `Where`.
    pub recap: bool,
    pub at: Time,
}

impl Where {
    /// `read`: the reading that gave it, begun before anything it goes by was read.
    pub fn to_proto(&self, read: ReadNumber) -> pb::Where {
        let lat_lng = |(lat, lng): (f64, f64)| pb::LatLng { lat, lng, ..Default::default() };
        pb::Where {
            id: self.id.to_string(),
            source: match self.source {
                Source::OwnPosition => pb::WhereSource::WHERE_SOURCE_OWN_POSITION,
                Source::NamedPlace => pb::WhereSource::WHERE_SOURCE_NAMED_PLACE,
            }
            .into(),
            point: lat_lng(self.point).into(),
            place_id: self.place_id.map(|id| id.to_string()).unwrap_or_default(),
            place_name: self.place_name.clone(),
            route: self
                .route
                .as_ref()
                .map(|route| pb::WhereRoute {
                    points: route.points.iter().copied().map(lat_lng).collect(),
                    started_at: ts(route.started_at),
                    ended_at: ts(route.ended_at),
                    ..Default::default()
                })
                .into(),
            trip_id: self.trip_id.map(|id| id.to_string()).unwrap_or_default(),
            at: ts(self.at),
            read_number: read.0,
            ..Default::default()
        }
    }
}

/// A place somebody named: a venue, a place tag.
#[derive(Debug, Clone, PartialEq)]
pub struct NamedPlace {
    /// Set for a place of the map (`tokuly.geo.v1.Place`).
    pub place_id: Option<Uuid>,
    pub name: String,
    pub lat: f64,
    pub lng: f64,
}

/// A spot ready to be recorded. Only the geo domain can look inside: what a
/// domain is handed here is no position it could store or show itself.
pub struct Spot(Box<dyn Any + Send + Sync>);

impl Spot {
    pub fn seal(spot: impl Any + Send + Sync) -> Self {
        Self(Box::new(spot))
    }

    /// `None` when it was sealed as something else.
    pub fn open<T: 'static>(self) -> Option<T> {
        self.0.downcast().ok().map(|spot| *spot)
    }
}

/// What the geo domain provides. Methods that take a connection run inside
/// the caller's transaction and touch nothing else.
#[async_trait]
pub trait Whereabouts: Send + Sync + 'static {
    /// Draws a [`ReadNumber`], higher than all before.
    async fn read_number(&self) -> AppResult<ReadNumber>;

    /// Where `owner` was when they did something at `acted_at`; `None` when
    /// it may not be recorded (setting off, no live position) or can no longer
    /// be told.
    async fn here(&self, owner: Uuid, acted_at: Time) -> AppResult<Option<Spot>>;

    fn named(&self, place: NamedPlace) -> Option<Spot>;

    /// Where `owner`'s thing `from` happened, for another that they make from
    /// it; `None` when it is nowhere, is not theirs, or is their own position
    /// and may not be recorded now (setting off).
    async fn inherited(&self, owner: Uuid, from: SubjectKey) -> AppResult<Option<Spot>>;

    /// Records the spot for the thing and returns the ID of its `Where`.
    /// `ongoing`: the thing lasts, and [`Self::finish`] ends it.
    async fn record(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        spot: Spot,
        ongoing: bool,
    ) -> AppResult<Uuid>;

    /// The `Where` recorded for the owner's thing earlier.
    async fn recorded(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<Option<Uuid>>;

    /// Something recorded as ongoing is over: it gets the way its owner went
    /// meanwhile, if they were on a trip.
    async fn finish(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<()>;

    /// The place named for the thing is another one now, for everybody who has
    /// a `Where` of it; their IDs. It is as long ago as it was.
    async fn rename(&self, conn: &mut PgConnection, subject: SubjectKey, spot: Spot) -> AppResult<Vec<Uuid>>;

    /// Deletes where the thing happened.
    async fn forget(&self, conn: &mut PgConnection, subject: SubjectKey) -> AppResult<()>;

    /// Those of these `Where`s that `viewer` may have right now.
    async fn seen(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>>;

    /// Where the things happened, for those `viewer` may know it of right
    /// now. The caller has made sure the viewer may see the things.
    async fn of_subjects(
        &self,
        viewer: Uuid,
        subject_type: i32,
        subject_ids: &[Uuid],
    ) -> AppResult<HashMap<Uuid, Where>>;
}

/// What the feed domain provides: the things on a person's map.
#[async_trait]
pub trait MapLayer: Send + Sync + 'static {
    /// Those of these posts that `viewer`'s map shows right now, with the ID
    /// of the [`Where`] they stand at and the reading that found it. Never the place: only the map's own
    /// list tells it. It decides everything
    /// itself, so the caller need not know who may see the posts. What is no
    /// post (a place, a plan: many things happen at one) is not in the answer.
    async fn on_map(&self, viewer: Uuid, subjects: &[SubjectKey])
    -> AppResult<HashMap<SubjectKey, (Uuid, ReadNumber)>>;
}

/// The slots in [`crate::Core`]; see the module documentation.
#[derive(Default)]
pub struct Wheres {
    whereabouts: OnceLock<Arc<dyn Whereabouts>>,
    map_layer: OnceLock<Arc<dyn MapLayer>>,
}

impl Wheres {
    pub fn plug_in(&self, whereabouts: Arc<dyn Whereabouts>) {
        if self.whereabouts.set(whereabouts).is_err() {
            tracing::warn!("whereabouts were plugged in twice; keeping the first");
        }
    }

    pub fn plug_in_map(&self, layer: Arc<dyn MapLayer>) {
        if self.map_layer.set(layer).is_err() {
            tracing::warn!("the map's layer was plugged in twice; keeping the first");
        }
    }

    /// Those of these posts that `viewer`'s map shows right now, with the ID
    /// of the `Where` to ask the map for and the reading that found it.
    pub async fn on_map(
        &self,
        viewer: Uuid,
        subjects: &[SubjectKey],
    ) -> AppResult<HashMap<SubjectKey, (Uuid, ReadNumber)>> {
        match self.map_layer.get() {
            Some(layer) if !subjects.is_empty() => layer.on_map(viewer, subjects).await,
            _ => Ok(HashMap::new()),
        }
    }

    /// Draws the number of a reading that begins now.
    pub async fn read_number(&self) -> AppResult<ReadNumber> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.read_number().await,
            None => Ok(ReadNumber::default()),
        }
    }

    /// The person's own position when they did something at `acted_at`.
    /// `on_map`: what they chose for this one thing.
    pub async fn here(&self, owner: Uuid, acted_at: Time, on_map: bool) -> AppResult<Option<Spot>> {
        match self.whereabouts.get() {
            Some(whereabouts) if on_map => whereabouts.here(owner, acted_at).await,
            _ => Ok(None),
        }
    }

    /// A place the person named. `None` for coordinates that are none.
    pub fn named(&self, place: NamedPlace) -> Option<Spot> {
        self.whereabouts.get()?.named(place)
    }

    /// Where `owner`'s thing `from` happened, and when, for another that they
    /// make from it. Somebody else's thing gives none: where a person was is
    /// said only by what is theirs.
    pub async fn inherited(&self, owner: Uuid, from: SubjectKey) -> AppResult<Option<Spot>> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.inherited(owner, from).await,
            None => Ok(None),
        }
    }

    pub async fn record(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        spot: Option<Spot>,
    ) -> AppResult<Option<Uuid>> {
        self.record_spot(conn, owner, subject, spot, false).await
    }

    /// [`Self::record`] for something that lasts until [`Self::finish`].
    pub async fn record_ongoing(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: SubjectKey,
        spot: Option<Spot>,
    ) -> AppResult<Option<Uuid>> {
        self.record_spot(conn, owner, Some(subject), spot, true).await
    }

    async fn record_spot(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        spot: Option<Spot>,
        ongoing: bool,
    ) -> AppResult<Option<Uuid>> {
        match (self.whereabouts.get(), spot) {
            (Some(whereabouts), Some(spot)) => Ok(Some(whereabouts.record(conn, owner, subject, spot, ongoing).await?)),
            _ => Ok(None),
        }
    }

    pub async fn recorded(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<Option<Uuid>> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.recorded(conn, owner, subject).await,
            None => Ok(None),
        }
    }

    pub async fn finish(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<()> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.finish(conn, owner, subject).await,
            None => Ok(()),
        }
    }

    /// The place named for the thing is another one now; the IDs of its `Where`s.
    pub async fn rename(&self, conn: &mut PgConnection, subject: SubjectKey, spot: Spot) -> AppResult<Vec<Uuid>> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.rename(conn, subject, spot).await,
            None => Ok(Vec::new()),
        }
    }

    pub async fn forget(&self, conn: &mut PgConnection, subject: SubjectKey) -> AppResult<()> {
        match self.whereabouts.get() {
            Some(whereabouts) => whereabouts.forget(conn, subject).await,
            None => Ok(()),
        }
    }

    /// Those of these `Where`s that `viewer` may have right now: for what
    /// itself says where somebody was, such as a notification.
    pub async fn seen(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        match self.whereabouts.get() {
            Some(whereabouts) if !ids.is_empty() => whereabouts.seen(viewer, ids).await,
            _ => Ok(HashMap::new()),
        }
    }

    pub async fn of_subjects(
        &self,
        viewer: Uuid,
        subject_type: pb::SubjectType,
        subject_ids: &[Uuid],
    ) -> AppResult<HashMap<Uuid, Where>> {
        match self.whereabouts.get() {
            Some(whereabouts) if !subject_ids.is_empty() => {
                whereabouts.of_subjects(viewer, subject_type as i32, subject_ids).await
            }
            _ => Ok(HashMap::new()),
        }
    }
}
