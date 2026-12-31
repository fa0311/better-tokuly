# notify — 通知

Crate `tokuly-notify`, migrations `1200_notify.sql` to `1208_notify_shown.sql`, API `tokuly.notify.v1` (`InboxService`, `PreferencesService`,
`PushService`), realtime `NotifyEvent`. Depends on `identity`.

The one place every notification passes through: other domains request one (`notify.requested`), notify stores an
inbox entry (collapsed by key), pushes a realtime event and delivers push to the recipient's devices: Web Push
(VAPID), FCM, APNs, and APNs VoIP for calls (FCM and APNs only when credentials are configured). Also the inbox
(list, unread count, mark read, delete), device registrations per session and preferences.

## Behaviour

How a request is handled, in order (consumer `notify`, worker processes):

1. Malformed requests (kind not `[a-z0-9_.]{1,64}`, empty title) and requests about the recipient's own action are
   dropped.
2. A recipient who muted the actor gets nothing, nor does anyone in a block with the actor, whoever blocked whom
   (mirrored from `social.user.blocked` / `unblocked`; `system` notices are exempt). A block of a bot's owner counts
   for the bot: the mirror is read through identity's `account_principals` on both sides. Blocking also removes what
   the blocked person and their bots caused from the blocker's inbox; the blocked person's inbox is left alone, since blocks are silent.
3. Category toggles: inbox off → no entry (and no realtime event); push off → no push. The `system` category's
   inbox toggle is locked on.
4. The global push pause and quiet hours (in `users.time_zone`) suppress the push only; the inbox still records.
5. No push registration → no push job. A per-recipient and a per-sender push rate cap skip the push (inbox still
   records). The sender's budget is checked first, so one person's flood spends only their own.

The consumer is idempotent on the event ID (`notify_processed_events`, in the transaction of the inbox entry);
of two events with the same collapse key the one whose transaction committed last stays, in the inbox and in a push that waited (`notifications.committed_at`). Texts are stored in Japanese and
English and picked when read: the language of the reply for the inbox, both for realtime, the device's locale (else
the account's) for push ([`domain.md`](../develop/backend/domain.md#text-from-the-server)).

**Pushes that quote what may not be kept** (`NotificationRequest::quoting_subject`: a chat message that disappears).
Requests stay in the event stream and push jobs in the queue for days, so neither has the words: the job asks the
subject for them (`SubjectResolver::words`) when it sends the push, and sends nothing when the subject is gone or not the
recipient's to read. There is no inbox entry.

**Pushes with an end** (`NotificationRequest::shown_until`: the same messages; `ended.rs`). Nothing of them is to be seen
once it is over, so none is delivered later and one that stands on a screen is taken down.

- `notify_shown` has the end of what stands in each place of a person's screens (a collapse key, else the push): the next
  push in that place replaces it, or removes it when it has none. The timer `notify.ended` finds what is over every ten
  seconds and queues `notify.take_down`, which tells the person's devices.
- FCM (`PushChannel::take_down`): a data-only message, `take_down` (the notification's `tag`) and `sent_at`. The app takes
  the notification down unless it was shown after `sent_at`: that is a newer one. Priority NORMAL, so a sleeping phone is
  not woken; it gets it when somebody picks it up.
- iOS and browsers run no code of the app for a push that shows nothing. The push says when it ends (`shown_until`,
  seconds): the app takes it down when it is opened; the web when a page is opened, while one is, and with the next
  push.

**Urgent requests** (`NotificationRequest::urgent()`: incoming calls, SOS) skip rule 4 and the recipient's cap
(they have a per-sender budget of their own): pushed during quiet hours and pauses, at the highest priority of every
channel, with `urgent = true` on the inbox entry. Rules 2 and 3 still apply.

**Calls** (`NotificationRequest::call(CallSignal)`): a call shown on the system's call screen (CallKit, Android's
ConnectionService) is rung by the app itself, so its pushes go to the app's code, not the tray. `Ring` rings,
`Missed` stops it and says it was missed, `Stop` stops it silently (answered or declined elsewhere). A call signal
passes rule 4 and the cap like an urgent request. A producer can shorten how late a push may arrive
(`NotificationRequest::ttl`, never beyond `TOKULY_PUSH_TTL_SECONDS`); a job still queued after it sends nothing. An SOS has no such end.

