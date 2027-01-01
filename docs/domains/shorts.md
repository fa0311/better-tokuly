# shorts — ショート

Crate `tokuly-shorts`, migrations `1000_shorts.sql` to `1006_shorts_withdrawn_uploads.sql`, API `tokuly.shorts.v1`
(`ShortService`, `ShortFeedService`, `ShortDiscoveryService`,
`ShortAnalyticsService`; no realtime event). Depends on `identity`, `social`,
`media` and `video`. No ClickHouse table of its own.

Vertical videos on the channels of [video](video.md).

## Behaviour

- A short is created from an upload or from a clip of a live archive, with a
  caption (hashtags and mentions), a cover frame or image, a visibility,
  comments on or off and an optional sound attribution. It is published when
  its upload is processed, or fails with the media error, `SHORT_TOO_LONG` or
  `SHORT_NOT_VERTICAL`.
- Feeds are for-you (ranked), following and friends, cursor-based with
  seen-tracking so items do not repeat, plus "not interested". Likes, saves,
  shares and view/loop/watch-through signals feed ranking, hashtag pages,
  sound pages and the creator's profile grid. Creator analytics exist.
- Shorts take the audiences of videos ([video](video.md#audiences)); `CIRCLE`
  reads as `FOLLOWERS` to everyone but the owner. A short is **listed** when
  it is published, public, not suspended and its owner not locked. Only
  listed shorts are on hashtag and sound pages, remix lists, among for-you
  candidates and in search, and only they count (`use_count`, `remix_count`).
  A lock applies at the next read. The channel of a locked owner looks like
  one without shorts to everyone but the owner's followers and friends.
  Mentioned accounts are told only while they are in the short's audience.
- A clip cut from someone else's stream or video is offered as a short source
  only while everyone may watch that source, so a friends-only clip cannot
  leave its audience; the owner of the source channel is not held to that.
- A short posted from a clip (it plays the clip's media, also when the owner of the channel cut it from their own
  channel: media the server made is never someone's own upload) follows the clip at every read, beside
  its own mark [for adults only](../develop/backend/cross-domain.md#content-for-adults-only): while the clip
  or what it was cut from is marked, a guest or an account under 18 does not get the short (left out of every feed,
  grid and list and as a remix's original, `ADULTS_ONLY` by link), and its owner, if one of them, keeps it without
  `playback` and `studio.asset_id`. The short also reaches no further than the clip's source
  does today: not whoever the source was made private or narrowed for since, not who is in a block with its owner, and
  while that owner is locked only whoever is tied to them; whoever cut the clip keeps it. What
  the channel's owner posts from a clip of their own channel has the audience they chose, and follows only whether they
  are locked.
  A short withheld for either reason is gone everywhere, whoever shares it: its page and lists, the card of a link in a
  chat, its comments and likes, search, entries in feeds, on profiles and on the map, the origin of its sound,
  notifications and pushes, the liked shorts of an export. Only reporting
  stays, for whoever was told of a mention in it, and under a mark for adults for whoever had the short in front of
  them before (watched, served by the for-you feed, liked or saved); a report by anyone else finds no short. Nothing is
  stored on the short, so taking the clip's mark off brings it back. `hydrate::withheld_by_clip` is the one rule, asked by
  `hydrate::shorts`, `shorts::can_watch_now`, `sounds`, and by whoever keeps a copy of a short through
  `SubjectResolver::withheld_by_source` ([cross-domain](../develop/backend/cross-domain.md#content-made-from-other-content)).
  An upload that only names a clip as its `source` is its owner's own footage and follows nothing.
- A short posted from a clip goes with the clip (`live.clip.deleted`: deleted by its creator or by the owner of the
  channel it was cut from, or with its video, stream, channel or account): once the clip is gone nothing can say
  who may watch that footage. As when the owner deletes, a short that was reported or told someone of a mention is
  withdrawn instead. After a takedown of the clip, or of the video, stream or channel it was cut from, it is deleted
  all the same, with the reason `asset_deleted` (so its views not yet settled do not pay): the media goes whatever
  holds it. The clip's media is removed once nothing holds it. The owner of the short is told
  (`shorts.source_deleted`) unless they deleted the clip, or its video, stream or channel, themselves, and the web and the app say so before a clip or
  a video is deleted. Between the clip's deletion and the event, and for a short whose clip went before this rule,
  the short is withheld from everyone and its owner keeps it without `playback` (a clip that is gone withholds).
- **Deleting.** `DeleteShort` removes the row, counts, search document, saves,
  statistics and the upload (unless something else holds it; a clip's media
  stays while the clip does). A short that has been reported, or that notified someone of
  a mention, is *withdrawn* instead (`SHORT_STATUS_WITHDRAWN`): gone for
  everyone including its owner, `shorts.short.deleted` emitted, but row and
  media kept so moderators (never for their own shorts, and [on record](admin.md#behaviour)) can still read it and
  the notified accounts can still report it. Its video and cover leave their public
  addresses ([withdrawn](media.md#withdrawn-assets)): moderators watch them in the case, not on the short's page. It is deleted for good a
  retention period after the withdrawal, or at once by a takedown.

### For-you ranking

- **Score** per short is written by a worker from hourly buckets of views,
  loops, likes, comments, shares and saves with a half-life, the average
  watch-through (pulled towards the middle while samples are few) and the
  short's age. A short nobody has seen scores lowest, not zero.
- **Signals count once** per account and short in a period (a view and a watch
  sample per viewer and a few hours; a like, comment, save and share per
  account and week). The owner's own actions never count (watching their own short only
  marks it seen in their feed), and a claimed
  signal is given back if its write fails.
- **Only accounts that have been around carry weight.** Visitors (counted
  per IPv4 address or IPv6 /64) and young accounts add to the shown view count
  and to nothing else: no hourly statistics, watch sample or share count.
- An embed on another site (`/embed/shorts/<id>`) reports its stay as a visitor without an account, with the source
  `SHARE_LINK`: it adds to the shown view count and does not rank.
- **Candidates** for a viewer: newest public, best scored, newest from
  followed channels, newest from friends' channels (friends-only included) and
  best scored with a hashtag of shorts the viewer liked or saved recently.
  Never "not interested" ones, those of anyone in a block with
  them, suspended authors or seen shorts (unless nothing else is left: then
  items are ranked again and flagged `repeat`).
- **Personal rank** boosts friends' and followed channels and liked hashtags
  and damps channels and hashtags marked "not interested", then spreads so no
  channel appears twice within three places. It is deterministic.
- A ranked batch is stored per viewer; the cursor is its token and an
  offset, so pages do not shift while shorts arrive. Served shorts are left
  out of the next batch. Visitors share one batch without the personal
  factors. Lists ordered by a moving value (hashtag top, channel grid) page on
  a short-lived snapshot of the order.
- Trending hashtags are the summed `trending` of their public shorts, those
  carried by at least two channels. Each run leaves out who was locked or
  suspended a moment ago; the order is one for everybody.
- The counts of a hashtag (shorts, views) are the viewer's: without marked
  shorts they may not see, those of who is in a block with them and those of
  who was locked or suspended a moment ago. How many
  are marked, and their views, are stored with the hashtag. Views move as they
  are counted, and leave or come with the short: a hashtag whose last short
  went starts from nothing.

## For other domains

```rust
tokuly_shorts::shorts::find(core, &Ref) -> AppResult<Option<ShortRow>>      // UUID or short ID, any state
tokuly_shorts::shorts::find_ref(core, "uuid | short id") -> AppResult<Option<ShortRow>>
tokuly_shorts::access::can_watch(&Viewer, &short.facts()) -> bool          // Viewer is tokuly_video::access::Viewer
Shorts::set_clip_directory(Arc<dyn ClipDirectory>)
```

`ClipDirectory::clip_of(user_id, clip_id)` answers with the clip's media when
the caller cut it and it is ready; the server bridges it to the live domain
(`ClipsForShorts` in `crates/server/src/bridges.rs`, using
`tokuly_live::clips::source_of`). Without a directory (tests, tools) "create a
short from a clip" accepts only media the caller owns.
`ClipDirectory::withheld(viewer, [(clip, media)])` answers with the media the viewer may not play today
(`tokuly_live::clips::withheld_media`: the clip or its source is for adults only and they are none, or the clip is gone).
`ClipDirectory::closed_to(&viewer, [clip])` answers with the clips whose source does not reach the viewer today: its
audience, its owner locked, a block (`tokuly_live::clips::closed_to`). `ClipDirectory::reach_in(tx, clip)` answers both the other way round, for telling people
(`tokuly_live::clips::reach_in`), in the transaction that tells them, which holds the owner of the clip's source from then on
(after the short's own owner and before any row, `Shorts::hold`): a mention and the announcement to subscribers go only to whom the clip reaches (adults
when it or its source is for adults only), and while that is not everyone the short's activity entry is the owner's alone.
The account of the source's owner and its copy on the source both have to let a reader in; whom only the copy still keeps
out (the owner was unlocked a moment ago) is told when the short is next written, not when the source opens.

## Events

Payload `tokuly_shorts::events::ShortEvent` (`id`, `short_id`, `channel_id`,
`owner_id`, `visibility`, `first_publication`, `reason`), written in the
transaction of the change.

Emitted:

- `shorts.short.published` — a short went live or first reached an audience;
  `first_publication` is true exactly once per short.
- `shorts.short.visibility_changed` — a published short got another audience,
  or its owner locked or unlocked their account. Same `visibility` and
  `visible_to` rules, bound and warning as in
  [`video.video.visibility_changed`](video.md#events): **never forward to
  outside parties.**
- `shorts.short.viewed` — a signed-in non-owner viewer claimed the view marker.
  Only while impression earnings are on (`core.view_events`) and for a verified
  owner; anonymous and owner views have no event.
- `shorts.short.deleted` — a short is gone for everyone; `reason` is `owner`,
  `channel_deleted` (by the channel's owner), `account_deleted`, `moderation`
  (the short or its channel was taken down), `asset_deleted` or
  `source_deleted` (with the clip it was posted from).
  Emitted once, also for a short that is only withdrawn.
- `subject.deleted` — a short's row was deleted. A withdrawn short is
  announced only when the retention purge removes it.

Consumed (durable consumer `shorts`; delivery is at least once and ordered
[per key](../develop/backend/cross-domain.md#keys-and-order), so every handler
gives the same result for a duplicate or late event, or one about a row that is
gone):

- `media.asset.playable` / `.ready` / `.failed` — the draft playing the asset is published
  (length and poster copied in; what it plays is [asked for](media.md#pictures-are-copied-videos-are-asked-for)) or fails; a short waiting for it as its
  cover frame shows it or falls back to the poster; the owner is notified of
  a failure.
- `media.asset.deleted` — the short playing it is deleted; a cover falls back
  to the poster.
- `identity.user.deleted` — the user's shorts, copied likes and
  follows, "not interested" marks, seen list and mentions of them go.
- `identity.user.banned` / `.unbanned` — reads the ban state (the event is
  only a hint) and suspends or restores the account's shorts in counts and
  search.
- `social.user.blocked` — the two lose each other's shorts from their liked
  lists; reads hide them, and the saved ones, at once without the event.
- `engagement.bookmark.changed` — a save counts for ranking, once per account; what is
  saved is kept by [engagement](engagement.md#what-is-saved).
- `social.follow.settings_changed` — re-reads whether the account is locked
  and applies it short by short: the copy, `listed`, counts, hashtag pages,
  search, and one `visibility_changed` per published open short.
- `admin.content.removed` — `SUBJECT_TYPE_SHORT`: deleted for good, withdrawn
  or not; its own upload is withheld, and deleted once the takedown is final.
- `admin.content.restored` — the short is back as it was, with its views and likes; one withdrawn before stays so.
- `video.channel.deleted` — the channel's shorts are deleted; with `taken_down`
  (a moderator removed the channel) as `moderation`, their uploads by force.
- `video.channel.subscribed` / `.unsubscribed` — sets the follow copy to what
  `channels::is_subscribed` says now; a subscription soon after watching one of
  the channel's shorts credits that short.
- `engagement.reaction.changed` — keeps likes (the change committed
  last wins); a new like counts towards ranking once per account and week.
- `engagement.comment.published` — counts towards ranking once per commenter
  and week, never the owner.
- `live.clip.deleted` — the short that plays the clip's media goes with it (a reported or mention-telling one is
  withdrawn, unless the clip was taken down); the owner is told unless they are the event's actor.
- `engagement.report.created` — marks the short reported: the owner can no
  longer delete it out of moderators' reach.
- `search.reindex.requested` — kind `short` or `hashtag` queues `shorts.reindex`.
- `shorts.short.published` (own) — with `first_publication` queues
  `shorts.announce`: several pages of subscribers per job; the cursor on the short
  moves in the transaction that tells a page, and the last one queues the next job.

## Notifications

None has an actor (the channel speaks; a channel does not reveal its account).
Title is the channel name.

| Kind | Recipient | Channel |
|---|---|---|
| `shorts.published` | subscribers | level all: inbox + push; personalized: inbox, push if they liked or saved a short of the channel recently; none: nothing |
| `shorts.mention` | mentioned accounts | once per account and short, when it can first open it; never across a block |
| `shorts.processing_failed` | owner | `data.error` is the media reason, `SHORT_TOO_LONG` or `SHORT_NOT_VERTICAL` |
| `shorts.source_deleted` | owner | their short went with its clip, which someone else deleted; opens the inbox, has no subject |
| `shorts.milestone` | owner | at 1 000, 10 000 and 100 000 views |

- `shorts.published` goes to the subscribers inside the short's audience,
  once each (progress is stored), and at most a few shorts per channel and day.

Activity: `short.published`, audience friends of the owner (the owner alone
for close-friends and circle shorts), once per short when first published and
public or shared with an audience. With `on_map` it carries where the owner was
when they posted it, never where it was filmed; a short from the owner's clip
of their own live is where the live was, if it had a place
([`Where`](geo.md#where-things-happened)).

Search: `short` (listed shorts only) and `hashtag` (while a public short
carries it, with the count of what is not for adults only,
`use_count - adults_only_count`; rewritten by the ranking worker when a count
moved).

## Background work

- `shorts.announce` — subscriber notifications in batches. The transaction of a batch holds the short's owner and that of
  the clip it plays, and reads the short again, locked: it goes to whom the short reaches then, and to nobody once it is
  off the lists or its owner suspended. Whoever cannot open the short yet, because its owner was unlocked or came back a
  moment ago and the pass has not reached it, is not told, nor later; of a mention that pass tells them.
- `shorts.cover` (media role) — queued as the short goes out or its cover changes; cuts a cover frame from the original (through the media domain's ffmpeg).
- `shorts.reindex` — republishes search documents.
- `shorts.flush` (`TOKULY_SHORTS_FLUSH_INTERVAL_SECONDS`) — moves buffered
  playback counters to the short, its hashtags and its hourly statistics; fires view milestones.
- `shorts.ranking` (`TOKULY_SHORTS_RANKING_INTERVAL_SECONDS`, at least 5) —
  scores shorts, trending hashtags and hashtag search documents.
- `shorts.catch_up` (every five minutes) — missed processing results.
- `shorts.owner_locks` (hourly) — finds accounts whose shorts say something else of
  their lock or suspension than the account (a missed event) and applies it. One
  account's failure keeps no other from its turn; the job fails at its end.
- `shorts.housekeeping` (hourly) — prunes old marks and taken-back likes and
  purges withdrawn shorts.

## Registrations

- Subject `SUBJECT_TYPE_SHORT` (UUID or short ID), resolved when the viewer may
  watch the short. `interactions_enabled` = comments on and published:
  engagement has one switch, so a short with comments off takes no new likes
  either. Like, comment and save counts follow `counter_changed`; engagement's
  share counter is ignored (shares are this domain's).
- Media holder `shorts:short:<id>`: the video, an image cover and a frame
  cover (a thumbnail asset this domain cuts and creates through
  `tokuly_media::create_asset_from_file`).
- Analytics events (subject `("short", id)`, owner = channel owner):
  `short.watch`, `short.view`, `short.like`, `short.comment`, `short.save`,
  `short.share`, `short.follow`, `short.not_interested` (not shown to
  creators). Creator analytics cut days in the owner's time zone; watch
  behaviour is reported only as sums over one short and one finished day with
  enough distinct accounts, so two reports never differ by one person's
  viewing, and no live figures of this kind exist.
- Exporter `shorts`: own shorts (withdrawn included), liked shorts
  the user may still open, "not interested" marks, followed channels.
- Counts (`use_count`, `short_count`, `remix_count`) are adjusted per viewer for
  blocks, for what is for adults only and for who was locked or suspended a
  moment ago, so a number matches the list behind it. Both ask for the viewer: a
  just locked account's shorts stay in them for itself, its followers and its
  friends until its lock is applied to the rows; from then on they are in no
  hashtag, sound or remix list and in none of their numbers, for anybody.
  How many are marked is stored beside each; only the shorts of those accounts
  and the viewer's own are read on a request (`counts`), never every short that
  uses a sound. A sound nobody's short is left for is not suggested.

## Settings

`TOKULY_SHORTS_*`: duration and aspect limits, view thresholds, ranking
cadence and half-life, feed batch size, announcement caps, retention of
withdrawn shorts and the account age from which activity counts. Defaults are in `tokuly.example.toml`; limits on captions, hashtags and
mentions are in `tokuly_shorts::validate`, rate limits in the handlers.
