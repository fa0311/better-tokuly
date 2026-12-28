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

- **The software, not a service.** Tokuly is open source and anybody may host it. Running a server is its
  operator's: their law, their registrations with authorities, their contracts with payment and other providers,
  their staff and their costs are outside this project, and no feature waits for an answer about one operator's
  business. What the project owes operators is the means: a limit or an age that a law or a provider may set
  differently is a setting with a default, what an authority may ask for is recorded, and
  [`docs/operate/`](operate) says what each is for. Reason: a rule built for one operator's situation is wrong
  for the next one.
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
- **One Tokuly for every age.** The same features, the same settings and the same defaults for everybody; the
  defaults are chosen once, for a high-school student using Tokuly with friends, and are everybody's. Nothing
  compares two people's ages and nothing depends on another person's age: who reaches a person, and who sees what
  they post, is decided by that person's own settings (audiences, the locked account, who may message, blocks),
  the same at 15 as at 30. No screen and no answer of the API uses or shows another person's age; the birth year is
  never shown. A birthdate is what a person says, so a limit by age binds honest people only, and a line at a
  birthday runs through the middle of a class: Tokuly has no such limits. What age does decide is short, and each
  is a rule about one's own account:
  - the minimum age, 13: sign-up refuses below it;
  - adults-only content is not shown to anybody under 18, or without a birthdate: left out of lists, search,
    recommendations and the map, and its address says in one line why it does not open. Whoever posts may mark
    their own content adults-only; moderation may mark it;
  - money, where a minor's agreement can be cancelled: under 18 there is a ceiling on what is spent in a month, and
    earnings are kept and paid out from an age the operator sets, 18 by default
    ([why](domains/wallet.md#payouts-and-age)). Earning them, by gifts or by sales, has no age.

  A birthdate can be corrected by the person; only a correction across one of the ages above (the minimum age, 18, the
  age for payouts as the operator set it) is decided by a moderator. Nothing else happens on a correction.
- **A place on something belongs to that thing.** What a person puts on the map themselves (a post, a story, a
  moment, a check-in, a plan, a stream) is seen there by whoever may see the thing: its own audience, nothing else.
  Ghost mode is about the live position, not about what one chose to show; while a person hides their position from
  everybody, the composer's "on the map" starts off, and they may turn it on. What Tokuly records by itself (stays
  at a place, trips, footprints) follows the live position as it is shared now: who sees the person on the map now
  sees where they have been, and who does not, sees none of it. A block, an unfriending and a deletion take a
  thing off the other person's map at once, as they take away the thing. Others never get a route to the door of a
  private place ([`docs/domains/geo.md`](domains/geo.md#where-things-happened)).
- **Uploads are screened on this server**, and so are the pictures and videos that posts and accounts of other servers
  bring. Every picture and video is compared with the operator's list of known
  illegal pictures, private ones included, and scored by a model on the server itself; no picture goes to a third
  party for it. What is sent in a secret talk is not screened, because the server cannot read it; a report from a
  member is the only way it reaches a moderator, with its files only when that member leaves them in, told who will see them. What everyone may come across is not shown before that, and what is withheld cannot be used anywhere. What
  the model thinks counts only when its owner shows the picture to people they did not choose: in private content, and
  for an upload that is not used, it opens no case, hides nothing and no moderator sees it; it only keeps the picture
  from an AI service that Tokuly Bot would show it to. When something private is
  opened to everyone and that is refused, the people who saw it before still do. The owner may learn before
  posting that a picture can go to friends but not to everyone yet. Whoever uploaded something that is withheld is
  told so and hears the outcome, and only people decide ([`docs/domains/media.md`](domains/media.md#screening)).
- **Third parties never get internal IDs unasked.** A mini app's bridge and a bot get a per-app pseudonymous ID with at
  most a display name and avatar and no handle. Tokuly's IDs reach an application only with an API scope the person
  allowed, and the question says so. Federation publishes only the `@handle@host` address
  the person opted in to publish, with a random actor ID.
- **A mini app reaches what every OAuth application reaches**, by the same scopes, the same question and the same tokens
  ([mini apps](develop/miniapps.md#scopes-and-consent)): developers learn one way in, and people one place to end it.
- **Bot consent.** Other people's words, the pictures they sent, and what they show their friends in the app (a
  timetable, where they are and what they are doing on the map, places they made), reach an AI provider only with their consent, and a member's
  settings are never visible to the group (silence, with a hint shown only to that member). Consent is a yes the person gave to
  the question, at any age; a default, an age or silence is none. Translating a message someone else wrote sends
  their words too. The question says plainly what the yes covers: whoever they talk with can have an AI read their
  messages in those conversations and show Tokuly Bot a picture they sent there, whoever asks Tokuly Bot below their note
  shows it that note while everybody who sees the question sees the note too, and a friend can ask Tokuly Bot about what they show that friend, through a provider
  that person chose. It is asked where it first matters (a
  conversation in which an AI was used and their messages were left out), once there, and in the AI settings;
  whoever used the AI learns that messages were left out, never whose or how many, and a block reads the same.
  A yes is used only while the person can take it back (not while the account is too young, suspended or waiting for
  its address to be confirmed) and means to stay (not once its deletion is scheduled); nobody is asked then either. The
  same holds for what they agreed to for their own talk with Tokuly Bot, which answers nobody who is shut out. What
  an AI provider was already sent cannot be taken back. A picture goes only when somebody shows it to the bot, as a copy
  without where and with what it was taken, and only once screening found nothing in it: one that may be for adults only
  goes to no AI service, whoever asks. What an AI remembers about a person is off until they
  turn it on, is about nobody else, and is all in a list they can change and delete.
- **Coins in store builds.** Whether store builds sell coins (store billing, or no purchase entry) is decided before
  the first store release; no store build sells them without that decision.
- **The app is the web made native.** Every user-facing feature the web has, the app has too, at the same level of
  finish (uploading videos, going live from the phone, buying coins included). A web feature without its app
  counterpart is a gap to schedule, not a choice. Android is checked first. `tools/ci/client-calls.mjs` fails a
  pull request after which one of the two calls something on the server that the other does not, unless
  [`client-calls.json`](../tools/ci/client-calls.json) names it with its reason; the rules every mobile feature follows:
  [`docs/develop/mobile.md`](develop/mobile.md).

### Web-only

The list is short and fixed: the deck, the command palette, the API explorer, and the admin and
developer pages. Nothing else stays web-only.
