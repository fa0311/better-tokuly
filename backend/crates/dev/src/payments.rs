//! Payments in coins from a person to an application's owner
//! (`AppPaymentService`; `docs/domains/dev.md`, "Payments").
//!
//! The application asks for a payment, which moves nothing. The person
//! confirms it in Tokuly's own sheet, with their session: no token of any
//! kind reaches the confirmation, so an application never pays its own
//! developer out of somebody's coins by itself. The coins then move through
//! the wallet's ledger (`ledger_tx::transfer`, with this domain's fee) in the
//! transaction that marks the row paid, and the owner gives them back whole
//! the same way (`ledger_tx::refund`).
//!
//! Tokuly does not know what was bought: a payment is a title, an amount and
//! a reference of the developer's own.
//!
//! The owner is not told who paid. Their side of the ledger hides the payer
//! (`Hides::Payer`), and a payment names the payer as the application knows
//! them (`Dev::app_user_id`).
use std::time::Duration;

use chrono::Utc;
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{api_tokens::ApiTokenKind, auth::AuthContext, events, prelude::*};
use tokuly_identity::users;
use tokuly_proto::dev::*;
use tokuly_wallet::ledger_tx::{self, Hides, Transfer};

use crate::{Dev, apps::AppRow, clean_name, clean_text, events::PaymentEvent, scopes};

/// How long a payment that was asked for can be confirmed.
const CONFIRM_MINUTES: i32 = 15;
/// Payments an account may be asked for a minute, whichever application asks.
const REQUESTS_PER_MINUTE: u32 = 30;
/// How long a payment nobody confirmed is kept after it ran out.
const UNPAID_KEPT: &str = "1 day";
const MAX_PAGE_SIZE: i64 = 100;
/// The ledger's reason: the wallet words its history lines from `dev`.
const REASON: &str = "dev.payment";

#[derive(Debug, Clone, sqlx::FromRow)]
struct PaymentRow {
    id: Uuid,
    app_id: Option<Uuid>,
    app_name: String,
    owner_id: Option<Uuid>,
    payer_id: Option<Uuid>,
    app_user_id: String,
    amount: i64,
    title: String,
    reference: String,
    state: String,
    entry_id: Option<Uuid>,
    net: Option<i64>,
    created_at: Time,
    expires_at: Time,
    paid_at: Option<Time>,
    refunded_at: Option<Time>,
}

const COLUMNS: &str = "p.id, p.app_id, p.app_name, p.owner_id, p.payer_id, p.app_user_id, p.amount, p.title, p.reference, \
     p.state, p.entry_id, p.net, p.created_at, p.expires_at, p.paid_at, p.refunded_at";

/// Which side of a payment reads it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Reader {
    Payer,
    Owner,
}

impl PaymentRow {
    fn state(&self) -> AppPaymentState {
        match self.state.as_str() {
            "paid" => AppPaymentState::APP_PAYMENT_STATE_PAID,
            "declined" => AppPaymentState::APP_PAYMENT_STATE_DECLINED,
            "refunded" => AppPaymentState::APP_PAYMENT_STATE_REFUNDED,
            _ if self.expires_at <= Utc::now() => AppPaymentState::APP_PAYMENT_STATE_EXPIRED,
            _ => AppPaymentState::APP_PAYMENT_STATE_REQUESTED,
        }
    }

    fn ledger_key(&self) -> String {
        format!("{REASON}:{}", self.id)
    }

    fn event(&self) -> Option<PaymentEvent> {
        Some(PaymentEvent {
            payment_id: self.id,
            app_id: self.app_id?,
            owner_id: self.owner_id?,
            app_user_id: self.app_user_id.clone(),
            amount: self.amount,
            net: self.net.unwrap_or_default(),
            title: self.title.clone(),
            reference: self.reference.clone(),
        })
    }
}

fn not_found() -> AppError {
    AppError::not_found("PAYMENT_NOT_FOUND", "payment not found")
}

