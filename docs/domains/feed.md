# feed — ログ・マップストーリー・ニュース

Crate `tokuly-feed`, migrations `1300_feed.sql` to `1309_feed_check_ins_settled.sql`,
API `tokuly.feed.v1` (`ActivityService`, `HappeningService`, `MapStoryService`, `HomeFeedService`,
`NewsService`, `NewsAdminService`, `RecapService`; realtime
`FeedEvent`). Depends on `identity`, `social`, `geo` (where things happened) and
`media` (the image proxy).

The activity log and everything read from it: a person's own log, the
friends' feed, profile activity, map stories, the home feed and recaps; plus
the news reader.

## Behaviour

Domains record what happened with `outbound::activity`
([cross-domain](../develop/backend/cross-domain.md)); the consumer `feed`
stores one row per `activity.recorded`. Nothing is fanned out: every list is a
read that decides **when it is read** what the reader may see.

1. **Audience** of the entry: the owner sees everything; friends see
   `Friends` and `Public`; everyone else, signed in or not, sees `Public`.
2. **Hidden kinds**: a kind (or kind prefix, such as `geo`) the owner hid is
   shown to nobody but the owner.
3. **Blocks**: authors hidden from the reader by a block in either direction
   are left out, and so is any entry that is *about* or *names* such a person
   (`subject` of type user, `with_user_ids`), because its summary carries their
   name.
