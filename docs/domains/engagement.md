# engagement — コメント・リアクション・通報

Crate `tokuly-engagement`, migrations `1100_engagement.sql` to `1107_engagement_reports_end_with_account.sql`, API `tokuly.engagement.v1` (`CommentService`,
`CommentModerationService`, `ReactionService`, `BookmarkService`, `EngagementService`, `ReportService`), realtime
`EngagementEvent`. Depends on `identity`, `media` (comment images), `stamp` (comment stamps), `social` (blocks) and
`emoji` (custom emoji reactions).

Engagement knows no content. Comments, reactions, bookmarks, shares and reports attach to a
`tokuly.common.v1.SubjectRef` and are authorized through `core.subjects`: a domain that registers a resolver for its
`SubjectType` gets all of them.

## Behaviour

**Comments.** Threads with one level of replies; text with mentions, an optional stamp or image; edit, delete (author
or subject owner), a card for the [first link](media.md#links-in-texts), pin (owner), creator heart, like/dislike, sort top/new. Each subject owner can hold comments for
review and set blocked words; held comments notify their audience once, when approved. A comment can be written as a
channel identity (see [Channel identities](#registrations)); it never reveals its account: `Author.user` is unset
for everyone but the author, and its notifications carry no actor. The same comment (text and stamp) cannot be
posted twice in a row on one subject. A comment holds its image as `engagement:comment:<id>`.

**What takes comments.** A comment thread is for content whose only conversation it is: videos, shorts, clips,
playlists, a live stream's recording once it ended, places, news articles, stamp packs, questions, plans and community
events. Content answered in a way of its own takes no comments, since a thread beside the replies would be one nobody
reads: notes (a reply is a note), communities, community threads and replies (a reply is a post of the thread), and a
live stream until it ends (the live chat). Its resolver says so with `own_replies`; `CreateComment` and
`UpdateComment` then answer `OWN_REPLIES` (also for a reply to an older comment there), while reactions, bookmarks,
shares and reports go on. Comments written there before stay listed, read-only (`comments_enabled` false), and can be
deleted; the note page shows them under its replies until none are left. They are not turned into replies: a reply
is a note with markup parsed by the notes domain, and neither domain may write the other's tables. Stories, moments,
chat messages and live chat messages take no interactions at all (their reactions and replies are their own).

**Visibility.** On top of the owning domain's resolver, a subject is hidden from anyone in a block (either
direction) with its owner, except for reports. Blocks hide everything either of the two wrote on the other's subjects
(`HIDDEN`, reason `BLOCKED_COMMENTER`) and remove it from the owner's review queue; unblocking restores nothing, the
owner can approve. Hidden and held comments never appear on a realtime topic.

**While a thread is open** both clients follow its subject's topic with one piece of code
(`@tokuly/core/comments/thread`): a comment that arrives goes on top under the pinned one and a reply last under what
it answers, a change is made in place, what is removed goes. One's own comment shows at once. Somebody else's waits,
already read, behind 「新しいコメント N件」 over the start of the list (a reply: behind a 「+N」 beside the number of replies)
whenever showing it would push what is on screen, and is shown at once where nothing is (nobody wrote yet, or the list
starts below the screen): `@tokuly/core/arrivals`, the rule of every such list. A pin somebody else gives or takes
back changes the mark where the comment stands, and the comment goes to its place with the next read; one's own pin
moves it at once (`movePin`). The likes of a comment are told on the comment's own topic, which its row follows: the
number changes where it stands, and no list is read. It is read again once that topic is followed, the rows of a
thread in one request (`rereadLikes`): what was given since the thread was read was told to nobody here. Rows take the topics other cards leave (`CardTopics`, `spare`),
those mounted last first; one that has none shows what was read. One's own like, dislike or creator's heart shows at
the tap; the answer takes its place, under what others did meanwhile, and a refusal takes it back and is said
(`likeComment`, `heartComment`). What goes, or gets other words, above what is on screen leaves the reader where they
are: `KeepsPlace` in both clients (`@tokuly/core/keep-place`; browsers hold only some of it by themselves) and, for
whole rows of a sheet in the app, its list.

**Reactions.** A reaction is a like, a dislike or an emoji: Unicode or a custom emoji of the emoji domain, stored
as its lowercase shortcode (`:neko:`). One person holds one reaction on content made for an audience (videos,
notes, live streams, questions…; every count is people) and several distinct emoji on group conversation
(community threads, replies, plans; configured by `TOKULY_ENGAGEMENT_MULTI_REACTION_TYPES`); a like and a
dislike replace each other; comments take a like or a dislike. A subject carries a capped number of distinct emoji,
and once full only emoji already on it can be added (the summary then lists all of them). Limits hold under
concurrent requests.

**Custom emoji** are checked against the emoji catalogue when added: unknown, pending, rejected or disabled →
`EMOJI_UNAVAILABLE`; `sensitive` → `SENSITIVE_EMOJI_NOT_ALLOWED` unless the subject's owner allows them (default
off; content owned by nobody never takes them); `CUSTOM_EMOJI_NOT_ALLOWED` when the owner turned custom emoji off
(`ReactionService.UpdateReactionSettings`). An emoji that leaves the catalogue or is renamed keeps its reactions
under the old shortcode: they count and can be taken back, not added again, and come back with
`ReactionEmoji.available = false`. Stored reactions are reported to `tokuly_emoji::catalog::record_use`.

**Who reacted** (`ListReactions`): emoji are public to everyone who sees the subject, likes to the owner, dislikes
to nobody; people in a block with the caller and people the caller muted are left out (mutes are mirrored from
`social.friend.prefs_changed` and `notify.mute.changed`).

**Reports.** A report names a reason category and text against any subject and feeds the
[admin](admin.md) queue. A user's unanswered report blocks a repeat on the same subject
(`ALREADY_REPORTED`) until it is superseded. Whoever had a comment in front of them — it is or was in public view,
or they own the subject — can report it after it was hidden, after a block, edited or deleted; a comment written
after a block began never reached the other side and is not theirs to report. What an edit replaced and what a
deletion removed are kept for 30 days and go to moderators only (`reported_content`); a takedown, the purge of the
subject and the erasure of the author forget them at once. Reports can ask for an account or post on another server
to be reported there too (`forward_to_remote`, honoured by federation). In the transaction that stores a report,
the report takes hold of every upload its subject shows (`tokuly_media::assets::keep_shown_by`, holder
`engagement:report:<id>`), whatever kind it is, or fails with `SUBJECT_NOT_FOUND` because the subject went meanwhile
(`lock_for_report`). About a message the server cannot read (`SubjectResolver::is_sealed`), and nothing else
(`EVIDENCE_NOT_TAKEN`), a report brings what the message says, which is compared with what was sent
(`SubjectResolver::check_openings`), and its files: by their keys, or as up to ten uploads of the reporter's own, made for it. They are under the same holder
([chat](chat.md#secret-talk)). The reporter's own copy of a chat message keeps none of its text
once the message was unsent or disappeared. A report about an account ends when that account is erased: it no longer
says which one it was, and becomes `ACCOUNT_DELETED` if nobody had decided ([admin](admin.md#behaviour) tells the reporter).

**Counters** are exact by construction: they move in the transaction that changes what they count. What is stored is
what is open to everybody; `comment_count` counts published top-level comments plus their published replies (hiding a
thread subtracts its replies). For a reader, the numbers beside a list are as many as the list has for them
([the rule](../develop/backend/cross-domain.md#content-only-some-may-see)):

- **Comments and replies** (`comments/counts.rs`): less those by people in a block with the reader, with what is under
  them, and with the reader's own that nobody else sees (held, or hidden).
- **Emoji**, and the likes for the subject's owner, who alone has a list of them: less those of people in a block with
  the reader or muted by them, as in the list. To everybody else a like count is a number without a list, and so are
  dislikes and the likes of a comment: everybody's. `distinct_emoji` is everybody's too: the cap goes by it.
- Each is one query for a page of subjects, and none for a visitor. `*_apart` beside a number says how far it is from
  everybody's.
- A domain that shows how many comments its content has asks for the same distance (`core.comment_counts`).

**Share tracking.** A repeat by the same user or guest address with the same target within an hour is not
counted. A guest's key is an HMAC (key derived from `TOKULY_SECRET`) of their address (of the /64 for IPv6); the
address is never stored.

**Notifications go to one place.** One person gets at most one notification per comment (reply before mention
before comment). Nobody is notified about their own action, across a block, or as the owner of content that belongs
to nobody.

### Links to things

`EngagementService.ResolveLinks` answers what links to this instance name, for the one who asks: a text
that links to `/notes/<id>`, `/watch/<id>`, `/places/<id>` or `/u/<handle>` shows a card of that thing in
every client. No page is fetched. `links::subject_of` reads the kind and the ID off the path (`tokuly_core::pages`,
the one table of pages that are one thing) and the kind's subject resolver answers with the caller's own
access, so the card follows who looks at it, never who sent the link. A thing the caller may not see, a
deleted one and one that never existed are one answer (`available = false`, nothing
else filled in). **A card is there for whom its page opens, also across a block**: a card that is gone while the
page still opens would tell somebody of the block. Where the page closes to the two (a profile, a watch party, a
video) so does the card. A page that belongs to the people in it (a plan, a community, a group's room) or to everybody
(a stamp pack, an emoji) stays, and so does its card: its resolver says so (`decides_on_blocks`), and as its card never
names the owner, it says nothing of them (test `cards_across_a_block`). The owner is named only where the thing carries a byline by its nature (a profile, a
note, a story, a moment): a video may be a channel's and a thread may be anonymous. A URL that is not a
page of one thing, or of a kind no domain serves, comes back without a subject and is shown as any link.
A playlist's card has the picture its page has: that of the first video in it the caller may watch.
A place's has the emoji the place is marked with, for those who may see the place.
Two rules about people sit on top of the resolvers, and give the same unavailable answer. A banned account's
profile and whatever carries its byline are unavailable to everyone, as its profile page says the user does
not exist. A caller without an account (a crawler, another product fetching a preview) gets a profile only
where a stranger's search would find the account (`users::findable_by_anyone_among`: discoverable to
everyone); the web server's page card and `noindex`
follow that answer. A caller with an account gets the card of any profile the app lets them open by its link.
At most 20 links a call, 120 calls a minute per account or guest address.

**The state of a thing that happens at a time** (`LinkTarget.state`: upcoming, on, ended) is the server's when
the link is read, from the domain's `state(id, viewer)`:

| Kind | Upcoming | On | Ended |
| --- | --- | --- | --- |
| Live stream | announced | live | over |
| Plan | before its start | from its start to its end | past its end, or called off |
| Audio room | scheduled | open | over, or called off |
| Study room | | open | closed (its host only; gone for everyone else) |
| Date poll | | | takes no more answers |
| Watch party | | open | over, for as long as it is kept |
| Voice room of a group | | somebody is inside, for its members | |

A plan without a date and a group's room nobody is in have none. The domain answers from what the thing's own page
shows the same viewer: a person asked into a group sees the invitation, which does not say that somebody is
inside, and their card does not either. A card on screen
follows its thing where an event tells of a change (`@tokuly/core/link-cards`: `linkCardTopic`,
`changedLinkTarget`): the topics `live:`, `space:` and `study:` while the thing is to come or on, and what
the connection brings anyway (a plan's change to the people in it, that of a community's plan where the community is
followed, a party's end to those inside, who enters and leaves a group's room to its members). The link is then read again. What happens by the clock alone is
right at the next read: a card shown after a minute or more is read again.

A link to a date poll (`/plans/polls/<id>`) also carries what the poll asks (`LinkTarget.asked_dates`, from
`asked_dates_now(ids, viewer)`): every candidate, and how many of its people have answered, as its page says them to the
same viewer. A card on screen follows it with the poll's own event to the people in it.

A link to a watch party (`/party/<code>`, `/join/party/<code>`) shows what its invite page shows, to whoever
has the link: the video only to those who may watch it, nothing to someone in a block with the host. A link to a
group's invite (`/join/group/<code>`) or another room's (`/join/room/<code>`) shows the room's name (a group's picture
too) to those it would let in, and nothing to anyone else.

### Links in a line of text

A line the server writes says what a link in it names (📝 ノート: はじめてのノート), never its address, by the rules
of the card and for whoever reads the line (`tokuly_core::link_names`, answered here through `LinkNamer`):

- **A text is stored as it was written; its links are named each time it is shown**, so what was deleted, hidden or
  blocked since then is not named. Titles of subjects, notification requests and search documents keep the address.
- **Where**: the inbox and its live events, pushes that show the text (in each device's language), search titles and
  excerpts, the feed's entries, and the titles in `ResolveLinks`, comments in context, bookmarks and reactions. A
  link inside the title of a named thing is only 🔗 リンク.
- **To take the address of a thing as input** (a story's item): `core.link_names.of(viewer, urls)` says whether each is
  a thing, and whether the caller may see it; what it is called is not kept.
- **To show a text in a new place**: `core.link_names.read(public_url, viewer, texts)` once for the whole response,
  then `in_line(text, language)`. Where one message goes to many readers (a reply's quote in a community), it keeps
  the address and the clients name it.
- **To shorten a text**: `tokuly_core::text::excerpt`, which keeps a link whole. An address that was cut anyway is
  only 🔗 リンク.
- Kinds and their emoji are `packages/core/src/engagement/kinds.json`, the words `links.*` of
  `backend/crates/core/locales`; tests keep both equal to the apps'.
- Not named: what staff read of a report, the data export, webhooks and what bots get, which are the text itself.
- Each kind is asked once for all the links of a response (`SubjectResolver::cards`), and at most 100 different
  addresses are named in one response: those after them read as 🔗 リンク.
- A thing with a content warning is named by its warning, as [below](#words-behind-a-content-warning).
- When links cannot be read, the line goes out with the addresses, and the server logs a warning.

### Words behind a content warning

What an author puts behind a content warning is for whoever opens the thing. Everywhere else the warning names it
(⚠️ ネタバレ; 注意書きのついたノート when the author wrote no line): notifications, pushes, cards, bookmarks,
reactions, the feed's entries, search results, one's own reports.

- **The domain answers with the warning**: `SubjectInfo.title`, the text of its notifications and of its activity
  entries (`tokuly_notes::model::named` for notes). Only `resolve_for_report` answers with the words, for the
  moderation team.
- **A copy of the words is never shown as it is.** The warning can be younger than the copy, so whoever stored one
  asks each time it is shown, `core.subjects.behind_warning(subjects, viewer)`, once for the whole response, and
  puts the warning in its place, without the picture. The copy itself stays as it was stored. These ask: the
  inbox, its live events, a push when it is sent and the export of the inbox ([`notify.md`](notify.md)), the log and
  the feeds, search hits, and `ListMyReports`.
- A search still finds a note by the words behind its warning; the hit shows the warning, with no excerpt, tags
  or picture.

## For other domains

**Own a subject type: register a `SubjectResolver`** (`tokuly_core::subject`):

- `resolve(id, viewer)` is asked on every request. It decides who sees the subject (`None` = not found), who owns it
  (`owner_id`; the nil UUID = nobody, e.g. official content: no notifications, no moderation rights), the `title`,
  `path` and `image_url` used in notifications, reports and list previews, and `interactions_enabled` (when false,
  comments and reactions are refused with `COMMENTS_DISABLED` / `INTERACTIONS_DISABLED` and existing comments are
  listed for the owner only; bookmarks, shares and reports do not depend on it), and `own_replies` (the content is
  answered with replies or a chat of its own: no comments, see [What takes comments](#behaviour)). `id` may be a UUID or a short ID;
  engagement stores the UUID you return.
- `seen_among(ids, viewer)` (optional, defaults to `resolve` for each) answers which of many subjects are there for
  the viewer right now: they may see it and find it without its link, and it was not removed. Search asks it for every
  page it shows and the map for every pin, through `tokuly_social::sight`, which adds blocks and suspended accounts.
  Override it when one question can answer for all.
- `pictures_now(ids, viewer)` (optional) gives the picture of a subject that is content of third people (a playlist's is
  a video of anyone's): search and link cards ask for it instead of storing it, because whether it is open changes
  without an event.
- `emojis_now(ids, viewer)` (optional) gives the emoji a subject is marked with by its owner (a place's), where it has no
  picture. Saved lists and link cards draw it.
- `numbers_now(ids, viewer)` (optional) gives the numbers that are another for each reader (replies, comments, items), as the
  subject's own page says them. Search asks for them for each page of hits; its documents have none.
- `resolve_for_report(id, viewer)` (optional, defaults to `resolve`) is what `CreateReport` asks instead. A domain
  whose content can be withdrawn after it reached someone (an unsent chat message) answers here with what the viewer
  received, so a withdrawal does not prevent the report. Its `title` (e.g. every version of an edited message) goes to
  moderators only as `reported_content`; the reporter's copy shows what `resolve` answers now, or a generic label.
- `behind_warning(ids, viewer)` (optional) answers which of the subjects have a content warning now, each with what
  names it instead of its words. A domain whose content can have one answers.
- `lock_for_report(conn, id)` (optional) says, on the transaction that stores the report and before it takes hold of the
  uploads, whether the subject is still there. For content that can go at any moment: answer under the
  lock its removal takes, so that of a report and a removal one comes first and the other sees it. Which uploads it
  shows comes from its line in `crates/media/src/shown.rs`.
- `chat_instructions(conn, id)` (optional), asked in the same transaction: what the chat the subject is in asks of the AI
  account there. For moderators only.
- `state(id, viewer)` (optional) says what is going on with a subject that happens at a time (`Upcoming`, `OnAir`,
  `Ended`; `SubjectState::at` for one with a start and an end), for the card of a link to it; `Removed` for one
  that only still resolves for the viewer so that they can report it (deleted, or no longer theirs to see),
  which a card shows as gone.
- `decides_on_blocks()` (optional, false): true when `resolve` itself decides what a block with the owner does, as the
  subject's page does. The card of a link then follows `resolve` alone; otherwise a block with the owner makes it
  unavailable. Say true only where the card carries no byline.
- `cards(ids, viewer)` (optional, defaults to `resolve` and `state` for each) answers what links to many of your
  subjects show: a page of notifications or search results asks for all its links at once. Override it for what is
  linked often (users, notes, stories, videos, streams, shorts and places do), with the same answers as `resolve`;
  `TestApp::card_titles` compares the two in a test.
- `asked_dates_now(ids, viewer)` (optional) is what a date poll asks, for the card of a link to it.
- A page that names your subject gets its card by its entry in `tokuly_core::pages`.
- `counter_changed(id, counter, delta)` is called after the change committed (best effort, never retried: a hint for
  denormalized copies; the exact numbers are `EngagementService.GetEngagement`). Counters: `comment_count`,
  `like_count`, `dislike_count`, `reaction_count` (all emoji together), `bookmark_count`, `share_count`.
- What a person saved of your subjects is asked through `core.saves` (`tokuly_core::saves`): a page of them, the latest,
  or which of some are saved or in お気に入り. No domain keeps a saved list of its own.
- When you delete a subject for good, say so in the same transaction with
  `tokuly_core::outbound::subject_deleted(tx, subject_type, id)` (`subjects_deleted` for many) so engagement purges
  what it kept; not when the subject is only hidden, and not while `resolve_for_report` still answers for it. Until
  then lists show the subject as unavailable. What goes by a database cascade sends no event; such saves stay
  unavailable.
- When what a subject was goes and its ID stays for another thing, say `outbound::subject_emptied` in the same
  transaction, and start your copies of the counters over: no `counter_changed` is called for it.

Server wiring:

```rust
let engagement = Engagement::new(core.clone(), identity.clone(), cfg.engagement)?;  // after the content domains, so their resolvers win; also in gateway processes (the topic guard)
engagement.set_channel_directory(Arc::new(video_channels));                          // optional
let router = engagement.register(router);
engagement.spawn_workers();                                                          // worker processes
```

`Engagement::resolve_reported_subject(staff_id, subject_type, subject_id)` resolves a reported subject the way its
reporters can still see it (a video made private, a comment hidden after the report); `None` when nobody reported
it, it resolves for none of its reporters, or the staff member is its owner or a reporter. It feeds the admin case
view only (the `ReportedSubjects` bridge in `crates/server/src/bridges.rs`); nothing else may show its answer.

## What is saved

`BookmarkService`. Everything a person saved is in one collection each has for that (`COLLECTION_KIND_SAVED`), so a
subject is saved exactly when it is in it, and `bookmark_count` counts that. お気に入り (`COLLECTION_KIND_FAVORITES`) is the
other one everybody has; the rest they make (`COLLECTION_KIND_OWN`). Adding to any adds to everything saved; deleting a
collection, or taking a thing out of it, leaves the thing saved. Both kinds everybody has can be named by their kind instead
of an ID.

A collection is private, or public: then everybody opens it (`GetCollection`, `ListBookmarks`), finds it on the owner's
profile (`ListPublicCollections`) and from a thing in it (`ListSubjectCollections`, with one's own). Everything saved is
never public. For somebody else a public collection is there while its owner's account is in good standing and no block is
between the two; they get of it only the subjects they may see, and its number is of those (of the newest 1000).
The owner sees what went away as unavailable, so that they can take it out.

Migration 1108 made this one of four: the saved shorts, the saved places and the clips of notes were carried over, a
clip with its ID, so that an address of it still opens it.

## Events

Payload structs are in `tokuly_engagement::events`; all are written in the transaction of the change.
`subject_type` is `tokuly.common.v1.SubjectType` as its number.

Emitted:

- `engagement.report.created` — a user reported a subject; actor: the reporter. `subject_owner_id` is null for
  content that belongs to nobody; `reported_content` and `chat_instructions` are for moderators only. Consumed by admin, and by federation
  for `forward_to_remote`.
- `engagement.comment.published` — a comment entered public view (written and not held, or approved). Actor: the
  author, or the owner who approved.
- `engagement.comment.edited` — the author changed the text, whatever its status (an edit that holds it again emits
  `engagement.comment.hidden` first). Carries the new text for notify to update inbox entries, queued pushes and
  mentions; internal consumers only, never webhooks. `edited_at` orders two edits.
- `engagement.comment.hidden` — a comment left public view or the review queue without being deleted: hidden by the
  owner, by a block, or held again by an edit; its replies leave with it. Carries `visible_to` (who besides the
  author may still see it) and `changed_at`. Notify withdraws inbox entries about it and its replies.
- `engagement.comment.deleted` — deleted by its author, the owner, moderation, or because its only content was an
  upload deleted by force. Not emitted for replies that go with a thread, nor for comments purged with their subject
  or author.
- `engagement.reaction.changed` — one event per reaction that came or went; a replacement carries both sides
  (`previous_kind`, `previous_emoji`). `subject_owner_id` is null when a reaction was removed from a subject that no
  longer resolves.
- `engagement.bookmark.changed` — a person saved a subject, or saved it no more (`saved`); moving it between collections
  says nothing. Consumed by shorts, for ranking.
- `engagement.share.recorded` — a share was recorded; `user_id` is null for guests.

Consumed (durable consumer `engagement`, `Engagement::handle_event`; every handler idempotent):

- `admin.content.removed` — a comment is deleted with its replies; any other subject type is purged (comments with
  uploads and likes, reactions, bookmarks, share counts, counters). Open reports about the subject become
  `ACTION_TAKEN` and the kept comment texts are forgotten.
- `admin.content.restored` — the comment, or everything kept about the subject, is back. Its
  numbers are counted again from the rows that came back, without accounts erased meanwhile.
- `subject.deleted` — everything kept about the subject is purged and its realtime topic closed. Reports are **not**
  answered: a deletion by the owner is no moderation decision. Ignored for `SUBJECT_TYPE_COMMENT`.
- `subject.emptied` — what was attached to the subject until the event was committed is removed (threads that began by
  then whole; shares, which are only counted, start over); what came later is about what took its place, and stays.
  The removed comments can still be reported, like deleted ones. Reports are **not** answered.
- `admin.report.resolved` — the named reports become `ACTION_TAKEN` / `NO_ACTION`, also if the account they were about
  was erased since.
- `identity.user.deleted` — erases the user's comments (threads with replies), reactions, bookmarks, collections,
  reports they filed, screening rules, comment blocks, mentions and kept texts; purges everything on subjects they
  owned. Reports about the account end; those about what it made stay without the owner reference.
  Counters of other people's subjects follow.
- `social.user.blocked` — hides what either wrote on the other's subjects (see Behaviour); a late event after the
  block was lifted changes nothing.
- `social.friend.prefs_changed`, `notify.mute.changed` — mirrored into `engagement_mutes` by when the event was committed, so
  out-of-order or repeated delivery ends in the latest state.
- `media.asset.deleted` — a comment with text loses the image; a comment that was only the image is deleted.

## Realtime

`EngagementEvent` on topic `subject:<type number>:<subject uuid>` (`SubjectKey::topic`). The `subject` topic kind
is guarded: only viewers for whom the subject resolves, and who are not in a block with its owner, may subscribe. A
block, an unfriending, a narrowed note audience and a removal from a community re-check the affected people's
subscriptions; `subject.deleted` closes the topic, `subject.emptied` tells everybody who follows it to read its numbers again and re-checks who may follow it; other visibility changes are caught by the gateway's periodic
re-check.

| Event | When |
|---|---|
| `comment_added` | a comment entered public view |
| `comment_updated` | a public comment was edited, hearted or lost its image; a thread's reply count changed |
| `comment_removed` | a comment left public view (deleted, hidden, held again); `removed_count` includes replies |
| `comment_pinned` | the subject's pin moved |
| `counters_changed` | any counter changed: everybody's totals, pushed at once when nothing was pushed in the last second, otherwise once when that second is over |
| `counters_outdated` | how far the reader's numbers are from everybody's may have changed: read them again |
| `reaction_added` | someone added a like or emoji, for an animation (who is not said); rate-limited per subject, extra ones are only counted |

**Nobody hears of anything across a block.** An event about a comment does not go to people in a block with its author
or with the author of what it answers; who reacted is not told to those for whom the reaction is not there. A push of
totals does not go to those for whom not all of it changed: they get `counters_outdated`, and so does alone the author
of a comment that only they see. That the numbers moved and who moved them is one value in Valkey
(`engagement:push:due:…`), noted at once and taken at once by the push that tells of it; a push that finds it taken
sends nothing. What a block or its end does to the reader's own numbers, their client reads again
([client contract](realtime.md#client-contract), rule 3); a mute shows with the next read.

`comment_added` / `comment_updated` carry the comment without viewer state and with everybody's number of replies.
Without the comment they say that what the receiver gets differs (a name in it is not for them, or they count its
replies differently): `GetComment` has it. Where more people are apart than a push can leave out, everybody gets the
event without content, and the read refuses those it is not for. To one user:
`review_queue_changed { held_count }` to a subject owner whenever the number of comments awaiting review changes.

## Notifications

Inbox + push, `subject` set to the subject, `data` carries the comment and the version (`edited_at`) it quotes.

| Kind | To | When |
|---|---|---|
| `engagement.comment` | subject owner | a top-level comment entered public view (actor: the commenter, none for a channel identity); or a comment awaits review (no actor, not for blocked commenters) |
| `engagement.reply` | author of the thread; author of the reply answered | a reply entered public view |
| `engagement.mention` | `@mentioned` users who can see the subject | the comment entered public view, or an edit added the mention; once a day per comment and user |
| `engagement.heart` | comment author | the owner hearted the comment; no actor; once a day per comment |
| `engagement.like` | subject owner (comment: its author) | someone liked or reacted with an emoji; grouped per subject naming the newest person and how many others (left out: people in a block with the owner, people the owner muted); once a day per user and subject; never for dislikes |

## Background work

`Engagement::spawn_workers`: the durable consumer (a long `ack_wait`, since account erasure and purges of busy
subjects take a while) and the hourly timer
`engagement.purge_removed_texts`: removed-comment texts go 30 days after the edit or deletion
(`Engagement::purge_removed_comment_texts`).

## Registrations

- Subject resolver for `SUBJECT_TYPE_COMMENT` (owner = the author, path `<subject path>?comment=<id>`,
  interactions while published) so comments can be liked and reported.
- Subject resolver for `SUBJECT_TYPE_USER`, only if no other domain registered one before `Engagement::new` ran
  (any non-erased account by UUID or handle, path `/u/<handle>`, interactions disabled), so accounts can be
  reported; a domain that registers users later replaces it.
- Realtime topic guard for the topic kind `subject`.
- Data exporter `engagement` (comments, kept texts, reactions and their settings, collections with what is in them, reports, screening
  rules, blocks).
- Analytics events `engagement.comment`, `engagement.reaction`, `engagement.share` (the only per-share record),
  `engagement.report`.
- `ChannelDirectory` (`tokuly_engagement::ChannelDirectory`: `owned_channel`, `summaries`), set by the server from
  the video domain. Without one, `CreateComment` with a `channel_id` fails with `CHANNEL_NOT_FOUND`.

## Settings

`TOKULY_ENGAGEMENT_*`: comment and report limits, report repeat window, bookmark collection and size caps, the
emoji-per-subject and emoji-per-person caps, and the subject types that take several emoji per person. Keys and
defaults are in `tokuly.example.toml`.
