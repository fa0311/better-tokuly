//! Polls of other servers (`Question` of the ActivityStreams vocabulary), and votes in them from here.
//!
//! They are read and voted in as [FEP-9967](https://codeberg.org/fediverse/fep/src/branch/main/fep/9967/fep-9967.md)
//! writes down what Mastodon began and Misskey does too: the choices are `oneOf` (one may be picked) or `anyOf`, each
//! a `Note` with its `name` and its votes as `replies.totalItems`; `endTime` or `closed` says when it ends; `votersCount`
//! (`toot:votersCount`) how many voted. A vote is a `Note` with the `name` of a choice and no `content`, sent to the
//! author alone, one for each choice. A choice without a number is one whose votes its server keeps back: so
//! Mastodon says it.
use serde_json::Value;
use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;

use crate::{
    Federation,
    as2::{self, time_of},
    delivery::{self, Wanted},
    documents,
    notes::{Polled, RemoteChoice, RemoteEmoji, RemotePoll, RemoteVote},
    remote,
};

/// The most choices of a poll, and the most characters of a choice, taken. A poll beyond them is not shown in part: its
/// post links to it.
pub(crate) const MAX_CHOICES: usize = 50;
pub(crate) const MAX_CHOICE_CHARS: usize = 500;
/// More votes than this are not believed.
const MAX_COUNT: u64 = 1_000_000_000_000;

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

/// The voter, the author and the poll and the choice of a vote (`Create`) of ours.
struct VoteOf<'a> {
    actor_uri: &'a str,
    post_uri: &'a str,
    name: &'a str,
}

impl<'a> VoteOf<'a> {
    fn read(activity: &'a Value) -> Option<Self> {
        let vote = &activity["object"];
        Some(Self {
            actor_uri: as2::ids_of(&vote["to"]).first().copied()?,
            post_uri: vote["inReplyTo"].as_str()?,
            name: vote["name"].as_str()?,
        })
    }
}

impl Federation {
    /// Whether `user_id` may vote in a poll of the account `actor_uri` elsewhere; refused with the reason. What its
    /// server thinks of ours is only known once it answered the vote.
    pub async fn may_vote_elsewhere(&self, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
        self.require_federating(user_id).await?;
        let blocked = self.vote_blocked(user_id, actor_uri).await?;
        ensure!(!blocked, precondition, "REMOTE_ACCOUNT_BLOCKED", "one of you blocked the other");
        Ok(())
    }

    async fn vote_blocked(&self, user_id: Uuid, actor_uri: &str) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2)
                 OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2)",
        )
        .bind(user_id)
        .bind(actor_uri)
        .fetch_one(&self.core.db)
        .await?)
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
            .map(|name| {
                let vote = documents::vote(&self.urls, actor_id, new_id(), &vote.actor_uri, &vote.post_uri, name);
                (vote, inbox.clone())
            })
            .collect();
        delivery::queue_each(tx, vote.user_id, delivery::VOTE, &votes).await
    }

    /// Whether a vote on its way is still one: the poll has that choice, and runs, and neither blocked the other since.
    pub(crate) async fn vote_wanted(&self, user_id: Uuid, activity: &Value) -> AppResult<Wanted> {
        let Some(vote) = VoteOf::read(activity) else { return Ok(Wanted::No("not a vote")) };
        if self.vote_blocked(user_id, vote.actor_uri).await? {
            return Ok(Wanted::No("one of the two blocked the other"));
        }
        let stands = self.timeline().vote_stands(user_id, vote.actor_uri, vote.post_uri, vote.name).await?;
        Ok(Wanted::unless(!stands, "the poll is over, or asks something else"))
    }

    pub(crate) async fn vote_failed(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        activity: &Value,
    ) -> AppResult<()> {
        match VoteOf::read(activity) {
            Some(vote) => self.timeline().vote_failed(tx, user_id, vote.actor_uri, vote.post_uri, vote.name).await,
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
