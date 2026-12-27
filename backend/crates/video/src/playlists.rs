//! Playlists, including each account's two built-in lists: watch later
//! (`WL`) and liked videos (`LL`, maintained by video ratings).
//!
//! Order within a list is `playlist_items.position`, ascending. Custom lists
//! append at `max + 1`; built-in lists store the negated insertion time, so
//! the same ordering shows them newest first.
use std::collections::HashMap;

use tokuly_core::{events as core_events, ids::Ref, outbound, prelude::*};
use tokuly_media::assets::image_from_json;
use tokuly_proto::{
    common::{Image, SubjectType, Visibility},
    video::{Playlist, PlaylistKind},
};

use crate::{
    access::{self, Viewer, watchable},
    channels,
    events::{PLAYLIST_DELETED, PlaylistEvent},
    search,
};

pub const KIND_CUSTOM: i32 = PlaylistKind::PLAYLIST_KIND_CUSTOM as i32;
pub const KIND_WATCH_LATER: i32 = PlaylistKind::PLAYLIST_KIND_WATCH_LATER as i32;
pub const KIND_LIKED: i32 = PlaylistKind::PLAYLIST_KIND_LIKED as i32;

/// What clients send as `playlist_id` for the caller's built-in lists.
pub const WATCH_LATER_ALIAS: &str = "WL";
pub const LIKED_ALIAS: &str = "LL";

type Tx<'a> = sqlx::Transaction<'a, sqlx::Postgres>;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PlaylistRow {
    pub id: Uuid,
    pub short_id: String,
    pub owner_id: Uuid,
    /// The channel whose page shows the playlist; `None` for personal lists.
    pub channel_id: Option<Uuid>,
    pub kind: i32,
    pub title: String,
    pub description: String,
    pub visibility: i32,
    pub like_count: i64,
    /// The owner's account is suspended.
    pub suspended: bool,
    /// The owner's account is locked, as this domain's copy knows it.
    pub owner_locked: bool,
    pub created_at: Time,
    pub updated_at: Time,
}

macro_rules! playlist_columns {
    () => {
        "p.id, p.short_id, p.owner_id, p.channel_id, p.kind, p.title, p.description, p.visibility, p.like_count, \
         COALESCE((SELECT u.banned_at IS NOT NULL FROM users u WHERE u.id = p.owner_id), false) AS suspended, \
         p.owner_locked, p.created_at, p.updated_at"
    };
}
pub(crate) use playlist_columns;

/// SQL predicate: playlist `p` is listed on its channel's page. `$tied` is
/// bound to whether the viewer is the owner, a follower or a friend, who also
/// see the ones for followers. It does not know whether the owner is locked:
/// ask [`crate::channels::shut_for`] first.
macro_rules! listed_playlist {
    ($tied:literal) => {
        concat!("p.visibility IN (1, 6) AND (p.visibility = 1 OR ", $tied, ")")
    };
}
pub(crate) use listed_playlist;

impl PlaylistRow {
    pub fn is_builtin(&self) -> bool {
        self.kind != KIND_CUSTOM
    }

    /// Listed for everyone: on the channel page and in search. A locked
    /// owner's playlists are not.
    pub fn is_public(&self) -> bool {
        self.kind == KIND_CUSTOM && self.visibility == access::PUBLIC && !self.suspended && !self.owner_locked
    }

    /// Public or unlisted: open to everyone who has the link, were the owner not locked.
    pub fn is_open(&self) -> bool {
        self.kind == KIND_CUSTOM && matches!(self.visibility, access::PUBLIC | access::UNLISTED)
    }

    /// Listed for whoever is in its audience ([`listed_playlist!`]): an
    /// unlisted one is only opened by its link.
    pub fn is_listed(&self) -> bool {
        self.kind == KIND_CUSTOM && matches!(self.visibility, access::PUBLIC | access::FOLLOWERS)
    }

    /// Path of the playlist page in the web app.
    pub fn path(&self) -> tokuly_core::pages::PagePath {
        tokuly_core::pages::PLAYLIST.path(&self.short_id)
    }

