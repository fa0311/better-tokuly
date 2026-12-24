//! Disappearing messages: the time a conversation has for what is sent in it,
//! and what happens when a message's time is over.
//!
//! A message carries when it goes (`expires_at`), fixed when it is stored
//! ([`Chat::life_of`]); a later change of the conversation's time touches no
//! message. From that moment nobody reads it: every query reads
//! `chat_live_messages`, which leaves it out by the clock, and the unread
//! counts leave it out too (`chat_unread_now`), whether or not a job ran.
//!
//! The job (`chat.disappear`, every few seconds) then does two things, each
//! safe to run again:
//!
//! 1. **Settles** it: stores the unread counts without it, takes away its
//!    reactions and its pin, withdraws its uploads (their addresses stop
//!    answering, `tokuly_media::assets`), closes the POV request it was, and says that it
//!    is gone (`chat.message.deleted`, which withdraws its notifications and
//!    drops a push still waiting; `subject.deleted`; a realtime event).
//! 2. **Erases** it [`REPORT_GRACE_MINUTES`] later: the row, with everything
//!    that hangs on it, and the hold on its uploads, which media then deletes.
//!
//! The minutes between are for reports. Whoever had the message on the screen
//! when they opened the report form can send it. The report carries the text
//! and takes its own hold on the uploads in the transaction it is stored in,
//! under a lock on the message ([`crate::subjects`]): it comes before the
//! erasing, which then leaves the uploads to it, or after, and is told that the
//! message is gone. How long the report takes to become a case does not
//! matter. Nobody can read the message in these minutes, staff included.
use std::time::Duration;

use sqlx::{Postgres, Transaction};
use tokuly_core::{events, outbound, prelude::*};
use tokuly_media::assets;
use tokuly_proto::{chat as pb, common::SubjectType};
use tokuly_social::reach;

use crate::{
    Chat,
    access::{self, Access, Audience, Content, conversation_not_found},
    conversations::not_allowed,
    events::{MESSAGE_DELETED, MemberJoined, MessageDeleted},
    model::{ConversationRow, MSG, MessageRow, SystemPayload, msg, pov},
    send::{Draft, message_holder},
};

/// Minutes an expired message can still be reported, and its row is there.
pub(crate) const REPORT_GRACE_MINUTES: i32 = 10;

const HOUR: i32 = 3600;
/// The times there are; the shortest is for two people only.
const TIMES: [i32; 4] = [HOUR, 86_400, 7 * 86_400, 90 * 86_400];

/// Changes of the time one person may make per hour: each adds a line.
const CHANGES_PER_HOUR: u32 = 30;

/// How often turning it on starts over because somebody joined meanwhile.
const ATTEMPTS: usize = 3;

/// Messages one transaction settles or erases.
const BATCH: i64 = 500;

/// Conversations looked for at a time.
const CONVERSATIONS: i64 = 200;

fn time_invalid() -> AppError {
    AppError::invalid("DISAPPEARING_TIME_INVALID", "messages cannot disappear after this time here")
}

/// One answer for a minor among the others and for anybody's own setting:
/// whoever asks must not learn which.
fn not_agreed() -> AppError {
    AppError::precondition(
        "DISAPPEARING_NOT_ALLOWED",
        "disappearing messages cannot be turned on with the people in this conversation",
    )
}

/// What a run of the job did.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct Disappeared {
    pub settled: u64,
    pub erased: u64,
    /// Conversations that failed; the next run takes them again.
    pub failed: u64,
}

#[derive(Debug, Clone, Copy)]
enum Step {
    Settle,
    Erase,
}

impl Step {
    /// Which messages are due.
    const fn due(self) -> &'static str {
        match self {
            Self::Settle => "x.expires_at <= now() AND x.expired_at IS NULL",
            Self::Erase => "x.expired_at <= now() - make_interval(mins => 10)",
        }
    }
}

// The interval above is this constant.
const _: () = assert!(REPORT_GRACE_MINUTES == 10);

#[derive(sqlx::FromRow)]
struct Gone {
    id: Uuid,
    kind: i16,
    sender_id: Option<Uuid>,
    pov_request_id: Option<Uuid>,
    deleted: bool,
}

/// A message as a report may still be filed about it: a while longer than it
/// can be read. For [`crate::subjects`] and nothing else.
pub(crate) async fn find_for_report(core: &Core, message_id: Uuid) -> AppResult<Option<MessageRow>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {MSG} FROM chat_messages x
         WHERE x.id = $1 AND (x.expires_at IS NULL OR x.expires_at > now() - make_interval(mins => $2))"
    )))
    .bind(message_id)
    .bind(REPORT_GRACE_MINUTES)
    .fetch_optional(&core.db)
    .await?)
}

