import { community } from "@tokuly/api";
import * as v from "valibot";
import type { ClientSource } from "../query";
import {
  type CommunityDraft,
  draftFields,
  draftProblems,
  draftQuestions,
  draftRules,
  draftTags,
} from "./draft";
import { joinQuestionRule, ruleBodyRule, ruleTitleRule } from "./rules";

/** What the staff's pages of a community offer, send and read, the same on every app. */

/** How long an invite works, in seconds; 0 is for good. */
export const INVITE_EXPIRIES = [0, 3600, 86_400, 7 * 86_400, 30 * 86_400] as const;
export const INVITE_EXPIRY_DEFAULT = 7 * 86_400;
/** How many people an invite lets in; 0 is anyone. */
export const INVITE_USES = [0, 1, 5, 10, 50, 100] as const;
export const INVITE_NOTE_LENGTH = 100;

/** How long a member waits between two posts of a channel, in seconds; 0 is off. */
export const SLOW_MODES = [0, 10, 30, 60, 300, 900, 3600, 21_600] as const;
/** How many members' reports hide a post; 0 is the server's default. */
export const AUTO_HIDE_REPORTS = [0, 2, 3, 5, 10, 20] as const;

export const MUTED_WORDS_MAX = 200;
export const MUTED_WORD_LENGTH = 40;
export const CHANNEL_NAME_LENGTH = 30;
export const CHANNEL_DESCRIPTION_LENGTH = 200;
/** The letters of a reason (a removal, a ban, looking up an author). */
export const STAFF_REASON_LENGTH = 300;

/** The numbers a setting offers, with the stored one among them when another client set it. */
export function offeredWith(offered: readonly number[], stored: number): number[] {
  return [...new Set([...offered, stored])].sort((a, b) => a - b);
}

/** A duration as its words (`community:duration.<key>`) and their count: 600 is 10 minutes. */
export function durationParts(seconds: number): { key: string; count: number } {
  if (seconds === 0) return { key: "forever", count: 0 };
  if (seconds < 60) return { key: "seconds", count: seconds };
  if (seconds < 3600) return { key: "minutes", count: Math.round(seconds / 60) };
  if (seconds < 86_400) return { key: "hours", count: Math.round(seconds / 3600) };
  return { key: "days", count: Math.round(seconds / 86_400) };
}

/**
 * Adds or removes one muted word and returns the settings as stored. The server replaces the whole
 * list, so it is read right before: a list that was never read, or that another member of the staff
 * has changed since, must not take the other words with it. Nothing is written when the list is
 * already as asked.
 */
export async function changeMutedWords(
  moderation: ClientSource<typeof community.CommunityModerationService>,
  communityId: string,
  change: { add: string } | { remove: string },
): Promise<community.SafetySettings | undefined> {
  const client = moderation();
  const { settings } = await client.getSafetySettings({ communityId });
  const words = settings?.mutedWords ?? [];
  if ("add" in change ? words.includes(change.add) : !words.includes(change.remove))
    return settings;
  const values =
    "add" in change ? [...words, change.add] : words.filter((word) => word !== change.remove);
  return (await client.updateSafetySettings({ communityId, mutedWords: { values } })).settings;
}

/**
 * What a save of the settings page sends: only what was changed since the form was filled
 * (`before`), so a save does not put back what another member of the staff changed meanwhile. The
 * join questions go with a community that asks them.
 */
export function draftChanges(before: CommunityDraft, after: CommunityDraft) {
  const changed = <T>(of: (draft: CommunityDraft) => T): T | undefined => {
    const next = of(after);
    return JSON.stringify(next) === JSON.stringify(of(before)) ? undefined : next;
  };
  const rules = changed(draftRules);
  const tags = changed(draftTags);
  const questions =
    after.visibility === community.CommunityVisibility.RESTRICTED
      ? changed(draftQuestions)
      : undefined;
  return {
    name: changed((draft) => draftFields(draft).name),
    handle: changed((draft) => draftFields(draft).handle),
    description: changed((draft) => draftFields(draft).description),
    category: changed((draft) => draft.category),
    visibility: changed((draft) => draft.visibility),
    schoolName: changed((draft) => draftFields(draft).schoolName),
    settings: changed((draft) => draftFields(draft).settings),
    tags: tags && { values: tags },
    rules: rules && { rules },
    joinQuestions: questions && { values: questions },
    iconAssetId: after.icon === undefined ? undefined : (after.icon?.assetId ?? ""),
    bannerAssetId: after.banner === undefined ? undefined : (after.banner?.assetId ?? ""),
  };
}

/**
 * The settings form after a save: the community as stored (`saved`), with whatever was changed
 * since the save was sent (`sent`) left as it is typed now.
 */
export function keepTyped(
  sent: CommunityDraft,
  now: CommunityDraft,
  saved: CommunityDraft,
): CommunityDraft {
  const typed = Object.entries(now).filter(
    ([field, value]) =>
      JSON.stringify(value) !== JSON.stringify(sent[field as keyof CommunityDraft]),
  );
  return { ...saved, ...Object.fromEntries(typed) };
}

type ChannelFields = Pick<
  community.Channel,
  "name" | "description" | "emoji" | "posting" | "anonymous"
>;

