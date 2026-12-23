import { holdAttention } from "@tokuly/core/attention";
import { useEffect } from "react";

/** While `busy`, nothing the page would do by itself happens: the next video waits. */
export function useAttention(busy: boolean): void {
  useEffect(() => (busy ? holdAttention() : undefined), [busy]);
}
