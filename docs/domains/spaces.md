# spaces — たまり場（音声ルーム）

Crate `tokuly-spaces`, migrations `22xx`, API `tokuly.spaces.v1`
(`SpaceService`, `GroupRoomService`, realtime `SpacesEvent`). Depends on
`identity`, `social`, `chat` and `invites`.

Drop-in audio rooms on LiveKit: Twitter Spaces for public talk, an always-on
Discord-style voice room for every group chat (たまり場).
Audio runs through `tokuly_core::livekit` (`core.livekit`, settings
`TOKULY_LIVEKIT_*`). Without them the RPCs that need audio answer
`AUDIO_NOT_CONFIGURED` and everything else works.

## Behaviour

- A room has a title, tags, an audience (public, friends, invited), a host,
  co-hosts, speakers on stage and listeners. People raise a hand, are invited
  to the stage, muted, removed or banned; emoji bursts; a pinned note or link;
  scheduled rooms with reminders. A person is inside one venue at a time.
- Going live (`CreateSpace`, `StartSpace`) puts the host inside and answers
  with audio credentials. A token enters with `spaces:join`, as the person could:
  a space as they may (`JoinSpace`, `CreateSpace` for one on the spot,
  `StartSpace` for one they planned, `RespondToStageInvite`) and the room of a group they are in (`JoinGroupRoom`,
  which asks for `chat:read` too), with the
  rules and the audio credentials of anybody else. It leaves by closing the
  connection, or with `LeaveSpace` and `LeaveGroupRoom` (`spaces:join` or
  `spaces:write`). Planning a
  room (`ScheduleSpace`) hands out none and works without LiveKit. A token plans
  with `spaces:schedule`; `spaces:write` changes, calls off, moderates and invites,
  and never spoke of announcing a new room, so the two are asked for apart. Both
  RPCs count against one limit of new rooms per host.
