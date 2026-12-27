//! What the audit log and the moderation log have in common: how far either
//! tells when something about a hidden author was, and which days it does not
//! tell a reader about anybody.
//!
//! An `untimed` entry stands under its day (UTC) with a random ID, for every
//! reader (`admin_log_shown_at`, `admin_log_shown_id`): one about a hidden
//! author, and the end of a suspension that ran out, since its moment less the
//! length of the suspension is when that began.
//!
//! A reader who is involved in what that entry is about (`owners.rs`) can still
//! compare: the account that was suspended on the day, the colleague who opened
//! the post and then an account. So such a day is **untold** to them, in both
//! logs and on every account alike: what names a person comes without the
//! person, and the history of one account leaves the day out. The rule asks what
//! the reader is involved in and never whose account it is about, since a rule
//! that did would name the author by applying.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, DurationRound as _, TimeDelta, Utc};
use sqlx::{Postgres, QueryBuilder};
use tokuly_core::prelude::*;

use crate::{Admin, staff::Staff};

/// The day (UTC) of a moment, for what is shown about an anonymous post
/// without its author: an exact time would line up with the one account
/// suspended or warned at that moment. `admin_log_shown_at` in SQL.
pub(crate) fn day_of(at: DateTime<Utc>) -> DateTime<Utc> {
    at.duration_trunc(TimeDelta::days(1)).unwrap_or(at)
}

/// Where an entry stands in its log.
pub(crate) type Place = (DateTime<Utc>, Uuid);

/// Leaves out what a log says was before `since`. The day of an entry without a
/// time is asked for by any time in it.
pub(crate) fn push_since(query: &mut QueryBuilder<Postgres>, since: DateTime<Utc>) {
    query.push(" AND shown_at >= admin_log_shown_at(untimed, ").push_bind(since).push(")");
}

/// The page after `page`'s cursor, newest first: by what the log says, or the
/// order would say the rest. `id` is the column with the ID the log shows.
pub(crate) fn push_page(query: &mut QueryBuilder<Postgres>, id: &str, page: &Page) -> AppResult<()> {
    if let Some((at, after)) = page.decode::<Place>()? {
        query.push(format!(" AND (shown_at, {id}) < (")).push_bind(at).push(", ").push_bind(after).push(")");
    }
    query.push(format!(" ORDER BY shown_at DESC, {id} DESC LIMIT ")).push_bind(page.fetch());
    Ok(())
}

/// Leaves the untold days out of the history of one account, all but what the
/// reader did (`by`: the column that says who did it). By the query: a page that
/// comes short would say that there was something.
pub(crate) fn push_told(query: &mut QueryBuilder<Postgres>, by: &str, staff: &Staff, untold: &UntoldDays) {
    if untold.0.is_empty() {
        return;
    }
    query.push(format!(" AND ({by} = ")).push_bind(staff.id);
    query.push(" OR admin_log_shown_at(true, shown_at) <> ALL(").push_bind(untold.days()).push("))");
}

/// The days on which a reader is told nothing about any one person.
#[derive(Debug, Default)]
pub(crate) struct UntoldDays(HashSet<DateTime<Utc>>);

impl UntoldDays {
    /// Whether what `by` did at `at` is told without the person. What the
    /// reader did themselves is no news to them.
    pub fn hide(&self, staff: &Staff, by: Option<Uuid>, at: DateTime<Utc>) -> bool {
        by != Some(staff.id) && self.0.contains(&day_of(at))
    }

    pub fn days(&self) -> Vec<DateTime<Utc>> {
        self.0.iter().copied().collect()
    }
}

impl Admin {
    /// Which days of `moments` are untold to `staff`.
    pub(crate) async fn untold_days(
        &self,
        staff: &Staff,
        moments: impl IntoIterator<Item = DateTime<Utc>>,
    ) -> AppResult<UntoldDays> {
        let days: HashSet<DateTime<Utc>> = moments.into_iter().map(day_of).collect();
        let mut untold = UntoldDays::default();
        // Without the lookup no case hides its author.
        if days.is_empty() || self.hidden_owners.get().is_none() {
            return Ok(untold);
        }
        let hidden: Vec<(DateTime<Utc>, i32, Uuid)> = sqlx::query_as(
            "SELECT shown_at, subject_type, subject_id FROM moderation_actions
             WHERE target_hidden AND shown_at = ANY($1) AND subject_type IS NOT NULL AND subject_id IS NOT NULL
             UNION
             SELECT shown_at, subject_type, subject_id FROM admin_audit_log
             WHERE target_hidden AND shown_at = ANY($1) AND subject_type IS NOT NULL AND subject_id IS NOT NULL",
        )
        .bind(days.into_iter().collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?;
        let mut conn = self.core.db.acquire().await?;
        let mut asked: HashMap<(i32, Uuid), bool> = HashMap::new();
        for (day, subject_type, subject_id) in hidden {
            if untold.0.contains(&day) {
                continue;
            }
            let party = match asked.get(&(subject_type, subject_id)) {
                Some(party) => *party,
                None => {
                    let party = self.is_party_to_hidden(&mut conn, staff.id, subject_type, subject_id).await?;
                    asked.insert((subject_type, subject_id), party);
                    party
                }
            };
            if party {
                untold.0.insert(day);
            }
        }
        Ok(untold)
    }

    /// Which days of the history of `user_id` are untold to `staff`.
    pub(crate) async fn untold_days_of(&self, staff: &Staff, user_id: Uuid) -> AppResult<UntoldDays> {
        let days: Vec<DateTime<Utc>> = sqlx::query_scalar(
            "SELECT admin_log_shown_at(true, shown_at) FROM moderation_actions WHERE target_user_id = $1
             UNION
             SELECT admin_log_shown_at(true, shown_at) FROM admin_audit_log
             WHERE target_user_id = $1 OR (target_type = 'user' AND target_id = $1::text)",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        self.untold_days(staff, days).await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_untold_day_hides_what_others_did_from_midnight_to_midnight() {
        let staff = Staff { id: Uuid::now_v7(), is_admin: true, ip: String::new(), change: Default::default() };
        let at = |time: &str| format!("2026-03-0{time}Z").parse::<DateTime<Utc>>().unwrap();
        let untold = UntoldDays(HashSet::from([at("2T00:00:00")]));
        for (time, hidden) in
            [("1T23:59:59", false), ("2T00:00:00", true), ("2T23:59:59.999", true), ("3T00:00:00", false)]
        {
            assert_eq!(untold.hide(&staff, Some(Uuid::now_v7()), at(time)), hidden, "{time}");
            assert_eq!(untold.hide(&staff, None, at(time)), hidden, "{time}: nobody did it");
            assert!(!untold.hide(&staff, Some(staff.id), at(time)), "{time}: their own");
        }
    }
}
