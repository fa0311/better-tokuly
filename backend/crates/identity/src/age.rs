//! Who counts as a minor, for every domain.
//!
//! Two questions, kept apart:
//!
//! - **Defaults** (the privacy settings of [`crate::settings::minor_defaults`],
//!   a locked account, anything else a domain starts a minor with) are decided
//!   once, by the age on the day the birthdate is given — at sign-up, or later
//!   through `SetBirthdate` — and stored. They are never recomputed from
//!   today's date: whoever turns 18 keeps them until they change them.
//!   `identity.user.created` and `identity.user.birthdate_given` say which
//!   age group that was ([`crate::maintenance::BirthdateGiven`]).
//! - **Limits** (what nobody under 18 may do or choose) follow the age today:
//!   [`is_minor`], [`minors_among`]. An account that has not given its
//!   birthdate yet counts as a minor until it does; a bot goes by its owner.
//!
//! Where strangers are put in touch by position or school (nearby discovery,
//! bumps, schoolmates) they meet within their own [`AgeGroup`] only, and an
//! account without a birthdate is in neither ([`age_groups_among`]).
//!
//! The [`AgeBand`] today (13–15, 16–17, 18 and over, or unknown) is what the
//! reach policy (`tokuly_social::reach`) decides person-to-person questions
//! by: [`bands_among`]. Other domains do not compare ages themselves for
//! those; they ask the policy.
//!
//! An account under the minimum age ([`too_young_on`]) cannot use the app
//! until that birthday, from midnight in the account's time zone: its
//! sessions reach signing in and out, `GetMe` and the deletion of the
//! account only (`tokuly_core::auth::reachable_while_too_young`).
use std::collections::{HashMap, HashSet};

use chrono::{Datelike, Months, NaiveDate, NaiveTime, TimeZone, Utc};
use chrono_tz::Tz;
use sqlx::{PgConnection, PgExecutor};
use tokuly_core::prelude::*;

/// The age from which the limits for minors no longer apply.
pub const ADULT_AGE: u32 = 18;

/// The age from which the limits of the youngest band (13–15) no longer
/// apply: [`AgeBand::Teen16To17`].
pub const TEEN_AGE: u32 = 16;

/// How old an account is today, in the bands the product's rules use.
/// Too young accounts (under the minimum age) are in the youngest band: they
/// cannot act anyway.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AgeBand {
    /// Under 16.
    Child13To15,
    /// 16 or 17.
    Teen16To17,
    /// 18 and over.
    Adult,
    /// No birthdate (yet), or a change between under 16 and 18 or over waits
    /// for a moderator: protected like the youngest band, and never a
    /// minor others may reach as one.
    Unknown,
    /// 16 or 17 by one date and 18 or over by the other, while a change of
    /// the birthdate waits for a moderator: protected like a minor, and never
    /// a minor others may reach as one.
    TeenOrAdult,
}

impl AgeBand {
    /// Every band, in order.
    pub const ALL: [AgeBand; 5] = [Self::Child13To15, Self::Teen16To17, Self::Adult, Self::Unknown, Self::TeenOrAdult];

    /// The band of someone born on `birthdate`, on `today`.
    pub fn on(birthdate: Option<NaiveDate>, today: NaiveDate) -> Self {
        let Some(born) = birthdate else { return Self::Unknown };
        match today.years_since(born) {
            Some(age) if age >= ADULT_AGE => Self::Adult,
            Some(age) if age >= TEEN_AGE => Self::Teen16To17,
            _ => Self::Child13To15,
        }
    }

    /// The band of an account in both of whose dates somebody may have been
    /// born (`users.birthdate`, the later one, and `users.birthdate_oldest`),
    /// on `today`: as strict as either, towards adults and towards minors.
    /// The two are the same unless a change waits for a moderator.
    pub fn between(youngest: Option<NaiveDate>, oldest: Option<NaiveDate>, today: NaiveDate) -> Self {
        match (Self::on(youngest, today), Self::on(oldest, today)) {
            (Self::Child13To15, Self::Adult) => Self::Unknown,
            (Self::Teen16To17, Self::Adult) => Self::TeenOrAdult,
            (youngest, _) => youngest,
        }
    }

