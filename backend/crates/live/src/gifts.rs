//! Gifts (super chat): coins from a viewer to the streamer, with a message
//! highlighted in chat according to the gift's tier ([`crate::tiers`]).
//!
//! The coins move through the wallet: the payer's coins become the
//! earnings of the channel's owner, minus the platform fee. The transfer
//! hides its recipient (`Hides::Recipient`): the sender's wallet history shows
//! what was paid (the memo names the channel and the stream), never the
//! account behind the channel.
//!
//! # Paid and given in one step
//!
//! A gift exists if and only if it was paid. [`Live::give_gift`] does all of
//! it in one transaction: it holds the stream and looks again whether it takes
//! gifts, writes the gift (unique per sender and idempotency key, so a
//! repeated request finds the first one), has the wallet move the coins under
//! the ledger key `live.gift:<gift id>`, and writes the chat line, the
//! stream's counters, the event and the notification. Whatever fails, a
//! refusal of the wallet or the process, leaves nothing behind; repeating the
//! request with its key is safe.
//!
//! What viewers see follows the commit. The chat line is pushed at once, and
//! is in the chat for whoever loads it; the alert on the streamer's overlay is
//! played by the consumer of `live.gift.sent`, which is tried until it
//! succeeds ([`Live::show_gift`]).
//!
//! Locks, in this order: the stream, the gift, then the wallet's, and last the
//! stream's counters. The stream is held, not locked ([`streams::hold`]): it
//! cannot end meanwhile, but its chat and its viewer count do not wait behind
//! the payments. Gifts to one streamer do wait for each other, at the
//! streamer's wallet.
//!
//! # Unfinished gifts of an earlier release
//!
//! Releases before this one wrote a gift down first and paid for it in
//! another transaction, so they may have left gifts that are not
//! [`SETTLED`], paid or not. [`Live::settle_gift`] finishes one, from the
//! sweep, a repeated request or the deletion of an account: the ledger says
//! whether it was paid. With its stream there, it becomes a gift like any
//! other, or is dropped if the wallet refuses. With its stream gone it is not
//! charged any more, and what was paid goes back (`GIFT_RETURNED`). Only when
//! the coins cannot go back does it stand, as bookkeeping without a chat line.
//!
//! # Who may receive gifts
//!
//! Accounts of [`tokuly_identity::age::ADULT_AGE`] and over, by their age
//! today ([`may_receive`]): the streamer, who is the channel's owner. A
//! younger streamer's stream takes no gifts, and viewers are told exactly
//! that, as for a stream with gifts turned off (`gifts_enabled` false,
//! `GIFTS_DISABLED`); only the streamer sees why. Gifts received before
//! stay.
use std::{collections::HashMap, time::Duration};

