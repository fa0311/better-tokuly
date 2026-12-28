//! Polls, whatever they stand in: what may be asked, who voted for what, and the counts.
//!
//! A poll belongs to one thing of another domain and has that thing's ID. The domain says who may see it, vote in it and
//! end it, calls these functions inside its own transaction, and deletes the poll with the thing ([`delete`]). It has no
//! API of its own.
//!
//! Votes are private: a poll is shown with its counts and the viewer's own choices, and [`votes_of_person`] is for that
//! person's data export alone. A vote can be changed and taken back while the poll runs.
use std::{collections::HashMap, time::Duration};

use sqlx::{PgConnection, PgExecutor};
use tokuly_core::prelude::*;
use tokuly_proto::common as pb;
use unicode_segmentation::UnicodeSegmentation as _;

pub const MIN_CHOICES: usize = 2;
pub const MAX_CHOICES: usize = 10;
/// Characters (graphemes) of one choice. All of these are what a note's poll takes.
pub const MAX_CHOICE_CHARS: usize = 50;
/// A poll runs for five minutes to thirty days.
pub const MIN_DURATION: Duration = Duration::from_secs(5 * 60);
pub const MAX_DURATION: Duration = Duration::from_secs(30 * 24 * 3600);

/// A poll about to be stored: checked by [`NewPoll::from_input`].
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NewPoll {
    choices: Vec<String>,
    multiple: bool,
    duration: Duration,
}

impl NewPoll {
    /// Checks what somebody asks (`POLL_INVALID`). Runs of whitespace in a choice become one space.
    pub fn from_input(input: &pb::PollInput) -> AppResult<Self> {
        let bad = |message: String| AppError::invalid("POLL_INVALID", message);
        let choices: Vec<String> =
            input.choices.iter().map(|choice| choice.split_whitespace().collect::<Vec<_>>().join(" ")).collect();
        if !(MIN_CHOICES..=MAX_CHOICES).contains(&choices.len()) {
            return Err(bad(format!("a poll has {MIN_CHOICES} to {MAX_CHOICES} choices")));
        }
        if choices.iter().any(|choice| !(1..=MAX_CHOICE_CHARS).contains(&choice.graphemes(true).count())) {
            return Err(bad(format!("a choice is 1 to {MAX_CHOICE_CHARS} characters")));
        }
        if (1..choices.len()).any(|i| choices[..i].contains(&choices[i])) {
            return Err(bad("the choices must differ".to_owned()));
        }
        let duration = u64::try_from(input.duration_seconds)
            .ok()
            .map(Duration::from_secs)
            .filter(|duration| (MIN_DURATION..=MAX_DURATION).contains(duration))
            .ok_or_else(|| bad("a poll runs from 5 minutes to 30 days".to_owned()))?;
        Ok(Self { choices, multiple: input.multiple, duration })
    }
}

/// A poll as it is stored.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Poll {
    pub id: Uuid,
    pub choices: Vec<String>,
    votes: Vec<i64>,
    multiple: bool,
    ends_at: Time,
    closed_at: Option<Time>,
    voter_count: i64,
    revision: i32,
}

macro_rules! columns {
    () => {
        "id, choices, votes, multiple, ends_at, closed_at, voter_count, revision"
    };
}

impl Poll {
    /// Ended by hand, or its time is over.
    pub fn is_closed(&self) -> bool {
        self.closed_at.is_some() || self.ends_at <= now()
    }

    /// The poll as the person sees it who voted for `mine`.
    pub fn to_proto(&self, mine: &[i32]) -> pb::Poll {
        pb::Poll {
            choices: self
                .choices
                .iter()
                .zip(&self.votes)
                .map(|(text, &votes)| pb::PollChoice { text: text.clone(), votes, ..Default::default() })
                .collect(),
            multiple: self.multiple,
            ends_at: ts(self.ends_at),
            closed: self.is_closed(),
            voter_count: self.voter_count,
            my_choices: mine.to_vec(),
            revision: self.revision,
            ..Default::default()
        }
    }

