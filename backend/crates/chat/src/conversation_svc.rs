//! `ConversationService`: thin RPC handlers. Each one authenticates the
//! caller, parses the request and delegates to the module that owns the
//! behaviour (and the authorization that goes with it).
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::{chat::*, common::PageRequestView, media::AssetPurpose};

use crate::{
    Chat, content,
    conversations::{NewGroup, Settings, Start},
    reactions::MAX_PINNED_MESSAGES,
    state::PreferenceChange,
};

/// A page request with this RPC's default and maximum size.
pub(crate) fn page_of(page: Option<&PageRequestView<'_>>, default: i64, max: i64) -> Page {
    match page {
        Some(page) => Page::new(page.limit, page.cursor, default, max),
        None => Page::new(0, "", default, max),
    }
}

impl Chat {
    /// Limits and optional features of this server.
    pub async fn capabilities(&self, user_id: Uuid) -> AppResult<Capabilities> {
        let seconds = |value: i64| value.clamp(0, i64::from(i32::MAX)) as i32;
        Ok(Capabilities {
            max_text_length: content::MAX_TEXT_CHARS as i32,
            max_attachments: content::MAX_ATTACHMENTS as i32,
            max_group_members: self.cfg.max_group_members,
            edit_window_seconds: seconds(self.cfg.edit_window_seconds),
            request_message_limit: self.cfg.request_message_limit,
            max_pinned_messages: MAX_PINNED_MESSAGES as i32,
            pov_answer_seconds: seconds(self.cfg.pov_answer_seconds),
            pov_reply_seconds: seconds(self.cfg.pov_reply_seconds),
            calls_enabled: self.livekit.is_some(),
            ring_seconds: seconds(self.cfg.ring_seconds),
            assist_enabled: self.assist_enabled_for(user_id).await?,
            secret_talk_enabled: self.cfg.e2ee_enabled,
            max_secret_group_members: self.cfg.e2ee_max_group_members,
            max_secret_attachment_bytes: tokuly_media::max_upload_bytes(
                &self.core,
                AssetPurpose::ASSET_PURPOSE_CHAT_SECRET,
            ),
            ..Default::default()
        })
    }
}

