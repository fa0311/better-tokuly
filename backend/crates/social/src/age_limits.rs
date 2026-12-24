//! What ends between two people when the age of one of them turns out to be
//! another than the account said (`identity.user.reach_narrowed`).
//!
//! An unknown adult does not start contact with a minor ([`reach`]). What one
//! of the two began while an account counted as something it is not is undone
//! as if the right age had been there, in both directions: an adult's account
//! turns out to be a minor's (what others began with it), or a minor's an
//! adult's (what it began with others). [`stands`] is the one answer to which
//! beginnings stay, and [`retain_ended`] asks it for the domains that store
//! them: follows and requests here, message requests in chat, questions in ask.
//!
//! | Begun by an adult with a minor, today | Friends, friends of friends | Everybody else |
//! |---|---|---|
//! | [`Begun::Follow`]: a follow, or a follow request that waits | stays | ends |
//! | [`Begun::FriendRequest`] that waits, one after nearby discovery or a bump included | stays | ends |
//! | [`Begun::FriendRequestByInvite`] that waits (the minor's QR code or invite link) | stays | stays |
//! | [`Begun::MessageRequest`] that waits | stays | ends |
//! | [`Begun::Question`] without an answer, or a response to a prompt that was not published | stays | ends |
//!
//! Nearby discovery and bumps bring strangers of one age group together only
//! ([`Action::Nearby`]), so an adult and a minor who met that way did so by the
//! wrong age. A code is handed out by its owner, to whomever they like.
//!
//! Everything a minor began, and everything between two adults or two minors,
//! stays; so do friendships, conversations somebody accepted and answers,
//! which nobody asks about here. An account that has no age, or whose age a
//! moderator has yet to decide, counts as the stricter of the two on either side.
//!
//! What ends does so by what an owner does every day: a follow like a follower
//! somebody removed, a request like one somebody declined (which goes on
//! looking like it waits). Nobody is told, and nothing of it says why.
//!
//! The ages, and who is whose friend, are read when the work is done, never
//! taken from the event: late or repeated it can end what may not stand by
//! then, and it never brings anything back.
use tokuly_core::prelude::*;
use tokuly_identity::{age::AgeBand, maintenance::BegunBy};
use tokuly_proto::social::FriendSource;

use crate::{
    Social,
    reach::{self, Action, Pairs, Relationship, Verdict},
};

/// Beginnings asked about at a time.
const BATCH: i64 = 500;

/// The stored source of a request whose sender held the code of the one they
/// asked. A client's word alone is never stored as one of these
/// ([`Social::proven_source`]).
const BY_INVITE: [i32; 2] = [FriendSource::FRIEND_SOURCE_QR as i32, FriendSource::FRIEND_SOURCE_INVITE_LINK as i32];

/// Something one person begins with another, and a server stores.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Begun {
    Follow,
    FriendRequest,
    FriendRequestByInvite,
    MessageRequest,
    Question,
}

impl Begun {
    pub const ALL: [Begun; 5] =
        [Self::Follow, Self::FriendRequest, Self::FriendRequestByInvite, Self::MessageRequest, Self::Question];

    /// What the reach policy calls beginning it.
    const fn action(self) -> Action {
        match self {
            Self::Follow => Action::Follow,
            Self::FriendRequest | Self::FriendRequestByInvite => Action::FriendRequest,
            Self::MessageRequest => Action::DirectMessage,
            Self::Question => Action::AskQuestion,
        }
    }
}

/// Whether what somebody of band `from` began with somebody of band `to`, who
/// are `rel` to each other, may stand: where the policy's table would let it be
/// begun today. The settings of `to` are not asked: they are about what
/// comes, and end nothing that is there.
pub const fn stands(begun: Begun, rel: Relationship, from: AgeBand, to: AgeBand) -> bool {
    !matches!(reach::verdict(begun.action(), rel, from, to), Verdict::Deny)
}

/// One stored beginning.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Link {
    pub begun: Begun,
    pub from: Uuid,
    pub to: Uuid,
}

/// Leaves in `rows` those whose [`Link`] may not stand ([`stands`]), by the
/// ages and the friendships of this moment. The caller ends them.
pub async fn retain_ended<R>(core: &Core, rows: &mut Vec<R>, link: impl Fn(&R) -> Link) -> AppResult<()> {
    if rows.is_empty() {
        return Ok(());
    }
    let (from, to): (Vec<Uuid>, Vec<Uuid>) = rows.iter().map(&link).map(|link| (link.from, link.to)).unzip();
    let pairs = Pairs::load(core, &from, &to).await?;
    rows.retain(|row| {
        let Link { begun, from, to } = link(row);
        let (rel, from, to) = pairs.of(from, to, begun == Begun::FriendRequestByInvite);
        !stands(begun, rel, from, to)
    });
    Ok(())
}