    /// Whether `viewer` may open the playlist: the owner always; everyone
    /// else when its owner is not hidden from them and they are in its
    /// audience, as for a video ([`Viewer::reaches`]): everyone for a public
    /// or unlisted one (a locked owner's: followers and friends), followers
    /// and friends for one for followers.
    pub fn visible_to(&self, viewer: &Viewer) -> bool {
        viewer.is(self.owner_id)
            || (!self.is_builtin()
                && viewer.may_see_owner(self.owner_id, self.suspended)
                && viewer.reaches(self.owner_id, self.visibility, None, self.owner_locked, self.is_open()))
    }

    /// [`Self::visible_to`] and [`Viewer::reaches_now`].
    pub async fn visible_now(&self, core: &Core, viewer: &Viewer) -> AppResult<bool> {
        Ok(self.visible_to(viewer)
            && viewer.reaches_now(core, self.owner_id, self.is_open(), self.owner_locked).await?)
    }
}

fn not_found() -> AppError {
    AppError::not_found("PLAYLIST_NOT_FOUND", "playlist not found")
}

pub async fn find_by_id(core: &Core, playlist_id: Uuid) -> AppResult<Option<PlaylistRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", playlist_columns!(), " FROM playlists p WHERE p.id = $1"))
        .bind(playlist_id)
        .fetch_optional(&core.db)
        .await?)
}

/// The playlists with these IDs, whoever may see them.
pub(crate) async fn find_many(core: &Core, ids: &[Uuid]) -> AppResult<Vec<PlaylistRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", playlist_columns!(), " FROM playlists p WHERE p.id = ANY($1)"))
        .bind(ids)
        .fetch_all(&core.db)
        .await?)
}

/// Locks the playlists `video_ids` are in, by ID: before the videos go, for
/// each entry that goes with them changes its playlist, in no order.
pub(crate) async fn lock_holding_in(tx: &mut Tx<'_>, video_ids: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "SELECT 1 FROM playlists WHERE id IN (SELECT playlist_id FROM playlist_items WHERE video_id = ANY($1))
         ORDER BY id FOR NO KEY UPDATE",
    )
    .bind(video_ids)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub(crate) async fn find_in(tx: &mut Tx<'_>, playlist_id: Uuid) -> AppResult<Option<PlaylistRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", playlist_columns!(), " FROM playlists p WHERE p.id = $1 FOR UPDATE OF p"))
        .bind(playlist_id)
        .fetch_optional(&mut **tx)
        .await?)
}

/// A custom playlist by UUID or short ID, whoever may see it.
pub async fn find(core: &Core, reference: &Ref) -> AppResult<Option<PlaylistRow>> {
    Ok(match reference {
        Ref::Id(id) => find_by_id(core, *id).await?,
        Ref::Short(short_id) => {
            sqlx::query_as(concat!("SELECT ", playlist_columns!(), " FROM playlists p WHERE p.short_id = $1"))
                .bind(short_id)
                .fetch_optional(&core.db)
                .await?
        }
    })
}

/// The built-in list of `kind` of a user, created on first use.
pub(crate) async fn builtin_in(tx: &mut Tx<'_>, user_id: Uuid, kind: i32) -> AppResult<Uuid> {
    debug_assert!(kind == KIND_WATCH_LATER || kind == KIND_LIKED);
    // The no-op update makes the statement return the row either way.
    Ok(sqlx::query_scalar(
        "INSERT INTO playlists (short_id, owner_id, kind, visibility) VALUES ($1, $2, $3, 5)
         ON CONFLICT (owner_id, kind) WHERE kind <> 1 DO UPDATE SET kind = EXCLUDED.kind
         RETURNING id",
    )
    .bind(tokuly_core::ids::new_short_id())
    .bind(user_id)
    .bind(kind)
    .fetch_one(&mut **tx)
    .await?)
}

async fn builtin(core: &Core, user_id: Uuid, kind: i32) -> AppResult<PlaylistRow> {
    let mut tx = core.db.begin().await?;
    let playlist_id = builtin_in(&mut tx, user_id, kind).await?;
    tx.commit().await?;
    find_by_id(core, playlist_id).await?.ok_or_else(not_found)
}

