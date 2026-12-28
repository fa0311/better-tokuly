//! What a person's own assistant may be told from the map: Tokuly Bot
//! answering 「れんって今どこ？」 or 「保存したカフェどこだっけ？」 in their direct
//! conversation with it, once they let it (chat's `BotTool.BOT_TOOL_MAP`).
//! The chat domain reaches this through `crates/server/src/bot_lookups.rs`.
//!
//! Nothing here decides who sees what. Friends come from the function behind
//! the map ([`Geo::friend_pins`]), already through ghost mode and each
//! friend's privacy settings: a blurred friend is a blurred area here too, a
//! frozen one is where the asker's own map has them, and looks as stale.
//! Places come from the queries behind the place lists and the search.
//!
//! **No coordinates are handed out**, the asker's own neither: an area, the
//! name of a place and a rounded distance answer the question, and the text
//! goes to an AI service. Battery, status, weather and trips are left out for
//! the same reason.
use chrono::{DateTime, Utc};
use tokuly_core::{prelude::*, saves::Shelf, time::from_ts};
use tokuly_proto::geo::{Activity, GhostMode, PlaceLabel};

use crate::{
    Geo,
    math::{self, Point},
    places::{LABEL_CUSTOM, PlaceRow},
    visibility::is_live,
};

/// The most friends, places of each kind and results of a search to tell an assistant at once. The
/// caller's to apply, once it knows who lets an AI service see what is theirs.
pub const ASSISTANT_FRIENDS: usize = 50;
pub const ASSISTANT_PLACES: usize = 30;
pub const ASSISTANT_RESULTS: usize = 10;
/// How many results [`Geo::place_search_for_assistant`] reads: enough to fill an answer when many
/// of the places are of people who do not.
pub const ASSISTANT_RESULTS_READ: usize = 50;

/// A friend as the asker's map shows them.
#[derive(Debug, Clone, PartialEq)]
pub struct AssistantFriend {
    pub user_id: Uuid,
    /// The area's name in the asker's language.
    pub area: String,
    /// Home, work or school, when the friend shares it.
    pub badge: PlaceLabel,
    /// The place they are at, when the asker may know it, and who named it.
    pub place: Option<(String, Uuid)>,
    pub activity: Activity,
    pub sleeping: bool,
    /// The friend shows the asker an approximate position only.
    pub approximate: bool,
    /// They stopped sharing: this is where they were.
    pub sharing_paused: bool,
    /// From the asker's own position, rounded; unset while that is not known.
    pub distance_meters: Option<i64>,
    pub recorded_at: Option<DateTime<Utc>>,
    /// Since when they have been in this spot.
    pub there_since: Option<DateTime<Utc>>,
}

/// A place the asker may see.
#[derive(Debug, Clone, PartialEq)]
pub struct AssistantPlace {
    /// The place on Tokuly's map; unset for one from the map itself.
    pub id: Option<Uuid>,
    /// Who wrote it; unset for one from the map itself (the geocoder).
    pub owner: Option<Uuid>,
    pub name: String,
    pub badge: PlaceLabel,
    pub category: String,
    /// Never that of the asker's home, work or school.
    pub address: String,
    pub distance_meters: Option<i64>,
}

/// Saved places read for one question.
const SAVED_READ: i64 = 500;

/// The asker's own places and those they saved.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct AssistantPlaces {
    pub own: Vec<AssistantPlace>,
    pub saved: Vec<AssistantPlace>,
}

/// A distance as it is told: to 100 m, from 10 km on (and for an
/// approximate position always) to the kilometre.
fn told(meters: f64, approximate: bool) -> i64 {
    let step = if approximate || meters >= 10_000.0 { 1000.0 } else { 100.0 };
    ((meters / step).round() * step) as i64
}

