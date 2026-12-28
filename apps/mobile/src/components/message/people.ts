import { useQuery } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { useHandleOf, useNameOf } from "#/components/identity";
import { api } from "#/lib/api";
import type { ComposerField } from "./field";
import type { Suggestion } from "./suggestions";

/** The people an `@` being typed may mean, where anyone can be mentioned. */
export function usePeopleSuggestions({ typing }: ComposerField): Suggestion[] {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const query = typing?.kind === "mention" ? typing.query : "";
  // Unread is quiet: a name can be typed without the list that offers it.
  const people = useQuery({
    queryKey: ["identity", "search", "mention", query],
    queryFn: async () =>
      (
        await api()
          .service(identity.ProfileService)
          .searchUsers({ query, page: { limit: 6 } })
      ).results.flatMap(({ user }) => (user ? [user] : [])),
    enabled: query !== "",
    staleTime: 60_000,
  });
  if (!query) return [];
  return (people.data ?? []).map((user) => ({
    key: user.id,
    insert: handleOf({ user }),
    label: nameOf({ user }),
    detail: handleOf({ user }),
    user,
  }));
}
