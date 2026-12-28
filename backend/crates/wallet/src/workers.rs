//! Background work: the event consumer and the maintenance, two jobs by the
//! clock.
//!
//! The wallet listens to its own `wallet.balance.changed` events. The ledger
//! is called from many places (this crate, live gifts, stamp sales) and only
//! records the movement; turning a movement into a realtime push and, where
//! it makes sense, a "coins received" notification happens here, once, for
//! all of them.
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, Tick, Turns},
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_identity::maintenance::UserRef;
use tokuly_proto::{
    common::LocalizedText,
    wallet::{self as pb, wallet_event},
};

use crate::{
    Wallet, describe,
    entries::{EntryRow, Reader},
    events::{BALANCE_CHANGED, BalanceChanged, USER_DELETED},
    money::format_coins,
};

/// Days a closed payout request keeps its (encrypted) destination.
const DESTINATION_RETENTION_DAYS: i32 = 90;
/// Days a "notification sent" marker is kept; far longer than any event redelivery.
const NOTICE_RETENTION_DAYS: i32 = 30;

/// Finds unanswered checkouts, closes overdue purchases and voids their
/// checkouts, every minute.
struct Checkouts;

impl Kind for Checkouts {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("wallet.checkouts");
}

/// Erases old payout destinations and notification markers, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("wallet.housekeeping");
}

impl Wallet {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let wallet = self.clone();
        // Again after success: a purchase is closed once, and what is known of its checkout is marked.
        self.core.jobs.every(Checkouts, Schedule::EveryMinutes(1, 0), move || {
            let wallet = wallet.clone();
            async move { wallet.close_checkouts().await }
        });

