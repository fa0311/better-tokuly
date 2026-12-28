import { useNavigate, useRouter, useRouterState, useSearch } from "@tanstack/react-router";
import type { FootprintsOf } from "@tokuly/core/map";
import { createContext, useContext, useEffect, useRef } from "react";
import type { MapSearch } from "./map-search";
import { useMapUi } from "./ui-store";

/**
 * あしあと as a layer of the live map: whose it shows is in the map's address
 * (`/map?footprints=me|all|<user id>`), so a link, a reload and the switcher lead to it, and back
 * leaves it as it leaves a page.
 */
export const useFootprintsOf = (): FootprintsOf | undefined =>
  useSearch({ strict: false, select: (search) => (search as MapSearch).footprints });

/** Leaves the layer: back to the plain map it was opened on where there is one, else to it. */
const Leave = createContext<() => void>(() => {});
export const LeaveFootprints = Leave.Provider;

/**
 * What {@link LeaveFootprints} provides, for the map itself. It knows the entry the layer was opened
 * on by having shown it: one step back is that map only then. After a reload it does not know, and
 * the plain map takes the layer's place.
 */
export function useLeavingFootprints(): () => void {
  const router = useRouter();
  const navigate = useNavigate();
  const on = useFootprintsOf() !== undefined;
  const at = useRouterState({ select: ({ location }) => location.state.__TSR_index });
  const plainAt = useRef<number>(undefined);
  useEffect(() => {
    if (!on) plainAt.current = at;
  }, [on, at]);
  return () => {
    if (!on) return;
    if (plainAt.current === at - 1) router.history.back();
    else void navigate({ to: "/map", replace: true });
  };
}

/** Puts the layer on, as somebody's; from one to another it stays one step of the history. */
export function useFootprints() {
  const of = useFootprintsOf();
  const navigate = useNavigate();
  return {
    of,
    leave: useContext(Leave),
    show: (next: FootprintsOf) =>
      void navigate({ to: "/map", search: { footprints: next }, replace: of !== undefined }),
  };
}

/** What is open about the layer goes with it. */
export function closeSheetsOf(gone: "footprints" | "turf"): void {
  useMapUi.setState(({ stack }) =>
    stack.some(({ kind }) => kind === gone)
      ? { stack: stack.filter(({ kind }) => kind !== gone) }
      : {},
  );
}
