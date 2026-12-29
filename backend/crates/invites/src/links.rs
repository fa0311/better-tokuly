//! The links themselves: the tables `invites` and `invite_uses`.
use sqlx::{PgConnection, PgExecutor};
use tokuly_core::{ids::random_base62, prelude::*};

/// What a link leads to. The numbers are stored.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
#[repr(i16)]
pub enum RoomKind {
    Group = 1,
    Community = 2,
    // 3 was a hangout's, which became groups with their links (2901).
    Space = 4,
    StudyRoom = 5,
}

impl RoomKind {
    /// Characters of a new code (base 62). A community's is typed in by hand too, so it is shorter.
    const fn code_length(self) -> usize {
        match self {
            Self::Community => 10,
            _ => 16,
        }
    }

    fn of(stored: i16) -> Option<Self> {
        [Self::Group, Self::Community, Self::Space, Self::StudyRoom].into_iter().find(|kind| *kind as i16 == stored)
    }
}

/// A room of another domain.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Room {
    pub kind: RoomKind,
    pub id: Uuid,
}

impl Room {
    pub const fn new(kind: RoomKind, id: Uuid) -> Self {
        Self { kind, id }
    }
}

/// The longest a link lasts when it expires at all.
pub const MAX_SECONDS: i32 = 30 * 86_400;

/// A link as it is stored.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Link {
    pub id: Uuid,
    room_kind: i16,
    pub room_id: Uuid,
    pub code: String,
    pub created_by: Uuid,
    /// For whoever manages the links; no page shows it.
    pub note: String,
    /// 0: no limit.
    pub max_uses: i32,
    pub use_count: i32,
    pub expires_at: Option<Time>,
    pub ended_at: Option<Time>,
    pub created_at: Time,
    /// Not ended, expired or used up. Whether its creator may still invite is the room's to say.
    pub open: bool,
}

impl Link {
    pub fn kind(&self) -> AppResult<RoomKind> {
        RoomKind::of(self.room_kind).ok_or_else(|| {
            AppError::internal(anyhow::anyhow!("an invite to an unknown kind of room: {}", self.room_kind))
        })
    }

    pub fn room(&self) -> AppResult<Room> {
        Ok(Room::new(self.kind()?, self.room_id))
    }

    /// The link in the export of its creator's data; `room` is the name its room's ID has there.
    pub fn to_json(&self, room: &str) -> serde_json::Value {
        serde_json::json!({
            room: self.room_id, "code": self.code, "note": self.note, "max_uses": self.max_uses, "use_count": self.use_count,
            "expires_at": self.expires_at, "revoked_at": self.ended_at, "created_at": self.created_at,
        })
    }
}

macro_rules! open {
    () => {
        "(i.ended_at IS NULL AND (i.expires_at IS NULL OR i.expires_at > now()) AND (i.max_uses = 0 OR i.use_count < i.max_uses))"
    };
}

macro_rules! columns {
    () => {
        concat!(
            "i.id, i.room_kind, i.room_id, i.code, i.created_by, i.note, i.max_uses, i.use_count, i.expires_at, i.ended_at,
             i.created_at, ",
            open!(),
            " AS open"
        )
    };
}

/// The answer to a code that leads nowhere (any more), and to whoever a room keeps out without saying so.
pub fn invalid() -> AppError {
    AppError::not_found("INVITE_INVALID", "this invite does not exist or can no longer be used")
}

/// The answer when a room has as many open links as it may have.
pub fn too_many() -> AppError {
    AppError::precondition("TOO_MANY_INVITES", "revoke an invite before creating another")
}

/// A link about to be made.
#[derive(Debug, Clone)]
pub struct NewLink {
    by: Uuid,
    note: String,
    max_uses: i32,
    seconds: i64,
}

impl NewLink {
    /// Checks what somebody asks for. `seconds` until it expires and `max_uses`: 0 is never and no limit.
    pub fn new(by: Uuid, seconds: i32, max_uses: i32, most_uses: i32) -> AppResult<Self> {
        ensure!(
            (0..=MAX_SECONDS).contains(&seconds),
            invalid,
            "EXPIRY_INVALID",
            "an invite expires within 30 days, or never (0)"
        );
        ensure!(
            (0..=most_uses).contains(&max_uses),
            invalid,
            "MAX_USES_INVALID",
            "an invite can be used up to {most_uses} times, or without limit (0)"
        );
        Ok(Self { by, note: String::new(), max_uses, seconds: i64::from(seconds) })
    }

