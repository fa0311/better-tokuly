//! Drops: something left at a place for friends, which opens only there. Also
//! `DropService`.
//!
//! - **Who a drop is for** is asked of the social graph on every read
//!   ([`Reader`] for many, [`Geo::reached_drop`] for one, live): a friend of
//!   the author's who is in its audience, with no block between the two and
//!   neither account gone. For anybody else, and once it ended, it does not
//!   exist, opened before or not: `DROP_GONE`, whatever the reason.
//! - **Sealed** until they open it: who left it, where and when. That there is
//!   anything else to know is not said, nor how much of it there is.
//! - **Opening** is the person's own act, like a check-in. Whether they are
//!   there is decided by what their phone last reported ([`there`]), never by
//!   the request. The author and the friends of whoever opened it who opened it
//!   too are told, whatever ghost mode says. This is the one thing about a drop
//!   that says where somebody was: nothing here is told, counted or stored of
//!   who comes near one, and no read of a drop looks at anybody's position.
//! - **Where it lies** is a place named on it (`crate::wheres`), and never where
//!   its author was: they need not be there, and are not asked.
//! - **On the map** it is a happening without an entry in the activity log
//!   ([`DropSubjects`]).
//! - **A gift of coins** may be in it ([`Gift`]): paid when the drop is made,
//!   held by the wallet's ledger, found by the first who open it, each in the
//!   transaction of the opening, and what is left goes back in the one that ends
//!   the drop. That there is a gift is said on a sealed drop, not how much.
//! - **Its end** (its time, its author, a moderator) takes it from everybody
//!   with its pictures. The row stays for the evidence period, for reports, and
//!   is purged ([`Geo::purge_drops`]).
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use async_trait::async_trait;
use chrono::Utc;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use serde::{Deserialize, Serialize};
use sqlx::{Arguments as _, PgConnection, PgExecutor, Postgres, Transaction, postgres::PgArguments};
use tokuly_core::{
    api_tokens::ApiTokenKind,
    auth::AuthContext,
    events,
    jobs::Turns,
    outbound::{self, Localized, NotificationRequest, TellsWhere},
    prelude::*,
    subject::{MapEntry, Seen, SubjectInfo, SubjectResolver},
    takedown::Restored,
    wheres::{NamedPlace, ReadNumber, Whereabouts as _},
};
use tokuly_identity::users;
use tokuly_media::assets;
use tokuly_proto::{
    common::{Image, SubjectType},
    geo::{create_drop_request::Where as Target, *},
    media::AssetPurpose,
};
use tokuly_social::graph::{self, AudienceViewer, ContentAudience};
use tokuly_stamp::SendContext;
use tokuly_wallet::{ledger, ledger_tx};

use crate::{
    Geo,
    geocode::Gazetteer,
    math::{self, Point},
    places,
    state::LiveState,
    visibility,
};

/// `geo.drop.placed`: a drop is on its audience's maps.
pub const DROP_PLACED: &str = "geo.drop.placed";
/// `geo.drop.opened`: somebody opened a drop.
pub const DROP_OPENED: &str = "geo.drop.opened";

/// Payload of [`DROP_PLACED`]. Says nothing of where or what.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DropPlaced {
    pub drop_id: Uuid,
    pub owner_id: Uuid,
}

/// Payload of [`DROP_OPENED`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DropOpened {
    pub drop_id: Uuid,
    pub owner_id: Uuid,
    /// Who opened it.
    pub user_id: Uuid,
    /// Who found it together, once it was opened a second time: the first two.
    pub found_by: Vec<Uuid>,
}

const DROP: SubjectType = SubjectType::SUBJECT_TYPE_DROP;
const PICTURE: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_DROP];
const MAX_TEXT_CHARS: usize = 500;
/// The kind of the notification that a drop was left.
const NOTIFICATION: &str = "geo.drop";
/// The most openings on one page.
const MAX_OPENINGS: i64 = 100;
const HOUR: Duration = Duration::from_secs(3600);

/// The least a gift may be: the smallest the form offers (`AMOUNTS` in `packages/core/src/drops/gift.ts`). (The most
/// is a setting.)
pub(crate) const MIN_GIFT_COINS: i64 = 50;
/// Among how many a gift may be split.
const GIFT_SHARES: [i32; 4] = [1, 3, 5, 10];

/// The least a gift may be on a server that takes `fee_percent`: [`MIN_GIFT_COINS`], or more where the fee is so high
/// that the smallest share of it would leave its finder nothing.
fn least_gift(fee_percent: u32) -> i64 {
    let most_shares = GIFT_SHARES.into_iter().max().unwrap_or(1);
    MIN_GIFT_COINS.max(i64::from(most_shares) * ledger_tx::least_with_fee(fee_percent))
}
/// What the wallet's entries of a gift are for: put in, and found.
const GIFT: &str = "geo.drop.gift";
/// ...and what was left of it, returned by itself, or by its author.
const GIFT_RETURNED: &str = "geo.drop.returned";
const GIFT_WITHDRAWN: &str = "geo.drop.withdrawn";

/// A position older than this says nothing about where its owner is, for a drop.
pub const FRESH: chrono::Duration = chrono::Duration::minutes(2);
/// Who is this close to a drop is there...
pub const REACH_M: f64 = 100.0;
/// ...or within the accuracy of their fix when that is worse, up to this.
pub const MAX_REACH_M: f64 = 250.0;

/// `geo_drops.audience` (`tokuly.geo.v1.DropAudience`).
mod audience {
    pub const FRIENDS: i16 = 1;
    pub const CLOSE_FRIENDS: i16 = 2;
    pub const CIRCLE: i16 = 3;
    pub const PEOPLE: i16 = 4;
}

/// Why a drop ended (`geo_drops.end_reason`).
pub(crate) mod reason {
    pub const EXPIRED: &str = "expired";
    pub const OWNER: &str = "owner";
    pub const MODERATION: &str = "moderation";
    pub const MEDIA_DELETED: &str = "media_deleted";
}

/// What media calls the holder of a drop's pictures, before its ID.
pub(crate) const HOLDER: &str = "geo:drop:";

pub fn drop_holder(drop_id: Uuid) -> String {
    format!("{HOLDER}{drop_id}")
}

fn gone() -> AppError {
    AppError::not_found("DROP_GONE", "this drop is not there")
}

/// Whether the phone of whoever is in `state` last said that they are at
/// `drop`: within [`REACH_M`] of it, or within the accuracy of the fix.
fn there(state: Option<&LiveState>, drop: Point, now: Time) -> AppResult<()> {
    let state = state
        .filter(|state| state.located() && state.pin.sharing)
        .filter(|state| now.timestamp_millis() - state.pin.recorded_ms <= FRESH.num_milliseconds())
        .ok_or_else(|| AppError::precondition("DROP_POSITION_STALE", "no position from the last two minutes"))?;
    if state.mocked {
        return Err(tokuly_social::claims::mocked());
    }
    let reach = if state.pin.accuracy.is_finite() { state.pin.accuracy.clamp(REACH_M, MAX_REACH_M) } else { REACH_M };
    ensure!(
        math::distance(state.pin.position(), drop) <= reach,
        precondition,
        "DROP_NOT_HERE",
        "a drop opens where it lies"
    );
    Ok(())
}

#[derive(Debug, Clone, sqlx::FromRow)]
struct DropRow {
    id: Uuid,
    user_id: Uuid,
    text: String,
    pictures: serde_json::Value,
    stamp_id: Option<Uuid>,
    audience: i16,
    circle_id: Option<Uuid>,
    people: Vec<Uuid>,
    placed_at: Time,
    ends_at: Time,
    ended_at: Option<Time>,
    #[sqlx(flatten)]
    gift: Gift,
}

