import type { HistoryState } from "@tanstack/react-router";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** When a message, or a search, of the conversation was asked for: the same one may be asked for again. */
    askedAt?: number;
  }
}

/** What to show of a conversation as it opens, from its address. */
export interface Opening {
  /** The message to open at (a search hit, a report, a notification). */
  messageId?: string;
  /** Words to search the conversation for: its search opens with them. */
  find?: string;
  /** Its details are open: the page of a group. */
  panel?: "info";
  /** When it was asked for (`askedNow`): asked again, it is shown again. */
  askedAt?: number;
  /**
   * The router is done with the address. Until then it may still put the list back where the page
   * before had it, over a jump made too early.
   */
  settled?: boolean;
}

/** For a link that opens a conversation at something: the `state` that makes each press count. */
export const askedNow = (state: HistoryState): HistoryState => ({ ...state, askedAt: Date.now() });

/** For a link to the page of a group: its rooms, its members, how it is set. */
export const groupPage = (conversationId: string) =>
  ({
    to: "/chat/$conversationId",
    params: { conversationId },
    search: { panel: "info" },
    state: askedNow,
  }) as const;