    /// `note` was checked by the caller.
    pub fn with_note(self, note: String) -> Self {
        Self { note, ..self }
    }
}

/// Makes a link. The caller holds the room's lock, so that its cap on open links holds.
pub async fn make(conn: &mut PgConnection, room: Room, link: &NewLink) -> AppResult<Link> {
    Ok(sqlx::query_as(concat!(
        "INSERT INTO invites AS i (room_kind, room_id, code, created_by, note, max_uses, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $7 > 0 THEN now() + make_interval(secs => $7) END)
         RETURNING ",
        columns!()
    ))
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(random_base62(room.kind.code_length()))
    .bind(link.by)
    .bind(&link.note)
    .bind(link.max_uses)
    .bind(link.seconds as f64)
    .fetch_one(conn)
    .await?)
}

/// Ends an open link and makes one of `by` in its place, with the same time to run and number of uses: no moment has
/// both, and none has neither. `None` when there is no such link; `maker` as in [`end`].
pub async fn replace(
    conn: &mut PgConnection,
    room: Room,
    link_id: Uuid,
    maker: Option<Uuid>,
    by: Uuid,
) -> AppResult<Option<Link>> {
    let old: Option<(i32, i64, String)> = sqlx::query_as(concat!(
        "UPDATE invites i SET ended_at = now()
         WHERE i.id = $1 AND i.room_kind = $2 AND i.room_id = $3 AND ($4::uuid IS NULL OR i.created_by = $4) AND ",
        open!(),
        " RETURNING i.max_uses, coalesce(round(extract(epoch FROM i.expires_at - i.created_at)), 0)::bigint, i.note"
    ))
    .bind(link_id)
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(maker)
    .fetch_optional(&mut *conn)
    .await?;
    let Some((max_uses, seconds, note)) = old else { return Ok(None) };
    Ok(Some(make(conn, room, &NewLink { by, note, max_uses, seconds }).await?))
}

/// The link with this code, whether it is open or not.
pub async fn by_code<'e>(executor: impl PgExecutor<'e>, kinds: &[RoomKind], code: &str) -> AppResult<Option<Link>> {
    let code = code.trim();
    let plausible = |kind: &RoomKind| code.len() == kind.code_length();
    if !kinds.iter().any(plausible) || !code.bytes().all(|b| b.is_ascii_alphanumeric()) {
        return Ok(None);
    }
    let kinds: Vec<i16> = kinds.iter().map(|kind| *kind as i16).collect();
    Ok(sqlx::query_as(concat!("SELECT ", columns!(), " FROM invites i WHERE i.code = $1 AND i.room_kind = ANY($2)"))
        .bind(code)
        .bind(kinds)
        .fetch_optional(executor)
        .await?)
}

/// The link with this ID.
pub async fn by_id<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, link_id: Uuid) -> AppResult<Option<Link>> {
    Ok(sqlx::query_as(concat!("SELECT ", columns!(), " FROM invites i WHERE i.id = $1 AND i.room_kind = $2"))
        .bind(link_id)
        .bind(kind as i16)
        .fetch_optional(executor)
        .await?)
}

/// The open links of a room, newest first: all of them, or those `maker` made.
pub async fn open<'e>(executor: impl PgExecutor<'e>, room: Room, maker: Option<Uuid>) -> AppResult<Vec<Link>> {
    open_page(executor, room, maker, None, i64::MAX).await
}

/// The same from below the link `after`, at most `limit`.
pub async fn open_page<'e>(
    executor: impl PgExecutor<'e>,
    room: Room,
    maker: Option<Uuid>,
    after: Option<Uuid>,
    limit: i64,
) -> AppResult<Vec<Link>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        columns!(),
        " FROM invites i
         WHERE i.room_kind = $1 AND i.room_id = $2 AND ($3::uuid IS NULL OR i.created_by = $3)
           AND ($4::uuid IS NULL OR i.id < $4) AND ",
        open!(),
        " ORDER BY i.id DESC LIMIT $5"
    ))
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(maker)
    .bind(after)
    .bind(limit)
    .fetch_all(executor)
    .await?)
}

