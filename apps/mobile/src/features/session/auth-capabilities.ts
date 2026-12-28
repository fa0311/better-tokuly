import { queryOptions, useQuery } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { authClient } from "#/lib/api";

export const authCapabilitiesQuery = queryOptions({
  queryKey: ["identity", "auth-capabilities"],
  queryFn: () => authClient().getAuthCapabilities({}),
  staleTime: Number.POSITIVE_INFINITY,
});

/** What the server offers someone signing in or up; undefined until it has said so. */
export function useAuthCapabilities(): identity.AuthCapabilities | undefined {
  return useQuery(authCapabilitiesQuery).data?.capabilities;
}
