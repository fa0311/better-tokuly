//! `GroupInviteService`: thin RPC handlers over [`crate::invites`].
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::chat::*;

use crate::{Chat, conversation_svc::page_of, invites::Joined};

#[protovalidate_buffa::connect_impl]
impl GroupInviteService for Chat {
    async fn create_group_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateGroupInviteRequest>,
    ) -> ServiceResult<CreateGroupInviteResponse> {
        handle(async {
            let invite = Chat::create_group_invite(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                request.expires_in_seconds,
                request.max_uses,
            )
            .await?;
            ok(CreateGroupInviteResponse { invite: invite.into(), ..Default::default() })
        })
        .await
    }

    async fn list_group_invites(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListGroupInvitesRequest>,
    ) -> ServiceResult<ListGroupInvitesResponse> {
        handle(async {
            let invites = Chat::list_group_invites(self, ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(ListGroupInvitesResponse { invites, ..Default::default() })
        })
        .await
    }

    async fn revoke_group_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RevokeGroupInviteRequest>,
    ) -> ServiceResult<RevokeGroupInviteResponse> {
        handle(async {
            Chat::revoke_group_invite(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                parse_id(request.invite_id)?,
            )
            .await?;
            ok(RevokeGroupInviteResponse::default())
        })
        .await
    }

    async fn reset_group_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ResetGroupInviteRequest>,
    ) -> ServiceResult<ResetGroupInviteResponse> {
        handle(async {
            let invite = Chat::reset_group_invite(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                parse_id(request.invite_id)?,
            )
            .await?;
            ok(ResetGroupInviteResponse { invite: invite.into(), ..Default::default() })
        })
        .await
    }

    async fn list_group_invite_uses(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListGroupInviteUsesRequest>,
    ) -> ServiceResult<ListGroupInviteUsesResponse> {
        handle(async {
            let page = page_of(request.page.as_option(), 50, 100);
            let (uses, page) = self
                .list_invite_uses(
                    ctx.user_id()?,
                    parse_id(request.conversation_id)?,
                    parse_id(request.invite_id)?,
                    &page,
                )
                .await?;
            ok(ListGroupInviteUsesResponse { uses, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn list_removed_members(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListRemovedMembersRequest>,
    ) -> ServiceResult<ListRemovedMembersResponse> {
        handle(async {
            let page = page_of(request.page.as_option(), 50, 100);
            let user_id = ctx.user_id()?;
            let (members, page) =
                Chat::list_removed_members(self, user_id, parse_id(request.conversation_id)?, &page).await?;
            let personas = self.personas_in(user_id, &members).await?;
            ok(ListRemovedMembersResponse { members, page: page.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn allow_removed_member(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AllowRemovedMemberRequest>,
    ) -> ServiceResult<AllowRemovedMemberResponse> {
        handle(async {
            Chat::allow_removed_member(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                parse_id(request.user_id)?,
            )
            .await?;
            ok(AllowRemovedMemberResponse::default())
        })
        .await
    }

    async fn preview_group_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, PreviewGroupInviteRequest>,
    ) -> ServiceResult<PreviewGroupInviteResponse> {
        handle(async {
            let viewer = ctx.maybe_user_id()?;
            ok(Chat::preview_group_invite(self, viewer, &ctx.client().ip, request.code).await?)
        })
        .await
    }

    async fn join_group_by_invite(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, JoinGroupByInviteRequest>,
    ) -> ServiceResult<JoinGroupByInviteResponse> {
        handle(async {
            ok(match self.join_by_invite(ctx.user_id()?, &ctx.client().ip, request.code, request.message).await? {
                Joined::Member(access) => {
                    let conversation = self.conversation_for(&access).await?;
                    JoinGroupByInviteResponse {
                        standing: GroupInviteStanding::GROUP_INVITE_STANDING_MEMBER.into(),
                        personas: self.personas_in(access.me.user_id, &conversation).await?,
                        conversation: conversation.into(),
                        ..Default::default()
                    }
                }
                Joined::Requested => JoinGroupByInviteResponse {
                    standing: GroupInviteStanding::GROUP_INVITE_STANDING_REQUESTED.into(),
                    ..Default::default()
                },
            })
        })
        .await
    }

    async fn cancel_group_join_request(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CancelGroupJoinRequestRequest>,
    ) -> ServiceResult<CancelGroupJoinRequestResponse> {
        handle(async {
            self.cancel_join_request(ctx.user_id()?, &ctx.client().ip, request.code).await?;
            ok(CancelGroupJoinRequestResponse::default())
        })
        .await
    }

    async fn list_group_join_requests(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListGroupJoinRequestsRequest>,
    ) -> ServiceResult<ListGroupJoinRequestsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let requests = self.list_join_requests(user_id, parse_id(request.conversation_id)?).await?;
            let personas = self.personas_in(user_id, &requests).await?;
            ok(ListGroupJoinRequestsResponse { requests, personas, ..Default::default() })
        })
        .await
    }

    async fn respond_to_group_join_request(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RespondToGroupJoinRequestRequest>,
    ) -> ServiceResult<RespondToGroupJoinRequestResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let member = self
                .respond_to_join_request(
                    user_id,
                    parse_id(request.conversation_id)?,
                    parse_id(request.user_id)?,
                    request.approve,
                )
                .await?;
            let personas = self.personas_in(user_id, &member).await?;
            ok(RespondToGroupJoinRequestResponse { member: member.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn list_group_invitations(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, ListGroupInvitationsRequest>,
    ) -> ServiceResult<ListGroupInvitationsResponse> {
        handle(async {
            let invitations = self.invitations_of(ctx.user_id()?, None).await?;
            ok(ListGroupInvitationsResponse { invitations, ..Default::default() })
        })
        .await
    }

    async fn respond_to_group_invitation(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RespondToGroupInvitationRequest>,
    ) -> ServiceResult<RespondToGroupInvitationResponse> {
        handle(async {
            let id = parse_id(request.conversation_id)?;
            let conversation = match self.respond_to_invitation(ctx.user_id()?, id, request.accept).await? {
                Some(access) => Some(self.conversation_for(&access).await?),
                None => None,
            };
            ok(RespondToGroupInvitationResponse { conversation: conversation.into(), ..Default::default() })
        })
        .await
    }

    async fn list_invited_to_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListInvitedToGroupRequest>,
    ) -> ServiceResult<ListInvitedToGroupResponse> {
        handle(async {
            let invited = self.list_invited(ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(ListInvitedToGroupResponse { invited, ..Default::default() })
        })
        .await
    }

    async fn withdraw_group_invitation(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, WithdrawGroupInvitationRequest>,
    ) -> ServiceResult<WithdrawGroupInvitationResponse> {
        handle(async {
            let (group, person) = (parse_id(request.conversation_id)?, parse_id(request.user_id)?);
            self.withdraw_invitation(ctx.user_id()?, group, person).await?;
            ok(WithdrawGroupInvitationResponse::default())
        })
        .await
    }
}