| Signal | FCM | APNs | APNs VoIP |
|---|---|---|---|
| `Ring` | data-only | alert, only for a session without a VoIP registration | VoIP push |
| `Missed` | data-only; the app posts the notification | alert | — |
| `Stop` | data-only | — | — |

A data-only FCM message carries `call` (`ring`, `missed`, `stop`), `title`, `body`, `channel_id`, `tag`, `path`,
`sent_at` and the producer's `data`. A VoIP push (`apns-push-type: voip`) has no `aps` dictionary: iOS ends an app
that does not report it to CallKit.

**Priority.** A kind's first segment selects its preference category (below); categories are delivery speed only:
"high" wakes a sleeping device, "normal" lets the push service wait; neither passes quiet hours or the pause.
Urgent pushes also carry `urgent` in their data so apps can present them differently.

**Withdrawn content.** Every inbox entry records the IDs it refers to: its subject and every top-level `*_id` value
of `data`, including events folded into it while unread.

- Deleted or taken down: every entry referring to the ID leaves every inbox (`NotifyEvent.removed`); a grouped entry
  standing for other events stays with one event less. The ID is remembered, so a late request or queued push about
  it is dropped. An answer that was taken down is the exception: its question waits again under the same ID, so the
  recipient's entries about what they were sent stay, and nothing is remembered. A prompt is not: the entries about
  responses to it go.
- A request taken back (`data.request_id`): the same, except that the requests of one person share an entry, of which only
  the newest can be waiting: it goes whole when that one is taken back.
- Hidden (a video back to draft): withdrawn from everyone but the owner; not remembered, since it can come back.
- Audience narrowed (`visible_to` events): withdrawn from everyone but the owner and `visible_to` for entries up to
  `changed_at`; the latest change per ID is remembered, so an older change does nothing and a request or push from
  before it is dropped for everyone it left out.
