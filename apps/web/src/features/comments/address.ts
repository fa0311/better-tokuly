import { useLocation } from "@tanstack/react-router";
import { useLayoutEffect, useState } from "react";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

/** The comment the page's address names (`?comment=<id>`), whatever page it is. */
export const useCommentInAddress = (): string | undefined =>
  useLocation({
    select: ({ search }) => {
      const { comment } = search as { comment?: unknown };
      return typeof comment === "string" && isUuid(comment) ? comment : undefined;
    },
  });

/** The visit (an entry of the history) whose comment a sheet has opened at. */
let opened: string | undefined;

/**
 * Whether this sheet is the one that opens for the comment in the address: the first that is
 * `ready`, once for a visit. A feed can hold the same short twice, and a sheet that was closed does
 * not come back with the next slide of it.
 */
export function useOpensForAddress(ready: boolean): { opens: boolean; close(): void } {
  const visit = useLocation({ select: ({ state }) => state.__TSR_key });
  const [mine, setMine] = useState<string>();
  useLayoutEffect(() => {
    if (!ready || opened === visit) return;
    opened = visit;
    setMine(visit);
  }, [ready, visit]);
  return { opens: ready && mine === visit && mine !== undefined, close: () => setMine(undefined) };
}
