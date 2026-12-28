# notes — notes, stories (記憶)

Crate `tokuly-notes`, migrations `0700`–`0739`, API `tokuly.notes.v1` (`NoteService`, `NoteDraftService`,
`NoteMuteService`, `NoteListService`, `AntennaService`, `NoteChannelService`, `ClipService`, `StoryService`; realtime
`NotesEvent`). Depends on `identity`, `social`, `stamp`, `media` and `emoji`.

Notes are short posts (「今何してる?」); stories are 「記憶」: a title plus 1–10 photos, videos or things that the owner's
friends see for a day and that stay in the owner's archive afterwards.

## Behaviour

Posts and stories:

- Notes grow to a few thousand characters with server-parsed markup (`tokuly_notes::markup`, pure: bold, italic,
  strike, code, quotes, links, mentions, hashtags, custom emoji, a safe subset of animated effects). The server
  returns the parsed tree as `Note.body`; clients render it and never parse text. Images with alt text, or one
  video, an optional stamp, place tag, poll and content warning.
- A note and a story can be marked [for adults only](../develop/backend/cross-domain.md#content-for-adults-only). A marked
  note does not leave the server, and one that is marked later is withdrawn from other servers.
- An account that [moved to another one](federation.md#moving-an-account) publishes no new note for everyone (`ACCOUNT_MOVED`): `settle_audience`, which every note and
  every change of audience passes, asks. A scheduled one goes back to the drafts and its author is told.
- Replies (threads), likes, renotes, quote notes, edits within a window with readable history, delete and redraft,
  server drafts and scheduled notes, pinned notes, per-author analytics, a first-use rules agreement (raising
  `RULES_VERSION` in `tokuly_notes::rules` asks everyone to agree again before their next note).
- Polls: votes are final and private, never shown to anyone including the author. Counts show per
  `results_visibility` and never move when a voter's account is deleted. A vote says which choices it was picked from
  (`choices_version`, a digest of them); one for others than the poll has is refused (`POLL_CHANGED`), whoever's poll it is.
  Accounts of other servers vote in public ones by the same rules, naming the choice itself
  ([federation.md](federation.md#polls)); who did is kept until the poll ends (`note_poll_remote_votes`).
- Tokuly Bot (`tokuly_notes::answers`): a note that mentions `@tokuly_bot` and whose author the bot answers has the
  answer on it (`Note.bot_answer`). **It is a part of the note, as a poll is, and no note of the bot's**: exactly the
  people who see the note see it, no count moves, and nobody who follows the bot is shown anything. It has no likes and
  no replies; what is said about it answers the note, and a reply that mentions the bot is the next question.
  - Whether a note asks is decided before its transaction (`AskedBot`, which the [chat](chat.md) domain answers through a
    bridge: only it knows who switched the bot on and agreed to what) and written in it, so the note is born with the
    place of its answer. A mention that asks nothing says so to nobody: it would tell about the author's settings. Their
    own composer tells them.
  - `note_answers` holds one row a note: asked, answered, failed or removed, at one `asking`, a number every asking gets
    anew. An answer to an earlier asking is not taken. A question nobody answered within ten minutes fails.
  - **An answer stands on the notes that were read for it, and any change to one of them removes it at once**, whoever
    makes it; one being made is not taken. These notes are the question and those above it that went to the AI service
    (`note_answers.made_from`, with what an earlier answer among them was read from). A change is an edit (words,
    warning, descriptions), another audience, the mark for adults, a picture taken away, the author's lock or
    suspension or the end of it, and a deletion: by the author, by a takedown or with the account. A question back from a
    takedown has lost its answer. What leaves the note as it was (an edit with the same words, the same audience again)
    removes nothing, and neither do its numbers, a pin, a channel it is taken out of, or a list it is for that grows
    (another follower or friend, somebody new in a circle): whoever comes in that way sees the question and all it was
    answered from alike. The database does it, in the transaction of the change (`note_answers_take_back`, called by the
    triggers of migration 0739 on `notes`), whatever writes the note. A question edited to mention the bot no more loses
    the place of the answer too.
  - **Nothing is asked by itself.** A question is asked as the note is posted, or edited to be one, and again only when
    its author says so on the card (`AskBotAgain`), which they can wherever there is no answer: removed or failed. That
    counts for their hourly limit like the first time. So nobody else can use it up, and what they do to a note above
    costs nothing. Of two at once one asks.
  - That an answer failed or was removed everybody sees; why, that one can ask again, and that notes above were not read
    for it, the author alone.
  - What the bot may read with a question (`Notes::question_of`): the notes above it, ten at most, that everybody who
    sees the question sees: listed ones, and the author's own for the same audience. A note marked for adults goes only
    with a question marked so. Whether its author lets an AI service read it is the chat domain's to ask.
  - It goes where the note goes and nowhere else: deleted, taken down, erased and exported with it, and a
    report quotes it with the note's words. The search, hashtags, trends, antennas, the activity log, echoes on the map,
    link cards, notifications and other servers have the note without it: they read the note's own text.
- Stories: a title and items, visible to friends (or the friends chosen for it) while live, then the owner's
  archive by day; viewer list, reactions (replies are DMs), highlights on the profile.
- An item of a story is an upload or a thing of this instance (a note, a video, a place), and a story may be things
  only. Of a thing the item holds the address and nothing else: whoever watches reads its card with
  [`ResolveLinks`](engagement.md#links-to-things), so the audience of the story never widens the thing's, and a thing
  that is deleted, hidden, for adults only or across a block is the "not available" card in a story that stays. The
  author is asked to be able to see it when they post (`STORY_THING_NOT_FOUND`), through `core.link_names`; another
  site's address is refused (`STORY_LINK_UNSUPPORTED`). The cover of a story is its first photo or video, and a story
  of things has none; a report names the things by address.
- Timelines: friends, following, global, per user, per hashtag, mentions, lists, antennas, channels, clips. Trends
  (hashtags and notes, per language) count each person once, by their latest use, halved over time; accounts too young
  count for nothing, same-day new accounts count as one person, suspended accounts and the author's own reactions do
  not count.
- Muting (`NoteMuteService`: words, conversations, renotes of a person) plus social's follow mutes apply to home,
  following, global, hashtag, list, antenna and channel timelines and trending notes — not to profiles, threads,
  mentions or a note opened directly.

Who may see what (every read goes through `tokuly_notes::visibility`, `sees_note` / `sees_story`; one implementation;
audiences are `tokuly_social::graph::ContentAudience`):

- The author always sees their own. Public: everyone, but a locked author's public notes only reach their followers
  and friends. Followers, friends, close friends, a circle, or named people (direct): exactly that audience; a note
  to a circle shows to non-members as followers-only, so members never learn about the circle. Private: nobody else.
- A reply is never shown more widely than the note it answers: it takes the narrower of the two; an answer to a close
  friends, circle or direct note becomes a direct note to its author (and the people it named); an answer to a private
  note is private. A reply narrower than public is also visible to the author answered.
- Stories: the owner; friends while live or while in a highlight. `Story.visibility` is `FRIENDS` or `CHOSEN`: only the
  friends named for this story (`story_audience`, えらんだともだち). It is never `CLOSE_FRIENDS`, which is the list kept in
  ともだち; another audience is refused (`INVALID_VISIBILITY`).
- Nobody sees anything across a block, and nobody sees content of a suspended or deleted account. Ties and blocks are
  read on every request, so an unfollow, unfriend or block applies at once.

Listed notes:

- A note is `listed` when everyone may see it: public and its author neither locked nor suspended. Only listed notes
  are in search, hashtag counts and trends, the global timeline, quotable, and renotable by people other than the author. A renote
  never shows the note to anyone outside its audience. A lock or unlock applies at once.
- The number of notes on a profile (replies aside) and of the outbox (public ones, with replies) is stored per audience
  (`note_audience_counts`, kept by triggers on `notes`): a request adds the audiences the viewer is in, picked by the
  same condition as the notes themselves (`visibility::sees_note`), and counts only the direct notes that name them.
  A lock not heard of yet takes the listed ones out at once, as from the lists.
- The number of a hashtag, on its page, in completion and in search, is of the listed notes that are there for the
  reader: without those of who is in a block with them or was locked or suspended a moment ago, and without those for
  adults only where they may not see them. The number of recent notes beside a trending hashtag leaves the same people
  out (`hashtag_trend_authors` has whose notes were counted), and so does the number of notes in a clip. The order of
  the ranking is one for everybody: each run leaves out who was locked or suspended a moment ago.
- Other servers get listed notes only (`tokuly_notes::listed`, through a server bridge to the federation domain,
  as an anonymous viewer sees them); federation follows the events below to withdraw what stops being listed
  ([federation-security.md](federation-security.md)).
- Posts from other servers arrive the other way through `tokuly_notes::remote` (a server bridge): kept apart from
  notes, shown read-only only in their readers' following timelines (the people who follow their authors there),
  with pictures, avatars and videos through media's `remote`, which screens them, never from the other server;
  storing a post asks for its files, and deleting it lets them go (`remote::let_go`). They go when nobody reads their author and after a retention period
  (a taken-down post stays, emptied, so it is never taken again). An author whose own server suspended them keeps their posts here, shown to
  nobody until that ends (`note_remote_authors.suspended`). Likes, boosts and replies elsewhere are handed
  over as counts (`remote_*_count`) beside the counters; the likers and renoters lists show people here only.
- Polls of those posts (`tokuly_notes::remote_polls`) take votes by the rules of our own (`polls::Asked`) and are the same
  `Poll` to clients. Their server counts, so they are shown as it last told them (`counted_at`); a vote goes out through
  `RemoteVotes`, which federation answers, in the transaction that records it ([federation.md](federation.md#polls)). No
  realtime event tells of newer counts: a timeline has them when it is next read.

Lists, antennas, channels, clips:

- Lists (`NoteListService`): named sets of accounts with a timeline of their own, under the same visibility and mute
  rules. The owner always sees a list; anyone else only when it is public, its owner is in good standing and no
  block hides it, otherwise `LIST_NOT_FOUND`. Nobody is added across a block; on a public list locked accounts are
  only allowed when the owner follows them or is their friend (`MEMBER_NOT_ALLOWED`). Making a list private drops its
  followers.
- Antennas: saved searches that collect new notes into a timeline only the owner sees. Sources everyone (needs
  keywords), following, a list, chosen users. A note matches when every word of one keyword group appears in its text
  or content warning (NFKC, lowercased) and no excluded word does. Only notes the owner may see are collected, and
  the timeline shows only those they still may see.
- Channels: a topic timeline anyone can post into (channel notes are public; a reply stays in the channel of the note
  it answers). Channel notes stay out of home, following and global timelines unless the reader follows the channel.
  The owner edits, archives and names moderators; moderators edit, pin and take notes out of the channel (the note
  stays on its author's profile). A channel of a suspended or deleted owner, or of an owner in a block with the
  caller, reads as gone (`CHANNEL_NOT_FOUND`). Archived channels take no new notes and leave the featured list. A block ends a
  moderator's seat.
- Clips: a named, public or private collection of notes. Everything a reader gets from a clip is computed from the
  notes that reader may see, so a clip never confirms a note hidden from them. A note goes into a clip only if the
  clipper may see it.
- The uploads of a deleted note or story leave their public addresses at once
  ([withdrawn](media.md#withdrawn-assets)), unless a draft or another note shows them: "delete and redraft" stores the
  draft first, so its pictures stay usable, and at their addresses, for as long as the draft or a note made from it is
  there. A picture taken out of a draft can be used again, unless it came from the deleted note: that one leaves its
  address then. So does one of a deleted draft that no note shows.
- Account deletion deletes the account's lists, antennas, clips and channels; it leaves other people's lists, list
  follows and antennas. Notes others posted in a deleted channel stay, outside any channel.

## For other domains

Rust entry points (bridges and tools, not for general use):

- `Notes::post_note(&self, author, text) -> AppResult<Uuid>` — posts a note for the demo simulator, recording the
  author's agreement to the rules and skipping the posting rate limits.
- `tokuly_notes::listed` — `Notes::listed_note`, `listed_notes_by`, `listed_note_count`: listed notes as an anonymous
  viewer sees them (for federation). `hidden_by_suspension`: whether nothing but its author's suspension hides a note.
- `tokuly_notes::remote` — `add_reader`, `remove_reader`, `forget_author`, `store`, `delete`, `set_counts`, `origin`,
  `mutes_words`: posts from other servers (called by federation's bridge, in its own transaction).
- Worker entry points, public for tools and tests: `handle_event`, `refresh_trends`, `expire_stories`,
  `close_polls`, `close_remote_polls`, `publish_due_drafts`, `match_antennas`, `notify_post`, `purge_remote`.

Other domains' APIs this one uses: `tokuly_media::assets` (holders `notes:note:<id>`, `notes:story:<id>`,
`notes:draft:<id>`; purposes `NOTE_IMAGE`, `NOTE_VIDEO`, `STORY`) and `text_links`; `tokuly_stamp::{ensure_usable,
record_send, stamp_refs}`; `tokuly_social::graph` (audiences, locked, follows, mutes, blocks, `record_interaction`);
`tokuly_identity::settings::privacy_of` and summaries.

## Events

Payload structs live in `tokuly_notes::events`; written in the transaction that makes the change.

Emitted:

- `notes.note.created` — a note, reply or quote note was posted.
- `notes.note.deleted` — gone for good; `reason` is `author`, `moderation`, `account_deleted` or `media_deleted`.
- `notes.note.edited` — the author changed a note's words within the edit window. Audience and media do not change.
- `notes.note.asked` — a note asks Tokuly Bot, under the number `asking`: as it is posted or edited to ask, and
  each time its author asks again. Consumed by chat, which answers it, and by notes itself, which has whoever is looking
  at the note read it again.
- `notes.note.answer_removed` — what Tokuly Bot answered to a note is taken back. Consumed by notes itself, for
  whoever is looking at the note.
- `notes.note.visibility_changed` — the author changed who may see a note, or locked or unlocked their account
  (once per public note whose reach changed). The withdrawal event, below.
- `notes.note.viewed` — a signed-in non-author viewer's view counted. For monetization, only while it is on
  (`core.view_events`) and for a verified author; anonymous views and the author's own views have no event.
- `notes.story.created`, `notes.story.deleted` (same reasons; not for an expiry), `notes.story.expired` (exactly once,
  shortly after the story's day ends: it left the tray and is archive-only).
- `subject.deleted` — shared event ([`docs/develop/backend/cross-domain.md`](../develop/backend/cross-domain.md)) for a
  note or story deleted for good, in the same transaction; not for an expiry or a narrowed audience.

Likes and renotes emit no event; they are analytics. Views are analytics too, with `notes.note.viewed` added for monetization as above.

The withdrawal event (`notes.note.visibility_changed`) tells consumers (feed, notify) who lost access:

- `visibility` is the audience now in effect (a public note of a locked author reads followers).
- `visible_to` is who besides the author may still see the note: `null` = everyone, `[]` = nobody, otherwise the
  audience (plus the author answered, for a reply narrower than public, minus people in a block with the author).
  Anyone shown the note earlier who is not listed lost access.
- At most `tokuly_core::events::MAX_VISIBLE_TO` people are named. A longer audience, and every lock change, names only
  the people this domain told about the note or who reacted to it; if that is still too long, nobody (`[]`): too much
  is withdrawn rather than too little.
- `by_lock` says that the change comes from a lock or an unlock of the author's account, not from this note. The federation
  domain sends out a note its author opens, not every note an unlock does.
- `changed_at` orders two changes of one note, not the event's time.
- Never forward this event to webhooks or outside parties: `visible_to` is the author's friend list.

Consumed by durable consumer `notes` (`Notes::handle_event`), every handler idempotent:

- `identity.user.deleted` — deletes the user's notes and stories with everything on them (uploads released, search
  documents removed, hashtag counts corrected, delete events with reason `account_deleted`), their likes, renotes,
  views, reactions and highlights, and removes them from other people's mentions, delivery records, close-friends
  audiences and remote-post readers. Replies others wrote stay and show what they answered as unavailable.
- `admin.content.removed` — `SUBJECT_TYPE_NOTE` / `SUBJECT_TYPE_STORY`: deleted as the author would (reason
  `moderation`, actor the moderator); a post from another server is hidden for good and emptied. Nobody is notified
  here: admin tells the owner.
- `admin.content.restored` — the note or story is back as it was, with its reactions, replies and counts; nobody is
  notified and no other server is told. A story whose time is over is back in the archive only.
- `media.asset.deleted` — safety net for forced deletions: the upload leaves every note and story showing it; a note
  left with nothing and a story left without items are deleted (`media_deleted`).
- `social.follow.settings_changed` — re-reads whether the account is locked and re-lists its public notes (search,
  hashtag counts, global timeline), one `visibility_changed` per note whose reach changed; of a suspended account once
  the suspension ends.
- `identity.user.banned` / `.unbanned` — reads whether the account is suspended and takes its public notes off the
  lists that count (search, hashtag counts), or puts them back, as its lock says; no event, since every domain hides a
  suspended account by itself.
- Both states are read again under the author's lock for every batch of notes, never taken from the event, so of a lock,
  a suspension and their ends in quick succession the last one holds. Who is told of a new note or of a poll that
  ended, and whose antennas take a note, is decided under the same lock. The timer `notes.author_standing` finds an account
  whose event was missed or whose notes were only partly brought in line.
- `social.user.blocked` — removes the one standing grant between the two (being chosen for a story);
  every read already asks social who is blocked.

## Counters

The replies, quotes, renotes, likes and clips of a note, and the notes of a channel, are for each reader as many as the list
behind the number has for them ([the rule](../develop/backend/cross-domain.md#content-only-some-may-see)). Notes of people
the reader muted count.

- **Stored** is what is open to everybody: replies, quotes and channel notes that are listed and not for adults only (a note
  taken out of its channel is not in it), likes and renotes of accounts that are not suspended. A locked account's likes
  count. A clip counts while it is public and its owner is not suspended. The triggers of migrations 0729 and
  0733 are the one place that moves these numbers, in the transaction of the change.
- **For a reader** (`note_counts`) a request takes off what is by accounts apart from them (in a block, or locked or
  suspended a moment ago), and adds what is not open and they may see. It is one query for a page of notes, over the
  indexes 0726 to 0728; without a block and a fresh lock or suspension nothing is asked for likes and renotes.
- A like and a renote carry whether their giver is suspended (`note_likes.suspended`), kept with the other copies of an
  account's standing (`authors`).
- A clip in the number is one the reader could open (`clips::shown`): nobody's in a block with them, and their own also
  when it is private.
- `Note.counters` are the reader's, and so are those in the answers to a like and a renote.
  `Note.counters_apart` is how far they are from everybody's, left out where they are the same.
- After the reader's own block or follow, or the end of one, the clients read the numbers of every note they hold again
  (`recountNotes`, `packages/core`), and change nothing else of it.
- Other servers are told none of these numbers: a note goes out without totals.
- **Locks.** A transaction that takes several of these rows takes notes first, the newest first, then channels, then the
  counts per audience, then hashtags.

## Realtime

`NotesEvent`. Topic `subject:3:<note_id>` (`SUBJECT_TYPE_NOTE`; the topic kind `subject` and its guard belong to
`engagement`, which lets a client subscribe only to a note it can see at that moment):

- `counters_changed` — likes, renotes, replies, quotes or public clips changed (views alone do not push). The numbers are
  everybody's: a client shows them moved by the `counters_apart` it last read. People in a block with whoever liked,
  replied or renoted do not get it: their own number did not move.
- `counters_outdated_id` — how far a reader's numbers are from everybody's may have changed: read the note again. It goes
  to those in a block with whoever acted, on the topic, and to everyone there after a lock, a suspension, a mark
  for adults, a changed audience or an erased account. Of a reply or a quote that is not open only its author and those it
  told hear, each on their own connection, and no longer whoever is in a block with the author by then: the topic says
  nothing, and others who may see it have the new number with their next read.
- `note_deleted_id`, `note_edited` (read again), `link_preview_resolved` (to the topic only when the note is listed;
  always to the author).
- `bot_answer_changed_id` — what Tokuly Bot answers to the note is there, failed, was removed, or is asked for
  again: read the note again. It carries no text, so whoever may not see the note any more learns nothing.
- `poll_updated` — someone voted (coalesced) or the poll closed. Carries whether it closed and, only when everyone may
  see results, the voter count; clients read the note again.

User-scoped: `story_posted` (to everyone the story is shown to, as they will see it), `story_deleted` (the same people
if still live; always the owner), `story_viewed` and `story_reaction` (to the owner).

## Notifications

Category `notes`; the actor is the other user, so per-friend mutes apply. Only people who may see the note are
notified, each at most once per note (reply, then quote, then mention). Replies and mentions are not announced to
someone who muted the conversation; an edit announces only people mentioned for the first time.

| Kind | Recipient | Notes |
|---|---|---|
| `notes.like` | note author | Collapsed per note; unlike and like again within a day is announced once. |
| `notes.renote` | note author | Same. |
| `notes.reply` | author answered | Body is the reply's text. |
| `notes.quote` | author quoted | |
| `notes.mention` | each mentioned user | People in a block with the author are not mentioned (their `@handle` stays plain text). |
| `notes.direct` | each person a direct note names | Only people whose `direct_messages_from` accepts the author can be named (`DIRECT_NOT_ALLOWED`); not repeated when the audience changes later. |
| `notes.post` | followers who ask for post notifications and may see the note | Top-level notes only, from the `notes.post_notify` job; not to people already told. |
| `notes.poll_ended` | voters who may still see the note, and the author | Once per poll. For a poll of another server, the voters who still read its author, five minutes after its end or when its server says that it is over; opens the author's profile here, `data.url` is the post. |
| `notes.schedule_failed` | author of a scheduled draft that could not be posted | `data = { draft_id, reason }`; path `/notes/drafts`. |
| `notes.story_reaction` | story owner | Collapsed per story and person; a changed emoji replaces the earlier one. |
| `notes.list_added` | person added to a public list | Once per person and list a day, capped per owner. |
| `notes.antenna` | antenna owner, when on | Collapsed per antenna and rate-limited. |
| `notes.channel_removed` | author of a note a moderator took out | Not for one's own note. |
| `notes.channel_moderator` | the new moderator | |

Activity entries: `note.posted` (audience follows the note's: public if listed, friends for a friends or followers
note and for a locked author's public note, private otherwise), `note.replied`, `story.posted` (friends; private for a
story for chosen friends, since the feed cannot know who was chosen). A note's place tag is where it happened, as a named place;
a note without one and a story carry where the author was when they asked for it (`on_map`) ([`Where`](geo.md#where-things-happened)). A scheduled
note records nothing: nobody is there when it goes out.

Search documents: `note` (while listed; replies included), `hashtag` (while at least one listed note carries it, with the
count of what is not for adults only, `note_count - adults_only_count`; the trends worker re-sends documents whose
counts moved). Channels are found in their own list (`ListChannels` with a query), not in search.

Paths: `/notes/<note_id>`, `/notes/tags/<tag>`, `/stories/<story_id>`, `/notes/lists/<id>`, `/notes/antennas/<id>`,
`/notes/channels/<id>`.

## Background work

The card of a note's first link is looked up by [media](media.md#links-in-texts), which has notes push
`link_preview_resolved` at every look that changes it. Besides that, the event consumer and:

- job `notes.link_preview` — hands on to media the looks that the release before queued ([until when](../agents/release.md)).
- job `notes.post_notify` — `notes.post` notifications, 100 followers per transaction; who was told is in
  `note_recipients`, written with the notification, so nobody is told twice. Who may see the note is read in that
  transaction, with the author held (`Notes::begin_telling`, as for a poll that ended and for antennas). Whoever cannot open the note yet,
  because its author was unlocked a moment ago and the pass has not listed it, is not told, nor later; the same holds
  for people an edit mentions;
- job `notes.antenna_match` — queued once per new note, idempotent; cost does not grow with the number of antennas
  (both are queued in the transaction that posts the note);
- timer `notes.expire_stories` — marks stories past their day as archived and emits `notes.story.expired` once each; visibility never
  depends on this pass;
- timer `notes.author_standing` — lists or unlists the notes of accounts whose lock or suspension, or its end, was missed
  or only partly applied, hourly; one account's failure keeps no other from its turn, and the job fails at its end;
- timer `notes.trends` — recomputes `hashtag_trends` (with `hashtag_trend_authors`) and `note_trends`, one at a time (advisory lock);
- timer `notes.due` — closes ended polls and tells voters once, also of polls on other servers; fails the questions to
  Tokuly Bot nobody answered in time; publishes each due draft as its author exactly once,
  keeping the reason on the draft when posting fails;
- timer `notes.remote_retention`, hourly — purges posts from other servers past their retention.

## Registrations

- Subjects `SUBJECT_TYPE_NOTE` (interactions on: likes and replies are native, the generic domains add reactions,
  bookmarks, shares and reports; `own_replies`, so no comments: a note's comments are its replies) and `SUBJECT_TYPE_STORY` (interactions off, reportable), visibility-aware. For
  reports they also resolve what reached the reporter before it was hidden from them (made private, blocked, expired
  story): a public note, a note they were told about (kept in `note_recipients`), liked or renoted, a story they
  watched. Posts from other servers resolve as notes with no owner and interactions off, until taken down.
- `ProfileExtension`: `ProfileStats.note_count` with the owner's notes the viewer may see.
- Exporter `notes`: rules agreement, notes (with what Tokuly Bot answered to them), likes, renotes, notes announced to the user, stories, views, highlights,
  lists, list follows, antennas, channels, channel follows, clips.
- Analytics `note.post`, `note.like`, `note.renote`, `note.view` (one per viewer per window), `story.post`,
  `story.view`.

## Settings

Groups: story lifetime, posting rates, view window, trends (interval, window, minimum authors, account-age guards),
story expiry and schedule intervals, retention of posts from other servers; keys and defaults are in
`tokuly.example.toml`.
