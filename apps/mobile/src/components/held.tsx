import {
  createContext,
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
