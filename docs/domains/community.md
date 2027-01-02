# community — コミュニティ

Crate `tokuly-community`, migrations `2300_community.sql` to `2321_community_waiting_events_lead_to_pages.sql`, API `tokuly.community.v1` (`CommunityService`,
`CommunityBoardService`, `CommunityModerationService`, `CommunityDiscoveryService`),
realtime `CommunityEvent`. Depends on `identity`, `social` (friends, blocks), `media` (icons, banners, post images),
`plans` (its calendar), `stamp` (stamps in posts) and `invites`.

Places for a class, a club, a game, an 推し, a neighbourhood, a study group, a tech topic: members with roles,
boards (channels holding threads and replies, optionally anonymous), plans its members answer, announcements and the
community's own safety tools. Discovery by category, tag, trend, and from friends and school.

## Behaviour

- **Visibility.** Public: anyone reads and joins. Restricted: anyone sees the front page; joining takes the staff's
  approval or an invite (link, QR, code). Hidden: exists only for its members; invite only.
- **Roles.** Owner, admin, moderator, member. Who may do what is one table in `crates/community/src/permissions.rs`;
  a member only ever acts on members of a lower role. Responses with a `viewer` block tell the client what the caller
  may do.
- **Site moderation.** Accounts with the site-wide `moderator` (or `admin`) role read every community, hidden ones
  included, and may look up the author of an anonymous post. They hold no other community permission. Only calls that
  read one community ask for the role, last of all (`Caller::reading_with`), and what it opens is in the audit log
  ([looks of staff](admin.md#behaviour)); a moderator who is a member reads as one.
- **Invites** ([kept with every room's](invites.md)) are their creator's word and do not outlive their standing: an invite works only while its creator is a
  member who may still invite. They are revoked when the creator leaves, is removed or banned, or is demoted below the
  right to invite; turning "members can invite" off disables members' invites until it is on again.
- **Reports hide posts.** For threads and replies, a report counts once per reporting member who joined before the
  post was written (fresh accounts cannot gang up on a post). At the community's threshold (or the server default) the
  post is hidden pending review, exactly once. Not counted: outsiders, the author. Never hidden: named posts of the
  staff and posts the staff already restored. Nobody reviews their own post (`CONFLICT_OF_INTEREST`).
- **Muted words change one at a time** (`AddMutedWord`, `RemoveMutedWord`), under the lock of the community's row: two
  moderators editing at once lose nothing of each other's. The log names each word; what changes nothing is not logged.
- **A mini app's card** ([mini apps](../develop/miniapps.md#cards-and-the-store)) stands in place of the body of a thread
  or a reply (`mini_app_card`); the server writes `body` from it. The word filter reads what its buttons say too, also
  when only the title is edited, and so does the staff in earlier versions. Its words mention nobody.
- **Staff exemptions.** In named channels the staff's posts skip slow mode, the word filter and auto-hide; in
  anonymous channels they do not, since a post that sails past the filter would be known to be the staff's.

### Its plans

**A community's event is a plan whose circle is the community** ([plans](plans.md#a-plan-and-its-circle)). The plans
domain keeps it, with everything a plan has; this domain keeps none of it and has no event of its own. What it says is
who (`plans.rs`, `circle::Communities`), from the same table and the same checks as for its boards:

- **Seeing** a plan is reading the community: anyone for a public one, members otherwise, site moderation on record.
  Seeing who comes is opening the member directory.
- **Answering**, writing in the checklist and the split bill, and checking in are for members who are not timed out.
- **Making** one takes the permission to create events, which the community's settings give to members or to the staff.
- **Editing, calling off, deleting and checking people in** are the host's while they are a member, and the staff's. What
  the staff did to a member's plan is in the moderation log.
- Closing the community takes its plans with it; leaving it, or being removed or banned, ends one's answers to those not
  over yet, and the places go to the waiting list.

### Anonymous channels

A post shows a pseudonym ("あおいペンギン #k3f9") instead of its author.

- **The pseudonym** is `HMAC-SHA256(server key, thread ID ‖ author ID)` mapped to an animal, a colour and a tag
  (`tokuly_community::pseudonym::pseudonym`): stable within a thread, unrelated across threads, not reversible without
  the server secret. Nothing is stored.
- **The author is never returned** to members, staff or site moderation; only the author is told a post is theirs
  (`viewer.mine`). The moderation log, review queue, realtime pushes, notifications (no actor, the pseudonym in the
  text), the search document (`owner_id` unset) and bus events (`author_id` null, no actor) carry the pseudonym or
  nothing.
- **Unmasking is one RPC**, `CommunityModerationService.RevealAuthor`, for members with `REVEAL_AUTHOR` (moderators
  and up) and site moderation. It needs a reason, logs who looked at which post and why (not the answer), and tells
  the rest of the staff at once (`community.author_revealed`, an `AuthorRevealed` push). A moderator who is party to
  the matter gets `CONFLICT_OF_INTEREST`; because a pseudonym is one person within a thread, the rule covers the whole
  thread: whoever wrote in it, and whoever is mentioned, answered or reported by anything its author wrote there.
  Removed posts can still be looked up while retained.
- **To the generic domains an anonymous post belongs to nobody** (its subject resolves with the nil UUID as owner):
  engagement hides a subject from anyone in a block with its owner and purges it with its owner's account, and
  either would say who wrote the post. `engagement.report.created.subject_owner_id` is therefore nil, and site
  moderation asks this domain through the admin bridge (see [For other domains](#for-other-domains)).
- **Nothing visible moves with the author's account.** Leaving, a ban from the community, a site-wide suspension and
  account erasure all leave the post, pseudonym, picture, poll numbers and log entries as they were (posts hold their
  uploads, and media collects only uploads nothing holds).
- **Blocks do not filter anonymous posts** (lists, notifications, pushes, writing); hiding or refusing would unmask by
  elimination. Named posts of blocked users are hidden as everywhere.
- **Attachments must not name anyone:** only stamps of published packs (`STAMP_NOT_ALLOWED`: a personal stamp is its
  maker's) and uploads nothing else uses (`ASSET_ALREADY_USED`: the same file elsewhere under the author's name would
  link the two). Clients upload afresh for anonymous posts; this domain cannot stop an author reusing the upload in
  another domain afterwards.
- **Enough members.** An anonymous channel takes posts once enough members can write in it (`TOO_FEW_MEMBERS`; the
  staff alone counts where only the staff posts): with two members, "anonymous" is the other one. A channel's mode
  cannot change once it has threads.
- **Mentions from behind a pseudonym cannot be blocked, so they are capped** (per author and member, and in total, per
  hour); further mentions stay in the text and notify nobody.
- A post held by the word filter and later restored notifies nobody but its author.

### Removed and edited content

Deleting, rewording, deleting a channel or closing the community is not a way to make something disappear before
anyone acted on it.

- A removed thread, reply or plan **keeps its content and uploads** for the retention, counted from the removal (a
  closed community: from the closing), never from when it was written. Members do not see it. The uploads leave their
  public addresses at once, those of a deleted channel or a closed community with the job `community.sweep`
  ([withdrawn](media.md#withdrawn-assets)): only a moderation case shows them from then on.
- It **stays reportable**: the subject keeps resolving for whoever could read it, with a neutral title, no image and
  `interactions_enabled` false.
- **Edits keep history** (`community_revisions`): every rewording of a thread, reply or plan stores the replaced
  version. A post can be reworded a bounded number of times (`TOO_MANY_EDITS`), so the original is never
  dropped. A rename of a community records the old name, handle and description in the moderation log.
- The staff and site moderation read all of it through `CommunityModerationService.GetContentHistory`; authors of
  anonymous posts stay pseudonyms, and removed content comes without its pictures. A closed community has no staff: only site moderation reads what was in it.
- After the retention, maintenance (`Community::purge_removed`) blanks the content, releases uploads and drops
  history, votes, follows and report marks; rows stay as tombstones (counters, numbering). A closed community is
  deleted altogether once its content is purged.

### Numbers

The replies of a thread, the threads of a community and of a channel, and who comes to a plan are for each reader as
many as the list behind the number has for them (`counts.rs`,
[the rule](../develop/backend/cross-domain.md#content-only-some-may-see)). Stored is what is in public view. A reader's
number is that, less the named posts and the answers of people in a block with them, and with the hidden posts they
list: their own, and for the staff the hidden replies of a thread. Each is one query for a page, and none for a visitor.

- Anonymous posts are taken off for nobody: a number that did would say who wrote one.
- What site moderation opens by its role is not in its numbers: opening it is on record.
- `member_count` and `places_left` are facts about the whole, which the member cap and the waitlist go by: the same for
  everybody. A plan is full for whoever counts fewer going than it has places.

### Notification levels and comments

Per-member levels: ALL = everything; MENTIONS = mentions and announcements (plus reminders of plans they answered);
NONE = nothing of that. Three kinds go out whatever the level, because they are about the member: `community.membership`,
`community.moderation`, `community.event_update`.

Threads, replies and communities take reactions but no comments (`own_replies`: a thread is answered with replies);
plans take both. Reactions on threads and replies, and comments and reactions on the community's plans (engagement), are for those
who could write there: members not timed out, of a role the channel's posting policy admits, so they are no way around
"members only", a ban, a timeout or a moderators-only channel. The flag covers comments and reactions together; the channel's word filter and
slow mode cannot reach text engagement stores.

## For other domains

```rust
Community::new(core, identity, cfg) -> anyhow::Result<Community>   // before Engagement::new, so its resolvers are in place;
                                                                    // registers resolvers, topic guard, profile card, exporter
community.register(router) -> connectrpc::Router
community.spawn_workers()                                           // worker processes

community.is_member(community_id, user_id) -> AppResult<bool>
community.role_of(community_id, user_id) -> AppResult<Option<tokuly_community::Role>>
// Site moderation only: who answers for a subject of this domain (author, organiser, owner), removed ones
// included while retained, and whether it hides them, purged ones included. The one way to the author of an anonymous post besides RevealAuthor.
community.authorship_for_moderation(subject_type, subject_id) -> AppResult<Authorship>
// Site moderation only: is `user_id` involved in this thread or reply (the question RevealAuthor asks)?
community.is_party_for_moderation(conn, subject_type, subject_id, user_id) -> AppResult<bool>
```

`Community::new` must also run in gateway processes (the topic guard lives in `core.topic_guards`). The server
bridges the two moderation functions to [admin](admin.md#for-other-domains) (`HiddenOwners`,
`backend/crates/server/src/bridges.rs`): a case about an anonymous post can then warn, suspend or ban the author
under the rule of `RevealAuthor`, and each reveal is audited. `community_moderated` (`src/moderated.rs`) keeps what such a
case needs once the post or the community is gone: a post when its case is opened, an upload when it is posted, and who was
involved before anything of the thread is purged. It stays as long as the case; an upload no case asked about is
forgotten when it is deleted. An erased account is taken out, and not written down again by a case opened later;
neither is it by an entry of the community's moderation log, unless the post is anonymous: that entry keeps the key of its
pseudonym, as the post does. Also public: `tokuly_community::pseudonym::pseudonym`,
`permissions::{allows, permissions_of, may_assign, Role, MemberGrants}` and the payload structs in
`tokuly_community::events`.

## Events

Payload structs are in `tokuly_community::events`; all are written in the transaction of the change. `public` says the
community is public; `visibility` and `category` are the enum numbers of `tokuly.community.v1`. **No event names the
author of a post in an anonymous channel**, in its payload or as its actor, so nothing downstream (feeds, webhooks,
quests) can by accident.

Emitted:

- `community.updated` — profile, visibility or owner changed; actor: who changed it.
- `community.deleted` — closed by its owner, by a site takedown, or because its owner's account was erased and nobody
  was left.
- `community.member.left` — `cause` is `left`, `removed`, `banned` or `account_deleted`.
- `community.thread.deleted` — a thread was deleted (author, staff, review, site takedown); not for threads that go
  with a deleted channel or a closed community.
- `subject.deleted` — a thread, reply or closed community was purged (`SUBJECT_TYPE_COMMUNITY_THREAD`, `_REPLY`,
  `SUBJECT_TYPE_COMMUNITY`), by `purge_removed` after the retention. Removed posts answer reports until then,
  so their removal itself is not announced this way.

Requests to the generic domains:

- `search.changed` — kind `community` for communities that are not hidden; kind `thread` for visible, listed threads
  of **public** communities (`owner_id` unset for anonymous threads). A visibility change re-indexes or removes the
  threads (job `community.sweep`).
- `activity.recorded` — `community.created`, and `community.joined` (private). `community.event_attended` comes from the plans.

Consumed (durable consumer `community`, `Community::handle_event`, every handler idempotent):

- `identity.user.deleted` — posts stay (shown as "deleted user"; anonymous ones keep their pseudonym). Gone:
  memberships, answers to plans not yet over (places go to the waitlist), join requests, follows, read markers, bans,
  poll votes. Numbers others watch do not move: polls keep their counts and reports the account filed still count.
  Invites they created are revoked; log entries lose the reference, except entries about an anonymous post, which keep
  the key its pseudonym is made from. A community they owned passes to the longest-serving admin, failing that
  moderator, then member, and is closed when nobody is left.
- `engagement.report.created` — `COMMUNITY_THREAD` / `COMMUNITY_REPLY`: counted for auto-hide (see Behaviour).
- `admin.content.removed` — `COMMUNITY` closes the community; `COMMUNITY_THREAD`, `_REPLY` remove the item
  and write `CONTENT_TAKEN_DOWN` into the community's log; retained like anything removed. The owner is not notified
  here (admin does).
- `admin.content.restored` — a thread or reply is shown again, unless it had been deleted or hidden before, and
  `CONTENT_RESTORED` is written into the log.
- `media.asset.deleted` — icons and banners are cleared; the image leaves posts; a reply that was only the
  image is deleted.

## Realtime

`CommunityEvent` on topic `community:<community uuid>`. The topic kind `community` is guarded: anyone for a public
community, members otherwise; the site role opens no topic. Subscriptions end when access does (see
[realtime](realtime.md#ending-subscriptions)): every membership change (removal, ban, leaving, timeout, role change)
re-checks that person's subscription and their `subject:` subscriptions (comments and counters of threads, replies
and plans); a community that stops being public re-checks every subscriber; a closed community closes the topic
after `community_changed { deleted }`.

| Event | When |
|---|---|
| `thread_created` | a thread entered public view |
| `thread_updated` | edited, pinned, locked, announcement, poll changed |
| `thread_removed` | deleted, hidden or taken down |
| `reply_created` / `reply_updated` / `reply_removed` | the same for replies, with everybody's number of them |
| `thread_counts_changed` | everybody's likes and replies moved: at once, then throttled per thread |
| `thread_counts_outdated` | how far the reader's number of replies is from everybody's may have changed: read the thread again |
| `channels_changed` | the channel list changed: fetch it again |
| `plan_changed` | a plan of the community was created, edited, answered, cancelled or removed: fetch it |
| `community_changed` | profile, member count, or closed |

Posts on the topic carry no viewer state. **In a community that is not public the topic carries IDs only**, no
content: a push already on its way can still reach someone just kicked, so clients fetch by ID and the fetch checks
access. **Nobody hears of a named post across a block**, nor of a reply below such a thread: who has the thread but not
the reply gets `thread_counts_outdated`, and so do its author and the staff alone when a reply is held, hidden or
deleted while hidden. A reply that quotes somebody with a block in place travels as an ID, since what of the quote is
shown differs. Where more people are apart than a push can leave out, everybody gets IDs, and the fetch refuses those
it is not for. A client adds `Thread.reply_count_apart` to a number of the topic. `reply_created`
says to each whether the reply is new to them (`unread`): its author gets the push apart, on their own connections,
so nothing in it says whose an anonymous reply is, and a member's client marks the thread by it with no request. Where
more people are apart than a push can leave out it says so to nobody, and everybody gets `thread_counts_outdated`: the
number of unread replies is read with the others. To single users: `membership_changed` (their
own standing), `staff_queue_changed` and `author_revealed` (staff).

In an open thread read newest first, somebody's new reply waits behind 「新しい返信 N件」 while the start of the list is
in view, the rule of every such list ([UI rules](../develop/ui.md), `@tokuly/core/arrivals`); the number of replies
counts it at once. Read oldest first it goes in at the end, where it moves nothing.

## Notifications

Inbox + push, Japanese and English; nobody is notified about their own action or across a block, except in anonymous
threads. Notifications about posts in anonymous channels carry the pseudonym in their text and no actor.

| Kind | To | When |
|---|---|---|
| `community.announcement` | members at level ALL or MENTIONS, the author aside | a thread became an announcement for the first time (sent by job in chunks) |
| `community.mention` | mentioned members at ALL or MENTIONS | a visible post mentions them, or an edit adds the mention |
| `community.reply` | followers of the thread at ALL | a reply entered public view; one notice per follower until they read the thread again; the author of the reply answered is always told |
| `community.event_reminder` | going and interested, level not NONE | about a day and an hour before the start (`data.reminder`) |
| `community.event_update` | everyone who answered (not "not going") | promoted from the waitlist, cancelled, rescheduled (`data.update`) |
| `community.join_request` | the staff | someone asks to join |
| `community.join_approved` | the requester | approved (declining is silent) |
| `community.membership` | the member | role changed, ownership received, removed, banned, timed out (`data.change`) |
| `community.moderation` | the author of a post | held for review, restored, removed by the staff (`data.change`) |
| `community.review` | the staff | a post was hidden and waits for review |
| `community.author_revealed` | the rest of the staff | someone looked up an anonymous author; names who looked and why, never the author |

The two `community.event_*` kinds are sent by the plans domain, which asks here who hears of them.

## Background work

- Event consumer `community`.
- Job `community.announce` (`AnnounceJob`): fans an announcement out in chunks; the cursor is stored on the thread, so
  retries and duplicate jobs continue instead of repeating. A chunk reads the thread, locked, and its community in the
  transaction that tells it: nobody is told once either is gone, or the thread hidden or no announcement any more. The first chunk is queued in the transaction that announces.
- Job `community.sweep` (`SweepJob`): the search documents of a community's threads after a community or channel was
  deleted or a community changed visibility, and the uploads of what was deleted, off their public addresses; queued in the transaction that did it.
- Timers: hot scores (`community.hot`, `TOKULY_COMMUNITY_HOT_INTERVAL_SECONDS`; threads active in the last 30 days, older ones drop to
  0), trend scores (`community.trends`, `TOKULY_COMMUNITY_TREND_INTERVAL_SECONDS`; recent joins, threads and replies weighed against
  member count), maintenance (`community.maintenance`, every 10
  minutes: expired bans and old declined join requests, `purge_removed`).

No handler or worker asks the pool for a second connection while it holds a transaction: what a transaction needs from
elsewhere is read before it opens (`tests/concurrency.rs` runs bursts against a five-connection pool).

## Registrations

- **Subjects**: `SUBJECT_TYPE_COMMUNITY` (owner: the community's owner; ID or handle), `_THREAD` (UUID or short ID),
  and `_REPLY`; its plans are `SUBJECT_TYPE_PLAN` of the plans domain. **The owner of a post in an anonymous channel is the nil UUID.**
  Visibility follows the community's. `interactions_enabled` is false for locked or hidden threads and their replies,
  and removed content (which keeps resolving while retained). `counter_changed` keeps `like_count`
  and `comment_count` on threads and replies.
- **Realtime topic guard** for the topic kind `community`.
- **Profile card** `community.memberships` for public memberships the member chose to show; path
  `/communities?member=<user_id>`, the page of all of them (`ListUserCommunities`).
- **Data exporter**, analytics events `community.thread` and `community.reply` (no user attached to anonymous posts).
- **Upload purposes.** Icons: `COMMUNITY_ICON`; banners: `COMMUNITY_BANNER`; post images: `NOTE_IMAGE` / `CHAT_IMAGE`.

## Settings

`TOKULY_COMMUNITY_*`: how many communities one account may own and join, member and channel caps, the default
auto-hide report threshold (a community may set its own), post rates, the minimum member count for anonymous
channels, the retention of removed content, and the hot and trend score intervals.
Keys and defaults are in `tokuly.example.toml`.
