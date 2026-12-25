//! `ClipService`: short cuts of streams and videos.
use std::time::Duration;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{adults_only, prelude::*};
use tokuly_proto::{
    common::SubjectType,
    live::{list_clips_request::Filter as RequestFilter, *},
};
use tokuly_social::lock_copies::Hold;
use tokuly_video::{
    channels,
    videos::{self, VideoRow},
};

use crate::{
    Live,
    access::Viewer,
    clips::{self, Filter, NewSource},
    search,
    streams::{self, Aftermath},
    subjects::CLIP_MARKS,
};

/// `video`, if `viewer` may watch it right now.
async fn watchable(core: &Core, viewer: &Viewer, video: Option<VideoRow>) -> AppResult<Option<VideoRow>> {
    Ok(match video {
        Some(video) if viewer.can_watch_now(core, &video.facts()).await? => Some(video),
        _ => None,
    })
}

fn source_not_ready() -> AppError {
    AppError::precondition("CLIP_SOURCE_NOT_READY", "this stream cannot be clipped right now")
}

#[protovalidate_buffa::connect_impl]
impl ClipService for Live {
    async fn create_clip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateClipRequest>,
    ) -> ServiceResult<CreateClipResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let viewer = Viewer::load(core, Some(user_id)).await?;
            let (stream_ref, video_ref) = (request.stream_id.trim(), request.video_id.trim());
            let source = match (stream_ref.is_empty(), video_ref.is_empty()) {
                (false, true) => {
                    let stream = streams::find_watchable(core, &viewer, stream_ref).await?;
                    if stream.is_live() {
                        NewSource::Stream(stream)
                    } else {
                        // A stream that is over is clipped from its archive.
                        let video = match stream.archive_video_id {
                            Some(video_id) => videos::find_by_id(core, video_id).await?,
                            None => None,
                        };
                        let video = watchable(core, &viewer, video).await?.ok_or_else(source_not_ready)?;
                        NewSource::Video { video, stream_id: Some(stream.id) }
                    }
                }
                (true, false) => {
                    let video = videos::find_watchable(core, &viewer, video_ref).await?;
                    // An archive's clips are also listed under its stream.
                    let stream_id = match video.origin_id {
                        Some(stream_id) => streams::find_by_id(core, stream_id).await?.map(|stream| stream.id),
                        None => None,
                    };
                    NewSource::Video { video, stream_id }
                }
                _ => bail!(invalid, "CLIP_SOURCE_REQUIRED", "name the stream or the video to cut from, not both"),
            };
            let clip = self
                .start_clip(
                    user_id,
                    source,
                    request.title,
                    request.start_seconds,
                    request.duration_seconds,
                    request.adults_only,
                )
                .await?;
            ok(CreateClipResponse {
                clip: Some(clips::to_proto(core, &viewer, &clip).await?).into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_clip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetClipRequest>,
    ) -> ServiceResult<GetClipResponse> {
        handle(async {
            let core = &self.core;
            let viewer = Viewer::load(core, ctx.maybe_user_id()?).await?;
            let clip = clips::find_ref(core, request.clip_id).await?.ok_or_else(clips::not_found)?;
            let shown = match clips::to_proto(core, &viewer, &clip).await {
                Err(error) if error.is_not_found() && clips::kept_by_age(core, &viewer, &clip).await? => {
                    return Err(adults_only::refused());
                }
                shown => shown?,
            };
            ok(GetClipResponse { clip: Some(shown).into(), ..Default::default() })
        })
        .await
    }

    async fn update_clip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateClipRequest>,
    ) -> ServiceResult<UpdateClipResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let clip = clips::find_ref(core, request.clip_id)
                .await?
                .filter(|clip| clip.creator_id == user_id)
                .ok_or_else(clips::not_found)?;
            let title = clips::validate_title(request.title)?;
            core.cache.rate_limit(&format!("live-clip-edit:{user_id}"), 60, Duration::from_secs(60)).await?;
            let viewer = Viewer::load(core, Some(user_id)).await?;
            let mut tx = core.db.begin().await?;
            let owner = streams::hold_owner(&mut tx, clip.owner_id, Hold::Row).await?;
            // As it is now: it may have become READY, or got its video, since it was read.
            let current: clips::ClipRow = sqlx::query_as(concat!(
                "UPDATE live_clips c SET title = $2 WHERE c.id = $1 RETURNING ",
                clips::clip_columns!()
            ))
            .bind(clip.id)
            .bind(&title)
            .fetch_optional(&mut *tx)
            .await?
            .ok_or_else(clips::not_found)?;
            let renamed = clips::ClipRow { adults_only: request.adults_only.unwrap_or(current.adults_only), ..current };
            let kind = SubjectType::SUBJECT_TYPE_CLIP;
            adults_only::mark_by_owner(&mut tx, CLIP_MARKS, kind, renamed.id, request.adults_only).await?;
            let public = clips::public_among_in(&mut tx, owner, std::slice::from_ref(&renamed)).await?;
            search::sync_clip(&mut tx, &renamed, public.contains(&renamed.id)).await?;
            tx.commit().await?;
            ok(UpdateClipResponse {
                clip: Some(clips::to_proto(core, &viewer, &renamed).await?).into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn delete_clip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteClipRequest>,
    ) -> ServiceResult<DeleteClipResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let clip = clips::find_ref(core, request.clip_id).await?;
            // Its creator, or the owner of the channel it was cut from.
            let clip = clip
                .filter(|clip| clip.creator_id == user_id || clip.owner_id == user_id)
                .ok_or_else(clips::not_found)?;
            let mut tx = core.db.begin().await?;
            let removal = clips::delete_in(&mut tx, &clip, Some(user_id), false).await?;
            tx.commit().await?;
            self.clean_up(Aftermath { assets: removal.into_iter().collect(), ..Default::default() }).await;
            ok(DeleteClipResponse::default())
        })
        .await
    }

    async fn list_clips(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListClipsRequest>,
    ) -> ServiceResult<ListClipsResponse> {
        handle(async {
            let core = &self.core;
            let viewer = Viewer::load(core, ctx.maybe_user_id()?).await?;
            let req = request.to_owned_message();
            let filter = match &req.filter {
                Some(RequestFilter::StreamId(reference)) => {
                    Filter::Stream(streams::find_watchable(core, &viewer, reference).await?.id)
                }
                Some(RequestFilter::VideoId(reference)) => {
                    Filter::Video(videos::find_watchable(core, &viewer, reference).await?.id)
                }
                Some(RequestFilter::ChannelId(reference)) => {
                    Filter::Channel(channels::find_visible(core, &viewer, reference).await?.id)
                }
                Some(RequestFilter::CreatorId(user_id)) => {
                    let id = parse_id(user_id)?;
                    Filter::Creator { id, with_channel_clips: viewer.is(id) }
                }
                None => bail!(
                    invalid,
                    "CLIP_FILTER_REQUIRED",
                    "say which clips to list: of a stream, a video, a channel or a creator"
                ),
            };
            let by_person = matches!(filter, Filter::Creator { .. });
            let page = Page::from_request(req.page.as_option(), 100);
            let before: Option<Uuid> = page.decode()?;
            let mut rows = clips::list(core, filter, before, page.fetch()).await?;
            let info = page.finish(&mut rows, |row| row.id);
            if by_person {
                // Listing a clip by person names them as much as the clip would.
                rows.retain(|row| row.names_creator_to(&viewer));
            }
            // What the caller may not see (or what is not ready yet) is
            // dropped after paging, so a page can come back short.
            ok(ListClipsResponse {
                clips: clips::to_protos(core, &viewer, &rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }
}
