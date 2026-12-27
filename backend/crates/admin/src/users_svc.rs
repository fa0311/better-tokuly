//! `UserAdminService`: account administration. Needs the `moderator` role,
//! except `SetUserRoles` which needs `admin`.
use chrono::Utc;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{
    outbound,
    prelude::*,
    staff_looks::{Look, LookKind, at_nobody},
};
use tokuly_proto::admin::*;

use crate::{
    Admin,
    accounts::{ROLES, UserFilter, UserQuery, normalize_roles},
    actions::ActionFilter,
    audit::Audit,
    first_page, notices,
    sanctions::{Sanction, Target, lock_admin_roles},
    staff::{Staff, note_text, reason_text, suspension_duration},
};

/// Moderation log entries included with `GetUser`.
const RECENT_ACTIONS: i64 = 10;

#[protovalidate_buffa::connect_impl]
impl UserAdminService for Admin {
    async fn search_users(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SearchUsersRequest>,
    ) -> ServiceResult<SearchUsersResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let role = request.role.trim();
            ensure!(role.is_empty() || ROLES.contains(&role), invalid, "ROLE_INVALID", "unknown role {role:?}");
            let filter = UserFilter {
                query: UserQuery::parse(request.query)?,
                state: request.state.as_known().unwrap_or(AccountState::ACCOUNT_STATE_UNSPECIFIED),
                role: role.to_owned(),
                verified_only: request.verified_only,
            };
            let page = Page::from_view(request.page.as_option(), 100);
            let (rows, info) = self.search_accounts(&filter, &page).await?;
            if matches!(filter.query, UserQuery::Email(_)) {
                let found: Vec<Look> = rows.iter().map(|row| Look::at_person(LookKind::UserByMail, row.id)).collect();
                self.core.staff_looks.record_each(&ctx, &found).await?;
            } else {
                at_nobody(&ctx);
            }
            ok(SearchUsersResponse {
                users: self.accounts_listed(&staff, &rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_user(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetUserRequest>,
    ) -> ServiceResult<GetUserResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let user_id = parse_id(request.user_id)?;
            let user = self.admin_user(&staff, user_id).await?;
            self.core.staff_looks.record(&ctx, Look::at_person(LookKind::User, user_id)).await?;
            let history = ActionFilter { target_user_id: Some(user_id), ..Default::default() };
            let (actions, _) = self.list_actions(&staff, &history, &first_page(RECENT_ACTIONS)).await?;
            ok(GetUserResponse {
                user: user.into(),
                moderation: self.moderation_summary(&staff, user_id, None).await?.into(),
                // Not what was done about an anonymous post: here it would say whose post that was.
                recent_actions: self.log_listed(&staff, &actions).await?,
                ..Default::default()
            })
        })
        .await
    }

