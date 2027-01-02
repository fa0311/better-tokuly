# geo — location, ghost mode, footprints

Crate `tokuly-geo`, migrations `0300_geo.sql` to `0319_geo_drops_client_key.sql`, ClickHouse table `backend/clickhouse/0300_geo.sql` (`geo_points`),
API `tokuly.geo.v1` (`LocationService`, `PlaceService`, `WhereService`, `HistoryService`, `FootprintService`, `TripService`,
`SafetyService`, `ImportService`, `DropService`; realtime `GeoEvent`). Depends on `identity`, `social`, `media`, `stamp` and `wallet`.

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
  when the last one arrived, and the next goes out at the moving pace even from a device that lies still, twice as late after
  each further one up to the stationary pace, and at once when the network or the realtime connection is back.
- The first fix is often the network's, hundreds of metres wide, and the good one follows within the second. A fix at
  least twice as sharp as the last report goes out at the moving pace. The server takes one fix a second, by the time the
  device took it: one from the same second as the last report is not sent late (it would be dropped, and nobody told),
  the client takes a fresh one in its place (`reportDecision`: `again`).
- Fixes worse than 100 m move the pin only when no good fix arrived recently and never feed stays, distance or
  footprints. Mock locations move the pin but leave no footprints.
- A user who switched off `record_history` still shares live (pin, time on the spot, place badge) but gets no visits,
  nights, distance, footprints or raw points. Raw points older than `location_history_days` are deleted daily.
- Stays become visits matched to places (home, work and school are detected and shown as a badge to friends, never as
  a name). A custom place is public, for friends or private. Footprints are H3 cells (resolution 9 is the truth, parents at 7 and 5) with percent explored per country
  and prefecture.
- A person's pin is the same size on the web and in the app, and says whose it is from the same zoom on
  (`PIN`, `pinsNamed` in `packages/core/src/map/pin.ts`); the open one always does. The name hangs below the spot the
  pin stands on, so one that comes with the zoom moves nothing.
- A friend's pin wears what they are up to now in a corner of its own at the foot of the face, so nothing of the pin
  moves as it comes and goes: 📖 studying (☕ in the break), 🏫 in class, 🙌 [ひま](plans.md) and 🎂 on their birthday; who
  studies in a class is said to study. Their card says each in words, both of these too, before how they are (battery,
  since when they are there), and a ひま with an area leads to it on the map. All of that is one line that scrolls
  sideways and has its room whatever is in it; a mark that comes while the card is open stands behind those that were there (`friendChips`). All of it is what the features' own lists give the viewer (`friendMarks` in
  `packages/core/src/map/marks.ts`: `ListStudyingFriends`, `ListFriendTimetables`, `ListFreeFriends`, `ListBirthdays`),
  so the map tells nobody what the list would not, and names no room. A pin in an SOS wears none.
- Pins closer together on the screen than a face is wide are one stack with its count (`STACK_POINTS`, from `PIN`), so
  faces that are no stack can all be told apart. Of those, who is lower on the screen is in front: a pin's name and
  time hang below it and would lie on the face under it.
  A stack tapped fans out around itself and keeps to both (`fanOut`), on the web and in the app.
  A fan is over with its stack: one that forms again (a card that was open is closed) fans out on the next tap.
- On the app's map every pin is a MapLibre `Marker`. The library is patched on Android
  (`patches/@maplibre__maplibre-react-native@11.5.1.patch`): without it a marker has no bounds, every tap on a pin goes
  to the map, and a screen reader finds none. A press is the pin's, a drag or a pinch that starts on it the map's.
