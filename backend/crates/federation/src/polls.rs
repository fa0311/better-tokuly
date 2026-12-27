//! Polls of other servers (`Question` of the ActivityStreams vocabulary), and votes in them from here.
//!
//! They are read and voted in as [FEP-9967](https://codeberg.org/fediverse/fep/src/branch/main/fep/9967/fep-9967.md)
//! writes down what Mastodon began and Misskey does too: the choices are `oneOf` (one may be picked) or `anyOf`, each
//! a `Note` with its `name` and its votes as `replies.totalItems`; `endTime` or `closed` says when it ends; `votersCount`
//! (`toot:votersCount`) how many voted. A vote is a `Note` with the `name` of a choice and no `content`, sent to the
//! author alone, one for each choice. A choice without a number is one whose votes its server keeps back: so
//! Mastodon says it.
//!
//! Polls of notes here go out as the same `Question` ([`describe`]), and votes in them come in the same way
//! ([`Federation::voted`]). The notes domain counts them ([`PublicNotes::vote`]) and says when the counts change
//! ([`Federation::tally_changed`]): they are told with an `Update` of the note, at most one every [`COUNTS_EVERY`], and once
//! when the poll ends. That `Update` has no newer `updated`, which would make it an edit to Mastodon.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};
use tokuly_proto::notes::Poll;

use crate::{
    Federation,
    as2::{self, time_of},
    delivery::{self, Wanted},
    documents, known_to,
    notes::{Polled, PublicNote, RemoteChoice, RemoteEmoji, RemotePoll, RemoteVote, TallyChange},
    publishing::{self, Lock, Publication},
    remote::{self, RemoteActor},
};

/// The most choices of a poll, and the most characters of a choice, taken. A poll beyond them is not shown in part: its
/// post links to it.
pub(crate) const MAX_CHOICES: usize = 50;
pub(crate) const MAX_CHOICE_CHARS: usize = 500;
/// More votes than this are not believed.
const MAX_COUNT: u64 = 1_000_000_000_000;
/// Votes one account elsewhere may cast here a minute, as many as one here.
const VOTES_PER_MINUTE: u32 = 60;
/// How long the votes in a poll gather before its new counts go out (Mastodon's interval).
pub(crate) const COUNTS_EVERY: chrono::Duration = chrono::Duration::minutes(3);
/// A job that is this late is not coming: the next vote queues another.
const COUNTS_LOST: chrono::Duration = chrono::Duration::hours(1);

/// The job that tells other servers the counts of a poll. A poll has one at a time.
pub(crate) struct TellCounts;

impl Kind for TellCounts {
    type Payload = TellCountsJob;
    const KIND: JobKind = JobKind::worker("federation.tell_counts");

