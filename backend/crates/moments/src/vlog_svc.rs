//! `VlogService`: thin handlers over `vlogs`.
use std::time::Duration;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::moments::*;

use crate::{Moments, vlogs::VlogCursor};

impl Moments {
    /// Every vlog read shares one budget per caller.
    async fn limit_vlog_reads(&self, user_id: Uuid) -> AppResult<()> {
        self.core.cache.rate_limit(limits::MOMENTS_VLOG_READ, user_id, 240, Duration::from_secs(60)).await
    }
}

impl VlogService for Moments {
    async fn post_vlog(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, PostVlogRequest>,
    ) -> ServiceResult<PostVlogResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let read = self.core.wheres.read_number().await?;
            let vlog = Moments::post_vlog(self, user_id, request.to_owned_message()).await?;
            let shown = self.render_vlogs(user_id, std::slice::from_ref(&vlog), read).await?.pop();
            ok(PostVlogResponse { vlog: shown.into(), ..Default::default() })
        })
        .await
    }

    async fn delete_vlog(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteVlogRequest>,
    ) -> ServiceResult<DeleteVlogResponse> {
        handle(async {
            Moments::delete_vlog(self, ctx.user_id()?, parse_id(request.vlog_id)?).await?;
            ok(DeleteVlogResponse::default())
        })
        .await
    }

    async fn mark_vlog_viewed(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MarkVlogViewedRequest>,
    ) -> ServiceResult<MarkVlogViewedResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            Moments::mark_vlog_viewed(self, user_id, parse_id(request.vlog_id)?).await?;
            ok(MarkVlogViewedResponse::default())
        })
        .await
    }

    async fn get_vlog(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetVlogRequest>,
    ) -> ServiceResult<GetVlogResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let read = self.core.wheres.read_number().await?;
            let vlog = self.require_visible_vlog(user_id, parse_id(request.vlog_id)?).await?;
            let shown = self.render_vlogs(user_id, std::slice::from_ref(&vlog), read).await?.pop();
            ok(GetVlogResponse { vlog: shown.into(), ..Default::default() })
        })
        .await
    }

    async fn list_friend_vlogs(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListFriendVlogsRequest>,
    ) -> ServiceResult<ListFriendVlogsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let read = self.core.wheres.read_number().await?;
            let page = Page::from_view(request.page.as_option(), 100);
            let after: Option<VlogCursor> = page.decode()?;
            let mut rows = self.friend_vlogs(user_id, after, page.fetch()).await?;
            let info = page.finish(&mut rows, |vlog| VlogCursor { posted_at: vlog.posted_at, id: vlog.id });
            ok(ListFriendVlogsResponse {
                vlogs: self.render_vlogs(user_id, &rows, read).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_vlog_groups(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, ListVlogGroupsRequest>,
    ) -> ServiceResult<ListVlogGroupsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            ok(ListVlogGroupsResponse { groups: self.vlog_groups(user_id).await?, ..Default::default() })
        })
        .await
    }

    async fn list_group_vlogs(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListGroupVlogsRequest>,
    ) -> ServiceResult<ListGroupVlogsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let read = self.core.wheres.read_number().await?;
            let page = Page::from_view(request.page.as_option(), 100);
            let after: Option<VlogCursor> = page.decode()?;
            let mut rows = self.group_vlogs(user_id, parse_id(request.conversation_id)?, after, page.fetch()).await?;
            let info = page.finish(&mut rows, |vlog| VlogCursor { posted_at: vlog.posted_at, id: vlog.id });
            ok(ListGroupVlogsResponse {
                vlogs: self.render_vlogs(user_id, &rows, read).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_my_vlogs(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMyVlogsRequest>,
    ) -> ServiceResult<ListMyVlogsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let read = self.core.wheres.read_number().await?;
            let rows = self.my_vlogs(user_id, request.date).await?;
            ok(ListMyVlogsResponse { vlogs: self.render_vlogs(user_id, &rows, read).await?, ..Default::default() })
        })
        .await
    }

    async fn make_vlog_day_video(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MakeVlogDayVideoRequest>,
    ) -> ServiceResult<MakeVlogDayVideoResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let video = self.make_day_video(user_id, request.date).await?;
            ok(MakeVlogDayVideoResponse { video: video.into(), ..Default::default() })
        })
        .await
    }

    async fn get_vlog_day_video(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetVlogDayVideoRequest>,
    ) -> ServiceResult<GetVlogDayVideoResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let video = self.day_video(user_id, request.date).await?;
            ok(GetVlogDayVideoResponse { video: video.into(), ..Default::default() })
        })
        .await
    }

    async fn get_vlog_calendar(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetVlogCalendarRequest>,
    ) -> ServiceResult<GetVlogCalendarResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_vlog_reads(user_id).await?;
            let days = self.vlog_calendar(user_id, request.year, request.month).await?;
            ok(GetVlogCalendarResponse { days, ..Default::default() })
        })
        .await
    }
}
