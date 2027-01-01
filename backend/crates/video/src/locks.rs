//! Locked accounts, as this domain keeps track of them.
//!
//! The open videos (PUBLIC, NO_FEED, UNLISTED, FRIENDS with a link) and
//! the public or unlisted playlists of a locked account reach only its
//! followers and friends. Whether an account is locked is the social
//! domain's; this domain copies it onto its rows (`videos.owner_locked`,
//! `playlists.owner_locked`) so SQL can decide.
//!
//! [`sync_owner`] (on `social.follow.settings_changed`) brings the rows in
//! line in batches, as [`tokuly_social::lock_copies`] describes: search
//! documents follow, and every published open video whose reach
//! changed gets a `video.video.visibility_changed`, so notifications and
//! feed entries of people outside the new audience are withdrawn. The hourly
//! job `video.owner_locks` ([`sync_owners`]) runs it for whoever was missed.
//! Reads do not wait for this: they ask whether the owner is locked
//! ([`crate::access::Viewer::reaches_now`]), which covers the time until the
//! copy catches up.
//!
//! A suspension is copied the same way (`channels.suspended`,
//! `videos.suspended`), under the same hold, by a pass of its own
//! ([`crate::Video::sync_owner_suspension`]); the same job runs it for whoever
//! was missed.
//!
//! **The order in which a transaction of this domain takes its locks**, so
//! that no two wait for each other. Whoever needs several takes them in this
//! order, and several of one kind by ID:
//!
//! 1. the owner ([`hold_owner`]): alone for the pass, a suspension and its
//!    end; shared by what adds a row (a channel, an upload, a live archive, a
//!    playlist, a restored takedown) and by what tells subscribers of a video;
//! 2. the other advisory locks: the account's channels, its playlists, an
//!    upload (`replace::ensure_unused_in`), one person's rating of a video;
//! 3. videos (publishing, an edit, a change of audience, a replaced file, a
//!    processing result and a deletion hold one; the pass a batch; a deleted
//!    channel, a suspension and an erased account many);
//! 4. channels, counters among them: a video that is published, changes its
//!    audience or goes also moves the count of its channel, by a trigger at the
//!    end of the statement. Who then goes on to playlists, or to a second video,
//!    locks the channel first;
//! 5. playlists: the ones of the owner, and those that lose a deleted video or
//!    get a restored one back (`playlists::lock_holding_in`);
//! 6. watch parties: the open ones on a video that fewer may watch now;
//! 7. what other domains keep: uploads (`assets`), the outbox.
//!
//! The one exception is a restored takedown: its video goes last, since nobody
//! can hold a row that is not there yet.
//!
//! Channels keep no copy: a locked account's channel stays visible as a
//! channel (it never reveals its owner), and only its page asks whether
//! its views and trailer may be shown (see `channels::to_proto`).
use std::collections::{HashMap, HashSet};

use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::video::PartyEndReason;
use tokuly_social::{
    graph::{self, ContentAudience},
    lock_copies::{self, Hold, Standing},
};

use crate::{
    access, channels, party, playlists, search,
    videos::{self, VideoRow, video_columns},
};

/// Videos re-checked per transaction when an account is locked or unlocked.
const BATCH: i64 = 200;

/// Holds `owner_id` for the rest of `tx` and says whether their account is
/// locked ([`lock_copies::hold`]): the first lock of a transaction that writes
/// the copy.
pub(crate) async fn hold_owner(tx: &mut Transaction<'_, Postgres>, owner_id: Uuid, how: Hold) -> AppResult<bool> {
    lock_copies::hold(tx, "video", owner_id, how).await
}

/// [`hold_owner`] for whoever needs to know of a suspension too.
pub(crate) async fn hold_account(tx: &mut Transaction<'_, Postgres>, owner_id: Uuid, how: Hold) -> AppResult<Standing> {
    lock_copies::hold_account(tx, "video", owner_id, how).await
}

