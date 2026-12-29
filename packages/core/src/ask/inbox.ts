import type { QueryClient } from "@tanstack/query-core";
import { ask } from "@tokuly/api";
import type { AnswerKey } from "../answers";
import type { ClientSource } from "../query";
import type { ASK_ANSWERS } from "./answers";
import { dropFromInbox, refreshAnswers, refreshInbox } from "./cache";
import { askKeys } from "./keys";
import { INBOX_TABS, type InboxTab } from "./tabs";

const { QuestionFolder } = ask;

/** The folder each tab of the inbox lists, and what stands in it when it is empty. */
export const INBOX: Record<InboxTab, { folder: ask.QuestionFolder; emoji: string }> = {
  inbox: { folder: QuestionFolder.INBOX, emoji: "📭" },
  answered: { folder: QuestionFolder.ANSWERED, emoji: "✍️" },
  archived: { folder: QuestionFolder.ARCHIVED, emoji: "🗄️" },
  filtered: { folder: QuestionFolder.FILTERED, emoji: "🧹" },
};

/** The tabs to show, each with its number. The filter has one only while it holds something, or is the one open. */
export function inboxTabs(
  open: InboxTab,
  counts: Pick<ask.InboxCounts, "unread" | "filtered"> | undefined,
): { value: InboxTab; badge?: number }[] {
  const badges: Partial<Record<InboxTab, number>> = {
    inbox: counts?.unread,
    filtered: counts?.filtered,
  };
  return INBOX_TABS.filter(
    (tab) => tab !== "filtered" || open === "filtered" || (counts?.filtered ?? 0) > 0,
  ).map((value) => ({ value, badge: badges[value] }));
}

/** How many questions one call marks as read (the server's limit). */
const READ_AT_ONCE = 100;

/**
 * Seeing the new questions is reading them: which of those on screen the server is still to be told of. Each
 * is given once per visit; its "new" mark stays for the visit.
 */
export class SeenQuestions {
  private readonly told = new Set<string>();

  take(pages: readonly Pick<ask.ListInboxResponse, "questions">[] | undefined): string[] {
    const ids = (pages ?? [])
      .flatMap(({ questions }) => questions)
      .filter(({ id, read }) => !read && !this.told.has(id))
      .slice(0, READ_AT_ONCE)
      .map(({ id }) => id);
    for (const id of ids) this.told.add(id);
    return ids;
  }
}

/** What the owner of a box can do with a question, under the names of `ask:inbox.actions`. */
export type QuestionActionKey =
  | "open"
  | "editAnswer"
  | "deleteAnswer"
  | "answer"
  | "release"
  | "unarchive"
  | "archive"
  | "block"
  | "report"
  | "delete";

/** All of it for one question, in the order its menu lists it. */
export function questionActions(
  question: Pick<ask.Question, "answer" | "folder">,
): QuestionActionKey[] {
  return [
    ...(question.answer
      ? (["open", "editAnswer", "deleteAnswer"] as const)
      : (["answer", MOVE_OF[question.folder] ?? "archive"] as const)),
    "block",
    "report",
    "delete",
  ];
}

const MOVE_OF: Partial<Record<ask.QuestionFolder, "release" | "unarchive">> = {
  [QuestionFolder.FILTERED]: "release",
  [QuestionFolder.ARCHIVED]: "unarchive",
};

/** Whether an action is shown as one to think about. */
export const isGraveAction = (key: QuestionActionKey): boolean =>
  key === "block" || key === "delete";

/** The actions that are asked about first, with the words of each (`ask:inbox.<words>`). */
export const CONFIRMED_ACTIONS = {
  delete: "confirmDelete",
  deleteAnswer: "confirmDeleteAnswer",
  block: "confirmBlock",
} as const satisfies Partial<Record<QuestionActionKey, string>>;
export type ConfirmedAction = keyof typeof CONFIRMED_ACTIONS;

/** The actions that change a question on the server. */
export type QuestionChange = ConfirmedAction | "release" | "unarchive" | "archive";

type Box = ReturnType<ClientSource<typeof ask.QuestionBoxService>>;

const TO = {
  release: [QuestionFolder.INBOX, "inbox.toast.released"],
  unarchive: [QuestionFolder.INBOX, "inbox.toast.unarchived"],
  archive: [QuestionFolder.ARCHIVED, "inbox.toast.archived"],
} as const;

/**
 * Makes one change to a question, as the account whose client is given: a moved question leaves its list at
 * once, everything else follows the server's answer. Resolves to what to say of it, or to nothing when the
 * account is no longer the one in use (`stillActive`): then nothing of the answer is shown either. A refusal
 * is thrown on, for each app to say.
 */
export async function changeQuestion(
  queryClient: QueryClient,
  client: Box,
  question: Pick<ask.Question, "id">,
  change: QuestionChange,
  stillActive: () => boolean = () => true,
): Promise<AnswerKey<typeof ASK_ANSWERS> | undefined> {
  const { id } = question;
  if (change === "delete") {
    await client.deleteQuestion({ questionId: id });
    if (!stillActive()) return undefined;
    dropFromInbox(queryClient, id);
    refreshAnswers(queryClient);
    queryClient.removeQueries({ queryKey: askKeys.question(id) });
    return "inbox.toast.deleted";
  }
  if (change === "deleteAnswer") {
    const { question: unanswered } = await client.deleteAnswer({ questionId: id });
    if (!stillActive()) return undefined;
    dropFromInbox(queryClient, id);
    refreshAnswers(queryClient, unanswered);
    return "inbox.toast.answerDeleted";
  }
  if (change === "block") {
    // The server copies the sender from the question: the owner never learns who it was.
    await client.blockSender({ target: { case: "questionId", value: id } });
    if (!stillActive()) return undefined;
    void queryClient.invalidateQueries({ queryKey: askKeys.blocks });
    return "inbox.toast.blocked";
  }
  const [folder, said] = TO[change];
  dropFromInbox(queryClient, id);
  try {
    await client.moveQuestion({ questionId: id, folder });
  } finally {
    if (stillActive()) refreshInbox(queryClient);
  }
  return stillActive() ? said : undefined;
}