const DROP_COLUMNS: &str = "d.id, d.user_id, d.text, d.pictures, d.stamp_id, d.audience, d.circle_id, d.people,
     d.placed_at, d.ends_at, d.ended_at, d.gift_coins, d.gift_shares, d.gift_fees, d.gift_found, d.gift_hold_id, d.gift_returned_at";

/// The gift of coins in a drop, as its row has it. Without one, no shares.
#[derive(Debug, Clone, Default, sqlx::FromRow)]
struct Gift {
    /// All of it.
    gift_coins: i64,
    /// Among how many it is split, and how many of them found theirs.
    gift_shares: i32,
    gift_found: i32,
    /// The platform's fee in each share, in the order they are found ([`Gift::fees`]).
    gift_fees: Vec<i64>,
    /// The wallet's entry that holds the coins.
    gift_hold_id: Option<Uuid>,
    gift_returned_at: Option<Time>,
}

/// What one of those who open a drop takes out of its gift.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Share {
    /// The platform's fee among them.
    coins: i64,
    fee: i64,
}

impl Gift {
    /// A gift of `coins` among `shares`, not paid yet, on a server that takes `fee_percent`.
    fn new(coins: i64, shares: i32, fee_percent: u32) -> Self {
        Self {
            gift_coins: coins,
            gift_shares: shares,
            gift_fees: Self::fees(coins, shares, fee_percent),
            ..Default::default()
        }
    }

    /// The coins of the share that is found after `found` others: an even
    /// share, and one coin more for the first ones when it does not divide.
    fn share(coins: i64, shares: i32, found: i32) -> i64 {
        let shares = i64::from(shares);
        coins / shares + i64::from(i64::from(found) < coins % shares)
    }

    /// The fee of the whole gift, which is that of a live gift of as many
    /// coins, spread over its shares: splitting a gift never changes what it
    /// costs in fee. Each share carries its part rounded down, and the coins
    /// that leaves over go one each to the shares that lost most by it, of
    /// equal ones to those found last.
    fn fees(coins: i64, shares: i32, fee_percent: u32) -> Vec<i64> {
        let parts: Vec<i64> = (0..shares).map(|nth| Self::share(coins, shares, nth) * i64::from(fee_percent)).collect();
        let mut fees: Vec<i64> = parts.iter().map(|part| part / 100).collect();
        let over = ledger_tx::fee_of(coins, fee_percent) - fees.iter().sum::<i64>();
        let mut order: Vec<usize> = (0..parts.len()).collect();
        order.sort_by_key(|nth| std::cmp::Reverse((parts[*nth] % 100, *nth)));
        for nth in order.into_iter().take(over as usize) {
            fees[nth] += 1;
        }
        fees
    }

    /// What the next who opens the drop finds, if there is something, and the
    /// entry that holds it.
    fn next(&self) -> Option<(Uuid, Share)> {
        let hold_id = self.gift_hold_id.filter(|_| self.gift_returned_at.is_none())?;
        let fee = *self.gift_fees.get(self.gift_found as usize)?;
        Some((hold_id, Share { coins: Self::share(self.gift_coins, self.gift_shares, self.gift_found), fee }))
    }

    fn state(&self) -> DropGiftState {
        if self.next().is_some() {
            DropGiftState::DROP_GIFT_STATE_THERE
        } else if self.gift_found == self.gift_shares {
            DropGiftState::DROP_GIFT_STATE_FOUND
        } else {
            DropGiftState::DROP_GIFT_STATE_RETURNED
        }
    }

    /// The gift as its author (`mine`) or somebody who found `found_coins` in it
    /// has it; amounts only where `amounts` may be told.
    fn to_proto(&self, mine: bool, found_coins: i64, amounts: bool) -> Option<DropGift> {
        let state = self.state();
        let gone = state == DropGiftState::DROP_GIFT_STATE_RETURNED;
        if self.gift_shares == 0 || (gone && !mine && found_coins == 0) {
            return None;
        }
        let told = mine && amounts;
        Some(DropGift {
            state: state.into(),
            found_coins: if amounts { found_coins } else { 0 },
            coins: if told { self.gift_coins } else { 0 },
            shares: if told { self.gift_shares } else { 0 },
            shares_found: if told { self.gift_found } else { 0 },
            ..Default::default()
        })
    }
}

/// SQL on `d`: it has not ended.
const STANDING: &str = "(d.ended_at IS NULL AND d.ends_at > now())";

impl DropRow {
    fn standing(&self) -> bool {
        self.ended_at.is_none() && self.ends_at > now()
    }

    /// Whom it is for among the author's friends, as the social graph names it.
    /// (Those the author named are friends of theirs besides, [`Self::names`].)
    fn content_audience(&self) -> ContentAudience {
        match (self.audience, self.circle_id) {
            (audience::FRIENDS | audience::PEOPLE, _) => ContentAudience::Friends,
            (audience::CLOSE_FRIENDS, _) => ContentAudience::CloseFriends,
            (audience::CIRCLE, Some(circle_id)) => ContentAudience::Circle(circle_id),
            _ => ContentAudience::Private,
        }
    }

    fn names(&self, viewer: Uuid) -> bool {
        self.audience != audience::PEOPLE || self.people.contains(&viewer)
    }

    /// The pictures, at addresses that answer until the drop ends.
    fn pictures(&self, core: &Core) -> Vec<Image> {
        let mut pictures: Vec<Image> = serde_json::from_value(self.pictures.clone()).unwrap_or_default();
        pictures.iter_mut().for_each(|picture| assets::address_image_until(core, picture, self.ends_at));
        pictures
    }
}

/// A viewer as the queries of several drops need them: $1 to $5 of each
/// ([`Reader::args`]), what follows is the query's own.
struct Reader {
    id: Uuid,
    audience: AudienceViewer,
}

impl Reader {
    async fn load(core: &Core, id: Uuid) -> AppResult<Self> {
        Ok(Self { id, audience: AudienceViewer::load(core, Some(id)).await? })
    }

    fn args(&self) -> AppResult<PgArguments> {
        let mut args = PgArguments::default();
        args.add(self.id).map_err(sqlx::Error::Encode)?;
        for ids in [
            self.audience.friend_ids(),
            self.audience.hidden_ids(),
            self.audience.close_friend_of(),
            self.audience.circle_ids(),
        ] {
            args.add(ids).map_err(sqlx::Error::Encode)?;
        }
        Ok(args)
    }

    /// SQL on a drop `d` of the account `u`: it is there for the viewer, as
    /// [`Geo::reached_drop`] says it for one.
    fn sees() -> String {
        format!(
            "({STANDING} AND u.deleted_at IS NULL AND u.banned_at IS NULL
              AND (d.user_id = $1
                   OR (d.user_id = ANY($2) AND d.user_id <> ALL($3)
                       AND (d.audience = {friends}
                            OR (d.audience = {close} AND d.user_id = ANY($4))
                            OR (d.audience = {circle} AND d.circle_id = ANY($5))
                            OR (d.audience = {people} AND $1 = ANY(d.people))))))",
            friends = audience::FRIENDS,
            close = audience::CLOSE_FRIENDS,
            circle = audience::CIRCLE,
            people = audience::PEOPLE,
        )
    }
}

/// What a drop holds, checked.
struct Content {
    text: String,
    pictures: Vec<(Uuid, serde_json::Value)>,
    stamp_id: Option<Uuid>,
}

/// Whom a drop is for, checked.
#[derive(Default)]
struct For {
    audience: i16,
    circle_id: Option<Uuid>,
    people: Vec<Uuid>,
}

