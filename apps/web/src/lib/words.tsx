import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { PaneSpinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";

/** Longest wait for words that do not come: then the page shows without them. */
const LONGEST_MS = 4_000;

/** Counts one text without its words; what it returns counts it out again. */
const Missing = createContext<(() => () => void) | null>(null);

/** Tells the `WithWords` around that a component has no words to show yet (`useTranslation`). */
export function useMissingWords(missing: boolean): void {
  const count = use(Missing);
  // Before the paint: `WithWords` decides in its own layout effect, which runs after these.
  useLayoutEffect(() => (missing ? count?.() : undefined), [count, missing]);
}

/**
 * The page inside, once it has its words: without them there is nothing to read, and words that come
 * in later push what is under them. It is there from the start, invisible, so its reads go out at the
 * same time. Data is not waited for: each part of a page shows its own (`Held`).
 */
export function WithWords({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"opening" | "waiting" | "shown">("opening");
  const missing = useRef(0);
  const [, recount] = useReducer((times: number) => times + 1, 0);
  const count = useCallback(() => {
    missing.current += 1;
    return () => {
      missing.current -= 1;
      // One part may just give its place to another that has no words yet: decided once both are in.
      if (missing.current === 0) recount();
    };
  }, []);
  useLayoutEffect(() => {
    if (phase !== "shown") setPhase(missing.current > 0 ? "waiting" : "shown");
  });
  useEffect(() => {
    if (phase !== "waiting") return;
    const timer = setTimeout(() => setPhase("shown"), LONGEST_MS);
    return () => clearTimeout(timer);
  }, [phase]);
  return (
    <>
      {phase === "waiting" && (
        <div className="absolute inset-0 z-10">
          <PaneSpinner />
        </div>
      )}
      <Missing value={phase === "shown" ? null : count}>
        <div className={cn("contents", phase === "waiting" && "invisible")}>{children}</div>
      </Missing>
    </>
  );
}