/// 8 to 64 characters of what the ledger's own keys are made of.
fn check_key(key: &str) -> AppResult<&str> {
    ensure!(
        (8..=64).contains(&key.len())
            && key.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'_' | b':' | b'-')),
        invalid,
        "IDEMPOTENCY_KEY_INVALID",
        "the idempotency key is 8 to 64 letters, digits, '.', '_', ':' or '-'"
    );
    Ok(key)
}

/// What an application asks a person to pay.
struct Asked<'a> {
    amount: i64,
    title: &'a str,
    reference: &'a str,
    key: &'a str,
}

impl Dev {
    fn payments_on(&self) -> AppResult<()> {
        ensure!(self.cfg.app_payments, precondition, "PAYMENTS_OFF", "this server takes no payments to applications");
        Ok(())
    }

    async fn payment_protos(&self, rows: &[PaymentRow], reader: Reader) -> AppResult<Vec<AppPayment>> {
        let owners: Vec<Uuid> = rows.iter().filter_map(|row| row.owner_id).collect();
        let summaries = tokuly_identity::summaries(&self.core, &owners).await?;
        Ok(rows
            .iter()
            .map(|row| AppPayment {
                id: row.id.to_string(),
                app_id: row.app_id.map(|id| id.to_string()).unwrap_or_default(),
                app_name: row.app_name.clone(),
                developer: row.owner_id.map(|id| users::pick(&summaries, id)).into(),
                app_user_id: row.app_user_id.clone(),
                amount: row.amount,
                title: row.title.clone(),
                reference: row.reference.clone(),
                state: row.state().into(),
                created_at: ts(row.created_at),
                expires_at: ts(row.expires_at),
                paid_at: opt_ts(row.paid_at),
                refunded_at: opt_ts(row.refunded_at),
                net: if reader == Reader::Owner { row.net.unwrap_or_default() } else { 0 },
                ..Default::default()
            })
            .collect())
    }

    async fn payment_proto(&self, row: &PaymentRow, reader: Reader) -> AppResult<AppPayment> {
        Ok(self.payment_protos(std::slice::from_ref(row), reader).await?.remove(0))
    }

