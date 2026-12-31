//! The keys of a stream, and who publishes with which.
//!
//! A stream key is a credential of its own: whoever has it broadcasts as the
//! streamer. So every access has one of its own (`live_stream_keys`): the
//! person's, and one for each credential with [`BROADCAST`], made when it first
//! asks and never the person's. A key ends with the access it belongs to, in
//! the same transaction and however that ends ([`AccessKeys`], called by
//! `core.api_tokens.end_access`), and nobody else's changes for it. What ends
//! without anything happening (a token past its time, an owner who must confirm
//! an address first) is asked about where it matters: when somebody comes with
//! the key ([`Live::open_to_publisher`]) and at every look at who publishes
//! ([`Live::check_publisher`]).
//!
//! # Who publishes
//!
//! The media server is told to let the same encoder take over from its own
//! stale connection (`overridePublisher`), and it cannot tell who that is: it
//! would let any other key do the same. So the hook decides. Every connection
//! it lets in is written down with its key (`live_publishers`), and while there
//! is one, no other key opens the stream. That a connection was let in and is
//! not there yet counts too ([`COMING_IN`]). The media server cannot be asked
//! about it: it waits for the hook's answer with all of its paths. The
//! reconciler takes the ones that went away off the list, seconds later.
//!
//! A connection whose key ended is disconnected at once, whether it already
//! publishes or is still coming in, and holds the stream against nobody.
use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{AccessEnd, HandedOut, Left},
    auth::AuthContext,
    events as core_events,
    outbound::{self, Localized, NotificationRequest},
    pages::{self, PagePath},
    prelude::*,
};

use crate::{
    Live, access,
    events::{STREAM_KEY_ENDED, StreamKeyEnded},
    hooks::{AuthRequest, Refusal},
    media_server::MediaPath,
    streams::{self, StreamRow, Tx},
};

/// The scope that gives a stream key.
pub const BROADCAST: &str = "live:broadcast";

/// How long a connection that was let in may take until it publishes. The
/// media server gives up on one before (`readTimeout`, and for WebRTC the
/// handshake and `webrtcTrackGatherTimeout`: `infra/mediamtx/mediamtx.yml`).
const COMING_IN: &str = "interval '30 seconds'";

const KEY_LABEL: &str = "live/stream-key";

pub(crate) const SEALED: tokuly_core::rekey::Sealed =
    tokuly_core::rekey::Sealed::bytes("live_stream_keys", "sealed", KEY_LABEL).hashed("hash");

/// A key of a stream.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct StreamKey {
    pub id: Uuid,
    pub stream_id: Uuid,
    /// Whose it is; `None`: the person's own.
    pub access_id: Option<Uuid>,
    sealed: Vec<u8>,
    pub made_at: Time,
}

const COLUMNS: &str = "id, stream_id, access_id, sealed, made_at";

impl StreamKey {
    /// The key in the clear, for whose it is.
    pub(crate) fn open(&self, core: &Core) -> AppResult<String> {
        core.keys
            .open(KEY_LABEL, &self.sealed)
            .and_then(|bytes| String::from_utf8(bytes).ok())
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("stream key {} cannot be opened", self.id)))
    }
}

/// Ends every key of a stream that `tx` holds locked: it is over.
pub(crate) async fn end_all(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "WITH held AS (SELECT id FROM live_stream_keys WHERE stream_id = $1 ORDER BY id FOR UPDATE)
         DELETE FROM live_stream_keys k USING held WHERE k.id = held.id",
    )
    .bind(stream_id)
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

/// The key of the caller for a stream that `tx` holds locked, made when they have none yet.
async fn key_of(core: &Core, tx: &mut Tx<'_>, auth: &AuthContext, stream_id: Uuid) -> AppResult<StreamKey> {
    let token = auth.api_token.as_ref();
    let secret = tokuly_core::keys::random_token(24);
    // The time is the clock's, not the transaction's: that may have begun before what it waited for.
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "INSERT INTO live_stream_keys (stream_id, access_id, name, app_id, sealed, hash, made_at)
         VALUES ($1, $2, $3, $4, $5, $6, clock_timestamp())
         ON CONFLICT ON CONSTRAINT live_stream_keys_one_per_access DO UPDATE SET name = EXCLUDED.name
         RETURNING {COLUMNS}"
    )))
    .bind(stream_id)
    .bind(token.map(|token| token.id))
    .bind(token.map_or("", |token| &token.name))
    .bind(token.and_then(|token| token.app_id))
    .bind(core.keys.seal(KEY_LABEL, secret.as_bytes()))
    .bind(core.keys.token_hash(&secret))
    .fetch_one(&mut **tx)
    .await?)
}