/// The name an attempt was given by its client, if it was given one.
fn client_key(request: &CreateDropRequest) -> AppResult<&str> {
    let key = request.idempotency_key.as_str();
    let named = (8..=64).contains(&key.len())
        && key.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'-' || byte == b'_');
    ensure!(
        named || (key.is_empty() && !request.gift.is_set()),
        invalid,
        "IDEMPOTENCY_KEY_INVALID",
        "the idempotency key is 8 to 64 letters, digits, '-' or '_', and a gift needs one"
    );
    Ok(key)
}

impl Geo {
    /// How many coins a gift may have here; empty on a server without gifts in drops.
    fn gift_coins(&self) -> std::ops::RangeInclusive<i64> {
        least_gift(tokuly_wallet::platform_fee_percent(&self.core))..=self.cfg.drop_gift_max_coins
    }

    /// The gift a request puts in a drop, not paid yet.
    fn new_gift(&self, request: &CreateDropRequest) -> AppResult<Gift> {
        let Some(gift) = request.gift.as_option() else { return Ok(Gift::default()) };
        let may_have = self.gift_coins();
        ensure!(!may_have.is_empty(), precondition, "DROP_GIFTS_OFF", "this server has no gifts in drops");
        ensure!(
            GIFT_SHARES.contains(&gift.shares),
            invalid,
            "DROP_GIFT_SHARES",
            "a gift is split among one of {GIFT_SHARES:?}"
        );
        ensure!(
            may_have.contains(&gift.coins),
            invalid,
            "DROP_GIFT_AMOUNT",
            "a gift in a drop is {} to {} coins",
            may_have.start(),
            may_have.end()
        );
        Ok(Gift::new(gift.coins, gift.shares, tokuly_wallet::platform_fee_percent(&self.core)))
    }

    async fn drop_content(&self, user_id: Uuid, request: &CreateDropRequest) -> AppResult<Content> {
        let text = request.text.trim().to_owned();
        ensure!(
            text.chars().count() <= MAX_TEXT_CHARS,
            invalid,
            "TEXT_TOO_LONG",
            "a drop has at most {MAX_TEXT_CHARS} characters"
        );
        let mut pictures: Vec<(Uuid, serde_json::Value)> = Vec::new();
        for id in parse_ids(&request.picture_asset_ids)? {
            if !pictures.iter().any(|(known, _)| *known == id) {
                pictures.push((id, assets::require_image_json(&self.core, id, user_id, PICTURE).await?));
            }
        }
        let stamp_id = parse_opt_id(&request.stamp_id)?;
        if let Some(stamp_id) = stamp_id {
            tokuly_stamp::ensure_usable(&self.core, user_id, stamp_id).await?;
        }
        ensure!(
            !text.is_empty() || !pictures.is_empty() || stamp_id.is_some(),
            invalid,
            "DROP_EMPTY",
            "a drop holds a text, a picture or a stamp"
        );
        Ok(Content { text, pictures, stamp_id })
    }

    async fn drop_audience(&self, user_id: Uuid, request: &CreateDropRequest) -> AppResult<For> {
        let whole = |audience| For { audience, ..Default::default() };
        Ok(match request.audience.as_known() {
            Some(DropAudience::DROP_AUDIENCE_FRIENDS) => whole(audience::FRIENDS),
            Some(DropAudience::DROP_AUDIENCE_CLOSE_FRIENDS) => whole(audience::CLOSE_FRIENDS),
            Some(DropAudience::DROP_AUDIENCE_CIRCLE) if !request.circle_id.is_empty() => {
                let circle_id = parse_id(&request.circle_id)?;
                graph::ensure_circle_of(&self.core, user_id, circle_id).await?;
                For { circle_id: Some(circle_id), ..whole(audience::CIRCLE) }
            }
            Some(DropAudience::DROP_AUDIENCE_PEOPLE) if !request.people_ids.is_empty() => {
                let mut people = parse_ids(&request.people_ids)?;
                people.sort_unstable();
                people.dedup();
                let friends = graph::friend_ids(&self.core, user_id).await?;
                ensure!(
                    people.iter().all(|id| friends.contains(id)),
                    precondition,
                    "NOT_FRIENDS",
                    "a drop is for friends"
                );
                For { people, ..whole(audience::PEOPLE) }
            }
            _ => bail!(
                invalid,
                "INVALID_AUDIENCE",
                "unknown audience, or a circle or people audience without its circle or people"
            ),
        })
    }

