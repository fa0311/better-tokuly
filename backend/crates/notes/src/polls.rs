//! Polls on notes: 2–10 choices, one or several picks, an end time and who
//! sees the counts when.
//!
//! Votes are private. `note_poll_votes` keeps who picked what only so a
//! vote is final and voters can be told when the poll ends; nothing reads it
//! back for anyone but the voter themself, and the counts are the only
//! thing ever shown (to the people the results visibility allows).
//!
//! Accounts of other servers vote too (`note_poll_remote_votes`), by the same rules and into the same counts. Which of
//! them may is the federation domain's to say; it also tells their servers the results ([`RemoteVotes::tally_changed`]).
//!
//! [`RemoteVotes::tally_changed`]: crate::remote_polls::RemoteVotes::tally_changed
use std::{collections::HashMap, time::Duration};

use chrono::{DateTime, Utc};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    adults_only,
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::{
    common::SubjectType,
    notes::{Poll, PollChoice, PollTally, notes_event::Event as Push},
};
use tokuly_social::graph;

use crate::{
    Notes,
    content::NewPoll,
    model::{NoteRow, TITLE_CHARS, note_path, note_topic},
    remote_polls::TallyChange,
    visibility::{self, Viewer},
};

/// Votes one user may cast per minute.
const VOTES_PER_MINUTE: u32 = 60;
/// At most one vote push per poll in this long.
const PUSH_EVERY: Duration = Duration::from_secs(3);
/// Polls closed per pass of the closing worker.
const CLOSE_BATCH: i64 = 100;

const ALWAYS: i32 = 1;
const AFTER_VOTING: i32 = 2;
const AFTER_END: i32 = 3;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct PollRow {
    pub note_id: Uuid,
    pub choices: Vec<String>,
    pub votes: Vec<i64>,
    pub multiple: bool,
    pub results_visibility: i32,
    pub ends_at: DateTime<Utc>,
    pub closed_at: Option<DateTime<Utc>>,
    pub voter_count: i64,
}

const POLL_COLUMNS: &str = "note_id, choices, votes, multiple, results_visibility, ends_at, closed_at, voter_count";

impl PollRow {
    /// Whether everybody may see the counts now, without voting.
    pub fn counts_are_public(&self) -> bool {
        self.closed() || self.results_visibility == ALWAYS
    }

    fn closed(&self) -> bool {
        // Closed is closed, whatever this process's clock says.
        self.closed_at.is_some() || self.ends_at <= Utc::now()
    }

    fn asked(&self) -> Asked<'_> {
        Asked { choices: &self.choices, multiple: self.multiple, closed: self.closed() }
    }

    /// The poll as `viewer` sees it, with their own choices.
    pub fn view(&self, viewer: &Viewer, author: Uuid, mine: Option<&Vec<i32>>) -> Poll {
        let closed = self.closed();
        let voted = mine.is_some();
        let results_visible = match self.results_visibility {
            AFTER_VOTING => closed || voted || viewer.is(author),
            AFTER_END => closed,
            ALWAYS => true,
            // Unknown: counts are not secret, voters are.
            _ => true,
        };
        Poll {
            choices: self
                .choices
                .iter()
                .zip(self.votes.iter().copied().chain(std::iter::repeat(0)))
                .map(|(text, votes)| PollChoice {
                    text: text.clone(),
                    votes: if results_visible { votes } else { 0 },
                    ..Default::default()
                })
                .collect(),
            multiple: self.multiple,
            ends_at: ts(self.ends_at),
            results_visibility: self.results_visibility.into(),
            closed,
            results_visible,
            voter_count: if results_visible { self.voter_count } else { 0 },
            my_choices: mine.cloned().unwrap_or_default(),
            choices_version: self.asked().version(),
            ..Default::default()
        }
    }
}

/// Stores the poll of a new note.
pub(crate) async fn insert(tx: &mut Transaction<'_, Postgres>, note_id: Uuid, poll: &NewPoll) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO note_polls (note_id, choices, votes, multiple, results_visibility, ends_at)
         VALUES ($1, $2, array_fill(0::bigint, ARRAY[cardinality($2::text[])]), $3, $4, now() + make_interval(secs => $5))",
    )
    .bind(note_id)
    .bind(&poll.choices)
    .bind(poll.multiple)
    .bind(poll.results_visibility)
    .bind(poll.duration_seconds as f64)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// The poll of a note, locked: votes in it are decided and counted one at a time, and none after it closed.