/** What a save of a channel sends: only what differs from the channel the form was filled with. */
export function channelChanges(before: ChannelFields, after: ChannelFields) {
  const changed = <K extends keyof ChannelFields>(field: K): ChannelFields[K] | undefined =>
    after[field] === before[field] ? undefined : after[field];
  return {
    name: changed("name"),
    description: changed("description"),
    emoji: changed("emoji"),
    posting: changed("posting"),
    anonymous: changed("anonymous"),
  };
}

/** The rules and join questions of a draft that cannot be saved, by their place in it. */
export function draftRowProblems(
  draft: Pick<CommunityDraft, "rules" | "questions" | "visibility">,
) {
  const wrong = <T>(rows: T[], ok: (row: T) => boolean) =>
    new Set(rows.flatMap((row, index) => (ok(row) ? [] : [index])));
  return {
    rules: wrong(
      draft.rules,
      (rule) => v.is(ruleTitleRule, rule.title) && v.is(ruleBodyRule, rule.body),
    ),
    questions:
      draft.visibility === community.CommunityVisibility.RESTRICTED
        ? wrong(draft.questions, (question) => v.is(joinQuestionRule, question))
        : new Set<number>(),
  };
}

/** Whether a settings form can be saved, as far as the form can know. */
export function draftSavable(draft: CommunityDraft): boolean {
  const rows = draftRowProblems(draft);
  return (
    Object.keys(draftProblems(draft)).length === 0 &&
    rows.rules.size === 0 &&
    rows.questions.size === 0
  );
}

/** The post a line of the review queue is about, as the staff's requests name it. */
export function reviewedPost(item: community.ReviewItem): community.PostRef["post"] {
  if (item.post.case === "thread") return { case: "threadId", value: item.post.value.id };
  if (item.post.case === "reply") return { case: "replyId", value: item.post.value.id };
  return { case: undefined };
}

/** What a line of the moderation log is about, when it can still be read. */
export function loggedContent(
  entry: Pick<community.ModerationLogEntry, "replyId" | "threadId" | "eventId">,
): community.ContentRef["content"] {
  if (entry.replyId) return { case: "replyId", value: entry.replyId };
  if (entry.threadId) return { case: "threadId", value: entry.threadId };
  if (entry.eventId) return { case: "eventId", value: entry.eventId };
  return { case: undefined };
}

/** What a thread, a reply or an event says now: its title (none for a reply) and its text. */
export function currentText(current: community.GetContentHistoryResponse["current"]): {
  title: string;
  body: string;
} {
  if (current.case === "thread") return { title: current.value.title, body: current.value.body };
  if (current.case === "reply") return { title: "", body: current.value.body };
  if (current.case === "event")
    return { title: current.value.title, body: current.value.description };
  return { title: "", body: "" };
}

const M = community.ModerationAction;

/** Keys of the log's actions in the strings (`community:log.action.<key>`). */
export const LOG_ACTION_KEYS: Record<community.ModerationAction, string> = {
  [M.UNSPECIFIED]: "other",
  [M.MEMBER_REMOVED]: "memberRemoved",
  [M.MEMBER_BANNED]: "memberBanned",
  [M.MEMBER_UNBANNED]: "memberUnbanned",
  [M.MEMBER_TIMED_OUT]: "memberTimedOut",
  [M.TIMEOUT_CLEARED]: "timeoutCleared",
  [M.ROLE_CHANGED]: "roleChanged",
  [M.OWNERSHIP_TRANSFERRED]: "ownershipTransferred",
  [M.JOIN_REQUEST_APPROVED]: "joinRequestApproved",
  [M.JOIN_REQUEST_DECLINED]: "joinRequestDeclined",
  [M.THREAD_DELETED]: "threadDeleted",
  [M.REPLY_DELETED]: "replyDeleted",
  [M.POST_HIDDEN]: "postHidden",
  [M.POST_RESTORED]: "postRestored",
  [M.POST_REMOVED]: "postRemoved",
  [M.THREAD_PINNED]: "threadPinned",
  [M.THREAD_UNPINNED]: "threadUnpinned",
  [M.THREAD_LOCKED]: "threadLocked",
  [M.THREAD_UNLOCKED]: "threadUnlocked",
  [M.ANNOUNCEMENT_SET]: "announcementSet",
  [M.ANNOUNCEMENT_CLEARED]: "announcementCleared",
  [M.AUTHOR_REVEALED]: "authorRevealed",
  [M.SAFETY_SETTINGS_CHANGED]: "safetySettingsChanged",
  [M.SLOW_MODE_CHANGED]: "slowModeChanged",
  [M.CHANNEL_CREATED]: "channelCreated",
  [M.CHANNEL_UPDATED]: "channelUpdated",
  [M.CHANNEL_DELETED]: "channelDeleted",
  [M.COMMUNITY_UPDATED]: "communityUpdated",
  [M.CONTENT_TAKEN_DOWN]: "contentTakenDown",
  [M.EVENT_REMOVED]: "eventRemoved",
  [M.INVITE_REVOKED]: "inviteRevoked",
};

/** The actions the log can be narrowed to. */
export const LOG_ACTIONS = (
  Object.keys(LOG_ACTION_KEYS).map(Number) as community.ModerationAction[]
).filter((action) => action !== M.UNSPECIFIED);