/// The playlist a client named — `WL`, `LL`, a UUID or a short ID — if
/// `viewer` may open it (`PLAYLIST_NOT_FOUND` otherwise).
pub async fn resolve(core: &Core, viewer: &Viewer, reference: &str) -> AppResult<PlaylistRow> {
    let reference = reference.trim();
    let alias = match reference {
        WATCH_LATER_ALIAS => Some(KIND_WATCH_LATER),
        LIKED_ALIAS => Some(KIND_LIKED),
        _ => None,
    };
    if let Some(kind) = alias {
        let user_id =
            viewer.user_id.ok_or_else(|| AppError::unauthenticated("SIGN_IN_REQUIRED", "sign in required"))?;
        return builtin(core, user_id, kind).await;
    }
    let Ok(reference) = Ref::parse(reference) else { return Err(not_found()) };
    let playlist = find(core, &reference).await?.ok_or_else(not_found)?;
    ensure!(playlist.visible_now(core, viewer).await?, not_found, "PLAYLIST_NOT_FOUND", "playlist not found");
    Ok(playlist)
}

/// The playlist a client named, which must belong to `user_id`.
pub async fn resolve_owned(core: &Core, user_id: Uuid, reference: &str) -> AppResult<PlaylistRow> {
    let viewer = Viewer { user_id: Some(user_id), ..Default::default() };
    resolve(core, &viewer, reference)
        .await
        .and_then(|playlist| if playlist.owner_id == user_id { Ok(playlist) } else { Err(not_found()) })
}

/// Adds a video to a list (at the end of a custom list, at the top of a
/// built-in one). Returns whether it was added (`false`: already there).
pub(crate) async fn add_item_in(tx: &mut Tx<'_>, playlist_id: Uuid, video_id: Uuid) -> AppResult<bool> {
    let added = sqlx::query(
        "INSERT INTO playlist_items (playlist_id, video_id, position)
         SELECT p.id, $2,
                CASE WHEN p.kind = 1
                     THEN COALESCE((SELECT max(position) FROM playlist_items WHERE playlist_id = p.id), 0) + 1
                     ELSE -(extract(epoch FROM clock_timestamp()) * 1000000)::bigint END
         FROM playlists p WHERE p.id = $1
         ON CONFLICT (playlist_id, video_id) DO NOTHING",
    )
    .bind(playlist_id)
    .bind(video_id)
    .execute(&mut **tx)
    .await?;
    Ok(added.rows_affected() == 1)
}

pub(crate) async fn remove_item_in(tx: &mut Tx<'_>, playlist_id: Uuid, video_id: Uuid) -> AppResult<bool> {
    let removed = sqlx::query("DELETE FROM playlist_items WHERE playlist_id = $1 AND video_id = $2")
        .bind(playlist_id)
        .bind(video_id)
        .execute(&mut **tx)
        .await?;
    Ok(removed.rows_affected() == 1)
}

