import { notThere } from "@tokuly/api";
import { type FirstRead, unreadBecause } from "@tokuly/core/query";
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
  switch (unreadBecause(...reads)) {
    case "failed": {
      const missing = reads.filter((read) => read.isLoadingError);
      return (
        <InRoomOf loading={compact && loading}>
          <LoadFailed
            error={missing[0]?.error}
            retry={() => {
              for (const read of missing) void read.refetch();
            }}
            compact={compact}
            {...failed}
          />
        </InRoomOf>
      );
    }
    case "loading":
      return loading;
    default:
      return (
        <InRoomOf loading={compact && loading}>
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

/** `children` in the place of `loading`, as large as that was at least: it stays under them, unseen. */
function InRoomOf({ loading, children }: { loading: ReactNode; children: ReactNode }) {
  if (!loading) return children;
  return (
    <div className="grid grid-cols-1">
      <div inert aria-hidden data-room="" className="invisible col-start-1 row-start-1 min-w-0">
        {loading}
      </div>
      <div className="z-0 col-start-1 row-start-1 min-w-0">{children}</div>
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
