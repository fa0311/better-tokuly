import type { chat } from "@tokuly/api";
import type { Reader, Shown, Who, WhyNotWrite } from "@tokuly/core/chat";
import { createContext, useContext } from "react";
import type { Capabilities } from "./api";

/** Media of the conversation opened full screen: which message's, and which item first. */
export interface MediaTarget {
  message: chat.Message;
  index: number;
}

/**
 * What every part of an open conversation needs: the conversation, who is
 * looking, and what the screen can do for a message. Provided by
 * `ConversationScreen`, so rows do not carry a dozen callbacks each.
 */
export interface ConversationContextValue {
  conversation: chat.Conversation;
  /** Who the viewer is to the others here: their account, or in an anonymous group their persona. */
  me: Shown;
  /** Who the people here are now: every name and face of one is asked of it. */
  who: Who;
  /** The viewer, as the sentences about a message take them (`./preview`). */
  reader: Reader;
  capabilities: Capabilities;
  /** The viewer may send here. */
  writable: boolean;
  /** Why they may not, where they may not. */
  closed: WhyNotWrite | undefined;
  /** The viewer accepted the conversation (reactions and pins need that). */
  accepted: boolean;
  reply(message: chat.Message): void;
  edit(message: chat.Message): void;
  forward(message: chat.Message): void;
  remove(message: chat.Message): void;
  /** Opens the report dialog for someone else's message. */
  report(message: chat.Message): void;
  /** Scrolls to a message, loading the part of the conversation it is in when needed. */
  jumpTo(messageId: string): void;
  openMedia(target: MediaTarget): void;
  /** Opens a photo or video that is seen once; `openingOnce` is the message whose one is loading. */
  openOnce(message: chat.Message): void;
  openingOnce: string | undefined;
  openStamp(stampId: string): void;
  showReactions(message: chat.Message): void;
  showReceipts(message: chat.Message): void;
  /** Opens the camera to answer a POV request. */
  answerPov(requestId: string): void;
  /** The reactions one tap away on every message, from the viewer's deck; every other one is in the picker. */
  quickReactions: readonly string[];
  /** Opens the full emoji picker to react to a message. */
  pickReaction(message: chat.Message): void;
}

const ConversationContext = createContext<ConversationContextValue | null>(null);

export const ConversationProvider = ConversationContext.Provider;

export function useConversationContext(): ConversationContextValue {
  const value = useContext(ConversationContext);
  if (!value) throw new Error("useConversationContext outside a conversation screen");
  return value;
}
