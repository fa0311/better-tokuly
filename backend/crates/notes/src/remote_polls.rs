//! Polls of posts from other servers ([`crate::remote`]).
//!
//! Their server counts. What it last told is kept here and shown with the time it was told; a vote from here
//! is added to it until the next counts arrive, which have it if that server took it. Votes are as
//! private and as final as in our own polls ([`crate::polls`], whose checks they pass), but that server learns
//! who cast them: it is what makes them count once.
//!
//! Casting one goes out through [`RemoteVotes`], which the federation domain answers (the server bridges it):
//! whether the voter may, and the message, stored in the transaction of the vote.
use std::collections::HashMap;

use async_trait::async_trait;
use chrono::Utc;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    host::Site,
    jobs::Turns,
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
    text::excerpt,
};
use tokuly_proto::{
    common::SubjectType,
    notes::{Note, Poll, PollChoice, PollResultsVisibility},
};

use crate::{
    Notes,
    polls::{self, Asked, Picks},
    remote::{RemoteEmoji, RemoteRow},
};

/// How long after its end the voters of a poll are told: by then its server has sent the last counts.
const TOLD_AFTER: chrono::Duration = chrono::Duration::minutes(5);
/// The part of a reported poll's choices its moderators read here; the rest is a tap away.
const REPORTED_CHARS: usize = 500;

/// What a post from another server asks.
#[derive(Debug, Clone, Default, PartialEq)]
pub enum Polled {
    #[default]
    Nothing,
    Poll(RemotePoll),
    /// A poll that is not shown here; clients link to the post on its server.
    Elsewhere,
}

/// A poll as its server tells it now.
#[derive(Debug, Clone, PartialEq)]
pub struct RemotePoll {
    pub choices: Vec<RemoteChoice>,
    pub multiple: bool,
    /// People who voted, if it says.
    pub voters: Option<i64>,
    pub ends_at: Option<Time>,
    pub closed: bool,
    /// The custom emoji the choices name.
    pub emojis: Vec<RemoteEmoji>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteChoice {
    /// As its server writes it: what a vote names.
    pub name: String,
    /// As it is shown.
    pub text: String,
    /// Its votes; `None` while its server keeps them back.
    pub votes: Option<i64>,
}

/// A vote on its way to the server of the poll.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteVote {
    pub id: Uuid,
    pub user_id: Uuid,
    /// The author of the poll, and the poll: ActivityPub IDs.
    pub actor_uri: String,
    pub post_uri: String,
    /// The choices picked, as that server writes them.
    pub names: Vec<String>,
}

/// The counts of a poll of ours changed.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TallyChange {
    pub note_id: Uuid,
    /// The account of another server that voted. It is told to nobody.
    pub voter: Option<String>,
    /// Everybody may see the counts. Until the poll ends that is its author's choice.
    pub public: bool,
    /// The poll is over, and these are its results.
    pub ended: bool,
}

impl TallyChange {
    pub(crate) fn voted(poll: &crate::polls::PollRow, voter: Option<&str>) -> Self {
        let (note_id, voter) = (poll.note_id, voter.map(str::to_owned));
        Self { note_id, voter, public: poll.counts_are_public(), ended: false }
    }

    pub(crate) fn ended(note_id: Uuid) -> Self {
        Self { note_id, voter: None, public: true, ended: true }
    }
}

