# live — streaming

Crate `tokuly-live`, migrations `0900_live.sql` to `0913_live_overlay_addresses.sql`, API `tokuly.live.v1` (`LiveStreamService`, `LiveChatService`,
`LivePollService`, `LiveGiftService`, `ClipService`, `OverlayService`, `LiveAnalyticsService`; realtime `LiveEvent`).
Depends on `identity`, `social`, `media`, `stamp`, `wallet` and `video`. The media server is MediaMTX
(`infra/mediamtx/mediamtx.yml`, pinned in `compose.yaml`).

Live streams on a channel: ingest, playback with rewind, chat, gifts, polls, raids, clips, overlays and an archive that
becomes a video.

## Behaviour

- Streams: title, description, genre/game, thumbnail, audience (including friends-only), scheduled start with
  reminders, DVR, auto-archive to a video. Ingest over RTMP, SRT or WHIP through MediaMTX with a public path
  `live/<short_id>` and a secret stream key (rotatable, [one per access](#stream-keys)); playback over LL-HLS or WebRTC (WHEP). Lifecycle: upcoming →
  on air → ended → archived. HLS has lower qualities beside the encoder's own, for connections too slow for it
  ([below](#lower-qualities)). Viewer counts (concurrent, peak), likes, per-stream analytics for the streamer.
- Chat: guests read, members post; stamps, pinned message, slow mode, members-only, link policy, banned words,
  timeouts and bans, moderators, deletion, replay synced to archive playback. Polls, a viewer list for the streamer and
  moderators, and raids to another stream at the end.
- Clips: short ranges of a live archive or video. Overlay widgets (chat, alerts, goals) for OBS with style presets and
  custom CSS.
- Audiences follow videos' ([video.md](video.md)); CIRCLE is shown to everyone but the owner as FOLLOWERS. A locked
  owner's ([video.md](video.md#audiences)) open streams leave "live now",
  upcoming and search, need a playback token like FRIENDS streams and reach only followers and friends; both apply at
  the next read. Who may follow a stream's topic or keep a media session
  is re-checked when a follow ends, a circle loses members or is deleted, a friendship ends, a block is made, the
  audience narrows or the owner locks the account; the reconciler's regular pass (every tenth look) ends the media
  sessions and chat subscriptions a missed event left. A session opened without a token
  while the stream was open to everyone is nobody's and is cut whoever watches; the player of a follower or friend
  comes back with the token it is then given.
- Deleting: a chat message deleted by its author, a moderator or a ban leaves the chat but its row stays, so it can be
  reported. A deleted stream is gone for every RPC at once, with its recording, reminders and thumbnail; the row and
  its chat are kept for a retention period counted from the deletion, still resolving as subjects (interactions off),
  then erased by the sweep. Account erasure erases at once.
- Banned words are added and removed one at a time (`AddBannedWord`, `RemoveBannedWord`), under the lock of the channel's
  settings: two devices changing them at once both count. Moderators read them, the streamer changes them.
- A moderator finds the channels of others they moderate with `ListModeratedChannels`; the moderation page of the clients
  offers them there what is a moderator's: reading and lifting restrictions, and reading the banned words.
- Moderators act on messages and people (delete, pin, time out, ban, lift, end a poll) but answer to the
  streamer: they cannot delete the streamer's messages (`CANNOT_MODERATE_STREAMER`), cannot change chat-wide settings
  (`NOT_THE_STREAMER`) and cannot restrict the streamer or each other; a restriction is checked under the same lock as
  a message, so a message sent at the moment of a ban does not get through.
- Clips can be cut only from a source that is PUBLIC, NO_FEED or UNLISTED, with its owner not locked
  (`CLIP_SOURCE_NOT_PUBLIC`), because a clip is made to be passed on. The upload is owned by the owner of the channel
  it was cut from and held by `live:clip:<clip_id>`; its ID (`Clip.asset_id`) is given to the clip's creator once it is
  READY, for `CreateShort` (which checks through the clip), and empty for everyone else. A clip the owner cut from
  their own channel is the channel's: `Clip.creator` is empty for everyone else and search leaves the hit's owner out
  (`extra.channel_clip`). A source that becomes restricted, or whose owner is locked, hides the clip from everyone it
  does not reach, and with it what others posted from the clip (`clips::closed_to`). `clips::reach_in`
  says whom to tell of it: whoever both the owner's account as it is now and its copy on the source let in, which are
  the people who can open it at that moment.
- A stream and a clip can each be marked
  [for adults only](../develop/backend/cross-domain.md#content-for-adults-only). The recording of a marked
  stream is marked too, by staff when the stream was. A clip also goes by the mark of its source: a guest or an account
  under 18 does not get it, and its creator, if one of them, keeps it without `Clip.playback`; the source's owner always
  plays it. A short posted from the clip follows it (`clips::withheld_media`, [shorts](shorts.md#behaviour)). When a
  stream on air is marked, everybody else watching it is cut off.
- Overlay widget page `/overlay/<token>` is opened inside the streamer's OBS. Custom CSS may style it but must not make
  the browser fetch anything (`@import`, `url(…)`, `image-set(…)`, `@font-face`, `expression(…)`, backslash escapes,
  `</style` are refused with `OVERLAY_CSS_UNSAFE`). The page must send `Referrer-Policy: no-referrer`: its URL is the
  widget's secret.

### The media server

MediaMTX asks `POST /hooks/live/auth` (`authMethod: http`) before anyone publishes, reads or uses
its control API:

| `action` | Allowed when |
|---|---|
| `publish` | the path is a stream that is not over, deleted or suspended, and the credential (`token`, or `password` for SRT) is one of its [stream keys](#stream-keys), with nobody publishing under another; on `ladder/<short_id>/<height>p` the credential is the ID of the run that makes the stream's lower qualities now |
| `read` | the stream is on air and open to everyone (and its owner not locked); otherwise a valid playback token (`?t=` or bearer) of a viewer who may watch now. The run that makes the lower qualities may read its source. A lower quality is read by no one but this server |
| `api`, `metrics`, `pprof` | user `tokuly` with `TOKULY_MEDIAMTX_API_SECRET` (the worker) |

MediaMTX records everything an encoder sends, including the owner's preview, but nobody is ever given that:
[rewinding](#rewinding) serves no fragment from before `started_at`, a stream not on air has no DVR, and clips and the
archive are cut from `started_at`.

**Sound that comes before the picture.** MediaMTX waits until every track a WHIP sender offered has sent something (up to
`webrtcTrackGatherTimeout`), then lines the tracks up as if they had begun together. Sound that was sent first is then
behind the picture in the recording for good by as much as the picture was late; from five seconds on, the recorder also
begins anew and drops the picture (`received too late`) until it has caught up. After ten seconds the stream goes on
without a picture. Upstream: [bluenviron/mediamtx#6701](https://github.com/bluenviron/mediamtx/issues/6701), open with
1.23.0. So `publishOverWhip` (`packages/webrtc`, the one publisher of the web, the app and the Studio) sends the sound
once the first picture has gone out, at once where there is no picture, and after eight seconds without one, which it logs:
such a recording can still be out of step. Other WHIP senders (OBS and the like) do as they do; what an operator can do
is in [`hardware.md`](../operate/hardware.md#live-streams).

**The codec of the picture.** MediaMTX neither records VP8 nor makes HLS from it, so `publishOverWhip` offers H.264 first,
then VP9 and AV1, and VP8 last: a phone without an H.264 encoder is recorded too. Which of them the device can send is
asked of Media Capabilities (`encodingInfo`, type `webrtc`) where there is one: Firefox lists H.264 also without an
encoder for it, and then sends no picture. A Safari that does not play VP9 in HLS
has no picture of such a broadcast there.

**The size of the picture.** A browser that sends over WebRTC begins small and changes the size with the connection. HLS
names the size in the initialization segment, and MediaMTX serves segments of two sizes under one: WebKit cannot decode
past the change ("Media failed to decode"), so in Safari the stream's own quality stands still there until the player has
opened the stream again. The lower qualities are encoded anew in one size and are not touched. Asking the sender to keep
the size (`degradationPreference`, `maintain-resolution`) is no way out: Safari then sent keyframes up to 64 seconds
apart, and a segment ends only at one.

Who may call the hook: only MediaMTX, proving it with `TOKULY_LIVE_HOOK_SECRET` in the `Authorization` header (Basic
credentials from `authHTTPAddress`, or `Bearer`); `?secret=` is refused so the secret stays out of access logs. A wrong
secret is `403`; a peer that presents wrong secrets repeatedly gets `429` for the rest of the minute. The hook secret and
the control API secret are two different secrets (`LiveConfig::validate` refuses equal ones), so whoever learns the one
MediaMTX holds cannot read or kick paths with it.

What the edge must block: the hook answers on the API listener, and the Caddyfile forwards `/api/*` with the prefix
stripped, so the edge refuses `/api/hooks*` and `/hooks*` for every method (`infra/caddy/Caddyfile` answers `404`;
`tools/ci/smoke.sh` checks it from outside), and the stack never publishes the API listener's port or MediaMTX's
control API. Behind the edge every request shares the edge's address, so the per-address lockout is only the second
line. `tools/init-env.sh` generates both secrets. In development MediaMTX starts on request:
`TOKULY_DEV_MEDIAMTX=1 tools/dev/infra.sh up`, then `eval "$(tools/dev/infra.sh env)"` prints the `TOKULY_LIVE_*`
settings.

Playback tokens: stream keys are stored encrypted and hashed. A playback token opens one stream for a short time and
names the account it was made for; `GetStream` hands it out to whoever is signed in and may watch (and to the owner for
the preview), also where the stream is open to everyone: it says whose the media sessions are, for the viewer count.
Every `ReportWatching` answer carries fresh playback URLs. A token is only needed to open a media
session, so its short life interrupts nobody watching. Clients take new URLs from every `ReportWatching` answer, and call
`GetStream` before reconnecting a restricted stream (the viewer may have lost access).

A token is worth what its viewer may do right now: each time MediaMTX asks, the hook checks the token's viewer against
the stream again (`can_watch`; before air only the owner). A "yes" is cached briefly, per stream and viewer, and dropped
at once on `UpdateStream` visibility changes, `social.friend.removed` and `social.user.blocked`; a "no" is never
cached. Open sessions are cut on the media server: MediaMTX asks the hook once per media session, so the hook remembers
every session it lets in with its viewer, and `Live::enforce_access(&stream, cut_unknown)` kicks the sessions of viewers
who may no longer watch (after a change also sessions it cannot attribute; those reconnect through the hook). Only the
HLS path is proven against the real server (`tests/mediamtx.rs`); WebRTC, RTMP and SRT readers go through the same
code. Rewinding has no sessions: every request is checked by itself. A token cannot be bound to a device, so a passed-on token
works for someone else for its lifetime and is cut with its viewer.

Lifecycle comes from the control API, not from hooks: the reconciler compares MediaMTX's path list with stream state. A
path that came online marks the encoder connected (and puts an `auto_start` stream on air); a path that went away
starts the reconnect grace of a stream on air; a publisher on a path nobody may publish to is kicked. So is one that was
let in with a [stream key](#stream-keys) that ended since, at every look until it is gone: ending a key disconnects its
publisher, but MediaMTX may not answer at that moment, or the publisher may be just coming in. States are
compared, so a restart of MediaMTX or of the worker loses nothing; when MediaMTX is unreachable for minutes its
encoders are taken for gone.

Viewer count is the largest of: readers of the path (with those this server passes HLS on to, from the first file they
fetch), subscribers of `live:<id>`, and players reporting with `ReportWatching`. The streamer counts in none of them.
Viewers are people: in each of the three an account is one, on however many devices, sessions and gateways, in the number
shown and in the peak. Somebody not signed in counts by session, and a player that opens the stream again keeps its
place (`src/place.rs`): it makes a random secret for itself and sends it as `player=<secret>` with every session it
opens, so the one before stops counting at once. Only who knows the secret names that place; the server keeps, and
writes into the session's addresses, nothing but its keyed hash. Guests are whatever `client_id` a request names, so only a few
anonymous viewers per address count in one stream's audience, and directories ("live now", by game, by category) rank
by the signed-in viewers among the heartbeats (`ranked_viewer_count`), which costs a real account per viewer to move. An embed on
another site (`/embed/live/<id>`) reports as a guest from the press on play on, with a `client_id` made for that page;
a stream that ended shows its recording there when everyone may watch that, else that it is over.

### Rewinding

`src/dvr.rs` serves the recording of a stream on air as HLS, at `/live/dvr/<short_id>/index.m3u8` (`Playback.dvr_url`)
with `start` and `duration`. The web rewinds in it, and the clip editors of the web, the app and the Studio show from it
what will be cut. MediaMTX's own playback server is off: what it answers has no byte ranges, without which WebKit plays
no file.

- **What it is made of**: MediaMTX records fragmented MP4, one fragment a second. A segment of the playlist is a stretch
  of such a file as it is, so nothing is muxed. `mp4-atom` reads where the fragments are; what was read of a file is
  remembered, and a file that is still written is read on from there. A piece is about five seconds and has a key frame
  where the encoder sends them that often. Each file has an `EXT-X-MAP` of its own and begins after a discontinuity.
- **Where it begins**: at the key frame before `start`, with `EXT-X-START` for the exact moment. After a time without an
  encoder it begins with what came next. `EXT-X-PROGRAM-DATE-TIME` says when a piece was, which the web counts how far
  behind it is by. It ends with a whole fragment, up to a second after what was asked for.
- **Who may**: `start` lies after `started_at` (to the millisecond) and within the DVR window, and the viewer passes
  `may_read`, the check of the hook. The playlist's addresses carry a grant: a keyed hash of the stream, the viewer, where
  the playlist begins and when it runs out (its length and an hour). Every piece asks `may_read` again, so a viewer who may
  no longer watch stops with the next one. A piece must be made of whole fragments, none from before `started_at` or
  before the grant's beginning; anything else in the file is refused, whatever the address says. The first fragment of a
  broadcast is the first that began after `started_at`, so up to a second and the wait for a key frame are missing there.
- **Where it runs**: the `api` role reads `TOKULY_LIVE_RECORDINGS_DIR`, which it needs read-only.

### Lower qualities

A stream on air is offered in the qualities of `TOKULY_LIVE_LADDER` that are smaller than its own picture; nothing is
enlarged. `src/ladder.rs` makes them, `src/hls.rs` plays them.

- **Making**: a connected encoder queues the job `live.ladder`. It reads the stream over RTMP and publishes one path
  per quality to the same MediaMTX, picture only: the sound is the source's in every quality. Timestamps and key
  frames are the source's, so a player changes between qualities at any key frame. One run has a stream at a time
  (`live_streams.ladder_run`, renewed every ten seconds); the ID is also its credential at the hook. When the picture
  grows (a browser starts small), the qualities it now has room for are made by an ffmpeg of their own beside those that
  are there, which whoever watches them keeps. MediaMTX's API names the size of H.264 and H.265 alone; of VP9 and AV1,
  which a browser without an H.264 encoder sends, the run measures it from the picture (`Ffmpeg::live_size`) and notes
  it in Valkey for the playlist. Over RTMP MediaMTX hands these codecs only to a reader that names them, which the run
  does. The run ends with the encoder's connection. A stream beyond
  `TOKULY_LIVE_LADDER_STREAMS` per media worker waits in the queue and has its own quality alone until its turn.
- **Encoder**: the GPU one of the media domain while live streams have a session free, otherwise libx264
  (`Ffmpeg::encode_live`). Live streams never take the last share of sessions, which is an upload's.
- **Playing**: `Playback.hls_url` is `/live/hls/<short_id>/index.m3u8` on this server's API. It lists the source and
  the qualities that answer now, in one playlist, and passes their files on from MediaMTX. Within twenty seconds of the
  encoder's connection it waits up to eight for them. Every playlist opens a session whose name says for whom; `may_read`, the check of the
  hook, is asked again every five seconds of its use, so a viewer who may no longer watch is cut off here as on the
  media server. The files of MediaMTX are fetched with `hlsCDNSecret`, which must equal `TOKULY_LIVE_HOOK_SECRET`;
  when MediaMTX does not take it, players are sent to it for the source alone and the log says so.
- **One clock**: a player finds the same moment in another playlist by its dates (`EXT-X-PROGRAM-DATE-TIME`). MediaMTX
  dates each path by its own clock, seconds apart while an encoder lags, and a player then waits for a sound that is long
  there. So `src/hls_dates.rs` gives each segment of a lower quality the date the source has at its timestamp.
- **Off** (`TOKULY_LIVE_LADDER_STREAMS=0` or an empty ladder): `Playback.hls_url` is MediaMTX's own and
  `has_lower_qualities` is false.
- **Not touched by it**: the path of the stream itself. WebRTC, rewinding, clips and the archive have the quality the encoder
  sent; the archive gets its renditions as any video does.
- **The web player** chooses by the connection and by its own size, and has the choice in the menu of the gear. When the
  quality the viewer chose fails, the picture goes on in another and the player asks for the chosen one again,
  at longer and longer intervals up to half a minute. When the playlist or the pictures of the one its size asks for
  fail, the next larger one plays, and the smaller is asked for again after half a minute (`loadable-cap.ts`). A
  WebRTC viewer whose picture keeps standing still, or whose connection is not up within ten seconds, is moved to HLS; one who saves data or is on mobile data starts
  there. Nobody waits those ten seconds for a picture: HLS starts beside WebRTC when the connection is not up after
  1.2 seconds, or is up and brings no picture for 2.5
  (`packages/webrtc/src/ways.ts`, the one rule of the web, the app and the Studio's monitor), the first picture of either is shown, and
  WebRTC's takes its place when it comes. Never without the sound of the stream: the media server sends Opus over
  WebRTC, and AAC, which most encoders make, over HLS alone. Its answer to a WebRTC viewer is then the same as for a
  stream that has no sound at all, so HLS starts at once and its playlist tells: a stream with a sound stays on HLS,
  one without goes on over WebRTC. The gear has the qualities of HLS only once WebRTC is over: it would lose them
  again. A viewer who came before the lower qualities were made has the gear all the same: the entry says they are
  not ready, reads the playlist again while the menu is open and offers them once they are there. A picture that runs is
  not stopped for them; one that stands still opens again by itself. The apps hand the playlist to the
  player of the system, which reads it once and chooses by the connection. Their gear is the web's: it says that the
  others are not ready, and offers them once they are there. What the viewer chooses there is the most it plays, not
  the least. On Android a choice opens the stream anew, at the live edge: ExoPlayer changes over by stopping, and then
  stays as far behind as it is.
- **Behind the live edge**: a picture that stood still is behind afterwards, and nothing jumps by itself while somebody
  watches. From four seconds on, what says LIVE in the corner of the picture becomes the way back, in the web and in the
  apps, where it opens the stream anew. ExoPlayer catches up by itself, but at 0.03 seconds a second and only after half
  a minute.

### Gifts and money

A gift exists if and only if it was paid. `SendGift` does it in one transaction: it holds the stream and looks again
whether it is on air and takes gifts, writes the gift, has the wallet move the coins under ledger key `live.gift:<gift id>`
(reason `live.gift`, `ledger_tx::transfer`), and writes the chat line, the stream's counters, `live.gift.sent` and the
notification. Any refusal or failure leaves nothing. Lock order: the stream, the gift, the wallet's rows, and last the
stream's counters. The stream is held (`streams::hold`, a key-share lock): whoever ends or deletes it or changes its
settings takes `streams::lock` and waits, while chat lines and viewer counts go on. Gifts to one streamer wait for each
other at the streamer's wallet.

One key per gift, made by the client and kept until the server answers with the gift. A repeated key is looked up before
anything else and answered with the first gift, also when the stream has ended or is gone. Clients keep the key after
every error, a refusal included (it left nothing, so the key is as good as new), and say that the gift may have arrived
unless the server refused it: `INTERNAL` can follow the payment (`giftAttempt` and `giftRefused` in
`packages/core/src/live/model.ts`).

The chat line is pushed after the commit and stays in the chat for whoever loads it. The alert of the overlay and the
progress of coin goals follow from `live.gift.sent`, so a process that stops after the commit does not lose them.

Releases before this wrote the gift down first and paid in another transaction. What they left unfinished (status 1 or 3)
is ended by the sweep, a repeated request or the deletion of an account (`Live::settle_gift`), and the ledger says whether
it was paid. With its stream there it is given, or dropped if the wallet refuses. With its stream gone it is not charged;
what was paid is refunded (`live.gift.returned`), the row is removed and the sender gets `GIFT_RETURNED` (show it as "the
stream is gone, your coins are back", not as a failure to retry). Only when the refund is impossible does the gift stand,
as bookkeeping without a chat line.

The transfer hides its recipient (`hide_recipient`): a channel does not tell which account
runs it, so the sender's wallet history and a later refund show the entry with `counterpart_hidden` and no counterpart;
clients label it from `reason` and `memo_json`. The streamer sees the sender. A streamer receives gifts at every age;
what age decides is when earnings are [paid out](wallet.md#payouts-and-age). Only settled gifts (status 2) count anywhere. Gift messages obey chat rules (banned
words, restrictions, link policy).

### Realtime topics

- `live:<stream id>`: whoever may open the stream (guests for PUBLIC, NO_FEED and UNLISTED streams).
- `overlay:<topic key>`: a widget's topic; one for each [address](#overlay-addresses) of a widget; the key is derived from its token with a keyed hash and returned by
  `GetOverlay.realtime_topic`, the token itself never appears in a topic name, and clients never build the name from
  the token. When an address ends, nothing is published to its topic any more; after `overlay_changed { revoked }` it is
  closed.
  The kind is open to anyone (`TopicGuards::open_to_anyone`): OBS follows it without an account, on servers that keep
  guests out too.

A chat line (and a pin) is one publish to `live:<id>` that leaves out the people in a block with its author
(`Realtime::to_topic_except`, capped): the people the author blocked always, the people who blocked the author while the
list fits (past the cap the line is still published, and the web app drops lines and pins of people the viewer blocked).
The streamer's block relations never subscribe: the topic guard refuses them. A line whose list cannot be read is not
pushed live; lists, history and replay filter by the reader's blocks. Whoever loses access after subscribing loses the
subscription too ([`realtime.md#ending-subscriptions`](realtime.md#ending-subscriptions)). Known limits: other events
on the topic (`stream_updated`, `stats`, polls) are not filtered by blocks, and a block made in the milliseconds before
a publication can let that one line through.

### API tokens

Developer-platform tokens carry `live:read`, `live:write`, `live:broadcast` and `live:manage` (all sensitive), with `social:read`,
`wallet:read` and `wallet:write` for the RPCs that cross into those domains (`ListFriendStreams`, `ListSentGifts`,
`ListReceivedGifts`, `SendGift`); the per-RPC table is `tokuly_core::api_access`. `live:broadcast` is having a
stream key, going on air and raids: what viewers are shown. `live:manage` is appointing and dismissing moderators, who
stay when the token is gone, and everything about overlays, whose answers contain a widget's address. `live:write` says
that it does none of this. A bot's token may hold each of them, for the bot's own channels. Playback tokens never go to an API token: `GetStream`, `ReportWatching` and owner answers carry `playback`
for a token caller only when the stream is on air and open to everyone.

### Stream keys

Whoever has a stream key broadcasts as the streamer, so a key is a credential of its own and belongs to one access
(`live_stream_keys`):

- **Every access has its own.** The person has theirs. A token, and an authorization of an application, with
  `live:broadcast` gets another the first time it calls `GetIngestInfo` for the stream. Neither is told the other's,
  and `RotateStreamKey` replaces only the caller's.
- **A key ends with its access, at once**, on air too and whoever ended it: `AccessKeys` is registered with
  [the one place an access ends](dev.md#where-an-access-ends) and deletes the key in the same transaction. A suspended
  access (a bot switched off, an application taken down) loses its key too and gets a new one afterwards. Who published
  with it is disconnected (`live.stream_key.ended`, and the reconciler until it is done); to the stream that is an encoder
  that dropped. What ends without anything happening (a token past its time) is asked about when somebody comes with the
  key and at every look at who publishes.
- **A running publisher is not replaced by another key**, the person's own included: while one is connected, a publish
  with another key is refused, and the same key may connect again. MediaMTX can only allow taking over a path or forbid
  it for everyone (`overridePublisher`), and forbidding it would shut out an encoder that comes back before its old
  connection is gone. So it is allowed there and the hook decides, by the connections it let in and their keys
  (`live_publishers`). One it let in that never came holds the stream for 30 seconds, one that dropped until the next look.
  One whose key ended holds it against nobody. Only MediaMTX's own answer takes a connection off that list, not its
  silence: after an outage it is still known with which key each came.
- **The control room says why the second one was refused** (`encoder_refused_at` in the owner's `StreamStudioInfo` and in
  `encoder_state`), for five minutes in the line above the button, as long as the first one sends. An encoder tries
  again every few seconds: it is noted at most once a minute. The encoder itself is told only that it was refused, since
  MediaMTX (1.23) logs what the hook answers and sends fixed words instead: RTMP's
  `NetStream.Publish.Unauthorized` with "authentication failed", SRT's `REJ_PEER`, WHIP's 401 with "authentication error".

The person is told (`live.stream_key`) when an application's or a token's key ended **on air** and they did not end it
themselves: that it no longer broadcasts, and that they can go on with their own key, in the studio of the stream. For a
bot its owner is told, who has no access to the stream itself: that the bot is off the air, and where its tokens are.

### Overlay addresses

Whoever has the address of a widget sees it (the chat, gifts, goals) without a sign-in, so an address belongs to one
access as a stream key does (`live_overlay_addresses`):

- **Every access has its own.** The person has theirs. A token, and an authorization of an application, with
  `live:manage` gets another the first time an answer carries one (`ListOverlays`, `CreateOverlay`, `UpdateOverlay`,
  `RotateOverlayToken`). Neither is told the other's, and `RotateOverlayToken` replaces only the caller's. All of them
  show the same widget and hear the same, each on a topic of its own; deleting the widget ends them all.
- **An address ends with its access, at once** and whoever ended it: `AccessAddresses` deletes it in the transaction
  that ends the access, a suspended one too, which gets others afterwards. The page behind it is told to stop
  (`live.overlay_address.ended`). What ends without anything happening (a token past its time) is asked about when the
  page is opened or subscribes, and whenever the widgets of the channel are looked up to send them something, every few
  seconds at most.
- A widget an application made stays the streamer's, with an address of their own in the studio.

## For other domains

```rust
// Clips (shorts: "make a short from a clip").
tokuly_live::clips::find(core, &Ref) -> AppResult<Option<ClipRow>>                  // UUID or short ID, any state
tokuly_live::clips::source_of(core, &viewer, &clip) -> AppResult<Option<Source>>    // .watchable: may this viewer see the clip
// A READY clip's `asset_id` is a video asset that plays (ASSET_PURPOSE_SHORT) owned by the channel's owner and held by
// `live:clip:<clip_id>`; a domain that reuses it attaches its own holder.

// Streams.
tokuly_live::streams::find(core, &Ref) -> AppResult<Option<StreamRow>>              // deleted streams are not found
tokuly_live::streams::current_of_channel(core, channel_id) -> AppResult<Option<StreamRow>>   // on air (or encoder connected)
tokuly_live::access::can_watch(&viewer, &stream.facts()) -> bool
```

`Live::new(core, identity, cfg, wallet, media.ffmpeg())` runs in every process (it registers the topic guards of `live:` and `overlay:`
the gateway needs); `live.dvr_routes()` is mounted at `/live/dvr` and `live.http_routes()` at `/hooks/live` on the API listener, served with connect info
because the hook counts wrong secrets per peer address; the media role needs `ffmpeg` and `ffprobe` (the media domain's, `TOKULY_MEDIA_FFMPEG_PATH`). Deployment (`compose.yaml`,
`infra/mediamtx/mediamtx.yml`, the recordings volume shared with the worker, `media` and, read-only, `api`) is in those files.

## Events

Payload structs live in `tokuly_live::events`; written in the transaction of the change.

Emitted:

- `live.stream.started` / `live.stream.deleted` (of a stream that is over; `taken_down` when a moderator removed it or
  its channel) — actor the owner (or nobody). That a stream ended is no event: the domain does what follows itself.
- `live.stream.visibility_changed` — a stream got another audience, or (once per open stream) its owner locked or
  unlocked their account. Carries `visibility` as now in effect, `visible_to` (who besides the owner may still watch;
  `null` everyone; capped by `tokuly_core::events::MAX_VISIBLE_TO`, a longer list is narrowed to nobody, which
  withdraws too much, never too little) and `changed_at`. Never forward to outside parties.
- `live.stream.viewed` — a signed-in non-streamer viewer joined a verified streamer's stream, once per viewer and
  stream (a Valkey marker). Only while impression earnings are on (`core.view_events`); guest and streamer
  heartbeats have no event, and a failed emit never fails the heartbeat.
- `live.owner.suspended` — the owner's account was suspended and their streams are withheld from everyone else since
  this transaction, with what was made from them (as `video.owner.suspended`).
- `live.gift.sent` — a gift was paid and given (once per gift). Actor: the sender. The domain consumes it itself: the
  alert and coin goals of the overlays.
- `live.clip.deleted` (carries `asset_id`, `owner_id`, whose upload it is, and `taken_down` when a
  moderator removed the clip, or the video, stream or channel it was cut from, media included: the short posted from
  the clip goes with it and releases the media).
  Actor: who deleted the clip, or its video, stream or channel; none for a takedown or an erased account.
- `subject.deleted` — shared event ([`docs/develop/backend/cross-domain.md`](../develop/backend/cross-domain.md)):
  `SUBJECT_TYPE_LIVE_STREAM` when a deleted stream is erased (not at `live.stream.deleted`, since a deleted stream and
  the comments on it stay reportable while kept), `SUBJECT_TYPE_CLIP` with `live.clip.deleted`,
  `SUBJECT_TYPE_LIVE_CHAT_MESSAGE` per line removed (erasing a stream or account announces each line in the erasing
  transaction, in batches).

Consumed by durable consumer `live`; every handler gives the same result when an event arrives twice, late, or after
what it names is gone:

- `live.stream.started` (own) — queues the announcement.
  `live.gift.sent` (own) — plays the alert of the gift (once, while its stream is on air) and updates coin goals.
- `media.asset.playable` / `.ready` / `.failed` — the clip cut into that asset becomes READY (search document) or FAILED. `media.asset.deleted` — a stream thumbnail is cleared; a clip with that upload is deleted; an archive whose
  upload vanished before its video existed is FAILED.
- `subject.restricted` — a stream was marked for adults: everybody else watching it is cut off.
- `video.channel.subscribed` — counted in `new_subscribers` and announced by alert boxes once per person and stream;
  `video.channel.deleted` — the channel's streams end and are deleted, its clips, overlays, moderators and
  restrictions removed; `video.video.deleted` — clips of the video are deleted (either with `taken_down`: as taken down); `video.video.published` /
  `.unpublished` / `.visibility_changed` — the search documents of the video's clips are rewritten. These and
  `video.video.processed`, of an archive — the stream's page is told (`stream_updated`), whose `archive_status` follows
  the video.
- `admin.content.removed` — `LIVE_STREAM`: ended (no archive) and deleted as taken down, and then its archive video too, also when the
  streamer had deleted the stream before (its clips follow `video.video.deleted`); `CLIP`: deleted, its upload removed by
  force; `LIVE_CHAT_MESSAGE`: removed from the chat.
- `identity.user.deleted` — their streams are erased, clips they cut or that were cut from their channels deleted, chat
  messages, votes, reminders, moderator seats, restrictions, overlays and banned words removed; gifts stay as
  bookkeeping with the user's ID nulled, once those an earlier release left unfinished are settled or dropped.
- `live.stream_key.ended` — its own: disconnects who publishes with a key that ended.
- `live.overlay_address.ended` — its own: tells the page behind an address that ended to stop, and closes its topic.
- `identity.user.banned` / `.unbanned` — only a signal to look: `live_streams.suspended` follows whether the account is
  banned now. Streams, and the clips cut from the account's channels, leave or return to search; a stream on air ends.
- `social.user.blocked` — moderator appointments and reminders between the two are removed and the blocked person's
  media sessions on the blocker's restricted streams are cut. `social.friend.removed` — each's sessions on the other's
  friends-only streams are cut.
- `social.follow.settings_changed` — re-reads whether the account is locked and copies it onto its streams (search,
  one `live.stream.visibility_changed` per open stream; for a lock, topics re-checked and sessions of viewers who lost
  access cut) and onto the clips cut from its channels, whoever cut them ([locks](#locks)). `social.follow.removed`, `social.circle.members_changed`, `social.circle.deleted` — the followee's
  restricted streams on air: cached answers dropped, subscriptions re-checked, sessions cut.

## Realtime

`LiveEvent`. On `live:<id>`:

- `stream_updated` — went on air, ended, edited (also to the owner and the channel's widgets), or its archive is
  further, plays, failed or is gone; `stats` — the viewer count changed, or a like.
- `chat_message`, `chat_message_deleted`, `chat_user_cleared`, `chat_pin_changed`, `chat_settings_changed` — chat and
  its moderation (also to chat boxes); `poll_updated` — opened, votes (throttled), closed.
- `raid` — to the raiding stream's topic, without the people in a block with the target's streamer (they are neither
  told nor moved).

User-scoped or widget topic: `chat_restriction_changed` (the restricted user), `encoder_state` (the owner: the
encoder came or went, or another was refused), `clip_updated` (the clip's creator: READY or FAILED), and on an `overlay:` topic `alert`, `goal_progress`, `overlay_changed`.

## Notifications

| Kind | Recipient | Channels | Notes |
|---|---|---|---|
| `live.reminder` | people who asked (`SetReminder`) | inbox + push | When the stream goes on air; no actor; collapsed per stream. |
| `live.started` | subscribers; friends of the owner for friends-only streams | per the subscriber's notify level (ALL inbox + push, PERSONALIZED inbox, NONE nothing); friends inbox + push | Same collapse key. Only PUBLIC streams and those shared with an audience, to the people in that audience; not to people who got the reminder. |
| `live.gift` | the streamer | inbox + push | Only while their dashboard is closed, on every device; actor the sender; collapsed per stream. |
| `live.moderator` | the appointed user | inbox + push | Once per appointment; collapsed per channel. |
| `live.stream_key` | the streamer; a bot's owner | inbox + push | The [stream key](#stream-keys) of an application or a token ended on air and they did not end it themselves. Once per ended access, whatever number of streams; collapsed per access. |

The wallet adds `wallet.received` for the transfer to the inbox, [without a push](wallet.md#notifications).

**The dashboard is open** while the web's or the app's control room or the Studio shows the stream: each reads
`GetRealtimeStats` again and again (the Studio also behind other windows, for the stream it shows and the one whose chat
has a window), and the streamer's own player reports watching. It holds for three report intervals after the last of
them (45 s) and ends with the stream. Nothing else that happens on a stream (a chat line, a viewer who comes, a raid)
notifies the streamer. The Studio tells of a gift itself, from its line in the chat, while its window is behind others.

Activity entry `live.started`: friends of the owner (the owner alone for close-friends and circle streams) when a PUBLIC
stream or one shared with an audience goes on air. With `on_map` it carries where the owner was at that moment and, on a
trip, the way since then until the stream ends ([`Where`](geo.md#where-things-happened)). The recording is at the
same spot, and so is a short its streamer posts from their own clip of it; a clip by itself is on no map.

Search documents: `live` (PUBLIC, upcoming or on air, not suspended, owner not locked) and `clip` (READY, its source
public, the source's owner neither locked nor suspended).

## Locks

Who a stream or clip reaches follows its owner's account: whether it is locked, whether it is suspended. Both are copied
onto the rows (`live_streams` and `live_clips`: `owner_locked`, `suspended`), and what is written or told by them (the
rows, the search documents, who a clip's media is shown to, the announcement of a stream) is decided with the account
held (`streams::hold_owner`, [`tokuly_social::lock_copies`](../../backend/crates/social/src/lock_copies.rs)). A pass over
the account (`Live::sync_owner_lock`, `Live::sync_owner_suspension`) holds it alone. So a write is either there for the
pass to find, or reads the account as it is after the change.

A transaction takes its locks in this order, several of one kind by ID, so that no two wait for each other:

1. the owner of the stream, or of the clip's source (`live:author:<id>`);
2. the channel, while a stream is created on it (`live:streams:<id>`);
3. streams;
4. clips;
5. a gift, the wallet's rows, the stream's counters ([gifts](#gifts-and-money));
6. uploads, by asset ID.

The other domains begin the same way, each holding the owner under a name of its own: [video](video.md) goes on to its
rows and uploads (`crates/video/src/locks.rs`), shorts to the short and then its hashtags and counts. A short made from a
clip follows a second account, the owner of the clip's source: the transaction holds the short's owner in the shorts domain,
then that one here (`clips::reach_in`), and only then takes rows or uploads. No transaction holds two owners in one domain.
The archive writes a
video while it has its stream: it holds the owner in the video domain after the stream, and nothing that holds an owner
there waits for a stream.

## Background work

- Job `live.announce` — one page of reminders, subscribers or friends; how far it got is on the stream
  (`announce_phase`, `announce_cursor`) and moves in the transaction that tells the page and queues the next. That
  transaction holds the owner and reads the stream again, locked: a page goes to whom the stream reaches then, and none
  is told once it is over, off the lists or its owner suspended. Whoever cannot open the stream yet, because its owner
  was unlocked or came back a moment ago and the pass has not reached it, is not told, nor later.
- Job `live.archive` (media role) — queued with the end of the stream; joins the recording segments from going on air to the end and creates the asset; then,
  in one transaction under the lock of the stream's row, writes the video (same title, description, tags, audience,
  circle included; `VIDEO_ORIGIN_LIVE_ARCHIVE`) and the links of the stream and its clips to it, so an archive never
  exists without its stream naming it; then deletes the segments. The stream's `archive_status` is PROCESSING until that
  video plays for the caller (`recordings::archive_for`). A stream deleted meanwhile gets no video, one edited
  meanwhile is tried again as it is now. Resumable, FAILED keeps the recording for a retry.
  One attempt has a stream at a time: it renews `archive_changed_at` while it joins and stores.
- Job `live.clip` (media role) — queued with the clip; cuts a clip and stores it as an asset. A recording is a stream copy when a keyframe is
  near enough, else `Ffmpeg::encode_cut` of the media domain; a video is always `encode_cut`, from the best rung no
  larger than a clip is kept (`Media::cut_source`), never from the original or the largest rung.
- Job `live.ladder` (media role) — queued with the encoder's connection; makes the stream's
  [lower qualities](#lower-qualities) for as long as the encoder is there.
- Job `live.reconcile` (`TOKULY_LIVE_RECONCILE_INTERVAL_SECONDS`) — the reconciler: follows MediaMTX, ends abandoned and
  over-long streams, samples viewers. A lock in Valkey (10 seconds at most) keeps a worker that was taken for dead, and
  wakes up, from applying what it saw beside the one that took over.
- Job `live.polls` (every second) — closes polls whose time is up and pushes held-back vote counts.
- Job `live.owner_locks` (hourly) — finds accounts whose streams or clips say something else of their lock or suspension
  than the account (a missed event, a pass that broke off) and applies it. One account's failure keeps no other from its
  turn; the job fails at its end.
- Job `live.sweep` (every five minutes) — recordings nobody needs (one a waiting clip is cut from is kept), trims the
  recording of an unarchived stream on air to the DVR window, requeues stuck archives, fails stuck clips, erases deleted
  streams past retention, finishes the gifts an earlier release left unfinished. What fails (a gift that cannot be
  finished, too) keeps nothing else from its turn; the job fails at its end.

## Registrations

- Subjects: `SUBJECT_TYPE_LIVE_STREAM` (UUID or short ID; resolves when the viewer may open the stream, and for a deleted
  stream while kept; owner the channel owner; no interactions on deleted or cancelled streams; no comments until it ends, `own_replies`:
  on air people talk in the chat, the recording is commented on), `SUBJECT_TYPE_CLIP` (the
  viewer may watch the clip's source and the clip is READY; always for its creator and the channel owner),
  `SUBJECT_TYPE_LIVE_CHAT_MESSAGE` (reports only; also removed messages and deleted streams while kept; server notices
  do not resolve).
- Topic guards `live` and `overlay`; exporter `live` (streams without keys, chat, gifts, clips, overlays without tokens,
  banned words, moderator seats, restrictions, reminders, votes).
- Asset holders `live:stream:<id>` (thumbnail) and `live:clip:<id>`; the archive upload (`ASSET_PURPOSE_LIVE_ARCHIVE`,
  owned by the channel's owner) is held by the video it becomes.
- Analytics `live.view`, `live.watch`, `live.chat`, `live.gift` (subject `("live_stream", id)`, owner the channel's
  owner); the streamer's own heartbeats are not tracked.

## Settings

Groups: MediaMTX API and secrets (`TOKULY_MEDIAMTX_API_URL`, `TOKULY_LIVE_HOOK_SECRET`, `TOKULY_MEDIAMTX_API_SECRET`:
both secrets 16+ characters and different, required when the API URL is set; without the URL streams can be managed
but `GetIngestInfo` / `StartStream` answer `MEDIA_SERVER_NOT_CONFIGURED`), public ingest and playback URLs, MediaMTX's RTMP and HLS as this server reaches them
(`TOKULY_MEDIAMTX_RTMP_URL`, `TOKULY_MEDIAMTX_HLS_URL`), the lower qualities (`TOKULY_LIVE_LADDER`,
`TOKULY_LIVE_LADDER_STREAMS`), recordings directory, reconcile cadence and reconnect grace, stream length, DVR window, recording and deleted-stream retention,
per-channel stream and raid limits, announce batch size. Keys and defaults are in
`tokuly.example.toml`.
