//! Who was given a stream's key through the API, and its replacement when
//! their access ends.
//!
//! The stream key is a credential of its own: whoever has it broadcasts as
//! the streamer, whatever became of the token it was read with. So the stream
//! remembers which credentials were given its present key
//! (`live_stream_key_holders`), and once one of them would no longer be let in
//! with [`BROADCAST`] the key is replaced, which also sends away whoever
//! publishes with it. Whether one would is asked of the verifier
//! (`core.api_tokens`), never concluded from an event: an event only says when
//! to ask. What ends without one (a token that expires, an application whose
//! owner is suspended) is found by the job `live.stream_keys`, every minute,
//! and so is a key that was read at the very moment the access ended.
use tokuly_core::{auth::AuthContext, jobs::Turns, prelude::*};

use crate::{
    Live, access,
    streams::{self, StreamRow, Tx},
};

/// The scope that gives the stream key.
pub const BROADCAST: &str = "live:broadcast";

async fn remember(tx: &mut Tx<'_>, auth: &AuthContext, stream_id: Uuid) -> AppResult<()> {
    let Some(token) = &auth.api_token else { return Ok(()) };
    sqlx::query("INSERT INTO live_stream_key_holders (stream_id, access_id) VALUES ($1, $2) ON CONFLICT DO NOTHING")
        .bind(stream_id)
        .bind(token.id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Locks a stream whose key is asked for.
async fn lock_open(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<StreamRow> {
    let stream = streams::lock(tx, stream_id).await?.ok_or_else(streams::not_found)?;
    ensure!(!stream.is_ended(), precondition, "STREAM_ENDED", "the stream is over");
    Ok(stream)
}

impl Live {
    /// The stream with its present key, for the caller to be told: a
    /// credential is on record before it knows the key.
    pub(crate) async fn give_key(&self, auth: &AuthContext, stream_id: Uuid) -> AppResult<StreamRow> {
        let mut tx = self.core.db.begin().await?;
        let stream = lock_open(&mut tx, stream_id).await?;
        remember(&mut tx, auth, stream_id).await?;
        tx.commit().await?;
        Ok(stream)
    }

    /// Replaces the key of a stream at the wish of the caller, who is told
    /// the new one. Whoever publishes with the old key is sent away.
    pub(crate) async fn replace_key(&self, auth: &AuthContext, stream_id: Uuid) -> AppResult<StreamRow> {
        let mut tx = self.core.db.begin().await?;
        lock_open(&mut tx, stream_id).await?;
        let stream = streams::renew_key(&self.core, &mut tx, stream_id).await?;
        remember(&mut tx, auth, stream_id).await?;
        tx.commit().await?;
        self.kick_quietly(&stream).await;
        Ok(stream)
    }

    /// Replaces the keys that were given to a credential whose access ended,
    /// on the streams of `owner` or on everybody's. Says how many.
    pub async fn replace_lapsed_keys(&self, owner: Option<Uuid>) -> AppResult<usize> {
        let held: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT h.stream_id, h.access_id FROM live_stream_key_holders h JOIN live_streams s ON s.id = h.stream_id
             WHERE s.status <> $1 AND s.deleted_at IS NULL AND ($2::uuid IS NULL OR s.owner_id = $2)
             ORDER BY h.stream_id",
        )
        .bind(access::ENDED)
        .bind(owner)
        .fetch_all(&self.core.db)
        .await?;
        if held.is_empty() {
            return Ok(0);
        }
        let mut asked: Vec<Uuid> = held.iter().map(|(_, access)| *access).collect();
        asked.sort_unstable();
        asked.dedup();
        let standing = self.core.api_tokens.standing(&asked, BROADCAST).await?;
        let lapsed: Vec<Uuid> = asked.into_iter().filter(|access| !standing.contains(access)).collect();
        let mut streams: Vec<Uuid> =
            held.into_iter().filter(|(_, access)| lapsed.contains(access)).map(|(stream, _)| stream).collect();
        streams.dedup();
        let mut turns = Turns::new("replacing a stream key whose holder lost access");
        let mut replaced = 0;
        for stream_id in streams {
            let went = self.replace_key_known_to(stream_id, &lapsed).await;
            replaced += usize::from(turns.took(stream_id, went) == Some(true));
        }
        turns.end()?;
        Ok(replaced)
    }

    /// Replaces the key of a stream if one of `lapsed` still knows it: another
    /// run, or the streamer, may have replaced it since it was looked up.
    async fn replace_key_known_to(&self, stream_id: Uuid, lapsed: &[Uuid]) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let Some(stream) = streams::lock(&mut tx, stream_id).await?.filter(|stream| !stream.is_ended()) else {
            return Ok(false);
        };
        let known: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM live_stream_key_holders WHERE stream_id = $1 AND access_id = ANY($2))",
        )
        .bind(stream_id)
        .bind(lapsed)
        .fetch_one(&mut *tx)
        .await?;
        if !known {
            return Ok(false);
        }
        streams::renew_key(&self.core, &mut tx, stream.id).await?;
        tx.commit().await?;
        self.kick_quietly(&stream).await;
        Ok(true)
    }
}
