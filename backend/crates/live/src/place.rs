//! Whom a media session is for, and how many people a stream's sessions are.
//!
//! One person may read a stream more than once: on two devices, or because
//! their player opened the stream again and the session before has not ended
//! yet. They are one viewer all the same, so what is counted is not sessions
//! but the places they fill ([`people`]):
//!
//! - somebody signed in has one place, on however many devices: their URLs
//!   carry a token that names them;
//! - a player nobody is signed in on has one of its own. It keeps it when it
//!   opens the stream again, because it sends the same secret each time
//!   (`player=<secret>`, a random string it makes for itself): the session
//!   before stops counting the moment the new one begins. Whoever does not
//!   know the secret cannot name the place, and nothing gives it away: only a
//!   keyed hash of it is stored, or written into an address;
//! - a player that sends no secret (VLC, OBS) fills one place per session.
use std::{
    collections::{HashMap, HashSet},
    fmt,
};

use tokuly_core::prelude::*;

/// What stands for a part of a place that is not known.
const NOBODY: &str = "-";

/// Whom a media session is for.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub(crate) struct Place {
    /// Who is signed in.
    pub viewer: Option<Uuid>,
    /// The player, by the hash of its secret.
    pub player: Option<String>,
}

impl Place {
    /// The place of `viewer` on the player that presents `secret`. A secret
    /// that somebody could guess is none.
    pub fn of(core: &Core, viewer: Option<Uuid>, secret: Option<&str>) -> Self {
        let player = secret.filter(|secret| is_secret(secret)).map(|secret| {
            let mac = core.keys.mac("live/player", secret.as_bytes());
            hex::encode(&mac[..12])
        });
        Self { viewer, player }
    }
}

/// Whether `text` can be the secret of a player: as long as a random UUID
/// without its dashes, or longer, and of letters, digits, `-` and `_`.
fn is_secret(text: &str) -> bool {
    (32..=64).contains(&text.len()) && text.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_'))
}

/// `<viewer>.<player>`, with `-` for whichever is not known.
impl fmt::Display for Place {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match &self.viewer {
            Some(viewer) => write!(f, "{}", viewer.simple())?,
            None => f.write_str(NOBODY)?,
        }
        write!(f, ".{}", self.player.as_deref().unwrap_or(NOBODY))
    }
}

impl From<&str> for Place {
    fn from(text: &str) -> Self {
        let (viewer, player) = text.split_once('.').unwrap_or((text, NOBODY));
        Self { viewer: viewer.parse().ok(), player: (player != NOBODY).then(|| player.to_owned()) }
    }
}

/// How many people `places` are, one for each session, without `streamer`.
///
/// A player somebody signed in on, or out on, while it played is theirs for
/// as long as a session of either kind is left.
pub(crate) fn people(places: &[Place], streamer: Uuid) -> i64 {
    let signed_in: HashMap<&str, Uuid> =
        places.iter().filter_map(|place| Some((place.player.as_deref()?, place.viewer?))).collect();
    let mut viewers = HashSet::new();
    let mut players = HashSet::new();
    let mut unnamed = 0;
    for place in places {
        let player = place.player.as_deref();
        let viewer = place.viewer.or_else(|| player.and_then(|player| signed_in.get(player).copied()));
        match (viewer, player) {
            (Some(viewer), _) => {
                viewers.insert(viewer);
            }
            (None, Some(player)) => {
                players.insert(player);
            }
            (None, None) => unnamed += 1,
        }
    }
    viewers.remove(&streamer);
    (viewers.len() + players.len() + unnamed) as i64
}

#[cfg(test)]
mod tests {
    use super::*;

    fn place(viewer: Option<Uuid>, player: Option<&str>) -> Place {
        Place { viewer, player: player.map(str::to_owned) }
    }

    #[test]
    fn people_are_counted_not_sessions() {
        let (streamer, alice, bob) = (Uuid::now_v7(), Uuid::now_v7(), Uuid::now_v7());
        let count = |places: &[Place]| people(places, streamer);
        assert_eq!(count(&[]), 0);
        // Two devices of one account, and somebody else.
        let phone = place(Some(alice), Some("phone"));
        assert_eq!(count(&[phone.clone(), place(Some(alice), Some("desk")), place(Some(bob), None)]), 2);
        // A player that opened the stream again, and another.
        let guest = place(None, Some("a"));
        assert_eq!(count(&[guest.clone(), guest.clone(), place(None, Some("b"))]), 2);
        // Players that say nothing about themselves are one each.
        assert_eq!(count(&[Place::default(), Place::default()]), 2);
        // Signed in on a player that was playing already.
        assert_eq!(count(&[place(None, Some("phone")), phone]), 1);
        // The streamer is nobody.
        assert_eq!(count(&[place(Some(streamer), Some("s")), place(None, Some("s")), guest]), 1);
    }

    #[test]
    fn a_place_is_read_as_it_is_written() {
        let viewer = Uuid::now_v7();
        for one in
            [place(Some(viewer), Some("ab12")), place(Some(viewer), None), place(None, Some("ab12")), Place::default()]
        {
            assert_eq!(Place::from(one.to_string().as_str()), one);
        }
        // As sessions were remembered before players had a name.
        assert_eq!(Place::from(viewer.to_string().as_str()), place(Some(viewer), None));
        assert_eq!(Place::from("-"), Place::default());
    }

    #[test]
    fn what_could_be_guessed_is_no_secret() {
        assert!(is_secret(&Uuid::new_v4().to_string()) && is_secret(&Uuid::new_v4().simple().to_string()));
        for text in ["", "1", "player", &"a".repeat(65), "0193b7a2-0000-7000-8000-00000000000.", "a b"] {
            assert!(!is_secret(text), "{text}");
        }
    }
}
