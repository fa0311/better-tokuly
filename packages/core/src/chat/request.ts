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

/** What is said of a request where its buttons were, in the `chat` texts, by what was done with it. */
export const REQUEST_SAID = {
  accept: "toast.requestAccepted",
  decline: "toast.requestDeclined",
  withdraw: "toast.requestWithdrawn",
} as const satisfies Record<RequestStep, string>;

/** A talk as its request stands now: one that is written to again is another, for a list that keeps answered ones. */
export const requestAsItIs = ({ id, lastSeq }: Pick<chat.Conversation, "id" | "lastSeq">) =>
  `${id}:${lastSeq}`;

/** Such a list with every talk once: one that was written to again stands where its news has it. */
export function talksOnce<T extends Pick<chat.Conversation, "id" | "lastSeq">>(
  rows: readonly T[],
): readonly T[] {
  return rows.filter(
    ({ id, lastSeq }) => !rows.some((other) => other.id === id && other.lastSeq > lastSeq),
  );
}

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
 * What the menu of a talk offers of the secret talk with the same person. `open`: the one the two have, friends or
 * not. `start`: a new one, with a friend, as `StartSecretTalk` takes it. `label`: its words, in the `chat` texts.
 * `friends`: the viewer's by user ID, undefined until they are read; who writes a request is none.
 */
export function secretTalkOffer(
  conversation: chat.Conversation,
  viewerId: string,
  friends: Readonly<Record<string, unknown>> | undefined,
) {
  if (conversation.kind !== chat.ConversationKind.DIRECT) return undefined;
  const id = conversation.viewer?.secretTalkId;
  if (id) return { key: "open", label: "secret.open", id } as const;
  const peer = peerOf(conversation, viewerId);
  if (conversation.readOnly || !peer || peer.deleted || requestLine(conversation)) return undefined;
  if (friends && !(peer.id in friends)) return undefined;
  return { key: "start", label: "secret.start", userId: peer.id } as const;
}
