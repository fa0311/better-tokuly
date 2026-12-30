/**
 * The bars between the head of a talk and its messages, from the top, in both clients. What stays as
 * long as the talk is first and what comes and goes under it, so that one that comes later has the
 * same place as if it had been there from the start.
 */
export const TALK_BARS = ["secret", "call", "pov", "pinned"] as const;
export type TalkBar = (typeof TALK_BARS)[number];
