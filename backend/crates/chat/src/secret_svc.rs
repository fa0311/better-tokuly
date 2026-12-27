//! `SecretTalkService`: thin RPC handlers over [`crate::secret`].
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::chat::*;

use crate::{
    Chat,
    conversations::NewGroup,
    secret::{CommitIn, KeyPackageIn, key_package_invalid},
};

/// The caller, who must be signed in with a session: a device belongs to a
/// session, and an API token has none.
fn session(ctx: &RequestContext) -> AppResult<&tokuly_core::auth::AuthContext> {
    ctx.require_session()
}

#[protovalidate_buffa::connect_impl]
impl SecretTalkService for Chat {
    async fn start_secret_talk(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, StartSecretTalkRequest>,
    ) -> ServiceResult<StartSecretTalkResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let access = self.start_secret_talk(auth.user_id, parse_id(request.user_id)?).await?;
            ok(StartSecretTalkResponse {
                conversation: self.conversation_for(&access).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn start_secret_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, StartSecretGroupRequest>,
    ) -> ServiceResult<StartSecretGroupResponse> {
        handle(async {
            let auth = session(&ctx)?;
            self.ensure_secret_enabled()?;
            let members = request.member_ids.iter().map(|id| parse_id(id)).collect::<AppResult<Vec<Uuid>>>()?;
            let access = self.create_group(auth.user_id, &members, NewGroup::Secret).await?;
            ok(StartSecretGroupResponse {
                conversation: self.conversation_for(&access).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn register_device(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RegisterDeviceRequest>,
    ) -> ServiceResult<RegisterDeviceResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let device = self.register_device(auth, request.signature_key).await?;
            ok(RegisterDeviceResponse { device: device.to_proto(auth.session_id).into(), ..Default::default() })
        })
        .await
    }

    async fn list_devices(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, ListDevicesRequest>,
    ) -> ServiceResult<ListDevicesResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let devices = self.list_devices(auth.user_id).await?;
            ok(ListDevicesResponse {
                devices: devices.iter().map(|device| device.to_proto(auth.session_id)).collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn upload_key_packages(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UploadKeyPackagesRequest>,
    ) -> ServiceResult<UploadKeyPackagesResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let req = request.to_owned_message();
            let packages = req
                .key_packages
                .into_iter()
                .map(|new| {
                    let expires_at = from_ts(new.expires_at.as_option().ok_or_else(key_package_invalid)?);
                    Ok(KeyPackageIn { data: new.key_package, expires_at })
                })
                .collect::<AppResult<Vec<KeyPackageIn>>>()?;
            let ids = self.upload_key_packages(auth, parse_id(&req.device_id)?, &packages, req.replace).await?;
            ok(UploadKeyPackagesResponse {
                key_package_ids: ids.iter().map(Uuid::to_string).collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_group(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetGroupRequest>,
    ) -> ServiceResult<GetGroupResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let group = self.secret_group(auth.user_id, parse_id(request.conversation_id)?).await?;
            ok(GetGroupResponse {
                epoch: group.epoch,
                devices: group
                    .devices
                    .into_iter()
                    .map(|device| GroupDevice {
                        device_id: device.id.to_string(),
                        user_id: device.user_id.to_string(),
                        signature_key: device.signature_key,
                        created_at: ts(device.created_at),
                        addable: device.addable,
                        ..Default::default()
                    })
                    .collect(),
                open: group.open,
                name_digest: group.name_digest.unwrap_or_default(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_device_keys(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListDeviceKeysRequest>,
    ) -> ServiceResult<ListDeviceKeysResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let devices = request.device_ids.iter().map(|id| parse_id(id)).collect::<AppResult<Vec<Uuid>>>()?;
            let keys = self.list_device_keys(auth.user_id, parse_id(request.conversation_id)?, &devices).await?;
            ok(ListDeviceKeysResponse {
                keys: keys
                    .into_iter()
                    .map(|key| DeviceKey {
                        device_id: key.device_id.to_string(),
                        user_id: key.user_id.to_string(),
                        signature_key: key.signature_key,
                        ..Default::default()
                    })
                    .collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn claim_key_packages(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ClaimKeyPackagesRequest>,
    ) -> ServiceResult<ClaimKeyPackagesResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let targets = request.device_ids.iter().map(|id| parse_id(id)).collect::<AppResult<Vec<Uuid>>>()?;
            let claimed = self
                .claim_key_packages(auth, parse_id(request.conversation_id)?, parse_id(request.device_id)?, &targets)
                .await?;
            ok(ClaimKeyPackagesResponse {
                key_packages: claimed
                    .into_iter()
                    .map(|claimed| ClaimedKeyPackage {
                        device_id: claimed.device_id.to_string(),
                        key_package_id: claimed.key_package_id.to_string(),
                        key_package: claimed.data,
                        ..Default::default()
                    })
                    .collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn commit(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CommitRequest>,
    ) -> ServiceResult<CommitResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let new = CommitIn {
                epoch: request.epoch,
                data: request.commit.to_vec(),
                restart: request.restart,
                device_ids: request.device_ids.iter().map(|id| parse_id(id)).collect::<AppResult<Vec<Uuid>>>()?,
                welcome: request.welcome.to_vec(),
                welcomed: request
                    .welcomed
                    .iter()
                    .map(|added| Ok((parse_id(added.device_id)?, parse_id(added.key_package_id)?)))
                    .collect::<AppResult<Vec<(Uuid, Uuid)>>>()?,
                name_digest: (!request.name_digest.is_empty()).then(|| request.name_digest.to_vec()),
            };
            let epoch = self
                .secret_commit(auth, parse_id(request.conversation_id)?, parse_id(request.device_id)?, &new)
                .await?;
            ok(CommitResponse { epoch, ..Default::default() })
        })
        .await
    }

    async fn report_epoch(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ReportEpochRequest>,
    ) -> ServiceResult<ReportEpochResponse> {
        handle(async {
            let auth = session(&ctx)?;
            self.report_epoch(auth, parse_id(request.conversation_id)?, parse_id(request.device_id)?, request.epoch)
                .await?;
            ok(ReportEpochResponse::default())
        })
        .await
    }

    async fn list_commits(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListCommitsRequest>,
    ) -> ServiceResult<ListCommitsResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let commits =
                self.list_commits(auth.user_id, parse_id(request.conversation_id)?, request.from_epoch).await?;
            ok(ListCommitsResponse {
                commits: commits
                    .into_iter()
                    .map(|commit| GroupCommit {
                        epoch: commit.epoch,
                        commit: commit.data,
                        device_id: commit.device_id.map(|id| id.to_string()).unwrap_or_default(),
                        device_ids: commit.device_ids.iter().map(Uuid::to_string).collect(),
                        restart: commit.restart,
                        name_digest: commit.name_digest.unwrap_or_default(),
                        ..Default::default()
                    })
                    .collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_welcomes(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListWelcomesRequest>,
    ) -> ServiceResult<ListWelcomesResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let welcomes = self.list_welcomes(auth, parse_id(request.device_id)?).await?;
            ok(ListWelcomesResponse {
                welcomes: welcomes
                    .into_iter()
                    .map(|welcome| GroupWelcome {
                        conversation_id: welcome.conversation_id.to_string(),
                        epoch: welcome.epoch,
                        key_package_id: welcome.key_package_id.to_string(),
                        welcome: welcome.data,
                        ..Default::default()
                    })
                    .collect(),
                ..Default::default()
            })
        })
        .await
    }

    async fn delete_welcome(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteWelcomeRequest>,
    ) -> ServiceResult<DeleteWelcomeResponse> {
        handle(async {
            let auth = session(&ctx)?;
            self.delete_welcome(auth, parse_id(request.device_id)?, parse_id(request.conversation_id)?).await?;
            ok(DeleteWelcomeResponse::default())
        })
        .await
    }

    async fn send_encrypted(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SendEncryptedRequest>,
    ) -> ServiceResult<SendEncryptedResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let req = request.to_owned_message();
            let (access, row, duplicate) = self.send_encrypted(auth, &req).await?;
            let message = self.render_for(&access, std::slice::from_ref(&row)).await?.pop();
            ok(SendEncryptedResponse { message: message.into(), duplicate, ..Default::default() })
        })
        .await
    }

    async fn get_encrypted_attachments(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetEncryptedAttachmentsRequest>,
    ) -> ServiceResult<GetEncryptedAttachmentsResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let attachments = self.encrypted_attachments(auth.user_id, parse_id(request.message_id)?).await?;
            ok(GetEncryptedAttachmentsResponse { attachments, ..Default::default() })
        })
        .await
    }

    async fn list_unsent(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListUnsentRequest>,
    ) -> ServiceResult<ListUnsentResponse> {
        handle(async {
            let auth = session(&ctx)?;
            let (unsent, has_more) =
                self.list_unsent(auth.user_id, parse_id(request.conversation_id)?, request.after).await?;
            ok(ListUnsentResponse {
                last: unsent.last().map_or(request.after, |(number, _)| *number),
                message_ids: unsent.iter().map(|(_, message_id)| message_id.to_string()).collect(),
                has_more,
                ..Default::default()
            })
        })
        .await
    }
}
