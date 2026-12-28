import { kindFromSlug, SORTS } from "@tokuly/core/search";
import { useLocalSearchParams } from "expo-router";
import { nearOf } from "#/features/search/data";
import { SearchScreen } from "#/features/search/search-screen";

/**
 * `/search`, a link's `/search?q=…&kind=…&sort=…&owner=…` (shown, not remembered as the viewer's own search), or
 * the map's `/search?near=<lat>,<lng>`.
 */
export default function Search() {
  const { q, kind, sort, owner, near } = useLocalSearchParams<{
    q?: string;
    kind?: string;
    sort?: string;
    owner?: string;
    near?: string;
  }>();
  // A link that arrives while the screen is open starts it over with its own query.
  return (
    <SearchScreen
      key={[q, kind, sort, owner].join("\n")}
      start={{
        query: q?.trim() || undefined,
        kind: kindFromSlug(kind),
        sort: SORTS.find((each) => each === sort),
        owner: owner || undefined,
        near: nearOf(near),
      }}
    />
  );
}