use sqlx::Connection as _;
use tokuly_core::{
    analytics::AnalyticsEvent,
    events as core_events,
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::{
    common::{ChannelSummary, UserSummary},
    live::{Alert, AlertKind, ChatRole, Gift, OverlayKind, Supporter, live_event::Event},
};
use tokuly_video::channels;
use tokuly_wallet::ledger_tx;
use unicode_segmentation::UnicodeSegmentation as _;

use crate::{
    Live, access, audience,
    chat::{self, ChatRow, NewMessage},
    events::{GIFT_SENT, GiftSent},
    overlays,
    streams::{self, StreamRow, Tx},
    tiers,
};

/// A gift that was paid and given: every gift, but for those an earlier
/// release left unfinished (1 and 3).
pub const SETTLED: i32 = 2;

/// Unfinished gifts younger than this are left to the request that is making
/// them, in a process of the earlier release that is still running.
const RECOVERY_AGE_SECONDS: f64 = 15.0;

/// How long an alert that was played is remembered: longer than its event is tried again.
const SHOWN_FOR: Duration = Duration::from_secs(24 * 60 * 60);

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct GiftRow {
    pub id: Uuid,
    /// `None` once the stream was erased.
    pub stream_id: Option<Uuid>,
    pub stream_title: Option<String>,
    pub channel_id: Uuid,
    pub recipient_id: Option<Uuid>,
    /// `None` once the sender's account was deleted.
    pub sender_id: Option<Uuid>,
    /// [`SETTLED`], unless an earlier release left the gift unfinished.
    pub status: i32,
    pub coins: i64,
    pub fee: i64,
    /// The wallet's entry of the payment (set when settled).
    pub ledger_entry_id: Option<Uuid>,
    pub tier: i32,
    pub message: String,
    /// How long the message is highlighted, as decided when the gift was made.
    pub highlight_seconds: i32,
    pub offset_ms: i64,
    pub created_at: Time,
}

macro_rules! gift_columns {
    () => {
        "g.id, g.stream_id, \
         (SELECT s.title FROM live_streams s WHERE s.id = g.stream_id AND s.deleted_at IS NULL) AS stream_title, g.channel_id, \
         g.recipient_id, g.sender_id, g.status, g.coins, g.fee, g.ledger_entry_id, g.tier, g.message, g.highlight_seconds, g.offset_ms, g.created_at"
    };
}

impl GiftRow {
    pub fn is_settled(&self) -> bool {
        self.status == SETTLED
    }
}

/// The key a client names a gift attempt with: 8-64 characters of letters,
/// digits, `-` and `_`.
pub fn validate_idempotency_key(key: &str) -> AppResult<&str> {
    ensure!(
        (8..=64).contains(&key.len()) && key.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_'),
        invalid,
        "IDEMPOTENCY_KEY_INVALID",
        "the idempotency key is 8 to 64 letters, digits, '-' or '_'"
    );
    Ok(key)
}

/// The message of a gift of `tier`: one line, no longer than the tier allows.
pub fn validate_message(input: &str, tier: &tiers::Tier) -> AppResult<String> {
    let message: String = input.chars().map(|c| if c.is_whitespace() { ' ' } else { c }).collect();
    let message = message.trim();
    ensure!(
        !message.chars().any(char::is_control),
        invalid,
        "GIFT_MESSAGE_INVALID",
        "the message contains characters that cannot be shown"
    );
    let length = message.graphemes(true).count();
    ensure!(
        length <= tier.max_message_length,
        invalid,
        "GIFT_MESSAGE_TOO_LONG",
        "a gift of this size can carry a message of up to {} characters",
        tier.max_message_length
    );
    Ok(message.to_owned())
}

/// Whether `recipient_id` may be paid gifts today (a bot goes by its owner).
pub async fn may_receive(core: &Core, recipient_id: Uuid) -> AppResult<bool> {
    Ok(!tokuly_identity::age::is_minor(core, recipient_id).await?)
}

/// Gifts as the API returns them. `for_streamer` adds what reached the
/// streamer's earnings.
pub async fn to_protos(core: &Core, rows: &[GiftRow], for_streamer: bool) -> AppResult<Vec<Gift>> {
    if rows.is_empty() {
        return Ok(Vec::new());
    }
    let mut sender_ids: Vec<Uuid> = rows.iter().filter_map(|row| row.sender_id).collect();
    sender_ids.sort_unstable();
    sender_ids.dedup();
    let senders: HashMap<Uuid, UserSummary> = tokuly_identity::summaries(core, &sender_ids).await?;
    let mut channel_ids: Vec<Uuid> = rows.iter().map(|row| row.channel_id).collect();
    channel_ids.sort_unstable();
    channel_ids.dedup();
    let channels: HashMap<Uuid, ChannelSummary> = channels::summaries(core, &channel_ids).await?;
    Ok(rows
        .iter()
        .map(|row| Gift {
            id: row.id.to_string(),
            stream_id: row.stream_id.map(|id| id.to_string()).unwrap_or_default(),
            stream_title: row.stream_title.clone().unwrap_or_default(),
            channel: channels.get(&row.channel_id).cloned().into(),
            sender: row.sender_id.and_then(|id| senders.get(&id).cloned()).into(),
            coins: row.coins,
            tier: row.tier,
            message: row.message.clone(),
            created_at: ts(row.created_at),
            offset_ms: row.offset_ms,
            net_coins: if for_streamer { row.coins - row.fee } else { 0 },
            ..Default::default()
        })
        .collect())
}

async fn find_by_key(core: &Core, sender_id: Uuid, client_key: &str) -> AppResult<Option<GiftRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        gift_columns!(),
        " FROM live_gifts g WHERE g.sender_id = $1 AND g.client_key = $2"
    ))
    .bind(sender_id)
    .bind(client_key)
    .fetch_optional(&core.db)
    .await?)
}

