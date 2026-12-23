/**
 * What a link to the map is about: `/map?sos=<id>` (a notification about an
 * emergency), `/map?friend=<user id>`. Both apps read the address here, so a
 * link means the same in each.
 */
export type MapSubject = { kind: "sos"; id: string } | { kind: "friend"; id: string };

/** The kinds in the order they are looked for: an emergency before everything else. */
const KINDS = ["sos", "friend"] as const;

/** The subject in the query of a map address, or `null` for the plain map. */
export function mapSubject(query: Readonly<Record<string, unknown>>): MapSubject | null {
  for (const kind of KINDS) {
    const id = query[kind];
    if (typeof id === "string" && id) return { kind, id };
  }
  return null;
}
