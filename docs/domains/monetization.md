# monetization — インプレッション収益

Crate `tokuly-monetization`, migration `2700_monetization.sql`, no RPC API.
Depends on `identity` and `wallet` only; it learns about content exclusively
through view events.

Verified creators earn wallet `earnings` for eligible impressions on notes,
shorts, videos and live streams. RPM settings are coins per 1000 impressions
(`TOKULY_MONETIZATION_RPM_*`), not console-editable.

## Behaviour

- Producing domains emit a view event only when a signed-in viewer who is not
  the content owner has a view counted: `notes.note.viewed`,
  `shorts.short.viewed`, `video.video.viewed` and `live.stream.viewed`.
  Anonymous views and self-views have no event.
- The durable consumer `monetization` admits an event when the viewer still
  exists, is neither banned nor deleted, was old enough at the view
  (`min_viewer_account_age_hours`, default 24) and has caused fewer than
  `max_viewer_impressions_per_day` monetizable impressions in the rolling
  previous 24 hours (default 500). Self-view events are defensively rejected
  too. Invalid events are acknowledged rather than retried.
- Ingestion is idempotent on the producing event's outbox ID
  (`monetization_impressions.event_id`). The cap check and insert run under a
  per-viewer advisory transaction lock, so concurrent events cannot pass the
  cap together.
- Settlement runs every `settle_interval_seconds` (default 3600) and can be
  driven in tests with `Monetization::settle_pending`. It groups unlinked
  impressions by creator and content type in batches of at most 1000.
- Creator verification is evaluated at settlement time. Impressions settled
  while the creator is unverified are closed without payout and do not become
  payable if the creator is verified later.
- RPM fractions are exact. The carry row stores milli-coins:
  `scaled = impressions * rpm_coins + carry_before`,
  `coins = scaled / 1000`, `carry_after = scaled % 1000`. Carry is per creator
  and content type.
- A grant uses `tokuly_wallet::ledger::grant_earnings` with reason
  `impressions:<content_type>` and key
  `impressions:<content_type>:<creator_id>:<bucket>`. The bucket is the first
  impression ID of the claimed batch, so the key is deterministic before the
  settlement row exists and several batches in one round cannot collide.

### Crash safety

Settlement is two-phase. The claim transaction selects the batch, writes a
`monetization_settlements` intent, links its impressions and updates the carry
atomically. The wallet grant is then attempted, after which the same batch is
marked settled. If the process stops between those phases, the incomplete
intent is recovered first: the same wallet idempotency key is retried (the
ledger answers a replay without moving coins again) and finalization completes.
Thus a crash can neither lose a granted payout nor grant it twice.

### Account deletion

On `identity.user.deleted` viewer and creator IDs in monetization's accounting
rows are anonymized. Unsettled impressions of the deleted creator are closed
without payout, incomplete settlement intents are closed, and the carry row is
removed. Settled rows remain as accounting evidence.

## For other domains

Content domains own view counting and deduplication. They only emit their
view event after deciding that the view counts; monetization does not use
ClickHouse analytics as a source of truth for money and does not read content
tables.

## Events

Consumed: the four view events above and `identity.user.deleted`.
Emitted: none of its own. Wallet emits `wallet.balance.changed` for a grant.