/// Brings this domain's copy of whether `owner_id` is locked, the
/// search index and the audiences other domains know in line. Idempotent
/// (late or repeated events give the same result); returns how many videos
/// changed.
pub async fn sync_owner(core: &Core, owner_id: Uuid) -> AppResult<u64> {
    // Everything from elsewhere is read before a transaction opens.
    let tied: HashSet<Uuid> =
        graph::audience_member_ids(core, owner_id, ContentAudience::Followers).await?.into_iter().collect();
    let mut changed = 0;
    loop {
        let mut tx = core.db.begin().await?;
        let locked = hold_owner(&mut tx, owner_id, Hold::Pass).await?;
        let rows: Vec<VideoRow> = sqlx::query_as(concat!(
            "SELECT ",
            video_columns!(),
            " FROM videos v WHERE v.owner_id = $1 AND v.owner_locked <> $2 ORDER BY v.id LIMIT $3 FOR UPDATE"
        ))
        .bind(owner_id)
        .bind(locked)
        .bind(BATCH)
        .fetch_all(&mut *tx)
        .await?;
        if rows.is_empty() {
            sync_playlists_in(&mut tx, owner_id, locked).await?;
            tx.commit().await?;
            return Ok(changed);
        }
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        sqlx::query("UPDATE videos SET owner_locked = $2 WHERE id = ANY($1)")
            .bind(&ids)
            .bind(locked)
            .execute(&mut *tx)
            .await?;
        let told = if locked { told_about_in(&mut tx, &rows).await? } else { HashMap::new() };
        let mut narrowed = Vec::new();
        for before in rows {
            let after = VideoRow { owner_locked: locked, ..before.clone() };
            let channel = channels::find_in(&mut tx, after.channel_id).await?;
            if let Some(channel) = &channel {
                search::sync_video(&mut tx, before.is_public(), &after, channel).await?;
            }
            if after.is_published() && after.is_open() {
                let visible_to = locked.then(|| {
                    let people: Vec<Uuid> =
                        told.get(&after.id).into_iter().flatten().copied().filter(|id| tied.contains(id)).collect();
                    tokuly_core::events::bounded_audience(people, None)
                });
                videos::emit_visibility_changed_in(&mut tx, &after, visible_to).await?;
                if locked {
                    narrowed.push(after.id);
                }
                changed += 1;
            }
        }
        // Parties of a video that strangers may no longer watch end with it:
        // a pass that breaks off here leaves none of them behind.
        let parties = party::end_for_videos_in(&mut tx, core, &narrowed).await?;
        tx.commit().await?;
        for audience in &parties {
            party::push_ended(core, audience, PartyEndReason::PARTY_END_REASON_VIDEO_UNAVAILABLE).await;
        }
    }
}

/// Runs [`sync_owner`] for every account whose videos or playlists say
/// something else than the account. Returns how many there were.
pub async fn sync_owners(core: &Core) -> AppResult<usize> {
    let mut behind = lock_copies::owners_behind(core, "videos").await?;
    behind.extend(lock_copies::owners_behind(core, "playlists").await?);
    lock_copies::bring_in_line(behind, |owner_id| sync_owner(core, owner_id)).await
}

/// The owner's playlists follow the lock: the copy, and the search
/// documents of the public ones.
async fn sync_playlists_in(tx: &mut Transaction<'_, Postgres>, owner_id: Uuid, locked: bool) -> AppResult<()> {
    let changed: Vec<(Uuid, i32)> = sqlx::query_as(
        "UPDATE playlists SET owner_locked = $2
         WHERE id IN (SELECT id FROM playlists WHERE owner_id = $1 AND owner_locked <> $2 ORDER BY id FOR UPDATE)
         RETURNING id, visibility",
    )
    .bind(owner_id)
    .bind(locked)
    .fetch_all(&mut **tx)
    .await?;
    for (playlist_id, visibility) in changed {
        if visibility == access::PUBLIC {
            // Forced: the document is written (unlocked) or removed (locked).
            playlists::sync_search_in(tx, true, playlist_id).await?;
        }
    }
    Ok(())
}

/// The people who may have something about each video in their inbox:
/// the channel's subscribers (told when it was published) and everyone who
/// rated it.
async fn told_about_in(tx: &mut Transaction<'_, Postgres>, rows: &[VideoRow]) -> AppResult<HashMap<Uuid, Vec<Uuid>>> {
    let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
    let pairs: Vec<(Uuid, Uuid)> = sqlx::query_as(
        "SELECT v.id, s.user_id FROM videos v JOIN channel_subscriptions s ON s.channel_id = v.channel_id
         WHERE v.id = ANY($1)
         UNION SELECT video_id, user_id FROM video_reactions WHERE video_id = ANY($1)",
    )
    .bind(&ids)
    .fetch_all(&mut **tx)
    .await?;
    let mut told: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
    for (video_id, user_id) in pairs {
        told.entry(video_id).or_default().push(user_id);
    }
    Ok(told)
}