/// A gift by ID, settled or not.
pub async fn find_by_id(core: &Core, gift_id: Uuid) -> AppResult<Option<GiftRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", gift_columns!(), " FROM live_gifts g WHERE g.id = $1"))
        .bind(gift_id)
        .fetch_optional(&core.db)
        .await?)
}

/// The chat line of a gift, unless a moderator removed it.
pub async fn chat_row_of(core: &Core, gift_id: Uuid) -> AppResult<Option<ChatRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        chat::chat_columns!(),
        " FROM live_chat_messages m WHERE m.gift_id = $1 AND m.deleted_at IS NULL"
    ))
    .bind(gift_id)
    .fetch_optional(&core.db)
    .await?)
}

/// Gifts `sender_id` sent, before `before`, newest first.
pub async fn list_sent(core: &Core, sender_id: Uuid, before: Option<Uuid>, limit: i64) -> AppResult<Vec<GiftRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        gift_columns!(),
        " FROM live_gifts g WHERE g.sender_id = $1 AND g.status = 2 AND ($2::uuid IS NULL OR g.id < $2) ORDER BY g.id DESC LIMIT $3"
    ))
    .bind(sender_id)
    .bind(before)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Gifts a channel received (on one stream, if given), newest first.
pub async fn list_received(
    core: &Core,
    channel_id: Uuid,
    stream_id: Option<Uuid>,
    before: Option<Uuid>,
    limit: i64,
) -> AppResult<Vec<GiftRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        gift_columns!(),
        " FROM live_gifts g
          WHERE g.channel_id = $1 AND g.status = 2 AND ($2::uuid IS NULL OR g.stream_id = $2) AND ($3::uuid IS NULL OR g.id < $3)
          ORDER BY g.id DESC LIMIT $4"
    ))
    .bind(channel_id)
    .bind(stream_id)
    .bind(before)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Coins a channel received (on one stream, if given): before and after the fee.
pub async fn received_totals(core: &Core, channel_id: Uuid, stream_id: Option<Uuid>) -> AppResult<(i64, i64)> {
    Ok(sqlx::query_as(
        "SELECT COALESCE(sum(coins), 0)::bigint, COALESCE(sum(coins - fee), 0)::bigint FROM live_gifts
         WHERE channel_id = $1 AND status = 2 AND ($2::uuid IS NULL OR stream_id = $2)",
    )
    .bind(channel_id)
    .bind(stream_id)
    .fetch_one(&core.db)
    .await?)
}

/// Who gave the most on a stream, without those of `hidden`.
pub async fn top_supporters(core: &Core, stream_id: Uuid, hidden: &[Uuid], limit: i64) -> AppResult<Vec<Supporter>> {
    let rows: Vec<(Uuid, i64, i64)> = sqlx::query_as(
        "SELECT sender_id, sum(coins)::bigint AS coins, count(*) AS gifts FROM live_gifts
         WHERE stream_id = $1 AND status = 2 AND sender_id IS NOT NULL AND NOT (sender_id = ANY($3))
         GROUP BY sender_id ORDER BY coins DESC, min(created_at), sender_id LIMIT $2",
    )
    .bind(stream_id)
    .bind(limit)
    .bind(hidden)
    .fetch_all(&core.db)
    .await?;
    let ids: Vec<Uuid> = rows.iter().map(|(id, _, _)| *id).collect();
    let users = tokuly_identity::summaries(core, &ids).await?;
    Ok(rows
        .into_iter()
        .map(|(id, coins, gift_count)| Supporter {
            user: Some(tokuly_identity::users::pick(&users, id)).into(),
            coins,
            gift_count,
            ..Default::default()
        })
        .collect())
}

