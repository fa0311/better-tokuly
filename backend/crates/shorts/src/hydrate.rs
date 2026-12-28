//! Rows to API messages: a [`ShortRow`] as one viewer sees it, with its
//! channel, sound, remix source and what the viewer did with it.
//!
//! Callers decide *whether* the viewer may see a row ([`crate::access`]);
//! this module decides *what* of it they see: playback only once published,
//! studio details only for the owner, a sound's or a remix's origin only
//! while that short is visible to them.
//!
//! Counts of other shorts (`remix_count`, a sound's `use_count`) are
//! counts of what the viewer could list: public shorts whose owner is in a
//! block with them, or was locked or suspended a moment ago, are taken off
//! ([`counts`]), so that a number never disagrees with
//! the list behind it and gives a block away.
use std::collections::{HashMap, HashSet};

use tokuly_core::{prelude::*, saves::Shelf, staff_looks::OpenedByRole};
use tokuly_media::assets;
use tokuly_proto::{
    common::{SubjectRef, SubjectType},
    shorts::{Mention, RemixSource, Short, ShortStudioInfo, ShortViewerState},
};
use tokuly_video::channels;

use crate::{
    ClipDirectory, Shorts,
    access::{self, Viewer},
    counts::{self, Apart, Behind},
    shorts::{self, COVER_FRAME, ShortRow},
    signals, sounds,
};

/// What a signed-in viewer did with the shorts on a page.
#[derive(Debug, Default)]
struct ViewerMarks {
    liked: HashSet<Uuid>,
    saved: HashSet<Uuid>,
    hidden: HashSet<Uuid>,
    seen: HashSet<Uuid>,
    /// Channels the viewer follows.
    followed: HashSet<Uuid>,
}

async fn viewer_marks(core: &Core, user_id: Uuid, rows: &[ShortRow]) -> AppResult<ViewerMarks> {
    let short_ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
    let channel_ids: Vec<Uuid> = rows.iter().map(|row| row.channel_id).collect();
    let found: Vec<(i32, Uuid)> = sqlx::query_as(
        "SELECT 1, short_id FROM short_likes WHERE user_id = $1 AND short_id = ANY($2) AND liked
         UNION ALL SELECT 2, short_id FROM short_hidden WHERE user_id = $1 AND short_id = ANY($2)
         UNION ALL SELECT 3, channel_id FROM short_follows WHERE user_id = $1 AND channel_id = ANY($3)",
    )
    .bind(user_id)
    .bind(&short_ids)
    .bind(&channel_ids)
    .fetch_all(&core.db)
    .await?;
    let mut marks = ViewerMarks {
        seen: signals::seen_among(core, user_id, &short_ids).await?,
        saved: core.saves.among(Some(user_id), Shelf::Saved, SubjectType::SUBJECT_TYPE_SHORT, &short_ids).await?,
        ..Default::default()
    };
    for (kind, id) in found {
        match kind {
            1 => marks.liked.insert(id),
            2 => marks.hidden.insert(id),
            _ => marks.followed.insert(id),
        };
    }
    Ok(marks)
}

/// The shorts in `rows`, in order, as `viewer` sees them. A row whose
/// channel no longer exists (it is being deleted) is left out.
///
/// A short posted from a clip plays for whoever may play the clip
/// ([`crate::ClipDirectory::withheld`]): while the clip or its source is for
/// adults only it is left out for everybody else (as a remix's original too),
/// and its owner, if one of them, keeps it
/// without `playback` and without the asset ID, which would lead to the
/// same media.
///
/// Nor does it reach whom the clip's source does not
/// ([`crate::ClipDirectory::closed_to`]): it is left out for them entirely.
pub async fn shorts(domain: &Shorts, viewer: &Viewer, rows: &[ShortRow]) -> AppResult<Vec<Short>> {
    hydrated(domain, viewer, rows, false).await
}

/// A short as the moderator reviewing it sees it: what they review is the
/// video, whatever state it and the clip it was posted from are in.
pub async fn for_review(domain: &Shorts, viewer: &Viewer, row: &ShortRow, _by: OpenedByRole) -> AppResult<Short> {
    let mut short =
        hydrated(domain, viewer, std::slice::from_ref(row), true).await?.pop().ok_or_else(shorts::not_found)?;
    short.playback = assets::video(&domain.core, row.asset_id).await?.into();
    Ok(short)
}