/// How votes, and the results of our polls, leave this server.
#[async_trait]
pub trait RemoteVotes: Send + Sync + 'static {
    /// Whether `user_id` may vote in a poll of `actor_uri`, refused with the reason. Asked before the transaction opens.
    async fn may_vote(&self, user_id: Uuid, actor_uri: &str) -> AppResult<()>;
    /// Sends the vote to the author's server, and to nobody else, once `tx` commits.
    async fn send(&self, tx: &mut Transaction<'_, Postgres>, vote: &RemoteVote) -> AppResult<()>;
    /// The counts of a poll of ours changed in `tx`: told to the servers that have the note.
    async fn tally_changed(&self, tx: &mut Transaction<'_, Postgres>, change: &TallyChange) -> AppResult<()>;
}

/// Until the server connects the federation domain.
pub(crate) struct NoVotes;

#[async_trait]
impl RemoteVotes for NoVotes {
    async fn may_vote(&self, _: Uuid, _: &str) -> AppResult<()> {
        Err(AppError::precondition("FEDERATION_OFF", "the account does not federate"))
    }

    async fn send(&self, _: &mut Transaction<'_, Postgres>, _: &RemoteVote) -> AppResult<()> {
        Ok(())
    }

    async fn tally_changed(&self, _: &mut Transaction<'_, Postgres>, _: &TallyChange) -> AppResult<()> {
        Ok(())
    }
}

#[derive(Debug, sqlx::FromRow)]
struct PollRow {
    note_id: Uuid,
    names: Vec<String>,
    choices: Vec<String>,
    votes: Vec<i64>,
    multiple: bool,
    voter_count: Option<i64>,
    ends_at: Option<Time>,
    closed: bool,
    counted_at: Option<Time>,
    emojis: sqlx::types::Json<Vec<RemoteEmoji>>,
}

const POLL_COLUMNS: &str = "note_id, names, choices, votes, multiple, voter_count, ends_at, closed, counted_at, emojis";

/// A person's own vote.
#[derive(Debug, sqlx::FromRow)]
struct Mine {
    note_id: Uuid,
    choices: Vec<i32>,
    undelivered: bool,
}

impl PollRow {
    fn is_over(&self) -> bool {
        self.closed || self.ends_at.is_some_and(|end| end <= Utc::now())
    }

    fn asked(&self) -> Asked<'_> {
        Asked { choices: &self.names, multiple: self.multiple, closed: self.is_over() }
    }

    fn view(&self, core: &Core, mine: Option<&Mine>) -> Poll {
        let told = self.counted_at.is_some();
        // Whoever may pick one has one vote: the votes are the voters.
        let voters = self.voter_count.unwrap_or(if self.multiple { 0 } else { self.votes.iter().sum() });
        Poll {
            choices: self
                .choices
                .iter()
                .zip(&self.votes)
                .map(|(text, votes)| PollChoice {
                    text: text.clone(),
                    votes: if told { *votes } else { 0 },
                    ..Default::default()
                })
                .collect(),
            multiple: self.multiple,
            ends_at: opt_ts(self.ends_at),
            results_visibility: if told {
                PollResultsVisibility::POLL_RESULTS_VISIBILITY_ALWAYS
            } else {
                PollResultsVisibility::POLL_RESULTS_VISIBILITY_AFTER_END
            }
            .into(),
            closed: self.is_over(),
            results_visible: told,
            voter_count: if told { voters } else { 0 },
            my_choices: mine.map(|mine| mine.choices.clone()).unwrap_or_default(),
            counted_at: opt_ts(self.counted_at),
            vote_undelivered: mine.is_some_and(|mine| mine.undelivered),
            choices_version: self.asked().version(),
            emojis: self.emojis.iter().map(|emoji| emoji.to_proto(core)).collect(),
            ..Default::default()
        }
    }
}

/// Whether the poll of the post `note_id` still has the choices it is stored with; `None` when none is stored.
/// Locks the poll.
pub(crate) async fn asks_the_same(tx: &mut PgConnection, note_id: Uuid, poll: &RemotePoll) -> AppResult<Option<bool>> {
    let names: Vec<&str> = poll.choices.iter().map(|choice| choice.name.as_str()).collect();
    Ok(sqlx::query_scalar(
        "SELECT (names, multiple) = ($2::text[], $3) FROM note_remote_polls WHERE note_id = $1 FOR UPDATE",
    )
    .bind(note_id)
    .bind(names)
    .bind(poll.multiple)
    .fetch_optional(&mut *tx)
    .await?)
}

/// Whether what is kept of the poll of `note_id`, which asks the same as `poll`, is further along than `poll` tells: for
/// two that nothing else orders. No vote is taken back, on Mastodon or on Misskey, so of two counts the greater is the
/// newer; a poll that is over does not open again, and results that were told are not kept back again. The poll is locked.
pub(crate) async fn has_counted_further(tx: &mut PgConnection, note_id: Uuid, poll: &RemotePoll) -> AppResult<bool> {
    // Without the votes from here that were added since its server told them.
    let kept: Option<(bool, bool, i64)> = sqlx::query_as(
        "SELECT closed, counted_at IS NOT NULL,
                ((SELECT COALESCE(sum(told), 0) FROM unnest(votes) told)
                 - (SELECT COALESCE(sum(cardinality(v.choices)), 0) FROM note_remote_poll_votes v
                    WHERE v.note_id = p.note_id AND v.added))::bigint
         FROM note_remote_polls p WHERE note_id = $1",
    )
    .bind(note_id)
    .fetch_optional(&mut *tx)
    .await?;
    let told = poll.choices.iter().any(|choice| choice.votes.is_some());
    let total = poll.choices.iter().filter_map(|choice| choice.votes).sum();
    Ok(kept.is_some_and(|kept| kept > (poll.closed, told, total)))
}

