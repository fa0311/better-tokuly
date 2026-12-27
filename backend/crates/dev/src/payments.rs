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
//! A mini app's person confirms in a sheet over it. Any other application sends
//! the person to Tokuly's page for the payment ([`Dev::confirm_url`]), which
//! shows the same and sends them back to a redirect address the application
//! registered ([`Dev::way_back`]).
//!
//! In their own draft, in developer mode, an owner tries a payment: a trial
//! goes the same way and never reaches the ledger. Whether a payment is one is
//! decided once, when it is asked for ([`Dev::is_trial`]), and the table holds
//! that a trial is somebody's payment to themselves and has no ledger entry.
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

use crate::{Dev, apps::AppRow, events::PaymentEvent, oauth::leads_to, scopes};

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
    trial: bool,
    redirect_uri: Option<String>,
}

const COLUMNS: &str = "p.id, p.app_id, p.app_name, p.owner_id, p.payer_id, p.app_user_id, p.amount, p.title, p.reference, \
     p.state, p.entry_id, p.net, p.created_at, p.expires_at, p.paid_at, p.refunded_at, p.trial, p.redirect_uri";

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
            trial: self.trial,
            title: self.title.clone(),
            reference: self.reference.clone(),
        })
    }
}

fn not_found() -> AppError {
    AppError::not_found("PAYMENT_NOT_FOUND", "payment not found")
}

/// What an application asks a person to pay, as the rules of `RequestAppPaymentRequest` let it through.
struct Asked<'a> {
    amount: i64,
    title: &'a str,
    reference: &'a str,
    key: &'a str,
    /// Where the person goes after their answer, if anywhere.
    redirect_uri: Option<&'a str>,
}

/// Where a payment leads once the person answered it on Tokuly's page.
#[derive(Default)]
struct WayBack {
    /// What the page says before they answer. Empty: nowhere.
    host: String,
    /// The address, once there is an answer or the time ran out.
    url: String,
}