    /// Where a new drop lies. A place is named where the map would name it to
    /// every friend (`visibility::shown_place`: the author's home never); of any
    /// other the point is told, which is what they chose to tell.
    async fn drop_spot(&self, user_id: Uuid, request: &CreateDropRequest) -> AppResult<NamedPlace> {
        match &request.r#where {
            Some(Target::PlaceId(place_id)) => {
                let place = self.visible_place(user_id, place_id).await?;
                let (lat, lng) = place.center();
                let named = visibility::shown_place(user_id, &place.stay_place(), false, None, true).is_some();
                Ok(NamedPlace {
                    place_id: named.then_some(place.id),
                    name: if named { place.name.clone() } else { String::new() },
                    lat,
                    lng,
                })
            }
            Some(Target::Position(position)) => {
                let (lat, lng) = places::clean_point(Some(position))?;
                Ok(NamedPlace { place_id: None, name: String::new(), lat, lng })
            }
            None => bail!(invalid, "MISSING_TARGET", "say where to leave it: a place or a position"),
        }
    }

    async fn place_drop(&self, user_id: Uuid, request: CreateDropRequest) -> AppResult<Uuid> {
        let core = &self.core;
        core.cache.rate_limit(&format!("geo-drop:{user_id}"), 60, HOUR).await?;
        // A repeated request first of all: it was left, and paid, whatever holds now.
        let key = client_key(&request)?;
        if let Some(drop_id) = drop_of_key(&core.db, user_id, key).await? {
            return Ok(drop_id);
        }
        let gift = self.new_gift(&request)?;
        let ceiling = ledger_tx::spending_ceiling(core, user_id).await?;
        // Everything read through the pool is read before the transaction.
        let place = self.drop_spot(user_id, &request).await?;
        let (whom, content) =
            (self.drop_audience(user_id, &request).await?, self.drop_content(user_id, &request).await?);
        let ends_at = now() + chrono::Duration::days(self.cfg.drop_days);
        let row = DropRow {
            id: Uuid::now_v7(),
            user_id,
            text: content.text,
            pictures: content.pictures.iter().map(|(_, picture)| picture.clone()).collect(),
            stamp_id: content.stamp_id,
            audience: whom.audience,
            circle_id: whom.circle_id,
            people: whom.people,
            placed_at: now(),
            ends_at,
            ended_at: None,
            gift,
        };
        let asset_ids: Vec<Uuid> = content.pictures.iter().map(|(id, _)| *id).collect();
        let name = tokuly_identity::summary(core, user_id).await?.display_name;
        let reached = self.drop_audience_ids(&row).await?;
        let (where_ja, where_en) = if place.name.is_empty() {
            let area = Gazetteer::shared().area(place.lat, place.lng);
            (area.label(true), area.label(false))
        } else {
            (format!("「{}」", place.name), place.name.clone())
        };
        let spot = core.wheres.named(place).ok_or_else(|| AppError::invalid("INVALID_LOCATION", "no such point"))?;

        let mut tx = core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        // Two at once are counted one after the other.
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('geo-drops:' || $1::text, 0))")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        // The same attempt, sent twice at once.
        if let Some(drop_id) = drop_of_key(&mut *tx, user_id, key).await? {
            return Ok(drop_id);
        }
        let (out, today, used): (i64, i64, bool) = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT count(*) FILTER (WHERE {STANDING}), count(*) FILTER (WHERE d.placed_at > now() - interval '1 day'),
                    COALESCE(bool_or(d.picture_asset_ids && $2), false)
             FROM geo_drops d WHERE d.user_id = $1"
        )))
        .bind(user_id)
        .bind(&asset_ids)
        .fetch_one(&mut *tx)
        .await?;
        ensure!(!used, already_exists, "ASSET_IN_USE", "this upload is in a drop already");
        ensure!(
            out < self.cfg.drops_at_once,
            precondition,
            "TOO_MANY_DROPS",
            "as many drops as one person may have out"
        );
        ensure!(today < self.cfg.drops_per_day, precondition, "DROPS_PER_DAY", "as many drops as fit in a day");
        let gift = &row.gift;
        let held = if gift.gift_shares > 0 {
            let memo = serde_json::json!({ "drop_id": row.id });
            let ledger_key = format!("{GIFT}:{}", row.id);
            let held = ledger_tx::hold_gift(&mut tx, user_id, gift.gift_coins, GIFT, &ledger_key, &memo, ceiling);
            Some(held.await?.entry_id)
        } else {
            None
        };
        sqlx::query(
            "INSERT INTO geo_drops (id, user_id, text, pictures, picture_asset_ids, stamp_id, audience, circle_id, people,
                                    placed_at, ends_at, client_key, gift_coins, gift_shares, gift_fees, gift_hold_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)",
        )
        .bind(row.id)
        .bind(user_id)
        .bind(&row.text)
        .bind(&row.pictures)
        .bind(&asset_ids)
        .bind(row.stamp_id)
        .bind(row.audience)
        .bind(row.circle_id)
        .bind(&row.people)
        .bind(row.placed_at)
        .bind(ends_at)
        .bind(key)
        .bind(gift.gift_coins)
        .bind(gift.gift_shares)
        .bind(&gift.gift_fees)
        .bind(held)
        .execute(&mut *tx)
        .await?;
        for asset_id in &asset_ids {
            assets::attach_until(&mut *tx, *asset_id, &drop_holder(row.id), assets::Shown::CHOSEN, Some(ends_at))
                .await?;
        }
        let where_id = core.wheres.record(&mut tx, user_id, Some((DROP as i32, row.id)), Some(spot)).await?;
        let where_id = where_id.ok_or_else(|| AppError::internal(anyhow::anyhow!("a drop without a place")))?;
        let placed = DropPlaced { drop_id: row.id, owner_id: user_id };
        events::emit(&mut *tx, DROP_PLACED, Key::of("drop", row.id), Some(user_id), &placed).await?;
        // Those who are friends still.
        let friends = graph::friends_in(&mut tx, &[user_id]).await?.remove(&user_id).unwrap_or_default();
        let body = if held.is_some() {
            Localized::new(
                "コインのギフト入り！そこに行くとひらけるよ",
                "There's a gift of coins in it! Go there to open it",
            )
        } else {
            Localized::new("そこに行くとひらけるよ", "Go there to open it")
        };
        for friend in reached.into_iter().filter(|id| friends.contains(id)) {
            let notification = NotificationRequest::new(
                friend,
                NOTIFICATION,
                Localized::new(
                    format!("{name}さんが{where_ja}にドロップを置いたよ！"),
                    format!("{name} left a drop at {where_en}"),
                ),
                body.clone(),
                tokuly_core::pages::map_drop(row.id),
            )
            .actor(user_id)
            .subject(DROP, row.id)
            .telling_where(TellsWhere {
                where_id,
                title: Localized::new(format!("{name}さんがドロップを置いたよ！"), format!("{name} left a drop")),
                path: tokuly_core::pages::map_drop(row.id),
            });
            outbound::notify(&mut *tx, &notification).await?;
        }
        tx.commit().await?;
        if let Some(stamp_id) = row.stamp_id {
            tokuly_stamp::record_send(core, user_id, stamp_id, SendContext::Map).await?;
        }
        Ok(row.id)
    }

    /// Whom a drop reaches: friends of the author's in its audience, active
    /// accounts only, nobody in a block with them.
    async fn drop_audience_ids(&self, row: &DropRow) -> AppResult<Vec<Uuid>> {
        let core = &self.core;
        let friends: HashSet<Uuid> = graph::friend_ids(core, row.user_id).await?.into_iter().collect();
        let mut members = graph::audience_member_ids(core, row.user_id, row.content_audience()).await?;
        // A circle may count followers too, a drop only friends.
        members.retain(|id| friends.contains(id) && row.names(*id));
        members.sort_unstable();
        Ok(members)
    }

    async fn find_drop(&self, drop_id: Uuid) -> AppResult<Option<DropRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {DROP_COLUMNS} FROM geo_drops d WHERE d.id = $1")))
            .bind(drop_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// The drop if it is there for `viewer`, checked live.
    async fn reached_drop(&self, viewer: Uuid, drop_id: Uuid) -> AppResult<Option<DropRow>> {
        let core = &self.core;
        let Some(row) = self.find_drop(drop_id).await?.filter(DropRow::standing) else { return Ok(None) };
        let owner = row.user_id;
        if users::filter_active(core, &[owner]).await?.is_empty() {
            return Ok(None);
        }
        // `may_see` covers the block.
        let there_for = owner == viewer
            || (row.names(viewer)
                && graph::are_friends(core, owner, viewer).await?
                && graph::may_see(core, owner, Some(viewer), row.content_audience()).await?);
        Ok(there_for.then_some(row))
    }

    async fn require_drop(&self, viewer: Uuid, drop_id: &str) -> AppResult<DropRow> {
        let drop_id = Uuid::parse_str(drop_id).map_err(|_| gone())?;
        self.reached_drop(viewer, drop_id).await?.ok_or_else(gone)
    }

    /// Of `ids`, the drops that are there for `viewer` ([`Self::reached_drop`]
    /// for many).
    async fn seen_drops(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<Vec<DropRow>> {
        if ids.is_empty() {
            return Ok(Vec::new());
        }
        let reader = Reader::load(&self.core, viewer).await?;
        let sql = format!(
            "SELECT {DROP_COLUMNS} FROM geo_drops d JOIN users u ON u.id = d.user_id WHERE d.id = ANY($6) AND {}",
            Reader::sees(),
        );
        Ok(sqlx::query_as_with(sqlx::AssertSqlSafe(sql), reader.args()?).bind(ids).fetch_all(&self.core.db).await?)
    }

    async fn opened_at(&self, drop_id: Uuid, user_id: Uuid) -> AppResult<Option<Time>> {
        Ok(self.opening(drop_id, user_id).await?.map(|(at, _)| at))
    }

    /// When they opened it, and the coins they found.
    async fn opening(&self, drop_id: Uuid, user_id: Uuid) -> AppResult<Option<(Time, i64)>> {
        Ok(sqlx::query_as("SELECT opened_at, gift_coins FROM geo_drop_openings WHERE drop_id = $1 AND user_id = $2")
            .bind(drop_id)
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// The drop as the caller, for whom it is there, has it. `read`: this reading, begun before `row` was read.
    async fn render_drop(&self, caller: &AuthContext, row: &DropRow, read: ReadNumber) -> AppResult<Drop> {
        let core = &self.core;
        let viewer = caller.user_id;
        let mine = row.user_id == viewer;
        let opening = if mine { None } else { self.opening(row.id, viewer).await? };
        let (opened_at, found_coins) = (opening.map(|(at, _)| at), opening.map_or(0, |(_, coins)| coins));
        let content = if mine || opened_at.is_some() {
            let stamps = tokuly_stamp::stamp_refs(core, &[viewer], &Vec::from_iter(row.stamp_id)).await?;
            Some(DropContent {
                text: row.text.clone(),
                pictures: row.pictures(core),
                stamp: row.stamp_id.and_then(|id| stamps.get(&id).cloned()).into(),
                ..Default::default()
            })
        } else {
            None
        };
        let named: Vec<Uuid> = if mine && !row.people.is_empty() {
            let friends = graph::friend_ids(core, viewer).await?;
            row.people.iter().filter(|id| friends.contains(id)).copied().collect()
        } else {
            Vec::new()
        };
        let mut people = named.clone();
        people.push(row.user_id);
        let names = tokuly_identity::summaries(core, &people).await?;
        let wheres = core.wheres.of_subjects(viewer, DROP, &[row.id]).await?;
        Ok(Drop {
            id: row.id.to_string(),
            author: users::pick(&names, row.user_id).into(),
            r#where: wheres.get(&row.id).map(|place| place.to_proto(read)).into(),
            placed_at: ts(row.placed_at),
            ends_at: ts(row.ends_at),
            mine,
            content: content.into(),
            opened_at: opened_at.map(ts).unwrap_or_default(),
            audience: if mine { i32::from(row.audience).into() } else { Default::default() },
            circle_id: row.circle_id.filter(|_| mine).map(|id| id.to_string()).unwrap_or_default(),
            people: named.into_iter().filter_map(|id| names.get(&id).cloned()).collect(),
            gift: row.gift.to_proto(mine, found_coins, caller.allows("wallet:read")).into(),
            ..Default::default()
        })
    }

    /// Opens a drop that is there for the caller, once, if they are there. The
    /// first ones find coins in it, if there is a gift.
    async fn open(&self, caller: &AuthContext, row: &DropRow) -> AppResult<()> {
        let core = &self.core;
        let viewer = caller.user_id;
        if row.user_id == viewer || self.opened_at(row.id, viewer).await?.is_some() {
            return Ok(());
        }
        let lies = core.wheres.of_subjects(viewer, DROP, &[row.id]).await?.remove(&row.id).ok_or_else(gone)?;
        there(self.load_state(viewer).await?.as_ref(), lies.point, Utc::now())?;

        let mut tx = core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        // Two who open it at once come one after the other, and so does its end.
        let standing: Option<Gift> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT d.gift_coins, d.gift_shares, d.gift_fees, d.gift_found, d.gift_hold_id, d.gift_returned_at
             FROM geo_drops d WHERE d.id = $1 AND {STANDING} FOR UPDATE"
        )))
        .bind(row.id)
        .fetch_optional(&mut *tx)
        .await?;
        let friends = graph::friends_in(&mut tx, &[viewer]).await?.remove(&viewer).unwrap_or_default();
        let Some(gift) = standing.filter(|_| friends.contains(&row.user_id)) else { return Err(gone()) };
        // No scope's words say that a gift is taken for the person, so coins wait until they open it themselves.
        // A bot's own token takes none ([`Geo::find_gift`]).
        let for_a_person = caller.api_token.as_ref().is_some_and(|token| token.kind != ApiTokenKind::Bot);
        ensure!(
            gift.next().is_none() || !for_a_person,
            denied,
            "DROP_HAS_COINS",
            "this drop has a gift of coins in it, which the person opens themselves in Tokuly"
        );
        let nth: Option<i32> = sqlx::query_scalar(
            "INSERT INTO geo_drop_openings (drop_id, user_id, nth)
             SELECT id, $2, opened_count + 1 FROM geo_drops WHERE id = $1
             ON CONFLICT (drop_id, user_id) DO NOTHING RETURNING nth",
        )
        .bind(row.id)
        .bind(viewer)
        .fetch_optional(&mut *tx)
        .await?;
        // Their other device was first.
        let Some(nth) = nth else { return Ok(()) };
        sqlx::query("UPDATE geo_drops SET opened_count = $2 WHERE id = $1")
            .bind(row.id)
            .bind(nth)
            .execute(&mut *tx)
            .await?;
        if let Some((hold_id, share)) = gift.next() {
            self.find_gift(&mut tx, row.id, viewer, hold_id, share).await?;
        }
        let found_by = if nth == 2 { first_two(&mut tx, row.id).await? } else { Vec::new() };
        let opened = DropOpened { drop_id: row.id, owner_id: row.user_id, user_id: viewer, found_by };
        events::emit(&mut *tx, DROP_OPENED, Key::of("drop", row.id), Some(viewer), &opened).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Gives `viewer`, who just opened the drop the caller holds, their share of
    /// its gift.
    async fn find_gift(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        drop_id: Uuid,
        viewer: Uuid,
        hold_id: Uuid,
        share: Share,
    ) -> AppResult<()> {
        let key = format!("{GIFT}:{drop_id}:{viewer}");
        let found = match ledger_tx::give_held(tx, hold_id, viewer, share.coins, share.fee, GIFT, &key).await {
            Ok(receipt) => receipt.net,
            // Refused before anything was written: a bot opens the drop, and leaves the coins to people.
            Err(error) if error.reason == ledger::NOT_FOR_BOTS => return Ok(()),
            // The author's account was erased a moment ago, and the drop goes with it.
            Err(error) if error.reason == ledger::ACCOUNT_CLOSED => return Err(gone()),
            Err(error) => return Err(error),
        };
        sqlx::query("UPDATE geo_drops SET gift_found = gift_found + 1 WHERE id = $1")
            .bind(drop_id)
            .execute(&mut **tx)
            .await?;
        sqlx::query("UPDATE geo_drop_openings SET gift_coins = $3 WHERE drop_id = $1 AND user_id = $2")
            .bind(drop_id)
            .bind(viewer)
            .bind(found)
            .execute(&mut **tx)
            .await?;
        Ok(())
    }

    /// Ends a drop for `reason`: gone for everybody at once, with its pictures,
    /// and what nobody found of its gift is its author's again. Idempotent.
    async fn end_drop(&self, drop_id: Uuid, reason: &str) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        let ended: Option<Option<Uuid>> = sqlx::query_scalar(
            "UPDATE geo_drops SET ended_at = now(), end_reason = $2,
                    gift_returned_at = CASE WHEN gift_found < gift_shares THEN COALESCE(gift_returned_at, now()) END
             WHERE id = $1 AND ended_at IS NULL AND ($2 <> 'expired' OR ends_at <= now())
             RETURNING gift_hold_id",
        )
        .bind(drop_id)
        .bind(reason)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(hold_id) = ended else { return Ok(false) };
        if let Some(hold_id) = hold_id {
            let why = if reason == reason::OWNER { GIFT_WITHDRAWN } else { GIFT_RETURNED };
            ledger_tx::return_held(&mut tx, hold_id, why).await?;
        }
        assets::withdraw(&mut tx, &[drop_holder(drop_id)]).await?;
        self.forget(&mut tx, (DROP as i32, drop_id)).await?;
        tx.commit().await?;
        Ok(true)
    }

    /// Ends the drops whose time is up. (Every read asks the clock: until this
    /// ran they are only on maps that are open.)
    pub(crate) async fn expire_drops(&self) -> AppResult<u64> {
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM geo_drops WHERE ended_at IS NULL AND ends_at <= now() ORDER BY ends_at LIMIT 1000",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut turns = Turns::new("ending a drop");
        let mut ended = 0;
        for drop_id in due {
            ended += u64::from(turns.took(drop_id, self.end_drop(drop_id, reason::EXPIRED).await).unwrap_or(false));
        }
        turns.end().map(|()| ended)
    }

    /// Removes for good the ended drops whose evidence period is over, with who
    /// opened them. Returns how many went. Public so tests and operators can
    /// trigger it.
    pub async fn purge_drops(&self) -> AppResult<u64> {
        let over: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM geo_drops WHERE ended_at < now() - make_interval(days => $1::int) ORDER BY ended_at",
        )
        .bind(self.cfg.drop_evidence_days as i32)
        .fetch_all(&self.core.db)
        .await?;
        let mut turns = Turns::new("purging an ended drop");
        let mut gone = 0;
        for drop_id in over {
            gone += u64::from(turns.took(drop_id, self.purge_drop(drop_id).await).unwrap_or(false));
        }
        turns.end().map(|()| gone)
    }

    /// Removes one ended drop; false if somebody else has it.
    async fn purge_drop(&self, drop_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone = sqlx::query(
            "DELETE FROM geo_drops
             WHERE id = (SELECT id FROM geo_drops WHERE id = $1 AND ended_at IS NOT NULL FOR UPDATE SKIP LOCKED)",
        )
        .bind(drop_id)
        .execute(&mut *tx)
        .await?;
        if gone.rows_affected() == 0 {
            return Ok(false);
        }
        assets::detach_holder(&mut tx, &drop_holder(drop_id)).await?;
        outbound::subject_deleted(&mut *tx, DROP, drop_id).await?;
        tx.commit().await?;
        Ok(true)
    }

    // ── What happens elsewhere ───────────────────────────────────────────

    /// A moderator took a drop down.
    pub(crate) async fn take_down_drop(&self, drop_id: Uuid) -> AppResult<()> {
        self.end_drop(drop_id, reason::MODERATION).await.map(drop)
    }

    /// The takedown of a drop was reversed: it is there again, unless its time
    /// is up by now. Its place was put back on the same transaction. Its gift was
    /// not: those coins are its author's again, who was not asked for them anew.
    pub(crate) async fn restore_drop(&self, conn: &mut PgConnection, restored: &Restored) -> AppResult<()> {
        let back: Option<Uuid> = sqlx::query_scalar(
            "UPDATE geo_drops SET ended_at = NULL, end_reason = ''
             WHERE id = $1 AND end_reason = $2 AND ends_at > now() RETURNING user_id",
        )
        .bind(restored.subject_id)
        .bind(reason::MODERATION)
        .fetch_optional(&mut *conn)
        .await?;
        let standing: bool = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT EXISTS (SELECT 1 FROM geo_drops d WHERE d.id = $1 AND {STANDING})"
        )))
        .bind(restored.subject_id)
        .fetch_one(&mut *conn)
        .await?;
        if !standing {
            return self.forget(conn, (DROP as i32, restored.subject_id)).await;
        }
        if let Some(owner_id) = back {
            assets::show_again(&mut *conn, &[drop_holder(restored.subject_id)]).await?;
            let placed = DropPlaced { drop_id: restored.subject_id, owner_id };
            events::emit(&mut *conn, DROP_PLACED, Key::of("drop", restored.subject_id), None, &placed).await?;
        }
        Ok(())
    }

    /// A picture in a drop was deleted: it leaves the drop, and a drop that
    /// held nothing else ends.
    pub(crate) async fn drop_picture_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let empty: Vec<Option<Uuid>> = sqlx::query_scalar(
            "UPDATE geo_drops SET pictures = pictures - (array_position(picture_asset_ids, $1) - 1),
                    picture_asset_ids = array_remove(picture_asset_ids, $1)
             WHERE picture_asset_ids @> ARRAY[$1]::uuid[]
             RETURNING CASE WHEN text = '' AND stamp_id IS NULL AND cardinality(picture_asset_ids) = 0 THEN id END",
        )
        .bind(asset_id)
        .fetch_all(&self.core.db)
        .await?;
        for drop_id in empty.into_iter().flatten() {
            self.end_drop(drop_id, reason::MEDIA_DELETED).await?;
        }
        Ok(())
    }

    /// Everything of a deleted account: the drops it left, and that it opened
    /// others'. (Their places went with [`Geo::forget_all_wheres`].) What is
    /// left of a gift is forfeited like the rest of their coins, by whichever of
    /// this domain and the wallet hears of it first.
    pub(crate) async fn forget_drops(&self, tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
        let held: Vec<Uuid> = sqlx::query_scalar(
            "SELECT gift_hold_id FROM geo_drops
             WHERE user_id = $1 AND gift_hold_id IS NOT NULL AND gift_returned_at IS NULL ORDER BY gift_hold_id FOR UPDATE",
        )
        .bind(user_id)
        .fetch_all(&mut **tx)
        .await?;
        for hold_id in held {
            ledger_tx::return_held(tx, hold_id, GIFT_RETURNED).await?;
        }
        let conn: &mut PgConnection = tx;
        let drops: Vec<Uuid> = sqlx::query_scalar("DELETE FROM geo_drops WHERE user_id = $1 RETURNING id")
            .bind(user_id)
            .fetch_all(&mut *conn)
            .await?;
        assets::detach_holders(&mut *conn, &drops.iter().copied().map(drop_holder).collect::<Vec<_>>()).await?;
        outbound::subjects_deleted(&mut *conn, DROP, &drops).await?;
        sqlx::query("DELETE FROM geo_drop_openings WHERE user_id = $1").bind(user_id).execute(&mut *conn).await?;
        sqlx::query("UPDATE geo_drops SET people = array_remove(people, $1) WHERE $1 = ANY(people)")
            .bind(user_id)
            .execute(&mut *conn)
            .await?;
        Ok(())
    }
}