/// The gift, locked for the rest of the transaction. The caller holds its stream.
async fn lock(tx: &mut Tx<'_>, gift_id: Uuid) -> AppResult<Option<GiftRow>> {
    Ok(sqlx::query_as(concat!("SELECT ", gift_columns!(), " FROM live_gifts g WHERE g.id = $1 FOR UPDATE OF g"))
        .bind(gift_id)
        .fetch_optional(&mut **tx)
        .await?)
}

/// The key of a gift's payment in the ledger.
fn ledger_key(gift_id: Uuid) -> String {
    format!("live.gift:{gift_id}")
}

/// Whether the error is a failure, which another try may not meet, as
/// opposed to a clear refusal (not enough coins).
fn is_failure(error: &AppError) -> bool {
    use connectrpc::ErrorCode;
    matches!(
        error.code,
        ErrorCode::Internal
            | ErrorCode::Unknown
            | ErrorCode::Unavailable
            | ErrorCode::DeadlineExceeded
            | ErrorCode::Aborted
    )
}

fn gone() -> AppError {
    AppError::not_found("GIFT_NOT_FOUND", "gift not found")
}

fn returned() -> AppError {
    AppError::precondition("GIFT_RETURNED", "the stream is gone; your coins were returned")
}

/// What was paid for a gift.
struct Payment {
    entry_id: Uuid,
    fee: i64,
}

/// What giving a gift needs to know besides the locked rows. Read before the
/// transaction opens: all of it takes other connections.
struct Giver {
    sender_id: Uuid,
    name: String,
    role: ChatRole,
    dashboard_open: bool,
    ceiling: ledger_tx::SpendingCeiling,
}

impl Giver {
    async fn load(core: &Core, stream: &StreamRow, sender_id: Uuid, standing: access::Standing) -> AppResult<Self> {
        let sender = tokuly_identity::summary(core, sender_id).await?;
        let subscribed = channels::is_subscribed(core, sender_id, stream.channel_id).await?;
        Ok(Self {
            sender_id,
            name: shown_name(&sender),
            role: chat::role_from_standing(standing, subscribed),
            dashboard_open: audience::dashboard_open(core, stream.id).await.unwrap_or(false),
            ceiling: ledger_tx::spending_ceiling(core, sender_id).await?,
        })
    }
}

fn shown_name(user: &UserSummary) -> String {
    if user.display_name.is_empty() { user.handle.clone() } else { user.display_name.clone() }
}

/// Marks a paid gift as given and tells the other domains, in the transaction that decided it.
async fn mark_settled(tx: &mut Tx<'_>, gift: &GiftRow, payment: &Payment) -> AppResult<()> {
    sqlx::query("UPDATE live_gifts SET status = $2, fee = $3, ledger_entry_id = $4, settled_at = now() WHERE id = $1")
        .bind(gift.id)
        .bind(SETTLED)
        .bind(payment.fee)
        .bind(payment.entry_id)
        .execute(&mut **tx)
        .await?;
    if let (Some(sender_id), Some(recipient_id)) = (gift.sender_id, gift.recipient_id) {
        let event = GiftSent {
            gift_id: gift.id,
            stream_id: gift.stream_id,
            channel_id: gift.channel_id,
            sender_id,
            recipient_id,
            coins: gift.coins,
            net_coins: gift.coins - payment.fee,
            tier: gift.tier,
        };
        core_events::emit(&mut **tx, GIFT_SENT, Key::of("gift", gift.id), Some(sender_id), &event).await?;
    }
    Ok(())
}

