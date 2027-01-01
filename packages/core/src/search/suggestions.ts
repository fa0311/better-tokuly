import { type geo, search } from "@tokuly/api";

const K = search.SearchKind;

/** One line of the suggestion list under a search field. */
export type SearchSuggestion = { id: string } & (
  | {
      /** A query to run: one of the person's own recent searches, a popular completion, or a trend. */
      type: "query";
      query: string;
      source: "recent" | "popular" | "trending";
      /** For recent searches: its ID, so it can be forgotten from the list. */
      recentId?: string;
      /** For trends: 1 = the most searched. */
      rank?: number;
    }
  /** Something to open right away: a person, a tag, a video... */
  | { type: "hit"; hit: search.SearchHit }
  /** A place near where the map looks. */
  | { type: "place"; found: geo.PlaceSearchResult & { place: geo.Place } }
  /** "Search for what I typed". */
  | { type: "search"; query: string }
);

/** An area or a setting of the app itself, as an app's own list of them knows it (`#/lib/find`). */
export interface AppSuggestion<Entry> {
  id: string;
  type: "app";
  entry: Entry;
}

/**
 * The sections of the list while typing, in order, with the lines each has room for. The room is
 * there from the first letter and stays while the server answers, so a line never moves under a
 * finger: an answer fills its own section and pushes no other one (docs/develop/ui.md, "Nothing
 * moves once it is shown").
 */
const TYPED_SECTIONS = [
  { id: "app", room: 3 },
  { id: "people", room: 3 },
  { id: "places", room: 2 },
  { id: "communities", room: 2 },
  { id: "posts", room: 2 },
  { id: "search", room: 3 },
] as const;

export type TypedSectionId = (typeof TYPED_SECTIONS)[number]["id"];
/** Every section a list can have: before typing, the person's recent searches and what is trending. */
export type SuggestionSectionId = TypedSectionId | "recent" | "trending";

export interface SuggestionSection<Item, Id = SuggestionSectionId> {
  id: Id;
  items: Item[];
  /** How many lines it always takes; none for a list that is as long as what it holds. */
  room?: number;
  /** Whether the answer for it is still to come: an empty section does not say "nothing" yet. */
  pending?: boolean;
}

/** The section a kind of result is shown in. */
function sectionOfKind(kind: search.SearchKind): TypedSectionId {
  if (kind === K.USER || kind === K.CHANNEL) return "people";
  if (kind === K.PLACE) return "places";
  if (kind === K.COMMUNITY) return "communities";
  return "posts";
}

/** With one kind asked for, its section has the room the others leave. */
const ONE_KIND_ROOM = 6;

/** How many hits to ask for: of each section, or of the one kind that is asked for. */
export function suggestedHits(kind: search.SearchKind): number {
  return kind === K.UNSPECIFIED
    ? Math.max(...TYPED_SECTIONS.map(({ room }) => room))
    : ONE_KIND_ROOM;
}

/** How many places to ask for around where the map looks: those that are not Tokuly's own are left out. */
export const PLACES_NEARBY = 10;

/**
 * The list while typing: the areas and settings the text names (`app`, found on the device), then
 * what the server found by kind, then "search for this" with what others searched for.
 */
export function typedSuggestions<Entry extends { id: string } = never>({
  text,
  app = [],
  response,
  kind = K.UNSPECIFIED,
  nearby,
}: {
  text: string;
  /** What of the app itself the text names, best first. */
  app?: readonly Entry[];
  /** What `Suggest` answered; `undefined` until it has. */
  response: Pick<search.SuggestResponse, "completions" | "hits"> | undefined;
  /** The one kind that is asked for (an open tab): only its section is shown of the server's. */
  kind?: search.SearchKind;
  /** On the map: what `SearchPlaces` found around where it looks, or that it has not answered yet. */
  nearby?: readonly geo.PlaceSearchResult[] | "pending";
}): SuggestionSection<SearchSuggestion | AppSuggestion<Entry>, TypedSectionId>[] {
  const query = text.trim();
  if (!query) return [];
  const only = kind === K.UNSPECIFIED ? undefined : sectionOfKind(kind);

  const near = nearby === "pending" ? [] : (nearby ?? []);
  // Only a place of Tokuly has a page to open. The same place is one line, whoever found it.
  const placesNear = near.flatMap(({ place, ...found }) => (place ? [{ ...found, place }] : []));
  const known = new Set(placesNear.map(({ place }) => place.id));
  const hitsOf = (section: TypedSectionId): SearchSuggestion[] =>
    (response?.hits ?? [])
      .filter((hit) => sectionOfKind(hit.kind) === section)
      .filter((hit) => hit.kind !== K.PLACE || !known.has(hit.id))
      .map((hit) => ({ type: "hit", id: `hit:${hit.kind}:${hit.id}`, hit }));

  const items = (section: TypedSectionId): (SearchSuggestion | AppSuggestion<Entry>)[] => {
    switch (section) {
      case "app":
        return app.map((entry) => ({ type: "app", id: `app:${entry.id}`, entry }));
      case "places":
        // Both answers at once: the second one would otherwise push the first aside.
        return nearby === "pending" || !response
          ? []
          : [
              ...placesNear.map((found) => ({
                type: "place" as const,
                id: `place:${found.place.id}`,
                found,
              })),
              ...hitsOf(section),
            ];
      case "search":
        return [
          { type: "search", id: "search", query },
          ...(response?.completions ?? []).map((completion) => ({
            type: "query" as const,
            id: `completion:${completion.query}`,
            query: completion.query,
            source:
              completion.source === search.CompletionSource.RECENT
                ? ("recent" as const)
                : ("popular" as const),
            recentId: completion.recentSearchId || undefined,
          })),
        ];
      default:
        return hitsOf(section);
    }
  };

  return TYPED_SECTIONS.filter(
    ({ id }) => only === undefined || id === only || id === "app" || id === "search",
  ).map(({ id, room }) => {
    const lines = id === only ? ONE_KIND_ROOM : room;
    return {
      id,
      room: lines,
      items: items(id).slice(0, lines),
      pending: id !== "app" && (!response || (id === "places" && nearby === "pending")),
    };
  });
}

/** The lists before anything is typed: the person's recent searches, then what is trending. */
export function idleSuggestions(
  recent: search.RecentSearch[],
  trending: search.TrendingQuery[],
  limits = { recent: 5, trending: 6 },
): {
  recent: SuggestionSection<SearchSuggestion, "recent">;
  trending: SuggestionSection<SearchSuggestion, "trending">;
} {
  const shown = recent.slice(0, limits.recent);
  const seen = new Set(shown.map((item) => item.query.toLowerCase()));
  return {
    recent: {
      id: "recent",
      items: shown.map((item) => ({
        type: "query",
        id: `recent:${item.id}`,
        query: item.query,
        source: "recent",
        recentId: item.id,
      })),
    },
    trending: {
      id: "trending",
      items: trending
        .filter((item) => !seen.has(item.query.toLowerCase()))
        .slice(0, limits.trending)
        .map((item) => ({
          type: "query",
          id: `trending:${item.query}`,
          query: item.query,
          source: "trending",
          rank: item.rank,
        })),
    },
  };
}
