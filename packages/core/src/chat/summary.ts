import { Code, chat, errorReason, isApiError, toDate } from "@tokuly/api";
import { isGroup } from "./model";
import { isAnonymous } from "./shown";

/**
 * What was said in a group since the person last read it, summed up by Tokuly Bot for them alone
 * (`AssistService.SummarizeUnread`). It comes over the call that asks for it and is kept nowhere:
 * the sheet that shows it holds the only copy, and closing it ends the summary.
 */

/** From how many unread messages on a summary is offered: fewer are read faster than one is written. */
export const SUMMARY_FROM = 20;

/** Whether "unread from here" offers a summary of the `unread` messages below it. */
export function offersSummary(
  conversation: chat.Conversation,
  settings: chat.AssistSettings | undefined,
  unread: number,
): boolean {
  return (
    unread >= SUMMARY_FROM &&
    isGroup(conversation) &&
    !isAnonymous(conversation) &&
    conversation.viewer?.requestState === chat.RequestState.ACCEPTED &&
    // The bot works on this server, is on for them, and something receives what it sends.
    settings?.bot !== undefined &&
    settings.botEnabled &&
    settings.recipient !== undefined
  );
}

export interface Summary {
  /** `nothing`: it ended without a word, since there was nothing it could be made from. */
  state: "writing" | "whole" | "nothing" | "stopped" | "failed";
  text: string;
  /** Messages are not in it because whoever wrote them does not let the AI read theirs. */
  leftOut: boolean;
  /** Set when more was unread than one summary takes: it begins here. */
  beginsAt?: Date;
  /** Why it failed. */
  error?: unknown;
}

export const SUMMARY_BEGUN: Summary = { state: "writing", text: "", leftOut: false };

/** Whether asking again right away can give another answer than `error`. */
export const mayAskAgain = (error: unknown): boolean =>
  errorReason(error) !== "SUMMARY_LIMIT" && !(isApiError(error) && error.code === Code.NotFound);

export interface SummaryInHand {
  /** Ends it; what was written stays. */
  stop(): void;
  /** Ends it, and tells nothing more: its sheet is gone. */
  leave(): void;
}

/** Reads a summary (`open` makes the call) and tells `show` how it stands, until it ends. */
export function readSummary(
  open: (signal: AbortSignal) => AsyncIterable<chat.SummarizeUnreadResponse>,
  show: (summary: Summary) => void,
): SummaryInHand {
  const call = new AbortController();
  let now = SUMMARY_BEGUN;
  let over = false;
  const tell = (change: Partial<Summary>) => {
    if (over) return;
    now = { ...now, ...change };
    over = now.state !== "writing";
    show(now);
  };
  const read = async () => {
    try {
      for await (const { text, messagesLeftOut, beginsAt } of open(call.signal))
        tell({ text, leftOut: messagesLeftOut, beginsAt: beginsAt && toDate(beginsAt) });
      tell({ state: now.text ? "whole" : "nothing" });
    } catch (error) {
      // What a model wrote before it declined is no summary.
      tell({
        state: "failed",
        error,
        ...(errorReason(error) === "AI_REFUSED" && { text: "" }),
      });
    }
  };
  void read();
  return {
    stop: () => {
      tell({ state: "stopped" });
      call.abort();
    },
    leave: () => {
      over = true;
      call.abort();
    },
  };
}
