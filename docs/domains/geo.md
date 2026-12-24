# geo — location, ghost mode, footprints

Crate `tokuly-geo`, migrations `0300_geo.sql` to `0306_geo_check_in_wheres_index.sql`, ClickHouse table `backend/clickhouse/0300_geo.sql` (`geo_points`),
API `tokuly.geo.v1` (`LocationService`, `PlaceService`, `WhereService`, `HistoryService`, `FootprintService`, `TripService`,
`SafetyService`, `ImportService`; realtime `GeoEvent`). Depends on `identity`, `social` and `media`.

Where friends are: live pins with ghost mode, places and visits, gatherings, footprints, trips, place alerts, SOS.

## Behaviour

How a sample travels: device (through the realtime gateway's `LOCATIONS` stream or `LocationService.ReportLocations`)
or simulator (`Geo::ingest`) → a pipeline that runs per user, in order, under a Valkey lock → live state (Valkey and
the core geoindex), stays → visits, places, nights and distance, footprints (PostGIS cells and regions), raw history
(ClickHouse) and, for live samples only, place alerts, trip ETA, gatherings and the pin sent to each friend through
their ghost rule.

- Skipped: unusable samples (no or impossible coordinates, accuracy negative or worse than 10 km, from the future or
  older than the backlog limit), duplicates, samples older than the newest one processed, and samples at or before the
  latest `StopSharing` of that device (its own clock and running sequence, so an upload still on its way does not turn
  sharing back on; the first fix after the stop resumes it). A stop pauses nothing when the newest fix came from
  another device of the account after it.
- The web (and the web installed to the home screen) sends this device's position only while Tokuly is open; the
  app also in the background. So the web says "only while Tokuly is open" wherever it shows that sharing is on, and,
  while this device shares from the web, the map's top chrome and the location-sharing card of the privacy settings
  offer the app (「アプリならバックグラウンドでも位置情報を共有できるよ！」), where it is to be had for this phone (a
  store page or the APK; not on an iPhone today) and never inside the app's web views. "Later" rests it like the
  web's other offers, as its own kind (`location-app` in `apps/web/src/lib/nudge.ts`). The general offer (home
  screen first, then the app) floats only on calm pages, never on the map.
- What a client says about sharing follows what the server took (`deliveryState` in `@tokuly/core/map`), never what was
  sent: "sharing" only after a position was accepted (an upload it answered without taking the sample changes nothing); after two in a row that were not, 「いまの場所がとどいてないよ」 with
  when the last one arrived, and the next goes out at the moving pace even from a device that lies still.
- Fixes worse than 100 m move the pin only when no good fix arrived recently and never feed stays, distance or
  footprints. Mock locations move the pin but leave no footprints.
- A user who switched off `record_history` still shares live (pin, time on the spot, place badge) but gets no visits,
  nights, distance, footprints or raw points. Raw points older than `location_history_days` are deleted daily.
- Stays become visits matched to places (home, work and school are detected and shown as a badge to friends, never as
  a name). A custom place is public, for friends or private; under 18, and without a birthdate, a public one is
  stored for friends on creation and on every edit (`settled_place_visibility`, `reach::may_tag_place_publicly`),
  as a note's place tag is. Footprints are H3 cells (resolution 9 is the truth, parents at 7 and 5) with percent explored per country
  and prefecture.
- On the app's map every pin is a MapLibre `Marker`. The library is patched on Android
  (`patches/@maplibre__maplibre-react-native@11.5.1.patch`): without it a marker has no bounds, every tap on a pin goes
  to the map, and a screen reader finds none. A press is the pin's, a drag or a pinch that starts on it the map's.
- Gatherings: friends within a short distance for a short time ("N人が集合中!"). Trips: a destination, ETA and
  optional arrival notice, shared with chosen friends or all friends. Place alerts: a one-time or recurring alert
  about a friend arriving at or leaving a place, needing the subject's approval when recurring. Both apps read and
  change trips, alerts and live links with the same code (`trips`, `alerts`, `shares`, `ghost` in `@tokuly/core/map`),
  and `geoEventTold` brings every pushed `GeoEvent` into what they read and says what is worth a toast. SOS: the people
  alerted get the precise live pin whatever the rules say, until it is resolved or times out. Both apps read the running
  ones through `@tokuly/core/map` (`sosTold`: a pushed one shows from what was pushed, without a second request) and
  give an SOS the first place: its own line on the map, a pin that is never stacked and says nothing else. Its push
  opens `/map?sos=<id>`.
- The map's address names what it opens on: `?sos=<id>`, `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`,
  `?reel=<user id>` (what a friend, or oneself, did lately, played), `?group=<conversation id>` (the viewer's friends
  in a group chat: the list of them, with the map around those who have a pin; nothing is said of its other members), `?post=<kind>:<id>` (something posted, where it happened; the address
  says no place) or `?at=<lat>,<lng>`; the plain `/map` (also in old notifications) is about nothing. Both apps read it with `mapSubject`
  and ask the server at that moment (`findSubject`, `@tokuly/core/map`). Something that is over, does not exist or is
  not this account's to see opens the map and one line, the same for each: the client neither knows nor says why.
  On the web a post's, a place's and a point's sheet keep their address while they are open (`MapSheet`'s `address`), so a reload
  comes back to them.