async fn lock(tx: &mut PgConnection, note_id: Uuid) -> AppResult<Option<PollRow>> {
    let sql = format!("SELECT {POLL_COLUMNS} FROM note_polls WHERE note_id = $1 FOR UPDATE");
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_id).fetch_optional(&mut *tx).await?)
}

/// Adds one to each of `picked`, and to the voters for somebody's first pick.
async fn count(tx: &mut PgConnection, note_id: Uuid, picked: &[i32], first: bool) -> AppResult<PollRow> {
    let sql = format!(
        "UPDATE note_polls SET voter_count = voter_count + $3, votes = {} WHERE note_id = $1 RETURNING {POLL_COLUMNS}",
        votes_moved("$2", "1")
    );
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(note_id)
        .bind(picked)
        .bind(i64::from(first))
        .fetch_one(&mut *tx)
        .await?)
}

/// What a poll asks, whoever's it is.
pub(crate) struct Asked<'a> {
    pub choices: &'a [String],
    pub multiple: bool,
    pub closed: bool,
}

/// The picks of a vote, and the [`Asked::version`] of the choices they were picked from.
#[derive(Debug, Clone, Copy)]
pub(crate) struct Picks<'a> {
    pub choices: &'a [i32],
    pub version: &'a str,
}

impl Asked<'_> {
    /// Which choices these are (`Poll.choices_version`).
    pub fn version(&self) -> String {
        let asked = serde_json::json!([self.multiple, self.choices]).to_string();
        tokuly_core::keys::sha256_hex(asked.as_bytes())[..32].to_owned()
    }

    /// The one place that decides a vote, whoever's poll it is and wherever the voter: the poll still runs, it asks
    /// what the voter read, and the picks (all of that voter's) are fine. The choices in order. That it is their first is for the row of the
    /// vote to say. Asked while the poll is locked: what is decided is what is recorded.
    pub fn decide(&self, picks: Picks<'_>) -> AppResult<Vec<i32>> {
        ensure!(!self.closed, precondition, "POLL_CLOSED", "this poll has ended");
        ensure!(self.version() == picks.version, precondition, "POLL_CHANGED", "this poll asks something else now");
        check_choices(picks.choices, self.choices.len(), self.multiple)
    }
}

/// SQL: `votes` with `by` added to each of `choices` (parameters, or SQL).
pub(crate) fn votes_moved(choices: &str, by: &str) -> String {
    format!(
        "(SELECT array_agg(v + CASE WHEN (i - 1) = ANY({choices}) THEN {by} ELSE 0 END ORDER BY i)
          FROM unnest(votes) WITH ORDINALITY AS t(v, i))"
    )
}

/// Checks the picks of a vote: indexes in range, no repeats, exactly one
/// unless the poll allows several.
fn check_choices(choices: &[i32], available: usize, multiple: bool) -> AppResult<Vec<i32>> {
    let mut picked = choices.to_vec();
    picked.sort_unstable();
    picked.dedup();
    let valid = !picked.is_empty()
        && picked.len() == choices.len()
        && (multiple || picked.len() == 1)
        && picked.iter().all(|index| (0..available as i32).contains(index));
    ensure!(valid, invalid, "INVALID_CHOICE", "pick one of the poll's choices (several only where the poll allows it)");
    Ok(picked)
}

impl Notes {
    /// The polls of these notes as `viewer` sees them.
    pub(crate) async fn poll_views(&self, viewer: &Viewer, notes: &[&NoteRow]) -> AppResult<HashMap<Uuid, Poll>> {
        let ids: Vec<Uuid> = notes.iter().map(|note| note.id).collect();
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let sql = format!("SELECT {POLL_COLUMNS} FROM note_polls WHERE note_id = ANY($1)");
        let polls: Vec<PollRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(&ids).fetch_all(&self.core.db).await?;
        if polls.is_empty() {
            return Ok(HashMap::new());
        }
        let mine: HashMap<Uuid, Vec<i32>> = match viewer.id {
            Some(user_id) => {
                let rows: Vec<(Uuid, Vec<i32>)> = sqlx::query_as(
                    "SELECT note_id, choices FROM note_poll_votes WHERE user_id = $1 AND note_id = ANY($2)",
                )
                .bind(user_id)
                .bind(&ids)
                .fetch_all(&self.core.db)
                .await?;
                rows.into_iter().collect()
            }
            None => HashMap::new(),
        };
        let authors: HashMap<Uuid, Uuid> = notes.iter().map(|note| (note.id, note.author_id)).collect();
        Ok(polls
            .iter()
            .map(|poll| (poll.note_id, poll.view(viewer, authors[&poll.note_id], mine.get(&poll.note_id))))
            .collect())
    }