    /// Checks somebody's choices: each once, one alone unless the poll takes several; none is a vote taken back.
    fn picked(&self, choices: &[i32]) -> AppResult<Vec<i32>> {
        let mut picked = choices.to_vec();
        picked.sort_unstable();
        picked.dedup();
        let valid = picked.len() == choices.len()
            && (self.multiple || picked.len() <= 1)
            && picked.iter().all(|&choice| usize::try_from(choice).is_ok_and(|at| at < self.choices.len()));
        ensure!(
            valid,
            invalid,
            "INVALID_CHOICE",
            "pick one of the poll's choices (several only where the poll allows it)"
        );
        Ok(picked)
    }
}

fn not_found() -> AppError {
    AppError::not_found("POLL_NOT_FOUND", "there is no poll")
}

/// Stores the poll of the thing `id`.
pub async fn insert(conn: &mut PgConnection, id: Uuid, poll: &NewPoll) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO polls (id, choices, votes, multiple, ends_at)
         VALUES ($1, $2, array_fill(0::bigint, ARRAY[cardinality($2::text[])]), $3, now() + make_interval(secs => $4))",
    )
    .bind(id)
    .bind(&poll.choices)
    .bind(poll.multiple)
    .bind(poll.duration.as_secs_f64())
    .execute(conn)
    .await?;
    Ok(())
}

/// The polls of these things, by ID.
pub async fn load<'e>(executor: impl PgExecutor<'e>, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Poll>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    let polls: Vec<Poll> = sqlx::query_as(concat!("SELECT ", columns!(), " FROM polls WHERE id = ANY($1)"))
        .bind(ids)
        .fetch_all(executor)
        .await?;
    Ok(polls.into_iter().map(|poll| (poll.id, poll)).collect())
}

/// What `user_id` voted for in each of these polls (absent: nothing).
pub async fn choices_of<'e>(
    executor: impl PgExecutor<'e>,
    ids: &[Uuid],
    user_id: Uuid,
) -> AppResult<HashMap<Uuid, Vec<i32>>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    let votes: Vec<(Uuid, Vec<i32>)> =
        sqlx::query_as("SELECT poll_id, choices FROM poll_votes WHERE user_id = $1 AND poll_id = ANY($2)")
            .bind(user_id)
            .bind(ids)
            .fetch_all(executor)
            .await?;
    Ok(votes.into_iter().collect())
}

/// Makes `choices` the vote of `user_id`, in place of what they voted for before; none takes it back. Returns the poll
/// after it and the choices in order. In a transaction: the poll is locked, so votes are counted one at a time and none
/// after it ended.
pub async fn vote(conn: &mut PgConnection, id: Uuid, user_id: Uuid, choices: &[i32]) -> AppResult<(Poll, Vec<i32>)> {
    let poll: Option<Poll> = sqlx::query_as(concat!("SELECT ", columns!(), " FROM polls WHERE id = $1 FOR UPDATE"))
        .bind(id)
        .fetch_optional(&mut *conn)
        .await?;
    let poll = poll.ok_or_else(not_found)?;
    ensure!(!poll.is_closed(), precondition, "POLL_CLOSED", "this poll has ended");
    let picked = poll.picked(choices)?;
    let before: Vec<i32> =
        sqlx::query_scalar("DELETE FROM poll_votes WHERE poll_id = $1 AND user_id = $2 RETURNING choices")
            .bind(id)
            .bind(user_id)
            .fetch_optional(&mut *conn)
            .await?
            .unwrap_or_default();
    if !picked.is_empty() {
        sqlx::query("INSERT INTO poll_votes (poll_id, user_id, choices) VALUES ($1, $2, $3)")
            .bind(id)
            .bind(user_id)
            .bind(&picked)
            .execute(&mut *conn)
            .await?;
    }
    let after: Poll = sqlx::query_as(concat!(
        "UPDATE polls SET
             votes = (SELECT array_agg(v + ((i - 1) = ANY($2))::int - ((i - 1) = ANY($3))::int ORDER BY i)
                      FROM unnest(votes) WITH ORDINALITY AS t(v, i)),
             voter_count = voter_count + $4, revision = revision + 1
         WHERE id = $1 RETURNING ",
        columns!()
    ))
    .bind(id)
    .bind(&picked)
    .bind(&before)
    .bind(i64::from(!picked.is_empty()) - i64::from(!before.is_empty()))
    .fetch_one(conn)
    .await?;
    Ok((after, picked))
}

