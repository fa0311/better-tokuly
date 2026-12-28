//! Links that invite to a hangout or a room (`tokuly_invites`): what each lets a link do.
//!
//! A link is its creator's invitation, so it lets in whom they could invite by name (their friends, minus a block with
//! whoever runs the place) and whom the place lets in anyway. Everybody else is told what they are told without a link:
//! a hangout or a room that is not for them is not found.
//!
//! What takes the right to invite away ends the links made with it, in the same transaction ([`end_links_of`]).
use std::{collections::HashSet, sync::Arc};

use async_trait::async_trait;
use tokuly_core::prelude::*;
use tokuly_invites::{Invites, Link, Right, Room, RoomKind, Rooms, Seen, links};
use tokuly_social::graph;

use crate::{
    Spaces,
    hangouts::{hangout_full, hangout_not_found},
    model::{HANGOUT, HangoutRow, SpaceRow, audience, member, role},
    participants::space_full,
    rooms::{Tx, space_ended, space_not_found},
};

pub(crate) const fn hangout_room(hangout_id: Uuid) -> Room {
    Room::new(RoomKind::Hangout, hangout_id)
}

pub(crate) const fn space_room(space_id: Uuid) -> Room {
    Room::new(RoomKind::Space, space_id)
}

/// Ends the links `user_id` made to `room`: they may not invite to it any more.
pub(crate) async fn end_links_of(tx: &mut Tx<'_>, room: Room, user_id: Uuid) -> AppResult<()> {
    links::end_of(&mut **tx, room, &[user_id]).await
}

/// Ends the links of everybody but the owner of a hangout: its members may not invite any more.
pub(crate) async fn end_members_links(tx: &mut Tx<'_>, hangout: &HangoutRow) -> AppResult<()> {
    let room = hangout_room(hangout.id);
    let mut members = links::makers(&mut **tx, room).await?;
    members.retain(|maker| *maker != hangout.owner_id);
    links::end_of(&mut **tx, room, &members).await
}

impl Spaces {
    /// Lets links lead to hangouts and rooms.
    pub fn open_to_links(&self, invites: &Invites) {
        invites.lead_to(RoomKind::Hangout, Arc::new(HangoutLinks(self.clone())));
        invites.lead_to(RoomKind::Space, Arc::new(SpaceLinks(self.clone())));
    }

    async fn open_hangout(&self, hangout_id: Uuid) -> AppResult<Option<HangoutRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {HANGOUT} FROM hangouts h WHERE h.id = $1 AND h.deleted_at IS NULL"
        )))
        .bind(hangout_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// Whether `inviter` could invite `user_id` by name to what `owner` runs: a friend of theirs, in no block with the owner.
    async fn could_invite(&self, inviter: Uuid, owner: Uuid, user_id: Uuid) -> AppResult<bool> {
        Ok(graph::are_friends(&self.core, inviter, user_id).await?
            && !graph::is_blocked_either(&self.core, owner, user_id).await?)
    }
}

/// Where somebody stands towards a hangout.
#[derive(Debug, Clone, Copy, Default, sqlx::FromRow)]
struct Standing {
    state: i16,
    removed: bool,
}

struct HangoutLinks(Spaces);

impl HangoutLinks {
    async fn standing(&self, hangout_id: Uuid, user_id: Uuid) -> AppResult<Option<Standing>> {
        Ok(sqlx::query_as(
            "SELECT state, removed_at IS NOT NULL AS removed FROM hangout_members WHERE hangout_id = $1 AND user_id = $2",
        )
        .bind(hangout_id)
        .bind(user_id)
        .fetch_optional(&self.0.core.db)
        .await?)
    }
}

#[async_trait]
impl Rooms for HangoutLinks {
    async fn right(&self, user_id: Uuid, hangout_id: Uuid) -> AppResult<Right> {
        let (hangout, me) = self.0.my_hangout(user_id, hangout_id).await?;
        self.0.ensure_may_invite(user_id, &hangout, &me)?;
        Ok(if hangout.owner_id == user_id { Right::All } else { Right::Own })
    }

    async fn may_invite(&self, hangout_id: Uuid, makers: &[Uuid]) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar(
            "SELECT m.user_id FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id
             WHERE h.id = $1 AND h.deleted_at IS NULL AND m.user_id = ANY($2) AND m.state = $3
               AND (h.owner_id = m.user_id OR h.members_can_invite)",
        )
        .bind(hangout_id)
        .bind(makers)
        .bind(member::MEMBER)
        .fetch_all(&self.0.core.db)
        .await?)
    }

    async fn seen(&self, link: &Link, viewer: Option<Uuid>) -> AppResult<Seen> {
        let hangout = self.0.open_hangout(link.room_id).await?.ok_or_else(links::invalid)?;
        let Some(viewer) = viewer else { return Ok(Seen::default()) };
        let standing = self.standing(hangout.id, viewer).await?.unwrap_or_default();
        let inside = standing.state == member::MEMBER;
        if !inside {
            // Whoever was asked by name may accept, by a link as well.
            let asked = standing.state == member::INVITED;
            if standing.removed || !(asked || self.0.could_invite(link.created_by, hangout.owner_id, viewer).await?) {
                return Err(hangout_not_found());
            }
            if i64::from(hangout.member_count) >= self.0.cfg.max_hangout_members {
                return Err(hangout_full());
            }
        }
        Ok(Seen { title: hangout.name, emoji: hangout.emoji, people: hangout.member_count, inside })
    }

    async fn admit(&self, link: &Link, user_id: Uuid) -> AppResult<()> {
        self.0.join_hangout_by_link(link, user_id).await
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
        Ok(Seen { title: space.title, emoji: String::new(), people, inside })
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
