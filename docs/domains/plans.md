# plans — ひま・あそぶ予定・日程調整・記念日

Crate `tokuly-plans`, migrations `2000_plans.sql` to `2008_plans_on_maps.sql`, API `tokuly.plans.v1` (`FreeService`, `PlanService`, `PollService`,
`AnniversaryService`, `CalendarService`), realtime `PlansEvent`. Depends on `identity`, `social` and `media` (covers).

Everything here is among friends, except the plans of a community, which are for whoever that community lets in
([A plan and its circle](#a-plan-and-its-circle)). Nothing is indexed for search. The "ひま" status (free now,
today, this weekend, with a note, window and audience: friends, best friends or chosen people; friends answer
「あそぼ!」 in one tap; expires by itself; a friend's pin on the [map](geo.md#behaviour) wears it, and its area opens there), plans (time or "to be decided", place or online address, cover, invitees, the answers 行く / たぶん / 行けない / 気になる
with a comment, a waiting list, check-in, reminders, a checklist, a cost split 割り勘), date polls (調整さん: candidate slots, ○ △ ×, finalizing
turns the poll into a plan), countdowns and anniversaries ("days since" with milestones for friendships and couples),
and the calendar of what is coming: everything a person has with a date, of every domain, in one month.

## A plan and its circle

**There is one thing, the plan (予定). Its circle of people is either friends one names, or a community**
(`Plan.community`); a community's event is a plan whose circle is that community, and there is no other kind of event.
Whatever one has, the other has: cover, online address, waiting list, check-in, checklist, split bill, comments. The
circle is chosen when the plan is made and never changes.

| | Among friends | In a community |
|---|---|---|
| Who sees it | the people in it | whoever the community lets read it: the community domain says |
| Who answers it | the people in it, asked by the host or a co-host | its members, unless they are timed out; nobody is invited (`OF_A_COMMUNITY`) |
| Who makes one | everybody, with friends | who the community lets plan |
| Who edits and calls it off | the host and the co-hosts | the host, and the community's staff |
| Who deletes it | nobody: it is called off, and stays readable (`OF_FRIENDS`) | the host, and the staff; it is kept for the retention |
| Who sees who comes | the people in it | who may open the community's member list |
| Who checks people in | the host and the co-hosts | the host, and the staff |
| Notices | `plans.*` | `community.event_update`, `community.event_reminder`, by the member's [level](community.md#notification-levels-and-comments) |

- **The community's rule is asked for, never copied.** `circle::Communities` is what this domain needs of the domain
  that keeps communities, which plugs itself in (`Plans::plug_in_communities`). `circle_of` asks it on every call, for
  the person who asks: membership, roles, a timeout, a closed door, site moderation's looks. No query of this domain
  decides from a table of its own who is a member. The answer is read before a transaction opens and handed into it.
- **What the caller may do is in the plan** (`Plan.my_rights`: run, cancel, delete, answer, see who comes). A client
  asks nothing else to decide which buttons it has.
- **`Plan.participants` of a community's plan** has the host, the caller, the first few who are going, and whoever its
  checklist and split bill name. The whole list is `ListPlanParticipants`, page by page, for who may read it.
- **A community's plan may have a host who never answered it** (events that became plans kept the answers there were).
  They are its host by `plans.host_id`: `participants` has them with `RSVP_UNSPECIFIED`, they run it, and are neither
  counted, listed, reminded nor checked in until they answer. Whoever runs a plan may claim things of its checklist
  without an answer; the claims end when they leave or their account is erased.
- **`ListPlans`** has a person's own plans and those of the communities they are in; `ListCommunityPlans` has one
  community's.
- **The waiting list** is in the order people joined it. A place that comes free goes to the first in it, who is told.
- **Check-in**: `GetCheckInCode` gives who runs the plan a code that changes with the time
  (`TOKULY_PLANS_CHECK_IN_CODE_SECONDS`), `CheckIn` takes it from somebody who came, `CheckInParticipant` ticks them off by hand.
- **Rewordings of a community's plan are kept** for its staff and site moderation
  ([removed and edited content](community.md#removed-and-edited-content)).
- **A token reaches the plans of a circle by that circle's scope**: those among friends with `plans:read` / `plans:write`,
  those of a community with `community:read` / `community:write`. A token with one of them lists only what it reaches,
  and gets `INSUFFICIENT_SCOPE` for the rest.
- **An event's old address leads to its plan.** An event kept its ID as it became a plan, so `/g/<handle>/events/<id>`
  is `/plans/<id>` in either app, and a link to it anywhere is the plan's card, for whomever the page opens for (a
  block between two people in the plan takes away neither).

## Behaviour

- **Blocks are silent and equal to unfriending.** Inside this domain a block does exactly what the end of a
  friendship does, and nothing the blocked person could see: a plan or poll shared by two people in a block keeps
  both, listed in `Plan.participants` like everyone else, with no marker. No notification goes between them (plan
  changes, answers, settlements; a plan's reminders do not reach someone in a block with its host). Nobody is brought
  into a plan whose host they are in a block with (a co-host's invite just reports that friend as not invited).
  Lists of things addressed to one person leave the other out (`ListFreeAnswers`, `FreeStatus.answer_count`,
  counters, birthdays).
- **Suspended and deleted accounts.** A suspended account's status is shown to nobody while the suspension lasts; its
  plans, polls and counters stay, since others share them. A deleted account is removed as described under
  `identity.user.deleted` below.
- **What an answer gives away.** What the caller may not see is reported as not found with the reason of something
  that does not exist: a status whose audience excludes the caller, an unshared countdown, a poll they were not
  invited to, a plan they are not in. A couple invitation whose sender has joined another couple is withdrawn like any
  withdrawn invitation (`ANNIVERSARY_NOT_FOUND`); `ALREADY_IN_COUPLE` only ever speaks about the caller.
- **Best friends** come from `tokuly_social::graph::friend_link` (since when, and whether a friend is one of the
  user's best friends), served from social's cache. The best-friends audience is checked one pair at a time, so such
  a status is pushed only to friends who opted in to alerts (at most the 100 most recent requests are checked), and an
  answer can lag a changed ranking by a few minutes (cached).
- **Birthdays** are identity's (`users.birthdate`, `birthday_visible_to`), read through
  `tokuly_identity::birthdays::shared_birthdays`. `AnniversaryService.UpdatePlansSettings` (`share_birthday`) is the
  switch on this domain's screen and writes identity's setting (on: friends, or everyone when it already was; off:
  nobody). Only month and day are returned here.
- **Attendance** (the activity entry `plans.attended`) counts once per plan, only for plans that existed before they started (one
  written down afterwards to split a bill counts nobody), and a plan moved to another day after counting is not counted
  again.
- **A plan at a point is on the map and in a reel** (`crates/plans/src/on_map.rs`), for the friends of whoever's reel it
  is who may open the plan, and nobody else. Until it is over it is in the reel of who made it, and when it is over in
  that of each who was there (the mark of *Attendance*; in a community, who checked in), within the reel's hours. A
  place in words alone, and a plan that was called off or deleted, are in none. Each has a
  [`Where`](geo.md#where-things-happened), `plans.where_id` and `plan_participants.attended_where_id`; they follow the
  plan's place, also when it is over, and go with it. Who checked in to a community's plan is for who runs it, there as on its page.
  The entries in the activity log about the same stay their owner's alone: a map reads none of them.
- **The cost split cannot be used against someone.** An expense names only people who are going, as payer and share
  holders (`PAYER_NOT_GOING`, `SHARE_NOT_GOING`); nobody is kept in a plan by a share they did not agree to
  (`HAS_EXPENSES`). A transfer is recorded only by its receiver, only up to what is owed between the two
  (`AMOUNT_EXCEEDS_BALANCE`), so a debtor cannot declare a debt paid. Taking a transfer back keeps the row with who and
  when (`removed_settlements`) and notifies the payer. Money is in the currency's minor unit and currencies never mix.
- **Leaving.** `LeavePlan` is for good: later invitations skip the person without a notification. `LeavePoll` removes
  the caller and their answers; the creator cannot invite them again, but through the link of an open poll they can
  come back; `RemovePollParticipant` takes someone out until they are invited again. A poll takes no answers after its
  deadline whether or not the worker has closed it, and its link can be switched off in any state.
- **Concurrency.** A request holding a transaction uses only that transaction's connection; what has to be asked of
  social or identity is asked before it starts (`tests/concurrency.rs` calls every locking RPC more often at once than
  the pool has connections). Everything that changes a plan runs under its row lock, everything that changes a poll
  under the poll's: two people cannot take the last place, a poll becomes one plan however often it is finalized.
  Per-account unique or limited state (the one free status, alerts, countdown pins, counters, the one couple) uses
  transaction-scoped advisory locks.
- **A plan's place says only where.** One that was found by meeting halfway on the map
  ([geo](geo.md#meeting-halfway)) is a place like any other: the request has no field for how it was found or for whose
  position went into it, and none is to be added.
- **The calendar has everything with a date.** `GetCalendar` answers with the plans not declined, the plans
  of a community they answered 行く or たぶん or wait for a place in, the deadlines of open polls, countdowns, milestones and birthdays,
  and with what the other domains have: their exams, their assignments not done, and the audio rooms and streams planned for a time that they host or asked
  to be reminded of. Each domain says itself what is the caller's and what they may see now (`DatedSource`,
  [below](#for-other-domains)); the calendar adds no rule of its own, and an API token sees of another domain only what
  its scope for that domain reads. What lasts several days (`end_date`) is on each of them, so a day in the middle of a
  trip does not look free. The clients draw each kind with its colour, dot and chip (`CALENDAR_KINDS` in
  `packages/core/src/plans/calendar.ts`).
- **Rate limits** are per account and refused with `RATE_LIMITED`; changes of a plan's time or place (each notifies
  everyone in it) are limited per plan. Values are in the code (`plans:*` keys).

## For other domains

- `Plans::plans_for_assistant(user_id) -> AppResult<Vec<AssistantPlan>>` — the user's plans that are not over, as
  title, time, place and their own answer only (no other people, descriptions or comments), for their own assistant
  (Tokuly Bot, with their leave). A plan keeps, per field, everyone who ever wrote its title or place, former
  organizers too, so their words leave only with all their consent and past no block (chat withholds them). A block
  does not take the plan itself out: what is missing would tell about it.
- `tokuly_core::dated` — a domain that has something with a date registers a `DatedSource` with `core.dated` (school,
  spaces and live do), and it is in the calendar: with its title, when it is, and the page it opens. A new kind
  gets a `dated::Kind`, a `CalendarEntryKind` and its colour.
- `circle::Communities` — implemented by the community domain: who may read, answer and run a community's plans, who
  hears of them, what goes into its log. `Plans` answers it with what it asks of its plans (`community.rs`): their number,
  what a closed community, an erased member or the end of the retention does to them.
- `tokuly_core::outings` (`OutingSource for Plans`) — a plan's place, whether it is still ahead, and who is in it and has
  not declined, for [trips to a plan](geo.md#on-the-way-to-a-plan). Geo decides who sees the way.

## Events

Payload structs are in `tokuly_plans::events`; all are written in the transaction of the change. None carries
user-written text or a position.

Emitted:

- `plans.plan.created` — a plan was created by `CreatePlan`, or by finalizing a poll (`poll_id` set). `starts_at` is
  null while the time is to be decided.
- `plans.plan.people_changed` — who is in a plan and has not declined changed, or the plan is gone. It names the plan
  only; the payload is in `tokuly_core::outings`.
- `plans.plan.map_changed` — a plan with a place was made, edited, called off or is over, or its community closed: open
  maps ask again. It names the plan only.
- `subject.deleted` — a plan was deleted (`SUBJECT_TYPE_PLAN`): its host's account was erased and nobody was left to
  take it over, or a community's plan was emptied after the retention. A cancelled plan stays readable and is not
  announced.

Consumed (durable consumer `plans`, `Plans::handle_event`; idempotent, and judging by the state found rather than by
arrival order: an event about a restored friendship changes nothing, one about a lifted block counts as the end of the
friendship, one about a missing row is not an error):

- `identity.user.deleted` — deletes the user's status, answers, alerts, countdowns, counters, polls, poll answers and
  settings, and takes them out of others' chosen audiences. Plans they hosted pass to a co-host (else someone going,
  else anyone); a plan with nobody else is deleted. Their participation is deleted, except where they are part of a
  cost split: the row stays as a declined guest without comment so the others' balances add up.
- `social.friend.removed` — the two leave each other's audiences (chosen friends of a status or countdown, free alerts,
  「あそぼ!」 answers); unanswered plan invitations between them are withdrawn; each leaves the other's polls with their
  answers; counters and couple invitations end. Plans they both answered keep both.
- `social.user.blocked` — exactly the same, so nothing tells a blocked person from an unfriended one.
- `admin.content.removed` — `SUBJECT_TYPE_PLAN`: the plan disappears for everyone in it (`PLAN_NOT_FOUND`), its
  reminders are dropped. A community's plan is kept for the retention, and for as long as the takedown can be reversed;
  the takedown is in the community's log.
- `admin.content.restored` — `SUBJECT_TYPE_PLAN`: the plan is back with its people, cover, checklist, split and the
  reminders still ahead, unless it had been deleted before the takedown or its community has closed since. A
  community's log says so (`CONTENT_RESTORED`).
- `media.asset.deleted` — the cover is cleared.

## Realtime

A community's plan is announced to whoever has the community open, as
[`plan_changed`](community.md#realtime) with IDs only, and to nobody else here. The rest is `PlansEvent`, always user-scoped; plan and poll events carry IDs and counters, never names or comments, so the same
event is right for every participant.

| Event | Sent to | When |
|---|---|---|
| `free_status_changed` | friends in the status's audience | A status was set or ended early; people who saw the previous status and are not in the new audience get the "ended" form. Not sent when a window runs out. For the best-friends audience only friends who asked to be told. |
| `free_answer` | the status owner | Someone answered 「あそぼ!」. |
| `plan_changed` | participants | `INVITED` to new invitees; `UPDATED`, `CANCELLED`, `PARTICIPANTS` to everyone in the plan; `REMOVED` to someone who left, was removed, lost a pending invitation or whose plan was taken down. |
| `plan_rsvp_changed` | participants | An answer changed (one event per person, also waitlist promotions), with the new counts. |
| `checklist_changed`, `expenses_changed` | participants | A checklist item or an expense changed; a transfer was marked done or taken back. |
| `poll_changed` | participants | Live tallies after every answer; status changes; `details_changed`; `deleted` (also to someone who left or was taken out). |
| `anniversary_changed` | the other person of a counter | Started, invited to, accepted, changed or ended; a declined invitation is not pushed to its sender. |

## Notifications

Inbox + push unless noted. Notifications never go between two people in a block; everything that notifies another
person is limited per sender, invitations also per recipient.

| Kind | Recipient | Notes |
|---|---|---|
| `plans.nudge` | owner of a free status | 「あそぼ!」, once per sender and status |
| `plans.friend_free` | friends who opted in (`SetFreeAlert`) | A friend they asked about set a status they may see; at most once per window and once an hour per friend |
| `plans.invited` | each invitee | actor = whoever invited |
| `plans.updated` | participants who have not declined | only when time or place changed |
| `plans.cancelled` | participants who have not declined | |
| `plans.rsvp` | the host | actor = the participant |
| `plans.promoted` | someone moved up from the waitlist | no actor |
| `plans.reminder` | participants going or maybe | the day before and N minutes before the start, each once per start time (a new start time sends again); actor = the host |
| `plans.settled`, `plans.settlement_removed` | the payer of a transfer | the receiver marked / took back the transfer |
| `plans.poll_invited` | each invitee | |
| `plans.poll_answer` | the creator | each participant's first answer |
| `plans.poll_reminder` | invited people who have not answered | once automatically, and on `RemindPollParticipants` |
| `plans.poll_closed` | the creator | closed at its deadline; no actor |
| `plans.countdown` | the owner | on the morning of the day, in the owner's time zone |
| `plans.counter_started` | the friend | inbox only |
| `plans.couple_invite`, `plans.couple_accepted` | the invited friend / the inviter | |
| `plans.milestone` | both people of a counter | 100/200/300/500 days, every 1000 days, half a year, every anniversary; on the morning of the day in the recipient's own time zone, once per milestone |

Activity entries (`Private`, every person gets one in their own log naming the others, so visible to participants
only): `plans.created` (the host; subject `SUBJECT_TYPE_PLAN`, invitees) and `plans.attended`
(everyone who was going, when the plan is over), both with the plan's place as a named place
([`Where`](geo.md#where-things-happened)): nobody checked that they went.

## Background work

`Plans::spawn_workers` starts the event consumer and the timer `plans.due`, which calls `Plans::run_due_work` every
`TOKULY_PLANS_WORKER_INTERVAL_SECONDS`. A pass, in order: delete ended free statuses; day-before reminders (for a plan
on a day without a time, the evening before at `TOKULY_PLANS_DAY_BEFORE_HOUR`); "soon" reminders
(`remind_minutes_before`); attendance (the activity entries, at the end, or 3 hours after a start
without an end); poll deadlines (close, `plans.poll_closed`); poll reminders (24 h before the deadline, or 48 h after
creation without one; once per poll); countdown notices (`TOKULY_PLANS_MORNING_HOUR` on the day; yearly ones are
rescheduled); milestone notices (the earlier of the two people's mornings).

Each row that is due is claimed (`FOR UPDATE SKIP LOCKED`) in a transaction of its own, so several workers can run and
one that fails keeps no other from its turn; a `*_due_at` column is cleared or moved in the same transaction that
sends. Nothing is sent late: a reminder that would come after the start,
or a "today" notice after the day, is dropped.

## Registrations

- **Subject** `SUBJECT_TYPE_PLAN` (owner = host, path `/plans/<id>`): a plan resolves for its participants;
  interactions are off once it is cancelled; `comment_count` is kept on the plan. It also resolves, with interactions
  off and under the title they last saw, for people who *were* in it (`plan_past_participants`: removed, gone by their
  own choice, or uninvited by a friendship's end or a block), so a plan stays reportable for everyone it was shown to.
  A plan a moderator took down resolves for nobody. Polls and "ひま" notes are reportable only through their author's
  profile, and a "ひま" note has no subject type.
- **Subject** `SUBJECT_TYPE_DATE_POLL`, by its ID or short ID: only the card of a link to a poll, with the days it asks
  and how many answered. It is there for whom the poll's page opens (`Plans::find_poll`). It names no owner, so that
  the card goes by that page alone: a block between two people who were both asked leaves the poll, and so its card, to
  both; one with whoever made it takes the other out of the poll, with their answers, and page and card go together.
  No comments, reactions or reports.
- **Profile cards** (shown to the owner and friends only): `plans.free` while the owner has a status and the viewer is
  in its audience; `plans.anniversary` for a couple counter both partners chose to show; `plans.countdown` for up to
  three pinned countdowns, nearest first. The last two are lines of the profile's one あと◯日 card, with school's
  `school.exam` ([`ui.md`](../develop/ui.md)).
- **Upload purposes** of a cover: `COMMUNITY_BANNER`, `BANNER`, `CHANNEL_BANNER`, `NOTE_IMAGE` or `THUMBNAIL`.
- **Data exporter** `plans`.

## Settings

`TOKULY_PLANS_*`: the participant cap of a plan or poll, how long "free now" lasts, the worker interval, the local
hours of the day-before and morning notices, and how long a check-in code is shown. Keys and defaults are in `tokuly.example.toml`.