    /// The limits for minors apply (unknown included, as [`is_minor`]).
    pub fn is_minor(self) -> bool {
        self != Self::Adult
    }

    /// A minor by a birthdate given: someone other minors may meet as one.
    pub fn is_known_minor(self) -> bool {
        matches!(self, Self::Child13To15 | Self::Teen16To17)
    }

    /// May post content for everyone (`tokuly_social::reach::may_post_publicly`
    /// decides with it; here so that `Me` can tell the composers): 16 and
    /// over. 13–15, and an account without a birthdate, post for followers
    /// at most.
    pub const fn may_post_publicly(self) -> bool {
        matches!(self, Self::Teen16To17 | Self::Adult | Self::TeenOrAdult)
    }

    /// The name used in docs and the console.
    pub fn label(self) -> &'static str {
        match self {
            Self::Child13To15 => "13–15",
            Self::Teen16To17 => "16–17",
            Self::Adult => "18+",
            Self::Unknown => "unknown",
            Self::TeenOrAdult => "16–17 or 18+",
        }
    }
}

/// Proof that an account may open something to everyone today: the only
/// way to hold one is to have asked the minors' rule ([`AgeBand::may_post_publicly`],
/// the reach policy's `tokuly_social::reach::everyone`) for that account.
///
/// Whatever a domain stores as seen by everyone (a public audience, a
/// listed flag, a thing guests read, a search document) takes this instead
/// of deciding by itself, so a new public thing cannot be written without
/// the rule: a writer asks for an `Everyone` of the owner, or stores an
/// [`Open`] settled with one. What the rule misses in a writer the search
/// index still withholds (`tokuly_search`'s indexer leaves out documents
/// whose owner has no `Everyone` today).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Everyone {
    user: Uuid,
}

impl Everyone {
    /// The proof for `user` in `band`, when the rule gives it. Private: a
    /// caller that names the band itself has asked nothing ([`everyone`]).
    const fn granted(user: Uuid, band: AgeBand) -> Option<Self> {
        if band.may_post_publicly() { Some(Self { user }) } else { None }
    }

    /// The account this proof is for.
    pub const fn user(&self) -> Uuid {
        self.user
    }
}

/// The [`Everyone`] of `user_id` today, when the rule gives it.
pub async fn everyone(core: &Core, user_id: Uuid) -> AppResult<Option<Everyone>> {
    Ok(Everyone::granted(user_id, band(core, user_id).await?))
}

/// [`everyone`] on the caller's transaction, for a decision made under its
/// locks (who takes a thing over is known only then).
pub async fn everyone_in(conn: &mut PgConnection, user_id: Uuid) -> AppResult<Option<Everyone>> {
    Ok(Everyone::granted(user_id, band_in(conn, user_id).await?))
}

/// [`require_everyone`] on the transaction that publishes, with the account
/// held until it ends: a bot goes by its owner's age, and is not handed to
/// someone else between the answer and the commit (`bots::set_bot_owner`
/// waits, and its caller then finds what was published).
pub async fn require_everyone_in(conn: &mut PgConnection, user_id: Uuid) -> AppResult<Everyone> {
    // Its own statement: the owner is read by the next one, as of the lock.
    sqlx::query("SELECT 1 FROM users WHERE id = $1 FOR SHARE").bind(user_id).execute(&mut *conn).await?;
    everyone_in(conn, user_id).await?.ok_or_else(publishing_not_allowed)
}

/// Those of `user_ids` without an [`Everyone`] today: what they share as
/// public is read as shared with their followers.
pub async fn limited_among(core: &Core, user_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let bands = bands_among(core, user_ids).await?;
    Ok(bands.into_iter().filter(|(_, band)| !band.may_post_publicly()).map(|(id, _)| id).collect())
}

