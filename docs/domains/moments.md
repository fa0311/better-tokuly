# moments — いまの瞬間

Crate `tokuly-moments`, migrations `2500_moments.sql`,
`2501_moments_bands.sql`, `2502_moments_sent_by.sql`, API `tokuly.moments.v1`
(`MomentService`, `MomentReactionService`, `VlogService`, `MomentAdminService`,
realtime `MomentsEvent`), `2503_moments_vlogs.sql`, `2506_moments_where.sql` to `2509_moments_where_only.sql`,
`2510_moments_withdrawn_uploads.sql` `2514_moments_day_videos.sql` and `2516_moments_watched.sql`. Depends on `identity`,
`social` and `stamp`. Pictures are uploads of `ASSET_PURPOSE_MOMENT` (the pair)
and `ASSET_PURPOSE_REALMOJI` (selfie reactions); a vlog is an upload of
`ASSET_PURPOSE_VLOG`.

BeReal's daily photo, with the map: everyone is told at the same moment,
nobody can prepare, and you see your friends only once you shared yours.

## Behaviour

- Once a day per region, at a time drawn at random inside the daytime window
  the region shares, every account there is told 「いまの瞬間を撮ろう!」; the
  time stays secret until then. A moment is the back and the front camera taken
  at once, an optional one-line caption, where it was taken if the poster keeps it
  on (the server's own reading, [`Where`](geo.md#where-things-happened)), and how often it was retaken (counted by the app). Posted within a short
  window it is on time, later it shows how late (「3時間遅れ」).
- **Not stories, not POV.** Stories ([notes](notes.md)) are posts at any time
  for 24 hours to whoever the owner picks; a POV request ([chat](chat.md)) is
  one friend asking another in their conversation, with no clock shared by
  anyone. A moment is the same moment for everyone, once a day, and you see
  nothing until you share yours. None of them is posted as another.
- **Reactions**: a selfie reaction (a selfie making one of five faces, kept in a
  library; ⚡ for one taken on the spot) or a stamp, one per person. A reaction
  holds the library picture it was made with, so changing the library changes
  nothing already sent. It shows at the tap (`reactToMoment`); only one that needs a
  selfie first waits, until the picture is up.
- Today's friends' moments sit on the map, and one's own, as things that happened
  there (`HappeningService.ListHappenings`, [feed](feed.md)), once they are
  unlocked; past days stay in the owner's month
  calendar, nobody else's. The year's page (both apps) adds up the months the
  calendar reads: days shared, days on time, months with a moment.

### Days and regions

A region is one of six bands of UTC offsets (`rules::BANDS`); an account is in
the band of its time zone's offset right now (kept up to date by the planner,
daylight saving included). Six, because a prompt must fall inside the local
window of every zone of its band: a band spans at most four hours of offsets,
so each zone keeps at least 9 of the 13 hours, and the world gets six prompts a
day instead of one every few minutes somewhere. The seams lie where few people
live.

A band's days are drawn a day ahead: one per date (the date at the band's
western edge), the prompt time uniform inside the part of the configured local
window that the whole band shares; the first draw of a date stays. The prompt
goes out once, through the job `moments.prompt`:

1. **Announce**, under the day's row lock: the region's current day moves to it,
   in one transaction. A day well past its
   time (workers were down) or overtaken by a later date is skipped and never
   starts.
2. **Tell**, in batches in ID order: each account of the region (not bots)
   whose own day is of an earlier date moves to this day, and those that take
   prompts (not suspended, not too young) get one `moments.prompt`
   notification, committed with the cursor. A job that dies, runs twice or in
   two processes tells nobody twice.

An admin may send a band's prompt of today **now** (`MomentAdminService.SendPromptNow`):
step 1 at once with the admin as actor, then the job tells the region. Once per
band and date: refused with `PROMPT_ALREADY_SENT` when the day went out or its
time has come. Tests do not use it (it wakes a real region once a day): they
give their accounts regions of their own.

An account's **day** is its own: the latest prompt that reached it, until the
next one. Its date only moves forward, so a date brings one prompt and one
moment wherever the time zone moves: after a change the account keeps its day
and the new zone counts from the next date's prompt that reaches it. The one
other way into a day is to post while the region's prompt is still on its way:
the post fixes the day, and the fan-out then tells nobody who has it already.
On time is up to the announcement plus the window (and an upload grace);
`late_seconds` counts from the window's end.

