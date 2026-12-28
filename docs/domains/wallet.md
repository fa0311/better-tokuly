# wallet — コイン

Crate `tokuly-wallet`, migrations `1400_wallet.sql`,
`1401_wallet_spending_limits.sql`, `1402_wallet_voided_checkouts.sql`, `1409_wallet_gift_holds.sql`, API
`tokuly.wallet.v1` (`WalletService`, `EarningsService`, `WalletAdminService`,
realtime `WalletEvent`). Depends on `identity`.

Virtual currency for gifts, paid stamp packs and payments to an application's owner ([dev](dev.md#payments)). No real payment processor is
bundled: purchases go through a pluggable provider interface with a built-in
`development` provider that grants coins.

## Behaviour

- **Double-entry ledger.** Every movement is one row in `wallet_entries` plus
  postings in `wallet_postings` that sum to zero; balances never go negative;
  every movement is idempotent on a caller-supplied key.
- Each user has spendable coins and creator earnings (received gifts, stamp
  sales, impression rewards), kept apart. Earnings can be paid out: a payout request holds the
  coins, staff approve, reject or mark it paid, and a rejection or
  cancellation refunds them.
- **A bot has no account.** Anyone can make more bots, so a bot that earned
  or spent coins would mint or launder them: every movement to or from a bot
  (a sale, a gift, a reward, an adjustment) is refused when its account is
  locked, `NOT_FOR_BOTS` (`ledger::NOT_FOR_BOTS`), before anything moves.
  Domains that pay on their own (quest, ask rounds, monetization) settle it as
  nothing owed, and the refusal of an erased account too (`ledger::has_no_wallet`).