async fn hydrated(domain: &Shorts, viewer: &Viewer, rows: &[ShortRow], reviewing: bool) -> AppResult<Vec<Short>> {
    if rows.is_empty() {
        return Ok(Vec::new());
    }
    let core = &domain.core;
    let mut sound_ids: Vec<Uuid> = rows.iter().filter_map(|row| row.sound_id).collect();
    sound_ids.sort_unstable();
    sound_ids.dedup();
    let sound_rows = sounds::find_many(domain, viewer, &sound_ids).await?;
    let remixed: Vec<Uuid> = rows.iter().filter(|row| row.remix_count > 0).map(|row| row.id).collect();
    let apart = Apart::load(core, viewer).await?;
    let (other_uses, other_remixes) = tokio::try_join!(
        apart.otherwise(core, Behind::Sound, &sound_ids),
        apart.otherwise(core, Behind::Original, &remixed),
    )?;

    let mut original_ids: Vec<Uuid> = rows.iter().filter_map(|row| row.remix_of_id).collect();
    original_ids.sort_unstable();
    original_ids.dedup();
    // Only originals the viewer may open are shown.
    let mut originals: Vec<ShortRow> = shorts::find_many(core, &original_ids)
        .await?
        .into_iter()
        .filter(|original| access::can_watch(viewer, &original.facts()))
        .collect();
    viewer.drop_locked(core, &mut originals, ShortRow::lock_facts).await?;
    let clips = domain.clip_directory();
    let kept_from_viewer = withheld_by_clip(clips.as_deref(), viewer, rows.iter().chain(&originals)).await?;
    originals.retain(|original| !kept_from_viewer.contains(&original.id));
    // What their owner keeps without its media, and what a moderator reviews.
    let withheld =
        withheld_media(domain, viewer, rows.iter().filter(|row| reviewing || viewer.is(row.owner_id))).await?;
    let originals: HashMap<Uuid, ShortRow> = originals.into_iter().map(|original| (original.id, original)).collect();

    let mut channel_ids: Vec<Uuid> = rows
        .iter()
        .map(|row| row.channel_id)
        .chain(sound_rows.values().filter_map(|sound| sound.channel_id_for(viewer)))
        .chain(originals.values().map(|original| original.channel_id))
        .collect();
    channel_ids.sort_unstable();
    channel_ids.dedup();
    let channel_cards = channels::summaries(core, &channel_ids).await?;

    let played: Vec<Uuid> = rows
        .iter()
        .filter(|row| row.is_published() && !withheld.contains(&row.asset_id))
        .map(|row| row.asset_id)
        .collect();
    let videos = assets::videos(core, &played).await?;

    let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
    let comments = core.comment_counts.apart(viewer.user_id, SubjectType::SUBJECT_TYPE_SHORT, &ids).await?;
    let marks = match viewer.user_id {
        Some(user_id) => Some(viewer_marks(core, user_id, rows).await?),
        None => None,
    };

    Ok(rows
        .iter()
        .filter_map(|row| {
            let channel = channel_cards.get(&row.channel_id)?.clone();
            let is_owner = viewer.is(row.owner_id);
            let withheld = withheld.contains(&row.asset_id);
            if !reviewing && kept_from_viewer.contains(&row.id) {
                return None;
            }
            let viewer_state = marks.as_ref().map(|marks| ShortViewerState {
                is_owner,
                liked: marks.liked.contains(&row.id),
                saved: marks.saved.contains(&row.id),
                subscribed: marks.followed.contains(&row.channel_id),
                seen: marks.seen.contains(&row.id),
                not_interested: marks.hidden.contains(&row.id),
                ..Default::default()
            });
            let studio = is_owner.then(|| ShortStudioInfo {
                asset_id: if withheld { String::new() } else { row.asset_id.to_string() },
                processing_error: row.processing_error.clone(),
                cover_offset_ms: row.cover_offset_ms.unwrap_or(0),
                cover_pending: row.cover_kind == COVER_FRAME && row.cover_asset_id.is_none(),
                notify_subscribers: row.notify_subscribers,
                circle_id: row.circle_id.map(|id| id.to_string()).unwrap_or_default(),
                ..Default::default()
            });
            let remix_of = (row.remix_kind != 0).then(|| {
                let original = row.remix_of_id.and_then(|id| originals.get(&id));
                RemixSource {
                    kind: row.remix_kind.into(),
                    short_id: original.map(|original| original.short_id.clone()).unwrap_or_default(),
                    channel: original.and_then(|original| channel_cards.get(&original.channel_id).cloned()).into(),
                    cover: original.and_then(ShortRow::cover).into(),
                    ..Default::default()
                }
            });
            let source = row.source_id.filter(|_| row.source_type != 0).map(|id| SubjectRef {
                r#type: row.source_type.into(),
                id: id.to_string(),
                ..Default::default()
            });
            Some(Short {
                id: row.id.to_string(),
                short_id: row.short_id.clone(),
                channel: Some(channel).into(),
                caption: row.caption.clone(),
                hashtags: row.hashtags.clone(),
                mentions: row
                    .mentions()
                    .into_iter()
                    .map(|mention| Mention {
                        handle: mention.handle,
                        user_id: mention.user_id.to_string(),
                        ..Default::default()
                    })
                    .collect(),
                cover: row.cover().into(),
                cover_kind: row.cover_kind.into(),
                playback: videos.get(&row.asset_id).filter(|_| row.is_published() && !withheld).cloned().into(),
                duration_seconds: row.duration_seconds,
                width: row.width,
                height: row.height,
                visibility: tokuly_video::access::shown_visibility(row.visibility, is_owner).into(),
                status: row.status.into(),
                comments_enabled: row.comments_enabled,
                allow_remix: row.allow_remix,
                allow_duet: row.allow_duet,
                adults_only: row.adults_only,
                sound: row
                    .sound_id
                    .and_then(|id| sound_rows.get(&id))
                    .map(|sound| {
                        let otherwise = other_uses.get(&sound.id).copied().unwrap_or(0);
                        sound.to_proto(viewer, &channel_cards, otherwise)
                    })
                    .into(),
                remix_of: remix_of.into(),
                source: source.into(),
                view_count: row.view_count,
                like_count: row.like_count,
                comment_count: comments.of(row.id, row.comment_count),
                share_count: row.share_count,
                save_count: row.save_count,
                pinned: row.pinned_at.is_some(),
                created_at: ts(row.created_at),
                published_at: opt_ts(row.published_at),
                viewer: viewer_state.into(),
                studio: studio.into(),
                share_url: core.web_url(&row.path()),
                remix_count: counts::seen(
                    viewer,
                    row.remix_count,
                    row.adults_only_remix_count,
                    other_remixes.get(&row.id).copied().unwrap_or(0),
                ),
                ..Default::default()
            })
        })
        .collect())
}