4. Entries of banned or deleted accounts are not shown to others.
5. **Where** it happened is a row of the geo domain; the entry has its ID. Every
   list asks `Geo::seen_wheres` with the reader, which applies
   [ghost mode](geo.md#where-things-happened), and an entry shown without its
   `where` does not say so. An entry that *is* a position (`needs_where`:
   [a check-in](geo.md#check-ins), a trip's recap) is shown only with it: the
   lists put `Geo::sighted` into their queries, so it takes no place on a page
   and joins no burst, and the people it names are shown only to readers who
   may know it of them.
6. An entry about content **made from other content** (a short from a clip) is
   shown only to whom that content reaches now: its source can be closed,
   narrowed or marked for adults without an event about the content itself.
   `activity::Feed::learn_withheld` asks the domains once for the subjects in
   the stretch being read (`Subjects::withheld`; what is itself [for adults only](../develop/backend/cross-domain.md#content-for-adults-only)
   is among them), and the condition
   every list shares (`push_not_involving`) leaves them out: lists, profiles,
   map stories, their tray and seen marks. A withheld entry takes no place on
   a page and joins no burst. The author keeps their own entries.
9. The words and the picture of something behind a **content warning** now are
   shown as its warning, to its author too
   ([the rule](engagement.md#words-behind-a-content-warning)).

A friendship that ends, a block or a changed preference therefore needs no
clean-up. Apart from rules 8 and 9, what the *content* behind an entry became is not
known at read time, so the producing domains' events are followed (see [Events](#events)): entries
about gone content are deleted, entries follow a changed audience or
publication state and an expired story's entry becomes its owner's own
memory. The latest change per subject is remembered for a few days, so an
`activity.recorded` delivered after the change gets the same treatment, and an
older change delivered after a newer one is ignored. The consumer is
idempotent on the event ID, which also keeps an entry its owner deleted from
coming back on a redelivery.

- **Happenings** (`HappeningService.ListHappenings`) are the map's read: what
  the reader and their friends did in a viewport and a time span, newest first,
  each an entry with the `where` this reader may have. Geo pages the candidates
  of all friends in one query; the entries are read by `where_id`, in batches. A
  page looks at a bounded number of candidates and the listing ends there, so a
  gap never tells of hidden ones. `FeedEvent.happened` goes, when the entry is
  stored, to the friends who pass the same rules at that moment, and
  `gone_where_id` / `gone_user_id` to friends who may not have one any more (a map
  without it ignores the event: [geo](geo.md#what-leaves-a-map-says-so)). A moment, a 2-second vlog and a [drop](geo.md#drops) are in it without an entry in the log: the domain that
  has the thing says for each reader what the map gives them of it
  (`SubjectResolver::map_entries`), because who sees them hangs on more than
  an audience ([moments](moments.md#who-sees-what)). Nothing is stored here, and it is in no
  log, feed or map story. An API token gets it only with the scope that domain's own reads take
  (`SubjectResolver::map_scope`, `moments:read`, `geo:read` for a drop). With `standing` it is what stands until it ends
  by itself (drops), from as far back as a month.
- **Whether a post is on somebody's map** is asked with the post:
  `SubjectEngagement.where_id` is set exactly when `ListHappenings` gives the
  caller that note, story, short, video or stream, by the same reading. The
  engagement domain asks through `core.wheres.on_map` (`MapLayer`, which this
  domain plugs in) and decides nothing itself. It is the ID and never the
  place: a place leaves the server only through `ListHappenings` (which gives
  the one with that `where_id`, however old), so that it takes the scope for
  positions.
  An API token is not told at all: that a friend's post is on the map says
  something about where they were. It costs a few queries for a whole
  page, however long, and one where no friend's post on it has a place.
- **Map stories** are a reading of the same: recent happenings of friends,
  grouped per friend into reels with seen state. What is on the map is in
  the reel, also what keeps no entry in the log (a moment, a 2-second vlog,
  a drop, a watch party): its own domain is asked on every read, as for the map, so a
  moment keeps its lock and its day there and a vlog its hours. So is the
  domain of plans, whose entries are their owner's alone: a map and a reel take
  none of them and give what [plans](plans.md) says for the reader. A kind
  that somebody hides from others is in neither for them. What was
  watched is kept by where it happened (`map_story_views.where_id`), which
  every item has. Viewing one is private: `MarkMapStorySeen` emits nothing
  and tells nobody.
  **What is in neither**, decided in #3966: what happens at no place. That is a community founded or joined and
  its threads, a finished study session (its entry names no room, [school](school.md)), a badge, a level or a
  reward, a new friend, a stamp pack or an emoji published, and a plan whose place is only words. A bump has a
  place and is left out of the reel: the friends who read it may be kept from the person's position. A room in
  spaces is on the map while it is open, by who is in it, and leaves no entry with a place.
- **When somebody last looked at the map** (`HappeningService.LookAtMap`, table `map_looks`) is one row per person:
  an open map calls it every few minutes, and after ten minutes without a call the next one begins a new visit, whose
  `since` is the end of the one before. What began later is new to them ([geo](geo.md#the-happenings-layer-what-friends-do-on-the-live-map)).
  **What they opened there during the visit** (`MarkOpenedOnMap`, table `map_opens`) is new to them no more: `LookAtMap`
  answers it, and `FeedEvent.opened` tells their other devices at once. The server keeps the clients' names of the things
  (`activity:<id>`), the newest 1000, until the next visit begins and for a week at most. Nobody else learns of either;
  both are in their export and go with the account.
- **Home feed** mixes typed cards of friends' notes, stories, lives, videos
  and more. Entries without a card type appear in logs and the friends' feed
  but not here. Entries of one person and kind close together collapse into
  one card. It is for clients of the public API: Tokuly's own apps show notes on
  ノート and the rest in ログ and on the map.
- **Words the domain writes** (the names of kinds, the lines of entries, a recap's title and sentences) are in the
  language of the reply ([`domain.md`](../develop/backend/domain.md#text-from-the-server)).
- **Recaps** (monthly and yearly) are computed on demand and cached; deleting
  or clearing entries invalidates them at once, names and blocked people are
  resolved on every request.
- **News**: RSS/Atom/JSON feeds fetched on a schedule, tagged, ranked per
  reader from their click history with a share of random picks (flagged
  `random_pick`), click tracking, plus product announcements (the update
  log). Readers may let their clicks train the recommender (off by default,
  adults only); `tokuly news-training-export --out <dir>` writes the consented
  clicks as an IDEA dataset that `tools/news-recommender` reads.

### News

- **Sources** are managed by admins (`NewsAdminService`; removing an article
  is also open to moderators) and seeded from `TOKULY_NEWS_FEEDS` when a
  worker starts; a configured source cannot be deleted, only switched off.
- **Fetching is SSRF-safe**: http/https only, no credentials, default ports
  only, and never a loopback, private, link-local, carrier-NAT, multicast or
  otherwise special address, checked on the URL, on what the host resolves to
  at connect time, on the peer actually connected to and on every redirect.
  `TOKULY_NEWS_ALLOW_LOOPBACK` (refused in production) permits loopback for a
  local feed server. One fetch is bounded in time and size.
- **Articles** are stripped to plain text; the canonical URL (no fragment, no
  tracking parameters) identifies one, so an article carried by two feeds is
  stored once for the source that brought it first. Tags are the source's
  default tags, the feed's categories and keyword matches, normalised.
- **Failures** are recorded on the source and retried with exponential backoff.
  Articles are pruned after a retention period once they left their feed, or
  when their source is off or silent for a week.
- **Personalisation**: a reader's first click on an article raises their
  interest in its tags, "more/less like this" moves it more, interests decay
  by half-life. The recommended order ranks recent articles by freshness and
  interest and fills a configured share of positions with random unopened
  ones. Optionally an ONNX model reranks the top articles from the reader's
  recent clicks when `TOKULY_NEWS_RANKER_MODEL_DIR` holds an artifact from
  `tools/news-recommender` whose `model.onnx` has the pinned
  `TOKULY_NEWS_RANKER_MODEL_SHA256`; anything missing or mismatched keeps the
  plain ranking. The model runs in the
  [models role](../develop/backend/cross-domain.md#models), which is where the
  directory has to be; it is loaded on use and released when idle, and a list
  asked for while it loads or is busy is ranked without it. Click history never leaves
  the server.
- **Pictures** (an article's image, a source's icon) are stored as the feed
  gives them and handed out only as URLs of the image proxy of
  [media](media.md): readers' apps never contact the news sites.

## For other domains

Record what happened with `outbound::activity`, in the transaction of the change.

The entry is stored as given, after sanitising: the kind must be dotted
lowercase or the entry is dropped; summaries become single lines; `path` must
be an in-app path; `image_url` http(s) or root-relative; oversized
`data` is discarded. `occurred_at` is the event's
time.

| Field | Used for |
|---|---|
| `kind` | filters, labels, burst collapsing, card type |
| `subject` | card type and link target; duplicate detection in the home feed; `admin.content.removed` |
| `with_user_ids` | "with" avatars; block filtering; bump and new-friend statistics in recaps |
| `where_id` (`ActivityEntry::happened_at`) | puts the entry on the map and in the map stories; "areas" in recaps |
| `needs_where` (`ActivityEntry::needing_where`) | the entry itself says where its author was (rule 6) |
| `data.place_name` (or `data.name` on a place subject), `data.region_code`, `data.region_name` | place and region names in recaps. A region is named by its code, in the reader's language; `region_name` is for a code that is not in geo's tables |

The card type (`ActivityCardType`) comes from the kind (`account.joined`,
`social.bumped`, `social.friend_added`, `geo.new_region`/`geo.region`,
`geo.new_place`/`geo.place`), else from the subject type, else from the kind
family; see `tokuly_feed::kinds::card_type`. A kind is declared with its Japanese
and English words in `ActivityKind` (`crates/core/src/activity_kinds.rs`);
`ActivityEntry::new` takes nothing else. Record a pairwise event (a bump, a new friendship)
once per person with the other as user subject, as `social` does: the home
feed then shows one card when both are the reader's friends.

## Events

Emitted, mostly the outbound requests of `tokuly_core::outbound`:

- `feed.activity.kind_hidden` — someone hid a kind of entry from others. Only
  this domain follows it.
- `notify.requested` — the monthly recap notice.
- `search.changed` — a news article was stored, changed, hidden (source off),
  taken down or pruned: documents of kind `news` (path `/news/<id>`,
  no owner).
- `subject.deleted` — a news article was deleted (`SUBJECT_TYPE_NEWS_ARTICLE`):
  pruned, or with its source. A takedown keeps the row as a tombstone and is
  announced by `admin.content.removed`.

Consumed (durable consumer `feed`):

- `activity.recorded` — stores the entry.
- `geo.recap.deleted` — deletes the recap's entry.
- What may take a happening off somebody's map, besides the content events
  below: `geo.where.withdrawn`, `feed.activity.kind_hidden`,
  `ask.answer.published` (an answer may have another audience),
  `subject.restricted`, `video.owner.suspended`, `live.owner.suspended`,
  `identity.user.birthdate_given` (under 18 by it: what is for adults goes),
  `social.user.blocked`, `social.follow.removed`,
  `social.circle.members_changed`, `social.circle.deleted`,
  `moments.moment.deleted` (friends' moments lock again for who deleted their
  own), `moments.vlog.expired` (its 24 hours are over),
  `moments.vlogs.hidden` (someone left a group chat vlogs were shared with).
  The open maps of the owner's friends are looked at again
  (`crates/feed/src/gone.rs`); nothing stored changes.
- `moments.moment.posted`, `moments.vlog.posted` — tell the open maps of those who
  may have the moment or the vlog; nothing is stored. `geo.drop.placed` does the
  same for a drop, and `geo.drop.opened` for its author, who opened it and the
  first two ([geo](geo.md#drops)). `video.party.reach_changed` gives a watch party
  to the open maps of those who may have it now, and takes it from the others;
  `plans.plan.map_changed` and `plans.plan.people_changed` do so for a plan.
- `identity.user.created` — records `account.joined` (public, path
  `/u/<handle>`).
- `identity.user.deleted` — deletes the user's entries, every entry naming or
  about them, hidden kinds, map-story seen marks, news clicks, feedback and
  interests, recap notices.
- `social.friend.removed`, `social.user.blocked` — forget what the two watched
  of each other's map stories (everything else is filtered at read time).
- `admin.content.removed` — deletes every entry pointing at the subject; a
  `SUBJECT_TYPE_NEWS_ARTICLE` is taken down instead; a user subject is ignored
  (a profile takedown does not erase bumps and friendships).
- `admin.content.restored` — the entries about the content are back, with where they happened.
- Content that went away, deleting the entries about it:
  `notes.note.deleted`, `notes.story.deleted`, `video.video.deleted`,
  `shorts.short.deleted`, `live.stream.deleted`, `stamp.pack.deleted`,
  `emoji.emoji.removed` (disabled or deleted: one enabled again is not announced
  a second time; `because: taken_down` is left to `admin.content.removed`, which can be reversed);
  `ask.answer.deleted` for `ask.answered` entries of what happened until then (not remembered: the question
  can be answered again, and the entry of the next answer stays).
- Content whose audience or state changed, adjusting the owner's entries:
  `notes.note.visibility_changed`, `video.video.published`,
  `video.video.visibility_changed`, `shorts.short.visibility_changed`,
  `live.stream.visibility_changed` map the audience to public, friends or
  private (anything the feed cannot tell the members of, such as close
  friends or a circle, is private; the owning domain announces it to friends
  only). `video.video.unpublished`, `stamp.pack.unpublished` and
  `notes.story.expired` make the entries private; `stamp.pack.published` makes the
  creator's public again (an official pack has no entry). Ordered by `changed_at`, not by delivery.
- `notes.note.edited` — entries about the note get the new excerpt; an entry
  keeps the newest `version` it was given.

## Notifications

`feed.recap_ready` — inbox only, no actor, once per user and month: in the
first days after a month ended in the user's time zone, to users with enough
entries in it. December's notice announces the year. Collapsed per period,
path `/recap/<YYYY-MM>` (or `/recap/<YYYY>`).

Search: documents of kind `news`.

## Background work

- Job `feed.news.fetch` — queued as a source becomes due, is added or changed; fetches it; a per-source lock prevents
  concurrent fetches, and a job that finds it taken is tried again; failed fetches are recorded, not retried by the
  queue.
- Job `feed.news.schedule` (every 30 seconds) — claims due sources and queues
  their fetches. A worker creates the sources of `TOKULY_NEWS_FEEDS` when it starts.
- Job `feed.retention` (hourly) — old activities, map-story seen marks, handled-event
  markers, news articles, faded interests, old recap markers.
- Job `feed.recap_notices` (hourly).

## Registrations

- Subject `SUBJECT_TYPE_NEWS_ARTICLE` for comments, likes and reports
  (official content: no owner, nobody is notified).
- Analytics event `news.click`.
- Exporter `feed`: activities, hidden kinds, map-story views, news clicks,
  feedback and interests, recap notices.

## Settings

`TOKULY_FEED_*` (retention, map-story window, burst window, recap cache and
minimum) and `TOKULY_NEWS_*` (feeds, fetch interval/timeout/size, retention,
random share, affinity half-life, tag keywords, ranker model). Defaults are
in `tokuly.example.toml`. ONNX Runtime is loaded at run time through
`TOKULY_NEWS_RANKER_ONNXRUNTIME`, the same library as the cut-out
(`TOKULY_MEDIA_CUTOUT_ONNXRUNTIME`): the GPU when CUDA can run, the CPU otherwise.