    fn key(job: &TellCountsJob) -> Option<String> {
        Some(job.note_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct TellCountsJob {
    pub note_id: Uuid,
    pub author_id: Uuid,
    /// The poll is over, and these are its results.
    pub ended: bool,
}

/// What became of a vote from elsewhere, as far as its server is told.
#[derive(Debug, PartialEq, Eq)]
pub(crate) enum Voted {
    /// Taken in, whether it counts or not.
    Taken,
    /// For later: that account votes too often.
    TooOften,
}

/// When a poll of ours ends.
fn ends_at(poll: &Poll) -> Option<Time> {
    poll.ends_at.as_option().map(from_ts)
}

fn is_queued(due: Option<Time>) -> bool {
    due.is_some_and(|due| due > now() - COUNTS_LOST)
}

/// Queues the job that tells the counts, and notes when it is due unless it is the last.
/// `actor_uri` did something to a note here that stands, so its server has it: it hears what becomes of it. Goes with the
/// account elsewhere where that has an inbox of its own ([`Federation::forget_interactions`]).
pub(crate) async fn has_note(tx: &mut PgConnection, note_id: Uuid, actor_uri: &str) -> AppResult<()> {
    // The lock: a withdrawal finds the inbox, or this finds the note withdrawn.
    sqlx::query(
        "WITH standing AS (SELECT note_id FROM federation_notes WHERE note_id = $1 AND state = 'published' FOR SHARE)
         INSERT INTO federation_note_inboxes (note_id, inbox, by_vote)
         SELECT s.note_id, COALESCE(a.shared_inbox, a.inbox), true
         FROM standing s CROSS JOIN federation_remote_actors a WHERE a.uri = $2
         ON CONFLICT DO NOTHING",
    )
    .bind(note_id)
    .bind(actor_uri)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

async fn queue_counts(tx: &mut Transaction<'_, Postgres>, job: TellCountsJob, run_at: Option<Time>) -> AppResult<()> {
    if let Some(run_at) = run_at.filter(|_| !job.ended) {
        sqlx::query("UPDATE federation_notes SET counts_due_at = $2 WHERE note_id = $1")
            .bind(job.note_id)
            .bind(run_at)
            .execute(&mut **tx)
            .await?;
    }
    jobs::enqueue(tx, TellCounts, &job, EnqueueOptions { run_at }).await
}

/// The parts of a `Question` its poll says ([`describe`]): what a vote or the end changes.
pub(crate) const POLL_PARTS: [&str; 5] = ["oneOf", "anyOf", "votersCount", "closed", "endTime"];

/// The note was read while its poll ran, and that has ended since: what was read is not to be sent.
pub(crate) fn ended_since(note: &PublicNote) -> bool {
    note.poll.as_ref().is_some_and(|poll| !poll.closed && ends_at(poll).is_some_and(|end| end <= now()))
}

/// Makes the `Note` of a note here the `Question` its poll asks.
///
/// Counts not everybody may see yet are left out, with the number of voters: Mastodon and Misskey read a choice without
/// `totalItems` as one without votes, and Tokuly as one whose votes are kept back.
pub(crate) fn describe(poll: &Poll, object: &mut Value) {
    let choices: Vec<Value> = poll
        .choices
        .iter()
        .map(|choice| {
            let mut replies = json!({ "type": "Collection" });
            if poll.results_visible {
                replies["totalItems"] = json!(choice.votes);
            }
            json!({ "type": "Note", "name": choice.text, "replies": replies })
        })
        .collect();
    object["type"] = json!("Question");
    object[if poll.multiple { "anyOf" } else { "oneOf" }] = json!(choices);
    if poll.results_visible {
        object["votersCount"] = json!(poll.voter_count);
    }
    if let Some(end) = ends_at(poll).map(documents::rfc3339) {
        if poll.closed {
            object["closed"] = json!(end);
        }
        object["endTime"] = json!(end);
    }
}

/// The choice a post is a vote for, if it is a vote: it has a `name`, and says nothing else.
pub(crate) fn vote_of(object: &Value) -> Option<&str> {
    let says_nothing = as2::text(object, "content").is_none_or(|(text, _)| text.is_empty());
    let name = object["name"].as_str().filter(|name| !name.is_empty())?;
    (as2::has_type(object, "Note") && says_nothing).then_some(name)
}

fn count_of(value: &Value) -> Option<i64> {
    value.as_u64().filter(|count| *count <= MAX_COUNT).map(|count| count as i64)
}

/// The poll of a post, if it is one.
pub(crate) fn poll_of(object: &Value, emojis: &[RemoteEmoji], now: Time) -> Polled {
    if !as2::has_type(object, "Question") {
        return Polled::Nothing;
    }
    let (one, any) = (as2::values(&object["oneOf"]), as2::values(&object["anyOf"]));
    // Both at once is no poll of the vocabulary; one pick is right for either.
    let multiple = one.is_empty();
    let options = if multiple { any } else { one };
    if options.is_empty() {
        return Polled::Nothing;
    }
    if options.len() > MAX_CHOICES {
        return Polled::Elsewhere;
    }
    let mut choices: Vec<RemoteChoice> = Vec::with_capacity(options.len());
    for option in options {
        let name = as2::text(option, "name").map_or("", |(name, _)| name);
        let text = remote::clean_text(name, usize::MAX);
        // A vote names its choice: two of one name are one that cannot be told from the other.
        if text.is_empty()
            || name.contains('\0')
            || name.chars().nth(MAX_CHOICE_CHARS).is_some()
            || choices.iter().any(|choice| choice.name == name)
        {
            return Polled::Elsewhere;
        }
        let votes = count_of(&option["replies"]["totalItems"]).or_else(|| count_of(&option["_misskey_votes"]));
        choices.push(RemoteChoice { name: name.to_owned(), text, votes });
    }
    // `closed` is when it ended or will, or only that it did.
    let (closed, ends_at) = match &object["closed"] {
        Value::Null | Value::Bool(false) => (false, None),
        said => match time_of(said) {
            Some(end) => (end <= now, Some(end)),
            None => (true, None),
        },
    };
    let named = |emoji: &&RemoteEmoji| choices.iter().any(|choice| choice.text.contains(&format!(":{}:", emoji.name)));
    let emojis = emojis.iter().filter(named).cloned().collect();
    Polled::Poll(RemotePoll {
        multiple,
        voters: count_of(&object["votersCount"]),
        ends_at: ends_at.or_else(|| time_of(&object["endTime"])),
        closed,
        emojis,
        choices,
    })
}

impl Federation {
    /// Whether `user_id` may vote in a poll of the account `actor_uri` elsewhere; refused with the reason. What its
    /// server thinks of ours is only known once it answered the vote.
    pub async fn may_vote_elsewhere(&self, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
        self.require_federating(user_id).await?;
        let blocked = self.blocked_either(user_id, actor_uri).await?;
        ensure!(!blocked, precondition, "REMOTE_ACCOUNT_BLOCKED", "one of you blocked the other");
        Ok(())
    }

    async fn blocked_either(&self, user_id: Uuid, actor_uri: &str) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2)
                 OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2)",
        )
        .bind(user_id)
        .bind(actor_uri)
        .fetch_one(&self.core.db)
        .await?)
    }

    /// A vote of `signer`'s for `choice` in the poll of a note here, which counts or does not. Nobody is told who voted.
    pub(crate) async fn voted(&self, signer: &RemoteActor, note_id: Uuid, choice: &str) -> AppResult<Voted> {
        let Some(author_id) = self.published_author(note_id).await? else { return Ok(Voted::Taken) };
        // A limited server's accounts do nothing new here, as with a follow.
        if self.federating(author_id).await?.is_none()
            || self.blocked_either(author_id, &signer.uri).await?
            || self.policy_of(&signer.host).await?.refuses_follows()
        {
            return Ok(Voted::Taken);
        }
        // Not dropped like a post over its cap: whoever voted would believe that it counts. Their server tries again.
        let key = format!("federation:votes:{}", signer.uri);
        match self.core.cache.rate_limit(&key, VOTES_PER_MINUTE, Duration::from_secs(60)).await {
            Err(e) if e.reason == "RATE_LIMITED" => return Ok(Voted::TooOften),
            limit => limit?,
        }
        self.notes().vote(note_id, &signer.uri, choice).await?;
        Ok(Voted::Taken)
    }

    /// The counts of a poll here changed in `tx`. A note other servers have is told of again: after a while, so that
    /// votes go together, or now that the poll is over.
    pub async fn tally_changed(&self, tx: &mut Transaction<'_, Postgres>, change: &TallyChange) -> AppResult<()> {
        if !self.cfg.enabled || (change.voter.is_none() && !change.public) {
            return Ok(());
        }
        // A note going out just now is not published yet: that waits for this vote and looks at the counts again, or
        // this finds it published.
        publishing::lock(tx, change.note_id, Lock::Change).await?;
        // The lock: a job that takes the counts now waits for this vote, or this finds that the job took them.
        let published: Option<(Uuid, Option<Time>)> = sqlx::query_as(
            "SELECT author_id, counts_due_at FROM federation_notes WHERE note_id = $1 AND state = 'published' FOR UPDATE",
        )
        .bind(change.note_id)
        .fetch_optional(&mut **tx)
        .await?;
        let Some((author_id, due)) = published else { return Ok(()) };
        if let Some(voter) = &change.voter {
            // Who votes has the note: their server hears of its results, and of its deletion.
            has_note(tx, change.note_id, voter).await?;
            // And it read the author's actor for that.
            known_to::heard_from_uri(tx, author_id, voter).await?;
        }
        if !change.public || (is_queued(due) && !change.ended) {
            return Ok(());
        }
        let run_at = (!change.ended).then(|| now() + COUNTS_EVERY);
        queue_counts(tx, TellCountsJob { note_id: change.note_id, author_id, ended: change.ended }, run_at).await
    }

    /// The counts changed, or the poll ended, while its note was going out, which nobody was told: it is, as after a
    /// vote.
    pub(crate) async fn counts_went_out_old(&self, note: &PublicNote) -> AppResult<()> {
        let Some(poll) = note.poll.as_ref().filter(|poll| poll.results_visible) else { return Ok(()) };
        let mut tx = self.core.db.begin().await?;
        let published: Option<Option<Time>> = sqlx::query_scalar(
            "SELECT counts_due_at FROM federation_notes WHERE note_id = $1 AND state = 'published' FOR UPDATE",
        )
        .bind(note.id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(due) = published else { return Ok(()) };
        if is_queued(due) && !poll.closed {
            return Ok(());
        }
        // Later for the end too: a vote from just before it may not be counted yet.
        let job = TellCountsJob { note_id: note.id, author_id: note.author_id, ended: poll.closed };
        queue_counts(&mut tx, job, Some(now() + COUNTS_EVERY)).await?;
        tx.commit().await?;
        Ok(())
    }

    /// The body of the `federation.tell_counts` job.
    pub async fn tell_counts(&self, note_id: Uuid, author_id: Uuid, ended: bool) -> AppResult<()> {
        // First: a vote after this queues the next job.
        sqlx::query("UPDATE federation_notes SET counts_due_at = NULL WHERE note_id = $1")
            .bind(note_id)
            .execute(&self.core.db)
            .await?;
        self.publish(note_id, author_id, Publication::Counts { ended }, None).await
    }

    /// Queues the vote for the author's own inbox (never one its server shares), one activity for each choice.
    pub async fn send_vote(&self, tx: &mut Transaction<'_, Postgres>, vote: &RemoteVote) -> AppResult<()> {
        let to: Option<(Uuid, String)> = sqlx::query_as(
            "SELECT me.actor_id, author.inbox FROM federation_accounts me, federation_remote_actors author
             WHERE me.user_id = $1 AND me.enabled AND author.uri = $2",
        )
        .bind(vote.user_id)
        .bind(&vote.actor_uri)
        .fetch_optional(&mut **tx)
        .await?;
        let (actor_id, inbox) = to.or_not_found("NOTE_NOT_FOUND", "nobody there takes the vote")?;
        let votes: Vec<(Value, String)> = vote
            .names
            .iter()
            .enumerate()
            .map(|(nth, name)| {
                let (author, poll) = (&vote.actor_uri, &vote.post_uri);
                (documents::vote(&self.urls, actor_id, vote.id, nth, author, poll, name), inbox.clone())
            })
            .collect();
        delivery::queue_each(tx, vote.user_id, delivery::VOTE, &votes).await
    }

    /// Whether a vote on its way is still one: its poll runs and asks what was answered, and neither blocked the other
    /// since.
    pub(crate) async fn vote_wanted(&self, user_id: Uuid, activity: &Value) -> AppResult<Wanted> {
        let author = as2::ids_of(&activity["to"]).first().copied();
        let (Some(id), Some(author)) = (documents::vote_id(activity), author) else {
            return Ok(Wanted::No("not a vote"));
        };
        if self.blocked_either(user_id, author).await? {
            return Ok(Wanted::No("one of the two blocked the other"));
        }
        let stands = self.timeline().vote_stands(id).await?;
        Ok(Wanted::unless(!stands, "the poll is over, or asks something else"))
    }

    /// The vote will not arrive: the poll says so.
    pub(crate) async fn vote_failed(&self, tx: &mut Transaction<'_, Postgres>, activity: &Value) -> AppResult<()> {
        match documents::vote_id(activity) {
            Some(id) => self.timeline().vote_failed(tx, id).await,
            None => Ok(()),
        }
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    fn read(question: Value) -> Polled {
        poll_of(&question, &[], chrono::Utc::now())
    }

    fn poll(question: Value) -> RemotePoll {
        match read(question) {
            Polled::Poll(poll) => poll,
            other => panic!("{other:?}"),
        }
    }

    fn option(name: &str) -> Value {
        json!({ "type": "Note", "name": name, "replies": { "type": "Collection", "totalItems": 2 } })
    }

    #[test]
    fn a_poll_says_its_end_in_several_ways() {
        let with = |field: &str, value: Value| {
            let mut question = json!({ "type": "Question", "oneOf": [option("a"), option("b")] });
            question[field] = value;
            let poll = poll(question);
            (poll.closed, poll.ends_at.is_some())
        };
        assert_eq!(with("name", Value::Null), (false, false), "no end");
        assert_eq!(with("endTime", json!("2999-01-01T00:00:00Z")), (false, true));
        assert_eq!(with("closed", json!("2999-01-01T00:00:00Z")), (false, true));
        assert_eq!(with("closed", json!("2020-01-01T00:00:00Z")), (true, true));
        assert_eq!(with("closed", json!(true)), (true, false));
        assert_eq!(with("closed", json!(false)), (false, false));
        assert_eq!(with("endTime", json!(5)), (false, false));
    }

    #[test]
    fn choices_are_taken_whole_or_not_at_all() {
        let asks = |options: Vec<Value>| read(json!({ "type": "Question", "anyOf": options }));
        assert_eq!(read(json!({ "type": "Note", "oneOf": [option("a")] })), Polled::Nothing);
        assert_eq!(asks(Vec::new()), Polled::Nothing);
        let many = |count: usize| (0..count).map(|n| option(&n.to_string())).collect::<Vec<_>>();
        assert!(matches!(asks(many(MAX_CHOICES)), Polled::Poll(poll) if poll.choices.len() == MAX_CHOICES));
        assert_eq!(asks(many(10_000)), Polled::Elsewhere);
        assert!(matches!(asks(vec![option(&"あ".repeat(MAX_CHOICE_CHARS))]), Polled::Poll(_)));
        for bad in [&"あ".repeat(MAX_CHOICE_CHARS + 1), "", " \u{202E} ", "a\0b"] {
            assert_eq!(asks(vec![option("fine"), option(bad)]), Polled::Elsewhere, "{bad:?}");
        }
        assert_eq!(asks(vec![option("twice"), option("twice")]), Polled::Elsewhere);
        assert_eq!(asks(vec![json!("https://a.example/choice")]), Polled::Elsewhere);
    }

    #[test]
    fn counts_are_numbers_or_kept_back() {
        let votes = |replies: Value| {
            poll(json!({ "type": "Question", "oneOf": [{ "name": "a", "replies": { "totalItems": replies } }] }))
                .choices[0]
                .votes
        };
        assert_eq!(votes(json!(0)), Some(0));
        assert_eq!(votes(json!(7)), Some(7));
        for none in [Value::Null, json!(-1), json!("7"), json!(1.5), json!(u64::MAX)] {
            assert_eq!(votes(none.clone()), None, "{none}");
        }
    }

    #[test]
    fn a_vote_names_the_choice_as_its_server_writes_it() {
        let poll = poll(json!({ "type": "Question", "oneOf": [option(" A\n b\u{202E} ")] }));
        assert_eq!((poll.choices[0].name.as_str(), poll.choices[0].text.as_str()), (" A\n b\u{202E} ", "A b"));
    }
}
