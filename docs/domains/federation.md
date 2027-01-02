# federation — 連合（Misskey・Mastodon）

Crate `tokuly-federation`, migrations `2600_federation.sql` to
`2647_federation_withdrawals_owed_index.sql`, API `tokuly.federation.v1`
(`FederationService`, `FederationAdminService`; no realtime event), plus plain
HTTP endpoints for other servers. Depends on `identity` and `media` (the image
proxy). The notes it publishes come through `PublicNotes`, which the server
bridges to `tokuly_notes::listed`; the posts of accounts elsewhere that people
here follow go out through `RemoteTimeline`, bridged to `tokuly_notes::remote`; who here follows and blocks whom
is `People`, bridged to `tokuly_social`.

ActivityPub, so accounts and their public notes reach Misskey, Mastodon and the
rest of the fediverse. What is allowed, what is checked and what is limited is
[federation-security](federation-security.md).

## Behaviour

- Off for the server unless its operator turns it on (`TOKULY_FEDERATION_ENABLED`,
  not editable in the console); then opt in per account. An
  account that federates is `@handle@host` elsewhere: WebFinger, an actor with
  its own rotatable key, an outbox of the notes everyone may see. Turning it off
  removes the account from other servers.
- The actor shows what someone signed out sees of the profile
  (`Identity::public_face`): name, avatar, header (`image`), bio (`summary`), the
  links open to everyone (`attachment`, `PropertyValue`, with `rel="me"`) and the
  day it was made (`published`). An account someone signed out may not find shows its name and
  avatar only. A change is sent to the followers' servers (`Update(Person)`) half a
  minute after the last one, if the document reads otherwise than the one last sent
  (`federation_accounts.announced`).