impl Geo {
    /// The asker's friends on the map, all of them, the freshest pins first.
    pub async fn friends_for_assistant(&self, asker: Uuid) -> AppResult<Vec<AssistantFriend>> {
        let here = self.assistant_position(asker).await?;
        let ja = self.speaks_japanese(asker).await?;
        let mut friends: Vec<AssistantFriend> = self
            .friend_pins(asker)
            .await?
            .into_iter()
            .filter_map(|(pin, place_owner)| {
                let approximate = pin.precision == GhostMode::GHOST_MODE_BLURRED;
                let distance = here
                    .zip(pin.position.as_option())
                    .map(|(here, there)| told(math::distance(here, (there.lat, there.lng)), approximate));
                Some(AssistantFriend {
                    user_id: pin.user_id.parse().ok()?,
                    area: if ja { pin.locality.ja.clone() } else { pin.locality.en.clone() },
                    badge: pin.place_label.as_known().unwrap_or_default(),
                    place: place_owner.map(|owner| (pin.place_name.clone(), owner)),
                    activity: pin.activity.as_known().unwrap_or_default(),
                    sleeping: pin.sleeping,
                    approximate,
                    sharing_paused: pin.sharing_paused,
                    distance_meters: distance,
                    recorded_at: pin.recorded_at.as_option().map(from_ts),
                    there_since: pin.stationary_since.as_option().map(from_ts),
                })
            })
            .collect();
        friends.sort_by_key(|friend| std::cmp::Reverse(friend.recorded_at));
        Ok(friends)
    }

    /// The asker's own places and the ones they saved, the latest [`SAVED_READ`] of those.
    pub async fn places_for_assistant(&self, asker: Uuid) -> AppResult<AssistantPlaces> {
        let here = self.assistant_position(asker).await?;
        let own = self.own_places(asker).await?;
        let (saved, _) = self.kept_places(asker, Shelf::Saved, &Page { limit: SAVED_READ, cursor: None }).await?;
        Ok(AssistantPlaces {
            own: own.iter().map(|row| place_of(row, here)).collect(),
            saved: saved.iter().map(|row| place_of(row, here)).collect(),
        })
    }

    /// What the search on the map finds for `query`, near the asker when
    /// their position is known: at most [`ASSISTANT_RESULTS_READ`].
    pub async fn place_search_for_assistant(&self, asker: Uuid, query: &str) -> AppResult<Vec<AssistantPlace>> {
        let here = self.assistant_position(asker).await?;
        let ja = self.speaks_japanese(asker).await?;
        let found = self.find_places(asker, query, here, ASSISTANT_RESULTS_READ, ja).await?;
        let mut places: Vec<AssistantPlace> = found.known.iter().map(|row| place_of(row, here)).collect();
        places.extend(found.elsewhere.into_iter().map(|hit| AssistantPlace {
            id: None,
            owner: None,
            name: hit.name,
            badge: PlaceLabel::PLACE_LABEL_UNSPECIFIED,
            category: String::new(),
            address: hit.address,
            distance_meters: here.map(|here| told(math::distance(here, hit.position), false)),
        }));
        Ok(places)
    }

    /// Where the asker is right now, for distances only: it is not handed out.
    async fn assistant_position(&self, asker: Uuid) -> AppResult<Option<Point>> {
        let state = self.load_state(asker).await?.filter(|state| state.located());
        Ok(state.filter(|state| is_live(&state.pin, Utc::now())).map(|state| state.pin.position()))
    }
}

fn place_of(row: &PlaceRow, here: Option<Point>) -> AssistantPlace {
    let personal = i32::from(row.label) != LABEL_CUSTOM;
    AssistantPlace {
        id: Some(row.id),
        owner: Some(row.owner_id),
        name: row.name.clone(),
        badge: buffa::EnumValue::<PlaceLabel>::from(i32::from(row.label)).as_known().unwrap_or_default(),
        category: row.category.clone(),
        address: if personal { String::new() } else { row.address.clone() },
        distance_meters: here.map(|here| told(math::distance(here, row.center()), false)),
    }
}

#[cfg(test)]
mod tests {
    use super::told;

    #[test]
    fn a_distance_is_told_no_finer_than_it_is_known() {
        assert_eq!((told(149.0, false), told(1_260.0, false), told(12_400.0, false)), (100, 1_300, 12_000));
        assert_eq!((told(320.0, true), told(1_260.0, true)), (0, 1_000), "an approximate pin: to the kilometre");
    }
}