- Without ClickHouse everything but raw history works: `GetDay` returns the day without its path, `GetRoute` and
  `DeleteHistory` fail with `HISTORY_UNAVAILABLE` and points wait in a buffer. Without region seed data footprints
  still count cells, with no regions or percentages.
- Imported history (`ImportService`: Google Takeout, a Google Maps Timeline export, GPX; parsers in
  `tokuly_geo::import`): the upload (`ASSET_PURPOSE_LOCATION_IMPORT`) is held while the `geo.import` job reads it and
  deleted afterwards. Track points go through the live footprint rule; cells go to `geo_import_cells`, with
  `first_at` the export's time. The owner's `GetCells` and `GetStats` include unshared imports; everyone else reads
  `geo_cells`, where only a shared import's cells are copied (tagged with `import_id`), so a frozen viewer never gets
  them. A cell reached live loses its `import_id`. Nothing is announced (no activity entry, no region notification,
  no realtime progress); only the owner gets `geo.import_completed`. Visits and waypoints become place suggestions
  (`ListPlaceSuggestions`; `CreatePlace` or `DismissPlaceSuggestion` retire one; someone else's is
  `SUGGESTION_NOT_FOUND`). One import queued or reading per account; limits on points, cells, visits and suggestions
  fail with `IMPORT_TOO_LARGE`. `DeleteHistory` with footprints also deletes imported cells first reached in range.

### Ghost mode: what a viewer may learn