/// Stores what the post `note_id` asks now. Its votes here go when the choices are others than they were
/// picked from: Mastodon drops the votes it has then, too.
pub(crate) async fn store(tx: &mut PgConnection, note_id: Uuid, polled: &Polled) -> AppResult<()> {
    let Polled::Poll(poll) = polled else {
        sqlx::query("DELETE FROM note_remote_polls WHERE note_id = $1").bind(note_id).execute(&mut *tx).await?;
        return Ok(());
    };
    let names: Vec<&str> = poll.choices.iter().map(|choice| choice.name.as_str()).collect();
    let texts: Vec<&str> = poll.choices.iter().map(|choice| choice.text.as_str()).collect();
    let votes: Vec<i64> = poll.choices.iter().map(|choice| choice.votes.unwrap_or(0)).collect();
    let told = poll.choices.iter().any(|choice| choice.votes.is_some());
    let tell_at = if poll.closed { Some(Utc::now()) } else { poll.ends_at.map(|end| end + TOLD_AFTER) };
    let same = asks_the_same(tx, note_id, poll).await?;
    match same {
        None => {}
        Some(false) => {
            sqlx::query("DELETE FROM note_remote_poll_votes WHERE note_id = $1")
                .bind(note_id)
                .execute(&mut *tx)
                .await?;
        }
        // These counts are that server's alone.
        Some(true) => {
            sqlx::query("UPDATE note_remote_poll_votes SET added = false WHERE note_id = $1 AND added")
                .bind(note_id)
                .execute(&mut *tx)
                .await?;
        }
    }
    sqlx::query(
        "INSERT INTO note_remote_polls (note_id, names, choices, votes, multiple, voter_count, ends_at, closed,
                                        counted_at, emojis, tell_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CASE WHEN $9 THEN now() END, $10, $11)
         ON CONFLICT (note_id) DO UPDATE
         SET names = EXCLUDED.names, choices = EXCLUDED.choices, votes = EXCLUDED.votes, multiple = EXCLUDED.multiple,
             voter_count = EXCLUDED.voter_count, ends_at = EXCLUDED.ends_at, closed = EXCLUDED.closed,
             counted_at = EXCLUDED.counted_at, emojis = EXCLUDED.emojis, tell_at = EXCLUDED.tell_at,
             told_at = CASE WHEN $12 THEN note_remote_polls.told_at END",
    )
    .bind(note_id)
    .bind(&names)
    .bind(&texts)
    .bind(&votes)
    .bind(poll.multiple)
    .bind(poll.voters.filter(|_| told))
    .bind(poll.ends_at)
    .bind(poll.closed)
    .bind(told)
    .bind(crate::model::to_json(&poll.emojis)?)
    .bind(tell_at)
    .bind(same == Some(true))
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Whether the vote `id` still stands, in a poll that is still open: asked before each attempt to deliver it. One whose
/// poll asks something else by now is gone ([`store`]).
pub async fn vote_stands(core: &Core, id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM note_remote_poll_votes v JOIN note_remote_polls p ON p.note_id = v.note_id
             WHERE v.id = $1 AND NOT p.closed AND (p.ends_at IS NULL OR p.ends_at > now()))",
    )
    .bind(id)
    .fetch_one(&core.db)
    .await?)
}