### Who sees what

| Viewer | Sees |
|---|---|
| the owner | every own moment, every day, in full, with the location |
| a friend (or close friend, by the moment's audience) | the owner's moment of the owner's day; never across a block, never of a suspended or deleted account; without the region, which says roughly where the owner is |
| … without a live moment of their own day | the same, **locked**: pictures as ThumbHash and colour only, no caption, location or reactions; a deleted own moment locks again, and so does a prompt on its way to the viewer |
| … unlocked | everything, with the location when it has one: it [belongs to the moment](geo.md#where-things-happened) (`core.wheres.of_subjects`) |
| anyone else | nothing (`MOMENT_NOT_FOUND`, as for a moment that does not exist) |

A moment and a vlog can be marked [for adults only](../develop/backend/cross-domain.md#content-for-adults-only)
when they are posted; somebody else under 18 or without a birthdate then gets neither, locked or not,
in a group chat's vlogs or anywhere else.

Reactions are listed without people on either side of a block with the viewer
and without suspended or deleted accounts. Unlocked moments shown to someone
other than the owner are recorded for reports. Whether the switch starts
on is the one setting for everything posted
(`PrivacySettings.share_posts_on_map`).

**Watched**: a friend's moment and a friend's vlog say whether the caller watched them (`viewed`), once they were played
(`MarkMomentViewed`, `MarkVlogViewed`), for the ring of the row of today
([ui.md](../develop/ui.md#navigation)). Being in a list is not being watched, a locked moment is not marked, and
one's own is always `viewed`. It is kept with the delivery (`watched_at`) and goes with it. The owner is not told.

## The 2-second vlog

Setlog's hourly clip, in the same domain: it shares a moment's uploads,
audiences, evidence and cleanup, not its rows. A vlog is a video of at most two
seconds (the media pipeline refuses a longer upload of its purpose), an optional
one-line comment, where it was taken as for a moment, and its audience. There
is no prompt and nothing is locked: any number a day, each belonging to the
owner's date and hour when it was posted, so several of one hour stack.

| Viewer | Sees |
|---|---|
| the owner | every own vlog, day by day (`ListMyVlogs`, `GetVlogCalendar`), with the location, the audience and the circle |
| a friend in the vlog's audience (friends, close friends, or the members of one circle of the owner who are friends) | the vlog for 24 hours after it was posted; never across a block, never of a suspended or deleted account; the location by the same rule as a moment's; never which circle |
| a member of the group chat it was shared with, friend or not | the vlog for the same 24 hours, when it was posted after they joined; never across a block; the location when they are friends |
| anyone else | nothing (`VLOG_NOT_FOUND`) |

**A group chat** (`VLOG_AUDIENCE_GROUP`, `conversation_id`): its owner has to be in it to share with it. The
vlogs of a group are listed together (`ListGroupVlogs`), the caller's own among them, and `ListVlogGroups` names
the caller's groups with how many each has. Who leaves sees no more of it; what they shared stays with the group for
its 24 hours. Who is in a group is chat's to say
([`groups_of`](chat.md#for-other-domains)).

Replies are the shared comments on `SUBJECT_TYPE_VLOG`. A vlog shown to someone
other than its owner is recorded (`moment_vlog_deliveries`), so they can report
it after it is deleted or its 24 hours are over, until the purge. The files of a
deleted vlog, of a deleted moment with the reactions on it, and of a reaction taken
back or replaced leave their public addresses at once
([withdrawn](media.md#withdrawn-assets)); only a moderation case shows them then. One upload is
one vlog (`UNIQUE (asset_id)`).

A filter and a drawing are chosen after filming and go with the upload as its
[look](media.md#behaviour): the server makes them part of the video. The
filters, the inks and what the pen does are shared
(`packages/core/src/moments/look.ts`). The preview shows the frame's middle, as
every list and player does, so what is drawn stays in view. The app shows the
clip's first picture in the filter's colours, since the phone colours no playing
video; the web colours the video itself.

**A day as one video** (`MakeVlogDayVideo`, `GetVlogDayVideo`; `day_video.rs`): the caller's own clips of a day,
in the order they were filmed, as one MP4 for them alone to keep or send to another app. A job of the media role
makes it, and the apps ask until it is there. It fills the frame every list shows (720 × 960, 30 fps, with the sound)
and has no words or times on it. Asked again, the same video answers while the day has the same clips; once a clip is
added, deleted or taken down, it is not handed out any more and another one is made. The file is private
(`vlog-days/<id>.mp4`), its address works for an hour, and it goes 24 hours after it was asked for, or with the
account.

Screens, the same in both apps (`apps/web/src/features/moments/vlog*.tsx`,
`apps/mobile/src/features/moments/vlog`): 2秒Vlog, a page of the ノート section
(`/vlog`), with friends' clips by the hour, a group chat's the same way, and the caller's days, their calendar and
a day played through or saved as one video; the capture (`/vlog/new`), also in the create sheet; one vlog
with its reactions and replies (`/vlog/<id>`). The web films with the browser's
camera; where there is none, the camera says so and offers the device's own camera
and the library. The keys, queries, hour grouping, headings, the audience's choices
and what a pushed `vlog_posted` / `vlog_deleted` changes are shared
(`@tokuly/core/moments`). Days are the account's, not the device's.

**A vlog has its time on its film** (`vlogStamp`): the time large at the lower left, the day with its weekday over it,
and under it the place's name where the viewer may see the place; on a tile the time alone. Each app draws it
(`VlogStamp`); the stored video has nothing of it. Its room is the same for every clip, and so is that of the words
under it, so nothing moves as clips follow each other.

**Vlogs play in the player of stories**, with its strip, its hands and its "watched", and there is no other player. A
press on a clip of a list plays that person's clips from it on in the order of their times, then the next person's, in
the order the list names them (`vlogReels`); a group chat's list and one's own day play the same way. From the player
a bar leads to the clip's page, where the replies are. The web loads the next clip under the one that plays.

On the map a vlog is a post like any other: the map's list, the place's
「ここで起きたこと」 and the link to it (`/map?post=vlog:<id>`) have it for whoever
may see the vlog, for the same 24 hours, and its owner's own map keeps it.
Nothing decides that a second time: `map_entries` asks `visible_vlogs`.

## For other domains

None. `Moments::new(core, identity, cfg, media)`, `register`, `spawn_workers` and the
planner entry points (`plan`, `refresh_regions`, `draw_days`, `due_days`,
`send_prompt`, `handle_event`, `erase_account`, `purge`) are public for the
server and tests.

## Events

Payload structs live in `tokuly_moments::events`; each is written in the
transaction of the change. None carries a picture, caption or location.

Emitted:

- `moments.moment.posted` — a moment was posted (`late_seconds`, `audience`);
  actor the owner.
- `moments.moment.deleted` — `reason`: `owner`, `moderation` (actor the
  moderator), `media_deleted` or `account_deleted`.
- `moments.vlog.posted` — a vlog was posted (`date`, `audience`); actor the
  owner.
- `moments.vlog.deleted` — with the reasons of `moments.moment.deleted`.
- `moments.vlogs.hidden` — `user_id` may not see every vlog of `owner_ids` any more:
  they left a group chat (the feed reads those people's things again on an open
  map). No actor.
- `moments.vlog.expired` — a vlog's 24 hours are over: it is its owner's alone
  from here on (the feed takes it off open maps). Who sees a vlog goes by the
  clock and never waits for this. No actor.
- `subject.deleted` — a moment (`SUBJECT_TYPE_MOMENT`), a reaction
  (`SUBJECT_TYPE_MOMENT_REACTION`) or a vlog (`SUBJECT_TYPE_VLOG`) went for
  good: purged after the evidence period, or with an erased account.

Consumed (durable consumer `moments`; every handler gives the same result for
a duplicate; blocks, unfriendings and suspensions need none, since every read
asks the social graph and the account's state):

- `identity.user.deleted` — its moments with every reaction on them, its
  reactions on others', its selfie reaction library, its vlogs, settings and
  deliveries go at once; uploads released.
- `admin.content.removed` — `SUBJECT_TYPE_MOMENT`: deleted (`moderation`),
  kept for reports like an owner's deletion; `SUBJECT_TYPE_MOMENT_REACTION`:
  taken down; `SUBJECT_TYPE_VLOG`: deleted (`moderation`).
- `chat.member.left` — someone is not in a group chat any more: if others shared
  vlogs with it, `moments.vlogs.hidden` and the push `vlog_group_left`.
- `media.asset.deleted` — a moment showing the upload is deleted
  (`media_deleted`), so is a vlog; a reaction is taken down, a library entry
  removed.

## Realtime

`MomentsEvent`, user-scoped only; nothing to subscribe to.

| Event | To |
|---|---|
| `prompt` (`MomentDay`) | each account told, with its page |
| `friend_posted` (`MomentRef`) | the moment's audience; clients fetch it to see it as they may |
| `deleted` (`MomentRef`) | the audience and the owner |
| `reactions_changed` | the owner (the count the owner sees) |
| `vlog_posted` (`VlogRef`) | the vlog's audience, who fetch it, and the owner, whose day it joins |
| `vlog_deleted` (`VlogRef`) | the audience while it could still see it, and the owner |
| `vlog_group_left` (`VlogGroupLeft`) | who is not in a group chat any more that had vlogs of others |

## Notifications

| Kind | Recipient |
|---|---|
| `moments.prompt` | everyone of the region who takes prompts and has no day of that date; no actor; collapsed |
| `moments.reaction` | the moment's owner; actor the reactor; collapsed per moment and reactor; later ones in an hour arrive silently |

Notify files both under its `moments` category ("いまの瞬間", high delivery
priority: the window is two minutes).

## Background work

- Timer `moments.plan` (`Moments::plan`) — maps every time zone to its band, draws today and
  tomorrow of each band, queues `moments.prompt` for every due day not
  queued yet, in the transaction that says it is (`queued_at`).
- Job `moments.prompt` (`PromptJob { day_id }`, several attempts; also queued by
  `SendPromptNow`) — `Moments::send_prompt`.
- Job `moments.vlog.expire` (`ExpireJob { vlog_id }`, queued with the vlog, due
  24 hours later) — `Moments::expire_vlog`: emits `moments.vlog.expired`,
  unless the vlog was deleted.
- Job `moments.vlog.day` (`DayJob { video_id }`, media role, one at a time in a process, at most 30 minutes) —
  `Moments::join_day`: makes a day's video ([`Media::join_videos`](media.md#for-other-domains)). It encodes the day's
  length twice: 24 clips (36 seconds) took 16 seconds on a server with a hardware encoder and became 15 MB.
- Timer `moments.purge` (`Moments::purge`, hourly) — deletes for good what was kept for reports
  past the evidence period: deleted moments with their reactions, replaced or
  taken-back reactions, deleted vlogs (`Moments::purge_vlogs`); uploads
  released, `subject.deleted` emitted. Also the days' videos older than 24 hours, with their files.

## Registrations

- Subject `SUBJECT_TYPE_VLOG`: comments (its replies) and reactions while it is
  live; its link is `/vlog/<id>`. On the map as `vlog.posted`, for a token with
  `moments:read`.
- Subjects `SUBJECT_TYPE_MOMENT` and `SUBJECT_TYPE_MOMENT_REACTION` (no comments
  or engagement reactions). For a report a moment resolves also after its
  deletion or its day, for its owner and everyone it was shown to unlocked; a
  reaction also after it was replaced or taken back, for the reactor, the
  moment's owner and everyone the moment was shown to; until the purge.
- Exporter `moments`.
- Stamps sent as reactions are recorded with `SendContext::Comment`.
- Media holders `moments:moment:<id>`, `moments:reaction:<id>`,
  `moments:realmoji:<user>:<emoji>` and `moments:vlog:<id>`.
- One moment per person and day (`UNIQUE (user_id, day_id)`; a deleted one keeps
  its row until the purge) and one live reaction per person and moment (a
  partial unique index with a per-pair advisory lock around replacing it).
  `moment_days` and the region's current day change only under the day's row
  lock.

## Settings

`TOKULY_MOMENTS_*`: the on-time window and upload grace, the local hours the
prompt may fall in (a band is more than four hours wide, so the span must be
larger), the planner interval and the evidence period. Defaults are in
`tokuly.example.toml`.