/// The [`Everyone`] of `user_id`, or `PUBLISHING_NOT_ALLOWED`: for what is
/// offered to everyone by its nature and has no narrower form to fall back
/// to (a stamp pack in the store, a custom emoji, a mini app), each with
/// its maker named. Under 16, and without a birthdate, there is none.
pub async fn require_everyone(core: &Core, user_id: Uuid) -> AppResult<Everyone> {
    everyone(core, user_id).await?.ok_or_else(publishing_not_allowed)
}

/// The refusal of [`require_everyone`], for a caller that reads the proof
/// before its transaction and learns only under the lock that it needs one.
pub fn publishing_not_allowed() -> AppError {
    AppError::denied("PUBLISHING_NOT_ALLOWED", "this account cannot publish to everyone")
}

/// A yes or no "everyone may see this" as it is stored: yes only with the
/// owner's [`Everyone`]. Domains whose public state is a flag store this
/// instead of the `bool` a request carried.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Open(bool);

impl Open {
    /// Seen by its owner's own audience only.
    pub const NO: Self = Self(false);

    /// What `owner` asked for, kept only with their own proof: without it
    /// (or with someone else's) the thing is stored closed.
    pub fn settle(owner: Uuid, wanted: bool, proof: Option<Everyone>) -> Self {
        Self(wanted && proof.is_some_and(|proof| proof.user == owner))
    }

    pub const fn get(self) -> bool {
        self.0
    }
}