/// The drop that the attempt `key` of `user_id` left, if it left one.
async fn drop_of_key(db: impl PgExecutor<'_>, user_id: Uuid, key: &str) -> AppResult<Option<Uuid>> {
    if key.is_empty() {
        return Ok(None);
    }
    Ok(sqlx::query_scalar("SELECT id FROM geo_drops WHERE user_id = $1 AND client_key = $2")
        .bind(user_id)
        .bind(key)
        .fetch_optional(db)
        .await?)
}

/// The first two who opened a drop, as far as their accounts are there.
async fn first_two(conn: &mut PgConnection, drop_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT user_id FROM geo_drop_openings WHERE drop_id = $1 AND nth <= 2 ORDER BY nth")
        .bind(drop_id)
        .fetch_all(conn)
        .await?)
}

/// Drops as subjects. Without comments or reactions; on the map without an
/// entry in the activity log. What a drop holds is said to nobody here but by
/// a report, whose reporter opened it.
pub(crate) struct DropSubjects(pub Geo);

fn drop_info(row: &DropRow, title: String) -> SubjectInfo {
    SubjectInfo {
        id: row.id,
        owner_id: row.user_id,
        title,
        path: tokuly_core::pages::map_drop(row.id),
        image_url: None,
        interactions_enabled: false,
        own_replies: false,
    }
}

