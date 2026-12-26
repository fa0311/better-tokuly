import { useLocalSearchParams, usePathname } from "expo-router";
import { Enter } from "#/features/navigation/enter";
import { NoSuchPage } from "#/features/navigation/no-such-page";
import { routeOf } from "#/features/web/incoming";

/**
 * A link the app has no route for: the screen a feature claims for that
 * path of the server (`#/seams/links`; a page only the web has, or a deeper
 * page of an area the app has screens for, opens in the web view, signed
 * in), otherwise a page that says so, as the web has.
 * The link's query goes along (`?t=` of a video, `?comment=`).
 */
export default function NotFound() {
  const pathname = usePathname();
  const { "not-found": _segments, ...params } = useLocalSearchParams();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params))
    for (const one of Array.isArray(value) ? value : [value])
      if (one !== undefined) query.append(key, one);
  const search = query.toString();
  const route = routeOf(search ? `${pathname}?${search}` : pathname);
  return route ? <Enter href={route} /> : <NoSuchPage />;
}
