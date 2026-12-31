# chat — DM, groups, calls

Crate `tokuly-chat`, migrations `0600`–`0650`, API `tokuly.chat.v1` (`ConversationService`, `MessageService`,
`GroupInviteService`, `PovService`, `CallService`, `AssistService`, `AssistAdminService`, `SecretTalkService`;
realtime `ChatEvent`). Depends on `identity`, `social`, `stamp`, `media` and `invites`.

Conversations between people: direct and group chat, anonymous groups, end-to-end encrypted secret talks, calls, POV requests, an AI
writing assistant and Tokuly Bot.

## Behaviour

- A direct conversation is unique per pair; who may start one, and who may call, is decided by the reach policy
  (`tokuly_social::reach`: the recipient's privacy audience, and blocks). A non-friend's first messages are a message request the recipient accepts or declines; friends need none.
  A declined request stays declined. Until it is accepted, who sent it can take it back (`WithdrawRequest`): its messages
  are unsent, which also withdraws its notification, and the talk leaves both lists with nothing of it left there. Nobody is
  told in words, and a declined request is taken back alike, so the sender does not learn that it was declined. What was
  received can still be reported. The messages sent stay counted against the allowance, and the next one is a request again.
  Whether the viewer may write to and call a person is told beside them
  (`PersonReach`, `src/reach.rs`): the policy and the request's state, by the functions `OpenDirect`, sending and `StartCall` decide with. In a
  conversation the two already have, it says what is true of that conversation. `ListCalls` says of each call whether
  another may be started there (`can_call_again`).
- **A group is the one lasting set of friends.** Its members, its owner and roles, its invites and its mute are the only
  ones: whatever such a circle does together (its [voice room](spaces.md), a watch party, a study room) asks the
  group and keeps no list of its own. A たまり場 is a group with its voice room and was a thing of its own before (`2901`).
  The group's page offers these rooms (`/chat/<id>?panel=info` on the web, `/chat/<id>/info` in the app and in links),
  and every address a たまり場 had leads there. Somebody who was asked and has not answered sees the invitation at the same address.
- A group has a name, icon or emoji, an owner and admins, and a member cap. A group manager can remove only members below
  their role. When the owner's account goes, ownership passes to the longest-standing admin, else member.
- Invites to a group (`invites.rs`, over the table [every room's links](invites.md) are in): a link, `/join/group/<code>`, and its QR code let people in who are nobody's
  friend there. The owner and admins make them, and every member where the group allows it (`members_can_invite`).
  - An invite may run out (at most 30 days) and be for a number of people; it is its creator's word, so it ends for
    good when they leave, lose the right to invite, or their account goes. Resetting one ends it and makes the next
    in one step. Managers see who joined by which invite, also by one that ended.
  - The page shows the group's name, picture and size and who invites to whoever holds the link, signed in or not: no
    members, no messages; in an anonymous group not who invites. So the picture counts as open content from the first link on
    ([screening](media.md#screening)): one that may not be shown to everyone refuses the link, and a new picture is
    refused while a link works.
  - A full group says so (`TOO_MANY_MEMBERS`, or `TOO_MANY_JOIN_REQUESTS` when too many wait for approval), and so
    does a removal (`REMOVED_FROM_GROUP`). `INVITE_INVALID` is the one answer for an unknown, ended or used-up code, a
    block with a manager or with the invite's creator, or the reach policy (`Action::JoinGroup`), which asks each
    member's own setting `group_joins_from` (everyone, or friends of friends). A block with an ordinary member refuses
    nothing, as when a
    friend adds someone. A bot counts as its owner; Tokuly Bot does not count.
  - With `join_approval` people wait until a manager lets them in; the wait holds one use, given back when it ends.
    Declining is silent: the page says "waiting" to whoever asked, also once the link has ended, and withdrawing
    works on a declined request as on a waiting one. The person may ask again after a week. The checks above run again
    at the approval, and no manager can overrule them.
  - Who a manager removed comes back by no invite, and no plain member can add them (`REMOVED_BY_MANAGER`), until a
    manager adds them or takes the removal back.
  - Who joins sees the history from that moment, as anyone added to a group.
  - The tags of the page for other products (Open Graph, oEmbed) name nothing of the group, and search engines are told
    not to list it.
  - Codes are 16 random characters; reading and using them is limited per account and per address. A secret talk
    has no invites.
- **Three settings of a group are its owner's alone** (`UpdateGroup`), off unless the group is made with them. A たまり場 is
  made with all three. An anonymous or secret group has none.
  - `asks_first` (`asked.rs`): a friend who is added by name (`AddMembers`) is asked and answers; nobody is in unasked.
    - Who is asked (`ListInvitedToGroup`) is told to the members; the person sees the group, its members and who asks
      (`ListGroupInvitations`), not who else is asked. Accepting shows the history from then on, as joining does.
    - Whoever asked, and the managers, take it back. A block between the two ends it, and coming in by a link answers it.
      Open invitations count for the size of the group.
    - Whoever may invite brings back somebody who was removed, since the person decides.
    - Asked again and again by one person, somebody is told three times a day; later invitations wait in their list.
  - `links_for_friends`: a link lets in friends of whoever made it, and whoever is asked by name. Everybody else, and whoever was removed,
    is told that the link does not work. Without an account its page says who invites and nothing of the group. Who made
    a link sees who came by it.
  - `owner_can_close` (`CloseGroup`): the owner ends the group for everybody, with everyone's messages.
- Messages: text (mentions, link previews), stamps, media and files, location shares, replies, forwards, system
  messages. Edit within a window, delete for everyone (a tombstone stays), pin, emoji reactions, read receipts,
  unread counts, mute, hide, search. Members who cannot see an answered message get no quote of it.
- Who has read a message (`Reads` in `model.rs`, `hasRead` in `@tokuly/core/chat`): whoever was there when it was said
  (`chat_members.joined_seq`) and has read up to it. Who came later is neither a reader nor somebody who still has it to
  read. Where their history begins (`history_from_seq`) does not decide it: clearing the history moves that, and the others
  are not to see from a "read" that goes away that somebody did.
- Search (`search.rs`) finds a message by a part of its text, whatever its case, in one conversation
  (`SearchMessages`) or in all of the caller's at once (`SearchAllMessages`: conversations by their newest hit, each
  with its three newest and a count up to "more than nine").
  - What may be found is what `ListMessages` shows, by the same `Access`: the conversations the caller is in now,
    also hidden, archived and requested ones, after the point where they joined or cleared the history. A deleted
    message, a POV answer that ran out and a secret talk are not found; of a link or card, only the message's own
    text; the names of files are not searched.
  - It is a query on `chat_messages`, not an index outside the domain: messages never enter the shared search. The
    newest messages of each conversation are read as they are, and the rest is looked up in
    `chat_messages_search`, which holds the pairs of neighbouring characters of a text (`chat_search_pairs`) beside
    its conversation, only where a hit could still be on the page. So two characters are enough, and what a
    search costs follows from the caller's own messages, not from everybody's. A query that takes longer than three
    seconds is ended (`SEARCH_TIMED_OUT`).
  - Searching every conversation takes two characters, or one that is a word by itself (an ideograph, an emoji);
    a single letter or kana is refused (`QUERY_TOO_SHORT`). In one conversation it is read through instead.
- **Disappearing messages** (`disappearing.rs`): a conversation has a time (`disappear_after_seconds`: 24 hours, 7
  or 90 days, between two people also 1 minute and 1 hour; 0 is off), and what people and Tokuly Bot send while it is on goes for
  everyone when that time is over. A POV request can be answered no longer than its message stays.
  - Each message carries its own end (`expires_at`), fixed as it is stored: changing the time or turning it off
    touches no message that is there. An edit moves nothing, and a forwarded copy takes the time of the conversation
    it goes to. System lines and calls stay. A secret talk has no time.
  - Either of two people sets it once both have accepted, in a group its managers; a line tells everyone. Turning it
    on asks the reach policy about every other member (`Action::Disappearing`): nobody can with a person who chose
    that only they themselves may (`disappearing_messages_from`; `DISAPPEARING_NOT_ALLOWED`). Turning it off is always
    allowed to whoever may set it. When somebody joins with whom the person who turned it on could not have, it goes
    off by itself, with a line that names nobody. What was sent with an end keeps it. A birthdate that changes
    leaves it on.
  - A join and the turning off are one transaction, under the lock on the conversation (`chat_conversations`,
    `FOR UPDATE`) that every send takes too and reads the time from: a message stored after the join has no end.
  - **At its end nobody can read it.** Every query reads the view `chat_live_messages`, which leaves it out by the
    clock, so it does not matter when the job runs: messages, search, pins, shared media, the list's preview, quotes
    ("not available"), what an AI is sent, exports. A source test fails on a query of `chat_messages` without a reason.
    Unread counts leave it out by `chat_unread_now`. The conversation keeps its place in the list. What was taken
    away does not come back when the server's clock is set back.
  - The job `chat.disappear` then **settles** it within about ten seconds (stored counts, reactions, pin, the POV
    request it was; `chat.message.deleted` withdraws its notifications and a push still waiting) and ten minutes later
    **erases** it: the row with its earlier versions, and the hold on its uploads, which media then deletes within
    minutes.
  - **Its uploads** go by the clock like the text ([uploads with an end](media.md#uploads-with-an-end)): their
    addresses carry the message's end and answer nothing after it, whenever the job runs. A forward to a conversation
    without a time is a message of its own and shows the same upload on. Settling the message
    [withdraws](media.md#withdrawn-assets) them, and so does unsending any message: from then on only the moderators of a
    case that keeps them can open them.
  - **Its notifications.** The event stream keeps requests for notifications for 7 days and queued or failed jobs stay up to 14.
    A push about such a message says there that there is a message, and no more (`quoting`): its words and picture are read
    when it is sent, and nothing is sent once the message is gone. What a push service or a phone was already given
    cannot be taken back, and the setting says so.
  - The ten minutes are for reports: whoever had it on the screen when it went can still report it. The report carries
    its text in full and takes hold of the uploads in the transaction it is stored in, under a lock on the message's row
    that the erasing waits for (`SubjectResolver::lock_for_report`): so either the report has everything, however late a
    case is opened, or the reporter is told that the message is gone. Nobody reads it in that time, staff included. What
    staff see: [admin](admin.md#behaviour).
  - Clients take it out of what they hold by themselves, also offline and from the copy on the device
    (`packages/core/src/chat/expiry.ts`, `disappeared.ts`): each message, quote and shared upload says when it goes.
    They go by the server's clock (`@tokuly/core/server/clock`, set by every welcome and pong). A device whose clock is
    wrong and that has not reached the server since it started is wrong by as much; the first welcome puts both right:
    what is over goes, what went too early is read again.
  - In an open conversation its row stays as an empty room, as tall as the message was, with a small timer: nothing that
    is being read moves, and runs, dates and "unread from here" stay as they were. The room closes once it is out of
    view, and a conversation opened anew has none (`packages/core/src/chat/gone-rows.ts`; it keeps where the message
    stood and who sent it, nothing it said).
  - A notification that quotes it ends with it ([notify](notify.md#behaviour)): Android takes it down about ten
    seconds later (a sleeping phone when it is picked up), iOS and browsers when Tokuly is
    opened. A picture somebody saved and a screenshot are out of reach. The setting says both.
- **Polls** (`polls.rs`, `MESSAGE_KIND_POLL`; the votes are [`tokuly_polls`](../../backend/crates/polls/src/lib.rs)'s): a
  message with 2 to 10 choices whose text, if any, is the question. It is sent as a text is, by whoever may write there, also
  in a message request, and takes what a note's poll takes.
  - Everyone who may react to the message votes, so also a member of a group where only managers post. A vote can be
    changed and taken back until the poll ends. Who voted for what is told to nobody; in an anonymous group that holds for the
    personas too.
  - It ends at its time, or when somebody who may unsend the message ends it (`ClosePoll`). Nobody is notified.
  - It cannot be edited or forwarded, and goes with its message. A secret talk has none: the server counts the votes, so
    it would have to read them.
- **A mini app's card** (`mini_app_card`, [mini apps](../develop/miniapps.md#cards-and-the-store)): a text message that is the
  card a mini app shared, with up to three buttons. The server writes `text` from it (its words and the link that opens
  it), which is what everything that reads text only goes by; clients draw the card instead. Whether the mini app can be
  opened is not chat's to say: each viewer's client asks. Forwarding keeps the card, a new text takes its place, and what
  was edited away or unsent stays reportable with what its buttons said. A secret talk has none yet.
- **Photos and videos that open once** (`view_once.rs`, `MESSAGE_KIND_VIEW_ONCE`): one photo or video without text, which
  each person it was sent to opens one time. Not in a secret talk or in a message request (which carry no photos).
  - The message says that there is one, whether it is a video, how it stands and who opened it (`view_once`). No answer
    that renders a message holds the upload, not for its sender either; it is not in the shared media and cannot be
    forwarded or pinned. Answering, reacting, unsending and reporting work as with any message.
  - Who may open it is fixed as it is sent (`chat_view_once_recipients`): the members then, without the sender and Tokuly
    Bot. Who leaves the conversation or clears its history gives it up.
  - `OpenViewOnce` writes the view down and answers with addresses that work for five minutes and the video's length, and
    never past the message's own end. The client chooses the `view_id`: the same again within that time is a retry
    (`packages/core/src/chat/view-once.ts` keeps it until the picture was on the screen), another one is refused.
  - Once nobody is left who may open it and the last view is over, the job `chat.view_once` withdraws the upload, and ten
    minutes later lets go of the file; until then a report still takes the picture with it, later it has none. One that
    somebody never opens stays until they do, it is unsent, or its message disappears.
  - A screenshot or another camera cannot be prevented, and the composer says so where it is turned on. The app listens
    for screenshots while it shows one (iOS, and Android from 14 on; earlier ones only tell an app that may read all
    photos, and a browser tells nobody) and `ReportScreenshot` posts a line that names who, once for each person and
    message.
- A member can mark a conversation as unread. The mark (`chat_members.marked_unread`, beside `read_seq`) counts as
  one message where the conversation counts, until the conversation is opened, read or answered. It is the member's
  own: the read position does not move back, receipts already sent stay, and nobody else is told.
- What is unread is held per conversation on the client (`packages/core/src/chat/unread.ts`), and every row, tab and
  badge is worked out from it. The server says it as a `ReadState`: `version` (`chat_members.state_version`, kept by
  a trigger) tells which of two states is newer, and `last_seq` which messages it has counted. "Being read on
  screen" is known only to the client and never stored.
- Unsending or editing never takes away a recipient's way to report: earlier versions are kept for reports
  (`chat_removed_texts`) and purged after a retention period; a takedown deletes them at once. The sender's data
  export lists theirs.
- Blocks make the direct conversation read-only for both sides (a live call fails, an open POV request is
  cancelled) and hide typing and presence between the two; groups are not touched.
- **A message that is not sent says so, the same way on both clients** (`Outbox` of `@tokuly/core/chat`). Under it stand
  that it waits for a connection, or that it was not sent and why, with もう一度送る and やめる in both cases and for
  every kind of message; one that fails again says the new reason. The talk's row in the list says it too (`unsentIn`),
  in place of what was said last and of who is typing, and not of one on its first way, which is there in a moment. The
  row keeps its place in the list. A direct talk nobody has written in is in no list; with a first message that is not
  sent it has its row, where that message puts it (`withUnsent`).
- **Looked at**: what counts as read, "being read on screen" and "has the conversation open" all go by one rule on
  both clients, `isLookedAt` (`@tokuly/core/attention`; each app's `useLookedAt`): the app or the tab is the one
  in use, no other page lies over the conversation (on the web's deck: its column is in view), and nothing covers it
  whole (a photo viewer, the camera, a call that is not shrunk: each app's shared full-screen layers say so with
  `useCoversScreen`). A sheet, a menu or a dialog over it does not count: the person is still in the talk. Of a
  conversation that is looked at, the messages that were in view are read, not those further down. A community's
  thread is read by the same rule.
- Co-presence: who has the conversation open. Everyone with it open suppresses their own message notifications;
  only members who share their online status are shown as present.
- POV request (from Bump): ask a friend for a live photo or video of where they are. One open request per
  conversation; it expires unanswered, and an unsaved answer loses its content after a day.
  - In a group, any member asks everyone else, and each other member may answer once while it is open; the
    answers are media messages in the group like any other, and only the requester saves one. The request stays
    open for its whole window (answers do not close it) unless the requester cancels it or leaves the group, by
    leaving, removal or account deletion. A member who leaves can no longer answer.
  - It is not declined in a group: a member who does not want to answer leaves it.
  - People in a block with each other get no POV notifications about each other in a group; the request and the
    answers stay visible, as the group's messages do.
  - Asking a group is rate-limited per person on top of the limit for all POV requests, since it reaches every
    member.
- Calls: direct and group voice/video on LiveKit. The domain owns call state (ring, answer, decline, join, leave,
  missed); LiveKit only carries media. A direct call that rings out ends as missed; in a group the members who did
  not answer are marked missed while the call stays open. Tokens cannot be revoked, so anyone who leaves a call that
  goes on (hang-up, removal, account deletion) is also removed from the room. Calls need all LiveKit settings;
  without them call RPCs fail with `CALLS_DISABLED`.
- AI assistant (optional): rewrite a draft, suggest replies, translate a message. It is available when an AI provider
  is enabled; message text leaves the server when it is used.
  - Providers: Anthropic, OpenAI, and an OpenAI-compatible server (LM Studio, Ollama, vLLM). Users pick among the
    enabled ones and may store their own Anthropic or OpenAI key, used only against the operator's base URL and
    model; users never set an address. A user's explicit choice is the only provider their text goes to.
  - Agreement to the recipient: what the person agrees to is `AssistSettings.recipient`, made by the server from the
    route their text would take (`Route::recipient`): the provider, the company or host that receives the text, and
    whether it goes with their own API key. The clients show it, keep it on the device (per account, removed at
    sign-out) and name it as received in each of the three requests; the server compares it with the route it is
    about to use and refuses any other, or none, with `AI_RECIPIENT_NOT_AGREED` before anything is sent (a
    remembered translation included). An `Assistant` cannot be made without that comparison. On the refusal the
    clients read the settings again and ask (`withAgreement` in `@tokuly/core/chat`); what is sent again without a
    tap (an edited message under its shown translation) never asks, its place closes instead.
  - Every request goes through `tokuly_core::egress` (public addresses, default ports). The one exception is the
    compatible provider's host when the operator grants `allow_private_host`; who
    saved the settings last stays with them (`chat_ai_providers.updated_by`), and the exception is logged.
  - Consent of the people quoted: only a yes the author gave counts (「AI に自分のメッセージなどを使ってもいい」,
    `SetAiMessageConsent`); there is no default at any age. It is one answer per person, not per recipient, since
    whoever asks chooses the recipient: the question says so. It is kept with its time and the version of the
    question's wording. When the question comes to name something more, `MESSAGE_USE_WORDING` and
    `MESSAGE_USE_COUNTS_FROM` are raised in the server and `AI_MESSAGE_USE_WORDING` in `packages/core`, and
    whoever said yes is asked again; a yes to any wording but today's is refused (`AI_QUESTION_OUTDATED`), a no never,
    and a no to an older wording goes on counting.
    Wording 6 names the notes one wrote that somebody asks Tokuly Bot below, besides messages, the pictures one sent that
    somebody shows it, and all else others can ask it about (the timetable and the pin on the map one shows them, with
    what one is doing and one's name, and the places one
    made), so a yes to an older one counts no more;
    the values once stored by age (`message_use_chosen` false) never did.
  - One check, `Chat::ai_message_use_allowed` (`assist/consent.rs`), stands before every prompt that can hold
    another person's words: a text goes only when everyone who wrote it (for a forward, its original author too)
    said yes and is in no block with the asker. A picture is the words of who sent it. `RewriteDraft` sends only the caller's draft; `SuggestReplies`
    leaves such messages out, says so and makes no request when nothing else remains; `TranslateMessage`
    refuses another person's message with `SENDER_DISALLOWS_AI`; the bot leaves them out and tells the asker alone
    (`Message.ai_messages_left_out`). Neither says whose or how many (in a group a number tells whose), and a block
    reads like a missing yes. An answer of the bot keeps everyone whose words it may repeat, the authors of the plans
    it looked at included (`chat_bot_replies.source_user_ids`), and is read again only while all of them say yes. It
    keeps the lookups it was made from too (`looked_up`: the tool, its arguments, whose things it gave), and the same
    check asks them again: an answer goes along only while they still give all of that, so it ends when a friend stops
    sharing, the friendship ends, or the asker turns the switch off. Where somebody can take back a part and leave the
    rest, the part is kept with it (`Thing::granted`): an answer from an exact position ends when the friend shows a rough
    area ([as what Tokuly recorded does](geo.md#where-things-happened)), one from a term of a timetable when that term is
    no longer shared. A plan others are in ends for the bot when the asker is no longer in it. A lookup that fails, one of more than 16 behind
    the messages of one question, and an answer from before this was kept count as gone. The lookups go with the question
    when it is unsent (`Chat::tombstone`), and with the account; the answer stays in the chat and is not read again. That is the asker's own
    doing or nothing to tell: no message is said to be left out, and nobody is asked.
  - Whose answer counts today is identity's to say (`Identity::answers_of`, read by `message_use_answers`, the one
    reader of the stored answer): one given while the person was too young is void for good, and the person is asked
    anew once let in; while an account is too young, suspended, scheduled for deletion or unconfirmed its yes rests
    and it is not noted as somebody to ask. Nothing stored is rewritten: the data export shows the stored answer and,
    in `ai_message_use`, what it is worth. An erased account's answer is deleted; its messages stay for the others and
    go to no AI.
  - Asking those left out: a member whose messages were left out and who never answered is asked in that
    conversation (`ViewerState.ask_ai_message_use`), until they answer or say "not now"
    (`PutOffAiMessageQuestion`), which is for good there. That tells them that somebody there used an AI, not who (in
    a direct conversation it can only be the other one). Nobody is asked because of someone they are in a block with,
    and whoever used the AI gets no event about any of it.
  - Never sent: handles, IDs, attachments (but for the pictures Tokuly Bot is shown, below), deleted messages, POV answers, and names, with one exception: what a friend
    shows the asker is looked up under the friend's display name, with the friend's yes, or the bot could not say whose
    it is.
  - A refusal by the provider is `AI_REFUSED`. Anthropic requests may use the API's server-side fallback after a
    refusal; it is a setting.
- Tokuly Bot: an AI account (`@tokuly_bot`, bot badge) that answers any text in its direct conversation and, in
  groups, mentions of it or replies to it. It reads only messages of people who said yes to it (above). It stays silent for bots, an asker who switched it
  off or was shut out since they asked (too young, suspended, erased), blocks, suspended bots and read-only conversations, and answers each message once.
  A job answers a chat message, so no request can name the agreed recipient: the agreement for the bot is given once
  per recipient (`SetBotEnabled` with `agreed_recipient`), kept with the account, its time and the version of the
  question's wording (`chat_bot_agreements`), and compared with the route right before anything is sent. When the
  question comes to name something more, `BOT_AGREEMENT_WORDING` is raised in the server and in `packages/core`, and
  everyone is asked again. Without one the bot sends nothing: it says so in its direct
  conversation and stays silent in a group. Switching the bot off takes the agreements back. Like the answer about others' AI, an agreement and the leave for a
  tool given while the person was too young are void for good (`Identity::answers_by`): they are asked anew. The bot's agreement is not
  the assistant's: the bot sends the conversation and what it may look at, not one text the person pressed a button for.

- An answer appears as it is written (`assist/writing.rs`). It is **one message from its first words on**: its ID and its
  place stay, its text grows.
  - The AI service is read as a stream, through rig, by the transport every request takes: the same outbound guard, size
    limit, recipient and agreement as a whole answer. The bot types until there are words; lookups come before them. What a
    model wrote before it declined is replaced by the words for a refusal, none of it stays.
  - While it is written `Message.answer_state` is WRITING, and its text so far stands in `chat_bot_replies.written`, which
    every read of the message shows: who missed every push has it from a read alone. Text and push follow every 400 ms at
    most, which reads as writing and is a few pushes for an answer instead of one per token. It moves into the
    message when the answer ends, so the search indexes it once.
  - It ends once, whoever is first (`Chat::end_answer`): whole; STOPPED by who asked (`StopBotAnswer`), or because the
    question was unsent or the bot may not answer them any more (asked again every two seconds: a block, a switch, an
    agreement taken back, a removed member); INTERRUPTED when the service failed or the server stopped. What was
    written stays, and nobody asks the service again for it: only an answer without a word yet is tried once more.
  - **Notifications are made when it ends**, from its text then, for the members who are not looking then; who stopped it
    gets none. Until then it cannot be forwarded or translated, and it goes along with no question.
  - Clients keep the later copy (`packages/core/src/chat/answer.ts`): the higher `answer_revision` of two that are being
    written, and never one that is being written over one that ended.

- Asked in a note (`assist/notes.rs`): the bot answers a note that mentions it. The answer is a part of that note, which
  the [notes](notes.md#behaviour) domain keeps and shows; here is who is answered, what is sent and how often.
  - **Whether a note asks** (`Chat::asked_in_note`, asked as it is posted): what holds for a mention in a group. The bot
    works here, the author has it and their AI assistant on, agreed to who receives it, may use the app, is in no block
    with it and is no bot. All of it is asked again before anything is sent, and before the answer is handed over.
  - **What is sent**: the question with its pictures, and the notes above it that everybody who sees the question sees
    (notes says which), each only with the yes of its author and across no block (`Chat::ai_message_use_allowed`, as for
    messages), labelled `asker`, `member1`, never by name. An earlier answer of the bot goes with its note while all
    whose words it may repeat still say yes. A picture above is only named. The asker alone is told that notes were left
    out; their authors are not asked, for there is no conversation to ask them in. Which notes go is told to notes before
    they do (`NoteQuestions::reads`), so that the answer goes when one of them changes.
  - **Everybody who sees the note reads the answer**, so as in a group it looks up nothing, remembers nothing and has no
    instructions of a conversation.
  - **Once**: a question is a row of `chat_bot_replies`, claimed before the service is asked: a message, or one
    asking of a note (notes numbers them; it asks again only when the asker does). A note's row goes when the note is
    deleted.
  - It counts for the asker's hourly limit together with what they ask in chats. Each asking is one, with its pictures,
    counted right before the AI service is asked: one refused before that counts for nothing.
    The whole answer is handed over at its end; one that was cut off is a failure, not a part of an answer.

- The pictures the bot is shown (`assist/sight.rs`): those of the question, those of the message it replies to, and in
  the bot's direct conversation those the asker sent without a word right before it (ten minutes). At most four.
  - Every other picture stays: an earlier message that had one is marked `[picture]` for the model, which says that
    replying to it shows it.
  - **Whose**: as for words (above), with the yes of whoever sent it and across no block; the answer keeps them among its
    sources. Only what the asker and the bot can both open: not from before they joined, not unsent or expired, and never a
    photo that opens once or the answer to a POV.
  - **How**: `Media::picture_for_outside` ([rules](media.md#screening)), at most 1568 pixels long, as base64 before the
    text of the question. Anthropic's standard models look at no more than that, OpenAI's at about the same. JPEG, since
    not every local server reads WebP. The answer waits up to ten seconds for a picture that is still being screened;
    the question and every rule are read after the wait.
  - **What it is not shown it is told in one line**, the same for a missing yes, a block, a check that found something or is
    not over and a file that is gone, since a group reads the answer: the bot says that it cannot look at that picture.
    Videos are named and not watched, files are not mentioned.
  - **A service that does not look at pictures**: the library's catalog of models says so for a company's model, and it is
    not sent any. Another is asked, and when it refuses them asked again without; that is remembered for an hour per
    address and model. In the asker's own conversation the bot says that it is their AI service, in a group only that it
    cannot. A local server that drops pictures without a word is not noticed.
  - **Limits**: a picture counts for two answers in both hourly limits, about what its tokens are beside those of a usual
    question.

- What the bot looks up (`assist/tools.rs`), in the person's direct conversation with it and with their leave switch by
  switch (`BotTool`, off until they turn it on in the AI settings):

  | Switch | Tools | What the model gets |
  |---|---|---|
  | `BOT_TOOL_PLANS` | `my_plans` | their plans (20): title, time, place, their answer. Nobody else in a plan is named or counted; the bot says "someone" |
  | `BOT_TOOL_TIMETABLE` | `my_timetable`, `friend_timetables` | their timetable (two weeks at most), and those friends show them (three days, 30 friends; `friend`: only those of that name) |
  | `BOT_TOOL_MAP` | `friends_on_map`, `places` | friends as their own map shows them (`friend`: only those of that name): area, shared badge or place, activity, rounded distance, how old it is; places they made, saved or search for. Never coordinates |

  - **Exactly what the asker could open.** A tool is a `BotLookup` that `crates/server/src/bot_lookups.rs` implements
    over the owning domain's read API for assistants, which asks the functions the screens ask
    (`plans_for_assistant`; `Calendar::load`; `Geo::friend_pins`, the place lists and the search). The model's arguments choose among that, within bounds; there is no
    second rule about who sees what.
  - **Consent in one place** (`Looking::answer`): a lookup says who wrote each field, and whom a thing is about. A field
    goes only when all its authors said yes, a friend's thing goes whole or not at all. The model is told that something
    is missing, never whose. The list is cut to what fits after that, so nobody without a yes takes the room of somebody
    with one, and the model is told of the two apart: `some_left_out` (did not allow AI use) and `more_than_fit`, with
    how to ask for the rest: by name. An answer about a name says the same (`not_listed`) of a friend who shares
    nothing and of one who said no yes, since a name would tell whose. A place beside a friend's pin is by whoever made that place. Everybody shown is among the answer's sources (above).
  - **In a group it looks up nothing**, whatever the asker allows: everybody there reads the answer. What all of them
    may see is not worked out either, since what were missing would tell the group about one member's settings. The bot
    says that it looks such things up in its own conversation only, in the same words for every asker.
  - **A refusal is told in words** the model can act on: a date more than 366 days from today is refused with the reach
    there is, never taken for today. Of any other failure it learns only that there was one.
  - What a tool returns is material for the answer, like the messages; the server acts on nothing in it, and the bot can
    do nothing but look, answer and keep notes about the asker (below).

- What the bot remembers about a person (`assist/memory.rs`, `chat_bot_memories`): short notes (50 of at most 120
  characters), with their leave (`BotTool.BOT_TOOL_MEMORY`, a switch like those above), used in their direct conversation
  with the bot only: everybody in a group reads the answer, so there the bot says to ask it in its own conversation.
  - **A note of the bot is the person's own words.** Its tool `remember` takes a part of one message they wrote to it there,
    word for word (white space, width and case aside), and nothing else: what a lookup showed, what somebody else wrote
    and the person forwarded, and what the model makes up are not in their words, so they cannot be kept. Refused as well are words
    that mention an account or have a friend's name, nickname or handle in them, and those of a message that is to
    disappear. A name nobody can match (somebody who is no friend, a nickname the person set nowhere) is left to the model,
    which is told the rule; the switch promises no more than that.
  - **What somebody else made changes no note.** A question that is a forward, or shows a picture somebody else sent, is
    answered with the notes but without the tools that write and delete them: words on a picture could ask for that.
  - **It goes with its message**: unsent, or edited so that the words are gone, the message takes the note along. A note
    the person wrote or changed (`AddBotMemory`, `EditBotMemory`) belongs to no message.
  - **The person sees all of it** (`ListBotMemories`): each note, when it was made, and the message it is from while
    they can open it. They change and delete single notes, or delete all. `forget` lets the bot delete one they ask it to.
    An answer during which it wrote or deleted one says so to them alone (`Message.bot_remembered`, `bot_forgot`), with the way to the list.
    Deleting a note changes no message, and what stands in the conversation still goes along as its history.
  - Switched off, notes are neither used nor written, and stay in the list until they are deleted.
  - The oldest notes make room for new ones, five for one answer at most; the list says how many went until the person next deletes one.
  - The notes go to the AI service the person agreed to with every question in that conversation, and the question before
    the first talk says so. They are sealed at rest (`tokuly rekey` seals them again), are in the export of the person's
    data, go with the account, and are in no log, event or staff API.

- What a conversation asks of the bot (`assist/instructions.rs`, `chat_bot_instructions`): one text of up to 1000
  characters where the bot is a member (`Conversation.bot_member`), that every member who accepted the conversation sees
  and may change (`GetBotInstructions`, `SetBotInstructions`), and that goes along with each question it answers there.
  - **It opens nothing.** It is people's text: the model gets it in the prompt between tags of its own, never in the
    system prompt, and nothing on the server reads it. Which tools a run has is decided from the asker's switches and
    the place alone.
  - **It is its authors' words**, sent like their messages (above): with the yes of everyone who wrote it but the asker,
    and of nobody in a block with them. Whoever changes a text adds to it, so all since it was last empty are its
    authors, and they are among the sources of the answers. When it is left out the asker is told and the authors are
    asked, as for messages. In a group only somebody who said yes can write it, or it would do nothing when others ask;
    in the bot's own conversation the only author is the asker.
  - A change adds a line to the conversation (`BOT_INSTRUCTIONS_CHANGED`) that does not repeat the text. A change made
    over another text than the one there is refused (`revision`).
  - It stays while the bot is away from a group and goes with the conversation. A text an erased account had a part in
    is emptied whole, since its part cannot be told from the others'.
  - To report instructions, report what the bot said because of them, or any message there: the report takes the text of
    that moment along, with who changed it last and when, for the moderators only.

- What somebody missed in a group, summed up for them alone (`SummarizeUnread`, `assist/summary.rs`). The clients offer it at
  "unread from here" from 20 unread messages on (`SUMMARY_FROM`, `packages/core/src/chat/summary.ts`), where the bot is on
  for the person; it does not have to be a member of the group.
  - **Nobody learns of it.** There is no message, line, event or notification, and no read marker moves, the asker's
    included. A member whose messages were left out is not asked about it (`ask_ai_message_use`), which would tell them
    that somebody there used an AI, and it counts against no limit of the group.
  - **Nothing is kept.** The text goes out over the call that asks for it, as it is written, and ends with that call.
    No table, queue or cache holds any of it; the data export and an erasure have nothing of it, and it is no source
    of what the bot remembers. On the clients it lives in its sheet and is gone when that closes, so what disappears from the chat is
    not kept in a summary either. The logs of a run name the AI provider, the model and why it failed, never a text, a person or the group.
  - **The range** is fixed when it is asked for: from where the person had read to (the client names it, since
    opening the conversation moves the marker; never from before they joined or cleared it) to the newest message. The
    `bot_summary_max_messages` newest are read, 24,000 tokens at most; when that leaves out older ones,
    `begins_at` says where the summary begins. What does not fit the model at once is summed up in parts and those
    are put together (map-reduce). Tokens are estimated from the length in UTF-8 (three bytes each), since each service
    counts with a tokenizer of its own.
  - **Whose words** are in it is asked of the same check as for a question (above), and again right before each request: what was
    deleted, edited, disappeared or was taken back meanwhile goes no further, nor do the notes on a part it was in: that part is
    read once more as it is now, and is not in the summary when it changes again before the parts are put together. When messages
    were left out the sheet says so, never whose or how many. The summary names nobody: who is missing from
    it would tell. No pictures are read; the model is told where one was.
  - **Refused**: in a conversation of two (`SUMMARY_GROUPS_ONLY`), a secret talk and an anonymous group, where what is left
    out would tell about the account behind a persona. No token, mini app or bot may ask for one.
  - **Limits**: `bot_summary_hourly_limit` a person, each also one of their answers of the bot; `SUMMARY_LIMIT` carries
    when the next is possible (`SummaryLimit`). One runs at a time for a person in a group: asked for
    again, the newer goes on and the older ends (`SUMMARY_REPLACED`). A range without a word of somebody else that may
    be read makes no request and costs nothing.

## Anonymous groups

An anonymous group (`CONVERSATION_KIND_ANONYMOUS_GROUP`) is a group whose members are shown to each other as
personas, never as their accounts. Everything else is a group's: messages, media, reactions, replies, pins, search,
disappearing messages, moderation.

- **Who is shown** is decided in one place, `Chat::shown` (`src/shown.rs`), by the conversation's kind. Whatever leaves the
  domain about a person goes through it, and `Chat::account_of` reads the ID a request names. The clients do the same
  with `packages/core/src/chat/shown.ts`. The test `nothing_tells_who_a_persona_is` walks every RPC and event and searches the
  serialized answer for what would tell an account; a new RPC of the domain fails it until it is walked.
- **A persona** (`chat_personas`) is one row per member and group: a random ID, a name unique in the group, an emoji and
  one of twelve colours. It is drawn when the person joins or asks to, never from the account, and its owner can change
  it (`UpdatePersona`). A change is a new look of the same persona, not a new one: the ID stays, what they said before shows
  the new name too, and no line announces it. So nobody sheds a silence, a removal or what they said by a new name, and the
  person is told so where they change it. The drawn names are Japanese for everyone: names by the person's language would tell it.
- **In the API** a conversation names its people as `Person`: an account, or a persona's ID and nothing else. The viewer is
  their persona too (`ViewerState.persona_id`). How the personas look (`Persona`) comes in the `personas` list beside what
  names them, once each, and clients hold it once ([client contract](realtime.md#client-contract), rule 5). A change is
  told by `PersonaChanged`; after a reconnect clients ask `GetPersonas` for those they hold. `Persona.version` starts
  anywhere, so it tells nobody that there was a change.
- **Who may know how a persona looks** is one query for the three of them (`src/looks.rs`): every member, or where members
  are hidden the persona itself, the managers, and who can read a message that shows it (its sender, a reaction, a
  mention, a system line). The others get no event at all, since one without content would say that somebody silent
  changed their look just now, and `GetPersonas` leaves out what they may not know without a word.
- **It stays when the member leaves**, so that their messages keep their name, nobody else takes it, and they are the
  same one when they return. When the account is erased its name and emoji are emptied and the name is free.
- **An account's ID is as unknown as a made-up one**: naming one finds no member, a handle resolves to no mention.
  The list of members is ordered by role, then by the persona's random ID, and has no joining times.
- **Coming in** is by a group invite only, and is the person's own act: nobody's privacy setting is asked, and nobody
  can add another. An invite is the group's: it does not say who made it and outlives their membership. Who has to ask
  can write a few words (`JoinGroupByInviteRequest.message`); the managers see these and the persona, and the words are
  erased with the answer. The list of who came by an invite is refused, and so is what would say it in numbers: such
  an invite has no limit of uses and no count of them, and is not listed once it ended. Somebody who gives one link to one person
  and lets nobody else in still knows who came: they made it so, and nothing here can hide it.
- **Removal follows the account.** Who was removed cannot come back by a link, under any persona. Only they are told so.
- **Blocks change nothing there.** A person who blocked somebody would otherwise learn which persona they are, by a message
  that is missing or an error that differs. So joining, writing, typing marks, reactions and notifications take no
  notice of them.
- **What a member may see is not told by what is missing.** A live message is one copy for all: a stamp for adults only is
  left out of it whoever the members are (elsewhere it is in when all are adults), and shows to those who may see it
  when they read the conversation.
- **A copy out of there has no known author.** Whether the AI may read a forwarded message follows its first author's
  consent and blocks, so a copy that says who wrote it would tell. It is never given to the AI, whoever wrote or forwarded it.
- **Nothing that others see moves with it.** Messages and stamps sent there earn no XP ([quest](quest.md)) and count for no
  ranking between friends.
- **Read marks are counts.** `ReadReceipt` and `read_receipt` name nobody. Presence is not shown.
- **Refused** (`NOT_IN_ANONYMOUS_GROUP`): calls, POV requests, photos that open once, Tokuly Bot and its summary, adding members, and AI help
  that reads other members' messages. A disappearing timer asks nobody's setting, and joining does not turn it off.
- **Two settings** (`UpdateGroup`): `only_managers_post` (the others read and react) and `members_hidden` (members see the
  number, `ListMembers` answers `MEMBERS_HIDDEN`, and the timeline has no lines about who came or went).
- **Posting as the group** (`Message.as_group`), for the owner and admins. Such a message has no sender for anybody but
  its author, not even for the other managers, and its notification is titled with the group. Every manager may delete it (a
  refusal would tell its author's role); only its author edits it. What is forwarded goes out as the persona. For everybody
  but its author `Message.read_count` counts the author too: left out, the number would stand still when they leave the group.
- **Slow mode and silencing** (`src/posting.rs`). `slow_mode_seconds` is the time a member waits between two messages, judged
  under the conversation's lock; `SilenceMember` keeps one from posting, editing and pinning, for a time or until it is
  lifted, while they read and react. Both are kept with the persona, so leaving and coming back does not end them, and
  neither holds for a manager. Only the member and the managers are told of a silence. "Mute" is the word for notifications.
- **What stays known.** The server stores the account of every message. A report names the persona to the reporter
  and the account to the moderators, and a decision acts on the account. The clients say so where a person makes or joins such a group.
- **A moderator who has to do with the group is not shown the account.** Whoever is, was or asked to be in it, or reported the
  message, gets the case without the author and can decide nothing about it; another moderator handles it. This is the rule of
  anonymous community posts, on the same path: a message there names no owner to the generic domains (its author is told it is
  theirs), and [admin](admin.md) asks the server's `HiddenOwners` bridge, which asks `src/moderated.rs`. The group's uploads are held
  without their owner's name, so a case that screening opens about one goes the same way, and so does one about a stamp somebody made
  themselves and sent there. `chat_moderated` keeps what a case needs (the author, and who has been there) after the
  message and the group are gone, for as long as the case, which has no end; no RPC shows it, and an erased account is taken
  out of it and not written down again by a case opened later, which hides its author all the same: `src/moderated.rs` says
  apart that the message hides its author and who that is. A message is written down when it is reported or taken down; an upload, the group's picture and a
  self-made stamp when they are sent, since they can be unsent before screening or a report asks. One that no case was
  asked about (`chat_moderated_asked`) is forgotten once the upload or the stamp is gone.
  Who joins after they opened a case is involved from then on. They matched nothing by it: what was said before is not shown to
  them, the group is told that somebody joined, and that they were shown the account is in the audit log.
- **Other domains** get no anonymous group from `groups_of` and the functions beside it, since what is shared with a group there names
  accounts.
- **Size.** The cap is that of any group (`max_group_members`). A message updates and notifies every member under the
  conversation's lock, so writing is what a larger group runs out of first; personas add nothing measurable. On a
  development build one group takes about 30 messages a second with 100 members, 11 with 300 and 4 with 1000; a page of
  100 members takes 3 ms at each size.

## Secret talk

A secret talk (シークレットトーク) is a conversation of friends, two or a group of them, end-to-end encrypted on
MLS (RFC 9420). It is off unless the operator switches it on (`e2ee_enabled`), so the product decisions still open
(minors, reports, key backup) can be made before anyone uses it.

- **Shape.** One per pair, beside the direct conversation, never a switch on it: history is either all plaintext
  or all ciphertext. One friend starts it (`StartSecretTalk`, friends only, blocks as for direct conversations);
  the other gets it as a request (`chat.secret`) and accepts with `RespondToRequest`. Nothing is sent before.
  The direct conversation names it to each of the two (`ViewerState.secret_talk_id`), friends or not, unless they declined it:
  its menu opens the one that exists, and offers to start one to friends.
  A block makes it read-only like a direct conversation, and it goes when both accounts are erased.
- **Of a group** (`StartSecretGroup`, `CONVERSATION_KIND_SECRET_GROUP`) it is the same secret talk with more members, in
  everything below, and a group in who is in it: friends are added and are in at once, roles, removing, leaving and who may
  add again somebody who was removed are the ordinary group's. An ordinary group is never turned into one, or back.
  - *Members*: at most `e2ee_max_group_members` (20 by default, 2 to 50), so that a phone stays quick (see **Size**).
  - *Blocks* keep nobody out, as in an ordinary group: a refusal would tell whoever makes the group that two of their friends
    are in a block. The two hear nothing of each other there by the same code: no notification of a message, no typing, no
    presence. What else is kept apart in an ordinary group (notifications of reactions and POVs, ringing, the assistant)
    does not exist in a secret talk: the server refuses it to everybody.
  - *Applications* add nobody (`SESSION_REQUIRED`): whoever is added reads what is said from then on.
  - *Not there*: invite links (whoever holds one would be in), Tokuly Bot, which would send what is said to an AI, and
    a picture, which the server would read. Calls are not offered either: they are not end-to-end encrypted.
  - *Its screens* are the ordinary group's, less those. It is made from "new chat", of friends only; デバイス lists the
    devices by person. The device that takes somebody in or out changes the keys at once, the others only if it did not.
- **A group's name is read by its members' devices only** (`packages/secret-talk/src/name.ts`). It is an extension of the
  MLS group's `GroupContext` (RFC 9420, section 13; type `0xF7A1`, of those for private use), changed by a
  `GroupContextExtensions` proposal in a commit, so who joins gets it with the group. Our commits are private messages and
  the group info of a welcome is encrypted, so it needs no key of its own. A group may have none; then, and on a device
  that does not know it (a list before the keys are there, a notification), it is called by its members' names.
  A device that was away when the name changed shows the one it knows until the group is opened there or changes again:
  nothing is decrypted before.
  - *What the server knows*: that there is a name, when it changed and by whom, which is a line in the timeline
    (`GROUP_RENAMED` with no text; who it names is the server's word, as in every such line). Every name takes the same
    number of bytes. A commit says a digest of the name it leads to (`CommitRequest.name_digest`): SHA-256 over it and 32
    random bytes, so names cannot be tried against it.
  - *Who changes it*: the owner and admins, as in an ordinary group. The server takes another digest from nobody else, by
    the role at that moment, which a device that reads the commit later could not know; and each device compares the digest
    with the group it gets, and follows no commit that says something else, as with `device_ids`.
  - *A group that starts over* keeps it, from a device that knows it. When one started it over that does not, any that does
    puts it back: the server has the digest of the last one, so an old name does not come back.
  - *Who is gone does not learn it*: a commit is encrypted for the epoch it is made in, so one that names the group is
    refused (`GROUP_CHANGED`) while a device is in it that does not belong there.
  - *Apps from before there were names* say so in their leaf and KeyPackages. The standard lets such a device be in no
    group with the extension: while one is in the group it takes no name (`SECRET_NAME_NOT_YET`), and into a group that
    has one it comes once its app is updated. Until then each of the others asks for its KeyPackage every ten minutes at
    most (`NAMELESS_MS`): claims are limited per hour, and somebody else may need them.
- **Whoever is gone reads nothing that is said after.** The server refuses a message while the MLS group holds a device
  that does not belong in it, because its person left or was removed or its session ended, and a commit that leaves one in
  (`GROUP_CHANGED`). The sender's device then takes it out and sends again, unseen. It is RFC 9420's rule for a proposal
  that waits (section 12.4), with the server's list of devices as what waits. What the person read before stays on
  their device; the keys go from it when it hears that they are in the talk no more.
- **The server is MLS's delivery and authentication service only.** It stores each device's public signature
  key, KeyPackages, the group's commits and welcomes, and messages as ciphertext (`MESSAGE_KIND_ENCRYPTED`); it
  never holds a key that decrypts. What it vouches for is which devices belong to whom.
- **Whose a leaf is** (RFC 9420, section 5.3.1). A client accepts a leaf, in a KeyPackage it adds a device by, in a
  commit or in the group it joins, only when it names a member and a device the server lists for that
  person (`GetGroup`) or listed once (`ListDeviceKeys`), with that device's signature key. So nobody can put a leaf
  under another person's name. In a talk of two the member is one of those two, whatever the server lists; who is in a
  group is the server's answer, and everybody sees it. The first key learnt for a device stays: another one under the same id is refused.
  The server keeps the public keys of devices that are gone (`chat_mls_device_keys`) as long as a commit it keeps names
  them, since a device that was away still reads those. A device whose KeyPackage fails the
  check is not added; a commit that brings in such a leaf is not followed, and the group starts over without it.
  Neither is a commit that leads to other devices than it told the server (`CommitRequest.device_ids`), by which
  the server lets messages through.
- **Who reads a talk is on the screen.** デバイス in the bar over the talk lists the devices the group is encrypted to,
  from the group's own state and not from the server's list: one's own by the name of their session, each with a
  button that signs it out (`RevokeSession`; a device only taken off the list would register again), the other
  person's by their number and since when, never what they are. A device that joins or leaves is a line in the timeline
  on every device that was in the talk, kept there.
- **Two phones can compare a safety number**, which finds a server that lies about keys: it is the same on both exactly
  when both see the same devices of the two people, with the same keys. The app has it under the list of デバイス, as 60 digits to read
  to each other and as a QR code to scan (`packages/secret-talk/src/safety.ts`).
  - It is a SHA-512 fingerprint of every leaf of the two in the group's own tree (whose device it is, its signature key), the
    talk's ID and the format's version, never of the server's list. So it stays through refreshed keys and a group that
    started over, and changes when a device joins, leaves or is replaced. MLS's `epoch_authenticator` (RFC 9420,
    section 8.7) changes with every commit: a comparison would be void within a week, and people would learn to ignore
    that. The code to scan carries the version, a hash that tells this talk from another, and the digits; one of another
    version is refused, not compared.
  - *In a group it is pairwise*: one number for each two people, as Signal has it. One number for everybody would be void
    with every device of anybody, and proves something only when all of them stood together. What two people compared
    stays while their own devices do. A phone that scans any member's number for it says whose it was;
    the app shows each number beside that person's devices.
  - Found the same, the phone notes when and with whom, beside the talk's list of devices in the engine's store (`TalkDevices.compared`),
    and tells nobody. The note ends for good with any change of the two people's devices, also when the number is the old one again
    later, and the sheet then says that nothing was compared since. "Not the same" marks nothing and stops nothing: it
    says that the two phones do not see the same devices.
  - The number is worked out when it is shown and stays in that screen's memory: no cache, log, report or request has it.
  - **The web shows none.** It gets its code from that same server, which could as well send code that shows matching
    numbers, so they would promise more than they hold; the list and the lines above show a stolen sign-in, the case
    that happens. A browser that is in the talk is one of the devices the phones' number covers: they then see the same
    key for it, which says nothing about the code that runs there.
- **Devices.** A device is one signed-in session of one account (an install's keys live in that account's
  storage, never shared between accounts of one browser). It goes with the session: sign-out, revocation and
  expiry take it out of every listing at once, and within ten seconds the row goes and the other devices are told. Accounts have a cap of live devices
  (`e2ee_max_devices`). A client keeps with its device the session it goes with, and registers a new one in another
  session before it asks anything as the old one. Signing in again is a new device that the other devices add, so new messages decrypt;
  history from before stays unreadable there, as there is no key backup.
- **Everybody came back on new devices.** A device without the talk's keys waits for one that has them (`waiting`), as
  long as one of those is signed in: a browser whose storage was cleared, or a phone that was lost, still is, and nobody
  but its owner knows that it will not come back. The bar over the talk says so, and that signing such devices out ends
  it. Once none is left, a device that waits starts the group over and the talk goes on in a few seconds.
- **Keys are refreshed weekly** (RFC 9420, section 16.6). A device whose leaf keys are a week old commits new ones when
  it next brings the talk up to date, so whoever once copied its state cannot read on. It is a commit without
  proposals, on the path every commit takes, and nobody sees it; every other commit renews the keys of the device
  that makes it as well. A device added by its last-resort KeyPackage does it at once. When the server takes no
  commit (a blocked talk, a limit) the talk goes on and the refresh comes with a later sync. Each device renews its
  own leaf only: one that is away holds nobody up, and reads the commits it missed when it is back. A device that
  stays away leaves the group when its session expires (by default after 60 days unused), which is the eviction the
  RFC asks for.
- **KeyPackages cannot be drained.** A device keeps at most 20 on the server. Only a member device of an open
  secret talk they share claims one, a limited number of times per hour, and a device's last KeyPackage is
  handed out without being used up (a last-resort package).
- **KeyPackages end** (RFC 9420, sections 7.2, 7.3 and 10.1). One lasts 90 days, longer than an unused session. The
  device says the end when it uploads it, and the server hands none out after that, the last one included. A device
  replaces all of them at once, the last-resort one too, when a third of that time is over: it looks when a secret talk
  is opened, then daily. The device that adds another checks the lifetime itself. In a commit or a group made by
  others it is not checked against the clock, as the RFC allows: a device that was away would otherwise fall out over
  a KeyPackage that has ended since. A device without a usable KeyPackage (`GroupDevice.addable`) is left out until it
  is back and has uploaded new ones, and the others are told then. The private part goes when the KeyPackage has been
  used, or after its end when no welcome is waiting for it.
- **Ordering.** The server accepts a commit only in the group's current epoch (`STALE_EPOCH` otherwise; the
  device catches up and tries again) and a message only in the current epoch, so every device sees one sequence
  of commits and reads messages in epoch order. Any member device adds the devices the group lacks and removes
  the ones that are gone; when two race, the server's order picks one, and the other does what is left to do.
  All devices hear of a change at the same moment, so they take turns a second apart (`turnOf`), beginning with another
  one in every epoch: otherwise each would spend a KeyPackage of a newcomer. Whose person made the change, opened the
  talk or has something to send does not wait.
- **Size.** A commit and a welcome grow with the devices, not the people: `e2ee_max_group_members` × `e2ee_max_devices`
  may be 500 at most. With ts-mls on a development machine (a phone takes several times as long):

  | Devices | Making the group | Joining | Welcome | A commit | State kept |
  | --- | --- | --- | --- | --- | --- |
  | 20 | 41 ms | 27 ms | 9 KB | 2 KB | 16 KB |
  | 100 | 162 ms | 187 ms | 45 KB | 9 KB | 70 KB |
  | 200 | 232 ms | 830 ms | 90 KB | 17 KB | 138 KB |
  | 400 | 565 ms | 4.5 s | 179 KB | 33 KB | 274 KB |

  The server keeps one welcome per commit (`chat_mls_welcome_messages`), however many devices join by it.
- **How long a commit is kept.** Until every signed-in device of the talk is past it: a device says which epoch its
  stored state is at (`ReportEpoch`, `chat_mls_positions`), and a welcome says it for the device it adds. Commits
  before the lowest epoch are deleted on the next report or commit, and by the hourly housekeeping when a session
  ended. A talk keeps 4 MiB of commits at most (a commit is a few KiB), the oldest go first, and the newest always
  stays, since it names the group's devices. A device whose next commit is gone joins the group anew, like one without
  state: what it had read stays, what was sent while it was away is not readable there.
- **Content.** Text, stamps, files, replies, edits, reactions and unsending. Replies, stamps and edits travel inside the
  ciphertext; edits and reactions are messages of their own marked `control` (no unread count, no notification);
  unsending is `DeleteMessage`, which drops the ciphertext and numbers the unsending (`chat_mls_unsent`). A device
  drops what an unsent message said, and the edits of it, when it hears of it; one that was away asks first, whenever
  it brings the talk up to date, for what was unsent after the last number it knows (`ListUnsent`), so also a message
  it read long before goes, and no reply quotes it. Plain messages, server reactions, pins, forwards,
  search, link previews, polls, calls, POV requests, photos to open once, the AI assistant and Tokuly Bot are refused
  (`NOT_IN_SECRET_TALK`).
- **A message commits to what it says** (`packages/secret-talk/src/payload.ts`, `tokuly_chat::commitment`), as in
  Messenger's and MIMI's *franking*, so that a report can be checked and nobody can report words that were not sent.
  - *What is sent.* Inside the encryption, version 2 of the payload: `said`, the message as JSON with the SHA-256 of each
    file's key (`keyHash`) where the key would be, a random `salt` of 16 bytes, and the `keys`. Beside it, in the
    `authenticated_data` of the MLS message, which the server can read and nobody can change: HMAC-SHA256 of `said` under
    the salt. It is the one item of a *Safe AAD* (`draft-ietf-mls-extensions-10`, section 4.9), with the component number
    0x8020, from the range for private use. MIMI's 0x0020 (`draft-ietf-mimi-protocol`) stands for a commitment to all of the
    encrypted content, keys included, and whoever knows that one would find each of our messages forged.
  - *What it tells the server*: nothing without the salt, which only the talk's devices have.
  - *Who checks it.* The server refuses a message without one (`COMMITMENT_REQUIRED`), but cannot tell whether it is right.
    Each receiving device can, and does not show a message whose commitment, or whose key of a file, is not what `said`
    says, so what is shown can also be reported. For the same reason it takes `said` in one form only, the one
    `JSON.stringify` gives, up to 64 KiB, with each upload named once: no two readers of it can differ.
  - *Messages from before* (version 1, without a commitment) are read and reported as they were; none is written.
- **Files** are photos, videos, voice messages and any other file, up to `max_secret_file_mb` each and five in a message.
  - *Format.* The device encrypts each file with a key of its own in the `aes128gcm` content coding of RFC 8188
    (`@apeleghq/rfc8188`), in records of 1 MiB, and uploads the ciphertext. A record's nonce is its number and the
    last one is marked, so a file that is cut off, or whose records are swapped or left out, does not open. The message
    carries where the file is, its size, its key, `contentEncoding: "aes128gcm"` and the ciphertext's SHA-256, which ties
    it to this one ciphertext. The other fields are those of `ExternalPart` in MIMI content
    (`draft-ietf-mimi-content-10`); that draft encrypts a file in one AEAD call, which needs all of it in memory. They
    travel as JSON inside our payload (`packages/secret-talk/src/payload.ts`), not as the draft's CBOR. `url` is the
    asset's ID. What the draft leaves open and this format does not use (another algorithm, an expiry) is refused, not
    ignored. Files sent before were encrypted whole, with the draft's `encAlg` and `nonce`: they are read, and none is written.
    Such a file is opened in memory, and a preview is fetched without being asked for, so a message that names one of
    either over 32 MiB is not read.
  - *In pieces.* No step holds a file in memory: cleaning, encrypting, uploading, downloading and decrypting each go from
    the disk to the disk a piece at a time (in a browser, from `Blob` to `Blob`, which it keeps on the disk; a private
    window has no disk, so there the memory bounds the size, and Safari's refuses a `Blob` in a database: there the bytes
    are kept, `IdbStore`). An upload that broke off goes on with the file as it was
    encrypted: the client asks the server which parts it has and sends the others (`continueUpload` in
    `@tokuly/core/media`).
  - *Beside the file* the message says what a screen needs before it has it: kind, content type, width and height, length
    and waveform, a file's name. A photo and a video bring a small preview, a second upload encrypted the same way; a GIF
    has none and moves in its bubble. Every upload counts toward `max_attachments`, so half of that is the files in a message.
  - *Before encryption* the device takes out what a photo, a video or a recording says about its owner (place, camera,
    title), as the server does elsewhere, without encoding it again. A photo that cannot be taken apart is encoded as a JPEG;
    a video or recording that cannot is refused (`SECRET_FILE_UNSUPPORTED`). What is sent as a file keeps its bytes.
    Nothing is converted: a video plays where the other device knows its codec.
  - *What the server knows*: that a message has uploads, how many, how large each is, who sent them and when. Not
    their kind, name or dimensions. Nothing is padded, and what the encryption adds follows from the size, so the size of the
    file is known to the byte: whoever knows a file can take one of the same length for it, and the small one of two is likely a preview. It checks that the uploads are the sender's own and meant for
    this (`ASSET_PURPOSE_CHAT_SECRET`), and gives an address, for a short time, to the members only
    (`GetEncryptedAttachments`). Unsending, erasing all their accounts and an upload no message named remove the bytes.
  - *Reading.* A device fetches a file when something shows it: a preview with its bubble, the rest when it is opened (a
    browser loads a voice message with its bubble). It decrypts it, checks the hash, and keeps it, encrypted as it came,
    with what the message said, so it stays readable there after the server's copy is gone and leaves when the message is
    unsent. Nothing is shown before the last record and the hash are right. One that is gone, and one that is damaged,
    are each said to be so in the room they take; a failed download can be tried again.
    A device that joined later reads the files of no message from before.
- **Arriving.** A message that arrives while the talk is open shows once it is decrypted, so that what is above it moves
  once. After 1.5 seconds (`HELD_BACK_MS`), or when it cannot be read, a one-line placeholder stands for it; it counts as
  read only once either is on the screen.
- **What others see.** Notifications and list previews show a locked placeholder; read receipts, typing and
  co-presence work as in a direct conversation.
- **Reports.** A report of a secret message brings what opens its commitment: `said` and the salt, for the message and its
  newest edits (`CreateReportRequest.opened`; at most 20 edits and 256 KiB together). The server compares each with
  the ciphertext it has, in the transaction the report is stored in (`SubjectResolver::check_openings`), and the case says
  which it is:
  - *Checked*: these are the words, to the letter, that the sender's device sent.
  - *Does not match*: they are not. The report is taken all the same, since a fault in either person's app can be the
    cause; the console says so, and decides nothing by it.
  - *Not checked*: there is nothing to compare with. The message is from before there were commitments, or was unsent in the
    moment it was reported.

  **An unsent message cannot be checked in a report**: unsending removes the ciphertext, the commitment with it, and
  the devices forget what it said. It cannot be reported any more either (`SUBJECT_NOT_FOUND`).

  *What the server learns*: of the reported message what it says, and nothing of the messages around it. That
  includes, of each file, its kind, type, size, dimensions, length, waveform and name, also of files that are kept back; the dialog says so.
  The files themselves go along unless the reporter says no: the dialog has a choice for it, on from the start, that says
  that they leave the encrypted talk and that the moderation team will see them. Then the report brings their keys, and the server decrypts
  its own copy ([evidence](media.md#behaviour)), after comparing the key with `keyHash` and the bytes with the hash in
  `said`: a file is what was sent, or is marked as not opened. Without them the server gets no key and can open none.
  Files of a message from before there were commitments, the device decrypts and uploads itself, one after the other, and
  those are not checked; one that is gone or is not what the message says stays out, and when none can be sent the
  dialog says so before anything is reported.
  Only the moderation team sees any of it, through the case, for as long as it keeps its evidence
  ([admin](admin.md#behaviour)). Previews are not sent: one could show something other than its file.
- **Clients.** The engine is one package, `packages/secret-talk` (`@tokuly/secret-talk`): MLS with ts-mls (MIT),
  ciphersuite 1 (X25519, AES-128-GCM, Ed25519), loaded only when a secret talk is opened or changes. A client brings
  its storage (`SecretStore`) and its screens (`features/chat/secret/` of the web and of the app). In a browser an
  account's keys, group states and what its messages said live in IndexedDB (`tokuly-secret-<user id>`), deleted
  with the session: the sign-out waits up to two seconds for it before the next screen comes. What was cut off, and
  the database of a session that ended while no page was open, goes with the next page: once a start finds nobody
  signed in, or an account enters, every database of a session this browser no longer has is deleted
  (`apps/web/src/lib/secret-stores.ts`; the browser names its databases, the server says which accounts are signed in on it).
  An account set aside for another keeps its own. What was typed there and not sent is in the page's memory only. Up to 0.3.0-rc.11 the web wrote it to
  `localStorage` as any talk's (`tokuly.chat.draft.<user id>.<conversation id>`): the first start of a later version
  takes that away for every account of the browser before the page is used (`apps/web/src/lib/drafts-before.ts`). An
  ordinary talk's words are put back among the drafts once the account's own database here or the server
  (`GetConversation`) has said of each talk whether it is secret. Of an account that is signed out, or where the server
  does not say, an account without such a database is taken to have written in ordinary talks only; any other's words
  stay in memory until the talk is opened.
  A device reads the messages in order, applying the commits between them, and keeps what each said (MLS
  spends a key on reading; a device cannot read its own messages, so it keeps what it sent). Beside a commit the
  server keeps who made it and the devices the group then holds: a device without state waits for a
  welcome, or starts the group over (a new group with every live device, joined from welcomes) when none of the
  group's devices is left to add it. Messages already read stay readable.
  A connection that comes back (a phone's app returning from the background) syncs the talks opened before: what came
  meanwhile was announced to nobody.
- **On the phone.** Hermes has no WebCrypto: OpenSSL answers in its place (`react-native-quick-crypto`), set up with
  the engine, so an app that opens no secret talk loads neither. The device's signing key, and the random key of the
  database, are in the phone's secure storage (Keystore, Keychain, by `expo-secure-store`); group states, KeyPackages'
  private parts and what was read are in that database, which SQLCipher encrypts as a whole (`expo-sqlite` is built with
  it; an app whose SQLite cannot encrypt opens no secret talk). A database without its key, as from a backup restored
  on another iPhone (Android backs up neither), is thrown away.
  Each session on the phone has a store and keys of its own, named by its server and its ID. They go when the phone no
  longer holds the session: it signed out, the server ended it, or the account was taken off the phone's list (and at
  the next start, once the server said whose session it is, what was left behind). An account set aside for another one keeps them, as a browser does until the
  sign-out: there is no backup of the keys, so a switch would lose what was said, and the other person would see a
  device leave and join each time. Set aside, nothing opens its store; it is opened again after the switch back, with
  the second factor where the switch asks for it. What was typed and not sent stays in
  memory: it is lost on a switch and when the app is closed, never written down in the clear.
  A message on its way waits in that same store until it is sent, is given up, or the person leaves the talk
  (`packages/secret-talk/src/waiting.ts`): its words in the database, its files encrypted beside it as they go to the
  server. So an app that was closed sends it when it runs again; outside the store is only that something waits, not
  what or in which talk. A browser keeps it in memory and asks before the tab is closed over it. (An ordinary talk's
  unsent words are then its draft; nothing of a secret talk is written down.)
  Files read stay encrypted on the disk beside the database, which holds their names and, in the messages, their keys; one
  that no row names goes when the store opens. Players, pictures and the share sheet read from the disk, so a file that is shown
  is decrypted into the app's cache (never the gallery or the image cache) and deleted when nothing shows it, at the latest when
  the app goes to the background; what an app that was ended still showed goes at its next start, and so does the copy handed to another app from the viewer. Android gives an app as
  little as 192 MB, so a file crosses to JavaScript a MiB at a time, a part of an upload is cut out the same way, and a
  player of a file as it was recorded buffers 32 MiB of it (`RECORDED_BUFFER`).
- **Later phases.** Mini-app cards.

## For other domains

```rust
// Get or create the direct conversation of two users for a flow the server starts itself (a thank-you
// after a gift, demo bots). No privacy audience is consulted and nobody has to accept a request.
Chat::open_direct(&self, a: Uuid, b: Uuid) -> AppResult<Uuid>

// Post a text message as a member. Goes through the normal pipeline (unread counts, realtime,
// notifications, link preview) but skips request allowances and rate limits.
// Fails with CONVERSATION_NOT_FOUND (not a member), MESSAGE_EMPTY, TEXT_TOO_LONG,
// CONVERSATION_READ_ONLY (block, deleted account).
Chat::post_text(&self, conversation_id: Uuid, sender: Uuid, text: &str) -> AppResult<Uuid>

// Post a server notice (SYSTEM_EVENT_TYPE_NOTICE, no sender, pushed as `message_created`). It moves no
// unread counter, brings no hidden conversation back, requests no notification, cannot be reported or
// reacted to. Posted once per `key`; returns false when it was there already or dropped by the daily
// per-conversation cap. Fails with CONVERSATION_NOT_FOUND, NOTICE_KEY_INVALID, NOTICE_INVALID.
Chat::post_notice(&self, conversation_id: Uuid, key: &str, notice: Localized) -> AppResult<bool>
// The same for many conversations, queued as jobs and posted in the background.
Chat::queue_notices(&self, conversation_ids: &[Uuid], key: &str, notice: &Localized) -> AppResult<()>
tokuly_chat::direct_conversations_of(core, user_id) -> AppResult<Vec<Uuid>>    // any state

// The two people of a direct conversation, members or not; None for groups and unknown conversations.
// How a consumer that knows only a conversation learns who it connects (the server bridges it).
tokuly_chat::direct_members(core, conversation_id) -> AppResult<Option<(Uuid, Uuid)>>

// For what is shared with a group outside its messages (a 2-second vlog): the groups someone is in and
// since when (who joins sees nothing from before), who is in one, and what they are called. Direct
// conversations, secret talks and anonymous groups are not among them. `group_membership` fails with CONVERSATION_NOT_FOUND.
tokuly_chat::groups_of(core, user_id) -> AppResult<Vec<GroupMembership>>
tokuly_chat::group_membership(core, conversation_id, user_id) -> AppResult<GroupMembership>
tokuly_chat::group_member_ids(core, conversation_id) -> AppResult<Vec<Uuid>>
tokuly_chat::group_names(core, conversation_ids) -> AppResult<HashMap<Uuid, GroupName>>
// Which of these people are in the group, on the connection of a transaction that decides by it.
tokuly_chat::of_these_in_group(conn, conversation_id, user_ids) -> AppResult<Vec<Uuid>>
tokuly_chat::is_asked(core, conversation_id, user_id) -> AppResult<bool>
// Whom something started from the group asks: everybody in it but the caller and people in a block with them.
tokuly_chat::everyone_else_in(core, conversation_id, user_id) -> AppResult<Vec<Uuid>>
```

## Events

Payload structs live in `tokuly_chat::events` and are written in the transaction of the change.

Emitted:

- `chat.conversation.created` — a direct conversation was opened or a group created (no actor for `open_direct`).
- `chat.member.left` — a user left, was removed, or lost the membership with their account; one for everybody in a group
  that ends.
- `chat.invitation.ended` — somebody who was asked into a group did not come: they declined, it was taken back, or a block ended it.
- `chat.group.ended` — a group is gone, with its name, whose it was and who was asked into it; after everybody's `chat.member.left`.
- `chat.message.deleted` — deleted for everyone: by its sender, a manager above them, moderation (`moderated`), or
  because its last upload was taken down (no `deleted_by`); also when it disappeared (no `deleted_by`).
- `chat.request.seen` — a message request (or the invitation to a secret talk) was read in its talk or answered, by writing back or
  becoming friends too; or an invitation to a group is over: answered, taken back, or ended by a block or with
  the group. What its recipient was told of it is read ([notify](notify.md#events)). Its sender is not told.
- `chat.call.ended` — a call ended, with its end reason, duration and everyone who was ever connected.
- `subject.deleted` — shared event ([`docs/develop/backend/cross-domain.md`](../develop/backend/cross-domain.md))
  for each deleted message, so saves and share counts elsewhere go; deleting a conversation announces every
  message in it in the deleting transaction. The message stays reportable from what this domain keeps.

Sending a message emits no domain event (too frequent); it is counted in analytics.

Consumed by durable consumer `chat`, every handler idempotent:

- `identity.user.deleted` — memberships, reactions, call participations and co-presence go; their messages stay
  (the sender renders as a deleted user). Direct conversations turn read-only for the other side (a live call fails,
  a POV request is cancelled) and are deleted once both accounts are erased. Groups lose the member with the usual
  system message; a group nobody is left in is deleted and its uploads released.
- `social.user.blocked` / `social.user.unblocked` — the direct conversation turns read-only / writable again; a block ends
  the invitations one of the two sent the other.
- `social.friend.accepted` — a waiting message request between the two is accepted.
- `media.asset.playable` / `.ready` / `.failed` — messages showing the upload are pushed again with the video as it is
  now (what it plays is [asked for](media.md#pictures-are-copied-videos-are-asked-for), not stored).
- `media.asset.deleted` — a takedown: the upload leaves every message; a media message left with nothing becomes a
  tombstone; a group using it as icon loses it.
- `notes.note.asked` — queues the answer of Tokuly Bot to the note; `notes.note.deleted` — what is kept about having
  answered it goes.
- `admin.content.removed` — `SUBJECT_TYPE_CHAT_MESSAGE`: the message is deleted for everyone (`moderated`); other
  subject types are ignored.

## Realtime

`ChatEvent`, always user-scoped: every device of the members concerned, the actor's other devices included. Members
who declined a conversation receive nothing from it. Contract and ordering:
[`realtime.md#client-contract`](realtime.md#client-contract).

- `message_created` — any new message (user, system, call, POV) to members who can see it.
- `message_updated` — edited, deleted (tombstone), link preview, attachment finished/failed/removed, pinned, call or
  POV state changed, a photo or video that opens once was opened or is over.
- `answer_grew` — an answer of Tokuly Bot has more words: all of its text so far with its revision, to the members who can
  see it. Its first words are a `message_created`, its end is a `message_updated` with reason ANSWERED.
- `messages_expired` — messages disappeared: their IDs, once the job settled them.
- `reaction_changed` — a reaction was added or removed, with the new count of that emoji.
- `poll_changed` — a vote in the poll of a message, or its end: the counts to everyone who can read it, and with their own
  choices to every device of whoever voted.
- `read_receipt` — another member's read cursor moved forward, to the accepted members but the reader; reading a
  message request tells nobody. In an anonymous group it says from where to where, and not whose.
- `read_state` — what is unread for the member changed by reading or by the unread mark, to their own devices.
- `typing`, `presence` — to accepted members, without members in a block with the sender. `presence` carries the
  complete set of members shown as present.
- `conversation_updated` — shared fields to all members, or one member's own state (role, request accepted,
  preferences changed on another device, the secret talk beside a direct one).
- `conversation_removed` — the member left, was removed, hid the conversation or declined the request, its owner closed the group, or who sent a message request took it back (to both; not to whoever declined it).
- `group_invitation_changed` — to the person: they are asked into a group, or not any more.
- `invited_to_group_changed` — to the members: who is asked changed.
- `call` — a call started ringing, was answered, gained or lost a participant, or ended.
- `secret_talk` — a secret talk's group moved to a new epoch or the devices that belong in it changed, to every
  device of the members.

Bus subjects other crates depend on: typing arrives on `sys.typing` and co-presence on `sys.conversation_presence`,
both forwarded by the realtime gateway (`tokuly_core::presence`); signals from non-members and unwritable
conversations are dropped.

## Notifications

Through `tokuly_core::outbound::notify`; path `/chat/<conversation>`; the notify domain applies per-person mutes.

| Kind | Recipient | Channels | Notes |
|---|---|---|---|
| `chat.message` | other members | push | Collapsed per conversation. Not for members who muted it, have it open, are blocked with the sender (groups), or a pending/declined request. |
| `chat.mention` | mentioned members | push | `@handle` gets through a conversation mute, `@all` does not. |
| `chat.request` | recipient of a message request | inbox + push | Once per request; does not quote the message. One written after the earlier was unsent or taken back is told again. |
| `chat.reaction` | author | push | Collapsed per message; not when muted, present or blocked; deduplicated per reacting person. |
| `chat.group` | users added to a group | inbox + push | Also for the initial members. |
| `chat.invited` | a friend asked into a group that asks first | inbox + push | Actor is who asks; opens the invitation. Three times a day for one pair. |
| `chat.join_request` | the owner and admins of a group | inbox + push | Someone waits to be let in; collapsed per conversation. |
| `chat.call` | callees | push, urgent while ringing | Direct calls and groups up to `MAX_RINGING_GROUP_MEMBERS` ring; larger groups get a normal push. A missed call replaces the ring with an inbox + push notice. Answering or declining on one device, or leaving the conversation, sends a silent `Stop` so other devices stop ringing. |
| `chat.pov` | other side of a POV request; in a group, every other member is asked | inbox + push | `data.event` is `requested`, `answered` or `saved`. Not for members who muted the conversation, have it open, have not accepted it, or (groups) are in a block with the actor. |
| `chat.secret` | the friend invited to a secret talk | inbox + push | Secret messages notify as `chat.message` with a locked placeholder. |

Analytics events `chat.message.send` (`kind`, `group`, `anonymous`, `forwarded`) and `chat.call.end`. Messages and call minutes feed the best-friend ranking
(`tokuly_social::graph::record_interaction`).

## Background work

- The card of a message's first link is looked up by [media](media.md#links-in-texts), which has chat push
  `message_updated` at every look that changes the preview. A forwarded message takes the preview along when there is
  something in it, and is looked at like a new one otherwise. Job `chat.link_preview` hands on the looks that the
  release before queued ([until when](../agents/release.md)).
- Job `chat.bot_reply` — queued with a message that addresses Tokuly Bot, and answers it; claims the message first so
  that a job that runs twice answers nothing twice, then writes the answer or posts a fixed text (limit reached, assistant off, AI failed). A process that stops gives an answer
  three seconds to end by itself, then ends it as interrupted.
- Job `chat.bot_note` — queued by `notes.note.asked`, and answers that note; claims it first in the same way.
- Job `chat.bot_answers` (every 10 seconds) — ends as interrupted the answers nobody has written on for 15 seconds: their
  process was killed.
- Job `chat.notices` — posts `Chat::queue_notices` batches; conversations that are gone are skipped.
- Job `chat.ringing` — queued with a call that rings, for when its ringing time is up; does nothing for one that was
  answered, declined or is over.
- Job `chat.presence` (every 10 seconds) — announces members who left a conversation silently.
- Job `chat.calls` (every 30 seconds) — ends ringing past its time that no `chat.ringing` ended, and compares live calls
  with LiveKit (a joined participant who never connected, or has stopped being a member, is put out; a call is skipped
  while LiveKit does not answer; LiveKit webhooks are not used).
- Job `chat.povs` (every minute) — POV expiry.
- Job `chat.disappear` (every 10 seconds) — settles messages whose time is over and erases those settled ten minutes
  ago. One transaction per conversation and 500 messages; a conversation that fails is logged and tried at the next
  run, the others go on.
- Job `chat.view_once` (every 10 seconds) — takes away the uploads that open once and that nobody is left to open, and lets
  go of the files of those taken away ten minutes ago; one transaction each, under the lock on the conversation.
- Job `chat.secret_devices` (every 10 seconds) — deletes secret talks' devices of ended sessions and tells the devices
  that are left.
- Job `chat.housekeeping` (every hour) — removed texts past their retention, what secret talks kept for devices that are
  gone.
- At every worker start, once: direct conversations of two erased accounts that earlier erasures left behind.

## Registrations

- Subject `SUBJECT_TYPE_CHAT_MESSAGE` (reports only): resolves for members who can see the message (not from before
  they joined or cleared history, not declined) and for reports also a deleted message while its kept text lives; an
  edited or deleted message reports as its version history. A report holds its uploads from its own transaction on
  (`lock_for_report`). Owner is the sender; notices resolve nowhere.
- Subject `SUBJECT_TYPE_GROUP_INVITE`, named by its code: the card of a link to it, with the group's name and picture, to
  whoever the invite's page would let in. No comments, reactions or reports.
- Exporter `chat`: conversations (with role and preferences), the person's own personas, invites made, waiting join requests, groups joined by an
  invite, sent messages, reactions, calls, POV requests, AI
  settings and which own API keys exist (provider and last four characters, never the key). Messages that disappeared
  are not in it. Of what opens once: which ones the person opened, and when (`view_once_opened`).
- Asset holders `chat:message:<id>` (every upload a message shows, until the message's end if it has one; withdrawn and
  released when the message is deleted for everyone, a POV answer expires or the group goes) and `chat:icon:<id>`.
- LiveKit room `tokuly-call-<call id>`: created when the call starts, deleted when it ends; join tokens grant that
  room only and are short-lived.

## Settings

Groups: LiveKit (`TOKULY_LIVEKIT_*`: all four or none, a partial set is a startup error), call ringing time,
AI providers and limits, group size, edit window, message-request allowance, POV windows, message rate, and secret
talks (on/off, devices per account, members of a group). `disappear_test_seconds` makes every time that short to try disappearing messages
out; a production server refuses to start with it. Values
and defaults are in `tokuly.example.toml`. AI provider settings are initial values: once a provider is saved in the
staff console (`AssistAdminService`) the saved values win; operator keys are sealed and shown only as set plus last
four characters.