/// Moves `video_id` to right after `after` (`None`: to the front).
/// Returns whether both items were found.
pub(crate) async fn move_item_in(
    tx: &mut Tx<'_>,
    playlist_id: Uuid,
    video_id: Uuid,
    after: Option<Uuid>,
) -> AppResult<bool> {
    let exists: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM playlist_items WHERE playlist_id = $1 AND video_id = $2)")
            .bind(playlist_id)
            .bind(video_id)
            .fetch_one(&mut **tx)
            .await?;
    if !exists {
        return Ok(false);
    }
    let position: i64 = match after {
        None => {
            let first: Option<i64> =
                sqlx::query_scalar("SELECT min(position) FROM playlist_items WHERE playlist_id = $1")
                    .bind(playlist_id)
                    .fetch_one(&mut **tx)
                    .await?;
            first.unwrap_or(1) - 1
        }
        Some(after) if after == video_id => return Ok(true),
        Some(after) => {
            let anchor: Option<i64> =
                sqlx::query_scalar("SELECT position FROM playlist_items WHERE playlist_id = $1 AND video_id = $2")
                    .bind(playlist_id)
                    .bind(after)
                    .fetch_optional(&mut **tx)
                    .await?;
            let Some(anchor) = anchor else { return Ok(false) };
            // Open a gap after the anchor. Items sharing the anchor's position
            // (never produced here, but allowed by the schema) move with the rest.
            sqlx::query("UPDATE playlist_items SET position = position + 1 WHERE playlist_id = $1 AND position > $2 AND video_id <> $3")
                .bind(playlist_id)
                .bind(anchor)
                .bind(video_id)
                .execute(&mut **tx)
                .await?;
            anchor + 1
        }
    };
    sqlx::query("UPDATE playlist_items SET position = $3 WHERE playlist_id = $1 AND video_id = $2")
        .bind(playlist_id)
        .bind(video_id)
        .bind(position)
        .execute(&mut **tx)
        .await?;
    sqlx::query("UPDATE playlists SET updated_at = now() WHERE id = $1").bind(playlist_id).execute(&mut **tx).await?;
    Ok(true)
}

/// Refreshes the search document of a playlist after a change.
pub(crate) async fn sync_search_in(tx: &mut Tx<'_>, was_public: bool, playlist_id: Uuid) -> AppResult<()> {
    let Some(playlist) = find_in(tx, playlist_id).await? else { return Ok(()) };
    if playlist.is_public() || was_public {
        search::sync_playlist(tx, was_public, &playlist).await?;
    }
    Ok(())
}

/// Deletes a playlist inside `tx`.
pub(crate) async fn delete_in(
    tx: &mut Tx<'_>,
    playlist_id: Uuid,
    owner_id: Uuid,
    actor: Option<Uuid>,
) -> AppResult<()> {
    let deleted = sqlx::query("DELETE FROM playlists WHERE id = $1").bind(playlist_id).execute(&mut **tx).await?;
    if deleted.rows_affected() == 1 {
        outbound::unindex(&mut **tx, "playlist", playlist_id).await?;
        core_events::emit(
            &mut **tx,
            PLAYLIST_DELETED,
            Key::of("playlist", playlist_id),
            actor,
            &PlaylistEvent { playlist_id, owner_id },
        )
        .await?;
        outbound::subject_deleted(&mut **tx, SubjectType::SUBJECT_TYPE_PLAYLIST, playlist_id).await?;
    }
    Ok(())
}

#[derive(sqlx::FromRow)]
struct ThumbnailRow {
    id: Uuid,
    thumbnail: Option<serde_json::Value>,
    owner_id: Option<Uuid>,
    open: Option<bool>,
    owner_locked: Option<bool>,
}

/// The picture of each of `playlist_ids` as `viewer` gets it right now: the
/// thumbnail of the first video in it that they may watch. The one place a
/// playlist's picture is chosen, asked at every read and never stored: whether
/// a video's owner is locked is asked, not copied
/// ([`access::locked_among`]). A playlist without such a video has no entry.
pub async fn pictures(core: &Core, viewer: &Viewer, playlist_ids: &[Uuid]) -> AppResult<HashMap<Uuid, Image>> {
    // Owners of videos the viewer reaches only as anyone would are asked
    // about, and those who are locked passed over ($8).
    let mut passed_over: Vec<Uuid> = Vec::new();
    let found = loop {
        let found: Vec<ThumbnailRow> = viewer
            .query_as(concat!(
                "SELECT p.id, t.thumbnail, t.owner_id, t.open, t.owner_locked FROM unnest($7::uuid[]) AS p(id)
                 LEFT JOIN LATERAL (
                     SELECT v.thumbnail, v.owner_id, v.owner_locked,
                            (v.visibility IN (1, 2, 3) OR (v.visibility = 4 AND v.allow_link)) AS open
                     FROM playlist_items i JOIN videos v ON v.id = i.video_id
                     WHERE i.playlist_id = p.id AND v.thumbnail IS NOT NULL AND NOT (v.owner_id = ANY($8)) AND ",
                watchable!(),
                " ORDER BY i.position, i.video_id LIMIT 1
                 ) t ON true"
            ))
            .bind(playlist_ids)
            .bind(&passed_over)
            .fetch_all(&core.db)
            .await?;
        let doubtful = found.iter().filter_map(|row| {
            let owner = row.owner_id?;
            viewer
                .reaches_as_anyone(owner, row.open.unwrap_or(false), row.owner_locked.unwrap_or(false))
                .then_some(owner)
        });
        let locked = access::locked_among(core, doubtful).await?;
        if locked.is_empty() {
            break found;
        }
        passed_over.extend(locked);
    };
    Ok(found
        .into_iter()
        .filter_map(|row| Some((row.id, image_from_json(row.thumbnail.as_ref())?)))
        .filter(|(_, image)| !image.url.is_empty())
        .collect())
}

