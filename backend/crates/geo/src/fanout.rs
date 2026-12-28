//! Showing people each other's pins: realtime pushes and snapshots.
//!
//! Everything here builds its messages with [`crate::visibility`]; nothing
//! else in the crate turns a [`Pin`] into a `FriendLocation`.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, Utc};
use connectrpc::RequestContext;
use tokuly_core::{language::is_japanese, prelude::*, presence, wheres::ReadNumber};
use tokuly_proto::{
    feed::{FeedEvent, feed_event::Event as Push},
    geo::{FriendLocation, GeoEvent, GetMyLocationResponse, PostedPlace, VisitEvent, geo_event::Event},
};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::OwnerCtx,
    geocode::Gazetteer,
    math::Point,
    sight,
    state::{Area, Pin, StayPlace},
    visibility::{self, SeenPin, Sight, Subject, ViewEnv, Viewer, Weather},
    wheres::postable,
};

/// Label under which the blur key is derived from the server secret.
const BLUR_KEY: &str = "geo.blur";

/// What each blurred viewer was last sent of an owner's pin is kept this long.
const SHOWN_TTL_SECONDS: i64 = 7 * 24 * 3600;

fn shown_key(owner: Uuid) -> String {
    format!("geo:pin:shown:{}", owner.simple())
}

/// How long someone who loaded friends' pins (`ListFriendLocations`, a
/// `WatchFriendLocations` stream) counts as watching without a refresh (the
/// stream refreshes at a third of this). Longer than the gateway takes to
/// mark an app that came back as open.
pub(crate) const WATCHING_TTL: std::time::Duration = std::time::Duration::from_secs(90);

fn watching_key(viewer: Uuid) -> String {
    format!("geo:watching:{}", viewer.simple())
}

/// Each viewer's running count of the pushes that change who is on their
/// map or how they are seen (a removal, the pin of someone who just became
/// visible, a pin under another ghost rule), which snapshots and pins report
/// so that an app can order them. It outlives any app session, and starts at
/// the clock's milliseconds: one that was lost goes on above what an app holds.
const CHANGES_TTL_SECONDS: i64 = 30 * 24 * 3600;

fn changes_key(viewer: Uuid) -> String {
    format!("geo:removals:{}", viewer.simple())
}

fn area_lookup(lat: f64, lng: f64) -> Area {
    Gazetteer::shared().area(lat, lng)
}

static AREA_LOOKUP: fn(f64, f64) -> Area = area_lookup;

pub(crate) fn frame(event: Event) -> GeoEvent {
    GeoEvent { event: Some(event), ..Default::default() }
}

/// What a pin push follows.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Cause {
    /// A new sample or something about where the owner is: friends who see
    /// a frozen pin get nothing, a frozen pin does not move.
    Live,
    /// A change to ghost rules, privacy or status: everyone gets their
    /// current view again, numbered like a removal, so that a pin read
    /// before it does not undo it.
    Refresh,
}

/// Who a pin update goes to.
pub(crate) enum Recipients<'a> {
    /// Every friend of the owner.
    Friends,
    /// Those of these users who are friends.
    Only(&'a [Uuid]),
}

/// What becomes of someone's pin on friends' maps ([`Geo::update_maps`]).
pub(crate) enum PinNews<'a> {
    /// It leaves the maps of these people, and so does all the person did:
    /// the two are friends no more.
    Removed(&'a [Uuid]),
    /// The person is on nobody's map: it leaves those of all friends in the
    /// same way, and the pages of their live shares are over.
    OnNoMap,
    /// Friends get it as they see it now.
    Shown(Recipients<'a>, Cause),
    /// Nothing is said about it: a pin that is being frozen must not twitch.
    Still,
}

/// A pin and who may see it, as [`Geo::read_pin`] found them.
struct PinRead {
    pin: Option<Pin>,
    weather: Option<Weather>,
    ctx: OwnerCtx,
    friends: Vec<Uuid>,
}

impl PinRead {
    fn subject(&self, owner: Uuid, online: bool) -> Subject<'_> {
        Subject { id: owner, pin: self.pin.as_ref(), ctx: &self.ctx, online, weather: self.weather.as_ref() }
    }
}

