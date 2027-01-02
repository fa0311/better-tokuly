# video — 動画

Crate `tokuly-video`, migrations `0800_video.sql` to `0819_videos_link_pending_index.sql`, API `tokuly.video.v1`
(`ChannelService`, `VideoService`, `PlaybackService`, `PlaylistService`,
`VideoFeedService`, `WatchPartyService`, `StudioAnalyticsService`, realtime
`VideoEvent`). Depends on `identity`, `social` and `media`.

YouTube-like long-form video. Its channels and visibility rules are the base
that `live` and `shorts` build on.

## Behaviour

- An account owns several channels (a limit in settings). A channel never
  reveals which account owns it: show `ChannelSummary`, not the owner.
  `ChannelSummary.verified` is the channel's own badge or the owning account's.
- A video is created from an uploaded asset and published at once, on a
  schedule or when processing ends. Its status (`DRAFT`, `SCHEDULED`,
  `PUBLISHED`) is separate from the processing state of its upload
  (`PROCESSING`, `READY`, `FAILED`); a deleted upload deletes the video.
- **Published as soon as its upload is processed**, a video says so at its address to those it is for: `VIDEO_PROCESSING`
  ("being prepared", the page comes by itself), where a draft, a video with a time of its own and one that is not for
  them stay `VIDEO_NOT_FOUND`.