- **The room of a group** (`group_rooms.rs`). The group chat is the one lasting set of friends, and its voice room is
  kept here under the group's ID. It is open whenever somebody is inside, everyone inside may talk, and it never rings;
  who is inside shows on friends' lists and the map. Its page is the [group's](chat.md#behaviour).
  - Who is in the group, who runs it, how it is called and who may enter is [chat](chat.md)'s, asked each time and never
    copied. This domain stores who is inside, who silenced the room and what a report needs. Whoever was asked into the
    group and has not answered may look at the room and not enter it.
  - A group gets its row when its room is first of use: entered, reported, or made as a たまり場 (`asks_first`).
    Anonymous and secret groups have none (`CONVERSATION_NOT_FOUND`).
  - Whoever leaves the group is out of the room by the chat domain's event. Entering asks for the membership under the
    room's lock, which that event waits for, so nobody is left inside.
  - **Silencing the room is apart from muting the group's messages**, so one can hear of messages and not of who came by.
  - **A takedown closes the room and nothing else** (`closed`, `GROUP_ROOM_CLOSED`), and its reversal opens it again: a
    group's messages are reported as messages, and one bad evening in the voice room is no reason to take them from everybody.
  - Whoever left the group, was removed, or was asked and did not come may still report the room, and so may everyone
    who was in a group that is gone, for the evidence period.
- [Links](invites.md) invite to a room, made by whoever may invite there by name,
  and let in whom they could invite. What takes that right away (leaving, being
  removed or banned) ends the links made with it in the same transaction.
- Live-now among friends and trending public rooms; notifications when a
  friend opens a friends room or invites you. Nobody else hears of a public
  room.
- **Who can see who is inside.** The stage is visible to everyone who may see
  the room, ordered by role and by when people came on it. The audience is
  listed only to people inside and to moderators; the past only to people who
  were inside (to moderators everyone who left, to others only departures from
  the stage). Non-moderators do not get people on either side of a block with
  them, and listeners who hide their online status are counted
  (`hidden_count`), not named.
- **Hidden listeners** (in the audience, not sharing their online status) are
  named only to the room's moderators and themselves. Everyone else, including
  anyone following `space:<id>` (no sign-in needed for a public room), learns
  at most that somebody did something:
  - A hand raised while hidden, and its lowering, dismissal, a declined stage
    invitation or leaving with it up, is pushed to moderators and the person
    only; the topic sees `counts.hand_count` move. An end of a hand is
    announced to the room only if it went up in plain view and its owner still
    shares their status.
  - Emoji bursts never name their sender; the sender's client recognises its
    own by the random `nonce` it sent.
  - Nothing from a hidden time comes out later: to non-moderators `joined_at`
    is when someone came on stage (unset for listeners) and the audience is
    ordered by ID, not by arrival. "Friends in rooms" and the profile card
    follow the same rule.
  - From the moment someone is on stage, or shares their status, the normal
    events apply; stepping down is announced, what follows is not.
  - Not hidden by design: inviting a friend names the inviter to the invitee
    they chose.
- On LiveKit, listeners connect as hidden participants; the stage is visible.
  Promotion and demotion switch it on the open connection.
- A ban hides the room from the banned person (`SPACE_NOT_FOUND`, no listing,
  no new subscription to `space:<id>`) and ends the subscription they had.
- **Tokens and removal.** LiveKit hands every connected client a token valid
  for minutes with the permissions of that moment and the open-source server
  has no revocation, so someone removed, banned or demoted can reconnect with
  what they held. So the LiveKit webhook cuts a connection without a seat
  about a second after it becomes active, the timer does the same for what the
  webhook missed and corrects permissions that do not match the role, and ended
  rooms and emptied rooms of groups stay under comparison for the lifetime of such a
  token.

## Who is together right now

`ListTogether` answers with every place somebody the caller knows is in and the caller may enter: rooms, those of groups
too, study rooms, watch parties and group calls. A study room or a watch party is also found by whoever started it or was
asked into it, for as long as it is open and with nobody else inside too. Each domain says of its own places which those are and who is named in
them (`TogetherSource`); the list adds no rule, puts friends first in each place and the places with the most friends
first, and shows an API token another domain's places only with the scope that reads them there.

The page of a room and the screen of a call lead to the map (「マップで見る」, `roomOnMap` in `@tokuly/core/actions`), at
the viewer's friends in it (`/map?room=<id>`; a call of two is in no list and opens at the other one). The entry keeps its
place, dimmed, while none of them is on the viewer's map.

| Place | Listed for | Who is named |
|---|---|---|
| Room | whoever may enter, when a friend is inside: on the stage, or listening and sharing that they are online | those friends |
| Voice room of a group (`HANGOUT`) | the members of the group, when somebody else is inside; a token needs `chat:read` | everybody inside, as on its page |
| Study room | whoever opened it or is invited to it (`school_rooms.host_id`, `school_room_invites`), and may enter; and whoever may enter, when a friend is inside and the room is a friend's or the friend shows that they study | everybody inside, as in the list of rooms |
| Watch party | who is in it with somebody else, and whoever started it (`watch_parties.created_by`) or was invited to it (`watch_party_invites`) and may watch the video | everybody in it to those in it, the host to the others, as on the page of the invitation |
| Group call | the members of the group | everybody connected, as in the group |

A call of two people rings and is not listed.

A place says which group it is of (`group_id`): the group whose voice room or call it is, or the one a study room or a party
was started from, which their domains keep (`school_rooms.group_id`, `watch_parties.group_id`). It is told only to whoever
is in that group, since an invitation reaches others too, and to a token only with `chat:read`. The group's page shows its
parties and study rooms out of this list (`startedFrom` of `@tokuly/core/spaces`): it has no call and no rule of its own, so
nobody finds there what the list does not show them.

## For other domains

- `tokuly_core::together` — a domain where people can be together registers a `TogetherSource` with `core.together`
  (spaces, school, video and chat do), and its places are in the list of who is together
  ([below](#who-is-together-right-now)). A new kind gets a `together::Kind` and a `TogetherKind`.

`Spaces::with_livekit(core, identity, cfg, livekit)` builds the domain around a
given LiveKit client (tools and tests). `handle_event`, `reconcile`,
`reconcile_venue`, `settle_rooms` and `sweep` are public for the workers and
tests.

## Events

Payload structs live in `tokuly_spaces::events`; `audience` is
`SpaceAudience` as its number. Each is written in the transaction of the
change.

Emitted:

- `spaces.room.started` — a room went live (created on the spot, or a
  scheduled one started); actor is the host.
- `subject.deleted` — a room was purged (`SUBJECT_TYPE_SPACE`), by
  the sweep after the retention or evidence period. A room its host deleted
  and that of a group that is gone stay reportable until then and are not announced
  earlier.

Consumed (durable consumer `spaces`; every handler gives the same result for a
duplicate, and the two about a state that can be undone look at the current
state, so late news of a lifted suspension or block does nothing):

- `spaces.room.started` (own) — fan-out: `spaces.reminder` to everyone who
  asked, `spaces.started` to the host's friends for a friends room; once per
  room and not more often than a pause per host.
- `chat.conversation.created`, `chat.member.left`, `chat.invitation.ended`, `chat.group.ended` — what a group's room
  follows (above). News of a leaving that comes after they are back in the group does nothing.
- `identity.user.deleted` — the account's live room ends, its rooms are deleted,
  every trace in other rooms and in those of groups goes.
- `identity.user.banned` — while suspended: the person leaves whatever they
  are inside, their live room ends and their upcoming rooms are cancelled
  (`ACCOUNT_CLOSED`, shown to others as `HOST_LEFT`).
- `social.user.blocked` — in what the blocker runs, the blocked person is
  removed (room, invitation, co-host role); in what the blocked person
  runs, the blocker leaves and nothing else changes there, so the block
  stays silent. Reminders never fire. A group keeps both, as every group does.
- `admin.content.removed` — `SUBJECT_TYPE_SPACE`: a live room ends
  (`MODERATION`), an upcoming one is cancelled, a group's closes. `admin.content.restored` opens a group's again.

## Realtime

`SpacesEvent` on topic `space:<space id>`, guarded: whoever may see the room
may follow it (public rooms: anyone, also without signing in). Subscriptions
end when that does (`ServerFrame.unsubscribed`,
[realtime](realtime.md#ending-subscriptions)): whoever leaves the room for any
reason, is banned (also while away) or loses an invitation is re-checked; a
block and an unfriending re-check the two people's `space:` subscriptions; a
narrower audience and a hand-over (a friends room follows the new host's
friendships and blocks) re-check every subscriber; a deleted room closes the
topic.

| Event | To |
|---|---|
| `space_updated` | topic: started, ended, handed over, title/tags/audience/schedule/pin changed |
| `participant_updated` | topic; for the hand of a hidden listener only moderators and the person |
| `participant_left` | topic (stage and announced hands), moderators for a hand only they saw, the person when it was not their doing |
| `counts` | topic: head count, every change up to a size, then throttled |
| `reaction` | topic: emoji burst without its sender, with the sender's `nonce`; not stored and throttled per room |
| `speaker_muted` | topic |
| `stage_invitation`, `space_invitation` | user: invited on stage / to a room, or withdrawn |
| `group_room_presence` | the group's members: someone entered or left its room |
| `group_room_updated` | the group's members: a moderator closed its room, or it is open again |

## Notifications

| Kind | Recipient |
|---|---|
| `spaces.started` | friends of the host (friends rooms only); actor host; collapsed per room |
| `spaces.reminder` | who asked to be reminded; the host at the planned time (no actor) |
| `spaces.invited` | invitee of a room; actor inviter; limited per inviter and invitee a day, later invitations arrive silently |
| `spaces.hangout_joined` | members of the group who are friends of the first person inside and did not silence the room; not more often than a pause per room; never urgent |

Notify files these under its `spaces` category ("ルーム", high delivery
priority: a room is happening now).

Activity entry `spaces.started` (public) when a public room starts. Search
documents of kind `space` for public rooms that are upcoming or live, removed
when they end, are cancelled or stop being public.

## Background work

`Spaces::spawn_workers` runs two timers.

- `spaces.reconcile` (every `reconcile_interval_seconds`): `reconcile`, then `settle_rooms` — compares live rooms, open rooms of groups and
  rooms that just ended or emptied with LiveKit: removes people
  who are not connected (after a connect and reconnect grace), cuts
  connections of people who are not inside, repairs permissions; then hands
  rooms whose host stayed away to a co-host or ends them, and ends empty
  rooms.
- `spaces.housekeeping`: `sweep` — host nudge at the planned time, cancels rooms nobody started,
  closes LiveKit rooms left open, purges old records.

## Registrations

- Subject `SUBJECT_TYPE_SPACE` (rooms, and those of groups under the group's ID). Resolves for whoever may
  see the room and for everyone who was ever inside or invited, also after a
  removal, ban, block or deletion, so it stays reportable.
- Profile card `spaces.in_room` for friends who could enter the same room, that of a group for a
  token with `chat:read` only; exporter `spaces`.
- HTTP `POST /spaces/livekit/webhook` (`Spaces::http_routes()`): LiveKit's
  webhook, verified with `core.livekit.verify_webhook`. Any event about one of
  this domain's LiveKit rooms (`tokuly-space-<id>`, and `tokuly-hangout-<id>` of a group)
  triggers a comparison of that venue with LiveKit a second later; the event
  itself is never trusted, so duplicates and reordering are harmless. Events
  about other rooms (chat calls) are answered `200` and ignored. The server
  merges the route outside the auth middleware, and the edge
  (`infra/caddy/Caddyfile`) answers `404` for it: LiveKit reaches the API
  inside the stack. LiveKit is told the URL in `infra/livekit/livekit.yaml`
  (compose) or by `tools/dev/infra.sh` (native), and the key that signs the
  calls is `LIVEKIT_WEBHOOK_API_KEY`, set next to `LIVEKIT_KEYS` because
  LiveKit refuses to start unless it names one of its keys.
- Every change to a room happens under `FOR UPDATE` on its row;
  entering takes a per-person advisory lock. Rows stay after people leave and
  deletions are flags (`left_at`, `deleted_at`, `revoked_at`), so reports and
  evidence survive.

## Settings

`TOKULY_SPACES_*`: stage, co-host and listener limits, host, empty, connect
and reconnect grace, the reconcile interval, token lifetime, scheduling limits,
retention and evidence periods, announcement pauses and emoji throttling.
How many people a group's room holds is the group's own limit. Defaults are in `tokuly.example.toml`; rate limits are in the
handlers.
