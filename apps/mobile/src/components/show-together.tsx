import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";

/** Longest wait for one slow answer: then the screen shows with what there is. */
const LONGEST_MS = 4_000;

/** The part of a query that tells whether it reads for the first time. */
interface FirstRead {
  isFetching: boolean;
  isPending: boolean;
  /** It shows a stand-in until its own answer is there. */
  isPlaceholderData?: boolean;
  failureCount: number;
}

const HoldContext = createContext<(() => () => void) | null>(null);

/**
 * Keeps the `ShowTogether` around waiting while a query reads for the first time: for a part whose
 * size, or whether it is there at all, only its answer tells. A read that failed once holds nothing
 * back. As the web's `useHold` (`#/lib/hold`).
 */
export function useHold(query: FirstRead): void {
  const hold = useContext(HoldContext);
  const held =
    query.isFetching && (query.isPending || !!query.isPlaceholderData) && query.failureCount === 0;
  // Before anything is drawn: `ShowTogether` decides in its own layout effect, which runs after these.
  useLayoutEffect(() => (held ? hold?.() : undefined), [hold, held]);
}

/**
 * Shows a screen's part once everything in it that decides its layout is there, instead of piece by
 * piece, each pushing the ones below, as the web's `ShowTogether` (`docs/develop/ui.md`, "Nothing
 * moves once it is shown"): until no `useHold` inside waits any more `placeholder` lies over it,
 * while the part is laid out underneath, out of sight. Once shown it stays shown.
 */
export function ShowTogether({
  placeholder,
  children,
}: {
  placeholder: ReactNode;
  children: ReactNode;
}) {
  const [phase, setPhase] = useState<"opening" | "waiting" | "shown">("opening");
  const holds = useRef(0);
  const hold = useCallback(() => {
    holds.current += 1;
    return () => {
      holds.current -= 1;
      // One read may start the next: only once nothing asks again after the draw it caused.
      if (holds.current === 0)
        requestAnimationFrame(() => {
          if (holds.current === 0) setPhase("shown");
        });
    };
  }, []);
  useLayoutEffect(() => {
    if (phase === "shown") return;
    if (holds.current === 0) return setPhase("shown");
    setPhase("waiting");
    const timer = setTimeout(() => setPhase("shown"), LONGEST_MS);
    return () => clearTimeout(timer);
  }, [phase]);
  const waiting = phase !== "shown";
  return (
    <HoldContext.Provider value={waiting ? hold : null}>
      <View
        style={{ flex: 1, opacity: waiting ? 0 : 1 }}
        pointerEvents={waiting ? "none" : "auto"}
        accessibilityElementsHidden={waiting}
        importantForAccessibility={waiting ? "no-hide-descendants" : "auto"}
      >
        {children}
      </View>
      {waiting && <View style={StyleSheet.absoluteFill}>{placeholder}</View>}
    </HoldContext.Provider>
  );
}