impl Live {
    /// Sends a gift from `sender_id` to the streamer of `stream`: paid and
    /// given in one transaction, or not at all. Returns the gift and the chat
    /// line it produced (`None` when a moderator has removed the line since).
    /// Of calls with the same key at once, one gives and the others return its
    /// gift; the answer to a later one is [`Self::given_before`].
    pub async fn give_gift(
        &self,
        stream: &StreamRow,
        sender_id: Uuid,
        coins: i64,
        message: &str,
        client_key: &str,
    ) -> AppResult<(GiftRow, Option<ChatRow>)> {
        let core = &self.core;
        let client_key = validate_idempotency_key(client_key)?;

        // Refused before anything is written down or paid, in the same words
        // (and after the same lookup) whether the streamer turned gifts off or
        // may not receive any.
        let may_receive = may_receive(core, stream.owner_id).await?;
        let takes_gifts = |stream: &StreamRow| {
            ensure!(stream.is_live(), precondition, "STREAM_NOT_LIVE", "gifts can be sent while the stream is on air");
            ensure!(
                stream.gifts_enabled && may_receive,
                precondition,
                "GIFTS_DISABLED",
                "this stream does not accept gifts"
            );
            AppResult::Ok(())
        };
        takes_gifts(stream)?;
        ensure!(sender_id != stream.owner_id, invalid, "GIFT_OWN_STREAM", "you cannot send a gift to your own stream");
        let tier = tiers::tier_for(coins).ok_or_else(|| {
            AppError::invalid(
                "GIFT_AMOUNT_INVALID",
                format!("a gift is {} to {} coins", tiers::MIN_GIFT_COINS, tiers::MAX_GIFT_COINS),
            )
        })?;
        let message = validate_message(message, tier)?;
        let standing = access::standing(core, stream.channel_id, stream.owner_id, sender_id).await?;
        // Gifts follow blocks, bans and timeouts, but not the chat's
        // audience modes: a closed chat still takes gifts.
        if let Some(block) =
            chat::chat_block(core, stream, &crate::streams::default_chat_settings(), sender_id, standing).await?
        {
            return Err(block.into_error());
        }
        if !message.is_empty() && !standing.can_moderate() {
            ensure!(
                chat::banned_word(&chat::banned_words(core, stream.channel_id).await?, &message).is_none(),
                invalid,
                "MESSAGE_BLOCKED",
                "this message contains a word the streamer does not allow"
            );
        }
        if !standing.can_moderate() {
            ensure!(
                stream.chat_settings().link_policy != tokuly_proto::live::LinkPolicy::LINK_POLICY_BLOCK
                    || !chat::contains_link(&message),
                invalid,
                "LINKS_NOT_ALLOWED",
                "links are not allowed in this chat"
            );
        }
        core.cache.rate_limit(&format!("live-gift:{sender_id}"), 30, Duration::from_secs(60)).await?;
        let giver = Giver::load(core, stream, sender_id, standing).await?;

        let mut tx = core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        let stream = streams::hold(&mut tx, stream.id).await?.ok_or_else(streams::not_found)?;
        // Everything the gift contains is decided here and never recomputed.
        let written: Option<GiftRow> = sqlx::query_as(concat!(
            "INSERT INTO live_gifts AS g (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (sender_id, client_key) DO NOTHING RETURNING ",
            gift_columns!()
        ))
        .bind(stream.id)
        .bind(stream.channel_id)
        .bind(stream.owner_id)
        .bind(sender_id)
        .bind(coins)
        .bind(tier.level)
        .bind(&message)
        .bind(tier.highlight_seconds as i32)
        .bind(client_key)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(gift) = written else {
            // The same request arrived twice at once, and the other one has given the gift (the database waited for it).
            tx.rollback().await?;
            return self.given_before(sender_id, client_key).await?.ok_or_else(gone);
        };
        // The stream may have ended, or turned gifts off, since it was read.
        takes_gifts(&stream)?;
        let payment = self.pay(&mut tx, &gift, &stream, &giver).await?;
        let (gift, line) = give_in(&mut tx, &gift, &stream, &giver, &payment).await?;
        tx.commit().await?;
        self.announce_gift(&gift, &stream, &giver, &line).await;
        Ok((gift, Some(line)))
    }

    /// The answer to a repeated request: what was given under its key, with
    /// the chat line. `None` when nothing was.
    pub(crate) async fn given_before(
        &self,
        sender_id: Uuid,
        client_key: &str,
    ) -> AppResult<Option<(GiftRow, Option<ChatRow>)>> {
        let Some(gift) = find_by_key(&self.core, sender_id, client_key).await? else { return Ok(None) };
        let gift = if gift.is_settled() { gift } else { self.settle_gift(gift.id).await? };
        let line = chat_row_of(&self.core, gift.id).await?;
        Ok(Some((gift, line)))
    }