impl Chat {
    /// Seconds a message about to be stored in `conv` stays, if it goes at
    /// all: what somebody says does. The lines about the conversation and its
    /// calls stay; they tell what happened, the change of the time included.
    pub(crate) fn life_of(&self, conv: &ConversationRow, draft: &Draft) -> Option<f64> {
        let said = draft.sender_id.is_some() && !matches!(draft.kind, msg::SYSTEM | msg::CALL);
        if !said || conv.disappear_after_seconds == 0 {
            return None;
        }
        Some(match self.cfg.disappear_test_seconds {
            0 => f64::from(conv.disappear_after_seconds),
            seconds => f64::from(seconds),
        })
    }

    /// Sets how long what is sent from now on stays (0: for good).
    pub(crate) async fn set_disappearing(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        after_seconds: i32,
    ) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        access::ensure_not_secret(&access.conv)?;
        if access.conv.is_group() {
            if !access.me.manages() {
                return Err(not_allowed());
            }
        } else {
            self.ensure_accepted(&access)?;
            // Like anything richer than a first message: once both have accepted.
            self.ensure_can_send(&access, Content::Rich).await?;
        }
        let known = after_seconds == 0 || TIMES.contains(&after_seconds);
        if !known || (after_seconds == HOUR && !access.conv.is_direct()) {
            return Err(time_invalid());
        }
        if access.conv.disappear_after_seconds == after_seconds {
            return Ok(access);
        }
        self.core
            .cache
            .rate_limit(&format!("chat-disappearing:{user_id}"), CHANGES_PER_HOUR, Duration::from_secs(3600))
            .await?;
        let bot = self.bot_id().await?;
        for _ in 0..ATTEMPTS {
            // Decided before the lock is taken: the policy reads through
            // connections of its own.
            let members = self.people_in(conversation_id).await?;
            if after_seconds != 0
                && reach::kept_from_members(&self.core, user_id, reach::Action::Disappearing, &members).await?
            {
                return Err(not_agreed());
            }
            let mut tx = self.core.db.begin().await?;
            let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
            let me =
                access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
            if conv.is_group() && !me.manages() {
                return Err(not_allowed());
            }
            if after_seconds != 0 {
                let current: Vec<Uuid> =
                    sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1")
                        .bind(conversation_id)
                        .fetch_all(&mut *tx)
                        .await?;
                if current.iter().any(|id| *id != bot && !members.contains(id)) {
                    // Somebody joined since the decision: decide about them too.
                    continue;
                }
            }
            self.change_time_tx(tx, &mut conv, Some(user_id), after_seconds).await?;
            return self.access(user_id, conversation_id).await;
        }
        Err(AppError::unavailable("GROUP_BUSY", "the group's members are changing; try again"))
    }

    /// Everyone in a conversation but Tokuly Bot, which has no age and is
    /// nobody to keep evidence for.
    async fn people_in(&self, conversation_id: Uuid) -> AppResult<Vec<Uuid>> {
        let bot = self.bot_id().await?;
        Ok(sqlx::query_scalar("SELECT user_id FROM chat_members WHERE conversation_id = $1 AND user_id <> $2")
            .bind(conversation_id)
            .bind(bot)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Stores the new time of the locked conversation with its line, commits
    /// and tells the members.
    async fn change_time_tx(
        &self,
        mut tx: Transaction<'_, Postgres>,
        conv: &mut ConversationRow,
        actor: Option<Uuid>,
        after_seconds: i32,
    ) -> AppResult<()> {
        if conv.disappear_after_seconds == after_seconds {
            return Ok(());
        }
        sqlx::query("UPDATE chat_conversations SET disappear_after_seconds = $2, disappear_set_by = $3 WHERE id = $1")
            .bind(conv.id)
            .bind(after_seconds)
            .bind(actor.filter(|_| after_seconds != 0))
            .execute(&mut *tx)
            .await?;
        conv.disappear_after_seconds = after_seconds;
        let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_DISAPPEARING_CHANGED, actor)
            .disappearing(after_seconds);
        let posted = self.post(&mut tx, conv, Draft::system(payload)).await?;
        tx.commit().await?;
        self.push_conversation_shared(conv.id).await;
        self.announce(&posted).await;
        Ok(())
    }

    /// `chat.member.joined`: disappearing messages go off when whoever turned
    /// them on could not have done so with the person who joined (or is gone
    /// themselves). One place for every way into a group.
    pub(crate) async fn on_member_joined(&self, joined: MemberJoined) -> AppResult<()> {
        if joined.user_id == self.bot_id().await? {
            return Ok(());
        }
        self.decide_again(joined.conversation_id, joined.user_id).await
    }

    /// `identity.user.birthdate_given`: somebody's age is known now, or was
    /// corrected. Where disappearing messages are on, the same is asked again.
    pub(crate) async fn on_age_known(&self, user_id: Uuid) -> AppResult<()> {
        let conversations: Vec<Uuid> = sqlx::query_scalar(
            "SELECT c.id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
             WHERE m.user_id = $1 AND c.disappear_after_seconds <> 0 ORDER BY c.id",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        for conversation_id in conversations {
            self.decide_again(conversation_id, user_id).await?;
        }
        Ok(())
    }

    /// Turns disappearing messages off when whoever turned them on could not
    /// do so any more because of `changed`, or is gone themselves.
    async fn decide_again(&self, conversation_id: Uuid, changed: Uuid) -> AppResult<()> {
        let Some(conv) = access::find_conversation(&self.core, conversation_id).await? else { return Ok(()) };
        if conv.disappear_after_seconds == 0 {
            return Ok(());
        }
        if let Some(set_by) = conv.disappear_set_by {
            // Something about whoever turned them on matters with everybody.
            let with = if changed == set_by { self.people_in(conversation_id).await? } else { vec![changed] };
            if !reach::kept_from_members(&self.core, set_by, reach::Action::Disappearing, &with).await? {
                return Ok(());
            }
        }
        let mut tx = self.core.db.begin().await?;
        let Some(mut locked) = access::lock_conversation_if_present(&mut tx, conversation_id).await? else {
            return Ok(());
        };
        // Set anew by somebody meanwhile: that was decided with everyone who is in it.
        if locked.disappear_set_by != conv.disappear_set_by {
            return Ok(());
        }
        self.change_time_tx(tx, &mut locked, None, 0).await
    }

    // ───────────────────────────── the job ─────────────────────────────

    /// Settles the messages whose time is over and erases those whose time
    /// was over a while ago. A conversation that fails is logged and left for
    /// the next run; the others go on.
    pub async fn disappear(&self) -> AppResult<Disappeared> {
        let (settled, not_settled) = self.sweep_expired(Step::Settle).await?;
        let (erased, not_erased) = self.sweep_expired(Step::Erase).await?;
        Ok(Disappeared { settled, erased, failed: not_settled + not_erased })
    }

    async fn sweep_expired(&self, step: Step) -> AppResult<(u64, u64)> {
        let (mut done, mut failed) = (0_u64, Vec::<Uuid>::new());
        loop {
            let due: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT DISTINCT conversation_id FROM (
                     SELECT x.conversation_id FROM chat_messages x
                     WHERE {} AND x.conversation_id <> ALL($1) LIMIT $2
                 ) due",
                step.due()
            )))
            .bind(&failed)
            .bind(CONVERSATIONS)
            .fetch_all(&self.core.db)
            .await?;
            if due.is_empty() {
                return Ok((done, failed.len() as u64));
            }
            for conversation_id in due {
                let outcome = match step {
                    Step::Settle => self.settle_expired(conversation_id).await,
                    Step::Erase => self.erase_expired(conversation_id).await,
                };
                match outcome {
                    // Nothing left in it (another worker was faster) or gone itself.
                    Ok(0) => {}
                    Ok(count) => done += count,
                    Err(e) => {
                        tracing::error!(%conversation_id, ?step, error = %e, "disappearing messages of a conversation failed");
                        failed.push(conversation_id);
                    }
                }
            }
        }
    }

    /// The due messages of one conversation, locked, after the conversation:
    /// the order in which everything here takes them.
    async fn lock_due(tx: &mut Transaction<'_, Postgres>, conversation_id: Uuid, step: Step) -> AppResult<Vec<Gone>> {
        if access::lock_conversation_if_present(tx, conversation_id).await?.is_none() {
            return Ok(Vec::new());
        }
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT x.id, x.kind, x.sender_id, x.pov_request_id, x.deleted_at IS NOT NULL AS deleted FROM chat_messages x
             WHERE x.conversation_id = $1 AND {} ORDER BY x.seq LIMIT $2 FOR UPDATE",
            step.due()
        )))
        .bind(conversation_id)
        .bind(BATCH)
        .fetch_all(&mut **tx)
        .await?)
    }

    async fn settle_expired(&self, conversation_id: Uuid) -> AppResult<u64> {
        let mut tx = self.core.db.begin().await?;
        let gone = Self::lock_due(&mut tx, conversation_id, Step::Settle).await?;
        if gone.is_empty() {
            return Ok(0);
        }
        let ids: Vec<Uuid> = gone.iter().map(|message| message.id).collect();

        // The members' rows first, in a statement of their own: one of them
        // may be reading right now, and the counts are worked out from what
        // they have read once that is done.
        sqlx::query(
            "SELECT 1 FROM chat_members WHERE conversation_id = $1 AND unread_count > 0 ORDER BY user_id FOR UPDATE",
        )
        .bind(conversation_id)
        .execute(&mut *tx)
        .await?;
        // While the messages are not settled yet: that is what the function goes by.
        let recounted: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE chat_members m SET unread_count = n.unread, unread_mention_count = n.mentions
             FROM (
                 SELECT user_id,
                        chat_unread_now(conversation_id, user_id, GREATEST(read_seq, history_from_seq), unread_count, false) AS unread,
                        chat_unread_now(conversation_id, user_id, GREATEST(read_seq, history_from_seq), unread_mention_count, true) AS mentions
                 FROM chat_members WHERE conversation_id = $1 AND unread_count > 0
             ) n
             WHERE m.conversation_id = $1 AND m.user_id = n.user_id
               AND (m.unread_count, m.unread_mention_count) IS DISTINCT FROM (n.unread, n.mentions)
             RETURNING m.user_id",
        )
        .bind(conversation_id)
        .fetch_all(&mut *tx)
        .await?;
        sqlx::query("UPDATE chat_messages SET expired_at = now() WHERE id = ANY($1)")
            .bind(&ids)
            .execute(&mut *tx)
            .await?;
        // Nobody fetches its uploads any more either, whoever kept their addresses.
        assets::withdraw(&mut tx, &ids.iter().copied().map(message_holder).collect::<Vec<_>>()).await?;
        sqlx::query("DELETE FROM chat_reactions WHERE message_id = ANY($1)").bind(&ids).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM chat_pins WHERE message_id = ANY($1)").bind(&ids).execute(&mut *tx).await?;

        // A POV request that is gone asks nothing any more; one whose answer
        // is gone shows it like an answer nobody saved.
        let pov_of = |asked: bool| -> Vec<Uuid> {
            gone.iter().filter(|m| (m.kind == msg::POV_REQUEST) == asked).filter_map(|m| m.pov_request_id).collect()
        };
        let (requests, answers) = (pov_of(true), pov_of(false));
        if !requests.is_empty() {
            sqlx::query(
                "UPDATE chat_pov_requests SET note = '', state = CASE WHEN state = $2 THEN $3 ELSE state END
                 WHERE id = ANY($1) OR parent_id = ANY($1)",
            )
            .bind(&requests)
            .bind(pov::OPEN)
            .bind(pov::EXPIRED)
            .execute(&mut *tx)
            .await?;
        }
        let answered: Vec<Option<Uuid>> = if answers.is_empty() {
            Vec::new()
        } else {
            sqlx::query_scalar(
                "UPDATE chat_pov_requests SET reply_expired_at = COALESCE(reply_expired_at, now())
                 WHERE id = ANY($1) RETURNING request_message_id",
            )
            .bind(&answers)
            .fetch_all(&mut *tx)
            .await?
        };

        // One that was deleted before was announced then.
        let news: Vec<&Gone> = gone.iter().filter(|message| !message.deleted).collect();
        for message in &news {
            let deleted = MessageDeleted {
                message_id: message.id,
                conversation_id,
                sender_id: message.sender_id,
                deleted_by: None,
                moderated: false,
            };
            events::emit(&mut *tx, MESSAGE_DELETED, Key::of("message", message.id), None, &deleted).await?;
        }
        let announced: Vec<Uuid> = news.iter().map(|message| message.id).collect();
        outbound::subjects_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &announced).await?;
        tx.commit().await?;

        let event = pb::MessagesExpired {
            conversation_id: conversation_id.to_string(),
            message_ids: ids.iter().map(Uuid::to_string).collect(),
            ..Default::default()
        };
        self.push_members(conversation_id, Audience::Reachable, event).await;
        if let Err(e) = self.push_read_states(conversation_id, &recounted).await {
            tracing::warn!(%conversation_id, error = %e, "chat read state push failed");
        }
        for message_id in answered.into_iter().flatten() {
            self.push_message_updated_by_id(message_id, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_POV).await;
        }
        Ok(ids.len() as u64)
    }

    async fn erase_expired(&self, conversation_id: Uuid) -> AppResult<u64> {
        let mut tx = self.core.db.begin().await?;
        let gone = Self::lock_due(&mut tx, conversation_id, Step::Erase).await?;
        if gone.is_empty() {
            return Ok(0);
        }
        let ids: Vec<Uuid> = gone.iter().map(|message| message.id).collect();
        assets::detach_holders(&mut *tx, &ids.iter().copied().map(message_holder).collect::<Vec<_>>()).await?;
        // Its earlier versions, reactions and uploads' rows go with it (`ON DELETE CASCADE`).
        sqlx::query("DELETE FROM chat_messages WHERE id = ANY($1)").bind(&ids).execute(&mut *tx).await?;

        let povs: Vec<Uuid> = gone.iter().filter_map(|message| message.pov_request_id).collect();
        if !povs.is_empty() {
            let family: Vec<Uuid> = sqlx::query_scalar(
                "WITH named AS (
                     SELECT id FROM chat_pov_requests WHERE id = ANY($1)
                     UNION SELECT parent_id FROM chat_pov_requests WHERE id = ANY($1) AND parent_id IS NOT NULL
                 )
                 SELECT id FROM named UNION SELECT a.id FROM chat_pov_requests a JOIN named ON a.parent_id = named.id",
            )
            .bind(&povs)
            .fetch_all(&mut *tx)
            .await?;
            // A request goes once neither its message nor its answers' are
            // there: the answers of a group first, then what they answered.
            for _ in 0..2 {
                sqlx::query(
                    "DELETE FROM chat_pov_requests p
                     WHERE p.id = ANY($1)
                       AND NOT EXISTS (SELECT 1 FROM chat_messages x WHERE x.id IN (p.request_message_id, p.reply_message_id))
                       AND NOT EXISTS (SELECT 1 FROM chat_pov_requests a WHERE a.parent_id = p.id)",
                )
                .bind(&family)
                .execute(&mut *tx)
                .await?;
            }
        }
        tx.commit().await?;
        Ok(ids.len() as u64)
    }
}

