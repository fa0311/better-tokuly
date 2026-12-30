import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";

/**
 * Where a conversation is being read: the topmost message in view, and how far below the top of the
 * list it begins (negative when it began above it). The rows' heights and what is loaded above them
 * may be others when the reader comes back, so a distance scrolled would lead elsewhere.
 */
export interface LeftAt {
  messageId: string;
  below: number;
}

/** By visit (an entry of the browser's history) and conversation: the deck shows several at once. */
const places = new Map<string, LeftAt>();

/**
 * Where the reader left the conversation when they were last at this entry of the history, and how to
 * say where they are now: nothing while they are at the newest message, where it opens anyway.
 */
export function useLeftAt(conversationId: string) {
  const visit = useRouterState({ select: ({ location }) => location.state.__TSR_key });
  const key = `${visit} ${conversationId}`;
  const [left] = useState(() => places.get(key));
  const keep = (now: LeftAt | undefined) => {
    if (now) places.set(key, now);
    else places.delete(key);
  };
  return { left, keep };
}