/// Ends a poll now. One that ended stays as it is.
pub async fn close(conn: &mut PgConnection, id: Uuid) -> AppResult<Poll> {
    let closed: Option<Poll> = sqlx::query_as(concat!(
        "UPDATE polls SET closed_at = now(), revision = revision + 1
         WHERE id = $1 AND closed_at IS NULL AND ends_at > now() RETURNING ",
        columns!()
    ))
    .bind(id)
    .fetch_optional(&mut *conn)
    .await?;
    match closed {
        Some(poll) => Ok(poll),
        None => load(conn, &[id]).await?.remove(&id).ok_or_else(not_found),
    }
}

/// Deletes the polls of these things, with their votes.
pub async fn delete(conn: &mut PgConnection, ids: &[Uuid]) -> AppResult<()> {
    if !ids.is_empty() {
        sqlx::query("DELETE FROM polls WHERE id = ANY($1)").bind(ids).execute(conn).await?;
    }
    Ok(())
}

/// Forgets what an erased account voted for. What the polls count does not move: the others would see that somebody went.
pub async fn forget_person<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM poll_votes WHERE user_id = $1").bind(user_id).execute(executor).await?;
    Ok(())
}

/// One vote of a person, for the export of their data.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PersonVote {
    pub poll_id: Uuid,
    /// The words of the choices.
    pub choices: Vec<String>,
    pub voted_at: Time,
}

/// Everything `user_id` voted for, in any poll.
pub async fn votes_of_person<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<Vec<PersonVote>> {
    Ok(sqlx::query_as(
        "SELECT v.poll_id, ARRAY(SELECT p.choices[i + 1] FROM unnest(v.choices) AS i ORDER BY i) AS choices, v.voted_at
         FROM poll_votes v JOIN polls p ON p.id = v.poll_id WHERE v.user_id = $1 ORDER BY v.voted_at, v.poll_id",
    )
    .bind(user_id)
    .fetch_all(executor)
    .await?)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input(choices: &[&str], duration_seconds: i64) -> pb::PollInput {
        pb::PollInput {
            choices: choices.iter().map(|&choice| choice.to_owned()).collect(),
            duration_seconds,
            ..Default::default()
        }
    }

    #[test]
    fn a_poll_has_two_to_ten_different_choices_and_a_sane_end() {
        let poll = NewPoll::from_input(&input(&[" 春  の日 ", "夏"], 3600)).unwrap();
        assert_eq!(
            (poll.choices, poll.duration),
            (vec!["春 の日".to_owned(), "夏".to_owned()], Duration::from_secs(3600))
        );
        assert!(NewPoll::from_input(&input(&["a", "b"], 300)).is_ok());
        let long = "あ".repeat(MAX_CHOICE_CHARS + 1);
        let eleven: Vec<String> = (0..=MAX_CHOICES).map(|i| i.to_string()).collect();
        let eleven: Vec<&str> = eleven.iter().map(String::as_str).collect();
        for bad in [
            input(&["a"], 300),
            input(&eleven, 300),
            input(&["a", " "], 300),
            input(&["a", " a"], 300),
            input(&["a", &long], 300),
            input(&["a", "b"], 0),
            input(&["a", "b"], 299),
            input(&["a", "b"], 30 * 24 * 3600 + 1),
            input(&["a", "b"], -300),
        ] {
            assert_eq!(NewPoll::from_input(&bad).unwrap_err().reason, "POLL_INVALID", "{bad:?}");
        }
    }

    #[test]
    fn picks_are_checked() {
        let poll = |multiple| Poll {
            id: Uuid::nil(),
            choices: vec!["a".into(), "b".into(), "c".into()],
            votes: vec![0; 3],
            multiple,
            ends_at: now() + MIN_DURATION,
            closed_at: None,
            voter_count: 0,
            revision: 0,
        };
        assert_eq!(poll(true).picked(&[2, 0]).unwrap(), vec![0, 2]);
        assert_eq!(poll(false).picked(&[]).unwrap(), Vec::<i32>::new(), "taken back");
        for (choices, multiple) in [(vec![0, 1], false), (vec![3], true), (vec![-1], true), (vec![1, 1], true)] {
            assert_eq!(poll(multiple).picked(&choices).unwrap_err().reason, "INVALID_CHOICE");
        }
    }
}
