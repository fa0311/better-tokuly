//! Changing a birthdate: the one path, whoever asks.
//!
//! - The person gives one where there was none ([`Identity::give_birthdate`]).
//! - The person corrects it themselves, once, and only where no limit turns
//!   with it, now or sooner than it would have ([`age::corrects_alone`]).
//!   Everything else they ask for waits for
//!   a moderator ([`Identity::change_birthdate`], [`Identity::decide_birthdate_on`]):
//!   `identity.birthdate.asked` opens a case in the admin domain, which decides.
//! - A moderator corrects it of their own accord ([`Identity::correct_birthdate_on`]).
//!
//! While a change waits, `users.birthdate` is the later of the two dates and
//! `users.birthdate_oldest` the earlier: every limit is as strict as either
//! asks for, and the person is a fellow minor to nobody unless they are a
//! minor by both ([`AgeBand::between`]). What is shown as their birthday stays
//! the date on record (`users.birthdate_shown`).
//!
//! All of them write through `Identity::write_birthdate`, on the caller's
//! transaction: the dates, the defaults of a minor for whoever starts as one,
//! what answers given too young are worth, `identity.user.birthdate_given`
//! for every domain that keeps something decided by the age, and
//! `identity.user.reach_narrowed` where what strangers began across 18 ends. What was
//! changed or refused, by whom and why, is kept in `birthdate_changes`: for a
//! case about the person ([`Identity::birthdate_record`]) and their own data
//! export, nowhere else.
use chrono::{Duration, NaiveDate, Utc};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};
use tokuly_proto::identity::{BirthdateChangeRoute, BirthdateLimits, BirthdateState, WaitingBirthdate};

use crate::{
    Identity,
    age::{self, AgeBand},
    answers,
    maintenance::{BegunBy, BirthdateGiven, REACH_NARROWED, ReachNarrowed, UserRef},
    session_source::AccountChanged,
    settings,
};

/// A person asked for another birthdate, which a moderator has to decide
/// ([`BirthdateAsked`]).
pub const BIRTHDATE_ASKED: &str = "identity.birthdate.asked";

/// Payload of [`BIRTHDATE_ASKED`]. Without the dates: they are read where the
/// case is looked at.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct BirthdateAsked {
    /// For [`Identity::decide_birthdate_on`].
    pub request_id: Uuid,
    pub user_id: Uuid,
}

/// How long after a refusal the person may ask again.
const ASK_AGAIN_AFTER: Duration = Duration::days(30);

/// The account's row, locked for the change.
#[derive(sqlx::FromRow)]
struct Account {
    /// What the limits go by.
    birthdate: Option<NaiveDate>,
    /// The date on record.
    birthdate_shown: Option<NaiveDate>,
    birthdate_asked: Option<NaiveDate>,
    privacy: serde_json::Value,
    bot: bool,
    time_zone: String,
    created_at: Time,
}

/// What an account's dates become.
#[derive(Debug, Clone, Copy)]
enum Dates {
    /// The person's own first answer.
    First(NaiveDate),
    /// Corrected by the person alone: no limit turns.
    Corrected(NaiveDate),
    /// What a moderator found it to be, and none is asked for (any more).
    Settled(NaiveDate),
    /// `asked` waits for a moderator.
    Waiting { on_record: NaiveDate, asked: NaiveDate },
}

impl Dates {
    /// What the limits go by.
    fn strict(self) -> NaiveDate {
        match self {
            Self::First(date) | Self::Corrected(date) | Self::Settled(date) => date,
            Self::Waiting { on_record, asked } => on_record.max(asked),
        }
    }
}

/// What becomes of a change the person asks for.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Route {
    /// Done at once: their own correction.
    Correction,
    /// A moderator decides.
    Request,
}

/// What [`Identity::correct_birthdate_on`] found.
#[derive(Debug)]
pub struct StoredBirthdate {
    /// False: the date was on record already, and nothing changed.
    pub replaced: bool,
    /// For [`Identity::account_changed`], once the transaction has committed:
    /// an account that is too young by the new date is held from its next
    /// request on, on every device, and one that no longer is is let in.
    pub changed: AccountChanged,
}

/// One entry of [`Identity::birthdate_record`].
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct BirthdateChange {
    pub id: Uuid,
    /// `first`, `correction`, `request` or `moderator` (migration 0111).
    pub origin: String,
    /// `done`, `waiting` or `refused`.
    pub state: String,
    pub previous: Option<NaiveDate>,
    pub birthdate: NaiveDate,
    /// The person's words, or the moderator's note.
    pub reason: String,
    pub created_at: Time,
    pub decided_by: Option<Uuid>,
    pub decided_at: Option<Time>,
}