/// `redirect_uri` with what became of the payment, beside any query of its own (RFC 6749 section 3.1.2).
/// `None` while the payment waits for the person.
fn with_outcome(redirect_uri: &str, payment: Uuid, state: AppPaymentState) -> Option<String> {
    let state = match state {
        AppPaymentState::APP_PAYMENT_STATE_PAID => "paid",
        AppPaymentState::APP_PAYMENT_STATE_DECLINED => "declined",
        AppPaymentState::APP_PAYMENT_STATE_EXPIRED => "expired",
        AppPaymentState::APP_PAYMENT_STATE_REFUNDED => "refunded",
        AppPaymentState::APP_PAYMENT_STATE_REQUESTED | AppPaymentState::APP_PAYMENT_STATE_UNSPECIFIED => return None,
    };
    let mut url = url::Url::parse(redirect_uri).ok()?;
    url.query_pairs_mut().append_pair("payment_id", &payment.to_string()).append_pair("payment_state", state);
    Some(url.into())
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
                trial: row.trial,
                ..Default::default()
            })
            .collect())
    }

    async fn payment_proto(&self, row: &PaymentRow, reader: Reader) -> AppResult<AppPayment> {
        Ok(self.payment_protos(std::slice::from_ref(row), reader).await?.remove(0))
    }

    /// Tokuly's page where the person answers a payment.
    fn confirm_url(&self, id: Uuid) -> String {
        self.core.web_url(&tokuly_core::pages::pay(id))
    }

    /// Where the payer goes after their answer. The address was the application's when it asked; it is held
    /// against what is registered now, so one that was taken out since, as after a break-in, leads nobody there.
    async fn way_back(&self, row: &PaymentRow) -> AppResult<WayBack> {
        let (Some(app_id), Some(uri)) = (row.app_id, row.redirect_uri.as_deref()) else {
            return Ok(WayBack::default());
        };
        match self.check_redirect(app_id, uri).await {
            Ok(()) => {
                Ok(WayBack { host: leads_to(uri), url: with_outcome(uri, row.id, row.state()).unwrap_or_default() })
            }
            Err(error) if matches!(error.reason.as_ref(), "REDIRECT_URI_MISMATCH" | "CLIENT_NOT_FOUND") => {
                Ok(WayBack::default())
            }
            Err(error) => Err(error),
        }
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

    /// Whether a payment of `payer` to `app` is a trial. `draft`: the draft of the mini app is what they have open,
    /// which [`Dev::openable_mini_app`] lets its owner do alone, in developer mode.
    fn is_trial(app: &AppRow, payer: Uuid, draft: bool) -> AppResult<bool> {
        match (app.owner_id == payer, draft) {
            (true, true) => Ok(true),
            (false, false) => Ok(false),
            (true, false) => {
                Err(AppError::invalid("OWN_APPLICATION", "an application's owner does not pay themselves"))
            }
            (false, true) => Err(AppError::not_found("MINI_APP_NOT_FOUND", "mini app not found")),
        }
    }

    /// Writes down that `app` asks `payer` for a payment. Nothing moves.
    async fn request_payment(&self, app: &AppRow, payer: Uuid, draft: bool, asked: Asked<'_>) -> AppResult<PaymentRow> {
        self.payments_on()?;
        let max = self.cfg.max_app_payment;
        // Of less nothing would reach the owner.
        let least = ledger_tx::least_with_fee(self.cfg.app_payment_fee_percent);
        ensure!(
            (least..=max).contains(&asked.amount),
            invalid,
            "AMOUNT_INVALID",
            "a payment is {least} to {max} coins"
        );
        let (title, reference) = (asked.title.trim(), asked.reference.trim());
        ensure!(!title.is_empty(), invalid, "TITLE_INVALID", "a payment has a title");
        let trial = Self::is_trial(app, payer, draft)?;
        if let Some(uri) = asked.redirect_uri {
            self.check_redirect(app.id, uri).await?;
        }
        // Each one opens a sheet in front of the person.
        self.core
            .cache
            .rate_limit(&format!("dev-app-payment:{payer}"), REQUESTS_PER_MINUTE, Duration::from_secs(60))
            .await?;
        let written: Option<PaymentRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO dev_app_payments AS p (app_id, app_name, owner_id, payer_id, app_user_id, amount, title, reference, client_key, expires_at, trial, redirect_uri)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(mins => $10), $11, $12)
             ON CONFLICT (app_id, payer_id, client_key) DO NOTHING RETURNING {COLUMNS}"
        )))
        .bind(app.id)
        .bind(&app.name)
        .bind(app.owner_id)
        .bind(payer)
        .bind(self.app_user_id(app.id, payer))
        .bind(asked.amount)
        .bind(title)
        .bind(reference)
        .bind(asked.key)
        .bind(CONFIRM_MINUTES)
        .bind(trial)
        .bind(asked.redirect_uri)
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
        .bind(asked.key)
        .fetch_optional(&self.core.db)
        .await?
        .ok_or_else(not_found)?;
        ensure!(
            before.amount == asked.amount
                && before.title == title
                && before.reference == reference
                && before.redirect_uri.as_deref() == asked.redirect_uri,
            already_exists,
            "IDEMPOTENCY_KEY_REUSED",
            "this idempotency key was used for a different payment"
        );
        Ok(before)
    }

    /// The person pays: the coins reach the owner's earnings, minus the fee. Of a trial nothing moves.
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
        // Taken down or suspended since it was read. The application first, held until the coins have moved, then the
        // payment: the order in which deleting the application takes them.
        let takes: Option<bool> = sqlx::query_scalar(
            "SELECT p.status = 'active' AND u.banned_at IS NULL AND u.deleted_at IS NULL
             FROM dev_apps p JOIN users u ON u.id = p.owner_id WHERE p.id = $1 AND p.owner_id = $2 FOR SHARE OF p",
        )
        .bind(app_id)
        .bind(owner)
        .fetch_optional(&mut *tx)
        .await?;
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
        if takes != Some(true) {
            return Err(suspended());
        }
        let (entry_id, net) = if held.trial {
            // Turned off since it was asked for: the draft is closed to its owner too.
            let on: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM dev_developer_modes WHERE user_id = $1)")
                .bind(payer)
                .fetch_one(&mut *tx)
                .await?;
            ensure!(on, precondition, "DEVELOPER_MODE_OFF", "a payment is tried in developer mode only");
            (None, 0)
        } else {
            let key = held.ledger_key();
            let memo = serde_json::json!({ "payment_id": id, "app_id": app_id, "app_name": held.app_name, "title": held.title });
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
            (Some(receipt.entry_id), receipt.net)
        };
        let paid: PaymentRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE dev_app_payments AS p SET state = 'paid', entry_id = $2, net = $3, paid_at = now() WHERE p.id = $1 RETURNING {COLUMNS}"
        )))
        .bind(id)
        .bind(entry_id)
        .bind(net)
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
        match row.state.as_str() {
            "declined" => Ok(row),
            "refunded" => bail!(precondition, "PAYMENT_REFUNDED", "this payment was given back"),
            _ => bail!(precondition, "PAYMENT_PAID", "this payment was paid already"),
        }
    }

    /// The owner gives a payment back, whole. Of a trial nothing moved, and nothing does.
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
        ensure!(held.state == "paid", precondition, "PAYMENT_NOT_PAID", "only a paid payment can be given back");
        // A paid payment without an entry is a trial: the table holds it (`dev_app_payments_moved`).
        if let Some(entry_id) = held.entry_id {
            ledger_tx::refund(&mut tx, entry_id, "dev.payment.refunded").await?;
        }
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
            let (app, draft) = match &auth.api_token {
                // An application asks for itself, with the person's token of it. No draft is open that Tokuly knows of.
                Some(token) => {
                    let app_id = token.app_id.ok_or_else(gone)?;
                    ensure!(
                        request.app_id.is_empty() || request.app_id == app_id.to_string(),
                        not_found,
                        "APP_NOT_FOUND",
                        "application not found"
                    );
                    let app =
                        self.find_app(app_id).await?.filter(|app| app.is_usable(&self.identity)).ok_or_else(gone)?;
                    (app, false)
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
                    (opened.app, opened.draft)
                }
            };
            let asked = Asked {
                amount: request.amount,
                title: request.title,
                reference: request.reference,
                key: request.idempotency_key,
                redirect_uri: (!request.redirect_uri.is_empty()).then_some(request.redirect_uri),
            };
            let row = self.request_payment(&app, payer, draft, asked).await?;
            ok(RequestAppPaymentResponse {
                confirm_url: self.confirm_url(row.id),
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
            let mut answer =
                GetAppPaymentResponse { payment: self.payment_proto(&row, reader).await?.into(), ..Default::default() };
            if reader == Reader::Payer && auth.api_token.is_none() {
                let app = match row.app_id {
                    Some(app_id) => self.find_public_app(app_id).await?,
                    None => None,
                };
                let back = self.way_back(&row).await?;
                answer.app = app.into();
                answer.redirect_host = back.host;
                answer.redirect_url = back.url;
            }
            ok(answer)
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
                redirect_url: self.way_back(&row).await?.url,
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
                redirect_url: self.way_back(&row).await?.url,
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