    async fn find_payment(&self, id: Uuid) -> AppResult<Option<PaymentRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {COLUMNS} FROM dev_app_payments p WHERE p.id = $1")))
            .bind(id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    /// The payment `payer` was asked for.
    async fn payment_of_payer(&self, id: Uuid, payer: Uuid) -> AppResult<PaymentRow> {
        self.find_payment(id).await?.filter(|row| row.payer_id == Some(payer)).ok_or_else(not_found)
    }

    /// Writes down that `app` asks `payer` for a payment. Nothing moves.
    async fn request_payment(&self, app: &AppRow, payer: Uuid, asked: Asked<'_>) -> AppResult<PaymentRow> {
        self.payments_on()?;
        let max = self.cfg.max_app_payment;
        ensure!((1..=max).contains(&asked.amount), invalid, "AMOUNT_INVALID", "a payment is 1 to {max} coins");
        let title = clean_name(asked.title, 80, "TITLE_INVALID", "the title")?;
        let reference = clean_text(asked.reference, 200, "REFERENCE_INVALID", "the reference")?;
        let key = check_key(asked.key)?;
        ensure!(app.owner_id != payer, invalid, "OWN_APPLICATION", "an application's owner does not pay themselves");
        // Each one opens a sheet in front of the person.
        self.core
            .cache
            .rate_limit(&format!("dev-app-payment:{payer}"), REQUESTS_PER_MINUTE, Duration::from_secs(60))
            .await?;
        let written: Option<PaymentRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO dev_app_payments AS p (app_id, app_name, owner_id, payer_id, app_user_id, amount, title, reference, client_key, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(mins => $10))
             ON CONFLICT (app_id, payer_id, client_key) DO NOTHING RETURNING {COLUMNS}"
        )))
        .bind(app.id)
        .bind(&app.name)
        .bind(app.owner_id)
        .bind(payer)
        .bind(self.app_user_id(app.id, payer))
        .bind(asked.amount)
        .bind(&title)
        .bind(&reference)
        .bind(key)
        .bind(CONFIRM_MINUTES)
        .fetch_optional(&self.core.db)
        .await?;
        if let Some(row) = written {
            return Ok(row);
        }
        // Asked before under this key: the same payment, or a key used for another.
        let before: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM dev_app_payments p WHERE p.app_id = $1 AND p.payer_id = $2 AND p.client_key = $3"
        )))
        .bind(app.id)
        .bind(payer)
        .bind(key)
        .fetch_optional(&self.core.db)
        .await?
        .ok_or_else(not_found)?;
        ensure!(
            before.amount == asked.amount && before.title == title && before.reference == reference,
            already_exists,
            "IDEMPOTENCY_KEY_REUSED",
            "this idempotency key was used for a different payment"
        );
        Ok(before)
    }

    /// The person pays: the coins reach the owner's earnings, minus the fee.
    async fn confirm_payment(&self, id: Uuid, payer: Uuid) -> AppResult<PaymentRow> {
        let asked = self.payment_of_payer(id, payer).await?;
        if asked.state == "paid" {
            return Ok(asked);
        }
        self.payments_on()?;
        let suspended = || AppError::denied("APP_SUSPENDED", "this application takes no payments now");
        let (Some(app_id), Some(owner)) = (asked.app_id, asked.owner_id) else { return Err(suspended()) };
        // Under the minimum age and held for its address are read here; the rest again below, held.
        let app = self.find_app(app_id).await?.filter(|app| app.is_usable(&self.identity)).ok_or_else(suspended)?;
        ensure!(app.owner_id == owner, denied, "APP_SUSPENDED", "this application takes no payments now");
        // Reads on the pool: before the transaction opens.
        let ceiling = ledger_tx::spending_ceiling(&self.core, payer).await?;

        let mut tx = self.core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        // This domain's rows first, then the accounts.
        let held: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM dev_app_payments p WHERE p.id = $1 AND p.payer_id = $2 FOR UPDATE"
        )))
        .bind(id)
        .bind(payer)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or_else(not_found)?;
        match held.state.as_str() {
            // The same confirmation arrived twice at once, and the other one paid.
            "paid" => return Ok(held),
            "declined" => bail!(precondition, "PAYMENT_DECLINED", "this payment was declined"),
            "refunded" => bail!(precondition, "PAYMENT_REFUNDED", "this payment was given back"),
            _ => {}
        }
        ensure!(
            held.expires_at > Utc::now(),
            precondition,
            "PAYMENT_EXPIRED",
            "this payment was not confirmed in time"
        );
        // Taken down or suspended since it was read: held until the coins have moved.
        let takes: Option<bool> = sqlx::query_scalar(
            "SELECT p.status = 'active' AND u.banned_at IS NULL AND u.deleted_at IS NULL
             FROM dev_apps p JOIN users u ON u.id = p.owner_id WHERE p.id = $1 AND p.owner_id = $2 FOR SHARE OF p",
        )
        .bind(app_id)
        .bind(owner)
        .fetch_optional(&mut *tx)
        .await?;
        if takes != Some(true) {
            return Err(suspended());
        }
        let key = held.ledger_key();
        let memo =
            serde_json::json!({ "payment_id": id, "app_id": app_id, "app_name": held.app_name, "title": held.title });
        let transfer = Transfer {
            from: payer,
            to: owner,
            amount: held.amount,
            fee_percent: self.cfg.app_payment_fee_percent,
            reason: REASON,
            key: &key,
            memo: &memo,
            hides: Hides::Payer,
        };
        let receipt = ledger_tx::transfer(&mut tx, transfer, ceiling).await?;
        let paid: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE dev_app_payments AS p SET state = 'paid', entry_id = $2, net = $3, paid_at = now() WHERE p.id = $1 RETURNING {COLUMNS}"
        )))
        .bind(id)
        .bind(receipt.entry_id)
        .bind(receipt.net)
        .fetch_one(&mut *tx)
        .await?;
        if let Some(event) = paid.event() {
            // No actor: the owner's webhook is told the payer as the application knows them, nothing else.
            events::emit(&mut *tx, "dev.payment.paid", Key::of("app", app_id), None, &event).await?;
        }
        tx.commit().await?;
        Ok(paid)
    }

    /// The person says no.
    async fn decline_payment(&self, id: Uuid, payer: Uuid) -> AppResult<PaymentRow> {
        let declined: Option<PaymentRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE dev_app_payments AS p SET state = 'declined' WHERE p.id = $1 AND p.payer_id = $2 AND p.state = 'requested'
             RETURNING {COLUMNS}"
        )))
        .bind(id)
        .bind(payer)
        .fetch_optional(&self.core.db)
        .await?;
        if let Some(row) = declined {
            return Ok(row);
        }
        let row = self.payment_of_payer(id, payer).await?;
        ensure!(row.state == "declined", precondition, "PAYMENT_PAID", "this payment was paid already");
        Ok(row)
    }

    /// The owner gives a payment back, whole.
    async fn refund_payment(&self, id: Uuid, owner: Uuid) -> AppResult<PaymentRow> {
        let mut tx = self.core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        let held: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM dev_app_payments p WHERE p.id = $1 AND p.owner_id = $2 FOR UPDATE"
        )))
        .bind(id)
        .bind(owner)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or_else(not_found)?;
        if held.state == "refunded" {
            return Ok(held);
        }
        let entry_id = held
            .entry_id
            .filter(|_| held.state == "paid")
            .ok_or_else(|| AppError::precondition("PAYMENT_NOT_PAID", "only a paid payment can be given back"))?;
        ledger_tx::refund(&mut tx, entry_id, "dev.payment.refunded").await?;
        let refunded: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE dev_app_payments AS p SET state = 'refunded', refunded_at = now() WHERE p.id = $1 RETURNING {COLUMNS}"
        )))
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
        if let Some(event) = refunded.event() {
            events::emit(&mut *tx, "dev.payment.refunded", Key::of("app", event.app_id), None, &event).await?;
        }
        tx.commit().await?;
        Ok(refunded)
    }

    /// Removes the payments nobody confirmed, a while after they ran out.
    pub(crate) async fn purge_unpaid_payments(&self) -> AppResult<u64> {
        let done = sqlx::query(sqlx::AssertSqlSafe(format!(
            "DELETE FROM dev_app_payments WHERE state IN ('requested', 'declined') AND expires_at < now() - interval '{UNPAID_KEPT}'"
        )))
        .execute(&self.core.db)
        .await?;
        Ok(done.rows_affected())
    }

    /// An account is erased: what it was asked for and did not pay goes, what
    /// it paid or was paid stays as bookkeeping without it, as in the wallet.
    pub(crate) async fn forget_payments_of(&self, tx: &mut sqlx::PgConnection, user_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM dev_app_payments WHERE payer_id = $1 AND state IN ('requested', 'declined')")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE dev_app_payments SET payer_id = NULL WHERE payer_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE dev_app_payments SET owner_id = NULL WHERE owner_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        Ok(())
    }
}

