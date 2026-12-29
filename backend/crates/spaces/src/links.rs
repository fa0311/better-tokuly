//! Links that invite to a room (`tokuly_invites`): what each lets a link do.
//!
//! A link is its creator's invitation, so it lets in whom they could invite by name (their friends, minus a block with
//! whoever runs the place) and whom the place lets in anyway. Everybody else is told what they are told without a link:
//! a room that is not for them is not found. The links of a group, with its voice room, are the chat domain's.
//!
//! What takes the right to invite away ends the links made with it, in the same transaction ([`end_links_of`]).
use std::{collections::HashSet, sync::Arc};

use async_trait::async_trait;
use tokuly_core::prelude::*;
use tokuly_invites::{Invites, Link, Right, Room, RoomKind, Rooms, Seen, links};
use tokuly_social::graph;

use crate::{
    Spaces,
    model::{SpaceRow, audience, role},
    participants::space_full,
    rooms::{Tx, space_ended, space_not_found},
};

pub(crate) const fn space_room(space_id: Uuid) -> Room {
    Room::new(RoomKind::Space, space_id)
}

/// Ends the links `user_id` made to `room`: they may not invite to it any more.
pub(crate) async fn end_links_of(tx: &mut Tx<'_>, room: Room, user_id: Uuid) -> AppResult<()> {
    links::end_of(&mut **tx, room, &[user_id]).await
}

impl Spaces {
    /// Lets links lead to rooms.
    pub fn open_to_links(&self, invites: &Invites) {
        invites.lead_to(RoomKind::Space, Arc::new(SpaceLinks(self.clone())));
    }
}

struct SpaceLinks(Spaces);

impl SpaceLinks {
    async fn is_moderator_of(&self, space: &SpaceRow, makers: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        // A co-host who is out for a moment is one when they return: their word stands.
        let mut moderators: HashSet<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM space_participants WHERE space_id = $1 AND user_id = ANY($2) AND role >= $3",
        )
        .bind(space.id)
        .bind(makers)
        .bind(role::COHOST)
        .fetch_all(&self.0.core.db)
        .await?
        .into_iter()
        .collect();
        moderators.insert(space.host_id);
        Ok(moderators)
    }
}

#[async_trait]
impl Rooms for SpaceLinks {
    async fn right(&self, user_id: Uuid, space_id: Uuid) -> AppResult<Right> {
        let space = self.0.space_to_invite_to(user_id, space_id).await?;
        Ok(if self.0.is_moderator(&space, user_id).await? { Right::All } else { Right::Own })
    }

    async fn may_invite(&self, space_id: Uuid, makers: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let Some(space) = self.0.find_space(space_id).await?.filter(|space| !space.is_over()) else {
            return Ok(Vec::new());
        };
        // Whoever may walk into a public room may invite to it; their link does not stop when they step out.
        let (kept_out, moderators) = if space.audience == audience::PUBLIC {
            let mut kept_out: HashSet<Uuid> =
                graph::blocked_ids_either(&self.0.core, space.host_id).await?.into_iter().collect();
            kept_out.extend(
                sqlx::query_scalar::<_, Uuid>(
                    "SELECT user_id FROM space_bans WHERE space_id = $1 AND user_id = ANY($2)",
                )
                .bind(space_id)
                .bind(makers)
                .fetch_all(&self.0.core.db)
                .await?,
            );
            (kept_out, None)
        } else {
            (HashSet::new(), Some(self.is_moderator_of(&space, makers).await?))
        };
        let stands = |maker: &Uuid| {
            !kept_out.contains(maker) && moderators.as_ref().is_none_or(|moderators| moderators.contains(maker))
        };
        Ok(makers.iter().copied().filter(stands).collect())
    }

    async fn seen(&self, link: &Link, viewer: Option<Uuid>) -> AppResult<Seen> {
        let space = self.0.find_space(link.room_id).await?.ok_or_else(links::invalid)?;
        let access = self.0.access(viewer, &space).await?;
        let inside = access.host || access.inside;
        match viewer {
            None if !access.may_see() => return Ok(Seen::default()),
            Some(viewer)
                if !access.may_see()
                    && (access.blocked
                        || access.banned
                        || !graph::are_friends(&self.0.core, link.created_by, viewer).await?) =>
            {
                return Err(space_not_found());
            }
            _ => {}
        }
        if !inside && space.is_live() && space.listener_count >= self.0.cfg.max_listeners {
            return Err(space_full());
        }
        let people = space.listener_count + space.speaker_count;
        Ok(Seen { title: space.title, people, inside })
    }

    /// They may enter from now on; entering is the room's page's, which connects the sound.
    async fn admit(&self, link: &Link, user_id: Uuid) -> AppResult<()> {
        let spaces = &self.0;
        let space = spaces.find_space(link.room_id).await?.ok_or_else(links::invalid)?;
        let needs_invitation = !spaces.access(Some(user_id), &space).await?.may_see();
        let mut tx = spaces.core.db.begin().await?;
        let locked = crate::rooms::lock_space(&mut tx, space.id).await?;
        if locked.is_over() {
            return Err(space_ended());
        }
        if needs_invitation && spaces.store_invitations(&mut tx, &locked, link.created_by, &[user_id]).await?.is_empty()
        {
            // Banned since the page was shown.
            return Err(space_not_found());
        }
        if !links::take(&mut tx, link.id, user_id).await? {
            return Err(links::invalid());
        }
        tx.commit().await?;
        Ok(())
    }
}