    /// Has the wallet move the coins of a gift the caller holds.
    async fn pay(&self, tx: &mut Tx<'_>, gift: &GiftRow, stream: &StreamRow, giver: &Giver) -> AppResult<Payment> {
        let memo = serde_json::json!({ "gift_id": gift.id, "stream_id": stream.id, "channel_id": gift.channel_id });
        let transfer = ledger_tx::Transfer {
            from: giver.sender_id,
            to: stream.owner_id,
            amount: gift.coins,
            fee_percent: self.wallet.platform_fee_percent(),
            reason: "live.gift",
            key: &ledger_key(gift.id),
            memo: &memo,
            hides: ledger_tx::Hides::Recipient,
        };
        let receipt = ledger_tx::transfer(tx, transfer, giver.ceiling).await?;
        Ok(Payment { entry_id: receipt.entry_id, fee: receipt.fee })
    }

    /// What follows the commit of a gift to a stream.
    async fn announce_gift(&self, gift: &GiftRow, stream: &StreamRow, giver: &Giver, line: &ChatRow) {
        self.push_chat_message(stream, line).await;
        self.core
            .analytics
            .track(
                AnalyticsEvent::new("live.gift")
                    .user(Some(giver.sender_id))
                    .subject("live_stream", stream.id)
                    .owner(stream.owner_id)
                    .value(gift.coins as f64)
                    .props(serde_json::json!({
                        "channel_id": stream.channel_id, "tier": gift.tier, "net": gift.coins - gift.fee,
                    })),
            )
            .await;
    }

    /// Shows a gift on the channel's widgets: the alert, while its stream is
    /// on air and its line is in the chat, and the progress of coin goals. The
    /// handler of `live.gift.sent`: a gift that was paid is shown even if the
    /// process that took it stopped right after. An alert is remembered once
    /// it was sent, so one can play twice only if this stops in between.
    pub(crate) async fn show_gift(&self, gift_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let Some(gift) = find_by_id(core, gift_id).await?.filter(GiftRow::is_settled) else { return Ok(()) };
        overlays::push_goal_progress(self, gift.channel_id).await;
        let (Some(stream_id), Some(sender_id)) = (gift.stream_id, gift.sender_id) else { return Ok(()) };
        let on_air = streams::find_by_id(core, stream_id).await?.is_some_and(|stream| stream.is_live());
        let shown = format!("live:gift-shown:{gift_id}");
        if !on_air || chat_row_of(core, gift_id).await?.is_none() || core.cache.exists(&shown).await? {
            return Ok(());
        }
        let sender = tokuly_identity::summary(core, sender_id).await?;
        let alert = Alert {
            kind: AlertKind::ALERT_KIND_GIFT.into(),
            name: shown_name(&sender),
            avatar: sender.avatar,
            coins: gift.coins,
            tier: gift.tier,
            message: gift.message,
            ..Default::default()
        };
        self.push_to_overlays(gift.channel_id, &[OverlayKind::OVERLAY_KIND_ALERT_BOX], Event::Alert(Box::new(alert)))
            .await;
        core.cache.set_string(&shown, "1", Some(SHOWN_FOR)).await
    }