        let wallet = self.clone();
        // Again after success: what was old enough is gone.
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(43), move || {
            let wallet = wallet.clone();
            async move { wallet.run_housekeeping().await }
        });
    }

    /// Starts the wallet's worker: the event consumer.
    pub fn spawn_workers(&self) {
        let wallet = self.clone();
        tokio::spawn(async move {
            let handler = wallet.clone();
            events::consume(
                wallet.core.bus.clone(),
                "wallet",
                &[BALANCE_CHANGED, USER_DELETED],
                ConsumeOptions::default(),
                wallet.core.shutdown.clone(),
                move |event| {
                    let wallet = handler.clone();
                    async move { wallet.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Handles one consumed event. Events are delivered at least once, so
    /// everything behind this is safe to repeat.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            BALANCE_CHANGED => self.on_balance_changed(event.data()?).await,
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            _ => Ok(()),
        }
    }

    /// Finds the checkouts the payment providers never answered about, closes the
    /// purchases nobody paid in time and voids their checkouts. Every one has its
    /// turn, whichever fails; a failure is returned at the end.
    pub async fn close_checkouts(&self) -> AppResult<()> {
        let mut turns = Turns::new("settling the purchases that wait for a payment provider");
        let settled = self.settle_waiting_purchases(&mut turns).await?;
        if settled > 0 {
            tracing::info!(settled, "settled purchases that waited for the provider");
        }
        turns.end()
    }

    /// Forgets what is past its time: where long-closed payouts went, and the
    /// markers of notifications.
    pub async fn run_housekeeping(&self) -> AppResult<()> {
        let erased = self.erase_old_destinations(DESTINATION_RETENTION_DAYS).await;
        self.prune_notices(NOTICE_RETENTION_DAYS).await?;
        match erased? {
            0 => {}
            count => tracing::info!(count, "erased payout destinations of long-closed requests"),
        }
        Ok(())
    }

    /// A balance changed: push it to the user's devices and, when someone
    /// else put coins into their wallet, tell them.
    async fn on_balance_changed(&self, change: BalanceChanged) -> AppResult<()> {
        let known: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM users WHERE id = $1)")
            .bind(change.user_id)
            .fetch_one(&self.core.db)
            .await?;
        if !known {
            // The account is gone for good; there is nobody to tell.
            return Ok(());
        }
        let Some(entry) = self.find_entry(change.entry_id, change.user_id).await? else {
            // Cannot happen while entries are never deleted; if it does, the
            // current balance is still worth pushing.
            let balance = self.balance_snapshot(change.user_id).await?;
            self.push(
                change.user_id,
                wallet_event::Event::BalanceChanged(Box::new(pb::BalanceChanged {
                    balance: balance.into(),
                    ..Default::default()
                })),
            )
            .await;
            return Ok(());
        };
        // The event carries the balance right after this entry, and the
        // entry's revision orders it against every other snapshot the client
        // has seen, so a late or repeated delivery cannot roll the display back.
        let balance = pb::Balance {
            coins: change.coins,
            earnings: change.earnings,
            revision: entry.revision,
            ..Default::default()
        };
        // Nobody's request asks, so the entry says it in both languages.
        let locale = self.core.account_language(change.user_id).await?;
        let description = describe::describe(&entry.kind, &entry.reason, entry.coins_delta, entry.earnings_delta);
        let mut entries =
            self.entries_to_proto(std::slice::from_ref(&entry), change.user_id, Reader::Owner, &locale).await?;
        let pushed = pb::BalanceChanged {
            balance: balance.into(),
            entry: entries.pop().into(),
            entry_description: LocalizedText { ja: description.ja, en: description.en, ..Default::default() }.into(),
            ..Default::default()
        };
        self.push(change.user_id, wallet_event::Event::BalanceChanged(Box::new(pushed))).await;

        if let Some(notice) = self.received_notice(&entry, change.user_id).await? {
            self.notify_once(entry.id, change.user_id, &notice).await?;
        }
        Ok(())
    }

    /// The "coins received" notification an entry deserves for `user_id`, if any.
    async fn received_notice(&self, entry: &EntryRow, user_id: Uuid) -> AppResult<Option<NotificationRequest>> {
        let Some(received) = Received::of(entry, user_id) else { return Ok(None) };
        let description = describe::describe(&entry.kind, &entry.reason, entry.coins_delta, entry.earnings_delta);
        let data = serde_json::json!({ "entry_id": entry.id, "reason": entry.reason, "coins": received.coins() });
        let notice = match received {
            Received::Transfer { from, net } => {
                let amount = format_coins(net);
                let title = Localized::new("コインを受け取ったよ！", "You received coins!");
                let (body, collapse) = match from {
                    Some(from) => {
                        let sender = tokuly_identity::summary(&self.core, from).await?;
                        let name = if sender.display_name.is_empty() { sender.handle } else { sender.display_name };
                        let body = Localized::new(
                            format!("{name}さんから +{amount}コイン（{}）", description.ja),
                            format!("+{amount} coins from {name} ({})", description.en),
                        );
                        (body, format!("wallet.received:{}:{from}", entry.reason))
                    }
                    None => (
                        Localized::new(
                            format!("+{amount}コイン（{}）", description.ja),
                            format!("+{amount} coins ({})", description.en),
                        ),
                        format!("wallet.received:{}", entry.reason),
                    ),
                };
                // One event, one push: a transfer is another domain's (a gift, a sale), which tells the
                // recipient's devices of it and knows when not to. This is the inbox's line about the money.
                let notice = NotificationRequest::new(
                    user_id,
                    "wallet.received",
                    title,
                    body,
                    tokuly_core::pages::WALLET_EARNINGS,
                )
                .collapse(collapse)
                .inbox_only();
                match from {
                    Some(from) => notice.actor(from),
                    None => notice,
                }
            }
            Received::Leftover { coins } => {
                let amount = format_coins(coins);
                NotificationRequest::new(
                    user_id,
                    "wallet.received",
                    description,
                    Localized::new(
                        format!("+{amount}コインがウォレットに戻ったよ。"),
                        format!("{amount} coins are back in your wallet."),
                    ),
                    tokuly_core::pages::WALLET,
                )
            }
            Received::Refund { coins } => {
                let amount = format_coins(coins);
                NotificationRequest::new(
                    user_id,
                    "wallet.received",
                    Localized::new("コインが返金されたよ", "Coins refunded"),
                    Localized::new(
                        format!("+{amount}コインがウォレットに戻ったよ。"),
                        format!("{amount} coins are back in your wallet."),
                    ),
                    tokuly_core::pages::WALLET,
                )
            }
            Received::Adjustment { coins, earnings } => {
                let amount = format_coins(coins);
                let (ja_balance, en_balance, path) = if earnings {
                    ("売上", "earnings", tokuly_core::pages::WALLET_EARNINGS)
                } else {
                    ("ウォレット", "wallet", tokuly_core::pages::WALLET)
                };
                NotificationRequest::new(
                    user_id,
                    "wallet.received",
                    Localized::new("コインが届いたよ！", "Coins added!"),
                    Localized::new(
                        format!("運営から +{amount}コインが{ja_balance}に追加されたよ！"),
                        format!("Tokuly staff added {amount} coins to your {en_balance}."),
                    ),
                    path,
                )
            }
        };
        Ok(Some(notice.data(data)))
    }

    /// Requests a notification about an entry at most once per recipient,
    /// however often the triggering event is redelivered: the marker row and
    /// the notification commit together.
    async fn notify_once(&self, entry_id: Uuid, user_id: Uuid, notice: &NotificationRequest) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let first =
            sqlx::query("INSERT INTO wallet_entry_notices (entry_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING")
                .bind(entry_id)
                .bind(user_id)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                == 1;
        if first {
            outbound::notify(&mut *tx, notice).await?;
            tx.commit().await?;
        }
        Ok(())
    }

    async fn prune_notices(&self, days: i32) -> AppResult<u64> {
        let pruned =
            sqlx::query("DELETE FROM wallet_entry_notices WHERE created_at < now() - make_interval(days => $1)")
                .bind(days)
                .execute(&self.core.db)
                .await?;
        Ok(pruned.rows_affected())
    }
}

/// Coins that reached a user through someone else's action — the cases worth
/// a notification. Movements the user made themselves (purchases, the daily
/// bonus, their own payout requests) and money leaving are not.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Received {
    /// Another user sent coins; `net` is what arrived in earnings. The domain
    /// that moved them pushes, the wallet does not.
    Transfer { from: Option<Uuid>, net: i64 },
    /// A spend or transfer was reversed and the coins came back. No domain
    /// tells the payer of it: the wallet pushes.
    Refund { coins: i64 },
    /// What nobody took of a gift the payer made for whoever comes for it.
    Leftover { coins: i64 },
    /// Staff added coins (`earnings`: to the earnings balance).
    Adjustment { coins: i64, earnings: bool },
}

