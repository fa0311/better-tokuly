//! What study rooms say in the list of who is together right now
//! ([`tokuly_core::together`]).
use std::collections::HashSet;

use tokuly_core::{
    prelude::*,
    time::from_ts,
    together::{Kind, Together, TogetherSource},
};
use tokuly_social::graph;

use super::{by_ids, path};
use crate::{School, study::sessions::ENDED};

#[async_trait::async_trait]
impl TogetherSource for School {
    fn scope(&self) -> &'static str {
        "school:read"
    }

    /// Rooms that `user_id` may enter and finds today: those they opened or are
    /// invited to, whoever is inside; and with a friend inside those of a friend
    /// (`ListStudyRooms`), or one a friend who shows their studying is in
    /// (`ListStudyingFriends`). Who is inside is what the room itself says. A
    /// friend who hides their studying in a public room of somebody else's leads
    /// nobody there.
    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>> {
        let at = self.now();
        let friends = graph::friend_ids(&self.core, user_id).await?;
        let found: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT room_id FROM school_study_sessions
             WHERE user_id = ANY($1) AND state <> {ENDED} AND room_id IS NOT NULL
             UNION SELECT id FROM school_rooms WHERE host_id = $2 AND closed_at IS NULL
             UNION SELECT i.room_id FROM school_room_invites i JOIN school_rooms r ON r.id = i.room_id
             WHERE i.user_id = $2 AND i.withdrawn_at IS NULL AND r.closed_at IS NULL"
        )))
        .bind(&friends)
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        if found.is_empty() {
            return Ok(Vec::new());
        }
        let shown: HashSet<Uuid> =
            self.visible_sessions(&friends, at).await?.into_iter().filter_map(|session| session.room_id).collect();
        let mut rooms = Vec::new();
        for room in by_ids(&self.core, &found).await?.into_values() {
            if self.can_enter(&room, user_id).await? {
                rooms.push(room);
            }
        }
        let mut places = Vec::new();
        for (room, seen) in rooms.iter().zip(self.room_protos(&rooms, user_id, at, None).await?) {
            let theirs = seen.joined || seen.invited || room.host_id == user_id || friends.contains(&room.host_id);
            if !theirs && !shown.contains(&room.id) {
                continue;
            }
            let mut people = Vec::new();
            for member in &seen.members {
                let id = parse_id(&member.user.id)?;
                if id != user_id {
                    people.push((id, from_ts(&member.joined_at)));
                }
            }
            places.push(Together {
                kind: Kind::Study,
                id: room.id,
                title: room.title.clone(),
                emoji: String::new(),
                group: room.group_id,
                path: path(room.id),
                people,
                count: seen.member_count,
                joined: seen.joined,
            });
        }
        Ok(places)
    }
}