- Gatherings: friends within a short distance for a short time ("N人が集合中!"). Trips: a destination, ETA and
  optional arrival notice, shared with chosen friends, all friends or
  [the friends in a plan](#on-the-way-to-a-plan). Place alerts: a one-time or recurring alert
  about a friend arriving at or leaving a place, needing the subject's approval when recurring. Both apps read and
  change trips, alerts and live links with the same code (`trips`, `alerts`, `shares`, `ghost` in `@tokuly/core/map`),
  and `geoEventTold` brings every pushed `GeoEvent` into what they read and says what is worth a toast. SOS: the people
  alerted get the precise live pin whatever the rules say, until it is resolved or times out. Both apps read the running
  ones through `@tokuly/core/map` (`sosTold`: a pushed one shows from what was pushed, without a second request) and
  give an SOS the first place: its own line on the map, a pin that is never stacked and says nothing else. Its push
  opens `/map?sos=<id>`. It is told in one wording, with who sent it, what they wrote and the way to them: the server's
  (`geo.sos.*` of `backend/crates/core/locales`: the push, the inbox, the web's toast) and the apps' (`sos.*` of the
  `map` strings) are one text, which a test holds.
- On Android a home-screen widget shows up to four friends as the map draws them (favourites first, then the closest),
  and nobody while the viewer does not share from the phone; a tap opens the friend on the map
  ([`apps/mobile/README.md`](../../apps/mobile/README.md#the-home-screen-widget)).
- The map opens where it was left, in both apps (`openingView` in `@tokuly/core/map`), and for who has not left it
  anywhere at their own streets as soon as their first position is known, unless they moved it before. Where it was left
  is kept on the device alone and goes with the account: where somebody last looked is often where they live.
- The map's address names what it opens on: `?sos=<id>`, `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`,
  `?room=<id>` (the viewer's friends in a room of [spaces](spaces.md) or a group's call, as `ListTogether` has it),
  `?reel=<user id>` (what a friend, or oneself, did lately, played), `?group=<conversation id>` (the viewer's friends
  in a group chat: the list of them, with the map around those who have a pin; nothing is said of its other members), `?post=<kind>:<id>` (something posted, where it happened; the address
  says no place), `?plan=<id>` (a [plan](plans.md) at its place: the sheet of its flag, and a mark where the layer draws
  none, as for one that is over, called off or weeks away), `?drop=<id>` (a [drop](#drops), at its pin) or `?at=<lat>,<lng>`; the plain `/map` (also in old notifications) is about nothing. Both apps read it with `mapSubject`
  and ask the server at that moment (`findSubject`, `@tokuly/core/map`). Something that is over, does not exist or is
  not this account's to see opens the map and one line, the same for each: the client neither knows nor says why. What could not be read says why, and its toast tries again.
  On the web a post's, a plan's, a drop's, a place's and a point's sheet keep their address while they are open (`MapSheet`'s `address`), so a reload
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
  A token brings history in with `geo:import`, a scope of its own that no bot holds (the upload itself takes
  `media:write`). `geo_imports.access_id` is the access that started an import: a token lists, follows, cancels and
  undoes only its own access's (`IMPORT_NOT_FOUND` otherwise), and the same file from another access is an import of its
  own. The person, in a session, has them all and sees what brought each in (`Import.brought_in_by`); an import stays
  when the access that started it ends. Only the person shows one to friends (`SetImportShared`, and `shared` in
  `StartImport`: `SESSION_REQUIRED`). The limits are the account's, whatever starts the import.

### Ghost mode: what a viewer may learn

The rule: anything derived from a person's true position (the pin, who is near them, gatherings and trips they are
part of, the places they visit and how often, the cells they uncover, the recaps of their trips) reaches a viewer only
if that viewer is a friend who sees that person's precise, live position at that moment. It lives in one place,
`tokuly_geo::visibility` (`sees_precisely`, `friend_view`, `seen_pin`), and every path that tells someone about someone
else goes through it. `tests/geo/ghost_property.rs` checks it as a property: with Aoi frozen for Ren, everything Ren can
observe is the same whether Aoi stays put or goes anywhere. What a person puts on the map themselves is not part of it
([where things happened](#where-things-happened)).

"At that moment" is when it is shown, and for a notification when it is written. `tokuly_geo::sight` answers who sees
a person in both cases, by the same rule: from the caches for a map (`Geo::onlookers`), from the rows of the transaction
that writes the notification for whoever is told (`Geo::onlookers_in`). That transaction holds the people it tells of
(`sight::hold`), and whatever changes who sees them (a ghost rule, an SOS) holds them alone (`sight::hold_alone`), so
one comes before the other. The friendship is read there too and not held.

| Mode | The viewer gets |
|---|---|
| PRECISE | the true pin, minus what `share_battery`, `share_activity`, `share_online_status`, `share_place_labels` withhold |
| BLURRED | a stand-in point for the ~5 km² H3 cell (resolution 7) the person is in. It depends only on (owner, viewer, cell): stable inside the cell, different per viewer, not reversible. Coarse accuracy; no speed, heading, activity, sleep, time on the spot, place, trip or weather |
| FROZEN | the pin as it was when freezing began, with its original `recorded_at` and battery, the same message a phone that stopped reporting would produce; nothing is pushed. What is computed for the viewer afterwards (distance, directions, a trip towards the person) is answered from that copy |
| SOS active | the people alerted get the precise live pin with nothing withheld |

Rules are a default for everyone plus per-friend overrides, optionally timed. An account starts
with friends seeing nothing even when the device reports: FROZEN without a position. That is the server's answer
whenever no choice of theirs is stored (`load_ctx`, `GhostConfig::start`), whichever client reports and whether or not
an event about the account was handled. It is not the person's choice: `GetGhostSettings.everyone_by_default` says so,
and turning location sharing on in the web or the app (the first run asks) sets PRECISE for everyone (`@tokuly/core/map`
`liftSharingDefault`), which is stored like any other default. No client says it as a ghost mode that is on (`ghostSummary`). A timed default over it ends back in it. It is stored
too (`by_default`), with the account and before its first live state (`save_state_locked`), for the footprints and
rankings that read the rules. Migration 0309 wrote PRECISE down for the adults of its day, who shared without a row.
An override saying PRECISE is
kept as an exception while the default is not PRECISE. What follows, path by path:

- Proximity, companions, gatherings: two friends are near each other only while each sees the other precisely. Visit
  companions, time together reported to social, and gatherings are built from that alone. A gathering is shown per
  viewer: the members they see precisely (and themselves), their middle, a place name only if it follows from those
  members; fewer than two visible members is no gathering for that viewer, and the visible members must hold
  together by themselves. `gathering_updated` is pushed only when a viewer's own view changed. A friendship that ends
  takes the view away at once, like a rule that changes.
- Trips are shown to the friends they are shared with who see the traveller precisely. A trip towards a friend also
  says where that friend is, so only viewers who see both precisely get it.
- Footprints of someone else follow their `footprints_visible_to` setting and the live position: whoever does not see
  the person now gets `FOOTPRINTS_PRIVATE`, zeros on the profile and no rank for them, whoever does gets all of it.
  Whoever is no friend has no pin to go by; for them, and in the global ranking, the owner must hide from nobody, so a
  friend cannot get around a ghost rule by signing out.
- Places: place cards and place search are made of the caller's own visits, those of friends they see precisely now,
  and friends' [check-ins](#check-ins) (`Geo::visitors`), in names, ranks, badges and numbers alike. The owner of a
  place learns nothing about visitors they do not see.
- Search ranks places by how often people went there (`geo_places.visit_count`, the place's search score), never shown
  as a number. The visits of whoever hides from nobody now count; nothing counts of anybody else. It is one count for
  every reader, made once a day (`Geo::count_visits`): a count of its own for each reader would have to ask the rule
  above of every visitor of every match.
- Tags in a check-in say where the tagged friend is, who did not say so themselves. The tagger and the tagged friend
  always see the tag; anybody else is given the name while they are the tagged person's friend and see them precisely.
  Notifications to the tagger's friends name no one.
- Place alerts fire only while the owner sees the subject precisely; alerts on home, work or school only while the
  subject shares place labels.
- Pushes: a blurred viewer is sent the stand-in only when what they see changes (another cell, the battery, the paused
  flag, a ten-minute step of a rounded `recorded_at`); a frozen viewer is sent nothing. Pins are pushed only to
  friends who are watching (app in the foreground, a `WatchFriendLocations` stream, or a recent
  `ListFriendLocations`); what a blurred viewer was last shown is kept up to date while they are away.
- Rule changes: a timed override that ends while the default hides the owner keeps its own copy of the pin;
  when an SOS ends, those alerted go back under their rule from what they last saw. When who sees whom
  changes, links that are not allowed any more end at once without looking at anyone's position (proximity trackers and gathering
  views are recomputed).
- Known limits: freezing mid-trip or mid-gathering is detectable (the person leaves that gathering or trip view at
  that instant, and so do their recaps, visits and footprints), which tells the viewer that something was switched off, not where the person is; a buzz towards a
  frozen friend answers `NOT_NEARBY` immediately.

### Where things happened

One `Where` (`tokuly.common.v1.Where`: a point or a simplified route) for every kind of thing, stored here only
(`geo_wheres`, `crates/geo/src/wheres.rs`). Another domain asks `core.wheres` for the spot before its transaction and
records it inside, and keeps at most the row's ID; there is no other way to say where something happened. Who gets one
is decided on every read:

| What | Recorded | Who gets it |
|---|---|---|
| a **place named** on something (a venue, a place tag) | whatever the setting: it is not the author's position | whoever may see the thing |
| the author's **own position** on something they posted | from what their phone last reported, never from the request; only while `share_posts_on_map` is on, the request says `on_map` and the position is live | the author's friends who may see the thing |
| what Tokuly **recorded by itself** (`geo_wheres.automatic`): a trip's recap, a region entered for the first time | without being asked | friends who see the person's precise position *now* (`visibility::sees_precisely`), all of it, also what is from before; a recap only those the trip was shared with |

**A place on something belongs to that thing.** Ghost mode is not asked, neither as it was then nor as it is now: it is
about the live position, not about what one chose to show. The map is the friends' map, so a stranger who may see a
public post gets it without the position. Nothing stores who could see somebody at some moment.

What is read is what is there: the domain of the thing is asked on every read (`Subjects::seen_among`), so a deleted
post, one whose audience no longer has the viewer, and a story after its day are off the map at the next read, whether
or not the event about it has arrived. A post for close friends or a circle is on the map of those in it. What only its
link opens (an unlisted video) is on nobody else's.

**What somebody makes from their own live is where the live was** (`core.wheres.inherited`): the recording that becomes a
video, and a short posted with `on_map` from a clip they cut. It gets a `Where` of its own with the live's spot and the
live's time, for its own audience; what later becomes of the live's does not touch it, and it goes with the thing.
Deleting the history of the time of the live deletes it too. The way along a live stays the live's. An own position is
carried only while `share_posts_on_map` is on. A live without a place gives none, and somebody else's live never does:
where the streamer was is said only by what is the streamer's. The switch of these forms says so
(`onTheMap.live`), whether or not the author has a position now: a client knows that the live has a place from its
`SubjectEngagement.where_id`.

Everyone else gets the thing without a word that a position exists. Recording nothing is never an error, and
`RemoveWhere` answers the same whether or not there was one.

- **Routes** are simplified to points within 20 m of the line, 200 at most (a long way gets a wider tolerance).
  Others get one from where the traveller was 200 m outside their private places (home, work and school always are) to
  where they last were, and from a hidden destination likewise: a route does not lead to the door.
- **On a trip**, what is recorded carries the trip. A stream's `Where` is *ongoing*: while it runs on a trip its route
  is read from the trip; there is no second live position. The place is the stream's; the trip and the way along it are
  the trip's record, for those who may see the trip's recap.
  A watch party's is ongoing too. It is deleted when the party ends or another person hosts it: the party is on the
  map while it runs, and nothing of it stays ([video](video.md)).
- **A plan's place** is one somebody named, and several people have the same plan on the map: who made it, then who was
  there ([plans](plans.md)). Each has a `Where` of their own about the plan, and a new place of the plan is that of all
  of them (`core.wheres.rename`).
- **Recaps**: a finished trip becomes an activity entry (`geo.trip`) that is its route, with what its traveller posted
  on the way, while `record_history` and the setting are on. It is the traveller's alone (`own_only`) when it led to a
  friend or a private place. It goes with the trip (deletion, retention: `geo.recap.deleted`). The way is kept in
  `geo_trip_points` only while the trip runs. With it a map lists the first 20 things on the way that the reader may
  have (`Geo::along_trips`): what is not theirs to see takes the place of nothing.
- **Kept** as long as the thing it is on, or its activity entry; a recap as long as its trip. Friends' feeds and
  profiles list recaps of the last 30 days.
- **Removal** deletes: `RemoveWhere`, `DeleteHistory` (own positions of the time and recaps), the thing's own deletion
  and the account's. Turning the
  setting off stops recording and leaves what is there.

### Losing sight is told

Whoever has a trip or a pin on their map and may not see it any more is told at once, whatever took it from them, and
nobody else is: "gone" says that something was there.

- **A trip** remembers whose map it was put on (`geo_trips.seen_by`: whoever was pushed it or read it). One function
  pushes trips (`Geo::tell_trip`): with the trip locked and the people it is about held, it reads who sees it, sends the
  others `trip_gone` and writes down who has it. Whatever changes who sees a person comes through `Geo::update_maps`,
  which goes over the trips of theirs and those towards them; what changes the trip's own audience (its plan, its share
  list, its end, its deletion) goes through the same function.
- **An end is told even if whoever stored it is gone.** A trip that is over and a timed rule whose time is up are found
  once: nothing comes back to them. So the transaction that stores such an end owes the telling (job `geo.tell`,
  `crates/geo/src/owed.rs`), and the job is the only place that does it. It goes by what is on file when it runs, and may
  run late or twice. A change that somebody comes back to after a failure (the event is handled again, the next sample
  arrives, the person taps again) is told right after its commit. So are, for now, the end of an SOS, gatherings and
  lapsed shares and alerts, to which nobody comes back (#3010).
- **What is delivered goes by the rules of its delivery.** An arrival time that was on its way when sight was lost has no
  higher `revision` than the `trip_gone`, and an app leaves it out. A trip that is back in sight has a higher one. The
  number says that somebody gained sight, to whoever counts the others; not who, nor where anybody is.
- **A pin** is taken away (`location_removed_user_id`) when nothing of it is left to show: also when a timed exception
  ends under a default that never showed anything. **Freezing takes no pin away and pushes nothing about it**: the pin
  stays where it was, as if the phone had stopped reporting.

| Cause | The pin | The trip |
|---|---|---|
| frozen | stays as it was | `trip_gone` |
| blurred | pushed blurred, numbered | `trip_gone` |
| an SOS or a timed rule ends | pushed as the rule left has it, or removed; after an SOS, [as decided](#ghost-mode-what-a-viewer-may-learn) | `trip_gone` |
| the friendship ends, also by a block | removed | `trip_gone` |
| the account is suspended or deleted | removed | `trip_gone`; with a deleted friend a trip towards them goes from its traveller too |
| the plan is left, declined or gone | stays | `trip_gone` |
| the history is deleted | stays | `trip_gone` for one still in its plan's list |

**The open page of a live share** (`/share/<token>`) has no viewer Tokuly knows: the link is a grant of its own. It is
over for everybody at once, and says so in place of the map, when nobody may have the person on a map any more or the
grant itself ends. One function says it (`Geo::tell_shares_over`); a link of a suspended or deleted account opens
nothing from that moment, and an open page's stream looks again every 30 seconds in case it was not told.

| Cause | The open page |
|---|---|
| the account is suspended | over, for good: a lifted ban does not open it again |
| the account is deleted | over; one whose deletion is only scheduled is on friends' maps still, and on the page |
| the share is switched off, or its time is up | over |
| the person stops sharing | the pin where it was, paused, as friends have it |
| ghost mode, for everybody or for some | goes on: whoever makes a link shows their position to those who have it |
| a friendship ends, a block | goes on: nobody knows who has the page open. The person can switch the share off |

A circle decides about posts, drops and stories, not about pins and trips: leaving one takes those away
([below](#what-leaves-a-map-says-so)).

### What leaves a map says so

Two events of the feed domain (`FeedEvent`) take happenings off an open map: `gone_where_id`, one of them, and
`gone_user_id`, everything of a person. Each is the ID and the number of the reading that found it gone, and nothing
else, whatever the cause. A block between friends sends what the end of a friendship sends; what goes besides are
friends' things that name the other person or were made from their videos, which the list withholds from both as well.

They go to the open maps of the owner's friends who may not have it now, whether or not they did before: nothing
remembers which map was given what, and a client ignores an ID it does not know.

| Cause | Event |
|---|---|
| the friendship ended, a block between friends (both ways), the account suspended or deleted | `gone_user_id` |
| the live position hidden (blurred or frozen, by a rule or because an SOS or a timed exception ends) | `gone_where_id` for each thing Tokuly recorded by itself in the last 31 days; what the person posted stays |
| a [drop](#drops) ended: its time is up, its author deleted it, it was taken down | `gone_where_id` |
| `RemoveWhere`, `DeleteHistory`, the post or its entry deleted, taken down, expired or for fewer people | `gone_where_id` |
| what a short was made from closed, or its owner was suspended or is in a block with the viewer | `gone_where_id` |
| the post, or what it was made from, was marked for adults only, or the friend's birthdate was corrected to under 18 | `gone_where_id` |
| a friend's entry that names somebody the viewer is in a block with | `gone_where_id` |
| a kind of entry hidden in the log; the viewer left a circle of the owner's | `gone_user_id` |
| more than 20 of one person's at once | `gone_user_id` instead |

- **Between two people** `Geo::update_maps` removes the pin and says that the happenings are gone.
- **About one thing** the feed asks again: `Feed::recheck` repeats the list's own reading for each friend whose app is
  open, and tells who may not have it. No other domain knows of these events. Every statement that deletes a `Where`
  emits `geo.where.withdrawn` in its transaction; the rest follows events that existed.
- **The read is the truth.** An event may be lost (delivery is at most once): `ListHappenings` refuses what is gone
  whatever was said. Clients read again on every `Welcome` (which is how the stream says that events may have been
  missed, [client contract](realtime.md#client-contract)) and when the map comes back into focus. What they do on the
  two events is [below](#the-happenings-layer-what-friends-do-on-the-live-map).
- **The later reading wins.** What was closed may be open again, and read again, before "gone" arrives. So every
  reading of the map's things has a number (`Geo::read_number`), and a later one a higher number. One that gives a
  `Where` draws it before it reads anything the answer goes by (`Reader::read` in the feed), and each `Where` carries
  it (`read_number`; `where_read_number` beside a post's engagement). One that finds something gone draws it when it
  has read everything (`Geo::tell_gone`), and the event carries it (`gone_read_number`). A `Where` with the higher
  number was therefore read from start to end after the other reading, and stays; one of a reading that was still going
  on goes, which is the safe side: it is back when the map is read next. The number says nothing about the cause or
  about anybody: it is the moment it was drawn (microseconds, by Valkey's clock; `Cache::moment` keeps the order also
  where that clock is set back). A count would tell everybody how much is read for others. It is not a version of the
  thing's row, because what a viewer gets hangs on much besides it: blocks, friendships, circles, ages, suspensions.
- **Nothing is said** when something becomes visible, when `share_posts_on_map` is turned off (what is there stays),
  or when a pin grows stale.

A moment also leaves for a friend when their own of the day is deleted (it is locked again) or they leave the owner's close
friends. With the next prompt it is out of the list and nothing is said: clients read again when the prompt comes. A 2-second vlog leaves the open
maps of friends when its 24 hours are over, and stays on its owner's. Map
stories are read again when they are opened; the two events take entries out of a reel that is open.

### Check-ins

A check-in is something a person puts on the map themselves: they say where they are, to all their friends, whatever
ghost mode says. Its `Where` is recorded with it (`geo_wheres.visit_id` names the visit it belongs to), whatever the
setting says and whether or not the phone has just reported. Every surface asks the module above, as lists do for a page
(`Geo::seen_wheres`) or as a condition inside a query that pages or counts (`Geo::sighted`), so what is left out takes no
place and is in no number. On the map it is a happening like any other, and [leaves it](#what-leaves-a-map-says-so) with
the same events.

| Surface | A reader who may not have the `Where` |
|---|---|
| the entry: log on the profile, friends' activity, home, map, map stories and their tray | has no entry. Its words, its message, who was there and its link are all said *at the place*, so nothing is left of it without one |
| place card, place search | the check-in is in no name, rank, badge or number |
| `geo.checkin`, `geo.checkin_tagged`, the `visit` event | is not told: they go to friends |
| a notification they were sent: inbox, a push that still waits, their export | keeps it without the place and the message ("… checked in"), and it opens the friend. They were told that it happened; an entry or an unread count would vanish otherwise ([notify.md](notify.md)) |
| a webhook of theirs | is told without the place from the start: a delivery is kept, listed and repeated without asking again ([dev.md](dev.md)) |
| level, XP, badges ([quest](quest.md)) | not concerned: numbers about the person, which name no place and no check-in. They are not recounted per reader |
| the author's own log, history, monthly recap and export | not concerned: nobody else reads them |

An entry that is not there is so in every answer the same way as one that never was. What follows from the rule:

- `RemoveWhere`, or deleting the entry, takes a check-in off place cards too; the visit stays in the author's history.
  So does the retention of the log (`feed_activity_retention_days`), which ends an entry and its `Where`.
- A check-in made during a stay belongs to that visit, so friends have the visit on the place's card through it, also
  those who do not see the person now.
- A tagged friend's place is theirs: they are named to each reader by the rule for *them*.

**Older check-ins** that not every friend was to have are entries of their author's alone, and stay so.

### The happenings layer: what friends do, on the live map

The clients draw what friends do in every feature on the live map (`@tokuly/core/happenings`, the same model for the
web and the app; the apps only draw). **What was posted comes from `ListHappenings`**
([where things happened](#where-things-happened)): the newest anywhere, and up to 300 of the part of the map in view,
read again when one looks closer; `FeedEvent.happened` adds the next one. A listing the server cut says nothing: the
newest stay, and a closer look reads a smaller area. A moment is among them while it is unlocked for the viewer, so the
listings are read again when they post or delete theirs and when a prompt comes. Calls, rooms, plans, gifts and bumps
come from their own domains.

**Who may see where something happened is the server's word, both ways.** A thing it gives is drawn at once, and stays
until the server takes it back, it is over, or the friendship ends. No pin is asked.

**What the server takes back leaves the screen at once** (`applyFeedEvent` in `listing.ts`, the one place that handles
the [two events](#what-leaves-a-map-says-so)). On `gone_where_id` that one thing goes, `along` a recap and in a reel
too; on `gone_user_id` everything of the person goes, and the lists are read again, since some of it may still be the
viewer's to see (they do not pop a second time). Both go through the read journal, an ID nothing here has is ignored,
and what a [later reading](#what-leaves-a-map-says-so) gave stays. A `happened` that was read before its thing was
found gone and arrives after it is not taken in. What is open on the thing closes with it and nothing else moves: its
bubble, its line in a stack's list (the list keeps its height and closes with its last line; a stack with one thing
left is a bubble), its line in what happened at a place or a point (that sheet is about the spot and stays), and a
reel while that entry plays; another entry leaves the reel and the one that plays goes on. The row over the web's map
is not a reading of the map: it is the row of today of ノート ([ui.md](../develop/ui.md#navigation)), so what leaves the
map stays in it for as long as the post itself may be seen, and it keeps its room when its last face leaves. The reel of
what somebody did at places (`StoryPanel`) opens from their sheet, their actions and what happened on the map.
It begins at the first entry not watched yet, by what the server's list says at that moment and not by the one kept from
before (`reelAt`), or at the first when all are watched.
Its panel has one height and its buttons one place whatever the entry has, a picture, long words or neither
(`REEL_LINES`), and what an entry shows is the map's own reading of it (`reelEntry`, both in core): its page or a drop's
sheet opens from it, and for a check-in or a trip, which have no page, the spot on the map. Back from it leads to the reel, at the entry it was opened from.

An event can be lost, so reading again stays the safety net: whenever a map opens, when the app comes back to the
front, on every welcome of the stream, and when somebody's precise pin comes onto the map or leaves it
(`pinnedReader`), which is also how something that is there again is found: nothing says so.

**Friends in rooms and what a friend listens to** stand on their pin too. The rooms are those the server lists for this
viewer (`SpaceService.ListTogether`, of it the rooms, those of groups too: the ones they could enter), and a tap leads there; a line joins the pins of
those who are in one. The song is `FriendService.ListFriendsPlaying`: friends who connected a music service and share
it (`share_now_playing`, [identity.md](identity.md)). Neither is pushed or kept
on the device; a map on screen asks every minute.

What no server vouches for, that somebody is in a call or room or listens to a song, goes by the pin: it appears once a pin
recorded at or after its beginning arrived, and changes or ends with the next one. A frozen pin is not renewed, so
the layer does not tell that it is frozen; presence stays live for it and is therefore never evidence. A device clock
that runs ahead does not stretch that moment: a pin counts from when it came.

**A `NAMED_PLACE` is never drawn as where the person is**: the thing stands at the place, with its author's small face
on it. An `OWN_POSITION` under their pin is at the pin. Several people's things at one spot are a stack that shows
their faces and lists all of it at a tap.

**What came since the viewer last looked is marked** with a red dot, on its bubble or badge, in its list and for a
screen reader (`unseenOf`). When that was is the server's (`HappeningService.LookAtMap`, [feed.md](feed.md)), one time
for all their devices: a map on screen says so every three minutes, and after ten without it the next look is a new
visit. Their own things, plans, songs, and what they opened are not marked: opened on one
device, a thing is new on none, also after a restart (`MarkOpenedOnMap`). The mark changes no order and no place, and what
a list was opened with stays marked while it is read.

**A badge tells what it is by shape and colour together** (`badgeLook`, for both clients): round for what goes on by
itself and for news, a card for what somebody made, which its picture fills, with the kind's emoji on it. No two kinds
share both shape and emoji, so they are told apart without colour; a bubble without a picture shows the same emoji.
**A line joins those who are in one room or call** (`joinedPairs`), never a friend with a running SOS. **A place where much is happening glows**
(`hotSpots`): three things or more by two people or more within 150 m or at one named place, out of what this layer
shows its viewer and nothing else, so the glow tells nothing the things themselves do not. A plan is ahead until it is over
and does not count, neither its flag nor what says who made it; who was there counts. The calm map has no glow. The map
engine draws it on the ground, below every pin, and only the twelve strongest at once.

**Nothing of the layer lies under what floats over the top of the map** (`Cover` in `layout.ts`): under the search field
and the tabs, under the faces of the row of today, or under a card of the status line (the notice of sharing, an SOS) a
bubble could be neither seen nor tapped. Its pin shows a badge at the face instead, and a place its badge below the spot;
where that too would lie under it, which at a pin is where most of the face does, there is none until the map is moved.
A face itself may be under it: a pin stands where its person is. Beside each of these, and above a card, the map is free.

**The layer moves for a moment, then rests** (`IDLE_MOTION_MS`, both clients): bubbles bob, a live ring beats and voices run
along a line for a few seconds after something came or went or the map came into view. An open map on which nothing
happens draws nothing: it costs no battery, and what goes on is told by shape and colour without the movement.

**The newest thing takes its person's pin for a moment** and the pin then shows what it showed before; the pin itself
neither moves nor grows. Only what is posted in front of the viewer pops: the first look at the map, and a person who
comes (back) onto it, play nothing again. On a pin with a running SOS nothing is drawn, and nothing may cover it.

**A post has a card on the map** (`PostCard` of `features/map/happenings` in each client): its bubble, its line in a
list and `/map?post=` open it, except a friend's story of today, which plays at once. It shows who posted what,
the row to react with, and every action the model has for a post (`usePostActions` of `features/engagement`, for any
surface that has only the post at hand). The way to it, "show on the map", stands wherever the post's menu or the card of
a link to it does, and only while `SubjectEngagement.where_id` is set ([feed.md](feed.md)). A link finds a post however
old it is (`findPost`): the ID the server says, then the entry `ListHappenings` has for it. When the post leaves the map
its card closes, and nothing offers the way to it any more: at once on an open app, which is told ([above](#what-leaves-a-map-says-so)), else when the post is next read; until then the way there ends in the one line.

The author sees their own things and takes them off the map there (`RemoveWhere`): a post on its card, anything else in
its line's menu; the thing itself stays. Every composer
has the same switch, `OnTheMapSwitch`, right above its post button (`features/settings/on-the-map.tsx` of each client).
It is absent while the setting `share_posts_on_map` is off, and starts on, but off while the author hides their position from everybody (a rule for everyone, no friend excepted): then they turn it on for
the thing. `GetMyLocationResponse.posted_place` says which (`POSTED_PLACE_STARTS_OFF`), and whether the server has a
fresh position at all that no other app made up, from the check that decides it at the post (`postable`); without one the choice is dimmed and
says why. While a composer is open the client
takes one fix as it opens and one a minute and sends it (`postingFixQuery` with each client's `reportFreshFix`), then
asks again: what is posted goes where the author is now, not where the last map left them. Only a device that already
shares does so; it never prompts.

**A trip's recap opens as its way** (`RecapSheet` and `RecapLayer` on the web, `RecapPanel` and `RecapLayer` in the
app): the map goes to it and draws the route the activity carries (`Happening.way`; the server has already cut it where
it must not be shown), with a stop at each end and at each thing in `along`; the panel says who, when and how far, and
lists those things, and leaves the whole way in view beside or above it. `along` is read by its author's activity, so what the server takes back leaves the way too. A thing
of the list opens its card over the recap. **From whatever sheet something was opened, back leads to that sheet, at the
line it was read to**, and back from a page it opened too, whichever sheet it is, with those under it
(on the web `SheetsOfVisit`); what is tapped on the map itself takes the place of what is open.

**A plan's flag is nobody's position.** It stands at the place the plans domain gave the viewer (their
plans, and those of a community that they answered), from 72 hours before it starts until it ends, names no person and so
waits for no pin; who comes and where they are is not on it.

**A plan stands on the map once** (`nextLayer`): the viewer's own flag while it is up, for whichever of their friends the
server also gives the plan. Without one (a community's plan they did not answer, one that starts later than in 72 hours,
one that is over) what somebody did with it stands there, they made it or were there, as their reel has it
([plans.md](plans.md)). It is theirs, has the plan's page and no flag.

**The app's map flies to one point** (a friend, one's own place, what a link is about: `focus` in
`features/map/map-screen.tsx`): out and in again, for as long as the way is long (`flightMs` in `@tokuly/core/map`, 0.6 to
2 s). With less motion asked for it is there at once.

**A place and a point have one sheet** (`features/map/spot` of each client), opened by a tap on a place (the viewer's own
and favorite ones stand on the map from zoom 12.5, under everybody's pin), by a long press or the other mouse button
anywhere else, by the address, and by every line that names a place (`PlaceLink`). It shows the actions of
`@tokuly/core/actions` (`place`, `point`), one line with the area and the walk there, and what happened here. A press or a
tap never moves the map; only an address does. The sheet has one height whatever is in it.

**What happened here is `ListHappenings` and nothing else** (`happenedQuery`, `happenedAt` of `@tokuly/core/happenings`):
the box around the spot, a month back, newest first. Around a point that is what stands within 150 m; at a place what
names it, and what names no place within its radius (150 m at least); what names another place is that place's. No
number and no face stands there that the list does not give.

What goes between two people plays once and is not kept (`takeOff`). A gift the viewer gave or got is theirs to know:
it is said as soon as the device hears of it, in a replay too, and it flies between the two pins, or from and to the edge of the map when the other is not seen precisely. A bump of two
friends plays only while both are seen precisely with a position since, by the layer's last sight of each (so a clock
that runs ahead vouches for nothing), which it awaits for six seconds after the device heard of the bump; otherwise the
map says nothing of it. The words are the notification's (`social.friends_bumped`), which names no place. Either leaves
in mid-air when one of the two pins it goes between is hidden.

In the app all of it that tells what somebody did is a view, as their pin is, and one commit takes both away: the map
engine draws what it is told only later, a second or more on a busy phone. Only the lines to those the viewer talks with
are the engine's.

### The replay of a day

A day is played again on the map, from its menu or `/map?panel=replay`, and `&day=2026-10-04` names the day
(`replayPath` of `@tokuly/core/map`; without one, or with one that has not come yet, it is today). `replay.ts` and
`replay-state.ts` of `@tokuly/core/happenings` make it; the apps draw what stands at a time and say how much time went by. It takes the place of the
live layer: no pin, trip or line of now is on the map with it.

**It shows what the viewer may read now, not what they could have seen then**, and asks for nothing of its own:
`ListHappenings` over the day, and for the viewer their own history (`GetRoute`). The day is a listing like the others
(`dayQuery`), so [what the server takes back](#what-leaves-a-map-says-so) leaves a replay that is running, and it is read
again on every `Welcome`. It goes back as far as the viewer likes, a day at a time, and reads up to 500 things of a day,
the newest first; the bar says from when on it has them if there are more.

**A day is made once both are read**, and begins to play then, once: the viewer's own way may be all there is of it, or
its beginning. A history that cannot be read, or waits for the network, does not hold the things back (`ownWay`). Which
day is today, and how far it has come, is the server's clock on the account's calendar, not the device's.

**A pin travels only along a way the server gave**, from its first moment to its last: a friend's by the route of an
entry (a trip's recap), the viewer's own by their history. Somebody without one has no pin: their things pop at their
places, at their times. A route carries no times but its two ends, so its person is taken to have gone evenly between
those and what they posted on the way. The viewer's own way is cut where their history has a gap, and nothing is drawn
across it.

**The layer's rules hold as they are** (density, order, stacks, the glow, the calm switch), for what stands there at that
moment. Nothing is marked as new, and nothing the viewer looks at or opens in a replay is reported (`LookAtMap`,
`MarkOpenedOnMap`). A thing opens what it opens on the live map, and the play pauses.

**A replay ends with whatever is about now**: a running SOS, a panel about a friend or one's own position, an address that
leads somewhere on the map. Closed by hand, it gives the map back as it was, camera and open sheet. With reduced motion
or the calm switch it goes from thing to thing instead of gliding.

**The day's page in ふりかえり plays the viewer's own day with the same player** (`DayPlayer` of `features/map` in either app,
`ownReplay` in the core): their way and the places they stayed at, without the things of others. It rests at the end of
the day, the whole way drawn, until it is played. The page leads to that day on the map, and the date in the map's bar
leads to the page.

### Meeting halfway

Two to eight friends are picked on the live map, from its menu, a friend's card (`/map?meet=<user id>`) or
`/map?panel=meet`; the places around the fair middle are proposed, and the one chosen fills in the form of a new plan with
those friends asked along (`@tokuly/core/meet`; the apps draw it). Nothing exists until that form is sent.

**The middle is reckoned on the viewer's device, from what their map shows them**: the friends' pins as given, coarse and
frozen ones too, and their own position where the device knows it. No request names people and is answered with a point,
so a pin that is not the truth stays exactly as untrue as it was: the proposals say nothing the map did not. A friend
without a pin cannot be picked, and the sheet closes when somebody in it loses theirs. The server is asked for the places
near a point (`SearchPlaces`), and hears of nobody.

**Fair is the shortest way for whoever comes from furthest**: the centre of the smallest circle around everybody. The
point with the least way in all would leave two neighbours at home and send the third all the way. Places come nearest to
the middle first, in steps of 100 m, then by the shorter way for the furthest person. Distances are straight lines, not
travel times.

**Whoever is asked gets an ordinary plan**: its place and its people. The middle, a mark that the plan came from one and
whose position went into it are neither sent nor stored. So the middle itself is never offered as the place: of two
people, each knows their own position, and would read the other's off it. Without a place nearby the plan starts
without one. A place somebody chose says roughly where the middle was to whoever guesses that there was one; that is as
much as any plan says.

An SOS ends the picking.

### On the way to a plan

「向かう」 of a plan the person is in starts a trip that leads to the plan (`Destination.plan_id`), to its place. The
plan's page and its flag on the map say who is on their way and when they arrive, and who is there (`ListPlanTrips`: a
person's last trip, for a day after it ended), and lead to them on the map.

**It is for the traveller's friends in the plan, and among them for whoever sees the traveller precisely**, like any trip.
People in a plan need not be friends: those who are not see nothing, and the page does not say that anybody is missing.
The app says before the start whom it is for; a list of people beside the plan is refused (`PLAN_TRIP_SHARED`).

**It follows who is in the plan.** Who joins, or becomes the traveller's friend, sees it from then on. Who leaves,
declines or is taken out sees it no more ([`trip_gone`](#losing-sight-is-told)); when the traveller does, it goes
on for themselves alone. The plans domain says who is in a plan (`tokuly_core::outings`) and never where anybody is.

A running trip keeps the place it set out for when the plan's place changes. A plan that is over, cancelled or without a
point on the map starts none of these; its 「向かう」, and that of somebody who declined, is a trip to the place for all
friends.

### Echoes

Whoever walks past the spot where a friend posted something, or they themselves a year ago, sees it come up on the live
map for ten seconds, with how long ago that was ("1年前のきょう"); a tap opens its card
(`@tokuly/core/happenings/echo`; the apps draw it and say when it stands on the map).

**An echo is an entry `ListHappenings` gives this viewer now, and nothing else.** Nothing about it is stored or decided on
the server. Right before it shows, the one thing is read again by its `where_id`, and only that answer is drawn;
[what the server takes back](#what-leaves-a-map-says-so) leaves in the middle of its ten seconds. Only posts echo, once
they left the live map (48 hours): a friend's from the month before that, or from two days around this one 3, 6 or 12
months ago; the viewer's own only around the day 1, 3, 6 or 12 months ago.

**What is sent, and when**: while the map is open and in front and this device shares its position, the device asks for
the cell it is in (H3 resolution 9, about 400 m across, and 100 m around it) in four spans of the past, each once a
cell and day while the app runs. The cell is that of the last position the server took from this device, so the request
tells it nothing it was not told. One request goes every three seconds at most, a new cell once a minute at most, and
none for a minute after one that failed. **With sharing off, or before the server took a position, nothing is asked.**
How near a thing is (100 m) is reckoned on the device.

**It is quiet**: one at a time, three minutes apart, five a day, and the same thing not again for a week. None shows, and
nothing is asked, while a sheet is open, a reel plays, a day is replayed, friends are picked to meet halfway, an SOS of
the viewer's or a friend's runs, or the calm switch is on. The card stands over its spot, or over the viewer's own pin
when that is on it, and covers no other pin or bubble: without room it waits until there is some or the viewer has
walked on. Nothing notifies, and nothing runs in the background.

**The device remembers what echoed and when** (IDs and times, for a week, until the account leaves the device). Which cells
were asked is held in memory only: written down, it would be a record of where its owner was.

### あしあと on the map

**Footprints are drawn on the live map and nowhere else**, as one layer: one person's cells out of the fog
(`GetCells`; one's own with what is new since the last look, `GetRecap`, and how much of the region under the middle of
the map is known, `GetStats` at that point), or everyone's, the turf below. The layer is on for as long as the map's
address says so (`footprintsPath` in `@tokuly/core/map`); nothing about it is stored, and a restart opens the plain map.
`/footprints` and `/map?panel=turf`, its addresses before, lead to it. What the bar says of one person's cells is
`fogNote` and `fogLine` of `@tokuly/core/footprints`, the same in both apps: a person who keeps their cells is
said to, one whose cells could not be read is not. The numbers, regions and ranking are in the layer's sheet. A cell
gained while the layer is on is told as anywhere else, only without the step that leads to where the person is.

### Turf

The footprints of the viewer and their friends as one picture of the town: who knows which neighbourhood, and where
nobody has been yet. It is みんな of the layer, which もっと puts on too, and
`FootprintService.GetTurf` answers it: the part of the map on screen and its zoom in, cells out.

**Whose footprints a viewer sees is one rule** (`showing_footprints` in `footprints.rs`): it is asked for one person by
`GetCells`, `GetStats` and the profile, and for all friends at once by the friends' ranking and by turf. A friend who is
frozen or hidden for the viewer is missing from the answer whole, and `tests/geo/ghost_property.rs` holds it to that. The
global ranking is of more people than can be asked for one by one, so its query (`ranking_query`) carries the two
conditions for whoever is no friend, each written once: the audience, which the reach table gives as SQL
(`reach::footprints_open_to_strangers_sql`), and hiding from nobody (`hides_from_nobody_sql`), which `showing_footprints`
and the visit counts of places use too. Both read what is stored now; what is kept for the ranking are counts.

**Nothing is pushed.** Turf is read when the layer is turned to it and when the map comes to rest, so nothing arrives that
could tell of a movement. A friend's new cell shows at the next read.

**A cell** carries whether the viewer uncovered it, the three friends who know it best and how many more there are. Best
is who uncovered most of it: `geo_cells.within` counts the cells of resolution 9 its owner has inside a parent. A cell of
resolution 9 is uncovered whole or not at all, so there the parent at resolution 7 decides. When somebody was there first
is told by no answer, and does not decide here either.

**The size of an answer is bounded**: resolution 9, 7 or 5 by the zoom, a coarser one when the box is too wide for its
zoom, 4,000 cells at most (`truncated` says that there were more), and one statement for all friends whatever their
number.

**On the map** (`@tokuly/core/footprints/turf`) a cell has the colour of the friend who knows it best, the one their face
has without a picture, and the number of people when they are several; the viewer's own has the colour of their pin,
fuller than anyone else's (a friend can have the same colour), and an edge in the colour of text. A tap names the people.
The last answer stays while the next one loads or fails. The layer lies over a calm map, which is there again once it is
left.

### Drops

A drop is a few words, pictures and a stamp (one of them at least) that a person leaves at a place for friends, who open
it by going there (`crates/geo/src/drops.rs`, `geo_drops`, `geo_drop_openings`; `@tokuly/core/drops` for both apps).

**It lies where its author pointed**: a place, or a point of the map, recorded as a *place named on something*
([where things happened](#where-things-happened)). They need not be there, and nothing is read or said of where they
are. A place is named only when every friend may know it; of any other the point alone is told.

**It is for friends only**: all, close friends, a circle, or up to 50 the author names
(`tokuly_social::graph::ContentAudience`, asked on every read, never copied). For anybody else, a friend outside the
audience, either side of a block, a friend that was, and for everybody once it ended or its author is suspended, there is no drop:
`DROP_GONE`, the same answer in each case, whether or not they had opened it.

| Who | Gets |
|---|---|
| a friend it is for | a sealed pin: where, who left it, when, the day it ends, and whether there is a [gift of coins](#a-gift-in-a-drop) in it, not how much. Not what else is in it, not how long the text is, not whether there are pictures (`Drop.content` unset) |
| who opened it | what is in it, and which of *their own friends* opened it too, with when |
| its author | what is in it, and every friend of theirs who opened it, with when |

**Opening is the person's act, like a check-in**, and the one thing here that is decided by a true position without
asking ghost mode: it is the opener's own, and they are told before the tap that the author and the friends who opened it
too will know. `OpenDrop`
carries no position. The server takes what their phone last reported: at most two minutes old, within 100 m of the drop,
or within the accuracy of that fix when it is worse, up to 250 m. That is the device's word: a position made up in a
browser or by a changed client opens a drop like a true one.

| Reason | When |
|---|---|
| `LOCATION_MOCKED` | the phone says that another app made the position up (`LocationSample.mocked`), wherever that is |
| `DROP_NOT_HERE` | they are somewhere else. Nothing says how far |
| `DROP_POSITION_STALE` | no position, an old one, or sharing is off. With sharing off the sheet says so and leads to the setting |
| `DROP_GONE` | see above |

After each of the first three the client reports where the phone is now and asks once more: what the server has may be
from before they came here.

Opened once, it stays open for them until it ends, wherever they are.

**Who is told what.**

- *Placed*: those it is for, by inbox and push (`geo.drop`), who and where, never what, but that there is a gift.
- *Opened*: nobody is notified. The author's sheet has it and an app of theirs that is open reads it again; so has the
  sheet of the opener's friends who opened it too, the next time they look.
- *Opened by a second one*: a happening at the place ("both found it", `drop.found`) for the author, if both are friends
  of theirs still, and for the two if they are friends of each other. A third adds nothing.
- *Walking past*: nobody, of anything. No "a drop is near", no number of how many passed; nothing is stored.

**It ends** after 30 days, or when its author deletes it, or a moderator does: gone at that moment for everybody, opened or
not, its place deleted and its pictures [withdrawn](media.md#withdrawn-assets). The row without its place, who opened it and the picture files are
kept another 30 days for one use, so that who opened it can still report what was in it; then `purge_drops` removes them.
A person has 20 out at a time (`TOO_MANY_DROPS`) and leaves 10 in 24 hours (`DROPS_PER_DAY`, those that ended count);
all four numbers are [settings](#settings). Deleting the account removes the drops at once and the openings of others'.

**On the map** a drop is a happening of its own kind (`drop.sealed`, `drop.opened`, `drop.found`), a card that stands
until the drop ends; `ListHappenings` has those from before its usual span with `standing`. Like a moment it has
no entry in the activity log ([feed](feed.md)): it is in no log, profile, feed or recap. A map story has it as the map
has it, for the hours a reel covers. The calm map hides it. It is
not taken off the map (`DROP_IS_ITS_PLACE`), it is deleted. There are no reactions, comments or shares of one, and no search document.

#### A gift in a drop

Coins for the first who open it (`Gift` in `drops.rs`), beside what else is in the drop and never instead, so that who is late opens something
too. It is a gift as a live one is: coins of one person that become the earnings of another, less the platform's fee. Its author
chooses how many coins (50, the smallest the form offers, to `drop_gift_max_coins`) and among how many of the first they are split: 1, 3, 5 or 10. The split is
even, and what does not divide goes one coin each to the first ones.

**The fee is that of the whole gift**, as a live gift of as many coins carries it (rounded down), so splitting never changes it. It is worked out
when the drop is made and spread over the shares (`Gift::fees`: largest remainder, of equal ones the last found), and each share keeps
its own (`gift_fees`). A finder gets the share less that; what nobody found goes back whole.

**A drop promises no coins that are not there.** They are the ledger's from the transaction that makes the drop to the one that ends it
([wallet](wallet.md#held-gifts)), and count toward the author's monthly limit when it is made. A drop with a gift is made under an
idempotency key: sent again, it is the same drop, paid once.

| When | The coins |
|---|---|
| somebody opens it | their share is in their earnings in the same transaction. Two at once come one after the other: the later one gets the next share, or is told that the coins were found already, and opens the drop all the same |
| its 30 days are over, its author deletes it, a moderator takes it down, or its only content (a picture) is deleted | what nobody found is its author's again in the transaction that ends it. They are notified, unless they deleted it |
| a takedown is reversed | the drop is there again without a gift: the coins went back, and are not taken a second time unasked |
| its author is suspended | nobody can open it meanwhile, the coins stay held, and it ends by its time like any other |
| an opener is suspended | they open nothing meanwhile; what they found is theirs |
| its author's account is erased | what nobody found is forfeited like the rest of their coins, by whichever of the two domains hears of it first |
| an opener's account is erased | their earnings go like the rest of their wallet; their share counts as found |
| a friendship ends, or a block | the drop is gone for them; what they found is theirs |

**Who is told how much.** Its author: all of it, among how many, how many found theirs. Who opened it: what they found, as it arrived.
Anybody else it is for: that there is a gift, or that all of it was found, so that nobody goes there for coins that are gone. A token is
told amounts only with `wallet:read`.

**What stops somebody from collecting gifts with a changed app: nothing.** That a person is where their phone says cannot be proven from
the phone. Others found out before: the red packets that Alipay hid at places in 2016 were
[opened from home within days](https://www.ifanr.com/766234), and the protocol of a game that hid coins on a map was
[replayed without going anywhere](https://www.nccgroup.com/research/reverse-engineering-coin-hunt-world-s-binary-protocol/). So the damage is
bounded instead: a gift is found only by the author's own friends it is for, one share each, its author sees who
opened the drop, and there is a small most that an operator can set (`drop_gift_max_coins`, 1,000; 0 has no gifts). A live gift goes to
100,000, because nobody's position decides who gets it.

**Applications** cannot leave a drop, so none puts coins in one, whatever its scopes. A token opens one with `geo:write`; while it still has
coins for the person that takes `wallet:write` too, whose words name them, and they arrive as when the person opens it. Without that
scope it is `INSUFFICIENT_SCOPE`, and the drop stays sealed, coins and all: opened without them, the person would have lost them to an
application. `Drop.gift` says `DROP_GIFT_STATE_THERE` beforehand ([for mini apps](../develop/miniapps.md#drops-with-coins-in-them)). A bot has no
wallet: its own token opens the drop and leaves the coins to people.

**Every place a drop or an opening is read or told**

| Surface | |
|---|---|
| map (`ListHappenings`), `FeedEvent.happened` | the subject's own rule (`map_entries`), per viewer, at the moment of the read |
| sheet, `ListDropOpenings` | the table above; suspended and deleted accounts are left out |
| inbox, push | `geo.drop`, only to those it is for in the transaction that places it. The place is asked again when it is read or sent ([notify.md](notify.md)) and left out for who may not have it |
| `gone_where_id`, `gone_user_id` | as for [everything on a map](#what-leaves-a-map-says-so) |
| pictures | addresses with an end ([media.md](media.md)), given out with the content only |
| export | the author's own drops, with their gifts; of others', only which one was opened, when, and the coins found |
| report | what was in it, from who opened it |
| wallet, `wallet.received` | the author's history: put in, and what came back; the finder's: found, and from whom. Which drop is in the memo (`drop_id`) |
| applications | map scopes may list and open (`geo:read`, `geo:write`, and `wallet:write` for one that [still has coins](#a-gift-in-a-drop)); leaving and deleting take the person in Tokuly itself (`api_access.rs`) |
| a webhook of who is told | `notification.created`: who, never where or what ([dev.md](dev.md)) |
| search, activity log, level and badges | never |

### Places: who may know one

A place is public, for friends or private (home, work and school always private). `known_to_sql`
(`places.rs`) is the rule inside queries that page or take the nearest place.

- A pin keeps the place as stored; whether it is named to a friend or to a share link's guests is
  `visibility::shown_place`.
- Someone else's place for friends is not passed on: a check-in there names it only to its owner (to others, and in the
  story, the area), a trip there shows others the area, neither the spot nor any name the request carried, and a
  bump is named after a place of one of the two only when they are friends.
- Not covered, because it is a person's own record: the name kept in one's own visits, nights and data export.

Claimed positions (`tokuly_geo::claims`): social matches nearby discovery and bumps on a position the client sends and
asks this domain first (`tokuly_social::claims::PositionCheck`, plugged in by `Geo::new`). The answer is a verdict on
the caller's own claim (plausible, not verified, too coarse, mocked), never a position or distance; ghost rules play no part.
The real fix is the newest accurate, unmocked sample that follows from the last one at a plausible speed; a jump
becomes real only after consecutive consistent fixes over a couple of minutes, and a mock sample drops it (the app passes
on what Android and iOS say of a fix, `LocationSample.mocked`; a browser says nothing). While the newest position is
such a one, every place that needs a true one refuses in the same words, never with "turn on location":
`LOCATION_MOCKED` (`tokuly_social::claims::mocked`) for nearby, a bump and opening a drop, `POSTED_PLACE_MOCKED` for
the place of a post. Footprints and trails leave it out without a message each time; the setting that keeps them,
`record_history`, says so. The limit:
samples are the device's word, so a device that fakes a believable track moves its real fix there.

## For other domains

Positions are read through `tokuly_core::geoindex` (true latest positions, written on every accepted sample, removed on
stop, ban and deletion), never through this crate and never to show a location to a user: only this domain applies
ghost mode.

- `geoindex::Sight` records who sees whom precisely, written with every position and on every rule change.
  `distance_between` (which social's Buzz asks) answers only if each sees the other precisely. `geoindex::nearby_among`
  returns true positions: its callers must check `geoindex::mutually_precise` before telling one user anything about
  another.
- `Geo::ingest(report: LocationReport<LocationSample>)` processes one report as the stream consumer would (simulators,
  tools); a process that does not run workers calls `Geo::flush_history` when done. `Geo::seed_regions` loads the
  bundled boundaries (idempotent; after migrations); `tokuly_geo::CLICKHOUSE_SCHEMA` is applied by the server's setup.
- `Geo::new` registers the profile extension, the place subject resolver and the exporter (below) and plugs the
  position check into social.

What Tokuly Bot is told from the map (`tokuly_geo::assistant`, through the server's bridge; who may see the answer and
whose yes it needs are the [chat domain's](chat.md)): friends through the function behind the friends' map, so a blurred
friend is an approximate area and a frozen one is where the asker's map has them; places through the queries of the
place lists and the search. No coordinates, distances only rounded (to the kilometre for an approximate pin), no
address for the asker's home, work and school, and no battery, status, weather or trips.

## Events

Emitted: `geo.recap.deleted` (a trip's recap is gone, with its trip or by its owner; the feed deletes the entry),
`geo.where.withdrawn` (`Where`s were deleted; the feed takes them off open maps), `geo.drop.placed` and
`geo.drop.opened` (IDs only; the feed tells the open maps of those who may have it).
What else other domains need is live (`geoindex`) or goes through the generic topics
([`docs/develop/backend/cross-domain.md`](../develop/backend/cross-domain.md)): `notify.requested`, `activity.recorded`,
`search.changed` (kind `place`: shown to everyone, changed while so, stopped being public, deleted) and `subject.deleted`
(`SUBJECT_TYPE_PLACE`, a place removed for good by its owner, a moderator or account deletion; `SUBJECT_TYPE_DROP`, a
drop purged).

Consumed by durable consumer `geo` (`Geo::handle_event`), every handler idempotent:

- `identity.user.deleted` — every row about the user goes (places with their photos and search documents, visits,
  nights, cells, trips, alerts, SOS, shares, ghost rules, bumps), their raw points in ClickHouse, live state and
  geoindex entry; live shares [end](#losing-sight-is-told); they leave other people's active SOS.
- `identity.user.privacy_changed` — rebuilds the cached context, closes the open visit
  and drops pending distance when `record_history` was switched off, and re-pushes the pin to friends.
- `identity.user.status_changed`, `identity.user.updated` — rebuilds the cached context and re-pushes the pin.
- `identity.user.created` — stores that friends see nothing yet (above; what they see does not wait for it).
- `identity.user.banned` / `identity.user.unbanned` — banned: removal pushed to friends, live shares ended, off
  the geoindex, out of gatherings, samples ignored; unbanned: the pin is pushed again. A position that is being recorded at that moment does
  not hold the removal up, of the pin or from a gathering that is on a map, and brings nothing back: the index and the
  gathering's rows are cleared under the account's pipeline lock, after it, and news of a visit or a share goes by the
  rows of the moment it is told (`tokuly_geo::sight`).
- `plans.plan.people_changed` — the trips to the plan follow who is in it.
- `social.friend.accepted` — each gets the other's pin at once, and the other's trip to a plan both are in.
- `social.friend.removed` — removal pushed to both; ghost overrides, place alerts and trips between them dropped; each
  leaves the other's trip share lists and active SOS.
- `social.user.blocked` — drops the same but pushes nothing, because a block between friends also ends the friendship
  and a second removal would reveal that it was a block.
- `social.bump.created` — records the bump (for `GetStats.bump_count`) and sets the bump's place through
  `tokuly_social::bumps::set_bump_place`: a place both may know, else the area name.
- `admin.content.removed` — `SUBJECT_TYPE_PLACE`: deletes the place (visits keep its name). `SUBJECT_TYPE_DROP`: ends the drop.
- `admin.content.restored` — where the content happened is back with it, unless its owner deleted that part of their
  history meanwhile (`takedown::forget_copies`). A drop is there again if its time is not up.
- `media.asset.deleted` — removes the reference from the place photo, day memo or drop that used it; a drop
  that held nothing else ends.
- `search.reindex.requested` — `kind = "place"`: republishes the search document of every public place.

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
  check-in, to all friends.
- `gathering_updated` / `gathering_ended_id` — members and their friends, each viewer's own view. Under one ID a
  gathering may end for a viewer and be there again, so both carry the number of their reading (`read_number`,
  `gone_read_number`) and [the later one wins](#what-leaves-a-map-says-so), in the clients and in the record of who was
  shown what (`geo:gathering:shown:<id>`): a reading that was overtaken tells nobody anything.
- `trip_updated` — to the traveller and the friends who may see it. A trip counts its changes (`revision`) and the later
  one wins: an ETA that arrives after the trip's end brings nothing back. The count is the trip's own.
- `trip_gone` — to whoever had a trip on their map and [may not see it any more](#losing-sight-is-told). It carries the
  trip's `revision`, so a `trip_updated` from before brings nothing back.
- `sos_updated` — to the sender and those alerted. An SOS that is over never runs again, so it needs no number: a client
  that knows its end takes no later word that it runs, and sounds no alarm.
- `place_alert_updated`, `place_alert_fired` — to the people involved, who read their alerts again;
  `footprint_progress` — to the user themselves (new cells, one extra event per region entered first).

A removal, and the `location` that follows a change of who is on the recipient's map or how they are seen (a new
friend, a lifted ban, another ghost rule), are numbered per recipient (`removal_sequence`) when their app watches. A
snapshot carries the count it was read at, so one that answers after such a push neither brings back the removed user
nor drops the new one. Any other pin (a friend's first position too) has no number: a client keeps it against a
snapshot that was on its way when it came.

Every pin says at which count it was read (`location_read_sequence`), and a client drops one read before the last
numbered push about the same user: a precise position that was on its way does not come back after the blur or the end
of the friendship. The number is drawn before the reading it is pushed with, and the pin is read before the rules it
goes out under (`Geo::fan_out`). The count is the recipient's own and moves only with what they are sent; one that
began when an unseen friend moved would tell them so, so only a push to them or their own snapshot begins it. It begins
at the clock's milliseconds, above any count that was lost.
What these pushes do to a map is `friendsTold`, and the snapshot is `positionsQuery` (`packages/core/src/map/sync.ts`), in both apps.
A friend who stops sharing is pushed as a pin that says so, where they were last seen; freezing pushes nothing.

Topic `share:<token>` is deliberately unguarded: the 32-character token is the capability, and the kind is declared
open to anyone (`TopicGuards::open_to_anyone`), so its viewers follow it on servers that keep guests out too. When a share ends
([causes](#losing-sight-is-told)) its topic is closed after `location_removed_user_id`.

## Notifications

Through `tokuly_core::outbound::notify`; the actor is the other person. The path names the subject on the map: the
friend for trips, a fired place alert and an SOS that is over, the gathering, the SOS. A place alert that was set, asked
for or answered opens the panel that lists them (`/map?panel=safety`), where one is approved. A check-in opens its place for
those the text names it to, and the friend for everyone else: an address must not say more than the words do.

`geo.gathering`, `geo.trip_started`, `geo.trip_arrived` and `geo.place_alert` go to whoever sees the person
[when they are written](#ghost-mode-what-a-viewer-may-learn); check-ins and an SOS, which say themselves where somebody
is, to whoever is a friend then. An alert that would go off for somebody who stopped seeing the friend waits on instead.

| Kind | Recipient | Notes |
|---|---|---|
| `geo.gathering` | friends of at least two members who see both precisely | When a gathering forms, not at a member's home/work/school, throttled per pair. |
| `geo.checkin_tagged` | friends tagged in the [check-in](#check-ins) | Without the place once they may not. |
| `geo.checkin` | other friends | Collapsed per user. Without the place once they may not. |
| `geo.drop` | the friends a [drop](#drops) is for | Who and where, never what, but that there is a [gift of coins](#a-gift-in-a-drop). Opens the drop at its pin. |
| `geo.new_region` | the user (no actor) | First time in a country or first-level subdivision, except where the account starts. |
| `geo.import_completed` | the user (no actor) | What an import added. |
| `geo.trip_started` | friends a trip was explicitly shared with, or in the plan it leads to, as far as they may see it | Not for trips shared with all friends. |
| `geo.trip_arrived` | friends who may see the trip | Only with `notify_on_arrival`; written in the transaction that ends the trip, exactly once. |
| `geo.place_alert_set` / `geo.place_alert_request` | the subject | A one-time alert is active / a recurring one awaits approval. |
| `geo.place_alert_response` | the owner | Approved or declined. |
| `geo.place_alert` | the owner | The alert fired. Collapsed per alert. |
| `geo.sos` | the people alerted | Urgent; collapsed per SOS. |
| `geo.sos_resolved` | the people alerted | Resolved by the sender or by timeout. |

Activity entries: `geo.visit` (a check-in only, never visits found by stay detection; for friends, shown
only with its `Where`), `geo.trip` (a trip's recap, see [Where things happened](#where-things-happened)) and `geo.new_region` (friends, private for a user
whose footprints are visible to nobody when they enter it, an entry from before stays; shown only with its `Where`, so to friends who see the precise pin now). `place_name`, `region_code` and
`region_name` are the fields the feed domain's recaps read ([feed.md](feed.md)).

Search documents: kind `place` for public places.

## Background work

- Location pipeline — on every `loc.sample.*` message (see Events), retried with backoff.
- Job `geo.import` (`Geo::run_import`) — reads an import; concurrency per worker process is a setting; an import
  takes up to a few hundred MB of memory.
- History flusher — writes buffered raw points to ClickHouse every couple of seconds and at shutdown;
  `ReportLocations` also flushes before returning; a ClickHouse outage buffers rows and never fails location sharing.
- Job `geo.sos` (`Geo::expire_sos`, every 15 seconds) — ends an SOS past its maximum, and requests the notifications of
  those it alerted in the same transaction; a kind of its own, so that nothing else that expires holds it up.
- Job `geo.tell` (`Geo::tell_owed`) — tells open apps that a trip or a timed ghost rule ended
  ([owed](#losing-sight-is-told) by the transaction that ended it).
- Job `geo.sweep` (`Geo::sweep`, every 15 seconds) — ends timed ghost rules (viewers get the live pin), expired live
  shares, place alerts that waited too long, abandoned or overlong trips, gathering members silent too long, and drops whose time is up (a
  read asks the clock itself, so this is for maps that are open).
- Stuck-import sweep — fails imports queued or reading for hours (their job was dead-lettered) and deletes their
  uploads.
- Daily pass (`enforce_retention`, `prune`, `count_visits`) — deletes raw points older than each user's
  `location_history_days` (0 = keep), ended alerts, shares, gatherings, SOS, trips and drops after their retention; counts the
  visits search ranks places by.

## Registrations

- Profile extension: `Profile.distance_meters` for friends (true distance when the viewer sees the precise pin,
  distance to the blurred point when blurred, unset when frozen, paused or unknown), plus `stats.explored_percent` of
  the home country and `stats.visited_country_count`.
- Subjects `SUBJECT_TYPE_PLACE` (path `/places/<id>`) and `SUBJECT_TYPE_DROP` (path `/map?drop=<id>`); exporter `geo`.
- The pipeline's writes are idempotent (a batch can be processed twice): visits are keyed by `(user_id, arrived_at)`,
  hourly totals skip what they contain, cells and nights are upserts, alerts fire only on a change of side, a trip's
  arrival is announced in the transaction that ends it.

## Settings

Groups: geocoder, routing and weather endpoints (`TOKULY_GEOCODER_URL`, `TOKULY_ROUTING_URL`, `TOKULY_WEATHER_URL`;
empty falls back to the bundled gazetteer, a great-circle estimate and no weather; only what the outside geocoder is asked counts against a limit), stay and gathering thresholds,
upload cadence, backlog age, alert and SOS lifetimes, how long drops last, how many a person may leave and the most coins in one, pipeline lanes, import concurrency. Keys and defaults are in
`tokuly.example.toml`. Data sources and attribution of the bundled boundaries and gazetteer:
`backend/crates/geo/data/README.md`.
