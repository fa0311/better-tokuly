//! What ends when an adult's account turns out to be a minor's.
//!
//! An unknown adult neither follows a minor nor asks them for a friendship
//! ([`reach`]). Where they did both while the account counted as an adult's,
//! it is undone as if the limits had been there from the start, by what an
//! owner does every day: the follow ends like a follower somebody removed, a
//! waiting request like one somebody declined (which goes on looking like it
//! waits). Nobody is told, and nothing of it says why. Friends, friends of
//! friends and other minors stay, and so does who met them in person.
use tokuly_core::prelude::*;
use tokuly_proto::social::FriendSource;

use crate::{
    Social,
    reach::{self, Action},
};

/// People asked about at a time.
const BATCH: i64 = 500;

/// How a friendship asked for in person came about ([`crate::requests::RequestVia`]).
const IN_PERSON: [i32; 4] = [
    FriendSource::FRIEND_SOURCE_QR as i32,
    FriendSource::FRIEND_SOURCE_INVITE_LINK as i32,
    FriendSource::FRIEND_SOURCE_NEARBY as i32,
    FriendSource::FRIEND_SOURCE_BUMP as i32,
];

impl Social {
    /// Ends the follows and declines the waiting requests to `user_id` that
    /// the reach policy's table refuses today. Whoever is an adult again by
    /// now loses nothing. Safe to repeat.
    pub async fn end_what_unknown_adults_began(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let mut after = Uuid::nil();
        loop {
            let followers: Vec<Uuid> = sqlx::query_scalar(
                "SELECT follower_id FROM follows WHERE followee_id = $1 AND follower_id > $2
                 ORDER BY follower_id LIMIT $3",
            )
            .bind(user_id)
            .bind(after)
            .bind(BATCH)
            .fetch_all(&core.db)
            .await?;
            let Some(last) = followers.last() else { break };
            after = *last;
            for follower in reach::denied_among(core, &followers, user_id, Action::Follow).await? {
                self.drop_follower(user_id, follower).await?;
            }
        }
        let asking: Vec<Uuid> = sqlx::query_scalar(
            "SELECT follower_id FROM follow_requests WHERE followee_id = $1 AND declined_at IS NULL",
        )
        .bind(user_id)
        .fetch_all(&core.db)
        .await?;
        let denied: Vec<Uuid> =
            reach::denied_among(core, &asking, user_id, Action::Follow).await?.into_iter().collect();
        sqlx::query(
            "UPDATE follow_requests SET declined_at = now()
             WHERE followee_id = $1 AND follower_id = ANY($2) AND declined_at IS NULL",
        )
        .bind(user_id)
        .bind(&denied)
        .execute(&core.db)
        .await?;
        let asking: Vec<Uuid> = sqlx::query_scalar(
            "SELECT from_user_id FROM friend_requests
             WHERE to_user_id = $1 AND declined_at IS NULL AND source <> ALL($2)",
        )
        .bind(user_id)
        .bind(IN_PERSON.as_slice())
        .fetch_all(&core.db)
        .await?;
        let denied: Vec<Uuid> =
            reach::denied_among(core, &asking, user_id, Action::FriendRequest).await?.into_iter().collect();
        sqlx::query(
            "UPDATE friend_requests SET declined_at = now()
             WHERE to_user_id = $1 AND from_user_id = ANY($2) AND declined_at IS NULL AND source <> ALL($3)",
        )
        .bind(user_id)
        .bind(&denied)
        .bind(IN_PERSON.as_slice())
        .execute(&core.db)
        .await?;
        Ok(())
    }
}