/// How many videos each of `playlist_ids` has for `viewer` right now: as many
/// as its list, by the same condition, and like it without those of an owner
/// who was locked a moment ago ([`Viewer::drop_locked`]). Counted when asked,
/// for a page of playlists at once: what is in a list is somebody else's, and
/// changes for each reader without the playlist changing. One without a video
/// for them has no entry.
pub async fn counts(core: &Core, viewer: &Viewer, playlist_ids: &[Uuid]) -> AppResult<HashMap<Uuid, i32>> {
    if playlist_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let mut found: Vec<CountedRow> = viewer
        .query_as(concat!(
            "SELECT i.playlist_id, v.owner_id, v.owner_locked,
                    (v.visibility IN (1, 2, 3) OR (v.visibility = 4 AND v.allow_link)) AS open, count(*) AS videos
             FROM playlist_items i JOIN videos v ON v.id = i.video_id
             WHERE i.playlist_id = ANY($7) AND ",
            watchable!(),
            " GROUP BY 1, 2, 3, 4"
        ))
        .bind(playlist_ids)
        .fetch_all(&core.db)
        .await?;
    viewer.drop_locked(core, &mut found, |row| (row.owner_id, row.open, row.owner_locked)).await?;
    let mut counts: HashMap<Uuid, i32> = HashMap::new();
    for row in found {
        *counts.entry(row.playlist_id).or_default() += row.videos as i32;
    }
    Ok(counts)
}

/// The videos of one owner in a playlist that are open alike.
#[derive(sqlx::FromRow)]
struct CountedRow {
    playlist_id: Uuid,
    owner_id: Uuid,
    owner_locked: bool,
    open: bool,
    videos: i64,
}

/// Playlists as `viewer` sees them, in order. `contains_video` fills
/// `Playlist.contains_video` for that video.
pub async fn to_protos(
    core: &Core,
    viewer: &Viewer,
    rows: &[PlaylistRow],
    contains_video: Option<Uuid>,
) -> AppResult<Vec<Playlist>> {
    if rows.is_empty() {
        return Ok(Vec::new());
    }
    let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
    let (mut pictures, counts) = tokio::try_join!(pictures(core, viewer, &ids), counts(core, viewer, &ids))?;
    let containing: Vec<Uuid> = match contains_video {
        Some(video_id) => {
            sqlx::query_scalar("SELECT playlist_id FROM playlist_items WHERE video_id = $1 AND playlist_id = ANY($2)")
                .bind(video_id)
                .bind(&ids)
                .fetch_all(&core.db)
                .await?
        }
        None => Vec::new(),
    };
    let channel_ids: Vec<Uuid> = rows.iter().filter_map(|row| row.channel_id).collect();
    let channel_summaries = channels::summaries(core, &channel_ids).await?;
    // Channels do not reveal their owner: only personal playlists (and the
    // viewer's own) name the account.
    let owner_ids: Vec<Uuid> =
        rows.iter().filter(|row| row.channel_id.is_none() || viewer.is(row.owner_id)).map(|row| row.owner_id).collect();
    let owners = tokuly_identity::summaries(core, &owner_ids).await?;
    Ok(rows
        .iter()
        .map(|row| Playlist {
            id: row.id.to_string(),
            short_id: row.short_id.clone(),
            kind: row.kind.into(),
            title: row.title.clone(),
            description: row.description.clone(),
            visibility: row.visibility.into(),
            item_count: counts.get(&row.id).copied().unwrap_or_default(),
            thumbnail: pictures.remove(&row.id).into(),
            owner: owners.get(&row.owner_id).cloned().into(),
            channel: row.channel_id.and_then(|id| channel_summaries.get(&id).cloned()).into(),
            like_count: row.like_count,
            created_at: ts(row.created_at),
            updated_at: ts(row.updated_at),
            is_owner: viewer.is(row.owner_id),
            contains_video: containing.contains(&row.id),
            ..Default::default()
        })
        .collect())
}

