import type { community } from "@tokuly/api";
import { isMember, isSiteModerator } from "@tokuly/core/community";
import { createContext, useContext } from "react";
import { useMe } from "#/stores/session";

export const CommunityContext = createContext<community.Community | null>(null);

/** The community whose page this is (inside `/g/<handle>/…`). */
export function useCurrentCommunity(): community.Community {
  const value = useContext(CommunityContext);
  if (!value) throw new Error("useCurrentCommunity needs a community page around it");
  return value;
}

/** Whether the viewer may read who is in it: its members do, and site moderation. */
export function useReadsMembers(c: community.Community): boolean {
  const roles = useMe()?.roles;
  return isMember(c) || isSiteModerator(roles);
}
