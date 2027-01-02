# admin — 管理・モデレーション

Crate `tokuly-admin`, migrations `1600_admin.sql` to `1624_admin_content_return.sql`, API `tokuly.admin.v1` (`ModerationService`, `DecisionService`, `AppealService`, `UserAdminService`,
`AccessBlockService`, `FeatureFlagService`, `AnnouncementService`, `SystemService`, `ServerSettingsService`). No realtime events.
Depends on `identity` only; everything else is bridged in by the server (see [For other domains](#for-other-domains)).

Moderation (the report queue from engagement, case resolution, takedowns, appeals, a moderation log), user administration
(search, suspend, ban, roles, verified badge), access blocks, feature flags, announcements, server statistics, the audit log and the
console for server settings. Every RPC needs the `moderator` or `admin` role (admins hold every role) except
`AnnouncementService.ListAnnouncements` / `GetAnnouncement`, which are public, and `DecisionService`, which is the
person's own side. Each RPC's proto comment names its
role.

## Behaviour

**A report becomes an action.** `engagement.report.created` files into the subject's open case (one open case per
subject, one row per report, idempotent on `report_id`). A moderator resolves it with `ResolveCase`: DISMISS,
REMOVE_CONTENT (emits `admin.content.removed`, notifies the owner), WARN, SUSPEND or BAN (locks the account, signs
it out, mails the owner), or MARK_ADULTS_ONLY (the content stays,
[for adults only](../develop/backend/cross-domain.md#content-for-adults-only); its owner cannot take that mark off).
WARN, SUSPEND and BAN can take the content down in the same resolution.
`TakedownContent` removes content by reference without a report and resolves an open case through the same path.
Every reporter is told the outcome. Everything a resolution does commits in one transaction; the sign-out follows
(identity's consumer of `identity.user.banned` does it too, should that fail). Suspended accounts cannot read
notifications, so suspension and lift go by mail, in the account's
locale: a [job](../develop/backend/jobs.md#mail) queued in the transaction of the decision.

**An account's erasure ends the cases about it** (`Admin::end_cases_about_account`), open or decided, in the transaction
in which this domain forgets the account.

- The case and the decisions in it no longer hold the account's ID, title or path. The rest stays: the categories, the
  reports, the times, who decided and how. The console shows "deleted user" where the account was.
- An open one is closed with the reason "account deleted", without a resolution and by nobody. It is no dismissal. Who
  reported the account is told once that it is deleted, and hears no verdict.
- Cases about accounts that were erased before this was so are ended at the upgrade (migration 1622), which tells only
  who reported in the last 90 days: a notice about something from years ago helps nobody. 90 is the default of
  `TOKULY_MODERATION_EVIDENCE_DAYS`; a migration cannot read the setting. Everybody else finds "account deleted" at the
  report in their list.
- No such case is opened again (`CASE_ACCOUNT_DELETED`), from the moment the account is erased. A report that arrives
  later is filed in a case that ends at once.
- The ID is not kept in case the person comes back: an erased account does not, and a new account is a new account.

A case about *content* of an erased account goes on knowing which content it was, and can be reopened; it is about nobody.

**Decisions and appeals** (`appeals.rs`, `appeals_svc.rs`). An entry of the moderation log against a person (a removal, a
warning, a suspension, a ban, a mark for adults only, or an upload withheld by screening, kind HOLD) is a *decision*. The person sees each of
them (`DecisionService`: what, why, until when) and may appeal once, in their own words, for
`moderation_actions.appeal_days` from the date of the decision. The days are written with the decision
(`TOKULY_MODERATION_APPEAL_DAYS`, default 30), so a change of the setting does not touch those made before; decisions
from before there were appeals have 30 days from their own date too.
Nothing is uploaded with an appeal, and nobody but the person and moderators ever reads it: reporters are not told that
there is one.

- **Who may.** Whoever the decision is about, whatever their age; nothing in the flow says an age. For anybody else a
  decision does not exist (`DECISION_NOT_FOUND`). A suspended account has no session: the refused sign-in
  (`ACCOUNT_BANNED`, after password and second factor) carries an `appeal_token` for an hour, which opens
  `DecisionService`, the account's deletion and its taking back, and nothing else ([identity](identity.md)): the RPCs marked
  `Suspended` in `tokuly_core::api_access`, which a test calls every RPC of the API to check. It ends with the suspension it was made for. A block of sign-ins
  (below) does not stand in the way: it is mostly made for the very person who may appeal. The way is the same
  whatever the suspension is for.
- **Refusals.** `APPEAL_ALREADY_SENT`, `APPEAL_TOO_LATE`, `DECISION_FINAL` (a dismissal, a decision that was taken
  back, or one that is itself the answer to an appeal), `APPEAL_TEXT_INVALID` (1 to 2000 characters, control characters dropped as in a report), and
  `RATE_LIMITED` after ten a day per account; calls with a token are also limited per address.
- **Who answers.** A moderator other than the one who decided (`OTHER_MODERATOR_REQUIRED`), who is not the person, did
  not report it and is not involved in an anonymous post (`CONFLICT_OF_INTEREST`; they get no texts either); only admins
  for a decision against staff. **When nobody else could answer**, because the deployment has one moderator, the one
  who decided may; the screen says so and the audit log records `appeal.own_decision`. The author of an anonymous post
  is named to the one who opens the appeal, counted and recorded like in `GetCase` (`appeal.author_revealed`), and
  never in the list.
- **What they see** is the log entry and the person's words. The content itself is behind the case, under the case's
  rules; an appeal opens no other view of it. A direct takedown has no case, so then title and reason are all there is.
- **The answer** is final and cannot be changed (`APPEAL_ALREADY_ANSWERED`; two at once: the first counts). It commits in one
  transaction with everything it does, the audit entry and the notification:

  | | UPHELD | CHANGED | REVERSED |
  |---|---|---|---|
  | removal | what was kept goes for good | a warning in its place, and the content is back | the content is back |
  | warning | stands | — | counts no more |
  | mark for adults only | stands | — | taken off |
  | suspension, ban | stands | a warning, or a shorter suspension counted from the original start | lifted, and what it had replaced is in force again if it has not run out |
  | withheld upload | removed (a decision of its own, which can be appealed) and its case resolved | — | shown, and its case resolved |

  A decision that was reversed or changed (`undone_at`) no longer counts in the person's record. A removal that
  resolved together with a sanction is two decisions, each with its own appeal.
- **Automatic decisions** go to a person like the others and never back to the classifier; deciding the case of a
  withheld upload answers its open appeal too.
- **The outcome** is a notification, and a mail for a suspended account.

**A takedown can be undone** ([`takedown.rs`](../../backend/crates/core/src/takedown.rs)). In the transaction that decides
a removal, admin copies the rows every domain is about to delete (what the domains registered, and what hangs on it
through foreign keys) to `content_takedowns`; media withholds the uploads, from their owner too, instead of deleting them. Reversing marks the
takedown and emits `admin.content.restored`, at which each domain puts its own rows back. Once the time to appeal is over and
no appeal is open, or an answer upheld it, the copies are deleted and `admin.content.expunged` has media delete the
uploads. An erased account takes its copies with it, and who deletes their location
history deletes the kept positions too.

What cannot stand without the content is a **part** of its takedown (`Takedowns::register_part`): the answer to a question.
It is kept under an ID of its own (`content_takedowns.part_of`), removed and restored by events of its own type, and is no
decision about anybody. Two takedowns can take the same thing, each on its own or as a part. It comes back when the last of
them is reversed: the one reversed first hands its copies and uploads to the one that stands, and once either is final it is
gone for both.

A granted appeal against a removal comes to one of three things for the content (`ContentReturn`), which the moderator reads
before answering, and the person in the notification, in the mail and on the page of the decision:

| | When | Said |
|---|---|---|
| `SHOWN_AGAIN` | nothing else keeps it down | it comes back |
| `WAITS` | another takedown stands: of what it is a part of, hangs on (a comment on its video) or is shown on (`content_stands_on`), or a second one of itself | it comes back when that does |
| `NEVER` | it was not kept, its place is taken, or what it stands on is gone | it cannot be brought back |

Content that is shown on other content with an ID of its own (`Kept::stands_on`: a response to a prompt) is back in its row at
once and is seen when the other is.

`moderation_appeals.content_waits_on` is the takedown it waits for. When that is reversed the appeal says `SHOWN_AGAIN` from
then on; when it is final or goes with an erased account, `NEVER`; and when it hands the content to another takedown
(`HandedOver`), the appeal waits for that one. Nobody reads `NEVER` about something that can still come
back. The domain that puts the content back tells its author when it is there again ([ask](ask.md#behaviour)).

It covers notes, stories, comments, shorts, videos, community threads and replies, questions, answers, prompts and
responses to them, and uploads. Everything else that
can be taken down (a community, a channel, a playlist, a stream, a plan, a place, a chat message, a stamp pack
and so on) does not come back (`NEVER`), and the mark on their record goes all the same. The same holds for what was removed before this
existed. What does not come back with content that does: clips cut from a video, watch parties, a pinned comment's
pin, a story's place in a highlight that was left empty, comment texts kept for moderators, and the copies other servers
deleted.

**What is taken down by itself comes back by itself.** Of all takedowns exactly one keeps the rows of a thing and of what
hangs on it: its own while that stands, otherwise the one that took what it hangs on. A comment that was taken down
before its video, or while that is down, stays away when the video comes back, and its replies with it; reversed while
the video is still down, it goes over to the takedown of the video and comes back with that. Its uploads go the same
way. `takedown::reverse` says which of these happened (`Reversal`), and only what is given back is announced with
`admin.content.restored`, naming what waited for it (`with`). Whose appeal was granted while the content is down is told
that theirs waits for it (`WAITS`). Whose a thing is that is taken down while what it hangs on is
down is read from the row kept with that (`takedown::owner_kept`), so they are told and may appeal as ever; one whose
owner has no account any more goes for good at once: nobody can appeal for it. What a domain only marks (community threads and replies) has a
mark of its own on each row, which does the same.

**Cases nobody reported.** [Screening](media.md#screening) asks for a case about an upload (`SUBJECT_TYPE_UPLOAD`,
`media.asset.flagged`) that matched the hash list, or that its owner shows, or tried to show, to people they did not
choose; there is none about any other upload. It is `automatic`, has no report, and its category is what the
classifier was surest of (`ILLEGAL` for a match with the operator's hash list). A match is also `urgent`: it comes
before every other case in every order of the queue. `GetCase` lists the case's uploads with their scores, whether
each is held or was only refused to everyone (`refused`), and the content that shows it (`shown_in`, as far as the
moderator may open it); the same list comes with a report about content that has pictures, without the scores of what
only chosen people were shown. A file of another server is
such an upload without an owner; its address there is given as text (`remote_url`). That list has
no other URLs: `ViewCaseUpload` gives those of one upload, for the click with which a moderator opens it, and writes
`case.upload_viewed` to the audit log first. Whatever else is decided about a match, it is removed with it
(`REMOVAL_REQUIRED`); only a dismissal gives it back. Any decision but removing the content releases the upload
(`admin.content.released`); removing it takes the file from everything that used it, while the post around it stays
(its own page, linked from the case, is where to take it down). `ListCases` says when screening is off, and since when
it has not kept up (`screening_stalled_since`). An upload shown without its author's name is handled as below.

**Content without an owner.** A post in an anonymous community channel and a message in an anonymous group of
[chat](chat.md#anonymous-groups) resolve with nobody as their owner, and so does a
[stamp somebody made themselves](stamp.md#registrations). The case
asks the bridged `HiddenOwners` lookup two questions apart (`tokuly_core::subject::Authorship`, read in `owners.rs` only):
whether the content hides its author, which the content says (`moderation_cases.owner_hidden`), and who that is, which is
nobody once the account is erased. Who is kept out goes by the first alone, so a case about an erased author keeps out
whoever is involved like any other; it has no owner and cannot sanction anyone. Without a lookup nothing is known of
either. A hidden owner is handled as the community does
(see [community](community.md)). Where an upload or a stamp was shown without a name is written down when it is sent, by
the domain that showed it, so its case knows who is involved also when the message or post was gone before the case was
opened:

- The owner of an open case and whether the case hides them are one: a later report of the same subject gives the case
  both when it knew nobody by name, and never puts one person in the place of another where either is hidden. A case
  that hides somebody goes on doing so when the account is erased. The report counts
  and is kept all the same. By name, a subject that was handed on is its new owner's.
- Lists and the answers to changes never name a hidden owner (`owner_withheld`, `target_withheld`);
  `ListCases` by `owner_id` leaves such cases out.
- `GetCase` by a moderator who is **not involved** names the owner and their moderation record and writes
  `case.author_revealed` to the [audit log](#behaviour). Involved means: reported the subject to site moderation, or
  `HiddenOwners::is_party` says so (in the community: wrote in the thread, is mentioned or answered there, reported
  it to the community's staff, or wrote the post; in chat: is, was or asked to be in the group, also
  where its owner sent a stamp of their own making;
  for a [received question](ask.md#behaviour) or response to a prompt: sent it or got it). An involved moderator gets `owner_withheld` and
  `conflict_of_interest`; `ResolveCase` and `TakedownContent` answer `CONFLICT_OF_INTEREST` whatever the action. They get no
  notes and no report but their own: who reported it is somebody of the same thread or group. A decision and the answer
  to an appeal ask who is involved in the transaction that decides, once the case or the appeal is locked.
- Everywhere else an entry about such a post carries no account and nothing matchable against the account's own
  record, for any reader: the moderation log and the audit log show it with a random ID (`shown_id`) under its day
  (`shown_at`), after the others of its day in no order, and page and filter by these; both and resolved cases withhold
  reason, note and expiry; the account's own history leaves it out; a suspension for such a post has no `case_id`. The
  before and after of an audit entry keep numbers, yes and no, and the texts `TOLD_OF_HIDDEN` names; what a new entry
  adds is left out until it is named there. The two logs share the rule (`src/logs.rs`, `admin_log_shown_at` and
  `admin_log_shown_id` in SQL).
- **The end of a suspension that ran out** names the account and also stands under its day with a random ID (`day_only`),
  for every reader: its moment less the length would be when the suspension began, and whoever reported the post is told
  the moment its case was decided. The ID of a suspension is random for the same reason. Lifting one by hand says when.
- **Untold days.** A day (UTC) on which a log has an entry about a hidden author is untold to every reader involved in that
  post: on it they are told nothing about any one person, whoever it is, except what they did themselves. An entry that
  names a person says who did what and when, but neither to whom nor why (`day_withheld`); a list filtered by an
  account, the account's history and its record in numbers leave the day out; a suspension of that day says since which
  day and to which day, and neither who suspended nor why, and its addresses are refused (`CONFLICT_OF_INTEREST`), since
  a block of one says who made it and when. Otherwise they would match the withheld entry with the one account
  suspended, or opened by the same colleague, on that day. The rule covers every account because one that covered only the
  author, or only the members of the group, would name them by applying. An unfiltered log keeps the withheld entries in
  their place: a log with silent gaps could not be relied on. Moderators who are not involved see such a day in full.
- `reports_filed` in an account's record never counts reports on a post whose author is hidden, for any reader: whoever
  reports such a post takes part in the thread or group. Deciding a case about the account does not need the number.
- What stays:
  - That an account is suspended, and since which day: staff must see that an account is locked. If it is the only one
    suspended on that day, a moderator who is involved can guess.
  - How the cases of other people that were decided on an untold day ended: every case says how it was decided. Who
    knows all of a day's decisions can take these away and see what is left.
  - The ID of an appeal tells when it was sent. Nothing staff see of an account says when it appealed.
  - Cases opened before their group or community was asked about, whose group or community is gone, keep the owner's
    name: nothing says any more that it was hidden.
  - A question or a response to a prompt that was gone when its sender became a hidden owner (migration 1808): the log
    names the sender no more where a look says who that was, but who got it is not known, unless they reported it or it had a
    picture. To them the day is not untold.
  - An entry from before looks at somebody hidden were kept apart (migration 1615) may name the recipient and count a
    look at the sender too: nothing says any more which of its calls it was.
- Unmasking is rate limited per staff member and hour (admins included, a reopened case counts once);
  past it `GetCase` answers `RATE_LIMITED`.

**Cases about staff.** A case about a moderator's content or account is not theirs: `GetCase` returns it with
`conflict_of_interest` and the actions taken but no reports, notes or owner record, and the case RPCs that act on it
answer `CONFLICT_OF_INTEREST`. Moderators cannot sanction staff or change a staff account's verified badge or
birthdate, a request for it included (their own too): admins do (`TARGET_IS_STAFF`), and nobody decides their own request.

**Birthdate.** A change the person may not make alone ([identity](identity.md#changing-a-birthdate)) is a case of its
own kind: `identity.birthdate.asked` opens one about `SUBJECT_TYPE_BIRTHDATE_REQUEST`, `automatic`, with the request as its
subject and the person as its owner. `CHANGE_BIRTHDATE` puts the date they asked for on record; every other decision
refuses it (DISMISS plainly, WARN, SUSPEND and BAN with their sanction), and removing content or reopening does not apply
(`ACTION_NOT_APPLICABLE`): a refused person asks again. They hear the outcome (`system.birthdate_changed`,
`system.birthdate_kept`, with the reason if one was given), without a date. The case goes when the account is erased.

`GetCaseBirthdate` gives the record of the person's birthdate, every change with its dates and grounds, for an open case
about a request or about the account, and writes `case.birthdate_viewed` to the audit log first. The record is shown
nowhere else, and the audit log holds no date.

`SetUserBirthdate` corrects the date of an account without a request (any date, also under the minimum age:
that is how an account found to be too young is held until it reaches that age). It needs the grounds as its note, kept
in the audit entry `user.birthdate_changed` and, with both dates, in the record, so that a wrong correction can be put
back; it counts against a moderator's hourly limit of sanctions. While a request waits it answers
`BIRTHDATE_REQUEST_WAITING`: the case is to be decided. The person gets the notice `system.birthdate_corrected`,
which does not say the date. A bot has none: it goes by its owner's (`BOT_HAS_NO_BIRTHDATE`).

`PreviewUserBirthdate` answers for a date typed in what applies by it: the age, whether nothing changes, too young, under
18, payouts, and the ages this server sets for them. The dialog draws that answer and holds no age itself; it saves only a
date it has the answer for. It refuses whatever `SetUserBirthdate` would refuse for the account, and is a look
(`user.viewed`).

**Access blocks (「登録のブロック」).** Moderators keep a banned person from signing up again by blocking an address, a
range or a mail domain, for a time or until it is lifted; stopping sign-ins there too is a choice of its own, since it
locks out everyone at that address. A suspended person still reaches their decisions and the appeal from there. What a block does and what
the person sees is [identity](identity.md#behaviour)'s.

- *After a suspension* the console offers the addresses the account signed in from, as a step of its own: suspending
  never blocks anything by itself. They can be asked for only while the account is suspended, and come with how many
  other accounts used each, never which. These blocks always end (30 days unless chosen otherwise), carry no reason
  and name no account, in the list and in the audit log alike: an address must not lead to people. A case whose author
  is hidden offers none.
- **Lifting a suspension does not lift them, and neither does an appeal of a ban that succeeds**: nothing records
  whose they were, and the address may be blocked for another person too. Whoever lifts the suspension looks under
  「登録のブロック」; the dialog says so.
- *Locking oneself out* takes a second yes that names the fact: the moderator's own address, the domain of their own
  mail address, a domain this server uses, or a range with addresses of a private network or of the server's own
  proxies, where everybody may seem to come from (`needs_confirmation`, `BLOCK_RISK_NOT_CONFIRMED`). The way back in
  without the console is [the command line](../operate/configuration.md#who-may-sign-up).
- *On record*: making and lifting (`access_block.*`) and every look at an account's addresses
  (`user.addresses_viewed`). Making them counts against a moderator's hourly limit of sanctions, looking against the
  one of revealed authors, for admins too.
- A block is deleted 30 days after it ended, and its address or domain is taken out of its audit entries then; who,
  when and why stays.

**Evidence.** An unsend, edit or deletion by the owner does not take the evidence with it. A report, about
whatever kind of content, takes hold of the uploads it shows in the transaction it is stored in (holder
`engagement:report:<id>`); the case takes them over when the report arrives,
however late (`ReportEvidence::take_over`). A case holds its
subject's uploads under the media holder `admin:case:<case id>` from the first report until the evidence retention
has passed after resolution (a reopened case keeps them). Which uploads a subject shows is one table of media
(`crates/media/src/shown.rs`), reached through the bridged `ReportEvidence`; what was deleted for good before the report
cannot be held. Once the content is deleted the case is the only way to its files: they leave their public addresses
([withdrawn](media.md#withdrawn-assets)). A takedown withholds them, case or not, and deletes them once it is final.
**What a secret talk says** comes with the report, and the server compares it with what was sent
([chat](chat.md#secret-talk)). It is kept with the report (`moderation_reports.opened`), leaves with the case's evidence or
with the sender's account, and is shown under the report with one of three marks (`SealedCheck`), for the words and for each file:
checked, not checked, or does not match. The last says beside it that a fault of either person's app can be the cause.
No mark decides, sorts or closes anything: that is the moderator's. The files are decrypted by the
server where the report brought their keys ([media](media.md#behaviour)), and appear in the case once that is done; files of
messages from before there was anything to compare with are brought decrypted by the reporter's device
(`CreateReportRequest.evidence_asset_ids`). Either is held by the same holders for the same time, and nobody's but the
case's, the reporter's neither. One that is on the
list of known hashes makes the report's own case urgent, so that any decision but a dismissal removes the message too
(`REMOVAL_REQUIRED`); it opens none about the reporter, whose upload it is.
A moderator opens every kind of upload of a case: pictures and videos are shown, recordings played, and a file can be saved.
A chat message that [disappears](chat.md#behaviour) is no exception. **Reported** while it is there, or within ten
minutes after its end, staff see all of its text with every kept version, who sent it, and its uploads, for as long as
the case keeps its evidence, while it leaves everybody's conversation in its time; not the messages around it. A report
that comes later than that is refused, and its writer told that the message is gone. **Not reported, staff see
nothing** of a message that disappeared: no screen or RPC shows it, and once erased it is in no table; only database
backups made before still hold it until they are replaced. The one exception is an upload that matched the list of
[known hashes](media.md#screening): it is held with its case whatever became of its message, and one that
disappeared before it was looked at is looked at before it is deleted. A takedown
still withholds the uploads, and deletes them once it is final. `ReportCreated.reported_content` keeps every version of content edited or withdrawn
since, from the latest report that carried it, shown like the reports (in `GetCase` only, not in a case about the
caller). A report about a chat message brings what the members [ask of Tokuly Bot there](chat.md#behaviour) as well
(`ReportCreated.chat_instructions`): the case keeps the text, who changed it last and when, from the latest report that
carried it, for as long as `reported_content`, and `GetCase` shows it to the same people. A report about a post of
another server brings the post's address there (`ReportCreated.original_url`, kept and shown alike): the case's path is
the author's page here, and the console links to the original beside it.

**Reported content its owner hid** (a video made private, a comment hidden after the report) appears in `GetCase` as
`ModerationCase.current_subject` (title and path, never an owner), resolved the way its reporters still see it. Not
shown in a case about the caller, to a moderator involved in a hidden author's post, or to the subject's owner or
reporters.

**Takedown by short ID** works for subject types whose domain registered a `SubjectResolver`, asked with the moderator
as viewer; otherwise (or for content the moderator cannot see) the UUID is required. Of a type that
staff see all of (`SubjectResolver::open_to_staff`), what is not found is not there (`SUBJECT_NOT_FOUND`).
`SUBJECT_TYPE_USER` is never removed: accounts are suspended.

**Admin bootstrap.** The account whose verified address is `TOKULY_ADMIN_USER` gets `admin` once per deployment and
address (at startup or the moment the address is verified); a later holder of the address or a demoted bootstrap
admin is not promoted, and a handle promotes nobody. The `admin.bootstrapped` audit row marks it done. To make an
account admin later: `docker compose exec api tokuly promote-admin <email or handle>` (audit entry without actor; fails
when there is no such account or it already is an admin). To let the address bootstrap again, delete that audit row.

**Audit log.** Every change staff make, here and in every other domain, writes its `admin_audit_log` row in the
same transaction (identity changes right after identity committed): who did it, from which address, to what, and
the state before and after where there is one. Another domain records through `tokuly_core::staff_changes`
([changes of staff](../develop/backend/domain.md#changes-of-staff)), and the table of its actions is `kinds!`
there. What a domain keeps besides for its own pages (the reviews of a stamp pack, the adjustments of a wallet, the
policies of other servers) is that domain's data and replaces no row here. A call that found everything as it was
asked to be, or only asked for a confirmation, writes none; one about several things (`BulkUpdateEmoji`) writes one
for each it changed. A row never holds a secret: of an API key it says that one was set, cleared or kept.

Nothing in the API edits or deletes a row; the target of an [access block](#behaviour) is
taken out 30 days after the block ended, and erasing an account nulls only its
references as the affected account, never as the actor. `SystemService.ListAuditLog` filters by an exact action or a
prefix ending in a dot (`user.`). Role changes need the caller to still be an admin at that moment, so two admins
demoting each other leave one of them. Redriving dead letters is recorded too (`dead_letters.redriven`, with how
many were sent, could not be and are left; see
[dead letters](../develop/backend/cross-domain.md#dead-letters)). A badge given or taken is recorded before it moves.

**Looks of staff.** A call of a staff member that shows what one person keeps to themselves, or what is for the members
of a community, is in the audit log before it is answered: who looked, at whom or which community, at what kind of thing,
when and from which address, never what was seen. A call that is refused or finds nothing leaves no entry.

| Action | Recorded when a staff member opens |
|---|---|
| `case.viewed` | a case, its reports, or what was done in it (`GetCase`, `ListCaseReports`, `ListModerationActions` by case) |
| `case.profile_viewed`, `case.birthdate_viewed`, `case.upload_viewed` | the reported profile, the birthdate record, an upload of a case |
| `case.author_revealed`, `appeal.author_revealed` | a case or an appeal that names the author of an anonymous post |
| `appeal.viewed` | an appeal (`GetAppeal`) |
| `user.viewed` | an account (`GetUser`), or what another birthdate would change for it (`PreviewUserBirthdate`) |
| `user.cases_viewed`, `user.actions_viewed`, `user.audit_viewed` | cases, moderation log or audit log, filtered by one account |
| `user.found_by_mail` | the account search by a mail address, for each account it finds |
| `user.addresses_viewed` | where a suspended account signed in from |
| `wallet.viewed`, `wallet.payout_viewed`, `wallet.adjustments_viewed` | a wallet or its history, a payout request, the adjustments of one account ([wallet](wallet.md)) |
| `badge.actions_viewed` | the badges given to and taken from one account ([quest](quest.md)) |
| `ask.sender_revealed` | who sent an anonymous question, prompt response or 🔥 ([ask](ask.md)) |

On the ordinary pages the role opens some things too. These are looks where nothing but the role opened them: a moderator
who is a member, a friend or the owner reads as one, and what is public is no look.

| Action | Recorded when the role opens |
|---|---|
| `community.viewed` | a community that is for its members: that a hidden one exists, its channels, threads, replies, announcements and plans, and the comments and reactions under its plans |
| `community.members_viewed` | the member directory and who comes to a plan, of a public community too |
| `community.hidden_viewed` | hidden posts, removed ones and what a post said before (`GetContentHistory`), of a public community too |
| `community.log_viewed` | the community's own moderation log |
| `community.author_revealed` | the author of an anonymous post (`RevealAuthor`), withheld in the log ([community](community.md#anonymous-channels)) |
| `short.viewed` | a short that was reported or deleted ([shorts](shorts.md)) |
| `stamp.pack_viewed` | a pack that is not, or no longer, in the store, and its stamps ([stamp](stamp.md)) |
| `ask.viewed` | an answer or a prompt for friends, or something sent without a name (about nobody, on a day the two people involved are not told), on the way to a case ([ask](ask.md)) |

Not recorded: emoji that wait for approval, with their history and use counts. They were sent to the moderators and are
about no person ([emoji](emoji.md)). A stamp pack in the review queue is there for the same reason.

- **One look is one entry that counts.** The calls of one staff member for the same kind and target, from the same
  address and in the same hour of the clock, are one entry: it says when the first and the last were and how many there
  were (`times`, `last_at`). The next page and the screen loading again are calls too. A look at somebody hidden is never
  one with a look at the same thing that names whose it is: an answer, and the question as it was
  received, are two.
- **A list is no look and shows nothing that would be one.** `SearchUsers` leaves out the mail address, birthdate, language
  and devices, `ListPayoutQueue` the destination and what was written; opening a row is the look. A search by mail address
  says whose it is, so everyone it finds has an entry.
- **One way for every domain**: `core.staff_looks.record(&ctx, Look::…)` in an RPC for staff, and the caller's `SiteRole`
  in every other ([writing a domain](../develop/backend/domain.md#reads-of-staff)). The entry is committed before
  anything is read for the answer, and an answer whose look is not on record is not given out.
- **An erased account is not named again.** Who opens the page of one, or lists what is about it, is on record as having
  opened an erased account's: the entry has no ID (`target_id`), as the erasure leaves the older ones, and each call is an
  entry of its own. No entry of any kind takes back an ID the erasure took out.
- **A look at a community names no person**: its target is the community, shown by the name it has now, hidden and closed
  ones too (`target_name`).
- **What runs for a moderator without their asking has no role**: subject resolvers behind links, reactions and
  notifications, the guard of realtime topics, jobs.
- Only admins read the log. An anonymous author or sender is withheld from them too (`target_withheld`), and so is when it
  was. An admin who is involved in the post is told nothing about any one person on that day, looks at accounts included
  ([untold days](#behaviour)). Otherwise a colleague's look at an account right after a case would say whose post it was.
- No RPC changes or removes an entry. A staff account that is erased stays its actor.

**Server settings (「サーバー設定」).** `ServerSettingsService` is the console layer of the settings system
([settings](../develop/backend/settings.md)): every setting with value, default and source. Precedence: environment,
`tokuly.toml`, console, default. Secrets are stored sealed and shown as `••••` plus the last four characters. Each
change (record, audit entry and event) commits in one transaction; live settings apply in every process at once, the
rest show `restart_pending`. Refusals: `SETTING_FILE_ONLY` (the domain does not let the console change it),
`SETTING_LOCKED` (environment or file sets it), `SETTING_MANAGED_ELSEWHERE` (own screen, e.g. the chat AI providers),
`SETTING_INVALID` (wrong type, or the section's checks fail with all its console values together). Reset is always
allowed. Console values a section does not pass its checks with are set aside, the whole section together, at
start-up and on every reload (`console_rejected`); the server then starts without them.

**Server stats** count rows of the tables listed in `stats.rs` `CONTENT_TABLES` (tables that do not exist are
skipped); a domain with a new main table adds a line there. They also list the alerts that fire, asked from the
monitoring stack's Alertmanager (`alerts.rs`, [`monitoring.md`](../operate/monitoring.md)); without one configured
the dashboard shows none, and one that does not answer is reported as unknown, never as "nothing wrong".
They give the sign-ups of the last fourteen days in the stats time zone, deleted accounts included, with how many
confirmed their address, and `mail_caught` while mail goes to the catcher (or nowhere) on a public address
(`Config::mail_is_caught_on_a_public_address`: the public URL is not `localhost`, a `.localhost`, `.local`,
`.internal` or `.test` name or a loopback or private address); the dashboard then shows a warning above everything,
and `tokuly api`, `worker` and `all` log one at start.

**Storage use** is measured by a worker (`storage.rs`): every `storage_usage_interval_minutes` it lists both buckets,
adds up bytes and objects per first key segment, keeps one row per day, bucket and kind (`admin_storage_usage`, a
quarter of a year) and reports the latest as the metrics `tokuly.storage.bytes` and `tokuly.storage.objects`. The
stats compare the latest day with the one before it for the growth per day. A domain that stores objects under a new
prefix appears there by itself. Stamp pack and payout review are RPCs of stamp and wallet
(admin may depend on identity only), gated by `ctx.require_role`.

**Client errors** (`client_errors/`, `ClientReportService.ReportClientError`): the web and the app report an
uncaught error, an unhandled rejection, a failed render and, on Android, a crash below JavaScript to the server
itself. A report carries the platform, the kind, the release, the route pattern (`/u/$name`, never the address that
was open), the error's name, message and stack, the system's name with its main version and a device class; no account,
no address, no text a person wrote. Client (`@tokuly/core/client-errors`) and server (`client_errors/scrub.rs`) clean
it by the same rules, checked against the same cases (`packages/core/src/client-errors/scrub-cases.json`): quoted
text, text in other scripts than Latin, names of pictures and documents, addresses and queries, e-mail addresses, tokens and long numbers go, decimals become
zeros, and of a stack only lines that parse as a frame stay, with the built file's name.
The web leaves out Chromium's notice "ResizeObserver loop completed with undelivered notifications.", which is no failure.
It becomes the counter `tokuly.client.errors` (platform, kind, release, route; at most 500 label
combinations, the rest counted as `other`) and one log line `client error` with a fingerprint of name and top frames,
so the same failure can be counted in the logs. Where `error_tracker_dsn` names one, the operator's error tracker gets
it too: `client_errors/tracker.rs` builds a Sentry event from the cleaned fields and posts it, so the tracker sees the
server's address and nothing the list above leaves out. Anyone may send a report, signed in or not: 30 an hour per
account or address, the rest dropped without an error. `client_error_reports = false` drops them all; a person turns
their own off under Settings, Privacy. How to read them: [`monitoring.md`](../operate/monitoring.md).

**A newer release.** `releases.rs` reads the published releases through the egress guard and keeps the newest stable
one and the newest security release (notes that begin with `Security:`) in `admin_releases`; drafts and pre-releases
do not count. The comparison with the running version is made here, on read, and nothing about the server goes out
with the request. `GetServerStats` carries the running version and the newer release. A build that is no release
(`edge`) is never compared and never notified about. A failed look is logged and waits for the next day.

## For other domains

```rust
let admin = Admin::new(core.clone(), identity.clone(), cfg.admin)?;   // also registers the "moderation" data exporter
let router = admin.register(router);
admin.spawn_workers();                                                 // worker processes
admin.grant_bootstrap_admin().await?;                                  // at startup; Ok(true) when it granted
admin.set_hidden_owners(Arc<dyn HiddenOwners>);                        // owners of content reported without one, and who is involved
admin.set_report_evidence(Arc<dyn ReportEvidence>);                    // hold / take over / release uploads of reported content
admin.set_reported_subjects(Arc<dyn ReportedSubjects>);                // reported content its owner hid, as reporters see it
admin.ensure_admin(handle_or_email).await?;                            // unconditional promotion, for tools and tests
```

The server wires the three lookups in `backend/crates/server/src/bridges.rs` (community, chat evidence, engagement).

What an owning domain does with `admin.content.removed`: delete or hide the subject and whatever hangs off it,
unindex it, treat an unknown or already removed `subject_id` as done (the event can arrive twice, and a direct
takedown is not verified when the moderator cannot see the content), and do not notify the owner again.

For content that can come back, the domain registers its tables once (`core.takedowns.register(&[Kept::content(…)])`)
and, at `admin.content.restored`, calls `takedown::put_back` in its transaction, then does what publishing does without
telling anyone again (counters, search). It commits that also where nothing came back: the rows may have gone to the
takedown of what they hang on, which is on its way back too. A removal that is only handled after its reversal
(`takedown::was_restored_after`) deletes nothing that came back since, and what is deleted late keeps its uploads
(`takedown::on_their_way_back`). Media shows the uploads of registered `holders` again by itself; a domain that only
marks its rows (`marked`) calls `tokuly_media::assets::show_again` for those that are really back. It takes both events with one durable consumer, so they arrive in order.

## Events

Payload structs are in `tokuly_admin::events`.

Emitted:

- `admin.content.removed` — a moderator took content down (case resolution or direct takedown); actor: the
  moderator. Carries `subject_type` as `tokuly.common.v1.SubjectType`. One for the content and one for each part of it
  (`part`: nothing was decided about that, so nobody's report about it is answered).
- `admin.content.restored` — something taken down is given back, one event for the content and for each part of it that
  comes back: `action_id` (whose copies it is made of), `subject_type`, `subject_id`, `part`, and `with`: the IDs of
  what had a takedown of its own, reversed meanwhile, and comes back with it; the domains put back what they had.
  Actor: the moderator who answered.
- `admin.content.expunged` — a takedown is final: same payload; media deletes what it withheld, and a question
  whose answer is gone for good waits like any other.
- `admin.content.released` — a flagged upload was decided about without removing it; media shows it again.
- `admin.report.resolved` — a case was resolved; carries the `report_id` of every report filed into it and whether
  an action was taken (false for a dismissal). Engagement uses it to show reporters the outcome.

Account locks are announced by identity: `identity.user.banned` / `identity.user.unbanned` follow every suspension,
ban, lift and expiry (see [identity](identity.md#events)).

Consumed (durable consumer `admin`, `Admin::handle_event`):

- `engagement.report.created` — files the report into the open case, opening one if needed; idempotent on
  `report_id`. An unknown `category` is stored as `OTHER`; reporter or owner IDs matching no live account are stored
  as unknown: content reported after its author was erased has a case about nobody, which can take the content down and
  sanctions no one. One about an account that was erased meanwhile ends at once.
  `reported_content` is kept up to 4000 characters and cleared with the title when the owner's account is erased. `chat_instructions` likewise.
- `media.asset.flagged` — opens the case about an upload; idempotent on the event.
- `identity.user.created`, `identity.user.email_verified` — runs the admin bootstrap.
- `identity.user.deleted` — reports they filed lose reporter and text; the cases about the account
  [end](#behaviour); cases about what they made lose owner, title, path and
  chat instructions, as do cases whose chat instructions they had a part in,
  and open ones close ("account deleted"); the moderation log keeps its rows with the user reference nulled; the
  audit log nulls them as the affected account but keeps them as the actor; their suspension rows and feature-flag
  allow-list entries are deleted.

## Notifications

Through `outbound::notify`, no actor, Japanese and English.

| Kind | To | Channels | When |
|---|---|---|---|
| `system.warning` | the warned account | inbox + push | WARN resolution, `UserAdminService.WarnUser` |
| `system.content_removed` | the content owner | inbox + push | content taken down; path `/decisions/<id>` |
| `system.marked_adults_only` | the content owner | inbox + push | MARK_ADULTS_ONLY resolution; path `/decisions/<id>` |
| `system.content_held` | the upload's owner | inbox + push | screening withheld it (path `/decisions/<id>`), or it cannot be shown to everyone until it was reviewed; says only that it is being checked |
| `system.content_released` | the upload's owner | inbox + push | a held upload is shown again, or one that was refused can be shown to everyone |
| `system.appeal_answered` | who appealed | inbox + push, mail when suspended | an appeal was answered; path `/decisions/<id>` |
| `system.report_resolved` | each distinct reporter | inbox only | a case was resolved, or ended with the account it was about; collapse `report-resolved:<case>` |
| `system.security_release` | every active admin | inbox + push | a security release newer than the running version was found, once per release; path `/admin` |
| `announcement.published` | every active account | inbox + push | an announcement published with `notify_users`; path `/news/<id>`; notify's user-switchable `feed` category |

"Active" for a broadcast: not deleted, not suspended, with a session that is neither revoked nor expired and was
active within `TOKULY_ANNOUNCEMENT_NOTIFY_ACTIVE_DAYS`.

## Background work

- Event consumer `admin`.
- Announcement broadcast, job `admin.announcement.broadcast`: notifies active users in chunks of one transaction
  each; the cursor is stored on the announcement in that transaction, so retries and duplicate jobs resume instead of
  repeating. It is queued in the transaction that marks it queued: that of `PublishAnnouncement` when the
  announcement is visible at once, the timer's otherwise.
- Timer `admin.maintenance`, every minute: lifts suspensions past `expires_at`
  (`expire_due_suspensions`), releases the evidence of cases resolved longer ago than the retention
  (`release_due_evidence`), lets go of what was removed once nobody can appeal for it any more
  (`let_go_of_final_takedowns`), queues broadcasts of announcements that became visible (`queue_due_broadcasts`; this
  fires scheduled announcements), deletes access blocks that ended 30 days ago
  (`forget_ended_blocks`), looks for a newer release at most once a day (`check_releases_if_due`).

## Registrations

Data exporter `moderation`; role gates `moderator` / `admin`.

## Settings

`TOKULY_ADMIN_USER` (bootstrap address), `TOKULY_ADMIN_STATS_TIME_ZONE` (what "today" means in statistics),
`TOKULY_ANNOUNCEMENT_NOTIFY_*` (broadcast audience and chunk size), `TOKULY_MODERATOR_SANCTIONS_PER_HOUR`,
`TOKULY_MODERATOR_REVEALS_PER_HOUR`, `TOKULY_MODERATION_EVIDENCE_DAYS`, `TOKULY_MODERATION_APPEAL_DAYS` (how long a decision can be appealed), `TOKULY_ADMIN_ALERTMANAGER_URL` (where the
dashboard's alerts come from), `TOKULY_ADMIN_STORAGE_USAGE_INTERVAL_MINUTES` (how often storage use is measured),
`TOKULY_ADMIN_CLIENT_ERROR_REPORTS` (whether errors of the web and the app are taken), `TOKULY_ADMIN_ERROR_TRACKER_DSN` (the operator's error tracker
they are handed on to; empty: none), `TOKULY_ADMIN_RELEASES_URL`
(where releases are looked up; empty: never), `TOKULY_ADMIN_RUNNING_VERSION` (what runs here; Compose sets it). Keys, defaults and which are
console-editable are in `tokuly.example.toml`.