    /// Finishes a gift an earlier release left unfinished, in one
    /// transaction, and returns it settled (at once, if it is). A gift the
    /// wallet refuses is dropped, with the wallet's error
    /// (`INSUFFICIENT_COINS`); one whose stream is gone is given back and
    /// dropped (`GIFT_RETURNED`).
    pub async fn settle_gift(&self, gift_id: Uuid) -> AppResult<GiftRow> {
        let core = &self.core;
        let gift = find_by_id(core, gift_id).await?.ok_or_else(gone)?;
        if gift.is_settled() {
            return Ok(gift);
        }
        let stream = match gift.stream_id {
            Some(stream_id) => streams::find_by_id(core, stream_id).await?,
            None => None,
        };
        let giver = match (&stream, gift.sender_id) {
            (Some(stream), Some(sender_id)) => {
                let standing = access::standing(core, stream.channel_id, stream.owner_id, sender_id).await?;
                Some(Giver::load(core, stream, sender_id, standing).await?)
            }
            _ => None,
        };

        let mut tx = core.db.begin().await?;
        ledger_tx::bound(&mut tx).await?;
        let stream = match stream {
            Some(stream) => streams::lock(&mut tx, stream.id).await?,
            None => None,
        };
        let gift = lock(&mut tx, gift_id).await?.ok_or_else(gone)?;
        if gift.is_settled() {
            return Ok(gift);
        }
        let entry = ledger_tx::find_by_key(&mut tx, &ledger_key(gift.id)).await?;
        if entry.as_ref().is_some_and(|entry| entry.refunded) {
            drop_gift(tx, gift.id).await?;
            return Err(returned());
        }
        let paid = entry.map(|entry| Payment { entry_id: entry.entry_id, fee: entry.fee });
        let (Some(stream), Some(giver)) = (stream, giver) else {
            return self.give_back(tx, &gift, paid).await;
        };
        let payment = match paid {
            Some(payment) => payment,
            None => {
                // A step of its own: what a refused payment touched is undone, and the gift is still held.
                let mut step = tx.begin().await?;
                match self.pay(&mut step, &gift, &stream, &giver).await {
                    Ok(payment) => {
                        step.commit().await?;
                        payment
                    }
                    Err(error) if is_failure(&error) => return Err(error),
                    Err(error) => {
                        step.rollback().await?;
                        drop_gift(tx, gift.id).await?;
                        return Err(error);
                    }
                }
            }
        };
        let (gift, line) = give_in(&mut tx, &gift, &stream, &giver, &payment).await?;
        tx.commit().await?;
        self.announce_gift(&gift, &stream, &giver, &line).await;
        Ok(gift)
    }

    /// Ends an unfinished gift whose stream is gone, which `tx` holds: what
    /// was paid goes back and the gift is dropped. When the coins cannot go
    /// back (the recipient has used them or left) the gift stands.
    async fn give_back(&self, mut tx: Tx<'_>, gift: &GiftRow, paid: Option<Payment>) -> AppResult<GiftRow> {
        if let Some(payment) = paid {
            let mut step = tx.begin().await?;
            match ledger_tx::refund(&mut step, payment.entry_id, "live.gift.returned").await {
                Ok(()) => step.commit().await?,
                Err(error) if error.reason == "REFUND_IMPOSSIBLE" => {
                    step.rollback().await?;
                    mark_settled(&mut tx, gift, &payment).await?;
                    tx.commit().await?;
                    return find_by_id(&self.core, gift.id).await?.ok_or_else(gone);
                }
                Err(error) => return Err(error),
            }
        }
        drop_gift(tx, gift.id).await?;
        Err(returned())
    }

    /// Finishes the gifts an earlier release left unfinished. Never fails the
    /// caller. Returns how many were settled.
    pub async fn settle_unfinished_gifts(&self) -> u64 {
        let unfinished: Vec<Uuid> = match sqlx::query_scalar(
            "SELECT id FROM live_gifts WHERE status <> 2 AND created_at < now() - make_interval(secs => $1)
             ORDER BY id LIMIT 200",
        )
        .bind(RECOVERY_AGE_SECONDS)
        .fetch_all(&self.core.db)
        .await
        {
            Ok(unfinished) => unfinished,
            Err(error) => {
                tracing::warn!(%error, "could not look for unfinished gifts");
                return 0;
            }
        };
        let mut settled = 0;
        for gift_id in unfinished {
            match self.settle_gift(gift_id).await {
                Ok(_) => settled += 1,
                // Refused or returned (and dropped), or it failed: then the next sweep looks again.
                Err(error) => tracing::info!(%gift_id, %error, "an unfinished gift was not settled"),
            }
        }
        settled
    }

    /// Finishes the unfinished gifts from or to an account that was deleted,
    /// before anything of it is erased: one that was paid stays in the books.
    pub(crate) async fn settle_gifts_of(&self, user_id: Uuid) -> AppResult<()> {
        let unfinished: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM live_gifts WHERE status <> 2 AND (sender_id = $1 OR recipient_id = $1) ORDER BY id",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        for gift_id in unfinished {
            match self.settle_gift(gift_id).await {
                Err(error) if is_failure(&error) => return Err(error),
                // Settled, or dropped for the reason the error gives.
                _ => {}
            }
        }
        Ok(())
    }
}