    /// The poll of a note `viewer` can see, or of a post from another server they read, as it is now.
    pub(crate) async fn poll(&self, viewer: &Viewer, note_id: Uuid) -> AppResult<Poll> {
        let poll = match self.find_remote(viewer.id, note_id, false).await? {
            Some(_) => match viewer.id {
                Some(user_id) => self.remote_poll_views(user_id, &[note_id]).await?.remove(&note_id),
                None => None,
            },
            None => {
                let note = self.require_note(viewer, note_id).await?;
                self.poll_views(viewer, &[&note]).await?.remove(&note_id)
            }
        };
        poll.or_not_found("POLL_NOT_FOUND", "this note has no poll")
    }

    /// Records `user_id`'s vote in the poll of a note they can see, or of a post from another server they read.
    pub(crate) async fn vote(&self, user_id: Uuid, note_id: Uuid, picks: Picks<'_>) -> AppResult<Poll> {
        let core = &self.core;
        core.cache.rate_limit(&format!("notes:vote:{user_id}"), VOTES_PER_MINUTE, Duration::from_secs(60)).await?;
        if let Some(origin) = crate::remote::origin(core, note_id).await? {
            return self.vote_elsewhere(user_id, note_id, origin, picks).await;
        }
        let viewer = Viewer::load(core, Some(user_id)).await?;
        let note = self.require_note(&viewer, note_id).await?;
        let mut tx = core.db.begin().await?;
        let poll = lock(&mut tx, note.id).await?.or_not_found("POLL_NOT_FOUND", "this note has no poll")?;
        let picked = poll.asked().decide(picks)?;
        let voted = sqlx::query(
            "INSERT INTO note_poll_votes (note_id, user_id, choices) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
        )
        .bind(note.id)
        .bind(user_id)
        .bind(&picked)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        ensure!(voted == 1, already_exists, "ALREADY_VOTED", "you already voted in this poll");
        let poll = count(&mut tx, note.id, &picked, true).await?;
        self.remote_votes().tally_changed(&mut tx, &TallyChange::voted(&poll, None)).await?;
        tx.commit().await?;
        self.push_tally(&poll, false).await;
        Ok(poll.view(&viewer, note.author_id, Some(&picked)))
    }

    /// Counts the vote of an account of another server for `choice` in the poll of a note everyone may see. Servers send
    /// one pick at a time, also where a poll allows several. False: it does not count, by the rules of any vote. The
    /// federation domain, which asks, has decided whether this account may vote at all.
    pub async fn vote_from_elsewhere(&self, note_id: Uuid, actor_uri: &str, choice: &str) -> AppResult<bool> {
        if self.find_note(&Viewer::anonymous(), note_id).await?.is_none() {
            return Ok(false);
        }
        let mut tx = self.core.db.begin().await?;
        let Some(poll) = lock(&mut tx, note_id).await? else { return Ok(false) };
        let Some(index) = poll.choices.iter().position(|text| text == choice) else { return Ok(false) };
        let pick = index as i32;
        let mut picks: Vec<i32> =
            sqlx::query_scalar("SELECT choices FROM note_poll_remote_votes WHERE note_id = $1 AND actor_uri = $2")
                .bind(note_id)
                .bind(actor_uri)
                .fetch_optional(&mut *tx)
                .await?
                .unwrap_or_default();
        let first = picks.is_empty();
        picks.push(pick);
        // It says what it read by naming the choice, which was found under the lock.
        let asked = poll.asked();
        let Ok(picks) = asked.decide(Picks { choices: &picks, version: &asked.version() }) else { return Ok(false) };
        sqlx::query(
            "INSERT INTO note_poll_remote_votes (note_id, actor_uri, choices) VALUES ($1, $2, $3)
             ON CONFLICT (note_id, actor_uri) DO UPDATE SET choices = EXCLUDED.choices",
        )
        .bind(note_id)
        .bind(actor_uri)
        .bind(picks)
        .execute(&mut *tx)
        .await?;
        let poll = count(&mut tx, note_id, &[pick], first).await?;
        self.remote_votes().tally_changed(&mut tx, &TallyChange::voted(&poll, Some(actor_uri))).await?;
        tx.commit().await?;
        self.push_tally(&poll, false).await;
        Ok(true)
    }