- **A draft shows its uploads to nobody but its owner**, whatever its visibility says (`VideoRow::shown_to`). They pass
  the [gate](media.md#screening) when publication is asked for, at once or for a set time: whoever asks is told, and
  what the check finds before the time comes withholds the video like a published one. Taking a video back to a draft
  is a [narrowing](media.md#narrowed-assets): its files, thumbnail and subtitles, and the file replaced a moment ago,
  leave the addresses everyone had. Every change of status or visibility goes through `videos::show_uploads_in`.
- A schedule its owner cancels or puts off counts up to the last moment: the scheduler looks again under the lock.
- **A draft may have no title**; publishing or scheduling it needs one (`TITLE_INVALID`). The name of the file is
  never taken as the title: a client may offer one a person wrote (`titleFromFile` in `packages/core`).
- **Uploading in the clients** (`packages/core/src/video/upload.ts`): the file goes up as soon as it is picked and its
  details are asked meanwhile. Once its bytes are up it is a draft with what was written so far (an audience only
  once the person chose one), and it is published when that was pressed, at whatever moment. Leaving the page
  stops nothing.
- **Replacing the file.** The owner of an uploaded video can give it a new file (`ReplaceVideoFile`); the
  video keeps its ID, link, text, comments, ratings, counts, playlists, subtitles, chapters and audience.
  The upload goes through the media pipeline like a first one, under its limits, and an account starts
  at most 10 replacements a day. A video that is ready keeps playing its file until the new one is
  ready, then switches to it in one statement (`replaced_at`); one still processing or failed takes
  the new file at once. A failed replacement leaves the old file playing until the owner tries another
  or drops it (`CancelVideoReplacement`). After the switch the old file is kept for ten minutes, so
  players that are on it reload, then deleted (`replace::delete_retired`, in the publishing sweep).
  Viewers see that the file was replaced and when ("差し替え済み" with the date under the title):
  what was commented on before may have shown something else.
  - Positions: chapters past the new end are dropped (all of them when one would be left); a resume
    position past the end starts over, "watched" stays; subtitles stay as they are and the studio warns
    that their timings may no longer match; audience retention counts sessions since the switch only.
  - What a replacement cannot escape: a takedown deletes the video with every file it holds; a reported
    video's files are kept for the moderation case, the replaced one too, off its public address once the ten
    minutes are over ([withdrawn](media.md#withdrawn-assets)); the mark [for adults only](../develop/backend/cross-domain.md#content-for-adults-only) is on
    the video and stays; publication, its announcement and quests happen once, never again for a new
    file.
  - Live archives cannot be replaced (`VIDEO_NOT_REPLACEABLE`): their chat replay and clips follow the
    stream's timeline. Shorts have no replacement: their remixes, duets and sounds are cut from the
    short's own file.
- Views count after a minimum watch time and are de-duplicated per viewer
  over a period; the channel owner's own sessions are not tracked. Resume
  position and `?t=` deep links come from the same playback session.
- An embed on another site (`/embed/watch/<id>`) reports playback as a visitor without an account, with the source
  `EXTERNAL`: a view counts there by the same rule, once somebody pressed play and watched for the minimum time.
- Subtitles are WebVTT or SRT per language with a default track. The upload
  is only a way to deliver the file: the track is stored as its own object and
  the upload deleted. The app and the web start on the language chosen last on
  the device or browser; without one, a video with a default track starts on
  the track in the viewer's language, else on the default
  (`initialSubtitleTrack` in `@tokuly/core/video`).
  - **The app** leaves showing them to the platform's player, which finds them
    in the HLS playlist ([below](#subtitles-in-the-playlist)): the same inline,
    in fullscreen and in picture-in-picture, in the caption style of the
    system's accessibility settings.
  - **The web** draws them itself from `SubtitleTrack.url`, over `playback.hls_url`:
    cue rich text (`<b>`, `<i>`, `<u>`, `<ruby>`, class, voice and language
    spans), read by the browser's parser into a `CueNode` tree; any other tag is
    dropped and its text kept. Its player, controls and captions are one element
    in fullscreen, and a browser's own rendering would lose the look and the
    place above the controls.
- Playlists are public, unlisted, for followers or private. Their audience
  follows the rule of videos ([Audiences](#audiences)). A channel's page
  lists its public playlists, and those for followers to followers. The number of
  its videos is counted for the reader when asked, by the condition of its list
  (`playlists::counts`); a channel's page leaves out a playlist without one for
  them. A list is full by all it holds. Watch later, liked videos and
  watch history are built-in lists; history can be paused and cleared.
- An invitation to a watch party is kept until the party or the account is gone
  (`watch_party_invites`), so the party is in the list of who is together
  ([spaces](spaces.md#who-is-together-right-now)) for whoever was invited, and for whoever started it (`watch_parties.created_by`), also
  after they left it to a co-host.
- **A watch party on the map**: with the switch of every composer (`CreatePartyRequest.on_map`) it stands where its host
  started it, for as long as it runs and they host it. It is there for those friends of the host who know of it
  without its link: who is in it, and who was invited and may watch what it plays (`party::known_to`, which the list of
  who is together asks too). Another host chose no map, so a handover takes it off, as its end does. Maps that are open are
  told by `video.party.reach_changed`. It has no entry in the activity log: that would stay, and be for every friend.
- **A party comes in the place of a video's page**, however it was opened (started beside the video, a link, a
  notification), so that no second player goes on under its own. On the web every page does. In the app, whose pages
  stay, the room does it once the person is in it (`takePlaceOf` of `features/navigation/tabs-under.ts`); an
  invitation that is only looked at leaves the video where it was.
- Watch parties: host-controlled synchronized playback with party chat, a
  seat limit and guests by link. Who may not drive has volume, subtitles and full screen; what else plays or stops a
  film (the browser's window over other pages, media keys) does nothing for them. A party ends when its video's audience
  narrows, when the host is gone, or after its lifetime. Its link then says that
  it is over and names the video to whoever may watch it, and nothing else of
  the party (`PreviewParty`, `ended`), until the party is deleted a day later.
  The page thanks whoever was in it, as far as the client itself knows (`party/was-in.ts`), and tells
  anybody else only that it is over.
- Creator analytics describe an audience only above a minimum number of
  distinct viewers, so reports cannot be compared to expose one person.
- Locked accounts and audiences follow [Audiences](#audiences) below.

### Audiences

Who may watch is decided by `tokuly_video::access`, shared with `shorts` and
`live`, on top of the audiences of `social`
([`docs/domains/social.md`](social.md#for-other-domains)). Never across a
block and never content of a suspended account.

| Visibility | Who besides the owner may watch |
|---|---|
| `PUBLIC`, `NO_FEED`, `UNLISTED` | everyone with the link; for a **locked** owner only followers and friends |
| `FOLLOWERS` | followers and friends |
| `FRIENDS` | friends; with `allow_link` anyone with the link (a locked owner's: followers and friends) |
| `CLOSE_FRIENDS` | the owner's close friends who still are a friend or follower |
| `CIRCLE` (`circle_id`) | members of that circle; to everyone but the owner it reads as `FOLLOWERS`, so members never learn about the circle |
| `PRIVATE` | nobody |

- Whether an owner is **locked** is asked at every read (`tokuly_social::graph::locked_among`), one question for all
  owners on a page, and only about what a viewer reaches as anyone would: a tie to the owner answers without it. The
  lock is also copied to the rows (`owner_locked`) for the SQL of listings. Listings, single reads by ID or link, the
  channel's page and its sections, playlists, link cards and share pages (the subject resolver), announcements to
  subscribers, clips and shorts posted from clips all follow it. A notification delivered while the content was open
  is withdrawn by the lock's event.
- Trending, home, related and recommended channels leave out public content of locked owners, for their followers too,
  asked once per batch (`access::keep_for_everyone`). Followers and friends still get it in their own feeds; a
  subscription is not a tie, so a subscriber who does not follow loses it.
- A circle must be one of the owner's when the content is saved
  (`CIRCLE_NOT_FOUND`, `CIRCLE_REQUIRED`); a deleted circle reaches nobody.
- Only content of unlocked owners is in search, trending, recommendations
  and other lists for everyone. A lock applies at the next read; an unlock
  when `social.follow.settings_changed` is handled.
- The channel of a locked owner stays visible but looks empty to anyone
  who is neither owner, follower nor friend: no videos, shorts, streams,
  trailer, playlists or video count, and it is not recommended. View and
  subscriber counts stay real (a fixed 0 would mark it). A stranger who
  subscribed keeps the subscription and hears of nothing until it opens.
- The video count of a channel, and how many of those are for adults only, are
  stored with it and kept by a trigger on `videos`, whatever changes them.
- Public and unlisted playlists of a locked owner reach only followers and
  friends and leave search.

## For other domains

```rust
tokuly_video::channels::summaries(core, &ids) -> AppResult<HashMap<Uuid, ChannelSummary>>      // unknown IDs are absent
tokuly_video::channels::require_owned(core, user_id, channel_id) -> AppResult<ChannelRow>      // CHANNEL_NOT_FOUND unless it is theirs
tokuly_video::channels::default_for(core, user_id) -> AppResult<Option<ChannelRow>>            // the posting identity
tokuly_video::channels::owned_by(core, user_id) -> AppResult<Vec<ChannelRow>>                  // default first
tokuly_video::channels::find(core, "uuid | handle | @handle") -> AppResult<Option<ChannelRow>>
tokuly_video::channels::subscriber_ids(core, channel_id, NotifyLevel::All) -> AppResult<Vec<Uuid>>   // level >= the given one
tokuly_video::channels::is_subscribed(core, user_id, channel_id) -> AppResult<bool>
tokuly_video::channels::set_verified(core, channel_id, bool) -> AppResult<()>                  // staff tooling
tokuly_video::videos::find(core, &Ref) -> AppResult<Option<VideoRow>>                          // UUID or short ID, any state
tokuly_video::videos::stage_for(core, &viewer, &video) -> AppResult<Stage>                     // Plays | Preparing | Failed | Withheld, for them
tokuly_video::videos::create_from_asset(core, NewVideo { .. }) -> AppResult<Uuid>              // e.g. a live archive
tokuly_video::access::Viewer::load(core, Option<user_id>) -> AppResult<Viewer>                 // then viewer.can_watch(&video.facts())
tokuly_video::games::record_use(core, title) -> AppResult<()>                                  // game title suggestions
```

- `NewVideo::new(channel_id, asset_id, title)` is a private draft. Set
  `visibility`, `origin` (`VIDEO_ORIGIN_LIVE_ARCHIVE`), `origin_id` and
  `publish: true` to publish as soon as the asset is `READY`. The asset must
  be a video owned by the channel's owner, processing or ready, and unused by
  another video (`ASSET_ALREADY_USED`).
- Party chat accepts stamps only after the server calls
  `Video::set_party_stamps` with a `PartyStamps` adapter (video may not depend
  on `stamp`); until then stamps are refused with `STAMP_NOT_USABLE`. The
  wiring is in `crates/server/src/bridges.rs`.

## Events

Payload structs live in `tokuly_video::events`; all are written in the
transaction of the change they describe.

Emitted:

- `video.channel.deleted` — a channel was deleted with its content; actor is the
  owner, none for takedowns and account deletion. Carries `taken_down` when a
  moderator removed the channel.
- `video.channel.subscribed` / `.unsubscribed` — a subscription began or ended
  (also when a block ends it); not for a level change nor for subscriptions
  that vanish with a deleted channel or account.
- `video.video.published` — a video went live or became visible to an
  audience for the first time. `first_publication` is true exactly once per
  video: when it is first both published and public or friends.
- `video.video.processed` — the upload of a video is through: the video is ready
  (and published, when that was asked for) or it failed; ask the video which.
- `video.video.unpublished` — a published video went back to draft.
- `video.video.visibility_changed` — a published video got another audience,
  or its owner locked or unlocked their account. Carries `visibility` (the
  audience now in effect), `visible_to` and `changed_at` (orders two changes).
  `visible_to` is `null` for everyone, otherwise the people besides the owner
  who may still watch, blocks left out. More than
  `tokuly_core::events::MAX_VISIBLE_TO` people are narrowed to those this
  domain may have told, or to nobody: too much is withdrawn, never too little.
  **Never forward to outside parties: `visible_to` is the owner's follower
  list.**
- `video.party.reach_changed` — a watch party that is on the map was started, somebody was invited to it, came or
  left, or it plays another video (`party_id`, `owner_id`, `people`: for whom that may matter, unset for everybody).
  Nothing is emitted for a party on no map; one that ends leaves by `geo.where.withdrawn`.
- `video.owner.suspended` — the owner's account was suspended and their videos
  are withheld from everyone else since this transaction. What was made from
  them is withheld too; who follows that waits for this event, not for
  `identity.user.banned`, which may arrive before the videos are marked.
- `video.video.deleted` — a video is gone (owner, channel or account,
  takedown, or its upload was deleted); consumers drop what they keep.
  `taken_down` says a moderator removed it or its channel: clips cut from it
  go as taken down, and the shorts posted from them with them.
- `video.video.viewed` — a signed-in non-owner viewer's view counted. For
  monetization, only while it is on (`core.view_events`) and for a verified
  owner; anonymous and owner views have no event.
- `video.playlist.deleted` — a custom playlist is gone.
- `subject.deleted` — for a channel, video or playlist
  ([`subject.deleted`](../develop/backend/cross-domain.md)); not for
  unpublishing or an audience change.

Consumed (durable consumer `video`, every handler idempotent):

- `subject.restricted` — a video was marked for adults: the watch
  parties playing it end, since not everybody in them may go on watching.
- `media.asset.ready` — the video playing the asset becomes ready (duration
  and poster copied in, chapters past the end dropped, a pending
  publication goes live); the owner is notified and pushed `video_updated`.
  For a replacement's upload the video switches to it.
- `media.asset.failed` — the video's processing fails, a pending publication is
  cancelled, the owner is notified. For a replacement's upload the replacement
  fails and the old file keeps playing.
- `media.asset.deleted` — the video playing it is deleted (a replacement's
  upload or a replaced file is only forgotten); a custom thumbnail
  falls back to the poster; channel art is cleared (forced deletions only,
  holds prevent the rest).
- `media.asset.put_away` — when the video is only for chosen people now, or a draft again, its subtitles get [new
  addresses](media.md#narrowed-assets) like its file, also when a new file has just taken that one's place.
- `identity.user.deleted` — channels with all content, playlists,
  subscriptions, ratings, history, settings, "not interested" marks and party
  seats go; hosting is handed over or the party ends.
- `identity.user.banned` / `.unbanned` — the account's channels, videos and
  playlists read as not found for everyone else and leave search. The event
  says to look: whether the account is suspended is read with the owner held.
- `social.user.blocked` — subscriptions between the two end in both
  directions (lists and lookups hide the other's content without the event).
- `social.follow.settings_changed` — re-reads whether the account is locked
  and applies it: search documents follow, one `visibility_changed` per
  published open video, and the watch parties of those videos end with it. Each batch
  reads the lock again with the owner held (`tokuly_social::lock_copies`), so of
  a lock and an unlock in quick succession the last one holds and nothing is said
  twice. The order in which transactions of this domain lock is in
  `crates/video/src/locks.rs`.
- `admin.content.removed` — `SUBJECT_TYPE_VIDEO`, `_CHANNEL` and `_PLAYLIST`
  are deleted (an upload by force); other types are ignored. A video's files are withheld until the takedown is final.
- `admin.content.restored` — a video is back in its channel and playlists, with its counts. `admin.content.expunged`
  — its subtitle files are deleted.
- `video.video.published` (own) — with `first_publication` queues the first
  `video.announce` job.

## Realtime

`VideoEvent`:

| Event | Sent to |
|---|---|
| `video_updated` | the owner: processing finished or failed, a scheduled video went live, a replacement switched or failed |
| `video_replaced` | `video:<video_id>`: the video switched to a replaced file; players read it again (`GetVideo`) and go on where they were |
| `party_playback`, `party_member_joined`, `party_member_left`, `party_member_updated`, `party_message`, `party_updated`, `party_ended` | the party's topics |

- The `video` topic guard admits whoever may watch the video at the moment they subscribe, signed in or
  not; the push carries only the video's ID and the time.
- Party topics are `party:<party_id>` for signed-in members and
  `party:<party_id>:<key>` per guest; `JoinParty` returns the guest topic as
  `realtime_topic`. The `party` topic guard admits signed-in subscribers with
  a seat and anyone presenting the key of a seat of an open party. Every event
  goes to the member topic and to each guest topic.
- `party_updated` carries the video card only when anyone with the link may
  watch the video; members of a friends-only party get it from `GetParty`.
- Subscriptions end with the seat (`ServerFrame.unsubscribed`): a member who
  left loses the member topic, a guest their own, and `party_ended` closes
  every topic. The gateway checks a subscription once, so a removed
  signed-in member keeps an open subscription until they resubscribe.
  The frame does not say which of these it was, and one who connects after the
  party ended is only refused: the client asks `GetParty`, which answers with
  `ended_at` for a party that ended and refuses who has no seat
  (`NOT_A_PARTY_MEMBER`). A reason the client heard before stays.

## Notifications

| Kind | Recipient | Channel |
|---|---|---|
| `video.published` | subscribers | level all: inbox + push; personalized: inbox, push if they watched the channel in the last 30 days; none: nothing |
| `video.processing_done`, `video.processing_failed` | owner (also for a replaced file) | inbox + push |
| `video.subscribed` | channel owner | inbox + push |
| `video.party_invite` | invited friend | inbox + push |

- `video.published` has no actor (the channel speaks, not the account), is
  collapsed per video, goes to the subscribers inside the video's audience and
  is skipped when the video has `notify_subscribers` off.

Activity: `video.published` — once per video, when first published and public
or shared with an audience. The audience is friends of the owner (the owner
alone for close-friends and circle videos), also for public videos, since a
channel does not reveal its owner to everyone. With `on_map` it carries where
the owner was when they published it, never where it was filmed; a video
published at a set time carries nothing. The recording of a live is where the
live was ([`Where`](geo.md#where-things-happened)); one published before that
rule keeps what it had.

Search: `channel` (owner not suspended), `video` (published, public, owner
neither suspended nor locked), `playlist` (custom, public, owner neither
suspended nor locked). A playlist's document says nothing of the videos in it,
which are anyone's: its picture and their number are asked for the searcher when a
hit is shown (`PlaylistSubjects::pictures_now`, `numbers_now`).

## Subtitles in the playlist

`Video.captioned_hls_url` is `playback.hls_url` with the subtitle tracks listed (`#EXT-X-MEDIA:TYPE=SUBTITLES`), for
players that show only what a playlist names. It is empty for a video without subtitles
(`crates/video/src/captioned.rs`).

- **Nothing of it is stored.** The API answers each request from the upload's own master playlist, which is the media
  domain's and changes while the upload is processed, and the tracks as they are then. So an added, edited or removed
  track is there from the next request on, the video is not encoded again, and there is nothing to make for videos
  that had subtitles before.
- **The address is worth what the address of the streams is.** It is signed over the video and `hls_url`: whoever is
  given the streams gets it, the video's ID alone opens nothing, and it ends when the streams are withdrawn or get
  another address. A replaced file answers for the ten minutes it is kept.
- **A track** is a playlist of WebVTT pieces of a minute or more, cut where no cue is on screen, so that every cue is in
  one piece. A piece is named by its times and filled from the track as it is when it is asked for; of a removed track it is empty,
  because a player gives up the whole video when a piece is missing.
- **Caches**: everything here is `private, no-cache` and under `/api/`, which a CDN leaves alone
  ([media](media.md#caches-and-cdns)). Pictures and sound still come from `/media/`, cached as ever.

## Background work

- Job `video.announce` — one page of `video.published` notifications, which moves
  the cursor on the video (`announce_cursor`) and queues the next page in the same
  transaction; run again, or after an event that comes again, it tells nobody twice. That transaction holds the owner
  and reads the video again, locked: a page goes to whom the video reaches then, and none is told once it is off the lists
  or its owner suspended. Whoever cannot open the video yet, because its owner was unlocked or came back a moment ago
  and the pass has not reached it, is not told, nor later.
- Job `video.moved_subtitles` — deletes the subtitle files at the addresses a narrowed video had.
- Timer `video.publish` — publishes due scheduled videos. Timer `video.catch_up`,
  every 5 minutes — catches up videos and replacements whose `media.asset.*`
  event was missed, and deletes files replaced more than ten minutes ago.
- Timer `video.trending` — recomputes `trending_score` from the last week's views and
  likes with a half-life, and prunes old hourly stats.
- Timer `video.owner_locks`, hourly — finds accounts whose videos or playlists say something else of their lock, or whose
  channels or videos say something else of their suspension, than the account (a missed event, a pass that broke off)
  and applies it. One account's failure keeps no other from its turn; the job fails at its end.
- Timer `video.parties`, every 10 seconds — drops members without a heartbeat (hosting is handed over; not before
  the worker has been up for as long as somebody may be silent, so an update ends no party),
  ends parties past their lifetime, deletes ended parties after a day.

## Registrations

- Subjects: `SUBJECT_TYPE_CHANNEL`, `_VIDEO` (comments on and published =
  interactions enabled; `comment_count` is kept here, `like_count` changes are
  ignored since video likes go through `RateVideo`), `_PLAYLIST` (never for
  built-in lists) and `SUBJECT_TYPE_WATCH_PARTY` (UUID or join code; as
  `PreviewParty` shows it, for the card of a link: no comments, no reports; on maps for
  a token with `video:read`).
- Media holders: `video:video:<video_id>` (upload, a replacement on its way
  in and custom thumbnail), `video:retired:<video_id>` (the file replaced in
  the last ten minutes),
  `video:channel-icon:<channel_id>`, `video:channel-banner:<channel_id>`.
  Deleting a video detaches and deletes its upload unless something else (a
  clip, a short) holds it; takedowns delete regardless.
- Subtitle tracks are served from the media bucket under
  `subtitles/<video_id>/…`, revalidated so a removed track stops at once
  ([media](media.md#caches-and-cdns)). They are not of an asset, so a CDN that caches for longer purges them by that
  prefix.
- HTTP route `/video/captioned/…` below the API's root: [subtitles in the playlist](#subtitles-in-the-playlist).
- Analytics events (owner = the channel's owner, read by
  `StudioAnalyticsService`): `video.play`, `video.watch`, `video.view`,
  `video.like`, `video.dislike`, `channel.subscribe`, `channel.unsubscribe`.
- Topic guards `party` and `video`; exporter `video` (channels, videos with subtitles,
  playlists, subscriptions, ratings, history, "not interested" marks).

## Settings

`TOKULY_VIDEO_*`: per-account limits (channels, playlists, playlist items),
view counting, trending, announce batch size, party limits and the analytics
minimum audience. Defaults are in `tokuly.example.toml`; limits on text
lengths and tag counts are in `tokuly_video::validate`, rate limits in the
handlers.