/// Drops an unfinished gift that `tx` holds, and commits.
async fn drop_gift(mut tx: Tx<'_>, gift_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM live_gifts WHERE id = $1").bind(gift_id).execute(&mut *tx).await?;
    tx.commit().await?;
    Ok(())
}

/// Makes a paid gift real on its stream, in the transaction that holds both:
/// the chat line, the counters, the event and the notification. Returns the
/// gift as it is now and its line.
async fn give_in(
    tx: &mut Tx<'_>,
    gift: &GiftRow,
    stream: &StreamRow,
    giver: &Giver,
    payment: &Payment,
) -> AppResult<(GiftRow, ChatRow)> {
    let Giver { sender_id, name, role, dashboard_open, .. } = giver;
    mark_settled(tx, gift, payment).await?;
    let line = chat::insert_in(
        tx,
        NewMessage {
            stream_id: stream.id,
            user_id: Some(*sender_id),
            kind: chat::KIND_GIFT,
            role: *role,
            text: &gift.message,
            stamp_id: None,
            gift: Some((gift.id, gift.coins, gift.tier, i64::from(gift.highlight_seconds))),
            notice: None,
            about_user_id: None,
        },
    )
    .await?;
    let given: GiftRow = sqlx::query_as(concat!(
        "UPDATE live_gifts AS g SET offset_ms = $2 WHERE g.id = $1 RETURNING ",
        gift_columns!()
    ))
    .bind(gift.id)
    .bind(line.offset_ms)
    .fetch_one(&mut **tx)
    .await?;
    sqlx::query(
        "UPDATE live_streams SET gift_coins = gift_coins + $2, gift_net_coins = gift_net_coins + $3, gift_count = gift_count + 1
         WHERE id = $1",
    )
    .bind(stream.id)
    .bind(gift.coins)
    .bind(gift.coins - payment.fee)
    .execute(&mut **tx)
    .await?;
    if !dashboard_open {
        // The streamer is not looking at their dashboard: tell them.
        let request = NotificationRequest::new(
            stream.owner_id,
            "live.gift",
            Localized::new("ギフトが届いたよ！", "You got a gift!"),
            Localized::new(
                format!("{name}さんから{}コインのギフト！「{}」", gift.coins, stream.title),
                format!("{name} sent {} coins on {}", gift.coins, stream.title),
            ),
            stream.path(),
        )
        .actor(*sender_id)
        .subject(crate::streams::SUBJECT, stream.id)
        .collapse(format!("live.gift:{}", stream.id))
        .data(serde_json::json!({
            "stream_id": stream.id, "short_id": stream.short_id, "gift_id": gift.id, "coins": gift.coins, "tier": gift.tier,
        }));
        outbound::notify(&mut **tx, &request).await?;
    }
    Ok((given, line))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn idempotency_keys_are_short_url_safe_strings() {
        assert!(validate_idempotency_key("gift-0001_abc").is_ok());
        for bad in ["short", "has space 1", "ümlaut-key-1", &"x".repeat(65), ""] {
            assert_eq!(validate_idempotency_key(bad).unwrap_err().reason, "IDEMPOTENCY_KEY_INVALID", "{bad:?}");
        }
    }

    #[test]
    fn a_gift_message_may_be_as_long_as_its_tier_allows() {
        let smallest = tiers::tier_for(10).unwrap();
        assert_eq!(validate_message("   ", smallest).unwrap(), "");
        assert_eq!(validate_message("がんばれ", smallest).unwrap_err().reason, "GIFT_MESSAGE_TOO_LONG");
        let second = tiers::tier_for(50).unwrap();
        assert_eq!(validate_message(" がんばれ！\n応援してる ", second).unwrap(), "がんばれ！ 応援してる");
        assert_eq!(validate_message(&"あ".repeat(51), second).unwrap_err().reason, "GIFT_MESSAGE_TOO_LONG");
        assert_eq!(validate_message("a\u{7}b", second).unwrap_err().reason, "GIFT_MESSAGE_INVALID");
        let biggest = tiers::tier_for(tiers::MAX_GIFT_COINS).unwrap();
        assert!(validate_message(&"あ".repeat(350), biggest).is_ok());
    }
}
