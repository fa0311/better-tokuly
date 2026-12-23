import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "#/lib/cn";
import { DataHold, type FirstRead, reading, useHold, WordsHold } from "#/lib/hold";
import { useHydrating } from "#/lib/use-hydrating";
import { PaneSpinner } from "./spinner";

/** Longest wait for one slow answer: then the page shows with what there is. */
const LONGEST_MS = 4_000;

/**
 * The typeface comes in one file per range of characters, asked for when a character of it is laid
 * out: words drawn before theirs is there change their width with it, and their lines.
 */
async function fontsDrawn(): Promise<void> {
  // Lays out what has just been drawn, so that its files are asked for.
  document.body.getBoundingClientRect();
  await document.fonts?.ready;
}

/**
 * Shows a part of a page once everything in it that decides its layout is there, instead of piece by
 * piece, each pushing the ones below (`docs/develop/ui.md`, "Nothing moves once it is shown"). Until
 * then `placeholder` stands over its place, while the part is already there, invisible: its reads go
 * out at the same time, and it is measured and scrolled as it will be. With nothing to wait for it is
 * shown from its first frame.
 *
 * What to wait for: the queries in `waitFor`, those a component inside names with `useHold`, the
 * words of every `useTranslation` inside, and the typeface they are drawn in. Once shown it stays shown: a later read finds its own room.
 *
 * `wordsOnly` leaves the reads to the parts inside (the signed-in layout, around every page).
 * `cover` is for a part that fills the pane: the placeholder does too.
 * `fromServer` is for a card the server draws (the sign-in form), without a placeholder: it is in
 * sight in the HTML already, unless the server itself did not get an answer of `waitFor`
 * (`lib/sign-in-answers.ts`): then it is invisible there too.
 */
export function ShowTogether({
  placeholder = <PaneSpinner />,
  waitFor,
  wordsOnly,
  cover,
  fromServer,
  onShown,
  children,
}: {
  placeholder?: ReactNode;
  waitFor?: FirstRead[];
  wordsOnly?: boolean;
  cover?: boolean;
  fromServer?: boolean;
  /** Told once it shows: for a part of the page below that has its place only then. */
  onShown?(): void;
  children: ReactNode;
}) {
  const hydrating = useHydrating();
  // `opening` is the first draw, before anything inside could say that it waits: drawn in full, so
  // that a page returned to has its height when its place is restored, and decided before the paint.
  // What the server drew is on screen already and is never taken away.
  const [phase, setPhase] = useState<"opening" | "waiting" | "shown">(
    !hydrating ? "opening" : fromServer && waitFor?.some(reading) ? "waiting" : "shown",
  );
  const holds = useRef(0);
  const content = useRef<HTMLDivElement>(null);
  const focused = useRef<HTMLElement>(null);

  const hold = useCallback(() => {
    holds.current += 1;
    return () => {
      holds.current -= 1;
      // One read may start the next: only once nothing asks again after the draw it caused.
      if (holds.current === 0)
        requestAnimationFrame(() =>
          fontsDrawn().then(() => {
            if (holds.current === 0) setPhase("shown");
          }),
        );
    };
  }, []);

  useLayoutEffect(() => {
    if (phase === "opening") {
      const active = document.activeElement;
      if (holds.current > 0 && active instanceof HTMLElement && content.current?.contains(active))
        focused.current = active;
      setPhase(holds.current > 0 ? "waiting" : "shown");
    } else if (phase === "waiting") {
      if (holds.current === 0) return setPhase("shown");
      const timer = setTimeout(() => setPhase("shown"), LONGEST_MS);
      return () => clearTimeout(timer);
    } else if (focused.current) {
      // A field that takes the focus as it opens lost it while it was invisible.
      if (document.activeElement === document.body) focused.current.focus();
      focused.current = null;
    }
  }, [phase]);

  useEffect(() => {
    if (phase === "shown") onShown?.();
  }, [phase, onShown]);

  const holding = phase === "shown" ? null : hold;
  const inside = (
    <WordsHold value={holding}>
      {waitFor && <Wait queries={waitFor} />}
      <div ref={content} className={cn("contents", phase === "waiting" && "invisible")}>
        {children}
      </div>
    </WordsHold>
  );
  return (
    <>
      {phase === "waiting" && !fromServer && (
        // Takes no room: the part has its own already.
        <div className={cover ? "absolute inset-0 z-10" : "relative z-10 col-span-full h-0"}>
          {placeholder}
        </div>
      )}
      {wordsOnly ? inside : <DataHold value={holding}>{inside}</DataHold>}
    </>
  );
}

function Wait({ queries }: { queries: FirstRead[] }) {
  useHold(...queries);
  return null;
}
