import { chat, toMillis } from "@tokuly/api";

/**
 * The bars between the head of a talk and its messages, from the top, in both clients. What stays as
 * long as the talk is first and what comes and goes under it, so that one that comes later has the
 * same place as if it had been there from the start.
 */
export const TALK_BARS = ["secret", "call", "pov", "pinned"] as const;
export type TalkBar = (typeof TALK_BARS)[number];

/** The call that runs in a talk, for somebody who may join it and is not in it (`mine`: the call they are in). */
export function callToJoin(
  { viewer }: chat.Conversation,
  call: chat.Call | undefined,
  mine: string | undefined,
): chat.Call | undefined {
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;
  return accepted && call?.id !== mine ? call : undefined;
}

/** The request for a POV that still waits for `myId`, or for the others' answer to theirs. */
export function povWaiting(
  request: chat.PovRequest | undefined,
  myId: string,
  now: number,
): chat.PovRequest | undefined {
  if (!request || toMillis(request.expiresAt) <= now || request.answeredBy.includes(myId)) return;
  return request;
}