/// The caller as an application's owner: signed in, or scripting their own
/// account with a personal token. An application acting for its owner is not
/// its owner.
fn as_owner(auth: &AuthContext) -> Option<Uuid> {
    match &auth.api_token {
        None => Some(auth.user_id),
        Some(token) if token.kind == ApiTokenKind::Personal => Some(auth.user_id),
        Some(_) => None,
    }
}

#[protovalidate_buffa::connect_impl]
impl AppPaymentService for Dev {
    async fn request_app_payment(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RequestAppPaymentRequest>,
    ) -> ServiceResult<RequestAppPaymentResponse> {
        handle(async {
            let auth = ctx.auth()?;
            let payer = auth.user_id;
            let gone = || AppError::not_found("APP_NOT_FOUND", "application not found");
            let app = match &auth.api_token {
                // An application asks for itself, with the person's token of it.
                Some(token) => {
                    let app_id = token.app_id.ok_or_else(gone)?;
                    ensure!(
                        request.app_id.is_empty() || request.app_id == app_id.to_string(),
                        not_found,
                        "APP_NOT_FOUND",
                        "application not found"
                    );
                    self.find_app(app_id).await?.filter(|app| app.is_usable(&self.identity)).ok_or_else(gone)?
                }
                // Tokuly's own client asks for the mini app the person has open.
                None => {
                    let (_, opened) = self.openable_mini_app(request.app_id, payer, request.draft).await?;
                    let granted = self.allowed_scopes(&opened, payer).await?;
                    ensure!(
                        granted.iter().any(|scope| scope == scopes::WALLET_WRITE),
                        denied,
                        "MINI_APP_SCOPE_NOT_GRANTED",
                        "the person has not granted what this needs"
                    );
                    opened.app
                }
            };
            let asked = Asked {
                amount: request.amount,
                title: request.title,
                reference: request.reference,
                key: request.idempotency_key,
            };
            let row = self.request_payment(&app, payer, asked).await?;
            ok(RequestAppPaymentResponse {
                payment: self.payment_proto(&row, Reader::Payer).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_app_payment(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetAppPaymentRequest>,
    ) -> ServiceResult<GetAppPaymentResponse> {
        handle(async {
            let auth = ctx.auth()?;
            let id = Uuid::parse_str(request.id).map_err(|_| not_found())?;
            let row = self.find_payment(id).await?.ok_or_else(not_found)?;
            // The payer, signed in or through the application the payment is of; no other application's token.
            let payer = row.payer_id == Some(auth.user_id)
                && match &auth.api_token {
                    None => true,
                    Some(token) => {
                        token.app_id.is_some()
                            && token.app_id == row.app_id
                            && token.scopes.as_slice().iter().any(|scope| scope == scopes::WALLET_WRITE)
                    }
                };
            let reader = if payer {
                Reader::Payer
            } else if row.owner_id.is_some() && as_owner(auth) == row.owner_id {
                Reader::Owner
            } else {
                return Err(not_found());
            };
            ok(GetAppPaymentResponse { payment: self.payment_proto(&row, reader).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn confirm_app_payment(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ConfirmAppPaymentRequest>,
    ) -> ServiceResult<ConfirmAppPaymentResponse> {
        handle(async {
            let payer = ctx.require_session()?.user_id;
            let id = Uuid::parse_str(request.id).map_err(|_| not_found())?;
            let row = self.confirm_payment(id, payer).await?;
            ok(ConfirmAppPaymentResponse {
                payment: self.payment_proto(&row, Reader::Payer).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn decline_app_payment(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeclineAppPaymentRequest>,
    ) -> ServiceResult<DeclineAppPaymentResponse> {
        handle(async {
            let payer = ctx.require_session()?.user_id;
            let id = Uuid::parse_str(request.id).map_err(|_| not_found())?;
            let row = self.decline_payment(id, payer).await?;
            ok(DeclineAppPaymentResponse {
                payment: self.payment_proto(&row, Reader::Payer).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn refund_app_payment(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RefundAppPaymentRequest>,
    ) -> ServiceResult<RefundAppPaymentResponse> {
        handle(async {
            let owner = as_owner(ctx.auth()?).ok_or_else(not_found)?;
            let id = Uuid::parse_str(request.id).map_err(|_| not_found())?;
            let row = self.refund_payment(id, owner).await?;
            ok(RefundAppPaymentResponse {
                payment: self.payment_proto(&row, Reader::Owner).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_app_payments(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAppPaymentsRequest>,
    ) -> ServiceResult<ListAppPaymentsResponse> {
        handle(async {
            let gone = || AppError::not_found("APP_NOT_FOUND", "application not found");
            let owner = as_owner(ctx.auth()?).ok_or_else(gone)?;
            let app = self.owned_app(Uuid::parse_str(request.app_id).map_err(|_| gone())?, owner).await?;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            let after: Option<Uuid> = page.decode()?;
            let mut rows: Vec<PaymentRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT {COLUMNS} FROM dev_app_payments p
                 WHERE p.app_id = $1 AND p.state IN ('paid', 'refunded') AND ($2::uuid IS NULL OR p.id < $2)
                 ORDER BY p.id DESC LIMIT $3"
            )))
            .bind(app.id)
            .bind(after)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| row.id);
            ok(ListAppPaymentsResponse {
                payments: self.payment_protos(&rows, Reader::Owner).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }
}
