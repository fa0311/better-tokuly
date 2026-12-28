//! `RoomInviteService`: thin handlers over [`crate::rooms`].
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::invites::*;

use crate::{
    Invites, links,
    rooms::{room_of, scope},
};

/// The room a request names (validation refuses a request without one), for a
/// token with the scope of the domain that keeps it.
fn named(ctx: &RequestContext, room: Option<&Room>, may: &str) -> AppResult<links::Room> {
    let room = room_of(room.ok_or_else(|| AppError::invalid("INVALID_ID", "a room is needed"))?)?;
    ctx.auth()?.ensure_scope(&scope(room.kind, may))?;
    Ok(room)
}

#[protovalidate_buffa::connect_impl]
impl RoomInviteService for Invites {
    async fn create_room_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateRoomInviteRequest>,
    ) -> ServiceResult<CreateRoomInviteResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let request = request.to_owned_message();
            let room = named(&ctx, request.room.as_option(), "write")?;
            let invite = self.create(user_id, room, request.expires_in_seconds, request.max_uses).await?;
            ok(CreateRoomInviteResponse { invite: invite.into(), ..Default::default() })
        })
        .await
    }

    async fn list_room_invites(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListRoomInvitesRequest>,
    ) -> ServiceResult<ListRoomInvitesResponse> {
        handle(async {
            let room = named(&ctx, request.to_owned_message().room.as_option(), "read")?;
            ok(ListRoomInvitesResponse { invites: self.list(ctx.user_id()?, room).await?, ..Default::default() })
        })
        .await
    }

    async fn revoke_room_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RevokeRoomInviteRequest>,
    ) -> ServiceResult<RevokeRoomInviteResponse> {
        handle(async {
            let request = request.to_owned_message();
            let room = named(&ctx, request.room.as_option(), "write")?;
            self.revoke(ctx.user_id()?, room, parse_id(&request.invite_id)?).await?;
            ok(RevokeRoomInviteResponse::default())
        })
        .await
    }

    async fn reset_room_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ResetRoomInviteRequest>,
    ) -> ServiceResult<ResetRoomInviteResponse> {
        handle(async {
            let request = request.to_owned_message();
            let room = named(&ctx, request.room.as_option(), "write")?;
            let invite = self.reset(ctx.user_id()?, room, parse_id(&request.invite_id)?).await?;
            ok(ResetRoomInviteResponse { invite: invite.into(), ..Default::default() })
        })
        .await
    }

    async fn list_room_invite_uses(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListRoomInviteUsesRequest>,
    ) -> ServiceResult<ListRoomInviteUsesResponse> {
        handle(async {
            let request = request.to_owned_message();
            let room = named(&ctx, request.room.as_option(), "read")?;
            let page = match request.page.as_option() {
                Some(page) => Page::new(page.limit, &page.cursor, 50, 100),
                None => Page::new(0, "", 50, 100),
            };
            let (uses, page) = self.uses(ctx.user_id()?, room, parse_id(&request.invite_id)?, &page).await?;
            ok(ListRoomInviteUsesResponse { uses, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn preview_room_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, PreviewRoomInviteRequest>,
    ) -> ServiceResult<PreviewRoomInviteResponse> {
        handle(async { ok(self.preview(ctx.maybe_auth()?, &ctx.client().ip, request.code).await?) }).await
    }

    async fn join_room_by_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, JoinRoomByInviteRequest>,
    ) -> ServiceResult<JoinRoomByInviteResponse> {
        handle(async {
            let room = self.join(ctx.auth()?, &ctx.client().ip, request.code).await?;
            ok(JoinRoomByInviteResponse { room: room.into(), ..Default::default() })
        })
        .await
    }
}
