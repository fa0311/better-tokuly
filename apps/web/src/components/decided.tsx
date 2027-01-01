import { type Decided, type DecidedList, decidedList } from "@tokuly/core/decided";
import { Check } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useDecidedPlace } from "#/components/ui/focus-place";
import { InFlight } from "#/components/ui/plain-button";
import { cn } from "#/lib/cn";

export type { Hold } from "@tokuly/core/decided";

/**
 * A list whose rows leave it once they are decided (what waits for a review). The next row would come under the
 * finger that has just decided, so a decided one stays where it is and says what was decided (`DecisionPlace`), until
 * the list is opened again. The request that answers goes through `hold`, which keeps the row as it is until
 * then. `list` names what is listed (a filter, a search): another one begins without them.
 * `keyOf` names a row as it waits now: one that is handed in again is another.
 */
export function useDecided<T>(
  now: readonly T[],
  keyOf: (row: T) => string,
  list = "",
): DecidedList<T> {
  const [last, setLast] = useState<Decided<T>>();
  return decidedList({ now, keyOf, list }, last, setLast);
}

/**
 * Around what decides on a row: once it is decided (`said`), the words stand there, in the same room. The button that
 * was pressed is out of sight then: the keyboard goes on at what comes next in the list (`useDecidedPlace`).
 * While an answer is on its way (`sending`) its buttons take no press and are not off, so that the keyboard is still on
 * the one that was pressed when the answer is refused.
 */
export function DecisionPlace({
  said,
  sending = false,
  className,
  children,
}: {
  said: string | undefined;
  sending?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const place = useDecidedPlace(said !== undefined);
  return (
    <div className={cn("relative", className)}>
      <div {...place} className={said === undefined ? undefined : "invisible"}>
        <InFlight value={sending}>{children}</InFlight>
      </div>
      {said !== undefined && (
        <p
          className="absolute inset-0 flex items-center gap-2 font-bold text-ink-soft"
          data-testid="decided"
        >
          <Check className="size-5 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">{said}</span>
        </p>
      )}
    </div>
  );
}
