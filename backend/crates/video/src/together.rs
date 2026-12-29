//! What watch parties say in the list of who is together right now
//! ([`tokuly_core::together`]).
use std::collections::HashMap;

use tokuly_core::{
    prelude::*,
    together::{Kind, Together, TogetherSource},
};

use crate::{
    Video,
    access::Viewer,
    party::{self, MemberRow, PartyRow, party_columns},
    videos,
};

#[derive(sqlx::FromRow)]
struct Found {
    #[sqlx(flatten)]
    party: PartyRow,
    /// The person started it, or was invited to it.
    theirs: bool,
}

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
        let core = &self.core;
        let found: Vec<Found> = sqlx::query_as(concat!(
            "SELECT ",
            party_columns!(),
            ", p.created_by = $1 OR EXISTS (SELECT 1 FROM watch_party_invites i
                                            WHERE i.party_id = p.id AND i.user_id = $1) AS theirs
             FROM watch_parties p WHERE p.ended_at IS NULL
               AND p.id IN (SELECT party_id FROM watch_party_members WHERE user_id = $1
                            UNION SELECT party_id FROM watch_party_invites WHERE user_id = $1
                            UNION SELECT id FROM watch_parties WHERE created_by = $1 AND ended_at IS NULL)
               AND NOT EXISTS (SELECT 1 FROM watch_party_bans b WHERE b.party_id = p.id AND b.user_id = $1)"
        ))
        .bind(user_id)
        .fetch_all(&core.db)
        .await?;
        if found.is_empty() {
            return Ok(Vec::new());
        }
        let viewer = Viewer::load(core, Some(user_id)).await?;
        let ids: Vec<Uuid> = found.iter().map(|Found { party, .. }| party.id).collect();
        let mut seats: HashMap<Uuid, Vec<MemberRow>> = HashMap::new();
        for seat in party::members_of(core, &ids).await? {
            seats.entry(seat.party_id).or_default().push(seat);
        }
        let videos =
            videos::find_many(core, &found.iter().map(|Found { party, .. }| party.video_id).collect::<Vec<_>>())
                .await?;
        let mut places = Vec::new();
        for Found { party, theirs } in found {
            let seats = seats.remove(&party.id).unwrap_or_default();
            let joined = seats.iter().any(|seat| seat.user_id == Some(user_id));
            let people: Vec<(Uuid, Time)> = seats
                .iter()
                .filter(|seat| joined || seat.is_host())
                .filter_map(|seat| Some((seat.user_id?, seat.joined_at)))
                .filter(|(id, _)| *id != user_id)
                .collect();
            let video = match videos.get(&party.video_id) {
                Some(video) if viewer.can_watch_now(core, &video.facts()).await? => Some(video),
                _ => None,
            };
            // Whoever is not in it yet has to be able to come in: a host hidden from
            // them hosts no party for them, and they have to be allowed the video.
            if !joined && (people.iter().any(|(host, _)| viewer.hides(*host)) || video.is_none()) {
                continue;
            }
            if people.is_empty() && !theirs {
                continue;
            }
            places.push(Together {
                kind: Kind::Party,
                id: party.id,
                title: video.map(|video| video.title.clone()).unwrap_or_default(),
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