const TITLE: &str = "ドロップ";

/// An opening among the first two, as the map needs it.
#[derive(sqlx::FromRow)]
struct Early {
    drop_id: Uuid,
    user_id: Uuid,
    opened_at: Time,
}

#[async_trait]
impl SubjectResolver for DropSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        Ok(self.0.reached_drop(viewer, id).await?.map(|row| drop_info(&row, TITLE.into())))
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let Some(viewer) = viewer else { return Ok(Seen::new()) };
        Ok(self.0.seen_drops(viewer, ids).await?.into_iter().map(|row| (row.id, row.user_id)).collect())
    }

    async fn map_entries(&self, ids: &[Uuid], viewer: Uuid) -> AppResult<HashMap<Uuid, MapEntry>> {
        let geo = &self.0;
        let rows = geo.seen_drops(viewer, ids).await?;
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        let opened: HashSet<Uuid> = sqlx::query_scalar::<_, Uuid>(
            "SELECT drop_id FROM geo_drop_openings WHERE drop_id = ANY($1) AND user_id = $2",
        )
        .bind(&ids)
        .bind(viewer)
        .fetch_all(&geo.core.db)
        .await?
        .into_iter()
        .collect();
        let early: Vec<Early> = sqlx::query_as(
            "SELECT o.drop_id, o.user_id, o.opened_at FROM geo_drop_openings o JOIN users u ON u.id = o.user_id
             WHERE o.drop_id = ANY($1) AND o.nth <= 2 AND u.deleted_at IS NULL AND u.banned_at IS NULL ORDER BY o.nth",
        )
        .bind(&ids)
        .fetch_all(&geo.core.db)
        .await?;
        let friends: HashSet<Uuid> = graph::friend_ids(&geo.core, viewer).await?.into_iter().collect();
        Ok(rows
            .into_iter()
            .map(|row| {
                let open = row.user_id == viewer || opened.contains(&row.id);
                let two: Vec<&Early> = early.iter().filter(|opening| opening.drop_id == row.id).collect();
                // Both of them are the viewer or a friend of theirs, and the viewer is
                // the author or one of the two: they learn it of each other.
                let found = two.len() == 2
                    && two.iter().all(|opening| opening.user_id == viewer || friends.contains(&opening.user_id))
                    && (row.user_id == viewer || two.iter().any(|opening| opening.user_id == viewer));
                (row.id, drop_on_map(&row, open, if found { &two } else { &[] }))
            })
            .collect())
    }

    /// What the map's own reads take (`tokuly_core::api_access`).
    fn map_scope(&self) -> Option<&'static str> {
        Some("geo:read")
    }

    /// For who opened it (and its author), also after it ended; until the purge.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let (Ok(id), Some(viewer)) = (Uuid::parse_str(id), viewer) else { return Ok(None) };
        let Some(row) = self.0.find_drop(id).await? else { return Ok(None) };
        let had = row.user_id == viewer || self.0.opened_at(id, viewer).await?.is_some();
        let title = if row.text.is_empty() { TITLE.to_owned() } else { row.text.clone() };
        Ok(had.then(|| drop_info(&row, title)))
    }

    /// Under the lock that the purge takes.
    async fn lock_for_report(&self, conn: &mut PgConnection, id: Uuid) -> AppResult<bool> {
        let found: Option<Uuid> = sqlx::query_scalar("SELECT id FROM geo_drops WHERE id = $1 FOR UPDATE")
            .bind(id)
            .fetch_optional(conn)
            .await?;
        Ok(found.is_some())
    }
}