/// The shorts of `rows` (their IDs) that `viewer` may not see right now, card
/// included, because of the clip they were posted from: its source does not
/// reach them ([`ClipDirectory::closed_to`]), is for adults only and they are
/// none, or the clip is gone ([`ClipDirectory::withheld`]). Their own
/// are never among them. Every read of a short asks this; `viewer` is loaded.
pub(crate) async fn withheld_by_clip(
    clips: Option<&dyn ClipDirectory>,
    viewer: &Viewer,
    rows: impl Iterator<Item = &ShortRow>,
) -> AppResult<HashSet<Uuid>> {
    let posted: Vec<(Uuid, (Uuid, Uuid))> =
        rows.filter(|row| !viewer.is(row.owner_id)).filter_map(|row| Some((row.id, row.clip_media()?))).collect();
    let played: Vec<(Uuid, Uuid)> = posted.iter().map(|(_, played)| *played).collect();
    let withheld = withheld_clips(clips, viewer, &played).await?;
    Ok(posted.into_iter().filter(|(_, played)| withheld.contains(played)).map(|(id, _)| id).collect())
}

/// Of `played` (a clip and the media played of it), what does not reach
/// `viewer` right now ([`withheld_by_clip`]). Asks nothing about nothing.
pub(crate) async fn withheld_clips(
    clips: Option<&dyn ClipDirectory>,
    viewer: &Viewer,
    played: &[(Uuid, Uuid)],
) -> AppResult<HashSet<(Uuid, Uuid)>> {
    let Some(clips) = clips.filter(|_| !played.is_empty()) else { return Ok(HashSet::new()) };
    let clip_ids: Vec<Uuid> = played.iter().map(|(clip_id, _)| *clip_id).collect();
    let closed = clips.closed_to(viewer, &clip_ids).await?;
    let media = clips.withheld(viewer, played).await?;
    Ok(played.iter().filter(|(clip_id, asset)| closed.contains(clip_id) || media.contains(asset)).copied().collect())
}

/// The media of `rows` that `viewer` may not play today because the clip a
/// short was posted from is withheld from them. Asks nothing when no short
/// names a clip.
async fn withheld_media(
    domain: &Shorts,
    viewer: &Viewer,
    rows: impl Iterator<Item = &ShortRow>,
) -> AppResult<HashSet<Uuid>> {
    let from_clips: Vec<(Uuid, Uuid)> = rows.filter_map(ShortRow::clip_media).collect();
    match domain.clip_directory() {
        Some(clips) if !from_clips.is_empty() => clips.withheld(viewer, &from_clips).await,
        _ => Ok(HashSet::new()),
    }
}

/// One short as `viewer` sees it (`SHORT_NOT_FOUND` when its channel is gone).
pub async fn short(domain: &Shorts, viewer: &Viewer, row: &ShortRow) -> AppResult<Short> {
    shorts(domain, viewer, std::slice::from_ref(row)).await?.pop().ok_or_else(shorts::not_found)
}
