//! `SystemService`: server stats, the audit log and the dead letters.
//! Every RPC needs the `admin` role.
use std::time::Duration;

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{
    dead_letters::Found,
    events,
    prelude::*,
    staff_looks::{Look, LookKind, at_nobody},
    to_end,
};
use tokuly_proto::admin::*;

use crate::{
    Admin,
    audit::{Audit, AuditFilter},
    logs::UntoldDays,
    staff::Staff,
};

/// Most dead letters one `ListDeadLetters` returns.
const LIST_LIMIT: usize = 200;
/// How long one `RedriveDeadLetters` works; what it did not get to is in its
/// answer. Well within what a browser and a proxy wait for.
const REDRIVE_WITHIN: Duration = Duration::from_secs(20);
/// A consumer name is short; a longer prefix matches nothing.
const MAX_PREFIX_CHARS: usize = 100;

#[protovalidate_buffa::connect_impl]
impl SystemService for Admin {
    async fn get_server_stats(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetServerStatsRequest>,
    ) -> ServiceResult<GetServerStatsResponse> {
        handle(async {
            let staff = Staff::admin(&ctx)?;
            // The snapshot runs several full-table counts; keep a dashboard
            // left on auto-refresh from hammering the database.
            self.core.cache.rate_limit(&format!("admin-stats:{}", staff.id), 30, Duration::from_secs(60)).await?;
            ok(self.server_stats().await?)
        })
        .await
    }

    async fn list_audit_log(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAuditLogRequest>,
    ) -> ServiceResult<ListAuditLogResponse> {
        handle(async {
            let staff = Staff::admin(&ctx)?;
            let request = request.to_owned_message();
            let filter = AuditFilter {
                actor_id: parse_opt_id(&request.actor_id)?,
                action: request.action.trim().to_owned(),
                target_type: request.target_type.trim().to_owned(),
                target_id: request.target_id.trim().to_owned(),
                target_user_id: parse_opt_id(&request.target_user_id)?,
                since: request.since.as_option().map(from_ts),
                until: request.until.as_option().map(from_ts),
            };
            if let (Some(since), Some(until)) = (filter.since, filter.until) {
                ensure!(since < until, invalid, "TIME_RANGE_INVALID", "`since` must be before `until`");
            }
            let untold = match self.audited_person(&filter).await? {
                Some(person) => {
                    self.core.staff_looks.record(&ctx, Look::at_person(LookKind::UserAudit, person)).await?;
                    self.untold_days_of(&staff, person).await?
                }
                None => {
                    at_nobody(&ctx);
                    UntoldDays::default()
                }
            };
            let page = Page::from_request(request.page.as_option(), 200);
            let mut rows = self.list_audit(&staff, &filter, &untold, &page).await?;
            let info = page.finish(&mut rows, |r| (r.shown_at, r.id));
            ok(ListAuditLogResponse {
                entries: self.audit_entries(&staff, rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }
    async fn list_dead_letters(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListDeadLettersRequest>,
    ) -> ServiceResult<ListDeadLettersResponse> {
        handle(async {
            let staff = Staff::admin(&ctx)?;
            // Every listing reads the stream message by message.
            self.core
                .cache
                .rate_limit(&format!("admin-dead-letters:{}", staff.id), 30, Duration::from_secs(60))
                .await?;
            let request = request.to_owned_message();
            let prefix = consumer_prefix(&request.consumer_prefix)?;
            let limit =
                usize::try_from(request.limit).ok().filter(|n| (1..=LIST_LIMIT).contains(n)).unwrap_or(LIST_LIMIT);
            let found = self.core.dead_letters(prefix, limit).await?;
            ok(ListDeadLettersResponse {
                letters: found.into_iter().map(dead_letter_to_proto).collect(),
                total: i64::try_from(self.core.dead_letter_count().await?).unwrap_or(i64::MAX),
                ..Default::default()
            })
        })
        .await
    }

    async fn redrive_dead_letters(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RedriveDeadLettersRequest>,
    ) -> ServiceResult<RedriveDeadLettersResponse> {
        handle(async {
            let staff = Staff::admin(&ctx)?;
            self.core
                .cache
                .rate_limit(&format!("admin-dead-letters-redrive:{}", staff.id), 10, Duration::from_secs(60))
                .await?;
            let request = request.to_owned_message();
            let prefix = consumer_prefix(&request.consumer_prefix)?;
            let (core, prefix) = (self.core.clone(), prefix.map(str::to_owned));
            // What was sent is in the audit log, also when nobody waits for the answer any more.
            let done = to_end(async move {
                let done = core.redrive_dead_letters(prefix.as_deref(), REDRIVE_WITHIN).await?;
                Audit::by(&staff, "dead_letters.redriven")
                    .dead_letters(prefix.as_deref().unwrap_or_default())
                    .after(serde_json::json!({ "sent": done.sent, "failed": done.failed, "left": done.left }))
                    .record(&core.db)
                    .await?;
                Ok(done)
            })
            .await?;
            ok(RedriveDeadLettersResponse {
                sent: done.sent as i64,
                failed: done.failed as i64,
                left: done.left as i64,
                ..Default::default()
            })
        })
        .await
    }
}

/// The consumer filter of a request: `None` for every consumer.
fn consumer_prefix(raw: &str) -> AppResult<Option<&str>> {
    let prefix = raw.trim();
    ensure!(
        prefix.chars().count() <= MAX_PREFIX_CHARS,
        invalid,
        "CONSUMER_PREFIX_TOO_LONG",
        "a consumer name is at most {MAX_PREFIX_CHARS} characters"
    );
    Ok((!prefix.is_empty()).then_some(prefix))
}

/// A dead letter as staff see it: where and why, not what it carried. An
/// event names its ID and time; a job nothing more.
fn dead_letter_to_proto(Found { id, letter }: Found) -> DeadLetter {
    let event = events::parse_subject(&letter.subject)
        .is_some()
        .then(|| serde_json::from_value::<tokuly_core::events::Event>(letter.payload.clone()).ok())
        .flatten();
    DeadLetter {
        id,
        consumer: letter.consumer,
        subject: letter.subject,
        error: letter.error,
        deliveries: letter.deliveries,
        died_at: ts(letter.died_at),
        event_id: event.as_ref().map(|e| e.id.to_string()).unwrap_or_default(),
        occurred_at: opt_ts(event.map(|e| e.occurred_at)),
        ..Default::default()
    }
}