/// What the person did about their birthdate so far.
#[derive(Debug, Clone, Default, sqlx::FromRow)]
struct History {
    /// It was corrected before, by whomever: the next change is a request.
    corrected: bool,
    waiting_since: Option<Time>,
    waiting_reason: Option<String>,
    refused_at: Option<Time>,
}

impl History {
    async fn of(conn: &mut PgConnection, user_id: Uuid) -> AppResult<Self> {
        Ok(sqlx::query_as(
            "SELECT COALESCE(bool_or(state = 'done' AND origin <> 'first'), false) AS corrected,
                    max(created_at) FILTER (WHERE state = 'waiting') AS waiting_since,
                    max(reason) FILTER (WHERE state = 'waiting') AS waiting_reason,
                    max(decided_at) FILTER (WHERE state = 'refused') AS refused_at
             FROM birthdate_changes WHERE user_id = $1",
        )
        .bind(user_id)
        .fetch_one(conn)
        .await?)
    }

    /// When the person may ask again, if they may not yet.
    fn next_request_at(&self, now: Time) -> Option<Time> {
        self.refused_at.map(|at| at + ASK_AGAIN_AFTER).filter(|at| *at > now)
    }
}

/// The limits that begin with a stricter date, for the person to read before
/// they confirm: none when what applies to them today is as strict.
fn limits_begun(identity: &Identity, account: &Account, strict: NaiveDate) -> BirthdateLimits {
    let today = Utc::now().date_naive();
    let young = |date| identity.too_young(date, &account.time_zone);
    let (before, after) = (AgeBand::on(account.birthdate, today), AgeBand::on(Some(strict), today));
    if young(Some(strict)) && !young(account.birthdate) {
        BirthdateLimits::BIRTHDATE_LIMITS_TOO_YOUNG
    } else if after == AgeBand::Child13To15 && matches!(before, AgeBand::Teen16To17 | AgeBand::Adult) {
        BirthdateLimits::BIRTHDATE_LIMITS_UNDER_16
    } else if after == AgeBand::Teen16To17 && before == AgeBand::Adult {
        BirthdateLimits::BIRTHDATE_LIMITS_UNDER_18
    } else {
        BirthdateLimits::BIRTHDATE_LIMITS_UNSPECIFIED
    }
}

impl From<Route> for BirthdateChangeRoute {
    fn from(route: Route) -> Self {
        match route {
            Route::Correction => Self::BIRTHDATE_CHANGE_ROUTE_CORRECTION,
            Route::Request => Self::BIRTHDATE_CHANGE_ROUTE_REQUEST,
        }
    }
}

