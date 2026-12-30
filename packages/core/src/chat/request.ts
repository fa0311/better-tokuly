import { chat } from "@tokuly/api";

/**
 * What a direct talk between two who are no friends yet waits for. `asks`: the other person wrote
 * first, and the viewer answers. `waits`: the viewer wrote first, and the other person has not answered.
 */
export function requestOf(conversation: Pick<chat.Conversation, "viewer">) {
  const { viewer } = conversation;
  if (!viewer) return undefined;
  if (viewer.requestState === chat.RequestState.PENDING) return "asks";
  return viewer.requestState === chat.RequestState.ACCEPTED && viewer.requestMessagesLeft >= 0
    ? "waits"
    : undefined;
}

/** The two answers to a request, in this order wherever one is offered: its row, its menu, the talk itself. */
export const REQUEST_ANSWERS = [
  { key: "accept", accept: true, label: "request.accept", look: "primary" },
  { key: "decline", accept: false, label: "request.decline", look: "secondary" },
] as const;
