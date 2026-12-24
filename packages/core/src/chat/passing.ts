import type { chat } from "@tokuly/api";

/**
 * Whether what a message shows goes away again by itself: a disappearing message, and a POV
 * answer until the person who asked for it saves it. Nobody is offered to keep it meanwhile
 * (`Said.media` of `../actions`).
 */
export const isPassing = (message: Pick<chat.Message, "povReply" | "expiresAt">): boolean =>
  message.expiresAt !== undefined || (message.povReply !== undefined && !message.povReply.saved);
