//! `E2eeService`: thin RPC handlers over [`crate::e2ee`].
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::chat::*;

use crate::Chat;

#[protovalidate_buffa::connect_impl]
impl E2eeService for Chat {
    async fn upload_key_bundle(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UploadKeyBundleRequest>,
    ) -> ServiceResult<UploadKeyBundleResponse> {
        handle(async {
            let req = request.to_owned_message();
            let response = Chat::upload_key_bundle(self, ctx.user_id()?, &req).await?;
            ok(response)
        })
        .await
    }

    async fn get_key_bundle(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetKeyBundleRequest>,
    ) -> ServiceResult<GetKeyBundleResponse> {
        handle(async {
            let devices = Chat::key_bundles(self, ctx.user_id()?, parse_id(request.user_id)?).await?;
            ok(GetKeyBundleResponse { devices, ..Default::default() })
        })
        .await
    }

    async fn get_pre_key_count(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetPreKeyCountRequest>,
    ) -> ServiceResult<GetPreKeyCountResponse> {
        handle(async {
            let devices = Chat::pre_key_counts(self, ctx.user_id()?).await?;
            ok(GetPreKeyCountResponse { devices, ..Default::default() })
        })
        .await
    }

    async fn enable_room_e2ee(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, EnableRoomE2eeRequest>,
    ) -> ServiceResult<EnableRoomE2eeResponse> {
        handle(async {
            let conversation =
                Chat::enable_room_e2ee(self, ctx.user_id()?, parse_id(request.conversation_id)?).await?;
            ok(EnableRoomE2eeResponse { conversation: conversation.into(), ..Default::default() })
        })
        .await
    }
}
