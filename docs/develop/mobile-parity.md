# Mobile parity with the web

The phone app is the web app made native ([`product.md`](../product.md#rules)). This is the one status table:
for each web route, the app's screen and how far it is. Screens that stay web-only by decision are listed in
[`product.md`](../product.md#web-only); a feature that opens as a web screen is `missing` until it is native
([`mobile.md`](mobile.md#web-screens)). Areas without a table have not been compared yet.

| status | meaning |
|---|---|
| `same` | the same features and finish |
| `partial` | native, with gaps or worse than the web |
| `missing` | only on the web, or in its web screen |
| `web only` | stays on the web by decision |
| `unchecked` | the app has a screen, not yet compared with the web line by line |

## First run and the map

| web route | app screen | status |
|---|---|---|
| `/signup` | `(auth)/sign-up`: the same rules, errors at their fields, the terms open in the in-app browser, the birthday on the platform's wheels | same |
| the create button and its sheet, on the map and every primary item | the button beside the tab bar's pill, the same sheet (`features/create`); a screen pushed over the tabs has no bar and so no button | same |
| `/map` | `(tabs)/map`; the live position does not reach friends while realtime is up (#2139). One's own pin opens one's own sheet, which leads to ghost mode, trips (drawn on the map, a chip for those that concern the viewer), arrival alerts and links, as the web's (`@tokuly/core/map`); もっと has them too. SOS is the web's (`@tokuly/core/map`): sent and ended from …, a friend's in the line under the title and on their pin, opened by its push (`/map?sos=<id>`). The address opens a friend, the friends in a group, a gathering, a post, a place or a point as on the web, and a place (own and saved ones are on the map) or a long press opens the web's sheet of it, with what happened there; friends in one spot stand together as on the web, and their sheet has the way there, a plan with all of them and the reactions to everyone; a plan's or an event's flag opens its card, where it is answered. What friends do (`@tokuly/core/happenings`) is the web's layer: rings, bubbles, the card of a post with its actions, stacks, the line of a call, what pops, the calm switch; a check-in plays the friend's reel, plans and events with their countdown, gifts and bumps that fly, the replay of a day, meeting halfway, echoes, turf; drops are left from +, a point or a place, and opened, reported and deleted in the web's sheets (`@tokuly/core/drops`); no tray of reels, the list of everything only with a screen reader | partial |
| a friend's card on the map | the friend card with every action of the web's: how far away they are and how long it takes, message, call, their reel, the way there, an arrival alert, plan, hangout, profile, share and report, the reactions, bump, buzz and knock; for a friend with an SOS running first what they wrote, message and the way there | same |
| ghost mode | the ghost sheet: everyone, a timer, a row per friend | same |

## Settings, me, activity, history

| web route | app screen | status |
|---|---|---|
| `/settings` (home: the eight groups) | `settings/index`, and `settings/group/[id]` for a group's pages (school's settings and the connected apps open as web screens) | partial |
| `/settings/profile` | `settings/profile` (the ひとこと too) | same |
| `/settings/profile-book` | `settings/profile-book` (a screen of its own, opened from `settings/profile`) | same |
| `/settings/birthdate` | `settings/birthdate` (opened from `settings/profile`; also from the notice of an account that is too young) | same |
| `/settings/accounts` | `accounts` | same |
| `/settings/account` | `settings/account` | same |
| `/settings/security` | `settings/security` (a passkey is made in the app where the server names it, `TOKULY_ANDROID_CERT_SHA256` and `TOKULY_IOS_APP_ID`; else the browser opens for it), `settings/totp` | same |
| `/settings/security/log` | `settings/security-log` | same |
| `/settings/security/device` | `settings/device-login` | same |
| `/settings/privacy` | `settings/privacy` | same |
| `/settings/privacy/blocked` | `settings/blocked` | same |
| `/settings/appearance` | `settings/appearance`: theme, accent, map style, distance unit, vibration, autoplay, ドパガキ度 | same |
| `/settings/appearance/theme` | `settings/theme` | same |
| `/settings/connections` | `settings/connections` | same |
| `/settings/connections/callback/$provider` | `settings/connection-callback` | same |
| `/settings/data` | `settings/data` | same |
| `/settings/chat-ai` | `settings/chat-ai` | same |
| `/settings/chat-ai/memory` | `settings/chat-ai-memory` | same |
| `/settings/comments` | `settings/comments`; a comment opens what it is on, not the thread at that comment (no thread of the app goes to one yet) | partial |
| `/settings/deck` | — | web only |
| `/developers/authorized` (連携アプリ) | `settings/connected-apps` | same |
| `/settings/federation` | `settings/federation` | same |
| `/settings/move` | `settings/move` | same |
| `/settings/follows` | `settings/follows` | same |
| `/settings/import` | `settings/import` | same |
| `/settings/licenses` | `licenses` | same |
| `/settings/notes` | `settings/notes` | same |
| `/settings/reactions` | `settings/reactions` | same |
| `/notifications/settings` | `settings/notifications` | same |
| `/quest/settings` | `quest/settings` | same |
| `/me` | the profile tab with the hub under it (the same sections and entries) | same |
| `/activity` | `activity` (じぶん, ともだち, 通報履歴; delete, clear, the kinds others see), from the notes menu | same |
| `/history` (calendar, visits, nights, stats) | `history` | partial |
| `/history/$date` | `history/[date]` | partial |

## Chat, friends, notifications

| web route | app screen | status |
|---|---|---|
| `/chat` (talk, requests, archive; pin and archive by swipe) | `(tabs)/chats` (search over talks, friends and all messages, a hit opening its talk there; the ひま！ row, a request answered from its row); a group without a picture shows its first letter, not its members' faces | same |
| `/chat/$conversationId` (messages, photos, stamps, replies, calls, secret talks with the devices that read them, a summary of what one missed in a group) | `chat/[id]`; the call screen also chooses where the sound comes out: loudspeaker, earpiece, headphones; a secret talk has a safety number to compare between two phones | partial |
| a conversation's info panel (search, pins, media; pin, mute, archive, disappearing messages; the instructions for Tokuly Bot; a group's name, icon and members; an anonymous group's settings, silencing a member, one's own persona; hide, leave) | `chat/[id]/info`, from the header, with `chat/[id]/search`, `chat/[id]/pins` and `chat/[id]/media`; the header's menu and a row's long press share the web's entries | same |
| the composer's add-media sheet | the shared add-media sheet (撮る, ライブラリから選ぶ with photos and videos, up to ten, ファイル, 位置情報) and ミニアプリ; pasting or dropping a picture is the web's alone (the phone's text field hands none over) | same |
| a message's sheet (reply, react, copy, pin, edit, delete, 転送, 通報する, 既読メンバー, リアクションした人, 翻訳する) | the message sheet, with the translation under the bubble | same |
| the composer (voice messages, @mention picker in groups, emoji suggestions after `:`, what is left of the text and of a message request, drafts kept per conversation, POV request, AI reply suggestions and rewriting) | the composer of `chat/[id]`: an `@` lists a group's members and everyone, and what was typed and not sent is back when the conversation opens again (kept on the device per account); POVをリクエスト in the add sheet and the header's menu, with the request card, the banner, the camera answer and saving; a voice message by a tap or by holding the microphone in the send button's place; AI reply suggestions while the field is empty and rewriting once something is typed, in the add sheet | same |
| the group's invite links, requests to join and removed people (dialogs of the info panel) | `chat/[id]/invites`, `chat/[id]/invites/[invite]`, `chat/[id]/requests`, `chat/[id]/removed` | same |
| `/join/group/$code` | `chat/join/[code]`, also from the QR scanner; signed out, the link waits for the sign-in | same |
| new chat, new group, new anonymous group, new secret group | `new-chat` (a tap on a person opens the chat), `new-group` (picture, name, members), `new-anonymous-group`, `new-secret-group` (name, members) | same |
| `/chat/calls` | `chat/calls` (すべて, 不在着信, the empty state) | partial |
| `/friends` (friends, requests, さがす, 招待) | `friends`, and `add-friend` for the two tabs that add someone (by name or handle, QR code, invite link, suggestions), with the phone's contacts beside them; no nearby discovery | partial |
| `/friends/follow-requests` | `friends/follow-requests`, and under the friends screen's requests tab (承認, 削除, キャンセル; the settings stay on the web) | same |
| `/u/$handle` | `u/[handle]` (the counts open their lists; フォローされているよ and the known followers, as on the web; the tabs ノート, 返信, メディア, ショート, いいね and lists are whole lists read on as the page scrolls; and ログ) | same |
| `/u/$handle/followers`, `/following`, `/mutuals`, `/known-followers` | `u/[handle]/follows` (the four lists in one swipeable rail) | same |
| `/notifications` (all, unread; read and delete by swipe) | `notifications`, behind the bell | partial |
| `/notifications/settings` | `settings/notifications` | same |
| `/search` | `search` (the same sections while typing: 機能と設定, ひと, 場所, コミュニティ, 投稿など; a tab per kind found; no order, no タグだけ, no filter by person) | partial |
| `/circles`, `/circles/$circleId` (lists and close friends: make, rename, emoji, colour, order, members, delete) | `circles/index`, `circles/[id]`, from the friends screen's リスト・親しいともだち pill | same |

## Notes

| web route | app screen | status |
|---|---|---|
| `/notes` (friends with their stories, following, everyone, mentions) | `(tabs)/notes`, with the trending hashtags and notes above みんな as on the web's phone layout | same |
| `/notes/$noteId` | `notes/[id]` | partial |
| note menu | note actions sheet: every entry of the web's menu, each a sheet of the app (the link, who liked and renoted it, its history, muting, clips, edit, redraft, pin, who sees it, its numbers, delete, report) | same |
| a note's reactions (the full picker, custom emoji, My deck) | the reaction row (the deck in one tap) and the whole picker (`features/emoji/quick-reactions.tsx`, `picker.tsx`), the reaction chips under a note and who reacted; not yet the web's bursts on a tap and pop-ups of others' reactions | partial |
| what Tokuly Bot answers to a note, on its card (`Note.botAnswer`) | the same card at one height, the same words, the reasons and "ask again" to the asker alone | same |
| compose | `notes/compose`: photos or one video with their descriptions and sensitivity, poll, stamp, tag and @mention and emoji suggestions, scheduled posting, drafts on the server and what was left unsent on the device; a place tag where the phone is or a place picked from the directory, under the web's rule for under 18 (#1765); that Tokuly Bot will not answer the writer, said to them alone | partial |
| `/notes/drafts` | `notes/drafts` | partial |
| `/notes/lists` | `notes/lists/index` | same |
| `/notes/lists/$listId` | `notes/lists/[id]` | same |
| profile: add to list, public lists | `notes/lists/profile-lists` | same |
| `/notes/antennas`, `/notes/antennas/$antennaId` | `notes/antennas/index`, `notes/antenna/[id]`; made, changed and deleted with the web's form | same |
| `/notes/channels` | `notes/channels/index` | same |
| `/notes/channels/$channelId` | `notes/channels/[id]` | partial |
| `/notes/clips` | `notes/clips/index` | partial |
| `/notes/clips/$clipId` | `notes/clips/[id]` | partial |
| `/notes/tags/$tag`, `/tag/$tag` | `notes/tag/[tag]` | partial |
| `/settings/notes` (mutes) | `settings/notes`, from the timeline's menu too | same |
| `/settings/reactions` | `settings/reactions` | same |
| `/bookmarks` | `bookmarks` (保存: collections with make, rename, delete and filing; リアクション: take back), from the notes menu | same |
| `/decisions`, `/decisions/$decisionId` (and a suspended account's sign-in, `/login`) | `decisions/index`, `decisions/[decisionId]`; the sign-in screen shows the same in place of its form | same |
| `/announcements`, `/announcements/$announcementId` | `announcements/index` (categories, pinned first, paging), `announcements/[announcementId]` (the Markdown body), from the news header | same |
| `/fediverse/$address` | `fediverse/[address]` | same |
| the federation settings | `settings/federation` | same |
| `/recap` | `recap/index` (the period in `p`; the cards, the calendar, share as text or as a picture; the count-up follows the ドパガキ度) | same |

## Videos, studio, playlists, watch parties

| web route | app screen | status |
|---|---|---|
| `/watch` | `watch/index` | unchecked |
| `/watch/$videoId` | `watch/[videoId]` (subtitles: shown and chosen in the platform's player, in fullscreen and picture-in-picture too, starting on the remembered or default track; the web's `c` key is not in the app) | unchecked |
| `/watch/channels` | `watch/channels` | unchecked |
| `/watch/history` | `watch/history` | unchecked |
| `/watch/playlists` | `watch/library` | unchecked |
| `/c/$handle` | `c/[handle]` (videos, shorts, live with the channel's clips, playlists, about) | unchecked |
| `/playlist/$playlistId` | `playlist/[id]` (with the comments of a shared custom playlist) | unchecked |
| `/studio` | `studio/index` | partial |
| `/studio/upload` | `studio/upload` | same |
| `/studio/videos/$videoId` | `studio/videos/[videoId]` (status and publishing, details, chapters, thumbnail, replacing the file, subtitles; Backspace in the empty tags field removing the last tag is the web's keyboard shortcut, each chip has its ✕) | same |
| `/studio/videos/$videoId?tab=subtitles` | `studio/videos/[videoId]?tab=subtitles` | same |
| `/studio/videos/$videoId?tab=analytics` | `studio/videos/[videoId]?tab=analytics` | same |
| `/studio/analytics` | `studio/analytics` | same |
| `/studio/channels/new`, `/studio/channels/$channelId` | `studio/channels/new`, `studio/channels/[id]` | same |
| `/party/$partyId`, `/join/party/$code` | `party/[code]` (the preview and joining, the room in step with the host, chat with stamps and reports, members and their roles, inviting by link, QR code and to friends, changing the video, ending; started from a video's menu). Joining as a guest without an account stays on the web: the app has no signed-out screens | same |
| `/clip/$clipId` | `clip/[id]` (play, like, comments, share, save; rename and delete for its maker; the source at its moment) | same |

## Live, rooms, hangouts, news

| web route | app screen | status |
|---|---|---|
| `/live` | `live/index` | partial |
| `/live/$streamId` on air | `live/[id]`; the line under the picture opens the details, as on the web's phone layout (the text, tags, subscribe, top supporters, the clips cut from it); the streamer and moderators start a poll and open the viewer list from its menu | partial |
| `/live/$streamId` upcoming | `live/[id]` | same |
| `/live/$streamId` ended | `live/[id]` (the recording, the chat replay, and コメント on the recording; the details with its clips) | partial |
| `/live/gifts` | `live/gifts` | same |
| `/live/clips/new` (the clip editor) | `live/clips/new` | same |
| `/studio/live/$streamId`, with `new` before there is a stream | `studio/live/[id]`, `studio/live/new` (one screen from the camera's picture to the end of the stream, its title, audience and settings on it; going live from the phone or with the server and key for OBS, the monitor of what viewers get, the numbers, chat, viewers with timing out and banning, polls, the gifts of the stream, the raid) | same |
| `/studio/live`, `/studio/live/$streamId/analytics` | `studio/live/index`, `studio/live/[id]/analytics` | same |
| `/studio/live/moderation` | `studio/live/moderation` (`?channel=` opens one channel, also one the person only moderates; timing out or banning someone starts at their chat line or in the control room's viewers, as on the web) | same |
| `/studio/live/overlays` | `studio/live/overlays` (the preview is the web's own page, `/overlay/preview`, in a web view) | same |
| `/spaces` | `spaces/index`; no じぶんの tab and no language filter | partial |
| `/spaces/$spaceId` | `spaces/[id]` | partial |
| `/spaces/hangouts/$hangoutId`, `/hangouts/$hangoutId` | `spaces/hangouts/[id]` | partial |
| `/news`, `/news/$articleId`, `/news/interests`, `/news/sources` | `news/index`, `news/[id]`, `news/interests`, `news/sources` | same |

## Wallet, stamps and emoji

| web route | app screen | status |
|---|---|---|
| `/wallet` | `wallet/index` | same |
| `/wallet/buy` | `wallet/buy` | same |
| `/wallet/history` | `wallet/history` | same |
| `/wallet/limit` | `wallet/limit` | same |
| `/wallet/purchases` | `wallet/purchases/index` | same |
| `/wallet/purchases/$purchaseId` | `wallet/purchases/[purchaseId]` | same |
| `/wallet/earnings` | `wallet/earnings` | same |
| `/wallet/payouts/$payoutId` | `wallet/payouts/[payoutId]` | same |
| `/stamps`, `stamps/browse` | `stamps/index` | partial |
| `/stamps/$packId` | `stamps/[packId]` (with a published pack's comments) | partial |
| `/stamps/library` | `stamps/library`: the search, packs, the person's own stamps (made out of a picture, named, ordered, deleted), favourites, recently used, purchased and the log of what was sent; a stamp opens large with its favourite mark and pack | same |
| `/stamps/creator/$userId` | `stamps/creator/[id]` | same |
| `/stamps/studio`, `stamps/studio/$packId` | `stamps/studio/index`, `stamps/studio/[packId]`: the creator's figures, packs by state, a pack's listing and price, its way through review, its stamps (cut out of a picture, added from photos and files, edited, ordered, cover) and its numbers | same |
| `/emoji`, `emoji/$name` | `emoji/index`, `emoji/[name]` | partial |
| `/emoji/my-deck` | the マイデッキ tab of `emoji/index` (pinned emoji, remove, the suggested deck) | partial |
| `/emoji/new-emoji`, `emoji/submissions`, `emoji/submissions/$emojiId` | `emoji/new-emoji`, `emoji/submissions/index`, `emoji/submissions/[emojiId]` | same |

## Shorts, stories, recap

| web route | app screen | status |
|---|---|---|
| `/shorts` (the three feeds) | `(tabs)/shorts` | partial |
| `/shorts/$shortId` | `shorts/watch` | same |
| `/shorts/new` | `shorts/new`, with its cover (a frame or a picture of one's own); from a file, the camera or a clip one cut (`?clip=` too) | same |
| `/shorts/saved` | `shorts/saved` (保存, いいね) | same |
| `/shorts/studio` | `shorts/mine` | same |
| `/shorts/studio/$shortId` | `shorts/studio/[id]` | same |
| `/shorts/studio/analytics` | `shorts/studio/analytics` | same |
| `/shorts/tags` | `shorts/tags`, from the shorts menu (保存・いいね, 人気のタグ) | same |
| `/shorts/tags/$tag` | `shorts/tag/[tag]` | partial |
| `/sound/$soundId` | `shorts/sound/[id]` | partial |
| a creator's shorts (profile, channel tab) | the profile's ショート tab (the whole list, ぜんぶ見る to the channel) and the channel's ショート tab (新着, 人気; 投稿する for the owner) | same |
| `/stories/$storyId` | `stories/[storyId]` | same |
| the story viewer | `stories/of/[userId]`, `stories/[storyId]`, `stories/archive/[storyId]`, `stories/highlight/[highlightId]` (reactions from the deck and the whole picker, reply, viewers, share, show on the map, delete, report, highlights) | same |
| the story composer | `stories/new` | partial |
| `/stories/archive` | `stories/archive` (calendar, one day or all, のこす), from ログ's shortcuts | same |
| highlights (profile) | the profile's highlights row; `stories/highlights` (reorder, edit, delete), `stories/highlights/edit` (name, stories in order), ハイライトに追加 in the viewer | same |
| `/recap` | `recap/index` (the period in `p`; the cards, the calendar, share as text or as a picture; the count-up follows the ドパガキ度) | same |
| `/recap/$period` | `recap/index` with that period | same |

## Moments

| web route | app screen | status |
|---|---|---|
| `/moments` (today: the prompt, friends' moments, reactions and comments) | `moments/index`, `moments/friends` | unchecked |
| `/moments` settings dialog (the daily prompt, the place by default, the usual audience) | `moments/settings` | same |
| `/moments` selfie reaction library (a face for each of the five reactions: take, retake, delete) | `moments/library` (the camera or the photo library) | same |
| `/moments/camera` | the composer of `moments/index` | unchecked |
| `/moments/$momentId` | `moments/friends/[momentId]` | unchecked |
| `/moments/calendar` | `moments/calendar` | unchecked |
| `/moments/year` | `moments/recap` | unchecked |
| `/vlog` (friends' clips by the hour, a group chat's too, the caller's days with their calendar, a day or a group played through, a day saved as one video) | `vlog/index` | same |
| `/vlog/new` (film two seconds, a word, who sees it, the place) | `vlog/new` | same |
| `/vlog/$vlogId` | `vlog/[id]` (the clip, its place, reactions, and the actions of a post; its replies are a sheet, on the web they stand on the page) | same |

## Ask, school, plans, quests, communities

These areas have not been compared line by line; the rows are the pages known to be missing or thin.

| web route | app screen | status |
|---|---|---|
| `/ask/settings` | `ask/settings` | unchecked |
| `/school/timetable` | `school/timetable`, `school/term`, `school/subjects`, `school/days-off` (the web's dialogs of the timetable are the last three and sheets: who sees it, a class, a new subject) | same |
| `/school/friends`, `/school/timetable/$userId` | `school/friends` (the timetables and the free periods), `school/friend` (with copying) | same |
| `/school/study` | `school/study` (the timer with a last note and who cheered, the goal, the friends who study and their rooms, the ranking, the totals, the calendar, the log) | same |
| `/school/settings` | `school/settings` (from the settings, and from the goal and the pomodoro on `school/study`) | same |
| `/school/assignments` | `school/assignments`, `school/new-assignment`, `school/edit-assignment` | same |
| `/school/exams`, `/school/exams/$examId` | `school/exams`, `school/exam`, `school/exam-form`, `school/exam-subject`, `school/exam-result` | same |
| `/school/rooms`, `/school/rooms/$roomId` | `school/rooms`, `school/new-room`, `school/room` (share, invite, settings, close, report) | same |
| `/plans/$planId` (the plan's menu) | `plans/[id]` (edit, add to the calendar: the web's `.ics` file through the share sheet, report, leave, cancel) | same |
| `/plans/free` | `plans/free` | same |
| `/places` (reactions and comments on a place, friends who are there now, its map leading to the live one) | `places/[id]` | same |
| `/spaces`, `/spaces/hangouts/$hangoutId` | see Live, rooms, hangouts; the gaps are in #1759 | partial |
| `/quest/settings` | `quest/settings` | same |
| `/quest/showcase` | `quest/showcase` | same |
| `/quest/xp` | `quest/xp` | same |
| `/quest/u/$handle` | `quest/u/[handle]`, from the rankings and the profile | same |
| `/g/$handle` (what can be done in it: a thread, an event, a plan, inviting, sharing, reporting) | `g/[handle]`, the same tiles; a thread, an event and the invites open as their own screens | same |
| `/plans/new?group=`, `/plans/new?community=` | `plans/new` with the same query, from the group's header and info page and from the community | same |
| `/communities/new` | `new-community` (the fields of the settings page, as on the web) | same |
| `/g/$handle/manage`, `/g/$handle/manage/$section` | `g/[handle]/manage`, `g/[handle]/manage/[section]` (requests, posts in review, invites, channels, settings, safety, bans, log) | same |
| `/g/$handle?tab=members`, `/g/$handle/t/$threadId` (the members' and staff's menus) | `g/[handle]/members`, `g/[handle]/t/[id]` (roles, handing over, timeouts, removing and bans on a member; edit, pin, lock, announce, closing the poll, history, looking up an anonymous author, share, report and delete on a thread; edit, history, looking up, report and delete on a reply). Reactions on the thread and on each reply, and the replies' order; the counts of reactions do not move by themselves as the web's do | partial |
