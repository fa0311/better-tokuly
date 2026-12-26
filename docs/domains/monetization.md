# monetization — インプレッション収益

Crate `tokuly-monetization`, migrations `2700_monetization.sql` and
`2701_monetization_takedowns.sql`, no RPC API.
Depends on `identity` and `wallet` only; it learns about content exclusively
through view events and takedown events (read as JSON, no crate dependency).

Verified creators earn wallet `earnings` for eligible impressions on notes,
shorts, videos and live streams. RPM settings are coins per 1000 impressions
(`TOKULY_MONETIZATION_RPM_*`), not console-editable.

**Off by default.** Nothing happens until an operator sets
`[monetization] enabled = true` (`TOKULY_MONETIZATION_ENABLED`; restart).
While it is off the content domains write no view events
(`core.view_events` says nobody wants them), the consumer admits nothing and
settlement grants nothing; the RPM defaults are a proposal that only applies
once the program is on. Whether creators earn from impressions at all, and
at which rates, is the operator's decision.

## Behaviour

- Producing domains emit a view event only when the program is on, a
  signed-in viewer who is not the content owner has a view counted, and the
  owner is a verified, active account (`tokuly_identity::users::verified_among`):
  `notes.note.viewed`, `shorts.short.viewed`, `video.video.viewed` and
  `live.stream.viewed`. Anonymous views, self-views and views of unverified
  creators have no event, so no row is written per view for nobody. Live
  emits once per viewer and stream (a Valkey marker that outlives the
  longest stream), however often the viewer leaves and comes back; a failed
  emit is logged and never fails the heartbeat.
- The durable consumer `monetization` admits an event when the program is on,
  the creator is still verified and active (a view arriving after the
  creator's deletion leaves no row), and the viewer still exists, is a person
  (bot accounts are refused), is neither suspended nor deleted, was old
  enough at the view (`min_viewer_account_age_hours`, default 24), has caused
  fewer than `max_viewer_impressions_per_day` monetizable impressions in the
  rolling previous 24 hours (default 500) and fewer than
  `max_viewer_creator_impressions_per_day` for this creator (default 20).
  Self-view events are defensively rejected too. Invalid events are
  acknowledged rather than retried.
- Ingestion is idempotent on the producing event's outbox ID
  (`monetization_impressions.event_id`). The cap check and insert run under a
  per-viewer advisory transaction lock, so concurrent events cannot pass the
  caps together.
- Settlement (timer `monetization.settle`) runs every `settle_interval_seconds` (default 3600) and can be
  driven in tests with `Monetization::settle_pending`. It takes the oldest
  pending impression (on its own index, `SKIP LOCKED`) and claims up to 1000
  unlinked impressions of its creator and content type, so a round never
  scans the whole pending set and does not stop while another worker holds
  one pair. While the program is off it claims nothing.
- A settlement that fails is passed over for the round and tried again in the next, and the others are paid. The
  failure is logged with the settlement's ID, and the round fails: it counts in `tokuly.jobs.runs`, and one that fails
  to its last try is a [dead letter](../develop/backend/cross-domain.md#dead-letters) of `monetization.settle` in the
  console. Nothing else shows a settlement to staff or to the creator, who sees the coins when they arrive. Who is
  paid first changes no amount: the carry moves at the claim.
- Impression rows are not a viewing history: each round (on or off) deletes
  settled rows older than the caps' 24-hour window. The settlement rows keep
  the totals of every batch.
- Who is paid is asked again at settlement, by the function admission asks
  (`verified_among`: verified, a person, neither suspended nor deleted).
  Impressions that come up for settlement while the creator is not, a
  suspension included, are closed without payout and do not become payable
  when the creator is verified again or the suspension is lifted. That holds
  for a suspension imposed by mistake too: lifting it gives nothing back, and
  no tool pays the impressions of that time later. A suspension lifted before
  the round comes costs nothing that was admitted before it. A batch claimed
  before the suspension is still granted. The carry
  row is kept: fractions of a coin earned before wait for the next batch that
  pays.
- RPM fractions are exact. The carry row stores milli-coins:
  `scaled = impressions * rpm_coins + carry_before`,
  `coins = scaled / 1000`, `carry_after = scaled % 1000`. Carry is per creator
  and content type.
- A grant uses `tokuly_wallet::ledger::grant_earnings` with reason
  `monetization.impressions.<content_type>` and key
  `monetization.impressions.<content_type>:<creator_id>:<bucket>`. The bucket is the first
  impression ID of the claimed batch, so the key is deterministic before the
  settlement row exists and several batches in one round cannot collide.

### Crash safety

Settlement is two-phase. The claim transaction selects the batch, writes a
`monetization_settlements` intent, links its impressions and updates the carry
atomically. The wallet grant is then attempted, after which the same batch is
marked settled. If the process stops between those phases, or the grant fails, the
next round takes the incomplete intents before it claims anything: the same
wallet idempotency key is retried (the ledger answers a replay without moving
coins again) and finalization completes.
Thus a crash can neither lose a granted payout nor grant it twice.

### Takedowns

Views of content that is taken down before settlement do not pay:

- A takedown is a moderator's removal (`admin.content.removed` with subject
  type note, video, short or live stream), an upload deleted by force
  (`notes.note.deleted` with reason `media_deleted`, `shorts.short.deleted`
  with `asset_deleted`), or a video, stream or short that went with a channel
  a moderator removed (`video.video.deleted` and `live.stream.deleted` with
  `taken_down`, `shorts.short.deleted` with `moderation`; the admin event
  names only the channel).
- It closes the content's pending impressions without payout (`settled_at`
  set, no settlement) and records the content in `monetization_takedowns`,
  so a view event of it that the consumer reads only afterwards is not
  admitted. A per-content advisory lock keeps an admission and a takedown of
  the same content from passing each other. Records are forgotten after 30
  days.
- A takedown that is reversed (`admin.content.restored`) within those 30 days opens the impressions it closed again;
  they are paid with the next settlement.
- A deletion by the creator (`author`, `owner`, `channel_deleted`, a
  video or stream deleted without `taken_down`) closes nothing: those views were real. Account
  deletion follows its own rule below.
- Nothing is clawed back: settled impressions, and impressions already
  claimed into a settlement intent, stay paid.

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

Consumed: the four view events above, `identity.user.deleted`,
`admin.content.removed`, `admin.content.restored`, `notes.note.deleted`, `shorts.short.deleted`,
`video.video.deleted` and `live.stream.deleted`.
Emitted: none of its own. Wallet emits `wallet.balance.changed` for a grant.
