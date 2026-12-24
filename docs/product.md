# Product

Tokuly is a super app with a live map of your friends at its centre: location sharing, chat, notes, video, live and
shorts. It is a rebuild of the original Tokuly, modelled on Bump / Zenly. What each domain does:
[`docs/domains/`](domains/).

## Who it is for

- **High-school students and Gen Z in Japan first.** School life, friend groups, 推し活, streaks, anonymous
  questions, study sessions, hanging out in voice rooms. Playful by default (the ドパガキ度 setting scales how much),
  safe by default: friends-only audiences, ghost mode, reporting on everything, anonymity that never shields abuse
  from moderators.
- **Every generation.** Nothing requires knowing the slang; families use the map, places and safety features
  without touching the rest.
- **Engineers.** Every feature is an API (Connect RPC / gRPC) with personal tokens, OAuth apps, bots and webhooks;
  custom emoji, rich text markup, themes, keyboard-driven screens; self-hostable with one `docker compose up`
  ([`docs/operate/`](operate/)).

## Inspirations

The original Tokuly (everything it had), Bump / Zenly (the map), LINE (chat, stamps), Instagram (stories, close
friends, photo grid), Twitter / X (timeline, quotes, trends, communities, audio rooms), Misskey (custom emoji,
reactions, markup, antennas, channels, clips, federation), YouTube / Twitch / TikTok (video, live, shorts), BeReal
(POV, the daily moment), 質問箱 / Gas (anonymous questions, compliment polls), Studyplus (study logs), 調整さん
(date polls), Discord (communities, always-on voice rooms).

## Rules

Every feature, in every app and every domain, follows these.

- **Parity.** Every feature of the original Tokuly is carried over. Look and implementation are free: this is a
  rebuild, not a clone.
- **UI copy** is Japanese first, English second, in a casual, friendly, exclamatory voice (「ともだちと位置情報共有を
  楽しもう！」). The voice is the plain one with よ and ね (「保存したよ」「もう一度ためしてね」),
  never です / ます, errors, settings and the admin and developer pages included; with several sentences in a row, not
  every one ends in よ. What stays polite: legal text, mail bodies, the permission prompts of the operating system, and
  the notice that tells a person of a decision against them (a warning, a removal, a suspension). One word for friends,
  ともだち (never 友達), and the full-width ！ and ？ in Japanese sentences, so screens read as written by one hand. A
  notice the server sends (inbox, push) names a person with さん (「はるさんがコメントしたよ！」); buttons, menus and
  toasts of a screen may use the bare display name. `packages/i18n/src/copy.test.ts` checks the catalogues and the
  server's notices. A short label in a narrow card is worded so that no single character is left alone on a line.