- Entry kinds: `grant` (purchases, daily bonus, other domains), `spend`,
  `transfer` (coins to earnings, plus the platform fee), `gift_hold` ([held gifts](#held-gifts)), `refund`, `payout`,
  `payout_settlement`, `adjustment` (staff) and `closure` (account deletion).
- Also: balance, ledger history, coin packages on sale, purchase through the
  provider flow, the daily login bonus (a streak ladder), the spending limit,
  an earnings summary and payout requests.

### The price shown is the price charged

Nothing is charged or paid at a price other than the one the person was shown. Whatever takes coins or money names it
(`expected_price`); when it is another by then, the answer is `PRICE_CHANGED` with the new price in its message, nothing
moves, and the open confirmation shows the new price and waits for another tap.

- `StartPurchase` names the price, its currency and the coins with the bonus. They are compared with the package as it is
  read, and held, in the transaction that writes the purchase; the order the provider charges is made from that purchase.
- `RequestPayout` names the money for the coins and its currency, compared with the rate the request is written with.
- An idempotency key belongs to the price it was used with: the same request again is the same purchase or payout, at the
  price agreed then, and with another price `IDEMPOTENCY_KEY_REUSED`.
- A price another domain sets is that domain's to compare, before it has the wallet move the coins: a stamp pack, a hint
  about a flame, a streak's return. A gift names its coins itself, and an application's payment is fixed when it is
  asked for, before the person sees it.
- A client keeps the price a confirmation opened with, whatever its lists say since, until the server refuses it.

### Spending limit

Under 18 (on the day of the charge, `tokuly_identity::age::is_minor`) an
account spends at most a monthly amount in Japan time. Anyone may choose a
lower limit of their own (a minor's cannot clear the ceiling); it stays when
they turn 18, and the lower one is in force. Spending is the price of coin
purchases paid that month or still waiting for payment, plus the `transfer`
entries paid that month and not refunded, plus the [held gifts](#held-gifts) made that month,
without what came back of them; one coin counts as ¥1. A purchase
that failed, was cancelled or expired counts while it may be paid all the same:
until its provider voided its checkout, or said that there is none. No unpaid
purchase counts for longer than its lifetime and a day, whatever its provider
leaves unsaid; one that turns out to be paid later counts in the month that is
found out. Grants, spends and
everything received are not spending. `StartPurchase` and every transfer check
the limit under the payer's account row lock; a purchase is checked when it
starts, never when it completes, so money that was taken always becomes coins.

The ceiling under 18 is no statute's: a purchase a minor makes without a guardian's consent can be cancelled
([Civil Code](https://laws.e-gov.go.jp/law/129AC0000000089), article 5), and the industry's guideline asks services
to bound what minors buy ([CESA](https://cesa.or.jp/uploads/guideline/guideline20220401.pdf), section 4).

### Held gifts

A gift for whoever comes for it (one in a [drop](geo.md#a-gift-in-a-drop)) is paid when it is made and given later.
`ledger_tx::hold_gift` moves its coins from the giver's to `system:gift_hold`; `give_held` pays a part of them to somebody as a
`transfer` from the giver, less the part of the platform's fee the caller says is in it; `return_held` gives what is left back to the giver's coins, as a `refund`, or to
`system:forfeited` when their account was erased. The entries name the hold they are paid from (`hold_id`), and what is
left is counted from them while the hold is locked: no caller can give more than was held (`GIFT_HOLD_EMPTY`), nor
return anything twice. The limit counts the hold, whole, in the month it was made, never the giving of it, and no
more what came back. In the API a hold is an `ENTRY_KIND_TRANSFER` without a counterpart; who took some of it is
for the domain to tell, and is not in the giver's history.

### Payouts and age

Everyone earns, at every age. A payout is asked for from `payout_min_age` on (`TOKULY_WALLET_PAYOUT_MIN_AGE`, 18
unless the operator sets another, never under the minimum age), by the age on that day (`Wallet::old_enough_for_payouts`; no
birthdate counts as under): before that `RequestPayout` answers `PAYOUT_UNDER_AGE` and moves nothing,
`GetEarningsSummary` says so (`payout_age_restricted`) with the age (`PayoutTerms.min_age`), which the screens show, and
the earnings stay until the birthday. The rule is about opening a request: one that is open is reviewed, paid or
withdrawn whatever the age, and a retry of it is answered. Nobody changes their own birthdate across this age
([identity](identity.md#changing-a-birthdate)).

Reason: no law and no store's rule we found forbids a minor to receive gifts, but being paid out is an agreement a minor
needs a guardian's consent for (Civil Code, article 5; without it the agreement can be cancelled), and PayPal, one of the
ways to be paid, takes nobody under 18 ([its agreement for
Japan](https://www.paypalobjects.com/marketing/ua/pdf/JP/ja/ua-011325.pdf)). Payouts are sent by hand, with no provider
that takes a guardian's consent. Another law or provider may ask for another age, so it is a setting
([for operators](../operate/configuration.md#selling-coins-and-paying-out)).

### Account deletion

Bookkeeping stays, unlinked; personal data goes, in one transaction: open
payout requests are cancelled and their held coins forfeited, and so is what nobody took of the gifts they made; the user is
removed from every ledger entry (counterparts keep their side of a transfer,
without a name; where the user was the hidden party the transfer cannot
be refunded); purchases, payouts and adjustments lose their user, payout
destinations and notes are erased and unpaid purchases cancelled; the
remaining coins and earnings are forfeited with a `closure` entry and the
account row is deleted. Postings keep their account names, so the closed
account stays auditable by ID. Once identity has erased the account the
ledger refuses every new movement naming it with `ACCOUNT_CLOSED`, and a
refund to or from it with `REFUND_IMPOSSIBLE`, whether or not the consumer
has run; a retry of an earlier movement is still answered as a retry.

### Roles

`moderator`: payout queue, review and settlement, `GetUserWallet`,
`ListUserLedgerEntries`. `admin`: the same plus `AdjustBalance`,
`ListAdjustments` and coin packages. Staff cannot review their own payout
(`SELF_REVIEW`), admins cannot adjust their own balance (`SELF_ADJUSTMENT`),
and no money goes to a suspended account: its payout can be rejected but not
approved or paid (`ACCOUNT_SUSPENDED`).

## For other domains

`tokuly_wallet::ledger` (each call is its own transaction): `spend`,
`transfer` (payer to recipient earnings, with the platform fee), `refund`,
`grant`, `grant_earnings` (creator income issued directly to earnings, e.g.
impression rewards) and `balance`. `Wallet` adds `transfer_with_fee` and
`platform_fee_percent` (also a function of the crate, for who holds no `Wallet`): take the fee from these rather than hard-coding it. Every fee, whoever's percentage it is, is
`ledger_tx::fee_of`: rounded down to whole coins.
The wallet's own operations use `ledger_tx` on the caller's transaction, so a
purchase, payout or adjustment commits with its entry. Another domain does the
same (`ledger_tx::spend`, `ledger_tx::transfer`, `ledger_tx::refund` and
`refund_by_key`) when what is paid for is a row of its own that must change with
the coins, as a streak restore, a live gift or a hint about a flame; it locks its own rows first and
holds nothing slow while the account is locked. A transfer and a held gift need the payer's
`ledger_tx::spending_ceiling`, read before the transaction opens, and a
transaction that may queue at an account starts with `ledger_tx::bound`.

Rules for callers:

- **All or nothing.** A movement on the caller's transaction is a savepoint of its own: refused, or made before
  under its key, it leaves nothing, not even an empty account of who had none or was erased. The caller may go on and
  commit, without a savepoint around it.
- **Idempotency.** A key names one movement: its kind, payer, recipient and
  amount. Repeating the call returns the original entry (`applied: false`).
  Using the key for anything else fails with `IDEMPOTENCY_KEY_REUSED` and moves
  nothing. A retry of a movement refunded since fails with `ENTRY_REFUNDED`:
  the coins are back, treat it as not paid. Build keys from the ID of the thing
  paid for, prefixed with your own reason (`live.gift:<id>`) to stay clear of
  the wallet's own keys, and when a price can change between attempts retry
  with the first attempt's amount.
- **`reason`** is `<domain>.<thing>[.<detail>]`. History wording comes from the
  first segment (`live` is a live gift, `geo` one in a drop, `stamp` a stamp pack, `dev` a payment in an application; see
  `crates/wallet/src/describe.rs`); anything else gets a generic line, so new
  reasons need no wallet change.
- **A transfer is yours to push.** Notify the recipient in the transaction that records what was paid for; the
  wallet only adds [a line to their inbox](#notifications).
- **`memo`** is returned to clients as `LedgerEntry.memo_json` to **both**
  parties of a transfer: put IDs for deep links there, nothing private. A
  refund, and the return of a payout, carries the memo of the entry it reverses,
  so it says what was given back.
- **Every transfer says whom it hides** (`ledger::Hides`), and the wallet keeps
  to it everywhere. `Recipient`: the payer must not learn who is paid (a gift to
  a channel pays its owner, and a channel does not say who runs it), while the
  recipient sees who gave. `Payer`: the recipient must not learn who paid (a
  sale: who buys a pack is not its creator's to know), while the buyer sees
  whom they paid. The entry remembers the hidden party: the other one's
  history, balance push, `wallet.received` and data export carry no counterpart
  and `counterpart_hidden`, and so does a refund. Staff see both parties. A
  staff member who sold something finds that sale left out of the buyer's
  history, and looks into wallets otherwise as before. A staff
  member who is the payer reads their own wallet like any payer, and once they
  paid a hidden recipient every other wallet is refused to them
  (`HIDDEN_PARTY`), because refusing only the account they paid would name it;
  another staff member looks into wallets for them. Each look of staff into a
  wallet is in the audit log ([admin](admin.md#behaviour)). Say in `memo` what
  was paid.
- A transfer past the payer's monthly limit fails with
  `SPENDING_LIMIT_REACHED` and moves nothing. Pass it on unchanged: it is the
  payer's own limit and says nothing about the recipient. A spend is not
  limited.

Payment providers: implement `tokuly_wallet::PaymentProvider`
(`create_checkout`, `find_checkout`, `confirm`, `cancel_checkout`), register with
`Wallet::add_payment_provider` (the first is the default) and report verified webhook
results with `Wallet::settle_purchase(provider, reference, purchase_id, state)`.

- Every call has a time limit (`TOKULY_WALLET_PAYMENT_PROVIDER_TIMEOUT_SECONDS`), whatever the implementation does.
- An error and a call that ran out of time both mean **not known**, never failed: the money may have been taken. A
  provider that refuses answers `PaymentState::Failed`.
- A checkout charges exactly the order's `price_minor` in its `currency`, which the buyer agreed to in Tokuly: no fee or
  tax on top, no conversion.
- `create_checkout` sends the purchase ID as the provider's idempotency key: asked twice, it charges once.
- `find_checkout` only looks. It answers "none" only when that is sure, otherwise with an error (a search that lags
  behind).
- A purchase with no reference whose provider never said "none" is one the wallet **does not know about**, in every
  status but completed, however it got there (also by an earlier release). The provider is asked before a checkout may be
  opened again: by the buyer's next try, by `ConfirmPurchase` and by `wallet.checkouts`. "None" settles it.
- "None" is final for the job and for the spending limit, never for the buyer or the provider, which may have charged after
  it said so. `ConfirmPurchase` asks about every purchase of the buyer's that has no reference and is not completed,
  whatever its status and however long ago "none" was said. A payment found completes it and counts in the month it is
  found.
- A webhook names the purchase by the ID the wallet gave with the order. It finds a purchase that has no reference: the
  provider is asked (`confirm`), its answer counts and not the webhook's, and the reference is stored with a payment or a
  refusal. When neither the reference nor the purchase is known for this provider, or the purchase has another reference, it
  fails with `PURCHASE_NOT_FOUND`. Answer the provider with an error whenever `settle_purchase` fails, so that it sends
  the webhook again.

## Events

Emitted: `wallet.balance.changed` (`tokuly_wallet::events::BalanceChanged`:
user, coins and earnings right after the entry, entry ID, reason) — once per
user whose balance an entry changed, in the transaction of the entry, actor
that user. Not for `payout_settlement` and `closure` entries.

Consumed (durable consumer `wallet`, `Wallet::spawn_workers`):

- `wallet.balance.changed` — pushes `WalletEvent.balance_changed` to the user's
  devices; if the entry put coins in through someone else's action, requests a
  `wallet.received` notification, at most once per entry and recipient.
- `identity.user.deleted` — closes the wallet as above.

## Realtime

`WalletEvent`, always user-scoped: `balance_changed` (any entry changed the
balance; clients keep the `Balance` with the highest `revision` whatever path
it arrived by), `purchase_updated` (completed, failed, cancelled or expired)
and `payout_updated` (approved, rejected, paid or cancelled).

## Notifications

| Kind | Recipient | When |
|---|---|---|
| `wallet.received` | recipient of a transfer (actor: the sender, unless the transfer hides them) | coins arrived in earnings (gift, stamp sale); inbox only; collapsed per reason and named sender |
| `wallet.received` | payer | a spend or transfer was refunded; inbox + push |
| `wallet.received` | giver | what nobody took of a held gift came back; inbox + push. Not when they took it back themselves (a reason that ends in `.withdrawn`) |
| `wallet.received` | user | an admin adjustment added coins or earnings; inbox + push |
| `wallet.purchase` | buyer | a purchase completed; inbox only when the buyer's own request completed it, inbox + push when a webhook or the expiry check did |
| `wallet.payout` | requester | request approved, rejected (with the reason) or paid |

**One event, one push.** The domain that knows the event pushes, since it can say what happened and knows when
not to (a streamer at the dashboard); the wallet's line is the inbox entry about the money. So a transfer is
never pushed by the wallet: a gift is [live's](live.md#notifications) (`live.gift`), a sale
[stamp's](stamp.md#notifications) (`stamp.pack.sold`). A refund and an adjustment are told by nobody else, and
the wallet pushes them.

Purchases, the daily bonus, money leaving and the user's own payout requests
produce no `wallet.received`.

## Background work

`Wallet::spawn_workers` runs the consumer and two timers.

- `wallet.checkouts`, every minute — takes its turn with every purchase that waits for its provider:
  - one the wallet does not know about: look for its checkout and take it over, paid or not (the job never opens one).
    Purchases older than 90 days are left out, since a provider need not know them any more; a buyer's
    `ConfirmPurchase` still asks about them;
  - one past its expiry: ask one last time, then complete, fail or expire it. An unreachable provider is waited for for
    a day; after that the purchase is closed and still asked about;
  - a closed one whose checkout is not known to be void: ask whether it was paid after all, and void it if not.

  The one looked at longest ago comes first. Each provider has turns of its own, eight at a time, so one that hangs
  keeps no other waiting. A round begins nothing new after a minute; the next one starts with what was left. A purchase
  the provider said nothing about is left alone for two minutes, then four, up to an hour. A round in which a provider
  failed ends in an error, with one line for each provider: how many of its purchases, and the first one's ID.
- `wallet.housekeeping`, hourly — erase the encrypted destination of payout requests closed long ago;
  prune the notice markers.

## Registrations

- Analytics events `wallet.purchase` (value = coins granted) and
  `wallet.daily_bonus`.
- Exporter `wallet`.

## Settings

`TOKULY_WALLET_*`: the development provider switch (default on unless
`TOKULY_ENV=production`), platform fee percent, the daily bonus ladder, payout
minimum, age, currency and rate, purchase lifetime, the time limit of the payment provider and the minors' monthly limit
(only the purchase lifetime is console-editable). Defaults are in `tokuly.example.toml`.