    /// Tells the note's topic that its poll moved. The topic is shared by
    /// everyone showing the note, so it carries the number of voters only
    /// when everyone may see it (results always visible, or the poll ended).
    /// Votes push at most once per [`PUSH_EVERY`] per poll; closing always does.
    async fn push_tally(&self, poll: &PollRow, closed: bool) {
        if !closed {
            let key = format!("notes:poll-push:{}", poll.note_id.simple());
            if !self.core.cache.set_nx(&key, "1", PUSH_EVERY).await.unwrap_or(true) {
                return;
            }
        }
        let public = closed || poll.results_visibility == ALWAYS;
        let tally = PollTally {
            note_id: poll.note_id.to_string(),
            voter_count: if public { poll.voter_count } else { 0 },
            closed,
            ..Default::default()
        };
        self.push_topic(&note_topic(poll.note_id), Push::PollUpdated(Box::new(tally))).await;
    }

    /// Closes polls whose end has come and tells their voters and authors,
    /// once each (the poll closing worker; public for tools and tests).
    /// Returns how many closed.
    pub async fn close_polls(&self) -> AppResult<usize> {
        let core = &self.core;
        let sql = format!(
            "SELECT {POLL_COLUMNS} FROM note_polls WHERE closed_at IS NULL AND ends_at <= now() ORDER BY ends_at LIMIT $1"
        );
        let due: Vec<PollRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(CLOSE_BATCH).fetch_all(&core.db).await?;
        let mut closed = 0;
        for poll in due {
            let sql = format!("SELECT {} FROM notes n WHERE n.id = $1", crate::model::NOTE_COLUMNS);
            let Some(note): Option<NoteRow> =
                sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(poll.note_id).fetch_optional(&core.db).await?
            else {
                continue;
            };
            // Who is told: voters who may still see the note (worked out
            // before the transaction opens), and the author.
            let voters: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM note_poll_votes WHERE note_id = $1")
                .bind(poll.note_id)
                .fetch_all(&core.db)
                .await?;
            let readers = self.still_reaching(&note, &voters).await?;
            let author = tokuly_identity::summary(core, note.author_id).await.ok();
            let mut tx = core.db.begin().await?;
            let marked =
                sqlx::query("UPDATE note_polls SET closed_at = now() WHERE note_id = $1 AND closed_at IS NULL")
                    .bind(poll.note_id)
                    .execute(&mut *tx)
                    .await?
                    .rows_affected();
            if marked == 0 {
                continue; // another worker got there first
            }
            // No vote is taken any more: who voted elsewhere is needed no longer.
            sqlx::query("DELETE FROM note_poll_remote_votes WHERE note_id = $1")
                .bind(poll.note_id)
                .execute(&mut *tx)
                .await?;
            self.remote_votes().tally_changed(&mut tx, &TallyChange::ended(poll.note_id)).await?;
            for user_id in readers.iter().copied().chain(std::iter::once(note.author_id)) {
                outbound::notify(&mut *tx, &poll_ended(user_id, &note, author.as_ref().map(|a| a.handle.as_str())))
                    .await?;
            }
            tx.commit().await?;
            closed += 1;
            self.push_tally(&poll, true).await;
        }
        Ok(closed)
    }

    /// Of `people`, those who may see `note` now (by its audience, without
    /// anyone in a block with the author).
    pub(crate) async fn still_reaching(&self, note: &NoteRow, people: &[Uuid]) -> AppResult<Vec<Uuid>> {
        if people.is_empty() {
            return Ok(Vec::new());
        }
        let core = &self.core;
        let author = note.author_id;
        let hidden = graph::blocked_ids_either(core, author).await?;
        let mut allowed: Vec<Uuid> = if note.is_listed() {
            people.to_vec()
        } else if note.visibility == visibility::PRIVATE {
            note.direct_user_ids.clone()
        } else {
            let mut members = graph::audience_member_ids(core, author, note.audience()).await?;
            if note.visibility != visibility::PUBLIC
                && let Some(answered) = note.reply_to_author_id
            {
                members.push(answered);
            }
            members
        };
        allowed.retain(|id| people.contains(id) && *id != author && !hidden.contains(id));
        allowed.sort_unstable();
        allowed.dedup();
        if note.adults_only {
            allowed = adults_only::who_may_see(&core.db, &allowed).await?;
        }
        tokuly_identity::users::filter_active(core, &allowed).await
    }
}