/// The vote `id` did not reach the server of the poll and will not be sent again: its voter sees so, and it is no
/// longer in the counts.
pub async fn vote_failed(tx: &mut PgConnection, id: Uuid) -> AppResult<()> {
    // The poll before the vote, as everywhere.
    let poll: Option<Uuid> = sqlx::query_scalar(
        "SELECT note_id FROM note_remote_polls
         WHERE note_id = (SELECT note_id FROM note_remote_poll_votes WHERE id = $1) FOR UPDATE",
    )
    .bind(id)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(note_id) = poll else { return Ok(()) };
    let added: Option<Vec<i32>> = sqlx::query_scalar(
        "UPDATE note_remote_poll_votes v SET undelivered = true, added = false
         FROM (SELECT id, added FROM note_remote_poll_votes WHERE id = $1 FOR UPDATE) was
         WHERE v.id = was.id RETURNING CASE WHEN was.added THEN v.choices ELSE '{}' END",
    )
    .bind(id)
    .fetch_optional(&mut *tx)
    .await?;
    if let Some(choices) = added.filter(|choices| !choices.is_empty()) {
        count(tx, note_id, &choices, -1).await?;
    }
    Ok(())
}

/// Adds one voter's `choices` to the counts here, or (`by` -1) takes them back.
async fn count(tx: &mut PgConnection, note_id: Uuid, choices: &[i32], by: i64) -> AppResult<()> {
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "UPDATE note_remote_polls SET voter_count = voter_count + $3, votes = {} WHERE note_id = $1",
        polls::votes_moved("$2", "$3"),
    )))
    .bind(note_id)
    .bind(choices)
    .bind(by)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

impl Notes {
    /// The posts as notes for `user_id`, each with its poll.
    pub(crate) async fn remote_notes(&self, user_id: Uuid, rows: &[RemoteRow]) -> AppResult<Vec<Note>> {
        let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
        let mut polls = self.remote_poll_views(user_id, &ids).await?;
        Ok(rows.iter().map(|row| Note { poll: polls.remove(&row.id).into(), ..row.to_note(&self.core) }).collect())
    }

