# UI and interaction rules

What every screen of the web app and the phone app does the same way, so that a person who has learned one
screen knows the others. The look (tokens, `sticker`, `pressable`, `glass`) and the code conventions are in
[`apps/web/README.md`](../../apps/web/README.md) and [`apps/mobile/README.md`](../../apps/mobile/README.md);
what only one of the two can do is in [`client-calls.json`](../../tools/ci/client-calls.json).

A rule here is kept by a shared component, and by a lint rule or a test wherever one can check it. A screen
that needs something a shared component cannot do extends the component; it never writes its own version, since
two versions drift apart and the difference is what people notice.

## One word, one thing

A word of the product names one thing in the web, the app, `packages/i18n`, the search, notifications and these
docs; another thing has a word of its own. A new feature takes its word from this table or adds a row. The names in
the code (addresses, RPCs, enums, keys) are older and stay.

| Word | English | What it names |
|---|---|---|
| シェア先 | Circle | People one shows things to (`/circles`); 親しいともだち (Close friends) is the one everybody has |
| リスト | List | Accounts whose notes one reads (`/notes/lists`) |
| 再生リスト | Playlist | Videos in an order |
| チャンネル | Channel | Somebody's videos and streams (`/c/<handle>`) |
| トピック | Topic | A subject notes are posted into (`/notes/channels`) |
| 板 | Board | A part of a community's 掲示板 (Boards) |
| クリップ | Clip | A cut from a stream or a video |
| コレクション | Collection | What one saved, sorted |
| 親友 | Best friend | Friends the server ranks, and those one put a ★ on |
| カウントダウン | Countdown | A day one made to count down to |
| あと◯日 | Days to go | Everything counted down to: countdowns, exams, anniversaries |
| 持ち物・やること | Checklist | What a plan needs |
| デバイス | Device | What one is signed in on: a phone, a computer, a browser. Never 端末 |
| サークル | Club | A club at school, as a kind of community; nothing in Tokuly is called so |

- What merely stands on the screen one under the other is an 一覧, or is named by what is in it (視聴者, BANした人). In
  English the plain word "list" with a small letter may stay there, never for a circle or a playlist.
- 許可リスト and 既知のリスト are fixed terms of the staff pages, always as one compound.
- **The search still finds a thing by the word it had** (`packages/core/src/navigation`: リスト for シェア先,
  チャンネル for トピック).

## People and other named things

- **One component shows a person.** Name, picture, handle, verified mark and bot mark come from the app's
  identity components, never from `displayName` printed by a feature. A channel is shown by the same
  components.
- **The verified mark follows the name everywhere the name is shown**, as one icon with one label; so does the
  bot mark. Other meanings (an official stamp pack, a verified link on a profile) use a different mark.
- **What names something that has a page opens that page**: a person, a channel, a community, a place, a
  sound, a hashtag, a playlist. Both the name and the picture are targets.
- **Inside a row that is one control** (a conversation, a notification, a search hit, a choice in a picker) the
  row is the only target and it goes where the row says; the name and the picture are then not links of their
  own.
- Other named things go through `components/named-links.tsx` of each app, under the same names: `PlaceLink`,
  `CommunityLink`, `HashtagLink` (with the `scope` whose tag page it opens), `SoundLink`, `PlaylistLink`,
  `MiniAppLink` and `PlanLink`. A name with no page (a place nobody put on the map) is plain text, never a
  chip.