impl Received {
    fn of(entry: &EntryRow, user_id: Uuid) -> Option<Self> {
        match entry.kind.as_str() {
            "transfer" if entry.to_user_id == Some(user_id) && entry.earnings_delta > 0 => {
                // Named only where the transfer says who paid: a gift does, a sale does not.
                Some(Self::Transfer { from: entry.counterpart_id(user_id), net: entry.earnings_delta })
            }
            // Payout holds coming back raise earnings, not coins, and have
            // their own `wallet.payout` notification.
            // They took the gift back themselves (`ledger_tx::return_held`).
            "refund" if entry.held && entry.reason.ends_with(".withdrawn") => None,
            "refund" if entry.held && entry.coins_delta > 0 => Some(Self::Leftover { coins: entry.coins_delta }),
            "refund" if entry.coins_delta > 0 => Some(Self::Refund { coins: entry.coins_delta }),
            "adjustment" if entry.coins_delta > 0 => {
                Some(Self::Adjustment { coins: entry.coins_delta, earnings: false })
            }
            "adjustment" if entry.earnings_delta > 0 => {
                Some(Self::Adjustment { coins: entry.earnings_delta, earnings: true })
            }
            _ => None,
        }
    }

    fn coins(self) -> i64 {
        match self {
            Self::Transfer { net, .. } => net,
            Self::Refund { coins } | Self::Leftover { coins } | Self::Adjustment { coins, .. } => coins,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn entry(
        kind: &str,
        reason: &str,
        from: Option<Uuid>,
        to: Option<Uuid>,
        coins_delta: i64,
        earnings_delta: i64,
    ) -> EntryRow {
        EntryRow {
            id: new_id(),
            kind: kind.into(),
            reason: reason.into(),
            from_user_id: from,
            to_user_id: to,
            amount: coins_delta.abs().max(earnings_delta.abs()).max(1),
            fee: 0,
            refunded: false,
            refund_of: None,
            held: false,
            memo: serde_json::json!({}),
            hidden_user_id: None,
            created_at: now(),
            coins_delta,
            earnings_delta,
            revision: 1,
            position: 1,
        }
    }

    #[test]
    fn only_the_recipient_of_a_transfer_is_told() {
        let (payer, recipient) = (new_id(), new_id());
        let received = entry("transfer", "live.gift", Some(payer), Some(recipient), 0, 210);
        assert_eq!(Received::of(&received, recipient), Some(Received::Transfer { from: Some(payer), net: 210 }));
        let sent = entry("transfer", "live.gift", Some(payer), Some(recipient), -300, 0);
        assert_eq!(Received::of(&sent, payer), None);
    }

    #[test]
    fn refunds_and_staff_credits_are_announced() {
        let user = new_id();
        assert_eq!(
            Received::of(&entry("refund", "live.gift.returned", None, Some(user), 300, 0), user),
            Some(Received::Refund { coins: 300 })
        );
        assert_eq!(
            Received::of(&entry("adjustment", "adjustment", None, Some(user), 50, 0), user),
            Some(Received::Adjustment { coins: 50, earnings: false })
        );
        assert_eq!(
            Received::of(&entry("adjustment", "adjustment", None, Some(user), 0, 70), user),
            Some(Received::Adjustment { coins: 70, earnings: true })
        );
    }

    #[test]
    fn own_actions_and_losses_stay_quiet() {
        let user = new_id();
        let quiet = [
            entry("grant", "purchase", None, Some(user), 500, 0),
            entry("grant", "daily_bonus", None, Some(user), 10, 0),
            entry("spend", "stamp.pack", Some(user), None, -120, 0),
            entry("payout", "payout", Some(user), None, 0, -1000),
            entry("refund", "payout.rejected", None, Some(user), 0, 1000),
            entry("refund", "live.gift.returned", Some(user), None, 0, -210),
            entry("adjustment", "adjustment", Some(user), None, -50, 0),
        ];
        for e in quiet {
            assert_eq!(Received::of(&e, user), None, "{} / {}", e.kind, e.reason);
        }
    }
}