    pub(crate) async fn remote_poll_views(&self, user_id: Uuid, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, Poll>> {
        let sql = format!("SELECT {POLL_COLUMNS} FROM note_remote_polls WHERE note_id = ANY($1)");
        let polls: Vec<PollRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(note_ids).fetch_all(&self.core.db).await?;
        if polls.is_empty() {
            return Ok(HashMap::new());
        }
        let mine: Vec<Mine> = sqlx::query_as(
            "SELECT note_id, choices, undelivered FROM note_remote_poll_votes WHERE user_id = $1 AND note_id = ANY($2)",
        )
        .bind(user_id)
        .bind(note_ids)
        .fetch_all(&self.core.db)
        .await?;
        let mine: HashMap<Uuid, Mine> = mine.into_iter().map(|vote| (vote.note_id, vote)).collect();
        Ok(polls.iter().map(|poll| (poll.note_id, poll.view(&self.core, mine.get(&poll.note_id)))).collect())
    }

    /// Records `user_id`'s vote in the poll of a post they read, and has it sent. `origin`: its author and the post.
    pub(crate) async fn vote_elsewhere(
        &self,
        user_id: Uuid,
        note_id: Uuid,
        (actor_uri, post_uri): (String, String),
        picks: Picks<'_>,
    ) -> AppResult<Poll> {
        // Before whether they read it: whoever was blocked does not any more, and is told why.
        let votes = self.remote_votes();
        votes.may_vote(user_id, &actor_uri).await?;
        self.find_remote(Some(user_id), note_id, false).await?.or_not_found("NOTE_NOT_FOUND", "no such note")?;
        let mut tx = self.core.db.begin().await?;
        let sql = format!("SELECT {POLL_COLUMNS} FROM note_remote_polls WHERE note_id = $1 FOR UPDATE");
        let poll: PollRow = sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(note_id)
            .fetch_optional(&mut *tx)
            .await?
            .or_not_found("POLL_NOT_FOUND", "this note has no poll")?;
        let picked = poll.asked().decide(picks)?;
        let id = new_id();
        let voted = sqlx::query(
            "INSERT INTO note_remote_poll_votes (note_id, user_id, choices, id) VALUES ($1, $2, $3, $4)
             ON CONFLICT DO NOTHING",
        )
        .bind(note_id)
        .bind(user_id)
        .bind(&picked)
        .bind(id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        ensure!(voted == 1, already_exists, "ALREADY_VOTED", "you already voted in this poll");
        count(&mut tx, note_id, &picked, 1).await?;
        let names = picked.iter().filter_map(|index| poll.names.get(*index as usize).cloned()).collect();
        votes.send(&mut tx, &RemoteVote { id, user_id, actor_uri, post_uri, names }).await?;
        tx.commit().await?;
        self.remote_poll_views(user_id, &[note_id])
            .await?
            .remove(&note_id)
            .or_not_found("POLL_NOT_FOUND", "this note has no poll")
    }

    /// The choices of a post's poll in one line, for the moderators a report goes to; empty without one.
    pub(crate) async fn remote_poll_words(&self, note_id: Uuid) -> AppResult<String> {
        let choices: Option<Vec<String>> =
            sqlx::query_scalar("SELECT choices FROM note_remote_polls WHERE note_id = $1")
                .bind(note_id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(choices.map(|choices| format!(" 📊 {}", excerpt(&choices.join(" / "), REPORTED_CHARS))).unwrap_or_default())
    }

    /// Tells those who voted in polls elsewhere that are over, once each, if they still read the author (the poll
    /// closing worker; public for tools and tests). Returns how many polls.
    pub async fn close_remote_polls(&self) -> AppResult<usize> {
        let core = &self.core;
        // Most have no voter here.
        sqlx::query(
            "UPDATE note_remote_polls p SET told_at = now() WHERE told_at IS NULL AND tell_at <= now()
             AND NOT EXISTS (SELECT 1 FROM note_remote_poll_votes v WHERE v.note_id = p.note_id)",
        )
        .execute(&core.db)
        .await?;
        let over: Vec<Uuid> = sqlx::query_scalar(
            "SELECT note_id FROM note_remote_polls WHERE told_at IS NULL AND tell_at <= now() ORDER BY tell_at",
        )
        .fetch_all(&core.db)
        .await?;
        let mut told = 0;
        let mut turns = Turns::new("telling who voted in a poll of another server");
        for note_id in over {
            told += usize::from(turns.took(note_id, self.tell_voters_elsewhere(note_id).await).unwrap_or(false));
        }
        turns.end().map(|()| told)
    }

    async fn tell_voters_elsewhere(&self, note_id: Uuid) -> AppResult<bool> {
        let core = &self.core;
        let voters: Vec<Uuid> = sqlx::query_scalar(
            "SELECT v.user_id FROM note_remote_poll_votes v JOIN note_remote_notes n ON n.id = v.note_id
             JOIN note_remote_open_authors a ON a.id = n.author_id
             JOIN note_remote_readers r ON r.author_id = n.author_id AND r.user_id = v.user_id
             WHERE v.note_id = $1 AND n.removed_at IS NULL AND NOT a.suspended",
        )
        .bind(note_id)
        .fetch_all(&core.db)
        .await?;
        let voters = tokuly_identity::users::filter_active(core, &voters).await?;
        let post = match voters.first() {
            Some(voter) => self.find_remote(Some(*voter), note_id, false).await?,
            None => None,
        };
        let mut tx = core.db.begin().await?;
        let marked = sqlx::query(
            "UPDATE note_remote_polls SET told_at = now() WHERE note_id = $1 AND told_at IS NULL AND tell_at <= now()",
        )
        .bind(note_id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        if marked == 0 {
            return Ok(false); // told by another worker, or it runs longer now
        }
        if let Some(post) = &post {
            let told: Vec<_> = voters.iter().map(|user_id| remote_poll_ended(*user_id, post)).collect();
            outbound::notify_all(&mut tx, &told).await?;
        }
        tx.commit().await?;
        Ok(true)
    }
}

/// `notes.poll_ended` for a poll elsewhere. Opens its author's profile here, like every notification of a
/// post elsewhere; `data.url` is the post.
fn remote_poll_ended(recipient: Uuid, post: &RemoteRow) -> NotificationRequest {
    // Read by a person: their server's name in its own alphabet.
    let shown = post
        .address
        .rsplit_once('@')
        .and_then(|(name, host)| Some(format!("{name}@{}", Site::of_address(&format!("https://{host}/"))?.shown())));
    let shown = shown.unwrap_or_else(|| post.address.clone());
    NotificationRequest::new(
        recipient,
        "notes.poll_ended",
        polls::voted_poll_ended(),
        Localized::same(format!("{shown} {}", post.title())),
        tokuly_core::pages::fediverse(&post.address),
    )
    .subject(SubjectType::SUBJECT_TYPE_NOTE, post.id)
    .collapse(format!("notes.poll_ended:{}", post.id))
    .data(serde_json::json!({ "note_id": post.id, "url": post.url, "address": post.address }))
}
