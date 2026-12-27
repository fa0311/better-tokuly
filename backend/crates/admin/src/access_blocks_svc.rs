//! `AccessBlockService`: who may not sign up or in, by address or mail
//! domain. Needs the `moderator` role.
use buffa::EnumValue;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind},
};
use tokuly_identity::access_blocks::{self, SIGN_INS_DAYS, Target};
use tokuly_proto::admin::*;

use crate::{
    Admin,
    access_blocks::{Wanted, block_duration},
    staff::{Staff, note_text, reason_text},
};

/// The risks among `risks` the caller did not accept.
fn unconfirmed(risks: Vec<AccessBlockRisk>, confirmed: &[EnumValue<AccessBlockRisk>]) -> Vec<AccessBlockRisk> {
    risks.into_iter().filter(|risk| !confirmed.iter().any(|c| c.as_known() == Some(*risk))).collect()
}

#[protovalidate_buffa::connect_impl]
impl AccessBlockService for Admin {
    async fn list_access_blocks(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAccessBlocksRequest>,
    ) -> ServiceResult<ListAccessBlocksResponse> {
        handle(async {
            Staff::moderator(&ctx)?;
            let page = Page::from_view(request.page.as_option(), 100);
            let mut rows = access_blocks::list(&self.core.db, request.ended, &page).await?;
            let info = page.finish(&mut rows, |r| r.id);
            ok(ListAccessBlocksResponse {
                blocks: self.blocks_to_proto(&rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn create_access_block(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreateAccessBlockRequest>,
    ) -> ServiceResult<CreateAccessBlockResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let request = request.to_owned_message();
            let wanted = Wanted {
                target: Target::parse(&request.target)?,
                covers_sign_in: request.covers_sign_in,
                reason: reason_text(&request.reason, true)?,
                duration: match request.duration_seconds {
                    0 => None,
                    seconds => Some(block_duration(seconds)?),
                },
            };
            let target = wanted.target.to_string();
            let needs_confirmation = unconfirmed(self.block_risks(&staff, &wanted.target).await?, &request.confirmed);
            if !needs_confirmation.is_empty() {
                let needs_confirmation = needs_confirmation.into_iter().map(Into::into).collect();
                // A question back: nothing has changed yet.
                staff.change.set();
                return ok(CreateAccessBlockResponse { needs_confirmation, target, ..Default::default() });
            }
            let block = self.create_block(&staff, &wanted).await?;
            ok(CreateAccessBlockResponse {
                block: self.blocks_to_proto(&[block]).await?.pop().into(),
                target,
                ..Default::default()
            })
        })
        .await
    }

    async fn lift_access_block(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, LiftAccessBlockRequest>,
    ) -> ServiceResult<LiftAccessBlockResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let note = note_text(request.note)?;
            let block = self.lift_block(Some(&staff), parse_id(request.id)?, &note).await?;
            ok(LiftAccessBlockResponse {
                block: self.blocks_to_proto(&[block]).await?.pop().into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_suspended_user_addresses(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListSuspendedUserAddressesRequest>,
    ) -> ServiceResult<ListSuspendedUserAddressesResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let target = self.suspended_target(&staff, parse_id(request.user_id)?).await?;
            self.limit_address_looks(&staff).await?;
            self.core.staff_looks.record(&ctx, Look::at_person(LookKind::UserAddresses, target.id)).await?;
            let mut addresses = Vec::new();
            for network in self.identity.sign_in_networks(target.id).await? {
                let address = network.target()?;
                addresses.push(SignInAddress {
                    risks: self.block_risks(&staff, &address).await?.into_iter().map(Into::into).collect(),
                    address: address.to_string(),
                    last_signed_in_at: ts(network.last_signed_in_at),
                    other_accounts: i32::try_from(network.other_accounts).unwrap_or(i32::MAX),
                    blocked: network.blocked,
                    blocked_until: opt_ts(network.blocked_until),
                    ..Default::default()
                });
            }
            ok(ListSuspendedUserAddressesResponse { addresses, days: SIGN_INS_DAYS, ..Default::default() })
        })
        .await
    }

    async fn block_suspended_user_addresses(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, BlockSuspendedUserAddressesRequest>,
    ) -> ServiceResult<BlockSuspendedUserAddressesResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let request = request.to_owned_message();
            let duration = block_duration(request.duration_seconds)?;
            let user = self.suspended_target(&staff, parse_id(&request.user_id)?).await?;
            // The answer says whether an address is one of theirs: that is a look too.
            self.limit_address_looks(&staff).await?;
            let offered = self
                .identity
                .sign_in_networks(user.id)
                .await?
                .iter()
                .map(|network| network.target())
                .collect::<AppResult<Vec<_>>>()?;
            let wanted: Vec<Target> =
                offered.into_iter().filter(|target| request.addresses.contains(&target.to_string())).collect();
            // Whatever else is typed here is not known to be theirs.
            ensure!(
                request.addresses.iter().all(|address| wanted.iter().any(|target| target.to_string() == *address)),
                invalid,
                "ADDRESS_NOT_OFFERED",
                "this account did not sign in from that address lately"
            );
            for target in &wanted {
                ensure!(
                    unconfirmed(self.block_risks(&staff, target).await?, &request.confirmed).is_empty(),
                    precondition,
                    "BLOCK_RISK_NOT_CONFIRMED",
                    "one of these addresses is your own or this server's network; confirm that it is to be blocked"
                );
            }
            let blocks = self.block_addresses(&staff, wanted, request.covers_sign_in, duration).await?;
            ok(BlockSuspendedUserAddressesResponse {
                blocks: self.blocks_to_proto(&blocks).await?,
                ..Default::default()
            })
        })
        .await
    }
}