#[protovalidate_buffa::connect_impl]
impl ConversationService for Chat {
    async fn get_capabilities(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetCapabilitiesRequest>,
    ) -> ServiceResult<GetCapabilitiesResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            ok(GetCapabilitiesResponse { capabilities: self.capabilities(user_id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn open_direct(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, OpenDirectRequest>,
    ) -> ServiceResult<OpenDirectResponse> {
        handle(async {
            let access = self.open_direct_as(ctx.user_id()?, parse_id(request.user_id)?).await?;
            ok(OpenDirectResponse { conversation: self.conversation_for(&access).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn create_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateGroupRequest>,
    ) -> ServiceResult<CreateGroupResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let members = parse_ids(&req.member_ids)?;
            let access = self
                .create_group(
                    user_id,
                    &members,
                    NewGroup::Named {
                        name: &req.name,
                        icon_asset_id: &req.icon_asset_id,
                        anonymous: req.anonymous,
                        start: Start {
                            emoji: &req.emoji,
                            members_can_invite: req.members_can_invite,
                            asks_first: req.asks_first,
                            links_for_friends: req.links_for_friends,
                            owner_can_close: req.owner_can_close,
                        },
                    },
                )
                .await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(CreateGroupResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn get_conversation(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetConversationRequest>,
    ) -> ServiceResult<GetConversationResponse> {
        handle(async {
            let access = self.access(ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            let conversation_id = access.conv.id;
            let open_pov_request = self.open_pov(conversation_id).await?.map(|request| request.to_proto());
            let active_call = match self.live_call(conversation_id).await? {
                Some(call) => Some(self.call_to_proto(&call).await?),
                None => None,
            };
            let conversation = self.conversation_for(&access).await?;
            ok(GetConversationResponse {
                personas: self.personas_in(access.me.user_id, &conversation).await?,
                conversation: conversation.into(),
                read_cursors: self.read_cursors(&access).await?,
                present_user_ids: self.present_users_for(&access).await?.iter().map(Uuid::to_string).collect(),
                open_pov_request: open_pov_request.into(),
                active_call: active_call.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_conversations(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListConversationsRequest>,
    ) -> ServiceResult<ListConversationsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let filter = request.filter.as_known().unwrap_or(ConversationFilter::CONVERSATION_FILTER_INBOX);
            let page = page_of(request.page.as_option(), 30, 100);
            let (conversations, page) = self.list_conversations(user_id, filter, &page).await?;
            let personas = self.personas_in(user_id, &conversations).await?;
            ok(ListConversationsResponse { conversations, page: page.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn update_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateGroupRequest>,
    ) -> ServiceResult<UpdateGroupResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let access = self
                .update_group(
                    user_id,
                    parse_id(&req.conversation_id)?,
                    req.name.as_deref(),
                    req.icon_asset_id.as_deref(),
                    req.emoji.as_deref(),
                    Settings {
                        approval: req.join_approval,
                        members_can_invite: req.members_can_invite,
                        only_managers_post: req.only_managers_post,
                        members_hidden: req.members_hidden,
                        slow_mode_seconds: req.slow_mode_seconds,
                        asks_first: req.asks_first,
                        links_for_friends: req.links_for_friends,
                        owner_can_close: req.owner_can_close,
                    },
                )
                .await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(UpdateGroupResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn set_disappearing(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetDisappearingRequest>,
    ) -> ServiceResult<SetDisappearingResponse> {
        handle(async {
            let access = self
                .set_disappearing(ctx.user_id()?, parse_id(request.conversation_id)?, request.after_seconds)
                .await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(SetDisappearingResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn list_members(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMembersRequest>,
    ) -> ServiceResult<ListMembersResponse> {
        handle(async {
            let page = page_of(request.page.as_option(), 50, 100);
            let user_id = ctx.user_id()?;
            let (members, page) = self.list_members(user_id, parse_id(request.conversation_id)?, &page).await?;
            let personas = self.personas_in(user_id, &members).await?;
            ok(ListMembersResponse { members, page: page.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn add_members(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AddMembersRequest>,
    ) -> ServiceResult<AddMembersResponse> {
        handle(async {
            let auth = ctx.auth()?;
            let req = request.to_owned_message();
            let (access, added, invited_count) =
                self.add_members(auth, parse_id(&req.conversation_id)?, &parse_ids(&req.user_ids)?).await?;
            ok(AddMembersResponse {
                conversation: self.conversation_for(&access).await?.into(),
                added,
                invited_count,
                ..Default::default()
            })
        })
        .await
    }

    async fn remove_member(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveMemberRequest>,
    ) -> ServiceResult<RemoveMemberResponse> {
        handle(async {
            let access = self
                .remove_member(ctx.user_id()?, parse_id(request.conversation_id)?, parse_id(request.user_id)?)
                .await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(RemoveMemberResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn set_member_role(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetMemberRoleRequest>,
    ) -> ServiceResult<SetMemberRoleResponse> {
        handle(async {
            let role = request.role.as_known().unwrap_or(MemberRole::MEMBER_ROLE_UNSPECIFIED);
            let user_id = ctx.user_id()?;
            let member = self
                .set_member_role(user_id, parse_id(request.conversation_id)?, parse_id(request.user_id)?, role)
                .await?;
            let personas = self.personas_in(user_id, &member).await?;
            ok(SetMemberRoleResponse { member: member.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn silence_member(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SilenceMemberRequest>,
    ) -> ServiceResult<SilenceMemberResponse> {
        handle(async {
            let req = request.to_owned_message();
            let user_id = ctx.user_id()?;
            let member = Chat::silence_member(
                self,
                user_id,
                parse_id(&req.conversation_id)?,
                parse_id(&req.user_id)?,
                req.silenced,
                req.silenced_until.as_option().map(from_ts),
            )
            .await?;
            let personas = self.personas_in(user_id, &member).await?;
            ok(SilenceMemberResponse { member: member.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn leave_conversation(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, LeaveConversationRequest>,
    ) -> ServiceResult<LeaveConversationResponse> {
        handle(async {
            Chat::leave_conversation(self, ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(LeaveConversationResponse::default())
        })
        .await
    }

    async fn close_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CloseGroupRequest>,
    ) -> ServiceResult<CloseGroupResponse> {
        handle(async {
            Chat::close_group(self, ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(CloseGroupResponse::default())
        })
        .await
    }

    async fn update_persona(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdatePersonaRequest>,
    ) -> ServiceResult<UpdatePersonaResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let access = Chat::update_persona(
                self,
                user_id,
                parse_id(&req.conversation_id)?,
                req.name.as_deref(),
                req.emoji.as_deref(),
                req.color,
            )
            .await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(UpdatePersonaResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn get_personas(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetPersonasRequest>,
    ) -> ServiceResult<GetPersonasResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let ids = parse_ids(&req.persona_ids)?;
            let personas = Chat::get_personas(self, user_id, parse_id(&req.conversation_id)?, &ids).await?;
            ok(GetPersonasResponse { personas, ..Default::default() })
        })
        .await
    }

    async fn update_preferences(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdatePreferencesRequest>,
    ) -> ServiceResult<UpdatePreferencesResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let change = PreferenceChange {
                pinned: req.pinned,
                muted: req.muted,
                muted_until: req.muted_until.as_option().map(from_ts),
                archived: req.archived,
            };
            let access = Chat::update_preferences(self, user_id, parse_id(&req.conversation_id)?, change).await?;
            let conversation = self.conversation_for(&access).await?;
            let personas = self.personas_in(access.me.user_id, &conversation).await?;
            ok(UpdatePreferencesResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn hide_conversation(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, HideConversationRequest>,
    ) -> ServiceResult<HideConversationResponse> {
        handle(async {
            Chat::hide_conversation(self, ctx.user_id()?, parse_id(request.conversation_id)?, request.clear_history)
                .await?;
            ok(HideConversationResponse::default())
        })
        .await
    }

    async fn withdraw_request(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, WithdrawRequestRequest>,
    ) -> ServiceResult<WithdrawRequestResponse> {
        handle(async {
            Chat::withdraw_request(self, ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(WithdrawRequestResponse::default())
        })
        .await
    }

    async fn respond_to_request(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RespondToRequestRequest>,
    ) -> ServiceResult<RespondToRequestResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let accepted =
                Chat::respond_to_request(self, user_id, parse_id(request.conversation_id)?, request.accept).await?;
            let conversation = match accepted {
                Some(access) => Some(self.conversation_for(&access).await?),
                None => None,
            };
            let personas = self.personas_in(user_id, &conversation).await?;
            ok(RespondToRequestResponse { conversation: conversation.into(), personas, ..Default::default() })
        })
        .await
    }

    async fn mark_read(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MarkReadRequest>,
    ) -> ServiceResult<MarkReadResponse> {
        handle(async {
            let state = Chat::mark_read(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                parse_opt_id(request.message_id)?,
            )
            .await?;
            ok(MarkReadResponse { state: state.into(), ..Default::default() })
        })
        .await
    }

    async fn set_marked_unread(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetMarkedUnreadRequest>,
    ) -> ServiceResult<SetMarkedUnreadResponse> {
        handle(async {
            let state = Chat::set_marked_unread(
                self,
                ctx.user_id()?,
                parse_id(request.conversation_id)?,
                request.marked_unread,
            )
            .await?;
            ok(SetMarkedUnreadResponse { state: state.into(), ..Default::default() })
        })
        .await
    }

    async fn get_unread_counts(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetUnreadCountsRequest>,
    ) -> ServiceResult<GetUnreadCountsResponse> {
        handle(async { ok(self.unread_counts(ctx.user_id()?).await?) }).await
    }
}