/// The latest links that stopped working after somebody came by them. `standing`: who may invite to the room, whose open
/// links are not among them.
pub async fn past<'e>(
    executor: impl PgExecutor<'e>,
    room: Room,
    standing: &[Uuid],
    limit: i64,
) -> AppResult<Vec<Link>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        columns!(),
        " FROM invites i
         WHERE i.room_kind = $1 AND i.room_id = $2 AND NOT (i.created_by = ANY($3) AND ",
        open!(),
        ") AND EXISTS (SELECT 1 FROM invite_uses u WHERE u.invite_id = i.id)
         ORDER BY i.id DESC LIMIT $4"
    ))
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(standing)
    .bind(limit)
    .fetch_all(executor)
    .await?)
}

/// Whether a link to the room has not been ended and has not expired.
pub async fn any<'e>(executor: impl PgExecutor<'e>, room: Room) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM invites WHERE room_kind = $1 AND room_id = $2 AND ended_at IS NULL
                        AND (expires_at IS NULL OR expires_at > now()))",
    )
    .bind(room.kind as i16)
    .bind(room.id)
    .fetch_one(executor)
    .await?)
}

/// Ends a link; false when the room has no such link. `maker`: only theirs. Ending it twice is the same as once.
pub async fn end<'e>(executor: impl PgExecutor<'e>, room: Room, link_id: Uuid, maker: Option<Uuid>) -> AppResult<bool> {
    let known = sqlx::query(
        "UPDATE invites SET ended_at = coalesce(ended_at, now())
         WHERE id = $1 AND room_kind = $2 AND room_id = $3 AND ($4::uuid IS NULL OR created_by = $4)",
    )
    .bind(link_id)
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(maker)
    .execute(executor)
    .await?;
    Ok(known.rows_affected() > 0)
}

/// Who made the links of a room that nobody has ended.
pub async fn makers<'e>(executor: impl PgExecutor<'e>, room: Room) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT created_by FROM invites WHERE room_kind = $1 AND room_id = $2 AND ended_at IS NULL",
    )
    .bind(room.kind as i16)
    .bind(room.id)
    .fetch_all(executor)
    .await?)
}

/// Ends the links these people made to a room, for good: their right to invite is gone, and with it their word.
pub async fn end_of<'e>(executor: impl PgExecutor<'e>, room: Room, makers: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "UPDATE invites SET ended_at = now()
         WHERE room_kind = $1 AND room_id = $2 AND created_by = ANY($3) AND ended_at IS NULL",
    )
    .bind(room.kind as i16)
    .bind(room.id)
    .bind(makers)
    .execute(executor)
    .await?;
    Ok(())
}

/// Ends every link to a room: the room is over.
pub async fn end_all<'e>(executor: impl PgExecutor<'e>, room: Room) -> AppResult<()> {
    sqlx::query("UPDATE invites SET ended_at = now() WHERE room_kind = $1 AND room_id = $2 AND ended_at IS NULL")
        .bind(room.kind as i16)
        .bind(room.id)
        .execute(executor)
        .await?;
    Ok(())
}

/// Ends the links somebody made to any room of this kind.
pub async fn end_by_person<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, maker: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE invites SET ended_at = now() WHERE room_kind = $1 AND created_by = $2 AND ended_at IS NULL")
        .bind(kind as i16)
        .bind(maker)
        .execute(executor)
        .await?;
    Ok(())
}

/// Spends one use of a link, if it is still open: under the lock of its row, so that its limit holds.
pub async fn spend<'e>(executor: impl PgExecutor<'e>, link_id: Uuid) -> AppResult<bool> {
    let spent = sqlx::query(concat!("UPDATE invites i SET use_count = use_count + 1 WHERE i.id = $1 AND ", open!()))
        .bind(link_id)
        .execute(executor)
        .await?;
    Ok(spent.rows_affected() > 0)
}

/// Gives uses back, one for each time a link is named: whoever held it did not come in after all.
pub async fn give_back<'e>(executor: impl PgExecutor<'e>, links: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "UPDATE invites i SET use_count = i.use_count - held.uses
         FROM (SELECT id, count(*)::int AS uses FROM unnest($1::uuid[]) AS id GROUP BY id) held WHERE i.id = held.id",
    )
    .bind(links)
    .execute(executor)
    .await?;
    Ok(())
}

/// Notes that somebody came by a link, whose use is spent. Coming back by the same one moves the time.
pub async fn came<'e>(executor: impl PgExecutor<'e>, link_id: Uuid, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO invite_uses (invite_id, user_id) VALUES ($1, $2)
         ON CONFLICT (invite_id, user_id) DO UPDATE SET joined_at = now()",
    )
    .bind(link_id)
    .bind(user_id)
    .execute(executor)
    .await?;
    Ok(())
}