- Public notes go to the followers' servers as signed deliveries with
  retries, [when they become public](#when-a-note-is-sent); edits follow, deletions and narrowed audiences are withdrawn. A note
  carries its markup as HTML, its hashtags (`Hashtag`), its pictures (WebP) and
  videos (MP4) with their descriptions, and whom it names (`Mention`): accounts
  here that federate, and accounts elsewhere written `@name@host`, ten at most.
  Those are looked up when the note goes out, counted against its author, and are sent
  it, followers or not; not when either blocked the other. An
  address that is not found stays text until an edit looks again.
- A note's edits and its deletion reach every server that holds it, also where everyone who followed its
  author has unfollowed, moved, or been removed or blocked. Those are the servers it was sent to and
  those of the accounts that liked, boosted, answered it or voted in it. They are kept per
  [publication](#a-note-that-comes-back) of the note (`federation_note_inboxes`), each written before the first attempt, because an inbox whose answer never came
  may have taken the note, and forgotten once the deletion, or the farewell of the account, was taken there. Until then
  that server is told what becomes of it (`Audience::NoteHeld`), whatever happened to the account's federation in between. An edit goes to a
  blocked account's server too: it replaces words that are public and already there. The account's farewell,
  and a new key before it, go to the servers of all its notes together, to its followers and to whom its notes
  named. A server that fetched a note by itself and shows no sign of it is not known, and not told.
- Other servers take a post's files once, when it arrives, so a note whose video
  is still being made goes out when the file is there, or after six hours without
  it. A video that is only a stream (over a minute), a quote, a stamp and a place are not sent:
  the note ends with a link to itself here instead.
- People elsewhere follow it, and the owner can remove or block them. Whether a `Follow` stands at once is the social
  domain's rule, the same as for a follow of this server (`tokuly_social::admission`): a locked account is
  [asked first](#a-locked-account).
  One whose account says it moved (`movedTo`, [FEP-7628](https://codeberg.org/fediverse/fep/src/branch/main/fep/7628/fep-7628.md))
  is inactive: it is sent no new post and no change of the profile, is no longer counted or listed, and cannot follow.
  Its server still has what it was sent before, and hears what becomes of it like every server that holds a note. Its
  follow is not carried to the new account, which follows by itself if it wants to; it is a follower again if it
  stops saying so (`federation_current_followers`). How many there are, shown to the owner and as `totalItems` of the
  collections, is stored (`federation_follow_counts`) and kept by triggers of the two follow tables; an account that
  moves or comes back changes it through `federation_followers.moved`. Whom an activity goes to is picked in one place
  (`delivery::inboxes`).
- It follows accounts elsewhere, found by address: their public posts reach its
  following timeline as read-only text, marked as remote and reportable, with [polls](#polls) to vote in, their
  pictures and videos through this server, which
  [screens them like uploads](media.md#pictures-and-videos-of-other-servers) first. A changed name, avatar or address
  (`Update` of the account) shows on every post of theirs. An account that moves (`Move`, confirmed by
  the new one's `alsoKnownAs`, and by the old one's `movedTo` or `copiedTo` when the new one sends it) takes along who follows it here, as new
  follows its server is asked for, and who blocked it; the old one's posts leave the
  timeline with the follow. One that says it moved cannot be followed any more (`REMOTE_ACCOUNT_MOVED`, after its
  server was asked whether it still is): its profile leads to the new account in the follow button's place, when that
  one's `alsoKnownAs` names the old one, and otherwise says only that it is no longer used. Who followed it before
  still does, and sees the same. Whoever follows an account that moves is told: quietly when the follow went along, with a
  push when it could not (staff limited or suspended the new account's server, or one of the two blocked the other). A deleted account goes with its posts, also when its
  server no longer shows its key. Accounts elsewhere can be reported;
  a moderator's removal suspends them here. Blocks hold both ways.
- Likes, boosts, public replies and mentions from elsewhere count on our notes and
  are notified. Staff silence, limit or suspend whole servers; anyone can hide a
  server for themselves.

## Which version stands

Servers send what changed (`Update`), several at once and again later when a delivery failed, so an older version can
arrive last. It never replaces a newer one:

| What | What tells the order |
|---|---|
| A post, with its poll | `updated` of the post; then `published` of the activity (Misskey sets it on each); a post without `updated` is older than an edited one, as Mastodon takes it. Of two edits nothing orders, the last to arrive stands |
| Counts of a poll nothing above orders (Mastodon says no time) | the greater total: neither Mastodon nor Misskey takes a vote back. A poll that is over does not open again |
| What a notification quotes of a reply or mention | `updated`, else `published`; an `Update` with neither tells of no edit |
| An account | `published` of the activity, and a document its server was asked for before the kept one was asked for or told is not taken. Mastodon says no time: the last to arrive stands until the account is read again |
| Likes, boosts and replies of our notes | nothing is said: they are counted here, one change of a note after the other |

These times are the other server's own, at most as far ahead of ours as a signature's may be (`signatures::MAX_SKEW`);
one further ahead counts as now.

## What was taken back

An `Undo` or a `Delete` can arrive before what it takes back, and what was taken back can arrive again when the answer
to it was lost. ActivityPub (6.4, 6.10, 7.4, 7.12) says nothing of either; Mastodon remembers the ID for six hours, and that of a post
for good; Misskey remembers nothing. Here the ID is remembered and refused for four days (`taken_back.rs`),
longer than either server tries to deliver, as a digest that does not tell what it was, and only for the account that signed:

| What is taken back | What arrives after it |
|---|---|
| `Like`, `Announce` of our notes | nothing |
| A post: its `Delete`, or an `Update` that narrows it | nothing: neither in timelines nor as a reply or mention. A `Delete` is final for its ID; a post that comes back is another object |
| `Follow` | `Reject`, for ten minutes (below) |
| `Block` | the follows end, as they did there; the block does not stay |
| `Accept` of our follow, after its `Reject` | nothing: the follow it answers is gone |
| A vote | counts: a vote is final ([Polls](#polls)) |
| The account (`Delete(Person)`) | refused (401): its key can no longer be read |

**A follow** is remembered by who and whom, not by its ID, because the ID its `Undo` names is not always that of a `Follow`:

| Server | `Follow` | Its `Undo` names |
|---|---|---|
| Mastodon, Misskey from 2026.12 | an ID of its own | the same |
| Misskey up to 13.11.2 | one ID for every follow of the two | the same |
| Misskey 13.11.3 to 2026.11, Sharkey | an ID of its own | one ID for every follow of the two, which no `Follow` has |

- Only an `Undo` that found no follow and no request is remembered: the `Follow` may still be on its way. One that ended a follow
  is done, and whoever follows again a moment later is taken.
- For ten minutes, in which two activities sent together can change places, every `Follow` of the two is answered with
  `Reject`. None is dropped in silence: its server would show a request for ever. Mastodon and Misskey end whatever follow
  of the two there is at a `Reject`, so both sides agree, and the person there can follow again after it.
- A `Block` ends the follow and Misskey sends the `Undo` of it too, in either order. While the block stands every `Follow` is
  answered with `Reject`; an `Undo` that finds none meanwhile is not remembered, so a follow after the block is taken.
- The same `Undo` again (told by `published`) does nothing: it would end the next follow.

An `Undo` that names only an ID, or an object without saying of what, is looked up among the follows, blocks, likes and boosts of
its account, and the ID remembered if it is no follow that stands; a `Follow` with that ID gets its `Reject` for the same ten minutes.
At most 1,000 are remembered for one account a day and 20,000 for one server: beyond that what is taken back
still goes, but is taken if it arrives later. `Undo` of an `Accept` is not taken.

## Polls

A poll is a `Question` of ActivityStreams ([Vocabulary](https://www.w3.org/TR/activitystreams-vocabulary/#dfn-question)):
its choices are `oneOf` or `anyOf`, each a `Note` with a `name` and its votes as `replies.totalItems`. Votes are what
Mastodon began, Misskey does too and FEP-9967 (a draft) writes down: a `Create` of a `Note` with a choice's `name`, no
`content`, in reply to the poll.

**Polls of accounts elsewhere** are part of their posts (`polls.rs` reads them, `tokuly_notes::remote_polls` keeps
them) and look like our own.

- Their server counts. What it last told is shown with the time it was told; `Update(Question)` from the account that
  wrote the post brings newer counts, another end, or that it is over (`closed`, a time or a yes). Mastodon sends one at most every
  three minutes, Misskey one a vote. An update that only counts is no edit of the post and not one of
  the posts its author may make in a day.
- At most 50 choices of 500 characters are taken. A poll beyond that, or with an empty choice or two of one name, is
  not shown in part: its post links to it (`RemoteOrigin.poll_elsewhere`).
- A choice without a number is a server keeping its results back (so Mastodon says it): the results are shown as "later",
  not as zero. Misskey does not say how many people voted: the votes are shown instead.
- Choices that are others than before are an edit of the post, and forget the votes cast from here, as Mastodon forgets
  all of them: whoever voted can vote again. The post is marked as edited; no notification says so.

**A vote from here** goes to the author's own inbox, one activity for each choice, signed as the voter: that server
learns who voted for what, and nobody else is told, not even through an inbox its accounts share. The screens say before
the vote that it is sent there and is final. It is added to the counts shown until the next ones arrive.

| Why a vote does not count | What the voter sees |
|---|---|
| The poll is over | no choices to press; `POLL_CLOSED` if it ended a moment ago |
| It asks something else than the voter read: a vote says which choices it was picked from (`choices_version`) | `POLL_CHANGED`: nothing is recorded or sent, and the poll is shown as it is now (`GetPoll`) |
| Their account does not federate | `FEDERATION_OFF` |
| One of the two blocked the other | `REMOTE_ACCOUNT_BLOCKED`; once nobody here reads the author any more, the post is gone (`NOTE_NOT_FOUND`) |
| Its server refuses it (it suspended this server), is down until it is given up on, or the poll ended or one of the two blocked the other before it arrived | under the poll: it did not arrive (`Poll.vote_undelivered`), and it is not in the counts any more |
| Its server took the message and does not count it | nothing: servers do not say so. The next counts are without it |

An erased account's votes are deleted here; its `Delete(Person)` is all its polls' servers hear. Neither server takes a
vote back, so nothing offers to. A block changes nothing about a vote that
arrived; one still on its way is not sent any more. An account that moved may vote.
Of a settled delivery of a vote only the ID and the type are kept. While the voter is suspended a vote waits, for 30 days
at most, like their notes; after that it did not arrive. Several choices are several activities, and the vote is one: if
any of them is refused for good, the whole of it is said not to have arrived.

**Polls of notes here** go out as part of the note, which is then a `Question`: `oneOf` or `anyOf`, `endTime`, `closed` once it is
over, and `votersCount`. The note's own address and the outbox say the same. A poll that went out before this was built
went as a link, and stays one on the servers that have it unless its author edits the note.

**Votes from elsewhere** (`Federation::voted`) are counted with those from here by the same function
(`tokuly_notes::polls`, reached through `PublicNotes::vote`): once an account and choice, one choice of a `oneOf`, a
name that is a choice letter for letter, while the poll runs. A vote is never a reply, and nobody is told of it. These do not count, and are
answered like one that does (202, the same words): one of an account in a block with the author, either way; of a
limited or suspended server, as its follows are refused (a silenced one votes); in a poll whose author is suspended or whose note is no longer
everyone's; and an `Undo`, `Update` or `Delete` of a vote, which is final. An account that votes more than 60 times a minute
gets 429, so that its server sends the vote again instead of its being lost.

**Results** go out as an `Update` of the note. The first vote queues one for three minutes later (Mastodon's interval) and
the votes until then are in it, so a poll sends at most one every three minutes, and one more when it ends (`close_polls`).
No vote makes a delivery of its own. They go where an edit of the note goes, and to the servers of those who voted. `updated` is
only there if the note was edited: Mastodon takes a newer one for an edit. An older `Update` of a note still on its way to a
server that was down is dropped when there is a newer one (`federation_notes.newest_update`), so old counts never
arrive after the results. A vote cast while the poll itself goes out is told like any other (see
[what is said of a note](#what-is-said-of-a-note-and-when)).

**Who sees the results when** holds on other servers as far as they can keep to it:

| Chosen here | Sent before the end | Sent at the end |
|---|---|---|
| Always | the counts | the counts, and `closed` |
| After voting | choices without `totalItems`, no `votersCount`, no `Update` for a vote | the same |
| After the end | the same as after voting | the same |

Nothing in ActivityPub shows counts to those who voted alone, and a server that had them would show them to everybody, so
"after voting" is hidden until the end elsewhere; the composer says so where it is picked. A choice without a number
reads as 0 votes on Mastodon and Misskey, which do not say that results are kept back. What someone there voted
is added to the count they see by their own server.

**Who voted is told to nobody**, the author included. `note_poll_remote_votes` has the account and its choices only so that it
counts once. A row goes when the poll ends, or before that with the note, or when the account is deleted on its server. The vote
stays counted, as one of an erased account of this server does: a count that moves would say who voted. The row of an
account that is suspended here, or whose server is, stays until the end too: let back in, it cannot vote again. That a server holds the note only because
somebody there voted (`federation_note_inboxes.by_vote`) is left out of the author's data export.

## When a note is sent

**When it becomes everyone's, whenever that is, once.** That is when it is posted, when its author opens to everyone what was for
friends, or when the mark for adults comes off. It goes as it reads then. One that was withdrawn goes out
[as another object](#a-note-that-comes-back) when it is everyone's again. An edit changes nothing about who may see a note, so it opens none.

`federation_notes` has a row for a note that was sent, none for one that never was: `published`, `withdrawn`, or `left`, which
went with the farewell of its account. What made the
note everyone's (`publishing::Opening`) goes with the decision, also while the note waits for its video or for the end of a suspension:

| What made it everyone's | How it is known | Never sent before | Withdrawn before |
|---|---|---|---|
| It was posted | `notes.note.created` | sent | |
| Something about the note itself: its audience, its mark | `notes.note.visibility_changed` with `by_lock: false`; `subject.unrestricted` | sent | sent as another object |
| Its author unlocked the account | `notes.note.visibility_changed` with `by_lock: true` | **not sent** | sent as another object |

An unlock opens all the notes of an account at once, through one event for each. Those are no news to other servers, so only what they
had before the lock goes out again. A note posted, or opened by its author, while the account was locked stays here until its author
changes who may see it once more.

Never sent, only listed in the outbox:

- a note from before the account began to federate (`federation_accounts.enabled_since`). Turned off and on again it begins anew, and nothing from before
  comes back. Other servers were asked to delete what they had with the farewell. One that did not take it, because the account was
  on again before that, or because it was given up on, is still told of each note it holds: an edit, a narrowing, a deletion. An edit made while the
  account is off is not told, and neither are new counts of a poll;
- a note that became everyone's after its author's account moved away. One that was everyone's before still goes out, and one that was out can come
  back. When the move is taken back this ends.

**The time is when it was posted** (`published` of the note and of the `Create`), not when it was opened. Other servers sort it
there:

| A `Create` whose `published` is old | Mastodon 5.0.4 | Misskey 2026.12.0 |
|---|---|---|
| On the profile | at its time (its ID is made of `published`) | at its time (likewise) |
| In the home timelines of followers | only if it is less than six hours old, at its time (`REAL_TIME_WINDOW`) | at its time if it is less than three minutes old or newer than the oldest one the kept timeline has; who has the timeline open gets it at once |
| Whom it names is notified | only if it is less than six hours old | yes, and so is who asked to be told of every note of the account |

So a note opened after more than six hours is on the profile on Mastodon and nobody there is told of it. A time that is not true
would put it at the top everywhere, and is not said.

## What is said of a note, and when

**Nothing before it is published.** Until then a vote, an edit or a withdrawal finds nothing that other servers have. The note
is looked at once more when it is published (`look_once_more` in `publishing.rs`): one that is no longer everyone's is withdrawn, a
newer text goes out as an `Update`, and newer counts, or the end, with the next `Update` of the poll, three minutes later. A vote is counted in
the transaction that asks whether the note is published, so the two take turns (`publishing::lock`).

**One after the other.** Other servers answer before they are done with what they took, and work on several at once. To each
inbox, an `Update` of a note therefore goes a minute after what was said of it before may have been taken
(`after_what_comes_first` in `delivery.rs`), and waits for what is being sent; it also waits while the `Create` has only
failed so far, until that is taken or given up on. Other notes and other inboxes are not held up.

**But a withdrawal does not wait for what was said before.** The `Delete` of a note that was deleted, narrowed, marked for adults only or closed with
its author's lock goes at once, and what of the note was not sent yet never is. Where the note, or an edit of it, may have been taken in
the three minutes before, or is being sent, the same `Delete` goes once more when those are over (`until_done_with`,
`federation_deliveries.once_more`): a server that was not done with the note may have forgotten the first. "May have been
taken" (`sent_at`) is an answer of 2xx, an error of that server (5xx), or no answer after the connection stood.

One thing it does wait for: a server that is still to be told of [a new key](#a-replaced-key) would refuse the `Delete` signed with
it, so there it goes with everything else, ten minutes after that server took the `Update`.

**Who follows whom** goes one after the other too: a `Follow` and its `Undo`, an `Accept` and a `Reject`. Both servers end whatever
follow there is between the two accounts, whichever the `Undo` or the `Reject` names, so one that is still on its way when the same two
have a new follow, or a new request, is not sent any more.

| | Mastodon 5.0.4 | Misskey 2026.12.0 |
|---|---|---|
| An `Update` before the `Create` | makes the note of it, if it is less than a day old | drops it: the counts of the `Create` stay |
| A `Delete` before the `Create` | refuses the `Create` | drops it: the note stays |
| A `Create` of an ID that was deleted | refuses it for good (a `Tombstone` of the ID) | makes the note |
| A `Create` that failed there for a passing reason | | again after 60 to 72 seconds |
| A second `Delete` | finds no note | finds no note |

### A note that comes back

**A `Delete` is final for the object it names.** ActivityPub does not say whether one can come back. Mastodon refuses its ID for good, and its own
"delete and redraft" makes another object. So does Tokuly (`documents::Published`):

- Each time a note becomes everyone's it is a **publication**, counted in `federation_notes.generation`. The first is the object `/ap/notes/<id>`,
  the later ones `/ap/notes/<id>/2`, `/3` and so on. `url` is the note's one page, whichever it is. Mastodon and Misskey know a
  post by its `id` alone, keep `url` as a link for people, and ask only that it is on the same server or `https`.
- The object of a publication that ended answers 410 with a `Tombstone`; one that never was, 404.
- A withdrawal is a `Delete` of the publication that was out, and **nothing takes it back**: it is tried until it is taken or given up
  on, also when the note is everyone's again by then. The note that is back does not wait for it, and goes with a
  `Create` to whom any new note of the author goes.
- Every `Delete` is an activity with its own ID. Where one was given up on, the next withdrawal of the note, or its deletion, sends another,
  for each publication some server may still have. None goes where one is still on its way.
- What answers the note says `inReplyTo` with the publication there is now.

Replies, likes and boosts that other servers gave the earlier publication went there with it. Here they are kept with the note. Whoever liked it
then and likes it again counts once, and can take that back (`federation_interactions.generation`). What still comes for the earlier one is not taken.

Until this was built, a note that came back had the same `id` as before. Every note that was out then counts as publication 1, at the address it had.

The farewell of a whole account (`Delete` of the actor) goes once. Misskey takes nothing signed by an account it was told is
gone, so a `Create` it tries again after that is refused, and so would a second farewell be; Mastodon deletes the account.

## Moving an account

An account moves to another one, here or elsewhere, as [FEP-7628](https://codeberg.org/fediverse/fep/src/branch/main/fep/7628/fep-7628.md)
describes it (`/settings/move` on the web and in the app; `aliases.rs`, `leaving.rs`, `successor.rs`).

**Coming here.** The owner names the other accounts that are theirs, by address or by the URL of the profile
(`TOKULY_FEDERATION_MAX_ALIASES`, 10 by default). The actor lists them (`alsoKnownAs`) and the followers' servers get an `Update`. The rest is
the old server's: it sends the `Move`, and every server that has followers of the old account, this one too, checks the alias
and follows the new one. Taking one off the list is always possible, with federation off too.

**Leaving.** The owner names the new account and confirms with the password. Its document is read then, never taken from
the cache, and refused with a reason: it is the account itself (`MOVE_TARGET_IS_SELF`), does not name this account
(`MOVE_TARGET_NOT_LINKED`), moved itself (`MOVE_TARGET_MOVED`), is suspended, or the last move is less than
`TOKULY_FEDERATION_MOVE_COOLDOWN_DAYS` ago (30 by default, `MOVE_TOO_SOON`). Then:

1. The move is recorded and the actor says `movedTo`; an `Update` goes to every server the account is known to
   (`Audience::KnownTo`, [below](#a-replaced-key)).
2. `federation.send_move` reads the new account again. If it still confirms, the `Move` goes to the followers' servers. A server that does not answer is
   asked again every five minutes for a day. If it no longer confirms, or the account was suspended or turned federation off meanwhile, the move
   is taken back as if it had not been (no waiting either), an `Update` to the servers of step 1 says so and the owner is told.
3. `federation.carry_followers` takes the followers here along, a page at a time: each follows the new account by the
   rules of any follow (blocks, a locked account, who may follow) and then no longer the old one. Where those rules refuse it, the old
   follow stays and the person is told where the account went. Who blocked the old account has the new one blocked too.

**Afterwards** the account can sign in, read, export and use everything between friends. Nobody newly follows it (a `Follow` from
elsewhere gets a `Reject`; followers it has stay), it follows nobody new elsewhere (their servers would drop it), not even in place of an account that moved, and it publishes no new note for everyone
(`ACCOUNT_MOVED`). Edits and deletions of what it published still go out. Its profile leads to the new account with a button to follow
that one.

**What the others do with it.**

| | Mastodon | Misskey |
|---|---|---|
| The new account there names the old one | by address only; its document says so up to three minutes later if it was read just before, and until then the move is refused here | by address only, at once |
| Its people move over | at the `Move` | at the `Update` with `movedTo` already, so a move taken back before its `Move` has moved them |
| Their follow of the old account | ends | stays |
| Shows the old account as moved | until an `Update` without `movedTo`, or until it reads the actor again; until then nobody there can follow it (403) | until an `Update` without `movedTo`, or until it reads the actor again |
| Another move of the same account | passed over for 7 days | passed over for 14 days |

**Undone**, which takes the password too, it says `movedTo` no more and an `Update` tells it to every server the account is known to: one whose people all went along has no
follower left. Followers who went along do not come back, and the time until the next move counts
from the last one, undone or not.

Where the account lives changes in one transaction with the `Update` that says so. What the servers were last told is
`federation_accounts.told_moved_to`. A move that ended while nobody could be told (the account was suspended, or the server's switch
was off) is told by the hourly housekeeping, or when the suspension ends. An ordinary change of the profile (name, picture, words, the
other accounts, the lock) goes to the followers' servers only.

Whether an account moved is one row, read through `tokuly_identity::moves` by everything that publishes for an account or gives it a follower.

## A locked account

Its actor says `manuallyApprovesFollowers: true`, and an `Update` goes out when the lock changes. A `Follow` is answered
with `Accept` or `Reject` (ActivityPub 7.5); until the owner answers it gets neither, which is what a pending request is:
Mastodon and Misskey show one to whoever asked, take it back with `Undo`, and drop it at a `Reject`.

| What happens to a request (`federation_follow_requests`) | Here | Its server hears |
|---|---|---|
| The `Follow` comes again | the same request, no second notification | nothing |
| The owner approves, or unlocks the account | a follower | `Accept` |
| The owner declines it or blocks the account | gone | `Reject` |
| `Undo` of it, or a `Block` from there | gone | nothing |
| Its account is deleted there, or it or its server is suspended by staff | gone | nothing |
| Its account moved, or its own server suspended it | not shown or counted until that ends | nothing |
| Staff limit its server | shown; it can be declined, not approved (`REMOTE_SERVER_LIMITED`) | nothing |
| The account here [moved](#moving-an-account) | shown; it can be declined, not approved (`ACCOUNT_MOVED`), also by an unlock | nothing |

Unlike a request of someone here, one that is declined is told, so the screens say so. A request is no follower: the counts
move when it is approved. Requests count toward the limit of followers, and one account may ask another ten times a day.
Who followed before the lock stays. The notes of a locked account do not leave the server, so an approved follower
gets them only once it is unlocked.

## A suspended account

A suspension hides the account on other servers in a way its end undoes. ActivityPub has no activity for that: its
`Delete` is for good (6.4), and servers drop the account, its posts and every follow with it. Tokuly says and hears what
Mastodon defined for it, `suspended` (`toot:suspended`) in the actor's document.

| | While suspended | When it ends |
|---|---|---|
| Sent | `Update(Person)` with `suspended: true`, to every server the account is known to (`Audience::KnownTo`, [below](#a-replaced-key)) | `Update(Person)` as the profile is, to the same servers |
| The actor | 200: `suspended`, the handle, the key and the inboxes, nothing else of the profile | as before |
| WebFinger | answers | answers |
| Outbox, collections, notes | 403, to a visitor and to a signed request alike | as before |
| Followers and follows, both ways | kept | kept |
| New posts, edits, answers to follows | wait | go out ten minutes after the `Update`, edits after the notes |

- What takes something back goes out during a suspension too: a note that is deleted, or marked for adults only, is
  withdrawn at once (`Delete`), and its URL answers 410; a follow that ends (`Undo`) or is refused (`Reject`) is told.
- A `Follow` that arrives meanwhile is taken (a locked account is asked, and sees it after), and its answer waits like everything else, so the follower's server shows a request
  until then. Likes, boosts, replies and mentions are acknowledged and dropped. `Undo`, `Block`, `Accept`, `Reject` and
  posts of accounts it follows are handled as always.
- What waits is a delivery with the status `held`, or a row in `federation_held_notes` for a note that was not yet made
  into deliveries (scheduled, or its video still being made). Each looks again at the end whether it is still wanted, and a note whether
  that server is still to be sent it. Notes and edits wait 30 days at most: a suspension may have no end.
- The ten minutes are for the `Update` to arrive first, also at a server that was just restarting: Mastodon drops what an
  account it takes for suspended sends.
- Mastodon deletes what it has of an account 30 days after it heard of the suspension, ends the follows both ways and
  keeps the account suspended as if its own staff had decided it. The end of a longer suspension brings nothing back
  there, and the account is seen again only when that server's staff lift theirs.
- What other servers were last told is `federation_accounts.told_suspended`. It is compared with `users.banned_at` under
  the row's lock (`standing.rs`), so events may come twice, late or in the other order. The hourly housekeeping makes up for one
  that never came, or that came while the server's switch was off; one account's failure keeps no other from its turn,
  and the job fails at its end.
- A ban without an end is a suspension without an end: nothing erases the account by itself. The farewell
  (`Delete(Person)`) goes out when the account is erased or its owner turns federation off.
- Misskey does not know `suspended`: the posts it already has stay visible there, and nothing new arrives. Its
  own suspensions send a `Delete`, which is taken here as an account that is gone.
- An account that was suspended when a suspension still sent the farewell is off. When its suspension ends its owner
  turns federation on again; the followers it had elsewhere are not restored, because their servers deleted the follow.

An account elsewhere whose document says `suspended` is hidden here the same way (`suspended_there_at`, apart from staff's
own `suspended_at`): its posts leave the timelines, nobody newly follows it (`REMOTE_ACCOUNT_SUSPENDED`), and nothing new of
it is taken. Only its own server can say so: in an `Update` the account signed, or in its document read there. What was known
of its profile and every follow is kept, and is there again once its document no longer says so. If it posts although it
counts as suspended, its server is asked how it stands, so an end nobody told of is found.

### An account elsewhere that can no longer be shown

Who has a tie to it (follows it, is followed by it, or blocked it) still sees who it is, and can leave: the lists and the
profile keep its name and its address, and unfollowing never asks its server. Everyone else gets the reason of the lookup.
`RemoteAccount.follow_refusal` says why nobody newly follows it.

| Its state | In the lists | Its profile, for someone with a tie | Lookup by someone without one |
| --- | --- | --- | --- |
| Suspended by its own server | "suspended on its server" before the address | name and address, and that its server suspended it (`ACCOUNT_SUSPENDED`) | `REMOTE_ACCOUNT_SUSPENDED` |
| Its server answers 404 or 410 | as before: only a read of the account finds out | name and address, and that it is no longer there (`ACCOUNT_GONE`) | `REMOTE_ACCOUNT_NOT_FOUND` |
| Its server sent `Delete` | gone, with the follow | none: there is no tie left | `REMOTE_ACCOUNT_NOT_FOUND` |
| Its server does not answer | as before | as last known, without a word: servers come back | the lookup's error |
| It moved | the new account under it | a link to the new account | the same |
| Its server is limited by staff here | as before | whole; a new follow is refused (`SERVER_LIMITED`) | the same |
| It or its server is suspended by staff here | gone, with the follow | none, like a suspended account of this server | `REMOTE_ACCOUNT_NOT_FOUND` |

An open list or profile shows a change when it is next read.

## Endpoints

The edge forwards these to the API unchanged; each answers 404 while the server
does not federate.

| Path | What |
|---|---|
| `GET /.well-known/webfinger?resource=acct:<handle>@<host>` | the actor of an account that federates, suspended or not. The host may be in its own alphabet (`とくりー.ゆき.com`); every address in the answer is `xn--…` |
| `GET /.well-known/webfinger?resource=acct:<host>@<host>` | the server's actor: Mastodon asks for it before it believes a fetch or a report that actor signed |
| `GET /ap/users/<actor id>` | the actor (`Person`, `Service` for bots), with its public key |
| `GET /ap/users/<actor id>/outbox` | `Create(Note)` for the notes everyone may see, paged |
| `GET /ap/users/<actor id>/followers`, `/following` | counts only |
| `POST /ap/users/<actor id>/inbox`, `POST /ap/inbox` | activities from other servers |
| `GET /ap/notes/<id>`, `/ap/notes/<id>/<n>` | the first and the `n`-th [publication](#a-note-that-comes-back) of a note: a note everyone may see, a Tombstone (410) once withdrawn, 403 while its author is suspended |
| `GET /ap/actor` | the server's actor, whose key signs fetches and reports |
| `GET /.well-known/nodeinfo`, `/nodeinfo/2.1` | where the NodeInfo document is; NodeInfo 2.1 |

## For other domains

Nothing calls in, and of the social domain it asks what becomes of a follow (`tokuly_social::admission`) and who is
locked (`audience::locked_among`). The server bridges three traits, `tokuly_federation::PublicNotes`
(the notes everyone may see, and whether only a suspension hides one, to `tokuly_notes::listed`; votes from elsewhere in their polls, to `tokuly_notes::polls`), `RemoteTimeline`
(posts of accounts elsewhere that people here follow, to
`tokuly_notes::remote`, in the same transaction), and `People` (followers, follows and blocks here, to `tokuly_social`).
The other way, votes in their polls leave, and changed counts of ours are told, through
`tokuly_notes::remote_polls::RemoteVotes`, answered by `may_vote_elsewhere`, `send_vote` and `tally_changed`. Counts of likes, boosts and
replies from elsewhere are handed to notes through
`tokuly_notes::remote::set_counts`. Moderation reaches it through
`admin.content.removed` and `engagement.report.created` below.

## Events

Payload structs are in `tokuly_federation::events`, written in the transaction
of the change.

Emitted:

- `federation.interaction.withdrawn` — a reply or mention from elsewhere no
  longer counts: its post was deleted or narrowed there, or its account or
  server is gone.
- `federation.follow_request.withdrawn` — a request to follow a locked account
  is gone without its owner's answer: every row of [the table](#a-locked-account) that says "gone",
  unless the owner declined it. Notify takes its notification back.
- `federation.interaction.edited` — the post of a reply or mention was edited
  there and is still public: `body` is what its notifications quote now, `emojis` the
  custom emoji of its server that the body names (name and picture, served here),
  `edited_at` which version that is ([Which version stands](#which-version-stands)).

Consumed (durable consumers `federation-notes`, `federation-accounts`,
`federation-profiles`, `federation-moderation`, `federation-reports`; every handler reads the note or
account as it is now, so a repeated or late event changes nothing; withdrawals
and changed profiles are handled while the server's switch is off too, publications are not):

- `notes.note.created` — published (`Create` to the followers' inboxes) if its
  author federates and everyone may see it. Once published it is looked at
  again: somebody who narrowed it or locked the account meanwhile found nothing
  to withdraw. An event that comes again makes up for a look that was missed.
- `subject.restricted` — a published note that was marked for adults is
  withdrawn (`Delete`).
- `subject.unrestricted` — a note whose mark was taken off (by its
  author or by a won appeal) goes out, if everyone may see it.
- `notes.note.visibility_changed` — a published note nobody outside its
  audience may see any more is withdrawn (`Delete`); one that everyone may see
  now is published ([when](#when-a-note-is-sent)).
- `notes.note.edited` — a published note goes out again (`Update`).
- `notes.note.deleted` — a published note is withdrawn for good; what accounts
  elsewhere did to it goes.
- `identity.user.deleted` — the account is taken off the fediverse like one
  turned off (`Delete(Person)`); its blocks, hidden servers and interactions go
  now, its key, publications and deliveries once nothing is left to deliver, and a replaced
  key as [above](#a-replaced-key). Other servers are told for up to about two days, one that is suspended here too.
- `identity.user.banned`, `identity.user.unbanned` — other servers are told how the
  account stands now ([a suspended account](#a-suspended-account)).
- `identity.user.updated`, `identity.user.privacy_changed`,
  `social.follow.settings_changed` — what a profile shows someone signed out may
  read otherwise, or whether it approves its followers: `federation.announce_profile` is queued if the account federates.
  An unlock also queues `federation.approve_waiting`.
- `admin.content.removed` — `SUBJECT_TYPE_REMOTE_ACCOUNT` only: the account
  elsewhere is suspended here (follows both ways and its posts go; it is no
  longer heard, looked up or followed).
- `engagement.report.created` — with `forward_to_remote`, for an account
  elsewhere or one of its posts: a `Flag` of this server's goes to that
  account's server, once per report.

## A replaced key

A server believes what is signed with the key it has of an account. Told of another one, it takes that from an `Update`
signed with the key it knows. So a replaced key is kept until each server has the new one, and signs two things only
(`LastWords` in `handover.rs`): the `Update` with the account's new key, and the farewell, to a server that never took
that `Update`. Everything else is signed with the account's own key.

- The `Update` goes to every server the account is known to (`Audience::KnownTo`, `federation_known_to`): each one
  something of the account was ever queued for, and each one whose account asked to follow it, blocked it, answered,
  liked or boosted a note of it, or voted in a poll of it. Such a server has read the actor and keeps its key,
  whatever became of the follow or the note since. It is written down where it happens (`known_to.rs`), in the
  transaction that queues the delivery or takes what came in, and an inbox is forgotten when it took the account's
  farewell, which goes to the same inboxes, and when the account's federation is purged (its next actor is another one). A farewell that is taken after the account
  was turned on again leaves the server known, also when it is off once more by then: that farewell is another one, and answers for itself.
  What is written down is an address, one row for each inbox the account was reached at or heard from; an inbox
  of an account stored here is written as the inbox that account says it shares (one delivery stands for the
  accounts that name the same shared inbox, as ActivityPub has it). A row is told as it is, whatever the account
  it came from names now and whether that account is still stored. Beside the rows, every account elsewhere that
  still has to do with the account (it follows, is followed, asked to follow, blocked, liked, boosted, answered,
  voted, or is named in a note of the account) is told where it is now, at the inbox it shares or else its own:
  a server that moved its inboxes since is reached, and one whose only stored account was dropped stays known by
  its row. Neither one inbox nor a host stands for a server: where each account has its own inbox, one may refuse
  what another takes (the inbox of somebody who blocked the account), and the sites of one network share a host
  and keep their own accounts. An inbox that is gone ends only its own delivery.
  A block and what was done to a note stay stored when the account stops federating. They say where it is known
  only while an address of their server is written down: a server that took the farewell has none and is not told
  of a later key, and one it never reached is told where it is now.
  A changed profile goes, besides the followers' servers, to those that do not have the key yet, at every address they
  are known at (`handover::untold`). Migration 2633 is the
  index the writing uses (an account by its inbox).
  Whatever else the account sends to a server waits until that server answered the `Update`, and ten minutes more:
  Misskey answers first and stores the key afterwards. A server that is down holds up only what goes to itself.
  Not known, and not told: a server that only looked the account up and was sent nothing. A Misskey among them
  believes the replaced key for whatever the account sends it later.
- When the `Update` is given up on, or refused, what waited goes out with the account's own key.
- `federation_key_handovers` has one row a server (its host, no address): the key it took last. What waits for a
  server looks again after the next attempt at any of its addresses, since it has the key once one of them took it. After two replacements in a row a server
  is told of the newest key with the one it knows, and the `Update` with the key in between is not sent any more.
- A replaced key is deleted when no server needs it: at once if none knew it, with the last answer otherwise, and at the
  latest when a delivery is given up on (46 hours and 45 minutes with the settings as they come, and the ten minutes),
  counted from when the server [can be sent something](#what-could-not-be-sent). From
  then on it signs nothing, and the next hourly pass deletes it. A suspension or a farewell that has to be told in that
  time begins it again, for the servers still not told.
- Turned off, the account owes those servers the farewell instead of the `Update`; turned on again, the `Update`
  again. That one goes to every server the account is still known to: whoever did not take the farewell has the account as it was
  before, and what was still to tell it (a key, the end of a move) was dropped. Each change takes back the one and queues the other in one transaction: the hourly pass lets go of a server
  nothing is owed to, so there is no moment between the two.
- Of an erased account, a replaced key stays only while the farewell is owed to a server that knows no newer one, no longer
  than that, and signs only the farewell: without it that server would keep the account and its posts. It goes with the
  last such delivery, or in the erasure itself when none is owed. The row has the key, its name and the day it was
  replaced, by the account's ID, and nothing of the profile.
- An operator deletes replaced keys at once with `tokuly forget-replaced-keys`
  ([a leaked key](../operate/configuration.md#a-leaked-federation-key)). A server not told by then does not believe
  the farewell: Misskey keeps the account.
- A server that answers 401 to the replaced key has read the actor meanwhile, and gets the same again with the new one.
- An account that moves says `movedTo` with the newest key in one `Update`, and so does one that came back without `movedTo`. The
  `Move` waits until no `Update` of the account is on its way to that server, as it does without a new key.
- Each key has an ID of its own: `<actor>#main-key`, after that `<actor>#key-<UUID>`. Misskey keeps a key in memory for
  twelve hours by its ID, whatever an `Update` says, and drops what the new key signs under the old ID.

What other servers do, seen with Mastodon 5.0.4 and Misskey 2026.12.0:

| | Mastodon | Misskey |
|---|---|---|
| Took the `Update` | believes the new key, and the old one no more | believes the new key at once, and the old one for up to twelve hours, until its memory of it ends |
| Never got it | refuses the new key (401) while its copy of the account is less than a day old, then reads the actor again; believes the old one until then | never reads the actor again for it: believes the old key only |

## What could not be sent

Nothing goes to a server that staff suspended, and nothing to any while the operator's switch is off, but what takes
something back, at once: the withdrawal of a note, signed with the account's own key, and the farewell of an account,
signed [with the key that server knows](#a-replaced-key). An `Update` of an account that meets this is cancelled, and its address marked in the same
transaction (`federation_known_to.missed_since`, `missed.rs`).

- The hourly housekeeping tells the marked addresses that can be reached again how the account stands then, whatever
  they missed and however often: one `Update` (the key, the profile, where the account lives, whether it is suspended).
  It is signed and waited for as [after a new key](#a-replaced-key), so a server that knows only the replaced key
  believes it, and what else goes there comes after it. An `Update` or a farewell that is queued for the address before
  that takes the mark away.
- A profile changed while the switch is off is queued as at any time, and so cancelled and marked. An unlock in that time
  lets nobody in who waits elsewhere: the owner answers those requests.
- A server that is let back (from suspended to anything else) is told by every account known there, also by one that
  missed nothing of this: its people's follows ended with the suspension, and with them the changes of a profile.
  `SetInstancePolicy` writes the moment down (`federation_instances.let_back_at`), and the housekeeping marks the
  addresses. A name below it that another decision suspends has its turn when that one ends.
- 500 addresses a pass, those that wait longest first, whichever accounts and servers they are of.
- While an address of an account that is on is marked, the replaced key that server knows is kept. The mark of one that is
  off or erased keeps nothing. `tokuly forget-replaced-keys` deletes replaced keys all the same.
- **The withdrawal of a note that a suspended server could not check** goes at once all the same (Mastodon may read the new key
  itself), and is `owed` until that server was told of the key, whatever it answered: Misskey answers 202 before it looks at the
  signature, and drops what it does not believe. The same pass sends it again when the server is let back, 500 at a time and the oldest first. It
  waits there for the `Update` like everything else, and its attempts begin anew. While it is owed the server counts as holding the note. It is
  kept as long as the mark above, also when the note is back as [another object](#a-note-that-comes-back) by then, and with an account
  that was off for a day it goes.
- **An edit of a note, or a poll's counts, that a server which holds the note could not be told** is `owed` in the same way, the newest alone,
  and goes when the server is let back, or when the switch is on again if it was queued before that was turned off (an edit made while it is
  off is not told). A note posted meanwhile is not sent afterwards.
- A withdrawal that is refused for its signature (401) by a server that is not suspended is tried again like one that got no answer:
  Mastodon does not read a key again that it has for less than a day.
- What `told_suspended`, `told_moved_to` and `announced` say is what was queued for everyone; the mark is what one address
  has not got of it.

## Notifications

Through `outbound::notify`, in the notes category, subject the note
(`SUBJECT_TYPE_NOTE`) where there is one; `data` carries `actor_url`, `address`
and `url`, and for a reply or mention also `interaction_id` (what the events
above name) and `edited_at`. A person reads the server's name in its own alphabet
(`RemoteActor::shown_address`); `path` and `data.address` keep it as it travels. The custom emoji
that the name and the quoted post use go along (`NotificationRequest::emojis`), their pictures
served by this server; a push keeps their `:name:`, as Mastodon's and Misskey's do.

| Kind | To | When |
|---|---|---|
| `note.remote_like`, `note.remote_boost` | the note's author | an account elsewhere liked or boosted it; gathered per note |
| `note.remote_reply` | the note's author | an account elsewhere replied publicly; quoted, a content warning quoted instead of the text |
| `note.remote_mention` | the account | a public post elsewhere mentioned it; quoted like a reply |
| `note.remote_moved` | who follows it here | an account elsewhere moved; one entry an account, and once a move. In the inbox alone when the follow went along to the new account. With a push when it could not, unless they hide the old one's server |
| `federation.move_failed` | the account | its own move was taken back, because the new account no longer confirmed it; opens `/settings/move`, with a push |

`social.follow_request` (the social domain's own notification) says that an account elsewhere asks to follow a locked
account, unless the owner hides its server or staff silenced it.
A move opens the new account's profile, or the old one's when the new one is suspended or a block stands between them:
nobody is led there, and the entry does not name it.
Likes and boosts open the note; a reply or mention opens its author's profile
here (`/fediverse/@name@host`), where they can be blocked and their server
hidden.

## Background work

- Job `federation.deliver` (`{ batch }`) — the attempts that are due of a batch of
  up to 100 deliveries (a note's Create, Update or Delete, a vote, an Accept or Reject, a
  Follow or its Undo, the account's Update or Delete), eight at a time: asks whether
  each may still go, signs it with the account's key as it is then (a server that is being told of a
  new one: [a replaced key](#a-replaced-key)), sends it, and records
  how it ended. The deliveries and the first job of each batch are stored in the
  transaction that causes them. While any is open the batch queues its next job, for
  when the first may be tried again.
- An inbox that does not answer, or answers 408, 429 or 5xx, is tried again after the
  retry delay, four times as long each time and at most a day, and given up on after
  the configured attempts; any other refusal ends the delivery. Each delivery has its
  own pause (`retry_at`): one server that is down holds up nothing else in its batch.
- The `Update` of an account is its profile: of a settled one only the ID and the type are kept.
- An attempt is claimed first (`claimed_at`). One whose process died is made again
  five minutes later; the activity has the same ID, by which the other server knows it.
  Mastodon and Misskey do not look at the ID of a report (Flag): one sent twice is two
  reports to their moderators. Everything else finds its first effect there and changes nothing.
- Job `federation.publish_note` (`{ note_id, author_id, publication, until }`), one a
  note — looks every 20 seconds whether the note's video has its file, then sends it; also sends what waited for the
  end of a suspension.
- Job `federation.tell_counts` (`{ note_id, author_id, ended }`), one a note — sends the counts of its poll
  ([polls](#polls)), three minutes after the first vote since the last time, and at once when the poll ended. While
  its author is suspended the results wait with their notes.
- Job `federation.follow_move` (`{ from, to }`), one a moved account — blocks and follows
  of the old account become ones of the new.
- Jobs `federation.send_move` and `federation.carry_followers` (`{ user_id, move_id }`), one each an account that moves — see
  [moving an account](#moving-an-account).
- Job `federation.approve_waiting` (`{ user_id }`), one an account — after an unlock, accepts the requests that wait, 100 at a
  time; it stops when the account is locked again, and leaves what `follows_from` or a limited server keeps out.
- Job `federation.clear_server` (`{ server }`), one a suspended server — takes away what there was of it, a page a run: what its
  accounts did to notes here, then their follows, requests, posts and pictures, 200 accounts at a time, then what was waiting to go
  there. The request that suspends writes a row in `federation_clearings` and answers; from then on nobody is shown any
  of it, because whoever reads follows, requests, counts or posts reads the views that leave such servers out
  (`federation_current_followers`, `federation_current_following`, `federation_waiting_follow_requests`, `federation_current_follow_counts`,
  `note_remote_open_authors`; the numbers of a note: `Federation::leaving_counts`). **Read those, not the tables, wherever
  something is shown, counted or sent.** Lifting the suspension ends the job: what it had not reached is there as before. An account's follows, requests, posts and
  pictures are there or gone together; its likes, boosts and replies went before them, so they can be gone where the follow is back.
  Staff see how many accounts are left (`Instance.accounts_to_clear`).
- Job `federation.announce_profile` (`{ user_id }`), one an account — sends the actor to
  its followers' servers if it changed.
- Timer `federation.measure`, every minute — how many deliveries wait to be sent; not those held for a suspended account.
- Timer `federation.fold_counts`, every five minutes — how many accounts, followers, followed accounts and
  interactions each other server has is the sum of its rows in `federation_instance_counts`: database triggers add
  a row for each change, waiting for nobody, and this makes one row a server of them again.
- Timer `federation.reread_followers`, hourly — reads again the accounts of followers elsewhere not read for a
  week, 500 at most, those longest unread first, each by one process: one that moved goes quiet.
- Timer `federation.housekeeping`, hourly — tells other servers of suspensions and their ends that no event brought and of moves that ended untold, tells servers [what they missed](#what-could-not-be-sent), and drops settled deliveries, notes that waited 30 days for the end of a suspension, replaced keys no server needs any more, turned-off accounts (their keys) a day
  after nothing is left to deliver, what was [taken back](#what-was-taken-back) four days ago, and remote actors that nobody here follows,
  is followed by or names in a published note.
- Metric `tokuly.federation.posts_dropped` (attribute `cap`: `minute`, `day`).

## Registrations

- Subject `SUBJECT_TYPE_REMOTE_ACCOUNT` (by an ID of its own here, owned by
  nobody) for reports.
- `UpdateFederationSettings`, `RotateFederationKey` and everything about moving the account are session-only: API
  tokens cannot take an account onto other servers, change its key or move it
  (`crates/core/src/api_access.rs`); the staff service is session-only too.
- Private keys (`federation_accounts.private_key`, `federation_former_keys.private_key`,
  `federation_instance_key.private_key`) are sealed with the server secret and
  resealed by `tokuly rekey`.

## Settings

`TOKULY_FEDERATION_*`: the switch, request timeout, delivery attempts and retry
delay, follower and following limits, the days between two moves and how many other accounts one may name, per-server and per-account inbox caps,
and loopback for development only (refused in production). Defaults are in
`tokuly.example.toml`.