The rule: anything derived from a person's true position (the pin, who is near them, gatherings and trips they are
part of, the places they visit and how often, the cells they uncover, where they were when they posted something (its
[`Where`](#where-things-happened)), the recaps of their trips, map stories, notifications, activity entries) reaches a viewer only if that viewer is a friend who sees that person's precise, live position at that moment. It
lives in one place, `tokuly_geo::visibility` (`Audience`, `sees_precisely`, `friend_view`, `seen_pin`), and every
path that tells someone about someone else goes through it. `tests/ghost_property.rs` checks it as a property: with
Aoi frozen for Ren, everything Ren can observe is the same whether Aoi stays put or goes anywhere, and whatever Aoi
posts with a position on the way.

| Mode | The viewer gets |
|---|---|
| PRECISE | the true pin, minus what `share_battery`, `share_activity`, `share_online_status`, `share_place_labels` withhold |
| BLURRED | a stand-in point for the ~5 km² H3 cell (resolution 7) the person is in. It depends only on (owner, viewer, cell): stable inside the cell, different per viewer, not reversible. Coarse accuracy; no speed, heading, activity, sleep, time on the spot, place, trip or weather |
| FROZEN | the pin as it was when freezing began, with its original `recorded_at` and battery, the same message a phone that stopped reporting would produce; nothing is pushed. What is computed for the viewer afterwards (distance, directions, a trip towards the person) is answered from that copy, and what they saw of the person before the freeze stays theirs ([below](#where-things-happened)) |
| SOS active | the people alerted get the precise live pin with nothing withheld |

Rules are a default for everyone plus per-friend overrides, optionally timed. A minor (no birthdate counts as one; a bot
goes by its owner) starts with friends seeing nothing even when the device reports: FROZEN without a position. That is
the server's answer whenever no choice of theirs is stored (`load_ctx`, `GhostConfig::age_default`), whichever client
reports and whether or not an event about the account was handled. It is not the person's choice:
`GetGhostSettings.everyone_by_default` says so, and turning location sharing on in the web or the app (the first run
asks) sets PRECISE for everyone (`@tokuly/core/map` `liftSharingDefault`), which is stored like any other default: no
row means "never chose". A timed default over it ends back in it.

It is also stored (`by_default`), so that turning 18 lifts nothing: before the first live state is
(`save_state_locked`), when the identity event is handled, and by the daily pass for accounts older than the rule. An
adult birthdate given after sign-up without one removes it. An account that shared before the rule keeps sharing:
migration 0302 wrote PRECISE down for minors with footprints or visits from a device, and a live state with a position but
no stored default can only be from before (it is stored first), so those get PRECISE too. An override saying PRECISE is
kept as an exception while the default is not PRECISE. What follows, path by path:

- Proximity, companions, gatherings: two friends are near each other only while each sees the other precisely. Visit
  companions, time together reported to social, and gatherings are built from that alone. A gathering is shown per
  viewer: the members they see precisely (and themselves), their middle, a place name only if it follows from those
  members; fewer than two visible members is no gathering for that viewer, and the visible members must hold
  together by themselves. `gathering_updated` is pushed only when a viewer's own view changed.
- Trips are shown to the friends they are shared with who see the traveller precisely. A trip towards a friend also
  says where that friend is, so only viewers who see both precisely get it.
- Footprints of someone else follow their `footprints_visible_to` setting. A viewer under a non-precise rule (strangers
  are under the default rule) gets them as of the moment that rule chain began (`geo_ghost_rules.hidden_since` and
  the totals kept in `footprint`); with `EVERYONE`, a friend cannot get around a ghost rule by signing out. While the
  owner's default rule is not PRECISE they are out of the global ranking.
- Places: every visit records who saw the visitor precisely when the stay began (`geo_visits.audience`), and a check-in
  has its [`Where`](#check-ins). Place cards and place search are made of the caller's own visits and those of friends
  whose pin they saw there, for as long as that friend does not hide from them (`Geo::visitors`, the rule of
  [an own position](#where-things-happened)), in names, ranks, badges and numbers alike: like the pin, a stay outlasts
  a silent phone and a freeze, and goes with a blur. The owner of a place learns nothing about visitors they do not
  see. No number anyone can see moves when someone visits (a place's search score is 0).
- Activity entries have one audience, all friends or none, so they go to friends only while every friend sees the
  person precisely; otherwise they are private. That is the entry's audience, not who may know the place: an entry
  that is a position is shown to each friend by its `Where` on top of it.
- Tags in a check-in say where the tagged friend is. The tagger and the tagged friend always see the tag; a check-in
  story names a tagged friend only if every other friend of the tagger is also their friend and sees them precisely,
  and notifications to the tagger's friends name no one. When it is read, the tagged friend is named only to a reader
  who was *their* friend by then and from whom they do not hide.
- Place alerts fire only while the owner sees the subject precisely; alerts on home, work or school only while the
  subject shares place labels.
- Pushes: a blurred viewer is sent the stand-in only when what they see changes (another cell, the battery, the paused
  flag, a ten-minute step of a rounded `recorded_at`); a frozen viewer is sent nothing. Pins are pushed only to
  friends who are watching (app in the foreground, a `WatchFriendLocations` stream, or a recent
  `ListFriendLocations`); what a blurred viewer was last shown is kept up to date while they are away.
- Rule changes: a timed override that ends while the default hides the owner keeps its own copy of the pin and
  watermark; when an SOS ends, those alerted go back under their rule from what they last saw. When who sees whom
  changes, links that are not allowed any more end at once without looking at anyone's position (proximity trackers and gathering
  views are recomputed).
- Known limits: freezing mid-trip or mid-gathering is detectable (the person leaves that gathering or trip view at
  that instant, and so does the place of a stream that runs along the trip), which tells the viewer that something was switched off, not where the person is; a buzz towards a
  frozen friend answers `NOT_NEARBY` immediately.

### Where things happened

One `Where` (`tokuly.common.v1.Where`: a point or a simplified route) for every kind of thing, stored here only
(`geo_wheres`, `crates/geo/src/wheres.rs`). Another domain asks `core.wheres` for the spot before its transaction and
records it inside, and keeps at most the row's ID; there is no other way to say where something happened. Who gets one
is decided on every read, by its source:

| Source | Recorded | Who gets it |
|---|---|---|
| the owner's **own position** | from what their phone last reported, never from the request; only while `share_posts_on_map` is on, the request says `on_map`, the position is live and some friend sees it precisely | the owner; a friend for whom both halves of the ghost rule hold (below) |
| a **place they named** (a venue, a place tag) | whatever the setting: it is not their position | whoever may see the thing it is on; one everyone could see is withheld while the author is under 18 |

**The ghost rule has two halves, and an own position needs both**: the viewer saw the author precisely *when it was
recorded* (the stored `Audience`, which leaves out whoever the author is frozen for; and they were friends by then),
*and* the author does not hide from them *now* (`visibility::keeps_past`): they are friends with no block between them,
the author is not blurred for them and shows a position at all (a minor who has not turned sharing on does not).
Blurring, the end of a friendship and a block take effect on what was posted before, at the next read.

**A silent phone and a freeze take nothing back**, and neither does `StopSharing`, which is the phone saying that it
will be silent: the pin stays where it was, and so does what the viewer saw. Neither the age of the last position nor a
freeze is asked about, so a frozen friend and a silent phone look the same in the pin and in what is around it; what
is recorded during a freeze is never given. Lifting ghost mode, unfreezing, unblurring, becoming
friends or being unblocked never reveals what was posted meanwhile. The property test (`ghost_property.rs`) holds both
halves for every kind of thing.

What is read is what is there: the domain of the thing is asked on every read (`Subjects::seen_among`), so a deleted
post, one whose audience no longer has the viewer, and a story after its day are off the map at the next read, whether
or not the event about it has arrived.

Everyone else gets the thing without a word that a position exists. Recording nothing is never an error, and
`RemoveWhere` answers the same whether or not there was one.

- **Routes** are simplified to points within 20 m of the line, 200 at most (a long way gets a wider tolerance).
  A route is a position at every point of it: it is for those who saw the traveller precisely at all of them
  (`geo_trip_points.audience`), so whoever was shut out for a part of the way has none of it. Others get it from where
  the traveller was 200 m outside their private places (home, work and school always are) to where they last were, and
  from a hidden destination likewise: a route does not lead to the door.
- **On a trip**, what is recorded carries the trip, shown only to those who see it. A stream's `Where` is *ongoing*:
  while it runs on a trip its route is read from the trip; there is no second live position. Whoever is shut out while
  it runs on a trip loses it at that moment (`Geo::narrow_ongoing`), not at its end: there it would tell whether the
  traveller moved after the freeze.
- **Recaps**: a finished trip becomes an activity entry (`geo.trip`) that is its route, with what its traveller posted
  on the way, while `record_history` and the setting are on. As a whole it is the traveller's position: for the friends
  who could see the trip, and for the traveller alone when it led to a friend or a private place. It goes with the trip
  (deletion, retention: `geo.recap.deleted`). The way is kept in `geo_trip_points` only while the trip runs.
- **Kept** as long as the thing it is on, or its activity entry; a recap as long as its trip. Friends' feeds and
  profiles list recaps of the last 30 days.
- **Leaving a map** is said to those who have it ([below](#what-leaves-a-map-says-so)).
- **Removal** deletes: `RemoveWhere`, `DeleteHistory` (own positions of the time and recaps), the thing's own deletion,
  the account's, and a birthdate corrected to a minor's (all own positions, and the setting goes off). Turning the
  setting off stops recording and leaves what is there.

### What leaves a map says so

Two events of the feed domain (`FeedEvent`) take happenings off an open map: `gone_where_id`, one of them, and
`gone_user_id`, everything of a person. Each is the ID and nothing else, the same bytes whatever the cause. A block
between friends sends what the end of a friendship sends; what goes besides are friends' things that name the other
person or were made from their videos, which the list withholds from both as well.

**They go to who holds the happening, and to nobody else.** After a change nobody can work out who could see a thing
before it (the post is deleted, the friendship over), and an event about something its receiver never had would tell
them that it existed. So what is handed out, by `ListHappenings` (what is `along` a recap too) or `FeedEvent.happened`,
is remembered in Valkey for three days (`crates/geo/src/holders.rs`). A page read while something of the same people
was being withdrawn is read again, so no withdrawal misses a reader.

What is remembered is a record about people itself: which `Where` IDs of whom were handed to whom, and when. It holds no
position and no kind, no RPC, staff tool or export reads it, and it needs no job to end: an ID is dropped at the
viewer's next read once it was last handed out three days ago, and everything of a pair three days after their last
read. What is deleted (`RemoveWhere`, `DeleteHistory`, the thing) is forgotten for everybody with the event about it,
and a deleted account on both sides (`Geo::forget_holding`). Whoever has not read their map for three days is told
nothing: the list refuses all the same, and an app that was away reads before it shows.

| Cause | Event |
|---|---|
| the pin blurred: by a rule, or because an SOS or a timed exception to one ends | `gone_user_id`, to who holds an own position of the person |
| the pin frozen, in the same ways; the phone silent, or saying so (`StopSharing`) | nothing: what was seen stays |
| the friendship ended, a block between friends (both ways), the account suspended or deleted, a birthdate corrected to a minor's (who loses the pin with it) | `gone_user_id`, to who holds anything of the person |
| `RemoveWhere`, `DeleteHistory`, the post or its entry deleted, taken down, expired or for fewer people, its kind hidden in the log, a stream along a trip whose owner somebody no longer sees | `gone_where_id` |
| what a short was made from closed, became age-restricted, or its owner was suspended or is in a block with the viewer | `gone_where_id` |
| a friend's entry that names somebody the viewer is in a block with; the viewer's own birthdate corrected to a minor's | `gone_where_id` |
| more than 20 of one person's at once | `gone_user_id` instead |

- **Between two people** one function moves everything: `Geo::update_maps` shows or removes the pin and withdraws the
  happenings, and every change to who sees whom comes through it. The coarse event is used there because it costs one
  command per 200 friends however many positions there are. Who holds only places the person named keeps them when the
  person hides, and hears nothing of it.
- **About one thing** the feed asks again: `Feed::recheck` repeats the list's own reading for those who hold it, and
  tells who lost it. No other domain knows of these events. Every statement that deletes a `Where`, or gives it to
  fewer people, emits `geo.where.withdrawn` in its transaction; the rest follows events that existed.
- **The read is the truth.** An event may be lost (delivery is at most once, and what is remembered may be too):
  `ListHappenings` refuses what is withdrawn whatever was said. Clients read again on every `Welcome` (which is how the
  stream says that events may have been missed, [client contract](realtime.md#client-contract)) and when the map comes
  back into focus. What they do on the two events is [below](#the-happenings-layer-what-friends-do-on-the-live-map).
- **Nothing is said** when something becomes visible, when `share_posts_on_map` is turned off (what is there stays),
  or when a pin grows stale or is frozen (nothing leaves the map then).

A moment also leaves for a friend when their own of the day is deleted (it is locked again) or they leave the owner's close
friends. With the next prompt it is out of the list and nothing is said: clients read again when the prompt comes. Map
stories are read again when they are opened; the two events take entries out of a reel that is open.

### Check-ins

A check-in is its author's own position, whatever place it names, and there is no other rule for it: its `Where` is
recorded with it (`geo_wheres.visit_id` names the visit it belongs to), whatever the setting says and whether or not
the phone has just reported, since the person tells where they are. Every surface asks the module above, as lists do for
a page (`Geo::seen_wheres`) or as a condition inside a query that pages or counts (`Geo::sighted`), so what is left out
takes no place and is in no number. On the map it is a happening like any other, and
[leaves it](#what-leaves-a-map-says-so) with the same events.

| Surface | A reader who may not have the `Where` |
|---|---|
| the entry: log on the profile, friends' activity, home, map, map stories and their tray | has no entry. Its words, its message, who was there and its link are all said *at the place*, so nothing is left of it without one |
| place card, place search | the check-in is in no name, rank, badge or number |
| `geo.checkin`, `geo.checkin_tagged`, the `visit` event | is not told: they go to those who may have it at that moment (`Geo::who_saw`) |
| a notification they were sent: inbox, a push that still waits, their export | keeps it without the place and the message ("… checked in"), and it opens the friend. They were told that it happened; an entry or an unread count that vanished would say that they were shut out ([notify.md](notify.md)) |
| a webhook of theirs | is told without the place from the start: a delivery is kept, listed and repeated without asking again ([dev.md](dev.md)) |
| level, XP, badges ([quest](quest.md)) | not concerned: numbers about the person, which name no place and no check-in. They take only entries that every friend could see, so nobody who is shut out sees one move, and are not recounted per reader |
| the author's own log, history, monthly recap and export | not concerned: nobody else reads them |

An entry that is not there is so in every answer the same way as one that never was. What follows from the rule:

- `RemoveWhere`, or deleting the entry, takes a check-in off place cards too; the visit stays in the author's history.
  So does the retention of the log (`feed_activity_retention_days`), which ends an entry and its `Where`.
- A check-in made during a stay belongs to that visit. Whoever saw the stay begin has the visit on the card without
  the check-in; whoever has only the check-in has the visit through it. A stay that was at no place until the check-in
  named one is on that place's card through the check-in alone: otherwise somebody frozen out in between would see a
  visit appear.
- A tagged friend's place is theirs: they are named to each reader by the rule for *them*.

**Older check-ins** (migrations 0305 to 0306, 1307 to 1309) keep what was known: the visit's audience, or that every
friend saw it. One made during a stay and kept from some friends says nowhere from whom, so only its author has it.

### The happenings layer: what friends do, on the live map

The clients draw what friends do in every feature on the live map (`@tokuly/core/happenings`, the same model for the
web and the app; the apps only draw). **What was posted comes from `ListHappenings`**
([where things happened](#where-things-happened)): the newest anywhere, and up to 300 of the part of the map in view,
read again when one looks closer; `FeedEvent.happened` adds the next one. A listing the server cut says nothing: the
newest stay, and a closer look reads a smaller area. A moment is among them while it is unlocked for the viewer, so the
listings are read again when they post or delete theirs and when a prompt comes. Calls, rooms, plans, gifts and bumps
come from their own domains.

**Who may see where something happened is the server's word, both ways.** A thing it gives is drawn at once, and stays
until the server takes it back, it is over, or the friendship ends. No pin is asked: a phone that fell silent and a
pin that is frozen look the same and take nothing away.

**What the server takes back leaves the screen at once** (`applyFeedEvent` in `listing.ts`, the one place that handles
the [two events](#what-leaves-a-map-says-so)). On `gone_where_id` that one thing goes, `along` a recap and in a reel
too; on `gone_user_id` everything of the person goes, and the lists are read again, since places they named may still be
the viewer's to see (they do not pop a second time). Both go through the read journal, and an ID nothing here has is
ignored. What is open on the thing closes with it and nothing else moves: its bubble, its line in a stack's list (the
list keeps its height and closes with its last line; a stack with one thing left is a bubble), its line in what
happened at a place or a point (that sheet is about the spot and stays), and a reel while that entry plays; another entry leaves the reel and the one that plays goes on. The web's story row is read again if it is
there, and keeps its room when its last face leaves.

An event can be lost, so reading again stays the safety net: whenever a map opens, when the app comes back to the
front, on every welcome of the stream, and when somebody's precise pin comes onto the map or leaves it
(`pinnedReader`), which is also how something that is there again is found: nothing says so.

What no server vouches for, that somebody is in a call or room with the viewer, goes by the pin: it appears once a pin
recorded at or after its beginning arrived, and changes or ends with the next one. A frozen pin is not renewed, so
the layer does not tell that it is frozen; presence stays live for it and is therefore never evidence. A device clock
that runs ahead does not stretch that moment: a pin counts from when it came.

**A `NAMED_PLACE` is never drawn as where the person is**: the thing stands at the place, with its author's small face
on it. An `OWN_POSITION` under their pin is at the pin. Several people's things at one spot are a stack that shows
their faces and lists all of it at a tap.

**The newest thing takes its person's pin for a moment** and the pin then shows what it showed before; the pin itself
neither moves nor grows. Only what is posted in front of the viewer pops: the first look at the map, and a person who
comes (back) onto it, play nothing again. On a pin with a running SOS nothing is drawn, and nothing may cover it.

**A post has a card on the map** (`PostCard` of `features/map/happenings` in each client): its bubble, its line in a
list and `/map?post=` open it, except a friend's story still in the tray, which plays at once. It shows who posted what,
the row to react with, and every action the model has for a post (`usePostActions` of `features/engagement`, for any
surface that has only the post at hand). The way to it, "show on the map", stands wherever the post's menu or the card of
a link to it does, and only while `SubjectEngagement.where_id` is set ([feed.md](feed.md)). A link finds a post however
old it is (`findPost`): the ID the server says, then the entry `ListHappenings` has for it. When the post leaves the map
its card closes, and nothing offers the way to it any more: at once on an app that is told ([above](#what-leaves-a-map-says-so)),
which is one whose map was given the post, else when the post is next read; until then the way there ends in the one line.

The author sees their own things and takes them off the map there (`RemoveWhere`): a post on its card, anything else in
its line's menu; the thing itself stays. Every composer
has the same switch, `OnTheMapSwitch`, right above its post button (`features/settings/on-the-map.tsx` of each client).
It starts on and is absent while the setting `share_posts_on_map` is off, which is what the server gives minors.
`GetMyLocationResponse.posted_place` says whether something posted now gets its place, from the check that decides it
at the post (`postable`); without a fresh position, and while ghost mode hides the author from every friend, the choice
is dimmed and says why.

**A plan's or an event's flag is nobody's position.** It stands at the place its own domain gave the viewer (their
plans, the community events they answered to), from 72 hours before it starts until it ends, names no person and so
waits for no pin; who comes and where they are is not on it.

**A place and a point have one sheet** (`features/map/spot` of each client), opened by a tap on a place (the viewer's own
and saved ones stand on the map from zoom 12.5, under everybody's pin), by a long press or the other mouse button
anywhere else, by the address, and by every line that names a place (`PlaceLink`). It shows the actions of
`@tokuly/core/actions` (`place`, `point`), one line with the area and the walk there, and what happened here. A press or a
tap never moves the map; only an address does. The sheet has one height whatever is in it.

**What happened here is `ListHappenings` and nothing else** (`happenedQuery`, `happenedAt` of `@tokuly/core/happenings`):
the box around the spot, a month back, newest first. Around a point that is what stands within 150 m; at a place what
names it, and what names no place within its radius (150 m at least); what names another place is that place's. No
number and no face stands there that the list does not give.

What goes between two people plays once and is not kept (`takeOff`). A gift the viewer gave or got is theirs to know:
it flies between the two pins, or from and to the edge of the map when the other is not seen precisely. A bump of two
friends plays only while both are seen precisely with a position since, by the layer's last sight of each (so a clock
that runs ahead vouches for nothing), which it awaits for six seconds after the device heard of the bump; otherwise the
map says nothing of it. The words are the notification's (`social.friends_bumped`), which names no place. Either leaves
in mid-air when one of the two pins it goes between is hidden.

In the app all of it that tells what somebody did is a view, as their pin is, and one commit takes both away: the map
engine draws what it is told only later, a second or more on a busy phone. Only the lines to those the viewer talks with
are the engine's.

### Places: who may know one

A place is public, for friends or private (home, work and school always private). A public place tells where its owner
goes, so **while the owner is under 18 or has no birthdate it is shown as a place for friends**, to the owner as well
(`Place.visibility` is the audience it has). It is decided each time it is read; what is stored stays, so the place is
public again from 18. Under 18 a new place, and any place saved again, is stored for friends.

- The age is the reach policy's (`tokuly_social::reach`, the rule of a note's place tag). `places.rs` holds the two
  forms of the decision: `PublicOwners` for rows (queries give `StoredPlace`; only it makes the `PlaceRow` that
  readers and messages take) and `known_to_sql` inside queries that page or take the nearest place.
- A pin keeps the place as stored, since a stay or a frozen copy can last: whether it is named is decided when the pin
  is shown (`visibility::shown_place` with `ViewEnv::public_owners`), for friends and for a share link's guests.
- Someone else's place for friends is not passed on: a check-in there names it only to its owner (to others, and in the
  story, the area), a trip there shows others the area, neither the spot nor any name the request carried, and a
  bump is named after a place of one of the two only when they are friends.
- Not covered, because it is a person's own record: the name kept in one's own visits, nights and data export.

Claimed positions (`tokuly_geo::claims`): social matches nearby discovery and bumps on a position the client sends and
asks this domain first (`tokuly_social::claims::PositionCheck`, plugged in by `Geo::new`). The answer is a verdict on
the caller's own claim (plausible, not verified, too coarse), never a position or distance; ghost rules play no part.
The real fix is the newest accurate, unmocked sample that follows from the last one at a plausible speed; a jump
becomes real only after consecutive consistent fixes over a couple of minutes, and a mock sample drops it. The limit:
samples are the device's word, so a device that fakes a believable track moves its real fix there.

## For other domains

Positions are read through `tokuly_core::geoindex` (true latest positions, written on every accepted sample, removed on
stop, ban and deletion), never through this crate and never to show a location to a user: only this domain applies
ghost mode.

- `geoindex::Sight` records who sees whom precisely, written with every position and on every rule change.
  `distance_between` (which social's Buzz asks) answers only if each sees the other precisely. `geoindex::nearby`
  returns true positions: its callers must check `geoindex::mutually_precise` before telling one user anything about
  another.
- `Geo::ingest(report: LocationReport<LocationSample>)` processes one report as the stream consumer would (simulators,
  tools); a process that does not run workers calls `Geo::flush_history` when done. `Geo::seed_regions` loads the
  bundled boundaries (idempotent; after migrations); `tokuly_geo::CLICKHOUSE_SCHEMA` is applied by the server's setup.
- `Geo::new` registers the profile extension, the place subject resolver and the exporter (below) and plugs the
  position check into social.

## Events

Emitted: `geo.recap.deleted` (a trip's recap is gone, with its trip or by its owner; the feed deletes the entry),
`geo.where.withdrawn` (`Where`s were deleted or are for fewer people; the feed takes them off open maps).
What else other domains need is live (`geoindex`) or goes through the generic topics
([`docs/develop/backend/cross-domain.md`](../develop/backend/cross-domain.md)): `notify.requested`, `activity.recorded`,
`search.changed` (kind `place`: shown to everyone, changed while so, stopped being public, deleted) and `subject.deleted`
(`SUBJECT_TYPE_PLACE`, a place removed for good by its owner, a moderator or account deletion).

Consumed by durable consumer `geo` (`Geo::handle_event`), every handler idempotent:

- `identity.user.deleted` — every row about the user goes (places with their photos and search documents, visits,
  nights, cells, trips, alerts, SOS, shares, ghost rules, bumps), their raw points in ClickHouse, live state and
  geoindex entry; live shares end; they leave other people's active SOS.
- `identity.user.privacy_changed` — rebuilds the cached context, mirrors `footprints_visible_to`, closes the open visit
  and drops pending distance when `record_history` was switched off, and re-pushes the pin to friends.
- `identity.user.status_changed`, `identity.user.updated` — rebuilds the cached context and re-pushes the pin.
- `identity.user.created`, `identity.user.birthdate_given` — stores a minor's default for everyone where
  nothing is stored (above; what friends see does not wait for it), an adult loses one. A correction by a moderator
  (`replaces`): an adult found to be a minor gets that default too unless they chose one, although they were sharing,
  and friends lose the pin, and their `Where`s of their own position are deleted; one found to be an adult keeps what
  is stored.
- `identity.user.banned` / `identity.user.unbanned` — banned: removal pushed to friends, off the geoindex, out of
  gatherings, samples ignored; unbanned: the pin is pushed again.
- `social.friend.accepted` — each gets the other's pin at once.
- `social.friend.removed` — removal pushed to both; ghost overrides, place alerts and trips between them dropped; each
  leaves the other's trip share lists and active SOS; non-public places saved from each other are un-saved.
- `social.user.blocked` — drops the same but pushes nothing, because a block between friends also ends the friendship
  and a second removal would reveal that it was a block.
- `social.bump.created` — records the bump (for `GetStats.bump_count`) and sets the bump's place through
  `tokuly_social::bumps::set_bump_place`: a place both may know, else the area name.
- `admin.content.removed` — `SUBJECT_TYPE_PLACE`: deletes the place (visits keep its name).
- `admin.content.restored` — where the content happened is back with it, unless its owner deleted that part of their
  history meanwhile (`takedown::forget_copies`).
- `media.asset.deleted` — removes the reference from the place photo or day memo that used it.
- `search.reindex.requested` — `kind = "place"`: republishes the search document of every place shown to everyone (not a minor's).

Samples arrive on `loc.sample.<user>` (JetStream `LOCATIONS`, durable consumer `geo-pipeline`, shared by worker
processes, spread over lanes by user so one user's samples stay in order). Two samples of one user can reach different
processes and finish in the other order; state only moves forward, so the older one is dropped (missing from raw
history, nothing else). A deployment that wants none of it runs the pipeline in one worker process.

## Realtime

`GeoEvent`, user-scoped unless noted. Contract: [`realtime.md#client-contract`](realtime.md#client-contract).

- `location` — each friend, in their own view (FROZEN viewers skipped): when an accepted sample changed the pin, on a
  heartbeat, and at once after a change to ghost rules, privacy, status, a trip, an SOS or a new friendship. On topic
  `share:<token>`: the sharer's pin in its public view (position and movement only). The pin of somebody a client does
  not have among its friends is news of a friendship (`social.friend_request_accepted` goes to the side that asked
  alone, not to the other devices of the one who accepted): it reads the friends again (`friendPinTold` in
  `@tokuly/core/map`).
- `FeedEvent.gone_user_id` — with a pin that is removed, hidden or blurred
  ([what leaves a map](#what-leaves-a-map-says-so)).
- `location_removed_user_id` — unfriended, blocked, banned (also when an account is deleted); on `share:<token>` the
  share ended.
- `visit` — to friends who see the precise pin: arrival or departure at a place they may know about; of a
  check-in, to those who may have its `Where`.
- `gathering_updated` / `gathering_ended_id` — members and their friends, each viewer's own view.
- `trip_updated`, `place_alert_updated`, `place_alert_fired`, `sos_updated` — to the people involved;
  `footprint_progress` — to the user themselves (new cells, one extra event per region entered first).

A removal and the `location` of someone who just became visible change who is on the recipient's map. Each is numbered
per recipient (`removal_sequence`) when their app watches, and a snapshot carries the count it was read at, so a
snapshot that answers after such a push neither brings back the removed user nor drops the new one.

Topic `share:<token>` is deliberately unguarded: the 32-character token is the capability, and the kind is declared
open to anyone (`TopicGuards::open_to_anyone`), so its viewers follow it on servers that keep guests out too. When a share ends
(revoked, expired, account deleted) its topic is closed after `location_removed_user_id`.

## Notifications

Through `tokuly_core::outbound::notify`; the actor is the other person. The path names the subject on the map: the
friend for trips, a fired place alert and an SOS that is over, the gathering, the SOS. A check-in opens its place for
those the text names it to, and the friend for everyone else: an address must not say more than the words do.

| Kind | Recipient | Notes |
|---|---|---|
| `geo.gathering` | friends of at least two members who see both precisely | When a gathering forms, not at a member's home/work/school, throttled per pair. |
| `geo.checkin_tagged` | tagged friends who may have the check-in's [`Where`](#check-ins) | Without the place once they may not. |
| `geo.checkin` | other friends who may have it | Collapsed per user; not under ghost mode. Without the place once they may not. |
| `geo.new_region` | the user (no actor) | First time in a country or first-level subdivision, except where the account starts. |
| `geo.import_completed` | the user (no actor) | What an import added. |
| `geo.trip_started` | friends a trip was explicitly shared with, as far as they may see it | Not for trips shared with all friends. |
| `geo.trip_arrived` | friends who may see the trip | Only with `notify_on_arrival`; written in the transaction that ends the trip, exactly once. |
| `geo.place_alert_set` / `geo.place_alert_request` | the subject | A one-time alert is active / a recurring one awaits approval. |
| `geo.place_alert_response` | the owner | Approved or declined. |
| `geo.place_alert` | the owner | The alert fired. Collapsed per alert. |
| `geo.sos` | the people alerted | Urgent; collapsed per SOS. |
| `geo.sos_resolved` | the people alerted | Resolved by the sender or by timeout. |

Activity entries: `geo.visit` (a check-in only, never visits found by stay detection; for friends, private
unless every friend sees the precise pin, and shown only with its `Where`), `geo.trip` (a trip's recap, see [Where things happened](#where-things-happened)) and `geo.new_region` (friends, private for a user
whose footprints are visible to nobody and unless every friend sees the precise pin). `place_name`, `region_code` and
`region_name` are the fields the feed domain's recaps read ([feed.md](feed.md)).

Search documents: kind `place` for places shown to everyone; for one whose owner is under 18 see
[search.md](search.md).

## Background work

- Location pipeline — on every `loc.sample.*` message (see Events), retried with backoff.
- Job `geo.import` (`Geo::run_import`) — reads an import; concurrency per worker process is a setting; an import
  takes up to a few hundred MB of memory.
- History flusher — writes buffered raw points to ClickHouse every couple of seconds and at shutdown;
  `ReportLocations` also flushes before returning; a ClickHouse outage buffers rows and never fails location sharing.
- Job `geo.sos` (`Geo::expire_sos`, every 15 seconds) — ends an SOS past its maximum, and requests the notifications of
  those it alerted in the same transaction; a kind of its own, so that nothing else that expires holds it up.
- Job `geo.sweep` (`Geo::sweep`, every 15 seconds) — ends timed ghost rules (viewers get the live pin), expired live
  shares, place alerts that waited too long, abandoned or overlong trips, and gathering members silent too long.
- Stuck-import sweep — fails imports queued or reading for hours (their job was dead-lettered) and deletes their
  uploads.
- Daily pass (`enforce_retention`, `settle_age_defaults`, `prune`) — stores the sharing default of minors who have none
  stored; deletes raw points older than each user's `location_history_days`
  (0 = keep), ended alerts, shares, gatherings, SOS and trips after their retention.

## Registrations

- Profile extension: `Profile.distance_meters` for friends (true distance when the viewer sees the precise pin,
  distance to the blurred point when blurred, unset when frozen, paused or unknown), plus `stats.explored_percent` of
  the home country and `stats.visited_country_count`.
- Subject `SUBJECT_TYPE_PLACE` (path `/places/<id>`); exporter `geo`.
- The pipeline's writes are idempotent (a batch can be processed twice): visits are keyed by `(user_id, arrived_at)`,
  hourly totals skip what they contain, cells and nights are upserts, alerts fire only on a change of side, a trip's
  arrival is announced in the transaction that ends it.

## Settings

Groups: geocoder, routing and weather endpoints (`TOKULY_GEOCODER_URL`, `TOKULY_ROUTING_URL`, `TOKULY_WEATHER_URL`;
empty falls back to the bundled gazetteer, a great-circle estimate and no weather), stay and gathering thresholds,
upload cadence, backlog age, alert and SOS lifetimes, pipeline lanes, import concurrency. Keys and defaults are in
`tokuly.example.toml`. Data sources and attribution of the bundled boundaries and gazetteer:
`backend/crates/geo/data/README.md`.