impl Identity {
    /// Gives the birthdate of an account that has none: the person's own
    /// answer, once.
    pub(crate) async fn give_birthdate(&self, user_id: Uuid, birthdate: NaiveDate) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let account = lock(&mut tx, user_id).await?;
        ensure!(account.birthdate.is_none(), precondition, "BIRTHDATE_ALREADY_SET", "the birthdate is already set");
        let changed = self.write_birthdate(&mut tx, user_id, &account, Dates::First(birthdate)).await?;
        sqlx::query("INSERT INTO birthdate_changes (user_id, origin, birthdate) VALUES ($1, 'first', $2)")
            .bind(user_id)
            .bind(birthdate)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        self.account_changed(changed).await;
        Ok(())
    }

    /// The person's birthdate and what they may do about it.
    pub(crate) async fn birthdate_state(&self, user_id: Uuid) -> AppResult<BirthdateState> {
        let mut conn = self.core.db.acquire().await?;
        let (on_record, asked): (Option<NaiveDate>, Option<NaiveDate>) =
            sqlx::query_as("SELECT birthdate_shown, birthdate_asked FROM users WHERE id = $1 AND deleted_at IS NULL")
                .bind(user_id)
                .fetch_optional(&mut *conn)
                .await?
                .or_not_found("USER_NOT_FOUND", "user not found")?;
        let history = History::of(&mut conn, user_id).await?;
        let waiting = asked.map(|asked| WaitingBirthdate {
            birthdate: asked.to_string(),
            reason: history.waiting_reason.clone().unwrap_or_default(),
            asked_at: opt_ts(history.waiting_since),
            ..Default::default()
        });
        Ok(BirthdateState {
            birthdate: on_record.map(|date| date.to_string()).unwrap_or_default(),
            correction_left: on_record.is_some() && asked.is_none() && !history.corrected,
            waiting: waiting.into(),
            next_request_at: opt_ts(history.next_request_at(Utc::now()).filter(|_| asked.is_none())),
            ..Default::default()
        })
    }

    /// What would become of changing it to `birthdate`, and which limits would
    /// begin at once. Changes nothing.
    pub(crate) async fn preview_birthdate(
        &self,
        user_id: Uuid,
        birthdate: NaiveDate,
    ) -> AppResult<(Route, BirthdateLimits)> {
        // The lock is let go with the transaction, at once.
        let mut tx = self.core.db.begin().await?;
        let account = lock(&mut tx, user_id).await?;
        let (route, dates) = self.route(&mut tx, user_id, &account, birthdate).await?;
        Ok((route, limits_begun(self, &account, dates.strict())))
    }

    /// The person changes their birthdate: corrected at once, or asked for
    /// with `reason`.
    pub(crate) async fn change_birthdate(&self, user_id: Uuid, birthdate: NaiveDate, reason: &str) -> AppResult<Route> {
        let mut tx = self.core.db.begin().await?;
        let account = lock(&mut tx, user_id).await?;
        let (route, dates) = self.route(&mut tx, user_id, &account, birthdate).await?;
        let reason = reason.trim();
        let (origin, state, reason) = match route {
            Route::Correction => ("correction", "done", ""),
            Route::Request => {
                ensure!(!reason.is_empty(), invalid, "BIRTHDATE_REASON_REQUIRED", "say why the date has to change");
                ("request", "waiting", reason)
            }
        };
        let changed = self.write_birthdate(&mut tx, user_id, &account, dates).await?;
        let request_id: Uuid = sqlx::query_scalar(
            "INSERT INTO birthdate_changes (user_id, origin, state, previous, birthdate, reason)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        )
        .bind(user_id)
        .bind(origin)
        .bind(state)
        .bind(account.birthdate_shown)
        .bind(birthdate)
        .bind(reason)
        .fetch_one(&mut *tx)
        .await?;
        if route == Route::Request {
            events::emit(
                &mut *tx,
                BIRTHDATE_ASKED,
                Key::of("user", user_id),
                Some(user_id),
                &BirthdateAsked { request_id, user_id },
            )
            .await?;
        }
        tx.commit().await?;
        self.account_changed(changed).await;
        Ok(route)
    }

    /// Whether the person may correct it to `birthdate` themselves or a
    /// moderator decides, and the dates that follow.
    async fn route(
        &self,
        conn: &mut PgConnection,
        user_id: Uuid,
        account: &Account,
        birthdate: NaiveDate,
    ) -> AppResult<(Route, Dates)> {
        ensure!(!account.bot, precondition, "BOT_HAS_NO_BIRTHDATE", "a bot goes by the birthdate of its owner");
        let on_record = account
            .birthdate_shown
            .ok_or_else(|| AppError::precondition("BIRTHDATE_NOT_SET", "give a birthdate first"))?;
        ensure!(
            account.birthdate_asked.is_none(),
            precondition,
            "BIRTHDATE_REQUEST_WAITING",
            "a change of the birthdate is waiting already"
        );
        ensure!(on_record != birthdate, invalid, "BIRTHDATE_UNCHANGED", "that is the birthdate on record");
        let now = Utc::now();
        let history = History::of(conn, user_id).await?;
        let days = [now.date_naive(), age::date_in(&account.time_zone, now)];
        if !history.corrected && age::corrects_alone(on_record, birthdate, &days, self.cfg.min_age) {
            return Ok((Route::Correction, Dates::Corrected(birthdate)));
        }
        ensure!(
            history.next_request_at(now).is_none(),
            precondition,
            "BIRTHDATE_REQUEST_TOO_SOON",
            "a change was refused less than 30 days ago"
        );
        Ok((Route::Request, Dates::Waiting { on_record, asked: birthdate }))
    }

    /// Whether the change `request_id` still waits for a decision.
    pub async fn birthdate_waits(&self, request_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM birthdate_changes WHERE id = $1 AND state = 'waiting')")
            .bind(request_id)
            .fetch_one(&self.core.db)
            .await?)
    }

    /// A moderator decides the change `request_id`, on the transaction that
    /// closes its case: the date asked for replaces the one on record, or the
    /// one on record stays. `None` when it does not wait (any more), as after
    /// the account was erased. Once the transaction has committed, hand the
    /// result to [`Identity::account_changed`].
    pub async fn decide_birthdate_on(
        &self,
        conn: &mut PgConnection,
        request_id: Uuid,
        moderator: Uuid,
        accept: bool,
    ) -> AppResult<Option<AccountChanged>> {
        let request: Option<(Uuid, NaiveDate)> =
            sqlx::query_as("SELECT user_id, birthdate FROM birthdate_changes WHERE id = $1 AND state = 'waiting'")
                .bind(request_id)
                .fetch_optional(&mut *conn)
                .await?;
        let Some((user_id, asked)) = request else { return Ok(None) };
        // The account first, as everything that changes a birthdate does.
        let account = match lock(&mut *conn, user_id).await {
            Err(gone) if gone.is_not_found() => return Ok(None),
            account => account?,
        };
        let decided = sqlx::query(
            "UPDATE birthdate_changes SET state = $2, decided_by = $3, decided_at = now()
             WHERE id = $1 AND state = 'waiting'",
        )
        .bind(request_id)
        .bind(if accept { "done" } else { "refused" })
        .bind(moderator)
        .execute(&mut *conn)
        .await?;
        let (1, Some(on_record)) = (decided.rows_affected(), account.birthdate_shown) else { return Ok(None) };
        let date = if accept { asked } else { on_record };
        Ok(Some(self.write_birthdate(conn, user_id, &account, Dates::Settled(date)).await?))
    }

    /// Replaces the birthdate of an account with what `moderator` found it to
    /// be (`note` says from what), on the caller's transaction, so that the
    /// caller records it there too. The limits follow the new age at once, and
    /// an account that turns out to be a minor's gets the defaults of one; a
    /// correction to an adult's age opens nothing ([`BirthdateGiven::replaces`]),
    /// and a date under the minimum age holds the account as too young: once
    /// the transaction has committed, hand [`StoredBirthdate::changed`] to
    /// [`Identity::account_changed`]. The same date again changes nothing and
    /// tells nobody. What the person answered before they were old enough by
    /// the replaced date stays void, whatever the new one ([`crate::answers`]).
    /// A change that waits is decided first, in its case. A bot has no
    /// birthdate of its own: it goes by its owner's.
    pub async fn correct_birthdate_on(
        &self,
        conn: &mut PgConnection,
        user_id: Uuid,
        birthdate: NaiveDate,
        moderator: Option<Uuid>,
        note: &str,
    ) -> AppResult<StoredBirthdate> {
        let account = lock(&mut *conn, user_id).await?;
        ensure!(!account.bot, precondition, "BOT_HAS_NO_BIRTHDATE", "a bot goes by the birthdate of its owner");
        ensure!(
            account.birthdate_asked.is_none(),
            precondition,
            "BIRTHDATE_REQUEST_WAITING",
            "the person asked for a change: decide its case"
        );
        let previous = account.birthdate_shown;
        if previous == Some(birthdate) {
            return Ok(StoredBirthdate { replaced: false, changed: AccountChanged::of(user_id) });
        }
        let changed = self.write_birthdate(&mut *conn, user_id, &account, Dates::Settled(birthdate)).await?;
        sqlx::query(
            "INSERT INTO birthdate_changes (user_id, origin, previous, birthdate, reason, decided_by, decided_at)
             VALUES ($1, 'moderator', $2, $3, $4, $5, now())",
        )
        .bind(user_id)
        .bind(previous)
        .bind(birthdate)
        .bind(note)
        .bind(moderator)
        .execute(&mut *conn)
        .await?;
        Ok(StoredBirthdate { replaced: true, changed })
    }

    /// Everything that was changed, asked for and refused, newest first: for a
    /// moderation case about the person, whose caller writes down who looked.
    pub async fn birthdate_record(&self, user_id: Uuid) -> AppResult<Vec<BirthdateChange>> {
        Ok(sqlx::query_as(
            "SELECT id, origin, state, previous, birthdate, reason, created_at, decided_by, decided_at
             FROM birthdate_changes WHERE user_id = $1 ORDER BY id DESC LIMIT 100",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// The record as the person gets it with their data: not the moderators'
    /// notes, nor who they were.
    pub(crate) async fn birthdate_export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let changes = self.birthdate_record(user_id).await?;
        Ok(changes
            .into_iter()
            .map(|change| {
                let own = change.origin != "moderator";
                serde_json::json!({
                    "changed_by": if own { "you" } else { "moderator" },
                    "state": change.state,
                    "from": change.previous,
                    "to": change.birthdate,
                    "reason": own.then_some(change.reason),
                    "at": change.created_at,
                    "decided_at": change.decided_at,
                })
            })
            .collect())
    }

    /// Stores `dates` for the locked `account` and tells every domain which
    /// age group it is in from now on (`identity.user.birthdate_given`).
    async fn write_birthdate(
        &self,
        conn: &mut PgConnection,
        user_id: Uuid,
        account: &Account,
        dates: Dates,
    ) -> AppResult<AccountChanged> {
        let today = Utc::now().date_naive();
        let strict = dates.strict();
        let band = AgeBand::on(Some(strict), today);
        let before = AgeBand::on(account.birthdate, today);
        // The defaults of a minor, as at sign-up, for whoever starts as one or
        // turns out to be in the youngest band: their settings so far were
        // chosen with wider defaults in place. A minor who stays one keeps
        // what they chose.
        let starts = match before {
            AgeBand::Adult | AgeBand::Unknown => band.is_minor(),
            _ => band == AgeBand::Child13To15 && before != band,
        };
        let privacy = match starts {
            true => Some(
                serde_json::to_value(settings::minor_defaults(settings::privacy_from_json(&account.privacy)))
                    .map_err(|e| AppError::internal(anyhow::anyhow!("settings encode: {e}")))?,
            ),
            false => None,
        };
        let (on_record, asked, void) = match dates {
            // The date on record is replaced: what was answered while too
            // young by it stays void.
            Dates::Corrected(date) | Dates::Settled(date) if account.birthdate_shown != Some(date) => (
                None,
                None,
                answers::void_from(
                    account.birthdate_shown,
                    &account.time_zone,
                    self.cfg.min_age,
                    account.created_at,
                    Utc::now(),
                ),
            ),
            Dates::First(_) | Dates::Corrected(_) | Dates::Settled(_) => (None, None, None),
            Dates::Waiting { on_record, asked } => (Some(on_record), Some(asked), None),
        };
        // (`GREATEST` passes over NULL: an earlier correction's stays.)
        sqlx::query(
            "UPDATE users SET birthdate = $2, birthdate_on_record = $3, birthdate_asked = $4,
                privacy = COALESCE($5, privacy), answers_void_before = GREATEST(answers_void_before, $6)
             WHERE id = $1",
        )
        .bind(user_id)
        .bind(strict)
        .bind(on_record)
        .bind(asked)
        .bind(&privacy)
        .bind(void)
        .execute(&mut *conn)
        .await?;
        let replaces = (!matches!(dates, Dates::First(_))).then_some(before);
        events::emit(
            &mut *conn,
            "identity.user.birthdate_given",
            Key::of("user", user_id),
            Some(user_id),
            &BirthdateGiven { user_id, minor: band.is_minor(), band: Some(band), replaces },
        )
        .await?;
        let begun_by = match dates {
            _ if before == AgeBand::Adult && band.is_minor() => Some(BegunBy::Others),
            // By the dates and not by `before`: by the wrong one they may
            // have turned 18 since.
            Dates::Settled(found) => account
                .birthdate_shown
                .is_some_and(|from| age::passed_for_a_minor(from, found, account.created_at.date_naive(), today))
                .then_some(BegunBy::Account),
            Dates::First(_) | Dates::Corrected(_) | Dates::Waiting { .. } => None,
        };
        if let Some(begun_by) = begun_by {
            let mut account_ids: Vec<Uuid> =
                sqlx::query_scalar("SELECT id FROM users WHERE bot_owner_id = $1 AND bot AND deleted_at IS NULL")
                    .bind(user_id)
                    .fetch_all(&mut *conn)
                    .await?;
            account_ids.push(user_id);
            events::emit(
                &mut *conn,
                REACH_NARROWED,
                Key::of("user", user_id),
                Some(user_id),
                &ReachNarrowed { account_ids, begun_by },
            )
            .await?;
        }
        // What applies changed either way: a minor got the defaults, an
        // adult is out of the limits an account without a birthdate has.
        events::emit(
            &mut *conn,
            "identity.user.privacy_changed",
            Key::of("user", user_id),
            Some(user_id),
            &UserRef { user_id },
        )
        .await?;
        Ok(AccountChanged::of(user_id))
    }
}

async fn lock(conn: &mut PgConnection, user_id: Uuid) -> AppResult<Account> {
    sqlx::query_as(
        "SELECT birthdate, birthdate_shown, birthdate_asked, privacy, bot, time_zone, created_at FROM users
         WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
    )
    .bind(user_id)
    .fetch_optional(conn)
    .await?
    .or_not_found("USER_NOT_FOUND", "user not found")
}
