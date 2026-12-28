//! Links that invite to a study room (`tokuly_invites`). A link is the host's
//! invitation: it lets in the host's friends, as inviting them by name does,
//! and whoever the room is open to anyway. To everybody else the room is not
//! found, as without a link.
use std::sync::Arc;

use async_trait::async_trait;
use tokuly_core::prelude::*;
use tokuly_invites::{Invites, Link, Right, Room, RoomKind, Rooms, Seen, links};

use super::{RoomRow, find, lifecycle::store_invites, lock, not_found};
use crate::{School, study::sessions::ENDED};

pub(super) const fn link_room(room_id: Uuid) -> Room {
    Room::new(RoomKind::StudyRoom, room_id)
}

fn full() -> AppError {
    AppError::precondition("ROOM_FULL", "the room is full")
}

impl School {
    /// Lets links lead to study rooms.
    pub fn open_to_links(&self, invites: &Invites) {
        invites.lead_to(RoomKind::StudyRoom, Arc::new(StudyRoomLinks(self.clone())));
    }

    async fn is_inside(&self, room: &RoomRow, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT EXISTS (SELECT 1 FROM school_study_sessions WHERE room_id = $1 AND user_id = $2 AND state <> {ENDED})"
        )))
        .bind(room.id)
        .bind(user_id)
        .fetch_one(&self.core.db)
        .await?)
    }
}

struct StudyRoomLinks(School);

#[async_trait]
impl Rooms for StudyRoomLinks {
    async fn right(&self, user_id: Uuid, room_id: Uuid) -> AppResult<Right> {
        self.0.room_to_invite_to(room_id, user_id).await?;
        Ok(Right::All)
    }

    async fn may_invite(&self, room_id: Uuid, makers: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let room = find(&self.0.core, room_id).await?.filter(RoomRow::is_open);
        Ok(room.map(|room| room.host_id).filter(|host| makers.contains(host)).into_iter().collect())
    }

    async fn seen(&self, link: &Link, viewer: Option<Uuid>) -> AppResult<Seen> {
        let room = find(&self.0.core, link.room_id).await?.filter(RoomRow::is_open).ok_or_else(links::invalid)?;
        // Without an account no study room is shown to anybody, a public one neither.
        let Some(viewer) = viewer else { return Ok(Seen::default()) };
        if !self.0.may_come_when_invited(&room, viewer).await? {
            return Err(not_found());
        }
        let inside = room.host_id == viewer || self.0.is_inside(&room, viewer).await?;
        if !inside && room.member_count >= room.member_cap {
            return Err(full());
        }
        Ok(Seen { title: room.title, emoji: String::new(), people: room.member_count, inside })
    }

    /// They may enter from now on; entering starts their session, which is the room's page's.
    async fn admit(&self, link: &Link, user_id: Uuid) -> AppResult<()> {
        let room = find(&self.0.core, link.room_id).await?.ok_or_else(links::invalid)?;
        let needs_invitation = !self.0.may_see(&room, user_id).await?;
        let mut tx = self.0.core.db.begin().await?;
        let room = lock(&mut tx, room.id).await?.filter(RoomRow::is_open).ok_or_else(links::invalid)?;
        // Removals are made under this lock: whom the host removed since the page was shown stays out.
        let banned: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM school_room_bans WHERE room_id = $1 AND user_id = $2)")
                .bind(room.id)
                .bind(user_id)
                .fetch_one(&mut *tx)
                .await?;
        if banned {
            return Err(not_found());
        }
        if needs_invitation {
            store_invites(&mut tx, &room, &[user_id]).await?;
        }
        if !links::take(&mut tx, link.id, user_id).await? {
            return Err(links::invalid());
        }
        tx.commit().await?;
        Ok(())
    }
}
