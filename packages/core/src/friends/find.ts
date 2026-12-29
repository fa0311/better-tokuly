import type { common, identity } from "@tokuly/api";
import type { ClientSource } from "../query";

type Profiles = ClientSource<typeof identity.ProfileService>;

/** What to ask the server for from what was typed: a name, or a handle with or without its @ (the full-width one too). */
export const peopleQuery = (typed: string): string =>
  typed
    .trim()
    .replace(/^[@＠]+/, "")
    .trim();

/**
 * People by name or handle, as many as one screen shows. Whom the viewer may find is the server's
 * decision (`ProfileService.SearchUsers`): an empty answer says that nobody it may show matches,
 * never that the person is not here, and a screen words it so.
 */
export const findPeople = (client: Profiles, query: string) => ({
  queryKey: ["identity", "search", query] as const,
  queryFn: () => client().searchUsers({ query }),
  enabled: query !== "",
  // What is found stays in place while the same name is typed on, until the next answer.
  placeholderData: (
    found: identity.SearchUsersResponse | undefined,
    before: { queryKey: readonly unknown[] } | undefined,
  ) => (sameTyping(before?.queryKey[2], query) ? found : undefined),
});

/** The people an `@` being typed may mean, where anyone can be mentioned. */
export const mentionable = (client: Profiles, query: string) => ({
  queryKey: ["identity", "search", "mention", query] as const,
  queryFn: async () =>
    (await client().searchUsers({ query, page: { limit: 6 } })).results.flatMap(({ user }) =>
      user ? [user] : [],
    ),
  enabled: query !== "",
  staleTime: 60_000,
});

/** Who the accounts behind `userIds` are, for what keeps only the IDs of the people it names. */
export const peopleNamed = (client: Profiles, userIds: readonly string[]) => ({
  queryKey: ["identity", "named", ...userIds] as const,
  queryFn: async () => (await client().batchGetUsers({ userIds: [...userIds] })).users,
  // Nobody to ask about: the answer is there at once.
  enabled: userIds.length > 0,
  initialData: userIds.length > 0 ? undefined : ([] as common.UserSummary[]),
  staleTime: 60_000,
});

/**
 * `ids` after the people shown for them went from `shown` to `picked`: one the server names nobody
 * for (an account that is gone) is not on screen, so a pick of others does not take it out.
 */
export function idsAfterPick(
  ids: readonly string[],
  shown: readonly common.UserSummary[],
  picked: readonly common.UserSummary[],
): string[] {
  const seen = new Set(shown.map(({ id }) => id));
  return [...ids.filter((id) => !seen.has(id)), ...picked.map(({ id }) => id)];
}

function sameTyping(before: unknown, now: string): boolean {
  return (
    typeof before === "string" &&
    before !== "" &&
    now !== "" &&
    (now.startsWith(before) || before.startsWith(now))
  );
}

/**
 * What the list of the viewer's friends shows: a filter is only for somebody who has friends to
 * filter. Without any (`none`) the screen offers the ways to add one instead.
 */
export function friendListView(
  filter: string,
  friends: readonly unknown[] | undefined,
): "loading" | "none" | "noMatch" | "rows" {
  if (!friends) return "loading";
  if (friends.length > 0) return "rows";
  return filter.trim() ? "noMatch" : "none";
}