/// Writes down that another encoder was refused because somebody publishes, for
/// the control room to say. An encoder tries again every few seconds, so once a
/// minute is enough: `None` when it was already noted.
async fn note_refused_encoder(tx: &mut sqlx::PgConnection, stream_id: Uuid) -> AppResult<Option<Time>> {
    Ok(sqlx::query_scalar(
        "UPDATE live_streams SET encoder_refused_at = now()
         WHERE id = $1 AND (encoder_refused_at IS NULL OR encoder_refused_at < now() - interval '1 minute')
         RETURNING encoder_refused_at",
    )
    .bind(stream_id)
    .fetch_optional(tx)
    .await?)
}

impl Live {
    /// The key of the caller for a stream, for them to be told. `replace`: a
    /// new one instead of the one they had, whose publisher is sent away.
    pub(crate) async fn give_key(
        &self,
        ctx: &connectrpc::RequestContext,
        stream_id: Uuid,
        replace: bool,
    ) -> AppResult<(StreamRow, StreamKey)> {
        let auth = ctx.auth()?;
        let mut tx = self.core.db.begin().await?;
        // Before the stream: whatever ends the access comes to it first too.
        if let Some(token) = &auth.api_token {
            self.core.api_tokens.hold(&mut tx, ctx.headers(), token, BROADCAST).await?;
        }
        let stream = lock_open(&mut tx, stream_id).await?;
        if replace {
            sqlx::query("DELETE FROM live_stream_keys WHERE stream_id = $1 AND access_id IS NOT DISTINCT FROM $2")
                .bind(stream_id)
                .bind(auth.api_token.as_ref().map(|token| token.id))
                .execute(&mut *tx)
                .await?;
        }
        let key = key_of(&self.core, &mut tx, auth, stream_id).await?;
        tx.commit().await?;
        if replace && let Err(error) = self.send_away(&stream).await {
            tracing::warn!(%stream_id, %error, "could not disconnect who publishes with a replaced key");
        }
        Ok((stream, key))
    }

