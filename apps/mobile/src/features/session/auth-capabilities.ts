import { useQuery } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { authClient } from "#/lib/api";

/** What the server offers someone signing in or up; undefined until it has said so. */
export function useAuthCapabilities(): identity.AuthCapabilities | undefined {
  const { data } = useQuery({
    queryKey: ["identity", "auth-capabilities"],
    queryFn: () => authClient().getAuthCapabilities({}),
    staleTime: Number.POSITIVE_INFINITY,
  });
  return data?.capabilities;
}
