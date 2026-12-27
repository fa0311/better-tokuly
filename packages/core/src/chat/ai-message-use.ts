import type { chat } from "@tokuly/api";

/**
 * Whether the AI requests of the people someone talks with may use their messages, their notes, the pictures they sent, the timetable
 * and pin on the map they show those people, and the places they made there: one answer per
 * person, kept by the server with its time and the wording it was given to; no answer is a no.
 * Asked in the AI settings, and once in a conversation where an AI was used and their messages
 * were left out (`ViewerState.askAiMessageUse`).
 */

/**
 * The wording of the question (`chat:aiConsent.question`, and `hint`, which says the same beside
 * the switch). Raised, here and in the server (`MESSAGE_USE_WORDING`,
 * `backend/crates/chat/src/assist/consent.rs`), when it comes to name something more that is sent.
 */
const AI_MESSAGE_USE_WORDING = 6;

/** The request that gives the answer. */
export const aiMessageUseAnswer = (allow: boolean) => ({ allow, wording: AI_MESSAGE_USE_WORDING });

/**
 * Whether the viewer is asked in this conversation. The server says where; an answer given
 * meanwhile, in another conversation or the settings, holds at once for the ones already loaded.
 */
export function asksAiMessageUse(
  conversation: chat.Conversation,
  settings: chat.AssistSettings | undefined,
): boolean {
  return (
    conversation.viewer?.askAiMessageUse === true &&
    settings !== undefined &&
    !settings.messageUseAnswered
  );
}