    /// Whether a connection that came with `candidate` may publish to the
    /// stream now; if so, it holds the stream from here on.
    pub(crate) async fn open_to_publisher(
        &self,
        stream: &StreamRow,
        candidate: &str,
        request: &AuthRequest,
    ) -> AppResult<Result<(), Refusal>> {
        if candidate.is_empty() {
            return Ok(Err(Refusal::WrongKey));
        }
        // Under the previous TOKULY_SECRET too (`tokuly rekey` stores it again).
        let key: Option<StreamKey> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM live_stream_keys WHERE stream_id = $1 AND hash = ANY($2)"
        )))
        .bind(stream.id)
        .bind(self.core.keys.token_hashes(candidate))
        .fetch_optional(&self.core.db)
        .await?;
        let Some(key) = key else { return Ok(Err(Refusal::WrongKey)) };
        if let Some(access) = key.access_id
            && !self.core.api_tokens.gives(access, BROADCAST).await?
        {
            return Ok(Err(Refusal::NoAccess));
        }
        let mut tx = self.core.db.begin().await?;
        // One at a time: of two keys at once, the first holds the stream.
        let Some(stream) = streams::lock(&mut tx, stream.id).await?.filter(|stream| !stream.is_ended()) else {
            return Ok(Err(Refusal::StreamOver));
        };
        let stands: Option<Uuid> = sqlx::query_scalar("SELECT id FROM live_stream_keys WHERE id = $1 FOR SHARE")
            .bind(key.id)
            .fetch_optional(&mut *tx)
            .await?;
        if stands.is_none() {
            return Ok(Err(Refusal::WrongKey));
        }
        let held: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM live_publishers p JOIN live_stream_keys k ON k.id = p.key_id
                            WHERE p.stream_id = $1 AND p.key_id <> $2)",
        )
        .bind(stream.id)
        .bind(key.id)
        .fetch_one(&mut *tx)
        .await?;
        if held {
            let noted = note_refused_encoder(&mut tx, stream.id).await?;
            tx.commit().await?;
            if noted.is_some() {
                self.push_encoder_state(&stream, stream.encoder_connected, &stream.encoder_protocol, noted).await;
            }
            return Ok(Err(Refusal::SomebodyPublishes));
        }
        // (The media server names every connection; one without a name is still somebody.)
        let connection = request.id.clone().filter(|id| !id.is_empty()).unwrap_or_else(|| new_id().to_string());
        sqlx::query(
            "INSERT INTO live_publishers (stream_id, connection, protocol, key_id) VALUES ($1, $2, $3, $4)
             ON CONFLICT (stream_id, connection) DO UPDATE SET key_id = EXCLUDED.key_id, let_in_at = now()",
        )
        .bind(stream.id)
        .bind(connection)
        .bind(&request.protocol)
        .bind(key.id)
        .execute(&mut *tx)
        .await?;
        // Nobody held it: whoever was refused before may be the one that comes in now.
        sqlx::query(
            "UPDATE live_streams SET encoder_refused_at = NULL WHERE id = $1 AND encoder_refused_at IS NOT NULL",
        )
        .bind(stream.id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(Ok(()))
    }

    /// Whether who publishes to `path` may go on: the key they came with
    /// stands, and so does the access it belongs to. The media server asks once
    /// per connection, so it does not notice by itself.
    pub(crate) async fn check_publisher(&self, stream: &StreamRow, path: &MediaPath) -> AppResult<bool> {
        #[derive(sqlx::FromRow)]
        struct Publisher {
            stands: bool,
            access_id: Option<Uuid>,
        }
        let publisher: Option<Publisher> = sqlx::query_as(
            "UPDATE live_publishers p SET seen_at = COALESCE(p.seen_at, now())
             FROM live_publishers q LEFT JOIN live_stream_keys k ON k.id = q.key_id
             WHERE p.stream_id = $1 AND p.connection = $2 AND q.stream_id = p.stream_id AND q.connection = p.connection
             RETURNING k.id IS NOT NULL AS stands, k.access_id",
        )
        .bind(stream.id)
        .bind(&path.source_id)
        .fetch_optional(&self.core.db)
        .await?;
        match publisher {
            Some(Publisher { stands: false, .. }) => Ok(false),
            Some(Publisher { access_id: Some(access), .. }) => {
                if self.core.api_tokens.gives(access, BROADCAST).await? {
                    return Ok(true);
                }
                let mut tx = self.core.db.begin().await?;
                end_keys(&mut tx, &[access], None).await?;
                tx.commit().await?;
                Ok(false)
            }
            Some(_) => Ok(true),
            // Let in before connections were written down, when a stream had one key: the person's.
            None => Ok(sqlx::query_scalar(
                "WITH own AS (
                     SELECT k.id, k.made_at <= COALESCE((SELECT i.started_at FROM live_ingest_sessions i
                                                         WHERE i.stream_id = $1 AND i.ended_at IS NULL), now()) AS stands
                     FROM live_stream_keys k WHERE k.stream_id = $1 AND k.access_id IS NULL
                 ), noted AS (
                     INSERT INTO live_publishers (stream_id, connection, protocol, key_id, seen_at)
                     SELECT $1, $2, $3, id, now() FROM own WHERE stands ON CONFLICT DO NOTHING
                 )
                 SELECT COALESCE((SELECT stands FROM own), true)",
            )
            .bind(stream.id)
            .bind(&path.source_id)
            .bind(path.protocol())
            .fetch_one(&self.core.db)
            .await?),
        }
    }

    /// Disconnects whoever was let in with a key of the stream that ended
    /// since. One that cannot be reached is tried again at every look of the
    /// reconciler.
    pub(crate) async fn send_away(&self, stream: &StreamRow) -> AppResult<u32> {
        if !self.cfg.media_server_configured() {
            return Ok(0);
        }
        let former: Vec<(String, String, bool)> = sqlx::query_as(
            "SELECT connection, protocol, seen_at IS NOT NULL FROM live_publishers p
             WHERE stream_id = $1 AND sent_away_at IS NULL
               AND NOT EXISTS (SELECT 1 FROM live_stream_keys k WHERE k.id = p.key_id)",
        )
        .bind(stream.id)
        .fetch_all(&self.core.db)
        .await?;
        let mut sent = 0;
        for (connection, protocol, seen) in former {
            let kicked = self.kick_publishing(&protocol, &connection).await?;
            self.note_sent_away(stream, &connection).await?;
            if kicked {
                sent += 1;
                if seen {
                    self.encoder_disconnected(stream).await?;
                }
            }
        }
        Ok(sent)
    }

    /// Notes that a connection is gone from the media server. It stays on the
    /// list until a look no longer shows it: one that began before would take
    /// it for somebody new.
    async fn note_sent_away(&self, stream: &StreamRow, connection: &str) -> AppResult<()> {
        sqlx::query("UPDATE live_publishers SET sent_away_at = now() WHERE stream_id = $1 AND connection = $2")
            .bind(stream.id)
            .bind(connection)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    /// Disconnects who publishes to `path` and may not ([`Self::check_publisher`]).
    pub(crate) async fn send_publisher_away(&self, stream: &StreamRow, path: &MediaPath) -> AppResult<bool> {
        let kicked = self.kick(path).await?;
        self.note_sent_away(stream, &path.source_id).await?;
        if kicked {
            self.encoder_disconnected(stream).await?;
        }
        Ok(kicked)
    }

    /// Keeps the list of publishers in line with the connections the media
    /// server reports as sources: sends away those whose key ended, and frees
    /// the streams of those that went away or never came. Says how many were
    /// sent away.
    pub(crate) async fn tidy_publishers(&self, sources: &[&str]) -> AppResult<u32> {
        // One that was seen and is no source any more has gone, whatever became of its key: nobody is left to
        // send away. One that was not seen yet may still be on its way in.
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "DELETE FROM live_publishers p WHERE NOT (p.connection = ANY($1))
             AND (p.seen_at IS NOT NULL OR (p.let_in_at < now() - {COMING_IN}
                  AND (p.sent_away_at IS NOT NULL OR EXISTS (SELECT 1 FROM live_stream_keys k WHERE k.id = p.key_id))))"
        )))
        .bind(sources)
        .execute(&self.core.db)
        .await?;
        let former: Vec<StreamRow> = sqlx::query_as(concat!(
            "SELECT ",
            crate::streams::stream_columns!(),
            " FROM live_streams s WHERE s.id IN (
                  SELECT p.stream_id FROM live_publishers p
                  WHERE p.sent_away_at IS NULL
                    AND NOT EXISTS (SELECT 1 FROM live_stream_keys k WHERE k.id = p.key_id))"
        ))
        .fetch_all(&self.core.db)
        .await?;
        let mut sent = 0;
        for stream in &former {
            match self.send_away(stream).await {
                Ok(away) => sent += away,
                Err(error) => {
                    tracing::warn!(stream_id = %stream.id, %error, "could not disconnect who publishes with a key that ended")
                }
            }
        }
        Ok(sent)
    }
}