- **Minors.** What is protected is unknown adults reaching minors, not minors meeting each other or people they met
  in person, so that junior-high and high-school students can find their classmates. Three bands by the age today:
  13–15, 16–17 and 18 and over; an answer under 13 makes the account "too young": it can only read why, say that the date is wrong and delete
  itself, and sign-up refuses it. An account without a birthdate is protected like 13–15 and meets no stranger.

  | | 13–15 | 16–17 |
  |---|---|---|
  | Added by QR code, invite link, bump, nearby (in person) | always (strangers nearby or bumping: minors meet minors only) | same |
  | Found by search and friend suggestions; friend requests, direct messages, direct notes, calls | from any minor, within their own settings; from adults only as friends of friends | same |
  | Joining a group chat by its link, and others joining one they are in | from any minor; an adult and a minor only as friends or friends of friends, whichever was there first: a link goes to people nobody in the group has met. To an adult it is a link that does not work, as an expired one, and as one of a group with an adult who chose the same for themselves (who can join their groups by a link) | same |
  | Turning on disappearing messages in a conversation with them | any minor in it; an adult never, a friend or relative included: what an adult writes to a minor stays where the minor, and a report, can find it. To the adult it reads as a person who allows it to nobody (who can turn it on in their chats). The minor may turn it on, and off | same |
  | Address-book matching, follow suggestions | minors only | same |
  | Following, follow requests | from any minor, within their own settings; from adults only as friends or friends of friends, locked account or not (a follower reads what is posted for followers, the audience the band limits a minor to); follows made before the rule stay for the minor to remove, those made while the account counted as an adult's end when its birthdate changes to a minor's. A locked account does not refuse: the request looks like one nobody answers yet and never reaches the minor | same |
  | Mentions in notes, shorts and comments | from any minor; from adults only as friends or friends of friends: another adult's `@handle` links like any other and does not reach the minor (they are not told and it is not among their mentions, a reply in their own thread included) | same |
  | Question box open to everyone | any minor; adults only as friends or friends of friends (to other adults, and signed out, it reads as a box for friends only): an anonymous question is a message all the same | same |
  | Locked account | by default (can turn off) | not by default |
  | Notes | for followers at most (a public note is posted for followers, so never listed in timelines, search, trends or recommendations); what was posted before keeps its audience, but the timelines for everyone, hashtag pages and trending notes show it to followers and friends only | for followers by default; may post publicly and be listed |
  | Shorts, videos, live streams | for followers at most (public, no-feed and unlisted are posted for followers, so never listed; a friends' video is not opened to whoever has its link); what was open to everyone before reaches followers and friends only, by its link and on the channel too, read each time (so it opens again by itself at 16), and trending, recommendations, hashtag and sound pages and the directories of live streams leave it out. What waits for its time (a scheduled note, a scheduled video, an upload still processing, a planned stream) is settled again when it goes out | may post publicly and be listed |
  | Audio rooms, study rooms, communities, playlists, note lists, note clips and note channels they open | never open to everyone: a public room is opened for friends, a community is hidden (invite only), a public or unlisted playlist is for followers, as a video is, a public note list or note clip is kept for its owner, and there is no note channel to open (a channel is read and posted into by anyone); a thread they post in a public community is never listed in search; a playlist opened before reaches followers and friends, as a video does; the rest they opened before keeps its audience (a community until its next edit), but nothing of theirs is found in search, and the lists for everyone (the community directory, trending and school communities, live and upcoming rooms, public study rooms) leave it out | may open them to everyone |
  | A stamp pack for the store, a custom emoji for the catalogue, a mini app for the store | not submitted (`PUBLISHING_NOT_ALLOWED`): each is offered to everyone with its maker named and has no narrower form; what was submitted earlier is not approved, and no emoji is credited to them; a pack already in the store is not edited (stamps can be taken out of it, and it can be unpublished), and a bot with something in the store or the catalogue is not handed to them; personal stamps and drafts stay theirs | may submit them |
  | Answers in the question box, and the fields and Q&A cards of the profile | an answer for everyone is stored for friends; a profile field or card set to public reaches followers and friends only and stays out of search and tag suggestions (read each time, so it is public again from 16) | public as chosen |
  | A listed community or a public room handed to them | not handed over (`NEW_OWNER_NOT_ALLOWED`, `NEW_HOST_NOT_ALLOWED`); a community that falls to them when its owner's account is deleted becomes hidden, and a public room whose host stays away passes only to a co-host who may host one | may take them over |
  | A place of their own on the map (under 18) | a public place is stored for friends, on creation and on every edit: it tells where they go, as a place tag does; one stored as public before (or before the birthdate changed) is kept and shown to friends and the owner only, everywhere it is read and in search, until they are 18 | same; public as chosen from 18 |
  | A video channel | allowed: it is the container for videos, shorts and streams that reach their followers at most (row above), names its owner to friends only and is not found in search; is not recommended; its page opens for everyone who has its address (name, handle, pictures, subscriber and view counts), with the description and the links for followers and friends only (read each time) | as for everyone |
  | A clip they cut from someone's stream or video | belongs to the source's audience, as every clip, and so does a short posted from it (when the source's owner is under 16: their followers and friends); who cut it is told to friends and the owner of the channel only (read each time) | everyone is told who cut it |
  | A watch party they host | no guests by link (`allow_guests` is stored off); one that let guests in before keeps them until it is turned off, and one that passes to them from another host is turned off then (guests already in stay) | guests as chosen |
  | The activity log on their profile | friends only, public entries included (read each time) | public entries for everyone |
  | Comments, and replies in communities | as everyone's: a comment is addressed to the audience of what it stands under, and that audience was settled by the thread's owner, by the rows above when the owner is under 16; narrowing one voice in it would only leave a gap in the conversation | same |
  | Location | footprints reach friends only, whatever the setting; nearby discovery and "show on the map what I post" (where they were, on anything they post, moments and trip recaps included) are off by default, for an account without a birthdate too, and nothing turns them on but the person: not an earlier yes to the location on moments, not a birthdate that makes them an adult; a birthdate corrected to under 18 turns the latter off and deletes the positions recorded while it was on; the live position reaches friends only once the minor turns sharing on (the first run asks): until then friends see nothing even when the device reports, so it never rests on one client having asked; accounts that already shared keep what they have | same |
  | A place tag on a note everyone sees | a public note is posted for followers, so it keeps its place | refused (`PLACE_NOT_PUBLIC`), on posting and when a note is made public, rather than dropped unseen; notes for followers and friends keep it; a place already on a public note (tagged before the rule, or before the birthdate changed) is kept and shown to the author alone until they are 18: a place told to everyone would reach further than footprints do |
  | Money | a monthly payment limit; no paid gifts received on a live stream | same |
  | Other servers and apps | no federation and no posts from other servers; a friend cannot hand them to a mini app | same |
  | Other | by default, push previews name the sender only and AI does not use their messages (nobody's, until they say yes: "Bot consent" below); the birth year is never shown to everyone | same |

  The bands decide nothing else: comments, and joining audio rooms, study rooms and communities, follow their own
  audiences, the locked account and blocks, the same for every age.

  **Nobody is told who is a minor.** What an adult is kept from because of someone's age looks exactly like
  something adults do every day, on every screen and in the API, and nothing announces it beforehand. A new limit for
  minors therefore says nothing at all where it can (a mention that links and tells nobody, a follow request that
  waits), else it reads as what most adults have chosen (a question box for friends only), else as a setting anyone may
  use to the same effect (who can follow you).

  Defaults are decided from the age on the day the birthdate is given and stored, never recomputed: turning 16 or 18
  unlocks nobody. The limits follow the age today: turning 16 lifts the 13–15 ones, turning 18 the others. Every
  person-to-person decision is the reach policy's, one table in code
  ([`docs/develop/backend/cross-domain.md`](develop/backend/cross-domain.md#reach-policy)); details:
  [`docs/domains/identity.md`](domains/identity.md).
- **A birthdate can be put right, not used as a switch.** Who has none gives it once, freely. After that the person
  corrects it themselves once, and only where it moves them across none of the lines 13 (the minimum age), 16 and 18,
  nor closer to one still ahead: under 18 they make themselves younger alone, never older, or a date chosen one day short
  of 18 would make them an adult tomorrow.
  Everything else, in either direction, is a request with their reason that a moderator decides; one waits at a time,
  and after a refusal the next one may come in 30 days. While it waits, the stricter of the two dates applies to them
  everywhere; the screen says so before they send it.
  - *Found to be a minor*: the account has at once the limits and the defaults of one that gave the date that day.
    What unknown adults began with it ends like something anyone does every day: their follows, and what they
    still wait for an answer to (follow, friend and message requests, questions in the box).
    Friends, friends of friends, friend requests by the person's own QR code or invite link and conversations the
    person accepted stay.
  - *Found to be an adult*: nothing turns on by itself; the settings stay as they are and can now be changed. What the
    account began with minors while it counted as one of them, and an unknown adult could not begin today, ends the same
    way: its follows, and what it still waits for an answer to. Friends, friends of friends, friend requests by the
    minor's own QR code or invite link and conversations somebody accepted stay. A request after nearby discovery or a
    bump ends in both cases: strangers meet that way only as minors among themselves, or adults.
    This follows a moderator's finding only, not a birthday.
  - *Nobody else learns of it*, neither the change nor that one waits: the birthday friends see stays the one on
    record until it is decided. Which date was replaced by which is kept for a moderator with a case about that person
    and in the person's own data export, nowhere else.
- **Where someone was follows where they are.** What a person does may say where they were (a post, a stream, a
  check-in, a trip's recap, a stay at a place). A friend is told only if they saw the person precisely when it happened **and** the
  person does not hide from them now. Hiding (blurring, unfriending, blocking) works at once, on what was posted before
  too. A phone that falls silent takes nothing back, and neither does freezing, which promises that the friend sees
  just that: what they had seen stays, and nothing new is added. Lifting ghost mode, unfreezing, unblurring, becoming friends or being
  unblocked never reveals what was posted meanwhile. Others never get a route to the door of a private place. What is
  deleted or no longer for a viewer is off their map at the next look
  ([`docs/domains/geo.md`](domains/geo.md#where-things-happened)).
- **Uploads are screened on this server.** Every picture and video is compared with the operator's list of known
  illegal pictures, private ones included, and scored by a model on the server itself; no picture goes to a third
  party. What everyone may come across is not shown before that, and what is withheld cannot be used anywhere. What
  the model thinks counts only when its owner shows the picture to people they did not choose: in private content, and
  for an upload that is not used, it opens no case, hides nothing and no moderator sees it. When something private is
  opened to everyone and that is refused, the people who saw it before still do. The owner may learn before
  posting that a picture can go to friends but not to everyone yet. Whoever uploaded something that is withheld is
  told so and hears the outcome, and only people decide ([`docs/domains/media.md`](domains/media.md#screening)).
- **Third parties never get internal IDs.** Mini apps and bots get a per-app pseudonymous ID with at most a display
  name and avatar, no handle, and no minors' data beyond that. Federation publishes only the `@handle@host` address
  the person opted in to publish, with a random actor ID.
- **Bot consent.** Other people's words reach an AI provider only with their consent, and a member's settings are
  never visible to the group (silence, with a hint shown only to that member). Consent is a yes the person gave to
  the question, at any age; a default, an age or silence is none. Translating a message someone else wrote sends
  their words too. The question says plainly what the yes covers: whoever they talk with can have an AI read their
  messages in those conversations, through a provider that person chose. It is asked where it first matters (a
  conversation in which an AI was used and their messages were left out), once there, and in the AI settings;
  whoever used the AI learns that messages were left out, never whose or how many, and a block reads the same.
  A yes is used only while the person can take it back (not while the account is too young, suspended or waiting for
  its address to be confirmed) and means to stay (not once its deletion is scheduled); nobody is asked then either. What somebody answered while
  under the minimum age never counts, also after the 13th birthday or a changed birthdate: they are asked anew. The
  same holds for what they agreed to for their own talk with Tokuly Bot, which answers nobody who is shut out. What
  an AI provider was already sent cannot be taken back.
- **Coins in store builds.** Whether store builds sell coins (store billing, or no purchase entry) is decided before
  the first store release; no store build sells them without that decision.
- **The app is the web made native.** Every user-facing feature the web has, the app has too, at the same level of
  finish (uploading videos, going live from the phone, buying coins included). A web feature without its app
  counterpart is a gap to schedule, not a choice. Android is checked first. The status per route:
  [`docs/develop/mobile-parity.md`](develop/mobile-parity.md); the rules every mobile feature follows:
  [`docs/develop/mobile.md`](develop/mobile.md).

### Web-only

The list is short and fixed: the deck, the command palette, the theme editor, the API explorer, and the admin and
developer pages. Nothing else stays web-only.