pub async fn to_proto(core: &Core, viewer: &Viewer, row: &PlaylistRow) -> AppResult<Playlist> {
    Ok(to_protos(core, viewer, std::slice::from_ref(row), None).await?.pop().unwrap_or_default())
}

/// The stored visibility of a built-in list.
pub const BUILTIN_VISIBILITY: i32 = Visibility::VISIBILITY_PRIVATE as i32;

#[cfg(test)]
mod tests {
    use super::*;

    fn playlist(owner_id: Uuid, kind: i32, visibility: i32) -> PlaylistRow {
        PlaylistRow {
            id: Uuid::now_v7(),
            short_id: "abcdefghijk".into(),
            owner_id,
            channel_id: None,
            kind,
            title: "t".into(),
            description: String::new(),
            visibility,
            like_count: 0,
            suspended: false,
            owner_locked: false,
            created_at: now(),
            updated_at: now(),
        }
    }

    #[test]
    fn playlists_open_for_their_owner_and_by_visibility() {
        let owner = Uuid::now_v7();
        let me = Viewer { user_id: Some(owner), ..Default::default() };
        let stranger = Viewer { user_id: Some(Uuid::now_v7()), ..Default::default() };
        let blocked = Viewer { user_id: Some(Uuid::now_v7()), blocked: vec![owner], ..Default::default() };
        for (visibility, open) in [(access::PUBLIC, true), (access::UNLISTED, true), (access::PRIVATE, false)] {
            let list = playlist(owner, KIND_CUSTOM, visibility);
            assert!(list.visible_to(&me));
            assert_eq!(list.visible_to(&stranger), open);
            assert_eq!(list.visible_to(&Viewer::anonymous()), open);
            assert!(!list.visible_to(&blocked));
        }
        assert!(playlist(owner, KIND_CUSTOM, access::PUBLIC).is_public());
        assert!(!playlist(owner, KIND_CUSTOM, access::UNLISTED).is_public());
        // For followers: they and friends, nobody else, and listed for nobody else.
        let followers = playlist(owner, KIND_CUSTOM, access::FOLLOWERS);
        let follower = Viewer { user_id: Some(Uuid::now_v7()), following: vec![owner], ..Default::default() };
        let friend = Viewer { user_id: Some(Uuid::now_v7()), friends: vec![owner], ..Default::default() };
        assert!(followers.visible_to(&me) && followers.visible_to(&follower) && followers.visible_to(&friend));
        assert!(!followers.visible_to(&stranger) && !followers.visible_to(&Viewer::anonymous()));
        assert!(!followers.visible_to(&blocked) && !followers.is_public());
        // Built-in lists are the owner's alone.
        let liked = playlist(owner, KIND_LIKED, BUILTIN_VISIBILITY);
        assert!(liked.is_builtin() && liked.visible_to(&me) && !liked.visible_to(&stranger));
        let mut suspended = playlist(owner, KIND_CUSTOM, access::PUBLIC);
        suspended.suspended = true;
        assert!(!suspended.visible_to(&stranger) && suspended.visible_to(&me) && !suspended.is_public());
        let mut locked = playlist(owner, KIND_CUSTOM, access::UNLISTED);
        locked.owner_locked = true;
        assert!(
            locked.visible_to(&follower) && !locked.visible_to(&stranger) && !locked.visible_to(&Viewer::anonymous())
        );
    }
}
