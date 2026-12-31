import { chat } from "@tokuly/api";
import { isSecret, peerOf, type WhyNotWrite } from "./model";

/**
 * What a talk between two who are no friends yet waits for. `asks`: the other person wrote first (or
 * wants a secret talk), and the viewer answers. `waits`: the viewer wrote first, and the other person
 * has not answered. Neither where nothing was written, or what was written was taken back.
 */
export function requestOf(
  conversation: Pick<chat.Conversation, "kind" | "lastSeq" | "viewer">,
): "asks" | "waits" | undefined {
  const { viewer } = conversation;
  if (!viewer) return undefined;
  const stands = isSecret(conversation) || conversation.lastSeq > viewer.historyFromSeq;
  if (!stands) return undefined;
  if (viewer.requestState === chat.RequestState.PENDING) return "asks";
  return viewer.requestState === chat.RequestState.ACCEPTED && viewer.requestMessagesLeft >= 0
    ? "waits"
    : undefined;
}

/** What is done with a request: its answers by who got it, taking it back by who sent it. */
export type RequestStep = "accept" | "decline" | "withdraw";

interface OfferedStep {
  key: RequestStep;
  /** Its words, in the `chat` texts. */
  label: "request.accept" | "request.decline" | "request.withdraw";
  look: "primary" | "secondary";
  /** The talk leaves the viewer's lists with it. */
  leaves: boolean;
}

const STEPS: Record<"asks" | "waits", readonly OfferedStep[]> = {
  asks: [
    { key: "accept", label: "request.accept", look: "primary", leaves: false },
    { key: "decline", label: "request.decline", look: "secondary", leaves: true },
  ],
  waits: [{ key: "withdraw", label: "request.withdraw", look: "secondary", leaves: true }],
};

/** What a request offers its viewer, in this order wherever it is offered: its row, its menu, the talk itself. */
export function requestSteps(
  conversation: Parameters<typeof requestOf>[0],
): readonly OfferedStep[] {
  const request = requestOf(conversation);
  return request ? STEPS[request] : [];
}

/**
 * What is said to who writes to somebody that has not accepted yet: how much they may still write, that
 * the other person is waited for, or, once all was written and taken back, that the other person has to
 * write first. Undefined where nothing is held back.
 */
export function requestLine(conversation: Parameters<typeof requestOf>[0]) {
  const left = conversation.viewer?.requestMessagesLeft ?? -1;
  if (left < 0) return undefined;
  if (left > 0) return { key: "composer.requestLeft", left } as const;
  return requestOf(conversation) === "waits"
    ? ({ key: "composer.requestWaiting", left } as const)
    : ({ key: "composer.requestSpent", left } as const);
}

/**
 * What a talk of two says while nothing is written in it. `greets`: a wave is offered. `starts`: one is
 * written to, but not waved at (a secret talk), or answers first. `waits`: all a request may hold was written
 * and taken back, so the other person writes next. `closed`: nothing is written here any more (`whyNotWrite`).
 */
export function emptyTalk(
  conversation: Parameters<typeof requestOf>[0],
  closed: WhyNotWrite | undefined,
): "greets" | "starts" | "waits" | "closed" {
  if (closed) return "closed";
  if (requestLine(conversation)?.left === 0) return "waits";
  return isSecret(conversation) || requestOf(conversation) === "asks" ? "starts" : "greets";
}

/**
 * Whether a secret talk is offered from this talk: with a friend, as `StartSecretTalk` takes it.
 * `friends`: the viewer's by user ID, undefined until they are read; who writes a request is none.
 */
export function offersSecretTalk(
  conversation: chat.Conversation,
  viewerId: string,
  friends: Readonly<Record<string, unknown>> | undefined,
): boolean {
  const peer = peerOf(conversation, viewerId);
  if (conversation.kind !== chat.ConversationKind.DIRECT || conversation.readOnly) return false;
  if (!peer || peer.deleted || requestLine(conversation)) return false;
  return !friends || peer.id in friends;
}
