//! `OverlayService`: OBS widgets.
use std::time::Duration;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::live::{overlay_settings::Widget, *};
use tokuly_video::channels;

use crate::{
    Live, chat, overlay_addresses,
    overlays::{self, OverlayEdit},
    polls, streams,
};

impl Live {
    /// Counted for each access, so that an application does not use up how
    /// often the person may change their overlays.
    async fn count_overlay_edit(&self, ctx: &RequestContext) -> AppResult<()> {
        let auth = ctx.auth()?;
        let whose = auth.api_token.as_ref().map_or(auth.user_id, |token| token.id);
        self.core.cache.rate_limit(&format!("live-overlay-edit:{whose}"), 120, Duration::from_secs(60)).await
    }
}

#[protovalidate_buffa::connect_impl]
impl OverlayService for Live {
    async fn list_overlay_presets(
        &self,
        _ctx: RequestContext,
        _request: ServiceRequest<'_, ListOverlayPresetsRequest>,
    ) -> ServiceResult<ListOverlayPresetsResponse> {
        handle(async { ok(ListOverlayPresetsResponse { presets: overlays::presets_proto(), ..Default::default() }) })
            .await
    }

    async fn list_overlays(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListOverlaysRequest>,
    ) -> ServiceResult<ListOverlaysResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let channel = channels::require_owned_ref(core, user_id, request.channel_id).await?;
            let rows = overlays::of_channel(core, channel.id).await?;
            let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
            let addresses = self.addresses(&ctx, channel.id, &ids).await?;
            let overlays = rows
                .iter()
                .filter_map(|row| addresses.get(&row.id).map(|address| row.to_proto(core, Some(address))))
                .collect::<AppResult<Vec<_>>>()?;
            ok(ListOverlaysResponse { overlays, ..Default::default() })
        })
        .await
    }

    async fn create_overlay(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateOverlayRequest>,
    ) -> ServiceResult<CreateOverlayResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let channel = channels::require_owned_ref(core, user_id, &req.channel_id).await?;
            let kind = overlays::validate_kind(req.kind)?;
            let edit = OverlayEdit {
                name: Some(req.name),
                preset: Some(req.preset),
                custom_css: Some(req.custom_css),
                settings: req.settings.into_option(),
                reset_goal: false,
            };
            let (row, address) = self.add_overlay(&ctx, &channel, kind, edit).await?;
            ok(CreateOverlayResponse {
                overlay: Some(row.to_proto(core, Some(&address))?).into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn update_overlay(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateOverlayRequest>,
    ) -> ServiceResult<UpdateOverlayResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let row = overlays::find_owned(core, user_id, &req.overlay_id).await?;
            // Every change makes the open widget reload.
            self.count_overlay_edit(&ctx).await?;
            let edit = OverlayEdit {
                name: req.name,
                preset: req.preset,
                custom_css: req.custom_css,
                settings: req.settings.into_option(),
                reset_goal: req.reset_goal,
            };
            let updated = self.change_overlay(&row, edit).await?;
            let addresses = self.addresses(&ctx, updated.channel_id, &[updated.id]).await?;
            let address = addresses.get(&updated.id).ok_or_else(overlays::not_found)?;
            ok(UpdateOverlayResponse {
                overlay: Some(updated.to_proto(core, Some(address))?).into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn delete_overlay(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteOverlayRequest>,
    ) -> ServiceResult<DeleteOverlayResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let row = overlays::find_owned(&self.core, user_id, request.overlay_id).await?;
            self.remove_overlay(&row).await?;
            ok(DeleteOverlayResponse::default())
        })
        .await
    }

    async fn rotate_overlay_token(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RotateOverlayTokenRequest>,
    ) -> ServiceResult<RotateOverlayTokenResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let row = overlays::find_owned(core, user_id, request.overlay_id).await?;
            self.count_overlay_edit(&ctx).await?;
            let address = self.renew_address(&ctx, &row).await?;
            ok(RotateOverlayTokenResponse {
                overlay: Some(row.to_proto(core, Some(&address))?).into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_overlay(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetOverlayRequest>,
    ) -> ServiceResult<GetOverlayResponse> {
        handle(async {
            let core = &self.core;
            core.cache.rate_limit(&format!("live-overlay:{}", ctx.client().ip), 120, Duration::from_secs(60)).await?;
            let token = request.token.trim();
            let (row, address) = overlay_addresses::find(core, token).await?.ok_or_else(overlays::not_found)?;
            let channel = channels::summaries(core, &[row.channel_id]).await?.remove(&row.channel_id);
            let stream = streams::current_of_channel(core, row.channel_id).await?;
            let settings = row.settings();
            let mut response = GetOverlayResponse {
                overlay: Some(row.to_proto(core, None)?).into(),
                css: row.css(),
                channel: channel.into(),
                realtime_topic: address.topic(),
                goal: overlays::goal_progress(core, &row).await?.into(),
                ..Default::default()
            };
            if let Some(stream) = &stream {
                response.stream = Some(streams::summary(core, stream).await?).into();
                match &settings.widget {
                    Some(Widget::ChatBox(chat_box)) => {
                        let mut recent =
                            chat::list(core, stream.id, None, &[], i64::from(chat_box.max_messages.clamp(1, 50)))
                                .await?;
                        recent.reverse();
                        response.recent_messages = chat::to_protos(core, stream, &recent).await?;
                    }
                    Some(Widget::Poll(poll_widget)) => {
                        let poll = match polls::open_of(core, stream.id).await? {
                            Some(open) => Some(open),
                            None if poll_widget.hide_when_idle => None,
                            None => polls::latest_of(core, stream.id).await?,
                        };
                        response.poll = poll.map(|poll| poll.to_proto(0)).into();
                    }
                    _ => {}
                }
            }
            ok(response)
        })
        .await
    }

    async fn send_test_alert(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SendTestAlertRequest>,
    ) -> ServiceResult<SendTestAlertResponse> {
        handle(async {
            let core = &self.core;
            let user_id = ctx.user_id()?;
            let channel = channels::require_owned_ref(core, user_id, request.channel_id).await?;
            let kind = request
                .kind
                .as_known()
                .ok_or_else(|| AppError::invalid("ALERT_KIND_INVALID", "unknown kind of alert"))?;
            core.cache.rate_limit(&format!("live-test-alert:{user_id}"), 30, Duration::from_secs(60)).await?;
            ok(SendTestAlertResponse {
                overlay_count: self.play_test_alert(&channel, kind).await?,
                ..Default::default()
            })
        })
        .await
    }
}