/// A drop on a map: sealed, `open` for the viewer, or `found` by two whom they
/// may know it of.
fn drop_on_map(row: &DropRow, open: bool, found: &[&Early]) -> MapEntry {
    let (kind, summary) = if !found.is_empty() {
        ("drop.found", Localized::new("ふたりともドロップを見つけたよ！", "Both found the drop"))
    } else if open {
        let text = Localized::same(&row.text);
        ("drop.opened", if row.text.is_empty() { Localized::new("ドロップ", "Drop") } else { text })
    } else if row.gift.next().is_some() {
        ("drop.sealed", Localized::new("コイン入りのドロップを置いたよ", "Left a drop with coins in it"))
    } else {
        ("drop.sealed", Localized::new("ドロップを置いたよ", "Left a drop"))
    };
    MapEntry {
        kind,
        summary,
        path: tokuly_core::pages::map_drop(row.id),
        image_url: None,
        with: found.iter().map(|opening| opening.user_id).collect(),
        at: found.last().map(|opening| opening.opened_at),
        data: serde_json::json!({ "ends_at": row.ends_at }),
    }
}

#[protovalidate_buffa::connect_impl]
impl DropService for Geo {
    async fn create_drop(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateDropRequest>,
    ) -> ServiceResult<CreateDropResponse> {
        handle(async {
            let caller = ctx.auth()?;
            let user_id = caller.user_id;
            let drop_id = self.place_drop(user_id, request.to_owned_message()).await?;
            let read = self.read_number().await?;
            let row = self.reached_drop(user_id, drop_id).await?.ok_or_else(gone)?;
            ok(CreateDropResponse { drop: self.render_drop(caller, &row, read).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn get_drop_gift_terms(
        &self,
        _ctx: RequestContext,
        _request: ServiceRequest<'_, GetDropGiftTermsRequest>,
    ) -> ServiceResult<GetDropGiftTermsResponse> {
        handle(async {
            let may_have = self.gift_coins();
            let (min_coins, max_coins) =
                if may_have.is_empty() { (0, 0) } else { (*may_have.start(), *may_have.end()) };
            ok(GetDropGiftTermsResponse {
                min_coins,
                max_coins,
                shares: GIFT_SHARES.to_vec(),
                platform_fee_percent: tokuly_wallet::platform_fee_percent(&self.core) as i32,
                ..Default::default()
            })
        })
        .await
    }

    async fn delete_drop(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteDropRequest>,
    ) -> ServiceResult<DeleteDropResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let drop_id = Uuid::parse_str(request.drop_id).map_err(|_| gone())?;
            let row = self.find_drop(drop_id).await?.filter(|row| row.user_id == user_id).ok_or_else(gone)?;
            self.end_drop(row.id, reason::OWNER).await?;
            ok(DeleteDropResponse::default())
        })
        .await
    }

    async fn get_drop(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetDropRequest>,
    ) -> ServiceResult<GetDropResponse> {
        handle(async {
            let caller = ctx.auth()?;
            let read = self.read_number().await?;
            let row = self.require_drop(caller.user_id, request.drop_id).await?;
            ok(GetDropResponse { drop: self.render_drop(caller, &row, read).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn open_drop(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, OpenDropRequest>,
    ) -> ServiceResult<OpenDropResponse> {
        handle(async {
            let caller = ctx.auth()?;
            let user_id = caller.user_id;
            self.core.cache.rate_limit(&format!("geo-drop-open:{user_id}"), 120, HOUR).await?;
            let read = self.read_number().await?;
            let row = self.require_drop(user_id, request.drop_id).await?;
            self.open(caller, &row).await?;
            // What is left of a gift is another number now. One that ended since was opened all the same.
            let row = self.reached_drop(user_id, row.id).await?.unwrap_or(row);
            ok(OpenDropResponse { drop: self.render_drop(caller, &row, read).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn list_drop_openings(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListDropOpeningsRequest>,
    ) -> ServiceResult<ListDropOpeningsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let row = self.require_drop(user_id, &request.drop_id).await?;
            let open = row.user_id == user_id || self.opened_at(row.id, user_id).await?.is_some();
            ensure!(open, not_found, "DROP_GONE", "this drop is not there");
            let page = Page::from_request(request.page.as_option(), MAX_OPENINGS);
            let after: Option<i32> = page.decode()?;
            let friends = graph::friend_ids(&self.core, user_id).await?;
            let mut rows: Vec<(i32, Uuid, Time)> = sqlx::query_as(
                "SELECT o.nth, o.user_id, o.opened_at FROM geo_drop_openings o JOIN users u ON u.id = o.user_id
                 WHERE o.drop_id = $1 AND o.user_id = ANY($2) AND u.deleted_at IS NULL AND u.banned_at IS NULL
                   AND ($3::int IS NULL OR o.nth < $3)
                 ORDER BY o.nth DESC LIMIT $4",
            )
            .bind(row.id)
            .bind(friends)
            .bind(after)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |(nth, ..)| *nth);
            let people: Vec<Uuid> = rows.iter().map(|(_, id, _)| *id).collect();
            let names = tokuly_identity::summaries(&self.core, &people).await?;
            let openings = rows
                .into_iter()
                .map(|(_, id, at)| DropOpening {
                    user: users::pick(&names, id).into(),
                    opened_at: ts(at),
                    ..Default::default()
                })
                .collect();
            ok(ListDropOpeningsResponse { openings, page: info.into(), ..Default::default() })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::state::Pin;

    const SPOT: Point = (35.0, 139.0);

    fn reported(meters: f64, accuracy: f64, seconds_ago: i64, now: Time) -> LiveState {
        let (lat, lng) = math::destination(SPOT.0, SPOT.1, 90.0, meters);
        let recorded_ms = now.timestamp_millis() - seconds_ago * 1000;
        LiveState {
            pin: Pin { lat, lng, accuracy, recorded_ms, sharing: true, ..Default::default() },
            ..Default::default()
        }
    }

    /// What each who opens it takes out, one after the other: the coins, and the fee among them.
    fn taken(coins: i64, shares: i32, fee_percent: u32) -> (Vec<i64>, Vec<i64>) {
        let mut gift = Gift { gift_hold_id: Some(Uuid::nil()), ..Gift::new(coins, shares, fee_percent) };
        let (mut taken, mut fees) = (Vec::new(), Vec::new());
        while let Some((_, share)) = gift.next() {
            taken.push(share.coins);
            fees.push(share.fee);
            gift.gift_found += 1;
        }
        (taken, fees)
    }

    fn found(coins: i64, shares: i32) -> Vec<i64> {
        taken(coins, shares, 30).0
    }

    #[test]
    fn a_split_gift_carries_the_fee_of_a_whole_one() {
        // Each coin that is left over goes to a share of its own, the last ones first.
        assert_eq!(taken(30, 10, 30), (vec![3; 10], vec![0, 1, 1, 1, 1, 1, 1, 1, 1, 1]));
        assert_eq!(taken(50, 10, 30).1, [1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
        assert_eq!(taken(1, 1, 30), (vec![1], vec![1]));
        // 10.2, 9.9 and 9.9 of a fee of 30: those that lose most by rounding.
        assert_eq!(taken(100, 3, 30), (vec![34, 33, 33], vec![10, 10, 10]));
        // 10.5, 10.2 and 10.2 of a fee of 31, which 30.9 is rounded up to.
        assert_eq!(taken(103, 3, 30), (vec![35, 34, 34], vec![11, 10, 10]));
        assert_eq!(taken(77, 1, 30).1, [24]);
        assert_eq!(taken(77, 5, 30), (vec![16, 16, 15, 15, 15], vec![5, 5, 4, 5, 5]));
        for coins in 1..400 {
            for shares in GIFT_SHARES.into_iter().filter(|shares| i64::from(*shares) <= coins) {
                for percent in [0, 1, 7, 30, 50, 99, 100] {
                    let (taken, fees) = taken(coins, shares, percent);
                    assert_eq!(
                        fees.iter().sum::<i64>(),
                        ledger_tx::fee_of(coins, percent),
                        "{coins} {shares} {percent}"
                    );
                    assert!(
                        taken.iter().zip(&fees).all(|(coins, fee)| (0..=*coins).contains(fee)),
                        "{taken:?} {fees:?}"
                    );
                }
            }
        }
    }

    #[test]
    fn whoever_finds_a_share_of_the_smallest_gift_finds_a_coin() {
        assert_eq!((least_gift(0), least_gift(30), least_gift(80)), (50, 50, 50), "what the form offers");
        assert_eq!((least_gift(90), least_gift(99)), (100, 1000));
        for percent in 0..100 {
            for coins in least_gift(percent)..least_gift(percent) + 20 {
                for shares in GIFT_SHARES {
                    let (taken, fees) = taken(coins, shares, percent);
                    assert!(taken.iter().zip(&fees).all(|(coins, fee)| coins > fee), "{coins} {shares} {percent}");
                }
            }
        }
    }

    #[test]
    fn a_gift_is_split_evenly_and_to_the_last_coin() {
        assert_eq!(found(500, 1), [500]);
        assert_eq!(found(100, 3), [34, 33, 33]);
        assert_eq!(found(10, 10), [1; 10]);
        for coins in 10..60 {
            for shares in GIFT_SHARES {
                let found = found(coins, shares);
                assert_eq!((found.len() as i32, found.iter().sum::<i64>()), (shares, coins));
                assert!(found[0] - found[found.len() - 1] <= 1 && found.is_sorted_by(|a, b| a >= b), "{found:?}");
            }
        }
        assert!(Gift::default().next().is_none() && Gift::default().to_proto(true, 0, true).is_none());
    }

    #[test]
    fn how_much_is_in_a_gift_is_told_to_its_author_and_what_was_found_to_who_found_it() {
        let gift = Gift {
            gift_coins: 300,
            gift_shares: 3,
            gift_fees: vec![30; 3],
            gift_found: 1,
            gift_hold_id: Some(Uuid::nil()),
            gift_returned_at: None,
        };
        let told = |gift: &Gift, mine, found, amounts| {
            gift.to_proto(mine, found, amounts).map(|gift| {
                (gift.state.as_known().unwrap(), gift.found_coins, gift.coins, gift.shares, gift.shares_found)
            })
        };
        let there = DropGiftState::DROP_GIFT_STATE_THERE;
        assert_eq!(told(&gift, false, 0, true), Some((there, 0, 0, 0, 0)), "sealed: that there is one");
        assert_eq!(told(&gift, false, 70, true), Some((there, 70, 0, 0, 0)));
        assert_eq!(told(&gift, true, 0, true), Some((there, 0, 300, 3, 1)));
        assert_eq!(told(&gift, true, 0, false), Some((there, 0, 0, 0, 0)), "a token without the wallet");
        assert_eq!(told(&gift, false, 70, false), Some((there, 0, 0, 0, 0)));
        let all = Gift { gift_found: 3, ..gift.clone() };
        assert_eq!(told(&all, false, 0, true), Some((DropGiftState::DROP_GIFT_STATE_FOUND, 0, 0, 0, 0)));
        let back = Gift { gift_returned_at: Some(now()), ..gift };
        let returned = DropGiftState::DROP_GIFT_STATE_RETURNED;
        assert_eq!(told(&back, false, 0, true), None);
        assert_eq!(told(&back, false, 70, true), Some((returned, 70, 0, 0, 0)));
        assert_eq!(told(&back, true, 0, true), Some((returned, 0, 300, 3, 1)));
    }

    #[test]
    fn being_there_is_what_the_phone_last_said() {
        let now = Utc::now();
        let refused = |state: Option<LiveState>| there(state.as_ref(), SPOT, now).err().map(|e| e.reason.into_owned());
        let here = Some("DROP_NOT_HERE".to_owned());
        let stale = Some("DROP_POSITION_STALE".to_owned());
        assert_eq!(refused(None), stale);
        assert_eq!(refused(Some(reported(99.0, 5.0, 119, now))), None);
        assert_eq!(refused(Some(reported(101.0, 5.0, 0, now))), here);
        assert_eq!(refused(Some(reported(180.0, 200.0, 0, now))), None, "within a poor fix");
        assert_eq!(refused(Some(reported(251.0, 2000.0, 0, now))), here, "no fix is that poor");
        assert_eq!(refused(Some(reported(0.0, 5.0, 121, now))), stale);
        assert_eq!(refused(Some(reported(500.0, 5.0, 121, now))), stale, "an old position says nothing about here");
        let mocked = Some("LOCATION_MOCKED".to_owned());
        for meters in [0.0, 500.0] {
            assert_eq!(refused(Some(LiveState { mocked: true, ..reported(meters, 5.0, 0, now) })), mocked);
        }
        let mut off = reported(0.0, 5.0, 0, now);
        off.pin.sharing = false;
        assert_eq!(refused(Some(off)), stale);
    }
}
