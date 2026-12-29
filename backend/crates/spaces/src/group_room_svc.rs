//! `GroupRoomService`: thin handlers over [`crate::group_rooms`].
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::spaces::*;

use crate::Spaces;

/// Rooms one page lists at most.
const MAX_ROOM_PAGE: i64 = 100;

#[protovalidate_buffa::connect_impl]
impl GroupRoomService for Spaces {
    async fn get_group_room(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetGroupRoomRequest>,
    ) -> ServiceResult<GetGroupRoomResponse> {
        handle(async {
            let room = self.group_room_for(ctx.user_id()?, parse_id(request.group_id)?).await?;
            ok(GetGroupRoomResponse { room: room.into(), ..Default::default() })
        })
        .await
    }

    async fn list_group_rooms(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListGroupRoomsRequest>,
    ) -> ServiceResult<ListGroupRoomsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            self.limit_discovery(Some(user_id), "").await?;
            let page = Page::from_view(request.page.as_option(), MAX_ROOM_PAGE);
            let (rooms, page) = Spaces::list_group_rooms(self, user_id, &page).await?;
            ok(ListGroupRoomsResponse { rooms, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn join_group_room(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, JoinGroupRoomRequest>,
    ) -> ServiceResult<JoinGroupRoomResponse> {
        handle(async {
            let (room, credentials) =
                Spaces::join_group_room(self, ctx.user_id()?, parse_id(request.group_id)?).await?;
            ok(JoinGroupRoomResponse { room: room.into(), credentials: credentials.into(), ..Default::default() })
        })
        .await
    }

    async fn leave_group_room(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, LeaveGroupRoomRequest>,
    ) -> ServiceResult<LeaveGroupRoomResponse> {
        handle(async {
            Spaces::leave_group_room(self, ctx.user_id()?, parse_id(request.group_id)?).await?;
            ok(LeaveGroupRoomResponse::default())
        })
        .await
    }

    async fn set_group_room_muted(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetGroupRoomMutedRequest>,
    ) -> ServiceResult<SetGroupRoomMutedResponse> {
        handle(async {
            let room = self.mute_group_room(ctx.user_id()?, parse_id(request.group_id)?, request.muted).await?;
            ok(SetGroupRoomMutedResponse { room: room.into(), ..Default::default() })
        })
        .await
    }
}
