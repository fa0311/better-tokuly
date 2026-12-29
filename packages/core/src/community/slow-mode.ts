import { community } from "@tokuly/api";
import { can } from "./model";

/**
 * Slow mode in a community's channel: how long a member waits between two posts. The server keeps the
 * rule; this lets a composer say "wait 24 s" instead of failing.
 */

/** Whether the channel's slow mode holds this member back (the staff is exempt, except behind a pseudonym). */
export function slowApplies(c: community.Community, channel: community.Channel): boolean {
  return (
    channel.slowModeSeconds > 0 &&
    (channel.anonymous || !can(c, community.Permission.MODERATE_CONTENT))
  );
}

/** When the member may post again (ms) after a post went through, or was refused for being too soon. */
export function slowUntil(
  c: community.Community,
  channel: community.Channel,
  what: "posted" | "refused",
  nowMs: number,
): number | undefined {
  const waits = what === "refused" ? channel.slowModeSeconds > 0 : slowApplies(c, channel);
  return waits ? nowMs + channel.slowModeSeconds * 1000 : undefined;
}

/** Whole seconds until the member may post again; 0 when they may. */
export function secondsLeft(untilMs: number | undefined, nowMs: number): number {
  return untilMs && untilMs > nowMs ? Math.ceil((untilMs - nowMs) / 1000) : 0;
}
