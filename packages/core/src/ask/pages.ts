import type { ask } from "@tokuly/api";

/** What the first page of the question box leads to, in this order, under the names of `ask:hub`. */
export const ASK_PAGES = ["inbox", "myAnswers", "sent", "polls", "prompts", "flames"] as const;

export type AskPage = (typeof ASK_PAGES)[number];

/** Whose question box it is, as far as it is read: what waits behind each of the pages. */
export interface AskWaiting {
  counts: Pick<ask.InboxCounts, "unread"> | undefined;
  /** The answers on the Q&A page. */
  answers: number | undefined;
  flames: Pick<ask.FlameSummary, "total" | "unseen"> | undefined;
}

/** What a page's row says under its name, a key of `ask:hub`, and how many wait behind it. */
export interface AskPageRow {
  page: AskPage;
  note: "inboxNew" | "flamesCount" | "myAnswersLead" | `${Exclude<AskPage, "myAnswers">}Lead`;
  /** What the note counts; `undefined` where that is not read yet. */
  count?: number;
  badge?: number;
}

/** The rows of the first page, the same in every client. */
export function askPageRows({ counts, answers, flames }: AskWaiting): AskPageRow[] {
  return ASK_PAGES.map((page): AskPageRow => {
    switch (page) {
      case "inbox":
        return counts?.unread
          ? { page, note: "inboxNew", count: counts.unread, badge: counts.unread }
          : { page, note: "inboxLead" };
      case "myAnswers":
        return { page, note: "myAnswersLead", count: answers };
      case "flames":
        return flames?.total
          ? { page, note: "flamesCount", count: flames.total, badge: flames.unseen }
          : { page, note: "flamesLead", badge: flames?.unseen };
      default:
        return { page, note: `${page}Lead` };
    }
  });
}
