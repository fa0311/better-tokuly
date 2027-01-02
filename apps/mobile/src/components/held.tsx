import type { FirstRead } from "@tokuly/core/query";
import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";

const HeldContext = createContext<{ count: () => () => void; held: boolean } | null>(null);

/**
 * Around a part of a screen in which something may be `useHeld`: what stands under that is in a
 * `HeldBack`. As the web's `<Held>` (`docs/develop/ui.md`, "Nothing moves once it is shown").
 */
export function HeldScope({ children }: { children: ReactNode }) {
  const [holds, setHolds] = useState(0);
  const count = useCallback(() => {
    setHolds((held) => held + 1);
    return () => setHolds((held) => held - 1);
  }, []);
  const scope = useMemo(() => ({ count, held: holds > 0 }), [count, holds]);
  return <HeldContext.Provider value={scope}>{children}</HeldContext.Provider>;
}

/**
 * Says that nobody knows yet how large this component is, or whether it is there at all: while
 * `query` reads for the first time, the `HeldBack` parts around and under it are out of sight. For a
 * part whose size is known, room of that size is enough.
 */
export function useHeld(query: { isLoading: boolean }): void {
  const count = useContext(HeldContext)?.count;
  // Before anything is drawn, so what is under it is never seen in the wrong place.
  useLayoutEffect(() => (query.isLoading ? count?.() : undefined), [count, query.isLoading]);
}

/**
 * The place of a part that only `read` tells of, among others of a page that is whole without it, as the web's:
 * `waiting` (it is `useHeld`) until its first answer, then `here`. `missed` when that failed: what stands under the part
 * is in sight then, so an answer that comes after all, as it does by itself once the connection is back, is for the
 * next time the page opens. Without a `read` the part is there in any case (what one's own page always has).
 */
export function usePlace(
  read: Pick<FirstRead, "isPending" | "isLoadingError" | "isFetching"> | undefined,
): "waiting" | "here" | "missed" {
  const [missed, setMissed] = useState(false);
  const unread = read !== undefined && (read.isPending || read.isLoadingError);
  if (unread && !read.isFetching && !missed) setMissed(true);
  const place = missed ? "missed" : unread ? "waiting" : "here";
  useHeld({ isLoading: place === "waiting" });
  return place;
}

/**
 * In the place of a part while nobody can say how large it will be, as the web's: around its spinner or skeleton, or
 * alone. `<NotRead loading={<Held>…</Held>} />`.
 */
export function Held({ children }: { children?: ReactNode }) {
  useHeld(WAITS);
  return children;
}
const WAITS = { isLoading: true };

/** Around what is drawn unseen for its size only (`NotRead`): a `Held` in it holds something back while it `holds`. */
export function Unseen({ holds, children }: { holds: boolean; children: ReactNode }) {
  const around = useContext(HeldContext);
  return <HeldContext.Provider value={holds ? around : null}>{children}</HeldContext.Provider>;
}

/** What stands under a part of unknown size: laid out and reading already, out of sight until then. */
export function HeldBack({
  placeholder,
  className,
  children,
}: {
  /** Lies over its place meanwhile. */
  placeholder?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const held = useContext(HeldContext)?.held ?? false;
  return (
    <>
      <View
        className={className}
        style={{ opacity: held ? 0 : 1 }}
        pointerEvents={held ? "none" : "auto"}
        accessibilityElementsHidden={held}
        importantForAccessibility={held ? "no-hide-descendants" : "auto"}
      >
        {children}
      </View>
      {held && placeholder && <View style={StyleSheet.absoluteFill}>{placeholder}</View>}
    </>
  );
}

/**
 * Parts under each other of which any may be `useHeld`: each is out of sight until every one over it is there, as in
 * a `fills-down` column of the web. A `Page` and a sheet's column are one; the column round it spaces the parts.
 *
 * Every part stays mounted where it is, whichever others come and go, so what it read or was told is kept. It adds
 * nothing to the layout: a part that draws nothing takes no gap.
 */
export function FillsDown({ children }: { children: ReactNode }) {
  const parts = Children.toArray(children).map((part, index) => ({
    part,
    key: isValidElement(part) ? String(part.key) : String(index),
  }));
  const [holds, setHolds] = useState<ReadonlyMap<string, number>>(new Map());
  const count = useCallback((key: string, by: 1 | -1) => {
    setHolds((held) => new Map(held).set(key, (held.get(key) ?? 0) + by));
  }, []);
  const first = parts.findIndex(({ key }) => (holds.get(key) ?? 0) > 0);
  return parts.map(({ part, key }, index) => (
    <Part
      key={key}
      name={key}
      count={count}
      holds={(holds.get(key) ?? 0) > 0}
      held={first >= 0 && index > first}
    >
      {part}
    </Part>
  ));
}

function Part({
  name,
  count,
  holds,
  held,
  children,
}: {
  name: string;
  count(name: string, by: 1 | -1): void;
  /** Something in it is of unknown size. */
  holds: boolean;
  /** Something over it is. */
  held: boolean;
  children: ReactNode;
}) {
  const around = useContext(HeldContext)?.count;
  const scope = useMemo(
    () => ({
      count: () => {
        count(name, 1);
        const release = around?.();
        return () => {
          count(name, -1);
          release?.();
        };
      },
      held: holds,
    }),
    [around, count, holds, name],
  );
  return (
    <HeldContext.Provider value={scope}>
      <View
        // In sight, the part's own views stand in the column themselves: a box round them would take a gap when empty.
        style={held ? { opacity: 0 } : { display: "contents" }}
        pointerEvents={held ? "none" : "auto"}
        accessibilityElementsHidden={held}
        importantForAccessibility={held ? "no-hide-descendants" : "auto"}
      >
        {children}
      </View>
    </HeldContext.Provider>
  );
}
