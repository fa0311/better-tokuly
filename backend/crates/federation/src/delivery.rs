//! Deliveries: one activity for one inbox of another server
//! (`federation_deliveries`).
//!
//! A delivery is stored in the transaction that decides it, then settled
//! by attempts. An answer of 2xx delivers it; any other 4xx (but 408 and 429)
//! fails it for good, as does running out of attempts; anything else is tried
//! again after a pause that grows fourfold, each inbox at its own pace.
//!
//! What is stored together is one batch for every [`BATCH`] inboxes, and a
//! batch has one job at a time ([`Deliver`]), queued with it. The job makes the
//! attempts that are due and queues the next job of its batch while any
//! delivery of it is open ([`Federation::deliver_batch`]).
//!
//! Every attempt asks again whether it may still go: a note's Create or
//! Update only while that publication of the note stands (an Update only while there is no newer one, which it would
//! undo), its Delete always, a Follow only
//! while that follow stands, an Undo or a Reject of one only while no later one took its place (it would end that one), a vote only while the poll runs and still asks what was answered and neither of the two blocked the other, a Move only while the account has moved there and the new one confirms it, an account's activities only while it
//! federates (its farewell only while it does not). While the account is suspended its Update goes out that
//! says so, and what takes something back (a Delete, an Undo, a Reject); everything else is `held` until that
//! ends ([`crate::standing`]). What is said of a note, or of who follows whom, goes to a server one after the other, and
//! a Move after the account's Update ([`Federation::after_what_comes_first`]). A Delete waits for none of that, and goes once more where the
//! server may not have been done with the note ([`until_done_with`]).
//! To a server that was not told of the account's key yet, what is not that goes out after it ([`crate::handover`]).
//! Only a Delete for a suspended server does not wait, since nobody tells that one now: it goes at once, and is `owed`
//! until the server was told, when it goes again ([`crate::missed`]). So is an Update of a note for a server that holds it and
//! can be sent nothing now.
//! It is signed then, with the account's key as it is then, and sent
//! through the egress guard like every request to another server.
//!
//! Which servers an account is known to is kept as well ([`crate::known_to`]), written with every delivery that
//! is stored here.
//!
//! Which servers hold a note is kept with it (`federation_note_inboxes`): an
//! inbox is written down just before a Create or Update is sent there, because one whose
//! answer never came may have it too, and forgotten once the Delete of the note
//! or of its author was taken there. Each publication of a note is an object of its own ([`Published`]), with inboxes of
//! its own: what becomes of it is told to those ([`Audience::NoteHeld`]).
use std::time::Duration;

use axum::http::Method;
use chrono::{DateTime, Utc};
use futures::StreamExt as _;
use opentelemetry::KeyValue;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    egress,
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::{
    Federation,
    documents::{self, Published},
    handover::{self, LastWords, Signer},
    keys::SigningKey,
    known_to,
    missed::{self, SERVER_SUSPENDED, SWITCHED_OFF},
    signatures,
};

/// How much of an inbox's answer is read.
const MAX_ANSWER_BYTES: usize = 16 * 1024;
/// The kind of a delivery that is a vote in a poll of another server ([`crate::polls`]).
pub(crate) const VOTE: &str = "vote";
/// Deliveries that share a job.
const BATCH: usize = 100;
/// Attempts one job makes at a time.
const AT_A_TIME: usize = 8;

/// The job that makes the attempts of a batch that are due. A batch has one at
/// a time.
pub struct Deliver;

impl Kind for Deliver {
    type Payload = DeliverJob;
    const KIND: JobKind = JobKind::worker("federation.deliver");

    fn key(job: &DeliverJob) -> Option<String> {
        Some(job.batch.to_string())
    }
}

/// The job payload.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DeliverJob {
    pub batch: Uuid,
}

/// An activity to deliver.
pub(crate) struct Outgoing<'a> {
    /// Whose key signs it.
    pub user_id: Uuid,
    /// `create`, `update`, `delete`, `accept`, `reject`, `update_actor`,
    /// `delete_actor`, `follow`, `undo_follow`, `move`, [`VOTE`].
    pub kind: &'static str,
    pub activity: &'a Value,
    /// For `create`, `update` and `delete`: the publication of the note.
    pub note: Option<Published>,
}

/// Whom an activity of an account is for. An account that moved is sent nothing
/// new (FEP-7628: "Publishers SHOULD NOT deliver activities to actor's inbox if
/// `movedTo` property is present"). A server that holds a note hears what becomes of
/// it, whoever there follows its author now: it was sent the note, or someone there
/// liked, boosted or answered it.
#[derive(Debug, Clone, Copy)]
pub(crate) enum Audience {
    /// The account's followers.
    Followers,
    /// A note going out: the followers, and the accounts elsewhere it names but
    /// those in a block with its author.
    Note(Uuid),
    /// An edit of a publication that stands: like the note, and [`Self::NoteHeld`].
    NoteEdited(Published),
    /// The servers that may have a publication of a note (`federation_note_inboxes`), for what becomes of it. Alone where it does not
    /// stand on any other: it was withdrawn, or went with its account's farewell, and they did not take that.
    NoteHeld(Published),
    /// A publication is gone: [`Self::NoteHeld`], and the followers and everyone it
    /// named, moved or in a block too.
    NoteGone(Published),
    /// What the account's profile says now: its followers, and the servers not told of its key yet, at every
    /// address they are known at ([`handover::untold`]).
    Profile,
    /// Every server the account is known to ([`crate::known_to`]): each may have its actor, its key or a note
    /// of it. For what all of them must hear: another key, a suspension, where the account lives (it moved, or
    /// came back), the farewell.
    KnownTo,
}

/// The server an inbox is on (`host[:port]`).
pub(crate) fn host_of(inbox: &str) -> Option<String> {
    url::Url::parse(inbox).ok().and_then(|url| crate::remote::authority(&url))
}

