import { coverScreen } from "@tokuly/core/attention";
import { useEffect } from "react";

/**
 * While `covering`, what this draws hides the whole page (`useLookedAt`). By itself, without what a page
 * is: the embedded player's build has the sheets, and no app around them.
 */
export function useCoversScreen(covering: boolean): void {
  useEffect(() => (covering ? coverScreen() : undefined), [covering]);
}