/// The [`AgeBand`] of each of `user_ids` today, by the birthdate (a bot by
/// its owner's). Unknown IDs and accounts without a birthdate are
/// [`AgeBand::Unknown`].
pub async fn bands_among(core: &Core, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, AgeBand>> {
    bands_on(&core.db, user_ids).await
}

async fn bands_on<'e, E: PgExecutor<'e>>(executor: E, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, AgeBand>> {
    if user_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<(Uuid, Option<NaiveDate>, Option<NaiveDate>)> = sqlx::query_as(
        "SELECT u.id, CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END,
                CASE WHEN u.bot THEN owner.birthdate_oldest ELSE u.birthdate_oldest END
         FROM users u LEFT JOIN users owner ON owner.id = u.bot_owner_id
         WHERE u.id = ANY($1)",
    )
    .bind(user_ids)
    .fetch_all(executor)
    .await?;
    let today = Utc::now().date_naive();
    let mut bands: HashMap<Uuid, AgeBand> = user_ids.iter().map(|id| (*id, AgeBand::Unknown)).collect();
    for (id, youngest, oldest) in rows {
        bands.insert(id, AgeBand::between(youngest, oldest, today));
    }
    Ok(bands)
}

/// [`band`] on the caller's transaction.
pub(crate) async fn band_in(conn: &mut PgConnection, user_id: Uuid) -> AppResult<AgeBand> {
    Ok(bands_on(conn, &[user_id]).await?.remove(&user_id).unwrap_or(AgeBand::Unknown))
}

/// The [`AgeBand`] of `user_id` today.
pub async fn band(core: &Core, user_id: Uuid) -> AppResult<AgeBand> {
    Ok(bands_among(core, &[user_id]).await?.remove(&user_id).unwrap_or(AgeBand::Unknown))
}

/// Under [`ADULT_AGE`] on `today`; no birthdate counts as under.
pub fn minor_on(birthdate: Option<NaiveDate>, today: NaiveDate) -> bool {
    birthdate.is_none_or(|born| today.years_since(born).is_none_or(|age| age < ADULT_AGE))
}

/// Under the minimum age (`min_age`) on `today`. No birthdate is not too
/// young: it counts as a minor ([`minor_on`]).
pub fn too_young_on(birthdate: Option<NaiveDate>, today: NaiveDate, min_age: u32) -> bool {
    birthdate.is_some_and(|born| today.years_since(born).is_none_or(|age| age < min_age))
}

/// The ages at which the product's rules turn, by the minimum age of the
/// deployment: the one place that names them all. Nobody moves themselves
/// across one, or closer to one, by changing their birthdate
/// ([`corrects_alone`]).
pub const fn lines(min_age: u32) -> [u32; 3] {
    [min_age, TEEN_AGE, ADULT_AGE]
}

/// Whether born on `a` and born on `b` are on different sides of one of the
/// [`lines`] on any of `days` (the limits turn by the date in UTC, the
/// minimum age by the one of the account's time zone).
pub fn crosses_a_line(a: NaiveDate, b: NaiveDate, days: &[NaiveDate], min_age: u32) -> bool {
    let reached = |born, day: &NaiveDate, line| !too_young_on(Some(born), *day, line);
    days.iter().any(|day| lines(min_age).iter().any(|line| reached(a, day, *line) != reached(b, day, *line)))
}

/// Whether somebody on record as born on `from` may change that to `to`
/// without anybody deciding: no line lies between the two on any of `days`
/// ([`crosses_a_line`]), and none that is still ahead of them comes sooner. An
/// earlier date is therefore for those only who have passed every line: a
/// fifteen-year-old who turned into somebody of seventeen and 364 days, or of
/// fifteen and 364 days, would be across the next one tomorrow.
pub fn corrects_alone(from: NaiveDate, to: NaiveDate, days: &[NaiveDate], min_age: u32) -> bool {
    let past_every_line = |day: &NaiveDate| lines(min_age).iter().all(|line| !too_young_on(Some(from), *day, *line));
    !crosses_a_line(from, to, days, min_age) && (to >= from || days.iter().all(past_every_line))
}

/// Whether an account made on `since`, on record as born on `from` and found
/// to be born on `to`, counted as a minor's on a day (until `today`) on which
/// it was an adult's: what it began with minors then, as one of them, an
/// adult could not have begun.
pub fn passed_for_a_minor(from: NaiveDate, to: NaiveDate, since: NaiveDate, today: NaiveDate) -> bool {
    let an_adult = old_enough_on(to, ADULT_AGE).max(since);
    an_adult <= today && an_adult < old_enough_on(from, ADULT_AGE)
}

/// The first day someone born on `born` is no longer [`too_young_on`]: the
/// birthday of `min_age`, the 1st of March for the 29th of February.
pub fn old_enough_on(born: NaiveDate, min_age: u32) -> NaiveDate {
    let birthday = born.checked_add_months(Months::new(12 * min_age)).unwrap_or(NaiveDate::MAX);
    if birthday.day() == born.day() { birthday } else { birthday.succ_opt().unwrap_or(NaiveDate::MAX) }
}

/// The date at `now` in `time_zone`, an account's (`users.time_zone`); UTC
/// for a name that is not a time zone.
pub fn date_in(time_zone: &str, now: Time) -> NaiveDate {
    match time_zone.parse::<Tz>() {
        Ok(tz) => now.with_timezone(&tz).date_naive(),
        Err(_) => now.date_naive(),
    }
}

/// When `day` begins in `time_zone` ([`date_in`]). Where the clocks skip
/// midnight, it begins when they land.
pub fn start_of_day(day: NaiveDate, time_zone: &str) -> Time {
    let midnight = day.and_time(NaiveTime::MIN);
    let Ok(tz) = time_zone.parse::<Tz>() else { return midnight.and_utc() };
    (0..=120)
        .step_by(5)
        .find_map(|minutes| tz.from_local_datetime(&(midnight + chrono::Duration::minutes(minutes))).earliest())
        .map_or_else(|| midnight.and_utc(), |start| start.with_timezone(&Utc))
}

impl crate::Identity {
    /// [`too_young_on`] today in the account's time zone, by the minimum age
    /// of this deployment. Other domains ask it for what acts for an account
    /// without a session of its own (API tokens, bots, webhooks, the
    /// applications it owns).
    pub fn too_young(&self, birthdate: Option<NaiveDate>, time_zone: &str) -> bool {
        too_young_on(birthdate, date_in(time_zone, Utc::now()), self.cfg.min_age)
    }

    /// When a [`Self::too_young`] account is let in (`Me.too_young_until`):
    /// the start of [`old_enough_on`] in its time zone.
    pub fn too_young_until(&self, birthdate: Option<NaiveDate>, time_zone: &str) -> Option<Time> {
        let born = birthdate.filter(|_| self.too_young(birthdate, time_zone))?;
        Some(start_of_day(old_enough_on(born, self.cfg.min_age), time_zone))
    }
}

/// The two age groups strangers meet within.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum AgeGroup {
    Minors,
    Adults,
}

/// Born on this day or before: of age ([`ADULT_AGE`]) on `today`.
pub fn adult_if_born_by(today: NaiveDate) -> NaiveDate {
    today.checked_sub_months(Months::new(12 * ADULT_AGE)).unwrap_or(NaiveDate::MIN)
}

/// The age group of each of `user_ids` today, by the birthdate (a bot by its
/// owner's). Accounts without a birthdate, those a change waits for that would
/// take them from one to the other, and unknown IDs, are in neither and left
/// out.
pub async fn age_groups_among(core: &Core, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, AgeGroup>> {
    let bands = bands_among(core, user_ids).await?;
    Ok(bands
        .into_iter()
        .filter_map(|(id, band)| match band {
            AgeBand::Adult => Some((id, AgeGroup::Adults)),
            _ => band.is_known_minor().then_some((id, AgeGroup::Minors)),
        })
        .collect())
}

/// The age group of `user_id` today; `None` for one in neither.
pub async fn age_group(core: &Core, user_id: Uuid) -> AppResult<Option<AgeGroup>> {
    Ok(age_groups_among(core, &[user_id]).await?.remove(&user_id))
}

/// Whether the limits for minors apply to `user_id` today. An unknown
/// account counts as a minor.
pub async fn is_minor(core: &Core, user_id: Uuid) -> AppResult<bool> {
    let adults = adults_among(&core.db, &[user_id]).await?;
    Ok(!adults.contains(&user_id))
}

/// The members of `user_ids` the limits for minors apply to today (unknown
/// IDs included).
pub async fn minors_among(core: &Core, user_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let adults = adults_among(&core.db, user_ids).await?;
    Ok(user_ids.iter().copied().filter(|id| !adults.contains(id)).collect())
}

/// [`minors_among`] inside a transaction.
pub async fn minors_among_in(conn: &mut PgConnection, user_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let adults = adults_among(conn, user_ids).await?;
    Ok(user_ids.iter().copied().filter(|id| !adults.contains(id)).collect())
}

async fn adults_among<'e>(
    executor: impl sqlx::Executor<'e, Database = sqlx::Postgres>,
    user_ids: &[Uuid],
) -> AppResult<HashSet<Uuid>> {
    if user_ids.is_empty() {
        return Ok(HashSet::new());
    }
    let adults: Vec<Uuid> = sqlx::query_scalar(
        "SELECT u.id FROM users u LEFT JOIN users owner ON owner.id = u.bot_owner_id
         WHERE u.id = ANY($1)
           AND CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= current_date - make_interval(years => $2)",
    )
    .bind(user_ids)
    .bind(ADULT_AGE as i32)
    .fetch_all(executor)
    .await?;
    Ok(adults.into_iter().collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(y: i32, m: u32, d: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(y, m, d).unwrap()
    }

    #[test]
    fn eighteen_on_the_birthday() {
        let born = day(2008, 11, 27);
        assert!(minor_on(Some(born), day(2026, 11, 26)));
        assert!(!minor_on(Some(born), day(2026, 11, 27)));
    }

    #[test]
    fn bands_turn_at_sixteen_and_eighteen() {
        let born = day(2010, 6, 1);
        assert_eq!(AgeBand::on(Some(born), day(2026, 5, 31)), AgeBand::Child13To15);
        assert_eq!(AgeBand::on(Some(born), day(2026, 6, 1)), AgeBand::Teen16To17);
        assert_eq!(AgeBand::on(Some(born), day(2028, 5, 31)), AgeBand::Teen16To17);
        assert_eq!(AgeBand::on(Some(born), day(2028, 6, 1)), AgeBand::Adult);
        assert_eq!(AgeBand::on(None, day(2026, 6, 1)), AgeBand::Unknown);
        for band in AgeBand::ALL {
            assert_eq!(band.is_minor(), band != AgeBand::Adult);
        }
        assert!(!AgeBand::Unknown.is_known_minor() && AgeBand::Teen16To17.is_known_minor());
    }

    #[test]
    fn between_two_dates_the_stricter_rule_holds_both_ways() {
        let today = day(2026, 6, 1);
        let (child, teen, adult) = (Some(day(2012, 1, 1)), Some(day(2009, 1, 1)), Some(day(2000, 1, 1)));
        let between = |youngest, oldest| AgeBand::between(youngest, oldest, today);
        for same in [child, teen, adult, None] {
            assert_eq!(between(same, same), AgeBand::on(same, today));
        }
        assert_eq!(between(child, teen), AgeBand::Child13To15);
        assert_eq!(between(child, adult), AgeBand::Unknown);
        assert_eq!(between(teen, adult), AgeBand::TeenOrAdult);
        for waits in [between(child, adult), between(teen, adult)] {
            assert!(waits.is_minor() && !waits.is_known_minor(), "a minor to adults, nobody's fellow minor");
        }
        assert!(!between(child, adult).may_post_publicly() && between(teen, adult).may_post_publicly());
    }

    #[test]
    fn who_passed_for_a_minor() {
        let (today, since) = (day(2026, 6, 1), day(2025, 1, 1));
        let (minor, adult) = (day(2010, 1, 1), day(1990, 1, 1));
        let passed = |from, to| passed_for_a_minor(from, to, since, today);
        assert!(passed(minor, adult));
        assert!(!passed(adult, minor) && !passed(adult, adult) && !passed(adult, day(1980, 1, 1)));
        assert!(!passed(minor, day(2009, 1, 1)), "a minor by both");
        // Eighteen by the wrong date as well by now, and a minor by it when the account was made.
        assert!(passed(day(2008, 1, 1), adult));
        assert!(!passed(day(2006, 1, 1), adult), "an adult by both ever since");
        // The day itself.
        assert!(passed(minor, day(2008, 6, 1)) && !passed(minor, day(2008, 6, 2)));
    }

    #[test]
    fn the_lines_are_where_the_rules_turn() {
        let today = day(2026, 6, 1);
        let crosses = |a, b| crosses_a_line(a, b, &[today], 13);
        for line in lines(13) {
            let turns = today.checked_sub_months(Months::new(12 * line)).unwrap();
            assert!(crosses(turns, turns.succ_opt().unwrap()), "{line}");
            assert!(crosses(turns.succ_opt().unwrap(), turns), "{line}, the other way");
            assert!(!crosses(turns, turns.pred_opt().unwrap()), "{line}, both past it");
        }
        // Every pair in different bands, or with one of them too young, is across a line.
        let ages: Vec<NaiveDate> = (8..30).map(|age| today - Months::new(12 * age)).collect();
        for a in &ages {
            for b in &ages {
                let differs = AgeBand::on(Some(*a), today) != AgeBand::on(Some(*b), today)
                    || too_young_on(Some(*a), today, 13) != too_young_on(Some(*b), today, 13);
                assert_eq!(crosses(*a, *b), differs, "{a} {b}");
            }
        }
        // Alone, nobody gets any line sooner than by the date on record: not today, and on no later day.
        for from in &ages {
            for to in &ages {
                let sooner = lines(13).iter().any(|line| {
                    let ahead = too_young_on(Some(*from), today, *line);
                    ahead && old_enough_on(*to, *line) < old_enough_on(*from, *line)
                });
                assert_eq!(corrects_alone(*from, *to, &[today], 13), !crosses(*from, *to) && !sooner, "{from} {to}");
            }
        }
        let (sixteen, adult_tomorrow) = (day(2010, 5, 1), day(2008, 6, 2));
        assert!(!crosses(sixteen, adult_tomorrow) && !corrects_alone(sixteen, adult_tomorrow, &[today], 13));
        // Thirteen already where the account is, not yet by the date in UTC.
        let (born, older) = (day(2013, 6, 2), day(2013, 5, 1));
        assert!(crosses_a_line(born, older, &[today, day(2026, 6, 2)], 13));
    }

    #[test]
    fn no_birthdate_counts_as_a_minor() {
        assert!(minor_on(None, day(2026, 11, 27)));
    }

    #[test]
    fn of_age_by_the_same_rule() {
        let today = day(2026, 11, 27);
        assert_eq!(adult_if_born_by(today), day(2008, 11, 27));
        for born in [day(2008, 11, 27), day(2008, 11, 28), day(1990, 1, 1)] {
            assert_eq!(born <= adult_if_born_by(today), !minor_on(Some(born), today), "{born}");
        }
        // Born on the 29th of February: of age on the 1st of March.
        assert!(minor_on(Some(day(2008, 2, 29)), day(2026, 2, 28)));
        assert!(day(2008, 2, 29) > adult_if_born_by(day(2026, 2, 28)));
    }

    #[test]
    fn too_young_until_the_birthday_of_the_minimum_age() {
        let born = day(2013, 11, 28);
        assert!(too_young_on(Some(born), day(2026, 11, 27), 13));
        assert!(!too_young_on(Some(born), day(2026, 11, 28), 13));
        assert!(!too_young_on(None, day(2026, 11, 27), 13), "no birthdate counts as a minor, not as too young");
    }

    #[test]
    fn old_enough_on_the_first_day_that_is_not_too_young() {
        for born in [day(2013, 11, 28), day(2012, 2, 29), day(2013, 12, 31)] {
            let on = old_enough_on(born, 13);
            assert!(too_young_on(Some(born), on.pred_opt().unwrap(), 13), "{born}");
            assert!(!too_young_on(Some(born), on, 13), "{born}");
        }
        assert_eq!(old_enough_on(day(2012, 2, 29), 13), day(2025, 3, 1));
    }

    fn at(rfc3339: &str) -> Time {
        chrono::DateTime::parse_from_rfc3339(rfc3339).unwrap().with_timezone(&Utc)
    }

    #[test]
    fn the_date_is_the_one_of_the_account_s_time_zone() {
        // 09:00 in Tokyo is midnight UTC: before it, Tokyo is a day ahead.
        assert_eq!(date_in("Asia/Tokyo", at("2026-11-27T20:00:00Z")), day(2026, 11, 28));
        assert_eq!(date_in("America/Los_Angeles", at("2026-11-28T05:00:00Z")), day(2026, 11, 27));
        assert_eq!(date_in("not a zone", at("2026-11-27T20:00:00Z")), day(2026, 11, 27));
    }

    /// `too_young_until` (what a session's lookup goes by) turns at the very
    /// instant `too_young` (what everything else goes by) does.
    #[test]
    fn the_instant_an_account_is_let_in_is_the_one_its_date_turns() {
        for zone in ["Asia/Tokyo", "UTC", "America/Los_Angeles", "Pacific/Kiritimati", "America/Santiago", "nowhere"] {
            for born in [day(2013, 11, 28), day(2012, 2, 29), day(2013, 9, 6), day(2013, 12, 31)] {
                let until = start_of_day(old_enough_on(born, 13), zone);
                let too_young = |at: Time| too_young_on(Some(born), date_in(zone, at), 13);
                assert!(too_young(until - chrono::Duration::milliseconds(1)), "{born} {zone}");
                assert!(!too_young(until), "{born} {zone}");
            }
        }
    }

    #[test]
    fn a_day_starts_at_midnight_in_the_time_zone() {
        assert_eq!(start_of_day(day(2026, 11, 28), "Asia/Tokyo"), at("2026-11-27T15:00:00Z"));
        assert_eq!(start_of_day(day(2026, 11, 28), "UTC"), at("2026-11-28T00:00:00Z"));
        // Santiago skips from midnight to 01:00 when summer time begins.
        assert_eq!(start_of_day(day(2026, 9, 6), "America/Santiago"), at("2026-09-06T04:00:00Z"));
        assert_eq!(start_of_day(day(2026, 11, 28), "not a zone"), at("2026-11-28T00:00:00Z"));
    }
}
