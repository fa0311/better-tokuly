//! Whether what a person once answered (a consent another domain keeps) may
//! be gone by today.
//!
//! Two questions, answered together by [`Identity::answers_of`]:
//!
//! - **Was it theirs to give?** What somebody under the minimum age answered
//!   is void for good: they are asked anew once they are old enough
//!   ([`Answers::counts`]). By the birthdate stored now, that is everything
//!   from before their birthday of that age. By one a moderator has replaced
//!   since, it is `users.answers_void_before`, which the correction writes on
//!   its transaction ([`void_from`]).
//! - **Does it hold today?** Somebody who cannot take it back (too young,
//!   suspended, their address unconfirmed) has no say, so nothing is done by
//!   it and they are asked nothing ([`Answers::in_force`]). The same once they
//!   asked for their account to be deleted: they still can change it, but who
//!   is leaving is not taken to agree to more. The answer is not void: it
//!   holds again with the account.
use std::collections::HashMap;

use chrono::{NaiveDate, Utc};
use tokuly_core::prelude::*;

use crate::{
    Identity,
    age::{old_enough_on, start_of_day},
};

/// What the answers of one account are worth ([`Identity::answers_of`]).
/// The default is the one of an account that is not there: nothing.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Answers {
    since: Since,
    in_force: bool,
}

/// From when on answers count.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
enum Since {
    #[default]
    Never,
    /// All of them: the account was old enough when it was made.
    Always,
    At(Time),
}

impl Answers {
    /// Whether an answer given at `answered_at` counts (`None`: the time was
    /// not kept, so it may be as old as the account).
    pub fn counts(&self, answered_at: Option<Time>) -> bool {
        match self.since {
            Since::Never => false,
            Since::Always => true,
            Since::At(since) => answered_at.is_some_and(|at| at >= since),
        }
    }

    /// Whether something may be done by their answer today, or an answer be
    /// asked of them: they can change it, and are not leaving.
    pub fn in_force(&self) -> bool {
        self.in_force
    }
}

/// `since`, unless the account is younger than that.
fn since(since: Option<Time>, created_at: Time) -> Since {
    since.filter(|since| *since > created_at).map_or(Since::Always, Since::At)
}

/// What to store in `users.answers_void_before` when `previous` is replaced
/// at `now`: the end of the time the account was too young by it, if it was at
/// all since it was made.
pub(crate) fn void_from(
    previous: Option<NaiveDate>,
    time_zone: &str,
    min_age: u32,
    created_at: Time,
    now: Time,
) -> Option<Time> {
    let old_enough = start_of_day(old_enough_on(previous?, min_age), time_zone);
    Some(old_enough.min(now)).filter(|until| *until > created_at)
}

impl Identity {
    /// What the answers of each of `user_ids` are worth today; people only,
    /// a bot answers nothing. IDs of no account, or an erased one, are left out.
    pub async fn answers_of(&self, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, Answers>> {
        #[derive(sqlx::FromRow)]
        struct Row {
            id: Uuid,
            birthdate: Option<NaiveDate>,
            time_zone: String,
            created_at: Time,
            answers_void_before: Option<Time>,
            confirmed: bool,
            stays: bool,
        }
        if user_ids.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<Row> = sqlx::query_as(
            "SELECT id, birthdate, time_zone, created_at, answers_void_before, email_verified_at IS NOT NULL AS confirmed,
                    banned_at IS NULL AND deletion_scheduled_at IS NULL AS stays
             FROM users WHERE id = ANY($1) AND deleted_at IS NULL AND NOT bot",
        )
        .bind(user_ids)
        .fetch_all(&self.core.db)
        .await?;
        let now = Utc::now();
        Ok(rows
            .into_iter()
            .map(|row| {
                let old_enough =
                    row.birthdate.map(|born| start_of_day(old_enough_on(born, self.cfg.min_age), &row.time_zone));
                let answers = Answers {
                    since: since(old_enough.max(row.answers_void_before), row.created_at),
                    in_force: row.stays
                        && old_enough.is_none_or(|from| from <= now)
                        && !self.held_for_email(row.confirmed),
                };
                (row.id, answers)
            })
            .collect())
    }
}

#[cfg(test)]
mod tests {
    use chrono::Duration;

    use super::*;

    fn at(rfc3339: &str) -> Time {
        chrono::DateTime::parse_from_rfc3339(rfc3339).unwrap().with_timezone(&Utc)
    }

    #[test]
    fn an_answer_counts_from_the_day_the_person_was_old_enough() {
        let created = at("2026-01-01T00:00:00Z");
        let birthday = at("2026-06-01T00:00:00Z");
        let answers = |from| Answers { since: since(from, created), in_force: true };
        let turned = answers(Some(birthday));
        assert!(turned.counts(Some(birthday)) && !turned.counts(Some(birthday - Duration::milliseconds(1))));
        assert!(!turned.counts(None), "a time nobody kept may be before it");
        for always in [answers(None), answers(Some(created))] {
            assert!(always.counts(None) && always.counts(Some(created)));
        }
        assert!(!Answers::default().counts(Some(birthday)) && !Answers::default().in_force());
    }

    #[test]
    fn a_replaced_birthdate_voids_what_was_answered_while_too_young_by_it() {
        let (created, now) = (at("2026-01-01T00:00:00Z"), at("2026-12-01T00:00:00Z"));
        let born = |date: &str| void_from(Some(date.parse().unwrap()), "UTC", 13, created, now);
        assert_eq!(born("2016-01-01"), Some(now), "too young until this moment");
        assert_eq!(born("2013-06-01"), Some(at("2026-06-01T00:00:00Z")), "until a birthday since");
        assert_eq!(born("1990-01-01"), None, "never: nothing about the replaced date is kept");
        assert_eq!(void_from(None, "UTC", 13, created, now), None);
    }
}