/// The inboxes an activity of `user_id` goes to, each once: the one place that
/// picks them. Accounts are picked first, so others on the server of one that
/// moved are still reached at the inbox they share.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid, audience: Audience) -> AppResult<Vec<String>> {
    const NAMED: &str = "UNION SELECT m.actor_uri FROM federation_note_mentions m WHERE m.note_id = $2";
    const NAMED_UNBLOCKED: &str = "UNION SELECT m.actor_uri FROM federation_note_mentions m WHERE m.note_id = $2
         AND NOT EXISTS (SELECT 1 FROM federation_blocked_actors b WHERE b.user_id = $1 AND b.actor_uri = m.actor_uri)
         AND NOT EXISTS (SELECT 1 FROM federation_blocked_by b WHERE b.user_id = $1 AND b.actor_uri = m.actor_uri)";
    const ACTIVE: &str = "WHERE a.moved_at IS NULL";
    const HOLDING: &str = "UNION SELECT inbox FROM federation_note_inboxes WHERE note_id = $2 AND generation = $3";
    let (named, standing, holding, note) = match audience {
        Audience::KnownTo => return known_to::inboxes(tx, user_id).await,
        Audience::Followers | Audience::Profile => ("", ACTIVE, "", None),
        Audience::Note(note_id) => (NAMED_UNBLOCKED, ACTIVE, "", Some(Published::first(note_id))),
        Audience::NoteEdited(note) => (NAMED_UNBLOCKED, ACTIVE, HOLDING, Some(note)),
        Audience::NoteHeld(note) => ("", "WHERE false", HOLDING, Some(note)),
        Audience::NoteGone(note) => (NAMED, "", HOLDING, Some(note)),
    };
    let mut inboxes: Vec<String> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "WITH told AS (SELECT actor_uri FROM federation_followers
                       WHERE user_id = $1 AND NOT ((SELECT EXISTS (SELECT 1 FROM federation_clearings))
                                                   AND federation_being_cleared(actor_uri)) {named})
         SELECT DISTINCT COALESCE(a.shared_inbox, a.inbox)
         FROM told JOIN federation_remote_actors a ON a.uri = told.actor_uri {standing} {holding}"
    )))
    .bind(user_id)
    .bind(note.map(|note| note.note_id))
    .bind(note.map(|note| note.generation))
    .fetch_all(&mut *tx)
    .await?;
    if matches!(audience, Audience::Profile) {
        inboxes.extend(handover::untold(tx, user_id).await?);
        inboxes.sort_unstable();
        inboxes.dedup();
    }
    Ok(inboxes)
}

