import type { community } from "@tokuly/api";
import { canRead } from "@tokuly/core/community";
import { useCreateSubject } from "#/features/create/store";
import { useMe } from "#/features/session/store";

/** For every page of a community: what is made from it starts with the community, once it can be read. */
export function useCommunitySubject(c: community.Community | null | undefined): void {
  const roles = useMe()?.roles;
  useCreateSubject(() => (c && canRead(c, roles) ? { community: c.handle } : {}));
}