/// The stream keys of credentials, as something that was handed out to them.
pub(crate) struct AccessKeys;

#[async_trait]
impl HandedOut for AccessKeys {
    async fn access_ended(&self, tx: &mut PgConnection, end: &AccessEnd<'_>) -> AppResult<()> {
        // A suspended one too: it is not to be on the air, and gets another key afterwards.
        match end.left {
            Left::Scopes(scopes) if scopes.allows(BROADCAST) => Ok(()),
            _ => end_keys(tx, end.ids, end.by).await,
        }
    }
}

/// A key that ended while somebody published with it.
#[derive(sqlx::FromRow)]
struct OffAir {
    stream_id: Uuid,
    /// The stream was on the air, not only being prepared.
    live: bool,
    access_id: Uuid,
    name: String,
    app_id: Option<Uuid>,
    short_id: String,
    /// Who looks after the stream: its owner, or the person whose bot that is.
    person: Uuid,
    /// The bot's name.
    bot: Option<String>,
    /// The person and the bot are not suspended.
    in_good_standing: bool,
}

/// Ends the keys of these accesses in the transaction that ends them. Who
/// publishes with one is disconnected once that is committed; the person is
/// told if that took their stream off the air and they did not do it themselves.
async fn end_keys(tx: &mut PgConnection, access_ids: &[Uuid], by: Option<Uuid>) -> AppResult<()> {
    let ended: Vec<(Uuid, Uuid, String, Option<Uuid>)> = sqlx::query_as(
        "WITH held AS (SELECT id FROM live_stream_keys WHERE access_id = ANY($1) ORDER BY id FOR UPDATE)
         DELETE FROM live_stream_keys k USING held WHERE k.id = held.id RETURNING k.id, k.access_id, k.name, k.app_id",
    )
    .bind(access_ids)
    .fetch_all(&mut *tx)
    .await?;
    if ended.is_empty() {
        return Ok(());
    }
    let (mut keys, mut accesses, mut names, mut apps) = (Vec::new(), Vec::new(), Vec::new(), Vec::new());
    for (key, access, name, app) in ended {
        keys.push(key);
        accesses.push(access);
        names.push(name);
        apps.push(app);
    }
    let off_air: Vec<OffAir> = sqlx::query_as(
        "SELECT DISTINCT s.id AS stream_id, s.status = $5 AS live, k.access_id, k.name, k.app_id, s.short_id,
                COALESCE(u.bot_owner_id, u.id) AS person, CASE WHEN u.bot THEN u.display_name END AS bot,
                u.banned_at IS NULL AND o.banned_at IS NULL AS in_good_standing
         FROM unnest($1::uuid[], $2::uuid[], $3::text[], $4::uuid[]) AS k (id, access_id, name, app_id)
         JOIN live_publishers p ON p.key_id = k.id
         JOIN live_streams s ON s.id = p.stream_id
         JOIN users u ON u.id = s.owner_id
         LEFT JOIN users o ON o.id = u.bot_owner_id
         ORDER BY k.access_id, s.id",
    )
    .bind(keys)
    .bind(accesses)
    .bind(names)
    .bind(apps)
    .bind(access::LIVE)
    .fetch_all(&mut *tx)
    .await?;
    let mut told = None;
    for key in off_air {
        let event = StreamKeyEnded { stream_id: key.stream_id };
        core_events::emit(&mut *tx, STREAM_KEY_ENDED, Key::of("stream", key.stream_id), None, &event).await?;
        // Once per access, whatever number of streams it was on.
        if key.live && key.in_good_standing && by != Some(key.person) && told != Some(key.access_id) {
            outbound::notify(&mut *tx, &key.notice()).await?;
            told = Some(key.access_id);
        }
    }
    Ok(())
}