/// Something that happened at a place, to tell friends about.
#[derive(Debug, Clone)]
pub(crate) struct VisitNews {
    pub arrived: bool,
    pub at: DateTime<Utc>,
    pub place: Option<StayPlace>,
}

/// Who is told of a visit.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum VisitAudience {
    /// The friends who see the precise pin: the map noticed it.
    Onlookers,
    /// All friends: the person said so (a check-in).
    Friends,
}

impl Geo {
    /// The surroundings the visibility functions need.
    pub(crate) fn view_env<'a>(&'a self, now: DateTime<Utc>) -> ViewEnv<'a> {
        ViewEnv { now, mac: &*self.blur_mac, area_at: &AREA_LOOKUP }
    }

    pub(crate) fn make_blur_mac(core: &Core) -> Box<dyn Fn(&[u8]) -> [u8; 32] + Send + Sync> {
        let core = core.clone();
        Box::new(move |data| core.keys.mac(BLUR_KEY, data))
    }

    /// Marks `viewer` as watching friends' pins: they loaded the snapshot
    /// and receive pushes from now on, as an open app does.
    pub(crate) async fn mark_watching(&self, viewer: Uuid) -> AppResult<()> {
        self.core.cache.set_string(&watching_key(viewer), "1", Some(WATCHING_TTL)).await
    }

    /// Those of `friends` who see pins live: the app open, or the pins
    /// loaded a moment ago (a `WatchFriendLocations` stream keeps saying so).
    async fn watching(&self, friends: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        if friends.is_empty() {
            return Ok(HashSet::new());
        }
        let mut watching: HashSet<Uuid> =
            presence::online_among(&self.core.cache, friends).await?.into_iter().collect();
        let keys: Vec<String> = friends.iter().map(|id| watching_key(*id)).collect();
        let streams: Vec<Option<String>> =
            redis::cmd("MGET").arg(&keys).query_async(&mut self.core.cache.conn()).await?;
        watching.extend(friends.iter().zip(streams).filter(|(_, v)| v.is_some()).map(|(id, _)| *id));
        Ok(watching)
    }

    /// Pushes a geo event to every connected device of one user.
    pub(crate) async fn push(&self, user_id: Uuid, event: Event) {
        self.core.rt.notify_user(user_id, &frame(event)).await;
    }

    /// Pushes the same geo event to several users.
    pub(crate) async fn push_many(&self, user_ids: impl IntoIterator<Item = Uuid>, event: Event) {
        self.core.rt.notify_users(user_ids, &frame(event)).await;
    }

    /// Tells `viewers` that a gathering is over for them, as the reading `read` found.
    pub(crate) async fn push_gathering_gone(
        &self,
        viewers: impl IntoIterator<Item = Uuid>,
        gathering_id: Uuid,
        read: ReadNumber,
    ) {
        let event = GeoEvent { gone_read_number: read.0, ..frame(Event::GatheringEndedId(gathering_id.to_string())) };
        self.core.rt.notify_users(viewers, &event).await;
    }

    /// Who sees `owner`, or how, has changed: brings friends' maps in line,
    /// the pin and, where it goes, what the owner did with it. Every
    /// path that takes a pin off a map or shows it another way comes through
    /// here (new samples do not: they change nothing about who sees what).
    pub(crate) async fn update_maps(&self, owner: Uuid, news: PinNews<'_>) -> AppResult<()> {
        match news {
            PinNews::Removed(viewers) => {
                self.push_removed(viewers, owner).await;
                self.tell_all_gone(viewers, owner).await?;
            }
            PinNews::OnNoMap => {
                self.end_shares_of(owner).await?;
                let friends = graph::friend_ids(&self.core, owner).await?;
                self.push_removed(&friends, owner).await;
                self.tell_all_gone(&friends, owner).await?;
            }
            // Nobody sees more or less of the owner than before.
            PinNews::Shown(recipients, Cause::Live) => return self.fan_out(owner, recipients, Cause::Live).await,
            PinNews::Shown(recipients, Cause::Refresh) => self.fan_out(owner, recipients, Cause::Refresh).await?,
            PinNews::Still => {}
        }
        self.settle_trips(owner).await
    }

    /// Which of `viewers` have something of the owner on their map under the
    /// rules of `ctx` at `at`.
    pub(crate) fn who_has_pin(
        &self,
        owner: Uuid,
        ctx: &OwnerCtx,
        pin: Option<&Pin>,
        viewers: &[Uuid],
        at: DateTime<Utc>,
    ) -> Vec<Uuid> {
        let subject = Subject { id: owner, pin, ctx, online: false, weather: None };
        let env = self.view_env(at);
        let shown = |viewer: &Uuid| visibility::friend_view(&env, &subject, Viewer { id: *viewer, ja: true }).is_some();
        viewers.iter().copied().filter(shown).collect()
    }

    /// Tells the open maps of these people that something is gone for them,
    /// and not why. A map without it does nothing, nor does one that was given
    /// it by a reading after `read`.
    pub(crate) async fn push_gone(&self, viewers: &[Uuid], gone: Push, read: ReadNumber) {
        let event = FeedEvent { event: Some(gone), gone_read_number: read.0, ..Default::default() };
        self.core.rt.notify_users(viewers.iter().copied(), &event).await;
    }

    /// Takes `user_id` off the maps of `viewers`. The removal is numbered
    /// for those who watch ([`Self::number_changes`]); the others have no
    /// snapshot on its way and get it unnumbered (0).
    pub(crate) async fn push_removed(&self, viewers: &[Uuid], user_id: Uuid) {
        let watching = self.watching(viewers).await.unwrap_or_else(|e| {
            tracing::warn!(error = %e, "geo: removals not numbered");
            HashSet::new()
        });
        let numbered: Vec<Uuid> = viewers.iter().copied().filter(|viewer| watching.contains(viewer)).collect();
        let numbers: HashMap<Uuid, i64> = numbered.iter().copied().zip(self.number_changes(&numbered).await).collect();
        for viewer in viewers {
            self.push_removal(*viewer, user_id, numbers.get(viewer).copied().unwrap_or(0)).await;
        }
    }

    async fn push_removal(&self, viewer: Uuid, user_id: Uuid, removal_sequence: i64) {
        let event = GeoEvent {
            event: Some(Event::LocationRemovedUserId(user_id.to_string())),
            removal_sequence,
            ..Default::default()
        };
        self.core.rt.notify_user(viewer, &event).await;
    }

    /// Numbers a change to who is on each viewer's map or how, per viewer. A
    /// snapshot read before it reports a lower number ([`Self::changes_seen`]),
    /// so the app can tell it came first even when it answers after the
    /// push. Only what is pushed to a viewer who watches is numbered: a
    /// snapshot on its way marked them watching before it was read, and the
    /// count moves with nothing their app is not sent. 0 if Valkey fails.
    async fn number_changes(&self, viewers: &[Uuid]) -> Vec<i64> {
        if viewers.is_empty() {
            return Vec::new();
        }
        let start = Utc::now().timestamp_millis();
        let mut pipe = redis::pipe();
        for viewer in viewers {
            let key = changes_key(*viewer);
            pipe.set_nx(&key, start).ignore().incr(&key, 1).expire(&key, CHANGES_TTL_SECONDS).ignore();
        }
        pipe.query_async(&mut self.core.cache.conn()).await.unwrap_or_else(|e| {
            tracing::warn!(error = %e, "geo: changes to who is on the map not numbered");
            vec![0; viewers.len()]
        })
    }

    /// The count ([`Self::number_changes`]) of a viewer who asks for a
    /// snapshot, begun if they have none. Read before the snapshot, so that
    /// every change it counts is already in effect.
    pub(crate) async fn changes_seen(&self, viewer: Uuid) -> AppResult<i64> {
        let key = changes_key(viewer);
        let (seen,): (i64,) = redis::pipe()
            .set_nx(&key, Utc::now().timestamp_millis())
            .ignore()
            .expire(&key, CHANGES_TTL_SECONDS)
            .ignore()
            .get(&key)
            .query_async(&mut self.core.cache.conn())
            .await?;
        Ok(seen)
    }

    /// The counts of `viewers`, read before the pins they go with. Whoever has
    /// none gets what it would begin at, and it is not begun: when it was would
    /// tell a viewer who is sent nothing that somebody moved.
    async fn counts_of(&self, viewers: &[Uuid]) -> AppResult<Vec<i64>> {
        if viewers.is_empty() {
            return Ok(Vec::new());
        }
        let start = Utc::now().timestamp_millis();
        let keys: Vec<String> = viewers.iter().map(|viewer| changes_key(*viewer)).collect();
        let counts: Vec<Option<i64>> = redis::cmd("MGET").arg(&keys).query_async(&mut self.core.cache.conn()).await?;
        Ok(counts.into_iter().map(|count| count.unwrap_or(start)).collect())
    }

    /// Forgets a deleted account's count of changes.
    pub(crate) async fn drop_changes(&self, user_id: Uuid) -> AppResult<()> {
        self.core.cache.del(&changes_key(user_id)).await
    }

    /// Whether each user's account language is Japanese (cached for a few minutes).
    pub(crate) async fn languages(&self, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, bool>> {
        let mut out = HashMap::with_capacity(user_ids.len());
        let mut unknown = Vec::new();
        for user_id in user_ids {
            match self.locales.get(user_id) {
                Some(ja) => {
                    out.insert(*user_id, ja);
                }
                None => unknown.push(*user_id),
            }
        }
        if !unknown.is_empty() {
            let rows: Vec<(Uuid, String)> = sqlx::query_as("SELECT id, locale FROM users WHERE id = ANY($1)")
                .bind(&unknown)
                .fetch_all(&self.core.db)
                .await?;
            for (user_id, locale) in rows {
                let ja = is_japanese(&locale);
                self.locales.insert(user_id, ja);
                out.insert(user_id, ja);
            }
        }
        Ok(out)
    }

    /// Whether a reply names places in Japanese (`Core::reply_language`). Not for a friend's pin: the
    /// list and the live updates of it are one picture, and an update has no request.
    pub(crate) async fn replies_in_japanese(&self, ctx: &RequestContext) -> AppResult<bool> {
        Ok(is_japanese(&self.core.reply_language(ctx).await?))
    }

    /// The account's language, for what is pushed to `user_id` or kept.
    pub(crate) async fn speaks_japanese(&self, user_id: Uuid) -> AppResult<bool> {
        // Japanese first: an account we know nothing about gets Japanese names.
        Ok(self.languages(&[user_id]).await?.get(&user_id).copied().unwrap_or(true))
    }

    /// Forgets a cached account language (the account changed or was deleted).
    pub(crate) fn forget_language(&self, user_id: Uuid) {
        self.locales.invalidate(&user_id);
    }

    /// Pushes the owner's pin to friends, each seeing it through their own
    /// ghost rule ([`Cause`] says who of them).
    ///
    /// Only friends who watch (the app open, or the pins just loaded) get a
    /// push: the others load every pin when they open it (`ListFriendLocations`).
    ///
    /// Pushes cross on their way, so each says which reading it comes from, by
    /// the recipient's own count: what is pushed was read after the count it
    /// carries, and an app drops a pin whose count is behind the last change
    /// it was told about the owner.
    pub(crate) async fn fan_out(&self, owner: Uuid, recipients: Recipients<'_>, cause: Cause) -> AppResult<()> {
        let refresh = cause == Cause::Refresh;
        let friends = self.friends_among(owner, &recipients).await?;
        if friends.is_empty() {
            return Ok(());
        }
        let watching = self.watching(&friends).await?;
        let languages = self.languages(&friends).await?;
        let online = presence::is_online(&self.core.cache, owner).await.unwrap_or(false);
        let counted: Vec<Uuid> = if refresh {
            // Only what is pushed is numbered: who has something to see now?
            let read = self.read_pin(owner, &recipients).await?;
            let mut shown = self.who_has_pin(owner, &read.ctx, read.pin.as_ref(), &read.friends, Utc::now());
            shown.retain(|viewer| watching.contains(viewer));
            shown
        } else {
            friends.iter().copied().filter(|id| watching.contains(id)).collect()
        };
        let counts = if refresh { self.number_changes(&counted).await } else { self.counts_of(&counted).await? };
        let counts: HashMap<Uuid, i64> = counted.into_iter().zip(counts).collect();

        let read = self.read_pin(owner, &recipients).await?;
        let ctx = &read.ctx;
        let subject = read.subject(owner, online);
        let now = Utc::now();
        let env = self.view_env(now);
        // What viewers who do not see the precise pin were last sent: they
        // get a push when what THEY see changes, not whenever the owner
        // moves — how often an unchanged stand-in arrives would say whether
        // its owner is walking or sitting still.
        let key = shown_key(owner);
        let any_blurred =
            read.friends.iter().any(|viewer| matches!(visibility::sight(ctx, *viewer, now), Sight::Blurred));
        let mut shown: HashMap<String, String> = if any_blurred {
            redis::cmd("HGETALL").arg(&key).query_async(&mut self.core.cache.conn()).await?
        } else {
            HashMap::new()
        };
        let mut changed = Vec::new();
        let mut outgoing = Vec::new();
        for viewer in read.friends.iter().copied() {
            let sight = visibility::sight(ctx, viewer, now);
            if !refresh && matches!(sight, Sight::Frozen(_)) {
                continue;
            }
            let count = counts.get(&viewer).copied();
            if count.is_none() && !matches!(sight, Sight::Blurred) {
                continue;
            }
            let viewer = Viewer { id: viewer, ja: languages.get(&viewer).copied().unwrap_or(true) };
            let Some(view) = visibility::friend_view(&env, &subject, viewer) else { continue };
            if matches!(sight, Sight::Blurred) {
                let field = viewer.id.simple().to_string();
                let now_shown = serde_json::to_string(&view).unwrap_or_default();
                if shown.get(&field) == Some(&now_shown) && !refresh {
                    continue;
                }
                // Kept for those who are away too: back with the snapshot,
                // their next push must still wait for a change they can see.
                shown.insert(field.clone(), now_shown.clone());
                changed.push((field, now_shown));
            }
            if let Some(count) = count {
                outgoing.push((viewer.id, view, count));
            }
        }
        if refresh {
            // Gone from their map since they were numbered: the number is of that.
            let told: HashSet<Uuid> = outgoing.iter().map(|(viewer, ..)| *viewer).collect();
            for (viewer, number) in counts.iter().filter(|(viewer, _)| !told.contains(viewer)) {
                self.push_removal(*viewer, owner, *number).await;
            }
        }
        for (viewer, view, count) in outgoing {
            let event = GeoEvent {
                event: Some(Event::Location(Box::new(view))),
                removal_sequence: if refresh { count } else { 0 },
                location_read_sequence: count,
                ..Default::default()
            };
            self.core.rt.notify_user(viewer, &event).await;
        }
        if !changed.is_empty() {
            let mut conn = self.core.cache.conn();
            redis::cmd("HSET").arg(&key).arg(&changed).query_async::<()>(&mut conn).await?;
            redis::cmd("EXPIRE").arg(&key).arg(SHOWN_TTL_SECONDS).query_async::<()>(&mut conn).await?;
        }
        Ok(())
    }

    /// The owner's friends that `recipients` names.
    async fn friends_among(&self, owner: Uuid, recipients: &Recipients<'_>) -> AppResult<Vec<Uuid>> {
        let mut friends = graph::friend_ids(&self.core, owner).await?;
        if let Recipients::Only(ids) = recipients {
            friends.retain(|friend| ids.contains(friend));
        }
        Ok(friends)
    }

    /// Reads the owner's pin and who may see it, the pin first: it never goes
    /// out under rules older than itself.
    async fn read_pin(&self, owner: Uuid, recipients: &Recipients<'_>) -> AppResult<PinRead> {
        let pin = self.load_state(owner).await?.filter(|state| state.located()).map(|state| state.pin);
        let weather = self.weather_at(&[pin.as_ref().map(Pin::position)]).await.pop().flatten();
        let ctx = self.ctx_of(owner).await?;
        let friends = if ctx.active { self.friends_among(owner, recipients).await? } else { Vec::new() };
        Ok(PinRead { pin, weather, ctx, friends })
    }

    /// Re-sends every friend their current view of the owner's pin.
    pub(crate) async fn refresh_friends(&self, owner: Uuid) -> AppResult<()> {
        self.update_maps(owner, PinNews::Shown(Recipients::Friends, Cause::Refresh)).await
    }

    /// Shows friends the owner's pin again after something that comes from
    /// their whereabouts changed on it (a trip, the place they are at).
    /// Friends who see a frozen pin get nothing: for them nothing changed,
    /// and a push would tell them that something did.
    pub(crate) async fn refresh_friends_live(&self, owner: Uuid) -> AppResult<()> {
        self.update_maps(owner, PinNews::Shown(Recipients::Friends, Cause::Live)).await
    }

    /// Re-sends some friends their current view of the owner's pin.
    pub(crate) async fn refresh_viewers(&self, owner: Uuid, viewers: &[Uuid]) -> AppResult<()> {
        if viewers.is_empty() {
            return Ok(());
        }
        self.update_maps(owner, PinNews::Shown(Recipients::Only(viewers), Cause::Refresh)).await
    }

    /// Publishes the pin to everyone following a live share, by the rows of
    /// this moment ([`crate::sight`]): nothing goes out after a ban, or to a
    /// share that ended. `ctx` only says whether there is a share to look for.
    pub(crate) async fn publish_shares(&self, owner: Uuid, pin: &Pin, ctx: &OwnerCtx) -> AppResult<()> {
        if ctx.shares.is_empty() {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let held = sight::hold(&mut tx, &[owner]).await?;
        let onlookers = self.onlookers_in(&mut tx, &held).await?;
        let Some(ctx) = onlookers.ctx(owner) else { return Ok(()) };
        let now = onlookers.now();
        let subject = Subject { id: owner, pin: Some(pin), ctx, online: false, weather: None };
        let Some(view) = visibility::share_view(&self.view_env(now), &subject, ctx.ja) else { return Ok(()) };
        for share in ctx.shares.iter().filter(|share| share.expires_ms > now.timestamp_millis()) {
            self.core
                .rt
                .notify_topic(&crate::shares::topic(&share.token), &frame(Event::Location(Box::new(view.clone()))))
                .await;
        }
        // Held until it is out.
        tx.commit().await?;
        Ok(())
    }

    /// Tells `audience` of arrivals and departures at places they may know
    /// about, by the rows of this moment ([`crate::sight`]).
    pub(crate) async fn tell_visit_news(
        &self,
        owner: Uuid,
        news: &[VisitNews],
        audience: VisitAudience,
    ) -> AppResult<()> {
        let with_place: Vec<(&VisitNews, &StayPlace)> =
            news.iter().filter_map(|item| item.place.as_ref().map(|place| (item, place))).collect();
        if with_place.is_empty() {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let held = sight::hold(&mut tx, &[owner]).await?;
        let onlookers = self.onlookers_in(&mut tx, &held).await?;
        let Some(ctx) = onlookers.ctx(owner).filter(|ctx| ctx.active) else { return Ok(()) };
        let viewers = match audience {
            VisitAudience::Onlookers => onlookers.of(owner),
            VisitAudience::Friends => onlookers.friends(owner),
        };
        for viewer in viewers {
            let share_labels = ctx.privacy.share_place_labels || ctx.sos_for(viewer);
            for (item, place) in &with_place {
                let Some(shown) = visibility::shown_place(owner, place, share_labels, Some(viewer), true) else {
                    continue;
                };
                let event = VisitEvent {
                    user_id: owner.to_string(),
                    arrived: item.arrived,
                    place_label: shown.label.into(),
                    place_name: shown.name,
                    at: ts(item.at),
                    ..Default::default()
                };
                self.push(viewer, Event::Visit(Box::new(event))).await;
            }
        }
        // Held until it is out.
        tx.commit().await?;
        Ok(())
    }

    /// Every friend's pin as `viewer` may see it.
    pub(crate) async fn friend_locations(&self, viewer: Uuid) -> AppResult<Vec<FriendLocation>> {
        Ok(self.friend_pins(viewer).await?.into_iter().map(|(pin, _)| pin).collect())
    }

    /// [`Self::friend_locations`], each with whoever named the place on it.
    pub(crate) async fn friend_pins(&self, viewer: Uuid) -> AppResult<Vec<(FriendLocation, Option<Uuid>)>> {
        let friends = graph::friend_ids(&self.core, viewer).await?;
        if friends.is_empty() {
            return Ok(Vec::new());
        }
        let states = self.load_states(&friends).await?;
        let contexts = self.ctx_many(&friends).await?;
        let online: HashSet<Uuid> = presence::online_among(&self.core.cache, &friends).await?.into_iter().collect();
        let positions: Vec<Option<Point>> =
            states.iter().map(|state| state.as_ref().filter(|s| s.located()).map(|s| s.pin.position())).collect();
        let weather = self.weather_at(&positions).await;
        let now = Utc::now();
        let env = self.view_env(now);
        let viewer = Viewer { id: viewer, ja: self.speaks_japanese(viewer).await? };
        let mut out = Vec::new();
        for ((friend, state), weather) in friends.iter().zip(&states).zip(&weather) {
            let Some(ctx) = contexts.get(friend) else { continue };
            let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
            let subject = Subject { id: *friend, pin, ctx, online: online.contains(friend), weather: weather.as_ref() };
            if let Some(view) = visibility::friend_view(&env, &subject, viewer) {
                let named_by =
                    visibility::place_named_by(&subject, viewer.id, now).filter(|_| !view.place_name.is_empty());
                out.push((view, named_by));
            }
        }
        Ok(out)
    }

    /// One friend's pin as `viewer` may see it. The caller checked the friendship.
    pub(crate) async fn location_as_seen(&self, owner: Uuid, viewer: Uuid) -> AppResult<Option<FriendLocation>> {
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let online = presence::is_online(&self.core.cache, owner).await.unwrap_or(false);
        let weather = self.weather_at(&[pin.map(Pin::position)]).await.pop().flatten();
        let now = Utc::now();
        let subject = Subject { id: owner, pin, ctx: &ctx, online, weather: weather.as_ref() };
        let viewer = Viewer { id: viewer, ja: self.speaks_japanese(viewer).await? };
        Ok(visibility::friend_view(&self.view_env(now), &subject, viewer))
    }

    /// The owner's own pin, with nothing withheld, and whether what they post now gets its place.
    pub(crate) async fn own_location(&self, owner: Uuid) -> AppResult<GetMyLocationResponse> {
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let online = presence::is_online(&self.core.cache, owner).await.unwrap_or(false);
        let weather = self.weather_at(&[pin.map(Pin::position)]).await.pop().flatten();
        let subject = Subject { id: owner, pin, ctx: &ctx, online, weather: weather.as_ref() };
        let sharing = pin.is_some_and(|pin| pin.sharing);
        let now = Utc::now();
        let posted_place = match postable(state.as_ref(), &ctx, now) {
            Ok(_) if visibility::hides_from_everybody(&ctx, now) => PostedPlace::POSTED_PLACE_STARTS_OFF,
            Ok(_) => PostedPlace::POSTED_PLACE_READY,
            Err(why) => why,
        };
        Ok(GetMyLocationResponse {
            location: visibility::own_view(&self.view_env(now), &subject).into(),
            sharing,
            posted_place: posted_place.into(),
            ..Default::default()
        })
    }

    /// Where `viewer` has their friend `owner` on the map (see
    /// [`visibility::seen_pin`]).
    pub(crate) async fn seen_pin(&self, owner: Uuid, viewer: Uuid) -> AppResult<Option<SeenPin>> {
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let subject = Subject { id: owner, pin, ctx: &ctx, online: false, weather: None };
        // A position only, no place.
        Ok(visibility::seen_pin(&self.view_env(Utc::now()), &subject, viewer))
    }

    /// The friends of `viewer` whose precise, live location `viewer` sees:
    /// the only people whose whereabouts (past visits, gatherings) may be
    /// shown to them.
    pub(crate) async fn precise_friends(&self, viewer: Uuid) -> AppResult<Vec<Uuid>> {
        let friends = graph::friend_ids(&self.core, viewer).await?;
        let contexts = self.ctx_many(&friends).await?;
        let now = Utc::now();
        Ok(friends
            .into_iter()
            .filter(|friend| contexts.get(friend).is_some_and(|ctx| visibility::sees_precisely(ctx, viewer, now)))
            .collect())
    }
}
