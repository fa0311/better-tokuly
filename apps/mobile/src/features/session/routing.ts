import type { SessionState } from "@tokuly/api";
import { create } from "zustand";
import { SERVER_URL } from "#/lib/config";

/** Where a signed-in start lands, and where everyone else does (the server first, until one is chosen). */
export const SIGNED_IN_HOME = "/map";
export const SIGNED_OUT_HOME = SERVER_URL ? "/welcome" : "/server";

/** Where an invite, to a room or of a friend, is shown to somebody signed out (`app/(auth)/invitation`). */
export const INVITATION = "/invitation";

/** Which part of the app a route belongs to: `/` itself, the signed-in screens, or sign-in. */
export type RouteArea = "root" | "app" | "auth";

/**
 * Where to send someone who opened `path` in `area`, or `null` to show it.
 * Nothing moves while the session is still being restored (the splash
 * screen is up). A link into the signed-in app opened while signed out
 * goes to sign-in and is remembered (`link`); once signed in, it is opened
 * instead of the map. An invite says who or what it is from before that.
 */
export function routeFor(
  status: SessionState["status"],
  area: RouteArea,
  link: string | null = null,
): string | null {
  if (status === "unknown") return null;
  const signedIn = status === "signedIn";
  switch (area) {
    case "root":
      return signedIn ? (link ?? SIGNED_IN_HOME) : SIGNED_OUT_HOME;
    case "app":
      if (signedIn) return null;
      return SERVER_URL && link && inviteIn(link) ? INVITATION : SIGNED_OUT_HOME;
    case "auth":
      return signedIn ? (link ?? SIGNED_IN_HOME) : null;
  }
}

export type InvitedTo = "friend" | "group" | "community" | "party" | "room";

const INVITE_SCREENS: readonly [RegExp, InvitedTo][] = [
  [/^\/invite\/([^/?#]+)/, "friend"],
  [/^\/chat\/join\/([^/?#]+)/, "group"],
  [/^\/g\/join\/([^/?#]+)/, "community"],
  [/^\/party\/([^/?#]+)/, "party"],
  [/^\/room-invite\/([^/?#]+)/, "room"],
];

/** The invite a screen's path is of. */
export function inviteIn(path: string): { to: InvitedTo; code: string } | null {
  for (const [screen, to] of INVITE_SCREENS) {
    const code = screen.exec(path)?.[1];
    if (code) return { to, code: decodeURIComponent(code) };
  }
  return null;
}

/** Whether a path is worth coming back to after sign-in (not the bare start of the app). */
export function isDeepLink(path: string): boolean {
  return path !== "/" && path !== "" && path !== SIGNED_IN_HOME;
}

/** A path of the app that a link names, or nothing: an address of another place is none. */
export const ownPath = (path: string | undefined): string | undefined =>
  path && /^\/(?![/\\])/.test(path) ? path : undefined;

interface PendingLink {
  /** Where the next start of the signed-in app goes: a link that waits for sign-in or a switch. */
  link: string | null;
  remember(path: string): void;
  clear(): void;
}

export const usePendingLink = create<PendingLink>((set) => ({
  link: null,
  remember: (path) => set({ link: isDeepLink(path) ? path : null }),
  clear: () => set({ link: null }),
}));
