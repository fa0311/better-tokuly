import { notThere } from "@tokuly/api";
import { type FirstRead, triedAgain, unreadBecause } from "@tokuly/core/query";
import type { ReactNode } from "react";
import { Gone, LoadFailed } from "./load-failed";
import { Spinner } from "./spinner";

export { notRead } from "@tokuly/core/query";

/**
 * In place of the content while `notRead(query)`: `loading` (the content's
 * skeleton) while it is on its way, `Gone` when it is not there for this person (in the server's own reason, if it told one), `LoadFailed` with
 * its other try when the read failed. A read that has come without the thing in it says `Gone` too.
 * A `compact` one has other parts under it, so what comes in place of its `loading` keeps the room
 * that had, and nothing under it moves.
 * While a read that failed is read again, by a press or by itself, the failure stays and what its `loading` held
 * back (`Held`) waits once more: the content that comes pushes nothing.
 * Every screen draws its reads through it, so that none can say
 * "nothing here" of what it could not read (`tools/ci/failed-reads.mjs`).
 */
export function NotRead({
  query,
  loading = <Waiting />,
  gone,
  compact,
  ...failed
}: {
  /** Several, where the content needs them all: another try asks for those that failed. */
  query: FirstRead | readonly FirstRead[];
  /** `null` where nothing is to show until it has come. */
  loading?: ReactNode;
  /** Where to go when it is gone (`Gone`'s `action`). */
  gone?: ReactNode;
  /** In a sheet, a panel of the map, or a card among others. */
  compact?: boolean;
} & Pick<Parameters<typeof LoadFailed>[0], "namespace" | "data-testid">) {
  const reads: readonly FirstRead[] = "refetch" in query ? [query] : query;
  const again = triedAgain(...reads);
  switch (unreadBecause(...reads)) {
    case "failed": {
      const missing = reads.filter((read) => read.isLoadingError);
      return (
        <InRoomOf loading={loading} keeps={compact} again={again}>
          <LoadFailed error={missing[0]?.error} reads={missing} compact={compact} {...failed} />
        </InRoomOf>
      );
    }
    case "loading":
      return loading;
    default:
      return (
        <InRoomOf loading={loading} keeps={compact} again={again}>
          <Gone
            error={reads.find((read) => notThere(read.error))?.error}
            namespace={failed.namespace}
            action={gone}
            compact={compact}
          />
        </InRoomOf>
      );
  }
}

/**
 * `children` in the place of `loading`. One that `keeps` its room is as large as that was at least: it stays under
 * them, unseen, and is a `data-room` while it stands for its size alone. `again`: what it held back is held back
 * once more. It comes after them, since a `<Held>` hides what follows it.
 */
function InRoomOf({
  loading,
  keeps,
  again,
  children,
}: {
  loading: ReactNode;
  keeps?: boolean;
  again: boolean;
  children: ReactNode;
}) {
  if (!loading) return children;
  if (!keeps)
    return (
      <>
        {children}
        {again && <div hidden>{loading}</div>}
      </>
    );
  return (
    <div className="grid grid-cols-1">
      <div className="z-0 col-start-1 row-start-1 min-w-0">{children}</div>
      <div
        inert
        aria-hidden
        data-room={again ? undefined : ""}
        className="invisible col-start-1 row-start-1 min-w-0"
      >
        {loading}
      </div>
    </div>
  );
}

function Waiting() {
  return (
    <div className="grid place-items-center py-10" aria-busy>
      <Spinner className="size-6 text-ink-faint" />
    </div>
  );
}