/// Spends a use for somebody and notes that they came. Someone who came by this link before spends no other: they are the
/// same person. False when the link is not open any more.
pub async fn take(conn: &mut PgConnection, link_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    // The link's row first: two requests of one person take turns.
    let open: Option<bool> =
        sqlx::query_scalar(concat!("SELECT ", open!(), " FROM invites i WHERE i.id = $1 FOR UPDATE"))
            .bind(link_id)
            .fetch_optional(&mut *conn)
            .await?;
    if open != Some(true) {
        return Ok(false);
    }
    let known: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM invite_uses WHERE invite_id = $1 AND user_id = $2)")
            .bind(link_id)
            .bind(user_id)
            .fetch_one(&mut *conn)
            .await?;
    if !known && !spend(&mut *conn, link_id).await? {
        return Ok(false);
    }
    came(conn, link_id, user_id).await?;
    Ok(true)
}

/// Who came by a link and when, latest first; `after` as in the row before.
pub async fn uses<'e>(
    executor: impl PgExecutor<'e>,
    link_id: Uuid,
    after: Option<(Time, Uuid)>,
    limit: i64,
) -> AppResult<Vec<(Uuid, Time)>> {
    Ok(sqlx::query_as(
        "SELECT user_id, joined_at FROM invite_uses
         WHERE invite_id = $1 AND ($2::timestamptz IS NULL OR (joined_at, user_id) < ($2, $3))
         ORDER BY joined_at DESC, user_id DESC LIMIT $4",
    )
    .bind(link_id)
    .bind(after.map(|(at, _)| at))
    .bind(after.map(|(_, id)| id))
    .bind(limit)
    .fetch_all(executor)
    .await?)
}

/// Forgets by which links to rooms of this kind an erased account came. What the links count does not move.
pub async fn forget_person<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM invite_uses u USING invites i WHERE i.id = u.invite_id AND i.room_kind = $1 AND u.user_id = $2",
    )
    .bind(kind as i16)
    .bind(user_id)
    .execute(executor)
    .await?;
    Ok(())
}

/// Deletes the links of rooms that are deleted, with their uses.
pub async fn forget_rooms<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, rooms: &[Uuid]) -> AppResult<()> {
    sqlx::query("DELETE FROM invites WHERE room_kind = $1 AND room_id = ANY($2)")
        .bind(kind as i16)
        .bind(rooms)
        .execute(executor)
        .await?;
    Ok(())
}

/// The links somebody made to rooms of this kind, oldest first, for the export of their data.
pub async fn made_by<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, user_id: Uuid) -> AppResult<Vec<Link>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        columns!(),
        " FROM invites i WHERE i.room_kind = $1 AND i.created_by = $2 ORDER BY i.id"
    ))
    .bind(kind as i16)
    .bind(user_id)
    .fetch_all(executor)
    .await?)
}

/// The rooms of this kind somebody came to by a link, and when, for the export of their data.
pub async fn came_to<'e>(executor: impl PgExecutor<'e>, kind: RoomKind, user_id: Uuid) -> AppResult<Vec<(Uuid, Time)>> {
    Ok(sqlx::query_as(
        "SELECT i.room_id, u.joined_at FROM invite_uses u JOIN invites i ON i.id = u.invite_id
         WHERE i.room_kind = $1 AND u.user_id = $2 ORDER BY u.joined_at, i.room_id",
    )
    .bind(kind as i16)
    .bind(user_id)
    .fetch_all(executor)
    .await?)
}

/// What this crate keeps about somebody and rooms of one kind, for the export of their data: the links they made, and the
/// rooms they came to by one.
pub async fn export(db: &sqlx::PgPool, kind: RoomKind, user_id: Uuid) -> AppResult<serde_json::Value> {
    let made: Vec<_> = made_by(db, kind, user_id).await?.iter().map(|link| link.to_json("room_id")).collect();
    let joined: Vec<_> = came_to(db, kind, user_id)
        .await?
        .into_iter()
        .map(|(room_id, at)| serde_json::json!({ "room_id": room_id, "joined_at": at }))
        .collect();
    Ok(serde_json::json!({ "made": made, "joined_by": joined }))
}
