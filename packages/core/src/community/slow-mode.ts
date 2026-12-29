import { community, errorReason } from "@tokuly/api";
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

/** When the member may post again (ms), by channel. */
export type SlowPosts = Record<string, number>;

/**
 * What a post in the channel changes in that, once it went through or with why it was `refused`;
 * nothing where nothing holds the member.
 */
export function afterPost(
  c: community.Community,
  channel: community.Channel,
  nowMs: number,
  refused?: unknown,
): SlowPosts {
  const waits =
    refused === undefined
      ? slowApplies(c, channel)
      : errorReason(refused) === "SLOW_MODE" && channel.slowModeSeconds > 0;
  return waits ? { [channel.id]: nowMs + channel.slowModeSeconds * 1000 } : {};
}

/** Whole seconds until the member may post again; 0 when they may. */
export function secondsLeft(untilMs: number | undefined, nowMs: number): number {
  return untilMs && untilMs > nowMs ? Math.ceil((untilMs - nowMs) / 1000) : 0;
}
