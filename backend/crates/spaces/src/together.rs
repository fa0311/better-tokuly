//! Who is together right now: what rooms, those of groups
//! too, say of themselves, and
//! the list of every domain's places ([`tokuly_core::together`]).
use std::{
    cmp::Reverse,
    collections::{HashMap, HashSet},
};

use tokuly_core::{
    prelude::*,
    together::{Kind, Together, TogetherSource},
};
use tokuly_proto::spaces as pb;
use tokuly_social::graph;

use crate::{
    Spaces,
    model::{group_room_path, space_path},
};

fn kind_of(kind: Kind) -> pb::TogetherKind {
    match kind {
        Kind::Room => pb::TogetherKind::TOGETHER_KIND_ROOM,
        Kind::Hangout => pb::TogetherKind::TOGETHER_KIND_HANGOUT,
        Kind::Study => pb::TogetherKind::TOGETHER_KIND_STUDY,
        Kind::Party => pb::TogetherKind::TOGETHER_KIND_PARTY,
        Kind::Call => pb::TogetherKind::TOGETHER_KIND_CALL,
    }
}

impl Spaces {
    /// Every place somebody `viewer` knows is in right now and `viewer` may
    /// enter, and the study rooms and parties `viewer` started or was asked into,
    /// with the most friends first and then the one somebody came to last; those
    /// with nobody else inside end the list. Friends lead in each. Its domain decides whether a place is
    /// listed and who is named in it; `allowed` says which scopes the caller has.
    /// The group a place is of is told to whoever is in it: an invitation reaches
    /// others too, and says nothing of the group.
    pub(crate) async fn list_together(
        &self,
        viewer: Uuid,
        allowed: impl Fn(&str) -> bool,
    ) -> AppResult<Vec<pb::TogetherPlace>> {
        let core = &self.core;
        let mut places = core.together.of(viewer, &allowed).await?;
        if places.iter().any(|place| place.group.is_some()) {
            let groups: HashSet<Uuid> = if allowed("chat:read") {
                tokuly_chat::groups_of(core, viewer).await?.into_iter().map(|group| group.conversation_id).collect()
            } else {
                HashSet::new()
            };
            for place in &mut places {
                place.group = place.group.filter(|group| groups.contains(group));
            }
        }
        let friends: HashSet<Uuid> = graph::friend_ids(core, viewer).await?.into_iter().collect();
        for place in &mut places {
            place.people.retain(|(id, _)| *id != viewer);
            place.people.sort_by_key(|(id, since)| (!friends.contains(id), *since, *id));
        }
        places.sort_by_key(|place| {
            let known = place.people.iter().filter(|(id, _)| friends.contains(id)).count();
            (Reverse(known), Reverse(place.people.iter().map(|(_, since)| *since).max()), place.id)
        });
        let ids: Vec<Uuid> = places.iter().flat_map(|place| place.people.iter().map(|(id, _)| *id)).collect();
        let people = tokuly_identity::summaries(core, &ids).await?;
        Ok(places
            .into_iter()
            .map(|place| pb::TogetherPlace {
                kind: kind_of(place.kind).into(),
                id: place.id.to_string(),
                title: place.title,
                emoji: place.emoji,
                group_id: place.group.map(|group| group.to_string()).unwrap_or_default(),
                path: place.path.into(),
                people: place
                    .people
                    .into_iter()
                    .map(|(id, since)| pb::TogetherPerson {
                        user: tokuly_identity::users::pick(&people, id).into(),
                        friend: friends.contains(&id),
                        since: ts(since),
                        ..Default::default()
                    })
                    .collect(),
                count: place.count,
                joined: place.joined,
                ..Default::default()
            })
            .collect())
    }

    /// Voice rooms of `viewer`'s groups with somebody else inside. Everybody in a
    /// group sees who that is, whatever they share elsewhere.
    async fn group_rooms_with_people(&self, viewer: Uuid) -> AppResult<Vec<Together>> {
        let core = &self.core;
        let groups: Vec<Uuid> =
            tokuly_chat::groups_of(core, viewer).await?.into_iter().map(|group| group.conversation_id).collect();
        let inside: Vec<(Uuid, i32, Uuid, Time)> = sqlx::query_as(
            "SELECT g.id, g.inside_count, pr.user_id, pr.joined_at FROM group_room_presence pr
             JOIN group_rooms g ON g.id = pr.group_id
             WHERE pr.group_id = ANY($1)
             ORDER BY g.id, pr.joined_at",
        )
        .bind(&groups)
        .fetch_all(&core.db)
        .await?;
        let mut open: Vec<Uuid> = inside.iter().map(|(group_id, ..)| *group_id).collect();
        open.dedup();
        let names = tokuly_chat::group_names(core, &open).await?;
        let mut places: Vec<Together> = Vec::new();
        for (id, count, person, since) in inside {
            let Some(group) = names.get(&id) else { continue };
            if places.last().is_none_or(|place| place.id != id) {
                let (title, emoji) = (group.name.clone(), group.emoji.clone());
                let (path, people) = (group_room_path(id), Vec::new());
                places.push(Together {
                    kind: Kind::Hangout,
                    id,
                    title,
                    emoji,
                    group: Some(id),
                    path,
                    people,
                    count,
                    joined: false,
                });
            }
            let place = places.last_mut().expect("pushed above");
            if person == viewer {
                place.joined = true;
            } else {
                place.people.push((person, since));
            }
        }
        places.retain(|place| !place.people.is_empty());
        Ok(places)
    }

    /// Live rooms `viewer` may enter with friends inside, as far as those show
    /// it (`rooms_with_friends`).
    async fn rooms_as_places(&self, viewer: Uuid) -> AppResult<Vec<Together>> {
        let (rooms, mut friends) = self.rooms_with_friends(viewer).await?;
        if rooms.is_empty() {
            return Ok(Vec::new());
        }
        let ids: Vec<Uuid> = rooms.iter().map(|room| room.id).collect();
        let inside: HashMap<Uuid, i64> = sqlx::query_as(
            "SELECT space_id, count(*) FROM space_participants
             WHERE space_id = ANY($1) AND user_id = $2 AND left_at IS NULL GROUP BY space_id",
        )
        .bind(&ids)
        .bind(viewer)
        .fetch_all(&self.core.db)
        .await?
        .into_iter()
        .collect();
        Ok(rooms
            .into_iter()
            .map(|room| Together {
                kind: Kind::Room,
                id: room.id,
                path: space_path(room.id),
                people: friends
                    .remove(&room.id)
                    .unwrap_or_default()
                    .into_iter()
                    .map(|(friend, _, since)| (friend, since))
                    .collect(),
                count: room.listener_count,
                joined: inside.contains_key(&room.id),
                title: room.title,
                emoji: String::new(),
                group: None,
            })
            .collect())
    }
}

#[async_trait::async_trait]
impl TogetherSource for Spaces {
    fn scope(&self) -> &'static str {
        "spaces:read"
    }

    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>> {
        self.rooms_as_places(user_id).await
    }
}

/// The voice rooms of groups, a source of their own: a token is told of a
/// group's by what lets it read the group.
pub(crate) struct GroupRooms(pub(crate) Spaces);

#[async_trait::async_trait]
impl TogetherSource for GroupRooms {
    fn scope(&self) -> &'static str {
        "chat:read"
    }

    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>> {
        self.0.group_rooms_with_people(user_id).await
    }
}