pub(crate) fn voted_poll_ended() -> Localized {
    Localized::new("投票したアンケートの結果が出たよ！", "A poll you voted in has ended")
}

/// `notes.poll_ended`: a poll the recipient voted in (or wrote) ended.
fn poll_ended(recipient: Uuid, note: &NoteRow, author_handle: Option<&str>) -> NotificationRequest {
    let (title, body) = if recipient == note.author_id {
        (Localized::new("アンケートの結果が出たよ！", "Your poll has ended"), note.line(TITLE_CHARS))
    } else {
        let by = author_handle.map(|handle| format!("@{handle} ")).unwrap_or_default();
        let line = note.line(TITLE_CHARS);
        (voted_poll_ended(), Localized::new(format!("{by}{}", line.ja), format!("{by}{}", line.en)))
    };
    NotificationRequest::new(recipient, "notes.poll_ended", title, body, note_path(note.id))
        .subject(SubjectType::SUBJECT_TYPE_NOTE, note.id)
        .collapse(format!("notes.poll_ended:{}", note.id))
        .data(serde_json::json!({ "note_id": note.id }))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn poll(visibility: i32, ends_in: i64) -> PollRow {
        PollRow {
            note_id: Uuid::now_v7(),
            choices: vec!["a".into(), "b".into()],
            votes: vec![3, 1],
            multiple: false,
            results_visibility: visibility,
            ends_at: Utc::now() + chrono::Duration::seconds(ends_in),
            closed_at: None,
            voter_count: 4,
        }
    }

    #[test]
    fn counts_show_only_when_the_results_visibility_allows() {
        let (author, reader) = (Uuid::now_v7(), Uuid::now_v7());
        let viewer = Viewer::default();
        let open_always = poll(ALWAYS, 60).view(&viewer, author, None);
        assert!(open_always.results_visible && open_always.choices[0].votes == 3);
        let after_voting = poll(AFTER_VOTING, 60);
        assert!(!after_voting.view(&viewer, author, None).results_visible);
        let hidden = after_voting.view(&viewer, author, None);
        assert_eq!((hidden.choices[0].votes, hidden.voter_count), (0, 0), "nothing leaks while hidden");
        assert!(after_voting.view(&viewer, author, Some(&vec![0])).results_visible);
        assert!(poll(AFTER_VOTING, -1).view(&viewer, author, None).results_visible);
        assert!(!poll(AFTER_END, 60).view(&viewer, author, Some(&vec![1])).results_visible);
        assert!(poll(AFTER_END, -1).view(&viewer, reader, None).closed);
    }

    #[test]
    fn a_version_names_the_choices_in_their_order_and_nothing_else() {
        let of = |choices: &[&str], multiple| {
            let choices: Vec<String> = choices.iter().map(|&choice| choice.to_owned()).collect();
            Asked { choices: &choices, multiple, closed: false }.version()
        };
        let version = of(&["a", "b"], false);
        assert_eq!(version, of(&["a", "b"], false));
        for other in
            [of(&["c", "b"], false), of(&["b", "a"], false), of(&["a", "b"], true), of(&["a", "b", "c"], false)]
        {
            assert_ne!(version, other);
        }
        assert_ne!(of(&["a\",\"b"], false), version, "no choice reads as two");
        let (counted, author) = (poll(ALWAYS, 60), Uuid::now_v7());
        let later = PollRow { votes: vec![9, 9], voter_count: 18, ..poll(AFTER_END, -1) };
        let shown = |poll: &PollRow| poll.view(&Viewer::default(), author, None).choices_version;
        assert_eq!(shown(&counted), shown(&later));
    }

    #[test]
    fn picks_are_checked() {
        assert_eq!(check_choices(&[1], 3, false).unwrap(), vec![1]);
        assert_eq!(check_choices(&[2, 0], 3, true).unwrap(), vec![0, 2]);
        for (choices, multiple) in
            [(vec![], true), (vec![0, 1], false), (vec![3], true), (vec![-1], true), (vec![1, 1], true)]
        {
            assert_eq!(check_choices(&choices, 3, multiple).unwrap_err().reason, "INVALID_CHOICE");
        }
    }
}