impl Social {
    /// Ends the follows, and declines the waiting requests, that `begun_by`
    /// began and that may not stand any more. Safe to repeat.
    pub async fn end_what_may_not_stand(&self, account_id: Uuid, begun_by: BegunBy) -> AppResult<()> {
        self.end_follows(account_id, begun_by).await?;
        let db = &self.core.db;

        let mut asking: Vec<(Uuid, Uuid, Uuid)> = sqlx::query_as(match begun_by {
            BegunBy::Others => {
                "SELECT id, follower_id, followee_id FROM follow_requests WHERE followee_id = $1 AND declined_at IS NULL"
            }
            BegunBy::Account => {
                "SELECT id, follower_id, followee_id FROM follow_requests WHERE follower_id = $1 AND declined_at IS NULL"
            }
        })
        .bind(account_id)
        .fetch_all(db)
        .await?;
        retain_ended(&self.core, &mut asking, |(_, from, to)| Link { begun: Begun::Follow, from: *from, to: *to })
            .await?;
        sqlx::query("UPDATE follow_requests SET declined_at = now() WHERE id = ANY($1) AND declined_at IS NULL")
            .bind(asking.into_iter().map(|(id, ..)| id).collect::<Vec<_>>())
            .execute(db)
            .await?;

        let mut asking: Vec<(Uuid, Uuid, Uuid, i32)> = sqlx::query_as(match begun_by {
            BegunBy::Others => {
                "SELECT id, from_user_id, to_user_id, source::int FROM friend_requests
                 WHERE to_user_id = $1 AND declined_at IS NULL"
            }
            BegunBy::Account => {
                "SELECT id, from_user_id, to_user_id, source::int FROM friend_requests
                 WHERE from_user_id = $1 AND declined_at IS NULL"
            }
        })
        .bind(account_id)
        .fetch_all(db)
        .await?;
        retain_ended(&self.core, &mut asking, |(_, from, to, source)| {
            let begun = if BY_INVITE.contains(source) { Begun::FriendRequestByInvite } else { Begun::FriendRequest };
            Link { begun, from: *from, to: *to }
        })
        .await?;
        // (It may have come again by the code since it was read.)
        sqlx::query(
            "UPDATE friend_requests SET declined_at = now()
             WHERE id = ANY($1) AND declined_at IS NULL AND source <> ALL($2)",
        )
        .bind(asking.into_iter().map(|(id, ..)| id).collect::<Vec<_>>())
        .bind(BY_INVITE.as_slice())
        .execute(db)
        .await?;
        Ok(())
    }

    async fn end_follows(&self, account_id: Uuid, begun_by: BegunBy) -> AppResult<()> {
        let mut after = Uuid::nil();
        loop {
            let mut follows: Vec<(Uuid, Uuid)> = sqlx::query_as(match begun_by {
                BegunBy::Others => {
                    "SELECT follower_id, followee_id FROM follows WHERE followee_id = $1 AND follower_id > $2
                     ORDER BY follower_id LIMIT $3"
                }
                BegunBy::Account => {
                    "SELECT follower_id, followee_id FROM follows WHERE follower_id = $1 AND followee_id > $2
                     ORDER BY followee_id LIMIT $3"
                }
            })
            .bind(account_id)
            .bind(after)
            .bind(BATCH)
            .fetch_all(&self.core.db)
            .await?;
            let Some((follower, followee)) = follows.last() else { return Ok(()) };
            after = match begun_by {
                BegunBy::Others => *follower,
                BegunBy::Account => *followee,
            };
            retain_ended(&self.core, &mut follows, |(from, to)| Link { begun: Begun::Follow, from: *from, to: *to })
                .await?;
            for (follower, followee) in follows {
                self.drop_follower(followee, follower).await?;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The table of the module, held against every pair of ages.
    #[test]
    fn only_what_an_unknown_adult_began_with_a_minor_ends() {
        for begun in Begun::ALL {
            for rel in Relationship::ALL.into_iter().filter(|rel| *rel != Relationship::Myself) {
                for from in AgeBand::ALL {
                    for to in AgeBand::ALL {
                        let known = matches!(rel, Relationship::Friend | Relationship::FriendOfFriend);
                        let in_person = begun == Begun::FriendRequestByInvite;
                        if in_person && rel != Relationship::MetInPerson && rel != Relationship::Friend {
                            continue; // `retain_ended` never asks that.
                        }
                        if !in_person && rel == Relationship::MetInPerson {
                            continue;
                        }
                        let adult_with_minor = !from.is_known_minor() && to.is_minor();
                        assert_eq!(
                            stands(begun, rel, from, to),
                            !adult_with_minor || known || in_person,
                            "{begun:?} {rel:?} {from:?} -> {to:?}"
                        );
                    }
                }
            }
        }
    }
}
