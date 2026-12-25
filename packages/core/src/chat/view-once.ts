import { chat, errorReason } from "@tokuly/api";
import type { AttachmentKind } from "./attachments";
import { isGroup, isSecret, peerOf } from "./model";
import { personId } from "./person";
import { isAnonymous } from "./shown";

/**
 * Photos and videos that each person opens once: which files may go like
 * that, what a message of one says to whoever looks at it, and the views under
 * way. Loading and showing what was opened stay in each app.
 */

/** What the card of one says: to who sent it "sent" or "seen", to the others whether they can open it. */
export type OnceStatus = "processing" | "ready" | "opened" | "over" | "failed" | "sent" | "seen";

/** `underWay`: the viewer opened it and it has not been on their screen yet (`OnceViews.underWay`). */
export function onceStatus(
  message: Pick<chat.Message, "viewOnce" | "sender">,
  myId: string,
  underWay = false,
): OnceStatus {
  const { state, openedByIds = [] } = message.viewOnce ?? {};
  const mine = personId(message.sender) === myId;
  if (mine && openedByIds.length > 0) return "seen";
  if (!mine && openedByIds.includes(myId)) return underWay ? "ready" : "opened";
  switch (state) {
    case chat.ViewOnceState.PROCESSING:
      return "processing";
    case chat.ViewOnceState.READY:
      return mine ? "sent" : "ready";
    case chat.ViewOnceState.OVER:
      return "over";
    default:
      return "failed";
  }
}

/** Whether these files can go out to be opened once: photos and videos, where somebody is there to open them. */
export function mayShowOnce(
  conversation: chat.Conversation,
  myId: string,
  files: { kind: AttachmentKind }[],
): boolean {
  // Who opened it is told by name.
  if (isAnonymous(conversation)) return false;
  if (isSecret(conversation) || (conversation.viewer?.requestMessagesLeft ?? -1) >= 0) return false;
  if (!isGroup(conversation) && peerOf(conversation, myId)?.bot) return false;
  return files.length > 0 && files.every(({ kind }) => kind === "image" || kind === "video");
}

/**
 * The messages that what was written becomes: one with everything, or, to be
 * opened once, one for each file and the text as an ordinary one after them.
 */
export function draftsOf<File>(
  text: string,
  files: File[],
  once: boolean,
): { text: string; files: File[]; viewOnce?: boolean }[] {
  if (!once) return [{ text, files }];
  const views = files.map((file) => ({ text: "", files: [file], viewOnce: true }));
  return text ? [...views, { text, files: [] }] : views;
}

/** The server's answers after which there is nothing left to open. */
const SPENT = new Set(["VIEW_ONCE_OPENED", "VIEW_ONCE_OVER", "MESSAGE_NOT_FOUND"]);

/**
 * The viewer's openings that are not done yet. The one time is used up as the
 * server answers, but the answer or the picture may still be lost on the way:
 * until it was on the screen, opening it again is the same view (`view_id`).
 */
export class OnceViews {
  private readonly ids = new Map<string, string>();
  private readonly listeners = new Set<() => void>();

  constructor(private readonly newId: () => string) {}

  /** Whether the message can be opened again although the viewer opened it. */
  underWay(messageId: string): boolean {
    return this.ids.has(messageId);
  }

  async open<Answer>(messageId: string, ask: (viewId: string) => Promise<Answer>): Promise<Answer> {
    const viewId = this.ids.get(messageId) ?? this.newId();
    this.ids.set(messageId, viewId);
    this.tell();
    try {
      return await ask(viewId);
    } catch (error) {
      if (SPENT.has(errorReason(error) ?? "")) this.shown(messageId);
      throw error;
    }
  }

  /** It was on the screen: that was the one time. */
  shown(messageId: string): void {
    this.ids.delete(messageId);
    this.tell();
  }

  clear(): void {
    this.ids.clear();
    this.tell();
  }

  /** For `useSyncExternalStore`, with `underWay`. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private tell(): void {
    for (const listener of this.listeners) listener();
  }
}