/// `actor_uri` did something to a note here that stands, so its server has it: it hears what becomes of it. Goes with the
/// account elsewhere where that has an inbox of its own ([`Federation::forget_interactions`]).
pub(crate) async fn has_note(tx: &mut PgConnection, note_id: Uuid, actor_uri: &str) -> AppResult<()> {
    // The lock: a withdrawal finds the inbox, or this finds the note withdrawn.
    sqlx::query(
        "WITH standing AS (SELECT note_id, generation FROM federation_notes WHERE note_id = $1 AND state = 'published' FOR SHARE)
         INSERT INTO federation_note_inboxes (note_id, generation, inbox, by_vote)
         SELECT s.note_id, s.generation, COALESCE(a.shared_inbox, a.inbox), true
         FROM standing s CROSS JOIN federation_remote_actors a WHERE a.uri = $2
         ON CONFLICT DO NOTHING",
    )
    .bind(note_id)
    .bind(actor_uri)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The publications of a note that some server may have.
pub(crate) async fn held_publications(tx: &mut PgConnection, note_id: Uuid) -> AppResult<Vec<Published>> {
    let generations: Vec<i32> =
        sqlx::query_scalar("SELECT DISTINCT generation FROM federation_note_inboxes WHERE note_id = $1 ORDER BY 1")
            .bind(note_id)
            .fetch_all(&mut *tx)
            .await?;
    Ok(generations.into_iter().map(|generation| Published { note_id, generation }).collect())
}

/// Leaves out the inboxes that a `Delete` of the publication is on its way to: it is sent until it is taken or given up on.
pub(crate) async fn not_being_told(tx: &mut PgConnection, gone: Published, inboxes: &mut Vec<String>) -> AppResult<()> {
    // The lock: one that is given up on now is seen as that.
    let told: Vec<String> = sqlx::query_scalar(
        "SELECT inbox FROM federation_deliveries
         WHERE note_id = $1 AND generation = $2 AND kind = 'delete' AND status IN ('pending', 'retrying', 'owed') FOR SHARE",
    )
    .bind(gone.note_id)
    .bind(gone.generation)
    .fetch_all(&mut *tx)
    .await?;
    inboxes.retain(|inbox| !told.contains(inbox));
    Ok(())
}

/// Forgets what the deliveries of a withdrawn note (or, with `note_id`
/// `None`, of every note of `user_id`) said: their activities keep only
/// their ID and type, and those not sent yet will not be. In flight ones
/// are left to `still_wanted`, which cancels their next attempt.
pub(crate) async fn forget_notes(tx: &mut PgConnection, user_id: Uuid, note_id: Option<Uuid>) -> AppResult<()> {
    sqlx::query(
        "UPDATE federation_deliveries
         SET activity = jsonb_build_object('id', activity -> 'id', 'type', activity -> 'type'),
             status = CASE WHEN status IN ('pending', 'retrying', 'held', 'owed') AND claimed_at IS NULL THEN 'cancelled' ELSE status END,
             last_error = CASE WHEN status IN ('pending', 'retrying', 'held', 'owed') AND claimed_at IS NULL THEN 'the note was withdrawn' ELSE last_error END,
             retry_at = CASE WHEN status IN ('pending', 'retrying', 'held', 'owed') AND claimed_at IS NULL THEN NULL ELSE retry_at END,
             completed_at = CASE WHEN status IN ('pending', 'retrying', 'held', 'owed') AND claimed_at IS NULL THEN now() ELSE completed_at END
         WHERE user_id = $1 AND kind IN ('create', 'update') AND ($2::uuid IS NULL OR note_id = $2)",
    )
    .bind(user_id)
    .bind(note_id)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Stores the deliveries of `out` to `inboxes` with the jobs that make them;
/// once per activity and inbox, whatever happens twice.
pub(crate) async fn queue(tx: &mut Transaction<'_, Postgres>, out: &Outgoing<'_>, inboxes: &[String]) -> AppResult<()> {
    if matches!(out.kind, "update_actor" | "delete_actor") {
        known_to::telling(tx, out.user_id, inboxes).await?;
    }
    let to: Vec<(i32, &str)> = inboxes.iter().map(|inbox| (1, inbox.as_str())).collect();
    store(tx, Some(out.user_id), out.kind, out.note, &[out.activity], &to).await
}

/// Like [`queue`], for activities that go to one inbox each.
pub(crate) async fn queue_each(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Uuid,
    kind: &'static str,
    addressed: &[(Value, String)],
) -> AppResult<()> {
    let activities: Vec<&Value> = addressed.iter().map(|(activity, _)| activity).collect();
    let to: Vec<(i32, &str)> = (1..).zip(addressed).map(|(nth, (_, inbox))| (nth, inbox.as_str())).collect();
    store(tx, Some(user_id), kind, None, &activities, &to).await
}

/// Queues an activity of this server's own (signed with its key, naming no
/// account here) for `inbox`: a forwarded report (`flag`).
pub(crate) async fn queue_from_server(
    tx: &mut Transaction<'_, Postgres>,
    kind: &'static str,
    activity: &Value,
    inbox: &str,
) -> AppResult<()> {
    store(tx, None, kind, None, &[activity], &[(1, inbox)]).await
}

/// `to`: which of `activities` (from 1) goes to which inbox.
async fn store(
    tx: &mut Transaction<'_, Postgres>,
    user_id: Option<Uuid>,
    kind: &'static str,
    note: Option<Published>,
    activities: &[&Value],
    to: &[(i32, &str)],
) -> AppResult<()> {
    let batches: Vec<Uuid> = to.chunks(BATCH).flat_map(|chunk| std::iter::repeat_n(new_id(), chunk.len())).collect();
    let (nth, inboxes): (Vec<i32>, Vec<&str>) = to.iter().copied().unzip();
    if let Some(user_id) = user_id {
        known_to::sent_to(tx, user_id, &inboxes).await?;
    }
    let stored: Vec<Uuid> = sqlx::query_scalar(
        "WITH stored AS (
             INSERT INTO federation_deliveries (user_id, kind, activity_id, note_id, generation, inbox, activity, batch)
             SELECT $1, $2, COALESCE(a.activity ->> 'id', ''), $3, $4, t.inbox, a.activity, t.batch
             FROM unnest($6::int[], $7::text[], $8::uuid[]) AS t (nth, inbox, batch)
             JOIN unnest($5::jsonb[]) WITH ORDINALITY AS a (activity, nth) ON a.nth = t.nth
             ON CONFLICT (activity_id, inbox) DO NOTHING RETURNING batch)
         SELECT DISTINCT batch FROM stored",
    )
    .bind(user_id)
    .bind(kind)
    .bind(note.map(|note| note.note_id))
    .bind(note.map(|note| note.generation))
    .bind(activities)
    .bind(nth)
    .bind(inboxes)
    .bind(batches)
    .fetch_all(&mut **tx)
    .await?;
    let batches: Vec<DeliverJob> = stored.into_iter().map(|batch| DeliverJob { batch }).collect();
    jobs::enqueue_all(tx, Deliver, &batches, EnqueueOptions::default()).await
}

/// The Delete of a note, or of an account with its notes, was taken: its inbox no longer counts as holding what is gone.
/// One that was given up on leaves it there: that server may still have the note, and the next Delete of it goes there again.
async fn forget_inbox(tx: &mut PgConnection, delivery: &DeliveryRow) -> AppResult<()> {
    match delivery.kind.as_str() {
        "delete" => {
            sqlx::query("DELETE FROM federation_note_inboxes WHERE note_id = $1 AND generation = $2 AND inbox = $3")
                .bind(delivery.note_id)
                .bind(delivery.generation)
        }
        // What was published since the account is on again is not what the farewell took.
        "delete_actor" => sqlx::query(
            "DELETE FROM federation_note_inboxes i USING federation_notes n
             WHERE n.author_id = $1 AND i.note_id = n.note_id AND i.inbox = $2
               AND (n.state <> 'published' OR i.generation < n.generation)",
        )
        .bind(delivery.user_id),
        _ => return Ok(()),
    }
    .bind(&delivery.inbox)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// When the server the Delete `delivery` just went to is done with what it may have taken of the note, or is being sent:
/// then the Delete goes once more, since a server that does not have the note yet may forget the first one. `None`:
/// nothing went there lately. A second one does no harm: Mastodon and Misskey find no note, and leave it at that.
async fn until_done_with(tx: &mut PgConnection, delivery: &DeliveryRow) -> AppResult<Option<DateTime<Utc>>> {
    Ok(sqlx::query_scalar(
        "SELECT max(CASE WHEN claimed_at > now() - interval '5 minutes' THEN now() ELSE sent_at END) + $5
         FROM federation_deliveries
         WHERE user_id = $1 AND inbox = $2 AND note_id = $3 AND generation = $6 AND id < $4 AND kind IN ('create', 'update')
           AND (sent_at > now() - $5 OR claimed_at > now() - interval '5 minutes')",
    )
    .bind(delivery.user_id)
    .bind(&delivery.inbox)
    .bind(delivery.note_id)
    .bind(delivery.id)
    .bind(DONE_WITH_A_NOTE)
    .bind(delivery.generation)
    .fetch_one(&mut *tx)
    .await?)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct DeliveryRow {
    pub id: Uuid,
    /// Whose key signs it; `None`: this server's own (a forwarded report).
    pub user_id: Option<Uuid>,
    pub kind: String,
    pub note_id: Option<Uuid>,
    pub generation: Option<i32>,
    pub inbox: String,
    pub activity: Value,
    pub attempt_count: i32,
    /// A Delete that was taken, and goes a second time.
    pub once_more: bool,
}

/// Why an `Undo` or a `Reject` of a follow is not sent.
const FOLLOWED_ANEW: &str = "there is a later follow";

/// The follow that a `Follow`, its `Undo`, an `Accept` or a `Reject` is about.
struct FollowSaid<'a> {
    follower: &'a str,
    followed: &'a str,
    /// Which of the two is not an account of this server.
    elsewhere: &'a str,
    /// The kind of delivery that says the opposite.
    other_kind: &'static str,
}

impl<'a> FollowSaid<'a> {
    fn of(delivery: &'a DeliveryRow) -> Option<Self> {
        let (follow, other_kind) = match delivery.kind.as_str() {
            "follow" => (&delivery.activity, "undo_follow"),
            "undo_follow" => (&delivery.activity["object"], "follow"),
            "accept" => (&delivery.activity["object"], "reject"),
            "reject" => (&delivery.activity["object"], "accept"),
            _ => return None,
        };
        let (follower, followed) = (follow["actor"].as_str()?, follow["object"].as_str()?);
        let ours = matches!(other_kind, "follow" | "undo_follow");
        let elsewhere = if ours { followed } else { follower };
        Some(Self { follower, followed, elsewhere, other_kind })
    }
}

/// How long after what comes first was taken, or after the next attempt at it, the activity that waits for it goes or
/// looks again: other servers answer before they are done with what they took.
const AFTER_THE_FIRST: chrono::Duration = chrono::Duration::minutes(1);

/// How long after a server may have taken a note it can still be at it, so that a `Delete` which came first is lost on
/// it. Misskey (2026.12.0) forgets a `Delete` of a note it does not have, and tries a `Create` that failed for a passing
/// reason again after 60 to 72 seconds (`httpRelatedBackoff`), which it may spend fetching files, behind what else is in its queue.
/// Nobody waits for this but the second `Delete`, hence the margin.
const DONE_WITH_A_NOTE: chrono::Duration = chrono::Duration::minutes(3);

/// When it looks again while what comes first is being sent: how that ends says how long it waits.
const WHILE_ONE_IS_SENT: chrono::Duration = chrono::Duration::seconds(5);

/// How an inbox that does not believe a signature answers.
const UNAUTHORIZED: &str = "HTTP 401";

/// A request to an inbox: the activity as it is sent, and the headers that sign it.
pub(crate) struct Signed {
    body: Vec<u8>,
    headers: Vec<(&'static str, String)>,
}

impl Signed {
    pub(crate) fn with(key: &SigningKey, key_id: &str, activity: &Value, url: &url::Url) -> AppResult<Self> {
        let body = activity.to_string().into_bytes();
        let headers = signatures::sign_request(
            key,
            key_id,
            &Method::POST,
            url,
            Some(&body),
            documents::ACTIVITY_JSON,
            Utc::now(),
        )
        .map_err(AppError::internal)?;
        Ok(Self { body, headers })
    }
}

/// How one attempt ended.
#[derive(Debug, PartialEq, Eq)]
pub enum Outcome {
    Delivered,
    /// Not taken, and worth trying again later (nobody there, 408, 429).
    Retry(String),
    /// Worth trying again later too, but it may have been taken: no answer came, or one that does not say (5xx).
    Unclear(String),
    /// Never going to work (another 4xx, a refused address).
    Failed(String),
    /// Not to be sent any more.
    Cancelled(&'static str),
    /// Not while the account is suspended.
    Held,
    /// It goes once that server can be told again. A `Delete` was sent to a suspended server that does not know the account's
    /// key, which may not have believed it, whatever it answered (Misskey says 202 before it looks at the signature); an
    /// `Update` of a note it holds was not sent.
    Owed,
    /// Not before: that server is being told of a new key, or of what comes first. No attempt was made.
    Waits(DateTime<Utc>),
}

/// Whether a delivery may still go.
pub(crate) enum Wanted {
    Yes,
    /// Never again, and why.
    No(&'static str),
    /// Once the account is no longer suspended.
    Later,
}

impl Wanted {
    /// Wanted, `unless` there is a reason not to.
    pub(crate) fn unless(reason: bool, why: &'static str) -> Self {
        if reason { Self::No(why) } else { Self::Yes }
    }
}

impl Federation {
    /// Whether staff suspended the server of `inbox`.
    async fn is_suspended_there(&self, inbox: &str) -> AppResult<bool> {
        match host_of(inbox) {
            Some(host) => Ok(self.policy_of(&host).await? == crate::instances::Policy::Suspend),
            None => Ok(false),
        }
    }

    /// Whether the delivery may still go. Asked right before it is
    /// sent: a note's inbox counts as holding the note from here on.
    async fn still_wanted(&self, delivery: &DeliveryRow) -> AppResult<Wanted> {
        // Nothing goes to a suspended server but that something it holds is
        // gone: that gives it nothing, and it is the only way to take it back.
        let takes_back = matches!(delivery.kind.as_str(), "delete" | "delete_actor");
        if !takes_back && self.is_suspended_there(&delivery.inbox).await? {
            return Ok(Wanted::No(SERVER_SUSPENDED));
        }
        // This server's own: wanted while it federates.
        let Some(user_id) = delivery.user_id else {
            return Ok(Wanted::unless(!self.cfg.enabled, SWITCHED_OFF));
        };
        let enabled: Option<bool> = sqlx::query_scalar("SELECT enabled FROM federation_accounts WHERE user_id = $1")
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?;
        // Withdrawals go out while the key is there, whatever the account's
        // standing now — and even once the server stopped federating: what
        // was decided before is still owed to the other servers.
        match delivery.kind.as_str() {
            "delete_actor" => return Ok(Wanted::unless(enabled == Some(true), "the account federates again")),
            _ if enabled.is_none() => return Ok(Wanted::No("the account is gone")),
            // Final: a note that came back is another publication.
            "delete" => return Ok(Wanted::Yes),
            "undo_follow" => return Ok(Wanted::unless(self.followed_anew(user_id, delivery).await?, FOLLOWED_ANEW)),
            _ => {}
        }
        if !self.cfg.enabled {
            return Ok(Wanted::No(SWITCHED_OFF));
        }
        let Some(account) = self.presented(user_id).await? else {
            return Ok(Wanted::No("the account does not federate"));
        };
        if delivery.kind == "update_actor" {
            // One from before a suspension, or before its end, would undo the later one.
            let says_suspended = delivery.activity["object"]["suspended"].as_bool() == Some(true);
            if !handover::tells_key(&delivery.activity, &account.public_key_pem) {
                return Ok(Wanted::No("the key was replaced again"));
            }
            if says_suspended != account.suspended {
                return Ok(Wanted::No("the account's standing changed"));
            }
            // Nor may one from before a move, or before it was undone, arrive after the later one.
            let says_moved_to = delivery.activity["object"]["movedTo"].as_str();
            let moved_to = account.moved.as_ref().filter(|_| !account.suspended).map(|moved| moved.uri.as_str());
            return Ok(Wanted::unless(says_moved_to != moved_to, "the account moved or came back"));
        }
        if account.suspended && delivery.kind != "reject" {
            return Ok(Wanted::Later);
        }
        if delivery.kind == VOTE {
            return self.vote_wanted(user_id, &delivery.activity).await;
        }
        if delivery.kind == "move" {
            let target = delivery.activity["target"].as_str().unwrap_or_default();
            let stands = self.move_still_stands(&account, target).await?;
            return Ok(Wanted::unless(!stands, "the move no longer stands"));
        }
        if delivery.kind == "reject" && self.followed_anew(user_id, delivery).await? {
            return Ok(Wanted::No(FOLLOWED_ANEW));
        }
        if delivery.kind == "accept" {
            // It may have been held for long: they may have unfollowed since.
            let standing: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM federation_followers WHERE user_id = $1 AND follow_id = $2)",
            )
            .bind(user_id)
            .bind(delivery.activity["object"]["id"].as_str().unwrap_or_default())
            .fetch_one(&self.core.db)
            .await?;
            if !standing {
                return Ok(Wanted::No("the follow ended"));
            }
        }
        if delivery.kind == "follow" {
            let standing: bool =
                sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM federation_following WHERE follow_id = $1)")
                    .bind(delivery.activity["id"].as_str().unwrap_or_default())
                    .fetch_one(&self.core.db)
                    .await?;
            if !standing {
                return Ok(Wanted::No("the follow was withdrawn"));
            }
        }
        if let (Some(note_id), Some(generation)) = (delivery.note_id, delivery.generation) {
            // Written down before it is sent, under the lock a withdrawal takes:
            // either that finds the inbox here, or this finds the note withdrawn. An edit of a note that went with its
            // account's farewell goes only where that was not taken by now.
            let update = (delivery.kind == "update").then(|| delivery.activity["id"].as_str().unwrap_or_default());
            let newest: Option<bool> = sqlx::query_scalar(
                "WITH standing AS (
                     SELECT note_id, generation, $4::text IS NULL OR newest_update IS NOT DISTINCT FROM $4 AS newest
                     FROM federation_notes
                     WHERE note_id = $1 AND generation = $2
                       AND (state = 'published' OR (state = 'left' AND $4 IS NOT NULL AND EXISTS (
                           SELECT 1 FROM federation_note_inboxes i
                           WHERE i.note_id = $1 AND i.generation = $2 AND i.inbox = $3))) FOR SHARE),
                 held AS (
                     INSERT INTO federation_note_inboxes (note_id, generation, inbox)
                     SELECT note_id, generation, $3 FROM standing WHERE newest
                     ON CONFLICT DO NOTHING)
                 SELECT newest FROM standing",
            )
            .bind(note_id)
            .bind(generation)
            .bind(&delivery.inbox)
            .bind(update)
            .fetch_optional(&self.core.db)
            .await?;
            match newest {
                Some(true) => {}
                Some(false) => return Ok(Wanted::No("a newer update took its place")),
                None => return Ok(Wanted::No("the note was withdrawn")),
            }
        }
        Ok(Wanted::Yes)
    }

    /// Whether the two accounts whose follow the `Undo` or `Reject` ends have a later one, asked for or standing. Mastodon
    /// and Misskey end whatever follow there is between them, not the one that is named: the new one would go. It goes
    /// out itself, or came from there, and they take it whether they have the old one or not.
    /// Later is what was stored later: the ID of a follow does not tell (Misskey up to 13.10 gives all of the two the
    /// same one), and one that stood before a refused one is no later one.
    async fn followed_anew(&self, user_id: Uuid, delivery: &DeliveryRow) -> AppResult<bool> {
        let Some(follow) = FollowSaid::of(delivery) else { return Ok(false) };
        let sql = match delivery.kind.as_str() {
            "undo_follow" => {
                "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2 AND id > $3)"
            }
            _ => {
                "SELECT EXISTS (SELECT 1 FROM federation_followers WHERE user_id = $1 AND actor_uri = $2 AND id > $3)
                     OR EXISTS (SELECT 1 FROM federation_follow_requests WHERE user_id = $1 AND actor_uri = $2 AND id > $3)"
            }
        };
        Ok(sqlx::query_scalar(sql)
            .bind(user_id)
            .bind(follow.elsewhere)
            .bind(delivery.id)
            .fetch_one(&self.core.db)
            .await?)
    }

    /// Signs and sends one attempt.
    async fn send(&self, delivery: &DeliveryRow) -> AppResult<Outcome> {
        let url = match self.check_remote_url(&delivery.inbox) {
            Ok(url) => url,
            Err(e) => return Ok(Outcome::Failed(e.to_string())),
        };
        let Some(user_id) = delivery.user_id else {
            let key = self.instance_key().await?;
            return self.post(&url, Signed::with(&key, &self.urls.instance_key_id(), &delivery.activity, &url)?).await;
        };
        if let Some(until) = self.after_what_comes_first(user_id, delivery).await? {
            return Ok(Outcome::Waits(until));
        }
        let host = crate::remote::authority(&url).unwrap_or_default();
        let Some(Signer { account, replaced, ready_at }) = self.signer(user_id, &host).await? else {
            return Ok(Outcome::Cancelled("the account is gone"));
        };
        if let Some(ready_at) = ready_at.filter(|ready_at| *ready_at > Utc::now()) {
            return Ok(Outcome::Waits(ready_at));
        }
        let own = async || {
            let key_id = self.urls.key_id(account.actor_id, &account.key_name);
            self.post(&url, Signed::with(&self.signing_key(&account)?, &key_id, &delivery.activity, &url)?).await
        };
        // The withdrawal of a note does not wait for an `Update` that will not go now ([`crate::missed`]). Mastodon may
        // read the key itself; whoever does not gets it again.
        if delivery.kind == "delete" && replaced.is_some() && self.is_suspended_there(&delivery.inbox).await? {
            let is_last = delivery.attempt_count + 1 >= self.cfg.max_attempts;
            return Ok(match own().await? {
                again @ (Outcome::Retry(_) | Outcome::Unclear(_)) if !is_last => again,
                _ => Outcome::Owed,
            });
        }
        if let Some(replaced) = replaced {
            let actor = self.urls.actor(account.actor_id);
            let told_of = account.enabled.then_some(account.public_key_pem.as_str());
            let Some(words) = LastWords::of(&delivery.activity, &actor, told_of) else {
                return Ok(Outcome::Waits(self.after_telling(user_id, &host).await?));
            };
            if let Some(until) = self.while_one_is_sent(delivery, &account.public_key_pem).await? {
                return Ok(Outcome::Waits(until));
            }
            let outcome = self.post(&url, replaced.sign(&words, &url)?).await?;
            // It read the actor meanwhile, and knows the account's key already.
            if outcome != Outcome::Failed(UNAUTHORIZED.into()) {
                return Ok(outcome);
            }
        }
        Ok(match own().await? {
            // Mastodon does not read a key again that it has for less than a day: that is over before this is given up on.
            Outcome::Failed(why) if delivery.kind == "delete" && why == UNAUTHORIZED => Outcome::Retry(why),
            outcome => outcome,
        })
    }

    /// Until when an activity waits because one that has to be there before it is still to reach the same inbox, or was
    /// taken there so lately that the server may not be done with it:
    ///
    /// - An `Update` of a note waits for what was said of that publication before: what is being sent, and what may have been
    ///   taken in the last [`AFTER_THE_FIRST`]. Another publication is another object. Misskey answers 202, works on many at
    ///   once and drops what is about a note it does not have: the counts of a poll, or a `Delete` that the note then
    ///   outlives. It waits for a `Create` that failed until now as well; of the others what is not sent yet is
    ///   not wanted any more once there is something newer ([`Self::still_wanted`]).
    /// - A `Delete` waits for none of it: until it is there people read what was taken back. See [`until_done_with`].
    /// - A `Move` waits for every `Update` of the account, which says first that it moved. No longer: Mastodon and
    ///   Misskey do not need the one to be done with the other.
    ///
    /// - A `Follow` and its `Undo`, and an `Accept` and a `Reject`, wait for the other of the pair about the same two
    ///   accounts while it is being sent or may just have been taken: whichever is done last there is what stands.
    ///
    /// Only for older ones, so that no two wait for each other.
    async fn after_what_comes_first(&self, user_id: Uuid, delivery: &DeliveryRow) -> AppResult<Option<DateTime<Utc>>> {
        if let Some(follow) = FollowSaid::of(delivery) {
            return Ok(sqlx::query_scalar(
                "SELECT max(CASE WHEN claimed_at > now() - interval '5 minutes' THEN now() + $4 ELSE sent_at + $3 END)
                 FROM federation_deliveries
                 WHERE user_id = $1 AND inbox = $2 AND note_id IS NULL AND id < $5 AND kind = $6
                   AND CASE kind WHEN 'follow' THEN activity ELSE activity -> 'object' END
                       @> jsonb_build_object('actor', $7::text, 'object', $8::text)
                   AND (sent_at > now() - $3
                     OR (status IN ('pending', 'retrying') AND claimed_at > now() - interval '5 minutes'))",
            )
            .bind(user_id)
            .bind(&delivery.inbox)
            .bind(AFTER_THE_FIRST)
            .bind(WHILE_ONE_IS_SENT)
            .bind(delivery.id)
            .bind(follow.other_kind)
            .bind(follow.follower)
            .bind(follow.followed)
            .fetch_one(&self.core.db)
            .await?);
        }
        let waits = match (delivery.kind.as_str(), delivery.note_id) {
            ("move", _) => sqlx::query_scalar(
                "SELECT max(GREATEST(retry_at, now())) + $3 FROM federation_deliveries
                 WHERE user_id = $1 AND inbox = $2 AND kind = 'update_actor' AND status IN ('pending', 'retrying')",
            )
            .bind(user_id)
            .bind(&delivery.inbox)
            .bind(AFTER_THE_FIRST),
            ("update", Some(note_id)) => sqlx::query_scalar(
                "SELECT max(CASE WHEN claimed_at > now() - interval '5 minutes' THEN now() + $4
                                 WHEN status IN ('pending', 'retrying') AND kind = 'create' THEN GREATEST(retry_at, now()) + $3
                                 ELSE sent_at + $3 END)
                 FROM federation_deliveries
                 WHERE user_id = $1 AND inbox = $2 AND note_id = $5 AND generation = $7 AND id < $6
                   AND (sent_at > now() - $3
                     OR (status IN ('pending', 'retrying')
                         AND (claimed_at > now() - interval '5 minutes' OR kind = 'create')))",
            )
            .bind(user_id)
            .bind(&delivery.inbox)
            .bind(AFTER_THE_FIRST)
            .bind(WHILE_ONE_IS_SENT)
            .bind(note_id)
            .bind(delivery.id)
            .bind(delivery.generation),
            _ => return Ok(None),
        };
        Ok(waits.fetch_one(&self.core.db).await?)
    }

    /// One request to an inbox.
    async fn post(&self, url: &url::Url, Signed { body, headers }: Signed) -> AppResult<Outcome> {
        let mut request = self.http.post(url.clone()).header("content-type", documents::ACTIVITY_JSON);
        for (name, value) in headers.into_iter().filter(|(name, _)| *name != "host") {
            request = request.header(name, value);
        }
        let mut response = match request.body(body).send().await {
            Ok(response) => response,
            Err(e) if egress::refusal_of(&e).is_some() => {
                return Ok(Outcome::Failed("address not allowed".into()));
            }
            Err(e) if e.is_connect() => return Ok(Outcome::Retry("connection failed".into())),
            Err(e) if e.is_timeout() => return Ok(Outcome::Unclear("timeout".into())),
            Err(_) => return Ok(Outcome::Unclear("connection lost".into())),
        };
        if egress::check_peer(&response, self.cfg.policy()).is_err() {
            return Ok(Outcome::Failed("address not allowed".into()));
        }
        let status = response.status().as_u16();
        // The other end is not ours: read a bounded amount, and nothing of it is kept.
        let _ = egress::read_capped(&mut response, MAX_ANSWER_BYTES).await;
        Ok(match status {
            200..=299 => Outcome::Delivered,
            408 | 429 => Outcome::Retry(format!("HTTP {status}")),
            500..=599 => Outcome::Unclear(format!("HTTP {status}")),
            _ => Outcome::Failed(format!("HTTP {status}")),
        })
    }

    /// The body of the `federation.deliver` job: makes the attempts of the
    /// batch that are due, and queues its next job while any is still open.
    pub async fn deliver_batch(&self, batch: Uuid) -> AppResult<()> {
        // The database's clock, which is what the job was due by.
        let (began, due): (DateTime<Utc>, Vec<Uuid>) = sqlx::query_as(
            "SELECT now(), ARRAY(
                 SELECT id FROM federation_deliveries
                 WHERE batch = $1 AND status IN ('pending', 'retrying') AND (retry_at IS NULL OR retry_at <= now())
                 ORDER BY id)",
        )
        .bind(batch)
        .fetch_one(&self.core.db)
        .await?;
        futures::stream::iter(due)
            .for_each_concurrent(AT_A_TIME, async |delivery_id| {
                // Our own trouble, not the inbox's. The attempt does not count
                // and is made again when its claim is over.
                if let Err(e) = self.attempt(delivery_id, began).await {
                    tracing::warn!(%delivery_id, error = %e, "federation delivery could not be attempted");
                }
            })
            .await;

        let mut tx = self.core.db.begin().await?;
        let next: Option<DateTime<Utc>> = sqlx::query_scalar(
            "SELECT min(GREATEST(COALESCE(retry_at, now()), claimed_at + interval '5 minutes'))
             FROM federation_deliveries WHERE batch = $1 AND status IN ('pending', 'retrying')",
        )
        .bind(batch)
        .fetch_one(&mut *tx)
        .await?;
        if next.is_some() {
            jobs::enqueue(&mut tx, Deliver, &DeliverJob { batch }, EnqueueOptions { run_at: next }).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Makes the next attempt at one delivery (see [`Self::attempt`]).
    pub async fn deliver(&self, delivery_id: Uuid) -> AppResult<Option<Outcome>> {
        self.attempt(delivery_id, Utc::now()).await
    }

    /// Makes the next attempt at a delivery, if one was due at `began` and
    /// nobody else is making it. Returns how it ended, `None` when there was
    /// nothing to do. The pause before another is counted from `began`, so
    /// what failed together is tried again together.
    async fn attempt(&self, delivery_id: Uuid, began: DateTime<Utc>) -> AppResult<Option<Outcome>> {
        let claimed: Option<DeliveryRow> = sqlx::query_as(
            "UPDATE federation_deliveries SET claimed_at = now()
             WHERE id = $1 AND status IN ('pending', 'retrying') AND (retry_at IS NULL OR retry_at <= $2)
               AND (claimed_at IS NULL OR claimed_at < now() - interval '5 minutes')
             RETURNING id, user_id, kind, note_id, generation, inbox, activity, attempt_count, once_more",
        )
        .bind(delivery_id)
        .bind(began)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(delivery) = claimed else { return Ok(None) };
        let outcome = match self.still_wanted(&delivery).await? {
            Wanted::No(why) if self.owe_edit(&delivery, why).await? => return Ok(Some(Outcome::Owed)),
            Wanted::No(why) => Outcome::Cancelled(why),
            Wanted::Yes => self.send(&delivery).await?,
            Wanted::Later => {
                self.hold_delivery(&delivery).await?;
                return Ok(Some(Outcome::Held));
            }
        };
        self.settle(&delivery, &outcome, began).await?;
        Ok(Some(outcome))
    }

    async fn settle(&self, delivery: &DeliveryRow, outcome: &Outcome, began: DateTime<Utc>) -> AppResult<()> {
        let attempts = delivery.attempt_count + i32::from(!matches!(outcome, Outcome::Cancelled(_)));
        let (status, error, next) = match outcome {
            Outcome::Delivered => ("delivered", String::new(), None),
            Outcome::Cancelled(why) => ("cancelled", (*why).to_owned(), None),
            Outcome::Held => return Ok(()),
            Outcome::Waits(until) => return self.postpone(delivery, *until).await,
            Outcome::Owed => return self.owe(delivery).await,
            Outcome::Failed(why) => ("failed", why.clone(), None),
            Outcome::Retry(why) | Outcome::Unclear(why) if attempts >= self.cfg.max_attempts => {
                ("failed", why.clone(), None)
            }
            Outcome::Retry(why) | Outcome::Unclear(why) => {
                ("retrying", why.clone(), Some(began + self.cfg.retry_delay(attempts)))
            }
        };
        let mut tx = self.core.db.begin().await?;
        let again = match outcome {
            Outcome::Delivered if delivery.kind == "delete" && !delivery.once_more => {
                until_done_with(&mut tx, delivery).await?
            }
            _ => None,
        };
        let (status, next) = if again.is_some() { ("retrying", again) } else { (status, next) };
        // Locked before the delivery, as a replacement of the key does.
        let key = match delivery.user_id {
            Some(user_id) if matches!(delivery.kind.as_str(), "update_actor" | "delete_actor") => {
                handover::lock(&mut tx, user_id).await?
            }
            _ => None,
        };
        // An `Update` of the account is its profile, which is not kept once it was sent: the account may be erased.
        // Nor is what somebody voted.
        sqlx::query(
            "UPDATE federation_deliveries SET status = $2, last_error = $3, attempt_count = $4, retry_at = $5, claimed_at = NULL,
                    sent_at = CASE WHEN $6 THEN now() ELSE sent_at END, once_more = once_more OR $7,
                    completed_at = CASE WHEN $5::timestamptz IS NULL THEN now() END,
                    activity = CASE WHEN $5::timestamptz IS NULL AND kind IN ('update_actor', 'vote')
                                    THEN jsonb_build_object('id', activity -> 'id', 'type', activity -> 'type') ELSE activity END
             WHERE id = $1",
        )
        .bind(delivery.id)
        .bind(status)
        .bind(error)
        .bind(attempts)
        .bind(next)
        .bind(matches!(outcome, Outcome::Delivered | Outcome::Unclear(_)))
        .bind(again.is_some())
        .execute(&mut *tx)
        .await?;
        // Taken back there. A second `Delete` of it may still be to go.
        if next.is_none() && *outcome == Outcome::Delivered {
            forget_inbox(&mut tx, delivery).await?;
        }
        if let (Outcome::Delivered, "delete_actor", Some(user_id)) = (outcome, delivery.kind.as_str(), delivery.user_id)
        {
            known_to::gone_from(&mut tx, user_id, &delivery.inbox, delivery.id).await?;
        }
        if let (Outcome::Cancelled(why), Some(user_id)) = (outcome, delivery.user_id)
            && missed::is_missed(&delivery.kind, why)
        {
            known_to::missed(&mut tx, &[(user_id, delivery.inbox.clone())]).await?;
        }
        if delivery.kind == VOTE && next.is_none() && *outcome != Outcome::Delivered {
            self.vote_failed(&mut tx, &delivery.activity).await?;
        }
        if let Some(key) = key {
            handover::settle(&mut tx, delivery, outcome, next.is_none(), &key).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Puts a claimed delivery off, without counting an attempt.
    async fn postpone(&self, delivery: &DeliveryRow, until: DateTime<Utc>) -> AppResult<()> {
        sqlx::query(
            "UPDATE federation_deliveries SET claimed_at = NULL, retry_at = $2
             WHERE id = $1 AND status IN ('pending', 'retrying')",
        )
        .bind(delivery.id)
        .bind(until)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Keeps a claimed withdrawal until its server was told of the account's key ([`Self::send_owed`]). Its attempts
    /// begin anew then, and until then the server holds the note.
    async fn owe(&self, delivery: &DeliveryRow) -> AppResult<()> {
        sqlx::query(
            "UPDATE federation_deliveries SET status = 'owed', claimed_at = NULL, retry_at = NULL, attempt_count = 0,
                    last_error = 'the server is not told of the key yet'
             WHERE id = $1 AND status IN ('pending', 'retrying')",
        )
        .bind(delivery.id)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Keeps the claimed `Update` of a note that cannot go now, for `why`, until it can, if its server holds the note; one
    /// from before it is not needed then. False: it is not of that kind.
    async fn owe_edit(&self, delivery: &DeliveryRow, why: &str) -> AppResult<bool> {
        if delivery.kind != "update" || !matches!(why, SERVER_SUSPENDED | SWITCHED_OFF) {
            return Ok(false);
        }
        let mut tx = self.core.db.begin().await?;
        let owed = sqlx::query(
            "UPDATE federation_deliveries d SET status = 'owed', claimed_at = NULL, retry_at = NULL, attempt_count = 0, last_error = $2
             WHERE d.id = $1 AND d.status IN ('pending', 'retrying')
               AND EXISTS (SELECT 1 FROM federation_note_inboxes i
                           WHERE i.note_id = d.note_id AND i.generation = d.generation AND i.inbox = d.inbox)",
        )
        .bind(delivery.id)
        .bind(why)
        .execute(&mut *tx)
        .await?;
        if owed.rows_affected() == 0 {
            return Ok(false);
        }
        sqlx::query(
            "UPDATE federation_deliveries SET status = 'cancelled', last_error = 'a newer update took its place', completed_at = now()
             WHERE note_id = $1 AND generation = $2 AND inbox = $3 AND kind = 'update' AND status = 'owed' AND id < $4",
        )
        .bind(delivery.note_id)
        .bind(delivery.generation)
        .bind(&delivery.inbox)
        .bind(delivery.id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(true)
    }

    /// Queues what is owed ([`Self::owe`], [`Self::owe_edit`]) to `reachable`, `at_a_time` at most, the oldest first, where the account has
    /// nothing else to say first. It waits there for the `Update` that tells of the key, like everything.
    pub(crate) async fn send_owed(&self, reachable: &[String], at_a_time: i64) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let batches: Vec<Uuid> = sqlx::query_scalar(
            "WITH due AS (
                 SELECT d.id FROM federation_deliveries d
                 WHERE d.status = 'owed' AND d.inbox = ANY($1) AND NOT EXISTS (
                     SELECT 1 FROM federation_known_to k
                     WHERE k.user_id = d.user_id AND k.inbox = d.inbox AND k.missed_since IS NOT NULL)
                 ORDER BY d.id LIMIT $2 FOR UPDATE OF d SKIP LOCKED),
             queued AS (
                 UPDATE federation_deliveries d SET status = 'pending' FROM due WHERE d.id = due.id RETURNING d.batch)
             SELECT DISTINCT batch FROM queued",
        )
        .bind(reachable)
        .bind(at_a_time)
        .fetch_all(&mut *tx)
        .await?;
        let jobs: Vec<DeliverJob> = batches.into_iter().map(|batch| DeliverJob { batch }).collect();
        jobs::enqueue_all(&mut tx, Deliver, &jobs, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }

    /// The inboxes something is owed to.
    pub(crate) async fn owed_to(&self) -> AppResult<Vec<String>> {
        Ok(sqlx::query_scalar("SELECT DISTINCT inbox FROM federation_deliveries WHERE status = 'owed'")
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Records how many deliveries wait to be sent, by status (pending, retrying):
    /// `tokuly.federation.deliveries.waiting`.
    pub(crate) async fn report_waiting_deliveries(&self) -> AppResult<()> {
        let waiting: Vec<(String, i64)> = sqlx::query_as(
            "SELECT status, count(*) FROM federation_deliveries WHERE status IN ('pending', 'retrying') GROUP BY status",
        )
        .fetch_all(&self.core.db)
        .await?;
        for status in ["pending", "retrying"] {
            let count = waiting.iter().find(|(name, _)| name == status).map_or(0, |(_, count)| *count);
            self.waiting_deliveries.record(u64::try_from(count).unwrap_or(0), &[KeyValue::new("status", status)]);
        }
        Ok(())
    }

    /// Drops settled deliveries after a week, accounts that were turned off
    /// once nothing is left to tell their followers' servers, and what was
    /// kept of other servers' accounts that follow nobody here (unless a
    /// moderator suspended them); what waits for the end of a suspension only
    /// as long as it is worth sending. The hourly janitor (`workers`).
    pub async fn purge(&self) -> AppResult<()> {
        self.forget_outdated().await?;
        sqlx::query(
            "DELETE FROM federation_deliveries WHERE status NOT IN ('pending', 'retrying', 'held', 'owed')
             AND created_at < now() - interval '7 days'",
        )
        .execute(&self.core.db)
        .await?;
        self.forget_handovers().await?;
        let mut tx = self.core.db.begin().await?;
        let gone: Vec<Uuid> = sqlx::query_scalar(
            "DELETE FROM federation_accounts a WHERE NOT a.enabled AND a.disabled_at < now() - interval '1 day'
             AND NOT EXISTS (SELECT 1 FROM federation_deliveries d WHERE d.user_id = a.user_id AND d.status IN ('pending', 'retrying'))
             RETURNING a.user_id",
        )
        .fetch_all(&mut *tx)
        .await?;
        known_to::forget(&mut tx, &gone).await?;
        // Nothing can sign it any more, and the farewell went.
        sqlx::query("DELETE FROM federation_deliveries WHERE status = 'owed' AND user_id = ANY($1)")
            .bind(&gone)
            .execute(&mut *tx)
            .await?;
        // Their key went: nobody can be told of a note any more, and turned on again the account is another one there.
        sqlx::query(
            "DELETE FROM federation_note_inboxes i USING federation_notes n
             WHERE n.note_id = i.note_id AND n.author_id = ANY($1)",
        )
        .bind(&gone)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        // Accounts elsewhere that follow nobody here, nobody here follows, did
        // nothing to our notes that is kept (their likes would go uncounted
        // and could not be undone), are named in none of them, and have not been heard of for a week.
        // A suspended account is kept: its row is the suspension, and nothing
        // refreshes it (its deliveries are dropped, lookups refused).
        let mut tx = self.core.db.begin().await?;
        let unknown: Vec<(String, String)> = sqlx::query_as(
            "DELETE FROM federation_remote_actors a WHERE a.fetched_at < now() - interval '7 days'
             AND a.suspended_at IS NULL
             AND NOT EXISTS (SELECT 1 FROM federation_followers f WHERE f.actor_uri = a.uri)
             AND NOT EXISTS (SELECT 1 FROM federation_follow_requests r WHERE r.actor_uri = a.uri)
             AND NOT EXISTS (SELECT 1 FROM federation_following f WHERE f.actor_uri = a.uri)
             AND NOT EXISTS (SELECT 1 FROM federation_interactions x WHERE x.actor_uri = a.uri)
             AND NOT EXISTS (SELECT 1 FROM federation_note_mentions m WHERE m.actor_uri = a.uri)
             RETURNING a.avatar_url, a.header_url",
        )
        .fetch_all(&mut *tx)
        .await?;
        let pictures: Vec<_> = unknown.into_iter().flat_map(crate::remote::pictures).collect();
        tokuly_media::remote::let_go(&mut tx, &pictures).await?;
        tx.commit().await?;
        // What is kept about erased accounts goes with their key.
        sqlx::query(
            "DELETE FROM federation_notes n USING users u WHERE n.author_id = u.id AND u.deleted_at IS NOT NULL AND n.author_id = ANY($1)",
        )
        .bind(&gone)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// For the worker: longer than a batch takes whose every inbox is slow.
    pub(crate) fn batch_time_limit(&self) -> Duration {
        let attempt = self.cfg.timeout() * 2 + Duration::from_secs(30);
        attempt * u32::try_from(BATCH.div_ceil(AT_A_TIME)).unwrap_or(u32::MAX)
    }
}
