//! Secrets of this domain that were told to an API credential, and their
//! replacement when its access ends.
//!
//! A stream key and the token of an overlay are credentials of their own:
//! whoever has the key broadcasts as the streamer, and whoever has a widget's
//! address sees it, whatever became of the token it was read with. So a stream
//! and a widget remember which credentials were told the present secret
//! (`live_stream_key_holders`, `live_overlay_token_holders`), and once one of
//! them would no longer be let in with the scope that gives it ([`BROADCAST`],
//! [`MANAGE`]) the secret is replaced, which also sends away whoever uses it.
//! Whether one would is asked of the verifier (`core.api_tokens`), never
//! concluded from an event: an event only says when to ask. What ends without
//! one (a token that expires, an application whose owner is suspended) is
//! found by the jobs `live.stream_keys` and `live.overlay_tokens`, every
//! minute, and so is a secret that was read at the very moment the access ended.
use tokuly_core::{auth::AuthContext, jobs::Turns, prelude::*};
use tokuly_proto::live::Overlay;

use crate::{
    Live, access, overlays,
    streams::{self, StreamRow, Tx},
};

/// The scope that gives the stream key.
pub const BROADCAST: &str = "live:broadcast";
/// The scope that gives the overlays' tokens.
pub const MANAGE: &str = "live:manage";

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
    /// Replaces what was told to a credential whose access ended: of the
    /// person or bot it acted as, or of everybody.
    pub async fn replace_lapsed(&self, owner: Option<Uuid>) -> AppResult<()> {
        // One that fails does not keep the other waiting.
        let (keys, overlays) = (self.replace_lapsed_keys(owner).await, self.replace_lapsed_overlays(owner).await);
        keys?;
        overlays?;
        Ok(())
    }

    /// Of `held`, pairs of a thing and a credential that knows its secret,
    /// ordered by the thing: the things known to one that `scope` no longer
    /// lets in, and those credentials.
    async fn lapsed(&self, held: Vec<(Uuid, Uuid)>, scope: &str) -> AppResult<(Vec<Uuid>, Vec<Uuid>)> {
        if held.is_empty() {
            return Ok(Default::default());
        }
        let mut asked: Vec<Uuid> = held.iter().map(|(_, access)| *access).collect();
        asked.sort_unstable();
        asked.dedup();
        let standing = self.core.api_tokens.standing(&asked, scope).await?;
        asked.retain(|access| !standing.contains(access));
        let mut things: Vec<Uuid> =
            held.into_iter().filter(|(_, access)| asked.contains(access)).map(|(thing, _)| thing).collect();
        things.dedup();
        Ok((things, asked))
    }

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
        let (streams, lapsed) = self.lapsed(held, BROADCAST).await?;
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
    /// Widgets with their present tokens, for the caller to be told, in the
    /// order of `ids`; one deleted meanwhile is left out. Every answer with a
    /// widget's token is made here: a credential is on record before it knows one.
    pub(crate) async fn give_overlays(&self, auth: &AuthContext, ids: &[Uuid]) -> AppResult<Vec<Overlay>> {
        let mut tx = self.core.db.begin().await?;
        // Held: no other token takes the place of these before the record is made.
        let mut rows = overlays::lock_all(&mut tx, ids).await?;
        if let Some(token) = &auth.api_token {
            let told: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
            sqlx::query(
                "INSERT INTO live_overlay_token_holders (overlay_id, access_id)
                 SELECT id, $2 FROM unnest($1::uuid[]) AS id ORDER BY id ON CONFLICT DO NOTHING",
            )
            .bind(&told)
            .bind(token.id)
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        rows.sort_by_key(|row| ids.iter().position(|id| *id == row.id));
        rows.iter().map(|row| row.to_proto(&self.core, true)).collect()
    }

    /// [`Self::give_overlays`] of one widget.
    pub(crate) async fn give_overlay(&self, auth: &AuthContext, id: Uuid) -> AppResult<Overlay> {
        self.give_overlays(auth, &[id]).await?.pop().ok_or_else(overlays::not_found)
    }

    /// Replaces the tokens of widgets that were told to a credential whose
    /// access ended, on the channels of `owner` or on everybody's. Says how many.
    pub async fn replace_lapsed_overlays(&self, owner: Option<Uuid>) -> AppResult<usize> {
        let held: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT h.overlay_id, h.access_id FROM live_overlay_token_holders h
             JOIN live_overlays o ON o.id = h.overlay_id
             WHERE $1::uuid IS NULL OR o.owner_id = $1 ORDER BY h.overlay_id",
        )
        .bind(owner)
        .fetch_all(&self.core.db)
        .await?;
        let (overlays, lapsed) = self.lapsed(held, MANAGE).await?;
        let mut turns = Turns::new("replacing the token of an overlay whose holder lost access");
        let mut replaced = 0;
        for id in overlays {
            let went = self.renew_overlay_token(id, Some(&lapsed)).await;
            replaced += usize::from(turns.took(id, went) == Some(true));
        }
        turns.end()?;
        Ok(replaced)
    }
}