- Kept from the recipient by what it was made from (a short from a clip whose source closed) or because it is
  [for adults only](../develop/backend/cross-domain.md#content-for-adults-only) (`Subjects::withheld`): the entry is in no list, count, event, push or export while that
  lasts, as if it had never come, and it is there again afterwards. Nothing is removed (`inbox::Withheld`): every read
  asks, naming such an entry finds nothing, and marking all read or clearing the inbox passes it by. One that arrives
  meanwhile is stored unseen and pushes nothing, and a push already queued is asked about when it is sent. Whoever
  was told of a mention can still report the short itself.
- `system` entries are never withdrawn (the takedown notice refers to the content taken down). Delivered pushes
  cannot be recalled.

**Edited comments and posts.** `engagement.*` notifications quote a comment (`data.comment_id`), `note.remote_*` ones
a reply or mention from another server (`data.interaction_id`), at a version (`data.edited_at`). On an edit, entries
quoting an older version show the new body; an `engagement.mention` whose recipient the new text does not mention leaves the
inbox, except the subject owner's of a top-level comment, which becomes the ordinary entry the event names
(`owner_notice`). Nobody the comment was hidden from is shown the new text. The latest edit per comment is
remembered, so out-of-order handling ends in the latest state.

**Custom emoji of another server.** A request whose title or body comes from another server brings the emoji they name
as `:name:` (`NotificationRequest::emojis`, name and picture; only those named are kept). They are stored with the
entry and handed out as `Notification.emojis`; an edit brings those of the new body. The clients draw them in the
`note.remote_*` kinds and this server's catalogue in all others, never the one for the other: the same name is
another emoji there. A push is plain text and keeps the names.

**Where somebody was.** A request that says so (a check-in's, `NotificationRequest::telling_where`) names the `Where`
and brings a title and a path without the place. The recipient has the full title, body and path only while they may
have that `Where` (`core.wheres.seen`, [geo](geo.md#check-ins)), asked each time the entry is listed, sent as an event,
exported, or pushed (a queued push when it is sent); otherwise those two and no body. The entry and the counts stay as
they are. A push already
on a screen stays there.

**What pushes show** (`Preferences.push_preview`; 「通知に内容を表示」):

| Choice | Title and text | Tap opens |
|---|---|---|
| `PUSH_PREVIEW_FULL` 「すべて表示」 | as requested; picture and data kept | the notification's path |
| `PUSH_PREVIEW_SENDER_ONLY` 「送り主だけ」 | the category's name, and the actor's name with a generic line | the notification's path |
| `PUSH_PREVIEW_HIDDEN` 「表示しない」 | `Tokuly` and a generic line | `/notifications` |

What a choice leaves out is in no push payload at all; the inbox always shows everything. The setting is read when
the push is sent, so a change applies to queued pushes too. Default: `FULL`.

**Links.** A producer sends the text as written. In the inbox, live events and pushes, a link to one of Tokuly's own
things reads as what it names for the recipient at that moment, in the language it is shown in
([engagement](engagement.md#links-in-a-line-of-text)).

**Content warnings.** The text of an entry and of a queued push is a copy, so what a kind quotes (`warnings::quoted`:
the note of every `notes.*` kind, the thing liked or commented on) is asked about when it is shown, by
[engagement's rule](engagement.md#words-behind-a-content-warning). A new kind that quotes something is added there.

**Unnamed actors.** Producers leave the actor out of anonymous notifications, and mark one whose text deliberately
does not name its actor with `NotificationRequest::unnamed_actor` (stamp's "someone bought your pack"). Such an
actor is never returned to the recipient (`actor_unnamed = true`, no `actor_id` in the data export) and blocks and
mutes do not apply to it in either direction, otherwise blocking someone and watching the entry disappear would
reveal who it was.

**Push delivery.** Collapse keys reach push services as a digest (Web Push `Topic`, FCM `collapse_key` and tag,
APNs `apns-collapse-id` and `thread-id`). A push without one has the digest of its own ID as FCM tag and
`apns-collapse-id`, so that sent twice it is shown once. The badge is the unread inbox count; the click target is
`core.web_url(path)`. Outcomes: accepted → `last_delivered_at`; token gone (Web Push 404/410, FCM
`UNREGISTERED` / `SENDER_ID_MISMATCH`, APNs 410 / `BadDeviceToken` / `DeviceTokenNotForTopic`) → registration
deleted; 429, 5xx or network → retried (a retry reaches only devices not reached yet); anything else → logged on
the registration (`rejections`, `last_error`), not retried. Registrations of revoked or expired sessions get
nothing and are deleted (identity publishes no event for revocation, so this is checked at send time and swept
hourly). An app removes what a switch could not, for an account it set aside, by handing that account's refresh token to
`UnregisterDevice`, also while nobody is signed in on it ([identity](identity.md)). Web Push endpoints may only point to allowed hosts and public addresses; `aps.interruption-level:
time-sensitive` takes effect only when the iOS app has the Time Sensitive Notifications capability.

## For other domains

Request a notification with `tokuly_core::outbound::notify(tx, NotificationRequest)` in the transaction of the change
(see [cross-domain](../develop/backend/cross-domain.md)); notify is the only consumer. Kinds are chosen by the
producer: the segment before the first dot selects the category, so a new kind needs no change here, and an unknown
prefix falls into `system`, which keeps it visible. Every producing domain lists its kinds in its own
`#notifications` section. Domains that need to know about mutes read `notify.mute.changed` (below).

| Category | Kind prefixes | Priority |
|---|---|---|
| `social` | `social.`, `friend.` | high |
| `chat` | `chat.`, `call.` | high |
| `geo` | `geo.`, `map.`, `place.` | high |
| `notes` | `notes.`, `note.`, `story.`, `stories.` | normal |
| `video` | `video.`, `channel.`, `playlist.` | normal |
| `live` | `live.` | high |
| `spaces` | `spaces.`, `space.`, `hangout.` | high |
| `moments` | `moments.`, `moment.` | high |
| `shorts` | `shorts.`, `short.` | normal |
| `engagement` | `engagement.`, `comment.`, `reaction.` | normal |
| `stamp` | `stamp.`, `stamps.`, `emoji.` | normal |
| `wallet` | `wallet.` | normal |
| `ask` | `ask.` | normal |
| `plans` | `plans.`, `plan.` | high |
| `school` | `school.`, `study.` | normal |
| `community` | `community.` | normal |
| `quest` | `quest.` | normal |
| `feed` | `feed.`, `news.`, `announcement.` | normal |
| `system` | `system.`, `identity.`, `account.`, `security.`, `admin.`, `media.`, `search.`, `dev.`, anything unknown | high |

## Events

Emitted:

- `notify.mute.changed` — a mute was added or removed through `PreferencesService.MuteUser` / `UnmuteUser` (not when
  mirrored from `social.friend.prefs_changed`). [social](social.md#events) and [engagement](engagement.md)
  keep their copies of mutes from it.

Consumed (durable consumer `notify`; the topic list is `TOPICS` in `crates/notify/src/consumer.rs`):

- `notify.requested` — the pipeline above.
- `social.friend.prefs_changed` — mutes or unmutes `friend_id` for `user_id`; applied only when newer than the
  pair's last change (this event or `MuteUser` / `UnmuteUser`), so out-of-order delivery ends in the latest state.
- `social.user.blocked` / `social.user.unblocked` — mirrors the block (rule 2) with the same newest-wins rule; a block
  removes the blocker's non-system entries the blocked person caused.
- `admin.content.removed` — withdraws the subject ID for any subject type except `SUBJECT_TYPE_USER` (a profile
  takedown keeps what the person did in other inboxes).
- `admin.content.restored` — what comes later about the content, and about what comes back `with` it, is delivered again;
  withdrawn entries stay away.
- Deleted: `chat.message.deleted`, `engagement.comment.deleted`, `notes.note.deleted`, `notes.story.deleted`,
  `community.thread.deleted`, `video.playlist.deleted`, `video.video.deleted`, `shorts.short.deleted`,
  `live.stream.deleted` — withdraw that ID. `ask.answer.deleted` withdraws what was told about the answer until then:
  the asker's `ask.answered` entries and those of likes and comments on it, not that the question was asked (not
  remembered: it can be answered again, and what is told of the next answer stays). `federation.interaction.withdrawn` withdraws that
  interaction's notifications, not the others about the note it answered.
- Taken back: `social.friend.request_withdrawn`, `social.follow.request_withdrawn`,
  `federation.follow_request.withdrawn` — withdraw the notification of that `request_id`.
- `chat.request.seen` — marks what that person was told of that request or invitation as read (`chat.request`,
  `chat.secret`, `chat.invited`), on every device; it stays in the list. Its key is the person's, as that of
  `notify.requested`: what is told later is unread again.
- `video.video.unpublished` — hides the video from everyone but its owner.
- Audience: `engagement.comment.hidden` (also withdraws the replies below it, whose entries name it as `parent_id`),
  `notes.note.visibility_changed` (also what refers to the note as its subject: likes, renotes, comments, mentions in
  comments; likes on those comments stay), `video.video.visibility_changed`, `shorts.short.visibility_changed`,
  `live.stream.visibility_changed` — withdraw from everyone but the owner and `visible_to`, up to `changed_at`;
  `visible_to = null` (open to everyone again) withdraws nothing but is remembered so an older narrowing handled
  later does nothing.
- `engagement.comment.edited`, `federation.interaction.edited` — see "Edited comments and posts".
- `identity.user.deleted` — deletes the user's inbox, preferences, mutes, mirrored blocks and push registrations, the
  inbox entries they caused for others, mutes on them, and remembered edits and audiences of their content.

## Realtime

`NotifyEvent`, to every connection of the user:

- `received` — a new inbox entry, or a collapsed one replaced by a newer event (same `id`), with the unread counts.
  In an inbox that is read while its newest are in view it waits behind 「新しいお知らせ N件」 and is shown on the press,
  the rule of every such list ([UI rules](../develop/ui.md), `@tokuly/core/arrivals`); the unread counts change at once.
  Both apps say it in a toast while somebody looks at them, by one rule (`packages/core/src/notifications/announce.ts`):
  not on the inbox itself, not for a kind that what is open says (`saysItself`), and not
  when `silent` is set, which it is when the producer asked for no push (`NotificationRequest::inbox_only`).
  The push of what is said on screen shows nothing of the system's, by one rule for both apps
  (`packages/core/src/notifications/heard.ts`): an entry said in a toast (known by the push's `notification_id`), a kind
  that what is open says, a message of the talk being read. The app withholds the banner and the sound
  (`whileOpen` of `features/notifications/sync.ts`), except that an SOS is heard. On the web the service worker asks the
  pages in front (`saidByPage` of `apps/web/sw/sw.ts`) and shows an SOS all the same, since a page makes no sound.
  Without the connection, and for a push that has no entry (a message, a call, the test), the push is all there is, and
  it shows. Safari, and Firefox on Android, count a push that shows nothing against the site: there every push shows.
- `read` / `removed` — entries were marked read / deleted, possibly on another device; lists the IDs, or sets `bulk`
  when more than 200 changed. `removed` is also how withdrawn content leaves the inbox.

## Notifications

Notify produces one kind itself: `system.test` (`PushService.SendTestPush`: push only, ignores preferences).

## Background work

- Event consumer `notify`. What a process that died was reading goes to another after 9 seconds (elsewhere 30).
- Job `notify.push_urgent`: the pushes of urgent requests and call signals, with workers of their own, so that they never
  stand behind an announcement; tried for about two hours. The signals of one call to one person are one job and the
  last counts, so a ring that waited, or whose process died, does not ring once the call was answered or missed; nor
  after its `ttl`. An SOS is sent however late. A push that waited while a newer event took over its inbox entry
  says what the entry says now: an SOS that was held up does not replace "resolved" on the screen. In everything else it is `notify.push`.
- Job `notify.push`: one per notification; sends the current text of a comment edited while it waited; dropped at
  delivery when its content was withdrawn, or when the recipient blocked, was blocked by or muted its actor
  meanwhile (not for `system`); up to 5 attempts. Queued in the transaction that writes the notification. A device
  that took it is written down right after (`notify_push_done`), so another run reaches only the others; a process
  that dies between the push service's yes and that line sends to the one device twice. FCM and APNs have no
  idempotency key, but the second takes the place of the first on the screen (it may sound again).
- Timer `notify.ended` and job `notify.take_down`: [pushes with an end](#behaviour); tried for about a day.
- Timer `notify.retention`, hourly: inbox entries past `TOKULY_NOTIFY_RETENTION_DAYS`; handled-event
  markers, withdrawn-content markers, remembered edits and audience changes and the devices reached after 8 days; push registrations of revoked or expired sessions.

## Settings

`TOKULY_PUSH_*` (TTL, per-user and per-sender rate caps), `TOKULY_NOTIFY_RETENTION_DAYS`, the Web Push set
(`TOKULY_VAPID_*`, an allow-list of endpoint hosts), `TOKULY_FCM_SERVICE_ACCOUNT_JSON` and `TOKULY_APNS_*` (FCM and
APNs stay off while empty). Keys and defaults are in `tokuly.example.toml`.
