//! What watch parties say in the list of who is together right now
//! ([`tokuly_core::together`]).
use tokuly_core::{
    prelude::*,
    together::{Kind, Together, TogetherSource},
};

use crate::{
    Video,
    party::{self, Known},
};

#[async_trait::async_trait]
impl TogetherSource for Video {
    fn scope(&self) -> &'static str {
        "video:read"
    }

    /// Parties `user_id` is in, with everybody in them, and those they started and
    /// left or somebody in one invited them to: of these they are told the host, as
    /// the page of the invitation does ([`WatchPartyService::preview_party`]). A
    /// party nobody told them of is not listed, whoever is in it: its link is what
    /// lets people in. Alone in one, they find it when it is theirs or they were
    /// invited.
    ///
    /// [`WatchPartyService::preview_party`]: tokuly_proto::video::WatchPartyService::preview_party
    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>> {
        let mut places = Vec::new();
        for Known { party, theirs, joined, seats, video } in party::known_to(&self.core, user_id, None).await? {
            let people: Vec<(Uuid, Time)> = seats
                .iter()
                .filter(|seat| joined || seat.is_host())
                .filter_map(|seat| Some((seat.user_id?, seat.joined_at)))
                .filter(|(id, _)| *id != user_id)
                .collect();
            if people.is_empty() && !theirs {
                continue;
            }
            places.push(Together {
                kind: Kind::Party,
                id: party.id,
                title: video.map(|video| video.title).unwrap_or_default(),
                emoji: String::new(),
                group: party.group_id,
                path: party.path(),
                people,
                count: seats.len() as i32,
                joined,
            });
        }
        Ok(places)
    }
}
