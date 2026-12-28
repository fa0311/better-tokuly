import type { QueryClient } from "@tanstack/query-core";
import { spaces } from "@tokuly/api";
import type { ExitReason, VoiceRoom } from "../voice";
import { patchHangout, patchSpace } from "./cache";

/** How recent an entry elsewhere must be to explain being out of this venue. */
export const ELSEWHERE_WINDOW_MS = 15_000;

const Leave = spaces.SpaceLeaveReason;

/** Why the server says the person is outside, in the apps' words. */
export function exitReasonOf(reason: spaces.SpaceLeaveReason): ExitReason {
  if (reason === Leave.REMOVED) return "removed";
  if (reason === Leave.BANNED) return "banned";
  if (reason === Leave.ENDED) return "ended";
  if (reason === Leave.DISCONNECTED) return "lost";
  // They left with another device, or entered another room there.
  return "elsewhere";
}

/** The venue is not there for the person any more (not found, entering refused for good). */
export const goneReason = (kind: VoiceRoom["kind"]): ExitReason =>
  kind === "space" ? "removed" : "closed";

/**
 * Whether the person is still inside a room, by its own page (`undefined`:
 * not found): the reason they are not, otherwise. `cut` says the connection
 * was taken by a moderator or by the room's end rather than lost.
 */
export function whyOutsideSpace(space: spaces.Space | undefined, cut: boolean): ExitReason | null {
  if (!space) return "removed";
  if (space.state !== spaces.SpaceState.LIVE) return "ended";
  // Out on the server after a moderator's cut. Without one the connection was only gone too long.
  if (!space.viewer?.inside && cut) return "removed";
  return null;
}

/** Whether the person is still in a hangout, by its own page: the reason they are not, otherwise. */
export function whyOutsideHangout(hangout: spaces.Hangout | undefined): ExitReason | null {
  return hangout?.viewer?.state === spaces.HangoutMemberState.MEMBER ? null : "closed";
}

/** The person left a room: they are outside it, and their hand is down. */
export function markLeftSpace(queryClient: QueryClient, spaceId: string): void {
  patchSpace(queryClient, spaceId, (space) =>
    space.viewer
      ? { ...space, viewer: { ...space.viewer, inside: false, handRaised: false } }
      : space,
  );
}

/** The person left a hangout's voice room. */
export function markLeftHangout(queryClient: QueryClient, hangoutId: string): void {
  patchHangout(queryClient, hangoutId, (hangout) =>
    hangout.viewer ? { ...hangout, viewer: { ...hangout.viewer, inside: false } } : hangout,
  );
}

/** What is said of being put outside, wherever the person is; the venue's own page has the rest. */
export const EXIT_SAID = {
  removed: "exit.removed.title",
  banned: "exit.banned.title",
  ended: "exit.ended.title",
  closed: "exit.closed.title",
  elsewhere: "exit.elsewhere.title",
  lost: "exit.lost.title",
} as const satisfies Record<ExitReason, string>;

/** Up on the stage, or back from it: one toast, whichever comes first, the answer or the event. */
export const STAGE_TOAST = "stage";
