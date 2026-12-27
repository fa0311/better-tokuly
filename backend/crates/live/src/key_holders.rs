//! Who was given a stream's key through the API, and its replacement when
//! their access ends.
//!
//! The stream key is a credential of its own: whoever has it broadcasts as
//! the streamer, whatever became of the token it was read with. So the stream
//! remembers which credentials were given its present key
//! (`live_stream_key_holders`), and once one of them would no longer be let in
//! with [`BROADCAST`] the key is replaced, which also sends away whoever
//! publishes with it. Whether one would, and whether the person ended it
//! themselves, is asked of the verifier (`core.api_tokens`), never concluded
//! from an event: an event only says when to ask. What ends without one (a
//! token that expires, an application whose owner is suspended) is found by
//! the job `live.stream_keys`, every minute, and so is a key that was read at
//! the very moment the access ended.
//!
//! The person's own encoder has the same key. So while a stream is on air, a
//! key is replaced under it only when the person ended the access themselves;
//! otherwise it stays until that stream ends, and opens nothing from then on.
//! Until then the credential could publish in the person's place if their
//! encoder drops. Either way they are told, once per credential.
use std::collections::{BTreeMap, HashMap};

use tokuly_core::{
    api_tokens::Ended,
    auth::AuthContext,
    jobs::Turns,
    outbound::{self, Localized, NotificationRequest},
    pages::PagePath,
    prelude::*,
};

use crate::{
    Live, access,
    streams::{self, StreamRow, Tx},
};

/// The scope that gives the stream key.
pub const BROADCAST: &str = "live:broadcast";

