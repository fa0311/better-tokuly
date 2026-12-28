# ask — 質問箱・ほめ投票

Crate `tokuly-ask`, migrations `1800_ask.sql` to `1815_ask_erased_senders_hidden.sql`, API `tokuly.ask.v1` (`QuestionBoxService`, `PromptService`,
`ComplimentService`, `AskModerationService`, realtime `AskEvent`). Depends on `identity`, `social`, `media`,
`stamp` and `wallet` (ledger functions only).

Anonymous question boxes (質問箱), prompts (お題: the owner asks friends something and collects responses) and
compliment polls (ほめ投票: rounds of positive questions, four friends each; the picked friend gets an anonymous
"flame", hints about the voter cost coins, finishing a round earns coins). Owners publish answers to a Q&A page
with an audience (public, friends) or keep them private; answers can be liked and commented through
[engagement](engagement.md#for-other-domains).

## Behaviour

Anonymity is the product here. Questions, prompt responses and flames are anonymous unless the sender signs.

- **The sender never reaches the recipient.** The recipient-side row types select the sender only for signed items
  and compare it with the viewer inside the database; flames have no sender column.
- **Blocking a sender without learning them.** `BlockSender` copies the sender from the item into
  `ask_sender_blocks` in the database, one row per blocked item (a list of blocks never shows two items came from
  one person); the block survives the sender's account.
- **A blocked sender is not told.** What they send counts towards their limits and is not stored; `AskQuestion` and
  `RespondToPrompt` answer everyone with the same empty response. The sender's list shows what is there, so a question
  that was not kept is not in it. A friend who blocked the voter is not among the choices of a poll.
- **The sender learns nothing else.** Read, archived, filtered and deleted all look like "waiting"; an
  unanswered question leaves the sender's list after the retention whatever became of it, so the purge shows
  nothing.
- **Few friends make a sender easy to guess.** Nothing is refused for that: the box's settings say so
  (`settings.fewFriends`).
- **Nothing that arrived disappears** when the recipient blocks a sender (here or in the social graph) or mutes a
  friend. A social block withdraws only *signed* waiting items, in both directions; the box is `BOX_NOT_FOUND` for
  both from then on.
- **Nothing follows the sender's account.** An item is in nobody's list until the delivery worker handled it
  (`delivered_at`); that worker is the only place that looks at the sender's account (a suspended sender's item is
  taken down). What a flame sells as hints is fixed at vote time (`ask_flames.hints`), so the price list is
  the same whatever the voter did since.

  | Sender's account | Anonymous items | Signed items |
  |---|---|---|
  | suspended | unchanged everywhere | hidden while suspended |
  | deleted | unchanged, pictures included (the item holds the upload) | stay, without the name |
  | blocked by the recipient (social) | unchanged | withdrawn if still waiting; one whose answer is [down](#behaviour) is not |

- **Pictures** (question or prompt response, when the recipient's `allow_images` is on): the media pipeline
  re-encodes to WebP without metadata and the public asset view has neither owner nor file name. The one link to a
  person would be the same upload appearing twice, so a picture must be an upload nothing else holds
  (`IMAGE_ALREADY_USED`). Attaching it elsewhere afterwards cannot be prevented here. Between whom an unsigned one was
  sent is written down with it (`ask_unnamed_uploads`): a case screening opens about it, also after the item is gone, tells
  neither of them who the other is. The row stays as long as the case, or goes with the picture; an erased account is
  taken out.
- **Reportable whatever became of it.** `BlockSender` and the subject resolver work on anything that was
  delivered, also after the recipient deleted it or the sender withdrew it. Removed, withdrawn and taken-down
  items are kept for moderators until the retention passes (counted from removal) and no takedown of them can be reversed
  any more, then
  the periodic purge erases them. The picture of a question its sender withdrew is off its public address at once
  ([withdrawn](media.md#withdrawn-assets)). That of one the recipient deleted is not, while the sender still finds the
  question in their list: a picture that went would tell them.
- **Moderators see the sender** through `AskModerationService.Inspect*`, except for items sent to or by themselves
  (`CONFLICT_OF_INTEREST`); each look is in the audit log, about the sender, whom the log names to nobody
  (`ask.sender_revealed`, [admin](admin.md#behaviour)).
- **What was asked and what was answered are two subjects.** A question and its answer have one ID and two authors, and
  a response is its sender's until the prompt's owner puts it on the page. To reports, cases, takedowns and the log the
  type says which is meant, so whose it is never depends on who looks or on what became of the item: as
  `SUBJECT_TYPE_RECEIVED_QUESTION` it is what somebody was sent, its sender's; as `SUBJECT_TYPE_QUESTION` it is what the
  recipient answered or shows, theirs by name, also when only the asker can read it. Each has cases of its own: a report
  of an answer never joins the case about the question, and a decision about the one is none about the other. The recipient
  can report what they got after answering it on their page too.
- **A takedown removes what was decided about, and what cannot stand without it**
  ([`takedowns.rs`](../../backend/crates/ask/src/takedowns.rs)), whatever the age of anybody in it:

  | Taken down | Goes | Stays | Told by this domain |
  |---|---|---|---|
  | an answer (`QUESTION`) | the answer, with its likes and comments | the question, waiting in the inbox of its recipient and for nobody else | nobody. Its author has the notice of the decision; the asker is told nothing and finds it waiting |
  | a question (`RECEIVED_QUESTION`) | the question for everyone, and an answer to it | | its recipient, that it was the question and not their answer (`ask.question_removed`) |
  | a response on its page (`QUESTION`) | its place on the page, until that is reversed (`RESPONSE_KEPT_OFF_PAGE`; its owner reads `kept_off_page`): the words are somebody else's and cannot be changed | the response, with the prompt's owner | nobody |
  | a response (`RECEIVED_QUESTION`) | the response for everyone, and its place on the page | | the prompt's owner (`ask.response_removed`) |
  | a prompt (`QUESTION`) | the prompt with its page | | nobody |

  The decision is about the author of what was decided about alone: no case, strike or sanction falls on a recipient for a
  question. The recipient may answer again after their answer was taken down. A reversal undoes exactly what that takedown
  did ([admin](admin.md#behaviour)): an answer taken down on its own stays down when its question comes back, and one that
  was given back while its question is down comes with the question. An answer in whose place a newer one stands, or whose
  question the recipient deleted meanwhile, does not come back, and the appeal says so. A response whose prompt is down is shown
  again with the prompt, and one whose prompt was deleted never: the appeal says that too. A signed question that waits does
  not come back past a block between the two. Whose answer comes back with its question is told once, by this domain
  (`ask.answer_back`; of a response's place on the page, `ask.response_back`), whether or not they had appealed
  themselves: they were told when it went. Of an answer given back by its own appeal, the answer to the appeal has said
  so; of a question nobody had answered, the recipient is told nothing.
- **Down is not gone.** While the takedown of an answer can still be undone, its question counts as answered to everybody but
  its recipient (`counts_as_answered!`): whoever asked cannot withdraw it (`QUESTION_ALREADY_ANSWERED`), it stays in their
  list whatever its age, and a block between the two leaves it where it is. They still find it waiting, since nobody tells
  them of the takedown. Its recipient has it in the inbox, and may answer, archive or delete it; once they
  deleted it, there is nothing for the answer to come back to, and the sender may withdraw it like any other. Staff who
  look at the question are told that the answer they read is down (`answer_taken_down`).

  Once the takedown is final (the appeal refused, or the time for one over), the question is one that was never answered.
  What is lost then:

  | Final | Lost for good |
  |---|---|
  | the takedown of an answer | the answer, with its likes and comments. The question can be withdrawn and leaves the sender's list with its age. One that is signed is withdrawn at once if the two have blocked each other since |
  | the takedown of a question | the question and the answer to it, also an answer whose own appeal was granted and that waited for the question |
  | either, because an account was erased | whoever asked: a question of theirs that is down, and so the answer to it. Whoever was asked: their answer |

  The author of an answer that waited reads on the page of the decision that it cannot be brought back; no notification
  says so.
- **A case about something received is about its sender, whom it hides**, signed or not. The subject resolver names nobody
  as its owner, to staff as to the recipient. Site moderation asks `authorship_for_moderation` instead
  ([admin](admin.md#behaviour), `HiddenOwners`): the sender is the hidden owner of the case and of a takedown without one,
  so a moderator who is not involved can warn or suspend from the case, and the one who was asked, or who sent it, is
  shown no account, decides nothing (`CONFLICT_OF_INTEREST`) and is told nothing of the day on which a colleague did
  (`is_party_for_moderation`; the log hides a look at a 🔥 the same way, about which no case is). Between whom the item was
  sent is written down when a case is opened about it and when staff look up its sender (`ask_moderated`), since the item
  may be gone while the case and the log's entry stay, and the item hides a sender also when they are erased and nobody
  can be named; an erased account is taken out, also when it is erased during the
  look (`moderated.rs`: whoever writes the people down holds the item, and the erasure comes to them after the items).
- **Rounds.** Everything a user does to their rounds is serialized by an advisory lock; a request reads what it
  needs first and takes the lock last, and code holding a transaction uses only that connection. A round's reward
  that could not be paid when it ended is paid by the timer `ask.rewards`, whether or not the player comes back, or by
  their next `GetRound` if that is sooner; the purge keeps the round until then. A bot's round, and one of an account
  that was erased meanwhile, ends with no reward.
- **Hints** are sold as the buyer was shown them: a purchase names the hint (`position`) and its price
  (`expected_price`). One they have already, from
  an earlier tap, another device or a migration, is given again for nothing; the next one is charged; any other is
  refused (`HINT_NOT_NEXT`), and so is one whose price is another now (`PRICE_CHANGED`). A hint is paid once however many purchases race, and the coins are taken in the transaction
  that stores it: nobody pays for one they do not have.
- **Filtered words.** Words (server-wide list plus the owner's own) hold a question or response in the
  recipient's FILTERED folder.
- **Numbers.** How many answers a Q&A page has (`ask_answer_counts`, per audience) and how many responses a prompt's
  (`ask_prompts.published_count`) is stored, kept by triggers on the questions and responses. What a sender signed is
  not counted while they are suspended (`sender_suspended`, moved by the `identity.user.*` events below; never set on
  anything anonymous). The other three counts of a prompt are for its owner and read for nobody else.

## For other domains

`Ask::new` registers the subject resolver, a profile card and a data exporter (see [Registrations](#registrations));
the crate exports no functions for other domains. Delivery events (`ask.*.stored`) are private to this domain.

## Events

Payload structs are in `tokuly_ask::events`; all are written in the transaction of the change.

Emitted:

- `ask.answer.published` — the owner answered (`first: true`), or an edit changed the audience. Actor: the owner;
  says nothing about the asker.
- `ask.answer.deleted` — an answer went away (owner, its question, its only content was a deleted
  upload, or it was written after its question was decided about). Not on another takedown, which
  `admin.content.removed` tells and which can be reversed. Actor: the owner or nobody.
- `ask.prompt.opened` — a prompt was posted to the owner's friends.
- `ask.round.completed` — a user finished a poll round; says nothing about who was picked.
- `subject.emptied` — with `ask.answer.deleted`, when the owner deleted the answer or its only content was a deleted
  upload: likes, comments, saves and shares of the answer go, and the next answer to the question starts with nothing.
- `subject.deleted` — a question, prompt or prompt response was purged (a question and a response as both of their
  types); only the periodic purge emits it.
- Delivery queue `ask.question.stored`, `ask.response.stored`, `ask.flame.stored` — an ID only, no actor, fired
  for held items too. Never consume them.

Requests to the generic domains (see [cross-domain](../develop/backend/cross-domain.md)):

- `search.changed` — kind `answer`, one document per public answer. Removed when the answer stops being public,
  is deleted or taken down, the owner is deleted, or while the owner or the asker of a *signed* question is
  suspended.
- `activity.recorded` — `ask.answered` when an answer first appears on the Q&A page (public or friends; private
  records nothing). With `on_map` it carries where the owner answered
  ([`Where`](geo.md#where-things-happened)); an asked question never says where it came from: it may be anonymous.

Consumed (durable consumer `ask`, `Ask::handle_event`, every handler safe to repeat):

- `ask.question.stored`, `ask.response.stored`, `ask.flame.stored` — delivery, once per item (`delivered_at`);
  tells the recipient if it arrived.
- `ask.answer.published` (`first: true`) — notifies the asker and pushes `question_answered`.
- `ask.prompt.opened` — notifies the owner's friends except those who muted the owner.
- `identity.user.deleted` — their box with its answers, their prompts with all responses, rounds, settings, sender
  blocks and received flames are deleted. What they sent stays as it was; the sender is cleared and signed items
  become anonymous. Sender blocks made *of* them stay, pointing at nobody.
- `identity.user.banned` / `identity.user.unbanned` — remove / restore search documents of public answers in their
  box and of questions they asked under their name, and take what they signed out of the stored numbers / put it back.
  Anonymous items are not touched.
- `social.user.blocked` — withdraws signed, still waiting questions and responses between the two; forgets their
  friendship here. Anonymous items stay on purpose.
- `social.friend.removed` — forgets how often the two were shown to each other in polls. Friendship age and mutes
  come from `tokuly_social::graph` (`friends_since`, `muted_friend_ids`, `muted_by`).
- `admin.content.removed` / `admin.content.restored` — `SUBJECT_TYPE_QUESTION` or `SUBJECT_TYPE_RECEIVED_QUESTION`:
  removes the answer, question, prompt or response with that ID as described under [Behaviour](#behaviour) / puts it back.
  Of a question both types are told, for the answer goes with it.
- `admin.content.expunged` — the takedown of an answer is final: its question, if signed and still waiting, is withdrawn when
  the two have blocked each other since.
- `media.asset.deleted` — the image leaves the question, response or answer; an answer that was only that image
  goes with it.

## Realtime

`AskEvent`, always user-scoped and never naming an anonymous sender:

| Event | Sent to | When |
|---|---|---|
| `question_received` | box owner | A question reached the inbox (not a held one). |
| `question_answered` | asker | Their question was answered. |
| `flame_received` | the picked friend | A flame reached them. |
| `prompt_response_received` | prompt owner | A response reached them. |

## Notifications

Notifications about anonymous items have no actor and no name, never quote a question, and apply no per-friend
mute (it would reveal the sender).

| Kind | Recipient | Actor | Path |
|---|---|---|---|
| `ask.question` | box owner | the asker if signed | `/ask/inbox` |
| `ask.answered` | asker | the box owner | `/ask/q/<question>` |
| `ask.prompt` | each friend of the owner who did not mute them | the owner | `/ask/prompts/<prompt>` |
| `ask.prompt_response` | prompt owner | the responder if signed | `/ask/prompts/<prompt>` |
| `ask.flame` | the picked friend | none | `/ask/flames` |
| `ask.question_removed` | box owner, if they had it in front of them | none; it names no question either | `/ask/inbox` |
| `ask.response_removed` | prompt owner, the same | none | `/ask/prompts/<prompt>` |
| `ask.answer_back` | box owner, when their answer is back with its question | none | `/ask/q/<question>` |
| `ask.response_back` | prompt owner, when a response is back on their page | none | `/ask/prompts/<prompt>` |

## Background work

Two timers: `ask.purge`, every 10 minutes (erases removed items past the retention, deleted prompts with what is left
on them, rounds older than 30 days; releases their uploads), and `ask.rewards`, every minute (pays the rewards of rounds
that ended more than a minute ago and are still owed; one that fails keeps no other from its turn, and the run fails).
`Ask::spawn_workers` starts the event consumer and a bank loader at start (copies the built-in poll questions from `crates/ask/data/poll_questions.tsv` into
`ask_poll_questions`: new ones enabled, known ones keep the `enabled` staff set, removed ones switched off; also
runs before the first poll of a process).

## Registrations

- **Subject resolvers**, both by the ID of the item. Neither ever names a sender: engagement hides a subject from anyone in a
  block with its owner, which would tell.

  | `SUBJECT_TYPE_QUESTION`, owned by the owner of the box or the prompt | Resolves for | Likes / comments |
  |---|---|---|
  | an answer in public or for friends | anyone its audience includes, the asker, the owner, staff | yes |
  | a private answer | the asker, the owner, staff | no |
  | a prompt; a response on its page | the owner, their friends, staff | no |
  | a question without an answer, a response that is not on the page, anything taken down | nobody | |

  | `SUBJECT_TYPE_RECEIVED_QUESTION`, `owner_id` nil | Resolves for | Likes / comments |
  |---|---|---|
  | a question or a response, whatever became of it | its recipient once it was delivered, staff | no |
  | one that was taken down, a prompt | nobody | |

  What is not public is a look of staff in the audit log ([admin](admin.md#behaviour)). Staff find all there is of both types
  (`open_to_staff`), so a takedown of an answer to a question nobody answered is refused (`SUBJECT_NOT_FOUND`).
- **Profile card** `ask.box` on profiles of users whose box is open (order 40).
- **Data exporter** `ask`: settings, questions received (sender only if signed) and sent, sender blocks, prompts
  with responses, responses sent, flames received with bought hints, votes, rounds.
- **Coins** through `tokuly_wallet`, memos carry only the user's own IDs: `ask.round` grants
  `round_reward_coins × votes / polls` once per round (key `ask.round:<round id>`; a skipped-only round pays
  nothing); `ask.hint` spends the price of a hint about a flame's sender (key
  `ask.hint:<flame id>:<position>`).
- **Roles:** `moderator` — `InspectQuestion`, `InspectPromptResponse`, `InspectFlame`, `ListPollQuestions`;
  `admin` — those plus `AddPollQuestion`, `SetPollQuestionEnabled`.

## Settings

`TOKULY_ASK_*`: the server-wide filter word list, send and receive limits per hour/day (the brake on a pile-on),
round size, cooldown and reward, shuffles per poll, hint prices and the retention. Keys, defaults and which are
console-editable are in `tokuly.example.toml`.
