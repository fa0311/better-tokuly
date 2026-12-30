import { useVisitMemory } from "#/lib/visit";

/**
 * Where a conversation is being read: the topmost message in view, and how far below the top of the
 * list it begins (negative when it began above it). The rows' heights and what is loaded above them
 * may be others when the reader comes back, so a distance scrolled would lead elsewhere.
 */
export interface LeftAt {
  messageId: string;
  below: number;
}

/**
 * Where the reader left the conversation when they were last at this entry of the history, and how to
 * say where they are now: nothing while they are at the newest message, where it opens anyway.
 */
export const useLeftAt = (conversationId: string) =>
  useVisitMemory<LeftAt>(`talk ${conversationId}`);
