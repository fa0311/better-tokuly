//! `AccessBlockService`: who may not sign up or in, by address or mail
//! domain. Needs the `moderator` role.
use std::net::IpAddr;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_identity::access_blocks::{self, SIGN_INS_DAYS, Target};
use tokuly_proto::admin::*;

use crate::{
    Admin,
    access_blocks::{Wanted, block_duration},
    audit::Audit,
    staff::{Staff, note_text, reason_text},
};

fn own_address(staff: &Staff) -> Option<IpAddr> {
    staff.ip.parse().ok()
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
            let needs_confirmation: Vec<_> = self
                .block_risks(&staff, &wanted.target)
                .await?
                .into_iter()
                .filter(|risk| !request.confirmed.iter().any(|c| c.as_known() == Some(*risk)))
                .map(Into::into)
                .collect();
            if !needs_confirmation.is_empty() {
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
            Audit::by(&staff, "user.addresses_viewed").user(target.id).record(&self.core.db).await?;
            let own = own_address(&staff);
            let addresses = self
                .identity
                .sign_in_networks(target.id)
                .await?
                .into_iter()
                .map(|network| {
                    let address = network.target()?;
                    Ok(SignInAddress {
                        own: address.covers(own, None),
                        address: address.to_string(),
                        last_signed_in_at: ts(network.last_signed_in_at),
                        other_accounts: i32::try_from(network.other_accounts).unwrap_or(i32::MAX),
                        blocked: network.blocked,
                        blocked_until: opt_ts(network.blocked_until),
                        ..Default::default()
                    })
                })
                .collect::<AppResult<_>>()?;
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
            let own = own_address(&staff);
            ensure!(
                request.own_address_confirmed || !wanted.iter().any(|target| target.covers(own, None)),
                precondition,
                "OWN_ADDRESS_NOT_CONFIRMED",
                "you are at one of these addresses yourself; confirm that it is to be blocked"
            );
            let blocks = self.block_addresses(&staff, wanted, request.covers_sign_in, duration).await?;
            ok(BlockSuspendedUserAddressesResponse {
                blocks: self.blocks_to_proto(&blocks).await?,
                ..Default::default()
            })
        })
        .await
    }
}