- A deleted account is plain text with the deleted look, never a link.
- A persona of an [anonymous group](../domains/chat.md#anonymous-groups) is an emoji on a colour and a name, never a link, and has no menu that
  leads to a person. The same components draw it.
- The components, under the same names in both apps: `UserFace` (the picture), `UserName` (the name with its
  custom emoji, then `VerifiedMark`, then `BotMark`), `UserHandle`, `UserRow` (face, name, handle, a detail
  and a note, then the row's controls; with `onClick` the whole row is one button, `checked` when it is a
  choice among several; the handle is the row's own, so a note never repeats it), `UserByline` (who wrote a post, at its head) and the hook `useNameOf` (plain text
  for sentences, labels and toasts, as `useHandleOf` is for a handle); the web adds `UserLink` for anything else that opens the page. Each
  takes `user`, `channel` or `author` (the channel it acted as, else the person) and `link={false}` inside a row that is
  one control. All of them draw the newest copy of the account that any answer brought
  ([client contract](../domains/realtime.md#client-contract), rule 5), so nobody is on screen under two names; a screen that reads
  something else of an account or a channel (a subscriber count, the avatar's colour) takes it from `useHeldAccount` or
  `useHeldChannel`, and only words said once, out of the answer that just came, take `nameAsGiven`. They are in `src/components/identity/` of each app; their labels are in the shared `common`
  namespace. `apps/mobile/lint/no-display-name.grit` fails an app feature that reads `displayName` or calls `identityOf`;
  on the web, `apps/web/lint/no-display-name.grit` does the same (labels, toasts and `t()` arguments take
  `useNameOf`; the profile form and the first run, which edit the name, are left out, and the bot form and
  accounts elsewhere say why in a `biome-ignore lint/plugin` comment); `lint/no-channel-name.grit` of both fails a
  channel's `name` read off a row; and `apps/web/lint/no-profile-link.grit` one that links to `/u/$handle` or
  `/c/$handle` itself. Admin screens keep their own cells but show `VerifiedMark`.
- **People are picked one way**, by `components/people-picker.tsx` of each app: a search by name or handle, who is
  picked as chips on one line (a tap lets them go), and rows with a tick. `PeoplePicker` stands in a page or a
  sheet of its own make, `PeoplePickerDialog` (the app: `PeoplePickerSheet`) is its sheet, and `PeopleField` a
  field with the chips and the button that opens the sheet. `from` says whose rows: `friends` (as given),
  `everybody` (friends first, others as a name is typed) or a `PeopleSource` of `@tokuly/core/friends`.
  Several are ticked and then confirmed together; with `single` the tap is the choice. Who is in already
  (`taken`) stays in the list, ticked and named 追加ずみ, and never disappears from it; a tap past `limit` says how many
  may be picked. No row moves when somebody is picked. A place where people are also picked otherwise (the
  map's pins, to meet halfway) shows them as `PersonChip`. Only what is no choice of people by name has its own:
  the staff's search of accounts by mail or ID, the choice of a conversation to send to, and names completed
  while typing (`@`).
- **A row about a person is one row**, `UserRow` of `components/identity` of each app, wherever people are listed:
  friends, the members of a group, a community, a party or a study room, the people of a plan, the
  friends on the map, the picker. It takes the face, the name (`nickname` where the viewer gave one), the handle
  (`detail` after it) and a line of its own (`note`), and says by props what the list knows: `you` (あなた), `personRole` (a
  `RoleChip`, no chip for a plain member) and `badges` for what else holds of them there. **What can be done to the
  person is one menu**, `menu`: the ⋯ at the row's end, named {{name}}のメニュー, in the app also a long press; without
  an entry there is no ⋯. An action that is the only one of its list stands as its button instead (the row's
  children: adding, taking back an invitation, unblocking). Faces in a strip (a stage, who is here) are not rows.
- **The words for people in a room are the same in every kind of room** and are written once, in `common:people`: a
  room that lasts (a group, a community) has an オーナー, one that ends (a voice room, a watch party, a
  study room) a ホスト, and who helps them is 管理者 or モデレーター in the first, 共同ホスト in the second. Handing over is
  オーナーをゆずる or ホストをゆずる, taking somebody out 退出させる, going oneself 退出する. 抜ける is only for stepping out of a group's
  voice while staying its member. A feature adds what follows from it as the dialog's description, not a word of
  its own.
- **A group is the one lasting set of friends**, and a set of friends is never a second thing to make, to join or to
  leave. What a circle does together (its voice room たまり場, a watch party, a study room) starts from the group, with everybody
  in it asked, in one step; it has no members, roles, invites or mute of its own beside the group's. The one setting
  apart is whether one hears that somebody is in the voice room, since that is not a message.
  - **The group's page is where its rooms are** (`GroupRooms` of `features/chat` in either client): the voice room
    with who is inside, then the watch parties and study rooms that run from the group, each with the card it has in
    ルーム, then what is started from it. The way into the voice room stands at the foot of the page, where the voice bar takes its place. Every group has them; an anonymous and a secret group have none.
  - **Making a たまり場 is making a group**, with the one form of a group (`NewGroupFields`) and what a たまり場 is
    set to chosen beforehand (`newGroupDraft`). The three settings of its owner are switches there and on the group's
    page, from one list (`OWNERS_SWITCHES` of `@tokuly/core/chat/group-form`).
- **One button for every tie**: becoming friends, following (a person, a note channel, an account
  elsewhere), subscribing to a channel and joining a community are `RelationButton`
  (`components/relation-button.tsx`), with one set of states and words wherever it appears (a profile, a
  row, a card, a search hit): not yet (ともだちになる, フォロー, 登録, 参加; 承認する, フォローバック and
  参加を申請 when the other side moved first or joining is asked), 申請中 (tapped, it offers to withdraw),
  and a tie that holds (ともだち, フォロー中, 相互フォロー, 登録済み, 参加中), which opens the tie's own
  controls (メッセージ and ともだちから削除, notifications and mute, leaving). The feature owns what a tap
  does (`FriendButton` and `FollowButton` of `features/friends`, `SubscribeButton`, `useMembership`); the
  words are the shared `common` namespace's `relation`.
- Anything that can be tapped is at least 44 px in both directions and looks pressable; anything that cannot
  does not look like a button, a chip or a link.

## Profiles

- **One layout for every profile.** A person (`/u/<handle>`), a channel (`/c/<handle>`) and a community
  (`/g/<handle>`) keep their own pages and share `ProfileLayout`: the banner with the way back, the face,
  the name with its marks, the handle, facts and the bio, the numbers everyone may see, then the actions,
  what is going on now, the links, the owner's block, cards, and tabs with the page below them.
- **One main action**, full width on a phone: メッセージ for a friend, else ともだちになる; 登録 for a
  channel; 参加 for a community; プロフィールを編集 (チャンネルを編集) for the owner. At most two quieter
  actions beside it (フォロー for a person; the staff's ways in for a community), and **everything else in
  the more menu**: the features' entries (リストに追加), sharing, ともだちから削除, ブロック and 通報する,
  each danger asked with `ConfirmDialog`. A friend's actions are the model's (`offers` on the surface
  `profile`, under "Navigation"): its first is the main one, the next two are round icon buttons between it and the
  more button, the rest leads the more menu. On a phone フォロー has the row under them, as wide as the page.
- **What is the owner's business stays theirs**: views of a profile, invites, bumps and how much of the map
  they explored are shown only on their own profile, in the one block that says so (`ProfileOwnerOnly`).
- **Pages of other areas about the person** (質問箱, クエスト, クリップ, あしあと, a creator's stamps) are
  linked from one row, `ProfileLinks`; on じぶん the hub below holds them instead.
- **What the person chose to show, or made, is a card** above the tabs that leads to all of it: 参加中のコミュニティ
  (a row of them, with ぜんぶ見る) and 作った絵文字 (how many, and the newest). A person with none has no card.
- **What the person wrote lives in tabs**, one rail from the shared `Tabs`: ノート, 返信, メディア, ショート,
  いいね, Q&A, リスト and ログ; the open tab is in the address (`?tab=`), and each tab says so when it is
  empty. A channel's tabs (ホーム and the areas') are the same rail.
- **One way in to editing**: プロフィールを編集 opens `/settings/profile`, and プロフ帳 is a part of that page,
  not a page of its own. A channel's and a community's editors keep their own place.
- Signing out is in the settings, not on the own profile. Both apps ask first, with the same choices (`SIGN_OUT` of
  `packages/core/src/settings`): this account here, or everywhere.

On the web these are `#/components/profile` (`ProfileLayout`, `ProfileCounts` and `ProfileCount`,
`ProfileMoreButton`, `ProfileOwnerOnly`, `ProfileLinks` and `ProfileLink`, `ProfileActionLink`, `ProfileTab`
and `ProfileTabs`); a feature adds to a person's profile through `#/seams/profile` (`stat`, `own`, `link`,
`menu`, `tab` and the rest), never a button beside the main action, and a channel tab (`ChannelTab`) is a
`ProfileTab` too. The app has the same components under the same names in its
`#/components/profile` (`ProfileHeader` is the top of `ProfileLayout`, for a screen that scrolls a list: a
channel's videos, a community's board), the same `RelationButton` in `#/components/relation-button`, and
the same seam slots (`stat`, `own`, `link`, `card`, `menu` as entries of the more sheet, `tab`);
じぶん is the own profile with the hub in place of the links and the tabs. `e2e/profile.spec.ts` walks the own profile, a stranger's, a friend's, a
channel and a community.

## Navigation

- **The primary items are the same in both apps**, in the same order, with the same names and icons. On a
  phone they are one icon-only pill at the bottom, in both apps (each icon carries its name for a screen
  reader); the app floats it over the map, and every other page ends above it.
- **ノート is the home of notes and of what friends posted today**, in both apps. It opens on ともだち; its tabs are ともだち, フォロー中,
  みんな and メンション, in that order, for everyone (`NOTES_TABS` of `@tokuly/core/notes`). Above
  ともだち stands one row of faces, the row of today: whoever posted a story, いまの瞬間 or a 2秒Vlog has one ring, whatever
  they posted, and a tap plays all of it in the order it was posted, then the next person's. The ring is coloured while
  something of it was not watched; a moment that is still locked is in it, blurred, and does not colour it. The viewer's
  own comes first. While the row is looked at everybody in it keeps their place, and who posts then stands at its end
  (`inPlace`); it is in its order again once the player or another page was over it. A new kind of post that is for today joins this row (`dayReels` of `@tokuly/core/stories`) and gets no row
  of its own; the row over the map is the same one, smaller, in both apps. A story answered in words becomes a message in their
  chat; a moment and a vlog lead to their page, where their reactions and comments are. いまの瞬間 and 2秒Vlog are pages of
  ノート, for taking them and for looking back. What friends did besides posting is ログ's ともだち tab and the map, not a
  tab of the notes. A note one has just posted is on top of every tab that holds one's own (ともだち, フォロー中, and
  みんな when it is public), and the list goes there to show it.
- **An area that belongs to a primary item is a sub-page of it**, reached through that item's section switcher
  (as みる switches between 動画, ショート and ライブ) or its header, and is not an entry of the hub.
- **The bar says the same in both apps.** The lit item is the one the page belongs to, however it was opened
  (`primaryOf` of `@tokuly/core/navigation`; what no item has is じぶん's). A page with a section switcher is titled
  with its section, so the title stands still while the switcher says which page is open; any other page has its
  own name. みる opens on the first of its pages, 動画. じぶん counts the notifications, which have no item of their
  own on a phone, and not the counters behind the hub's entries: what waits there is a notification too.
- **The hub holds at most twelve entries**, grouped in titled sections. A new area joins an existing entry as a
  sub-page unless it replaces one. The same hub (sections, order, names, icons, badges) is shown by both apps,
  as tiles two abreast on a phone.
- **A setting is in the same place whichever client one holds.** The settings open on groups of related pages, at
  most eight, and nothing else but signing out; each group is a page of rows, and a group with one row opens that
  row's page. Which groups there are, what is in each, the order and every name are `SETTINGS_GROUPS` and
  `SETTINGS_PAGES` of `@tokuly/core/navigation`, and a client adds, moves and renames none. A new setting is a
  page there, or a part of a page, in both clients by the same change; one that only a browser or only the app can
  have by its nature says so (`only`), and tests hold each client to all the others. In the app a setting is a
  screen of the app, never the web's page; the web-only pages of [`product.md`](../product.md#web-only) carry
  the mark of what leaves the app. What waits for its reader in a page is said on its row and on its group.
- **Being together right now is one list, one card and one form**, whatever the kind of place (a room, a hangout, a
  study room, a watch party, a group's call). ルーム lists what is open with somebody the person knows inside, and what
  they started or were asked into, one card for every kind (what it is, who is in it, one button to join), with the kinds as chips; the conversations have the
  same kinds as chips over them where somebody is inside, and a chip leads to its cards. "はじめる" opens one form that asks what to do first
  (話す, たまる, 勉強する, 見る) and then what that kind needs; every entry that starts one kind opens it with that kind
  chosen (`startTogether` of `features/create`). A group's call is started in the group, with one press. A new kind
  joins both lists (`TogetherSource` on the server, `TOGETHER_KINDS` and `START_IDS` of `@tokuly/core/spaces/kinds`)
  and gets no strip, card or start dialog of its own. The timer, the stage and the player stay inside each room, and
  each kind keeps its page for finding new ones.
- **Every destination has one way in.** An entry is not repeated in the hub, the settings and a header. This is
  about destinations, not about what a person does with a thing (below).
- **What has a name is found by it.** The search finds every area, sub-page and setting by its name and by the
  words people use for it (「見えなくする」 for ゴーストモード), beside people, places, communities and posts; it
  is one tap from the map and from じぶん. It reads the lists that draw the navigation and the settings, so a
  new entry brings its `keywords` in every language the apps offer, and what a viewer does not have is not found.
- Every page below a primary item has a way back in the same place, and so have さがす, お知らせ and デッキ on a phone,
  whose bar has no item for them (the rail of a wide screen has); loading, empty and error states keep the
  page's header.
- **One bar on every page**: the way back, the title and the page's controls have one height, one size and one
  place, whatever the page is (a list, a conversation, a room, a studio, a staff page). A page without a bar (a
  profile under its banner, a player) has the way back at the same spot, laid over it. They stay
  where they are from page to page.
- **The primary items stay on screen** on every page a person scrolls or reads, and stay still while pages
  come and go; the keyboard covers them. Only a screen that needs the bottom edge for itself takes their place on
  a phone: a conversation (its composer; beside its list too), a call, a voice room, a group's page (the way into its
  voice room, and the bar once inside), a live stream and its control room, a watch party, a camera (ログ's, the day's
  vlog, scanning a friend's code or a safety number), a short opened from elsewhere, a mini app, a viewer (a story, a photo, a video full screen), and a form that opens over the page (a modal in the
  app). The shorts feed is a page of みる and keeps them. In the app a screen that covers them says so in its
  `ScreenEntry` (`covers`, or a modal presentation), and a test holds the list.
- **One create button.** It belongs to the frame, not to a page: beside the primary items on a phone, on top of
  the rail on a wide screen, in the same spot on the map and everywhere else, whatever is scrolled. So it covers no
  row and no SOS, and where the primary items make room for a screen, it does too. It opens one sheet with
  everything one can make (the subject `me` of `@tokuly/core/actions`), started with what the page is about: the
  spot the map looks at, the friend, the group, the community, the hashtag or the channel. A page says so with
  `useCreateSubject` (`features/create`). The notes and the plans draw no button of their own beside it; an empty
  list still invites to make its first thing (`Nothing`, below).
- **A page's own "new" button is in its header**: `NewButton` (on the web a `NewLink` when the form is a page),
  one look and one place in both apps, on every page that has one. A page whose tabs list different things shows
  the open tab's. It is nowhere else on the page, but a section about a second thing (the assignments beside the
  exams) keeps a quiet button in its heading, and an empty list its invitation.
  Where the title and the button have no room side by side, the title is written smaller first; then the button's
  words go and its icon stays, with the words for a screen reader. A word of the title is never broken for a button. The
  header sees to that by itself, no page does (`components/header-room.ts` of the app, `PageHeader` of the web);
  another small button with an icon in a bar gives its words too: with `givesWords` on the web, in `HeaderControls`
  in the app.
- **A watch party's bar is the same for everyone in it**, so nothing in it moves when the host changes: 招待 with its
  word, and the menu. 動画を変える, for whoever drives, is an entry of that menu on a phone; a wide bar has room for
  it, kept unseen for the others.
- **What the owner of a page's thing does to it** (edit, delete) is behind one ⋯ in the page's header, as on a place, a
  list, an exam or a playlist; where the page holds more than that thing (a collection among those saved), beside its name.
- **Three rails, three looks, each for one thing**, the same in both apps, so that nobody presses a filter to go
  to another page:
  - the **section switcher** goes to another page of the section: names alone on the header's lower edge, the open
    one inked with a bar of the brand's colour under it (`SectionSwitcher`);
  - **tabs** show another view of this page: one tray, the open view raised on it (`Tabs`). Where
    each has a mark of its own (the inbox's categories), it stands before the word (`icon`);
  - **chips** sort or filter a list, or choose its period: outlined one by one, a chosen one in the brand's colour and
    no other (`ChoiceChips` for one of a few, `FilterChip` for those that may be on together).

  Switcher and tabs scroll sideways where they do not fit, and fade at the edge where more follow. So do the chips over
  a list, which stay in one row: the list begins at the same height in every language. In a form, where every
  choice has to be in view, they go on more rows (`wrap`).

  They stand in that order. A page has one switcher and one row of tabs at most: what is chosen below its tabs is
  chips. A view holds something else than its neighbour (or, in the app, swipes); the same list in another order,
  narrowed or over another time is a chip. Two choices for one list are a field over the chips (`SelectField`), not two
  rows of chips: the saved things' collection over their kind.
- **One search field** (`SearchField` in both apps): 48 px high, the glass at its start, and at its end a button that
  clears it while something is typed. A field that offers accounts or phrases as one types stands in the same box
  (`SearchFrame` on the web). It is above the chips and the list it searches. A sheet or a dialog with a
  search opens with an empty one every time (in the app the kit's `Sheet` sees to it).
- **One calendar of what is coming** (`/plans/calendar`): whether a day is free is answered there and nowhere else.
  Whatever a person has with a date stands in it on every day it lasts: plans (a community's that they come to, too), exams, assignments,
  booked rooms, planned streams, deadlines of polls, countdowns, milestones, birthdays. Each kind has one colour, the same as
  its dot under the day, its mark in the row and its chip; the chips narrow the calendar to the kinds that are pressed,
  and none pressed shows them all. A row opens the thing itself. The list a thing has in its own section stays. A new
  kind of thing with a date joins the calendar in the same change
  ([`plans.md`](../domains/plans.md#for-other-domains)).
- **One あと◯日**: what a person counts the days to is one list (`/plans?tab=moments`) and one card of a profile,
  `DayLines` in both apps over `dayLines` and `profileDayLines` of `@tokuly/core/plans`: countdowns, exams and
  anniversaries, the nearest first, a line each, which opens the thing itself. Each is made and changed where it always
  was. A new kind of day that is counted to joins them in the same change, and draws no card of its own.
- **One month grid** (`MonthGrid` in both apps): the month's name between its two arrows, the weekdays from Sunday, and
  always six weeks, so that nothing under it moves from month to month. A screen says what a day holds (a picture, a
  count, a dot) and what pressing it does; the grid draws the rest: today outlined in the brand's colour, a chosen day in
  ink, the neighbouring months' days fainter.
- **A day of one's own past is one page** (ふりかえり, `/lookback/<date>` in both apps): what was done on it, one part to
  a kind, each entry opening the thing itself, with what can be done to it there. A new kind of record adds a part to
  this page, drawn by its own domain; it makes no calendar and no day page of its own, and whatever leads to a past day
  leads here.
- **One's own past is one month grid** (`/lookback` in both apps, `@tokuly/core/lookback`): each day marks the kinds it
  holds and opens to all of them; the chips leave one kind (`?kind=`), with the list and the actions that kind has. A new
  kind is an entry of `LOOKBACK_KINDS` and a read of `pastQueries`. The addresses the kinds had before lead there with
  their kind chosen, and what is done to all of one's past (deleting the history, clearing the log, who sees it) is in
  the page's menu.
- **One recap of a month or a year** (まとめ, `/recap?p=2026-10&chapter=…` in both apps, `@tokuly/core/lookback`): its
  chapters are tabs (the highlights, going about, moments) and the period above them stays from one to the next. What
  sums up a stretch of one's own past is a chapter here, not a page of its own. A chapter leads to the days it is made
  of, and a day to the recap of its month.
- **One page of numbers for a channel** (アナリティクス, `/studio/analytics?kind=…&span=…` in both apps, `parseNumbers`
  of `@tokuly/core/video/numbers`): its videos, its shorts and its streams are tabs, and the channel and the span
  above them stay from one to the next. One short's numbers are the same page (`?short=`); one video's are in its
  editor and one stream's in its report, reached from the list of what was watched most. The page each kind is made on
  leads here with its kind chosen. A new kind a channel makes gets a tab here, not a page of its own.
- **A span is chosen one way** wherever numbers are shown over time (`SpanPicker` in both apps, `SPANS` of
  `@tokuly/core/span`): 7日間, 30日間, 90日間, 12か月 and ぜんぶ, in that order and in these words (`common:span`), as one
  line of chips that opens on 30日間. A page offers those its server gives, and none where the server counts without a
  span. A period of the calendar (a recap's month and year, `before`) stands before them on the same line. No screen
  words a span itself.
- **People are ranked in one list** (`RankingList` in both apps, `@tokuly/core/ranking`): the place, `UserRow`, the
  number and its unit. The first ten places are shown and one's own with them wherever it is; the rest at a press.
  Which period and among whom is chosen above it with `RankingPicker`, the days counted are said in the card's head,
  and while another period is read the people stay without their numbers. A domain hands over who, what they have and
  what a press opens; it draws no row and words no period.
- **Days in a row are one card** (`StreakCard` in both apps, `@tokuly/core/streak`), with a friend or by oneself: how
  many, what keeps it or that today's part is done, when it ends (`useStreakEnds`), the best, and what can be done.
  The last four hours look the same everywhere. A place with no room for the card says only the days
  (`common:streak.days`). Its flame burns from the first day on and is grey at 0, wherever it is drawn (`flameStyle`).
- A page never moves sideways: what is wider than the page is cut, and a rail that scrolls (tabs, a section's
  sub-pages) brings its open item into view by itself, without moving the page.
- No page is wider than a phone of 320 px: nothing is cut at the right but text that ends in "…". A grid with columns
  for wide windows only says `grid-cols-1` as well, since without it the column is as wide as its widest content; a row of
  buttons wraps; a table that needs more room scrolls in a box of its own. The gallery's phone run fails on what is
  cut ([testing.md](testing.md#screenshot-gallery)).
- **In a row the name gives way, never a button.** A row stays one row in every language: its name ends in "…", and is
  read whole where the row leads (and under the pointer); the words of a button, a chip and a state beside it are whole.
  What has no room in one row at 360 px is less, not a second row: one button stands there, and the rest is behind the
  row's ⋯ (a held post's history is there); a mark says it in place of a word where one is
  known (the mask of what is anonymous). Where both buttons of a person's row have to be seen (one's own followers), they
  have a line of their own under the name on a phone (`under` of the app's `UserRow`).
  What is not a name (what kind of movement a line of the wallet is, when a plan begins) is not cut: it takes a second
  line, since nowhere else says it.
  A word longer than its line goes on in the next one: the web's `body` says so for every text, and none adds `break-words`
  for it.
  A button as wide as its place (`block`) has nothing beside it that could give way: long words take a second line in it, in
  both apps, and no page asks for it. Its icon stands before the first word, not at the button's edge.
- The lists are data in `@tokuly/core/navigation` (primary items, hub entries and sections, sub-pages, header
  menus, settings groups), so both apps draw the same; the web draws a section with `SectionSwitcher` (through
  `<Page section>`), the bell with `NotificationsBell`. Signing out is in the settings only.

**A destination has one home; an action is offered everywhere its subject is shown, with the subject filled
in.** Messaging a friend, making a plan with them or finding the way to them starts from their pin, their
profile and their conversation alike, and never asks again who is meant.

- **What is offered is data in `@tokuly/core/actions`**: each kind of thing (a friend, a place, a point of the
  map, a post, a plan, a community …) with its actions in one order, and one name and one icon per action. A
  screen asks `offers(kind, subject, said, { surface, client })` and draws the slots it gets; it adds, drops and
  reorders none. How many stand in front, and which the surface has a control of its own for, is `SURFACES`
  there; the rest is behind もっと見る.
- **Absent or dimmed.** What this viewer never has with this thing, or what an app has no screen for yet, is not
  there from the start. What is refused for now (too far, not visible) keeps its place,
  dimmed, and says why when it is pressed. A slot never comes or goes while the thing is on screen.
- **Whether somebody takes messages or calls is the server's answer** (`PersonReach`, beside the person in a
  profile, a friend list, a search, a direct conversation, a member list, who is free, streaks and shared free
  periods), and a no says that the person does not take it now; a block is never named. Where a person is
  only named inside something else, `messageTo` there says whether they can be written to, by that answer alone; a
  picker of people to write to leaves out who cannot be. Calling again is `callAgain`. Answering a story or a
  moment is a message to its author, so it is there only for who takes them.
- **What a conversation's 「＋」 can make with its people** (a plan) is `chatAdds`, after what can be sent.
- **A person is the same everywhere.** Their card on the map, their profile, the head of a conversation with
  them and their row in a list ask one hook, `useFriendActions` of `features/friends/actions` in either app: it gives
  the slots, what each does with this person filled in, and the dialogs or sheets they open. A surface with a
  menu of its own keeps sharing, ghost mode and reporting in it. The bar of a conversation, with
  one person or a group, starts a voice call at once; a video call is the first entry of its menu, dimmed with the
  reason while nobody knows whether there are calls.
- **A place is the same everywhere.** Its sheet on the map and its page ask one hook, `usePlaceActions` of
  `features/map/spot` in either app, and draw the same tiles; what is only its owner's (editing, deleting) is the
  page's. 経路 opens the way there in a map app; 向かう starts a trip that friends see. A plan
  whose place is only words has 経路 in the place of 向かう, and a place sent into a talk has it on its map: no
  screen builds a link to a map app of its own, `openInMaps` of either app's `lib/maps` does.
- **How one is seen on the map is in one sheet.** じぶん (`MeSheet` / `MePanel` of `features/map`) has a tab for each
  part of it (`ME_PARTS` of `@tokuly/core/map`): sharing and who looked, ghost mode for everyone and for each
  friend, arrival alerts, trips, links. The own pin opens it at sharing, 👻 at ghost mode, a chip or a notice at what
  it is about, an address at its part (`/map?panel=trips`). A new setting of how one is seen is a part of it or in
  one, never a sheet or a menu entry of its own.
- **The map's もっと has SOS, then what changes the map** (the replay, meeting halfway, everyone's あしあと, the calm map), the same in
  the web and the app. What leads to a page or to a sheet about oneself is not in it.
- **One bar for a state of the map.** What the map shows besides who is where now is a state (`MAP_STATES` of
  `@tokuly/core/map`), and `MapStateBar` of `features/map` in either app is its bar: over the tab bar, with the
  state's name, one line about it, the ✕ that leaves it, and under that what works it. One shows at a time
  (`mapState`); what is under it is there again once it is left. Back leaves it too, except the calm map, which is
  kept for the next visit. A new state is an entry of `MAP_STATES`, never a bar or a pressed button of its own.
- **Where people have been is seen on the one map.** あしあと is one layer of it, turned in its bar: じぶん (one's own
  cells out of the fog), みんな (the cells by friend), or the person whose あしあと was opened. Its address says whose
  (`footprintsPath` of `@tokuly/core/map`: `/map?footprints=me`, `all`, a user ID), so its place in the switcher, a
  profile, the ranking and a toast lead there, and the addresses it had before do. きろく in the bar opens the
  numbers, the regions and the ranking in a sheet of the map; on a wide screen of the web it stands beside the map. No
  other page has a map of cells, and a new number about them is a part of that sheet.
- **One line for what is going on.** Under the name of the place, `StatusLine` has an SOS first, always, then a stop of
  sharing that friends have not heard of, ghost mode, trips, and why one's own pin is missing. It scrolls sideways, comes back to its
  start when an SOS begins, and has its room whatever is in it, so that nothing moves for an SOS or a gap in the
  connection. A tap opens what it is about. A new status is in this line.
- **A day is looked back at in one way.** The replay on the map and the day in ふりかえり use one player, `DayPlayer` of
  `features/map` in either app: play, one slider over the day, the time, the speed. Each leads to the other, for the
  same day. A new screen that plays a day uses it too.
- **A place is found one way everywhere.** Wherever a place is asked for (the places page, a trip, a check-in, an
  alert, a note, a plan, a place sent into a talk) it is `PlaceFinder` of `features/places` in either app,
  or `PickPlaceDialog` / `PickPlaceSheet` around it; what it reads and in which order is `placeFinderQuery`,
  `foundPlaces` and `placesAtRest` of `@tokuly/core/places`. One field searches while it is typed into; without
  words it lists one's own places, then those around once the position is known (a button asks for it, opening the
  finder never does). A row is the same for a place and for an area, and a second button on it shows it on the map
  before it is chosen. What others will read passes `forOthers`: another person's place that only friends see is not
  offered there. A form that takes words of one's own (a plan's 「おうち」) keeps its field and has the finder beside it.
- **Buttons that wait for an answer keep their room**, unseen, until it is there: nothing beside them moves.
- **What a server may do without** (calls, AI, secret talks) is asked with `useFeature` of `features/chat` in either
  app: nothing where it has none, unseen room on the first read, dimmed with the reason while nobody knows. What a
  running call shows waits for nothing: it says by itself that there are calls.
- **From the map, everything is within two taps**: the pin, the place or a press on the map, then the action.
- **Where something is leads to the map**: a line that names a place (`PlaceLink`) opens the place's sheet there, or the
  point's when nobody picked a place; the place's own page is one tap further, and its map leads back. A place
  found by a search opens there too; the lists of one's own and saved places open the page.
- **A post is the same everywhere too**, on the map as on its page: a surface that has only the post at hand asks
  `usePostActions` of `features/engagement`; menus that belong to a feature start with "show on the map"
  (`useShowOnMap`), absent while the viewer's map does not have the post.
- **An action that is switched on and off** (saving a place) keeps its name and is filled while it is on (`Slot.on`).
  One whose name asks for what is done already says instead what it does now (`Action.called`): 参加 on a plan is
  返事を変える once it is answered, beside the answer itself.
- **What a person has just been told leads on.** A finished action and a notification each have one next step,
  an action of the thing they are about (`AFTER` and `ABOUT` there), which is part of the message from the start.
  The step after an action is the button of its toast (`useNextStep` of `features/engagement/next-step`), which then
  stays twice as long; a form that
  leads to the new thing's page leaves the toast to that page (`noteMade`, `useJustMade`). On the stage of a
  broadcast, where no toast is said, it stands in the room the map's switch had before the start. A step that needs
  something of the other person (the first message to a new friend) is one only by the server's answer
  (`Step.reach`); without it the next of its kind is.
- **An empty page leads on too.** A page or list that is empty because its reader has just started says in a
  sentence what will be here and offers the one action that fills it: `EMPTY` of `@tokuly/core/actions/empty`,
  drawn by `Nothing` of `features/create/nothing` in both apps, `NothingStrip` on one line over the map. The action
  is one of the model's, with what the page is about filled in; what only the page's own form can do is handed over
  in `runs`. A list that is empty for another reason (a search or a filter without a match, somebody else's page,
  a queue with nothing left to do) says so with a plain `EmptyState`, and leads on where there is somewhere to go.

The web draws a card's slots with `ActionTiles` of `features/engagement`, the app with its own `ActionTiles`
in the same place; a bar, a row and a profile draw them with `ActionButtons` and `ActionMain` beside it. A plan
in a list, and under the card of its link in a conversation, has `ActionRow`: the first action with
its name, the rest behind もっと見る, in a row whose height is there before the actions are. An area with such a
row writes once what its actions do (`usePlanRuns`), for its page and its cards alike. An
action whose screen is still to be built names its issue in the model (`waits`), so
building it is removing that mark; tests hold every address against the routes of both apps.

The form of a new plan reads what it starts from with `planStart` of `@tokuly/core/plans`: people, a
place, a spot of the map, a day, a group or a community. Of a group or a community it asks the friends in it
(`startPeople`: only a friend can be asked), names a group's other members, and offers to send the plan to the
group. A place its owner shows to friends only is never named to the people invited;
the form says it was left out.

On the web the bar is `PageHeader` of `components/ui/page.tsx`, which every frame draws: `Page` (a scrolling
page; `NotesPage` and the staff console's `ConsolePage` are built on it), `FillPage` (a screen that takes the
whole height and scrolls inside itself: the chat list, a conversation while it loads) and a screen's own layout
around a `PageHeader` (a conversation, a room, the control room, a watch party, a mini app, the deck). The way
back is `BackButton`: the route's own unless `to` says otherwise, `FloatingBack` over a banner or a player,
`BackRow` above a player nothing may cover, `onBack` for a step back inside a sheet or a dialog. A round icon
control of the bar is `HeaderButton` (44 px to the finger), a group of them `HeaderActions`. A header or a
way back written in a screen fails the lint (`apps/web/lint/no-hand-rolled-header.grit`), and
`e2e/navigation.spec.ts` measures the bar, the title and the way back on each kind of page. `Scroller` cuts
what is wider than the page; `Tabs` and `SectionSwitcher` bring their open item into view with `centreInRail`.

In the app the bar is the phone's own header, or `ScreenHeader` where that one does not fit. `BackMark` is the one
arrow of a way back, the same as in the phone's header. A profile, a channel and a community stand in `BannerPage`:
no bar, the banner on top, and the way back over its corner while the page scrolls under it. Reporting anything is
`ReportSheet` of `features/engagement`.

A title longer than its room is not cut at once: it is written smaller, as far as it still reads well, in both apps.
One that is too long for that too takes a second line, and beyond that ends in "…"; the bar keeps its height. In the
app a long press then says it whole. Any other text that is to fit its room is `FitText` (`components/fit-text.tsx` of
the app, `components/ui/fit-text.tsx` of the web), as the title is: it names the smallest size it may have. A number
is never broken inside its digits: it also names its `short` form ("987.7B"), which stands there when the whole does
not fit at the smallest size; a long press in the app, and the pointer on the web, say the whole. The label of a tile
has two lines from the start, and is written smaller only so that its longest word is whole (`wraps`). Japanese breaks
between phrases in both, there, in a button whose words `wrap` and in a title: the web asks the browser (`word-break:
auto-phrase`), the app asks BudouX, whose model is the browser's (`lib/phrases.ts`). The app's titles are `ShortText`
(`Heading`, `Row`, `Notice`, `EmptyState` and the sheets draw theirs with it); a text to read is a plain `Text`. On the
web `FitNumber` writes a number so, and `StatTile` does for one it is given as a number.
`adjustsFontSizeToFit` knows no smallest size on Android and fails the lint (`apps/mobile/lint/no-bare-fit.grit`).

In the app the navigator draws the header of every screen. A screen that cannot use it, since the title's
place holds more than a name (a conversation, a mini app), draws `ScreenHeader` of
`components/screen-header.tsx`; a player has `FloatingBack` over its stage. Both hold `BackButton`, which goes
to its `fallback` when nothing is under the screen (it was opened by a link or a notification), and their
controls are `IconButton`s with `look="bar"`. `apps/mobile/lint/no-hand-rolled-back.grit` fails a way back
written in a screen.

## Plans

- **There is one thing to go to, the plan (予定), and its circle is friends or a community.** A community's event is a
  plan of that community ([the rule](../domains/plans.md#a-plan-and-its-circle)). Each app has one page, one form, one
  card and one set of answers for it, under `features/plans`; a community draws none of its own.
- **The answers are four, in one order and with one colour each**: 行く, たぶん, 行けない, 気になる
  (`respond` of `features/plans`). One control sets them (`RsvpCard`), on the page of every plan. When a plan is full, 行く says that
  it puts one in the waiting list, and the place in it is shown.
- **A form opened from a community asks だれの予定？ first**: the community, which is chosen, or friends. It decides who can
  answer, and the form says so under the choice. A form opened anywhere else is for friends. The circle of a plan that is
  there does not change, so its form does not ask.
- **What one may do is what the plan says** (`Plan.my_rights`). A page asks for no role of a community to decide on a button.
- **Whose plan it is stands beside its host**: the community's icon and name, on the page and on a card outside the
  community; it leads there. A plan among friends has no such line.
- **A community's page lists its plans in its 予定 tab**, those to come and those that are over. 予定 lists one's own plans
  and those of one's communities together.
- **An address of an event opens its plan**, without a page in between.

## Who sees a thing

- **Every post, room, status and part of a profile asks who sees it through one field**, `AudienceField` of
  `components/audience-field.tsx` in both apps: one title (見られる人, or 「…を見られる人」 on a page that asks it of
  several things), one order from the widest to the narrowest, one explanation per choice. A screen draws no list,
  tabs or chips of its own for it, and writes no words of its own: they are the `audience` strings.
- **A place says what it offers**, as an `AudienceOffer` of `@tokuly/core/audience` (`offers.ts`): each choice it
  has with its own value for it. A choice that is new to every place joins `AUDIENCES`, in its order, and the
  strings. A value a place does not offer is shown as its narrowest choice, never as a wider one.
- **What differs in a place stands under the field**, as its `note`: that the invited come into a room too, that an
  answer goes on the Q&A page. The explanation of the choice stays the same.
- **親しいともだち is the group kept in ともだち**, everywhere. One's other groups are シェア先, and which one is asked
  under the field; people named for one thing are えらんだともだち, and their picker is the field's `people`.
- **Where a thing says who it is for**, on a card, a chip or a button, it uses the same name and icon
  (`audienceOf`, `AUDIENCE_ICONS`).
- `open` shows every choice at once, for a sheet or a section that is about nothing else; elsewhere the field is a
  select. `locks` says what a locked account makes of the wide choices.
- Who may *do* something (send a message, ask a question, join a community) is another question, with words of
  its own.

## Groups of people

- **A person's own groups of people are managed on one page, with the kinds as chips** (`GroupsScreen` in both apps):
  the シェア先 that decide who sees a thing (親しいともだち among them), the リスト whose notes one reads, and 親友, whom
  the server ranks and to whom one adds with a ★ (the action `star` of a friend). `/circles` opens it in ともだち and `/notes/lists` in ノート, each on its own kind; the chips change
  the kind and leave the section. None is another: each keeps what it does, and its storage.
- **A group has one name wherever it is named or chosen**: the kinds are `GROUP_LABELS` of `@tokuly/core/friends`, the
  audiences those of `AUDIENCES`, a circle one chooses from a field is its emoji and name (`circleLabel`). A place that
  asks "who" offers the groups its thing can take, and no copy of them.

## Leaving something at a place

- **"I'm here" is one form**, `features/here` of each app (its rules: `@tokuly/core/here`): the place, a text,
  pictures, a stamp and people are given once, then the person chooses what it becomes: チェックイン, ノート or ドロップ,
  one or several. Every way in (a place's sheet and page, a press on the map, ＋) opens it with its kind chosen and,
  where there is one, its place. No screen draws a form of its own for one of the three. A note that is about no
  place is written in the composer.
- **What only one kind has stands on that kind's card**: who sees it, by `AudienceField`; a drop's coins; a note's
  warning, poll and time. A kind that joins brings a card, never a second field for what was given already.
- **What a kind does not take is said at the field it is about**: the text says the shortest limit of the kinds
  chosen, the pictures which kinds carry them.
- **Each is made by its own call and is a thing of its own**, in its own list and deleted by itself. When one fails,
  the form stays with what was made and what was not, and offers the failed one again; it takes nothing back.
- **Its words are kept, the rest is asked about**, as in the note composer (below); they come back at the next opening
  with the kinds chosen for them, in place of the kind it is opened with. People are kept nowhere either.
- **A check-in has the brand's colour**, on the tile, the button and the badge.

## Leaving a page with changes that are not saved

- **A page that saves with a button asks before a change is lost** (「保存していない変更があるよ」), one that stays and one
  that leaves once it is saved, in the same way everywhere: `components/leave-guard.tsx` of each app. It asks while what
  is in the fields differs from what is saved, so not over a page that was only opened, nor over a change that was taken
  back or saved. A new password counts, the current one beside it does not: a password manager fills that in unasked.
- **What was made on the page counts as typed**: a vlog's clip, a picture, the range of a clip. Something new that is
  untouched asks nothing, however it was filled in to begin with.
- **A page of several forms asks once**: `UnsavedForms` around them, `useUnsavedForm` in each (the profile with its
  プロフ帳, the AI keys).
- **One press gets one question.** A form in something open over the page (a group's name in its panel, a dialog) is asked
  about by that, before the page is left, and by nothing else; the guard knows where it lies and only says what is unsaved.
  A dialog over a page that holds unsaved work of its own: closed, it asks about its own words, and the page stays as it
  is; left for another page (a link, a notification, a toast's button), the page's question stands for both
  (`apps/web/e2e/one-question.spec.ts`).
- **What is saved at once asks nothing**: switches, choices, and a list a word or a person is added to by its own button.
- **A page whose thing was deleted or left goes without a question** (`leave` of the guard), to the same place in both
  apps: `BELONGED` of `@tokuly/core/actions` (a note: the page before; a place, a plan, a community only its members
  see: their list).

## Leaving a note that is not posted

- **One rule for the composer and for "I'm here"**, `losesOnLeaving` of `@tokuly/core/notes`, whichever kinds are chosen
  and whether or not the rules of notes are agreed to. Words, with the audience, the warning and its words and "for
  grown-ups", are kept as a draft of the device, one for a new note and one for each note answered or quoted and each
  topic: the form closes without a question and says so (`compose.draftSaved`), and the next opening has them.
  「すてる」 beside them takes back all of it.
- **What that draft does not keep is asked about**: pictures, a stamp, a place, the name of one that is still being
  typed, a poll, a time, and a warning's words with none under them. The question has a third answer where a note can be
  kept on the server as it is, which holds all of it (`keep` of `UnsentChoices`; in the app the sheet in
  `LeaveQuestion`); a name still being typed it cannot hold. A yes to losing it takes the words too.
- **What another app shares into a note** follows the same rule, also when 「あとで」 puts the rules of notes off: its text
  goes under the words that were there and is kept with them, a picture is asked about.
- **A draft of the server that is edited** is kept nowhere else: any change asks.

## Words not sent yet

- **What is typed where something is answered or said is kept until it is sent**, on both clients: a talk, a comment and
  the answer to one, a community's thread, the chat of a broadcast and of a watch party, a story, a question to a box and
  the answer to one, a friend's prompt, a note and the answers to it, "I'm here", the answers a community asks for before
  it lets somebody in, why a stamp pack is refused. Leaving the page, closing the sheet or
  the app asks nothing about them, since nothing is lost: the next opening has them.
- **One draft per thing answered**, named by `draftKey` of `@tokuly/core/drafts`: each talk, each comment answered, each
  question. Sending it, or emptying the field, ends it; the newest hundred stay.
- **One store per client and account** (`src/lib/drafts.ts` of the web, `features/session/drafts.ts` of the app), which
  goes when the account signs out. A field takes part with `draft: draftKey.…` in `useMessageField`, or `useDraft`.
  **A component follows a draft** (`text` of `useDraft`; a note's, `useNoteDraft`) and never reads it with a plain call,
  which the React Compiler does once and keeps: lint says so (`no-draft-in-render.grit` of each client).
- **A secret talk's words stay in memory** (`staysInMemory`) and are never written to the device.
- **What is typed while a change is being saved stays**, in every form that changes something: it closes only when
  nothing was changed since, and otherwise stays open with all its words, measured against what was just saved. A
  composer's field says so with `saved()` of `useComposerField`, a form with `savedWhole`; a form that stays on its page
  goes on with `goesOn`, and one that sends only what differs asks `changedFrom` (`@tokuly/core/form`).
- **A field that adds to a list stays for the next one** (a word to mute, an item, a person by name, a link's note):
  once the answer is there the words that were sent leave it, and what was typed since stays, for the next press; the
  other fields stay as they are. A composer's field does it with `sent()`, a form with `sentFields`
  (`@tokuly/core/form`). A field for one value (an amount, a key, a link) is emptied only when `savedWhole` says so: a
  part of a value is none. A form that makes something and goes away closes on the answer.
- **A draft goes with its thing** (`dropDraftsOf` of each client, `isAbout` of `@tokuly/core/drafts/gone`), where the
  client learns that it is gone for good: a deleted note, story or moment, an unsent message, a comment, thread or answer
  deleted here. What only left public view (a comment held for its review, a thread the staff hid) may come back, and
  keeps them.
- **A talk's drafts go with it**, the changes to its messages too: when the person left or was removed, or it was closed
  for everybody (`isOver` of `@tokuly/core/chat`). One that was only hidden keeps them. What ended while the client was
  away is found on every new connection, once the lists were read again (`dropEndedTalks` of `@tokuly/core/chat/ended`).
- **A field that is no draft is empty the next time**: 「消して閉じる」 deletes what it asked about, in every `FormDialog`.
- **New words for one's own message, comment or answer in a thread are a draft too** (`draftKey.message`, `.change`):
  they are there when 「編集する」 is chosen again. Saving them, emptying the field or typing back what it says ends it, and
  so does giving up the change (the bar's cross), which asks first. What is changed in a form of its own (a thread, a
  note) asks before it is lost.
- **What stands beside a comment or an answer is not kept, and asks**, as the note composer does: a picture, a stamp, a
  moment of the video. So does answering another comment instead. The words stay when the rest is given up.
  Nothing of it is kept on the server.

## Wide windows

What a page looks like goes by the width of the window it is in, never by the device: half of a split screen is a
phone, an unfolded phone is not. Only whether the app may be turned goes by the screen (`platform/orientation.ts`).

- **A page is a column** in the middle of the window, as wide as what it holds is read well: `narrow` (672 px),
  `medium` (1024), `wide` (1152) or `full`, the same names and widths in both apps. On the web it is `width` of
  `Page`. In the app the navigator puts every screen in its column (`width` of `ScreenEntry` and `TabEntry`,
  `narrow` when it says nothing), so no screen caps its own width; `own` is for a page that has the whole window and
  arranges it itself (the map, the chat).
- **A section has one width.** The pages its switcher goes between have the same column, so the title, the controls
  beside it and the switcher stand still from page to page. On the web it is `SECTION_WIDTH` of
  `components/ui/page.tsx`, and a page of a section says no width; one that is read in a single column
  (`oneColumn`) starts where the title does. In the app a test holds the screens of a section to one `width`.
- **The app has Android's three width classes**: `compact` below 600 dp, `medium` below 840, `expanded` from there
  on. `useLayout()` of `lib/layout.tsx` is the one place that reads the window: it gives the class, the fold, and
  the width the caller has, which in a column, a pane or a sheet is that one's. A window's width read anywhere else
  fails the lint (`apps/mobile/lint/no-window-width.grit`). Tiles in a grid come from `tilesAcross`: a phone's
  number, more where there is room.
- **The chat has two panes** when the window is `expanded`: the list, as wide as on the web, beside the conversation.
  The list opens another conversation in the same place; the way back is the list's.
- **On the map a card stands at the left** from `medium` on, beside what it is about.
- **The app's primary items stay the pill at the bottom** at every width: the navigator's own rail belongs to the
  tabs alone and would go away on every page opened over them.
- **Nothing lies across a hinge.** While the phone is held half open (or its hinge covers the screen) `useLayout().fold`
  says where. Upright, a page, a sheet and the pill keep to one side and the chat puts a pane on each; lying,
  sheets and the map's cards stay below it and a video fills the half above it (`components/video-stage.tsx`, the
  one box a page's player stands in: 16:9, never more than half of the window). The posture counts once it is held, so that opening or shutting the phone shows
  no layout in between.
- **A resize restarts nothing** (`configChanges` in `app.config.ts`): the page, what was typed, where it was scrolled
  to, an open sheet and what plays stay. So a component is never another one, or under another `key`, at another
  width, and a player's address does not depend on it. A list of one column takes `ListRow` as its
  `CellRendererComponent`, or its rows keep the old width for a moment.

## The inside of a page

Pages read alike because their insides are made of the same few parts, under the same names in both apps
(`components/ui/` of the web, `components/` of the app). An area never draws one of them itself;
[`tools/ci/page-kit.mjs`](../../tools/ci/page-kit.mjs) fails on a row, a heading, a label with its
value, a notice, a number with its caption, a progress bar or a chip drawn by hand. What only looks like one says what it is in a comment above it: `// Drawn by hand: <what it is>`.

- **A thing in a list is a `Row`** when people find it by its name, one under the other: a setting, a badge, a
  track, a file, a result. A row is a link, a button or plain. It has what stands before the words (`leading`),
  the name, one note under it, what is shown at the end (`trailing`), its own controls (`children`), and what
  can be done with it behind **one ⋯ at its very end** (`menu`; in the app a long press opens it too). A person or
  a channel is a `UserRow`, which has the same end.
- **The coloured square before a name is an `IconTile`** on the web: an icon or an emoji, a tint and a `size`, which says how
  large what is in it is. Its `look` is an ink line around it, `raised` (that line and a shadow) at the head of a card, or
  `plain`, with neither. A picture in that place (an app's icon, a stamp) is not one.
- **A thing is a card** when its picture is what people look for (a video, a stamp pack, a community in a
  gallery), or when it holds content or actions of its own that a line has no room for (a poll, a mission with
  its bar and its reward). A single row that stands alone on a page is a `Row` with `card`.
- **What belongs to a row and stands under it is one block with it** (the buttons that answer a request, the reason
  of a ban): the line to the next thing is under all of it. The app has `RowBlock` for that, since its rows draw the
  line; the web's rows draw none.
- **Rows that belong together stand in a `Section`**: one quiet box under a small heading. A list that is the page
  itself has its rows bare.
- **A `Heading` has a level, never a size**: 1 the thing the page is about, 2 a block of the page, 3 a card or a
  part of a block, 4 a group of rows (`Section` draws it). What is beside it (a count, a link to all of them: `SeeAll`, in both clients) is its
  `action`; a `Block` is a heading with what is under it.
- **A label with its value is a `Fact`** in `Facts`; **a number people look at is a `StatTile`** in `StatTiles`, the
  number over what it counts.
- **A remark that stays on the page is a `Notice`**: `info` explains, `good` says what is in force, `warn` what to be
  careful with, `danger` what went wrong. What has just been done is a toast
  ([Messages](#messages)); a read that failed is `NotRead`.
- **How far something is, is a `ProgressBar`**, with the name of what it measures.
- **A word on a colour is a `Chip`**: a state, a tag, a count beside a name. It is read, not pressed; what narrows
  a list is a filter chip.
- **Things side by side that scroll sideways are a `Shelf`**: a heading with the way to all of them, and nothing at
  all when there are none.
- **Nothing there is an `EmptyState`**; inside a card, a sheet or a tab it is `compact`.

## Nothing moves once it is shown

A menu that disappears, a control that changes its place and content that shifts are faults (the owner's rule):
what someone is reading or about to press never moves. How a page loads is free as long as that holds; a shift
nobody can see is not worth work.

- **A page shows what it has, and keeps room for the rest.** Each part appears when its data is there, in room of
  its real size: a skeleton of that size, a fixed aspect ratio, a line that is empty until needed. A page is not
  held back for its slowest answer.
- **A part whose size nobody knows yet holds back what is under it**, and only that: a card only some people get, a
  text of any length. On the web it renders `<Held>` (`#/components/ui/held`) in its place meanwhile, around its
  skeleton if it has one; what follows it in a `fills-down` column (every `Page`, a profile, the comments) is out of
  sight until then, and a second column that stands beside it on wide screens is `beside-lg`. In the app it calls
  `useHeld(query)`; every `Page` fills from the top down likewise, and another column does in a `FillsDown`
  (`#/components/held`), whose parts all stay mounted while others come and go. `HeldBack` is for the rare part
  that is not under the one it waits for in the same column.
  A part that the page is whole without (what a profile adds from a read of its own) has its place only while the page
  fills: when its read failed, what is under it was shown, and an answer that comes later by itself, as it does once the
  connection is back, is for the next time the page opens (`usePlace` of the same file, in both clients).
- **A control keeps its place and size in every state**: idle, loading, disabled, done, failed. A `Button` whose
  words change names all of them in `labels`; a text that changes in place is a `SteadyText`. A row of actions has
  its entries from the start. A count that comes later is on the corner (`badge` of `Tabs` and `ChoiceChips`),
  not between the words and the next one.
- **A part that gets shorter when something in it is pressed keeps the height it had**, until the page is left: the end
  of the page, and what stands under the part, would move up under the finger. It stands in a `KeepsHeight`
  (`#/components/ui/keeps-height`, in the app `#/components/keeps-height`), which is told when it is `tall`: the card of
  an account's deletion, once the deletion is taken back.
- **A field that can be wrong keeps the room for saying so from the start**, under it; hint and error share that
  room, so neither comes nor goes with a move. It is one line, or the hint's own lines when it has more; a hint
  that changes is a `SteadyText`. An error is short: one line of a phone, two at most, and the second is written
  into the space before the next field, which is therefore 12 px (`gap-3`) or more. A field that cannot be wrong
  (no rule, and nothing the server refuses it for) keeps nothing. **Fields side by side share one line** under
  their row, for the first of them that is wrong, so a dense form pays a line per row and a button beside a field
  stays level with it. `TextField` (and the web's `TextArea`) does it by itself on both clients, and a row is a
  `FieldRow` (`#/components/ui/field`, in the app `#/components/text-field`). A control drawn by the feature has
  `field.Errors` on the web and stands in a `Field` in the app, where a field is one that can be wrong when it is given
  `error`, `undefined` included, and a hint that changes names its other texts in `otherHints`. A row of
  controls that have no label (a chapter's time and name) gives its `FieldRow` the `error` in the app, and its `TextField`s
  on the web. The hint of a `SelectField` stands under what is chosen on both clients, as that of a `TextField` stands under
  what is written. A `SelectField` whose choice can be gone says so in the choice's place in the app, and under it, by its
  `error`, on the web.
- **What a field takes is its `kind`, and the kind brings the keyboard**: Latin letters for a handle, an address or a
  server's account, digits for a code, and what the phone may fill in. The kinds are one list for both clients
  (`@tokuly/core/form/kinds`), and no screen gives a field an attribute of these by itself: the types refuse it. An
  input that is no `TextField`, in a row of its own, is a `KindInput` (of the same file). No number is `type="number"`
  on the web: the browser drops digits typed in full width. A field of somebody's own words has no kind. No kind stops
  anything from being typed: a server's name is written in Japanese too, and the keyboard can be changed. An address
  asks for `email`, not `url`: for `url` Gboard in Japanese opens on kana.
- **What is typed in full width where half width is meant is read as its half-width form** (`readAs` of the same
  file), not refused: a handle, an address, a code, a number. It stands as typed until the field is left, since a
  Japanese keyboard may still be converting it: a screen changes what is typed only by the field's `input` (capitals),
  never in its own `onChangeText` or `onText`, where the keyboard would write its text again behind the changed one. A
  password is left alone (the server compares what was set), and so is the path of an address that was pasted, and
  words. The code of the second step is `field.TwoStepCode`: digits, with a button for the recovery code, which has
  letters. That button stands under the form's own, so that field and main button are whole over the keyboard.
- **The keyboard's own key goes on to the next field, and from the last one that is typed it sends the form.** A
  browser does it by itself; in the app a field says `next` (the name of the one after it) or `sends`, which also keep
  the keyboard up for what comes in the form's place. In a field of several lines the key begins a new
  line, as in a browser.
- **An error that belongs to no field has its room over the button from the start**: a refusal of the server that is
  about no field, a rule between fields (an end before its start). In the app it is a `FormError`
  (`#/components/text-field`), which is always rendered, with nothing in it while nothing is wrong, and never put
  there by a condition: two lines of a phone, the third written into the space before the next thing (`gap-3` or
  more). On the web it is `FormError` of `#/components/ui/form`, by the same rule, and its alert
  is there before its words, so that a screen reader says them. What stands in the place of
  content that could not be shown is an `ErrorNote`, and is no part of a form.
- **A form says what is wrong once a field has been left or the submit was pressed**, not while it is typed the first
  time. A submit that is refused, by the form or by the server, keeps everything typed, says why under the field it
  is about and puts the focus there; one press sends it once. Both clients have a layer that does it, on TanStack Form
  ([web](../../apps/web/README.md#forms), [app](../../apps/mobile/README.md#forms)); what is typed and sent goes through it.
- **A number held within bounds stands as it is typed** and shows what it is held to once its field is left or sent; an
  emptied one that is left has its number again (`@tokuly/core/form/number`; the web's `NumberField`).
- **A press sends what was there when it was made, or nothing** (`asPressed` of `@tokuly/core/form`). While the server is
  still asked about a field (a handle, an emoji's name) the button is busy and the press waits; whoever changes something
  meanwhile is writing again, so nothing goes by itself once the last fault is corrected: they press again.
- **A menu, sheet or dialog stays open and in place** until the person closes it or its answer arrives, whatever is
  read again behind it; if what it is about is gone while its page stays, it says so inside itself. When what the
  page itself is about is gone, the page says so, with the way on to where it belonged, and what lay over it closes.
  One exception: what the server takes off the viewer's map closes at once
  ([`geo.md`](../domains/geo.md#the-happenings-layer-what-friends-do-on-the-live-map)).
  What it hangs on stands still meanwhile: `pressable` rests under `data-popup-open`, which a trigger of the kit has by
  itself and a button that opens a `MenuAt` sets.
- **A name is not shown before it is the right one.** The map's title names a place once the map is where it opens
  (the last view, the person's first position, what the address is about), and its room is empty until then; after
  that it changes when the map moves, not when a sheet or a notice covers more of it.
- **A list keeps its order and its place** across a reread.
- **A message that grows while it is written grows downward, in its place**: an answer of Tokuly Bot has its place from the
  first word. Who is at the end of the conversation stays at the end; for who reads further up nothing moves. The
  one control it has, to stop it, stands where its time comes to, in room of the same size.
- **What was decided stays where it was decided**: a list that is there to be worked through (what waits for a review,
  requests, invitations; what was saved or reacted to, where each row has the button that takes it out) keeps a decided
  thing in its place, with what was decided where its buttons were, until the list is opened again, so that the next one
  does not come under the finger. It has its place from the press on, also where the list hears of the decision before
  the answer is there: the request goes through `hold` (`useDecided` and `DecisionPlace` of each client's
  `components/decided.tsx`, over `@tokuly/core/decided`). In the app, whose pages stay, a page that comes over the list
  leaves it as it is; another page of its tabs or another tab ends it.
- **An answer that comes later has its room from the start**: what Tokuly Bot answers to a note stands on the note's card
  at one height, asked, answered, failed or removed; only the reader's own tap makes a long one grow.
- **Nothing starts by itself under the person's hands**: while someone writes, or has something open over the page,
  the next video waits (`@tokuly/core/attention`; a composer says so with `useAttention`), and so does the card of a
  new badge or level, and the full screen of a countdown's day. A card that is up steps back when they go into a field
  or open something, and comes again for its whole time once they are done (`usePersonBusy` of each app). Words left in
  a field that was left hold back neither: a draft may lie there for days.
- **Nothing is read, and nobody is "here", behind another page**: what a screen marks as read, seen or open because the
  person looks at it goes by `useLookedAt`. A layer of its own that hides the whole screen says so with
  `useCoversScreen` (the shared ones, `FullScreenModal` and the web's `Sheet` with `fullScreen`, do).
- **One film is heard at a time**: the one whose page was in front last. A page without one (a profile, a talk) silences
  nothing. What others are at too (a watch party, a stream on air) goes on without a sound and is heard again, in step,
  when they are back; nobody else notices. What is the person's own (a video, an archive, a clip, a film being edited) waits where it was. On
  the web a page takes its player with it; in the app, whose pages stay, a page's player says what it is with
  `useSharedFilm` or `useOwnFilm` (`lib/film-heard.ts`); what shows a film by `useShownFilm` (a viewer, a story, a
  vlog) has said it.
- **Looked at, on both clients**: a changed screen is photographed before and after with the gallery
  ([`testing.md`](testing.md#screenshot-gallery)), loading, empty, loaded and failed; on the web `screens --still`
  measures what moved while it loaded.

## Scroll

- A page opens at its top. Going back returns to where the person was. Another thing shown (another profile,
  another channel) or another filter starts at the top.
- A list in a sheet or a dialog (the comments, who reacted) is open again after back from a page it led to, as far
  read as it was: in the app the sheet is put away with its screen and nothing closes it for a link
  (`components/sheet.tsx`), on the web it is opened with `useVisitSheet`, whose `place` its `Dialog` takes.
  A story left for a page is on the stage again too, at the piece it was at (`leaveStoryViewer` of the web).
- What a page was put to (its tab, a filter, an order, the words a list is narrowed by) is as it was left after back:
  the address says it (`?tab=`), or `useVisitState` of the web keeps it for that entry of the history. In the app the
  page stays drawn under what covers it. Opened anew it is at the first one again.
- A sheet over the map that is come back to, from a page or from another sheet opened out of it, is as far up and
  as far read as it was left.
- A tab changes only what is under it: what is above the tabs, and the tabs under the finger, stay where they
  are, also when the new view is shorter than the page was scrolled. A tab list in a header stuck to the top
  of the page brings the page back to the top of the new view.
- A conversation opens at the first unread message, or at the newest one, and stays there while older
  messages load above it. After back it is at the message it was left at, whatever arrived meanwhile: in the app it
  stays drawn under what covers it, on the web `features/chat/left-at.ts` keeps that message for each entry of the
  history, and the message being answered or edited is still in its box. In the app its list is `inverted`, the newest
  message first: the end it opens at is where a list starts, so no scroll has to find it among rows whose heights are not known yet. A first unread
  message further up than the first screen is walked to behind a cover, over rows that hold still: older and
  newer pages, and what arrives, join once the list stands (`features/chat/opening.ts`).
  Away from the newest message a round button over the list's foot leads back to it and counts what others wrote
  meanwhile (`arrivedAfter` in `@tokuly/core/chat`); who is typing is said there too. Neither takes room.
- What arrives at the start of a list that is being read waits behind one word over that start
  (「新しい返信 2件」: `ArrivedPill`; in both clients it stands in a line above the first row, which has the height for it
  from the first frame, so it covers no control; in the notices that line is the first day's heading. Where
  something else stands over the rows (what is talked about, over everybody's notes), the line is above that, so that
  the word is in view from the start, and the press leads past it to the newest. Further down the
  list the word sticks under what stands at the top: on the web the page's bar, whose height every bar that sticks gives
  its scroller as `--sticky-head` (`useStickyHead`), in the app the upper edge of what scrolls (`components/sticks.tsx`))
  and is shown on the press; it is shown at once where that moves nothing (an empty
  list, one that starts below the screen), and one's own always is. What was listed already and comes again on top
  changes where it stands, and goes on top on the press. A page come back to is no different: what arrived while
  another page lay over it waits too. Badges and counts say it as it arrives. One rule for every
  list (`@tokuly/core/arrivals`, `useArrivals` in each client): comments and replies, a community thread read newest
  first, the notices. The map's row of today's stories follows it too: a first story that comes while the map is open
  waits behind a word at the end of the status line under it (`map/day-row`). A timeline of notes
  looks for what is new instead of being told, by the same rule (`lookForNewEntries` of `@tokuly/core/notes`): at its very
  top too, new notes wait behind the word, and a note of one's own written on another device does not. What waits goes on
  waiting when one posts meanwhile. Posting leads to the top; what comes there by itself moves nothing for who reads
  further down. A talk has a way of its own.
- A page the server drew stays where the person has scrolled it as its code arrives (`lib/scroll-places.ts`): they read
  and press it before that.
- A page has one scrolling element, the one its page component provides, and the router knows it; a screen
  does not make its own. On the web that element is `Scroller` (`components/ui/scroller.tsx`, inside `Page`):
  the router restores it on back and forward and puts it at the top on every new navigation, other route
  params or search params included, except the one a tab of the shared `Tabs` or a chip in the middle of a page (`useKeptPlace`) starts (`keepPagePlace`: the
  page also keeps the length it was scrolled to; in the app `useKeptLength` of `components/list.tsx` does for a list
  under such tabs or chips). A screen that needs the whole height puts one around the list that scrolls and names a
  second one beside it; a lint rule (`lint/no-page-scroller.grit`) fails on any other element that fills
  the screen and scrolls.
- In the app, a list whose length the server decides (it pages: a feed, a timeline, members, a ledger) is a
  `FlashList`, which draws only the rows near the screen; its gaps are an `ItemSeparatorComponent` and its
  padding a `contentContainerStyle`. So is a page with a `Section` that can be long (the devices signed in to an
  account): what stands over and under that section is the list's header and footer, and each of its rows
  is in a `SectionSlice` (`components/row.tsx`). `FlatList` is for a list with a known small end: a rail, a picker's
  grid, a pager that snaps (the shorts feed), a room's chat pinned to its end.
- Focusing a field never moves the page unless the person tapped that field. On the web a field that takes
  the focus as it appears does so through `focusOnOpen` (`lib/focus.ts`; `TextField` and `TextArea` use it
  for `autoFocus`): without scrolling, and on a touch screen only right after a tap; focus moved by code
  passes `preventScroll`.

## Sheets, dialogs and menus

- Every overlay comes from the shared primitives: on a phone a sheet from the bottom, on a wide screen a
  centred dialog or an anchored menu.
- **A menu names what it is about.** On a phone its entries are a sheet under a heading: the person, the message
  (who, and its words in a line), the note, the talk. A field with one choice among several is a sheet under the
  field's name.
- **Every overlay closes by each of**: a tap outside it, the back button or back gesture, Escape, its close
  control, and on a phone dragging the sheet down. Closing by back never leaves the page under it.
- The exceptions are an overlay whose answer is on its way (it closes when the answer arrives) and a ringing
  call. **A question whose yes is sent to the server** is one, in both apps and in the Studio: it stays, its button busy and nothing in
  it moving, closes once it is done, and is still there after a refusal, which is said over it (a toast) or in it, to be
  tried again or left. That is `send` of `ConfirmDialog` and of the app's `confirm()` (`sendYes` of
  `@tokuly/core/actions`), which rejects or resolves with `REFUSED` when refused; `onConfirm` is for a yes that opens or
  asks something next and for a form, which is busy by itself. `tools/ci/sent-questions.mjs` fails on a question that is
  not told what became of its yes; one that has to be otherwise says why above it (`Sends by itself: …`).
- **On the web a sheet that leaves takes no press**: from the moment it closes, a press is for what it uncovers, so nothing
  slides in between a finger's going down and its coming up (`Sheet` of `components/ui/sheet.tsx`).
- A full-screen viewer (pictures, stories) closes by back and by dragging down.
- **Photos and films fill the screen in one viewer per client**: `MediaViewer` of `features/media`, in the app and on the
  web, whatever they are part of (a message, a note, a comment, a post, a moment, a drop). A place that shows them
  gives it the list and which one was pressed; it draws none of its own. It goes from one to the next (a swipe; on the web
  the arrow keys and, from `sm`, arrows), enlarges a photo, and plays a film with the player's own controls. On the web it
  stands in the kit's `Sheet`, and a press beside the photo closes it too. While it is open a toast comes over it, a
  card (a level, a badge) and what falls with it wait or go, and a call that rings comes over it and is answered
  there.
- **A photo or film of a talk that fills the screen says who sent it and the words with it**, three lines at most, at its
  bottom, a film's clear of the player's controls; in the list of what was shared, who and when. Its place among others
  ("2 / 3") is shown where there are others, and counts the photos and films of one message together: one viewer goes
  through both.
- **A photo or film that does not come says so where it would be**, in every viewer that fills the screen, with
  `TryAgain` under the words (`ViewerFailed` of `components/viewer-failed.tsx`, on the web and in the app; `Showing` of
  `@tokuly/core/media` for what no query holds). It stands from the failure to the answer, whoever asked again; the network
  coming back asks by itself. A film that broke off goes on from where it was, and has no player's controls
  meanwhile. One on its way has a spinner, never those words, however long it takes.
- **White words over a photo or a video are read over a white one too**, at 4.5 to 1 or more: the picture is darkened
  behind them from its edge, as much behind the last word as behind the first, and fades after them (`Scrim` in the
  app, `scrim-top` and `scrim-bottom` on the web). What stands alone, such as a badge, a count or a round button, has
  a ground of its own instead: `bg-black/55` or darker, never a see-through white. Words fainter than white need a
  darker one still. `expectReadOverWhite` of `apps/web/e2e/readable.ts` measures a page.
- **What stands on a bright fill is the dark ink, in both themes**: pink, coral, lime, sun, mint, sky, live, danger and
  success carry `#17122b` (`inkOnBright` of `@tokuly/core/tokens`; `ON_FILL` names the ink of each fill), never white,
  which is 2.6 to 3.7 to 1 on the redder ones. Only cobalt keeps white, and the brand its own `on-brand`.
  On a colour somebody chose, a subject's for one, `inkOn` of `@tokuly/core/theme` says which of the two stands out more.
- **A colour has one shade as a word, and that is its `text-` name**: `text-pink`, `text-danger`, `text-brand` and the rest
  are deepened in the light theme, and lightened in the dark one, only as far as they read at 4.5 to 1 on every surface,
  on a chosen row and on a pale wash of themselves; a bare icon has the same shade (in the app `colors["word-pink"]`).
  `bg-pink` and `fill-pink` stay the colour. The shades are `WORD_COLORS` of `@tokuly/core/tokens`, made by `wordShades`,
  which also makes those of a recoloured theme. Over a picture or a dark stage the web takes the colour itself
  (`on-media`); the app's stages have the dark theme. Words on a coloured card are not faded with an opacity.
  On the brand (one's own message, a chosen chip) that leaves no room at all: every word is the full `on-brand`, and what
  stands apart there, such as a quoted message or a card, has `brand-strong` under it, which moves away from it in both themes.
- **Words over the map are read over its own names and roads too**: the place's name and its region have a ground of the
  theme as wide as the words are, `bg-surface/90`, the same in the app and on the web. That is 5.39 to 1 or more over
  whatever the map draws, in light and in dark; at 82 % (`glass`) `ink-soft` falls below 4.5.
- **In the app a full-screen photo or video can be kept**: デバイスに保存 and ほかのアプリに送る stand side by side, in the
  row of the close button (`ViewerControls` of `features/media`) and, in a story, whose bar is full, at its foot
  (`ViewerActions`); the subject `media` of `@tokuly/core/actions`. Toasts and a call that rings come under that row,
  so they never lie on either. What came in a message, a disappearing
  one and a POV answer nobody saved too, or a note may be kept; of stories and moments only one's own;
  never what is seen once, or what has no file (a long video only streams).
  On the web every viewer, a story's too, saves where the app's does (`KeepLink` of `features/media`) and leaves
  sending out to the browser. Shorts, videos and clips are passed on by their link, and offer neither: their
  makers have no setting that would allow it.
- An overlay that closes gives the focus back to where it was opened from, also when a field of its own took the focus
  as it opened (`focusOnOpen`), but never to what a dialog opened meanwhile covers (Base UI is patched for both:
  `patches/@base-ui__react@*.patch`). While it is open, a field that took the focus keeps it, also where the button
  pressed before is gone (Base UI's own). A question keeps the focus on the button that was pressed while
  its answer is on its way and after a refusal: that button takes no press meanwhile (`aria-disabled`) but is not off,
  since the browser takes the focus from a button that is off, and the next Tab would lead behind the question
  (`ConfirmDialog` of both apps). On the web every `Button` does so that is
  `loading` or, without a spinner, `sending`, and so do all in a `DecisionPlace` that is `sending`; `disabled` is only
  for what cannot be done whatever is on its way. So do the kit's other controls that are `sending`: `SwitchRow`,
  `SelectField`, `ChoiceGroup` and `Segmented`, `FilterChip`, a `Row` or `UserRow` that is one button. A button with a
  look of its own is a `PlainButton`, never a `<button>` that turns itself off while it waits. What takes the place of a
  pressed button takes its focus (`focusOnOpen`).
- Where the answer takes away what the question, the form or a row's menu was opened from, or leaves it off or out of
  sight (a row deleted or decided, a request sent or taken back), the keyboard goes on at what has its place now: the
  row after it, else the one before, else the part of the page it stood in. The web's `Dialog` and `Menu` see to it
  (`useFocusPlace`), `DecisionPlace` for a button pressed in the row itself, and every `PlainButton` and `Button` for
  itself once it is off because nothing is left for it to do (`useOffPlace`: all is read), so nobody who asks says where; a
  dialog whose opener becomes another thing gives its own `finalFocus`. A page left because its thing was deleted says
  so (`oweFocus`): the list it goes back to, or its `EmptyState`, takes the focus.
- The first tap outside an overlay closes it, also in Firefox while a field in it has the focus (the same patch).
- An open overlay keeps the form it opened in until it closes: a phone turned sideways or a window resized
  across the phone width does not turn a sheet into a dialog under the person's hands, nor lose what was typed or
  chosen in it. The next one opens in the form of the width then.

On the web these are kept by the primitives of `components/ui`: `Dialog`, `ConfirmDialog` and `Modal` (a
`Sheet` on phones, Base UI's Drawer), `Popover` (a panel by its trigger, a `Sheet` on phones), `Sheet` (also
full screen, for viewers), `Menu`, `ContextActions` and `SelectField` (a list by the trigger or the pointer; a
`ChoiceSheet` on phones, headed by the menu's required `title`), `SettingsMenu` (settings of one choice each on a
picture, as the player's gear: submenus of radio items, a page per setting in the `ChoiceSheet`); the exceptions
are their `dismissible` prop. Sheets over the map are `MapSheet` (`features/map`): a `Sheet` that leaves the map usable on phones, where
a tap on the map itself is the tap outside.
The app's are its own `MapSheet` (`apps/mobile/src/features/map/map-sheet.tsx`). On a phone both rest at their full height, at which
they open, and at a lower one, and are dragged between the two and on down to close.
Back closes an overlay through `useBackToClose` (`#/lib/overlay-history`), which each primitive calls; the form an
open overlay keeps comes from `useWideWhileOpen` (`#/lib/media-query`).
A question with a third answer (`instead` of `ConfirmDialog`, in both apps; signing out is one) has the three one under the other, the confirmed one first.
So has a form with another way to end it than sending it (`aside` of `FormDialog`: deleting what is edited, a line under
the save), as the app's forms have; a dialog of its own, or a form in a page (the place of a note), lays such answers in the same `StackedAnswers`. In
the app the button that deletes is `RemoveButton`. An answer that cannot be given yet is drawn disabled in its line, so
that no line moves when it can.
A link that is followed (an `<a>` that is pressed, a notification, a path the server handed out: `followLink` of
`#/lib/followed-link`; the page a toast's button opens) closes what lies over the page it opens, and nothing has to be done for it; what the link
itself opens stays, and so does what waits for its answer. Over something unsent it asks
first: what belongs to no page (`OfPage`: the create button's forms, what runs in the background) over the link's page,
where it stays on a no; what goes with its page before that page is left, and a no stays there.
What was open is there again once back leads to the same visit where it keeps itself for that (`useVisitMemory` and
`useVisitSheet` of `#/lib/visit`), as the stories, a list of people and every sheet of the map do.
`e2e/followed-links.spec.ts` checks it.
**Whoever closes an overlay over something unsent is asked, in one place** (`#/lib/unsent`): by Escape, its X, a press
outside, back, a drag or a link. Unsent are words typed in it, which are found by themselves (not a search, nor a field
kept as a draft, `data-kept`), and what was chosen or made in it, which it says with `<UnsentChoices changed>`, as in the
app; `<form.UnsentFields />` says it for every field of a form, choices included, on both clients (the editors of a plan,
a list, a playlist, a term). `keep` adds a third answer where it can be kept. What the code closes, a cancel button
beside the one that saves included, closes unasked.
`e2e/unsent-words.spec.ts` checks it.
`e2e/overlays.spec.ts` checks each way of closing. The lint rule `apps/web/lint/no-hand-rolled-overlay.grit`
fails on a `fixed inset-0` layer (unless it only decorates, `pointer-events-none`) and on `role="dialog"` outside
`components/ui`. The ringing call is a banner its buttons answer, not an overlay.

**A call that rings is seen and answered wherever the person is**: over every page, every overlay and everything that
fills the screen, and so is the screen of the call they are in. The banner hangs where a
page's or a viewer's bar ends, under an SOS that runs there: the way out of what is open and a viewer's other buttons stay
free, nothing under it moves, and the keyboard and the field typed in stay as they were (`useHangsUnderBar` of
`#/lib/under-bar` on the web; what fills the screen and draws a bar of its own, a story's stage or a short's, says
where that ends with `useBar`, and toasts on a wide screen hang under it too). In the app it is an `UrgentCard` (`components/urgent.tsx`), drawn in the window in front as
the toasts are. The call's
screen is a `FullScreenOverAll`. No screen has anything of its own for either. On the web the
banner is in a live region that is always there (`CallHost`), which no open dialog or sheet hides from a screen reader.

**An overlay of the app stands above the keyboard**: the field typed in and the button that sends are both in
view while it is up, and nothing of the overlay lies behind it. One mechanism does it for all of them. Android tells
of the keyboard only in the window that has it, and a sheet or a full-screen modal is a window of its own:
`WindowKeyboard` (`modules/tokuly-window-keyboard`) has `react-native-keyboard-controller` listen there as it does in the
app's, so `components/keyboard.tsx` holds everywhere. The `Sheet` gets lower frame by frame
as the platform lifts it. A form in a sheet is a `FormScrollView`: its fields scroll, and what sends it is its
`footer`, which does not. A list in a sheet has its height from the sheet (`height`, a share of the window), never
from a `style` of its own: the `Sheet` takes from it what the keyboard needs, and the list scrolls in the rest. So has
a form over a list of unknown length (the collections a thing is put in): its title stands still when the list comes,
and its `footer` is at the sheet's foot. The
field typed in is kept whole in view as the sheet gets lower, when a Japanese keyboard
adds its rows of suggestions too (Android follows only the caret): the kit's `ScrollView` and lists do it, in a form or not. Under it there is room for what is said about it and the button that sends it, the
tall one too, or for the next field, its box whole (`ROOM_UNDER`): a field that is in view without that room is moved up as well. On a page, a list
with a field further down than its head stands in a `KeyboardAvoidingView`, which makes it lower. A page's form (`KeyboardAwareScrollView`) does the same, also when
the focus goes to a tall field while the keyboard is up: the whole field has the last word over the library's glide to its caret. What has to be read before the words are sent
(ask's notes under its field, the line of an appeal's refusal and its button) is one part with the field (`ReadWhileWriting`): all of it stands over the keyboard, or the field alone where
all of it has no room. A list over the field typed in, as the comments, keeps its foot on it: the last row in view stays in view as the sheet gets lower, and the
list is back where it was as the keyboard goes (the kit's `FlashList`). One under its field, as what a search finds, keeps its top. Nothing round a field
gets no height, however little the keyboard leaves: Android ends the typing then. The kit
sees to it (`LEAST_ROOM`): what scrolls has it, and `KeyboardAvoidingView` takes what stands under a form as its `bar`,
which squeezes the form to nothing if it is only another child. A `FullScreenModal` ends where the keyboard begins, so what stands at its foot stands
above it; a form in one is a `FormScrollView` too. A question with a field (`ConfirmDialog`) is one too.
A tap counts with the keyboard up, as in a browser: what scrolls is `ScrollView`, `AnimatedScrollView` and `FlatList` of
`components/scroll-view.tsx` and `FlashList` of `components/list.tsx`, and the lint rules `no-bare-scroll.grit` and
`no-bare-list.grit` of `apps/mobile/lint` fail on the libraries' own, which take the first tap to put the keyboard away.
No sheet measures the keyboard itself.
**The page under an overlay stands still**: what is heard of the keyboard in the overlay's window is told only in there
(`OwnKeyboard`, around what a `Sheet` and a `FullScreenModal` draw), so the page keeps the room it had as the overlay
opened. Once the overlay has gone the page is told once: where the keyboard that comes back to its field will stand, or
that none does (the library's patch). A `Modal` of React Native's own has neither: a screen over everything is a
`FullScreenModal`.
After a sheet or a full-screen modal closes the page is as it was before: a keyboard that was down stays down. As
one opens, a field whose keyboard was put away lets go of the focus (`useKeyboardStaysAway`), and while it is up no field
of the page is given it by Android itself (`PageUnder`, the same module), as it would be once a key is typed in the
window on top. A sheet that is gone asks for no keyboard.
Who was typing in the page goes on with the keyboard up, and React Native is told that the field has the focus again
(the same hook): it knows only of the field typed in last, the overlay's, and would put no keyboard away by a tap
beside the field or `Keyboard.dismiss()`. One listener for the whole app waits for that keyboard, and the next sheet takes
it over: none is left behind when the keyboard never comes back.
"Reply" and "edit" in a message's sheet lead to the field with its keyboard up (`focus` of a `ComposerField`, through
`typeOn`): Android shows none for the page before the sheet is gone, so it is asked for then.
`sheet-keyboard.test.tsx`, `list-foot.test.tsx`, `native-sheet.android.test.tsx` and `typed-field.test.tsx` check it, and the flows `timetable` and `plan-extras` save with the keyboard up.
A field that takes the focus as its sheet opens (`autoFocus`) brings the keyboard with it: Android shows none for a
window that has no focus yet, so `NativeSheet` asks again once the sheet is up. A small form of a page whose foot has a bar (the place
of a note) is a sheet of its own, on the web a dialog: under the bar its buttons would be out of sight.

**On the web the same holds in a phone's browser**: the page ends where the keyboard begins
(`interactive-widget=resizes-content` in the viewport of `routes/__root.tsx`: Chrome 108, Firefox 133, Safari
27.3), so a sheet stands on it, a dialog is centred in what is left and `dvh` counts from it. An older Safari
lays the keyboard over the page; there `Sheet` stands on it through Base UI's `Drawer.VirtualKeyboardProvider`,
and Safari itself brings a field of the page into view. No screen measures the keyboard. What floats at the foot
of the page (the primary items, an offer, the small player, the notice of a new version) makes way for as long as it is up (`typing:`), and a
dialog with too little height for its title and its buttons scrolls as a whole (`cramped:`; both in `look.css`).
The buttons of a dialog are its `footer`, or `DialogActions` at the end of a form that is all of it, so they are
in view over a keyboard while the fields scroll. `e2e/overlays.spec.ts` checks it, with a page as short as a
keyboard leaves it.
In a page, the field typed in and the buttons right under it are in view together, also once a Japanese keyboard
adds its row of suggestions: `Scroller` keeps that much room under the caret (`typing:scroll-pb`), the field is brought
into view as the page gets shorter where the browser does not do it (`keepTypedInView`, for Safari; of a field higher
than what is left, the line that is written in), nothing that is brought into view stops behind the bar that sticks to
the top (`Scroller` keeps `--sticky-head` free, which `PageHeader` sets, and a page with a player stuck there), and the box of
`MessageComposer` grows to five lines on a phone, then scrolls. A hint longer than a field of one line ends in "…"
and never makes it taller, and a field that grows with its text (`lib/grow.ts`) measures again when its width or the
typeface changes: else what stands under it is somewhere else after back. A field no form sends has `enterKeyHint="done"`:
its key puts the keyboard away, as in the app, and the page's button is in view again. `e2e/comments.spec.ts` and
`e2e/moments.spec.ts` check it.

In the app they are the primitives of `apps/mobile/src/components`: `Sheet` (the platform's own bottom
sheet, which closes by drag, back and a tap outside), `ActionSheet` for a list of choices, and
`ConfirmDialog` with its `confirm()` for a question asked from a handler, `SelectField` for one choice
among several (the choices in a `Sheet`), and `FullScreenModal` for a screen over everything (the camera,
the trimmer, a photo viewer), whose sheets and questions are drawn inside it. `ActionSheet` is the app's
`Menu` and `ContextActions`: a row's long press opens it. `dismissible={false}` is only for a sheet whose
answer is on its way. A sheet closed by the person over words typed in it and not sent asks before they are lost,
and comes back with them on a no, with the keyboard up and the caret where it was for whoever was typing
(`discardsUnsent` for every question of the kind; the web gives the focus back to the field, so its X takes none): its
fields are `TextField` or the `TextInput` of `components/sheet-text.tsx`, which tell it (`passing` for a search or a
code, closed over unasked), and which keep what is typed until its words are back from a page that keeps them outside the
sheet: React Native's own puts the words from before in between, and an input method loses what it was composing (no
kana could be converted). `no-bare-input.grit` of `apps/mobile/lint` keeps it the only one. One with a height of its own is `py-0` too
(`no-cut-words.grit`): with Android's own padding what is typed was cut off above and below. It is up only while its screen is in front: a link that opens another screen puts it away,
and it is back as it was with that screen. A link that leads to the very page under it closes it, as the person would,
and so does any link where the sheet is of no page (the create sheets, a question of `confirm()`): the page asked for
shows. `followLink`, `openHref` and `openTab` (`features/navigation/tabs-under.ts`) tell every `Sheet`
(`lib/followed-link.ts`); a sheet does nothing for it. A form with unsaved work that a link would close asks over
whatever page is in front, its own or not: through `confirm()`, or a sheet of its own in `LeaveQuestion`
(`components/leave-guard.tsx`). A `FullScreenModal` asks the same, closed by the back button, by the X of its bar
(`ModalClose`) or by a link to the page under it; `UnsentChoices` tells it, or a sheet, of what was made or chosen
rather than typed. A cancel button closes it unasked, as a sheet's does, unless it is the only way out on the screen
(the picture editor, the cut-out): then it asks as the X would. With a screen that is left it goes, and is back with
it, by itself. `stays` is for the one no link closes (the update). A system alert is not used: it looks like no other
overlay of the app and cannot hold an icon, a description or a third choice.

## Messages

- **What was done, or failed, is a toast**: `toast` (said), `toast.success` (done) and `toast.error`
  (what went wrong, in the server's words), over the page, gone by itself, by a swipe
  or as its step is taken. What is said then, or while one leaves, under the same `id` is a new toast that stays its own
  time (the kits do it; no screen keeps a toast open for its answer). A toast never asks anything; a question is a `ConfirmDialog`. The app leaves one with a
  button up no shorter than the person asked of Android ("Time to take action").
- **The same action has the same answer in both apps.** What is said after an action (saved, sent, joined, copied),
  or when something happened by itself (a level reached, a new cell), is a line of the area's table,
  `packages/core/src/<area>/answers.ts`: the key of its words, how it is meant (done, told, warned, failed) and the
  step on its button. A screen says it with `say(TABLE, key, values)` of `#/lib/say` and calls no `toast` of its own
  but `toast.error` with the words of what went wrong (`errorMessage(error)`). What is copied goes through `copyAndSay`
  (`#/lib/clipboard`), and why a button cannot be pressed now, in core's words, through `explain`; what
  core has put into words already (an SOS, a friend's arrival) goes through `tell`. `answers/answers.test.ts` there
  fails when a line is missing in a language, when only one app says it (a line only one of them can say names the reason, `only`), and when a screen of an area
  that has a table says something past it. When a pushed event is worth telling is a rule in `packages/core` as well
  (`quest/live.ts`, `footprints/live.ts`); an app only draws it.
- **A celebration is a card, falling glyphs or a toast, in that order of what it is worth.** It never takes a tap from
  the page but on its own buttons, waits while the person types or has a sheet open, or steps back when they begin (`personBusy` of each app; new cells of the あしあと wait the
  same way), and with reduced motion is a toast. What is urgent (a running SOS, a call that rings) stays whole: the card
  stands under it, in both apps, and under the controls a page or its list begins with (`endOf` of
  `@tokuly/core/toast`, for both). Where toasts hang from the top the card has its place under
  theirs, whether one shows or not, so neither lies on the other's buttons nor moves when the other comes. Where there
  is too little for three toasts one under the other and a card under them, whichever came first has it: a card waits
  while several toasts stand there, and toasts that come while a card is up stand behind each other until they have
  gone (`toastsOverCard`, `cardWaits` of
  `@tokuly/core/toast`, for both). Where the toasts stand at the bottom (a phone's web, and the app where a page plays
  something), the card waits as well while
  what stands on a page's foot (an offer, the map's sheet) leaves too little for it and a stack of toasts under the
  page's controls: it goes up onto none of them for it, and comes once the offer is answered or the next page has the
  room. For a page's own controls, which stay, it does not wait (`cardPlace` of
  `@tokuly/core/toast`, for both). An offer that would come while a card is up waits until that has gone (`useComesToFoot` of
  `#/lib/toast-room`).
- **A toast leaves by its time and lies on no button**, not while it comes or goes either: it fades in and out where it
  stands, in both apps, and crosses nothing on the way. On the web it keeps its place and its shape until it is gone,
  behind another too, whatever goes or opens around it (the patch of `sonner`). On a phone it stands above what is on the bottom:
  such a card, sheet or composer of the web says so with `useStandsOnBottom`. On a wide screen it hangs at the top, under what
  stays there as the page scrolls: the page's bar, whether it sticks or holds its place (`PageHeader` says so itself), the
  word for what arrived (`useSticksToTop` of `#/lib/toast-room`), stuck by then or not, and the bar of what fills the
  screen without a `PageHeader` (a story, a short: `useBar`). It stays where it came while the page under it
  changes, and one that comes later goes by the page as it is then: where more sticks to the top by now, it hangs below
  that and below the toasts that show, in a stack of its own (`startOfNext`; the patch of `sonner`). What happened at once is one message, not one
  toast each; the toast of a request goes when the request is answered (`lib/announced.ts`). A new inbox entry is
  the same toast in both apps: who it is from and what it says, pressed to open it, and a cross to put it away
  ([notify.md](../domains/notify.md#realtime)).
  One that rises over a button of the page while it is pressed does not take the press (`Toaster` on the web).
- **No toast lies on the field that is typed in**, on the web and in the app: where one would, in a tall sheet or near
  the edge the toasts are at, it stands past the field (`clearOfField` of `@tokuly/core/toast`, for both). It is asked
  where the toasts are placed (`Toaster` of each), as the first of them comes, and on the web again as somebody goes into
  a field that one lies on, whose open list counts as the field (`onGoingIntoField`): a form that scrolls or a
  keyboard that goes moves no toast. No screen does anything for it. A field that fills all there is has them on it.
  Past the field they hang in the first room between what is to press there, on the web (`betweenControls`).
- Tab goes through the toasts and on to the page; the focus goes back to where it was only for a toast that leaves with
  it (`patches/sonner@*.patch`).
- **Where a toast does lie on something, a tap goes through it.** It has nothing to tap but its own
  button (a new inbox entry is one as a whole): a tap anywhere else on it is the row's, the button's or the field's under it, as if it were not there. A swipe that begins on it is still
  its own. On the web one that is leaving takes no press but its button's: it would be gone before the finger is up. One that is pressed
  already stays as it is, whoever sends it away, until the press is over (the patch of `sonner`). So no screen moves a control out of a toast's way, and none waits for one to go. It is written once in each
  app: `useGivesTapsOn` of the web's `Toaster`, and the area the app's toasts are laid out in
  (`apps/mobile/modules/tokuly-toast-area`; Android).
  On a phone's web they stand at the bottom, away from what a page begins with; where they or a celebration's card hang
  from the top there, they hang under it too: the header, then the tabs, the search field and the chips under each
  other, for as much as is in view as the first of them comes. The page is not asked: `controlsEnd` of
  `#/lib/toast-room` finds them, tabs by their role and the kit's others by their mark (`STANDS_ON_TOP`). The card and
  the toasts at the bottom share what is left between as they do at the top.
  **No toast lies on what is watched**: where a page of the app plays something (a video, a short, a live stream, a
  clip), they stand at its foot by the rule of a phone's web (`toastPlace` of `@tokuly/core/toast`, for both): over the
  bars and what floats there, over an open sheet, and at the top only over a sheet that leaves them no room. The film
  says so where it is drawn (`usePlays` of `components/stands-on-top.tsx`), for every notice alike.
  On every other page of the app they hang under what stands at the top of the window in front, and lie on none of it: the screen's
  header (its room is kept free where a screen draws its own, or lays its controls over a picture), then the tabs,
  the section's row, the search field and the chips under it that do not scroll away. In a sheet's window nothing
  stands at the top: there they are above the sheet, not on what it asks. No screen does anything for it: every screen of a navigator is in a
  `ScreenTop` (`components/screen-top.tsx`), and `Tabs`, `SectionRail`, `SearchField` and `ChoiceChips` say where they
  stand. Where no header has the page's title (the first run, the gates, signing in and up), the page's own does:
  `Heading` of level 1, with its lead, stands there as a header would. Other controls that stand there are put in
  `StandsOnTop` of `components/stands-on-top.tsx` (the map's; `beside` for a column of them down the right side, which
  the toasts keep to the left of). What scrolls can be scrolled out from under a toast; only what a list begins with
  (its `ListHeaderComponent`: the chips over the news, what goes on now over the chats, a field that says what the
  list shows) has it under it too, for as much of it as is in view when the list stands still. So has what a `Page`
  begins with: its tabs, its search field and its chips by themselves, and the card of the one thing it is about in
  `StandsOnTop` (a circle's, with the button to add people); not the fields of a form. The word for what
  arrived sticks to the top as on the web, and they hang under that place too for as long as its line is there
  (`Sticks`), stuck by then or not. No screen says so:
  every list is `FlashList` of `components/list.tsx` (the library's own fails the lint). **Several stand one under the
  other from the start on a phone, on the web and in the app**, so that each one's own button can be pressed: a finger
  cannot open a stack by resting on it. **A toast keeps its place for as long as it shows**: one that comes takes the
  first free room, and the others do not close up when one goes, so nothing moves under a finger or in a stack that a
  mouse holds open; where a fourth takes the oldest's place, one that is pressed or pointed at goes only once that is
  over, and the time of all of them stands still until then (the patches of `sonner` and `sonner-native`). On its way
  to its place one that comes passes behind those that are there, never between one and the pointer on it. They lie
  behind each other where a sheet or the map's card leaves no room for three (in the app they spread when pulled down,
  until the screen changes) and on wide screens, where they spread when a mouse rests on them. There the newest is in
  front, but one that comes goes behind the one under a finger until that is up. One that waits behind is no taller
  than the one in front, so it never sticks out over the header.
- **A toast is in front of whatever flies over a page** (a thrown stamp, confetti, falling glyphs), whichever of the two
  came first: it has words to be read and perhaps a button, and is gone in seconds, while what flies only decorates and
  is said in words as well. What flies keeps clear of the toasts, so it goes behind one only where the person
  it is thrown at stands there. Where they hang at the top it also makes way for those that come while it is
  in the air; where they come at the bottom, two at once leave most of a flight to be seen.
- **No toast ever covers what is urgent**, at any width, not while it comes or goes and not when a mouse opens the
  stack: the banner of a running SOS (one's own has the button that ends it), a ringing call, the notice that this
  device's stop has not reached the server. Such a surface says so where it is drawn (`useUrgent` of
  `#/lib/toast-room` and `useHangsUnderBar` of `#/lib/under-bar` on the web, `Urgent` and `UrgentCard` of `#/components/urgent` in the app), and the toasts hang under it as under
  the header and open away from it. Whoever needs that button cannot wait four seconds for it.
- **A card that floats over a page takes nothing from it**: while it is up every page, and a talk, can be scrolled
  out from under it, and the page moves neither when it comes nor when it goes (`FloatingOffer` on the web;
  `#/lib/page-end`). **The notice of a new version is such a card, not a toast**, since it stays until it is
  answered (`ReloadOffer`): it is at the foot at every width, where no title and no fixed control is, above what the
  page has there (`noticeOffset` of `#/lib/toast-room`); toasts of a phone stand above it, dialogs lie over it.
  Such a card comes by itself and is in no hurry, so it waits until no toast shows: it would push them from under the finger
  (`useComesToFoot`, for both).
  The app has one piece for such cards, `WaitsAtFoot` of `#/components/urgent` (the new version, the offer of push): over
  the page's bottom bars, the bar it has itself (`useFootBar`) and the small player, one card at a time. Every page's
  end is clear of them (`PageEnd`, in each of the app's scrolling views), and where a page needs its foot itself (a
  talk) the card waits for the next page.
- An error that belongs to a field, a form or a screen is shown there (`TextField`, `FormError`, `ErrorNote`), not as a
  toast.
- **A read that failed is not "not found" and not "nothing here".** Every screen draws a read through `NotRead`
  while `notRead(query)` (`components/ui/not-read.tsx` on the web, `components/page.tsx` in the app; the rule is
  `packages/core/src/query/first-read.ts`): the skeleton while it is on its way, `LoadFailed` when it failed,
  which says what went wrong and offers another try (`TryAgain`, below), `Gone` when it is not there (also when the read came
  without it). An empty state is only for a read that came back empty. In a sheet, a panel of the map or a card
  among others, wherever something stands under it, it is `compact`: a row that fits in the place of
  a list's row, and keeps the room its `loading` had (in the app the one it is given), so what is under it stays. `tools/ci/failed-reads.mjs` fails a screen that waits for a read, or makes a
  list of it, and says nothing when it fails. A part that is an extra to its page may stay away then, and says
  so above the read: `// Unread is quiet: <why>`.
  What the map draws without a panel (pins, trips, an SOS, the ghost) has no place of its own for that: one pill of
  its status line says that some of it was not read, and reads it again (`UnreadStatus`).
- **A button for another try stands until there is an answer.** A page reads again by itself: when the network is
  back, when the person returns to it, when the map comes to rest. TanStack Query forgets the error of a read without
  data as it does, and a button drawn from that error is gone under the finger. So the query client of the web, the app
  and the studio keeps it (`failuresStand`, `packages/core/src/query/failures-stand.ts`): such a read stays
  `isLoadingError`, with `isFetching`, until the next answer or until nobody looks at it any more; a page opened anew
  loads. The button is `TryAgain` (`components/ui/try-again.tsx` on the web, `components/try-again.tsx` in the app), in
  `LoadFailed`, in `LoadMore` and wherever a place draws a failure of its own: given its `reads`, it says that it is
  busy whoever asked, and a press meanwhile joins that read instead of beginning another. What is kept in a store of its
  own (the session, the emoji catalogue, the study timer) says `isFetching` too. The words over the button stay with
  their error (`useSaid`). あしあと asks for another part of the map with another query: `useLayerFailure` carries the
  failure over.
- **What is gone is said one way**: deleted, taken down, over, or not this person's to see is `Gone`, in the same
  words everywhere, since the server does not always tell which. **A reason the server did tell keeps its own words**
  (removed from the group, banned, a private list): `NotRead` says them by itself (`saysWhyNot` in `packages/api`), and
  a screen that draws `Gone` itself for a read hands it the read's `error`. It takes the way on as its `action`; no
  screen has a "not found" of its own. A link or a code that was never good (an invite, a sign-in code) says that instead.
- **What is on screen stays when a later read fails.** The error takes the content's place only when nothing
  was read (`isLoadingError`, never `isError`: that one is also true over loaded rows), or when the server says that
  the thing is not there any more. `notRead(query)` knows both, and `apps/web/lint/no-is-error.grit` fails an
  `isError`. A next page that failed says so under the rows with another try (`LoadMore`, given the query); a re-read
  that failed leaves the rows and says so once, quietly (the app: one toast from the query cache, `lib/query.ts`).
- **A thing opened from a list shows at once what the list holds, and that too stays when its own read fails.** Not
  as `placeholderData`, which is gone once the first read ended in an error, but through `packages/core/src/query/held.ts`:
  `startingFrom` where the row is the whole thing (a conversation), `orHeld` where it is a part of it (a plan).
- **Offline, reads fail at once and say so**, in both apps, and are read again by themselves when the network is back:
  what was read before stays on screen, a page that was never read says it is offline and comes back by itself
  (`NotRead`), also when it was already open as the network went. In the app a read the network swallowed gives up
  after a time. Nothing spins without an end. On the web `useErrorWords` decides between "offline" and
  "failed" for every read, and a page whose code did not arrive says the same. A composer opens without what it would
  like to know first: the server refuses what is not allowed.
- **What an account may not do is not offered as the first choice**, by the rule in `packages/core` that mirrors the
  server's. A choice that is missing says why.
- **The sign that the device is offline has a line the screen keeps for it** (`OfflineLine` in both apps: under the
  header's title, the web's `PageHeader` and the app's `HeaderTitle`; a screen with a header of its own gives it a
  place there). It covers nothing and moves nothing when it comes and goes. It may take the place of a second
  line that can wait (who is online, how many watch, the map's region): on the web `OfflineInstead`, which keeps
  that line's room. The same line says that the page or the server has to be updated first, with a card
  that offers the reload.
- **A page loads a new build by itself only while nobody would lose anything**: text in a field, an open sheet or
  composer, an unsaved editor, an upload, a call (`apps/web/src/lib/page-held.ts`). Work that is not text in a field
  says so with `useHoldPage`. A build that is only newer, while everything still goes through, is offered with a
  card on the pages that are open, once they are looked at again (`apps/web/src/lib/deploy.ts`); they never load it by
  themselves.
- **A write made without a network fails at once and says "You're offline"** (`errorMessage` knows), where its
  other refusals are said; nothing is sent later, unasked. The few that do wait show that they wait and can be
  taken back (`apps/mobile/README.md`, "What waits for the network").
- Android draws a sheet and a full-screen modal in windows over the app's own: the toasts are drawn in the window
  in front (`WindowToaster` in the app's `components/toast.tsx`), by the same rule, so a screen need not know. **A toast
  comes once and at one place**: over a sheet it hangs where it does on the page under it, so that it stands still as the
  sheet opens or closes (what a question's yes did, a refusal of a question then left), and only over a sheet too tall
  for that at the top of the screen. Where the page plays something they are over the sheet, as on a phone's web. The swipe and the button of
  a toast work there too: a swipe that begins on it is the toast's, not the sheet's (`ToastArea`). A form in a sheet
  still puts what it can answer above its button.

Both apps call the same API: `sonner` on the web, `sonner-native` in the app (`components/toast.tsx`). The app
never uses the system's `Alert` for either (`apps/mobile/lint/no-alert.grit`).

## Writing and reading messages

- **Writing a message is the same act in every room.** Talks, communities, comments, the chat of a stream and of a
  watch party, and the answer to a story or a moment are written in one composer per client, `MessageComposer`
  (`components/message` in both apps). A room has no field or send button of its own.
- **The room says what may be sent there; the composer offers exactly that.** What the room does not take is not
  passed, and so is not there: not greyed out, and nothing else moves into its place.
- **Each thing is always in the same place**: 「＋」, a stamp, the words with an emoji in them, coins, then send, or the
  microphone while nothing is written. In 「＋」 stands everything that is chosen and then attached, in the order of
  `ADDS` in `@tokuly/core/message`; a room that takes one such thing shows that thing instead of a menu of one.
- **`line`, `box` or `over`**: at the foot of a room the composer is one row and Enter sends (with a keyboard; Shift+Enter
  breaks the line); in a page the field stands over its buttons, Enter breaks the line and Ctrl+Enter sends.
  Over a picture (a story) it is the one row again, white and without a ground, and what plays waits while somebody
  writes.
- How often one may write is a line over the field, and the wait stands where the send button is (`wait`).
- **The app's field loses a letter typed in the instant it is emptied by Send, and that stays.** React Native empties it
  with `setText`, at which Android drops the keyboard's edits still on their way: 0 of 60 quick letters in a talk and 1 of
  58 in a live chat on a quiet machine, 13 of 114 on a busy one. Emptied in place none was lost, but Gboard wrote its old
  words back 7 times in 57; to cut those from its next edit is a guess that would eat the words of who sends 「はい」 and
  at once types 「はい…」 again, since Android gives no sign to tell the two apart.
- What a message answers, or that it is an edit, stands over the field with its cross; Escape does the same. Editing
  is done in the same composer, with what an edit cannot change left out.
- `@`, `#`, `/` ([the commands of mini apps](miniapps.md#commands)) and `:` are completed by one list (`useComposerField`; the rule is `typingAt` in `@tokuly/core/message`).
  The full-width `＠ａｏｉ` a Japanese keyboard gives is `@aoi` there. On the web it is `SuggestionList`, in a note
  too: it stands beside the field, or in a note beside the line being typed, on the side with room for it, and
  scrolls within that room, also once the keyboard has grown by its candidates (`useListPlace`): it is never behind
  a keyboard or a dialog's foot.
  How much may still be written is shown only near the end, as what is left.
- **Reading a message is the same act too.** One line per client, `MessageLine` (`components/message`), stands in
  every room, in one of three looks: `bubble` between people (a talk, a party), `post` under a thing (a comment, a
  community's reply), `stream` for many small ones (a live chat). The room passes who wrote it, what it says and what
  may be done to it; the line has the frame, the time, the answer button and the menu.
- **One menu, one order, one word for each action.** `LINE_ACTIONS` in `@tokuly/core/message` is the order, the
  `message` namespace the words. An action a room does not have is not passed; it is absent, never greyed out. The
  head of a thread has the same menu (`LineMenu` on the web, `LineMenuButton` in the app). Over the actions it says
  whose message it is and, in one line, what it says.
- **How the menu opens**: 「…」 on the line, beside its time where it is a bubble (over the bubble with a mouse). A long press
  opens it on every line of the app and on a bubble of the web, where a right click does too; letting go of the press
  picks nothing of the menu. A talk's bubble has no
  time over it: by touch it has the long press alone. The keyboard comes to the 「…」 of each message, one stop each,
  and finds the reactions in the menu.
- **An open menu says what is so now** (the rule is `followedMenu` in `@tokuly/core/message`): a message that was
  pinned meanwhile is offered to be unpinned, in the same place. What can no longer be done stays where it was,
  dimmed; what came to be possible is there when the menu is opened again. A message that is gone leaves its menu open
  and says so in it, without moving an entry. For that a room has one menu for all its lines, on both clients: it
  stands around them (`LineMenus`) and says which messages it still has (`holds`), as a line may go before its menu.
- **Reactions one tap away stand over the actions** where the room takes them (`QuickReactions`).
- What an entry leads to (who has read it, reporting it, asking before it is deleted) belongs to the room.
- **What stands around a talk's messages is the same in both clients.** The bars between its head and its messages come in the
  order of `TALK_BARS` of `@tokuly/core/chat`, whenever each of them comes, below [the small player](#talking-by-voice); messages that do not fill the list stand at its top.
- Sending and the room's rules stay with the room; [its words are kept](#words-not-sent-yet) until they go. A secret talk seals what it sends itself; only what a
  person sees and presses is shared.

## Gestures

- **What looks swipeable swipes**: tabs that switch a view, galleries, the shorts feed, stories, sheets.
- **Rows with one frequent action take it by a swipe** (dismiss a notification, archive or pin a conversation,
  delete a draft); the same action is also in the row's menu.
- **A list the person orders is dragged**, by a grip or a long press, with the shared sortable; never by up and
  down buttons alone.
- Timelines pull to refresh.
- A gesture never scrolls or reloads the page behind it, and vertical scrolling keeps working inside a
  horizontal swiper.
- In the app, a control at the side of the screen that is dragged stands in a `DragArea` (`components/drag-area`):
  Android would take the drag for its back gesture. It covers 200 dp of an edge at most: what is taller (a picture
  that is drawn on) begins 30 dp in from the edge instead.
- Every gesture has a visible control that does the same, and gestures come from the gesture libraries of the
  app, not from hand-written pointer handlers.

In the app, the views a `Tabs` rail switches sit in `TabPages` (the platform's pager: a page fills the screen
and scrolls by itself; the view on screen and its neighbours are drawn, and `useIsCurrentPage()` keeps a
neighbour from playing or marking anything seen) or, inside a scrolling `Page`, in `TabSwipe` (the view
follows a sideways drag). A choice of a sort, a filter of one list or a value in a form is not a
view switch: it is `ChoiceChips`, or `Segmented` in a web form ([Navigation](#navigation)). Pagers are not
nested: みる's section switcher switches without a swipe, since the shorts feeds and the live lists under it swipe.

On the web, one choice among a few is never a hand-built `role="radiogroup"`: chips are `ChoiceChips`
(`wrap` for a value in a form, `toggle` where pressing the chosen one again chooses none), a pill
is `Segmented`, and any other look (tiles, cards, swatches, marks) is `ChoiceGroup` with a `Choice` each, all
in `components/ui/choice-chips.tsx` on Base UI's radio group: one tab stop, the arrow keys move the choice,
Space chooses.

A row's swipe is `SwipeableRow`: a swipe to the right takes its `left` action (mark read, pin), a swipe to the
left its `right` one (delete, archive); swiped past the threshold and let go, the action runs with a light
haptic and the row comes back. Its actions are the row's accessibility actions too, and the row's long-press
menu holds them as well. A swipe that removes asks nothing when the web's menu asks nothing. The web has
the same `SwipeableRow` (`components/ui/swipeable-row.tsx`, on `@use-gesture/react`): a finger and a pen
swipe it, a mouse drag selects the row's text as anywhere else and takes the action from the row's menu.
Top-level tabs do not swipe on the web: a sideways swipe from the edge is the browser's own back and forward.

On the web a paged feed or a carousel is the browser's own scroll snapping (the shorts feed, a note's
pictures, the recap, a shelf of stamp packs), so a finger gets the platform's swipe; every element that
scrolls sideways contains its overscroll (`styles.css`), and none sets `touch-action`, so the page still
scrolls up and down from a finger that lands on it. A timeline's pull to refresh is `usePullToRefresh`
(`lib/pull-to-refresh.ts`, the same library), beside the refresh button in its header.

A list the person orders is a `Sortable` (react-native-sortables): an item rested on for a moment lifts with a
haptic and follows the finger, so a tap still taps and a swipe still scrolls; items whose long press opens a
menu, or that hold a text field, are moved by a `SortableGrip` instead (`grab="handle"`). Every item has the
accessibility actions "move earlier" and "move later". The new order is shown at once and saved with the same
call as the web's; a refusal reads the list again.

## Actions on content

Notes, shorts, videos, live streams, clips and community posts share their actions: like or react, comment,
share, save and the more menu are the same components with the same icons, order, colours and wording. The
layout differs by surface (a rail over a short, a row under a note); the parts do not. Comments are one thread
component and one sheet: `CommentThread` inline on a page, `CommentsSheet` over a stage that keeps playing
(`features/comments` in both apps). Every kind of content whose subject takes comments shows them.

An address the server publishes for a comment (`<subject path>?comment=<id>`) opens the thing with that comment in
view, lit, and nothing moves once it is shown. The two components read the address themselves, so a page has to do
no more than mount one: on the web the inline thread shows it (it holds its list until the comment is there) and a
sheet opens by itself; in the app it is always the sheet, since what stands above an inline thread there goes on
loading. An address that leads to a reply (`?comment=` of an answer) shows it first under its comment. A community
thread does the same with `?reply=<id>`.

The set is `ContentActions` of `features/engagement`, in this order: `LikeAction` (a heart, pink once given;
`ReactionBar` where the content takes emoji), `CommentAction`, `ShareAction` (the share sheet, below),
`SaveAction` (a bookmark; a video adds watch later and playlists as entries) and
`MoreAction` (the content's own entries, then report). A row under the content, a rail over a short; `onMedia`
for a dark stage. Both apps use the same names (`features/engagement/content-actions.tsx`).
The emoji under a content stand behind its buttons (under them on a note), so that one that comes moves none of them.
They keep their places while they are on screen (`chipsInPlace` of `@tokuly/core/engagement`): a new
one comes at the end, and one that was taken back stays with 0, to be pressed again, until the content is opened again.
A list of notes is given out once the reactions to them are known too (`withReactions` of `@tokuly/core/notes`), so a note has its height from the first draw; reactions that cannot be read hold no note back.
Content whose like lives in its own domain (a note's like, a video's rating) hands its state to the same
component rather than drawing its own; a video's dislike is an entry of its more menu.

### Saving

- **What a person saves, anywhere, is in one place**: 保存したもの (`/bookmarks`), each thing once, with the kinds
  (ノート, ショート, 動画, ライブ, 場所) as chips to filter by. A new kind of content gets `SaveAction` and, when people will look
  for it by kind, a row in `SAVED_KINDS` (`@tokuly/core/engagement`), never a saved list of its own. A page of one kind
  that shows what is saved of it (the saved shorts, played one after the other) reads the same list.
- **コレクション are the only folders.** A person makes, names, describes and deletes them, puts anything saved into as many
  as they like, and can show one to everybody: it is then on their profile and at `/collections/<id>`, where each
  person gets what they may see of it. お気に入り is a collection everybody has; the star of a place puts it there. That star
  and the bookmark are two things: お気に入り puts it on the person's map, 保存したもの does not. What the star says once
  added or taken off, and the row of お気に入り in a place's collection chooser, say so.
- **Out of a collection is not out of what is saved.** Taking a thing out of 保存したもの takes it out of every collection.
- **あとで見る and playlists are something else**: they are for playing in order, and stay entries of a video's save menu.

### Inviting to a room

- **Inviting somebody to a room is one sheet**, whatever the room is (a group, a community, a watch party, a
  space, a study room): its link with the QR code, the friends to ask in, and who was asked and has not come. It is
  `InviteSheet` of `features/invites` in each app, and nothing else draws an invite link or its QR code. The room's
  own feature hands it an `InviteRoom` (its name, its links, its friends); what the room does not have, or this
  person may not do, is left out and everything else stays in its place.
- **All the links of a room are one list** (`LinksPanel`), in the sheet and wherever its keepers have a page for them:
  a new one with an end, how many it lets in and a note where the server keeps these, each one's terms, who came by it,
  a new link in place of it, ending it. A link is made with `USUAL_TERMS` unless somebody chooses.
- **An invite link opens one landing page** (`InviteLanding`): what the room is, who invites where the server says it,
  and one button: 参加する！, 参加をリクエスト where somebody lets people in, or the way in for who is a member. Signed out
  the button makes an account (or signs in) and comes back to the page. A room that is not for this person says so there
  in its own words. The page of a space and a study room is one (`RoomInviteScreen`, `/join/room/<code>`);
  a visitor without an account is told the kind of room and who invites, and the rest where the room is open to everyone.
- In the app an invite of another Tokuly server says whose it is and opens there (`/elsewhere`): the app is on one
  server at a time.
- The words are the namespace `invites`, the answers `INVITES_ANSWERS`, what a room's links can do `RoomLinks`
  (`@tokuly/core/invites`; `roomLinks` for a room whose links ask nothing more of who joins). A new kind of room is a new `InviteRoom`, not a sheet or a page of its own.
- A friend's invite to Tokuly itself is no room, and is the same page and the same card: `InviteLanding` with 「ともだちになる」
  in place of joining (a request can be taken back there, one's own link leads to where it is shared), and `LinkCard`
  for one's own link.

### Sharing

- **"Share" is the same sheet on every thing, in both apps**: send to a chat, write in a note, put in a story, post to a
  community, copy the link, copy the embed code (a video, a short, a stream), another app (the device's share
  sheet). A menu that has its own share entries lists the same ones.
- **Which kinds go where is one table**, `shareSurfaces` in `@tokuly/core/engagement` (`share.ts`): a plan,
  a space or a study room goes to people only (a chat, a story to one's friends); a story, a moment or a comment to a chat or as a link; a
  note is not offered into a note (that is a quote) nor a thread into a thread. A new kind or a new place
  is a row or a column there, not a menu of its own.
- **What arrives is the thing's link**, which the place draws as the thing's card (below): the receiver
  sees what they may see, whoever sent it. The note, the story and the thread open their composer with the link, so
  the person adds their words and posts as usual.
- **A thing in a story is its card on the story's own ground**, in the size every card has, for as long as a photo
  stays; its time starts once the card is there. A tap on it opens the thing and closes the story, a tap beside it or
  on "not available" turns the page. The composer says under its audience that the card shows only to who may see the
  thing: nothing is asked or refused when the audiences differ. A tile for a story without a picture shows that ground.
- **The embed code is the server's** (`embedCode` asks `/oembed`), so its size and address are decided in one
  place; for a thing not everybody may watch there is none, and the press says so.
- Every share is counted for the thing, by where it went (`RecordShare`); an embed code counts as its link copied.

On the web the entries are `useShareEntries` (`features/engagement/sharing.tsx`), which `ShareAction` and
`useSubjectMenu` list; in the app a menu has one entry, "share", which opens the sheet, as the platform's own menus
do: `useShareSheet` (`features/engagement/share-sheet.tsx`), with the
screens `/share-chat` and `/share-thread` for picking where, and `/stories/new?thing=` for a story.

## Polls

- **A poll looks and works the same wherever it is held**: in a note, a community thread, a live stream and a chat.
  There is one card and one editor in each client, and a new place for polls takes them; it draws none of its own.
- **A tap on a choice is the vote.** Where several can be chosen a tap ticks, and 投票する sends. Whoever may change
  their vote taps another choice, or takes it back with 投票を取り消す; where a vote is final the card says so
  before it is given.
- **Every row keeps its place and its height** through voting, other people's votes and the end: only its bar and its
  numbers move. The rows stay in the order they were asked. What cannot be pressed any more is no button. The card keeps
  its height too: the room for its buttons is there from the start, and one that goes leaves its place (`pollRoom`).
- **A vote is answered in words, in every place alike**, as an answer to a plan is: 投票したよ！, and 投票を取り消したよ when it
  is taken back (`POLLS_ANSWERS`).
- **A vote refused because the poll is over closes the card**, as the news of its end would: the poll is read again, and
  closed all the same where it cannot be (`castVote`; each place has its own vote around it).
- **The card says how it stands** in one line: how many voted, until when, whether several can be chosen, and why there are no
  numbers yet where the place holds them back. Votes come in by themselves. Who voted for what is shown to nobody.
- **Whoever may end it finds 締め切る on the card**, not in a menu. A place that asks first keeps asking.
- **The places differ only in what they take**: how many choices and how long, a question or none, for how long it can
  run, whether several can be chosen, who sees the numbers when. Each is one `PollPlace`, whose numbers are the server's, so
  the editor says what is wrong before it is sent.
- The editor is a box in the composer of the post that asks it (a note, a thread), and a sheet or a dialog of its
  own where the poll is what is sent (a stream, a chat).

| Place | Its poll | Who votes | Who ends it |
|---|---|---|---|
| Note | `NOTE_POLL`, `pollOfNote` | who may see the note; final | its time |
| Thread | `THREAD_POLL`, `pollOfThread` | who may post there; can be changed | its author and the moderators |
| Stream | `STREAM_POLL`, `pollOfStream` | who watches; final | the streamer and the moderators |
| Chat | `CHAT_POLL`, `pollOfMessage` | who may react to the message; can be changed | who may unsend the message |

The model is `@tokuly/core/polls` (`PollView` for the card, `PollPlace` and `checkPoll` for the editor). `PollCard` and
`PollEditor` are in `features/polls` of the web and the app, with `PollDialog` and `PollSheet` around the editor; the words are the
`polls` namespace. The Studio, which only the streamer sees, draws its panel from the same model and words.

## Links to things

- **A link to one of Tokuly's own things is a card of that thing**, under the text that holds it: a note, a
  video, a short, a live stream, a place, a plan, a community, a profile and the rest (the kinds are the
  server's table, [`engagement.md`](../domains/engagement.md#links-to-things)). The card shows what the
  thing is, its picture, its title, who it is by where the thing has a byline (through the identity
  components), and in its corner what is going on with it (これから, いま配信中 or いまやってるよ, 終了): a state that
  comes or goes moves nothing. A date poll's says the days it asks and how many answered. Every card has the same
  size. The first such link of a text gets the card; the address stays in the text. A chat message that is nothing but
  such a link is the card alone.
- **In a line of text the link is the thing's kind and title** (📝 ノート: はじめてのノート), never its address:
  the chat list, the quote above a reply, a pinned or found message, a notification and a push, a search result,
  the title of a thing made from its text. While it is read the line says リンク, and of
  what the viewer may not see only that. In a secret talk the address stays, since asking would tell the server
  what was said. A line the app makes goes through `namedLink` and `textInLine` (`@tokuly/core/link-cards`; a hook
  of each app, `useTextInLine`), one the server makes through `Core::link_names`, in the same words
  ([`engagement.md`](../domains/engagement.md#links-in-a-line-of-text)).
- **The card follows who looks, never who sent the link.** What the viewer may not see, or what is gone,
  is one card that says only that: no title, no picture, and no difference between the two.
- A tap opens the thing inside the app. The card is one control: the name and the picture in it are not
  links of their own. In a chat message a long press on it opens the message's menu, as on the rest of the bubble.
- Every text people write draws it: a chat message, a note and a reply, a comment, a community thread and
  its replies, a profile's bio and long bio, an answer in the question box, the description of a plan,
  a date poll, a video, a channel, a stream and a community, each on the page of the thing.
- An address of this server that names no thing (`/settings`) is a card of the same size with the page's address,
  and opens inside the app.

The card is `LinkCard` (one link) and `TextLinkCard` (the first such link of a text), from
`features/engagement` in both apps. On the web its code loads with the first text that has such a link;
in the app a tap opens the app's own screen for the thing, or the web one where it has none, and a link
to this server in a chat message does the same instead of opening a browser. Which links to ask about is
`firstOwnLink` (`@tokuly/core/links`); the batching and the card's content are `@tokuly/core/link-cards`
(`linkTargetLoader`, `toLinkCard`), and the words for a line (`namedLink`, `textInLine`, `ownLinkAlone`; `previewText`,
`contentText` and `replyText` of `@tokuly/core/chat` take the named link, which `useNamedLink` of
`features/chat` reads in both apps). `e2e/link-cards.spec.ts` (web) and
`features/engagement/__tests__/link-card.test.tsx` (app) check a card for someone who may see the thing
and for someone who may not.

### Links to other sites

- **The card is there with the text and never changes its size.** Before anything is known of the page it
  shows the site's host and the address; the title, the description, the site's name and the picture take
  their places in it when they arrive, now or minutes later. A page that has nothing to show keeps the card with
  its host and address. So nothing above or below it moves, whatever comes of the link.
- **One shape everywhere**: a square picture at the start and three lines of fixed height, 80 px in all
  (`SITE_CARD.row`; the app adds what a larger text size needs). The picture's place is reserved; a picture
  that is missing or fails leaves the site's icon there, or a link mark. Pictures come only through this
  server ([`media.md`](../domains/media.md#link-previews)).
- **YouTube and Spotify play in place**, in a frame the address decides: 16:9 for a video, 152 px for Spotify.
  Nothing is loaded from them until the person presses, and the player takes the same frame.
- **A text has one card**: its first link to one of Tokuly's own things if it has one, otherwise its first link to another site.
  The text alone says which, so the number of cards is known at once.
- **Where**: under the same texts, except these. A secret talk has none, since asking would tell the server what
  was said; an answer of Tokuly Bot, in a chat or on a note, has none, since the server would fetch an address nobody
  chose; a question in the question box has none, since whoever asked without a name would see on their own site that
  it was read.
- A chat message and a note are told when the page was read. The other texts are not: whoever opens one before that asks for
  the rest once, and it takes its place in the card.

`SiteCard` of `features/engagement` draws it in both apps (`TextLinkCard` with the text's `preview`, for the
texts nobody pushes), from `siteCard` of `@tokuly/core/link-cards`, which
turns the server's `LinkPreview` ([its states](../domains/media.md#link-previews)) into lines, picture and
frame; `firstPreview` gives a message being sent its card before the server has it. `e2e/link-cards.spec.ts`
measures that nothing moves through the states, and `site-card.test.tsx` (app) that the frame is one.

## Adding media

- **One way to add media everywhere.** A surface that takes pictures, videos or files opens one sheet:
  撮る (the camera: photo, and video where the surface takes video), ライブラリから選ぶ and, where any file
  applies, ファイル, always in that order and those words. The sheet states the surface's limits before
  anything is chosen: what it takes, how many, the longest video (the server's limit for the purpose), and
  the frame a picture is cropped to.
- **One camera** for every surface: photo and video, front and back, the light where the device has one,
  zoom by pinching and by level buttons (the camera's own zoom where the platform offers it, by cropping
  otherwise), the surface's frame and longest video, counted from when it records, not from the press, and cut to
  length where a busy device stopped late. Its permission explanation comes first, as above;
  where the camera cannot be used it offers the device's own camera and the library. いまの瞬間 and the POV
  camera keep capture screens of their own, since what they take differs; they share the explanation, the
  shutter, the camera switch and the upload path.
- **One editor** after taking or choosing: crop and rotate, background removal (the cut-out) for pictures,
  trim for videos. Each step can be skipped, except cropping to a surface's own frame (a profile picture)
  and trimming a video longer than the surface takes. Several files go through it one after the other.
- Dropped and pasted files go through the same rules and editor as chosen ones.

On the web these are `useAddMedia` (the sheet, the general camera and the editor, given the surface's
`MediaRules`: kinds and the formats the server takes, files, how many, frame, longest video, tools) and, for the stamp maker, `CutoutEditor`;
the capture screens of their own use `LiveVideo`, `ShutterButton`, `SwitchCameraButton`, `CameraPermission`
(the camera's `PermissionNote`) and `useCameraAccess`, and what is not media (a subtitle, a theme) `useFilePicker`, all from
`features/media`. A file input or a camera opened anywhere else in `features/` fails the lint
(`lint/no-file-input.grit`). `e2e/media.spec.ts` takes, chooses, edits and sends on a note and a chat
message.

In the app these are `useAddMedia` (`features/media/add-media.tsx`: the sheet, the camera with its zoom stops,
the editor, which turns and cuts to the frame, and the trimmer, given the surface's `MediaRules`), capturing the
account that opened the sheet and dropping what comes back after another account took over; what is not media
(an import) comes through `pickFile`. いまの瞬間 and its realmoji keep their own camera and use
`pickFromLibrary`. Importing `expo-image-picker` or `expo-document-picker` anywhere else in `features/` fails
the lint (`apps/mobile/lint/no-media-picker.grit`). The cut-out draws on the same canvas on both (`packages/cutout`), in
the app inside a web view, because the phone's own JavaScript reads no pixels: the page is bundled into the
app (`apps/mobile/scripts/cutout-page.js`) and has no network, and the controls around it are native.

## Talking by voice

**One voice session per client** (`@tokuly/core/voice`): a person is in one voice room at a time, whichever kind it
is: a call, a hangout, a room. The session holds the one connection, the microphone, the camera, the shared screen
and the sound; a feature that has a voice room gives it a `VoiceDoor` (what the room is called, how the server lets
somebody in and out, what opens by itself) and opens no connection of its own. Each app says how it connects, asks
and plays in `features/voice`. A connection that is lost comes back by itself, in every kind of room.

- **From one room to another is one step.** Whoever is in a room and enters another, or takes or places a call, is
  asked once, from one call to another too: the question names what they leave and, for a host, what becomes of the
  room. Yes leaves the one and enters the other; no changes nothing, and a call rings on while the question is open. A
  feature asks through `voice.mayLeaveFor`, before it asks for a permission or tells the server.
- **One bar at the foot of every voice screen**, `VoiceBar` of `features/voice` in either app, in one order: the
  microphone, the sound, then the camera, the shared screen and the change of camera where the room has them, then
  what is the room's own (reactions, its menu), and leaving at the right end. A listener of a room has the raised hand
  in the microphone's place. While somebody is outside, the way in (`VoiceEntrance`) stands where the bar will be. How
  the connection is, and sound the browser holds back, are said over the bar.
- **Who talks is a `VoiceTile`** in every room: the face or the picture, an outline while they are heard, the name with
  a muted microphone, the role as a mark. What only one kind of room has is around the tiles: a room's stage and
  listeners, a group's page, a call's ringing and time.
- **One small player**, `SmallPlayer`, while somebody is elsewhere in the app: the way back, the microphone and
  leaving, the same for a call, a hangout and a room. It is not shown on the room's own screen. Over a page it stands
  above the bars at the bottom; on a page that is read from its top and has a field at its foot (a thread), above that
  field, with room under the last line to scroll it clear (the app's `useFootBar`, `STAYS_CLEAR`). A page whose foot is
  in use up to the edge (a talk's or a live chat's newest lines and the field, the answer to a story, what a short is)
  says so, and it hangs under what stands at the top there, at the left of that page
  (`useKeepsFoot` of the app's `components/stands-on-top.tsx`; `useHeadOfPage` of `#/lib/under-bar` on the web).
  **It has one place for as long as the page is open**: what the page says is its head is there from the first frame,
  while it loads too, and has one height (the title of a live's chat, the tabs of a watch party). A watch party is one
  page from its invitation to its goodbye: `PartyFrame` keeps the tabs' place while one is not in it. What comes and
  goes under the head (a pinned message, gifts, a poll, a raid, the bars of a talk) lies below the player and moves it
  nowhere, toasts and a celebration's card below that, and nothing moves up when the call ends. Where nothing lies
  there, the first line begins below the player: `UnderHead` of both (`components/under-head.tsx`) puts the one or the
  other there; where nothing ever lies over the lines (a party), they take that room themselves (`useRoomUnderHead`).
  What is read stays where it is while something
  comes or goes over it (`useLinesStay` on the web; the app's lists stand on their foot). In what fills the
  screen (a photo, a story, the camera), where the bottom is a player's or a tool's, under the bar on the left, and
  toasts and a call that rings come under it (`StaysOver` of the app's `components/urgent.tsx`; `useFullScreenPlace`
  of `#/components/ui/full-screen` on the web). A sheet or a dialog lies over it, as over the page. A room's long name
  takes a second line before it ends in "…"; the buttons stay whole at the end, as on the banner of a call that rings,
  where the caller's name and the group's do the same. On the web, where a browser may hold the sound back until it is
  asked for, the button that lets it out has its place for the whole call: the microphone and the way out stay where
  they are once it has nothing more to do.
- **Where the sound comes out is chosen in every voice room**, beside the microphone: the app's `AudioButton`, the
  web's `DevicesDialog`, which has the microphones too.
- **After a call that was taken from a room, a toast offers the way back** into it, in one tap.

## Permissions and the first run

- **Our explanation comes before the system's prompt**: what is asked, why, and what works without it. The
  system prompt opens only from a tap on that explanation, never when a screen opens.
- **Nobody else waits for the answer.** What a call needs is asked before the server hears of it: an incoming call
  rings on, for the caller too, until the microphone is allowed; without it the call is not taken, and can still be
  declined. What only one device needs (Bluetooth for a headset) is asked from where that device is chosen, while
  it is connected (the app's `AudioButton`, in every voice room), never on the way in.
- **A refusal is a state, not an error**: the screen says how to allow it later (the app opens the system
  settings; the web names the steps for the browser) and offers what works without it.
- **After signing up, a short first run** sets the picture and name, offers location sharing, notifications
  and finding friends, one step a screen. Every step can be skipped, the flow is never shown twice, and each
  step stays reachable from the settings. Consent follows [`mobile.md`](mobile.md). The steps are
  `FIRST_RUN_STEPS` (`@tokuly/core/session`); each app's `FirstRunGate` (`features/settings`) shows them
  in place of the app while sign-up's `startFirstRun` mark stands, and the same cards stay in the settings.
- **The web leads to the app on a phone**: at a calm moment, dismissible, it offers installing it to the home
  screen and, where the server names a store address or the APK, the app beside it (which comes first is
  `PREFER_PWA`, `features/pwa/install-offer.ts`); and beside any feature that works better or only in the app,
  that feature's own offer of the app (where each appears: [`geo.md`](../domains/geo.md#behaviour) for
  location).

Both apps keep these with the same names in `components/permission.tsx`: `askPermission(kind, words)` for a
feature that needs a permission from a tap (true at once when it is allowed; otherwise our explanation in a
dialog, then the system's prompt from its button; already refused, the way to allow it, answering false),
`usePermission(kind)` for a screen that shows the state as it changes, and `PermissionNote` for a screen with
nothing to show without it (a camera): the explanation or the refused state in the page. A feature may pass
its own `title`, `reason` and `fallback`; the general words are the shared `permissions` namespace. Below
them is the device's module, the only code that reads permissions, asks the system or opens its settings:
`lib/permissions.ts` on the web (with `currentPosition`, `watchPosition` and `userMedia`, the calls whose first
use prompts, and the steps per browser, `browserFamily`), `platform/permissions.ts` in the app (with
`openPermissionSettings`). An explanation card a feature draws itself (sharing the position, turning push
on) calls that module's `requestPermission` from its button. The lint rules `no-permission-request.grit`
(`apps/web/lint`, `apps/mobile/lint`) fail on the platform's calls anywhere else; `e2e/permissions.spec.ts`
checks the explanation, a later and a refusal.

On the web `PermissionHost` draws the question. A full-screen layer that can open in the same moment as a question
(a call) holds a `PermissionHost` of its own, told what it is `over`: two modals side by side hide each other from
screen readers, one inside the other does not.

## The two apps

The app is the web made native ([`product.md`](../product.md#rules)): the same areas, names, order, icons and
states, laid out the phone's way. A primitive that one app has, the other has under the same name with the same
behaviour (sheet, dialog and confirm, menu, tabs, choice chips, toast, sortable, identity, permission, skeleton,
empty state), so a
screen can be carried over by reading it. In the app, a sticker-outlined block is a `Card` (a quiet one a
`Panel`), a label over a control is a `Field` (`TextField` is one), a number in a range is a `Slider`, and the
end of a paged list is `LoadMore` (`loadMore(query)` for a list's `onEndReached`).

**An app screen has everything its web page has**: every action, every entry of its menus, every fact it states,
and its loading, empty, failed and offline states. What the web says in a dialog the app may say in a sheet or a
screen of its own, but no row of the app names the web as the place where a thing is done. What stays on the web
is the short list of [`product.md`](../product.md#web-only). A page that gains something gains it in both apps in the
same change.

**A day and a time are chosen on the platform's picker, in the theme's colours** (`PickerSheet`). On Android these are
Material 3's calendar and clock through `@expo/ui`, given the tokens as Material's colour roles
(`components/picker-sheet.android.tsx`), so an account's own accent and theme reach them. A birthday, years away, keeps
the platform's wheels. They speak the app's language, also where the phone has another: the choice is Android's per-app
language (`modules/tokuly-app-language`), one with the choice in the phone's settings. The clock counts 24 hours or
AM and PM as the language writes a time (`writes24Hours`).

**The system's bars of the app are in the theme of the app**, also when the theme changes while it is open, **and light
over what is dark whatever the theme**: a photo, a video, a story, a camera, a call. Both are said in one place,
`SystemBars` (`components/system-bars.tsx`): `StatusBar` (`expo-status-bar`) and `NavigationBar` (`expo-navigation-bar`: the
bar with the three buttons, which Android draws on a ground of its own). `app/_layout.tsx` draws it for the app and
`FullScreenModal` for its window; a dark surface draws `<SystemBars on="dark" />` inside itself, and what it covers has
its bars back as it goes or as another screen comes in front of it. `DarkStage` does it by itself; `bars` says which
lie on it where a header is above it (`bottom`) or the tabs are below as well (`none`). A sheet, which the system draws,
has the bars of its own colour. **No control lies under them**, a player's own included: a film full screen stands
clear of the navigation bar, and so does what waits in its place (`MediaViewer`). Android 11 to 14 heeds only one of two ways to say it once that way was used, so
the two libraries that used the other are patched to use the same as React Native
(`patches/react-native-keyboard-controller@*.patch`, `patches/expo-navigation-bar@*.patch`): without it a bar stays in
the theme the app started in.

**The app turns with the device**, where the person chose neither light nor dark: at once while it is open, and before
it is seen when the device turned behind it (`apps/mobile/modules/tokuly-appearance`: Android tells an activity in the
background only as it is back). A start shows the splash, in the theme chosen in the app (`startIn`; before Android
12, and on iOS, in the device's), until the app can be drawn in the account's: no empty window between them (`Shown`
in `app/_layout.tsx`), and the window's own ground is dark in the dark (`withDarkWindow` in `app.config.ts`). The web
reads the browser's at its first paint and follows it (`lib/appearance.ts`, `features/settings/background.tsx`).