    async fn warn_user(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, WarnUserRequest>,
    ) -> ServiceResult<WarnUserResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let reason = reason_text(request.reason, true)?;
            let note = note_text(request.note)?;
            let target = self.target(parse_id(request.user_id)?).await?;
            Self::check_may_sanction(&staff, &target)?;
            self.limit_sanctions(&staff).await?;
            let mut tx = self.core.db.begin().await?;
            let action = self
                .warn(&mut tx, &staff, &target, Sanction::direct(&reason, &note, self.cfg.moderation_appeal_days))
                .await?;
            tx.commit().await?;
            ok(WarnUserResponse { action: self.action_to_proto(&action).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn suspend_user(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SuspendUserRequest>,
    ) -> ServiceResult<SuspendUserResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let reason = reason_text(request.reason, true)?;
            let note = note_text(request.note)?;
            // Exactly one of "permanent" and a duration, so a forgotten
            // duration can never turn into a permanent ban.
            let expires_at = match (request.permanent, request.suspension_seconds) {
                (true, 0) => None,
                (false, seconds) => Some(Utc::now() + suspension_duration(seconds)?),
                (true, _) => bail!(invalid, "SUSPENSION_DURATION_INVALID", "a permanent ban takes no duration"),
            };
            let target = self.target(parse_id(request.user_id)?).await?;
            Self::check_may_sanction(&staff, &target)?;
            self.limit_sanctions(&staff).await?;
            let mut tx = self.core.db.begin().await?;
            let (action, changed) = self
                .suspend(
                    &mut tx,
                    &staff,
                    &target,
                    Sanction::direct(&reason, &note, self.cfg.moderation_appeal_days),
                    expires_at,
                )
                .await?;
            self.mail_suspension(&mut tx, &target, &action).await?;
            tx.commit().await?;
            self.after_suspension(&target, changed).await;
            ok(SuspendUserResponse {
                user: self.admin_user(&staff, target.id).await?.into(),
                action: self.action_to_proto(&action).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn unsuspend_user(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UnsuspendUserRequest>,
    ) -> ServiceResult<UnsuspendUserResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let note = note_text(request.note)?;
            let target = self.target(parse_id(request.user_id)?).await?;
            ensure!(target.banned_at.is_some(), precondition, "USER_NOT_SUSPENDED", "this account is not suspended");
            // A moderator must not undo what an admin imposed on a staff account.
            ensure!(
                staff.may_sanction(&target.roles),
                denied,
                "TARGET_IS_STAFF",
                "only admins can act on staff accounts"
            );
            self.lift_suspension(&staff, &target, &note).await?;
            ok(UnsuspendUserResponse { user: self.admin_user(&staff, target.id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn set_user_verified(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetUserVerifiedRequest>,
    ) -> ServiceResult<SetUserVerifiedResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let note = note_text(request.note)?;
            let target = self.target(parse_id(request.user_id)?).await?;
            // The badge says Tokuly vouches for the account: a moderator does not
            // hand it to themselves or a colleague, nor take it from an admin.
            ensure!(
                staff.may_sanction(&target.roles),
                denied,
                "TARGET_IS_STAFF",
                "only admins can change the badge of staff accounts"
            );
            let mut tx = self.core.db.begin().await?;
            let was_verified =
                tokuly_identity::moderation::set_verified_on(&mut tx, target.id, request.verified).await?;
            Audit::by(&staff, "user.verified_changed")
                .user(target.id)
                .reason(note)
                .before(serde_json::json!({ "verified": was_verified }))
                .after(serde_json::json!({ "verified": request.verified }))
                .record(&mut *tx)
                .await?;
            tx.commit().await?;
            ok(SetUserVerifiedResponse { user: self.admin_user(&staff, target.id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn preview_user_birthdate(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, PreviewUserBirthdateRequest>,
    ) -> ServiceResult<PreviewUserBirthdateResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let target = self.target(parse_id(request.user_id)?).await?;
            Self::check_may_correct_birthdate(&staff, &target)?;
            let birthdate = tokuly_identity::users::validate_birthdate(request.birthdate, 0, Utc::now().date_naive())?;
            let correction = self.identity.preview_correction(target.id, birthdate).await?;
            self.core.staff_looks.record(&ctx, Look::at_person(LookKind::User, target.id)).await?;
            ok(PreviewUserBirthdateResponse {
                age: correction.age as i32,
                nothing_changes: correction.now == correction.then,
                too_young: correction.then.too_young,
                min_age: self.identity.min_age() as i32,
                minor: correction.then.minor,
                payouts: correction.then.payouts == Some(true),
                payout_age: correction.payout_age.unwrap_or(0) as i32,
                ..Default::default()
            })
        })
        .await
    }

    async fn set_user_birthdate(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetUserBirthdateRequest>,
    ) -> ServiceResult<SetUserBirthdateResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let note = note_text(request.note)?;
            ensure!(!note.is_empty(), invalid, "NOTE_INVALID", "say what the birthdate is known from");
            let target = self.target(parse_id(request.user_id)?).await?;
            Self::check_may_correct_birthdate(&staff, &target)?;
            // Any age: a date under the minimum age is how an account found
            // to be too young is held until that birthday.
            let birthdate = tokuly_identity::users::validate_birthdate(request.birthdate, 0, Utc::now().date_naive())?;
            // Such a date shuts the account out as a suspension does: it
            // counts against the same limit.
            self.limit_sanctions(&staff).await?;
            let mut tx = self.core.db.begin().await?;
            let stored =
                self.identity.correct_birthdate_on(&mut tx, target.id, birthdate, Some(staff.id), &note).await?;
            if stored.replaced {
                // The dates are in identity's record, for a case about the
                // person (`Admin::case_birthdate`), and not in the log.
                Audit::by(&staff, "user.birthdate_changed").user(target.id).reason(note).record(&mut *tx).await?;
                outbound::notify(&mut *tx, &notices::birthdate_corrected(target.id)).await?;
            } else {
                staff.change.set();
            }
            tx.commit().await?;
            self.identity.account_changed(stored.changed).await;
            ok(SetUserBirthdateResponse {
                user: self.admin_user(&staff, target.id).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn set_user_roles(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetUserRolesRequest>,
    ) -> ServiceResult<SetUserRolesResponse> {
        handle(async {
            let staff = Staff::admin(&ctx)?;
            let request = request.to_owned_message();
            let roles = normalize_roles(&request.roles)?;
            let note = note_text(&request.note)?;
            let target_id = parse_id(&request.user_id)?;
            // Keeps at least one admin around: the last one cannot step down.
            ensure!(target_id != staff.id || roles.iter().any(|r| r == "admin"), denied, "CANNOT_DEMOTE_SELF", "you cannot remove your own admin role");
            // Role changes take turns, and each checks under the lock that the
            // caller still is an admin: the role was read when the request
            // began, so two admins demoting each other at once would otherwise both
            // succeed and leave nobody to manage the deployment.
            let mut tx = self.core.db.begin().await?;
            lock_admin_roles(&mut tx).await?;
            let still_admin: bool = sqlx::query_scalar(
                "SELECT EXISTS(SELECT 1 FROM users WHERE id = $1 AND 'admin' = ANY(roles) AND deleted_at IS NULL AND banned_at IS NULL)",
            )
            .bind(staff.id)
            .fetch_one(&mut *tx)
            .await?;
            ensure!(still_admin, denied, "FORBIDDEN", "requires role admin");
            let target = Target::load(&mut *tx, target_id).await?;
            let changed = tokuly_identity::moderation::set_roles_on(&mut tx, target.id, &roles).await?;
            Audit::by(&staff, "user.roles_changed")
                .user(target.id)
                .reason(note)
                .before(serde_json::json!({ "roles": target.roles }))
                .after(serde_json::json!({ "roles": roles }))
                .record(&mut *tx)
                .await?;
            tx.commit().await?;
            // A removed role is gone from the next request on, and with it the streams it opened.
            self.identity.account_changed(changed).await;
            ok(SetUserRolesResponse { user: self.admin_user(&staff, target.id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn revoke_user_sessions(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RevokeUserSessionsRequest>,
    ) -> ServiceResult<RevokeUserSessionsResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let note = note_text(request.note)?;
            let target = self.target(parse_id(request.user_id)?).await?;
            ensure!(
                target.id == staff.id || staff.may_sanction(&target.roles),
                denied,
                "TARGET_IS_STAFF",
                "only admins can act on staff accounts"
            );
            let mut tx = self.core.db.begin().await?;
            let sessions = tokuly_identity::sessions::revoke_sessions_on(&mut tx, target.id, None).await?;
            let revoked = sessions.count();
            Audit::by(&staff, "user.sessions_revoked")
                .user(target.id)
                .reason(note)
                .after(serde_json::json!({ "revoked": revoked }))
                .record(&mut *tx)
                .await?;
            tx.commit().await?;
            self.identity.sessions_revoked(sessions).await?;
            ok(RevokeUserSessionsResponse { revoked_count: revoked as i32, ..Default::default() })
        })
        .await
    }
}