impl OffAir {
    fn notice(&self) -> NotificationRequest {
        // What happened is the title and what they can do comes first: a list cuts both, and names are long.
        let name = &self.name;
        let own_key = |who_ja: String, who_en: String| {
            Localized::new(
                format!("あなたのストリームキーは変わらず使えるよ。{who_ja}からの配信は止まったよ。"),
                format!(
                    "Your own stream key has not changed and still works. {who_en} is no longer broadcasting for you."
                ),
            )
        };
        let (title, body, path): (Localized, Localized, PagePath) = match (&self.bot, self.app_id) {
            // Its stream is not the owner's to open: what they manage of it is the bot and its tokens.
            (Some(bot), _) => (
                Localized::new("ボットの配信が止まったよ", "Your bot is off the air"),
                Localized::new(
                    format!(
                        "ボットの画面で新しいトークンを作れるよ。「{bot}」のトークン「{name}」はもう配信に使えないよ。"
                    ),
                    format!(
                        "You can make it a new token on the page of your bots. The token \"{name}\" of {bot} no longer broadcasts."
                    ),
                ),
                pages::DEVELOPERS_BOTS,
            ),
            (None, Some(_)) => (
                Localized::new("アプリの配信が止まったよ", "An app is off the air"),
                own_key(format!("「{name}」"), format!("\"{name}\"")),
                pages::studio_live(&self.short_id),
            ),
            (None, None) => (
                Localized::new("トークンの配信が止まったよ", "A token is off the air"),
                own_key(format!("トークン「{name}」"), format!("The token \"{name}\"")),
                pages::studio_live(&self.short_id),
            ),
        };
        NotificationRequest::new(self.person, "live.stream_key", title, body, path)
            .collapse(format!("live.stream_key:{}", self.access_id))
            .data(serde_json::json!({ "app_id": self.app_id }))
    }
}