async fn remember(tx: &mut Tx<'_>, auth: &AuthContext, stream_id: Uuid) -> AppResult<()> {
    let Some(token) = &auth.api_token else { return Ok(()) };
    // One that is let in again after the person was told: the next end is news.
    sqlx::query(
        "INSERT INTO live_stream_key_holders (stream_id, access_id, name, app_id) VALUES ($1, $2, $3, $4)
         ON CONFLICT (stream_id, access_id) DO UPDATE SET name = EXCLUDED.name, told_at = NULL",
    )
    .bind(stream_id)
    .bind(token.id)
    .bind(&token.name)
    .bind(token.app_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// The stream's key is no longer the one its holders were given, or opens nothing.
pub(crate) async fn forget(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM live_stream_key_holders WHERE stream_id = $1").bind(stream_id).execute(&mut **tx).await?;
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

    /// Ends what credentials without access know: the keys they were given, on
    /// the streams of `owner` or on everybody's. Says how many were replaced.
    pub async fn settle_keys(&self, owner: Option<Uuid>) -> AppResult<usize> {
        let held: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT DISTINCT s.owner_id, h.access_id
             FROM live_stream_key_holders h JOIN live_streams s ON s.id = h.stream_id
             WHERE s.status <> $1 AND s.deleted_at IS NULL AND ($2::uuid IS NULL OR s.owner_id = $2)
             ORDER BY s.owner_id",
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
        let ended = self.core.api_tokens.ended(&asked, BROADCAST).await?;
        let mut owners: Vec<Uuid> =
            held.into_iter().filter(|(_, access)| ended.contains_key(access)).map(|(owner, _)| owner).collect();
        owners.dedup();
        let mut turns = Turns::new("replacing the stream keys of someone whose application or token lost access");
        let mut replaced = 0;
        for owner in owners {
            replaced += turns.took(owner, self.settle_keys_of(owner, &ended).await).unwrap_or(0);
        }
        turns.end()?;
        Ok(replaced)
    }

    /// [`Self::settle_keys`] for one person, in one transaction: they are told
    /// once per credential, whatever number of streams it knew the key of.
    /// Who still knows a key is read under the stream's lock: another run, or
    /// the streamer, may have replaced it since.
    async fn settle_keys_of(&self, owner: Uuid, ended: &HashMap<Uuid, Ended>) -> AppResult<usize> {
        let ids: Vec<Uuid> = ended.keys().copied().collect();
        let mut tx = self.core.db.begin().await?;
        let streams: Vec<Uuid> = sqlx::query_scalar(
            "SELECT s.id FROM live_streams s
             WHERE s.owner_id = $1 AND s.status <> $2 AND s.deleted_at IS NULL
               AND EXISTS (SELECT 1 FROM live_stream_key_holders h WHERE h.stream_id = s.id AND h.access_id = ANY($3))
             ORDER BY s.id",
        )
        .bind(owner)
        .bind(access::ENDED)
        .bind(&ids)
        .fetch_all(&mut *tx)
        .await?;
        let mut replaced = Vec::new();
        let mut news: BTreeMap<Uuid, News> = BTreeMap::new();
        for stream_id in streams {
            let Some(stream) = streams::lock(&mut tx, stream_id).await?.filter(|stream| !stream.is_ended()) else {
                continue;
            };
            let holders: Vec<Holder> = sqlx::query_as(
                "SELECT access_id, name, app_id, told_at IS NOT NULL AS told FROM live_stream_key_holders
                 WHERE stream_id = $1 AND access_id = ANY($2) ORDER BY access_id",
            )
            .bind(stream_id)
            .bind(&ids)
            .fetch_all(&mut *tx)
            .await?;
            if holders.is_empty() {
                continue;
            }
            let by_them = |holder: &Holder| ended.get(&holder.access_id) == Some(&Ended::ByThem);
            // On air, the person's own encoder has this key too: it is not
            // sent away for something they did not do.
            let waits = stream.is_live() && !holders.iter().any(by_them);
            if waits {
                sqlx::query(
                    "UPDATE live_stream_key_holders SET told_at = now()
                     WHERE stream_id = $1 AND access_id = ANY($2) AND told_at IS NULL",
                )
                .bind(stream_id)
                .bind(&ids)
                .execute(&mut *tx)
                .await?;
            } else {
                streams::renew_key(&self.core, &mut tx, stream_id).await?;
            }
            for holder in holders {
                // Told that it waits, and then they ended it themselves: the
                // notification says from then on that it is done.
                if holder.told && (waits || !by_them(&holder)) {
                    continue;
                }
                let news = news.entry(holder.access_id).or_insert_with(|| News::of(holder, &stream));
                if waits {
                    news.waits = true;
                    news.path = stream.path();
                } else {
                    news.replaced = true;
                }
            }
            if !waits {
                replaced.push(stream);
            }
        }
        if !news.is_empty() {
            // A bot's streams are its owner's to look after.
            let person: Uuid = sqlx::query_scalar("SELECT COALESCE(bot_owner_id, id) FROM users WHERE id = $1")
                .bind(owner)
                .fetch_one(&mut *tx)
                .await?;
            for news in news.values() {
                outbound::notify(&mut *tx, &news.notice(person)).await?;
            }
        }
        tx.commit().await?;
        for stream in &replaced {
            self.kick_quietly(stream).await;
        }
        Ok(replaced.len())
    }
}

/// A credential whose access ended, as it stands with a stream's key.
#[derive(sqlx::FromRow)]
struct Holder {
    access_id: Uuid,
    name: String,
    app_id: Option<Uuid>,
    /// The person knows already that the key goes when the stream ends.
    told: bool,
}

/// What the person is told about one credential whose access ended.
struct News {
    access_id: Uuid,
    name: String,
    app_id: Option<Uuid>,
    /// Keys it knew were replaced.
    replaced: bool,
    /// The key of a stream on air goes when that ends.
    waits: bool,
    path: PagePath,
}

impl News {
    fn of(holder: Holder, stream: &StreamRow) -> Self {
        let Holder { access_id, name, app_id, told: _ } = holder;
        Self { access_id, name, app_id, replaced: false, waits: false, path: stream.path() }
    }

    fn notice(&self, person: Uuid) -> NotificationRequest {
        let name = &self.name;
        let title = match self.app_id {
            Some(_) => Localized::new(
                format!("「{name}」はもうあなたの配信に使えないよ"),
                format!("\"{name}\" no longer has access to your streams"),
            ),
            None => Localized::new(
                format!("アクセストークン「{name}」はもうあなたの配信に使えないよ"),
                format!("The access token \"{name}\" no longer has access to your streams"),
            ),
        };
        let body = match (self.replaced, self.waits) {
            (_, false) => Localized::new(
                "ストリームキーを新しくしたよ。配信ソフトには新しいキーを入れてね。",
                "Your stream key was replaced. Put the new one into your encoder.",
            ),
            (false, true) => Localized::new(
                "いまの配信はそのまま続けられるよ。ストリームキーは配信が終わったら使えなくなるよ。すぐに替えたいときは、配信の画面で作りなおせるよ。",
                "Your stream goes on. Its stream key is replaced when the stream ends; you can replace it yourself at any moment.",
            ),
            (true, true) => Localized::new(
                "いまの配信はそのまま続けられるよ。そのストリームキーは配信が終わったら使えなくなるよ。ほかの配信のキーは新しくしたよ。",
                "Your stream goes on, and its stream key is replaced when it ends. The keys of your other streams were replaced.",
            ),
        };
        NotificationRequest::new(person, "live.stream_key", title, body, self.path.clone())
            .collapse(format!("live.stream_key:{}", self.access_id))
            .data(serde_json::json!({ "app_id": self.app_id, "waits": self.waits }))
    }
}