#[cfg(test)]
mod tests {
    use std::collections::BTreeMap;

    /// Whoever reads the table instead of `chat_live_messages` may show a
    /// message whose time is over. Add a query here only with a reason.
    #[test]
    fn only_these_queries_read_messages_that_disappeared() {
        const EXCEPTIONS: [(&str, usize, &str); 9] = [
            ("cleanup.rs", 1, "an upload is taken off the row, expired or not"),
            ("conversations.rs", 1, "a conversation that goes takes every row"),
            ("disappearing.rs", 5, "what is due, what a report may still name, what is erased"),
            ("messages.rs", 4, "a retry finds its message; an edit and a deletion lock a row they found live"),
            ("search.rs", 1, "when a message was sent, to tell where to look"),
            ("send.rs", 2, "a client ID is unique among all rows"),
            ("server_notices.rs", 1, "a notice's key is unique among all rows"),
            ("links.rs", 0, "updates only"),
            ("subjects.rs", 1, "a report locks what it is about"),
        ];
        let src = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
        let mut found: BTreeMap<String, usize> = BTreeMap::new();
        let mut stack = vec![src.clone()];
        while let Some(dir) = stack.pop() {
            for entry in std::fs::read_dir(&dir).unwrap() {
                let path = entry.unwrap().path();
                if path.is_dir() {
                    stack.push(path);
                    continue;
                }
                let name = path.strip_prefix(&src).unwrap().to_string_lossy().replace('\\', "/");
                let text = std::fs::read_to_string(&path).unwrap();
                let code = text.split("#[cfg(test)]").next().unwrap_or_default();
                let reads = ["FROM chat_messages ", "JOIN chat_messages "];
                let count = reads.iter().map(|read| code.matches(read).count()).sum::<usize>();
                if count > 0 {
                    found.insert(name, count);
                }
            }
        }
        let expected: BTreeMap<String, usize> = EXCEPTIONS
            .iter()
            .filter(|(_, count, _)| *count > 0)
            .map(|(file, count, _)| ((*file).to_owned(), *count))
            .collect();
        assert_eq!(found, expected, "read `chat_live_messages`, or say above why not");
    }
}
