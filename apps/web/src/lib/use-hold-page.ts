import { useEffect } from "react";
import { holdPage } from "#/lib/page-held";

/** The page does not reload by itself while `busy` (`lib/page-held.ts`). */
export function useHoldPage(busy: boolean): void {
  useEffect(() => (busy ? holdPage() : undefined), [busy]);
}
